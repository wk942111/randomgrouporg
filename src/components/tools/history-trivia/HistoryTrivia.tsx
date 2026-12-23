'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildShuffledHistoryRound,
  buildTimelineChallengeRound,
  filterHistoryPool,
  HISTORY_DIFFICULTIES,
  HISTORY_ERAS,
  HISTORY_TRIVIA_BANK,
  type HistoryDifficulty,
  type HistoryEraId,
  type HistoryTriviaItem,
  type ShuffledHistoryQuestion,
  type TimelineChallengeSet,
} from '@/utils/historyTriviaData';

type GameMode = 'quiz' | 'timeline' | 'flashcard';
type DifficultyFilter = 'all' | HistoryDifficulty;
type RoundPhase = 'ready' | 'playing' | 'summary';

interface TeamScore {
  id: number;
  name: string;
  score: number;
}

interface EraAnswerRecord {
  itemId: string;
  era: HistoryEraId;
  correct: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const QUIZ_ROUND_SIZES = [5, 10, 15, 20] as const;
const TIMELINE_SET_SIZES = [3, 5, 8] as const;

const RADAR_SIZE = 240;
const RADAR_CENTER = RADAR_SIZE / 2;
const RADAR_RADIUS = 76;

function polarToCartesian(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: RADAR_CENTER + radius * Math.cos(rad),
    y: RADAR_CENTER + radius * Math.sin(rad),
  };
}

interface EraRadarChartProps {
  eraStats: ReadonlyArray<{
    era: HistoryEraId;
    shortLabel: string;
    total: number;
    pct: number;
  }>;
  ariaLabel: string;
}

