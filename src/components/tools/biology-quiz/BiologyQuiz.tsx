'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { shuffle } from '@/utils/random';
import {
  BIOLOGY_MODULES,
  QUIZ_LENGTHS,
  computeModuleMastery,
  drawStratifiedDeck,
  extractSessionGlossary,
  filterBiologyQuestions,
  shuffleQuestionOptions,
  type BiologyDifficulty,
  type BiologyModule,
  type BiologyQuestion,
  type DifficultyFilter,
  type QuizAnswerRecord,
  type QuizLength,
  type ShuffledBiologyOption,
} from './biologyData';

interface MissedReviewItem {
  question: BiologyQuestion;
  chosenLabel: string;
  correctLabel: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const DIFFICULTY_FILTERS: readonly DifficultyFilter[] = ['mixed', 'foundational', 'advanced'];

const MODULE_BADGE_STYLES: Record<BiologyModule, string> = {
  cells: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  genetics: 'bg-violet-50 text-violet-800 border-violet-200',
  humanBody: 'bg-rose-50 text-rose-800 border-rose-200',
  plants: 'bg-lime-50 text-lime-800 border-lime-200',
  ecology: 'bg-sky-50 text-sky-800 border-sky-200',
};

const MODULE_BAR_STYLES: Record<BiologyModule, string> = {
  cells: 'bg-emerald-500',
  genetics: 'bg-violet-500',
  humanBody: 'bg-rose-500',
  plants: 'bg-lime-500',
  ecology: 'bg-sky-500',
};

const DIFFICULTY_BADGE_STYLES: Record<BiologyDifficulty, string> = {
  foundational: 'bg-teal-50 text-teal-800 border-teal-200',
  advanced: 'bg-amber-50 text-amber-800 border-amber-200',
};

export function BiologyQuiz() {
  const t = useTranslations('tools.biologyQuiz.ui');

  const [selectedModules, setSelectedModules] = useState<BiologyModule[]>([...BIOLOGY_MODULES]);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('mixed');
  const [quizLength, setQuizLength] = useState<QuizLength>(10);

  const [deck, setDeck] = useState<BiologyQuestion[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [options, setOptions] = useState<ShuffledBiologyOption[]>([]);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [isRetryMode, setIsRetryMode] = useState(false);

  const [answerRecords, setAnswerRecords] = useState<QuizAnswerRecord[]>([]);
  const [missedItems, setMissedItems] = useState<MissedReviewItem[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const [copiedNotes, setCopiedNotes] = useState(false);
  const copyTimerRef = useRef<number>();

  const filteredPool = useMemo(
    () =>
      filterBiologyQuestions({
        modules: selectedModules,
        difficulty,
      }),
    [selectedModules, difficulty]
  );

  const startNewQuiz = useCallback(
    (
      pool: readonly BiologyQuestion[],
      length: QuizLength,
      modules: readonly BiologyModule[]
    ) => {
      const nextDeck = drawStratifiedDeck(pool, length, modules);
      setDeck(nextDeck);
      setDeckIndex(0);
      setOptions(nextDeck.length > 0 ? shuffleQuestionOptions(nextDeck[0]) : []);
      setSelectedOptionIdx(null);
      setFinished(false);
      setIsRetryMode(false);
      setAnswerRecords([]);
      setMissedItems([]);
      setStreak(0);
      setBestStreak(0);
      setCopiedNotes(false);
    },
    []
  );

  useEffect(() => {
    startNewQuiz(filteredPool, quizLength, selectedModules);
  }, [filteredPool, quizLength, selectedModules, startNewQuiz]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentQuestion = deck[deckIndex] ?? null;
  const isAnswered = selectedOptionIdx !== null;
  const isCurrentCorrect =
    selectedOptionIdx !== null && Boolean(options[selectedOptionIdx]?.isCorrect);

  const answeredCount = answerRecords.length;
  const correctCount = useMemo(
    () => answerRecords.filter((r) => r.correct).length,
    [answerRecords]
  );
  const accuracyPercent =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const moduleMastery = useMemo(
    () => computeModuleMastery(answerRecords).filter((stat) => stat.answered > 0),
    [answerRecords]
  );

  const sessionGlossary = useMemo(() => extractSessionGlossary(deck), [deck]);
  const allModulesSelected = selectedModules.length === BIOLOGY_MODULES.length;
  const effectiveDeckCap = Math.min(quizLength, filteredPool.length);

  const toggleModule = (mod: BiologyModule) => {
    setSelectedModules((prev) => {
      if (prev.length === BIOLOGY_MODULES.length) {
        return [mod];
      }
      if (prev.includes(mod)) {
        const remaining = prev.filter((item) => item !== mod);
        return remaining.length === 0 ? [...BIOLOGY_MODULES] : remaining;
      }
      return [...prev, mod];
    });
  };

  const handleSelectAllModules = () => {
    setSelectedModules([...BIOLOGY_MODULES]);
  };

  const handleChooseOption = (idx: number) => {
    if (!currentQuestion || isAnswered) return;
    const chosen = options[idx];
    if (!chosen) return;
    const correctOption = options.find((opt) => opt.isCorrect);

    setSelectedOptionIdx(idx);
    setAnswerRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        module: currentQuestion.module,
        difficulty: currentQuestion.difficulty,
        correct: chosen.isCorrect,
      },
    ]);

    if (chosen.isCorrect) {
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
      setMissedItems((prev) => {
        if (prev.some((entry) => entry.question.id === currentQuestion.id)) return prev;
        return [
          ...prev,
          {
            question: currentQuestion,
            chosenLabel: chosen.label,
            correctLabel: correctOption?.label ?? '',
          },
        ];
      });
    }
  };

  const handleNextQuestion = () => {
    if (!currentQuestion) return;
    const nextIdx = deckIndex + 1;
    if (nextIdx >= deck.length) {
      setFinished(true);
      return;
    }
    setDeckIndex(nextIdx);
    setOptions(shuffleQuestionOptions(deck[nextIdx]));
    setSelectedOptionIdx(null);
  };

  const handleRetryMissed = () => {
    if (missedItems.length === 0) return;
    const retryDeck = shuffle(missedItems.map((item) => item.question));
    setDeck(retryDeck);
    setDeckIndex(0);
    setOptions(retryDeck.length > 0 ? shuffleQuestionOptions(retryDeck[0]) : []);
    setSelectedOptionIdx(null);
    setFinished(false);
    setIsRetryMode(true);
    setAnswerRecords([]);
    setMissedItems([]);
    setStreak(0);
    setBestStreak(0);
    setCopiedNotes(false);
  };

  const handleCopyStudyNotes = async () => {
    const lines: string[] = [
      t('notesHeader'),
      t('notesScoreLine', {
        correct: correctCount,
        total: answeredCount,
        percent: accuracyPercent,
      }),
      '',
      t('notesMasteryHeading'),
      ...moduleMastery.map((stat) =>
        `- ${t(`modules.${stat.module}`)}: ${stat.correct}/${stat.answered} (${stat.percent ?? 0}%)`
      ),
    ];

    if (missedItems.length > 0) {
      lines.push('', t('notesMissedHeading'));
      for (const item of missedItems) {
        lines.push(`- Q: ${item.question.question}`);
        lines.push(`  ${t('notesCorrectPrefix')}: ${item.correctLabel}`);
        lines.push(`  ${t('notesWhyPrefix')}: ${item.question.explanation}`);
      }
    }

    lines.push('', t('notesGlossaryHeading'));
    for (const entry of sessionGlossary) {
      lines.push(`- ${entry.term} (${t(`modules.${entry.module}`)}): ${entry.note}`);
    }

    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopiedNotes(true);
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedNotes(false), 2500);
    }
  };

  const progressPct =
    deck.length > 0
      ? Math.round(((finished ? deck.length : deckIndex + (isAnswered ? 1 : 0)) / deck.length) * 100)
      : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Configuration Panel */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-5 space-y-4 min-w-0">
        {/* Modules Multi-Select */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('modulesLabel')}
            </span>
            <span dir="auto" className="text-xs text-neutral-500">
              {t('poolCount', { count: filteredPool.length })}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 min-w-0">
            <button
              type="button"
              onClick={handleSelectAllModules}
              aria-pressed={allModulesSelected}
              className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                allModulesSelected
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
              }`}
            >
              {t('allModules')}
            </button>
            {BIOLOGY_MODULES.map((mod) => {
              const active = selectedModules.includes(mod);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => toggleModule(mod)}
                  aria-pressed={active}
                  dir="auto"
                  className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    active && !allModulesSelected
                      ? 'border-primary-600 bg-primary-50 text-primary-800'
                      : active
                      ? 'border-primary-200 bg-white text-neutral-800 hover:border-primary-400'
                      : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300'
                  }`}
                >
                  {t(`modules.${mod}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty + Length + New Quiz */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1 min-w-0">
          {/* Difficulty */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('difficultyLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {DIFFICULTY_FILTERS.map((level) => {
                const active = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    aria-pressed={active}
                    dir="auto"
                    className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {t(`difficulties.${level}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiz Length */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('lengthLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {QUIZ_LENGTHS.map((len) => {
                const active = quizLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setQuizLength(len)}
                    aria-pressed={active}
                    dir="auto"
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors tabular-nums ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {t('lengthOption', { count: len })}
                  </button>
                );
              })}
            </div>
            {filteredPool.length < quizLength && filteredPool.length > 0 && (
              <p dir="auto" className="text-xs text-amber-700 break-words">
                {t('cappedPoolNotice', { count: effectiveDeckCap })}
              </p>
            )}
          </div>

          {/* Restart / Reshuffle */}
          <div className="flex items-end min-w-0">
            <button
              type="button"
              onClick={() => startNewQuiz(filteredPool, quizLength, selectedModules)}
              className="w-full sm:w-auto rounded-lg border border-primary-300 bg-white px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
            >
              {t('newQuizButton')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Quiz / Summary Surface */}
      <div
        aria-live="polite"
        className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm min-w-0"
      >
        {deck.length === 0 ? (
          <p dir="auto" className="py-8 text-center text-sm text-neutral-500">
            {t('loadingDeck')}
          </p>
        ) : !finished && currentQuestion ? (
          <div className="space-y-5 min-w-0">
            {/* Progress & Live Stats Header */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    dir="ltr"
                    className="rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-bold text-neutral-800 tabular-nums"
                  >
                    {deckIndex + 1} / {deck.length}
                  </span>
                  <span
                    dir="auto"
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${MODULE_BADGE_STYLES[currentQuestion.module]}`}
                  >
                    {t(`modules.${currentQuestion.module}`)}
                  </span>
                  <span
                    dir="auto"
                    className={`rounded-md border px-2 py-1 text-xs font-medium ${DIFFICULTY_BADGE_STYLES[currentQuestion.difficulty]}`}
                  >
                    {t(`difficulties.${currentQuestion.difficulty}`)}
                  </span>
                  {isRetryMode && (
                    <span
                      dir="auto"
                      className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700"
                    >
                      {t('retryBadge')}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 tabular-nums">
                  <span dir="auto">
                    {t('scoreLabel')}:{' '}
                    <strong dir="ltr" className="text-neutral-900">
                      {correctCount}/{answeredCount}
                    </strong>
                  </span>
                  <span dir="auto">
                    {t('streakLabel')}:{' '}
                    <strong dir="ltr" className="text-primary-700">
                      {streak}
                    </strong>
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

            {/* Question Stem */}
            <h2
              dir="auto"
              className="text-base sm:text-lg font-bold leading-snug text-neutral-900 break-words"
            >
              {currentQuestion.question}
            </h2>

            {/* Answer Choices */}
            <div className="grid grid-cols-1 gap-2.5 min-w-0">
              {options.map((opt, idx) => {
                const isSelected = selectedOptionIdx === idx;
                let stateClass =
                  'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';

                if (isAnswered) {
                  if (opt.isCorrect) {
                    stateClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    stateClass = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    stateClass = 'border-neutral-200 bg-neutral-50/70 text-neutral-500';
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.id}-${opt.originalIndex}`}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChooseOption(idx)}
                    className={`w-full rounded-xl border p-3 sm:p-3.5 text-start transition-colors flex items-start gap-3 min-w-0 ${stateClass}`}
                  >
                    <span
                      dir="ltr"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                        isAnswered && opt.isCorrect
                          ? 'bg-emerald-600 text-white'
                          : isAnswered && isSelected
                          ? 'bg-rose-600 text-white'
                          : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span dir="auto" className="text-sm sm:text-base leading-snug break-words min-w-0">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Scientific Explanation + Key Term Card */}
            {isAnswered && (
              <div
                className={`rounded-xl border p-4 space-y-3 min-w-0 ${
                  isCurrentCorrect
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <p
                    dir="auto"
                    className={`text-sm font-bold ${
                      isCurrentCorrect ? 'text-emerald-900' : 'text-rose-900'
                    }`}
                  >
                    {isCurrentCorrect ? t('feedbackCorrect') : t('feedbackIncorrect')}
                  </p>
                </div>
                <p dir="auto" className="text-sm leading-relaxed text-neutral-800 break-words">
                  {currentQuestion.explanation}
                </p>
                <div className="rounded-lg border border-neutral-200/80 bg-white/90 px-3 py-2 text-xs sm:text-sm min-w-0">
                  <span dir="auto" className="font-semibold text-primary-800">
                    {t('keyTermBadge')}:{' '}
                  </span>
                  <strong dir="auto" className="text-neutral-900">
                    {currentQuestion.keyTerm}
                  </strong>
                  <span className="text-neutral-400"> — </span>
                  <span dir="auto" className="text-neutral-700 break-words">
                    {currentQuestion.keyTermNote}
                  </span>
                </div>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    {deckIndex + 1 >= deck.length ? t('viewReportButton') : t('nextQuestionButton')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* End-of-Quiz Diagnostic Report */
          <div className="space-y-6 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                  {isRetryMode ? t('retrySummaryTitle') : t('summaryTitle')}
                </h2>
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {accuracyPercent >= 80
                    ? t('summaryHigh')
                    : accuracyPercent >= 50
                    ? t('summaryMid')
                    : t('summaryLow')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 min-w-0">
                {missedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryMissed}
                    className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition-colors"
                  >
                    {t('retryMissedButton', { count: missedItems.length })}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startNewQuiz(filteredPool, quizLength, selectedModules)}
                  className="rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
                >
                  {t('startFreshButton')}
                </button>
              </div>
            </div>

            {/* KPI Grid */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statAccuracy')}
                </dt>
                <dd dir="ltr" className="mt-1 text-xl font-bold text-primary-700 tabular-nums">
                  {accuracyPercent}%
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statCorrect')}
                </dt>
                <dd dir="ltr" className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
                  {correctCount} / {answeredCount}
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statMissed')}
                </dt>
                <dd dir="ltr" className="mt-1 text-xl font-bold text-rose-700 tabular-nums">
                  {missedItems.length}
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('statBestStreak')}
                </dt>
                <dd dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
                  {bestStreak}
                </dd>
              </div>
            </dl>

            {/* Per-Module Mastery Progress Bars */}
            <div className="space-y-3 min-w-0">
              <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('masteryHeading')}
              </h3>
              <div className="space-y-2.5 min-w-0">
                {moduleMastery.map((stat) => {
                  const pct = stat.percent ?? 0;
                  return (
                    <div
                      key={stat.module}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-1.5 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm min-w-0">
                        <span dir="auto" className="font-semibold text-neutral-800 break-words">
                          {t(`modules.${stat.module}`)}
                        </span>
                        <span dir="ltr" className="font-bold text-neutral-900 tabular-nums">
                          {pct}% ({stat.correct}/{stat.answered})
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${MODULE_BAR_STYLES[stat.module]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Missed Questions Breakdown */}
            {missedItems.length > 0 && (
              <div className="space-y-3 min-w-0">
                <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {t('missedReviewHeading', { count: missedItems.length })}
                </h3>
                <div className="space-y-2.5 min-w-0">
                  {missedItems.map((item) => (
                    <div
                      key={item.question.id}
                      className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 space-y-1.5 min-w-0"
                    >
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {item.question.question}
                      </p>
                      <p dir="auto" className="text-xs sm:text-sm text-rose-800 break-words">
                        <strong>{t('yourAnswerLabel')}: </strong>
                        {item.chosenLabel}
                      </p>
                      <p dir="auto" className="text-xs sm:text-sm text-emerald-800 break-words">
                        <strong>{t('correctAnswerLabel')}: </strong>
                        {item.correctLabel}
                      </p>
                      <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                        {item.question.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session Key Terminology Quick-Study Sheet */}
            <div className="space-y-3 min-w-0 pt-2 border-t border-neutral-100">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {t('glossaryHeading', { count: sessionGlossary.length })}
                </h3>
                <button
                  type="button"
                  onClick={handleCopyStudyNotes}
                  className="rounded-lg border border-primary-300 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                >
                  {copiedNotes ? t('copiedNotesButton') : t('copyNotesButton')}
                </button>
              </div>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-2.5 min-w-0">
                {sessionGlossary.map((entry) => (
                  <div
                    key={entry.term}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                      <dt dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                        {entry.term}
                      </dt>
                      <span
                        dir="auto"
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${MODULE_BADGE_STYLES[entry.module]}`}
                      >
                        {t(`modules.${entry.module}`)}
                      </span>
                    </div>
                    <dd dir="auto" className="text-xs sm:text-sm text-neutral-700 leading-relaxed break-words">
                      {entry.note}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
