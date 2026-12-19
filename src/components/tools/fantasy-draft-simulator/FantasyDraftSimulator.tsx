'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  ALL_POSITIONS,
  DRAFT_PLAYER_POOL,
  ROUND_COUNT_OPTIONS,
  TEAM_COUNT_OPTIONS,
  TIMER_OPTIONS,
  buildDraftOrder,
  evaluateTeamGrade,
  selectAiPick,
  type AiStyle,
  type DraftFormat,
  type DraftPick,
  type DraftPlayer,
  type Position,
  type RoundCountOption,
  type TeamCountOption,
  type TimerOption,
} from './fantasyDraftData';

type ActiveTab = 'pool' | 'board' | 'grades';
type PositionFilter = 'ALL' | Position;

const POSITION_BADGE_CLASS: Record<Position, string> = {
  QB: 'bg-rose-100 text-rose-800 border-rose-200',
  RB: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  WR: 'bg-sky-100 text-sky-800 border-sky-200',
  TE: 'bg-amber-100 text-amber-800 border-amber-200',
  K: 'bg-violet-100 text-violet-800 border-violet-200',
  DEF: 'bg-neutral-200 text-neutral-800 border-neutral-300',
};

const POSITION_CELL_BG: Record<Position, string> = {
  QB: 'bg-rose-50/90 border-rose-200/80',
  RB: 'bg-emerald-50/90 border-emerald-200/80',
  WR: 'bg-sky-50/90 border-sky-200/80',
  TE: 'bg-amber-50/90 border-amber-200/80',
  K: 'bg-violet-50/90 border-violet-200/80',
  DEF: 'bg-neutral-100/90 border-neutral-300/80',
};

function formatPickCode(round: number, pickInRound: number): string {
  return `${round}.${String(pickInRound).padStart(2, '0')}`;
}

