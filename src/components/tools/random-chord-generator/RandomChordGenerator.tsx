'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  ALL_QUALITY_IDS,
  ALL_ROOT_PCS,
  CHORD_QUALITIES,
  NATURAL_ROOT_PCS,
  SEVENTH_QUALITY_IDS,
  TRIAD_QUALITY_IDS,
  describeChord,
  drawRandomChord,
  getNoteName,
  playChordAudio,
  playMetronomeClick,
  type AccidentalPreference,
  type ChordQualityId,
  type GeneratedChord,
  type GuitarVoicing,
  type InversionFilter,
} from '@/utils/chordTheory';

type PracticeMode = 'practice' | 'quiz';
type AutoAudioMode = 'off' | 'block' | 'arpeggio';

const WHITE_OFFSETS_IN_OCTAVE = [0, 2, 4, 5, 7, 9, 11] as const;
const BLACK_KEY_DEFS: readonly { semitone: number; afterWhiteIdx: number }[] = [
  { semitone: 1, afterWhiteIdx: 0 },
  { semitone: 3, afterWhiteIdx: 1 },
  { semitone: 6, afterWhiteIdx: 3 },
  { semitone: 8, afterWhiteIdx: 4 },
  { semitone: 10, afterWhiteIdx: 5 },
];

const GUITAR_STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'] as const;

interface PianoSvgProps {
  activeMidis: readonly number[];
  rootPc: number;
  accidental: AccidentalPreference;
  masked: boolean;
  ariaLabel: string;
}

