'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildLotteryShareUrl,
  createPresetTeams,
  decodeLotteryShareToken,
  draftLotteryShareHash,
  encodeLotteryShareToken,
  getTotalBalls,
  LEAGUE_PRESETS,
  MAX_BALLS_PER_TEAM,
  MAX_TEAMS,
  MIN_TEAMS,
  MONTE_CARLO_TRIALS,
  runMonteCarloSimulation,
  simulateDraftLottery,
  type DraftPickResult,
  type LeaguePresetId,
  type LotteryTeam,
  type MonteCarloSummary,
} from '@/utils/draftLottery';
import { copyText, csvCell, downloadText } from '@/utils/download';

const PRESET_ORDER: LeaguePresetId[] = ['nba', 'nhl', 'mlb', 'custom'];

function heatCellClass(pct: number): string {
  if (pct >= 70) return 'bg-primary-600 text-white font-semibold';
  if (pct >= 45) return 'bg-primary-500/85 text-white font-semibold';
  if (pct >= 25) return 'bg-primary-200 text-primary-950 font-medium';
  if (pct >= 12) return 'bg-primary-100 text-primary-900';
  if (pct >= 4) return 'bg-primary-50 text-neutral-800';
  if (pct > 0) return 'bg-neutral-50 text-neutral-600';
  return 'bg-white text-neutral-400';
}

