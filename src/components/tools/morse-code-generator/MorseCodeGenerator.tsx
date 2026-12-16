'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  MORSE_TABLE,
  type MorseSymbolStyle,
  type QuizDifficulty,
  buildMorseTimeline,
  decodeMorseToText,
  encodeTextToMorse,
  formatMorseSymbols,
  generatePracticeSample,
  generateQuizChallenge,
  normalizeMorseInput,
  normalizeQuizAnswer,
  synthesizeMorseWavBlob,
} from '@/utils/morseCode';
import { copyText } from '@/utils/download';

type ActiveTab = 'translator' | 'quiz';

const INITIAL_TEXT = 'SOS HELLO';
const INITIAL_MORSE = encodeTextToMorse(INITIAL_TEXT, 'ascii').asciiMorse;
const INITIAL_QUIZ_ANSWER = 'CQ';

export function MorseCodeGenerator() {
  const t = useTranslations('tools.morseCodeGenerator.ui');

  const [activeTab, setActiveTab] = useState<ActiveTab>('translator');

  // Translator state (deterministic initial values to prevent SSR hydration mismatch)
  const [plainText, setPlainText] = useState<string>(INITIAL_TEXT);
  const [asciiMorse, setAsciiMorse] = useState<string>(INITIAL_MORSE);
  const [morseFieldRaw, setMorseFieldRaw] = useState<string>(INITIAL_MORSE);
  const [symbolStyle, setSymbolStyle] = useState<MorseSymbolStyle>('ascii');
  const [skippedChars, setSkippedChars] = useState<string[]>([]);
  const [unknownTokens, setUnknownTokens] = useState<string[]>([]);

  // Audio & timing parameters
  const [wpm, setWpm] = useState<number>(15);
  const [farnsworthWpm, setFarnsworthWpm] = useState<number>(15);
  const [frequencyHz, setFrequencyHz] = useState<number>(650);

  // Playback & signal lamp state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [lampLit, setLampLit] = useState<boolean>(false);
  const [activeChar, setActiveChar] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [showChart, setShowChart] = useState<boolean>(false);

  // Listening & decoding quiz state
  const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficulty>('words');
  const [quizTarget, setQuizTarget] = useState<string>(INITIAL_QUIZ_ANSWER);
  const [quizInput, setQuizInput] = useState<string>('');
  const [quizHintVisible, setQuizHintVisible] = useState<boolean>(false);
  const [quizRevealed, setQuizRevealed] = useState<boolean>(false);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [quizStats, setQuizStats] = useState({ correct: 0, attempts: 0, streak: 0 });

  // Web Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeOscRef = useRef<OscillatorNode[]>([]);
  const rafRef = useRef<number | null>(null);
  const stopTimerRef = useRef<number | null>(null);

  const effectiveFarnsworth = Math.min(farnsworthWpm, wpm);

  const quizMorseAscii = useMemo(
    () => encodeTextToMorse(quizTarget, 'ascii').asciiMorse,
    [quizTarget]
  );

  const activeMorseForAudio = activeTab === 'translator' ? asciiMorse : quizMorseAscii;

  const timing = useMemo(
    () => buildMorseTimeline(activeMorseForAudio, wpm, effectiveFarnsworth),
    [activeMorseForAudio, wpm, effectiveFarnsworth]
  );

  const stopPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    for (const osc of activeOscRef.current) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Oscillator already stopped
      }
    }
    activeOscRef.current = [];
    setIsPlaying(false);
    setLampLit(false);
    setActiveChar('');
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [stopPlayback]);

  const playMorseString = useCallback(
    async (targetAsciiMorse: string) => {
      stopPlayback();
      const plan = buildMorseTimeline(targetAsciiMorse, wpm, effectiveFarnsworth);
      if (plan.events.length === 0) return;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }

      const startOffset = ctx.currentTime + 0.04;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, startOffset);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequencyHz, startOffset);
      osc.connect(gain);

      const ramp = Math.min(0.006, plan.ditSec * 0.25);

      for (const ev of plan.events) {
        if (ev.type !== 'tone') continue;
        const t0 = startOffset + ev.startSec;
        const t1 = startOffset + ev.endSec;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.35, t0 + ramp);
        gain.gain.setValueAtTime(0.35, Math.max(t0 + ramp, t1 - ramp));
        gain.gain.linearRampToValueAtTime(0.0001, t1);
      }

      osc.start(startOffset);
      osc.stop(startOffset + plan.totalDurationSec + 0.05);
      activeOscRef.current = [osc];
      setIsPlaying(true);

      const tick = () => {
        if (!audioCtxRef.current) return;
        const elapsed = audioCtxRef.current.currentTime - startOffset;
        if (elapsed >= plan.totalDurationSec) {
          stopPlayback();
          return;
        }
        if (elapsed < 0) {
          setLampLit(false);
          setActiveChar('');
        } else {
          const current = plan.events.find((e) => elapsed >= e.startSec && elapsed < e.endSec);
          if (current && current.type === 'tone') {
            setLampLit(true);
            setActiveChar(current.charLabel ?? '');
          } else {
            setLampLit(false);
            setActiveChar(current?.charLabel ?? '');
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
      stopTimerRef.current = window.setTimeout(() => {
        stopPlayback();
      }, Math.ceil((plan.totalDurationSec + 0.12) * 1000));
    },
    [effectiveFarnsworth, frequencyHz, stopPlayback, wpm]
  );

  // Handlers for Translator mode
  const handlePlainTextChange = (nextText: string) => {
    stopPlayback();
    setPlainText(nextText);
    const res = encodeTextToMorse(nextText, symbolStyle);
    setAsciiMorse(res.asciiMorse);
    setMorseFieldRaw(res.formattedMorse);
    setSkippedChars(res.skippedChars);
    setUnknownTokens([]);
  };

  const handleMorseChange = (nextRaw: string) => {
    stopPlayback();
    setMorseFieldRaw(nextRaw);
    const normalized = normalizeMorseInput(nextRaw);
    setAsciiMorse(normalized);
    const decoded = decodeMorseToText(normalized);
    setPlainText(decoded.text);
    setUnknownTokens(decoded.unknownTokens);
    setSkippedChars([]);
  };

  const handleStyleToggle = (nextStyle: MorseSymbolStyle) => {
    setSymbolStyle(nextStyle);
    setMorseFieldRaw(formatMorseSymbols(asciiMorse, nextStyle));
  };

  const handleWpmChange = (nextWpm: number) => {
    stopPlayback();
    setWpm(nextWpm);
    setFarnsworthWpm((prev) => (prev > nextWpm ? nextWpm : prev));
  };

  const handleGenerateSample = (kind: 'callsign' | 'phrase') => {
    const sample = generatePracticeSample(kind);
    handlePlainTextChange(sample);
  };

  const handleClearTranslator = () => {
    stopPlayback();
    setPlainText('');
    setAsciiMorse('');
    setMorseFieldRaw('');
    setSkippedChars([]);
    setUnknownTokens([]);
  };

  const handleInsertChartChar = (ch: string) => {
    const next = plainText ? `${plainText}${ch}` : ch;
    handlePlainTextChange(next);
  };

  const handleCopyMorse = async () => {
    const formatted = formatMorseSymbols(asciiMorse, symbolStyle);
    if (!formatted) return;
    const ok = await copyText(formatted);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadWav = () => {
    const blob = synthesizeMorseWavBlob(activeMorseForAudio, {
      wpm,
      farnsworthWpm: effectiveFarnsworth,
      frequencyHz,
    });
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `morse-code-${wpm}wpm-${frequencyHz}hz.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handlers for Listening Quiz mode
  const startNewQuizRound = useCallback(
    (difficulty: QuizDifficulty, autoPlay = false) => {
      stopPlayback();
      const next = generateQuizChallenge(difficulty);
      setQuizTarget(next);
      setQuizInput('');
      setQuizHintVisible(false);
      setQuizRevealed(false);
      setQuizFeedback('idle');
      if (autoPlay) {
        const nextMorse = encodeTextToMorse(next, 'ascii').asciiMorse;
        void playMorseString(nextMorse);
      }
    },
    [playMorseString, stopPlayback]
  );

  const handleSwitchTab = (tab: ActiveTab) => {
    stopPlayback();
    setActiveTab(tab);
    if (tab === 'quiz' && quizStats.attempts === 0 && quizTarget === INITIAL_QUIZ_ANSWER) {
      startNewQuizRound(quizDifficulty, false);
    }
  };

  const handleDifficultyChange = (nextDiff: QuizDifficulty) => {
    setQuizDifficulty(nextDiff);
    startNewQuizRound(nextDiff, false);
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeQuizAnswer(quizInput);
    if (!cleaned) return;
    const isCorrect = cleaned === normalizeQuizAnswer(quizTarget);
    setQuizFeedback(isCorrect ? 'correct' : 'wrong');
    setQuizStats((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      attempts: prev.attempts + 1,
      streak: isCorrect ? prev.streak + 1 : 0,
    }));
    if (isCorrect) {
      setQuizRevealed(true);
    }
  };

  const handleResetQuizScore = () => {
    setQuizStats({ correct: 0, attempts: 0, streak: 0 });
    startNewQuizRound(quizDifficulty, false);
  };

  const accuracyPct =
    quizStats.attempts > 0 ? Math.round((quizStats.correct / quizStats.attempts) * 100) : 0;

  const ditMs = Math.round(timing.ditSec * 1000);
  const charGapMs = Math.round(timing.charGapSec * 1000);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      {/* Top mode switcher */}
      <div
        role="tablist"
        aria-label={t('modeTabsAria')}
        className="flex flex-wrap gap-2 border-b border-neutral-200 pb-4 min-w-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'translator'}
          onClick={() => handleSwitchTab('translator')}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'translator'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          <span dir="auto">{t('tabTranslator')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'quiz'}
          onClick={() => handleSwitchTab('quiz')}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'quiz'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          <span dir="auto">{t('tabQuiz')}</span>
        </button>
      </div>

      {/* Main two-column workspace */}
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* Left column: settings & generator controls */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          {activeTab === 'translator' ? (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                  {t('practiceHeading')}
                </h2>
                <button
                  type="button"
                  onClick={handleClearTranslator}
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-800 shrink-0"
                >
                  {t('clearButton')}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerateSample('callsign')}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  <span dir="auto">{t('generateCallsignButton')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateSample('phrase')}
                  className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
                >
                  <span dir="auto">{t('generatePhraseButton')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
              <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('quizDifficultyLabel')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(['letters', 'words', 'callsigns'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleDifficultyChange(level)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                      quizDifficulty === level
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                    }`}
                  >
                    <span dir="auto">
                      {level === 'letters'
                        ? t('diffLetters')
                        : level === 'words'
                          ? t('diffWords')
                          : t('diffCallsigns')}
                    </span>
                  </button>
                ))}
              </div>
              {/* Scoreboard */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-neutral-200/80">
                <div className="rounded-lg bg-white border border-neutral-200 p-2 text-center min-w-0">
                  <div dir="auto" className="text-[11px] text-neutral-500 truncate">
                    {t('scoreCorrect')}
                  </div>
                  <div dir="ltr" className="text-base font-bold text-primary-700 tabular-nums">
                    {quizStats.correct}/{quizStats.attempts}
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-neutral-200 p-2 text-center min-w-0">
                  <div dir="auto" className="text-[11px] text-neutral-500 truncate">
                    {t('scoreStreak')}
                  </div>
                  <div dir="ltr" className="text-base font-bold text-neutral-900 tabular-nums">
                    {quizStats.streak}
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-neutral-200 p-2 text-center min-w-0">
                  <div dir="auto" className="text-[11px] text-neutral-500 truncate">
                    {t('scoreAccuracy')}
                  </div>
                  <div dir="ltr" className="text-base font-bold text-neutral-900 tabular-nums">
                    {accuracyPct}%
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetQuizScore}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800"
              >
                {t('resetScoreButton')}
              </button>
            </div>
          )}

          {/* Audio & Timing Sliders */}
          <div className="rounded-xl border border-neutral-200 p-4 space-y-4 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('audioSettingsHeading')}
            </h3>

            {/* Character Speed WPM */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <label htmlFor="morse-wpm" dir="auto" className="font-medium text-neutral-700">
                  {t('wpmLabel')}
                </label>
                <span
                  dir="ltr"
                  className="rounded bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
                >
                  {wpm} WPM
                </span>
              </div>
              <input
                id="morse-wpm"
                type="range"
                min={5}
                max={30}
                step={1}
                value={wpm}
                onChange={(e) => handleWpmChange(Number(e.target.value))}
                className="w-full accent-primary-600"
              />
              <div dir="ltr" className="flex justify-between text-[11px] text-neutral-400 tabular-nums">
                <span>5 WPM</span>
                <span>15 WPM</span>
                <span>30 WPM</span>
              </div>
            </div>

            {/* Farnsworth Effective Speed */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <label htmlFor="morse-farnsworth" dir="auto" className="font-medium text-neutral-700">
                  {t('farnsworthLabel')}
                </label>
                <span
                  dir="ltr"
                  className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
                >
                  {effectiveFarnsworth} WPM
                </span>
              </div>
              <input
                id="morse-farnsworth"
                type="range"
                min={5}
                max={wpm}
                step={1}
                value={effectiveFarnsworth}
                onChange={(e) => {
                  stopPlayback();
                  setFarnsworthWpm(Number(e.target.value));
                }}
                className="w-full accent-primary-600"
              />
              <p dir="auto" className="text-xs text-neutral-500 leading-relaxed">
                {effectiveFarnsworth < wpm ? t('farnsworthActiveHint') : t('farnsworthStandardHint')}
              </p>
            </div>

            {/* Tone Frequency Hz */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <label htmlFor="morse-freq" dir="auto" className="font-medium text-neutral-700">
                  {t('frequencyLabel')}
                </label>
                <span
                  dir="ltr"
                  className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
                >
                  {frequencyHz} Hz
                </span>
              </div>
              <input
                id="morse-freq"
                type="range"
                min={400}
                max={900}
                step={10}
                value={frequencyHz}
                onChange={(e) => {
                  stopPlayback();
                  setFrequencyHz(Number(e.target.value));
                }}
                className="w-full accent-primary-600"
              />
              <div dir="ltr" className="flex justify-between text-[11px] text-neutral-400 tabular-nums">
                <span>400 Hz</span>
                <span>650 Hz</span>
                <span>900 Hz</span>
              </div>
            </div>

            {/* Symbol Style Selector */}
            {activeTab === 'translator' && (
              <div className="pt-2 border-t border-neutral-100 space-y-2">
                <span dir="auto" className="block text-sm font-medium text-neutral-700">
                  {t('symbolStyleLabel')}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleStyleToggle('ascii')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      symbolStyle === 'ascii'
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr">. -</span> · <span dir="auto">{t('styleAscii')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStyleToggle('typographic')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      symbolStyle === 'typographic'
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr">· —</span> · <span dir="auto">{t('styleTypographic')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Signal Lamp, Playback, Translator / Quiz Workspace */}
        <div className="lg:w-3/5 space-y-5 min-w-0">
          {/* Signal Lamp & Audio Control Bar */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-900 text-white p-4 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  aria-label={lampLit ? t('lampActiveAria') : t('lampIdleAria')}
                  className={`h-9 w-9 rounded-full shrink-0 border-2 transition-all duration-75 flex items-center justify-center ${
                    lampLit
                      ? 'bg-amber-400 border-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.95)] scale-105'
                      : 'bg-neutral-800 border-neutral-600'
                  }`}
                >
                  <span
                    className={`h-3 w-3 rounded-full ${
                      lampLit ? 'bg-white' : 'bg-neutral-600'
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-300 truncate">
                    {t('signalLampLabel')}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <span dir="auto">{isPlaying ? t('statusPlaying') : t('statusReady')}</span>
                    {isPlaying && activeChar && activeTab === 'translator' && (
                      <span
                        dir="ltr"
                        className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono font-bold text-amber-300"
                      >
                        {activeChar}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Playback & WAV Export buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {isPlaying ? (
                  <button
                    type="button"
                    onClick={stopPlayback}
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white transition-colors"
                  >
                    <span dir="auto">{t('stopButton')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!activeMorseForAudio.trim()}
                    onClick={() => void playMorseString(activeMorseForAudio)}
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary-500 hover:bg-primary-400 disabled:opacity-40 text-white transition-colors"
                  >
                    <span dir="auto">
                      {activeTab === 'quiz' ? t('replayAudioButton') : t('playButton')}
                    </span>
                  </button>
                )}

                {activeTab === 'translator' && (
                  <>
                    <button
                      type="button"
                      disabled={!asciiMorse.trim()}
                      onClick={handleDownloadWav}
                      className="px-3 py-2 rounded-lg text-xs sm:text-sm font-medium bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-100 border border-neutral-700 transition-colors"
                    >
                      <span dir="auto">{t('downloadWavButton')}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!asciiMorse.trim()}
                      onClick={() => void handleCopyMorse()}
                      className="px-3 py-2 rounded-lg text-xs sm:text-sm font-medium bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-100 border border-neutral-700 transition-colors"
                    >
                      <span dir="auto">{copied ? t('copied') : t('copyMorseButton')}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Timing telemetry strip */}
            <div
              aria-live="polite"
              className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-neutral-800 text-xs text-neutral-300"
            >
              <span dir="ltr" className="tabular-nums">
                {t('metricDuration', { seconds: timing.totalDurationSec.toFixed(1) })}
              </span>
              <span dir="ltr" className="tabular-nums text-neutral-400">
                {t('metricDitMs', { ms: ditMs })}
              </span>
              <span dir="ltr" className="tabular-nums text-neutral-400">
                {t('metricCharGapMs', { ms: charGapMs })}
              </span>
            </div>
          </div>

          {activeTab === 'translator' ? (
            <div className="space-y-4 min-w-0">
              {/* Plain text input */}
              <div className="space-y-1.5 min-w-0">
                <label
                  htmlFor="morse-plain-text"
                  dir="auto"
                  className="block text-sm font-semibold text-neutral-900"
                >
                  {t('textInputLabel')}
                </label>
                <textarea
                  id="morse-plain-text"
                  dir="auto"
                  rows={3}
                  value={plainText}
                  onChange={(e) => handlePlainTextChange(e.target.value)}
                  placeholder={t('textInputPlaceholder')}
                  className="input-field w-full min-w-0 font-sans text-base resize-y"
                />
                {skippedChars.length > 0 && (
                  <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                    {t('skippedCharsNotice', { chars: skippedChars.join(' ') })}
                  </p>
                )}
              </div>

              {/* Morse code output / reverse input */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="morse-code-field"
                    dir="auto"
                    className="block text-sm font-semibold text-neutral-900"
                  >
                    {t('morseOutputLabel')}
                  </label>
                  <span dir="auto" className="text-xs text-neutral-500">
                    {t('morseSeparatorHint')}
                  </span>
                </div>
                <textarea
                  id="morse-code-field"
                  dir="ltr"
                  rows={4}
                  value={morseFieldRaw}
                  onChange={(e) => handleMorseChange(e.target.value)}
                  placeholder={t('morseInputPlaceholder')}
                  aria-live="polite"
                  className="input-field w-full min-w-0 font-mono text-base sm:text-lg tracking-wider resize-y bg-neutral-50/70"
                />
                {unknownTokens.length > 0 && (
                  <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                    {t('unknownMorseNotice', { tokens: unknownTokens.join(' ') })}
                  </p>
                )}
              </div>

              {/* Collapsible Full ITU-R M.1677 Interactive Reference Drawer */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowChart((prev) => !prev)}
                  aria-expanded={showChart}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-100/70 rounded-xl transition-colors"
                >
                  <span dir="auto">{t('fullChartToggle')}</span>
                  <span dir="ltr" className="text-xs text-primary-700 font-medium shrink-0">
                    {showChart ? '−' : '+'}
                  </span>
                </button>
                {showChart && (
                  <div className="px-4 pb-4 pt-1 space-y-3 border-t border-neutral-200/80 min-w-0">
                    <p dir="auto" className="text-xs text-neutral-500">
                      {t('fullChartHint')}
                    </p>
                    <div className="grid grid-cols-3 min-[380px]:grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {MORSE_TABLE.map((entry) => (
                        <button
                          key={entry.char}
                          type="button"
                          onClick={() => handleInsertChartChar(entry.char)}
                          className="rounded-lg border border-neutral-200 bg-white hover:border-primary-400 hover:bg-primary-50/60 px-2 py-1.5 text-center transition-colors min-w-0"
                        >
                          <div dir="ltr" className="text-xs font-bold text-neutral-900">
                            {entry.char}
                          </div>
                          <div dir="ltr" className="text-[11px] font-mono text-primary-700 truncate">
                            {formatMorseSymbols(entry.code, symbolStyle)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Listening & Decoding Quiz Panel */
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 sm:p-5 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 dir="auto" className="text-base font-semibold text-neutral-900">
                  {t('quizHeading')}
                </h2>
                <button
                  type="button"
                  onClick={() => startNewQuizRound(quizDifficulty, true)}
                  className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                >
                  <span dir="auto">{t('newChallengeButton')}</span>
                </button>
              </div>

              <p dir="auto" className="text-sm text-neutral-600 leading-relaxed">
                {t('quizInstructions')}
              </p>

              {/* Optional visual Morse hint */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuizHintVisible((prev) => !prev)}
                  className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {quizHintVisible ? t('hideHintButton') : t('showHintButton')}
                </button>
                <span className="text-neutral-300">|</span>
                <button
                  type="button"
                  onClick={() => setQuizRevealed(true)}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
                >
                  {t('revealAnswerButton')}
                </button>
              </div>

              {quizHintVisible && (
                <div
                  dir="ltr"
                  className="rounded-lg border border-primary-200 bg-primary-50/60 px-3 py-2 font-mono text-base tracking-widest text-primary-900 break-words"
                >
                  {formatMorseSymbols(quizMorseAscii, symbolStyle)}
                </div>
              )}

              <form onSubmit={handleQuizSubmit} className="space-y-3 min-w-0">
                <label
                  htmlFor="morse-quiz-answer"
                  dir="auto"
                  className="block text-sm font-medium text-neutral-800"
                >
                  {t('quizInputLabel')}
                </label>
                <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                  <input
                    id="morse-quiz-answer"
                    type="text"
                    dir="ltr"
                    autoComplete="off"
                    value={quizInput}
                    onChange={(e) => setQuizInput(e.target.value)}
                    placeholder={t('quizInputPlaceholder')}
                    className="input-field flex-1 min-w-0 font-mono uppercase"
                  />
                  <button type="submit" className="btn btn-primary shrink-0">
                    <span dir="auto">{t('checkAnswerButton')}</span>
                  </button>
                </div>
              </form>

              <div aria-live="polite" className="min-h-[2.5rem]">
                {quizFeedback === 'correct' && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900 space-y-1">
                    <p dir="auto" className="font-semibold">
                      {t('quizCorrectMessage', { answer: quizTarget })}
                    </p>
                    <p dir="ltr" className="font-mono text-xs text-emerald-800">
                      {formatMorseSymbols(quizMorseAscii, symbolStyle)}
                    </p>
                  </div>
                )}
                {quizFeedback === 'wrong' && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900">
                    <p dir="auto" className="font-medium">
                      {t('quizWrongMessage')}
                    </p>
                  </div>
                )}
                {quizRevealed && quizFeedback !== 'correct' && (
                  <div className="mt-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-800 space-y-1">
                    <p dir="auto">
                      {t('quizRevealedMessage', { answer: quizTarget })}
                    </p>
                    <p dir="ltr" className="font-mono text-xs text-neutral-600">
                      {formatMorseSymbols(quizMorseAscii, symbolStyle)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
