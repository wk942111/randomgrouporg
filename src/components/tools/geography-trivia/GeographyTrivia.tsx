'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildShuffledGeographyRound,
  GEOGRAPHY_TOPICS,
  GEOGRAPHY_TRIVIA_QUESTIONS,
  type GeographyTopicId,
  type ShuffledGeographyQuestion,
  type TriviaDifficulty,
} from '@/utils/geographyTriviaData';

type GameMode = 'solo' | 'host';
type DifficultyFilter = 'all' | TriviaDifficulty;
type RoundPhase = 'ready' | 'playing' | 'summary';

interface TeamScore {
  id: number;
  name: string;
  score: number;
}

interface AnswerRecord {
  questionId: string;
  topic: GeographyTopicId;
  difficulty: TriviaDifficulty;
  correct: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const ROUND_SIZE_OPTIONS = [5, 10, 15, 20] as const;

export function GeographyTrivia() {
  const t = useTranslations('tools.geographyTrivia.ui');

  // Setup state
  const [mode, setMode] = useState<GameMode>('solo');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [selectedTopics, setSelectedTopics] = useState<GeographyTopicId[]>([...GEOGRAPHY_TOPICS]);
  const [roundSize, setRoundSize] = useState<number>(10);

  // Without-replacement session deck tracking
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<string>>(() => new Set());
  const [deckRecycledNotice, setDeckRecycledNotice] = useState(false);

  // Active round state
  const [phase, setPhase] = useState<RoundPhase>('ready');
  const [roundQuestions, setRoundQuestions] = useState<ShuffledGeographyQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hostRevealed, setHostRevealed] = useState(false);
  const [hostShowChoices, setHostShowChoices] = useState(false);
  const [hostAwarded, setHostAwarded] = useState(false);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Team scoreboard state (2-6 teams)
  const [showScoreboard, setShowScoreboard] = useState(true);
  const [teamCount, setTeamCount] = useState(3);
  const [teams, setTeams] = useState<TeamScore[]>(() =>
    Array.from({ length: 6 }, (_, idx) => ({
      id: idx + 1,
      name: '',
      score: 0,
    })),
  );

  const getTeamDisplayName = useCallback(
    (team: TeamScore) => {
      const trimmed = team.name.trim();
      return trimmed.length > 0 ? trimmed : t('defaultTeamName', { index: team.id });
    },
    [t],
  );

  const activeTeams = useMemo(() => teams.slice(0, teamCount), [teams, teamCount]);

  const matchingPool = useMemo(() => {
    const topicSet = new Set(selectedTopics);
    return GEOGRAPHY_TRIVIA_QUESTIONS.filter(
      (q) => topicSet.has(q.topic) && (difficulty === 'all' || q.difficulty === difficulty),
    );
  }, [selectedTopics, difficulty]);

  const unseenInPool = useMemo(
    () => matchingPool.filter((q) => !usedQuestionIds.has(q.id)).length,
    [matchingPool, usedQuestionIds],
  );

  const effectiveRoundSize = Math.min(roundSize, matchingPool.length);

