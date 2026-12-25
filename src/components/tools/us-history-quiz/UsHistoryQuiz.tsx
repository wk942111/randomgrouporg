'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  ActiveQuestion,
  buildQuizDeck,
  buildReviewDeck,
  ERA_LIST,
  EraId,
  getAvailablePoolCount,
  QUIZ_LENGTHS,
  QuizLength,
  QuizMode,
} from './usHistoryData';

type QuizPhase = 'setup' | 'playing' | 'summary';

interface AnswerRecord {
  question: ActiveQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const ALL_ERA_IDS: EraId[] = ERA_LIST.map((e) => e.id);

export function UsHistoryQuiz() {
  const t = useTranslations('tools.usHistoryQuiz.ui');

  // Deterministic initial state to avoid SSR hydration mismatches
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [mode, setMode] = useState<QuizMode>('standard');
  const [selectedEras, setSelectedEras] = useState<EraId[]>(ALL_ERA_IDS);
  const [questionCount, setQuestionCount] = useState<QuizLength>(10);
  const [deck, setDeck] = useState<ActiveQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isReviewRound, setIsReviewRound] = useState(false);

  const availablePool = useMemo(
    () => getAvailablePoolCount(selectedEras, mode),
    [selectedEras, mode]
  );

  const effectiveCount = Math.min(questionCount, availablePool);

  const toggleEra = (eraId: EraId) => {
    setSelectedEras((prev) => {
      if (prev.includes(eraId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== eraId);
      }
      return [...prev, eraId];
    });
  };

  const selectAllEras = () => {
    setSelectedEras(ALL_ERA_IDS);
  };

  const selectSingleEra = (eraId: EraId) => {
    setSelectedEras([eraId]);
  };

  const startQuiz = () => {
    if (selectedEras.length === 0 || availablePool === 0) return;
    const newDeck = buildQuizDeck(selectedEras, questionCount, mode);
    setDeck(newDeck);
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setStreak(0);
    setBestStreak(0);
    setIsReviewRound(false);
    setPhase('playing');
  };