export function DraftLotterySimulator() {
  const t = useTranslations('tools.draftLotterySimulator.ui');
  const nextIdRef = useRef(100);

  const [preset, setPreset] = useState<LeaguePresetId>('nba');
  const [teams, setTeams] = useState<LotteryTeam[]>(() =>
    createPresetTeams('nba', (seed) => t('presetTeamName', { league: 'NBA', seed }))
  );
  const [drawCount, setDrawCount] = useState<number>(LEAGUE_PRESETS.nba.drawCount);
  const [maxJump, setMaxJump] = useState<number | null>(LEAGUE_PRESETS.nba.maxJump);

  const [results, setResults] = useState<DraftPickResult[] | null>(null);
  /** Number of picks revealed from the bottom (#N down to #1). Null or >= N means all visible. */
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [monteCarlo, setMonteCarlo] = useState<MonteCarloSummary | null>(null);

  const [shareCopied, setShareCopied] = useState(false);
  const [sharedLoaded, setSharedLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState('');

  // Read private hash on client mount (without touching location.hash directly)
  useEffect(() => {
    const token = draftLotteryShareHash.read();
    if (!token) return;
    const decoded = decodeLotteryShareToken(token);
    if (!decoded) return;
    draftLotteryShareHash.remember(token);
    setPreset(decoded.preset);
    setDrawCount(decoded.drawCount);
    setMaxJump(decoded.maxJump);
    setTeams(
      decoded.teams.map((item, idx) => ({
        id: `shared-${idx + 1}`,
        name: item.name,
        seed: idx + 1,
        balls: item.balls,
      }))
    );
    setResults(null);
    setMonteCarlo(null);
    setSharedLoaded(true);
  }, []);

  const totalBalls = useMemo(() => getTotalBalls(teams), [teams]);

  const effectiveDrawCount = Math.max(1, Math.min(drawCount, teams.length));
  const isRevealing = results !== null && revealedCount < results.length;

  const leagueBadgeLabel = (id: LeaguePresetId): string => {
    switch (id) {
      case 'nba':
        return t('presetNbaShort');
      case 'nhl':
        return t('presetNhlShort');
      case 'mlb':
        return t('presetMlbShort');
      default:
        return t('presetCustomShort');
    }
  };

  const applyPreset = (id: LeaguePresetId) => {
    const meta = LEAGUE_PRESETS[id];
    const badge = leagueBadgeLabel(id);
    setPreset(id);
    setTeams(createPresetTeams(id, (seed) => t('presetTeamName', { league: badge, seed })));
    setDrawCount(meta.drawCount);
    setMaxJump(meta.maxJump);
    setResults(null);
    setRevealedCount(0);
    setMonteCarlo(null);
    setErrorMsg(null);
    setSharedLoaded(false);
    draftLotteryShareHash.forget();
  };

  const handleTeamNameChange = (id: string, value: string) => {
    setTeams((prev) => prev.map((item) => (item.id === id ? { ...item, name: value } : item)));
  };

  const handleTeamBallsChange = (id: string, raw: string) => {
    const parsed = raw === '' ? 0 : Math.floor(Number(raw));
    const safe = Number.isFinite(parsed)
      ? Math.max(0, Math.min(MAX_BALLS_PER_TEAM, parsed))
      : 0;
    setTeams((prev) => prev.map((item) => (item.id === id ? { ...item, balls: safe } : item)));
  };

  const handleAddTeam = () => {
    if (teams.length >= MAX_TEAMS) return;
    nextIdRef.current += 1;
    const nextSeed = teams.length + 1;
    const badge = leagueBadgeLabel(preset);
    setTeams((prev) => [
      ...prev,
      {
        id: `team-${nextIdRef.current}`,
        name: t('presetTeamName', { league: badge, seed: nextSeed }),
        seed: nextSeed,
        balls: 25,
      },
    ]);
    setResults(null);
    setMonteCarlo(null);
  };

  const handleRemoveTeam = (id: string) => {
    if (teams.length <= MIN_TEAMS) return;
    setTeams((prev) => {
      const next = prev
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, seed: idx + 1 }));
      setDrawCount((curr) => Math.max(1, Math.min(curr, next.length)));
      return next;
    });
    setResults(null);
    setMonteCarlo(null);
  };

  const validateBeforeRun = (): boolean => {
    if (teams.length < MIN_TEAMS) {
      setErrorMsg(t('errorMinTeams'));
      return false;
    }
    if (totalBalls <= 0) {
      setErrorMsg(t('errorZeroBalls'));
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleSimulateAll = () => {
    if (!validateBeforeRun()) return;
    const board = simulateDraftLottery(teams, effectiveDrawCount, maxJump);
    setResults(board);
    setRevealedCount(board.length);
    const first = board[0];
    setLiveStatus(
      t('liveSimulatedAll', {
        winner: first ? first.teamName : '',
        count: board.length,
      })
    );
  };

  const handleStartOrRevealNext = () => {
    if (!validateBeforeRun()) return;
    if (results === null || revealedCount >= results.length) {
      const board = simulateDraftLottery(teams, effectiveDrawCount, maxJump);
      setResults(board);
      setRevealedCount(1);
      const lastPick = board[board.length - 1];
      setLiveStatus(
        t('liveRevealedPick', {
          pick: lastPick.pick,
          team: lastPick.teamName,
        })
      );
      return;
    }

    const nextRevealed = Math.min(results.length, revealedCount + 1);
    setRevealedCount(nextRevealed);
    const newlyRevealed = results[results.length - nextRevealed];
    setLiveStatus(
      t('liveRevealedPick', {
        pick: newlyRevealed.pick,
        team: newlyRevealed.teamName,
      })
    );
  };

  const handleRevealRemaining = () => {
    if (!results) return;
    setRevealedCount(results.length);
    const first = results[0];
    setLiveStatus(
      t('liveSimulatedAll', {
        winner: first ? first.teamName : '',
        count: results.length,
      })
    );
  };

  const handleRunMonteCarlo = () => {
    if (!validateBeforeRun()) return;
    const summary = runMonteCarloSimulation(
      teams,
      effectiveDrawCount,
      maxJump,
      MONTE_CARLO_TRIALS
    );
    setMonteCarlo(summary);
    setLiveStatus(
      t('liveMonteCarloDone', {
        trials: summary.trials.toLocaleString(),
        ms: summary.elapsedMs,
      })
    );
  };

  const handleCopyShareLink = async () => {
    if (!validateBeforeRun()) return;
    const token = encodeLotteryShareToken({
      preset,
      drawCount: effectiveDrawCount,
      maxJump,
      teams: teams.map((item) => ({ name: item.name, balls: item.balls })),
    });
    if (!token) {
      setErrorMsg(t('errorShareFailed'));
      return;
    }
    const url = buildLotteryShareUrl(token);
    const ok = await copyText(url);
    if (ok) {
      setShareCopied(true);
      setLiveStatus(t('liveShareCopied'));
      setTimeout(() => setShareCopied(false), 2400);
    }
  };

  const handleExportOrderCsv = () => {
    if (!results || results.length === 0) return;
    const headers = [
      t('csvPick'),
      t('csvTeam'),
      t('csvSeed'),
      t('csvBalls'),
      t('csvOdds'),
      t('csvMovement'),
      t('csvLotteryHit'),
      t('csvCombo'),
    ];
    const rows = results.map((row) => [
      String(row.pick),
      row.teamName,
      String(row.seed),
      String(row.balls),
      row.baseOddsPct.toFixed(1),
      row.delta > 0 ? `+${row.delta}` : String(row.delta),
      row.wonLottery ? t('csvYes') : t('csvNo'),
      row.pingPongBalls ? row.pingPongBalls.map((n) => String(n).padStart(2, '0')).join('-') : '-',
    ]);
    const csv = [headers, ...rows].map((line) => line.map(csvCell).join(',')).join('\n');
    downloadText(`draft-lottery-${preset}.csv`, csv, 'text/csv');
  };

  const handleExportMonteCarloCsv = () => {
    if (!monteCarlo || monteCarlo.rows.length === 0) return;
    const headers = [
      t('csvSeed'),
      t('csvTeam'),
      t('csvBalls'),
      t('mcColPick1'),
      t('mcColTop3'),
      t('mcColTop4'),
      t('mcColAvgPick'),
      t('mcColFloor'),
    ];
    const rows = monteCarlo.rows.map((row) => [
      String(row.seed),
      row.teamName,
      String(row.balls),
      `${row.pick1Pct.toFixed(2)}%`,
      `${row.top3Pct.toFixed(2)}%`,
      `${row.top4Pct.toFixed(2)}%`,
      row.avgPick.toFixed(2),
      `#${row.worstPick} (${row.floorPct.toFixed(1)}%)`,
    ]);
    const csv = [headers, ...rows].map((line) => line.map(csvCell).join(',')).join('\n');
    downloadText(`draft-lottery-montecarlo-${preset}.csv`, csv, 'text/csv');
  };

  // Determine which pick slots are visible during reverse reveal
  const visibleCutoffPick =
    results !== null ? Math.max(1, results.length - revealedCount + 1) : 1;
  const nextPickNumber =
    results !== null && revealedCount < results.length
      ? results.length - revealedCount
      : teams.length;

  return (
    <div className="space-y-6 min-w-0">
      {/* Live region for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      {/* Shared config restored notice */}
      {sharedLoaded && (
        <div className="rounded-xl border border-primary-200 bg-primary-50/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm text-primary-900">
          <span dir="auto" className="font-medium break-words">
            {t('sharedBanner')}
          </span>
          <button
            type="button"
            onClick={() => applyPreset('nba')}
            className="text-xs font-semibold text-primary-700 hover:text-primary-900 underline"
          >
            {t('resetPresetButton')}
          </button>
        </div>
      )}

      {/* 1. Preset Selector + Rule Controls */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 space-y-4 min-w-0">
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {t('presetHeading')}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESET_ORDER.map((id) => {
              const active = preset === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyPreset(id)}
                  aria-pressed={active}
                  className={`rounded-lg border px-2.5 py-2 text-start transition-colors min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50/40'
                  }`}
                >
                  <span dir="auto" className="block text-sm font-semibold truncate">
                    {t(`preset_${id}_title`)}
                  </span>
                  <span
                    dir="auto"
                    className={`block text-[11px] truncate ${
                      active ? 'text-primary-100' : 'text-neutral-500'
                    }`}
                  >
                    {t(`preset_${id}_desc`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rule fine-tuning row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <label className="block min-w-0">
            <span dir="auto" className="block text-xs font-medium text-neutral-700 mb-1">
              {t('drawnPicksLabel')}
            </span>
            <input
              type="number"
              min={1}
              max={teams.length}
              value={effectiveDrawCount}
              onChange={(e) => {
                const v = Math.floor(Number(e.target.value));
                if (Number.isFinite(v)) {
                  setDrawCount(Math.max(1, Math.min(teams.length, v)));
                }
              }}
              dir="ltr"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </label>

          <label className="block min-w-0">
            <span dir="auto" className="block text-xs font-medium text-neutral-700 mb-1">
              {t('maxJumpLabel')}
            </span>
            <select
              value={maxJump === null ? 'none' : String(maxJump)}
              onChange={(e) => {
                const val = e.target.value;
                setMaxJump(val === 'none' ? null : Number(val));
              }}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="none">{t('maxJumpUnlimited')}</option>
              <option value="4">{t('maxJumpSpots', { spots: 4 })}</option>
              <option value="6">{t('maxJumpSpots', { spots: 6 })}</option>
              <option value="8">{t('maxJumpSpots', { spots: 8 })}</option>
              <option value="10">{t('maxJumpSpots', { spots: 10 })}</option>
              <option value="12">{t('maxJumpSpots', { spots: 12 })}</option>
            </select>
          </label>

          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 flex flex-col justify-center min-w-0">
            <span dir="auto" className="text-[11px] font-medium text-neutral-500">
              {t('poolSummaryLabel')}
            </span>
            <span dir="ltr" className="text-sm font-bold text-neutral-900 tabular-nums truncate">
              {t('poolSummaryValue', {
                teams: teams.length,
                balls: totalBalls.toLocaleString(),
              })}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Primary Action Bar */}
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={handleSimulateAll}
          className="inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
        >
          {t('simulateAllButton')}
        </button>

        <button
          type="button"
          onClick={handleStartOrRevealNext}
          className="inline-flex items-center justify-center rounded-lg border border-primary-300 bg-primary-50 px-3.5 py-2.5 text-sm font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
        >
          {isRevealing
            ? t('revealNextPickButton', { pick: nextPickNumber })
            : t('startReverseRevealButton')}
        </button>

        {isRevealing && (
          <button
            type="button"
            onClick={handleRevealRemaining}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t('revealRemainingButton')}
          </button>
        )}

        <button
          type="button"
          onClick={handleRunMonteCarlo}
          className="inline-flex items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
        >
          {t('monteCarloButton')}
        </button>

        <button
          type="button"
          onClick={handleCopyShareLink}
          className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          {shareCopied ? t('shareCopiedButton') : t('shareConfigButton')}
        </button>
      </div>

      {errorMsg && (
        <p
          role="alert"
          dir="auto"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {errorMsg}
        </p>
      )}

      {/* 3. Main Split Grid: Left = Team & Ball Pool Editor, Right = Simulated Draft Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* Team & Ball Pool Editor */}
        <div className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-bold text-neutral-900">
              {t('poolEditorHeading')}
            </h3>
            <button
              type="button"
              onClick={handleAddTeam}
              disabled={teams.length >= MAX_TEAMS}
              className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-40"
            >
              {t('addTeamButton')}
            </button>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pe-1">
            {teams.map((team) => {
              const sharePct = totalBalls > 0 ? (team.balls / totalBalls) * 100 : 0;
              return (
                <div
                  key={team.id}
                  className="rounded-lg border border-neutral-200 bg-neutral-50/50 p-2 space-y-1.5 min-w-0"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      dir="ltr"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-200/80 text-xs font-bold text-neutral-700 tabular-nums"
                    >
                      {team.seed}
                    </span>
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => handleTeamNameChange(team.id, e.target.value)}
                      aria-label={t('teamNameAria', { seed: team.seed })}
                      maxLength={60}
                      dir="auto"
                      className="min-w-0 flex-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs sm:text-sm text-neutral-900 focus:border-primary-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      max={MAX_BALLS_PER_TEAM}
                      value={team.balls}
                      onChange={(e) => handleTeamBallsChange(team.id, e.target.value)}
                      aria-label={t('teamBallsAria', { seed: team.seed })}
                      dir="ltr"
                      className="w-16 sm:w-20 shrink-0 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs sm:text-sm text-end tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTeam(team.id)}
                      disabled={teams.length <= MIN_TEAMS}
                      aria-label={t('removeTeamAria', { seed: team.seed })}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                    >
                      &times;
                    </button>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
                      <div
                        className="h-full rounded-full bg-primary-500 transition-all"
                        style={{ width: `${Math.min(100, sharePct * 3.5)}%` }}
                      />
                    </div>
                    <span dir="ltr" className="text-[11px] font-medium text-neutral-600 tabular-nums shrink-0">
                      {sharePct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Simulated Draft Order Board */}
        <div className="lg:col-span-7 rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 dir="auto" className="text-sm font-bold text-neutral-900">
                {t('resultsHeading')}
              </h3>
              {results && (
                <p dir="auto" className="text-xs text-neutral-500">
                  {isRevealing
                    ? t('revealProgress', { revealed: revealedCount, total: results.length })
                    : t('resultsCompleteSummary', {
                        teams: results.length,
                        drawn: effectiveDrawCount,
                      })}
                </p>
              )}
            </div>

            {results && (
              <button
                type="button"
                onClick={handleExportOrderCsv}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                {t('exportOrderCsvButton')}
              </button>
            )}
          </div>

          {!results ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-4 py-10 text-center space-y-2">
              <p dir="auto" className="text-sm font-medium text-neutral-700">
                {t('emptyBoardTitle')}
              </p>
              <p dir="auto" className="text-xs text-neutral-500 max-w-md mx-auto">
                {t('emptyBoardHint')}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colPick')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                      {t('colTeam')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colMove')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colOdds')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colPingPong')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {results.map((row) => {
                    const isRevealed = row.pick >= visibleCutoffPick;
                    const isLatest = isRevealing && row.pick === visibleCutoffPick;
                    const isLotteryZone = row.pick <= effectiveDrawCount;
                    return (
                      <tr
                        key={row.pick}
                        className={
                          isLatest
                            ? 'bg-primary-100/70'
                            : isRevealed && row.pick === 1
                              ? 'bg-amber-50/80'
                              : isLotteryZone
                                ? 'bg-primary-50/30'
                                : undefined
                        }
                      >
                        <td className="px-2.5 py-2 whitespace-nowrap">
                          <span
                            dir="ltr"
                            className={`inline-flex h-6 min-w-[2rem] items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums ${
                              row.pick === 1
                                ? 'bg-amber-400 text-amber-950'
                                : isLotteryZone
                                  ? 'bg-primary-600 text-white'
                                  : 'bg-neutral-200 text-neutral-800'
                            }`}
                          >
                            #{row.pick}
                          </span>
                        </td>

                        <td className="px-2.5 py-2 min-w-[110px]">
                          {isRevealed ? (
                            <div className="min-w-0">
                              <span dir="auto" className="font-semibold text-neutral-900 break-words">
                                {row.teamName}
                              </span>
                              <span dir="ltr" className="ms-1.5 text-[11px] text-neutral-500 tabular-nums">
                                ({t('seedShort', { seed: row.seed })})
                              </span>
                              {row.jumpClamped && (
                                <span
                                  dir="auto"
                                  className="ms-1.5 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"
                                >
                                  {t('jumpCapTag')}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span dir="auto" className="text-neutral-400 italic">
                              {t('envelopeHidden')}
                            </span>
                          )}
                        </td>

                        <td className="px-2.5 py-2 whitespace-nowrap">
                          {isRevealed ? (
                            <span
                              dir="ltr"
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                                row.delta > 0
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : row.delta < 0
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              {row.delta > 0 ? `▲ +${row.delta}` : row.delta < 0 ? `▼ ${row.delta}` : '—'}
                            </span>
                          ) : (
                            <span className="text-neutral-300">•••</span>
                          )}
                        </td>

                        <td className="px-2.5 py-2 whitespace-nowrap">
                          {isRevealed ? (
                            <span dir="ltr" className="text-xs font-medium text-neutral-700 tabular-nums">
                              {row.baseOddsPct.toFixed(1)}%
                            </span>
                          ) : (
                            <span className="text-neutral-300">—</span>
                          )}
                        </td>

                        <td className="px-2.5 py-2 whitespace-nowrap">
                          {isRevealed && row.pingPongBalls ? (
                            <span dir="ltr" className="inline-flex items-center gap-1">
                              {row.pingPongBalls.map((ball) => (
                                <span
                                  key={ball}
                                  className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-amber-300 bg-amber-50 text-[10px] font-bold text-amber-900 tabular-nums"
                                >
                                  {ball}
                                </span>
                              ))}
                            </span>
                          ) : isRevealed ? (
                            <span dir="auto" className="text-[11px] text-neutral-400">
                              {row.retainedTopSlot ? t('retainedTopTag') : t('standingsSlotTag')}
                            </span>
                          ) : (
                            <span className="text-neutral-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 4. 10,000-Trial Monte Carlo Probability Heatmap */}
      {monteCarlo && (
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900">
                {t('mcHeading')}
              </h3>
              <p dir="auto" className="text-xs text-neutral-500">
                {t('mcSubheading', {
                  trials: monteCarlo.trials.toLocaleString(),
                  ms: monteCarlo.elapsedMs,
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportMonteCarloCsv}
              className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              {t('exportMcCsvButton')}
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColTeam')}
                  </th>
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColBalls')}
                  </th>
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColPick1')}
                  </th>
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColTop3')}
                  </th>
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColTop4')}
                  </th>
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColAvgPick')}
                  </th>
                  <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('mcColFloor')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {monteCarlo.rows.map((row) => (
                  <tr key={row.teamId}>
                    <th scope="row" className="px-2.5 py-2 text-start font-medium text-neutral-900 whitespace-nowrap">
                      <span dir="ltr" className="text-neutral-400 me-1.5 tabular-nums">
                        #{row.seed}
                      </span>
                      <span dir="auto">{row.teamName}</span>
                    </th>
                    <td className="px-2.5 py-2 whitespace-nowrap">
                      <span dir="ltr" className="font-mono text-xs text-neutral-700 tabular-nums">
                        {row.balls}
                      </span>
                    </td>
                    <td className={`px-2.5 py-2 whitespace-nowrap ${heatCellClass(row.pick1Pct)}`}>
                      <span dir="ltr" className="tabular-nums">
                        {row.pick1Pct.toFixed(1)}%
                      </span>
                    </td>
                    <td className={`px-2.5 py-2 whitespace-nowrap ${heatCellClass(row.top3Pct)}`}>
                      <span dir="ltr" className="tabular-nums">
                        {row.top3Pct.toFixed(1)}%
                      </span>
                    </td>
                    <td className={`px-2.5 py-2 whitespace-nowrap ${heatCellClass(row.top4Pct)}`}>
                      <span dir="ltr" className="tabular-nums">
                        {row.top4Pct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-2.5 py-2 whitespace-nowrap">
                      <span dir="ltr" className="font-semibold text-neutral-800 tabular-nums">
                        {row.avgPick.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-2.5 py-2 whitespace-nowrap">
                      <span dir="ltr" className="text-xs text-neutral-700 tabular-nums">
                        #{row.worstPick} ({row.floorPct.toFixed(1)}%)
                      </span>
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
