'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  NHL_DIVISIONS,
  TOTAL_CANADA_TEAMS,
  TOTAL_EASTERN_TEAMS,
  TOTAL_NHL_TEAMS,
  TOTAL_ORIGINAL_SIX,
  TOTAL_US_TEAMS,
  TOTAL_WESTERN_TEAMS,
  countMaxNhlMatchups,
  crestTextColor,
  drawNhlMatchups,
  filterNhlTeams,
  type NhlConference,
  type NhlDivision,
  type NhlMatchup,
  type NhlMatchupRule,
  type NhlScopePreset,
  type NhlTeam,
} from './nhlTeams';

type DrawMode = 'single' | 'matchup' | 'batch';

interface HistoryEntry {
  id: number;
  mode: DrawMode;
  teams?: NhlTeam[];
  matchups?: NhlMatchup[];
}

const HISTORY_LIMIT = 10;
const SPIN_DURATION_MS = 720;
const SPIN_TICK_MS = 75;
const MAX_BATCH_COUNT = 16;
const MAX_MATCHUP_COUNT = 8;

const MATCHUP_RULES: readonly NhlMatchupRule[] = ['any', 'crossConference', 'sameDivision'] as const;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 几何冰球盾徽：仅用主副球衣配色与三字母缩写，不含任何版权商标图 */
function TeamCrest({ team, size = 'lg' }: { team: NhlTeam; size?: 'lg' | 'md' | 'sm' }) {
  const ink = crestTextColor(team.primaryColor);
  const dim =
    size === 'lg' ? 'w-14 h-16' : size === 'md' ? 'w-11 h-12' : 'w-7 h-8';
  const fontSize = size === 'lg' ? 13 : size === 'md' ? 12 : 11;

  return (
    <svg viewBox="0 0 48 56" aria-hidden="true" className={`${dim} shrink-0 drop-shadow-sm`}>
      <path
        d="M24 2 L44 9 V27 C44 40 34.5 49.5 24 54 C13.5 49.5 4 40 4 27 V9 Z"
        fill={team.primaryColor}
        stroke={team.secondaryColor}
        strokeWidth="3"
      />
      <path
        d="M6.5 14 H41.5 V20 H6.5 Z"
        fill={team.secondaryColor}
        fillOpacity="0.28"
      />
      <path
        d="M8 38 H40 V42 C36 46 30.5 49.5 24 52 C17.5 49.5 12 46 8 42 Z"
        fill={team.secondaryColor}
        fillOpacity="0.22"
      />
      <text
        x="24"
        y="34"
        textAnchor="middle"
        fill={ink}
        fontSize={fontSize}
        fontWeight="800"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        letterSpacing="0.5"
      >
        {team.abbr}
      </text>
    </svg>
  );
}

/** 球队卡片顶部的双色球衣色带 */
function JerseyAccentBar({ team }: { team: NhlTeam }) {
  return (
    <div aria-hidden="true" className="h-1.5 w-full flex overflow-hidden rounded-t-xl">
      <span className="flex-[3]" style={{ backgroundColor: team.primaryColor }} />
      <span className="flex-1" style={{ backgroundColor: team.secondaryColor }} />
    </div>
  );
}

