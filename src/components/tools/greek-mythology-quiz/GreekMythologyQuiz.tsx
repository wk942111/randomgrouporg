'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildQuizRound,
  CLASSIC_QUESTION_BANK,
  DEITY_REFERENCES,
  getAvailablePoolSize,
  MYTHOLOGY_CATEGORIES,
  QUIZ_ROUND_SIZES,
  rebuildMissedRound,
  type CategoryFilter,
  type QuizMode,
  type QuizRoundQuestion,
} from './mythologyData';

type RoundPhase = 'setup' | 'playing' | 'summary';

interface AnswerRecord {
  question: QuizRoundQuestion;
  selectedIndex: number;
  correct: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function GreekMythologyQuiz() {
  const t = useTranslations('tools.greekMythologyQuiz.ui');

  const [mode, setMode] = useState<QuizMode>('classic');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [roundSize, setRoundSize] = useState<number>(10);

  // Deterministic initial state to guarantee zero SSR hydration mismatch
  const [phase, setPhase] = useState<RoundPhase>('setup');
  const [questions, setQuestions] = useState<QuizRoundQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isMissedReview, setIsMissedReview] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const availablePool = useMemo(() => getAvailablePoolSize(mode, category), [mode, category]);
  const effectiveCount = Math.min(roundSize, availablePool);

  const currentQuestion = questions[currentIndex] ?? null;

  const score = useMemo(() => answers.filter((a) => a.correct).length, [answers]);
  const missedRecords = useMemo(() => answers.filter((a) => !a.correct), [answers]);

  const categoryBreakdown = useMemo(() => {
    return MYTHOLOGY_CATEGORIES.map((cat) => {
      const catAnswers = answers.filter((a) => a.question.category === cat);
      const catCorrect = catAnswers.filter((a) => a.correct).length;
      return {
        category: cat,
        total: catAnswers.length,
        correct: catCorrect,
        pct: catAnswers.length > 0 ? Math.round((catCorrect / catAnswers.length) * 100) : 0,
      };
    }).filter((row) => row.total > 0);
  }, [answers]);

  const startFreshRound = useCallback(
    (nextMode: QuizMode = mode, nextCategory: CategoryFilter = category, nextSize: number = roundSize) => {
      const nextQuestions = buildQuizRound(nextMode, nextCategory, nextSize);
      setQuestions(nextQuestions);
      setCurrentIndex(0);
      setSelectedChoice(null);
      setAnswers([]);
      setStreak(0);
      setIsMissedReview(false);
      setCopiedSummary(false);
      setPhase('playing');
    },
    [mode, category, roundSize],
  );

  const startMissedReview = useCallback(() => {
    if (missedRecords.length === 0) return;
    const retryQuestions = rebuildMissedRound(missedRecords.map((r) => r.question));
    setQuestions(retryQuestions);
    setCurrentIndex(0);
    setSelectedChoice(null);
    setAnswers([]);
    setStreak(0);
    setIsMissedReview(true);
    setCopiedSummary(false);
    setPhase('playing');
  }, [missedRecords]);

