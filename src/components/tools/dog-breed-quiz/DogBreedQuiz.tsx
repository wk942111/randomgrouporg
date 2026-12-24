'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  DOG_BREED_GROUPS,
  DOG_BREED_PROFILES,
  PROFILE_BY_ID,
  buildDogQuestion,
  buildShuffledDeckIds,
  getFilteredDogPool,
  type DogBreedProfile,
  type DogGroupFilter,
  type DogLevel,
  type DogQuizOption,
  type GeneratedDogQuestion,
  type QuizMode,
  type RoundLength,
} from './dogBreedQuizData';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const QUIZ_MODES: readonly QuizMode[] = ['mixed', 'traits', 'attributes', 'groupClassify'] as const;
const ROUND_LENGTHS: readonly RoundLength[] = [10, 20, 'all'] as const;

function levelPillClass(level: DogLevel): string {
  if (level === 'low') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (level === 'moderate') return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-rose-50 text-rose-800 border-rose-200';
}

export function DogBreedQuiz() {
  const t = useTranslations('tools.dogBreedQuiz.ui');

  const [mode, setMode] = useState<QuizMode>('mixed');
  const [groupFilter, setGroupFilter] = useState<DogGroupFilter>('all');
  const [roundLength, setRoundLength] = useState<RoundLength>(10);

  // Without-replacement deck state (hydrated in useEffect to avoid SSR mismatch)
  const [deckIds, setDeckIds] = useState<string[]>([]);
  const [deckIndex, setDeckIndex] = useState<number>(0);
  const [currentQuestion, setCurrentQuestion] = useState<GeneratedDogQuestion | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [deckCompleted, setDeckCompleted] = useState<boolean>(false);

  // Mistake review queue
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

  const activePool = useMemo(() => getFilteredDogPool(groupFilter), [groupFilter]);

  const startFreshDeck = useCallback(
    (
      nextMode: QuizMode,
      nextPool: readonly DogBreedProfile[],
      nextRoundLength: RoundLength,
      useReview: boolean,
      currentMistakes: readonly string[]
    ) => {
      const sourceProfiles =
        useReview && currentMistakes.length > 0
          ? currentMistakes
              .map((id) => PROFILE_BY_ID[id])
              .filter((item): item is DogBreedProfile => Boolean(item))
          : nextPool;

      const effectiveLength: RoundLength = useReview ? 'all' : nextRoundLength;
      const shuffledIds = buildShuffledDeckIds(sourceProfiles, effectiveLength);

      setDeckIds(shuffledIds);
      setDeckIndex(0);
      setSelectedOptionId(null);
      setDeckCompleted(false);

      if (shuffledIds.length > 0) {
        const firstProfile = PROFILE_BY_ID[shuffledIds[0]];
        if (firstProfile) {
          setCurrentQuestion(buildDogQuestion(firstProfile, nextMode, nextPool));
          return;
        }
      }
      setCurrentQuestion(null);
    },
    []
  );

  useEffect(() => {
    if (reviewMode) return;
    startFreshDeck(mode, activePool, roundLength, false, []);
  }, [mode, activePool, roundLength, reviewMode, startFreshDeck]);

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
      startFreshDeck(nextMode, activePool, roundLength, true, mistakeIds);
    }
  };

  const handleGroupChange = (nextGroup: DogGroupFilter) => {
    setGroupFilter(nextGroup);
    setReviewMode(false);
  };

  const handleRoundLengthChange = (nextLength: RoundLength) => {
    setRoundLength(nextLength);
    setReviewMode(false);
  };

  const handleToggleReviewMode = () => {
    if (mistakeIds.length === 0) return;
    if (reviewMode) {
      setReviewMode(false);
      startFreshDeck(mode, activePool, roundLength, false, []);
    } else {
      setReviewMode(true);
      startFreshDeck(mode, activePool, roundLength, true, mistakeIds);
    }
  };

  const handleResetSession = () => {
    setAnsweredCount(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setMistakeIds([]);
    setReviewMode(false);
    startFreshDeck(mode, activePool, roundLength, false, []);
  };

  const handleSelectOption = (option: DogQuizOption) => {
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
    setCurrentQuestion(buildDogQuestion(nextProfile, mode, activePool));
  };

  const handleRestartDeck = () => {
    if (reviewMode) {
      if (mistakeIds.length === 0) {
        setReviewMode(false);
        startFreshDeck(mode, activePool, roundLength, false, []);
      } else {
        startFreshDeck(mode, activePool, roundLength, true, mistakeIds);
      }
    } else {
      startFreshDeck(mode, activePool, roundLength, false, []);
    }
  };

  const formatOptionLabel = (option: DogQuizOption): string => {
    if (option.sizeKey) return t(`sizes.${option.sizeKey}`);
    if (option.levelKey) return t(`levels.${option.levelKey}`);
    if (option.groupKey) return t(`groups.${option.groupKey}`);
    return option.label;
  };

  const formatMistakeStudyText = () => {
    const header = `${t('exportHeader')} (${mistakeIds.length})`;
    const lines = mistakeIds
      .map((id, idx) => {
        const breed = PROFILE_BY_ID[id];
        if (!breed) return null;
        return [
          `${idx + 1}. ${breed.name} — ${t(`groups.${breed.group}`)}`,
          `   ${t('cardOrigin')}: ${breed.origin} | ${t('cardSize')}: ${t(`sizes.${breed.size}`)} (${breed.weightRange})`,
          `   ${t('cardShedding')}: ${t(`levels.${breed.shedding}`)} | ${t('cardEnergy')}: ${t(`levels.${breed.energy}`)}`,
          `   ${t('cardFact')}: ${breed.funFact}`,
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
    downloadText('dog-breed-quiz-mistake-notes.txt', formatMistakeStudyText(), 'text/plain');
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

  const progressPct =
    deckIds.length > 0
      ? Math.min(100, Math.round(((deckCompleted ? deckIds.length : deckIndex + 1) / deckIds.length) * 100))
      : 0;

  return (
    <div className="space-y-5 min-w-0">
      {/* Control panel */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-5 space-y-4 min-w-0">
        {/* Quiz Mode */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('modeLabel')}
            </span>
            <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
              {t('poolSummary', { count: activePool.length, total: DOG_BREED_PROFILES.length })}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 min-w-0">
            {QUIZ_MODES.map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleModeChange(m)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition-colors text-start break-words min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                  }`}
                >
                  <span dir="auto">{t(`modes.${m}`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Group Filter + Round Length */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0">
          <div className="lg:col-span-2 space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('groupLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => handleGroupChange('all')}
                aria-pressed={groupFilter === 'all'}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors break-words ${
                  groupFilter === 'all'
                    ? 'border-primary-600 bg-primary-50 text-primary-800'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                }`}
              >
                <span dir="auto">{t('groups.all')}</span>
              </button>
              {DOG_BREED_GROUPS.map((g) => {
                const active = groupFilter === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGroupChange(g)}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors break-words ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <span dir="auto">{t(`groups.${g}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('roundLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {ROUND_LENGTHS.map((len) => {
                const active = roundLength === len && !reviewMode;
                return (
                  <button
                    key={String(len)}
                    type="button"
                    onClick={() => handleRoundLengthChange(len)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors break-words ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <span dir="auto">
                      {len === 'all' ? t('roundAll', { count: activePool.length }) : t('roundCount', { count: len })}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Scoreboard & Action Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
        <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 min-w-0">
          <div dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
            {t('statProgress')}
          </div>
          <div dir="ltr" className="mt-0.5 text-base sm:text-lg font-bold text-neutral-900 tabular-nums">
            {deckIds.length > 0 ? `${Math.min(deckIndex + 1, deckIds.length)} / ${deckIds.length}` : '0 / 0'}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 min-w-0">
          <div dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
            {t('statAccuracy')}
          </div>
          <div dir="ltr" className="mt-0.5 text-base sm:text-lg font-bold text-primary-700 tabular-nums">
            {answeredCount > 0 ? `${accuracyPct}% (${correctCount}/${answeredCount})` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 min-w-0">
          <div dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
            {t('statStreak')}
          </div>
          <div dir="ltr" className="mt-0.5 text-base sm:text-lg font-bold text-emerald-700 tabular-nums">
            {streak} <span className="text-xs font-normal text-neutral-500">/ {bestStreak}</span>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 min-w-0">
          <div dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
            {t('statMistakes')}
          </div>
          <div dir="ltr" className="mt-0.5 text-base sm:text-lg font-bold text-rose-700 tabular-nums">
            {mistakeIds.length}
          </div>
        </div>
      </div>

      {/* Mode actions & progress bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleToggleReviewMode}
            disabled={mistakeIds.length === 0}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors break-words ${
              reviewMode
                ? 'border-rose-600 bg-rose-600 text-white'
                : mistakeIds.length > 0
                  ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                  : 'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed'
            }`}
          >
            <span dir="auto">
              {reviewMode
                ? t('exitReviewButton')
                : t('reviewMistakesButton', { count: mistakeIds.length })}
            </span>
          </button>

          <button
            type="button"
            onClick={handleResetSession}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            <span dir="auto">{t('resetSessionButton')}</span>
          </button>
        </div>

        {reviewMode && (
          <span
            dir="auto"
            className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800"
          >
            {t('reviewActiveBadge')}
          </span>
        )}
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
        <div
          className="h-full rounded-full bg-primary-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Quiz Arena */}
      <div aria-live="polite" className="min-w-0">
        {deckCompleted ? (
          <div className="rounded-2xl border border-primary-200 bg-primary-50/40 p-5 sm:p-6 space-y-4 text-center min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {reviewMode ? t('reviewCompleteTitle') : t('roundCompleteTitle')}
            </h2>
            <p dir="auto" className="text-sm text-neutral-700 break-words max-w-xl mx-auto">
              {t('roundCompleteSummary', {
                correct: correctCount,
                total: answeredCount,
                accuracy: accuracyPct,
                bestStreak,
              })}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRestartDeck}
                className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
              >
                <span dir="auto">{t('playNewRoundButton')}</span>
              </button>
              {mistakeIds.length > 0 && !reviewMode && (
                <button
                  type="button"
                  onClick={handleToggleReviewMode}
                  className="rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                >
                  <span dir="auto">{t('reviewMistakesButton', { count: mistakeIds.length })}</span>
                </button>
              )}
            </div>
          </div>
        ) : currentQuestion ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm space-y-5 min-w-0">
            {/* Question header badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs font-semibold text-primary-800"
              >
                {t(`questionKindBadge.${currentQuestion.kind}`)}
              </span>
              <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                {t('questionCounter', { current: deckIndex + 1, total: deckIds.length })}
              </span>
            </div>

            {/* Question prompt */}
            <div className="space-y-3 min-w-0">
              {currentQuestion.kind === 'traits' ? (
                <>
                  <p dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                    {t('promptTraits')}
                  </p>
                  <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-3.5 sm:p-4 space-y-2.5 min-w-0">
                    <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words">
                      {currentQuestion.profile.traitClue}
                    </p>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-700">
                        <strong dir="auto">{t('hintSize')}:</strong>{' '}
                        <span dir="auto">{t(`sizes.${currentQuestion.profile.size}`)}</span>
                      </span>
                      <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-700">
                        <strong dir="auto">{t('hintEnergy')}:</strong>{' '}
                        <span dir="auto">{t(`levels.${currentQuestion.profile.energy}`)}</span>
                      </span>
                      <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-700">
                        <strong dir="auto">{t('hintCoat')}:</strong>{' '}
                        <span dir="auto">{currentQuestion.profile.coat}</span>
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                    {currentQuestion.kind === 'origin' &&
                      t('promptOrigin', { breed: currentQuestion.profile.name })}
                    {currentQuestion.kind === 'size' &&
                      t('promptSize', { breed: currentQuestion.profile.name })}
                    {currentQuestion.kind === 'shedding' &&
                      t('promptShedding', { breed: currentQuestion.profile.name })}
                    {currentQuestion.kind === 'groupClassify' &&
                      t('promptGroup', { breed: currentQuestion.profile.name })}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-700 min-w-0">
                    <span dir="auto" className="font-semibold text-neutral-900">
                      {currentQuestion.profile.name}
                    </span>
                    <span className="text-neutral-300" aria-hidden="true">
                      •
                    </span>
                    <span dir="auto" className="break-words">
                      {currentQuestion.profile.coat}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Answer options */}
            <div
              className={`grid grid-cols-1 ${
                currentQuestion.options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
              } gap-2.5 min-w-0`}
            >
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOptionId === option.id;
                const isAnswered = selectedOptionId !== null;
                let buttonClass =
                  'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';
                if (isAnswered) {
                  if (option.isCorrect) {
                    buttonClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    buttonClass = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    buttonClass = 'border-neutral-200 bg-neutral-50 text-neutral-400';
                  }
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(option)}
                    className={`flex items-start gap-2.5 rounded-xl border-2 px-3.5 py-3 text-start transition-colors min-w-0 ${buttonClass}`}
                  >
                    <span
                      dir="ltr"
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-700"
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span dir="auto" className="text-sm font-semibold leading-snug break-words min-w-0">
                      {formatOptionLabel(option)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Post-answer Explanation & Breed Fact Card */}
            {selectedOption && correctOption && (
              <div
                className={`rounded-xl border p-4 space-y-3.5 min-w-0 ${
                  selectedOption.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-rose-200 bg-rose-50/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <p
                    dir="auto"
                    className={`text-sm font-bold break-words ${
                      selectedOption.isCorrect ? 'text-emerald-900' : 'text-rose-900'
                    }`}
                  >
                    {selectedOption.isCorrect
                      ? t('feedbackCorrect')
                      : t('feedbackIncorrect', { answer: formatOptionLabel(correctOption) })}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-lg bg-primary-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    <span dir="auto">
                      {deckIndex + 1 >= deckIds.length ? t('finishRoundButton') : t('nextQuestionButton')}
                    </span>
                  </button>
                </div>

                {/* Breed profile details */}
                <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 space-y-2.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div dir="auto" className="text-sm sm:text-base font-bold text-neutral-900 break-words">
                      {currentQuestion.profile.name}
                    </div>
                    <span
                      dir="auto"
                      className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-800"
                    >
                      {t(`groups.${currentQuestion.profile.group}`)}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs min-w-0">
                    <div className="rounded-lg bg-neutral-50 px-2.5 py-2 min-w-0">
                      <dt dir="auto" className="text-neutral-500 font-medium">
                        {t('cardOrigin')}
                      </dt>
                      <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                        {currentQuestion.profile.origin}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-neutral-50 px-2.5 py-2 min-w-0">
                      <dt dir="auto" className="text-neutral-500 font-medium">
                        {t('cardSize')}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-neutral-900 break-words">
                        <span dir="auto">{t(`sizes.${currentQuestion.profile.size}`)}</span>{' '}
                        <span dir="ltr" className="text-neutral-600 font-normal tabular-nums">
                          ({currentQuestion.profile.weightRange})
                        </span>
                      </dd>
                    </div>
                    <div className="rounded-lg bg-neutral-50 px-2.5 py-2 min-w-0">
                      <dt dir="auto" className="text-neutral-500 font-medium">
                        {t('cardShedding')}
                      </dt>
                      <dd className="mt-1">
                        <span
                          dir="auto"
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${levelPillClass(
                            currentQuestion.profile.shedding
                          )}`}
                        >
                          {t(`levels.${currentQuestion.profile.shedding}`)}
                        </span>
                      </dd>
                    </div>
                    <div className="rounded-lg bg-neutral-50 px-2.5 py-2 min-w-0">
                      <dt dir="auto" className="text-neutral-500 font-medium">
                        {t('cardEnergy')}
                      </dt>
                      <dd className="mt-1">
                        <span
                          dir="auto"
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${levelPillClass(
                            currentQuestion.profile.energy
                          )}`}
                        >
                          {t(`levels.${currentQuestion.profile.energy}`)}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <p dir="auto" className="text-xs sm:text-sm leading-relaxed text-neutral-700 break-words pt-1">
                    <strong className="text-neutral-900">{t('cardFact')}:</strong>{' '}
                    {currentQuestion.profile.funFact}
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
            <span dir="auto">{t('loadingDeck')}</span>
          </div>
        )}
      </div>

      {/* Mistake Notebook & Export */}
      {mistakeIds.length > 0 && (
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/30 p-4 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-bold text-neutral-900 break-words">
              {t('mistakeListTitle', { count: mistakeIds.length })}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyMistakes}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                <span dir="auto">{copiedNotes ? t('copiedButton') : t('copyNotesButton')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadMistakes}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                <span dir="auto">{t('exportNotesButton')}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 min-w-0">
            {mistakeIds.map((id) => {
              const breed = PROFILE_BY_ID[id];
              if (!breed) return null;
              return (
                <span
                  key={id}
                  dir="auto"
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 break-words"
                >
                  <span>{breed.name}</span>
                  <span className="text-neutral-400">·</span>
                  <span className="text-neutral-500">{t(`groups.${breed.group}`)}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
