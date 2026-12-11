'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText } from '@/utils/download';
import { MOVE_ACCENT, MoveGlyph } from './MoveGlyph';
import {
  EMPTY_MOVE_COUNTS,
  EMPTY_SCOREBOARD,
  EMPTY_SERIES,
  MOVE_SHORTCUTS,
  applyRoundStats,
  applySeriesRound,
  evaluateRound,
  getMatchTargetWins,
  getMovesForRuleSet,
  pickRandomMove,
  resolveShortcutMove,
  type MatchFormat,
  type MoveCounts,
  type MoveId,
  type PlayMode,
  type RandomSubMode,
  type RoundOutcome,
  type RuleKey,
  type RuleSet,
  type ScoreboardStats,
  type SeriesState,
} from './rpsLogic';

const HISTORY_LIMIT = 20;
const REVEAL_MS = 380;

interface RoundResult {
  kind: 'vsComputer' | 'duel';
  leftMove: MoveId;
  rightMove: MoveId;
  outcome: RoundOutcome;
  ruleKey: RuleKey | null;
  ruleSet: RuleSet;
}

interface SinglePickResult {
  kind: 'single';
  move: MoveId;
  ruleSet: RuleSet;
}

type StageResult = RoundResult | SinglePickResult;

interface HistoryEntry {
  id: number;
  result: StageResult;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('button, a, [role="button"]'));
}

