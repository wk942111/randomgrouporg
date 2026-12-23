'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  FLOWER_CATEGORIES,
  FLOWER_QUIZ_PROFILES,
  PROFILE_BY_ID,
  TINT_HEX,
  buildFlowerQuestion,
  buildShuffledDeckIds,
  getFilteredFlowerPool,
  type FlowerCategoryFilter,
  type FlowerPoolTier,
  type FlowerQuizOption,
  type FlowerQuizProfile,
  type GeneratedFlowerQuestion,
  type QuizMode,
} from '@/utils/flowerQuizData';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const QUIZ_MODES: readonly QuizMode[] = ['mixed', 'traits', 'floriography', 'seasonFamily'] as const;

export function FlowerQuiz() {
  const t = useTranslations('tools.flowerQuiz.ui');

  const [mode, setMode] = useState<QuizMode>('mixed');
  const [poolTier, setPoolTier] = useState<FlowerPoolTier>('common');
  const [category, setCategory] = useState<FlowerCategoryFilter>('all');

  // Without-replacement deck state (initialized in useEffect to guarantee SSR/client hydration parity)
  const [deckIds, setDeckIds] = useState<string[]>([]);
  const [deckIndex, setDeckIndex] = useState<number>(0);
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedFlowerQuestion | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [deckCompleted, setDeckCompleted] = useState<boolean>(false);

  // Mistake collection & targeted re-quiz queue
  const [mistakeIds, setMistakeIds] = useState<string[]>([]);
  const [reviewMode, setReviewMode] = useState<boolean>(false);

  // Session statistics
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);

  // Copy feedback
  const [copiedNotes, setCopiedNotes] = useState<boolean>(false);
  const copyTimerRef = useRef<number>();

  const activePool = useMemo(
    () => getFilteredFlowerPool(poolTier, category),
    [poolTier, category]
  );

  const startFreshDeck = useCallback(
    (
      nextMode: QuizMode,
      nextPool: readonly FlowerQuizProfile[],
      useReview: boolean,
      currentMistakes: readonly string[]
    ) => {
      const sourceProfiles =
        useReview && currentMistakes.length > 0
          ? currentMistakes
              .map((id) => PROFILE_BY_ID[id])
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
          : nextPool;

      const shuffledIds = buildShuffledDeckIds(sourceProfiles);
      setDeckIds(shuffledIds);
      setDeckIndex(0);
      setSelectedOptionId(null);
      setDeckCompleted(false);

      if (shuffledIds.length > 0) {
        const firstProfile = PROFILE_BY_ID[shuffledIds[0]];
        if (firstProfile) {
          setCurrentQuestion(buildFlowerQuestion(firstProfile, nextMode, nextPool));
          return;
        }
      }
      setCurrentQuestion(null);
    },
    []
  );

  useEffect(() => {
    if (reviewMode) return;
    startFreshDeck(mode, activePool, false, []);
  }, [mode, activePool, reviewMode, startFreshDeck]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleModeChange = (nextMode: QuizMode) => {
    setMode(nextMode);
    if (reviewMode && mistakeIds.length > 0) {
      startFreshDeck(nextMode, activePool, true, mistakeIds);
    }
  };

  const handleTierChange = (nextTier: FlowerPoolTier) => {
    setPoolTier(nextTier);
    setReviewMode(false);
  };

  const handleCategoryChange = (nextCategory: FlowerCategoryFilter) => {
    setCategory(nextCategory);
    setReviewMode(false);
  };

  const handleToggleReviewMode = () => {
    if (mistakeIds.length === 0) return;
    if (reviewMode) {
      setReviewMode(false);
      startFreshDeck(mode, activePool, false, []);
    } else {
      setReviewMode(true);
      startFreshDeck(mode, activePool, true, mistakeIds);
    }
  };

  const handleResetSession = () => {
    setAnsweredCount(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setMistakeIds([]);
    setReviewMode(false);
    startFreshDeck(mode, activePool, false, []);
  };

  const handleSelectOption = (option: FlowerQuizOption) => {
    if (!currentQuestion || selectedOptionId !== null) return;
    setSelectedOptionId(option.id);
    setAnsweredCount((c) => c + 1);

    const targetId = currentQuestion.profile.id;
    if (option.isCorrect) {
      setCorrectCount((c) => c + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      if (reviewMode) {
        setMistakeIds((prev) => prev.filter((id) => id !== targetId));
      }
    } else {
      setStreak(0);
      setMistakeIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    }
  };

  const handleNextQuestion = () => {
    const nextIdx = deckIndex + 1;
    if (nextIdx >= deckIds.length) {
      setDeckCompleted(true);
      setSelectedOptionId(null);
      return;
    }

    const nextProfile = PROFILE_BY_ID[deckIds[nextIdx]];
    if (!nextProfile) {
      setDeckCompleted(true);
      return;
    }

    setDeckIndex(nextIdx);
    setSelectedOptionId(null);
    setCurrentQuestion(buildFlowerQuestion(nextProfile, mode, activePool));
  };

  const handleRestartDeck = () => {
    if (reviewMode) {
      if (mistakeIds.length === 0) {
        setReviewMode(false);
        startFreshDeck(mode, activePool, false, []);
      } else {
        startFreshDeck(mode, activePool, true, mistakeIds);
      }
    } else {
      startFreshDeck(mode, activePool, false, []);
    }
  };

  const formatMistakeStudyText = () => {
    const header = `${t('exportHeader')} (${mistakeIds.length})`;
    const lines = mistakeIds
      .map((id, idx) => {
        const p = PROFILE_BY_ID[id];
        if (!p) return null;
        return [
          `${idx + 1}. ${p.commonName} (${p.scientificName})`,
          `   ${t('cardFamily')}: ${p.family} | ${t('cardSeason')}: ${t(`seasons.${p.primarySeason}`)} (${p.bloomWindow})`,
          `   ${t('cardSymbolism')}: ${p.floriographyClue}`,
          `   ${t('cardCare')}: ${p.careTip}`,
        ].join('\n');
      })
      .filter(Boolean);
    return `${header}\n\n${lines.join('\n\n')}\n`;
  };

  const handleCopyMistakes = async () => {
    if (mistakeIds.length === 0) return;
    const ok = await copyText(formatMistakeStudyText());
    if (ok) {
      setCopiedNotes(true);
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedNotes(false), 2000);
    }
  };

  const handleDownloadMistakes = () => {
    if (mistakeIds.length === 0) return;
    downloadText('flower-quiz-mistake-notes.txt', formatMistakeStudyText(), 'text/plain');
  };

  const accuracyPct = useMemo(
    () => (answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0),
    [answeredCount, correctCount]
  );

  const selectedOption = useMemo(
    () => currentQuestion?.options.find((o) => o.id === selectedOptionId) ?? null,
    [currentQuestion, selectedOptionId]
  );

  const correctOption = useMemo(
    () => currentQuestion?.options.find((o) => o.isCorrect) ?? null,
    [currentQuestion]
  );

  const formatOptionLabel = (option: FlowerQuizOption) => {
    if (option.seasonKey) {
      return t(`seasons.${option.seasonKey}`);
    }
    return option.label;
  };

  const renderPromptHeading = (question: GeneratedFlowerQuestion) => {
    switch (question.kind) {
      case 'traits':
        return t('promptTraits');
      case 'floriography':
        return t('promptFloriography');
      case 'family':
        return t('promptFamily', { flower: question.profile.commonName });
      case 'season':
        return t('promptSeason', { flower: question.profile.commonName });
    }
  };

  return (
    <div className="card bg-white p-4 sm:p-6 min-w-0 space-y-5">
      {/* 1. Top Mode Tabs & Utility Actions */}
      <div className="flex flex-col gap-3 pb-4 border-b border-neutral-200 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div
            role="tablist"
            aria-label={t('modeGroupLabel')}
            className="flex flex-wrap items-center gap-1.5 min-w-0"
          >
            {QUIZ_MODES.map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleModeChange(tab)}
                  className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {t(`modes.${tab}`)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleToggleReviewMode}
              disabled={mistakeIds.length === 0}
              className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                reviewMode
                  ? 'border-amber-600 bg-amber-100 text-amber-900'
                  : mistakeIds.length > 0
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-400 cursor-not-allowed'
              }`}
            >
              {t('reviewQueueButton', { count: mistakeIds.length })}
            </button>

            <button
              type="button"
              onClick={handleResetSession}
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              {t('resetButton')}
            </button>
          </div>
        </div>

        {/* Pool Tier + Category Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('poolLabel')}
            </span>
            {(['common', 'advanced'] as const).map((tier) => {
              const active = poolTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => handleTierChange(tier)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {t(`pools.${tier}`)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('categoryLabel')}
            </span>
            {(['all', ...FLOWER_CATEGORIES] as const).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-primary-100 text-primary-900 ring-1 ring-primary-300'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {t(`categories.${cat}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Scoreboard & Deck Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-neutral-50 border border-neutral-200/80 px-3 py-2 text-xs sm:text-sm text-neutral-700 min-w-0">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span>
              {t('statProgress')}:{' '}
              <strong dir="ltr" className="tabular-nums text-neutral-900">
                {deckIds.length > 0 ? Math.min(deckIndex + 1, deckIds.length) : 0}/{deckIds.length}
              </strong>
            </span>
            <span>
              {t('statScore')}:{' '}
              <strong dir="ltr" className="tabular-nums text-neutral-900">
                {correctCount}/{answeredCount}
              </strong>
            </span>
            <span>
              {t('statAccuracy')}:{' '}
              <strong dir="ltr" className="tabular-nums text-neutral-900">
                {accuracyPct}%
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span>
              {t('statStreak')}:{' '}
              <strong dir="ltr" className="tabular-nums text-primary-700">
                {streak}
              </strong>
              {bestStreak > 0 && (
                <span dir="ltr" className="ms-1 text-xs text-neutral-500 tabular-nums">
                  ({t('statBest', { best: bestStreak })})
                </span>
              )}
            </span>
          </div>
        </div>

        {reviewMode && (
          <div
            dir="auto"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-900"
          >
            <span>{t('reviewActiveBanner', { count: mistakeIds.length })}</span>
            <button
              type="button"
              onClick={handleToggleReviewMode}
              className="font-semibold underline hover:text-amber-700"
            >
              {t('exitReviewButton')}
            </button>
          </div>
        )}
      </div>

      {/* 2. Active Question Stage or Deck Complete Screen */}
      {deckCompleted ? (
        <div
          aria-live="polite"
          className="rounded-2xl border border-primary-200 bg-primary-50/50 p-5 sm:p-6 text-center space-y-4 min-w-0"
        >
          <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {reviewMode ? t('reviewCompleteTitle') : t('deckCompleteTitle')}
          </h3>
          <p dir="auto" className="text-sm sm:text-base text-neutral-700 break-words">
            {t('deckCompleteSummary', {
              correct: correctCount,
              total: answeredCount,
              accuracy: accuracyPct,
              best: bestStreak,
            })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleRestartDeck}
              className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {t('startNewDeckButton')}
            </button>
            {!reviewMode && mistakeIds.length > 0 && (
              <button
                type="button"
                onClick={handleToggleReviewMode}
                className="rounded-xl border border-amber-400 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
              >
                {t('drillMistakesButton', { count: mistakeIds.length })}
              </button>
            )}
          </div>
        </div>
      ) : !currentQuestion ? (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
          {t('loadingDeck')}
        </div>
      ) : (
        <div className="space-y-5 min-w-0">
          {/* Prompt Box */}
          <div className="rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/70 via-white to-neutral-50 p-4 sm:p-6 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                  {t(`badges.${currentQuestion.kind}`)}
                </span>
                <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                  {t(`categories.${currentQuestion.profile.category}`)}
                </span>
              </div>

              {/* Subtle Palette Swatches (shown in traits & floriography modes as visual hint) */}
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                {currentQuestion.profile.colors.slice(0, 4).map((tint) => (
                  <span
                    key={tint}
                    className="inline-block h-3.5 w-3.5 rounded-full border border-neutral-300 shadow-sm"
                    style={{ backgroundColor: TINT_HEX[tint] }}
                  />
                ))}
              </div>
            </div>

            <h3
              dir="auto"
              className="text-base sm:text-xl font-bold text-neutral-900 leading-snug break-words"
            >
              {renderPromptHeading(currentQuestion)}
            </h3>

            {/* Mode-Specific Clue Body */}
            {currentQuestion.kind === 'traits' && (
              <div className="space-y-2.5 min-w-0">
                <p dir="ltr" className="text-sm sm:text-base text-neutral-800 leading-relaxed break-words">
                  {currentQuestion.profile.morphologyClue}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                  <span className="rounded-md bg-white border border-neutral-200 px-2 py-1">
                    {t('hintBloomWindow')}:{' '}
                    <strong dir="ltr" className="text-neutral-900">
                      {currentQuestion.profile.bloomWindow}
                    </strong>
                  </span>
                  <span className="rounded-md bg-white border border-neutral-200 px-2 py-1">
                    {t('hintColors')}:{' '}
                    <strong className="text-neutral-900">
                      {currentQuestion.profile.colors.map((c) => t(`colors.${c}`)).join(' · ')}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {currentQuestion.kind === 'floriography' && (
              <div className="space-y-2.5 min-w-0">
                <p dir="ltr" className="text-sm sm:text-base text-neutral-800 leading-relaxed break-words">
                  “{currentQuestion.profile.floriographyClue}”
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                  <span className="rounded-md bg-white border border-neutral-200 px-2 py-1">
                    {t('cardSeason')}:{' '}
                    <strong className="text-neutral-900">
                      {t(`seasons.${currentQuestion.profile.primarySeason}`)}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {currentQuestion.kind === 'family' && (
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="rounded-lg border border-primary-200 bg-white px-2.5 py-1 text-xs sm:text-sm font-mono italic text-primary-900"
                  >
                    {currentQuestion.profile.scientificName}
                  </span>
                  <span className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs text-neutral-700">
                    {t('cardSeason')}: {t(`seasons.${currentQuestion.profile.primarySeason}`)} (
                    <span dir="ltr">{currentQuestion.profile.bloomWindow}</span>)
                  </span>
                </div>
                <p dir="ltr" className="text-sm text-neutral-700 leading-relaxed break-words">
                  {currentQuestion.profile.morphologyClue}
                </p>
              </div>
            )}

            {currentQuestion.kind === 'season' && (
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="rounded-lg border border-primary-200 bg-white px-2.5 py-1 text-xs sm:text-sm font-mono italic text-primary-900"
                  >
                    {currentQuestion.profile.scientificName}
                  </span>
                  <span
                    dir="ltr"
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-mono text-neutral-700"
                  >
                    {currentQuestion.profile.family}
                  </span>
                </div>
                <p dir="ltr" className="text-sm text-neutral-700 leading-relaxed break-words">
                  {currentQuestion.profile.morphologyClue}
                </p>
              </div>
            )}
          </div>

          {/* 4 Answer Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            {currentQuestion.options.map((option, idx) => {
              const answered = selectedOptionId !== null;
              const isSelected = selectedOptionId === option.id;

              let buttonClass =
                'border-neutral-200 bg-white hover:border-primary-400 hover:bg-primary-50/40 text-neutral-900';
              if (answered) {
                if (option.isCorrect) {
                  buttonClass =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                } else if (isSelected) {
                  buttonClass =
                    'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
                } else {
                  buttonClass =
                    'border-neutral-200 bg-neutral-50/70 text-neutral-500 opacity-80';
                }
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(option)}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 sm:p-4 text-start transition-all min-w-0 ${buttonClass}`}
                >
                  <span
                    dir="ltr"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs font-bold text-neutral-700"
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      dir={option.seasonKey ? 'auto' : 'ltr'}
                      className="block text-sm sm:text-base font-bold break-words"
                    >
                      {formatOptionLabel(option)}
                    </span>
                    {option.sublabel && (
                      <span
                        dir="ltr"
                        className="block text-xs text-neutral-500 italic truncate"
                      >
                        {option.sublabel}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Feedback + Botanical Knowledge Card */}
          <div aria-live="polite" className="min-w-0">
            {selectedOption && correctOption && (
              <div className="space-y-4 min-w-0">
                <div
                  className={`rounded-xl border p-4 min-w-0 ${
                    selectedOption.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                      : 'border-rose-200 bg-rose-50/80 text-rose-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p dir="auto" className="text-sm sm:text-base font-bold break-words">
                      {selectedOption.isCorrect
                        ? t('feedbackCorrect', { answer: formatOptionLabel(correctOption) })
                        : t('feedbackWrong', { answer: formatOptionLabel(correctOption) })}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                      {deckIndex + 1 >= deckIds.length
                        ? t('finishDeckButton')
                        : t('nextQuestionButton')}
                    </button>
                  </div>
                </div>

                {/* Structured Botanical Card */}
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 sm:p-5 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-200/80">
                    <div className="min-w-0">
                      <h4 dir="ltr" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                        {currentQuestion.profile.commonName}{' '}
                        <span className="text-sm font-normal italic text-neutral-600">
                          ({currentQuestion.profile.scientificName})
                        </span>
                      </h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        dir="ltr"
                        className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono font-semibold text-primary-800"
                      >
                        {currentQuestion.profile.family}
                      </span>
                      <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-700">
                        {t(`seasons.${currentQuestion.profile.primarySeason}`)} ·{' '}
                        <span dir="ltr">{currentQuestion.profile.bloomWindow}</span>
                      </span>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm min-w-0">
                    <div className="rounded-xl border border-neutral-200/80 bg-white p-3 min-w-0">
                      <dt dir="auto" className="font-semibold text-neutral-500 mb-1">
                        {t('cardTaxonomy')}
                      </dt>
                      <dd dir="ltr" className="text-neutral-800 leading-relaxed break-words">
                        {currentQuestion.profile.seasonFamilyNote}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-neutral-200/80 bg-white p-3 min-w-0">
                      <dt dir="auto" className="font-semibold text-neutral-500 mb-1">
                        {t('cardSymbolism')}
                      </dt>
                      <dd dir="ltr" className="text-neutral-800 leading-relaxed break-words">
                        {currentQuestion.profile.floriographyClue}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-neutral-200/80 bg-white p-3 min-w-0">
                      <dt dir="auto" className="font-semibold text-neutral-500 mb-1">
                        {t('cardCare')}
                      </dt>
                      <dd dir="ltr" className="text-neutral-800 leading-relaxed break-words">
                        {currentQuestion.profile.careTip}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Mistake Review Study Strip */}
      {mistakeIds.length > 0 && (
        <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
            {t('mistakeSummaryLine', { count: mistakeIds.length })}
          </div>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleCopyMistakes}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {copiedNotes ? t('copiedButton') : t('copyNotesButton')}
            </button>
            <button
              type="button"
              onClick={handleDownloadMistakes}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('downloadNotesButton')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
