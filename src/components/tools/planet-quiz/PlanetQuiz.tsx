'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BODY_BY_ID,
  CelestialBody,
  CelestialBodyId,
  formatEarthRatio,
  formatMetricValue,
  formatRotation,
  generateClueQuestion,
  generateMixedQuestion,
  generateOrderChallenge,
  MultipleChoiceQuestion,
  OrderChallenge,
  OrderFilter,
  QuizMode,
  QuizScope,
} from '@/utils/planetQuizData';

const TIMED_DURATION_SEC = 60;

function PlanetEmblem({ body, large = false }: { body: CelestialBody; large?: boolean }) {
  const sizeClass = large ? 'w-10 h-10' : 'w-7 h-7';
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full shadow-inner ${sizeClass}`}
      style={{
        background: `radial-gradient(circle at 32% 30%, ${body.accent}, ${body.color} 72%)`,
      }}
    >
      {body.hasRing && (
        <span
          className="pointer-events-none absolute inset-x-[-28%] h-[34%] rounded-full border-2 opacity-80"
          style={{
            borderColor: body.accent,
            transform: 'rotate(-18deg)',
          }}
        />
      )}
    </span>
  );
}

export function PlanetQuiz() {
  const t = useTranslations('tools.planetQuiz.ui');

  const [mode, setMode] = useState<QuizMode>('clue');
  const [scope, setScope] = useState<QuizScope>('solarSystem');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [boardMode, setBoardMode] = useState<boolean>(false);

  // Targeted mistake review queue (stores body IDs missed by the learner)
  const [reviewQueue, setReviewQueue] = useState<CelestialBodyId[]>([]);
  const [reviewOnly, setReviewOnly] = useState<boolean>(false);

  // Scoreboard stats
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [recentTargets, setRecentTargets] = useState<CelestialBodyId[]>([]);

  // Clue / Timed multiple-choice state
  const [mcQuestion, setMcQuestion] = useState<MultipleChoiceQuestion>(() =>
    generateMixedQuestion('solarSystem')
  );
  const [selectedOption, setSelectedOption] = useState<CelestialBodyId | null>(null);

  // Order challenge state
  const [orderChallenge, setOrderChallenge] = useState<OrderChallenge>(() =>
    generateOrderChallenge('solarSystem', 'all')
  );
  const [userOrder, setUserOrder] = useState<CelestialBodyId[]>(
    () => orderChallenge.initialOrder
  );
  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [orderChecked, setOrderChecked] = useState<boolean>(false);

  // Timed Rapid-Fire state
  const [timedPhase, setTimedPhase] = useState<'idle' | 'running' | 'finished'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(TIMED_DURATION_SEC);
  const [timedScore, setTimedScore] = useState<number>(0);
  const [timedAttempts, setTimedAttempts] = useState<number>(0);
  const [timedStreak, setTimedStreak] = useState<number>(0);
  const [timedBestStreak, setTimedBestStreak] = useState<number>(0);
  const [timedFeedback, setTimedFeedback] = useState<{
    correct: boolean;
    bodyId: CelestialBodyId;
  } | null>(null);

  const enqueueMistake = useCallback((bodyId: CelestialBodyId) => {
    setReviewQueue((prev) => (prev.includes(bodyId) ? prev : [...prev, bodyId]));
  }, []);

  const resolveMistake = useCallback((bodyId: CelestialBodyId) => {
    setReviewQueue((prev) => {
      const next = prev.filter((id) => id !== bodyId);
      if (next.length === 0) {
        setReviewOnly(false);
      }
      return next;
    });
  }, []);

  const loadNextMultipleChoice = useCallback(
    (
      nextScope: QuizScope,
      useReview: boolean,
      queue: readonly CelestialBodyId[],
      exclude: readonly CelestialBodyId[]
    ) => {
      const forced = useReview && queue.length > 0 ? queue[0] : undefined;
      const nextQ = forced
        ? generateClueQuestion(nextScope, forced, exclude)
        : generateMixedQuestion(nextScope, undefined, exclude);
      setMcQuestion(nextQ);
      setSelectedOption(null);
      setRecentTargets((prev) => [...prev.slice(-4), nextQ.targetId]);
    },
    []
  );

  const loadNextOrder = useCallback(
    (
      nextScope: QuizScope,
      nextFilter: OrderFilter,
      useReview: boolean,
      queue: readonly CelestialBodyId[]
    ) => {
      const forced = useReview && queue.length > 0 ? queue[0] : undefined;
      const nextChallenge = generateOrderChallenge(nextScope, nextFilter, forced);
      setOrderChallenge(nextChallenge);
      setUserOrder(nextChallenge.initialOrder);
      setSwapIndex(null);
      setOrderChecked(false);
    },
    []
  );

  // Countdown tick for Timed Rapid-Fire
  useEffect(() => {
    if (mode !== 'timed' || timedPhase !== 'running') return;
    if (timeLeft <= 0) {
      setTimedPhase('finished');
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimedPhase('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, timedPhase, timeLeft]);

  const handleModeChange = (nextMode: QuizMode) => {
    setMode(nextMode);
    if (nextMode === 'clue') {
      loadNextMultipleChoice(scope, reviewOnly, reviewQueue, recentTargets);
    } else if (nextMode === 'order') {
      loadNextOrder(scope, orderFilter, reviewOnly, reviewQueue);
    } else {
      setTimedPhase('idle');
      setTimeLeft(TIMED_DURATION_SEC);
      setTimedScore(0);
      setTimedAttempts(0);
      setTimedStreak(0);
      setTimedBestStreak(0);
      setTimedFeedback(null);
    }
  };

  const handleScopeChange = (nextScope: QuizScope) => {
    setScope(nextScope);
    if (mode === 'order') {
      loadNextOrder(nextScope, orderFilter, reviewOnly, reviewQueue);
    } else {
      loadNextMultipleChoice(nextScope, reviewOnly, reviewQueue, []);
    }
  };

  const handleOrderFilterChange = (nextFilter: OrderFilter) => {
    setOrderFilter(nextFilter);
    loadNextOrder(scope, nextFilter, reviewOnly, reviewQueue);
  };

  const handleToggleReviewOnly = () => {
    if (reviewQueue.length === 0) return;
    const nextReview = !reviewOnly;
    setReviewOnly(nextReview);
    if (mode === 'timed') {
      setMode('clue');
      loadNextMultipleChoice(scope, nextReview, reviewQueue, []);
    } else if (mode === 'order') {
      loadNextOrder(scope, orderFilter, nextReview, reviewQueue);
    } else {
      loadNextMultipleChoice(scope, nextReview, reviewQueue, []);
    }
  };

  const handleSelectClueOption = (optionId: CelestialBodyId) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionId);
    const isCorrect = optionId === mcQuestion.targetId;
    setAnsweredCount((c) => c + 1);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      if (reviewQueue.includes(mcQuestion.targetId)) {
        resolveMistake(mcQuestion.targetId);
      }
    } else {
      setStreak(0);
      enqueueMistake(mcQuestion.targetId);
    }
  };

  const handleStartTimed = () => {
    setTimedPhase('running');
    setTimeLeft(TIMED_DURATION_SEC);
    setTimedScore(0);
    setTimedAttempts(0);
    setTimedStreak(0);
    setTimedBestStreak(0);
    setTimedFeedback(null);
    loadNextMultipleChoice(scope, false, [], []);
  };

  const handleSelectTimedOption = (optionId: CelestialBodyId) => {
    if (timedPhase !== 'running') return;
    const isCorrect = optionId === mcQuestion.targetId;
    setTimedAttempts((c) => c + 1);
    setAnsweredCount((c) => c + 1);
    setTimedFeedback({ correct: isCorrect, bodyId: mcQuestion.targetId });

    if (isCorrect) {
      setTimedScore((s) => s + 1);
      setCorrectCount((c) => c + 1);
      setTimedStreak((s) => {
        const next = s + 1;
        setTimedBestStreak((b) => Math.max(b, next));
        return next;
      });
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setTimedStreak(0);
      setStreak(0);
      enqueueMistake(mcQuestion.targetId);
    }

    // Immediately deal the next rapid-fire question
    const nextQ = generateMixedQuestion(scope, undefined, [mcQuestion.targetId]);
    setMcQuestion(nextQ);
    setSelectedOption(null);
  };

  const moveOrderItem = (index: number, delta: -1 | 1) => {
    if (orderChecked) return;
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= userOrder.length) return;
    setUserOrder((prev) => {
      const copy = [...prev];
      [copy[index], copy[targetIdx]] = [copy[targetIdx], copy[index]];
      return copy;
    });
    setSwapIndex(null);
  };

  const handleTapOrderCard = (index: number) => {
    if (orderChecked) return;
    if (swapIndex === null) {
      setSwapIndex(index);
      return;
    }
    if (swapIndex === index) {
      setSwapIndex(null);
      return;
    }
    setUserOrder((prev) => {
      const copy = [...prev];
      [copy[swapIndex], copy[index]] = [copy[index], copy[swapIndex]];
      return copy;
    });
    setSwapIndex(null);
  };

  const handleCheckOrder = () => {
    if (orderChecked) return;
    setOrderChecked(true);
    setSwapIndex(null);
    const allMatch = userOrder.every((id, idx) => id === orderChallenge.correctOrder[idx]);
    setAnsweredCount((c) => c + 1);
    if (allMatch) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      orderChallenge.correctOrder.forEach((id) => {
        if (reviewQueue.includes(id)) resolveMistake(id);
      });
    } else {
      setStreak(0);
      const wrongIds = userOrder.filter((id, idx) => id !== orderChallenge.correctOrder[idx]);
      if (wrongIds.length > 0) {
        enqueueMistake(wrongIds[0]);
      }
    }
  };

  const handleResetSession = () => {
    setAnsweredCount(0);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setReviewQueue([]);
    setReviewOnly(false);
    setRecentTargets([]);
    if (mode === 'order') {
      loadNextOrder(scope, orderFilter, false, []);
    } else if (mode === 'timed') {
      setTimedPhase('idle');
      setTimeLeft(TIMED_DURATION_SEC);
      setTimedScore(0);
      setTimedAttempts(0);
      setTimedStreak(0);
      setTimedBestStreak(0);
      setTimedFeedback(null);
    } else {
      loadNextMultipleChoice(scope, false, [], []);
    }
  };

  const accuracyPct = useMemo(
    () => (answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0),
    [answeredCount, correctCount]
  );

  const revealedBody: CelestialBody | null = useMemo(() => {
    if (mode === 'clue' && selectedOption !== null) {
      return BODY_BY_ID[mcQuestion.targetId];
    }
    if (mode === 'order' && orderChecked) {
      return BODY_BY_ID[orderChallenge.correctOrder[orderChallenge.correctOrder.length - 1]];
    }
    if (mode === 'timed' && timedFeedback) {
      return BODY_BY_ID[timedFeedback.bodyId];
    }
    return null;
  }, [mode, selectedOption, mcQuestion.targetId, orderChecked, orderChallenge.correctOrder, timedFeedback]);

  const orderPerfect =
    orderChecked && userOrder.every((id, idx) => id === orderChallenge.correctOrder[idx]);

  const mcPromptText =
    mcQuestion.kind === 'clue'
      ? t(`bodies.${mcQuestion.targetId}.${mcQuestion.clueVariant}`)
      : t(`comparePrompts.${mcQuestion.compareKind}`);

  return (
    <div
      className={`card bg-white min-w-0 transition-all ${
        boardMode ? 'p-4 sm:p-8 ring-2 ring-primary-500/40' : 'p-4 sm:p-6'
      }`}
    >
      {/* Top Mode Tabs + Utility Controls */}
      <div className="flex flex-col gap-3 pb-4 border-b border-neutral-200 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div
            role="tablist"
            aria-label={t('modeGroupLabel')}
            className="flex flex-wrap items-center gap-1.5 min-w-0"
          >
            {(['clue', 'order', 'timed'] as const).map((tab) => {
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
              onClick={() => setBoardMode((v) => !v)}
              aria-pressed={boardMode}
              className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                boardMode
                  ? 'border-primary-600 bg-primary-50 text-primary-800'
                  : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {boardMode ? t('boardModeExit') : t('boardModeToggle')}
            </button>

            <button
              type="button"
              onClick={handleToggleReviewOnly}
              disabled={reviewQueue.length === 0}
              className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                reviewOnly
                  ? 'border-amber-600 bg-amber-100 text-amber-900'
                  : reviewQueue.length > 0
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-400 cursor-not-allowed'
              }`}
            >
              {t('reviewQueueButton', { count: reviewQueue.length })}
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

        {/* Scope Selector + Score Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('scopeLabel')}
            </span>
            {(['planets', 'solarSystem'] as const).map((s) => {
              const active = scope === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleScopeChange(s)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {t(`scopes.${s}`)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-neutral-700 min-w-0">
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

        {reviewOnly && reviewQueue.length > 0 && (
          <div
            dir="auto"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-900"
          >
            <span>{t('reviewActiveBanner', { count: reviewQueue.length })}</span>
            <button
              type="button"
              onClick={() => setReviewOnly(false)}
              className="font-semibold underline hover:text-amber-700"
            >
              {t('exitReviewButton')}
            </button>
          </div>
        )}
      </div>

      {/* MODE 1: CLUE GUESS */}
      {mode === 'clue' && (
        <div className="mt-5 space-y-5 min-w-0">
          <div className="rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/70 via-white to-neutral-50 p-4 sm:p-6 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                {mcQuestion.kind === 'clue' ? t('badgeClue') : t('badgeCompare')}
              </span>
              <span dir="auto" className="text-xs font-medium text-neutral-500">
                {t(`categories.${BODY_BY_ID[mcQuestion.targetId].category}`)}
              </span>
            </div>

            <p
              dir="auto"
              className={`font-bold text-neutral-900 leading-snug break-words ${
                boardMode ? 'text-xl sm:text-3xl' : 'text-lg sm:text-2xl'
              }`}
            >
              {mcPromptText}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            {mcQuestion.options.map((optId, idx) => {
              const body = BODY_BY_ID[optId];
              const isSelected = selectedOption === optId;
              const isCorrectOption = optId === mcQuestion.targetId;
              const answered = selectedOption !== null;

              let cardStyle =
                'border-neutral-200 bg-white hover:border-primary-400 hover:bg-primary-50/40 text-neutral-900';
              if (answered) {
                if (isCorrectOption) {
                  cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                } else if (isSelected) {
                  cardStyle = 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
                } else {
                  cardStyle = 'border-neutral-200 bg-neutral-50/70 text-neutral-500 opacity-80';
                }
              }

              return (
                <button
                  key={optId}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectClueOption(optId)}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 sm:p-4 text-start transition-all min-w-0 ${cardStyle}`}
                >
                  <span
                    dir="ltr"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-600"
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <PlanetEmblem body={body} large={boardMode} />
                  <span className="min-w-0 flex-1">
                    <span
                      dir="auto"
                      className={`block font-bold break-words ${
                        boardMode ? 'text-lg sm:text-2xl' : 'text-base sm:text-lg'
                      }`}
                    >
                      {t(`bodies.${optId}.name`)}
                    </span>
                    <span dir="auto" className="block text-xs text-neutral-500 break-words">
                      {t(`categories.${body.category}`)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Feedback + Next Button */}
          <div aria-live="polite" className="space-y-4 min-w-0">
            {selectedOption !== null && (
              <div
                className={`rounded-xl border p-4 min-w-0 ${
                  selectedOption === mcQuestion.targetId
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                    : 'border-rose-200 bg-rose-50/80 text-rose-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p dir="auto" className="font-bold text-sm sm:text-base break-words">
                    {selectedOption === mcQuestion.targetId
                      ? t('feedbackCorrect', {
                          planet: t(`bodies.${mcQuestion.targetId}.name`),
                        })
                      : t('feedbackWrong', {
                          planet: t(`bodies.${mcQuestion.targetId}.name`),
                        })}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      loadNextMultipleChoice(scope, reviewOnly, reviewQueue, recentTargets)
                    }
                    className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    {t('nextQuestionButton')}
                  </button>
                </div>
                <p dir="auto" className="mt-2 text-sm leading-relaxed opacity-90 break-words">
                  {t(`bodies.${mcQuestion.targetId}.fact`)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: ORDER CHALLENGE */}
      {mode === 'order' && (
        <div className="mt-5 space-y-5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('orderFilterLabel')}
            </span>
            {(['all', 'size', 'distance', 'temperature', 'dayLength'] as const).map((f) => {
              const active = orderFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => handleOrderFilterChange(f)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-primary-600 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {t(`orderFilters.${f}`)}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-primary-100 bg-primary-50/50 p-4 sm:p-5 min-w-0">
            <p
              dir="auto"
              className={`font-bold text-neutral-900 break-words ${
                boardMode ? 'text-xl sm:text-3xl' : 'text-base sm:text-xl'
              }`}
            >
              {t(`orderPrompts.${orderChallenge.metric}`)}
            </p>
            <p dir="auto" className="mt-1.5 text-xs sm:text-sm text-neutral-600 break-words">
              {t('orderInstruction')}
            </p>
          </div>

          <ol className="space-y-2.5 min-w-0">
            {userOrder.map((bodyId, idx) => {
              const body = BODY_BY_ID[bodyId];
              const isSelectedSwap = swapIndex === idx;
              const matchesCorrect = orderChecked && orderChallenge.correctOrder[idx] === bodyId;

              let rowClass = 'border-neutral-200 bg-white';
              if (orderChecked) {
                rowClass = matchesCorrect
                  ? 'border-emerald-400 bg-emerald-50/70'
                  : 'border-rose-400 bg-rose-50/70';
              } else if (isSelectedSwap) {
                rowClass = 'border-primary-500 bg-primary-50 ring-2 ring-primary-300';
              }

              return (
                <li
                  key={bodyId}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 sm:p-3.5 transition-all min-w-0 ${rowClass}`}
                >
                  <button
                    type="button"
                    disabled={orderChecked}
                    onClick={() => handleTapOrderCard(idx)}
                    className="flex flex-1 items-center gap-3 text-start min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-700 tabular-nums"
                    >
                      {idx + 1}
                    </span>
                    <PlanetEmblem body={body} large={boardMode} />
                    <span className="min-w-0 flex-1">
                      <span
                        dir="auto"
                        className={`block font-bold text-neutral-900 break-words ${
                          boardMode ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'
                        }`}
                      >
                        {t(`bodies.${bodyId}.name`)}
                      </span>
                      <span dir="auto" className="block text-xs text-neutral-500 break-words">
                        {t(`categories.${body.category}`)}
                      </span>
                    </span>
                  </button>

                  {orderChecked ? (
                    <span
                      dir="ltr"
                      className="rounded-lg bg-white/90 border border-neutral-200 px-2.5 py-1 text-xs sm:text-sm font-bold text-neutral-800 tabular-nums whitespace-nowrap"
                    >
                      {formatMetricValue(body, orderChallenge.metric)}
                    </span>
                  ) : (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveOrderItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label={t('moveUpAria', { planet: t(`bodies.${bodyId}.name`) })}
                        className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveOrderItem(idx, 1)}
                        disabled={idx === userOrder.length - 1}
                        aria-label={t('moveDownAria', { planet: t(`bodies.${bodyId}.name`) })}
                        className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                      >
                        ↓
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {!orderChecked ? (
              <button
                type="button"
                onClick={handleCheckOrder}
                className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-primary-700 transition-colors"
              >
                {t('checkOrderButton')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => loadNextOrder(scope, orderFilter, reviewOnly, reviewQueue)}
                className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-primary-700 transition-colors"
              >
                {t('nextOrderButton')}
              </button>
            )}
          </div>

          <div aria-live="polite" className="min-w-0">
            {orderChecked && (
              <div
                className={`rounded-xl border p-4 space-y-2 min-w-0 ${
                  orderPerfect
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                    : 'border-rose-200 bg-rose-50/80 text-rose-950'
                }`}
              >
                <p dir="auto" className="font-bold text-sm sm:text-base break-words">
                  {orderPerfect ? t('orderFeedbackPerfect') : t('orderFeedbackWrong')}
                </p>
                {!orderPerfect && (
                  <p dir="auto" className="text-xs sm:text-sm break-words">
                    <strong>{t('orderCorrectLabel')}:</strong>{' '}
                    {orderChallenge.correctOrder
                      .map(
                        (id) =>
                          `${t(`bodies.${id}.name`)} (${formatMetricValue(
                            BODY_BY_ID[id],
                            orderChallenge.metric
                          )})`
                      )
                      .join(' → ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 3: TIMED RAPID-FIRE */}
      {mode === 'timed' && (
        <div className="mt-5 space-y-5 min-w-0">
          {timedPhase === 'idle' && (
            <div className="rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/70 to-white p-5 sm:p-8 text-center space-y-4 min-w-0">
              <p dir="auto" className="text-lg sm:text-2xl font-bold text-neutral-900 break-words">
                {t('timedReadyTitle')}
              </p>
              <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto break-words">
                {t('timedReadyDesc', { seconds: TIMED_DURATION_SEC })}
              </p>
              <button
                type="button"
                onClick={handleStartTimed}
                className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-base font-bold text-white hover:bg-primary-700 transition-colors shadow-sm"
              >
                {t('startTimedButton', { seconds: TIMED_DURATION_SEC })}
              </button>
            </div>
          )}

          {timedPhase === 'running' && (
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 min-w-0">
                <div className="flex items-center gap-3">
                  <span dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-600">
                    {t('timeLeftLabel')}
                  </span>
                  <span
                    dir="ltr"
                    className={`text-lg sm:text-2xl font-extrabold tabular-nums ${
                      timeLeft <= 10 ? 'text-rose-600' : 'text-primary-700'
                    }`}
                  >
                    {timeLeft}s
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-neutral-700">
                  <span>
                    {t('timedScoreLabel')}:{' '}
                    <strong dir="ltr" className="tabular-nums text-neutral-900">
                      {timedScore}/{timedAttempts}
                    </strong>
                  </span>
                  <span>
                    {t('statStreak')}:{' '}
                    <strong dir="ltr" className="tabular-nums text-primary-700">
                      {timedStreak}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                <div
                  className={`h-full transition-all duration-500 ${
                    timeLeft <= 10 ? 'bg-rose-500' : 'bg-primary-600'
                  }`}
                  style={{ width: `${Math.max(0, (timeLeft / TIMED_DURATION_SEC) * 100)}%` }}
                />
              </div>

              <div className="rounded-2xl border border-primary-100 bg-primary-50/50 p-4 sm:p-6 min-w-0">
                <p
                  dir="auto"
                  className={`font-bold text-neutral-900 leading-snug break-words ${
                    boardMode ? 'text-xl sm:text-3xl' : 'text-lg sm:text-2xl'
                  }`}
                >
                  {mcPromptText}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                {mcQuestion.options.map((optId, idx) => {
                  const body = BODY_BY_ID[optId];
                  return (
                    <button
                      key={optId}
                      type="button"
                      onClick={() => handleSelectTimedOption(optId)}
                      className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 text-start hover:border-primary-500 hover:bg-primary-50/40 transition-colors min-w-0"
                    >
                      <span
                        dir="ltr"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-bold text-neutral-600"
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <PlanetEmblem body={body} large={boardMode} />
                      <span
                        dir="auto"
                        className={`font-bold text-neutral-900 break-words ${
                          boardMode ? 'text-lg sm:text-2xl' : 'text-base sm:text-lg'
                        }`}
                      >
                        {t(`bodies.${optId}.name`)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div aria-live="polite" className="min-w-0">
                {timedFeedback && (
                  <p
                    dir="auto"
                    className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold break-words ${
                      timedFeedback.correct
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {timedFeedback.correct
                      ? t('feedbackCorrect', {
                          planet: t(`bodies.${timedFeedback.bodyId}.name`),
                        })
                      : t('feedbackWrong', {
                          planet: t(`bodies.${timedFeedback.bodyId}.name`),
                        })}
                  </p>
                )}
              </div>
            </div>
          )}

          {timedPhase === 'finished' && (
            <div
              aria-live="polite"
              className="rounded-2xl border border-primary-200 bg-primary-50/60 p-5 sm:p-7 text-center space-y-4 min-w-0"
            >
              <p dir="auto" className="text-xl sm:text-2xl font-extrabold text-neutral-900 break-words">
                {t('timedFinishedTitle')}
              </p>
              <dl className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-3 max-w-lg mx-auto">
                <div className="rounded-xl border border-primary-200/80 bg-white p-3">
                  <dt dir="auto" className="text-xs text-neutral-500">
                    {t('timedScoreLabel')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-xl font-extrabold text-primary-700 tabular-nums">
                    {timedScore}/{timedAttempts}
                  </dd>
                </div>
                <div className="rounded-xl border border-primary-200/80 bg-white p-3">
                  <dt dir="auto" className="text-xs text-neutral-500">
                    {t('statAccuracy')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-xl font-extrabold text-neutral-900 tabular-nums">
                    {timedAttempts > 0 ? Math.round((timedScore / timedAttempts) * 100) : 0}%
                  </dd>
                </div>
                <div className="rounded-xl border border-primary-200/80 bg-white p-3">
                  <dt dir="auto" className="text-xs text-neutral-500">
                    {t('statStreak')}
                  </dt>
                  <dd dir="ltr" className="mt-1 text-xl font-extrabold text-neutral-900 tabular-nums">
                    {timedBestStreak}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleStartTimed}
                  className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  {t('playAgainButton')}
                </button>
                {reviewQueue.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setReviewOnly(true);
                      setMode('clue');
                      loadNextMultipleChoice(scope, true, reviewQueue, []);
                    }}
                    className="rounded-xl border border-amber-400 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
                  >
                    {t('drillMistakesButton', { count: reviewQueue.length })}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Celestial Parameter Comparison Card (shown whenever a world is revealed) */}
      {revealedBody && (
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <PlanetEmblem body={revealedBody} large />
              <div className="min-w-0">
                <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                  {t('paramCardHeading', {
                    planet: t(`bodies.${revealedBody.id}.name`),
                  })}
                </h3>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t(`categories.${revealedBody.category}`)} ·{' '}
                  <span dir="ltr" className="tabular-nums">
                    {formatEarthRatio(revealedBody)}
                  </span>{' '}
                  {t('earthDiameterNote')}
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 min-w-0">
            <div className="rounded-xl border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('paramDiameter')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm font-bold text-neutral-900 tabular-nums">
                {revealedBody.diameterKm.toLocaleString('en-US')} km
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('paramDistance')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm font-bold text-neutral-900 tabular-nums">
                {revealedBody.distanceAu.toFixed(2)} AU
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('paramOrbit')}
              </dt>
              <dd dir="auto" className="mt-1 text-sm font-bold text-neutral-900 break-words">
                {t(`bodies.${revealedBody.id}.orbitText`)}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('paramRotation')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm font-bold text-neutral-900 tabular-nums">
                {formatRotation(revealedBody)}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('paramMoons')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm font-bold text-neutral-900 tabular-nums">
                {revealedBody.moonsCount}
              </dd>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('paramTemp')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm font-bold text-neutral-900 tabular-nums">
                {revealedBody.meanTempC > 0 ? `+${revealedBody.meanTempC}` : revealedBody.meanTempC} °C
              </dd>
            </div>
          </dl>

          <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
            <strong className="text-neutral-900">{t('paramAtmosphere')}:</strong>{' '}
            {t(`bodies.${revealedBody.id}.atmosphere`)}
          </p>
        </div>
      )}
    </div>
  );
}