export function FantasyDraftSimulator() {
  const t = useTranslations('tools.fantasyDraftSimulator.ui');

  // Configuration state
  const [teamCount, setTeamCount] = useState<TeamCountOption>(12);
  const [rounds, setRounds] = useState<RoundCountOption>(10);
  const [draftFormat, setDraftFormat] = useState<DraftFormat>('snake');
  const [userSlot, setUserSlot] = useState<number>(4); // 1-based
  const [aiStyle, setAiStyle] = useState<AiStyle>('balanced');
  const [timerSeconds, setTimerSeconds] = useState<TimerOption>(0);

  // Draft live state
  const [draftStarted, setDraftStarted] = useState<boolean>(false);
  const [picks, setPicks] = useState<DraftPick[]>([]);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [posFilter, setPosFilter] = useState<PositionFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('pool');
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const userTeamIndex = Math.min(userSlot - 1, teamCount - 1);

  const schedule = useMemo(
    () => buildDraftOrder(teamCount, rounds, draftFormat),
    [teamCount, rounds, draftFormat],
  );

  const totalPicks = schedule.length;
  const isDraftComplete = draftStarted && picks.length >= totalPicks;
  const currentSlot = draftStarted && !isDraftComplete ? schedule[picks.length] : null;
  const isUserTurn = Boolean(currentSlot && currentSlot.teamIndex === userTeamIndex);

  const draftedIds = useMemo(() => {
    const set = new Set<string>();
    for (const p of picks) set.add(p.player.id);
    return set;
  }, [picks]);

  const availablePlayers = useMemo(
    () => DRAFT_PLAYER_POOL.filter((player) => !draftedIds.has(player.id)),
    [draftedIds],
  );

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availablePlayers.filter((player) => {
      if (posFilter !== 'ALL' && player.position !== posFilter) return false;
      if (!q) return true;
      return (
        player.name.toLowerCase().includes(q) ||
        player.clubCode.toLowerCase().includes(q) ||
        player.position.toLowerCase().includes(q)
      );
    });
  }, [availablePlayers, posFilter, searchQuery]);

  const queuedPlayers = useMemo(() => {
    const byId = new Map<string, DraftPlayer>();
    for (const pl of availablePlayers) byId.set(pl.id, pl);
    const list: DraftPlayer[] = [];
    for (const id of queueIds) {
      const found = byId.get(id);
      if (found) list.push(found);
    }
    return list;
  }, [availablePlayers, queueIds]);

  const picksByTeam = useMemo(() => {
    const map: DraftPick[][] = Array.from({ length: teamCount }, () => []);
    for (const pick of picks) {
      if (pick.teamIndex >= 0 && pick.teamIndex < teamCount) {
        map[pick.teamIndex].push(pick);
      }
    }
    return map;
  }, [picks, teamCount]);

  const userRoster = picksByTeam[userTeamIndex] ?? [];

  const userPositionCounts = useMemo(() => {
    const counts: Record<Position, number> = { QB: 0, RB: 0, WR: 0, TE: 0, K: 0, DEF: 0 };
    for (const p of userRoster) counts[p.player.position] += 1;
    return counts;
  }, [userRoster]);

  const teamGrades = useMemo(() => {
    return Array.from({ length: teamCount }, (_, idx) =>
      evaluateTeamGrade(idx, idx === userTeamIndex, picksByTeam[idx] ?? [], rounds),
    ).sort((a, b) => b.score - a.score || b.starterProjected - a.starterProjected);
  }, [teamCount, userTeamIndex, picksByTeam, rounds]);

  const draftBoardMatrix = useMemo(() => {
    const matrix: (DraftPick | null)[][] = Array.from({ length: rounds }, () =>
      Array.from({ length: teamCount }, () => null),
    );
    for (const pick of picks) {
      if (pick.round >= 1 && pick.round <= rounds && pick.teamIndex < teamCount) {
        matrix[pick.round - 1][pick.teamIndex] = pick;
      }
    }
    return matrix;
  }, [picks, rounds, teamCount]);

  /** Helper: advance AI picks in a batch up to user's turn (or full completion) */
  const simulateUntil = useCallback(
    (
      startingPicks: DraftPick[],
      stopAtUser: boolean,
      currentSchedule: typeof schedule,
      targetUserTeamIndex: number,
      targetAiStyle: AiStyle,
      targetRounds: number,
      currentQueue: readonly string[],
    ): DraftPick[] => {
      const nextPicks = [...startingPicks];
      const taken = new Set<string>(nextPicks.map((p) => p.player.id));
      let remaining = DRAFT_PLAYER_POOL.filter((p) => !taken.has(p.id));

      while (nextPicks.length < currentSchedule.length && remaining.length > 0) {
        const slot = currentSchedule[nextPicks.length];
        if (stopAtUser && slot.teamIndex === targetUserTeamIndex) {
          break;
        }

        let chosen: DraftPlayer | undefined;
        if (slot.teamIndex === targetUserTeamIndex) {
          // Auto-pick for user: check queue first, else AI recommendation
          for (const qid of currentQueue) {
            const qPlayer = remaining.find((p) => p.id === qid);
            if (qPlayer) {
              chosen = qPlayer;
              break;
            }
          }
          if (!chosen) {
            const teamHistory = nextPicks.filter((p) => p.teamIndex === slot.teamIndex);
            chosen = selectAiPick(remaining, teamHistory, slot, 'balanced', targetRounds);
          }
        } else {
          const teamHistory = nextPicks.filter((p) => p.teamIndex === slot.teamIndex);
          chosen = selectAiPick(remaining, teamHistory, slot, targetAiStyle, targetRounds);
        }

        nextPicks.push({
          overall: slot.overall,
          round: slot.round,
          pickInRound: slot.pickInRound,
          teamIndex: slot.teamIndex,
          player: chosen,
          autoPicked: true,
        });
        taken.add(chosen.id);
        remaining = remaining.filter((p) => p.id !== chosen!.id);
      }

      return nextPicks;
    },
    [],
  );

  const handleStartDraft = () => {
    const initialSchedule = buildDraftOrder(teamCount, rounds, draftFormat);
    const simulated = simulateUntil(
      [],
      true,
      initialSchedule,
      userTeamIndex,
      aiStyle,
      rounds,
      queueIds,
    );
    setDraftStarted(true);
    setPicks(simulated);
    setActiveTab('pool');
    setSecondsLeft(timerSeconds);
  };

  const handleResetDraft = () => {
    setDraftStarted(false);
    setPicks([]);
    setQueueIds([]);
    setSecondsLeft(0);
    setActiveTab('pool');
  };

  const handleRandomizeSlot = () => {
    const nextSlot = randomInt(teamCount) + 1;
    setUserSlot(nextSlot);
  };

  const handleTeamCountChange = (nextCount: TeamCountOption) => {
    setTeamCount(nextCount);
    if (userSlot > nextCount) {
      setUserSlot(nextCount);
    }
  };

  const executeUserPick = useCallback(
    (player: DraftPlayer, autoPicked = false) => {
      if (!currentSlot || currentSlot.teamIndex !== userTeamIndex) return;
      if (draftedIds.has(player.id)) return;

      const userPick: DraftPick = {
        overall: currentSlot.overall,
        round: currentSlot.round,
        pickInRound: currentSlot.pickInRound,
        teamIndex: currentSlot.teamIndex,
        player,
        autoPicked,
      };

      const nextQueue = queueIds.filter((id) => id !== player.id);
      setQueueIds(nextQueue);

      const advanced = simulateUntil(
        [...picks, userPick],
        true,
        schedule,
        userTeamIndex,
        aiStyle,
        rounds,
        nextQueue,
      );
      setPicks(advanced);
      setSecondsLeft(timerSeconds);
      if (advanced.length >= schedule.length) {
        setActiveTab('grades');
      }
    },
    [
      currentSlot,
      userTeamIndex,
      draftedIds,
      queueIds,
      picks,
      schedule,
      aiStyle,
      rounds,
      timerSeconds,
      simulateUntil,
    ],
  );

  const handleAutoPickUser = useCallback(() => {
    if (!isUserTurn || availablePlayers.length === 0 || !currentSlot) return;
    const queued = queuedPlayers[0];
    const target =
      queued ??
      selectAiPick(availablePlayers, userRoster, currentSlot, 'balanced', rounds);
    executeUserPick(target, true);
  }, [isUserTurn, availablePlayers, currentSlot, queuedPlayers, userRoster, rounds, executeUserPick]);

  const handleFastForwardToMe = () => {
    if (!draftStarted || isDraftComplete) return;
    if (isUserTurn) {
      // Auto-pick current user turn and advance to next user turn
      handleAutoPickUser();
      return;
    }
    const advanced = simulateUntil(picks, true, schedule, userTeamIndex, aiStyle, rounds, queueIds);
    setPicks(advanced);
    setSecondsLeft(timerSeconds);
    if (advanced.length >= schedule.length) {
      setActiveTab('grades');
    }
  };

  const handleAutoCompleteDraft = () => {
    const initialSchedule = draftStarted
      ? schedule
      : buildDraftOrder(teamCount, rounds, draftFormat);
    const completed = simulateUntil(
      draftStarted ? picks : [],
      false,
      initialSchedule,
      userTeamIndex,
      aiStyle,
      rounds,
      queueIds,
    );
    setDraftStarted(true);
    setPicks(completed);
    setSecondsLeft(0);
    setActiveTab('grades');
  };

  const toggleQueue = (playerId: string) => {
    setQueueIds((prev) =>
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId],
    );
  };

  const moveQueueItem = (index: number, delta: -1 | 1) => {
    setQueueIds((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  // Turn countdown timer effect
  useEffect(() => {
    if (!draftStarted || !isUserTurn || timerSeconds === 0 || isDraftComplete) {
      return;
    }
    setSecondsLeft(timerSeconds);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [draftStarted, isUserTurn, timerSeconds, isDraftComplete, picks.length]);

  useEffect(() => {
    if (draftStarted && isUserTurn && timerSeconds > 0 && secondsLeft === 0 && !isDraftComplete) {
      handleAutoPickUser();
    }
  }, [draftStarted, isUserTurn, timerSeconds, secondsLeft, isDraftComplete, handleAutoPickUser]);

  const formatLabel = (fmt: DraftFormat): string => {
    if (fmt === 'snake') return t('formatSnake');
    if (fmt === '3rr') return t('format3rr');
    return t('formatLinear');
  };

  const aiStyleLabel = (style: AiStyle): string => {
    if (style === 'balanced') return t('aiBalanced');
    if (style === 'zeroRb') return t('aiZeroRb');
    return t('aiScarcity');
  };

  const getTeamLabel = (idx: number): string =>
    idx === userTeamIndex
      ? t('yourTeamLabel', { slot: idx + 1 })
      : t('aiTeamLabel', { slot: idx + 1 });

  const buildExportText = (): string => {
    const header = t('exportSummaryHeader', {
      teams: teamCount,
      rounds,
      format: formatLabel(draftFormat),
      slot: userSlot,
    });
    const gradeLines = teamGrades.map((g) => {
      const label = getTeamLabel(g.teamIndex);
      return `${label} | ${t('gradeCol')}: ${g.grade} (${g.score}) | ${t('projCol')}: ${g.totalProjected} | QB:${g.counts.QB} RB:${g.counts.RB} WR:${g.counts.WR} TE:${g.counts.TE} K:${g.counts.K} DEF:${g.counts.DEF}`;
    });
    const pickLines = picks.map((p) => {
      const label = getTeamLabel(p.teamIndex);
      return `#${p.overall} (${formatPickCode(p.round, p.pickInRound)}) ${label} — ${p.player.name} (${p.player.position}, ${p.player.clubCode}, ADP ${p.player.adp}, ${p.player.projectedPoints} pts)`;
    });
    return [header, '', t('gradesTab'), ...gradeLines, '', t('boardTab'), ...pickLines].join('\n');
  };

  const buildExportCsv = (): string => {
    const headerRow = [
      t('csvOverall'),
      t('csvRound'),
      t('csvPick'),
      t('csvTeam'),
      t('csvPlayer'),
      t('csvPosition'),
      t('csvClub'),
      t('csvBye'),
      t('csvAdp'),
      t('csvProjected'),
    ]
      .map(csvCell)
      .join(',');

    const rows = picks.map((p) =>
      [
        String(p.overall),
        String(p.round),
        String(p.pickInRound),
        getTeamLabel(p.teamIndex),
        p.player.name,
        p.player.position,
        p.player.clubCode,
        String(p.player.byeWeek),
        String(p.player.adp),
        String(p.player.projectedPoints),
      ]
        .map(csvCell)
        .join(','),
    );
    return [headerRow, ...rows].join('\n');
  };

  const progressPct = totalPicks > 0 ? Math.round((picks.length / totalPicks) * 100) : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. League Configuration Bar */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
              {t('setupHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 mt-0.5 break-words">
              {t('setupSubheading', { poolSize: DRAFT_PLAYER_POOL.length })}
            </p>
          </div>
          {draftStarted && (
            <button
              type="button"
              onClick={handleResetDraft}
              className="btn btn-secondary text-sm py-2 px-3.5"
            >
              {t('resetButton')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
          {/* Team Count */}
          <fieldset className="space-y-1.5 min-w-0">
            <legend dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('teamsLabel')}
            </legend>
            <div className="grid grid-cols-4 gap-1.5">
              {TEAM_COUNT_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  disabled={draftStarted}
                  aria-pressed={teamCount === count}
                  onClick={() => handleTeamCountChange(count)}
                  dir="ltr"
                  className={`py-2 px-2 rounded-lg text-sm font-medium border transition-colors tabular-nums ${
                    teamCount === count
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  {count}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Rounds */}
          <fieldset className="space-y-1.5 min-w-0">
            <legend dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('roundsLabel')}
            </legend>
            <div className="grid grid-cols-4 gap-1.5">
              {ROUND_COUNT_OPTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  disabled={draftStarted}
                  aria-pressed={rounds === r}
                  onClick={() => setRounds(r)}
                  dir="ltr"
                  className={`py-2 px-2 rounded-lg text-sm font-medium border transition-colors tabular-nums ${
                    rounds === r
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  {r}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Draft Order Format */}
          <fieldset className="space-y-1.5 min-w-0">
            <legend dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('formatLabel')}
            </legend>
            <div className="grid grid-cols-3 gap-1.5">
              {(['snake', '3rr', 'linear'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  disabled={draftStarted}
                  aria-pressed={draftFormat === fmt}
                  onClick={() => setDraftFormat(fmt)}
                  className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                    draftFormat === fmt
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  {formatLabel(fmt)}
                </button>
              ))}
            </div>
          </fieldset>

          {/* User Slot + Randomize */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="draft-user-slot"
              dir="auto"
              className="block text-xs font-semibold uppercase tracking-wide text-neutral-600"
            >
              {t('yourSlotLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <select
                id="draft-user-slot"
                disabled={draftStarted}
                value={userSlot}
                onChange={(e) => setUserSlot(Number(e.target.value))}
                dir="ltr"
                className="flex-1 min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none disabled:opacity-60"
              >
                {Array.from({ length: teamCount }, (_, i) => i + 1).map((slot) => (
                  <option key={slot} value={slot}>
                    #{slot} / {teamCount}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={draftStarted}
                onClick={handleRandomizeSlot}
                className="btn btn-secondary text-xs sm:text-sm py-2 px-3 whitespace-nowrap disabled:opacity-60"
              >
                {t('randomSlotButton')}
              </button>
            </div>
          </div>

          {/* AI Style */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="draft-ai-style"
              dir="auto"
              className="block text-xs font-semibold uppercase tracking-wide text-neutral-600"
            >
              {t('aiStyleLabel')}
            </label>
            <select
              id="draft-ai-style"
              disabled={draftStarted}
              value={aiStyle}
              onChange={(e) => setAiStyle(e.target.value as AiStyle)}
              className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none disabled:opacity-60"
            >
              <option value="balanced">{aiStyleLabel('balanced')}</option>
              <option value="zeroRb">{aiStyleLabel('zeroRb')}</option>
              <option value="scarcity">{aiStyleLabel('scarcity')}</option>
            </select>
          </div>

          {/* Turn Timer */}
          <fieldset className="space-y-1.5 min-w-0">
            <legend dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('timerLabel')}
            </legend>
            <div className="grid grid-cols-3 gap-1.5">
              {TIMER_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={draftStarted}
                  aria-pressed={timerSeconds === sec}
                  onClick={() => setTimerSeconds(sec)}
                  className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                    timerSeconds === sec
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  {sec === 0 ? t('timerOff') : `${sec}s`}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Primary CTA Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-neutral-100">
          {!draftStarted ? (
            <>
              <button
                type="button"
                onClick={handleStartDraft}
                className="btn btn-primary text-sm py-2.5 px-5"
              >
                {t('startDraftButton')}
              </button>
              <button
                type="button"
                onClick={handleAutoCompleteDraft}
                className="btn btn-secondary text-sm py-2.5 px-4"
              >
                {t('instantMockButton')}
              </button>
            </>
          ) : !isDraftComplete ? (
            <>
              <button
                type="button"
                onClick={handleAutoPickUser}
                disabled={!isUserTurn}
                className="btn btn-primary text-sm py-2 px-4 disabled:opacity-50"
              >
                {t('autoPickNowButton')}
              </button>
              <button
                type="button"
                onClick={handleFastForwardToMe}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {t('fastForwardButton')}
              </button>
              <button
                type="button"
                onClick={handleAutoCompleteDraft}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {t('autoCompleteButton')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStartDraft}
              className="btn btn-primary text-sm py-2.5 px-5"
            >
              {t('runAnotherMockButton')}
            </button>
          )}
        </div>
      </div>

      {/* 2. Live Draft Status Banner */}
      <div
        aria-live="polite"
        className={`rounded-xl border p-4 min-w-0 transition-colors ${
          isDraftComplete
            ? 'border-emerald-200 bg-emerald-50/70'
            : isUserTurn
              ? 'border-primary-300 bg-primary-50/80'
              : 'border-neutral-200 bg-neutral-50'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 space-y-0.5">
            {!draftStarted ? (
              <p dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('lobbyStatus', {
                  teams: teamCount,
                  rounds,
                  format: formatLabel(draftFormat),
                  slot: userSlot,
                })}
              </p>
            ) : isDraftComplete ? (
              <p dir="auto" className="text-sm sm:text-base font-semibold text-emerald-900 break-words">
                {t('completeStatus', { totalPicks })}
              </p>
            ) : currentSlot ? (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-bold text-neutral-800 tabular-nums"
                >
                  R{currentSlot.round} · #{currentSlot.overall} ({formatPickCode(currentSlot.round, currentSlot.pickInRound)})
                </span>
                <span dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                  {isUserTurn
                    ? t('yourTurnBanner', { slot: userSlot })
                    : t('aiTurnBanner', { slot: currentSlot.teamIndex + 1 })}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {draftStarted && isUserTurn && timerSeconds > 0 && !isDraftComplete && (
              <span
                dir="ltr"
                className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums ${
                  secondsLeft <= 10
                    ? 'bg-rose-600 text-white'
                    : 'bg-primary-600 text-white'
                }`}
              >
                {t('clockLabel', { seconds: secondsLeft })}
              </span>
            )}
            <span dir="ltr" className="text-xs font-semibold text-neutral-600 tabular-nums">
              {picks.length}/{totalPicks} ({progressPct}%)
            </span>
          </div>
        </div>
        <div className="mt-2.5 h-2 w-full rounded-full bg-white/90 border border-neutral-200/70 overflow-hidden">
          <div
            className="h-full bg-primary-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 3. Navigation Tabs + Export Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
        <div className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1 max-w-full">
          {(
            [
              { id: 'pool', label: t('poolTab') },
              { id: 'board', label: t('boardTab') },
              { id: 'grades', label: t('gradesTab') },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {picks.length > 0 && (
          <ResultToolbar
            getText={buildExportText}
            getCsv={buildExportCsv}
            fileName={`fantasy_mock_draft_${teamCount}t_${rounds}r`}
            labels={{
              copy: t('copyButton'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        )}
      </div>

      {/* 4A. Player Pool + User Roster & Queue */}
      {activeTab === 'pool' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
          {/* Available Player Pool */}
          <div className="lg:col-span-8 card p-4 sm:p-5 bg-white space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('availablePlayersHeading', { count: filteredPlayers.length })}
              </h3>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label={t('searchPlaceholder')}
                dir="auto"
                className="w-full sm:w-56 min-w-0 rounded-lg border border-neutral-200 px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none"
              />
            </div>

            {/* Position Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', ...ALL_POSITIONS] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  aria-pressed={posFilter === pos}
                  onClick={() => setPosFilter(pos)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                    posFilter === pos
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {pos === 'ALL' ? t('filterAll') : pos}
                </button>
              ))}
            </div>

            {/* Player Table */}
            <div className="overflow-x-auto rounded-xl border border-neutral-200 max-h-[520px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th scope="col" className="px-2.5 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                      {t('colAdp')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start text-xs font-semibold text-neutral-600">
                      {t('colPlayer')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                      {t('colPos')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                      {t('colBye')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                      {t('colProj')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-end text-xs font-semibold text-neutral-600 whitespace-nowrap">
                      {t('colAction')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredPlayers.slice(0, 60).map((player) => {
                    const inQueue = queueIds.includes(player.id);
                    return (
                      <tr key={player.id} className="hover:bg-neutral-50/80">
                        <td dir="ltr" className="px-2.5 py-2 text-xs font-semibold text-neutral-600 tabular-nums whitespace-nowrap">
                          {player.adp.toFixed(1)}
                        </td>
                        <td className="px-2.5 py-2 min-w-[130px]">
                          <div dir="auto" className="font-medium text-neutral-900 break-words">
                            {player.name}
                          </div>
                          <div dir="ltr" className="text-[11px] text-neutral-500">
                            {player.clubCode} · T{player.tier}
                          </div>
                        </td>
                        <td className="px-2.5 py-2 whitespace-nowrap">
                          <span
                            dir="ltr"
                            className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-bold ${POSITION_BADGE_CLASS[player.position]}`}
                          >
                            {player.position}
                          </span>
                        </td>
                        <td dir="ltr" className="px-2.5 py-2 text-xs text-neutral-600 tabular-nums whitespace-nowrap">
                          W{player.byeWeek}
                        </td>
                        <td dir="ltr" className="px-2.5 py-2 text-xs font-semibold text-neutral-800 tabular-nums whitespace-nowrap">
                          {player.projectedPoints.toFixed(1)}
                        </td>
                        <td className="px-2.5 py-2 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleQueue(player.id)}
                              className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                                inQueue
                                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                              }`}
                            >
                              {inQueue ? t('queuedBadge') : t('queueButton')}
                            </button>
                            <button
                              type="button"
                              disabled={!draftStarted || !isUserTurn || isDraftComplete}
                              onClick={() => executeUserPick(player, false)}
                              className="rounded-md bg-primary-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-primary-700 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors"
                            >
                              {t('draftButton')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredPlayers.length === 0 && (
                    <tr>
                      <td colSpan={6} dir="auto" className="px-4 py-8 text-center text-sm text-neutral-500">
                        {t('noPlayersMatch')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Rail: My Roster + Queue + Recent Picks */}
          <div className="lg:col-span-4 space-y-4 min-w-0">
            {/* My Roster Card */}
            <div className="card p-4 bg-white space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('myRosterHeading', { slot: userSlot })}
                </h3>
                <span dir="ltr" className="text-xs font-semibold text-primary-700 tabular-nums">
                  {userRoster.length}/{rounds}
                </span>
              </div>

              <div className="grid grid-cols-3 min-[360px]:grid-cols-6 gap-1.5">
                {ALL_POSITIONS.map((pos) => (
                  <div
                    key={pos}
                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-center"
                  >
                    <div dir="ltr" className="text-[10px] font-bold text-neutral-500">
                      {pos}
                    </div>
                    <div dir="ltr" className="text-xs font-bold text-neutral-900 tabular-nums">
                      {userPositionCounts[pos]}
                    </div>
                  </div>
                ))}
              </div>

              {userRoster.length === 0 ? (
                <p dir="auto" className="text-xs text-neutral-500 py-2">
                  {t('emptyRosterHint')}
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-56 overflow-y-auto">
                  {userRoster.map((pick) => (
                    <li
                      key={pick.overall}
                      className="flex items-center justify-between gap-2 rounded-lg border border-neutral-100 bg-neutral-50/70 px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          dir="ltr"
                          className={`shrink-0 rounded border px-1 py-0.5 text-[10px] font-bold ${POSITION_BADGE_CLASS[pick.player.position]}`}
                        >
                          {pick.player.position}
                        </span>
                        <span dir="auto" className="font-medium text-neutral-900 truncate">
                          {pick.player.name}
                        </span>
                      </div>
                      <span dir="ltr" className="shrink-0 text-[11px] text-neutral-500 tabular-nums">
                        {formatPickCode(pick.round, pick.pickInRound)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Draft Queue Card */}
            <div className="card p-4 bg-white space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                  {t('queueHeading')}
                </h3>
                <span dir="ltr" className="text-xs text-neutral-500 tabular-nums">
                  {queuedPlayers.length}
                </span>
              </div>
              {queuedPlayers.length === 0 ? (
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('emptyQueueHint')}
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-44 overflow-y-auto">
                  {queuedPlayers.map((pl, idx) => (
                    <li
                      key={pl.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/70 bg-amber-50/40 px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span dir="ltr" className="text-[11px] font-bold text-amber-800 tabular-nums">
                          {idx + 1}.
                        </span>
                        <span
                          dir="ltr"
                          className={`shrink-0 rounded border px-1 py-0.5 text-[10px] font-bold ${POSITION_BADGE_CLASS[pl.position]}`}
                        >
                          {pl.position}
                        </span>
                        <span dir="auto" className="font-medium text-neutral-900 truncate">
                          {pl.name}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveQueueItem(idx, -1)}
                          disabled={idx === 0}
                          aria-label={t('moveUpAria')}
                          className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] text-neutral-700 disabled:opacity-40"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveQueueItem(idx, 1)}
                          disabled={idx === queuedPlayers.length - 1}
                          aria-label={t('moveDownAria')}
                          className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] text-neutral-700 disabled:opacity-40"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleQueue(pl.id)}
                          aria-label={t('removeQueueAria')}
                          className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] text-rose-600"
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent Picks Ticker */}
            <div className="card p-4 bg-white space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('recentPicksHeading')}
              </h3>
              {picks.length === 0 ? (
                <p dir="auto" className="text-xs text-neutral-500">
                  {t('noPicksYet')}
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-44 overflow-y-auto">
                  {[...picks].reverse().slice(0, 8).map((pick) => (
                    <li
                      key={pick.overall}
                      className="flex items-center justify-between gap-2 text-xs py-1 border-b border-neutral-100 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <span dir="ltr" className="font-mono text-[11px] text-neutral-500 me-1.5">
                          #{pick.overall}
                        </span>
                        <span dir="auto" className="font-medium text-neutral-900">
                          {pick.player.name}
                        </span>
                        <span className="text-neutral-500 ms-1 text-[11px]">
                          ({pick.player.position})
                        </span>
                      </div>
                      <span dir="auto" className="shrink-0 text-[11px] text-neutral-600">
                        {getTeamLabel(pick.teamIndex)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4B. Full Multi-Round Draft Board */}
      {activeTab === 'board' && (
        <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900">
              {t('boardHeading', { teams: teamCount, rounds })}
            </h3>
            <span dir="auto" className="text-xs text-neutral-500">
              {formatLabel(draftFormat)}
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200">
                  <th scope="col" className="px-2 py-2 text-start font-semibold text-neutral-600 whitespace-nowrap">
                    {t('csvRound')}
                  </th>
                  {Array.from({ length: teamCount }, (_, idx) => (
                    <th
                      key={idx}
                      scope="col"
                      className={`px-2 py-2 text-start font-semibold whitespace-nowrap min-w-[116px] ${
                        idx === userTeamIndex
                          ? 'bg-primary-50 text-primary-800'
                          : 'text-neutral-700'
                      }`}
                    >
                      {getTeamLabel(idx)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {draftBoardMatrix.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <th
                      scope="row"
                      dir="ltr"
                      className="px-2 py-2 text-start font-bold text-neutral-700 bg-neutral-50 whitespace-nowrap tabular-nums"
                    >
                      R{rIdx + 1}
                    </th>
                    {row.map((cell, tIdx) => (
                      <td
                        key={tIdx}
                        className={`p-1.5 align-top border-s border-neutral-100 ${
                          tIdx === userTeamIndex ? 'bg-primary-50/30' : ''
                        }`}
                      >
                        {cell ? (
                          <div
                            className={`rounded-md border p-1.5 space-y-0.5 ${POSITION_CELL_BG[cell.player.position]}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span dir="ltr" className="font-bold text-[10px]">
                                {cell.player.position}
                              </span>
                              <span dir="ltr" className="text-[10px] text-neutral-600 tabular-nums">
                                {formatPickCode(cell.round, cell.pickInRound)}
                              </span>
                            </div>
                            <div dir="auto" className="font-semibold text-[11px] text-neutral-900 leading-tight break-words">
                              {cell.player.name}
                            </div>
                            <div dir="ltr" className="text-[10px] text-neutral-600 tabular-nums">
                              {cell.player.clubCode} · {cell.player.projectedPoints.toFixed(0)}p
                            </div>
                          </div>
                        ) : (
                          <div className="h-12 rounded-md border border-dashed border-neutral-200 bg-neutral-50/40" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4C. Roster Grades & Position Balance Summary */}
      {activeTab === 'grades' && (
        <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 dir="auto" className="text-base font-semibold text-neutral-900">
                {t('gradesHeading')}
              </h3>
              <p dir="auto" className="text-xs text-neutral-500 mt-0.5">
                {t('gradesSubtitle')}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200">
                  <th scope="col" className="px-3 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    {t('csvTeam')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    {t('gradeCol')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    {t('starterProjCol')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    {t('projCol')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    {t('valueDeltaCol')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    {t('posBalanceCol')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {teamGrades.map((g) => (
                  <tr
                    key={g.teamIndex}
                    className={g.isUser ? 'bg-primary-50/60 font-medium' : undefined}
                  >
                    <th scope="row" dir="auto" className="px-3 py-2.5 text-start text-neutral-900 whitespace-nowrap">
                      {getTeamLabel(g.teamIndex)}
                    </th>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        dir="ltr"
                        className="inline-flex items-center gap-1 rounded-md bg-neutral-900 text-white px-2 py-0.5 text-xs font-bold tabular-nums"
                      >
                        {g.grade} ({g.score})
                      </span>
                    </td>
                    <td dir="ltr" className="px-3 py-2.5 text-xs font-semibold text-neutral-800 tabular-nums whitespace-nowrap">
                      {g.starterProjected.toFixed(1)}
                    </td>
                    <td dir="ltr" className="px-3 py-2.5 text-xs text-neutral-700 tabular-nums whitespace-nowrap">
                      {g.totalProjected.toFixed(1)}
                    </td>
                    <td
                      dir="ltr"
                      className={`px-3 py-2.5 text-xs font-semibold tabular-nums whitespace-nowrap ${
                        g.adpValueDelta >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {g.adpValueDelta >= 0 ? `+${g.adpValueDelta.toFixed(1)}` : g.adpValueDelta.toFixed(1)}
                    </td>
                    <td dir="ltr" className="px-3 py-2.5 text-xs text-neutral-700 tabular-nums whitespace-nowrap">
                      QB:{g.counts.QB} · RB:{g.counts.RB} · WR:{g.counts.WR} · TE:{g.counts.TE} · K:{g.counts.K} · DEF:{g.counts.DEF}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