function EraRadarChart({ eraStats, ariaLabel }: EraRadarChartProps) {
  const count = eraStats.length;
  const ringLevels = [25, 50, 75, 100];

  const getPolygonPoints = (pcts: readonly number[]) =>
    pcts
      .map((pct, idx) => {
        const angle = (360 / count) * idx;
        const pt = polarToCartesian(angle, (Math.max(0, Math.min(100, pct)) / 100) * RADAR_RADIUS);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const dataValues = eraStats.map((stat) => (stat.total > 0 ? stat.pct : 0));
  const dataPoints = getPolygonPoints(dataValues);

  return (
    <div dir="ltr" className="w-full max-w-[260px] mx-auto flex flex-col items-center">
      <svg
        viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        {/* Concentric pentagon grid rings */}
        {ringLevels.map((level) => (
          <polygon
            key={level}
            points={getPolygonPoints(eraStats.map(() => level))}
            fill="none"
            stroke="#e5e5e5"
            strokeWidth={level === 100 ? 1.25 : 0.9}
            strokeDasharray={level === 100 ? undefined : '3 3'}
          />
        ))}

        {/* Axis spokes */}
        {eraStats.map((stat, idx) => {
          const angle = (360 / count) * idx;
          const end = polarToCartesian(angle, RADAR_RADIUS);
          return (
            <line
              key={stat.era}
              x1={RADAR_CENTER}
              y1={RADAR_CENTER}
              x2={end.x.toFixed(1)}
              y2={end.y.toFixed(1)}
              stroke="#e5e5e5"
              strokeWidth={1}
            />
          );
        })}

        {/* Accuracy polygon */}
        <polygon
          points={dataPoints}
          fill="rgba(79, 70, 229, 0.2)"
          stroke="#4f46e5"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Vertex dots */}
        {eraStats.map((stat, idx) => {
          const angle = (360 / count) * idx;
          const pct = stat.total > 0 ? stat.pct : 0;
          const pt = polarToCartesian(angle, (pct / 100) * RADAR_RADIUS);
          return (
            <circle
              key={`dot-${stat.era}`}
              cx={pt.x.toFixed(1)}
              cy={pt.y.toFixed(1)}
              r={stat.total > 0 ? 4 : 2.5}
              fill={stat.total > 0 ? '#4f46e5' : '#a3a3a3'}
              stroke="#ffffff"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Axis labels */}
        {eraStats.map((stat, idx) => {
          const angle = (360 / count) * idx;
          const pt = polarToCartesian(angle, RADAR_RADIUS + 26);
          const anchor =
            Math.abs(pt.x - RADAR_CENTER) < 8
              ? 'middle'
              : pt.x > RADAR_CENTER
                ? 'start'
                : 'end';
          return (
            <text
              key={`lbl-${stat.era}`}
              x={pt.x.toFixed(1)}
              y={pt.y.toFixed(1)}
              textAnchor={anchor}
              dominantBaseline="central"
              className="fill-neutral-700 text-[10px] font-semibold"
            >
              {stat.shortLabel}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function HistoryTrivia() {
  const t = useTranslations('tools.historyTrivia.ui');

  // Setup state
  const [mode, setMode] = useState<GameMode>('quiz');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [selectedEras, setSelectedEras] = useState<HistoryEraId[]>([...HISTORY_ERAS]);
  const [quizRoundSize, setQuizRoundSize] = useState<number>(10);
  const [timelineSetCount, setTimelineSetCount] = useState<number>(5);

  // Without-replacement session deck tracking
  const [usedItemIds, setUsedItemIds] = useState<Set<string>>(() => new Set());
  const [deckRecycledNotice, setDeckRecycledNotice] = useState(false);

  // Active round state
  const [phase, setPhase] = useState<RoundPhase>('ready');
  const [activeMode, setActiveMode] = useState<GameMode>('quiz');
  const [roundQuestions, setRoundQuestions] = useState<ShuffledHistoryQuestion[]>([]);
  const [timelineSets, setTimelineSets] = useState<TimelineChallengeSet[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Quiz mode per-card state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Timeline mode per-set state
  const [timelineOrder, setTimelineOrder] = useState<HistoryTriviaItem[]>([]);
  const [swapSelection, setSwapSelection] = useState<number | null>(null);
  const [timelineSubmitted, setTimelineSubmitted] = useState(false);

  // Flashcard buzzer mode per-card state
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [flashcardShowChoices, setFlashcardShowChoices] = useState(false);
  const [flashcardGraded, setFlashcardGraded] = useState<boolean>(false);

  // Stats & streak state
  const [records, setRecords] = useState<EraAnswerRecord[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Classroom team scoreboard state (2–6 teams)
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

  const matchingPool = useMemo(
    () => filterHistoryPool(selectedEras, difficulty),
    [selectedEras, difficulty],
  );

  const unseenInPool = useMemo(
    () => matchingPool.filter((item) => !usedItemIds.has(item.id)).length,
    [matchingPool, usedItemIds],
  );

  const eraPoolCounts = useMemo(() => {
    const counts: Record<HistoryEraId, number> = {
      ancient: 0,
      medieval: 0,
      renaissance: 0,
      industrial: 0,
      modern: 0,
    };
    for (const item of HISTORY_TRIVIA_BANK) {
      if (difficulty === 'all' || item.difficulty === difficulty) {
        counts[item.era] += 1;
      }
    }
    return counts;
  }, [difficulty]);

  const effectiveQuizCount = Math.min(quizRoundSize, matchingPool.length);
  const canStartTimeline = matchingPool.length >= 4;

  const toggleEra = (eraId: HistoryEraId) => {
    setSelectedEras((prev) => {
      if (prev.includes(eraId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== eraId);
      }
      return [...prev, eraId];
    });
  };

  const selectAllEras = () => {
    setSelectedEras([...HISTORY_ERAS]);
  };

  const resetCardInteractionState = () => {
    setSelectedOption(null);
    setSwapSelection(null);
    setTimelineSubmitted(false);
    setFlashcardRevealed(false);
    setFlashcardGraded(false);
  };

  const startRound = useCallback(
    (overrideEras?: HistoryEraId[], overrideMode?: GameMode, resetDeckBeforeStart = false) => {
      const targetEras = overrideEras && overrideEras.length > 0 ? overrideEras : selectedEras;
      const targetMode = overrideMode ?? mode;
      const excludeSet = resetDeckBeforeStart ? new Set<string>() : usedItemIds;

      if (targetMode === 'timeline') {
        const { sets, recycledDeck } = buildTimelineChallengeRound({
          eras: targetEras,
          difficulty,
          setCount: timelineSetCount,
          excludeIds: excludeSet,
        });
        if (sets.length === 0) return;

        const nextUsed = recycledDeck ? new Set<string>() : new Set(excludeSet);
        for (const s of sets) {
          for (const ev of s.events) {
            nextUsed.add(ev.id);
          }
        }
        setUsedItemIds(nextUsed);
        setDeckRecycledNotice(recycledDeck);
        setActiveMode('timeline');
        setTimelineSets(sets);
        setRoundQuestions([]);
        setCurrentIndex(0);
        setTimelineOrder([...sets[0].events]);
        resetCardInteractionState();
        setRecords([]);
        setCurrentStreak(0);
        setBestStreak(0);
        setCopiedSummary(false);
        setPhase('playing');
        return;
      }

      const { questions, recycledDeck } = buildShuffledHistoryRound({
        eras: targetEras,
        difficulty,
        count: quizRoundSize,
        excludeIds: excludeSet,
      });
      if (questions.length === 0) return;

      const nextUsed = recycledDeck ? new Set<string>() : new Set(excludeSet);
      for (const q of questions) {
        nextUsed.add(q.id);
      }
      setUsedItemIds(nextUsed);
      setDeckRecycledNotice(recycledDeck);
      setActiveMode(targetMode);
      setRoundQuestions(questions);
      setTimelineSets([]);
      setCurrentIndex(0);
      setTimelineOrder([]);
      resetCardInteractionState();
      setRecords([]);
      setCurrentStreak(0);
      setBestStreak(0);
      setCopiedSummary(false);
      if (targetMode === 'flashcard') {
        setShowScoreboard(true);
      }
      setPhase('playing');
    },
    [selectedEras, mode, usedItemIds, difficulty, timelineSetCount, quizRoundSize],
  );

  const handleResetDeck = () => {
    setUsedItemIds(new Set());
    setDeckRecycledNotice(false);
  };

  // Quiz answer handler
  const handleQuizSelect = (optionIdx: number) => {
    if (selectedOption !== null) return;
    const currentQ = roundQuestions[currentIndex];
    if (!currentQ) return;

    const isCorrect = optionIdx === currentQ.correctOptionIndex;
    setSelectedOption(optionIdx);
    setRecords((prev) => [...prev, { itemId: currentQ.id, era: currentQ.era, correct: isCorrect }]);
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

  // Timeline reordering handlers
  const moveTimelineItem = (index: number, direction: -1 | 1) => {
    if (timelineSubmitted) return;
    const target = index + direction;
    if (target < 0 || target >= timelineOrder.length) return;
    setTimelineOrder((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setSwapSelection(null);
  };

  const handleTimelineSwapClick = (index: number) => {
    if (timelineSubmitted) return;
    if (swapSelection === null) {
      setSwapSelection(index);
      return;
    }
    if (swapSelection === index) {
      setSwapSelection(null);
      return;
    }
    setTimelineOrder((prev) => {
      const next = [...prev];
      [next[swapSelection], next[index]] = [next[index], next[swapSelection]];
      return next;
    });
    setSwapSelection(null);
  };

  const handleTimelineSubmit = () => {
    if (timelineSubmitted) return;
    const currentSet = timelineSets[currentIndex];
    if (!currentSet) return;

    setTimelineSubmitted(true);
    setSwapSelection(null);

    const slotResults: EraAnswerRecord[] = timelineOrder.map((ev, idx) => ({
      itemId: ev.id,
      era: ev.era,
      correct: ev.id === currentSet.chronological[idx]?.id,
    }));

    setRecords((prev) => [...prev, ...slotResults]);

    const allCorrect = slotResults.every((r) => r.correct);
    if (allCorrect) {
      setCurrentStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setCurrentStreak(0);
    }
  };

  // Flashcard grading & team scoring
  const adjustTeamScore = (teamId: number, delta: number) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId ? { ...team, score: Math.max(0, team.score + delta) } : team,
      ),
    );
  };

  const handleFlashcardGrade = (correct: boolean, awardTeamId?: number) => {
    if (flashcardGraded) return;
    const currentQ = roundQuestions[currentIndex];
    if (!currentQ) return;

    if (awardTeamId !== undefined) {
      adjustTeamScore(awardTeamId, 1);
    }

    setFlashcardGraded(true);
    setRecords((prev) => [...prev, { itemId: currentQ.id, era: currentQ.era, correct }]);
    if (correct) {
      setCurrentStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setCurrentStreak(0);
    }
  };

  const totalSteps = activeMode === 'timeline' ? timelineSets.length : roundQuestions.length;

  const handleNextStep = () => {
    if (currentIndex + 1 >= totalSteps) {
      setPhase('summary');
      return;
    }
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    resetCardInteractionState();
    if (activeMode === 'timeline' && timelineSets[nextIdx]) {
      setTimelineOrder([...timelineSets[nextIdx].events]);
    }
  };

  const handleTeamNameChange = (teamId: number, name: string) => {
    setTeams((prev) => prev.map((team) => (team.id === teamId ? { ...team, name } : team)));
  };

  const resetScores = () => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
  };

  // Aggregate summary & per-era radar stats
  const summaryStats = useMemo(() => {
    const total = records.length;
    const correct = records.filter((r) => r.correct).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const perEra = HISTORY_ERAS.map((era) => {
      const eraRecords = records.filter((r) => r.era === era);
      const eraCorrect = eraRecords.filter((r) => r.correct).length;
      const eraTotal = eraRecords.length;
      const eraPct = eraTotal > 0 ? Math.round((eraCorrect / eraTotal) * 100) : 0;
      return {
        era,
        correct: eraCorrect,
        total: eraTotal,
        pct: eraPct,
        weak: eraTotal > 0 && eraPct < 80,
      };
    });

    const weakEras = perEra.filter((item) => item.weak).map((item) => item.era);
    return { total, correct, pct, perEra, weakEras };
  }, [records]);

  const radarChartData = useMemo(
    () =>
      summaryStats.perEra.map((stat) => ({
        era: stat.era,
        shortLabel: t(`eraShort.${stat.era}`),
        total: stat.total,
        pct: stat.pct,
      })),
    [summaryStats.perEra, t],
  );

  const handleCopySummary = async () => {
    const lines: string[] = [
      t('summaryCopyHeader', {
        correct: summaryStats.correct,
        total: summaryStats.total,
        pct: summaryStats.pct,
      }),
    ];
    for (const row of summaryStats.perEra) {
      if (row.total > 0) {
        lines.push(
          t('summaryCopyEraLine', {
            era: t(`eras.${row.era}`),
            correct: row.correct,
            total: row.total,
            pct: row.pct,
          }),
        );
      }
    }
    if (showScoreboard) {
      lines.push('');
      lines.push(t('summaryCopyTeamsHeader'));
      for (const team of activeTeams) {
        lines.push(`- ${getTeamDisplayName(team)}: ${team.score}`);
      }
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const maxTeamScore = useMemo(
    () => activeTeams.reduce((max, team) => Math.max(max, team.score), 0),
    [activeTeams],
  );

  const currentQuestion = roundQuestions[currentIndex];
  const currentTimelineSet = timelineSets[currentIndex];

  const currentTimelineCorrectSlots = useMemo(() => {
    if (!timelineSubmitted || !currentTimelineSet) return 0;
    return timelineOrder.filter((ev, idx) => ev.id === currentTimelineSet.chronological[idx]?.id)
      .length;
  }, [timelineSubmitted, currentTimelineSet, timelineOrder]);

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Configuration Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Mode Selector (3 modes) */}
        <div className="space-y-2 min-w-0">
          <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('modeLabel')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                { id: 'quiz', title: t('modeQuiz'), hint: t('modeQuizHint') },
                { id: 'timeline', title: t('modeTimeline'), hint: t('modeTimelineHint') },
                { id: 'flashcard', title: t('modeFlashcard'), hint: t('modeFlashcardHint') },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`rounded-xl border p-3 text-start transition-all min-w-0 ${
                    active
                      ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500/30'
                      : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="font-semibold text-sm text-neutral-900 break-words">
                    {opt.title}
                  </div>
                  <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
                    {opt.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 Historical Eras Filter */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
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
          <div className="flex flex-wrap gap-2">
            {HISTORY_ERAS.map((eraId) => {
              const selected = selectedEras.includes(eraId);
              return (
                <button
                  key={eraId}
                  type="button"
                  onClick={() => toggleEra(eraId)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors max-w-full ${
                    selected
                      ? 'border-primary-500 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span dir="auto" className="break-words text-start">
                    {t(`eras.${eraId}`)}
                  </span>
                  <span
                    dir="ltr"
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono ${
                      selected ? 'bg-white/20 text-white' : 'bg-neutral-200/80 text-neutral-600'
                    }`}
                  >
                    {eraPoolCounts[eraId]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty & Round Length */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('difficultyLabel')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', ...HISTORY_DIFFICULTIES] as const).map((level) => {
                const active = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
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
            <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {mode === 'timeline' ? t('timelineSetsLabel') : t('roundSizeLabel')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {mode === 'timeline'
                ? TIMELINE_SET_SIZES.map((count) => {
                    const active = timelineSetCount === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setTimelineSetCount(count)}
                        dir="ltr"
                        className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-mono font-medium transition-colors ${
                          active
                            ? 'border-primary-500 bg-primary-50 text-primary-800'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })
                : QUIZ_ROUND_SIZES.map((size) => {
                    const active = quizRoundSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setQuizRoundSize(size)}
                        dir="ltr"
                        className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-mono font-medium transition-colors ${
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

        {/* Pool Summary & Start Action */}
        <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          <div className="space-y-1 min-w-0">
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('poolSummary', { total: matchingPool.length, unseen: unseenInPool })}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {usedItemIds.size > 0 && (
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
                >
                  {t('resetDeckButton')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowScoreboard((prev) => !prev)}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {showScoreboard ? t('hideScoreboard') : t('showScoreboard')}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={mode === 'timeline' ? !canStartTimeline : effectiveQuizCount === 0}
            onClick={() => startRound()}
            className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {mode === 'timeline'
              ? t('startTimelineButton', { count: timelineSetCount })
              : phase === 'ready'
                ? t('startRoundButton', { count: effectiveQuizCount })
                : t('restartRoundButton', { count: effectiveQuizCount })}
          </button>
        </div>

        {mode === 'timeline' && !canStartTimeline && (
          <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {t('timelinePoolTooSmall')}
          </p>
        )}
      </div>

      {/* 2. Interactive Arena (aria-live="polite") */}
      <div aria-live="polite" className="min-w-0 space-y-4">
        {deckRecycledNotice && phase === 'playing' && (
          <div
            dir="auto"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs sm:text-sm text-amber-900 break-words"
          >
            {t('deckRecycledNotice')}
          </div>
        )}

        {/* READY PHASE */}
        {phase === 'ready' && (
          <div className="card p-6 sm:p-8 bg-white text-center space-y-4 min-w-0">
            <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('readyTitle')}
            </h3>
            <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto break-words">
              {t('readyHint', { total: HISTORY_TRIVIA_BANK.length })}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMode('quiz');
                  startRound(selectedEras, 'quiz');
                }}
                className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl"
              >
                {t('startRoundButton', { count: effectiveQuizCount })}
              </button>
              <button
                type="button"
                disabled={!canStartTimeline}
                onClick={() => {
                  setMode('timeline');
                  startRound(selectedEras, 'timeline');
                }}
                className="rounded-xl border border-primary-300 bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-800 hover:bg-primary-100 transition-colors disabled:opacity-50"
              >
                {t('startTimelineButton', { count: timelineSetCount })}
              </button>
            </div>
          </div>
        )}

        {/* PLAYING PHASE: QUIZ MODE */}
        {phase === 'playing' && activeMode === 'quiz' && currentQuestion && (
          <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            {/* Progress & Metrics */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-mono font-semibold text-neutral-800"
                >
                  {currentIndex + 1} / {roundQuestions.length}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-primary-50 border border-primary-100 px-2.5 py-1 text-xs font-medium text-primary-800"
                >
                  {t(`eras.${currentQuestion.era}`)}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700"
                >
                  {t(`difficulties.${currentQuestion.difficulty}`)}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-neutral-50 border border-neutral-200 px-2 py-1 text-xs text-neutral-600"
                >
                  {currentQuestion.region}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-neutral-700">
                <span>
                  {t('scoreLabel')}:{' '}
                  <strong dir="ltr" className="font-mono text-neutral-900">
                    {records.filter((r) => r.correct).length}/{records.length}
                  </strong>
                </span>
                <span>
                  {t('streakLabel')}:{' '}
                  <strong dir="ltr" className="font-mono text-primary-700">
                    {currentStreak}
                  </strong>
                </span>
              </div>
            </div>

            {/* Question Prompt */}
            <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 leading-snug break-words">
              {currentQuestion.question}
            </h3>

            {/* 4 Shuffled Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((optText, idx) => {
                const isAnswered = selectedOption !== null;
                const isCorrectOpt = idx === currentQuestion.correctOptionIndex;
                const isSelectedOpt = idx === selectedOption;

                let btnStyle =
                  'border-neutral-200 bg-white hover:border-primary-300 hover:bg-primary-50/40 text-neutral-900';
                if (isAnswered) {
                  if (isCorrectOpt) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/30';
                  } else if (isSelectedOpt) {
                    btnStyle = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    btnStyle = 'border-neutral-200 bg-neutral-50/60 text-neutral-500';
                  }
                }

                return (
                  <button
                    key={OPTION_LETTERS[idx]}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleQuizSelect(idx)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-all min-w-0 ${btnStyle}`}
                  >
                    <span
                      dir="ltr"
                      className="shrink-0 w-7 h-7 rounded-lg bg-neutral-100 text-neutral-800 font-mono text-xs font-bold flex items-center justify-center"
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span dir="auto" className="text-sm sm:text-base font-medium break-words">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Year & Causal Context Reveal */}
            {selectedOption !== null && (
              <div
                className={`rounded-xl border p-4 space-y-2.5 min-w-0 ${
                  selectedOption === currentQuestion.correctOptionIndex
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-rose-200 bg-rose-50/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    dir="auto"
                    className={`text-sm font-bold ${
                      selectedOption === currentQuestion.correctOptionIndex
                        ? 'text-emerald-900'
                        : 'text-rose-900'
                    }`}
                  >
                    {selectedOption === currentQuestion.correctOptionIndex
                      ? t('feedbackCorrect')
                      : t('feedbackIncorrect', {
                          answer: currentQuestion.options[currentQuestion.correctOptionIndex],
                        })}
                  </p>
                  <span
                    dir="ltr"
                    className="rounded-md bg-white border border-neutral-200 px-2.5 py-0.5 text-xs font-mono font-bold text-primary-800"
                  >
                    {currentQuestion.yearLabel}
                  </span>
                </div>
                <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                  {currentQuestion.context}
                </p>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="btn-primary px-4 py-2 text-sm font-semibold rounded-xl"
                  >
                    {currentIndex + 1 >= roundQuestions.length
                      ? t('finishRoundButton')
                      : t('nextQuestionButton')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PLAYING PHASE: TIMELINE ORDERING CHALLENGE MODE */}
        {phase === 'playing' && activeMode === 'timeline' && currentTimelineSet && (
          <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-mono font-semibold text-neutral-800"
                >
                  {currentIndex + 1} / {timelineSets.length}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-primary-50 border border-primary-100 px-2.5 py-1 text-xs font-medium text-primary-800"
                >
                  {t('modeTimeline')}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-neutral-700">
                <span>
                  {t('scoreLabel')}:{' '}
                  <strong dir="ltr" className="font-mono text-neutral-900">
                    {records.filter((r) => r.correct).length}/{records.length}
                  </strong>
                </span>
                <span>
                  {t('streakLabel')}:{' '}
                  <strong dir="ltr" className="font-mono text-primary-700">
                    {currentStreak}
                  </strong>
                </span>
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                {t('timelinePromptTitle')}
              </h3>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                {t('timelinePromptHint')}
              </p>
            </div>

            {/* 4 Reorderable Event Cards */}
            <div className="space-y-2.5 min-w-0">
              {timelineOrder.map((ev, idx) => {
                const trueRank = currentTimelineSet.chronological.findIndex((c) => c.id === ev.id);
                const slotCorrect = timelineSubmitted && trueRank === idx;
                const isSwapPicked = !timelineSubmitted && swapSelection === idx;

                let cardStyle = 'border-neutral-200 bg-white';
                if (isSwapPicked) {
                  cardStyle = 'border-primary-500 bg-primary-50/70 ring-2 ring-primary-500/30';
                } else if (timelineSubmitted) {
                  cardStyle = slotCorrect
                    ? 'border-emerald-400 bg-emerald-50/70'
                    : 'border-amber-400 bg-amber-50/60';
                }

                return (
                  <div
                    key={ev.id}
                    className={`rounded-xl border p-3 sm:p-3.5 transition-all min-w-0 ${cardStyle}`}
                  >
                    <div className="flex items-start justify-between gap-2.5 min-w-0">
                      <button
                        type="button"
                        disabled={timelineSubmitted}
                        onClick={() => handleTimelineSwapClick(idx)}
                        className="flex items-start gap-2.5 text-start flex-1 min-w-0 disabled:cursor-default"
                      >
                        <span
                          dir="ltr"
                          className={`shrink-0 w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center ${
                            timelineSubmitted
                              ? slotCorrect
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-600 text-white'
                              : isSwapPicked
                                ? 'bg-primary-600 text-white'
                                : 'bg-neutral-100 text-neutral-800'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                            {ev.eventTitle}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                            <span dir="auto" className="rounded bg-neutral-100 px-1.5 py-0.5">
                              {t(`eras.${ev.era}`)}
                            </span>
                            <span dir="auto" className="rounded bg-neutral-100 px-1.5 py-0.5">
                              {ev.region}
                            </span>
                            {timelineSubmitted && (
                              <span
                                dir="ltr"
                                className="rounded bg-white border border-neutral-300 px-2 py-0.5 font-mono font-bold text-primary-800"
                              >
                                {ev.yearLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      {!timelineSubmitted && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveTimelineItem(idx, -1)}
                            aria-label={t('moveUpAria', { index: idx + 1 })}
                            className="w-8 h-8 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-35 flex items-center justify-center text-sm font-bold"
                          >
                            &uarr;
                          </button>
                          <button
                            type="button"
                            disabled={idx === timelineOrder.length - 1}
                            onClick={() => moveTimelineItem(idx, 1)}
                            aria-label={t('moveDownAria', { index: idx + 1 })}
                            className="w-8 h-8 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-35 flex items-center justify-center text-sm font-bold"
                          >
                            &darr;
                          </button>
                        </div>
                      )}
                    </div>

                    {timelineSubmitted && (
                      <p dir="auto" className="mt-2 pt-2 border-t border-neutral-200/70 text-xs sm:text-sm text-neutral-700 break-words">
                        {ev.context}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {!timelineSubmitted ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span dir="auto" className="text-xs text-neutral-500">
                  {t('timelineOrderLegend')}
                </span>
                <button
                  type="button"
                  onClick={handleTimelineSubmit}
                  className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl"
                >
                  {t('checkTimelineButton')}
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p dir="auto" className="text-sm font-bold text-primary-950">
                    {currentTimelineCorrectSlots === 4
                      ? t('timelinePerfectFeedback')
                      : t('timelinePartialFeedback', { correct: currentTimelineCorrectSlots, total: 4 })}
                  </p>
                </div>

                {/* Verified Chronological Order List */}
                <div className="space-y-1.5">
                  <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-800">
                    {t('verifiedChronologyLabel')}
                  </div>
                  <ol className="space-y-1.5">
                    {currentTimelineSet.chronological.map((ev, rankIdx) => (
                      <li
                        key={ev.id}
                        className="flex flex-wrap items-baseline gap-2 rounded-lg bg-white border border-primary-100 px-3 py-1.5 text-xs sm:text-sm"
                      >
                        <span dir="ltr" className="font-mono font-bold text-primary-700 shrink-0">
                          {rankIdx + 1}. {ev.yearLabel}
                        </span>
                        <span dir="auto" className="text-neutral-800 font-medium break-words">
                          {ev.eventTitle}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="btn-primary px-4 py-2 text-sm font-semibold rounded-xl"
                  >
                    {currentIndex + 1 >= timelineSets.length
                      ? t('finishRoundButton')
                      : t('nextTimelineButton')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PLAYING PHASE: CLASSROOM BUZZER FLASHCARD MODE */}
        {phase === 'playing' && activeMode === 'flashcard' && currentQuestion && (
          <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-mono font-semibold text-neutral-800"
                >
                  {currentIndex + 1} / {roundQuestions.length}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-primary-50 border border-primary-100 px-2.5 py-1 text-xs font-medium text-primary-800"
                >
                  {t(`eras.${currentQuestion.era}`)}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700"
                >
                  {t(`difficulties.${currentQuestion.difficulty}`)}
                </span>
                <span
                  dir="auto"
                  className="rounded-lg bg-neutral-50 border border-neutral-200 px-2 py-1 text-xs text-neutral-600"
                >
                  {currentQuestion.region}
                </span>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flashcardShowChoices}
                  onChange={(e) => setFlashcardShowChoices(e.target.checked)}
                  className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto">{t('hostShowChoicesLabel')}</span>
              </label>
            </div>

            <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 leading-snug break-words">
              {currentQuestion.question}
            </h3>

            {flashcardShowChoices && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.options.map((optText, idx) => (
                  <div
                    key={OPTION_LETTERS[idx]}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${
                      flashcardRevealed && idx === currentQuestion.correctOptionIndex
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                        : 'border-neutral-200 bg-neutral-50/70 text-neutral-700'
                    }`}
                  >
                    <span dir="ltr" className="font-mono font-bold shrink-0">
                      {OPTION_LETTERS[idx]}.
                    </span>
                    <span dir="auto" className="break-words">
                      {optText}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {!flashcardRevealed ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setFlashcardRevealed(true)}
                  className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl"
                >
                  {t('hostRevealButton')}
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {t('correctAnswerLabel')}
                    </div>
                    <div dir="auto" className="text-base sm:text-lg font-bold text-emerald-950 break-words">
                      {currentQuestion.options[currentQuestion.correctOptionIndex]}
                    </div>
                  </div>
                  <span
                    dir="ltr"
                    className="rounded-md bg-white border border-emerald-200 px-2.5 py-1 text-xs font-mono font-bold text-primary-800"
                  >
                    {currentQuestion.yearLabel}
                  </span>
                </div>

                <p dir="auto" className="text-sm text-neutral-800 leading-relaxed break-words">
                  {currentQuestion.context}
                </p>

                {/* Grading & Optional Team Award */}
                {!flashcardGraded ? (
                  <div className="pt-2 border-t border-emerald-200/70 space-y-2.5">
                    {showScoreboard && (
                      <div className="space-y-1.5">
                        <div dir="auto" className="text-xs font-semibold text-neutral-700">
                          {t('hostAwardPrompt')}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {activeTeams.map((team) => (
                            <button
                              key={team.id}
                              type="button"
                              onClick={() => handleFlashcardGrade(true, team.id)}
                              className="rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-50 transition-colors"
                            >
                              +1 {getTeamDisplayName(team)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleFlashcardGrade(true)}
                        className="rounded-lg border border-emerald-400 bg-emerald-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        {t('flashcardMarkCorrect')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFlashcardGrade(false)}
                        className="rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                      >
                        {t('flashcardMarkMissed')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="btn-primary px-4 py-2 text-sm font-semibold rounded-xl"
                    >
                      {currentIndex + 1 >= roundQuestions.length
                        ? t('finishRoundButton')
                        : t('nextQuestionButton')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SUMMARY PHASE WITH 5-ERA ACCURACY RADAR & BREAKDOWN */}
        {phase === 'summary' && (
          <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 dir="auto" className="text-xl font-bold text-neutral-900 break-words">
                  {t('summaryTitle')}
                </h3>
                <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                  {t('summarySubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySummary}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 shrink-0"
              >
                {copiedSummary ? t('copiedLabel') : t('copySummaryButton')}
              </button>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-center">
                <div dir="auto" className="text-xs text-neutral-500">
                  {t('summaryScoreLabel')}
                </div>
                <div dir="ltr" className="mt-1 text-2xl font-bold font-mono text-neutral-900">
                  {summaryStats.correct} / {summaryStats.total}
                </div>
              </div>
              <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-3.5 text-center">
                <div dir="auto" className="text-xs text-primary-700">
                  {t('summaryAccuracyLabel')}
                </div>
                <div dir="ltr" className="mt-1 text-2xl font-bold font-mono text-primary-900">
                  {summaryStats.pct}%
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-center">
                <div dir="auto" className="text-xs text-neutral-500">
                  {t('summaryBestStreakLabel')}
                </div>
                <div dir="ltr" className="mt-1 text-2xl font-bold font-mono text-neutral-900">
                  {bestStreak}
                </div>
              </div>
            </div>

            {/* 5-Era Accuracy Radar + Progress Bars */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center min-w-0">
              <div className="lg:col-span-5 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0">
                <div dir="auto" className="text-sm font-semibold text-neutral-900 text-center mb-2">
                  {t('eraRadarTitle')}
                </div>
                <EraRadarChart eraStats={radarChartData} ariaLabel={t('eraRadarTitle')} />
              </div>

              <div className="lg:col-span-7 space-y-3 min-w-0">
                <div dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('eraBreakdownTitle')}
                </div>
                <div className="space-y-2.5">
                  {summaryStats.perEra.map((row) => (
                    <div key={row.era} className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <span dir="auto" className="font-medium text-neutral-800 break-words">
                            {t(`eras.${row.era}`)}
                          </span>
                          {row.weak && (
                            <span
                              dir="auto"
                              className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800"
                            >
                              {t('weakSpotBadge')}
                            </span>
                          )}
                        </div>
                        <span dir="ltr" className="font-mono text-xs text-neutral-600 shrink-0">
                          {row.total > 0 ? `${row.correct}/${row.total} (${row.pct}%)` : '—'}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            row.total === 0
                              ? 'bg-neutral-200'
                              : row.pct >= 80
                                ? 'bg-emerald-500'
                                : row.pct >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                          }`}
                          style={{ width: `${row.total > 0 ? row.pct : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Post-round Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => startRound()}
                className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-xl"
              >
                {activeMode === 'timeline'
                  ? t('playNextTimelineButton', { count: timelineSetCount })
                  : t('playNextRoundButton', { count: effectiveQuizCount })}
              </button>

              {summaryStats.weakEras.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEras(summaryStats.weakEras);
                    startRound(summaryStats.weakEras, activeMode);
                  }}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
                >
                  {t('practiceWeakErasButton')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Optional Classroom Team Scoreboard */}
      {showScoreboard && (
        <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                {t('scoreboardTitle')}
              </h3>
              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {t('scoreboardSubtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span dir="auto" className="text-xs font-medium text-neutral-600">
                {t('teamCountLabel')}:
              </span>
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTeamCount(n)}
                  dir="ltr"
                  className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    teamCount === n
                      ? 'border-primary-500 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={resetScores}
                className="text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2 ms-1"
              >
                {t('resetScoresButton')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeTeams.map((team) => {
              const isLeader = maxTeamScore > 0 && team.score === maxTeamScore;
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-3 space-y-2.5 min-w-0 ${
                    isLeader ? 'border-primary-400 bg-primary-50/40' : 'border-neutral-200 bg-neutral-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => handleTeamNameChange(team.id, e.target.value)}
                      placeholder={t('defaultTeamName', { index: team.id })}
                      aria-label={t('teamNameAria', { index: team.id })}
                      dir="auto"
                      className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-sm font-semibold text-neutral-900 focus:border-primary-500 focus:outline-none"
                    />
                    {isLeader && (
                      <span
                        dir="auto"
                        className="shrink-0 rounded-md bg-primary-600 px-2 py-0.5 text-[11px] font-bold text-white"
                      >
                        {t('leaderBadge')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="text-2xl font-bold font-mono text-neutral-900">
                      {team.score}
                    </span>
                    <div className="flex items-center gap-1.5" dir="ltr">
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(team.id, -1)}
                        aria-label={t('decreaseScoreAria', { team: getTeamDisplayName(team) })}
                        className="w-8 h-8 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 font-mono text-sm font-bold"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(team.id, 1)}
                        aria-label={t('increaseScoreAria', { team: getTeamDisplayName(team) })}
                        className="w-8 h-8 rounded-lg border border-primary-300 bg-primary-50 text-primary-800 hover:bg-primary-100 font-mono text-sm font-bold"
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustTeamScore(team.id, 2)}
                        aria-label={t('bonusScoreAria', { team: getTeamDisplayName(team) })}
                        className="w-8 h-8 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-mono text-sm font-bold"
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
