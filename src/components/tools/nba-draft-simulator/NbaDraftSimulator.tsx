'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  buildPreLotteryOrder,
  createDefaultTeams,
  createSampleProtectedTeams,
  LOTTERY_TEAM_COUNT,
  runMonteCarloLottery,
  simulateNbaDraft,
  TOTAL_LOTTERY_COMBINATIONS,
  type DraftPickResult,
  type MonteCarloTeamStat,
  type NbaTeamConfig,
  type PickProtection,
} from '@/utils/nbaDraft';

type ResultTab = 'draft' | 'monteCarlo';
type ScopeMode = 'lottery' | 'full';

const STORAGE_KEY = 'nbaDraftSimulator.teams.v1';
const AUTO_REVEAL_INTERVAL_MS = 650;
const MONTE_CARLO_BATCH = 1000;
const MAX_MONTE_CARLO_RUNS = 10000;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function NbaDraftSimulator() {
  const t = useTranslations('tools.nbaDraftSimulator.ui');
  const fallbackRecipient = t('defaultTradePartner');

  // Deterministic SSR-safe initial state (zero randomness in initial render)
  const [teams, setTeams] = useState<NbaTeamConfig[]>(() => createDefaultTeams());
  const [draftResults, setDraftResults] = useState<DraftPickResult[]>(() =>
    buildPreLotteryOrder(createDefaultTeams(), 'Trade Partner'),
  );
  const [hasSimulated, setHasSimulated] = useState(false);

  // Reveal state: revealedFromPick = 15 means none of #1..#14 revealed yet; 1 means all revealed
  const [isRevealMode, setIsRevealMode] = useState(false);
  const [revealedFromPick, setRevealedFromPick] = useState(1);
  const [isAutoRevealing, setIsAutoRevealing] = useState(false);

  // Tabs & display controls
  const [activeTab, setActiveTab] = useState<ResultTab>('draft');
  const [scope, setScope] = useState<ScopeMode>('full');
  const [showProtectionEditor, setShowProtectionEditor] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Monte Carlo state
  const [monteCarloStats, setMonteCarloStats] = useState<MonteCarloTeamStat[] | null>(null);
  const [monteCarloRuns, setMonteCarloRuns] = useState(0);

  const autoTimerRef = useRef<number | null>(null);

  // Sync localized fallback recipient into initial pre-lottery order and load persisted customizations
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<NbaTeamConfig>[];
        if (Array.isArray(parsed) && parsed.length === 30) {
          const base = createDefaultTeams();
          const hydrated = base.map((item, idx) => {
            const entry = parsed[idx];
            if (!entry) return item;
            const protection: PickProtection =
              entry.protection === 'top4' || entry.protection === 'top10' ? entry.protection : 'none';
            return {
              ...item,
              name: typeof entry.name === 'string' && entry.name.trim() ? entry.name : item.name,
              protection,
              conveyTo: typeof entry.conveyTo === 'string' ? entry.conveyTo : '',
            };
          });
          setTeams(hydrated);
          setDraftResults(buildPreLotteryOrder(hydrated, fallbackRecipient));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    setDraftResults((prev) =>
      hasSimulated ? prev : buildPreLotteryOrder(createDefaultTeams(), fallbackRecipient),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist custom team settings safely
  const persistTeams = (next: NbaTeamConfig[]) => {
    try {
      const compact = next.map((item) => ({
        name: item.name,
        protection: item.protection,
        conveyTo: item.conveyTo,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  };

  // Cleanup auto-reveal interval on unmount or stop
  useEffect(() => {
    if (!isAutoRevealing || !isRevealMode) {
      if (autoTimerRef.current !== null) {
        window.clearInterval(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      return;
    }

    const stepMs = prefersReducedMotion() ? 220 : AUTO_REVEAL_INTERVAL_MS;
    autoTimerRef.current = window.setInterval(() => {
      setRevealedFromPick((current) => {
        if (current <= 1) {
          setIsAutoRevealing(false);
          return 1;
        }
        return current - 1;
      });
    }, stepMs);

    return () => {
      if (autoTimerRef.current !== null) {
        window.clearInterval(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [isAutoRevealing, isRevealMode]);

  const stopAutoReveal = () => {
    setIsAutoRevealing(false);
    if (autoTimerRef.current !== null) {
      window.clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  const handleTeamChange = (
    seedIndex: number,
    patch: Partial<Pick<NbaTeamConfig, 'name' | 'protection' | 'conveyTo'>>,
  ) => {
    setTeams((prev) => {
      const next = prev.map((item, idx) => (idx === seedIndex ? { ...item, ...patch } : item));
      persistTeams(next);
      if (!hasSimulated) {
        setDraftResults(buildPreLotteryOrder(next, fallbackRecipient));
      }
      return next;
    });
  };

  const handleSimulateInstant = () => {
    stopAutoReveal();
    const results = simulateNbaDraft(teams, fallbackRecipient);
    setDraftResults(results);
    setHasSimulated(true);
    setIsRevealMode(false);
    setRevealedFromPick(1);
    setActiveTab('draft');
  };

  const handleStartDramaticReveal = () => {
    stopAutoReveal();
    const results = simulateNbaDraft(teams, fallbackRecipient);
    setDraftResults(results);
    setHasSimulated(true);
    setIsRevealMode(true);
    // Start with pick #14 revealed so user immediately sees first envelope and counts down to #1
    setRevealedFromPick(LOTTERY_TEAM_COUNT);
    setActiveTab('draft');
  };

  const handleRevealNext = () => {
    setRevealedFromPick((prev) => Math.max(1, prev - 1));
  };

  const handleRevealAll = () => {
    stopAutoReveal();
    setRevealedFromPick(1);
  };

  const handleRunMonteCarlo = (accumulate: boolean) => {
    stopAutoReveal();
    const nextRuns = accumulate && monteCarloRuns < MAX_MONTE_CARLO_RUNS ? monteCarloRuns : 0;
    const baseStats = accumulate && monteCarloRuns < MAX_MONTE_CARLO_RUNS ? monteCarloStats : null;
    const { stats, totalRuns } = runMonteCarloLottery(
      teams,
      MONTE_CARLO_BATCH,
      baseStats,
      nextRuns,
    );
    setMonteCarloStats(stats);
    setMonteCarloRuns(totalRuns);
    setActiveTab('monteCarlo');
  };

  const handleLoadTradeSample = () => {
    stopAutoReveal();
    const sample = createSampleProtectedTeams();
    setTeams(sample);
    persistTeams(sample);
    setShowProtectionEditor(true);
    setDraftResults(buildPreLotteryOrder(sample, fallbackRecipient));
    setHasSimulated(false);
    setIsRevealMode(false);
    setRevealedFromPick(1);
  };

  const handleResetDefaults = () => {
    stopAutoReveal();
    const fresh = createDefaultTeams();
    setTeams(fresh);
    persistTeams(fresh);
    setDraftResults(buildPreLotteryOrder(fresh, fallbackRecipient));
    setHasSimulated(false);
    setIsRevealMode(false);
    setRevealedFromPick(1);
    setMonteCarloStats(null);
    setMonteCarloRuns(0);
  };

  const visibleDraftRows = useMemo(() => {
    return scope === 'lottery' ? draftResults.slice(0, LOTTERY_TEAM_COUNT) : draftResults;
  }, [draftResults, scope]);

  const lotteryTeams = useMemo(() => teams.slice(0, LOTTERY_TEAM_COUNT), [teams]);

  const firstPickResult = useMemo(() => {
    if (!hasSimulated) return null;
    if (isRevealMode && revealedFromPick > 1) return null;
    return draftResults[0] ?? null;
  }, [draftResults, hasSimulated, isRevealMode, revealedFromPick]);

  const revealedCount = useMemo(() => {
    if (!isRevealMode) return LOTTERY_TEAM_COUNT;
    return Math.max(0, LOTTERY_TEAM_COUNT - revealedFromPick + 1);
  }, [isRevealMode, revealedFromPick]);

  const getProtectionStatusText = (row: DraftPickResult): string => {
    if (row.protection === 'top4') {
      return row.conveyed
        ? t('statusConveys', { recipient: row.ownerName })
        : t('statusTop4Kept');
    }
    if (row.protection === 'top10') {
      return row.conveyed
        ? t('statusConveys', { recipient: row.ownerName })
        : t('statusTop10Kept');
    }
    if (row.conveyed) {
      return t('statusUnprotectedConveys', { recipient: row.ownerName });
    }
    return t('statusOwnPick');
  };

  const formatDelta = (delta: number): string => {
    if (delta > 0) return `+${delta}`;
    if (delta < 0) return `${delta}`;
    return '0';
  };

  const buildMarkdownExport = (): string => {
    const header = `| ${t('colPick')} | ${t('colTeam')} | ${t('colOrigSeed')} | ${t('colMove')} | ${t('colOdds')} | ${t('colOwnership')} |`;
    const sep = '| --- | --- | --- | --- | --- | --- |';
    const rows = visibleDraftRows.map((row) => {
      const oddsText = row.isLottery ? `${row.firstPickOdds.toFixed(1)}%` : '—';
      const moveText = hasSimulated ? formatDelta(row.delta) : '—';
      const status = getProtectionStatusText(row);
      return `| #${row.pick} | ${row.teamName} (${row.code}) | #${row.originalSeed} | ${moveText} | ${oddsText} | ${status} |`;
    });
    return [header, sep, ...rows].join('\n');
  };

  const buildCsvExport = (): string => {
    const header = [
      t('colPick'),
      t('colTeam'),
      t('colOrigSeed'),
      t('colMove'),
      t('colOdds'),
      t('colOwnership'),
    ]
      .map(csvCell)
      .join(',');
    const rows = visibleDraftRows.map((row) => {
      const oddsText = row.isLottery ? `${row.firstPickOdds.toFixed(1)}%` : '';
      const moveText = hasSimulated ? formatDelta(row.delta) : '0';
      return [
        `#${row.pick}`,
        row.teamName,
        `#${row.originalSeed}`,
        moveText,
        oddsText,
        getProtectionStatusText(row),
      ]
        .map(csvCell)
        .join(',');
    });
    return [header, ...rows].join('\n');
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyText(buildMarkdownExport());
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleExportCsv = () => {
    downloadText('nba-draft-order.csv', buildCsvExport(), 'text/csv');
  };

  const handleExportMarkdown = () => {
    downloadText('nba-draft-order.md', buildMarkdownExport(), 'text/markdown');
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      {/* Primary action bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleSimulateInstant}
          className="btn btn-primary text-sm py-2.5 px-4"
        >
          {t('simulateButton')}
        </button>
        <button
          type="button"
          onClick={handleStartDramaticReveal}
          className="btn btn-secondary text-sm py-2.5 px-4"
        >
          {t('revealModeButton')}
        </button>
        <button
          type="button"
          onClick={() => handleRunMonteCarlo(false)}
          className="btn btn-secondary text-sm py-2.5 px-4"
        >
          {t('monteCarloButton')}
        </button>
      </div>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Left: Lottery Teams & Trade Protections */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('teamsHeading')}
              </h2>
              <p dir="auto" className="text-xs text-neutral-500 mt-0.5 break-words">
                {t('teamsSummary', { total: TOTAL_LOTTERY_COMBINATIONS })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleLoadTradeSample}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 px-2 py-1 rounded border border-primary-200 bg-primary-50/70"
              >
                {t('loadTradeSample')}
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="text-xs font-medium text-neutral-600 hover:text-neutral-900 px-2 py-1 rounded border border-neutral-200 bg-neutral-50"
              >
                {t('resetButton')}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
            <span dir="auto" className="text-xs font-medium text-neutral-700 break-words">
              {t('protectionToggleLabel')}
            </span>
            <button
              type="button"
              onClick={() => setShowProtectionEditor((v) => !v)}
              className="text-xs font-semibold text-primary-700 hover:text-primary-800 shrink-0"
            >
              {showProtectionEditor ? t('hideProtections') : t('editProtections')}
            </button>
          </div>

          <div className="space-y-2 max-h-[560px] overflow-y-auto pe-1">
            {lotteryTeams.map((team, idx) => (
              <div
                key={team.seed}
                className="rounded-lg border border-neutral-200 bg-white p-2.5 space-y-2 min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    dir="ltr"
                    className="inline-flex h-6 w-7 shrink-0 items-center justify-center rounded bg-neutral-100 text-xs font-bold text-neutral-700 tabular-nums"
                  >
                    #{team.seed}
                  </span>
                  <input
                    type="text"
                    value={team.name}
                    dir="auto"
                    aria-label={t('teamNameAria', { seed: team.seed })}
                    onChange={(e) => handleTeamChange(idx, { name: e.target.value })}
                    className="input-field py-1 px-2 text-sm min-w-0 flex-1"
                  />
                  <span
                    dir="ltr"
                    className="shrink-0 rounded bg-primary-50 px-1.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
                  >
                    {team.firstPickOdds.toFixed(1)}%
                  </span>
                </div>

                {(showProtectionEditor || team.protection !== 'none' || team.conveyTo.trim() !== '') && (
                  <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 pt-1 border-t border-neutral-100">
                    <select
                      aria-label={t('protectionAria', { seed: team.seed })}
                      value={team.protection}
                      onChange={(e) =>
                        handleTeamChange(idx, { protection: e.target.value as PickProtection })
                      }
                      className="input-field py-1 px-2 text-xs min-w-0"
                    >
                      <option value="none">{t('protectionNone')}</option>
                      <option value="top4">{t('protectionTop4')}</option>
                      <option value="top10">{t('protectionTop10')}</option>
                    </select>
                    <input
                      type="text"
                      value={team.conveyTo}
                      dir="auto"
                      placeholder={t('conveyToPlaceholder')}
                      aria-label={t('conveyToAria', { seed: team.seed })}
                      onChange={(e) => handleTeamChange(idx, { conveyTo: e.target.value })}
                      className="input-field py-1 px-2 text-xs min-w-0"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Results / Reveal / Monte Carlo */}
        <div className="lg:col-span-7 space-y-4 min-w-0" aria-live="polite">
          {/* Header + Tab Switch + Export */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {activeTab === 'draft' ? t('resultsTitle') : t('monteCarloTitle')}
              </h2>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('draft')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'draft'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabDraftOrder')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!monteCarloStats) {
                      handleRunMonteCarlo(false);
                    } else {
                      setActiveTab('monteCarlo');
                    }
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeTab === 'monteCarlo'
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabMonteCarlo')}
                </button>
              </div>
            </div>

            {activeTab === 'draft' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="btn btn-secondary text-xs py-1.5 px-2.5"
                >
                  {isCopied ? t('copied') : t('copyButton')}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn btn-secondary text-xs py-1.5 px-2.5"
                >
                  {t('exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="btn btn-secondary text-xs py-1.5 px-2.5"
                >
                  {t('exportMarkdown')}
                </button>
              </div>
            )}
          </div>

          {activeTab === 'draft' ? (
            <div className="space-y-4 min-w-0">
              {/* Dramatic Reveal Control Strip */}
              {isRevealMode && revealedFromPick > 1 && (
                <div className="rounded-xl border border-primary-200 bg-primary-50/70 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span dir="auto" className="text-sm font-semibold text-primary-950 break-words">
                      {t('revealProgress', { revealed: revealedCount, total: LOTTERY_TEAM_COUNT })}
                    </span>
                    <span dir="ltr" className="text-xs font-mono font-semibold text-primary-800">
                      #{revealedFromPick - 1} → #1
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRevealNext}
                      className="btn btn-primary text-xs py-1.5 px-3"
                    >
                      {t('revealNextButton', { pick: revealedFromPick - 1 })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAutoRevealing((v) => !v)}
                      className="btn btn-secondary text-xs py-1.5 px-3"
                    >
                      {isAutoRevealing ? t('pauseAutoReveal') : t('startAutoReveal')}
                    </button>
                    <button
                      type="button"
                      onClick={handleRevealAll}
                      className="btn btn-secondary text-xs py-1.5 px-3"
                    >
                      {t('revealAllButton')}
                    </button>
                  </div>
                </div>
              )}

              {/* #1 Overall Pick Spotlight */}
              {firstPickResult && (
                <div className="rounded-xl border border-primary-200 bg-gradient-to-br from-primary-50 to-white p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      dir="auto"
                      className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                    >
                      {t('firstPickBadge')}
                    </span>
                    <span
                      dir="ltr"
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        firstPickResult.delta > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {t('seedLabel', { seed: firstPickResult.originalSeed })} ·{' '}
                      {formatDelta(firstPickResult.delta)}
                    </span>
                  </div>
                  <p dir="auto" className="text-xl font-bold text-neutral-900 break-words">
                    {firstPickResult.teamName}
                  </p>
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {t('firstPickMeta', {
                      combos: firstPickResult.combinations,
                      odds: firstPickResult.firstPickOdds.toFixed(1),
                    })}
                    {firstPickResult.conveyed
                      ? ` · ${getProtectionStatusText(firstPickResult)}`
                      : ''}
                  </p>
                </div>
              )}

              {/* Scope switcher & Pre-lottery banner */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p dir="auto" className="text-xs text-neutral-600 break-words">
                  {hasSimulated ? t('simulatedStatus') : t('preLotteryStatus')}
                </p>
                <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setScope('lottery')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      scope === 'lottery'
                        ? 'bg-white text-neutral-900 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t('scopeLottery')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('full')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      scope === 'full'
                        ? 'bg-white text-neutral-900 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t('scopeFullRound')}
                  </button>
                </div>
              </div>

              {/* Draft Order Table */}
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th
                        scope="col"
                        className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        {t('colPick')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 py-2 text-start font-semibold text-neutral-700"
                      >
                        {t('colTeam')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        {t('colMove')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        {t('colOdds')}
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 py-2 text-start font-semibold text-neutral-700"
                      >
                        {t('colOwnership')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {visibleDraftRows.map((row) => {
                      const isHiddenEnvelope =
                        isRevealMode && row.isLottery && row.pick < revealedFromPick;

                      return (
                        <tr
                          key={row.pick}
                          className={
                            row.pick <= 4 && hasSimulated && !isHiddenEnvelope
                              ? 'bg-primary-50/40'
                              : row.pick === LOTTERY_TEAM_COUNT + 1
                                ? 'border-t-2 border-neutral-300'
                                : undefined
                          }
                        >
                          <th
                            scope="row"
                            dir="ltr"
                            className="px-2.5 py-2 text-start font-bold text-neutral-900 tabular-nums whitespace-nowrap"
                          >
                            #{row.pick}
                          </th>

                          <td dir="auto" className="px-2.5 py-2 text-start break-words">
                            {isHiddenEnvelope ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 italic">
                                {t('sealedEnvelope', { pick: row.pick })}
                              </span>
                            ) : (
                              <div className="min-w-0">
                                <span className="font-medium text-neutral-900 break-words">
                                  {row.teamName}
                                </span>
                                <span
                                  dir="ltr"
                                  className="ms-1.5 text-xs text-neutral-500 tabular-nums"
                                >
                                  ({t('seedShort', { seed: row.originalSeed })})
                                </span>
                              </div>
                            )}
                          </td>

                          <td dir="ltr" className="px-2.5 py-2 text-start whitespace-nowrap tabular-nums">
                            {isHiddenEnvelope || !hasSimulated ? (
                              <span className="text-xs text-neutral-400">—</span>
                            ) : row.delta > 0 ? (
                              <span className="inline-flex rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">
                                +{row.delta}
                              </span>
                            ) : row.delta < 0 ? (
                              <span className="inline-flex rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
                                {row.delta}
                              </span>
                            ) : (
                              <span className="text-xs text-neutral-500">0</span>
                            )}
                          </td>

                          <td
                            dir="ltr"
                            className="px-2.5 py-2 text-start text-xs text-neutral-600 tabular-nums whitespace-nowrap"
                          >
                            {isHiddenEnvelope
                              ? '—'
                              : row.isLottery
                                ? `${row.firstPickOdds.toFixed(1)}%`
                                : '—'}
                          </td>

                          <td dir="auto" className="px-2.5 py-2 text-start text-xs break-words">
                            {isHiddenEnvelope ? (
                              <span className="text-neutral-400">—</span>
                            ) : row.conveyed ? (
                              <span className="inline-flex rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 font-medium text-rose-800">
                                {getProtectionStatusText(row)}
                              </span>
                            ) : row.protection !== 'none' ? (
                              <span className="inline-flex rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 font-medium text-emerald-800">
                                {getProtectionStatusText(row)}
                              </span>
                            ) : (
                              <span className="text-neutral-500">{t('statusOwnPick')}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Monte Carlo 1,000x Panel */
            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                  {t('monteCarloSummary', { runs: monteCarloRuns.toLocaleString() })}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={monteCarloRuns >= MAX_MONTE_CARLO_RUNS}
                    onClick={() => handleRunMonteCarlo(true)}
                    className="btn btn-primary text-xs py-1.5 px-3 disabled:opacity-50"
                  >
                    {t('addThousandRuns')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunMonteCarlo(false)}
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    {t('rerunThousand')}
                  </button>
                </div>
              </div>

              {monteCarloStats && (
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th
                          scope="col"
                          className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('mcColTeam')}
                        </th>
                        <th
                          scope="col"
                          className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('mcColCombos')}
                        </th>
                        <th
                          scope="col"
                          className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('mcColFirstObserved')}
                        </th>
                        <th
                          scope="col"
                          className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('mcColTop4Observed')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {monteCarloStats.map((stat) => (
                        <tr key={stat.seed}>
                          <th
                            scope="row"
                            dir="auto"
                            className="px-2.5 py-2 text-start font-medium text-neutral-900 break-words"
                          >
                            <span dir="ltr" className="me-1.5 text-xs font-bold text-neutral-500">
                              #{stat.seed}
                            </span>
                            {stat.teamName}
                          </th>
                          <td
                            dir="ltr"
                            className="px-2.5 py-2 text-start text-xs text-neutral-600 tabular-nums whitespace-nowrap"
                          >
                            {stat.combinations}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums">
                            <div className="text-xs font-semibold text-primary-700 whitespace-nowrap">
                              {stat.observedFirstPct.toFixed(1)}%{' '}
                              <span className="font-normal text-neutral-500">
                                ({t('mcOfficialShort', { pct: stat.officialFirstPct.toFixed(1) })})
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-24 rounded-full bg-neutral-100 overflow-hidden">
                              <div
                                className="h-full bg-primary-600"
                                style={{ width: `${Math.min(100, stat.observedFirstPct * 4)}%` }}
                              />
                            </div>
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums">
                            <div className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                              {stat.observedTop4Pct.toFixed(1)}%{' '}
                              <span className="font-normal text-neutral-500">
                                ({t('mcOfficialShort', { pct: stat.officialTop4Pct.toFixed(1) })})
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-24 rounded-full bg-neutral-100 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500"
                                style={{ width: `${Math.min(100, stat.observedTop4Pct)}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
