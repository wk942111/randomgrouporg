'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import {
  buildChoiceOptions,
  buildDeterministicChoiceOptions,
  buildQuizDeck,
  formatElapsedSeconds,
  isTypingAnswerCorrect,
  REGION_COUNTS,
  TRICKY_NON_LARGEST_COUNT,
  US_CAPITALS,
  type AnswerMode,
  type DeckPreset,
  type QuizDirection,
  type UsRegion,
  type UsStateCapital,
} from './usCapitalsData';

interface QuizRecord {
  item: UsStateCapital;
  correct: boolean;
  userAnswer: string | null;
  skipped: boolean;
}

const REGIONS: readonly UsRegion[] = ['all', 'northeast', 'midwest', 'south', 'west'];

export function UsCapitalsQuiz() {
  const t = useTranslations('tools.usCapitalsQuiz.ui');

  const [direction, setDirection] = useState<QuizDirection>('stateToCapital');
  const [answerMode, setAnswerMode] = useState<AnswerMode>('multipleChoice');
  const [region, setRegion] = useState<UsRegion>('all');
  const [deckPreset, setDeckPreset] = useState<DeckPreset>('10');

  // Deterministic initial deck & options for SSR hydration safety; shuffled in useEffect on mount
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [deck, setDeck] = useState<UsStateCapital[]>(() => US_CAPITALS.slice(0, 10));
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [records, setRecords] = useState<QuizRecord[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);

  // Per-question interaction state
  const [typedInput, setTypedInput] = useState<string>('');
  const [hintShown, setHintShown] = useState<boolean>(false);
  const [resolved, setResolved] = useState<{
    correct: boolean;
    skipped: boolean;
    chosenAbbr?: string;
    userAnswer: string | null;
  } | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceRef.current !== null) {
      clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  }, []);

  // Randomize initial 10-card deck on mount
  useEffect(() => {
    setHydrated(true);
    setDeck(buildQuizDeck('all', '10'));
  }, []);

  useEffect(() => {
    return () => clearAutoAdvance();
  }, [clearAutoAdvance]);

  // Live timer while quiz is active
  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [finished]);

  const currentItem = !finished && currentIndex < deck.length ? deck[currentIndex] : null;

  // Deterministic choices before hydration; randomized once mounted on client
  const choiceOptions = useMemo<UsStateCapital[]>(() => {
    if (!currentItem || answerMode !== 'multipleChoice') return [];
    if (!hydrated) return buildDeterministicChoiceOptions(currentItem);
    return buildChoiceOptions(currentItem);
  }, [currentItem, answerMode, hydrated]);

  // Focus typing input when moving to a new typing question
  useEffect(() => {
    if (answerMode === 'typing' && !finished && resolved === null) {
      inputRef.current?.focus();
    }
  }, [answerMode, currentIndex, finished, resolved]);

  const startSession = useCallback(
    (
      nextDirection: QuizDirection,
      nextAnswerMode: AnswerMode,
      nextRegion: UsRegion,
      nextPreset: DeckPreset,
      customItems?: UsStateCapital[]
    ) => {
      clearAutoAdvance();
      const nextDeck =
        customItems && customItems.length > 0
          ? shuffle(customItems)
          : buildQuizDeck(nextRegion, nextPreset);

      setDirection(nextDirection);
      setAnswerMode(nextAnswerMode);
      setRegion(nextRegion);
      setDeckPreset(nextPreset);
      setDeck(nextDeck);
      setCurrentIndex(0);
      setRecords([]);
      setStreak(0);
      setBestStreak(0);
      setElapsedSec(0);
      setFinished(false);
      setTypedInput('');
      setHintShown(false);
      setResolved(null);
      setCopied(false);
    },
    [clearAutoAdvance]
  );

  const advanceQuestion = useCallback(() => {
    clearAutoAdvance();
    setResolved(null);
    setTypedInput('');
    setHintShown(false);
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next >= deck.length) {
        setFinished(true);
        return prev;
      }
      return next;
    });
  }, [clearAutoAdvance, deck.length]);

  const recordOutcome = useCallback(
    (
      item: UsStateCapital,
      correct: boolean,
      skipped: boolean,
      userAnswer: string | null,
      chosenAbbr?: string
    ) => {
      setRecords((prev) => [...prev, { item, correct, userAnswer, skipped }]);
      setResolved({ correct, skipped, chosenAbbr, userAnswer });

      if (correct) {
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((best) => Math.max(best, next));
          return next;
        });
        clearAutoAdvance();
        autoAdvanceRef.current = setTimeout(() => {
          advanceQuestion();
        }, item.nonLargestCapital ? 1050 : 700);
      } else {
        setStreak(0);
      }
    },
    [advanceQuestion, clearAutoAdvance]
  );

  const handleChoiceSelect = useCallback(
    (option: UsStateCapital) => {
      if (!currentItem || resolved !== null || finished) return;
      const isCorrect = option.abbr === currentItem.abbr;
      const label = direction === 'stateToCapital' ? option.capital : option.state;
      recordOutcome(currentItem, isCorrect, false, label, option.abbr);
    },
    [currentItem, resolved, finished, direction, recordOutcome]
  );

  const handleTypingSubmit = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!currentItem || finished) return;
      if (resolved !== null) {
        advanceQuestion();
        return;
      }
      const trimmed = typedInput.trim();
      if (!trimmed) return;
      const isCorrect = isTypingAnswerCorrect(trimmed, currentItem, direction);
      recordOutcome(currentItem, isCorrect, false, trimmed);
    },
    [currentItem, finished, resolved, advanceQuestion, typedInput, direction, recordOutcome]
  );

  const handleSkip = useCallback(() => {
    if (!currentItem || resolved !== null || finished) return;
    recordOutcome(currentItem, false, true, null);
  }, [currentItem, resolved, finished, recordOutcome]);

  // Keyboard shortcuts: 1-4 in multiple choice; Enter to advance when resolved
  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (resolved !== null) {
        if (e.key === 'Enter') {
          e.preventDefault();
          advanceQuestion();
        }
        return;
      }
      if (answerMode === 'multipleChoice') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < choiceOptions.length) {
          e.preventDefault();
          handleChoiceSelect(choiceOptions[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, resolved, answerMode, choiceOptions, handleChoiceSelect, advanceQuestion]);

  const regionLabel = (r: UsRegion): string => {
    switch (r) {
      case 'all':
        return t('regionAll');
      case 'northeast':
        return t('regionNortheast');
      case 'midwest':
        return t('regionMidwest');
      case 'south':
        return t('regionSouth');
      case 'west':
        return t('regionWest');
    }
  };

  const answeredCount = records.length;
  const correctCount = records.filter((r) => r.correct).length;
  const accuracyPct =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const mistakeRecords = useMemo(() => records.filter((r) => !r.correct), [records]);
  const trickyRecords = useMemo(
    () => records.filter((r) => r.item.nonLargestCapital),
    [records]
  );
  const trickyCorrectCount = trickyRecords.filter((r) => r.correct).length;

  const expectedText = currentItem
    ? direction === 'stateToCapital'
      ? currentItem.capital
      : currentItem.state
    : '';

  const handleRetryMistakes = () => {
    const items = mistakeRecords.map((r) => r.item);
    if (items.length === 0) return;
    startSession(direction, answerMode, region, deckPreset, items);
  };

  const handleCopySummary = async () => {
    const modeName =
      answerMode === 'multipleChoice' ? t('modeMultipleChoice') : t('modeTyping');
    const summaryText = t('copySummaryTemplate', {
      correct: correctCount,
      total: deck.length,
      accuracy: accuracyPct,
      time: formatElapsedSeconds(elapsedSec),
      mode: modeName,
    });
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const regionTrickyCount = useMemo(() => {
    if (region === 'all') return TRICKY_NON_LARGEST_COUNT;
    return US_CAPITALS.filter((s) => s.region === region && s.nonLargestCapital).length;
  }, [region]);

  return (
    <div className="min-w-0 space-y-5">
      {/* Controls Bar */}
      <div className="card p-3.5 sm:p-5 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          {/* Direction toggle */}
          <div
            className="flex flex-wrap items-center gap-1.5 min-w-0"
            role="group"
            aria-label={t('directionLabel')}
          >
            {(
              [
                ['stateToCapital', t('dirStateToCapital')],
                ['capitalToState', t('dirCapitalToState')],
              ] as const
            ).map(([key, label]) => {
              const active = direction === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => startSession(key, answerMode, region, deckPreset)}
                  dir="auto"
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors break-words ${
                    active
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Answer mode toggle + Restart */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <div
              className="flex flex-wrap items-center gap-1.5 min-w-0"
              role="group"
              aria-label={t('answerModeLabel')}
            >
              {(
                [
                  ['multipleChoice', t('modeMultipleChoice')],
                  ['typing', t('modeTyping')],
                ] as const
              ).map(([key, label]) => {
                const active = answerMode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => startSession(direction, key, region, deckPreset)}
                    dir="auto"
                    className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors break-words ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => startSession(direction, answerMode, region, deckPreset)}
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('restartButton')}
            </button>
          </div>
        </div>

        {/* Region Filter + Deck Length */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100 min-w-0">
          <div
            className="flex flex-wrap items-center gap-1.5 min-w-0"
            role="group"
            aria-label={t('regionLabel')}
          >
            {REGIONS.map((r) => {
              const active = region === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => startSession(direction, answerMode, r, deckPreset)}
                  dir="auto"
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {regionLabel(r)}{' '}
                  <span dir="ltr" className="opacity-75 tabular-nums">
                    ({REGION_COUNTS[r]})
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 min-w-0"
            role="group"
            aria-label={t('deckLabel')}
          >
            {(
              [
                ['10', t('deck10')],
                ['20', t('deck20')],
                ['full', t('deckFullRun', { count: REGION_COUNTS[region] })],
                ['tricky', t('deckTricky', { count: regionTrickyCount })],
              ] as const
            ).map(([presetKey, label]) => {
              const active = deckPreset === presetKey;
              return (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => startSession(direction, answerMode, region, presetKey)}
                  dir="auto"
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-primary-100 text-primary-800 border border-primary-300'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statProgress')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-neutral-900 tabular-nums"
          >
            {answeredCount} / {deck.length}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statAccuracy')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-emerald-600 tabular-nums"
          >
            {accuracyPct}%
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statTimer')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-neutral-900 tabular-nums"
          >
            {formatElapsedSeconds(elapsedSec)}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
          <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
            {t('statStreak')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 text-lg sm:text-xl font-bold text-primary-600 tabular-nums"
          >
            {streak}{' '}
            <span className="text-xs font-medium text-neutral-500">
              ({t('statBestShort', { best: bestStreak })})
            </span>
          </div>
        </div>
      </div>

      {/* Main Quiz Arena / Results Panel */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-5"
      >
        {!finished && currentItem ? (
          <>
            {/* Question Header */}
            <div className="rounded-2xl border border-primary-100 bg-primary-50/50 p-4 sm:p-6 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    dir="auto"
                    className="rounded-full bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700"
                  >
                    {regionLabel(currentItem.region)}
                  </span>
                  {direction === 'stateToCapital' && (
                    <span
                      dir="ltr"
                      className="rounded-md bg-neutral-900 px-2 py-0.5 text-xs font-bold text-white tracking-wider tabular-nums"
                    >
                      {currentItem.abbr}
                    </span>
                  )}
                  {currentItem.nonLargestCapital && (
                    <span
                      dir="auto"
                      className="rounded-full bg-amber-100 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
                    >
                      {t('trickyBadge')}
                    </span>
                  )}
                  {currentItem.spellingHotspot && answerMode === 'typing' && (
                    <span
                      dir="auto"
                      className="rounded-full bg-indigo-100 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-900"
                    >
                      {t('spellingHotspotBadge')}
                    </span>
                  )}
                </div>
                <span
                  dir="ltr"
                  className="text-xs font-semibold text-neutral-500 tabular-nums"
                >
                  #{currentIndex + 1} / {deck.length}
                </span>
              </div>

              <div className="space-y-1 min-w-0">
                <p
                  dir="auto"
                  className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-primary-700 break-words"
                >
                  {direction === 'stateToCapital'
                    ? t('promptStateToCapital')
                    : t('promptCapitalToState')}
                </p>
                <div
                  dir="ltr"
                  className="text-2xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight break-words"
                >
                  {direction === 'stateToCapital' ? currentItem.state : currentItem.capital}
                </div>
              </div>
            </div>

            {/* Multiple Choice Mode */}
            {answerMode === 'multipleChoice' && (
              <div className="space-y-3 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                  {choiceOptions.map((opt, idx) => {
                    const label = direction === 'stateToCapital' ? opt.capital : opt.state;
                    const isTarget = opt.abbr === currentItem.abbr;
                    const isChosen = resolved?.chosenAbbr === opt.abbr;

                    let btnStyle =
                      'border-neutral-200 bg-white text-neutral-900 hover:border-primary-400 hover:bg-primary-50/50';
                    if (resolved !== null) {
                      if (isTarget) {
                        btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                      } else if (isChosen && !isTarget) {
                        btnStyle = 'border-red-400 bg-red-50 text-red-900';
                      } else {
                        btnStyle = 'border-neutral-200 bg-neutral-50 text-neutral-400';
                      }
                    }

                    return (
                      <button
                        key={opt.abbr}
                        type="button"
                        disabled={resolved !== null}
                        onClick={() => handleChoiceSelect(opt)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3.5 text-start text-sm sm:text-base font-semibold transition-colors min-w-0 ${btnStyle}`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            dir="ltr"
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-600 tabular-nums"
                          >
                            {idx + 1}
                          </span>
                          <span dir="ltr" className="break-words">
                            {label}
                          </span>
                        </span>
                        {resolved !== null && isTarget && (
                          <span dir="ltr" className="text-xs font-bold text-emerald-700 shrink-0">
                            {opt.abbr}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                  <span dir="auto">{t('keyboardHintChoices')}</span>
                  {resolved === null && (
                    <button
                      type="button"
                      onClick={handleSkip}
                      dir="auto"
                      className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                    >
                      {t('skipButton')}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Typing Mode */}
            {answerMode === 'typing' && (
              <form onSubmit={handleTypingSubmit} className="space-y-3 min-w-0">
                <div className="flex flex-col sm:flex-row gap-2.5 min-w-0">
                  <input
                    ref={inputRef}
                    type="text"
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    disabled={resolved !== null}
                    autoComplete="off"
                    spellCheck={false}
                    dir="ltr"
                    placeholder={
                      direction === 'stateToCapital'
                        ? t('typingPlaceholderCapital')
                        : t('typingPlaceholderState')
                    }
                    className="flex-1 min-w-0 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-neutral-50"
                  />
                  {resolved === null ? (
                    <button
                      type="submit"
                      dir="auto"
                      className="btn btn-primary rounded-xl px-5 py-3 text-sm font-semibold shrink-0"
                    >
                      {t('submitButton')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={advanceQuestion}
                      dir="auto"
                      className="btn btn-primary rounded-xl px-5 py-3 text-sm font-semibold shrink-0"
                    >
                      {t('nextButton')}
                    </button>
                  )}
                </div>

                {hintShown && resolved === null && (
                  <p
                    dir="auto"
                    className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs sm:text-sm font-medium text-indigo-900 break-words"
                  >
                    {t('hintText', {
                      first: expectedText.charAt(0),
                      length: expectedText.replace(/\s+/g, '').length,
                    })}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                  <span dir="auto">{t('keyboardHintTyping')}</span>
                  {resolved === null && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setHintShown(true)}
                        disabled={hintShown}
                        dir="auto"
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                      >
                        {t('hintButton')}
                      </button>
                      <button
                        type="button"
                        onClick={handleSkip}
                        dir="auto"
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                      >
                        {t('skipButton')}
                      </button>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Instant Feedback Banner */}
            {resolved !== null && (
              <div
                className={`rounded-xl border p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 min-w-0 ${
                  resolved.correct
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                    : 'border-red-200 bg-red-50/80 text-red-900'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <p dir="auto" className="text-sm font-semibold break-words">
                    {resolved.correct
                      ? t('feedbackCorrect', {
                          state: currentItem.state,
                          capital: currentItem.capital,
                        })
                      : resolved.skipped
                        ? t('feedbackSkipped', {
                            state: currentItem.state,
                            capital: currentItem.capital,
                          })
                        : t('feedbackWrong', {
                            state: currentItem.state,
                            capital: currentItem.capital,
                            answer: resolved.userAnswer ?? '',
                          })}
                  </p>
                  {currentItem.nonLargestCapital && (
                    <p
                      dir="auto"
                      className="text-xs sm:text-sm text-amber-900/90 font-medium break-words"
                    >
                      {t('largestCityNote', {
                        largest: currentItem.largestCity,
                        capital: currentItem.capital,
                      })}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={advanceQuestion}
                  dir="auto"
                  className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-neutral-800 shrink-0"
                >
                  {t('nextButton')}
                </button>
              </div>
            )}
          </>
        ) : (
          /* Round Complete Summary & Automatic Mistake Review List */
          <div className="space-y-5 min-w-0">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 min-w-0">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    dir="auto"
                    className="text-lg sm:text-2xl font-extrabold text-emerald-950 break-words"
                  >
                    {t('roundCompleteTitle')}
                  </h3>
                  {mistakeRecords.length === 0 && (
                    <span
                      dir="auto"
                      className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white"
                    >
                      {t('perfectRunBadge')}
                    </span>
                  )}
                </div>
                <p dir="auto" className="text-sm text-emerald-900 break-words">
                  {t('roundCompleteSummary', {
                    correct: correctCount,
                    total: deck.length,
                    accuracy: accuracyPct,
                    time: formatElapsedSeconds(elapsedSec),
                  })}
                </p>
                {trickyRecords.length > 0 && (
                  <p dir="auto" className="text-xs sm:text-sm text-emerald-800 font-medium break-words">
                    {t('trickyAccuracyNote', {
                      correct: trickyCorrectCount,
                      total: trickyRecords.length,
                    })}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {mistakeRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryMistakes}
                    dir="auto"
                    className="rounded-lg bg-amber-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
                  >
                    {t('retryMistakesButton', { count: mistakeRecords.length })}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startSession(direction, answerMode, region, deckPreset)}
                  dir="auto"
                  className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  {t('playAgainButton')}
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  dir="auto"
                  className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {copied ? t('copied') : t('copySummaryButton')}
                </button>
              </div>
            </div>

            {/* Automatic Mistake Review List */}
            {mistakeRecords.length > 0 && (
              <div className="space-y-3 min-w-0">
                <h4
                  dir="auto"
                  className="text-base font-bold text-neutral-900 break-words"
                >
                  {t('mistakesHeading', { count: mistakeRecords.length })}
                </h4>
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th
                          scope="col"
                          className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('colState')}
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('colCapital')}
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('colLargestCity')}
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('colYourAnswer')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {mistakeRecords.map((rec) => (
                        <tr key={rec.item.abbr}>
                          <th
                            scope="row"
                            dir="ltr"
                            className="px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                          >
                            {rec.item.state}{' '}
                            <span className="text-xs font-normal text-neutral-500">
                              ({rec.item.abbr})
                            </span>
                          </th>
                          <td
                            dir="ltr"
                            className="px-3 py-2.5 text-start font-semibold text-emerald-700 whitespace-nowrap"
                          >
                            {rec.item.capital}
                          </td>
                          <td dir="auto" className="px-3 py-2.5 text-start text-neutral-700 whitespace-nowrap">
                            {rec.item.nonLargestCapital ? (
                              <span dir="ltr">{rec.item.largestCity}</span>
                            ) : (
                              <span className="text-neutral-500">{t('sameAsCapitalTag')}</span>
                            )}
                          </td>
                          <td dir="auto" className="px-3 py-2.5 text-start text-red-700 whitespace-nowrap">
                            {rec.skipped || !rec.userAnswer ? (
                              <span>{t('skippedTag')}</span>
                            ) : (
                              <span dir="ltr">{rec.userAnswer}</span>
                            )}
                          </td>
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
    </div>
  );
}
