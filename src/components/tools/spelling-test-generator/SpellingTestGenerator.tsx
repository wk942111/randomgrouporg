'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  GRADE_PRESETS,
  MAX_SPELLING_WORDS,
  buildTestWordList,
  formatPresetToText,
  gradeSpellingTest,
  maskWordInSentence,
  parseWordEntries,
  type GradePresetKey,
  type GradedSpellingItem,
  type SpellingWordItem,
} from './spellingData';

type TestMode = 'online' | 'printable';
type OnlinePhase = 'setup' | 'taking' | 'results';
type PrintableView = 'student' | 'teacher';

const SPEED_PRESETS = [0.7, 0.85, 1.0, 1.2] as const;

export function SpellingTestGenerator() {
  const t = useTranslations('tools.spellingTestGenerator.ui');

  const [mode, setMode] = useState<TestMode>('online');
  const [rawInput, setRawInput] = useState<string>(() => formatPresetToText('g35'));
  const [activePreset, setActivePreset] = useState<GradePresetKey | 'custom'>('g35');
  const [shuffleOrder, setShuffleOrder] = useState<boolean>(true);
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [autoReadSentence, setAutoReadSentence] = useState<boolean>(false);
  const [showMaskedHint, setShowMaskedHint] = useState<boolean>(true);

  // Web Speech API availability & playback state
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Online dictation session state
  const [phase, setPhase] = useState<OnlinePhase>('setup');
  const [testWords, setTestWords] = useState<SpellingWordItem[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [gradedResults, setGradedResults] = useState<GradedSpellingItem[]>([]);
  const [isRetryRound, setIsRetryRound] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Printable worksheet state
  const [printableWords, setPrintableWords] = useState<SpellingWordItem[]>(() =>
    parseWordEntries(formatPresetToText('g35'))
  );
  const [printableView, setPrintableView] = useState<PrintableView>('student');
  const [includeHintsOnSheet, setIncludeHintsOnSheet] = useState<boolean>(true);
  const [sheetTitle, setSheetTitle] = useState<string>('');

  const answerInputRef = useRef<HTMLInputElement | null>(null);

  const parsedEntries = useMemo(() => parseWordEntries(rawInput), [rawInput]);

  // Detect Web Speech API on client mount and load voices safely
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechSupported(false);
      return;
    }

    const synth = window.speechSynthesis;
    const loadVoices = () => {
      try {
        voicesRef.current = synth.getVoices();
      } catch {
        voicesRef.current = [];
      }
    };

    loadVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    }

    return () => {
      try {
        synth.cancel();
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', loadVoices);
        }
      } catch {
        // Ignore cleanup errors in restricted browser environments
      }
    };
  }, []);

  const pickEnglishVoice = useCallback((): SpeechSynthesisVoice | null => {
    const voices = voicesRef.current;
    if (voices.length === 0) return null;
    const enUS = voices.find((v) => v.lang.toLowerCase() === 'en-us' && v.localService);
    if (enUS) return enUS;
    const anyEnUS = voices.find((v) => v.lang.toLowerCase() === 'en-us');
    if (anyEnUS) return anyEnUS;
    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return anyEn ?? null;
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
    setIsSpeaking(false);
  }, []);

  const speakUtterances = useCallback(
    (segments: string[], rateOverride?: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechSupported(false);
        return;
      }

      const cleaned = segments.map((s) => s.trim()).filter((s) => s.length > 0);
      if (cleaned.length === 0) return;

      const synth = window.speechSynthesis;
      try {
        synth.cancel();
        const voice = pickEnglishVoice();
        const rate = Math.min(1.2, Math.max(0.7, rateOverride ?? speechRate));

        cleaned.forEach((segment, idx) => {
          const utterance = new SpeechSynthesisUtterance(segment);
          utterance.lang = voice?.lang || 'en-US';
          if (voice) utterance.voice = voice;
          utterance.rate = rate;

          if (idx === 0) {
            utterance.onstart = () => setIsSpeaking(true);
          }
          if (idx === cleaned.length - 1) {
            utterance.onend = () => setIsSpeaking(false);
          }
          utterance.onerror = () => setIsSpeaking(false);

          synth.speak(utterance);
        });
      } catch {
        setIsSpeaking(false);
      }
    },
    [pickEnglishVoice, speechRate]
  );

  const speakCurrentWord = useCallback(
    (item: SpellingWordItem | undefined, withSentence: boolean) => {
      if (!item) return;
      if (withSentence && item.sentence) {
        speakUtterances([item.word, item.sentence, item.word]);
      } else {
        speakUtterances([item.word]);
      }
    },
    [speakUtterances]
  );

  const handleLoadPreset = (presetKey: GradePresetKey) => {
    stopSpeech();
    const formatted = formatPresetToText(presetKey);
    const presetDef = GRADE_PRESETS[presetKey];
    setRawInput(formatted);
    setActivePreset(presetKey);
    setSpeechRate(presetDef.defaultRate);
    setErrorMessage('');
    const nextItems = buildTestWordList(parseWordEntries(formatted), shuffleOrder);
    setPrintableWords(nextItems);
    if (phase !== 'setup') {
      setPhase('setup');
      setGradedResults([]);
    }
  };

  const handleClearInput = () => {
    stopSpeech();
    setRawInput('');
    setActivePreset('custom');
    setErrorMessage('');
    setPrintableWords([]);
    setPhase('setup');
    setGradedResults([]);
  };

  const handleStartOnlineTest = (overrideWords?: SpellingWordItem[], retryFlag = false) => {
    stopSpeech();
    const source = overrideWords ?? parsedEntries;
    if (source.length === 0) {
      setErrorMessage(t('errorEmptyList'));
      return;
    }

    setErrorMessage('');
    const ordered = buildTestWordList(source, shuffleOrder);
    setTestWords(ordered);
    setAnswers(new Array<string>(ordered.length).fill(''));
    setCurrentIndex(0);
    setGradedResults([]);
    setIsRetryRound(retryFlag);
    setPhase('taking');
    setStatusMessage(
      retryFlag
        ? t('statusRetryStarted', { count: ordered.length })
        : t('statusTestStarted', { count: ordered.length })
    );

    if (speechSupported) {
      window.setTimeout(() => {
        speakCurrentWord(ordered[0], autoReadSentence);
      }, 120);
    }
    window.setTimeout(() => {
      answerInputRef.current?.focus();
    }, 60);
  };

  const handleGeneratePrintable = () => {
    stopSpeech();
    if (parsedEntries.length === 0) {
      setErrorMessage(t('errorEmptyList'));
      return;
    }
    setErrorMessage('');
    const ordered = buildTestWordList(parsedEntries, shuffleOrder);
    setPrintableWords(ordered);
    setMode('printable');
    setStatusMessage(t('statusPrintableReady', { count: ordered.length }));
  };

  const handleModeChange = (nextMode: TestMode) => {
    stopSpeech();
    setMode(nextMode);
    setErrorMessage('');
    if (nextMode === 'printable' && parsedEntries.length > 0) {
      setPrintableWords(buildTestWordList(parsedEntries, shuffleOrder));
    }
  };

  const handleAnswerChange = (value: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = value;
      return next;
    });
  };

  const goToQuestion = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= testWords.length) return;
    stopSpeech();
    setCurrentIndex(nextIndex);
    if (speechSupported) {
      speakCurrentWord(testWords[nextIndex], autoReadSentence);
    }
    window.setTimeout(() => {
      answerInputRef.current?.focus();
    }, 50);
  };

  const handleSubmitTest = () => {
    stopSpeech();
    const results = gradeSpellingTest(testWords, answers);
    setGradedResults(results);
    setPhase('results');
    const correctCount = results.filter((r) => r.isCorrect).length;
    const pct = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;
    setStatusMessage(
      t('statusTestGraded', {
        correct: correctCount,
        total: results.length,
        percent: pct,
      })
    );
  };

  const handleRetryMissed = () => {
    const missed = gradedResults.filter((r) => !r.isCorrect).map((r) => r.item);
    if (missed.length === 0) return;
    handleStartOnlineTest(missed, true);
  };

  const handlePrintSheet = (targetView: PrintableView) => {
    setPrintableView(targetView);
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  // Summary metrics for graded results
  const correctCount = useMemo(
    () => gradedResults.filter((r) => r.isCorrect).length,
    [gradedResults]
  );
  const missedCount = gradedResults.length - correctCount;
  const accuracyPercent =
    gradedResults.length > 0 ? Math.round((correctCount / gradedResults.length) * 100) : 0;
  const totalEditDistance = useMemo(
    () => gradedResults.reduce((acc, item) => acc + item.distance, 0),
    [gradedResults]
  );

  // Export helpers for graded results
  const getResultsText = (): string => {
    const header = t('exportResultsHeader', {
      correct: correctCount,
      total: gradedResults.length,
      percent: accuracyPercent,
    });
    const rows = gradedResults.map((row) => {
      const status = row.isCorrect ? t('statusCorrect') : t('statusMissed');
      const typed = row.answer || t('blankAnswer');
      return `${row.index}. ${row.item.word} | ${t('typedLabel')}: ${typed} | ${status} (d=${row.distance})`;
    });
    return [header, '', ...rows].join('\n');
  };

  const getResultsCsv = (): string => {
    const headers = [
      t('csvNumber'),
      t('csvTargetWord'),
      t('csvYourAnswer'),
      t('csvResult'),
      t('csvEditDistance'),
      t('csvSentence'),
    ];
    const lines = [headers.map(csvCell).join(',')];
    for (const row of gradedResults) {
      lines.push(
        [
          String(row.index),
          row.item.word,
          row.answer,
          row.isCorrect ? t('statusCorrect') : t('statusMissed'),
          String(row.distance),
          row.item.sentence,
        ]
          .map(csvCell)
          .join(',')
      );
    }
    return lines.join('\n');
  };

  // Export helpers for printable sheets
  const getPrintableText = (): string => {
    const title = sheetTitle.trim() || t('defaultSheetTitle');
    const studentHeader = `${title} — ${t('studentSheetTab')}\n${t('sheetNameLine')}   ${t('sheetDateLine')}   ${t('sheetScoreLine')}\n`;
    const studentRows = printableWords.map((item, idx) => {
      const hint =
        includeHintsOnSheet && item.sentence
          ? `  (${maskWordInSentence(item.sentence, item.word)})`
          : '';
      return `${idx + 1}. ____________________________${hint}`;
    });
    const teacherHeader = `\n\n${title} — ${t('teacherCardTab')}\n`;
    const teacherRows = printableWords.map((item, idx) =>
      item.sentence ? `${idx + 1}. ${item.word} — ${item.sentence}` : `${idx + 1}. ${item.word}`
    );
    return `${studentHeader}\n${studentRows.join('\n')}${teacherHeader}\n${teacherRows.join('\n')}`;
  };

  const getPrintableCsv = (): string => {
    const headers = [
      t('csvNumber'),
      t('csvTargetWord'),
      t('csvLetters'),
      t('csvSentence'),
      t('csvMaskedHint'),
    ];
    const lines = [headers.map(csvCell).join(',')];
    printableWords.forEach((item, idx) => {
      lines.push(
        [
          String(idx + 1),
          item.word,
          String(Array.from(item.word).length),
          item.sentence,
          item.sentence ? maskWordInSentence(item.sentence, item.word) : '',
        ]
          .map(csvCell)
          .join(',')
      );
    });
    return lines.join('\n');
  };

  const currentWord = testWords[currentIndex];
  const answeredCount = answers.filter((a) => a.trim().length > 0).length;

  return (
    <div className="space-y-6 min-w-0">
      {/* Live status region for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      {/* Mode Switcher & Setup Card (hidden when printing) */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
          <OptionToggle<TestMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'online', label: t('modeOnline') },
              { value: 'printable', label: t('modePrintable') },
            ]}
          />
          <div className="text-xs sm:text-sm text-neutral-500 break-words" dir="auto">
            {t('privacyBadge')}
          </div>
        </div>

        {/* SpeechSynthesis Unsupported Fallback Notice */}
        {!speechSupported && mode === 'online' && (
          <div
            role="status"
            dir="auto"
            className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 break-words"
          >
            {t('speechUnsupportedNotice')}
          </div>
        )}

        {/* Word List Editor (visible during setup or printable mode) */}
        {(mode === 'printable' || phase === 'setup') && (
          <div className="space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <label
                htmlFor="spelling-word-input"
                dir="auto"
                className="text-sm font-semibold text-neutral-800 break-words"
              >
                {t('wordListLabel')}
              </label>
              <span
                dir="ltr"
                className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
              >
                {t('wordCountBadge', { count: parsedEntries.length, max: MAX_SPELLING_WORDS })}
              </span>
            </div>

            {/* Grade K-8 Preset Pills */}
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span dir="auto" className="text-xs font-medium text-neutral-500">
                {t('presetLabel')}
              </span>
              {(['k2', 'g35', 'g68'] as GradePresetKey[]).map((key) => {
                const isActive = activePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleLoadPreset(key)}
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`preset_${key}`)}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleClearInput}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
              >
                {t('clearListButton')}
              </button>
            </div>

            <textarea
              id="spelling-word-input"
              dir="auto"
              rows={7}
              value={rawInput}
              onChange={(e) => {
                setRawInput(e.target.value);
                setActivePreset('custom');
                setErrorMessage('');
              }}
              placeholder={t('wordListPlaceholder')}
              className="w-full min-w-0 rounded-xl border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('wordListHint')}
            </p>

            {/* Audio & Order Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 min-w-0">
              {/* Speech Rate */}
              <div className="space-y-2 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="speech-rate-slider"
                    dir="auto"
                    className="text-sm font-medium text-neutral-800 break-words"
                  >
                    {t('speechRateLabel')}
                  </label>
                  <span
                    dir="ltr"
                    className="rounded bg-white border border-neutral-200 px-2 py-0.5 text-xs font-bold text-primary-700 tabular-nums"
                  >
                    {speechRate.toFixed(2)}×
                  </span>
                </div>
                <input
                  id="speech-rate-slider"
                  type="range"
                  min={0.7}
                  max={1.2}
                  step={0.05}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  disabled={!speechSupported}
                  className="w-full accent-primary-600 cursor-pointer disabled:opacity-50"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SPEED_PRESETS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      disabled={!speechSupported}
                      onClick={() => setSpeechRate(rate)}
                      dir="ltr"
                      className={`rounded-md border px-2 py-1 text-xs font-medium tabular-nums transition-colors disabled:opacity-50 ${
                        Math.abs(speechRate - rate) < 0.01
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                      }`}
                    >
                      {rate.toFixed(rate === 0.85 ? 2 : 1)}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-2.5 min-w-0">
                <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={shuffleOrder}
                    onChange={(e) => setShuffleOrder(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                  />
                  <span dir="auto" className="break-words">
                    {t('shuffleToggleLabel')}
                  </span>
                </label>

                {mode === 'online' ? (
                  <>
                    <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={autoReadSentence}
                        onChange={(e) => setAutoReadSentence(e.target.checked)}
                        disabled={!speechSupported}
                        className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0 disabled:opacity-50"
                      />
                      <span dir="auto" className="break-words">
                        {t('autoSentenceToggleLabel')}
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={showMaskedHint}
                        onChange={(e) => setShowMaskedHint(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                      />
                      <span dir="auto" className="break-words">
                        {t('showHintToggleLabel')}
                      </span>
                    </label>
                  </>
                ) : (
                  <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={includeHintsOnSheet}
                      onChange={(e) => setIncludeHintsOnSheet(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                    />
                    <span dir="auto" className="break-words">
                      {t('includeHintsSheetLabel')}
                    </span>
                  </label>
                )}
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                dir="auto"
                className="text-sm font-medium text-rose-600 break-words"
              >
                {errorMessage}
              </p>
            )}

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              {mode === 'online' ? (
                <button
                  type="button"
                  onClick={() => handleStartOnlineTest(undefined, false)}
                  className="btn btn-primary w-full sm:w-auto"
                >
                  {t('startTestButton', { count: parsedEntries.length })}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGeneratePrintable}
                  className="btn btn-primary w-full sm:w-auto"
                >
                  {t('generateSheetButton', { count: parsedEntries.length })}
                </button>
              )}
              {speechSupported && parsedEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() => speakUtterances([parsedEntries[0].word])}
                  className="btn btn-secondary w-full sm:w-auto"
                >
                  {t('testAudioButton')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ONLINE DICTATION MODE — TAKING TEST */}
      {mode === 'online' && phase === 'taking' && currentWord && (
        <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
          {/* Progress header */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="auto"
                  className="text-sm sm:text-base font-bold text-neutral-900 break-words"
                >
                  {t('questionProgress', {
                    current: currentIndex + 1,
                    total: testWords.length,
                  })}
                </span>
                {isRetryRound && (
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {t('retryBadge')}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setPhase('setup');
                }}
                className="text-xs sm:text-sm font-medium text-neutral-500 hover:text-neutral-800 underline"
              >
                {t('editListLink')}
              </button>
            </div>
            <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
              <div
                className="h-full bg-primary-600 transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIndex + 1) / testWords.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Audio Controls Card */}
          <div className="rounded-2xl border border-primary-100 bg-primary-50/60 p-4 sm:p-6 space-y-4 min-w-0 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={!speechSupported}
                onClick={() => speakCurrentWord(currentWord, false)}
                className="btn btn-primary min-w-[140px] disabled:opacity-50"
              >
                {isSpeaking ? t('speakingButton') : t('playWordButton')}
              </button>
              {currentWord.sentence && (
                <button
                  type="button"
                  disabled={!speechSupported}
                  onClick={() => speakUtterances([currentWord.sentence])}
                  className="btn btn-secondary disabled:opacity-50"
                >
                  {t('playSentenceButton')}
                </button>
              )}
            </div>

            {/* Inline Quick Speed Adjustment */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-600">
              <span dir="auto">{t('speedQuickLabel')}</span>
              {SPEED_PRESETS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  disabled={!speechSupported}
                  onClick={() => {
                    setSpeechRate(rate);
                    speakUtterances([currentWord.word], rate);
                  }}
                  dir="ltr"
                  className={`rounded border px-2 py-0.5 font-medium tabular-nums disabled:opacity-50 ${
                    Math.abs(speechRate - rate) < 0.01
                      ? 'border-primary-600 bg-white text-primary-700'
                      : 'border-neutral-200 bg-white/70 text-neutral-600 hover:bg-white'
                  }`}
                >
                  {rate.toFixed(rate === 0.85 ? 2 : 1)}×
                </button>
              ))}
            </div>

            {/* Masked Sentence Context Hint */}
            {showMaskedHint && currentWord.sentence && (
              <p
                dir="auto"
                className="mx-auto max-w-xl rounded-xl border border-primary-200/70 bg-white px-4 py-2.5 text-sm sm:text-base text-neutral-700 break-words"
              >
                <span className="font-semibold text-primary-700 me-1.5">
                  {t('contextHintPrefix')}
                </span>
                {maskWordInSentence(currentWord.sentence, currentWord.word)}
              </p>
            )}

            {!speechSupported && (
              <p dir="auto" className="text-xs text-amber-800 break-words">
                {t('speechFallbackInline')}
              </p>
            )}
          </div>

          {/* Spelling Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (currentIndex < testWords.length - 1) {
                goToQuestion(currentIndex + 1);
              } else {
                handleSubmitTest();
              }
            }}
            className="space-y-4 min-w-0"
          >
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="spelling-answer-input"
                dir="auto"
                className="block text-sm font-semibold text-neutral-800"
              >
                {t('answerInputLabel')}
              </label>
              <input
                ref={answerInputRef}
                id="spelling-answer-input"
                type="text"
                dir="ltr"
                value={answers[currentIndex] ?? ''}
                onChange={(e) => handleAnswerChange(e.target.value)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t('answerInputPlaceholder')}
                className="w-full min-w-0 rounded-xl border-2 border-neutral-300 bg-white px-4 py-3.5 text-lg sm:text-xl font-medium tracking-wide text-neutral-900 placeholder:text-neutral-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goToQuestion(currentIndex - 1)}
                className="btn btn-secondary disabled:opacity-40"
              >
                {t('prevButton')}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {currentIndex < testWords.length - 1 ? (
                  <button type="submit" className="btn btn-primary">
                    {t('nextButton')}
                  </button>
                ) : (
                  <button type="submit" className="btn btn-primary">
                    {t('submitTestButton')}
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Question Jump Pills */}
          <div className="pt-4 border-t border-neutral-100 space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span dir="auto">
                {t('answeredCounter', { answered: answeredCount, total: testWords.length })}
              </span>
              {currentIndex < testWords.length - 1 && (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  className="font-semibold text-primary-700 hover:text-primary-800 underline"
                >
                  {t('finishEarlyButton')}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {testWords.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                const isFilled = (answers[idx] ?? '').trim().length > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-primary-600 text-white shadow-sm'
                        : isFilled
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ONLINE DICTATION MODE — AUTO-GRADED RESULTS */}
      {mode === 'online' && phase === 'results' && gradedResults.length > 0 && (
        <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6" aria-live="polite">
          {/* Score Summary Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-100 min-w-0">
            <div className="min-w-0 space-y-1">
              <h2 dir="auto" className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                {t('resultsHeading')}
              </h2>
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {missedCount === 0
                  ? t('perfectScoreMessage')
                  : t('missedSummaryMessage', { missed: missedCount })}
              </p>
            </div>
            <ResultToolbar
              getText={getResultsText}
              getCsv={getResultsCsv}
              fileName="spelling_test_results"
              labels={{
                copy: t('copyButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          </div>

          {/* Numeric Score Cards */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
            <div className="rounded-xl border border-primary-200 bg-primary-50/70 p-3.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
                {t('metricAccuracy')}
              </dt>
              <dd dir="ltr" className="mt-1 text-2xl font-extrabold text-primary-700 tabular-nums">
                {accuracyPercent}%
              </dd>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
                {t('metricScore')}
              </dt>
              <dd dir="ltr" className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
                {correctCount} / {gradedResults.length}
              </dd>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
                {t('metricMissed')}
              </dt>
              <dd dir="ltr" className="mt-1 text-2xl font-extrabold text-rose-700 tabular-nums">
                {missedCount}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
                {t('metricEditDistance')}
              </dt>
              <dd dir="ltr" className="mt-1 text-2xl font-extrabold text-neutral-800 tabular-nums">
                {totalEditDistance}
              </dd>
            </div>
          </dl>

          {/* Action Buttons: Retry Missed Words prominently first */}
          <div className="flex flex-wrap items-center gap-3">
            {missedCount > 0 && (
              <button
                type="button"
                onClick={handleRetryMissed}
                className="btn btn-primary"
              >
                {t('retryMissedButton', { count: missedCount })}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleStartOnlineTest(undefined, false)}
              className={missedCount === 0 ? 'btn btn-primary' : 'btn btn-secondary'}
            >
              {t('retakeFullButton')}
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="btn btn-secondary"
            >
              {t('editListButton')}
            </button>
          </div>

          {/* Diff Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 rounded-lg bg-neutral-50 border border-neutral-200 px-3 py-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded bg-emerald-100 border border-emerald-400" />
              <span dir="auto">{t('legendMatch')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded bg-rose-100 border border-rose-400" />
              <span dir="auto">{t('legendWrong')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded bg-amber-100 border border-dashed border-amber-500" />
              <span dir="auto">{t('legendMissing')}</span>
            </span>
          </div>

          {/* Per-Word Levenshtein Character Diff List */}
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    #
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('colCorrectWord')}
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('colCharDiff')}
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('colStatus')}
                  </th>
                  {speechSupported && (
                    <th scope="col" className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colAudio')}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {gradedResults.map((row) => (
                  <tr
                    key={`${row.index}-${row.item.id}`}
                    className={row.isCorrect ? 'bg-white' : 'bg-rose-50/30'}
                  >
                    <td dir="ltr" className="px-3 py-3 font-medium text-neutral-500 tabular-nums align-top">
                      {row.index}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <span dir="ltr" className="font-bold text-neutral-900 text-base">
                        {row.item.word}
                      </span>
                      {row.item.sentence && (
                        <p dir="auto" className="mt-0.5 text-xs text-neutral-500 max-w-xs break-words">
                          {row.item.sentence}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 align-top">
                      {row.answer.length === 0 ? (
                        <span dir="auto" className="text-xs italic text-rose-600">
                          {t('blankAnswer')}
                        </span>
                      ) : (
                        <div dir="ltr" className="inline-flex flex-wrap items-center gap-0.5 font-mono text-sm">
                          {row.diff.map((tok, tokIdx) => {
                            if (tok.status === 'match') {
                              return (
                                <span
                                  key={tokIdx}
                                  className="inline-flex items-center justify-center rounded px-1 py-0.5 bg-emerald-100 text-emerald-800 font-semibold"
                                >
                                  {tok.char}
                                </span>
                              );
                            }
                            if (tok.status === 'delete') {
                              return (
                                <span
                                  key={tokIdx}
                                  title={t('tooltipMissingChar', { char: tok.char })}
                                  className="inline-flex items-center justify-center rounded border border-dashed border-amber-500 bg-amber-50 px-1 py-0.5 text-amber-800 font-semibold"
                                >
                                  +{tok.char}
                                </span>
                              );
                            }
                            return (
                              <span
                                key={tokIdx}
                                title={
                                  tok.status === 'replace' && tok.expectedChar
                                    ? t('tooltipReplaceChar', {
                                        actual: tok.char,
                                        expected: tok.expectedChar,
                                      })
                                    : t('tooltipExtraChar', { actual: tok.char })
                                }
                                className="inline-flex items-center justify-center rounded bg-rose-100 text-rose-800 px-1 py-0.5 font-semibold line-through decoration-rose-600"
                              >
                                {tok.char}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 align-top whitespace-nowrap">
                      {row.isCorrect ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          {t('statusCorrect')}
                        </span>
                      ) : (
                        <span
                          dir="ltr"
                          className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800 tabular-nums"
                        >
                          {t('statusMissed')} · d={row.distance}
                        </span>
                      )}
                    </td>
                    {speechSupported && (
                      <td className="px-3 py-3 align-top whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => speakUtterances([row.item.word])}
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                        >
                          {t('replaySmallButton')}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRINTABLE WORKSHEET & TEACHER CARD MODE */}
      {mode === 'printable' && printableWords.length > 0 && (
        <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5 print:border-0 print:shadow-none print:p-0">
          {/* Controls bar (hidden on print) */}
          <div className="space-y-4 pb-4 border-b border-neutral-100 print:hidden min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
              <div className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setPrintableView('student')}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    printableView === 'student'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('studentSheetTab')}
                </button>
                <button
                  type="button"
                  onClick={() => setPrintableView('teacher')}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    printableView === 'teacher'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('teacherCardTab')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPrintableWords(buildTestWordList(parsedEntries, true))
                  }
                  className="btn btn-secondary text-sm py-2 px-3"
                >
                  {t('reshuffleButton')}
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintSheet(printableView)}
                  className="btn btn-primary text-sm py-2 px-4"
                >
                  {printableView === 'student'
                    ? t('printStudentButton')
                    : t('printTeacherButton')}
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
              <div className="flex-1 min-w-0">
                <label htmlFor="sheet-title-input" className="sr-only">
                  {t('sheetTitleLabel')}
                </label>
                <input
                  id="sheet-title-input"
                  type="text"
                  dir="auto"
                  value={sheetTitle}
                  onChange={(e) => setSheetTitle(e.target.value)}
                  placeholder={t('sheetTitlePlaceholder')}
                  className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <ResultToolbar
                getText={getPrintableText}
                getCsv={getPrintableCsv}
                fileName="spelling_test_worksheet"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            </div>
          </div>

          {/* Student Answer Sheet Preview */}
          {printableView === 'student' && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 space-y-5 print:border-0 print:p-0 min-w-0">
              <div className="border-b border-neutral-300 pb-4 space-y-3">
                <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                  {sheetTitle.trim() || t('defaultSheetTitle')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-neutral-700">
                  <div dir="auto" className="border-b border-neutral-400 pb-1">
                    {t('sheetNameLine')}
                  </div>
                  <div dir="auto" className="border-b border-neutral-400 pb-1">
                    {t('sheetDateLine')}
                  </div>
                  <div dir="auto" className="border-b border-neutral-400 pb-1">
                    {t('sheetScoreLine')}
                  </div>
                </div>
              </div>

              <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                {printableWords.map((item, idx) => (
                  <li key={item.id} className="space-y-1.5 min-w-0">
                    <div className="flex items-end gap-2">
                      <span
                        dir="ltr"
                        className="w-7 text-sm font-bold text-neutral-700 tabular-nums shrink-0"
                      >
                        {idx + 1}.
                      </span>
                      <div className="flex-1 border-b-2 border-neutral-400 h-6" />
                    </div>
                    {includeHintsOnSheet && item.sentence && (
                      <p dir="auto" className="ps-9 text-xs text-neutral-500 break-words">
                        {maskWordInSentence(item.sentence, item.word)}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Teacher Calling Card Preview */}
          {printableView === 'teacher' && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 space-y-4 print:border-0 print:p-0 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 pb-3">
                <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                  {sheetTitle.trim() || t('defaultSheetTitle')} — {t('teacherCardTab')}
                </h3>
                <span dir="ltr" className="text-xs font-semibold text-neutral-500 tabular-nums">
                  {printableWords.length} {t('wordsUnit')}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        #
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colCorrectWord')}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colLetters')}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                        {t('colExampleSentence')}
                      </th>
                      {speechSupported && (
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap print:hidden">
                          {t('colAudio')}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {printableWords.map((item, idx) => (
                      <tr key={item.id}>
                        <td dir="ltr" className="px-3 py-2.5 font-semibold text-neutral-500 tabular-nums align-top">
                          {idx + 1}
                        </td>
                        <td dir="ltr" className="px-3 py-2.5 font-bold text-neutral-900 align-top">
                          {item.word}
                        </td>
                        <td dir="ltr" className="px-3 py-2.5 text-neutral-600 tabular-nums align-top">
                          {Array.from(item.word).length}
                        </td>
                        <td dir="auto" className="px-3 py-2.5 text-neutral-700 break-words align-top">
                          {item.sentence || '—'}
                        </td>
                        {speechSupported && (
                          <td className="px-3 py-2.5 align-top whitespace-nowrap print:hidden">
                            <button
                              type="button"
                              onClick={() => speakCurrentWord(item, Boolean(item.sentence))}
                              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                            >
                              {t('readAloudSmallButton')}
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