  const startReviewMissed = () => {
    const missed = records.filter((r) => !r.isCorrect).map((r) => r.question);
    if (missed.length === 0) return;
    const reviewDeck = buildReviewDeck(missed);
    setDeck(reviewDeck);
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setStreak(0);
    setBestStreak(0);
    setIsReviewRound(true);
    setPhase('playing');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return;
    const currentQuestion = deck[currentIndex];
    if (!currentQuestion) return;

    const isCorrect = optionIndex === currentQuestion.correctIndex;
    setSelectedOption(optionIndex);
    setRecords((prev) => [...prev, { question: currentQuestion, selectedIndex: optionIndex, isCorrect }]);

    if (isCorrect) {
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => (next > best ? next : best));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= deck.length) {
      setPhase('summary');
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const correctCount = useMemo(
    () => records.filter((r) => r.isCorrect).length,
    [records]
  );

  const missedCount = records.length - correctCount;

  const accuracyPct = records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;

  const eraBreakdown = useMemo(() => {
    return ERA_LIST.map((era) => {
      const eraRecords = records.filter((r) => r.question.era === era.id);
      const correct = eraRecords.filter((r) => r.isCorrect).length;
      const total = eraRecords.length;
      return {
        era,
        correct,
        total,
        pct: total > 0 ? Math.round((correct / total) * 100) : 0,
      };
    }).filter((item) => item.total > 0);
  }, [records]);

  const currentQuestion = deck[currentIndex];

  if (phase === 'setup') {
    return (
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('setupHeading')}
            </h2>
            <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
              {t('setupSubtitle')}
            </p>
          </div>
          <span
            dir="auto"
            className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-3 py-1 text-xs font-medium text-primary-700"
          >
            {t('poolBadge', { available: availablePool })}
          </span>
        </div>

        {/* Quiz mode selector */}
        <div className="space-y-2.5 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('modeLabel')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMode('standard')}
              aria-pressed={mode === 'standard'}
              className={`rounded-xl border p-3.5 text-start transition-colors min-w-0 ${
                mode === 'standard'
                  ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('modeStandardTitle')}
              </div>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {t('modeStandardDesc')}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setMode('yearMatch')}
              aria-pressed={mode === 'yearMatch'}
              className={`rounded-xl border p-3.5 text-start transition-colors min-w-0 ${
                mode === 'yearMatch'
                  ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <div dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('modeYearMatchTitle')}
              </div>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {t('modeYearMatchDesc')}
              </p>
            </button>
          </div>
        </div>

        {/* Historical eras multi-select */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('erasLabel')}
            </span>
            <button
              type="button"
              onClick={selectAllEras}
              className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
            >
              {t('selectAllEras')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
            {ERA_LIST.map((era) => {
              const isSelected = selectedEras.includes(era.id);
              return (
                <div
                  key={era.id}
                  className={`rounded-xl border p-3 transition-colors min-w-0 flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/60'
                      : 'border-neutral-200 bg-neutral-50/50 hover:border-neutral-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleEra(era.id)}
                    aria-pressed={isSelected}
                    className="w-full text-start min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {t(`eras.${era.id}`)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                          isSelected
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-300 bg-white text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                    <span dir="ltr" className="mt-1 inline-block text-xs font-medium text-neutral-500 tabular-nums">
                      {era.range}
                    </span>
                  </button>
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => selectSingleEra(era.id)}
                      className="text-[11px] font-medium text-neutral-500 hover:text-primary-700"
                    >
                      {t('focusOnlyButton')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('erasSelectedHint', { count: selectedEras.length })}
          </p>
        </div>

        {/* Question count selector */}
        <div className="space-y-2.5 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('questionCountLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {QUIZ_LENGTHS.map((len) => {
              const active = questionCount === len;
              return (
                <button
                  key={len}
                  type="button"
                  onClick={() => setQuestionCount(len)}
                  aria-pressed={active}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold tabular-nums transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  <span dir="ltr">{len}</span>{' '}
                  <span dir="auto" className="font-normal">
                    {t('questionsUnit')}
                  </span>
                </button>
              );
            })}
          </div>
          {questionCount > availablePool && (
            <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 break-words">
              {t('poolCappedHint', { count: availablePool })}
            </p>
          )}
        </div>

        {/* Start CTA */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 min-w-0">
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('localPrivacyNote')}
          </p>
          <button
            type="button"
            onClick={startQuiz}
            disabled={effectiveCount === 0}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-50"
          >
            {t('startButton', { count: effectiveCount })}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && currentQuestion) {
    const progressPct = Math.round(((currentIndex + (selectedOption !== null ? 1 : 0)) / deck.length) * 100);
    const hasAnswered = selectedOption !== null;
    const isCurrentCorrect = selectedOption === currentQuestion.correctIndex;

    return (
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="ltr"
              className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-bold text-neutral-800 tabular-nums"
            >
              {currentIndex + 1} / {deck.length}
            </span>
            <span
              dir="auto"
              className="rounded-lg bg-primary-50 border border-primary-200 px-2.5 py-1 text-xs font-medium text-primary-700 break-words"
            >
              {t(`eras.${currentQuestion.era}`)}
            </span>
            {isReviewRound && (
              <span
                dir="auto"
                className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-800"
              >
                {t('reviewBadge')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-neutral-700">
            <span>
              <span dir="auto">{t('scoreLabel')}:</span>{' '}
              <span dir="ltr" className="tabular-nums text-neutral-900">
                {correctCount}
              </span>
            </span>
            <span>
              <span dir="auto">{t('streakLabel')}:</span>{' '}
              <span dir="ltr" className="tabular-nums text-primary-700">
                {streak}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
            >
              {t('quitButton')}
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
          <div
            className="h-full rounded-full bg-primary-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Question stem */}
        <div className="space-y-2 min-w-0">
          {currentQuestion.mode === 'yearMatch' && (
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
              {t('yearMatchPromptLabel')}
            </p>
          )}
          <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 leading-snug break-words">
            {currentQuestion.prompt}
          </h2>
        </div>

        {/* 4 choices */}
        <div className="grid grid-cols-1 gap-2.5 min-w-0">
          {currentQuestion.options.map((option, idx) => {
            const isPicked = selectedOption === idx;
            const isCorrectOpt = idx === currentQuestion.correctIndex;

            let optionClasses =
              'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';
            if (hasAnswered) {
              if (isCorrectOpt) {
                optionClasses = 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600';
              } else if (isPicked) {
                optionClasses = 'border-red-500 bg-red-50 text-red-950 ring-1 ring-red-500';
              } else {
                optionClasses = 'border-neutral-200 bg-neutral-50 text-neutral-500 opacity-80';
              }
            }

            return (
              <button
                key={`${currentQuestion.id}-opt-${idx}`}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full rounded-xl border p-3.5 text-start transition-colors flex items-start gap-3 min-w-0 ${optionClasses}`}
              >
                <span
                  dir="ltr"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                    hasAnswered && isCorrectOpt
                      ? 'bg-emerald-600 text-white'
                      : hasAnswered && isPicked
                      ? 'bg-red-600 text-white'
                      : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span
                  dir={currentQuestion.mode === 'yearMatch' ? 'ltr' : 'auto'}
                  className="text-sm sm:text-base font-medium leading-snug break-words min-w-0"
                >
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Immediate feedback & historical explanation */}
        <div aria-live="polite" className="min-w-0">
          {hasAnswered && (
            <div
              className={`rounded-xl border p-4 space-y-2.5 min-w-0 ${
                isCurrentCorrect
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span
                  dir="auto"
                  className={`text-sm font-bold ${
                    isCurrentCorrect ? 'text-emerald-800' : 'text-amber-900'
                  }`}
                >
                  {isCurrentCorrect ? t('feedbackCorrect') : t('feedbackIncorrect')}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-neutral-200 px-2.5 py-0.5 text-xs font-semibold text-neutral-800">
                  <span dir="auto">{t('yearBadgeLabel')}:</span>
                  <span dir="ltr" className="tabular-nums text-primary-700">
                    {currentQuestion.year}
                  </span>
                </span>
              </div>
              <p dir="auto" className="text-xs font-semibold text-neutral-700 break-words">
                {currentQuestion.topic}
              </p>
              <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                {currentQuestion.explanation}
              </p>
              <div className="pt-1 flex justify-end">
                <button type="button" onClick={handleNext} className="btn btn-primary w-full sm:w-auto">
                  {currentIndex + 1 >= deck.length ? t('viewResultsButton') : t('nextQuestionButton')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Summary view
  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6" aria-live="polite">
      <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {isReviewRound ? t('reviewCompleteHeading') : t('summaryHeading')}
          </h2>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('summarySubtitle', {
              mode: mode === 'standard' ? t('modeStandardTitle') : t('modeYearMatchTitle'),
            })}
          </p>
        </div>
      </div>

      {/* Key metrics */}
      <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-3 min-w-0">
        <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-3.5 min-w-0">
          <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('finalScoreLabel')}
          </dt>
          <dd dir="ltr" className="mt-1 text-2xl font-bold text-primary-700 tabular-nums">
            {correctCount} / {records.length}
          </dd>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
          <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('accuracyLabel')}
          </dt>
          <dd dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
            {accuracyPct}%
          </dd>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
          <dt dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('bestStreakLabel')}
          </dt>
          <dd dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
            {bestStreak}
          </dd>
        </div>
      </dl>

      {/* Era Mastery Breakdown */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-sm sm:text-base font-bold text-neutral-900 break-words">
          {t('eraMasteryHeading')}
        </h3>
        <div className="space-y-2.5 min-w-0">
          {eraBreakdown.map(({ era, correct, total, pct }) => (
            <div key={era.id} className="rounded-lg border border-neutral-200 p-3 space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm min-w-0">
                <span dir="auto" className="font-semibold text-neutral-800 break-words">
                  {t(`eras.${era.id}`)}{' '}
                  <span dir="ltr" className="font-normal text-neutral-500 tabular-nums">
                    ({era.range})
                  </span>
                </span>
                <span dir="ltr" className="font-bold text-neutral-900 tabular-nums shrink-0">
                  {correct}/{total} ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
                <div
                  className={`h-full rounded-full ${
                    pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-primary-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2.5 min-w-0">
        {missedCount > 0 && (
          <button
            type="button"
            onClick={startReviewMissed}
            className="btn bg-amber-600 text-white hover:bg-amber-700 w-full sm:w-auto"
          >
            {t('reviewMissedButton', { count: missedCount })}
          </button>
        )}
        <button type="button" onClick={startQuiz} className="btn btn-primary w-full sm:w-auto">
          {t('playAgainButton')}
        </button>
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="btn border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50 w-full sm:w-auto"
        >
          {t('changeSettingsButton')}
        </button>
      </div>

      {/* Detailed answer log */}
      <div className="space-y-2.5 pt-4 border-t border-neutral-100 min-w-0">
        <h3 dir="auto" className="text-sm sm:text-base font-bold text-neutral-900 break-words">
          {t('answerReviewHeading')}
        </h3>
        <ul className="space-y-2.5 min-w-0">
          {records.map((rec, idx) => (
            <li
              key={`${rec.question.id}-${idx}`}
              className={`rounded-xl border p-3.5 text-sm space-y-1.5 min-w-0 ${
                rec.isCorrect
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-red-200 bg-red-50/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span dir="auto" className="font-semibold text-neutral-900 break-words">
                  <span dir="ltr" className="tabular-nums text-neutral-500 me-1.5">
                    #{idx + 1}
                  </span>
                  {rec.question.topic}
                </span>
                <span dir="ltr" className="text-xs font-bold text-primary-700 tabular-nums">
                  {rec.question.year}
                </span>
              </div>
              <p dir="auto" className="text-xs text-neutral-700 break-words">
                <span className="font-semibold">{t('correctAnswerLabel')}:</span>{' '}
                <span dir={rec.question.mode === 'yearMatch' ? 'ltr' : 'auto'}>
                  {rec.question.options[rec.question.correctIndex]}
                </span>
                {!rec.isCorrect && (
                  <>
                    {' · '}
                    <span className="font-semibold text-red-700">{t('yourAnswerLabel')}:</span>{' '}
                    <span dir={rec.question.mode === 'yearMatch' ? 'ltr' : 'auto'} className="text-red-800">
                      {rec.question.options[rec.selectedIndex]}
                    </span>
                  </>
                )}
              </p>
              <p dir="auto" className="text-xs text-neutral-600 leading-relaxed break-words">
                {rec.question.explanation}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