export function RandomNhlTeamGenerator() {
  const t = useTranslations('tools.randomNhlTeamGenerator.ui');

  const [mode, setMode] = useState<DrawMode>('single');
  const [scope, setScope] = useState<NhlScopePreset>('all');
  const [selectedDivisions, setSelectedDivisions] = useState<NhlDivision[]>([]);
  const [batchCount, setBatchCount] = useState(4);
  const [matchupCount, setMatchupCount] = useState(1);
  const [matchupRule, setMatchupRule] = useState<NhlMatchupRule>('any');
  const [noRepeat, setNoRepeat] = useState(false);

  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [pickedTeams, setPickedTeams] = useState<NhlTeam[] | null>(null);
  const [matchups, setMatchups] = useState<NhlMatchup[] | null>(null);
  const [spinTeams, setSpinTeams] = useState<NhlTeam[] | null>(null);
  const [spinMatchups, setSpinMatchups] = useState<NhlMatchup[] | null>(null);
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

  const conferenceLabel = (conf: NhlConference) => t(`conferences.${conf}`);
  const divisionLabel = (div: NhlDivision) => t(`divisions.${div}`);
  const countryLabel = (country: 'US' | 'CA') => t(`countries.${country}`);

  const pool = useMemo(
    () => filterNhlTeams(scope, selectedDivisions),
    [scope, selectedDivisions]
  );

  const available = useMemo(
    () => (noRepeat ? pool.filter((team) => !usedIds.includes(team.id)) : pool),
    [pool, noRepeat, usedIds]
  );

  const maxBatchCount = Math.max(1, Math.min(MAX_BATCH_COUNT, pool.length));
  const effectiveBatchCount = Math.min(batchCount, maxBatchCount);

  const maxMatchupsInPool = useMemo(
    () => Math.min(MAX_MATCHUP_COUNT, countMaxNhlMatchups(available, matchupRule)),
    [available, matchupRule]
  );
  const effectiveMatchupCount = Math.max(
    1,
    Math.min(matchupCount, Math.max(1, maxMatchupsInPool))
  );

  const isSpinning = spinTeams !== null || spinMatchups !== null;

  const chipClass = (isActive: boolean) =>
    `max-w-full break-words px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white font-medium'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  const handleScopeSelect = (nextScope: NhlScopePreset) => {
    setScope(nextScope);
    if (nextScope === 'eastern') {
      setSelectedDivisions((prev) =>
        prev.filter((d) => d === 'Atlantic' || d === 'Metropolitan')
      );
    } else if (nextScope === 'western') {
      setSelectedDivisions((prev) =>
        prev.filter((d) => d === 'Central' || d === 'Pacific')
      );
    } else if (nextScope === 'all') {
      setSelectedDivisions([]);
    }
    setError(null);
  };

  const toggleDivision = (div: NhlDivision) => {
    const isEastDiv = div === 'Atlantic' || div === 'Metropolitan';
    if (scope === 'eastern' && !isEastDiv) {
      setScope('all');
    } else if (scope === 'western' && isEastDiv) {
      setScope('all');
    }
    setSelectedDivisions((current) => {
      const next = current.includes(div)
        ? current.filter((d) => d !== div)
        : [...current, div];
      return next.length === NHL_DIVISIONS.length ? [] : next;
    });
    setError(null);
  };

  const handleModeChange = (nextMode: DrawMode) => {
    setMode(nextMode);
    setError(null);
    if (nextMode !== 'batch') {
      setLockedIds([]);
    }
  };

  const toggleLock = (teamId: string) => {
    setLockedIds((current) =>
      current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId]
    );
  };

  const finishPick = (
    picks: NhlTeam[],
    freshlyDrawnIds: string[],
    targetMode: 'single' | 'batch'
  ) => {
    setSpinTeams(null);
    setPickedTeams(picks);
    setMatchups(null);
    historyIdRef.current += 1;
    const entry: HistoryEntry = { id: historyIdRef.current, mode: targetMode, teams: picks };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_LIMIT));
    if (noRepeat && freshlyDrawnIds.length > 0) {
      setUsedIds((current) => [...current, ...freshlyDrawnIds]);
    }
  };

  const finishMatchup = (pairs: NhlMatchup[]) => {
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

    if (mode === 'single' || mode === 'batch') {
      const desiredCount = mode === 'single' ? 1 : effectiveBatchCount;
      const keptLocked =
        mode === 'batch' && pickedTeams && lockedIds.length > 0
          ? pickedTeams.filter((team) => lockedIds.includes(team.id)).slice(0, desiredCount)
          : [];
      const keptSet = new Set(keptLocked.map((team) => team.id));
      const slotsNeeded = desiredCount - keptLocked.length;

      const candidatePool = available.filter((team) => !keptSet.has(team.id));
      if (slotsNeeded > 0 && candidatePool.length === 0) {
        setError(noRepeat ? t('errorAllPicked') : t('errorEmptyPool'));
        return;
      }

      setError(null);
      const freshPicks = slotsNeeded > 0 ? shuffle(candidatePool).slice(0, slotsNeeded) : [];
      const finalPicks = [...keptLocked, ...freshPicks];
      const freshIds = freshPicks.map((team) => team.id);

      if (prefersReducedMotion() || slotsNeeded === 0) {
        finishPick(finalPicks, freshIds, mode);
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
        finishPick(finalPicks, freshIds, mode);
      }, SPIN_DURATION_MS);
      return;
    }

    // Matchup mode
    if (available.length < 2) {
      setError(noRepeat && pool.length >= 2 ? t('errorAllPicked') : t('errorNotEnoughForMatchup'));
      return;
    }
    if (countMaxNhlMatchups(available, matchupRule) < 1) {
      setError(
        matchupRule === 'crossConference'
          ? t('errorNoCrossConference')
          : matchupRule === 'sameDivision'
            ? t('errorNoSameDivision')
            : t('errorNotEnoughForMatchup')
      );
      return;
    }

    const pairs = drawNhlMatchups(available, effectiveMatchupCount, matchupRule);
    if (pairs.length === 0) {
      setError(t('errorNotEnoughForMatchup'));
      return;
    }

    setError(null);
    if (prefersReducedMotion()) {
      finishMatchup(pairs);
      return;
    }

    const randomMatchupFrame = (): NhlMatchup[] =>
      Array.from({ length: pairs.length }, () => {
        const home = available[randomInt(available.length)];
        let away = available[randomInt(available.length)];
        if (available.length > 1 && away.id === home.id) {
          away = available[(available.indexOf(home) + 1) % available.length];
        }
        return {
          home,
          away,
          isCrossConference: home.conference !== away.conference,
          isSameDivision: home.division === away.division,
        };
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
            `${t('matchupLabel', { index: idx + 1 })}: ${pair.home.name} (${pair.home.abbr}, ${divisionLabel(pair.home.division)}) vs ${pair.away.name} (${pair.away.abbr}, ${divisionLabel(pair.away.division)})`
        )
        .join('\n');
    }
    if (pickedTeams && pickedTeams.length > 0) {
      return pickedTeams
        .map(
          (team, idx) =>
            `${idx + 1}. ${team.name} (${team.abbr}) — ${conferenceLabel(team.conference)} / ${divisionLabel(team.division)} · ${countryLabel(team.country)} · ${t('foundedYear', { year: team.founded })}`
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
        t('csvHomeAbbr'),
        t('csvHomeDivision'),
        t('csvAwayTeam'),
        t('csvAwayAbbr'),
        t('csvAwayDivision'),
      ];
      const rows = matchups.map((pair, idx) => [
        String(idx + 1),
        pair.home.name,
        pair.home.abbr,
        divisionLabel(pair.home.division),
        pair.away.name,
        pair.away.abbr,
        divisionLabel(pair.away.division),
      ]);
      return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    }

    const header = [
      '#',
      t('csvTeam'),
      t('csvAbbr'),
      t('csvConference'),
      t('csvDivision'),
      t('csvCountry'),
      t('csvFounded'),
      t('csvOriginalSix'),
    ];
    const rows = (pickedTeams ?? []).map((team, idx) => [
      String(idx + 1),
      team.name,
      team.abbr,
      conferenceLabel(team.conference),
      divisionLabel(team.division),
      team.country,
      String(team.founded),
      team.originalSix ? t('yesLabel') : t('noLabel'),
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const shownTeams = spinTeams ?? (mode !== 'matchup' ? pickedTeams : null);
  const shownMatchups = spinMatchups ?? (mode === 'matchup' ? matchups : null);
  const hasExportableResult =
    !isSpinning &&
    ((mode !== 'matchup' && pickedTeams && pickedTeams.length > 0) ||
      (mode === 'matchup' && matchups && matchups.length > 0));

  const scopeOptions: { key: NhlScopePreset; label: string }[] = [
    { key: 'all', label: t('scopeAll', { count: TOTAL_NHL_TEAMS }) },
    { key: 'eastern', label: t('scopeEastern', { count: TOTAL_EASTERN_TEAMS }) },
    { key: 'western', label: t('scopeWestern', { count: TOTAL_WESTERN_TEAMS }) },
    { key: 'us', label: t('scopeUs', { count: TOTAL_US_TEAMS }) },
    { key: 'canada', label: t('scopeCanada', { count: TOTAL_CANADA_TEAMS }) },
    { key: 'originalSix', label: t('scopeOriginalSix', { count: TOTAL_ORIGINAL_SIX }) },
  ];

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧配置面板 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <OptionToggle<DrawMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'single', label: t('modeSingle') },
              { value: 'matchup', label: t('modeMatchup') },
              { value: 'batch', label: t('modeBatch') },
            ]}
          />

          {/* 快捷范围：全部 32 / 东部 16 / 西部 16 / 仅美国 25 / 仅加拿大 7 / 原始六队 6 */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('scopeLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {scopeOptions.map((opt) => {
                const isActive = scope === opt.key && (opt.key !== 'all' || selectedDivisions.length === 0);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleScopeSelect(opt.key)}
                    className={chipClass(isActive)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 4 大分区多选芯片 */}
          <fieldset className="space-y-2 min-w-0">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('divisionLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {NHL_DIVISIONS.map((div) => {
                const isActive = selectedDivisions.includes(div);
                return (
                  <button
                    key={div}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleDivision(div)}
                    className={chipClass(isActive)}
                  >
                    {divisionLabel(div)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <p dir="auto" className="text-sm text-neutral-600 break-words">
            {t('poolCount', { count: pool.length })}
          </p>

          {/* 批量数量或对阵规则 */}
          {mode === 'batch' && (
            <NumberStepper
              label={t('batchCountLabel')}
              value={effectiveBatchCount}
              onChange={setBatchCount}
              min={1}
              max={maxBatchCount}
              hint={t('batchCountHint')}
            />
          )}

          {mode === 'matchup' && (
            <div className="space-y-4 min-w-0">
              <fieldset className="space-y-2 min-w-0">
                <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
                  {t('matchupRuleLabel')}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {MATCHUP_RULES.map((rule) => {
                    const isActive = matchupRule === rule;
                    return (
                      <button
                        key={rule}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => {
                          setMatchupRule(rule);
                          setError(null);
                        }}
                        className={chipClass(isActive)}
                      >
                        {t(`matchupRules.${rule}`)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <NumberStepper
                label={t('matchupCountLabel')}
                value={effectiveMatchupCount}
                onChange={setMatchupCount}
                min={1}
                max={Math.max(1, maxMatchupsInPool)}
                hint={t('matchupCountHint')}
              />
            </div>
          )}

          {/* 不放回（No-Repeat）模式与已抽清单重置 */}
          <div className="space-y-2 min-w-0">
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
              <div className="space-y-2 ps-6 text-sm text-neutral-500 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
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
                {usedIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span dir="auto" className="text-neutral-500">
                      {t('drawnCountLabel', { count: usedIds.length })}
                    </span>
                    {usedIds.map((id) => (
                      <span
                        key={id}
                        dir="ltr"
                        className="rounded bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 font-mono text-neutral-600 uppercase"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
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
            {mode === 'batch' && lockedIds.length > 0 && (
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

        {/* 右侧结果展示区 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {mode === 'matchup' ? t('matchupsTitle') : t('resultsTitle')}
            </h2>
            {hasExportableResult && (
              <ResultToolbar
                getText={toPlainText}
                getCsv={toCsv}
                fileName={mode === 'matchup' ? 'random_nhl_matchups' : 'random_nhl_teams'}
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
            {mode !== 'matchup' && shownTeams ? (
              <ol className={`grid gap-3 ${shownTeams.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {shownTeams.map((team, index) => {
                  const isLocked = lockedIds.includes(team.id);
                  return (
                    <li
                      key={isSpinning ? `spin-${index}` : `${team.id}-${index}`}
                      className={`bg-white rounded-xl shadow-sm border transition-colors min-w-0 overflow-hidden ${
                        isLocked ? 'border-primary-300 ring-1 ring-primary-200' : 'border-neutral-200/80'
                      } ${isSpinning ? 'opacity-70' : 'motion-safe:animate-fade-in'}`}
                    >
                      <JerseyAccentBar team={team} />
                      <div className={`flex items-start gap-3.5 min-w-0 ${shownTeams.length === 1 ? 'p-4 sm:p-5' : 'p-3.5'}`}>
                        <TeamCrest team={team} size={shownTeams.length === 1 ? 'lg' : 'md'} />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span
                                dir="ltr"
                                className="inline-flex items-center rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-semibold text-neutral-700"
                              >
                                {team.abbr}
                              </span>
                              <span
                                dir="ltr"
                                className="inline-flex items-center rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-medium text-neutral-600 tabular-nums"
                              >
                                {t('foundedYear', { year: team.founded })}
                              </span>
                              {team.originalSix && (
                                <span
                                  dir="auto"
                                  className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-800"
                                >
                                  {t('originalSixBadge')}
                                </span>
                              )}
                            </div>

                            {mode === 'batch' && !isSpinning && (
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
                            className={`font-bold text-neutral-900 break-words ${
                              shownTeams.length === 1 ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                            }`}
                          >
                            {team.name}
                          </p>

                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                            <span
                              dir="auto"
                              className="rounded-md bg-primary-50/70 border border-primary-100 px-2 py-0.5 font-medium text-primary-800"
                            >
                              {conferenceLabel(team.conference)}
                            </span>
                            <span
                              dir="auto"
                              className="rounded-md bg-neutral-100 px-2 py-0.5 font-medium text-neutral-700"
                            >
                              {divisionLabel(team.division)}
                            </span>
                            <span dir="auto" className="text-neutral-500">
                              {countryLabel(team.country)}
                            </span>
                          </div>
                        </div>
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
                    className={`bg-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-neutral-200/80 space-y-3 min-w-0 ${
                      isSpinning ? 'opacity-70' : 'motion-safe:animate-fade-in'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span dir="auto" className="font-semibold text-primary-700">
                        {t('matchupLabel', { index: idx + 1 })}
                      </span>
                      <span
                        dir="auto"
                        className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700"
                      >
                        {pair.isCrossConference
                          ? t('badgeCrossConference')
                          : pair.isSameDivision
                            ? t('badgeSameDivision')
                            : t('badgeIntraConference')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-3 min-w-0">
                      {/* Home / Team 1 */}
                      <div className="rounded-lg bg-neutral-50 border border-neutral-200/70 overflow-hidden min-w-0">
                        <JerseyAccentBar team={pair.home} />
                        <div className="p-2.5 flex items-center gap-2.5 min-w-0">
                          <TeamCrest team={pair.home} size="md" />
                          <div className="min-w-0 flex-1">
                            <p dir="auto" className="text-xs text-neutral-500">
                              {t('playerLabel', { number: 1 })}
                            </p>
                            <p dir="auto" className="font-semibold text-neutral-900 text-sm sm:text-base break-words">
                              {pair.home.name}
                            </p>
                            <p className="text-xs text-neutral-500 flex flex-wrap items-center gap-1.5">
                              <span dir="auto">{divisionLabel(pair.home.division)}</span>
                              <span dir="ltr" className="font-mono text-neutral-600">
                                {pair.home.founded}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div
                        dir="ltr"
                        className="flex items-center justify-center font-bold text-xs tracking-wider text-neutral-400 uppercase px-1"
                      >
                        VS
                      </div>

                      {/* Away / Team 2 */}
                      <div className="rounded-lg bg-neutral-50 border border-neutral-200/70 overflow-hidden min-w-0">
                        <JerseyAccentBar team={pair.away} />
                        <div className="p-2.5 flex items-center gap-2.5 min-w-0">
                          <TeamCrest team={pair.away} size="md" />
                          <div className="min-w-0 flex-1">
                            <p dir="auto" className="text-xs text-neutral-500">
                              {t('playerLabel', { number: 2 })}
                            </p>
                            <p dir="auto" className="font-semibold text-neutral-900 text-sm sm:text-base break-words">
                              {pair.away.name}
                            </p>
                            <p className="text-xs text-neutral-500 flex flex-wrap items-center gap-1.5">
                              <span dir="auto">{divisionLabel(pair.away.division)}</span>
                              <span dir="ltr" className="font-mono text-neutral-600">
                                {pair.away.founded}
                              </span>
                            </p>
                          </div>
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

          {/* 最近抽取历史 */}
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
                    {entry.mode !== 'matchup' && entry.teams
                      ? entry.teams.map((team) => (
                          <span
                            key={team.id}
                            title={team.name}
                            className="inline-flex items-center gap-1.5 text-sm text-neutral-700 min-w-0"
                          >
                            <TeamCrest team={team} size="sm" />
                            <span dir="auto" className="truncate max-w-[140px]">
                              {entry.teams && entry.teams.length === 1 ? team.name : team.abbr}
                            </span>
                          </span>
                        ))
                      : entry.matchups?.map((pair, idx) => (
                          <span
                            key={`${pair.home.id}-${pair.away.id}-${idx}`}
                            className="inline-flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-neutral-700 rounded-md bg-neutral-50 px-2 py-1"
                          >
                            <TeamCrest team={pair.home} size="sm" />
                            <span dir="ltr" className="font-mono font-medium">
                              {pair.home.abbr}
                            </span>
                            <span dir="ltr" className="text-neutral-400 font-semibold">
                              vs
                            </span>
                            <TeamCrest team={pair.away} size="sm" />
                            <span dir="ltr" className="font-mono font-medium">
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
