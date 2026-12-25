'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CHEMISTRY_QUESTIONS,
  CHEMISTRY_TOPICS,
  QUESTION_COUNT_OPTIONS,
  buildQuizSession,
  getFilteredQuestions,
  type ChemistryQuestion,
  type ChemistryTopic,
  type DifficultyFilter,
  type ShuffledQuestion,
} from './chemistryData';

type QuizPhase = 'setup' | 'active' | 'summary';

interface AnswerRecord {
  question: ShuffledQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ChemistryQuiz() {
  const t = useTranslations('tools.chemistryQuiz.ui');

  // 确定性初始状态：首屏与 SSR 严禁调用随机函数，防止 Hydration Mismatch
  const [selectedTopics, setSelectedTopics] = useState<ChemistryTopic[]>([...CHEMISTRY_TOPICS]);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [isRetryMode, setIsRetryMode] = useState<boolean>(false);
  const [sessionQuestions, setSessionQuestions] = useState<ShuffledQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  const filteredPool = useMemo(
    () => getFilteredQuestions(selectedTopics, difficulty),
    [selectedTopics, difficulty]
  );

  const effectiveCount = Math.min(questionCount, filteredPool.length);

  const toggleTopic = (topic: ChemistryTopic) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topic)) {
        return prev.filter((item) => item !== topic);
      }
      return [...prev, topic];
    });
  };

  const selectAllTopics = () => {
    setSelectedTopics([...CHEMISTRY_TOPICS]);
  };

  const startNewQuiz = () => {
    if (filteredPool.length === 0) return;
    const built = buildQuizSession(filteredPool, effectiveCount);
    setSessionQuestions(built);
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setIsRetryMode(false);
    setCopied(false);
    setPhase('active');
  };

  const startMissedRetry = () => {
    const missedIds = new Set(records.filter((r) => !r.isCorrect).map((r) => r.question.id));
    const missedSource: ChemistryQuestion[] = CHEMISTRY_QUESTIONS.filter((q) =>
      missedIds.has(q.id)
    );
    if (missedSource.length === 0) return;
    const built = buildQuizSession(missedSource, missedSource.length);
    setSessionQuestions(built);
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setIsRetryMode(true);
    setCopied(false);
    setPhase('active');
  };

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null) return;
    const current = sessionQuestions[currentIndex];
    if (!current) return;
    const isCorrect = index === current.correctIndex;
    setSelectedOption(index);
    setRecords((prev) => [...prev, { question: current, selectedIndex: index, isCorrect }]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= sessionQuestions.length) {
      setPhase('summary');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
  };

  const resetToSetup = () => {
    setPhase('setup');
    setSelectedOption(null);
    setCopied(false);
  };

  const currentQuestion = sessionQuestions[currentIndex];
  const correctCount = records.filter((r) => r.isCorrect).length;
  const missedRecords = records.filter((r) => !r.isCorrect);
  const accuracyPct =
    records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;

  const topicBreakdown = useMemo(() => {
    const map = new Map<ChemistryTopic, { correct: number; total: number }>();
    for (const topic of CHEMISTRY_TOPICS) {
      map.set(topic, { correct: 0, total: 0 });
    }
    for (const rec of records) {
      const entry = map.get(rec.question.topic);
      if (entry) {
        entry.total += 1;
        if (rec.isCorrect) entry.correct += 1;
      }
    }
    return CHEMISTRY_TOPICS.map((topic) => {
      const stats = map.get(topic) ?? { correct: 0, total: 0 };
      const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
      return { topic, ...stats, pct };
    }).filter((row) => row.total > 0);
  }, [records]);

  const handleCopySummary = async () => {
    const lines = [
      t('copyHeader', {
        correct: correctCount,
        total: records.length,
        pct: accuracyPct,
      }),
      ...topicBreakdown.map(
        (row) =>
          `- ${t(`topics.${row.topic}`)}: ${row.correct}/${row.total} (${row.pct}%)`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto min-w-0">
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
        {/* Setup Phase */}
        {phase === 'setup' && (
          <div className="space-y-6 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h2
                dir="auto"
                className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
              >
                {t('setupHeading')}
              </h2>
              <span
                dir="auto"
                className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700"
              >
                {t('poolCountBadge', { count: filteredPool.length })}
              </span>
            </div>

            {/* 5 Topic Filter Pills */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="text-sm font-semibold text-neutral-800">
                  {t('topicsLabel')}
                </span>
                <button
                  type="button"
                  onClick={selectAllTopics}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 underline-offset-2 hover:underline"
                >
                  {t('selectAllTopics')}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
                {CHEMISTRY_TOPICS.map((topic) => {
                  const active = selectedTopics.includes(topic);
                  const countInTopic = CHEMISTRY_QUESTIONS.filter(
                    (q) =>
                      q.topic === topic &&
                      (difficulty === 'mixed' || q.difficulty === difficulty)
                  ).length;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleTopic(topic)}
                      aria-pressed={active}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start text-sm font-medium transition-colors min-w-0 ${
                        active
                          ? 'border-primary-500 bg-primary-50 text-primary-900'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                      }`}
                    >
                      <span dir="auto" className="break-words min-w-0">
                        {t(`topics.${topic}`)}
                      </span>
                      <span
                        dir="ltr"
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                          active
                            ? 'bg-primary-600 text-white'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {countInTopic}
                      </span>
                    </button>
                  );
                })}
              </div>
              {selectedTopics.length === 0 && (
                <p
                  role="alert"
                  dir="auto"
                  className="text-xs font-medium text-red-600 break-words"
                >
                  {t('errorNoTopic')}
                </p>
              )}
            </div>

            {/* Difficulty & Question Count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
              <div className="space-y-2 min-w-0">
                <span dir="auto" className="block text-sm font-semibold text-neutral-800">
                  {t('difficultyLabel')}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['mixed', 'basic', 'advanced'] as const).map((level) => {
                    const active = difficulty === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficulty(level)}
                        aria-pressed={active}
                        className={`rounded-lg border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors break-words ${
                          active
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {t(`difficulty.${level}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 min-w-0">
                <span dir="auto" className="block text-sm font-semibold text-neutral-800">
                  {t('questionCountLabel')}
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {QUESTION_COUNT_OPTIONS.map((num) => {
                    const active = questionCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setQuestionCount(num)}
                        aria-pressed={active}
                        dir="ltr"
                        className={`rounded-lg border px-2 py-2 text-sm font-semibold tabular-nums transition-colors ${
                          active
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
                {filteredPool.length > 0 && questionCount > filteredPool.length && (
                  <p dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('cappedCountHint', { count: filteredPool.length })}
                  </p>
                )}
              </div>
            </div>

            {/* Start CTA */}
            <div className="pt-2 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {t('readySummary', {
                  count: effectiveCount,
                  topics: selectedTopics.length,
                })}
              </p>
              <button
                type="button"
                onClick={startNewQuiz}
                disabled={filteredPool.length === 0}
                className="btn btn-primary w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('startButton')}
              </button>
            </div>
          </div>
        )}

        {/* Active Quiz Phase */}
        {phase === 'active' && currentQuestion && (
          <div className="space-y-5 min-w-0">
            {/* Top Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700"
                >
                  {t(`topics.${currentQuestion.topic}`)}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700"
                >
                  {t(`difficulty.${currentQuestion.difficulty}`)}
                </span>
                {isRetryMode && (
                  <span
                    dir="auto"
                    className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                  >
                    {t('retryBadge')}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-neutral-600">
                <span dir="auto" className="tabular-nums">
                  {t('progressLabel', {
                    current: currentIndex + 1,
                    total: sessionQuestions.length,
                  })}
                </span>
                <span
                  dir="ltr"
                  className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 tabular-nums"
                >
                  {correctCount}/{records.length}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-primary-600 transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIndex + 1) / sessionQuestions.length) * 100)}%`,
                }}
              />
            </div>

            {/* Question Prompt */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
              <h2
                dir="auto"
                aria-live="polite"
                className="text-base sm:text-lg font-bold text-neutral-900 leading-snug break-words"
              >
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* 4 Shuffled Options */}
            <div className="grid grid-cols-1 gap-2.5 min-w-0">
              {currentQuestion.options.map((option, idx) => {
                const answered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrectChoice = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50/40';
                if (answered) {
                  if (isCorrectChoice) {
                    stateClasses =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                  } else if (isSelected && !isCorrectChoice) {
                    stateClasses = 'border-red-400 bg-red-50 text-red-950';
                  } else {
                    stateClasses = 'border-neutral-200 bg-neutral-50/50 text-neutral-500';
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-colors min-w-0 disabled:cursor-default ${stateClasses}`}
                  >
                    <span
                      dir="ltr"
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                        answered && isCorrectChoice
                          ? 'bg-emerald-600 text-white'
                          : answered && isSelected
                            ? 'bg-red-600 text-white'
                            : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span dir="auto" className="text-sm sm:text-base leading-snug break-words min-w-0">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Post-Answer Equation & Explanation Panel */}
            {selectedOption !== null && (
              <div
                aria-live="polite"
                className={`rounded-xl border p-4 space-y-3 min-w-0 ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    dir="auto"
                    className={`text-sm font-bold ${
                      selectedOption === currentQuestion.correctIndex
                        ? 'text-emerald-800'
                        : 'text-amber-900'
                    }`}
                  >
                    {selectedOption === currentQuestion.correctIndex
                      ? t('feedbackCorrect')
                      : t('feedbackIncorrect')}
                  </span>
                </div>

                <div className="space-y-1 min-w-0">
                  <span
                    dir="auto"
                    className="block text-xs font-semibold uppercase tracking-wide text-neutral-600"
                  >
                    {t('equationLabel')}
                  </span>
                  <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white px-3 py-2">
                    <code
                      dir="ltr"
                      className="block whitespace-nowrap text-xs sm:text-sm font-mono font-semibold text-neutral-900"
                    >
                      {currentQuestion.equation}
                    </code>
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <span
                    dir="auto"
                    className="block text-xs font-semibold uppercase tracking-wide text-neutral-600"
                  >
                    {t('explanationLabel')}
                  </span>
                  <p
                    dir="auto"
                    className="text-sm leading-relaxed text-neutral-800 break-words"
                  >
                    {currentQuestion.explanation}
                  </p>
                </div>
              </div>
            )}

            {/* Footer Controls */}
            <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetToSetup}
                className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {t('changeSettingsButton')}
              </button>
              {selectedOption !== null && (
                <button type="button" onClick={handleNext} className="btn btn-primary">
                  {currentIndex + 1 >= sessionQuestions.length
                    ? t('viewResultsButton')
                    : t('nextButton')}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Summary Phase */}
        {phase === 'summary' && (
          <div className="space-y-6 min-w-0">
            <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2
                  dir="auto"
                  aria-live="polite"
                  className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
                >
                  {t('summaryHeading')}
                </h2>
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {missedRecords.length === 0
                    ? t('perfectMessage')
                    : t('missedSummaryMessage', { missed: missedRecords.length })}
                </p>
              </div>
              <div className="flex items-baseline gap-2 shrink-0">
                <span
                  dir="ltr"
                  className="text-3xl sm:text-4xl font-extrabold text-primary-700 tabular-nums"
                >
                  {correctCount}/{records.length}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full bg-white px-2.5 py-0.5 text-sm font-bold text-primary-800 border border-primary-200 tabular-nums"
                >
                  {accuracyPct}%
                </span>
              </div>
            </div>

            {/* Per-Topic Accuracy Breakdown */}
            <div className="space-y-3 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('topicBreakdownHeading')}
              </h3>
              <div className="space-y-2.5 min-w-0">
                {topicBreakdown.map((row) => (
                  <div
                    key={row.topic}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 space-y-1.5 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span dir="auto" className="font-semibold text-neutral-800 break-words">
                        {t(`topics.${row.topic}`)}
                      </span>
                      <span
                        dir="ltr"
                        className="font-semibold text-neutral-700 tabular-nums shrink-0"
                      >
                        {row.correct}/{row.total} ({row.pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                      <div
                        className="h-full rounded-full bg-primary-600"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Missed Questions Quick Review */}
            {missedRecords.length > 0 && (
              <div className="space-y-3 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('missedReviewHeading', { count: missedRecords.length })}
                </h3>
                <div className="space-y-3 min-w-0">
                  {missedRecords.map((rec) => (
                    <div
                      key={rec.question.id}
                      className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2 min-w-0"
                    >
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {rec.question.prompt}
                      </p>
                      <p dir="auto" className="text-xs text-emerald-800 font-medium break-words">
                        {t('correctAnswerPrefix')}{' '}
                        {rec.question.options[rec.question.correctIndex]}
                      </p>
                      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5">
                        <code
                          dir="ltr"
                          className="block whitespace-nowrap text-xs font-mono text-neutral-800"
                        >
                          {rec.question.equation}
                        </code>
                      </div>
                      <p dir="auto" className="text-xs leading-relaxed text-neutral-700 break-words">
                        {rec.question.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-2.5">
              {missedRecords.length > 0 && (
                <button
                  type="button"
                  onClick={startMissedRetry}
                  className="btn btn-primary"
                >
                  {t('reviewMissedButton', { count: missedRecords.length })}
                </button>
              )}
              <button
                type="button"
                onClick={startNewQuiz}
                className={
                  missedRecords.length === 0
                    ? 'btn btn-primary'
                    : 'rounded-lg border border-primary-300 bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-100'
                }
              >
                {t('newQuizButton')}
              </button>
              <button
                type="button"
                onClick={resetToSetup}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {t('changeSettingsButton')}
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {copied ? t('copiedButton') : t('copySummaryButton')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
