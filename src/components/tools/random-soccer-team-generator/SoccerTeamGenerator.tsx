'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  CLUB_LEAGUE_KEYS,
  SOCCER_LEAGUE_KEYS,
  TOTAL_CLUB_TEAMS,
  TOTAL_NATIONAL_TEAMS,
  TOTAL_SOCCER_TEAMS,
  countMaxSameTierMatchups,
  drawSoccerMatchups,
  filterSoccerTeams,
  formatTierStars,
  shieldTextColor,
  type SoccerLeagueKey,
  type SoccerMatchup,
  type SoccerTeam,
  type TierFilter,
} from '@/data/soccerTeams';

type DrawMode = 'pick' | 'matchup';

interface HistoryEntry {
  id: number;
  mode: DrawMode;
  teams?: SoccerTeam[];
  matchups?: SoccerMatchup[];
}

const HISTORY_LIMIT = 10;
const SPIN_DURATION_MS = 750;
const SPIN_TICK_MS = 75;
const MAX_PICK_COUNT = 8;
const MAX_MATCHUP_COUNT = 4;

const TIER_FILTERS: readonly TierFilter[] = ['all', 'tier5', 'tier45Plus', 'tier4Minus'] as const;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function TeamShield({ team, size = 'lg' }: { team: SoccerTeam; size?: 'lg' | 'sm' }) {
  const ink = shieldTextColor(team.primaryColor);
  const dim = size === 'lg' ? 'w-12 h-14' : 'w-7 h-8';
  const fontSize = team.abbr.length > 3 ? (size === 'lg' ? 10 : 9) : size === 'lg' ? 13 : 11;

  return (
    <svg viewBox="0 0 48 56" aria-hidden="true" className={`${dim} shrink-0 drop-shadow-sm`}>
      <path
        d="M24 2 L44 9 V27 C44 40 34.5 49.5 24 54 C13.5 49.5 4 40 4 27 V9 Z"
        fill={team.primaryColor}
        stroke={team.secondaryColor}
        strokeWidth="3"
      />
      <path
        d="M24 5.5 L40.5 11.3 V19 L7.5 19 V11.3 Z"
        fill={team.secondaryColor}
        fillOpacity="0.24"
      />
      <text
        x="24"
        y="33"
        textAnchor="middle"
        fill={ink}
        fontSize={fontSize}
        fontWeight="800"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        letterSpacing="0.4"
      >
        {team.abbr}
      </text>
    </svg>
  );
}