export function RockPaperScissors() {
  const t = useTranslations('tools.rockPaperScissors.ui');
  const locale = useLocale();

  const [playMode, setPlayMode] = useState<PlayMode>('vsComputer');
  const [randomSubMode, setRandomSubMode] = useState<RandomSubMode>('single');
  const [ruleSet, setRuleSet] = useState<RuleSet>('classic');
  const [matchFormat, setMatchFormat] = useState<MatchFormat>('free');

  const [isRevealing, setIsRevealing] = useState(false);
  const [pendingPlayerMove, setPendingPlayerMove] = useState<MoveId | null>(null);
  const [stageResult, setStageResult] = useState<StageResult | null>(null);

  const [vsStats, setVsStats] = useState<ScoreboardStats>(EMPTY_SCOREBOARD);
  const [duelStats, setDuelStats] = useState<ScoreboardStats>(EMPTY_SCOREBOARD);
  const [singleCounts, setSingleCounts] = useState<MoveCounts>(EMPTY_MOVE_COUNTS);
  const [series, setSeries] = useState<SeriesState>(EMPTY_SERIES);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copied, setCopied] = useState(false);

  const revealTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const historyIdRef = useRef(0);

  const clearRevealTimer = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearRevealTimer();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [clearRevealTimer]);

  const percentFormat = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }),
    [locale]
  );

  const moves = useMemo(() => getMovesForRuleSet(ruleSet), [ruleSet]);
  const isDuelView = playMode === 'vsComputer' || randomSubMode === 'duel';
  const targetWins = isDuelView ? getMatchTargetWins(matchFormat) : 0;

  const moveLabel = useCallback(
    (move: MoveId) => t(`moves.${move}`),
    [t]
  );

  const commitRound = useCallback(
    (result: StageResult, resetSeriesFirst: boolean) => {
      setIsRevealing(false);
      setPendingPlayerMove(null);
      setStageResult(result);

      historyIdRef.current += 1;
      const entry: HistoryEntry = { id: historyIdRef.current, result };
      setHistory((prev) => [entry, ...prev].slice(0, HISTORY_LIMIT));

      if (result.kind === 'single') {
        setSingleCounts((prev) => ({ ...prev, [result.move]: prev[result.move] + 1 }));
        return;
      }

      if (result.kind === 'vsComputer') {
        setVsStats((prev) => applyRoundStats(prev, result.outcome));
      } else {
        setDuelStats((prev) => applyRoundStats(prev, result.outcome));
      }

      if (matchFormat !== 'free') {
        setSeries((prev) =>
          applySeriesRound(resetSeriesFirst ? EMPTY_SERIES : prev, result.outcome, matchFormat)
        );
      }
    },
    [matchFormat]
  );

  const runWithReveal = useCallback(
    (result: StageResult, resetSeriesFirst: boolean, chosenMove: MoveId | null) => {
      clearRevealTimer();
      if (prefersReducedMotion()) {
        commitRound(result, resetSeriesFirst);
        return;
      }
      setPendingPlayerMove(chosenMove);
      setIsRevealing(true);
      revealTimerRef.current = window.setTimeout(() => {
        revealTimerRef.current = null;
        commitRound(result, resetSeriesFirst);
      }, REVEAL_MS);
    },
    [clearRevealTimer, commitRound]
  );

  const handlePlayerMove = useCallback(
    (playerMove: MoveId) => {
      if (isRevealing) return;
      const resetSeriesFirst = matchFormat !== 'free' && series.winner !== null;
      const computerMove = pickRandomMove(ruleSet);
      const evaluation = evaluateRound(playerMove, computerMove);
      runWithReveal(
        {
          kind: 'vsComputer',
          leftMove: playerMove,
          rightMove: computerMove,
          outcome: evaluation.outcome,
          ruleKey: evaluation.ruleKey,
          ruleSet,
        },
        resetSeriesFirst,
        playerMove
      );
    },
    [isRevealing, matchFormat, ruleSet, runWithReveal, series.winner]
  );

  const handleRandomDraw = useCallback(() => {
    if (isRevealing) return;
    if (randomSubMode === 'single') {
      const move = pickRandomMove(ruleSet);
      runWithReveal({ kind: 'single', move, ruleSet }, false, null);
      return;
    }

    const resetSeriesFirst = matchFormat !== 'free' && series.winner !== null;
    const leftMove = pickRandomMove(ruleSet);
    const rightMove = pickRandomMove(ruleSet);
    const evaluation = evaluateRound(leftMove, rightMove);
    runWithReveal(
      {
        kind: 'duel',
        leftMove,
        rightMove,
        outcome: evaluation.outcome,
        ruleKey: evaluation.ruleKey,
        ruleSet,
      },
      resetSeriesFirst,
      null
    );
  }, [isRevealing, matchFormat, randomSubMode, ruleSet, runWithReveal, series.winner]);

  const handleNewSeries = useCallback(() => {
    clearRevealTimer();
    setIsRevealing(false);
    setPendingPlayerMove(null);
    setSeries(EMPTY_SERIES);
    setStageResult(null);
  }, [clearRevealTimer]);

  const handleResetAll = useCallback(() => {
    clearRevealTimer();
    setIsRevealing(false);
    setPendingPlayerMove(null);
    setStageResult(null);
    setVsStats(EMPTY_SCOREBOARD);
    setDuelStats(EMPTY_SCOREBOARD);
    setSingleCounts(EMPTY_MOVE_COUNTS);
    setSeries(EMPTY_SERIES);
    setHistory([]);
    setCopied(false);
  }, [clearRevealTimer]);

  // 键盘快捷键：人机模式支持 1-5 与 R/P/S(/L/K)；随机模式支持 Space/Enter
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement) {
        const tag = event.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target.isContentEditable) {
          return;
        }
      }

      if (playMode === 'vsComputer') {
        const move = resolveShortcutMove(event.key, ruleSet);
        if (move) {
          event.preventDefault();
          handlePlayerMove(move);
          return;
        }
        if ((event.key === 'Enter' || event.key === ' ') && series.winner !== null && !isInteractiveElement(event.target)) {
          event.preventDefault();
          handleNewSeries();
        }
        return;
      }

      if ((event.key === ' ' || event.key === 'Enter') && !isInteractiveElement(event.target)) {
        event.preventDefault();
        handleRandomDraw();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNewSeries, handlePlayerMove, handleRandomDraw, playMode, ruleSet, series.winner]);

  const activeScoreboard = playMode === 'vsComputer' ? vsStats : duelStats;
  const activeTotalRounds =
    activeScoreboard.wins + activeScoreboard.draws + activeScoreboard.losses;
  const activeWinRate = activeTotalRounds > 0 ? activeScoreboard.wins / activeTotalRounds : 0;
  const totalSinglePicks = moves.reduce((sum, move) => sum + singleCounts[move], 0);
  const hasAnyRecord =
    history.length > 0 ||
    activeTotalRounds > 0 ||
    totalSinglePicks > 0 ||
    stageResult !== null;

  const formatHistoryLine = useCallback(
    (entry: HistoryEntry, index: number): string => {
      const num = history.length - index;
      const res = entry.result;
      if (res.kind === 'single') {
        return t('historySingleLine', {
          round: num,
          move: moveLabel(res.move),
        });
      }
      const outcomeText =
        res.kind === 'vsComputer'
          ? t(`outcomes.${res.outcome}`)
          : t(`duelOutcomes.${res.outcome}`);
      const ruleText = res.ruleKey ? ` (${t(`rules.${res.ruleKey}`)})` : '';
      return t('historyDuelLine', {
        round: num,
        left: moveLabel(res.leftMove),
        right: moveLabel(res.rightMove),
        outcome: outcomeText,
        rule: ruleText,
      });
    },
    [history.length, moveLabel, t]
  );

  const handleCopySummary = useCallback(async () => {
    const lines: string[] = [];
    const ruleLabel = ruleSet === 'classic' ? t('ruleClassic') : t('ruleExtended');
    lines.push(t('copyHeader', { rule: ruleLabel }));

    if (playMode === 'vsComputer') {
      lines.push(
        t('copyVsSummary', {
          total: activeTotalRounds,
          wins: vsStats.wins,
          draws: vsStats.draws,
          losses: vsStats.losses,
          winRate: percentFormat.format(activeWinRate),
          streak: vsStats.currentStreak,
          bestStreak: vsStats.bestStreak,
        })
      );
    } else if (randomSubMode === 'duel') {
      lines.push(
        t('copyDuelSummary', {
          total: activeTotalRounds,
          p1Wins: duelStats.wins,
          draws: duelStats.draws,
          p2Wins: duelStats.losses,
        })
      );
    } else {
      const breakdown = moves
        .map((move) => `${moveLabel(move)}: ${singleCounts[move]}`)
        .join(', ');
      lines.push(
        t('copySingleSummary', {
          total: totalSinglePicks,
          breakdown,
        })
      );
    }

    if (history.length > 0) {
      lines.push('');
      lines.push(t('historyTitle'));
      history.slice(0, HISTORY_LIMIT).forEach((entry, index) => {
        lines.push(formatHistoryLine(entry, index));
      });
    }

    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }, [
    activeTotalRounds,
    activeWinRate,
    duelStats.draws,
    duelStats.losses,
    duelStats.wins,
    formatHistoryLine,
    history,
    moveLabel,
    moves,
    percentFormat,
    playMode,
    randomSubMode,
    ruleSet,
    singleCounts,
    t,
    totalSinglePicks,
    vsStats.bestStreak,
    vsStats.currentStreak,
    vsStats.draws,
    vsStats.losses,
    vsStats.wins,
  ]);

  const outcomeBannerClass = (outcome: RoundOutcome) => {
    if (outcome === 'win') return 'bg-emerald-50 border-emerald-200 text-emerald-900';
    if (outcome === 'lose') return 'bg-rose-50 border-rose-200 text-rose-900';
    return 'bg-neutral-100 border-neutral-200 text-neutral-800';
  };

  const cardHighlightClass = (side: 'left' | 'right', outcome: RoundOutcome | null) => {
    if (!outcome || outcome === 'draw') return 'border-neutral-200 bg-white';
    const isWinner =
      (side === 'left' && outcome === 'win') || (side === 'right' && outcome === 'lose');
    return isWinner
      ? 'border-emerald-400 bg-emerald-50/40 ring-2 ring-emerald-100'
      : 'border-neutral-200 bg-white opacity-85';
  };

  const leftPartyLabel = playMode === 'vsComputer' ? t('youLabel') : t('player1Label');
  const rightPartyLabel = playMode === 'vsComputer' ? t('computerLabel') : t('player2Label');

  const currentDuelStage =
    stageResult && stageResult.kind !== 'single' ? stageResult : null;
  const currentSingleStage =
    stageResult && stageResult.kind === 'single' ? stageResult : null;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      {/* 顶部模式与规则设置 */}
      <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 border-b border-neutral-100 pb-5">
        <OptionToggle<PlayMode>
          label={t('playModeLabel')}
          value={playMode}
          onChange={(next) => {
            if (isRevealing || next === playMode) return;
            setPlayMode(next);
            setStageResult(null);
            setSeries(EMPTY_SERIES);
          }}
          options={[
            { value: 'vsComputer', label: t('modeVsComputer') },
            { value: 'randomPick', label: t('modeRandomPick') },
          ]}
        />

        <OptionToggle<RuleSet>
          label={t('ruleSetLabel')}
          value={ruleSet}
          onChange={(next) => {
            if (isRevealing || next === ruleSet) return;
            setRuleSet(next);
            setStageResult(null);
            setSeries(EMPTY_SERIES);
          }}
          options={[
            { value: 'classic', label: t('ruleClassic') },
            { value: 'extended', label: t('ruleExtended') },
          ]}
        />

        {playMode === 'vsComputer' ? (
          <OptionToggle<MatchFormat>
            label={t('formatLabel')}
            value={matchFormat}
            onChange={(next) => {
              if (isRevealing || next === matchFormat) return;
              setMatchFormat(next);
              setSeries(EMPTY_SERIES);
              setStageResult(null);
            }}
            options={[
              { value: 'free', label: t('formatFree') },
              { value: 'bestOf3', label: t('formatBestOf3') },
              { value: 'bestOf5', label: t('formatBestOf5') },
            ]}
          />
        ) : (
          <OptionToggle<RandomSubMode>
            label={t('randomSubModeLabel')}
            value={randomSubMode}
            onChange={(next) => {
              if (isRevealing || next === randomSubMode) return;
              setRandomSubMode(next);
              setStageResult(null);
              setSeries(EMPTY_SERIES);
            }}
            options={[
              { value: 'single', label: t('randomSingle') },
              { value: 'duel', label: t('randomDuel') },
            ]}
          />
        )}
      </div>

      {/* 双人随机裁判模式也允许选择赛制 */}
      {playMode === 'randomPick' && randomSubMode === 'duel' && (
        <div className="pt-4">
          <OptionToggle<MatchFormat>
            label={t('formatLabel')}
            value={matchFormat}
            onChange={(next) => {
              if (isRevealing || next === matchFormat) return;
              setMatchFormat(next);
              setSeries(EMPTY_SERIES);
              setStageResult(null);
            }}
            options={[
              { value: 'free', label: t('formatFree') },
              { value: 'bestOf3', label: t('formatBestOf3') },
              { value: 'bestOf5', label: t('formatBestOf5') },
            ]}
          />
        </div>
      )}

      {/* 主舞台 + 操作区 */}
      <div className="mt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium text-neutral-900">
            {isDuelView ? t('arenaTitle') : t('randomArenaTitle')}
          </h2>
          {targetWins > 0 && (
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs sm:text-sm font-medium text-primary-800">
              <span>{t('seriesTarget', { target: targetWins })}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-bold tabular-nums">
                {series.playerWins} – {series.opponentWins}
              </span>
            </div>
          )}
        </div>

        {/* 对局 / 随机展示区 */}
        <div
          className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-6 min-w-0"
          aria-live="polite"
          aria-busy={isRevealing}
        >
          {isDuelView ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-5 items-stretch">
                {/* 左侧：玩家 / 玩家1 */}
                <div
                  className={`min-w-0 rounded-xl border-2 p-3 sm:p-5 flex flex-col items-center justify-center text-center transition-all ${
                    isRevealing
                      ? 'border-primary-300 bg-white animate-pulse'
                      : cardHighlightClass('left', currentDuelStage?.outcome ?? null)
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-neutral-500 break-words">
                    {leftPartyLabel}
                  </span>
                  <div className="my-3 sm:my-4 flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-neutral-50 border border-neutral-100">
                    {isRevealing ? (
                      pendingPlayerMove ? (
                        <MoveGlyph
                          move={pendingPlayerMove}
                          className={`w-12 h-12 sm:w-16 sm:h-16 ${MOVE_ACCENT[pendingPlayerMove].icon}`}
                        />
                      ) : (
                        <MoveGlyph move="rock" className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-400" />
                      )
                    ) : currentDuelStage ? (
                      <MoveGlyph
                        move={currentDuelStage.leftMove}
                        className={`w-12 h-12 sm:w-16 sm:h-16 ${MOVE_ACCENT[currentDuelStage.leftMove].icon}`}
                      />
                    ) : (
                      <span className="text-2xl sm:text-3xl font-bold text-neutral-300" aria-hidden="true">
                        ?
                      </span>
                    )}
                  </div>
                  <p className="text-base sm:text-xl font-bold text-neutral-900 break-words">
                    {isRevealing
                      ? pendingPlayerMove
                        ? moveLabel(pendingPlayerMove)
                        : t('revealing')
                      : currentDuelStage
                        ? moveLabel(currentDuelStage.leftMove)
                        : t('waitingChoice')}
                  </p>
                </div>

                {/* 右侧：电脑 / 玩家2 */}
                <div
                  className={`min-w-0 rounded-xl border-2 p-3 sm:p-5 flex flex-col items-center justify-center text-center transition-all ${
                    isRevealing
                      ? 'border-primary-300 bg-white animate-pulse'
                      : cardHighlightClass('right', currentDuelStage?.outcome ?? null)
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-neutral-500 break-words">
                    {rightPartyLabel}
                  </span>
                  <div className="my-3 sm:my-4 flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-neutral-50 border border-neutral-100">
                    {isRevealing ? (
                      <MoveGlyph move="rock" className="w-12 h-12 sm:w-16 sm:h-16 text-neutral-400" />
                    ) : currentDuelStage ? (
                      <MoveGlyph
                        move={currentDuelStage.rightMove}
                        className={`w-12 h-12 sm:w-16 sm:h-16 ${MOVE_ACCENT[currentDuelStage.rightMove].icon}`}
                      />
                    ) : (
                      <span className="text-2xl sm:text-3xl font-bold text-neutral-300" aria-hidden="true">
                        ?
                      </span>
                    )}
                  </div>
                  <p className="text-base sm:text-xl font-bold text-neutral-900 break-words">
                    {isRevealing
                      ? t('revealing')
                      : currentDuelStage
                        ? moveLabel(currentDuelStage.rightMove)
                        : t('readyLabel')}
                  </p>
                </div>
              </div>

              {/* 单局结果条 */}
              {isRevealing ? (
                <p className="text-center text-sm sm:text-base font-medium text-primary-700">
                  {t('revealing')}
                </p>
              ) : currentDuelStage ? (
                <div
                  className={`rounded-lg border px-4 py-3 text-center ${outcomeBannerClass(currentDuelStage.outcome)}`}
                >
                  <p className="text-lg sm:text-xl font-bold break-words">
                    {currentDuelStage.kind === 'vsComputer'
                      ? t(`outcomes.${currentDuelStage.outcome}`)
                      : t(`duelOutcomes.${currentDuelStage.outcome}`)}
                  </p>
                  <p className="mt-0.5 text-sm opacity-90 break-words">
                    {currentDuelStage.ruleKey
                      ? t(`rules.${currentDuelStage.ruleKey}`)
                      : t('drawDetail', { move: moveLabel(currentDuelStage.leftMove) })}
                  </p>
                </div>
              ) : (
                <p className="text-center text-sm text-neutral-500 break-words">
                  {playMode === 'vsComputer' ? t('emptyVsPrompt') : t('emptyDuelPrompt')}
                </p>
              )}

              {/* 赛制夺冠提示 */}
              {targetWins > 0 && series.winner && !isRevealing && (
                <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-base font-bold text-primary-900 break-words">
                      {playMode === 'vsComputer'
                        ? series.winner === 'player'
                          ? t('seriesPlayerWon')
                          : t('seriesComputerWon')
                        : series.winner === 'player'
                          ? t('seriesP1Won')
                          : t('seriesP2Won')}
                    </p>
                    <p className="text-sm text-primary-800 break-words">
                      {t('seriesFinalScore', {
                        left: series.playerWins,
                        right: series.opponentWins,
                        draws: series.draws,
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNewSeries}
                    className="btn btn-primary shrink-0"
                  >
                    {t('newSeriesButton')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* 单人随机出拳展示 */
            <div className="flex flex-col items-center justify-center py-3 text-center">
              <div
                className={`flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl border-2 transition-all ${
                  isRevealing
                    ? 'border-primary-300 bg-white animate-pulse'
                    : currentSingleStage
                      ? MOVE_ACCENT[currentSingleStage.move].surface
                      : 'border-neutral-200 bg-white'
                }`}
              >
                {isRevealing ? (
                  <MoveGlyph move="rock" className="w-16 h-16 text-neutral-400" />
                ) : currentSingleStage ? (
                  <MoveGlyph
                    move={currentSingleStage.move}
                    className={`w-16 h-16 sm:w-20 sm:h-20 ${MOVE_ACCENT[currentSingleStage.move].icon}`}
                  />
                ) : (
                  <span className="text-4xl font-bold text-neutral-300" aria-hidden="true">
                    ?
                  </span>
                )}
              </div>
              <p className="mt-4 text-2xl sm:text-3xl font-bold text-neutral-900 break-words">
                {isRevealing
                  ? t('revealing')
                  : currentSingleStage
                    ? moveLabel(currentSingleStage.move)
                    : t('emptySinglePrompt')}
              </p>
              {currentSingleStage && !isRevealing && (
                <p className="mt-1 text-sm text-neutral-500 break-words">
                  {t('fairnessNote', { count: moves.length })}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 操作按钮区 */}
        {playMode === 'vsComputer' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-neutral-700">{t('chooseMoveLabel')}</p>
              <p className="hidden sm:block text-xs text-neutral-500">
                {ruleSet === 'classic' ? t('shortcutsClassic') : t('shortcutsExtended')}
              </p>
            </div>
            <div
              className={`grid gap-2.5 sm:gap-3 ${
                ruleSet === 'classic'
                  ? 'grid-cols-3'
                  : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
              }`}
            >
              {moves.map((move) => {
                const accent = MOVE_ACCENT[move];
                const shortcut = MOVE_SHORTCUTS[move];
                return (
                  <button
                    key={move}
                    type="button"
                    onClick={() => handlePlayerMove(move)}
                    disabled={isRevealing}
                    className={`group relative min-w-0 rounded-xl border-2 border-neutral-200 bg-white px-2 py-3 sm:px-3 sm:py-4 flex flex-col items-center justify-center text-center transition-all hover:shadow-md focus:outline-none focus-visible:ring-4 disabled:opacity-60 disabled:cursor-wait ${accent.ring}`}
                  >
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-flex absolute top-2 end-2 rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono text-neutral-500"
                    >
                      {shortcut.digit}/{shortcut.letter}
                    </span>
                    <MoveGlyph
                      move={move}
                      className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform group-hover:scale-105 ${accent.icon}`}
                    />
                    <span className="mt-2 text-sm sm:text-base font-semibold text-neutral-900 break-words max-w-full">
                      {moveLabel(move)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleRandomDraw}
              disabled={isRevealing}
              className="btn btn-primary w-full text-base py-3.5 disabled:opacity-70"
            >
              {isRevealing
                ? t('revealing')
                : randomSubMode === 'single'
                  ? t('pickRandomButton')
                  : t('drawDuelButton')}
            </button>
            <p className="text-center text-xs text-neutral-500">
              {t('randomShortcutHint')}
            </p>
          </div>
        )}
      </div>

      {/* 下半区：实时计分板 + 最近 20 局对战记录 */}
      <div className="mt-8 grid gap-8 border-t border-neutral-100 pt-6 lg:grid-cols-2">
        {/* 实时计分板 */}
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-medium text-neutral-900">{t('scoreboardTitle')}</h3>
            <span className="text-sm text-neutral-500 tabular-nums">
              {isDuelView
                ? t('totalRounds', { count: activeTotalRounds })
                : t('totalPicks', { count: totalSinglePicks })}
            </span>
          </div>

          {isDuelView ? (
            <>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 min-w-0 text-center">
                  <p className="text-xs sm:text-sm text-emerald-800 break-words">
                    {playMode === 'vsComputer' ? t('statWins') : t('statP1Wins')}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums">
                    {activeScoreboard.wins}
                  </p>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 min-w-0 text-center">
                  <p className="text-xs sm:text-sm text-neutral-600 break-words">{t('statDraws')}</p>
                  <p className="mt-1 text-2xl font-bold text-neutral-900 tabular-nums">
                    {activeScoreboard.draws}
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3 min-w-0 text-center">
                  <p className="text-xs sm:text-sm text-rose-800 break-words">
                    {playMode === 'vsComputer' ? t('statLosses') : t('statP2Wins')}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-rose-900 tabular-nums">
                    {activeScoreboard.losses}
                  </p>
                </div>
              </div>

              {playMode === 'vsComputer' && (
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-lg border border-neutral-200 bg-neutral-50/60 p-3 text-sm">
                  <div className="min-w-0">
                    <dt className="text-neutral-500 break-words">{t('statWinRate')}</dt>
                    <dd className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                      {activeTotalRounds > 0 ? percentFormat.format(activeWinRate) : '—'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-neutral-500 break-words">{t('statCurrentStreak')}</dt>
                    <dd className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                      {vsStats.currentStreak}
                    </dd>
                  </div>
                  <div className="min-w-0 col-span-2 sm:col-span-1">
                    <dt className="text-neutral-500 break-words">{t('statBestStreak')}</dt>
                    <dd className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                      {vsStats.bestStreak}
                    </dd>
                  </div>
                </dl>
              )}
            </>
          ) : (
            <div className="space-y-2.5">
              {moves.map((move) => {
                const count = singleCounts[move];
                const share = totalSinglePicks > 0 ? count / totalSinglePicks : 0;
                return (
                  <div key={move} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-neutral-800 break-words">
                        {moveLabel(move)}
                      </span>
                      <span className="text-neutral-600 tabular-nums shrink-0">
                        {count} ({percentFormat.format(share)})
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full bg-neutral-100 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-primary-500 transition-all"
                        style={{ width: `${share * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 复制战绩 & 一键重置 */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopySummary}
              disabled={!hasAnyRecord}
              className="btn border border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:text-primary-700 disabled:opacity-50"
            >
              {copied ? t('copiedButton') : t('copyStatsButton')}
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              disabled={isRevealing || !hasAnyRecord}
              className="btn border border-neutral-200 bg-white text-neutral-700 hover:text-red-600 hover:border-red-200 disabled:opacity-50"
            >
              {t('resetButton')}
            </button>
          </div>
        </div>

        {/* 最近 20 局对战记录 */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-medium text-neutral-900">{t('historyTitle')}</h3>
            <span className="text-xs text-neutral-500 tabular-nums">
              {t('historyCount', { count: history.length, max: HISTORY_LIMIT })}
            </span>
          </div>

          {history.length > 0 ? (
            <ol className="max-h-72 overflow-y-auto divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
              {history.map((entry, index) => {
                const res = entry.result;
                const badgeClass =
                  res.kind === 'single'
                    ? MOVE_ACCENT[res.move].badge
                    : res.outcome === 'win'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : res.outcome === 'lose'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-neutral-100 text-neutral-700 border-neutral-200';
                const badgeLabel =
                  res.kind === 'single'
                    ? moveLabel(res.move)
                    : res.kind === 'vsComputer'
                      ? t(`outcomes.${res.outcome}`)
                      : t(`duelOutcomes.${res.outcome}`);

                return (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                  >
                    <span className="min-w-0 text-neutral-700 break-words">
                      {formatHistoryLine(entry, index)}
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
                    >
                      {badgeLabel}
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="rounded-lg border border-dashed border-neutral-200 p-4 text-sm text-neutral-400">
              {t('historyEmpty', { max: HISTORY_LIMIT })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