  const handleSelectChoice = useCallback(
    (choiceIndex: number) => {
      if (!currentQuestion || selectedChoice !== null) return;
      const isCorrect = choiceIndex === currentQuestion.correctIndex;
      setSelectedChoice(choiceIndex);
      setAnswers((prev) => [
        ...prev,
        { question: currentQuestion, selectedIndex: choiceIndex, correct: isCorrect },
      ]);

      if (isCorrect) {
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((best) => Math.max(best, next));
          return next;
        });
      } else {
        setStreak(0);
      }
    },
    [currentQuestion, selectedChoice],
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedChoice(null);
    } else {
      setPhase('summary');
    }
  }, [currentIndex, questions.length]);

  const handleResetToSetup = useCallback(() => {
    setPhase('setup');
    setSelectedChoice(null);
    setCopiedSummary(false);
  }, []);

  const getModeLabel = useCallback(
    (m: QuizMode) => {
      if (m === 'classic') return t('modeClassic');
      if (m === 'symbol') return t('modeSymbol');
      return t('modeRoman');
    },
    [t],
  );

  const getCategoryLabel = useCallback(
    (c: CategoryFilter) => {
      if (c === 'all') return t('categoryAll');
      if (c === 'olympians') return t('categoryOlympians');
      if (c === 'heroes') return t('categoryHeroes');
      if (c === 'creatures') return t('categoryCreatures');
      return t('categoryWordOrigins');
    },
    [t],
  );

  const renderQuestionHeading = useCallback(
    (q: QuizRoundQuestion) => {
      if (q.promptType === 'classic') return q.prompt;
      if (q.promptType === 'symbolToDeity') {
        return t('promptSymbolToDeity', { clue: q.prompt });
      }
      if (q.promptType === 'deityToSymbol') {
        return t('promptDeityToSymbol', { name: q.subjectName ?? '', domain: q.prompt });
      }
      if (q.promptType === 'greekToRoman') {
        return t('promptGreekToRoman', { name: q.subjectName ?? '', domain: q.prompt });
      }
      return t('promptRomanToGreek', { name: q.subjectName ?? '', domain: q.prompt });
    },
    [t],
  );

  const handleCopySummary = useCallback(async () => {
    const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
    const summaryText = t('copySummaryTemplate', {
      score,
      total: questions.length,
      pct,
      bestStreak,
      mode: getModeLabel(mode),
    });
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }, [questions.length, score, bestStreak, mode, getModeLabel, t]);

  const progressPct =
    questions.length > 0
      ? Math.round(((currentIndex + (selectedChoice !== null ? 1 : 0)) / questions.length) * 100)
      : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Configuration Controls */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        {/* Mode Selector */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('modeLabel')}
            </span>
            <span dir="ltr" className="text-xs text-neutral-500 tabular-nums">
              {t('bankStats', {
                classicCount: CLASSIC_QUESTION_BANK.length,
                deityCount: DEITY_REFERENCES.length,
              })}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 min-w-0" role="group" aria-label={t('modeLabel')}>
            {(['classic', 'symbol', 'roman'] as const).map((item) => {
              const active = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-50 text-primary-900 shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold break-words">
                    {getModeLabel(item)}
                  </div>
                  <div dir="auto" className="mt-0.5 text-xs text-neutral-500 break-words">
                    {item === 'classic'
                      ? t('modeClassicDesc')
                      : item === 'symbol'
                        ? t('modeSymbolDesc')
                        : t('modeRomanDesc')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('categoryLabel')}
          </span>
          <div className="flex flex-wrap gap-2 min-w-0" role="group" aria-label={t('categoryLabel')}>
            {(['all', ...MYTHOLOGY_CATEGORIES] as const).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span dir="auto">{getCategoryLabel(cat)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count + Start CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1 border-t border-neutral-100 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('countLabel')}
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('countLabel')}>
              {QUIZ_ROUND_SIZES.map((size) => {
                const active = roundSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setRoundSize(size)}
                    aria-pressed={active}
                    dir="ltr"
                    className={`rounded-lg border px-3.5 py-1.5 text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            {roundSize > availablePool && (
              <p dir="auto" className="text-xs text-amber-700 break-words">
                {t('poolCappedHint', { available: availablePool })}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => startFreshRound(mode, category, roundSize)}
              className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl w-full sm:w-auto"
            >
              {phase === 'setup'
                ? t('startButton', { count: effectiveCount })
                : t('reshuffleButton', { count: effectiveCount })}
            </button>
          </div>
        </div>
      </div>

      {/* Live Quiz & Results Area */}
      <section
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {phase === 'setup'
              ? t('setupHeading')
              : phase === 'summary'
                ? t('summaryHeading')
                : isMissedReview
                  ? t('missedReviewHeading')
                  : t('activeQuizHeading')}
          </h2>

          {/* Scoreboard pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm" dir="ltr">
            <span className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-semibold text-neutral-700 tabular-nums">
              {t('scoreLabel')}: {score}/{questions.length || effectiveCount}
            </span>
            <span className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 font-semibold text-primary-700 tabular-nums">
              {t('streakLabel')}: {streak}
            </span>
            <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 tabular-nums">
              {t('bestStreakLabel')}: {bestStreak}
            </span>
          </div>
        </div>

        {/* Phase 1: Deterministic Ready State */}
        {phase === 'setup' && (
          <div className="space-y-4 min-w-0">
            <p dir="auto" className="text-sm sm:text-base text-neutral-600 leading-relaxed break-words">
              {t('setupDescription')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
              {MYTHOLOGY_CATEGORIES.map((cat) => {
                const count = CLASSIC_QUESTION_BANK.filter((q) => q.category === cat).length;
                return (
                  <div
                    key={cat}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0 space-y-1"
                  >
                    <div dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                      {getCategoryLabel(cat)}
                    </div>
                    <div dir="ltr" className="text-xs font-medium text-primary-700 tabular-nums">
                      {t('categoryCountBadge', { count })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => startFreshRound(mode, category, roundSize)}
                className="btn-primary px-6 py-3 text-sm sm:text-base font-semibold rounded-xl"
              >
                {t('startButton', { count: effectiveCount })}
              </button>
            </div>
          </div>
        )}

        {/* Phase 2: Playing */}
        {phase === 'playing' && currentQuestion && (
          <div className="space-y-5 min-w-0">
            {/* Progress bar */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                <span dir="ltr" className="font-semibold tabular-nums">
                  {t('questionProgress', { current: currentIndex + 1, total: questions.length })}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span dir="auto" className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700">
                    {getCategoryLabel(currentQuestion.category)}
                  </span>
                  <span dir="auto" className="rounded-full bg-primary-50 px-2.5 py-0.5 font-medium text-primary-700">
                    {getModeLabel(currentQuestion.mode)}
                  </span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-primary-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Prompt Box */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
              <p dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 leading-snug break-words">
                {renderQuestionHeading(currentQuestion)}
              </p>
            </div>

            {/* 4 Answer Choices */}
            <div className="grid grid-cols-1 gap-2.5 min-w-0">
              {currentQuestion.choices.map((choice, idx) => {
                const answered = selectedChoice !== null;
                const isSelected = selectedChoice === idx;
                const isCorrect = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50/40';
                if (answered) {
                  if (isCorrect) {
                    stateClasses = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (isSelected) {
                    stateClasses = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    stateClasses = 'border-neutral-200 bg-neutral-50/60 text-neutral-500';
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectChoice(idx)}
                    aria-pressed={isSelected}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-start transition-colors min-w-0 ${stateClasses}`}
                  >
                    <span
                      dir="ltr"
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                        answered && isCorrect
                          ? 'bg-emerald-600 text-white'
                          : answered && isSelected
                            ? 'bg-rose-600 text-white'
                            : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span dir="auto" className="text-sm sm:text-base leading-snug break-words min-w-0 flex-1">
                      {choice}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Post-Answer Genealogy & Source Explanation */}
            {selectedChoice !== null && (
              <div
                className={`rounded-xl border p-4 space-y-2.5 min-w-0 ${
                  selectedChoice === currentQuestion.correctIndex
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div
                  dir="auto"
                  className={`text-sm sm:text-base font-bold ${
                    selectedChoice === currentQuestion.correctIndex ? 'text-emerald-900' : 'text-rose-900'
                  }`}
                >
                  {selectedChoice === currentQuestion.correctIndex
                    ? t('feedbackCorrect')
                    : t('feedbackIncorrect', {
                        answer: currentQuestion.choices[currentQuestion.correctIndex],
                      })}
                </div>
                <div className="space-y-1.5 text-sm text-neutral-800">
                  <p dir="auto" className="break-words">
                    <span className="font-semibold text-neutral-900">{t('genealogyLabel')}: </span>
                    {currentQuestion.genealogy}
                  </p>
                  <p dir="auto" className="break-words text-neutral-700">
                    <span className="font-semibold text-neutral-900">{t('sourceLabel')}: </span>
                    {currentQuestion.explanation}
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-primary px-5 py-2 text-sm font-semibold rounded-xl"
                  >
                    {currentIndex + 1 < questions.length ? t('nextButton') : t('finishButton')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 3: Summary & Retry Missed */}
        {phase === 'summary' && (
          <div className="space-y-5 min-w-0">
            <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-3 min-w-0">
              <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-4 text-center min-w-0">
                <div dir="auto" className="text-xs font-medium text-primary-800">
                  {t('finalScoreLabel')}
                </div>
                <div dir="ltr" className="mt-1 text-2xl font-bold text-primary-900 tabular-nums">
                  {score} / {questions.length}
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-center min-w-0">
                <div dir="auto" className="text-xs font-medium text-neutral-600">
                  {t('accuracyLabel')}
                </div>
                <div dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                  {questions.length > 0 ? Math.round((score / questions.length) * 100) : 0}%
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-center min-w-0">
                <div dir="auto" className="text-xs font-medium text-amber-800">
                  {t('bestStreakLabel')}
                </div>
                <div dir="ltr" className="mt-1 text-2xl font-bold text-amber-900 tabular-nums">
                  {bestStreak}
                </div>
              </div>
            </div>

            {/* Category breakdown */}
            {categoryBreakdown.length > 0 && (
              <div className="space-y-2.5 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
                  {t('breakdownHeading')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                  {categoryBreakdown.map((row) => (
                    <div
                      key={row.category}
                      className="rounded-xl border border-neutral-200 bg-white p-3 space-y-1.5 min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span dir="auto" className="font-medium text-neutral-800 break-words">
                          {getCategoryLabel(row.category)}
                        </span>
                        <span dir="ltr" className="font-semibold text-neutral-700 tabular-nums shrink-0">
                          {row.correct}/{row.total} ({row.pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-primary-600"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {missedRecords.length > 0 && (
                <button
                  type="button"
                  onClick={startMissedReview}
                  className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
                >
                  {t('retryMissedButton', { count: missedRecords.length })}
                </button>
              )}
              <button
                type="button"
                onClick={() => startFreshRound(mode, category, roundSize)}
                className="btn-primary px-4 py-2.5 text-sm font-semibold rounded-xl"
              >
                {t('playAgainButton')}
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {copiedSummary ? t('copiedLabel') : t('copyScoreButton')}
              </button>
              <button
                type="button"
                onClick={handleResetToSetup}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
              >
                {t('changeSettingsButton')}
              </button>
            </div>

            {/* Missed Questions Review List */}
            {missedRecords.length > 0 ? (
              <div className="space-y-3 pt-2 border-t border-neutral-100 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('missedListHeading', { count: missedRecords.length })}
                </h3>
                <div className="space-y-2.5 min-w-0">
                  {missedRecords.map((rec, idx) => (
                    <div
                      key={`${rec.question.id}-${idx}`}
                      className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3.5 space-y-1.5 min-w-0"
                    >
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {renderQuestionHeading(rec.question)}
                      </p>
                      <p dir="auto" className="text-xs sm:text-sm text-emerald-800 break-words">
                        <span className="font-semibold">{t('correctAnswerLabel')}: </span>
                        {rec.question.choices[rec.question.correctIndex]}
                      </p>
                      <p dir="auto" className="text-xs text-neutral-700 break-words">
                        <span className="font-semibold">{t('genealogyLabel')}: </span>
                        {rec.question.genealogy}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm font-medium text-emerald-900">
                <span dir="auto">{t('perfectScoreMessage')}</span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