export function SoccerTeamGenerator() {
  const t = useTranslations('tools.soccerTeamGenerator.ui');

  const [mode, setMode] = useState<DrawMode>('pick');
  // Empty array means all 7 pools (140 teams)
  const [selectedLeagues, setSelectedLeagues] = useState<SoccerLeagueKey[]>([]);
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [pickCount, setPickCount] = useState(1);
  const [matchupCount, setMatchupCount] = useState(1);
  const [sameTierOnly, setSameTierOnly] = useState(true);
  const [noRepeat, setNoRepeat] = useState(false);

  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [pickedTeams, setPickedTeams] = useState<SoccerTeam[] | null>(null);
  const [matchups, setMatchups] = useState<SoccerMatchup[] | null>(null);
  const [spinTeams, setSpinTeams] = useState<SoccerTeam[] | null>(null);
  const [spinMatchups, setSpinMatchups] = useState<SoccerMatchup[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const historyIdRef = useRef(0);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      window.clearInterval(timers.interval);
      window.clearTimeout(timers.timeout);
    };
  }, []);

  const leagueLabel = (key: SoccerLeagueKey) => t(`leagues.${key}`);
  const tierFilterLabel = (key: TierFilter) => t(`tierFilters.${key}`);

  const pool = useMemo(
    () => filterSoccerTeams(selectedLeagues, tierFilter),
    [selectedLeagues, tierFilter]
  );

  const available = useMemo(
    () => (noRepeat ? pool.filter((team) => !usedIds.includes(team.id)) : pool),
    [pool, noRepeat, usedIds]
  );

  const isAllScope = selectedLeagues.length === 0;
  const isClubsOnlyScope =
    selectedLeagues.length === CLUB_LEAGUE_KEYS.length &&
    CLUB_LEAGUE_KEYS.every((k) => selectedLeagues.includes(k));
  const isNationalOnlyScope =
    selectedLeagues.length === 1 && selectedLeagues[0] === 'nationalTeams';

  const maxPickCount = Math.max(1, Math.min(MAX_PICK_COUNT, pool.length));
  const effectivePickCount = Math.min(pickCount, maxPickCount);

  const maxMatchupsInPool = useMemo(() => {
    const rawMax = sameTierOnly
      ? countMaxSameTierMatchups(available)
      : Math.floor(available.length / 2);
    return Math.min(MAX_MATCHUP_COUNT, rawMax);
  }, [available, sameTierOnly]);

  const effectiveMatchupCount = Math.max(1, Math.min(matchupCount, Math.max(1, maxMatchupsInPool)));
  const isSpinning = spinTeams !== null || spinMatchups !== null;

  const chipClass = (isActive: boolean) =>
    `max-w-full break-words px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white font-medium'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  const applyScopePreset = (preset: 'all' | 'clubs' | 'national') => {
    if (preset === 'all') setSelectedLeagues([]);
    else if (preset === 'clubs') setSelectedLeagues([...CLUB_LEAGUE_KEYS]);
    else setSelectedLeagues(['nationalTeams']);
    setError(null);
  };

  const toggleLeague = (key: SoccerLeagueKey) => {
    setSelectedLeagues((current) => {
      const next = current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key];
      return next.length === SOCCER_LEAGUE_KEYS.length ? [] : next;
    });
    setError(null);
  };

  const toggleLock = (teamId: string) => {
    setLockedIds((current) =>
      current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId]
    );
  };

  const handleModeChange = (nextMode: DrawMode) => {
    setMode(nextMode);
    setError(null);
    if (nextMode === 'matchup') {
      setLockedIds([]);
    }
  };

  const finishPick = (picks: SoccerTeam[], freshlyDrawnIds: string[]) => {
    setSpinTeams(null);
    setPickedTeams(picks);
    setMatchups(null);
    historyIdRef.current += 1;
    const entry: HistoryEntry = { id: historyIdRef.current, mode: 'pick', teams: picks };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_LIMIT));
    if (noRepeat && freshlyDrawnIds.length > 0) {
      setUsedIds((current) => [...current, ...freshlyDrawnIds]);
    }
  };

  const finishMatchup = (pairs: SoccerMatchup[]) => {
    setSpinMatchups(null);
    setMatchups(pairs);
    setPickedTeams(null);
    historyIdRef.current += 1;
    const entry: HistoryEntry = { id: historyIdRef.current, mode: 'matchup', matchups: pairs };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_LIMIT));
    if (noRepeat) {
      const drawnIds = pairs.flatMap((pair) => [pair.home.id, pair.away.id]);
      setUsedIds((current) => [...current, ...drawnIds]);
    }
  };

  const handleGenerate = () => {
    if (isSpinning) return;
    if (pool.length === 0) {
      setError(t('errorEmptyPool'));
      return;
    }

    if (mode === 'pick') {
      const keptLocked =
        pickedTeams && lockedIds.length > 0
          ? pickedTeams.filter((team) => lockedIds.includes(team.id)).slice(0, effectivePickCount)
          : [];
      const keptIdSet = new Set(keptLocked.map((team) => team.id));
      const slotsNeeded = effectivePickCount - keptLocked.length;

      const candidatePool = available.filter((team) => !keptIdSet.has(team.id));
      if (slotsNeeded > 0 && candidatePool.length === 0) {
        setError(noRepeat ? t('errorAllPicked') : t('errorEmptyPool'));
        return;
      }

      setError(null);
      const freshPicks = slotsNeeded > 0 ? shuffle(candidatePool).slice(0, slotsNeeded) : [];
      const finalPicks = [...keptLocked, ...freshPicks];
      const freshIds = freshPicks.map((team) => team.id);

      if (prefersReducedMotion() || slotsNeeded === 0) {
        finishPick(finalPicks, freshIds);
        return;
      }

      const randomFrame = () => [
        ...keptLocked,
        ...Array.from(
          { length: freshPicks.length },
          () => candidatePool[randomInt(candidatePool.length)]
        ),
      ];
      setSpinTeams(randomFrame());
      timersRef.current.interval = window.setInterval(
        () => setSpinTeams(randomFrame()),
        SPIN_TICK_MS
      );
      timersRef.current.timeout = window.setTimeout(() => {
        window.clearInterval(timersRef.current.interval);
        finishPick(finalPicks, freshIds);
      }, SPIN_DURATION_MS);
      return;
    }

    // Matchup mode
    if (available.length < 2) {
      setError(noRepeat && pool.length >= 2 ? t('errorAllPicked') : t('errorNotEnoughForMatchup'));
      return;
    }
    if (sameTierOnly && countMaxSameTierMatchups(available) < 1) {
      setError(t('errorNoSameTierPair'));
      return;
    }

    const pairs = drawSoccerMatchups(available, effectiveMatchupCount, sameTierOnly);
    if (pairs.length === 0) {
      setError(sameTierOnly ? t('errorNoSameTierPair') : t('errorNotEnoughForMatchup'));
      return;
    }

    setError(null);
    if (prefersReducedMotion()) {
      finishMatchup(pairs);
      return;
    }

    const randomMatchupFrame = (): SoccerMatchup[] =>
      Array.from({ length: pairs.length }, () => {
        const home = available[randomInt(available.length)];
        const away = available[randomInt(available.length)];
        return { home, away, sameTier: home.tier === away.tier };
      });

    setSpinMatchups(randomMatchupFrame());
    timersRef.current.interval = window.setInterval(
      () => setSpinMatchups(randomMatchupFrame()),
      SPIN_TICK_MS
    );
    timersRef.current.timeout = window.setTimeout(() => {
      window.clearInterval(timersRef.current.interval);
      finishMatchup(pairs);
    }, SPIN_DURATION_MS);
  };

  const handleResetPool = () => {
    setUsedIds([]);
    setError(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const toPlainText = (): string => {
    if (mode === 'matchup' && matchups && matchups.length > 0) {
      return matchups
        .map(
          (pair, idx) =>
            `${t('matchupLabel', { index: idx + 1 })}: ${pair.home.name} (${formatTierStars(pair.home.tier)}, ${leagueLabel(pair.home.league)}) vs ${pair.away.name} (${formatTierStars(pair.away.tier)}, ${leagueLabel(pair.away.league)})`
        )
        .join('\n');
    }
    if (pickedTeams && pickedTeams.length > 0) {
      return pickedTeams
        .map(
          (team, idx) =>
            `${idx + 1}. ${team.name} (${team.abbr}) — ${leagueLabel(team.league)} · ${formatTierStars(team.tier)}`
        )
        .join('\n');
    }
    return '';
  };

  const toCsv = (): string => {
    if (mode === 'matchup' && matchups && matchups.length > 0) {
      const header = [
        t('csvMatchup'),
        t('csvHomeTeam'),
        t('csvHomeLeague'),
        t('csvHomeTier'),
        t('csvAwayTeam'),
        t('csvAwayLeague'),
        t('csvAwayTier'),
      ];
      const rows = matchups.map((pair, idx) => [
        String(idx + 1),
        pair.home.name,
        leagueLabel(pair.home.league),
        formatTierStars(pair.home.tier),
        pair.away.name,
        leagueLabel(pair.away.league),
        formatTierStars(pair.away.tier),
      ]);
      return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    }

    const header = ['#', t('csvTeam'), t('csvAbbr'), t('csvLeague'), t('csvTier'), t('csvCountry')];
    const rows = (pickedTeams ?? []).map((team, idx) => [
      String(idx + 1),
      team.name,
      team.abbr,
      leagueLabel(team.league),
      formatTierStars(team.tier),
      team.countryCode,
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const shownTeams = spinTeams ?? (mode === 'pick' ? pickedTeams : null);
  const shownMatchups = spinMatchups ?? (mode === 'matchup' ? matchups : null);
  const hasExportableResult =
    !isSpinning &&
    ((mode === 'pick' && pickedTeams && pickedTeams.length > 0) ||
      (mode === 'matchup' && matchups && matchups.length > 0));

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 设置面板 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <OptionToggle<DrawMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'pick', label: t('modePick') },
              { value: 'matchup', label: t('modeMatchup') },
            ]}
          />

          {/* 快捷范围：全部 140 / 仅俱乐部 108 / 仅国家队 32 */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('scopeLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isAllScope}
                onClick={() => applyScopePreset('all')}
                className={chipClass(isAllScope)}
              >
                {t('scopeAll', { count: TOTAL_SOCCER_TEAMS })}
              </button>
              <button
                type="button"
                aria-pressed={isClubsOnlyScope}
                onClick={() => applyScopePreset('clubs')}
                className={chipClass(isClubsOnlyScope)}
              >
                {t('scopeClubs', { count: TOTAL_CLUB_TEAMS })}
              </button>
              <button
                type="button"
                aria-pressed={isNationalOnlyScope}
                onClick={() => applyScopePreset('national')}
                className={chipClass(isNationalOnlyScope)}
              >
                {t('scopeNational', { count: TOTAL_NATIONAL_TEAMS })}
              </button>
            </div>
          </fieldset>

          {/* 7 大联赛 / 国家队多选芯片 */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('leagueLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {SOCCER_LEAGUE_KEYS.map((key) => {
                const isActive = selectedLeagues.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleLeague(key)}
                    className={chipClass(isActive)}
                  >
                    {leagueLabel(key)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 星级实力筛选 */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('tierLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {TIER_FILTERS.map((key) => {
                const isActive = tierFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setTierFilter(key);
                      setError(null);
                    }}
                    className={chipClass(isActive)}
                  >
                    {tierFilterLabel(key)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <p dir="auto" className="text-sm text-neutral-600 break-words">
            {t('poolCount', { count: pool.length })}
          </p>

          {/* 抽取数量 / 对阵组数 */}
          {mode === 'pick' ? (
            <NumberStepper
              label={t('countLabel')}
              value={effectivePickCount}
              onChange={setPickCount}
              min={1}
              max={maxPickCount}
              hint={t('countHint')}
            />
          ) : (
            <div className="space-y-4">
              <NumberStepper
                label={t('matchupCountLabel')}
                value={effectiveMatchupCount}
                onChange={setMatchupCount}
                min={1}
                max={Math.max(1, maxMatchupsInPool)}
                hint={t('matchupCountHint')}
              />
              <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameTierOnly}
                  onChange={(event) => {
                    setSameTierOnly(event.target.checked);
                    setError(null);
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto" className="break-words">
                  {t('sameTierLabel')}
                </span>
              </label>
            </div>
          )}

          {/* 无放回连续抽取开关 */}
          <div className="space-y-2">
            <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(event) => {
                  setNoRepeat(event.target.checked);
                  setUsedIds([]);
                  setError(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto" className="break-words">
                {t('noRepeatLabel')}
              </span>
            </label>
            {noRepeat && (
              <div className="flex flex-wrap items-center gap-3 ps-6 text-sm text-neutral-500">
                <span dir="auto">{t('remaining', { count: available.length })}</span>
                {usedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetPool}
                    className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {t('resetButton')}
                  </button>
                )}
              </div>
            )}
          </div>

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSpinning}
              className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
            >
              {isSpinning
                ? t('spinning')
                : mode === 'matchup'
                  ? matchups
                    ? t('againMatchupButton')
                    : t('generateMatchupButton')
                  : pickedTeams
                    ? t('againButton')
                    : t('generateButton')}
            </button>
            {mode === 'pick' && lockedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setLockedIds([])}
                className="btn btn-secondary text-sm py-2 px-3"
              >
                {t('unlockAllButton', { count: lockedIds.length })}
              </button>
            )}
          </div>
        </div>

        {/* 结果展示区 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {mode === 'matchup' ? t('matchupsTitle') : t('resultsTitle')}
            </h2>
            {hasExportableResult && (
              <ResultToolbar
                getText={toPlainText}
                getCsv={toCsv}
                fileName={mode === 'matchup' ? 'random_soccer_matchups' : 'random_soccer_teams'}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[260px] bg-neutral-50 rounded-xl p-3 sm:p-4 min-w-0"
            aria-live="polite"
            aria-busy={isSpinning}
          >
            {mode === 'pick' && shownTeams ? (
              <ol className={`grid gap-3 ${shownTeams.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {shownTeams.map((team, index) => {
                  const isLocked = lockedIds.includes(team.id);
                  return (
                    <li
                      key={isSpinning ? `spin-${index}` : `${team.id}-${index}`}
                      className={`bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border transition-colors flex items-center gap-3.5 min-w-0 ${
                        isLocked ? 'border-primary-300 ring-1 ring-primary-200' : 'border-neutral-100'
                      } ${isSpinning ? 'opacity-70' : 'motion-safe:animate-fade-in'} ${
                        shownTeams.length === 1 ? 'sm:p-5' : ''
                      }`}
                    >
                      <TeamShield team={team} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            dir="ltr"
                            className="inline-flex items-center rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-xs font-semibold text-amber-800 tabular-nums"
                          >
                            {formatTierStars(team.tier)}
                          </span>
                          {!isSpinning && (
                            <button
                              type="button"
                              aria-pressed={isLocked}
                              onClick={() => toggleLock(team.id)}
                              className={`text-xs px-2 py-0.5 rounded-md border transition-colors ${
                                isLocked
                                  ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
                                  : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              {isLocked ? t('lockedTag') : t('lockButton')}
                            </button>
                          )}
                        </div>
                        <p
                          dir="auto"
                          className={`mt-1 font-semibold text-neutral-900 break-words ${
                            shownTeams.length === 1 ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                          }`}
                        >
                          {team.name}
                        </p>
                        <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                          {leagueLabel(team.league)} ·{' '}
                          <span dir="ltr" className="font-mono">
                            {team.countryCode}
                          </span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : mode === 'matchup' && shownMatchups ? (
              <ol className="space-y-3">
                {shownMatchups.map((pair, idx) => (
                  <li
                    key={
                      isSpinning
                        ? `spin-m-${idx}`
                        : `${pair.home.id}-${pair.away.id}-${idx}`
                    }
                    className={`bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-neutral-100 space-y-3 min-w-0 ${
                      isSpinning ? 'opacity-70' : 'motion-safe:animate-fade-in'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span dir="auto" className="font-semibold text-primary-700">
                        {t('matchupLabel', { index: idx + 1 })}
                      </span>
                      {pair.sameTier && (
                        <span
                          dir="auto"
                          className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-medium text-emerald-700"
                        >
                          {t('balancedTierBadge', { tier: formatTierStars(pair.home.tier) })}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 min-w-0">
                      {/* Home / Player 1 */}
                      <div className="flex items-center gap-3 rounded-lg bg-neutral-50 p-2.5 min-w-0">
                        <TeamShield team={pair.home} />
                        <div className="min-w-0 flex-1">
                          <p dir="auto" className="text-xs text-neutral-500">
                            {t('playerLabel', { number: 1 })}
                          </p>
                          <p dir="auto" className="font-semibold text-neutral-900 text-sm sm:text-base break-words">
                            {pair.home.name}
                          </p>
                          <p className="text-xs text-neutral-500 flex flex-wrap items-center gap-1.5">
                            <span dir="auto">{leagueLabel(pair.home.league)}</span>
                            <span
                              dir="ltr"
                              className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800 tabular-nums"
                            >
                              {formatTierStars(pair.home.tier)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div
                        dir="ltr"
                        className="text-center font-bold text-xs tracking-wider text-neutral-400 uppercase px-1"
                      >
                        VS
                      </div>

                      {/* Away / Player 2 */}
                      <div className="flex items-center gap-3 rounded-lg bg-neutral-50 p-2.5 min-w-0">
                        <TeamShield team={pair.away} />
                        <div className="min-w-0 flex-1">
                          <p dir="auto" className="text-xs text-neutral-500">
                            {t('playerLabel', { number: 2 })}
                          </p>
                          <p dir="auto" className="font-semibold text-neutral-900 text-sm sm:text-base break-words">
                            {pair.away.name}
                          </p>
                          <p className="text-xs text-neutral-500 flex flex-wrap items-center gap-1.5">
                            <span dir="auto">{leagueLabel(pair.away.league)}</span>
                            <span
                              dir="ltr"
                              className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800 tabular-nums"
                            >
                              {formatTierStars(pair.away.tier)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="h-[228px] flex items-center justify-center text-center text-sm text-neutral-400 px-3">
                <span dir="auto">{mode === 'matchup' ? t('emptyMatchup') : t('empty')}</span>
              </div>
            )}
          </div>

          {/* 抽取历史记录 */}
          {history.length > 0 && (
            <div className="space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-medium text-neutral-700">
                  {t('historyTitle')}
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-sm text-neutral-500 hover:text-red-600"
                >
                  {t('clearHistory')}
                </button>
              </div>
              <ol className="space-y-2">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0"
                  >
                    {entry.mode === 'pick' && entry.teams
                      ? entry.teams.map((team) => (
                          <span
                            key={team.id}
                            title={team.name}
                            className="inline-flex items-center gap-1.5 text-sm text-neutral-700 min-w-0"
                          >
                            <TeamShield team={team} size="sm" />
                            <span dir="auto" className="truncate max-w-[140px]">
                              {team.name}
                            </span>
                          </span>
                        ))
                      : entry.matchups?.map((pair, idx) => (
                          <span
                            key={`${pair.home.id}-${pair.away.id}-${idx}`}
                            className="inline-flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-neutral-700 rounded-md bg-neutral-50 px-2 py-1"
                          >
                            <TeamShield team={pair.home} size="sm" />
                            <span dir="auto" className="font-medium">
                              {pair.home.abbr}
                            </span>
                            <span dir="ltr" className="text-neutral-400 font-semibold">
                              vs
                            </span>
                            <TeamShield team={pair.away} size="sm" />
                            <span dir="auto" className="font-medium">
                              {pair.away.abbr}
                            </span>
                          </span>
                        ))}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