  const toggleTopic = (topicId: GeographyTopicId) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topicId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== topicId);
      }
      return [...prev, topicId];
    });
  };

  const selectAllTopics = () => {
    setSelectedTopics([...GEOGRAPHY_TOPICS]);
  };

  const startRound = useCallback(
    (overrideTopics?: GeographyTopicId[], resetDeckBeforeStart = false) => {
      const targetTopics = overrideTopics && overrideTopics.length > 0 ? overrideTopics : selectedTopics;
      const excludeSet = resetDeckBeforeStart ? new Set<string>() : usedQuestionIds;

      const { questions, recycledDeck } = buildShuffledGeographyRound({
        topics: targetTopics,
        difficulty,
        count: roundSize,
        excludeIds: excludeSet,
      });

      if (questions.length === 0) return;

      const nextUsed = recycledDeck || resetDeckBeforeStart ? new Set<string>() : new Set(usedQuestionIds);
      for (const q of questions) {
        nextUsed.add(q.id);
      }

      if (overrideTopics && overrideTopics.length > 0) {
        setSelectedTopics(overrideTopics);
      }

      setUsedQuestionIds(nextUsed);
      setDeckRecycledNotice(recycledDeck);
      setRoundQuestions(questions);
      setCurrentIndex(0);
      setSelectedOption(null);
      setHostRevealed(false);
      setHostAwarded(false);
      setRecords([]);
      setCurrentStreak(0);
      setBestStreak(0);
      setCopiedSummary(false);
      setPhase('playing');
    },
    [selectedTopics, usedQuestionIds, difficulty, roundSize],
  );

  const handleResetDeck = () => {
    setUsedQuestionIds(new Set());
    setDeckRecycledNotice(false);
  };

  const currentQuestion = roundQuestions[currentIndex] ?? null;

  const handleSoloSelect = (optionIndex: number) => {
    if (!currentQuestion || selectedOption !== null) return;
    const isCorrect = optionIndex === currentQuestion.correctOptionIndex;
    setSelectedOption(optionIndex);
    setRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        topic: currentQuestion.topic,
        difficulty: currentQuestion.difficulty,
        correct: isCorrect,
      },
    ]);
    if (isCorrect) {
      setCurrentStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setCurrentStreak(0);
    }
  };

  const adjustTeamScore = (teamId: number, delta: number) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId ? { ...team, score: Math.max(0, team.score + delta) } : team,
      ),
    );
  };

  const updateTeamName = (teamId: number, value: string) => {
    setTeams((prev) =>
      prev.map((team) => (team.id === teamId ? { ...team, name: value.slice(0, 32) } : team)),
    );
  };

  const resetAllScores = () => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
  };

  const handleHostOutcome = (awardedTeamId: number | null) => {
    if (!currentQuestion || hostAwarded) return;
    const isCorrect = awardedTeamId !== null;
    if (awardedTeamId !== null) {
      adjustTeamScore(awardedTeamId, 1);
    }
    setHostAwarded(true);
    setRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        topic: currentQuestion.topic,
        difficulty: currentQuestion.difficulty,
        correct: isCorrect,
      },
    ]);
    if (isCorrect) {
      setCurrentStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setCurrentStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (mode === 'host' && currentQuestion && !hostAwarded) {
      setRecords((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          topic: currentQuestion.topic,
          difficulty: currentQuestion.difficulty,
          correct: false,
        },
      ]);
      setCurrentStreak(0);
    }

    if (currentIndex + 1 >= roundQuestions.length) {
      setPhase('summary');
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHostRevealed(false);
      setHostAwarded(false);
    }
  };

  // Topic accuracy analytics
  const topicStats = useMemo(() => {
    return GEOGRAPHY_TOPICS.map((topicId) => {
      const topicRecords = records.filter((r) => r.topic === topicId);
      const total = topicRecords.length;
      const correct = topicRecords.filter((r) => r.correct).length;
      const pct = total > 0 ? Math.round((correct / total) * 100) : null;
      return { topicId, total, correct, pct };
    }).filter((item) => item.total > 0);
  }, [records]);

  const weakTopics = useMemo(() => {
    const tested = topicStats.filter((item) => item.pct !== null && item.pct < 80);
    if (tested.length === 0) return [];
    const sorted = [...tested].sort((a, b) => (a.pct ?? 100) - (b.pct ?? 100));
    return sorted.map((item) => item.topicId);
  }, [topicStats]);

  const totalCorrect = useMemo(() => records.filter((r) => r.correct).length, [records]);
  const totalAnswered = records.length;
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const topScore = useMemo(
    () => activeTeams.reduce((max, team) => Math.max(max, team.score), 0),
    [activeTeams],
  );

  const handleCopySummary = async () => {
    const lines = [
      t('summaryCopyHeader', {
        correct: totalCorrect,
        total: totalAnswered,
        pct: overallAccuracy,
      }),
      ...topicStats.map((stat) =>
        t('summaryCopyTopicLine', {
          topic: t(`topics.${stat.topicId}`),
          correct: stat.correct,
          total: stat.total,
          pct: stat.pct ?? 0,
        }),
      ),
    ];
    if (showScoreboard || mode === 'host') {
      lines.push(
        t('summaryCopyTeamsHeader'),
        ...activeTeams.map((team) => `${getTeamDisplayName(team)}: ${team.score}`),
      );
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const difficultyBadgeClass = (diff: TriviaDifficulty) => {
    if (diff === 'easy') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (diff === 'medium') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Configuration Bar */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Mode + Difficulty Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {/* Game Mode */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('modeLabel')}
            </span>
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('solo');
                }}
                className={`rounded-lg border px-3 py-2.5 text-start text-sm font-medium transition-colors break-words ${
                  mode === 'solo'
                    ? 'border-primary-600 bg-primary-50 text-primary-800 ring-1 ring-primary-600'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span dir="auto" className="block font-semibold">
                  {t('modeSolo')}
                </span>
                <span dir="auto" className="mt-0.5 block text-xs text-neutral-500">
                  {t('modeSoloHint')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('host');
                  setShowScoreboard(true);
                }}
                className={`rounded-lg border px-3 py-2.5 text-start text-sm font-medium transition-colors break-words ${
                  mode === 'host'
                    ? 'border-primary-600 bg-primary-50 text-primary-800 ring-1 ring-primary-600'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span dir="auto" className="block font-semibold">
                  {t('modeHost')}
                </span>
                <span dir="auto" className="mt-0.5 block text-xs text-neutral-500">
                  {t('modeHostHint')}
                </span>
              </button>
            </div>
          </div>

          {/* Difficulty & Round Length */}
          <div className="space-y-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
                {t('difficultyLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'easy', 'medium', 'hard'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      difficulty === level
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t(`difficulties.${level}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
                {t('roundSizeLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ROUND_SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setRoundSize(size)}
                    dir="ltr"
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium tabular-nums transition-colors ${
                      roundSize === size
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 6 Topic Selector */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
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
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-3 gap-2">
            {GEOGRAPHY_TOPICS.map((topicId) => {
              const active = selectedTopics.includes(topicId);
              return (
                <button
                  key={topicId}
                  type="button"
                  onClick={() => toggleTopic(topicId)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-2 text-start text-xs sm:text-sm font-medium transition-colors break-words ${
                    active
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="auto">{t(`topics.${topicId}`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pool Status + Primary Action */}
        <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-600 min-w-0">
            <span dir="auto" className="break-words">
              {t('poolSummary', {
                total: matchingPool.length,
                unseen: unseenInPool,
              })}
            </span>
            {usedQuestionIds.size > 0 && (
              <button
                type="button"
                onClick={handleResetDeck}
                className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
              >
                {t('resetDeckButton')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScoreboard((prev) => !prev)}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {showScoreboard ? t('hideScoreboard') : t('showScoreboard')}
            </button>
            <button
              type="button"
              onClick={() => startRound()}
              disabled={matchingPool.length === 0}
              className="btn btn-primary disabled:opacity-50"
            >
              {phase === 'playing'
                ? t('restartRoundButton', { count: effectiveRoundSize })
                : t('startRoundButton', { count: effectiveRoundSize })}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Interactive Arena */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-5"
      >
        {phase === 'ready' && (
          <div className="py-8 text-center space-y-3 min-w-0">
            <p dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
              {t('readyTitle')}
            </p>
            <p dir="auto" className="mx-auto max-w-xl text-sm text-neutral-600 break-words">
              {t('readyHint', { total: GEOGRAPHY_TRIVIA_QUESTIONS.length })}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => startRound()}
                className="btn btn-primary"
              >
                {t('startRoundButton', { count: effectiveRoundSize })}
              </button>
            </div>
          </div>
        )}

        {phase === 'playing' && currentQuestion && (
          <div className="space-y-5 min-w-0">
            {deckRecycledNotice && currentIndex === 0 && (
              <div className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs sm:text-sm text-primary-800 break-words">
                <span dir="auto">{t('deckRecycledNotice')}</span>
              </div>
            )}

            {/* Progress & Meta Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-bold text-white tabular-nums"
                >
                  {currentIndex + 1} / {roundQuestions.length}
                </span>
                <span
                  dir="auto"
                  className="rounded-md border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-800 break-words"
                >
                  {t(`topics.${currentQuestion.topic}`)}
                </span>
                <span
                  dir="auto"
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${difficultyBadgeClass(
                    currentQuestion.difficulty,
                  )}`}
                >
                  {t(`difficulties.${currentQuestion.difficulty}`)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-neutral-600">
                <span dir="auto">
                  {t('scoreLabel')}:{' '}
                  <strong dir="ltr" className="text-neutral-900 tabular-nums">
                    {totalCorrect}/{totalAnswered}
                  </strong>
                </span>
                <span dir="auto">
                  {t('streakLabel')}:{' '}
                  <strong dir="ltr" className="text-primary-700 tabular-nums">
                    {currentStreak}
                  </strong>
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-primary-600 transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIndex + 1) / roundQuestions.length) * 100)}%`,
                }}
              />
            </div>

            {/* Question Card */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
              <p
                dir="auto"
                className="text-base sm:text-xl font-bold leading-snug text-neutral-900 break-words"
              >
                {currentQuestion.question}
              </p>
            </div>

            {/* Mode A: Solo 4-Choice */}
            {mode === 'solo' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                {currentQuestion.options.map((optionText, idx) => {
                  const isAnswered = selectedOption !== null;
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctOptionIndex;

                  let buttonStyle =
                    'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';
                  if (isAnswered) {
                    if (isCorrect) {
                      buttonStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500';
                    } else if (isSelected && !isCorrect) {
                      buttonStyle = 'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500';
                    } else {
                      buttonStyle = 'border-neutral-200 bg-neutral-50 text-neutral-400';
                    }
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-${idx}`}
                      type="button"
                      onClick={() => handleSoloSelect(idx)}
                      disabled={isAnswered}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-colors min-w-0 ${buttonStyle}`}
                    >
                      <span
                        dir="ltr"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 bg-white/70 text-xs font-bold"
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span dir="auto" className="text-sm sm:text-base font-medium break-words">
                        {optionText}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mode B: Host Flashcard Buzzer */}
            {mode === 'host' && (
              <div className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hostShowChoices}
                      onChange={(e) => setHostShowChoices(e.target.checked)}
                      className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span dir="auto">{t('hostShowChoicesLabel')}</span>
                  </label>

                  {!hostRevealed && (
                    <button
                      type="button"
                      onClick={() => setHostRevealed(true)}
                      className="btn btn-primary"
                    >
                      {t('hostRevealButton')}
                    </button>
                  )}
                </div>

                {hostShowChoices && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                    {currentQuestion.options.map((optionText, idx) => {
                      const isCorrect = hostRevealed && idx === currentQuestion.correctOptionIndex;
                      return (
                        <div
                          key={`${currentQuestion.id}-host-${idx}`}
                          className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm min-w-0 ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900'
                              : 'border-neutral-200 bg-white text-neutral-700'
                          }`}
                        >
                          <span
                            dir="ltr"
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-neutral-100 text-xs font-bold text-neutral-700"
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span dir="auto" className="break-words">
                            {optionText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {hostRevealed && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3 min-w-0">
                    <div className="min-w-0">
                      <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        {t('correctAnswerLabel')}
                      </span>
                      <p dir="auto" className="mt-1 text-lg font-bold text-emerald-950 break-words">
                        {currentQuestion.options[currentQuestion.correctOptionIndex]}
                      </p>
                    </div>
                    <p dir="auto" className="text-sm leading-relaxed text-emerald-900/90 break-words">
                      {currentQuestion.fact}
                    </p>

                    <div className="pt-2 border-t border-emerald-200/80 space-y-2">
                      <span dir="auto" className="block text-xs font-semibold text-emerald-800">
                        {t('hostAwardPrompt')}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {activeTeams.map((team) => (
                          <button
                            key={team.id}
                            type="button"
                            disabled={hostAwarded}
                            onClick={() => handleHostOutcome(team.id)}
                            className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 break-words"
                          >
                            +1 {getTeamDisplayName(team)}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={hostAwarded}
                          onClick={() => handleHostOutcome(null)}
                          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
                        >
                          {t('hostNoScoreButton')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Solo Fact Feedback */}
            {mode === 'solo' && selectedOption !== null && (
              <div
                className={`rounded-xl border p-4 space-y-1.5 min-w-0 ${
                  selectedOption === currentQuestion.correctOptionIndex
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                    : 'border-rose-200 bg-rose-50/70 text-rose-950'
                }`}
              >
                <p dir="auto" className="text-sm font-bold break-words">
                  {selectedOption === currentQuestion.correctOptionIndex
                    ? t('feedbackCorrect')
                    : t('feedbackIncorrect', {
                        answer: currentQuestion.options[currentQuestion.correctOptionIndex],
                      })}
                </p>
                <p dir="auto" className="text-sm leading-relaxed opacity-90 break-words">
                  {currentQuestion.fact}
                </p>
              </div>
            )}

            {/* Next / Finish Action */}
            {((mode === 'solo' && selectedOption !== null) || (mode === 'host' && hostRevealed)) && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn btn-primary"
                >
                  {currentIndex + 1 >= roundQuestions.length
                    ? t('finishRoundButton')
                    : t('nextQuestionButton')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Summary & Topic Breakdown */}
        {phase === 'summary' && (
          <div className="space-y-6 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                  {t('summaryTitle')}
                </h3>
                <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                  {t('summarySubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySummary}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                {copiedSummary ? t('copiedLabel') : t('copySummaryButton')}
              </button>
            </div>

            {/* Overall KPI Cards */}
            <dl className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('summaryScoreLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                  {totalCorrect} / {totalAnswered}
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('summaryAccuracyLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-primary-700 tabular-nums">
                  {overallAccuracy}%
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
                <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                  {t('summaryBestStreakLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {bestStreak}
                </dd>
              </div>
            </dl>

            {/* 6-Topic Breakdown & Weak Spots */}
            <div className="space-y-3 min-w-0">
              <h4 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                {t('topicBreakdownTitle')}
              </h4>
              <div className="space-y-2.5">
                {topicStats.map((stat) => {
                  const pct = stat.pct ?? 0;
                  const isWeak = pct < 80;
                  return (
                    <div
                      key={stat.topicId}
                      className="rounded-lg border border-neutral-200 bg-white p-3 space-y-1.5 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                        <span dir="auto" className="font-semibold text-neutral-800 break-words">
                          {t(`topics.${stat.topicId}`)}
                          {isWeak && (
                            <span className="ms-2 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              {t('weakSpotBadge')}
                            </span>
                          )}
                        </span>
                        <span dir="ltr" className="font-semibold text-neutral-700 tabular-nums">
                          {stat.correct}/{stat.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 80
                              ? 'bg-emerald-500'
                              : pct >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startRound()}
                className="btn btn-primary"
              >
                {t('playNextRoundButton', { count: effectiveRoundSize })}
              </button>
              {weakTopics.length > 0 && (
                <button
                  type="button"
                  onClick={() => startRound(weakTopics)}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100"
                >
                  {t('practiceWeakTopicsButton')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Classroom Team Scoreboard (2-6 Teams) */}
      {showScoreboard && (
        <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                {t('scoreboardTitle')}
              </h3>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                {t('scoreboardSubtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-700">
                <span dir="auto">{t('teamCountLabel')}</span>
                <select
                  value={teamCount}
                  onChange={(e) => setTeamCount(Number(e.target.value))}
                  dir="ltr"
                  className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-sm font-semibold text-neutral-800"
                >
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={resetAllScores}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
              >
                {t('resetScoresButton')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
            {activeTeams.map((team) => {
              const isLeading = topScore > 0 && team.score === topScore;
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-3.5 space-y-3 min-w-0 ${
                    isLeading
                      ? 'border-primary-300 bg-primary-50/50'
                      : 'border-neutral-200 bg-neutral-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => updateTeamName(team.id, e.target.value)}
                      placeholder={t('defaultTeamName', { index: team.id })}
                      aria-label={t('teamNameAria', { index: team.id })}
                      dir="auto"
                      className="w-full min-w-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-sm font-semibold text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none"
                    />
                    {isLeading && (
                      <span
                        dir="auto"
                        className="shrink-0 rounded bg-primary-600 px-1.5 py-0.5 text-[11px] font-bold text-white"
                      >
                        {t('leaderBadge')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="text-2xl font-bold text-neutral-900 tabular-nums"
                    >
                      {team.score}
                    </span>
                    <div className="flex items-center gap-1.5" dir="ltr">
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(team.id, -1)}
                        aria-label={t('decreaseScoreAria', { team: getTeamDisplayName(team) })}
                        className="h-8 w-8 rounded-lg border border-neutral-300 bg-white text-sm font-bold text-neutral-700 hover:bg-neutral-100"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(team.id, 1)}
                        aria-label={t('increaseScoreAria', { team: getTeamDisplayName(team) })}
                        className="h-8 px-2.5 rounded-lg border border-primary-600 bg-primary-600 text-sm font-bold text-white hover:bg-primary-700"
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(team.id, 2)}
                        aria-label={t('bonusScoreAria', { team: getTeamDisplayName(team) })}
                        className="h-8 px-2 rounded-lg border border-primary-200 bg-primary-50 text-xs font-bold text-primary-800 hover:bg-primary-100"
                      >
                        +2
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
