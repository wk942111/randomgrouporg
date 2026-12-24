'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildMcRound,
  buildPartyRound,
  buildTfRound,
  filterMcPool,
  filterTfPool,
  FOOD_DIFFICULTIES,
  FOOD_MC_BANK,
  FOOD_TF_BANK,
  FOOD_TOPICS,
  type FoodDifficulty,
  type FoodTfQuestion,
  type FoodTopicId,
  type PartyTriviaCard,
  type ShuffledFoodMcQuestion,
} from './foodTriviaData';

type GameMode = 'quiz' | 'trueFalse' | 'party';
type DifficultyFilter = 'all' | FoodDifficulty;
type RoundPhase = 'ready' | 'playing' | 'summary';

interface TeamScore {
  id: number;
  name: string;
  score: number;
}

interface AnswerReviewRecord {
  id: string;
  topic: FoodTopicId;
  difficulty: FoodDifficulty;
  kind: 'mc' | 'tf';
  prompt: string;
  userAnswerLabel: string;
  correctAnswerLabel: string;
  correct: boolean;
  explanation: string;
  awardedTeamName?: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const ROUND_SIZES = [5, 10, 15, 20] as const;

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function FoodTrivia() {
  const t = useTranslations('tools.foodTrivia.ui');

  // Setup controls
  const [mode, setMode] = useState<GameMode>('quiz');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [selectedTopics, setSelectedTopics] = useState<FoodTopicId[]>([...FOOD_TOPICS]);
  const [roundSize, setRoundSize] = useState<number>(10);

  // Without-replacement session deck tracking
  const [usedIds, setUsedIds] = useState<Set<string>>(() => new Set());
  const [deckRecycledNotice, setDeckRecycledNotice] = useState(false);

  // Active round state
  const [phase, setPhase] = useState<RoundPhase>('ready');
  const [activeMode, setActiveMode] = useState<GameMode>('quiz');
  const [mcQuestions, setMcQuestions] = useState<ShuffledFoodMcQuestion[]>([]);
  const [tfQuestions, setTfQuestions] = useState<FoodTfQuestion[]>([]);
  const [partyCards, setPartyCards] = useState<PartyTriviaCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Per-card interaction state
  const [selectedMcIndex, setSelectedMcIndex] = useState<number | null>(null);
  const [selectedTfChoice, setSelectedTfChoice] = useState<boolean | null>(null);
  const [partyRevealed, setPartyRevealed] = useState(false);
  const [partyShowChoices, setPartyShowChoices] = useState(true);
  const [partyAwardedTeamId, setPartyAwardedTeamId] = useState<number | 'none' | null>(null);

  // Score, streak & review history
  const [records, setRecords] = useState<AnswerReviewRecord[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showReviewList, setShowReviewList] = useState(true);

  // Multi-team dinner party scoreboard (2–6 teams)
  const [showScoreboard, setShowScoreboard] = useState(false);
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

  // Pool availability calculations
  const matchingPoolCount = useMemo(() => {
    const mc = filterMcPool(selectedTopics, difficulty);
    const tf = filterTfPool(selectedTopics, difficulty);
    if (mode === 'quiz') return mc.length;
    if (mode === 'trueFalse') return tf.length;
    return mc.length + tf.length;
  }, [selectedTopics, difficulty, mode]);

  const unseenInPool = useMemo(() => {
    const mc = filterMcPool(selectedTopics, difficulty);
    const tf = filterTfPool(selectedTopics, difficulty);
    if (mode === 'quiz') return mc.filter((item) => !usedIds.has(item.id)).length;
    if (mode === 'trueFalse') return tf.filter((item) => !usedIds.has(item.id)).length;
    return [...mc, ...tf].filter((item) => !usedIds.has(item.id)).length;
  }, [selectedTopics, difficulty, mode, usedIds]);

  const topicPoolCounts = useMemo(() => {
    const counts: Record<FoodTopicId, number> = {
      cuisines: 0,
      origins: 0,
      science: 0,
      drinks: 0,
      facts: 0,
    };
    const includeMc = mode === 'quiz' || mode === 'party';
    const includeTf = mode === 'trueFalse' || mode === 'party';
    if (includeMc) {
      for (const item of FOOD_MC_BANK) {
        if (difficulty === 'all' || item.difficulty === difficulty) {
          counts[item.topic] += 1;
        }
      }
    }
    if (includeTf) {
      for (const item of FOOD_TF_BANK) {
        if (difficulty === 'all' || item.difficulty === difficulty) {
          counts[item.topic] += 1;
        }
      }
    }
    return counts;
  }, [difficulty, mode]);

  const effectiveRoundCount = Math.min(roundSize, matchingPoolCount);
  const totalBankSize = FOOD_MC_BANK.length + FOOD_TF_BANK.length;

  const toggleTopic = (topicId: FoodTopicId) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topicId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== topicId);
      }
      return [...prev, topicId];
    });
  };

  const selectAllTopics = () => {
    setSelectedTopics([...FOOD_TOPICS]);
  };

  const resetCardState = () => {
    setSelectedMcIndex(null);
    setSelectedTfChoice(null);
    setPartyRevealed(false);
    setPartyAwardedTeamId(null);
  };

  const startRound = useCallback(
    (overrideTopics?: FoodTopicId[], overrideMode?: GameMode, clearDeckFirst = false) => {
      const targetTopics =
        overrideTopics && overrideTopics.length > 0 ? overrideTopics : selectedTopics;
      const targetMode = overrideMode ?? mode;
      const excludeSet = clearDeckFirst ? new Set<string>() : usedIds;

      if (targetMode === 'quiz') {
        const { questions, recycledDeck } = buildMcRound({
          topics: targetTopics,
          difficulty,
          count: roundSize,
          excludeIds: excludeSet,
        });
        if (questions.length === 0) return;

        const nextUsed = recycledDeck ? new Set<string>() : new Set(excludeSet);
        questions.forEach((q) => nextUsed.add(q.id));
        setUsedIds(nextUsed);
        setDeckRecycledNotice(recycledDeck);
        setMcQuestions(questions);
        setTfQuestions([]);
        setPartyCards([]);
      } else if (targetMode === 'trueFalse') {
        const { questions, recycledDeck } = buildTfRound({
          topics: targetTopics,
          difficulty,
          count: roundSize,
          excludeIds: excludeSet,
        });
        if (questions.length === 0) return;

        const nextUsed = recycledDeck ? new Set<string>() : new Set(excludeSet);
        questions.forEach((q) => nextUsed.add(q.id));
        setUsedIds(nextUsed);
        setDeckRecycledNotice(recycledDeck);
        setTfQuestions(questions);
        setMcQuestions([]);
        setPartyCards([]);
      } else {
        const { cards, recycledDeck } = buildPartyRound({
          topics: targetTopics,
          difficulty,
          count: roundSize,
          excludeIds: excludeSet,
        });
        if (cards.length === 0) return;

        const nextUsed = recycledDeck ? new Set<string>() : new Set(excludeSet);
        cards.forEach((c) => nextUsed.add(c.item.id));
        setUsedIds(nextUsed);
        setDeckRecycledNotice(recycledDeck);
        setPartyCards(cards);
        setMcQuestions([]);
        setTfQuestions([]);
        setShowScoreboard(true);
      }

      setActiveMode(targetMode);
      setPhase('playing');
      setCurrentIndex(0);
      setRecords([]);
      setCurrentStreak(0);
      setBestStreak(0);
      setCopiedSummary(false);
      resetCardState();
    },
    [selectedTopics, mode, difficulty, roundSize, usedIds],
  );

  const handleResetDeck = () => {
    setUsedIds(new Set());
    setDeckRecycledNotice(false);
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
      prev.map((team) => (team.id === teamId ? { ...team, name: value } : team)),
    );
  };

  const resetAllTeamScores = () => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
  };

  // Total cards in active round
  const activeRoundLength =
    activeMode === 'quiz'
      ? mcQuestions.length
      : activeMode === 'trueFalse'
        ? tfQuestions.length
        : partyCards.length;

  const currentMc = activeMode === 'quiz' ? mcQuestions[currentIndex] : undefined;
  const currentTf = activeMode === 'trueFalse' ? tfQuestions[currentIndex] : undefined;
  const currentParty = activeMode === 'party' ? partyCards[currentIndex] : undefined;

  const recordOutcome = (entry: AnswerReviewRecord) => {
    setRecords((prev) => [...prev, entry]);
    if (entry.correct) {
      setCurrentStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setCurrentStreak(0);
    }
  };

  const handleSelectMc = (optionIdx: number) => {
    if (!currentMc || selectedMcIndex !== null) return;
    setSelectedMcIndex(optionIdx);
    const isCorrect = optionIdx === currentMc.correctOptionIndex;
    recordOutcome({
      id: currentMc.id,
      topic: currentMc.topic,
      difficulty: currentMc.difficulty,
      kind: 'mc',
      prompt: currentMc.question,
      userAnswerLabel: currentMc.options[optionIdx],
      correctAnswerLabel: currentMc.options[currentMc.correctOptionIndex],
      correct: isCorrect,
      explanation: currentMc.explanation,
    });
  };

  const handleSelectTf = (choice: boolean) => {
    if (!currentTf || selectedTfChoice !== null) return;
    setSelectedTfChoice(choice);
    const isCorrect = choice === currentTf.isTrue;
    recordOutcome({
      id: currentTf.id,
      topic: currentTf.topic,
      difficulty: currentTf.difficulty,
      kind: 'tf',
      prompt: currentTf.statement,
      userAnswerLabel: choice ? t('trueLabel') : t('falseLabel'),
      correctAnswerLabel: currentTf.isTrue ? t('trueLabel') : t('falseLabel'),
      correct: isCorrect,
      explanation: currentTf.explanation,
    });
  };

  const handlePartyAward = (teamId: number | 'none') => {
    if (!currentParty || !partyRevealed || partyAwardedTeamId !== null) return;
    setPartyAwardedTeamId(teamId);

    let awardedName: string | undefined;
    if (teamId !== 'none') {
      adjustTeamScore(teamId, 1);
      const found = activeTeams.find((tm) => tm.id === teamId);
      if (found) awardedName = getTeamDisplayName(found);
    }

    const correctAnswerLabel =
      currentParty.kind === 'mc'
        ? currentParty.item.options[currentParty.item.correctOptionIndex]
        : currentParty.item.isTrue
          ? t('trueLabel')
          : t('falseLabel');

    recordOutcome({
      id: currentParty.item.id,
      topic: currentParty.item.topic,
      difficulty: currentParty.item.difficulty,
      kind: currentParty.kind,
      prompt:
        currentParty.kind === 'mc' ? currentParty.item.question : currentParty.item.statement,
      userAnswerLabel: awardedName
        ? t('awardedToLabel', { team: awardedName })
        : t('noTeamAwardedLabel'),
      correctAnswerLabel,
      correct: teamId !== 'none',
      explanation: currentParty.item.explanation,
      awardedTeamName: awardedName,
    });
  };

  const canAdvance =
    (activeMode === 'quiz' && selectedMcIndex !== null) ||
    (activeMode === 'trueFalse' && selectedTfChoice !== null) ||
    (activeMode === 'party' && partyAwardedTeamId !== null);

  const handleNextCard = () => {
    if (currentIndex + 1 < activeRoundLength) {
      setCurrentIndex((prev) => prev + 1);
      resetCardState();
    } else {
      setPhase('summary');
    }
  };

  // Summary analytics
  const correctCount = useMemo(
    () => records.filter((rec) => rec.correct).length,
    [records],
  );

  const accuracyPct =
    records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;

  const topicBreakdown = useMemo(() => {
    return FOOD_TOPICS.map((topicId) => {
      const subset = records.filter((r) => r.topic === topicId);
      const right = subset.filter((r) => r.correct).length;
      const pct = subset.length > 0 ? Math.round((right / subset.length) * 100) : 0;
      return {
        topic: topicId,
        total: subset.length,
        correct: right,
        pct,
      };
    });
  }, [records]);

  const weakTopics = useMemo(
    () => topicBreakdown.filter((stat) => stat.total > 0 && stat.pct < 80),
    [topicBreakdown],
  );

  const sortedTeams = useMemo(
    () => [...activeTeams].sort((a, b) => b.score - a.score),
    [activeTeams],
  );

  const hasTeamPoints = useMemo(
    () => activeTeams.some((team) => team.score > 0),
    [activeTeams],
  );

  const buildPlainSummary = useCallback(() => {
    const modeName =
      activeMode === 'quiz'
        ? t('modeQuiz')
        : activeMode === 'trueFalse'
          ? t('modeTrueFalse')
          : t('modeParty');

    const lines: string[] = [
      `${t('exportTitle')} — ${modeName}`,
      `${t('scoreLabel')}: ${correctCount}/${records.length} (${accuracyPct}%) | ${t('bestStreakLabel')}: ${bestStreak}`,
      '',
    ];

    if (hasTeamPoints || activeMode === 'party') {
      lines.push(t('scoreboardHeading'));
      sortedTeams.forEach((team, idx) => {
        lines.push(`${idx + 1}. ${getTeamDisplayName(team)}: ${team.score}`);
      });
      lines.push('');
    }

    lines.push(t('topicBreakdownHeading'));
    topicBreakdown
      .filter((stat) => stat.total > 0)
      .forEach((stat) => {
        lines.push(
          `- ${t(`topics.${stat.topic}`)}: ${stat.correct}/${stat.total} (${stat.pct}%)`,
        );
      });

    lines.push('', t('reviewListHeading'));
    records.forEach((rec, idx) => {
      const mark = rec.correct ? '[OK]' : '[X]';
      lines.push(
        `${idx + 1}. ${mark} [${t(`topics.${rec.topic}`)}] ${rec.prompt}`,
        `   ${t('yourAnswerLabel')}: ${rec.userAnswerLabel} | ${t('correctAnswerLabel')}: ${rec.correctAnswerLabel}`,
        `   ${rec.explanation}`,
      );
    });

    return lines.join('\n');
  }, [
    activeMode,
    t,
    correctCount,
    records,
    accuracyPct,
    bestStreak,
    hasTeamPoints,
    sortedTeams,
    getTeamDisplayName,
    topicBreakdown,
  ]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainSummary());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportTxt = () => {
    triggerDownload(buildPlainSummary(), 'food-trivia-results.txt', 'text/plain;charset=utf-8');
  };

  const handleExportCsv = () => {
    const header = [
      t('csvNumber'),
      t('csvTopic'),
      t('csvDifficulty'),
      t('csvPrompt'),
      t('csvYourAnswer'),
      t('csvCorrectAnswer'),
      t('csvResult'),
      t('csvExplanation'),
    ]
      .map(escapeCsvCell)
      .join(',');

    const rows = records.map((rec, idx) =>
      [
        String(idx + 1),
        t(`topics.${rec.topic}`),
        t(`difficulties.${rec.difficulty}`),
        rec.prompt,
        rec.userAnswerLabel,
        rec.correctAnswerLabel,
        rec.correct ? t('resultPass') : t('resultMiss'),
        rec.explanation,
      ]
        .map(escapeCsvCell)
        .join(','),
    );

    triggerDownload(
      `\uFEFF${[header, ...rows].join('\n')}`,
      'food-trivia-results.csv',
      'text/csv;charset=utf-8',
    );
  };

  const scoreboardVisible = showScoreboard || (phase === 'playing' && activeMode === 'party');

  return (
    <div className="space-y-5 min-w-0">
      {/* 1. 模式选择与筛选控制面板 */}
      <div className="card p-4 sm:p-5 bg-white space-y-5 min-w-0">
        {/* 模式切换：四选一 / 真假冷知识 / 餐桌聚会多队计分板 */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('modeLabel')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0">
            {(
              [
                { id: 'quiz' as const, title: t('modeQuiz'), hint: t('modeQuizHint') },
                {
                  id: 'trueFalse' as const,
                  title: t('modeTrueFalse'),
                  hint: t('modeTrueFalseHint'),
                },
                { id: 'party' as const, title: t('modeParty'), hint: t('modePartyHint') },
              ] as const
            ).map((option) => {
              const active = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  aria-pressed={active}
                  className={`text-start rounded-xl border p-3 transition-colors min-w-0 ${
                    active
                      ? 'border-primary-500 bg-primary-50/70 text-primary-950 ring-1 ring-primary-500/30'
                      : 'border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold break-words">
                    {option.title}
                  </div>
                  <div dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                    {option.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 大美食专题筛选 */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('topicsLabel')}
            </span>
            <button
              type="button"
              onClick={selectAllTopics}
              className="text-xs font-medium text-primary-700 hover:text-primary-800 underline-offset-2 hover:underline"
            >
              {t('selectAllTopics')}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 min-w-0">
            {FOOD_TOPICS.map((topicId) => {
              const selected = selectedTopics.includes(topicId);
              return (
                <button
                  key={topicId}
                  type="button"
                  onClick={() => toggleTopic(topicId)}
                  aria-pressed={selected}
                  className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    selected
                      ? 'border-primary-500 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span dir="auto">{t(`topics.${topicId}`)}</span>
                  <span
                    dir="ltr"
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      selected
                        ? 'bg-white/20 text-white'
                        : 'bg-neutral-200/80 text-neutral-700'
                    }`}
                  >
                    {topicPoolCounts[topicId]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 难度档位与每轮题数 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('difficultyLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {(['all', ...FOOD_DIFFICULTIES] as const).map((level) => {
                const active = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`difficulties.${level}`)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('roundSizeLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {ROUND_SIZES.map((size) => {
                const active = roundSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setRoundSize(size)}
                    aria-pressed={active}
                    dir="ltr"
                    className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 题池无放回状态栏 + 操作按钮 */}
        <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-neutral-600 min-w-0">
            <span dir="auto" className="break-words">
              {t('poolSummary', { total: matchingPoolCount, unseen: unseenInPool })}
            </span>
            {usedIds.size > 0 && (
              <button
                type="button"
                onClick={handleResetDeck}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline-offset-2 hover:underline"
              >
                {t('resetDeckButton')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowScoreboard((prev) => !prev)}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {scoreboardVisible ? t('hideScoreboard') : t('showScoreboard')}
            </button>
            <button
              type="button"
              onClick={() => startRound()}
              disabled={effectiveRoundCount === 0}
              className="btn-primary px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {phase === 'playing'
                ? t('restartRoundButton', { count: effectiveRoundCount })
                : t('startRoundButton', { count: effectiveRoundCount })}
            </button>
          </div>
        </div>
      </div>

      {/* 2. 餐桌聚会多队计分板（聚会模式常驻，其他模式可随时展开） */}
      {scoreboardVisible && (
        <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
              {t('scoreboardHeading')}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span dir="auto" className="text-xs font-medium text-neutral-600">
                {t('teamCountLabel')}
              </span>
              <div className="flex items-center gap-1">
                {[2, 3, 4, 5, 6].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setTeamCount(cnt)}
                    dir="ltr"
                    aria-pressed={teamCount === cnt}
                    className={`w-7 h-7 rounded-md text-xs font-semibold tabular-nums border transition-colors ${
                      teamCount === cnt
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={resetAllTeamScores}
                className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
              >
                {t('resetScoresButton')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
            {activeTeams.map((team) => {
              const highestScore = Math.max(...activeTeams.map((tm) => tm.score));
              const isLeader = highestScore > 0 && team.score === highestScore;
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-2 min-w-0 ${
                    isLeader
                      ? 'border-amber-300 bg-amber-50/60'
                      : 'border-neutral-200 bg-neutral-50/50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => updateTeamName(team.id, e.target.value)}
                      placeholder={t('defaultTeamName', { index: team.id })}
                      aria-label={t('teamNameAria', { index: team.id })}
                      dir="auto"
                      className="w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-neutral-900 placeholder:text-neutral-500 focus:border-primary-400 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustTeamScore(team.id, -1)}
                      aria-label={t('decreaseScoreAria', {
                        team: getTeamDisplayName(team),
                      })}
                      dir="ltr"
                      className="w-7 h-7 rounded-md border border-neutral-200 bg-white text-sm font-bold text-neutral-700 hover:bg-neutral-100"
                    >
                      −
                    </button>
                    <span
                      dir="ltr"
                      className="min-w-[2rem] text-center text-base font-bold text-neutral-900 tabular-nums"
                    >
                      {team.score}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustTeamScore(team.id, 1)}
                      aria-label={t('increaseScoreAria', {
                        team: getTeamDisplayName(team),
                      })}
                      dir="ltr"
                      className="w-7 h-7 rounded-md border border-primary-200 bg-primary-50 text-sm font-bold text-primary-700 hover:bg-primary-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. 核心交互结果舞台（aria-live="polite"） */}
      <div aria-live="polite" className="min-w-0">
        {deckRecycledNotice && phase === 'playing' && currentIndex === 0 && (
          <div
            dir="auto"
            className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 break-words"
          >
            {t('deckRecycledNotice')}
          </div>
        )}

        {/* Ready 状态 */}
        {phase === 'ready' && (
          <div className="card p-6 sm:p-8 bg-white text-center space-y-3 min-w-0">
            <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('readyTitle')}
            </h3>
            <p
              dir="auto"
              className="mx-auto max-w-xl text-sm text-neutral-600 leading-relaxed break-words"
            >
              {t('readyHint', { total: totalBankSize })}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => startRound()}
                disabled={effectiveRoundCount === 0}
                className="btn-primary px-6 py-2.5 text-sm sm:text-base font-semibold disabled:opacity-50"
              >
                {t('startRoundButton', { count: effectiveRoundCount })}
              </button>
            </div>
          </div>
        )}

        {/* Playing 状态 */}
        {phase === 'playing' && activeRoundLength > 0 && (
          <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            {/* 顶部进度与实时计分 */}
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    dir="ltr"
                    className="font-bold text-primary-700 tabular-nums"
                  >
                    {currentIndex + 1} / {activeRoundLength}
                  </span>
                  {(currentMc || currentTf || currentParty) && (
                    <>
                      <span
                        dir="auto"
                        className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-medium text-primary-800"
                      >
                        {t(
                          `topics.${
                            currentMc?.topic ??
                            currentTf?.topic ??
                            currentParty!.item.topic
                          }`,
                        )}
                      </span>
                      <span
                        dir="auto"
                        className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
                      >
                        {t(
                          `difficulties.${
                            currentMc?.difficulty ??
                            currentTf?.difficulty ??
                            currentParty!.item.difficulty
                          }`,
                        )}
                      </span>
                      <span
                        dir="ltr"
                        className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                      >
                        {currentMc?.tag ?? currentTf?.tag ?? currentParty!.item.tag}
                      </span>
                    </>
                  )}
                </div>

                {activeMode !== 'party' && (
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold">
                    <span className="text-neutral-700">
                      <span dir="auto">{t('scoreLabel')}: </span>
                      <span dir="ltr" className="text-primary-700 tabular-nums">
                        {correctCount}/{records.length}
                      </span>
                    </span>
                    <span className="text-neutral-700">
                      <span dir="auto">{t('streakLabel')}: </span>
                      <span dir="ltr" className="text-amber-600 tabular-nums">
                        {currentStreak}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                <div
                  className="h-full bg-primary-600 transition-all duration-300"
                  style={{
                    width: `${Math.round(((currentIndex + 1) / activeRoundLength) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* 模式 A：四选一趣味挑战 */}
            {activeMode === 'quiz' && currentMc && (
              <div className="space-y-4 min-w-0">
                <p
                  dir="auto"
                  className="text-base sm:text-lg font-bold text-neutral-900 leading-snug break-words"
                >
                  {currentMc.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                  {currentMc.options.map((optionText, idx) => {
                    const answered = selectedMcIndex !== null;
                    const isPicked = selectedMcIndex === idx;
                    const isRight = idx === currentMc.correctOptionIndex;

                    let stateClass =
                      'border-neutral-200 bg-white text-neutral-800 hover:border-primary-400 hover:bg-primary-50/40';
                    if (answered) {
                      if (isRight) {
                        stateClass =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                      } else if (isPicked) {
                        stateClass = 'border-rose-400 bg-rose-50 text-rose-950';
                      } else {
                        stateClass = 'border-neutral-200 bg-neutral-50/60 text-neutral-500';
                      }
                    }

                    return (
                      <button
                        key={optionText}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectMc(idx)}
                        className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-start transition-colors min-w-0 ${stateClass}`}
                      >
                        <span
                          dir="ltr"
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 text-xs font-bold"
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span dir="auto" className="text-sm leading-snug break-words">
                          {optionText}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedMcIndex !== null && (
                  <div
                    className={`rounded-xl border p-4 space-y-1.5 min-w-0 ${
                      selectedMcIndex === currentMc.correctOptionIndex
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                        : 'border-rose-200 bg-rose-50/70 text-rose-950'
                    }`}
                  >
                    <div dir="auto" className="text-sm font-bold break-words">
                      {selectedMcIndex === currentMc.correctOptionIndex
                        ? t('feedbackCorrect')
                        : t('feedbackIncorrect', {
                            answer: currentMc.options[currentMc.correctOptionIndex],
                          })}
                    </div>
                    <p dir="auto" className="text-sm leading-relaxed opacity-90 break-words">
                      {currentMc.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 模式 B：真假食材冷知识（True / False） */}
            {activeMode === 'trueFalse' && currentTf && (
              <div className="space-y-4 min-w-0">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0">
                  <span
                    dir="auto"
                    className="inline-block text-xs font-semibold uppercase tracking-wide text-primary-700 mb-1.5"
                  >
                    {t('statementBadge')}
                  </span>
                  <p
                    dir="auto"
                    className="text-base sm:text-lg font-bold text-neutral-900 leading-snug break-words"
                  >
                    {currentTf.statement}
                  </p>
                </div>

                <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3 min-w-0">
                  {([true, false] as const).map((val) => {
                    const answered = selectedTfChoice !== null;
                    const isPicked = selectedTfChoice === val;
                    const isRight = currentTf.isTrue === val;

                    let stateClass =
                      'border-neutral-200 bg-white text-neutral-900 hover:border-primary-400 hover:bg-primary-50/40';
                    if (answered) {
                      if (isRight) {
                        stateClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      } else if (isPicked) {
                        stateClass = 'border-rose-400 bg-rose-50 text-rose-950';
                      } else {
                        stateClass = 'border-neutral-200 bg-neutral-50 text-neutral-400';
                      }
                    }

                    return (
                      <button
                        key={String(val)}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectTf(val)}
                        className={`rounded-xl border p-4 text-center font-bold text-base transition-colors ${stateClass}`}
                      >
                        <span dir="auto">{val ? t('trueLabel') : t('falseLabel')}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedTfChoice !== null && (
                  <div
                    className={`rounded-xl border p-4 space-y-1.5 min-w-0 ${
                      selectedTfChoice === currentTf.isTrue
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                        : 'border-rose-200 bg-rose-50/70 text-rose-950'
                    }`}
                  >
                    <div dir="auto" className="text-sm font-bold break-words">
                      {selectedTfChoice === currentTf.isTrue
                        ? t('feedbackCorrect')
                        : t('feedbackIncorrect', {
                            answer: currentTf.isTrue ? t('trueLabel') : t('falseLabel'),
                          })}
                    </div>
                    <p dir="auto" className="text-sm leading-relaxed opacity-90 break-words">
                      {currentTf.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 模式 C：餐桌聚会主持人发题与多队判分 */}
            {activeMode === 'party' && currentParty && (
              <div className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    dir="auto"
                    className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                  >
                    {currentParty.kind === 'mc'
                      ? t('partyTypeMc')
                      : t('partyTypeTf')}
                  </span>
                  {currentParty.kind === 'mc' && (
                    <label className="inline-flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={partyShowChoices}
                        onChange={(e) => setPartyShowChoices(e.target.checked)}
                        className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span dir="auto">{t('hostShowChoicesLabel')}</span>
                    </label>
                  )}
                </div>

                <p
                  dir="auto"
                  className="text-base sm:text-xl font-bold text-neutral-900 leading-snug break-words"
                >
                  {currentParty.kind === 'mc'
                    ? currentParty.item.question
                    : currentParty.item.statement}
                </p>

                {currentParty.kind === 'mc' && partyShowChoices && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                    {currentParty.item.options.map((opt, idx) => {
                      const highlight =
                        partyRevealed && idx === currentParty.item.correctOptionIndex;
                      return (
                        <div
                          key={opt}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm min-w-0 ${
                            highlight
                              ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950'
                              : 'border-neutral-200 bg-neutral-50/70 text-neutral-800'
                          }`}
                        >
                          <span dir="ltr" className="font-bold shrink-0">
                            {OPTION_LETTERS[idx]}.
                          </span>
                          <span dir="auto" className="break-words">
                            {opt}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {!partyRevealed ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setPartyRevealed(true)}
                      className="btn-primary px-5 py-2.5 text-sm font-semibold"
                    >
                      {t('hostRevealButton')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 min-w-0">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1.5 min-w-0">
                      <div dir="auto" className="text-xs font-semibold text-emerald-800">
                        {t('correctAnswerLabel')}
                      </div>
                      <div dir="auto" className="text-base font-bold text-emerald-950 break-words">
                        {currentParty.kind === 'mc'
                          ? currentParty.item.options[currentParty.item.correctOptionIndex]
                          : currentParty.item.isTrue
                            ? t('trueLabel')
                            : t('falseLabel')}
                      </div>
                      <p dir="auto" className="text-sm text-emerald-900/90 leading-relaxed break-words">
                        {currentParty.item.explanation}
                      </p>
                    </div>

                    <div className="space-y-2 min-w-0">
                      <span dir="auto" className="block text-xs sm:text-sm font-semibold text-neutral-800">
                        {t('hostAwardPrompt')}
                      </span>
                      <div className="flex flex-wrap gap-2 min-w-0">
                        {activeTeams.map((team) => {
                          const selected = partyAwardedTeamId === team.id;
                          return (
                            <button
                              key={team.id}
                              type="button"
                              disabled={partyAwardedTeamId !== null}
                              onClick={() => handlePartyAward(team.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                                selected
                                  ? 'border-emerald-500 bg-emerald-600 text-white'
                                  : 'border-primary-200 bg-primary-50/80 text-primary-800 hover:bg-primary-100 disabled:opacity-50'
                              }`}
                            >
                              <span dir="ltr">+1 </span>
                              <span dir="auto">{getTeamDisplayName(team)}</span>
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          disabled={partyAwardedTeamId !== null}
                          onClick={() => handlePartyAward('none')}
                          className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                            partyAwardedTeamId === 'none'
                              ? 'border-neutral-500 bg-neutral-700 text-white'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-50'
                          }`}
                        >
                          {t('hostNoScoreButton')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 下一题 / 结束复盘按钮 */}
            {canAdvance && (
              <div className="pt-2 border-t border-neutral-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextCard}
                  className="btn-primary px-5 py-2 text-sm font-semibold"
                >
                  {currentIndex + 1 < activeRoundLength
                    ? t('nextQuestionButton')
                    : t('finishRoundButton')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Summary 结束复盘与成绩导出 */}
        {phase === 'summary' && (
          <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                  {t('summaryHeading')}
                </h3>
                <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                  {t('summarySubheading', {
                    correct: correctCount,
                    total: records.length,
                    pct: accuracyPct,
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  {copiedSummary ? t('copiedButton') : t('copySummaryButton')}
                </button>
                <button
                  type="button"
                  onClick={handleExportTxt}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  {t('exportTxtButton')}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  {t('exportCsvButton')}
                </button>
              </div>
            </div>

            {/* 统计指标卡 */}
            <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-3 min-w-0">
              <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-3.5 text-center">
                <dt dir="auto" className="text-xs font-medium text-neutral-600">
                  {t('accuracyLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-primary-700 tabular-nums">
                  {accuracyPct}%
                </dd>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 text-center">
                <dt dir="auto" className="text-xs font-medium text-neutral-600">
                  {t('scoreLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                  {correctCount}/{records.length}
                </dd>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-center">
                <dt dir="auto" className="text-xs font-medium text-neutral-600">
                  {t('bestStreakLabel')}
                </dt>
                <dd dir="ltr" className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">
                  {bestStreak}
                </dd>
              </div>
            </dl>

            {/* 聚会模式队伍排行 */}
            {(activeMode === 'party' || hasTeamPoints) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2.5 min-w-0">
                <h4 dir="auto" className="text-sm font-bold text-neutral-900">
                  {t('teamStandingsHeading')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {sortedTeams.map((team, idx) => (
                    <div
                      key={team.id}
                      className="flex items-center justify-between rounded-lg border border-amber-200/80 bg-white px-3 py-2 text-sm min-w-0"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          dir="ltr"
                          className="font-bold text-amber-700 tabular-nums shrink-0"
                        >
                          #{idx + 1}
                        </span>
                        <span dir="auto" className="font-semibold text-neutral-900 truncate">
                          {getTeamDisplayName(team)}
                        </span>
                      </span>
                      <span dir="ltr" className="font-bold text-primary-700 tabular-nums shrink-0">
                        {team.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5 大专题表现条 */}
            <div className="space-y-3 min-w-0">
              <h4 dir="auto" className="text-sm font-bold text-neutral-900">
                {t('topicBreakdownHeading')}
              </h4>
              <div className="space-y-2.5">
                {topicBreakdown
                  .filter((stat) => stat.total > 0)
                  .map((stat) => (
                    <div key={stat.topic} className="space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span dir="auto" className="font-medium text-neutral-800 break-words">
                          {t(`topics.${stat.topic}`)}
                        </span>
                        <span dir="ltr" className="font-semibold text-neutral-700 tabular-nums shrink-0">
                          {stat.correct}/{stat.total} ({stat.pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            stat.pct >= 80 ? 'bg-emerald-500' : 'bg-primary-500'
                          }`}
                          style={{ width: `${stat.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* 操作按钮：再来一轮 / 专攻薄弱专题 */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startRound()}
                className="btn-primary px-5 py-2 text-sm font-semibold"
              >
                {t('playAgainButton')}
              </button>
              {weakTopics.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const targets = weakTopics.map((w) => w.topic);
                    setSelectedTopics(targets);
                    startRound(targets);
                  }}
                  className="rounded-lg border border-primary-300 bg-primary-50 px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-100"
                >
                  {t('drillWeakTopicsButton')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowReviewList((prev) => !prev)}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {showReviewList ? t('hideReviewButton') : t('showReviewButton')}
              </button>
            </div>

            {/* 逐题复盘与饮食文化解析列表 */}
            {showReviewList && records.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-neutral-100 min-w-0">
                <h4 dir="auto" className="text-sm font-bold text-neutral-900">
                  {t('reviewListHeading')}
                </h4>
                <ol className="space-y-2.5">
                  {records.map((rec, idx) => (
                    <li
                      key={`${rec.id}-${idx}`}
                      className={`rounded-xl border p-3.5 space-y-1.5 min-w-0 ${
                        rec.correct
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-rose-200 bg-rose-50/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-neutral-700">
                          <span dir="ltr">#{idx + 1} · </span>
                          <span dir="auto">{t(`topics.${rec.topic}`)}</span>
                        </span>
                        <span
                          dir="auto"
                          className={`font-bold ${
                            rec.correct ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {rec.correct ? t('resultPass') : t('resultMiss')}
                        </span>
                      </div>
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {rec.prompt}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-700">
                        <span dir="auto">
                          <strong>{t('yourAnswerLabel')}: </strong>
                          {rec.userAnswerLabel}
                        </span>
                        <span dir="auto">
                          <strong>{t('correctAnswerLabel')}: </strong>
                          {rec.correctAnswerLabel}
                        </span>
                      </div>
                      <p dir="auto" className="text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
                        {rec.explanation}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