function PianoKeyboardSvg({
  activeMidis,
  rootPc,
  accidental,
  masked,
  ariaLabel,
}: PianoSvgProps) {
  const activeSet = useMemo(() => new Set(masked ? [] : activeMidis), [activeMidis, masked]);
  const whiteWidth = 34;
  const whiteHeight = 132;
  const blackWidth = 21;
  const blackHeight = 82;
  const totalWidth = 14 * whiteWidth; // 2 octaves = 14 white keys = 476

  const whiteKeys: { midi: number; x: number; label: string; isRoot: boolean; isActive: boolean }[] =
    [];
  const blackKeys: { midi: number; x: number; label: string; isRoot: boolean; isActive: boolean }[] =
    [];

  for (let oct = 0; oct < 2; oct++) {
    WHITE_OFFSETS_IN_OCTAVE.forEach((semi, idx) => {
      const midi = 60 + oct * 12 + semi;
      const whiteIdx = oct * 7 + idx;
      const pc = midi % 12;
      whiteKeys.push({
        midi,
        x: whiteIdx * whiteWidth,
        label: getNoteName(pc, accidental),
        isRoot: pc === rootPc,
        isActive: activeSet.has(midi),
      });
    });

    BLACK_KEY_DEFS.forEach(({ semitone, afterWhiteIdx }) => {
      const midi = 60 + oct * 12 + semitone;
      const whiteIdx = oct * 7 + afterWhiteIdx;
      const pc = midi % 12;
      blackKeys.push({
        midi,
        x: (whiteIdx + 1) * whiteWidth - blackWidth / 2,
        label: getNoteName(pc, accidental),
        isRoot: pc === rootPc,
        isActive: activeSet.has(midi),
      });
    });
  }

  return (
    <div dir="ltr" className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${totalWidth} ${whiteHeight}`}
        role="img"
        aria-label={ariaLabel}
        className="w-full min-w-[260px] h-auto max-h-[168px] block select-none rounded-lg border border-neutral-200 bg-white"
      >
        {whiteKeys.map((k) => {
          const fill = k.isActive ? (k.isRoot ? '#4f46e5' : '#818cf8') : '#ffffff';
          const textFill = k.isActive ? '#ffffff' : '#64748b';
          return (
            <g key={k.midi}>
              <rect
                x={k.x}
                y={0}
                width={whiteWidth}
                height={whiteHeight}
                rx={3}
                fill={fill}
                stroke="#cbd5e1"
                strokeWidth={1}
              />
              {(k.isActive || k.midi === 60 || k.midi === 72) && (
                <text
                  x={k.x + whiteWidth / 2}
                  y={whiteHeight - 10}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={k.isActive ? 700 : 500}
                  fill={textFill}
                >
                  {k.isActive ? k.label : k.midi === 60 ? 'C4' : 'C5'}
                </text>
              )}
            </g>
          );
        })}

        {blackKeys.map((k) => {
          const fill = k.isActive ? (k.isRoot ? '#312e81' : '#6366f1') : '#1e293b';
          return (
            <g key={k.midi}>
              <rect
                x={k.x}
                y={0}
                width={blackWidth}
                height={blackHeight}
                rx={3}
                fill={fill}
                stroke="#0f172a"
                strokeWidth={1}
              />
              {k.isActive && (
                <text
                  x={k.x + blackWidth / 2}
                  y={blackHeight - 8}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={700}
                  fill="#ffffff"
                >
                  {k.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface GuitarSvgProps {
  voicing: GuitarVoicing;
  rootPc: number;
  masked: boolean;
  ariaLabel: string;
}

function GuitarFretboardSvg({ voicing, rootPc, masked, ariaLabel }: GuitarSvgProps) {
  const numStrings = 6;
  const numFrets = 5;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 28;
  const padBottom = 22;
  const stringGap = 28;
  const fretGap = 28;
  const boardWidth = (numStrings - 1) * stringGap;
  const boardHeight = numFrets * fretGap;
  const totalWidth = padLeft + boardWidth + padRight;
  const totalHeight = padTop + boardHeight + padBottom;

  return (
    <div dir="ltr" className="w-full flex justify-center overflow-x-auto">
      <svg
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        role="img"
        aria-label={ariaLabel}
        className="w-full max-w-[230px] h-auto block select-none"
      >
        {/* Nut or base fret indicator */}
        {!masked && voicing.baseFret === 1 ? (
          <rect
            x={padLeft - 1}
            y={padTop - 3}
            width={boardWidth + 2}
            height={5}
            rx={1.5}
            fill="#1e293b"
          />
        ) : (
          <line
            x1={padLeft}
            y1={padTop}
            x2={padLeft + boardWidth}
            y2={padTop}
            stroke="#94a3b8"
            strokeWidth={1.5}
          />
        )}

        {!masked && voicing.baseFret > 1 && (
          <text
            x={padLeft - 8}
            y={padTop + fretGap / 2 + 4}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            fill="#475569"
          >
            {voicing.baseFret}fr
          </text>
        )}

        {/* Horizontal fret wires */}
        {Array.from({ length: numFrets }, (_, i) => {
          const y = padTop + (i + 1) * fretGap;
          return (
            <line
              key={`fret-${i}`}
              x1={padLeft}
              y1={y}
              x2={padLeft + boardWidth}
              y2={y}
              stroke="#cbd5e1"
              strokeWidth={1.25}
            />
          );
        })}

        {/* Vertical strings */}
        {GUITAR_STRING_LABELS.map((label, idx) => {
          const x = padLeft + idx * stringGap;
          return (
            <g key={`str-${idx}`}>
              <line
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + boardHeight}
                stroke="#64748b"
                strokeWidth={1.7 - idx * 0.14}
              />
              <text
                x={x}
                y={padTop + boardHeight + 16}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={600}
                fill="#64748b"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Open / muted markers and finger dots */}
        {!masked &&
          voicing.frets.map((fret, idx) => {
            const x = padLeft + idx * stringGap;
            if (fret === null) {
              return (
                <text
                  key={`mark-${idx}`}
                  x={x}
                  y={padTop - 10}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={700}
                  fill="#94a3b8"
                >
                  ×
                </text>
              );
            }
            const isRoot = voicing.stringPcs[idx] === rootPc;
            if (fret === 0) {
              return (
                <circle
                  key={`open-${idx}`}
                  cx={x}
                  cy={padTop - 13}
                  r={5}
                  fill={isRoot ? '#4f46e5' : '#ffffff'}
                  stroke={isRoot ? '#4f46e5' : '#334155'}
                  strokeWidth={2}
                />
              );
            }
            const relFret = fret - voicing.baseFret + 1;
            if (relFret < 1 || relFret > numFrets) return null;
            const cy = padTop + (relFret - 0.5) * fretGap;
            return (
              <g key={`dot-${idx}`}>
                <circle
                  cx={x}
                  cy={cy}
                  r={9}
                  fill={isRoot ? '#4f46e5' : '#334155'}
                />
                <text
                  x={x}
                  y={cy + 3.5}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={700}
                  fill="#ffffff"
                >
                  {isRoot ? 'R' : fret}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
}

const DEFAULT_CHORD: GeneratedChord = {
  rootPc: 0,
  qualityId: 'maj7',
  inversion: 'root',
  key: '0:maj7:root',
};

export function RandomChordGenerator() {
  const t = useTranslations('tools.randomChordGenerator.ui');

  // Filter state
  const [accidental, setAccidental] = useState<AccidentalPreference>('sharp');
  const [selectedRoots, setSelectedRoots] = useState<number[]>([...ALL_ROOT_PCS]);
  const [selectedQualities, setSelectedQualities] = useState<ChordQualityId[]>([
    ...ALL_QUALITY_IDS,
  ]);
  const [inversionFilter, setInversionFilter] = useState<InversionFilter>('root');

  // Mode & current chord state
  const [mode, setMode] = useState<PracticeMode>('practice');
  const [currentChord, setCurrentChord] = useState<GeneratedChord>(DEFAULT_CHORD);
  const [history, setHistory] = useState<GeneratedChord[]>([]);
  const [copied, setCopied] = useState(false);

  // Timed Drill state
  const [bpm, setBpm] = useState<number>(80);
  const [beatsPerChord, setBeatsPerChord] = useState<2 | 4 | 8>(4);
  const [drillRunning, setDrillRunning] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(0);
  const [metronomeSound, setMetronomeSound] = useState<boolean>(true);
  const [autoAudio, setAutoAudio] = useState<AutoAudioMode>('block');

  // Ear Training Quiz state
  const [quizRevealed, setQuizRevealed] = useState<boolean>(false);
  const [quizGuessQuality, setQuizGuessQuality] = useState<ChordQualityId | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0, streak: 0, best: 0 });
  const [quizScoredCurrent, setQuizScoredCurrent] = useState<boolean>(false);

  // AudioContext ref & mutable state refs for stable timer loop
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentChordRef = useRef<GeneratedChord>(currentChord);
  const filtersRef = useRef({ selectedRoots, selectedQualities, inversionFilter, accidental });
  const audioPrefsRef = useRef({ metronomeSound, autoAudio });
  const beatCounterRef = useRef<number>(0);

  useEffect(() => {
    currentChordRef.current = currentChord;
  }, [currentChord]);

  useEffect(() => {
    filtersRef.current = { selectedRoots, selectedQualities, inversionFilter, accidental };
  }, [selectedRoots, selectedQualities, inversionFilter, accidental]);

  useEffect(() => {
    audioPrefsRef.current = { metronomeSound, autoAudio };
  }, [metronomeSound, autoAudio]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  }, []);

  const chordDetails = useMemo(
    () => describeChord(currentChord, accidental),
    [currentChord, accidental]
  );

  const playCurrent = useCallback(
    (style: 'block' | 'arpeggio', chordOverride?: GeneratedChord) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const target = chordOverride ?? currentChordRef.current;
      const details = describeChord(target, filtersRef.current.accidental);
      playChordAudio(ctx, details.frequencies, style);
    },
    [ensureAudioContext]
  );

  const handleGenerateNext = useCallback(
    (playStyle?: AutoAudioMode) => {
      const { selectedRoots: r, selectedQualities: q, inversionFilter: inv } = filtersRef.current;
      const next = drawRandomChord(r, q, inv, currentChordRef.current.key);
      setCurrentChord(next);
      setHistory((prev) => [next, ...prev].slice(0, 8));
      setCopied(false);

      if (mode === 'quiz') {
        setQuizRevealed(false);
        setQuizGuessQuality(null);
        setQuizScoredCurrent(false);
        const styleToPlay = playStyle === 'arpeggio' ? 'arpeggio' : 'block';
        playCurrent(styleToPlay, next);
      } else if (playStyle && playStyle !== 'off') {
        playCurrent(playStyle, next);
      }
    },
    [mode, playCurrent]
  );

  // Timed Drill interval loop
  useEffect(() => {
    if (!drillRunning || mode !== 'practice') {
      setCurrentBeat(0);
      beatCounterRef.current = 0;
      return;
    }

    const intervalMs = Math.max(250, Math.round(60000 / bpm));

    const tick = () => {
      const beatIndex = beatCounterRef.current % beatsPerChord;
      const beatNum = beatIndex + 1;
      setCurrentBeat(beatNum);

      const ctx = ensureAudioContext();
      if (ctx && audioPrefsRef.current.metronomeSound) {
        playMetronomeClick(ctx, beatNum === 1);
      }

      if (beatNum === 1) {
        const { selectedRoots: r, selectedQualities: q, inversionFilter: inv } = filtersRef.current;
        const next = drawRandomChord(r, q, inv, currentChordRef.current.key);
        setCurrentChord(next);
        setHistory((prev) => [next, ...prev].slice(0, 8));
        if (ctx && audioPrefsRef.current.autoAudio !== 'off') {
          const details = describeChord(next, filtersRef.current.accidental);
          playChordAudio(ctx, details.frequencies, audioPrefsRef.current.autoAudio);
        }
      }

      beatCounterRef.current += 1;
    };

    tick();
    const timerId = window.setInterval(tick, intervalMs);
    return () => {
      window.clearInterval(timerId);
    };
  }, [drillRunning, mode, bpm, beatsPerChord, ensureAudioContext]);

  const handleModeSwitch = (nextMode: PracticeMode) => {
    if (nextMode === mode) return;
    setDrillRunning(false);
    setMode(nextMode);
    if (nextMode === 'quiz') {
      const next = drawRandomChord(
        selectedRoots,
        selectedQualities,
        inversionFilter,
        currentChord.key
      );
      setCurrentChord(next);
      setQuizRevealed(false);
      setQuizGuessQuality(null);
      setQuizScoredCurrent(false);
      playCurrent('block', next);
    } else {
      setQuizRevealed(true);
    }
  };

  const toggleRoot = (pc: number) => {
    setSelectedRoots((prev) => {
      if (prev.includes(pc)) {
        return prev.length > 1 ? prev.filter((item) => item !== pc) : prev;
      }
      return [...prev, pc].sort((a, b) => a - b);
    });
  };

  const toggleQuality = (id: ChordQualityId) => {
    setSelectedQualities((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleQuizGuess = (guessId: ChordQualityId) => {
    if (quizScoredCurrent) return;
    const isCorrect = guessId === currentChord.qualityId;
    setQuizGuessQuality(guessId);
    setQuizRevealed(true);
    setQuizScoredCurrent(true);
    setQuizScore((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      return {
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: nextStreak,
        best: Math.max(prev.best, nextStreak),
      };
    });
  };

  const handleSelfScore = (gotIt: boolean) => {
    if (quizScoredCurrent) return;
    setQuizScoredCurrent(true);
    setQuizScore((prev) => {
      const nextStreak = gotIt ? prev.streak + 1 : 0;
      return {
        correct: prev.correct + (gotIt ? 1 : 0),
        total: prev.total + 1,
        streak: nextStreak,
        best: Math.max(prev.best, nextStreak),
      };
    });
  };

  const handleCopyChord = async () => {
    const summary = `${chordDetails.symbol} (${chordDetails.noteNames.join(' - ')}) [${chordDetails.intervalFormula}]`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const isMasked = mode === 'quiz' && !quizRevealed;
  const poolSize =
    selectedRoots.length *
    selectedQualities.length *
    (inversionFilter === 'all' ? 3 : 1);

  return (
    <div className="space-y-6 min-w-0">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
        <div
          role="tablist"
          aria-label={t('modeLabel')}
          className="inline-flex rounded-xl bg-neutral-100 p-1 max-w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'practice'}
            onClick={() => handleModeSwitch('practice')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              mode === 'practice'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t('modePractice')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'quiz'}
            onClick={() => handleModeSwitch('quiz')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              mode === 'quiz'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t('modeQuiz')}
          </button>
        </div>

        {/* Accidental preference toggle */}
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span dir="auto" className="text-neutral-500 font-medium">
            {t('accidentalLabel')}
          </span>
          <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
            <button
              type="button"
              onClick={() => setAccidental('sharp')}
              aria-pressed={accidental === 'sharp'}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                accidental === 'sharp'
                  ? 'bg-primary-600 text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <span dir="ltr">#</span> {t('sharpLabel')}
            </button>
            <button
              type="button"
              onClick={() => setAccidental('flat')}
              aria-pressed={accidental === 'flat'}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                accidental === 'flat'
                  ? 'bg-primary-600 text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <span dir="ltr">b</span> {t('flatLabel')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Display Card (Live Region) */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-primary-100 bg-gradient-to-b from-primary-50/60 to-white p-4 sm:p-6 space-y-5 min-w-0"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
              {isMasked
                ? t('quizMaskedBadge')
                : `${t(`qualities.${currentChord.qualityId}`)} · ${t(`inversions.${currentChord.inversion}`)}`}
            </p>
            <h2
              dir="ltr"
              className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 tabular-nums break-words"
            >
              {isMasked ? '? ? ?' : chordDetails.symbol}
            </h2>
            {!isMasked ? (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
                <span className="text-neutral-500" dir="auto">
                  {t('notesLabel')}:
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1 rounded-md bg-white border border-neutral-200 px-2 py-0.5 font-mono font-semibold text-neutral-800"
                >
                  {chordDetails.noteNames.join(' - ')}
                </span>
                <span className="text-neutral-500" dir="auto">
                  {t('formulaLabel')}:
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-xs font-semibold text-neutral-700"
                >
                  {chordDetails.intervalFormula}
                </span>
              </div>
            ) : (
              <p dir="auto" className="text-sm text-neutral-600 pt-1">
                {t('quizListenPrompt')}
              </p>
            )}
          </div>

          {/* Primary Action & Audio Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGenerateNext(mode === 'practice' ? autoAudio : 'block')}
              className="px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 active:scale-[0.99] transition-all shadow-sm"
            >
              {mode === 'quiz' ? t('nextQuizButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={() => playCurrent('block')}
              className="px-3.5 py-2.5 rounded-xl border border-primary-200 bg-white text-primary-700 text-sm font-semibold hover:bg-primary-50 transition-colors"
            >
              {t('playBlockButton')}
            </button>
            <button
              type="button"
              onClick={() => playCurrent('arpeggio')}
              className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-700 text-sm font-semibold hover:bg-neutral-50 transition-colors"
            >
              {t('playArpeggioButton')}
            </button>
            {!isMasked && (
              <button
                type="button"
                onClick={handleCopyChord}
                className="px-3 py-2.5 rounded-xl border border-neutral-200 bg-white text-neutral-600 text-sm font-medium hover:bg-neutral-50 transition-colors"
              >
                {copied ? t('copiedLabel') : t('copyButton')}
              </button>
            )}
          </div>
        </div>

        {/* Ear Training Quiz Controls */}
        {mode === 'quiz' && (
          <div className="rounded-xl border border-primary-200/80 bg-white p-4 space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span dir="auto" className="font-semibold text-neutral-800">
                {t('quizGuessPrompt')}
              </span>
              <span
                dir="auto"
                className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 font-semibold text-primary-800"
              >
                {t('quizStats', {
                  correct: quizScore.correct,
                  total: quizScore.total,
                  streak: quizScore.streak,
                  best: quizScore.best,
                })}
              </span>
            </div>

            {/* Quality guess buttons */}
            <div className="flex flex-wrap gap-1.5">
              {selectedQualities.map((qId) => {
                const isSelected = quizGuessQuality === qId;
                const isAnswer = qId === currentChord.qualityId;
                let btnStyle =
                  'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60';
                if (quizRevealed) {
                  if (isAnswer) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                  } else if (isSelected) {
                    btnStyle = 'border-rose-400 bg-rose-50 text-rose-700';
                  }
                }
                return (
                  <button
                    key={qId}
                    type="button"
                    disabled={quizScoredCurrent}
                    onClick={() => handleQuizGuess(qId)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors ${btnStyle}`}
                  >
                    {t(`qualities.${qId}`)}
                  </button>
                );
              })}
            </div>

            {/* Reveal / Self-check controls */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {!quizRevealed ? (
                <button
                  type="button"
                  onClick={() => setQuizRevealed(true)}
                  className="px-3.5 py-1.5 rounded-lg border border-primary-300 bg-primary-50 text-primary-800 text-xs sm:text-sm font-semibold hover:bg-primary-100 transition-colors"
                >
                  {t('revealButton')}
                </button>
              ) : !quizScoredCurrent ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleSelfScore(true)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    {t('selfCorrectButton')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelfScore(false)}
                    className="px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 text-xs sm:text-sm font-semibold hover:bg-rose-100 transition-colors"
                  >
                    {t('selfMissedButton')}
                  </button>
                </>
              ) : (
                <p
                  dir="auto"
                  className={`text-xs sm:text-sm font-semibold ${
                    quizGuessQuality === currentChord.qualityId || quizGuessQuality === null
                      ? 'text-emerald-700'
                      : 'text-rose-700'
                  }`}
                >
                  {quizGuessQuality === currentChord.qualityId
                    ? t('quizFeedbackCorrect')
                    : quizGuessQuality !== null
                      ? t('quizFeedbackWrong', { symbol: chordDetails.symbol })
                      : t('quizFeedbackRecorded')}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Dual Instrument SVG Diagrams: Piano 24-key + Guitar EADGBE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-w-0">
          <div className="lg:col-span-7 rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('pianoHeading')}
              </span>
              <span dir="auto" className="text-xs text-neutral-500">
                {t('pianoLegend')}
              </span>
            </div>
            <PianoKeyboardSvg
              activeMidis={chordDetails.pianoMidis}
              rootPc={currentChord.rootPc}
              accidental={accidental}
              masked={isMasked}
              ariaLabel={t('pianoAria')}
            />
          </div>

          <div className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('guitarHeading')}
              </span>
              <span dir="ltr" className="text-xs font-mono text-neutral-500">
                EADGBE
              </span>
            </div>
            <GuitarFretboardSvg
              voicing={chordDetails.guitar}
              rootPc={currentChord.rootPc}
              masked={isMasked}
              ariaLabel={t('guitarAria')}
            />
          </div>
        </div>
      </div>

      {/* Timed Drill Metronome Panel (Practice Mode) */}
      {mode === 'practice' && (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h3 dir="auto" className="text-base font-semibold text-neutral-900">
                {t('drillHeading')}
              </h3>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-600">
                {t('drillSummary', { bpm, beats: beatsPerChord })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrillRunning((prev) => !prev)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                drillRunning
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800'
              }`}
            >
              {drillRunning ? t('drillStopButton') : t('drillStartButton')}
            </button>
          </div>

          {/* Beat indicator lights */}
          <div className="flex flex-wrap items-center gap-2" dir="ltr">
            {Array.from({ length: beatsPerChord }, (_, idx) => {
              const beatNum = idx + 1;
              const isActive = drillRunning && currentBeat === beatNum;
              const isBeatOne = beatNum === 1;
              return (
                <span
                  key={beatNum}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-all ${
                    isActive
                      ? isBeatOne
                        ? 'bg-primary-600 text-white scale-110 shadow-sm'
                        : 'bg-primary-400 text-white scale-105'
                      : 'bg-white border border-neutral-200 text-neutral-500'
                  }`}
                >
                  {beatNum}
                </span>
              );
            })}
          </div>

          {/* Drill Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <label className="block space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700">
                {t('bpmLabel', { bpm })}
              </span>
              <input
                type="range"
                min={40}
                max={160}
                step={2}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </label>

            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700">
                {t('beatsLabel')}
              </span>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
                {([2, 4, 8] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBeatsPerChord(b)}
                    aria-pressed={beatsPerChord === b}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                      beatsPerChord === b
                        ? 'bg-primary-600 text-white'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700">
                {t('autoAudioLabel')}
              </span>
              <div className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-white p-0.5">
                {(['off', 'block', 'arpeggio'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAutoAudio(opt)}
                    aria-pressed={autoAudio === opt}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      autoAudio === opt
                        ? 'bg-primary-600 text-white'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t(`autoAudioOptions.${opt}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-700">
                {t('clickSoundLabel')}
              </span>
              <button
                type="button"
                onClick={() => setMetronomeSound((prev) => !prev)}
                aria-pressed={metronomeSound}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  metronomeSound
                    ? 'border-primary-300 bg-primary-50 text-primary-800'
                    : 'border-neutral-200 bg-white text-neutral-500'
                }`}
              >
                {metronomeSound ? t('clickOn') : t('clickOff')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Configuration: Roots, Qualities, Inversions */}
      <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900">
            {t('filtersHeading')}
          </h3>
          <span dir="auto" className="text-xs font-medium text-neutral-500">
            {t('poolCount', { count: poolSize })}
          </span>
        </div>

        {/* 12 Root Notes */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('rootsLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedRoots([...ALL_ROOT_PCS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('presetAll12')}
              </button>
              <span className="text-neutral-300">·</span>
              <button
                type="button"
                onClick={() => setSelectedRoots([...NATURAL_ROOT_PCS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('presetNaturals')}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5" dir="ltr">
            {ALL_ROOT_PCS.map((pc) => {
              const active = selectedRoots.includes(pc);
              return (
                <button
                  key={pc}
                  type="button"
                  onClick={() => toggleRoot(pc)}
                  aria-pressed={active}
                  className={`py-1.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300'
                  }`}
                >
                  {getNoteName(pc, accidental)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12 Chord Qualities */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('qualitiesLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedQualities([...ALL_QUALITY_IDS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('presetAllQualities')}
              </button>
              <span className="text-neutral-300">·</span>
              <button
                type="button"
                onClick={() => setSelectedQualities([...TRIAD_QUALITY_IDS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('presetTriads')}
              </button>
              <span className="text-neutral-300">·</span>
              <button
                type="button"
                onClick={() => setSelectedQualities([...SEVENTH_QUALITY_IDS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('presetSevenths')}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
            {CHORD_QUALITIES.map((q) => {
              const active = selectedQualities.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => toggleQuality(q.id)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs sm:text-sm font-medium text-start transition-colors flex items-center justify-between gap-1 ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-800 font-semibold'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300'
                  }`}
                >
                  <span dir="auto" className="truncate">
                    {t(`qualities.${q.id}`)}
                  </span>
                  <span dir="ltr" className="text-[11px] font-mono opacity-75 shrink-0">
                    {q.exampleSymbol}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inversions */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold text-neutral-700">
            {t('inversionLabel')}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(['root', 'first', 'second', 'all'] as const).map((inv) => {
              const active = inversionFilter === inv;
              return (
                <button
                  key={inv}
                  type="button"
                  onClick={() => setInversionFilter(inv)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white font-semibold'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  {t(`inversions.${inv}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Chords History */}
      {history.length > 0 && mode === 'practice' && (
        <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('historyHeading')}
            </span>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800"
            >
              {t('clearHistoryButton')}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {history.map((item, idx) => {
              const desc = describeChord(item, accidental);
              return (
                <button
                  key={`${item.key}-${idx}`}
                  type="button"
                  onClick={() => {
                    setCurrentChord(item);
                    playCurrent('block', item);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-neutral-200 bg-neutral-50 text-xs font-mono font-semibold text-neutral-800 hover:border-primary-300 hover:bg-primary-50 transition-colors"
                >
                  {desc.symbol}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
