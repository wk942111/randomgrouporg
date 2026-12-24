'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  DEFAULT_HOME_ADVANTAGE,
  MAX_ELO,
  MIN_ELO,
  SERIES_FORMATS,
  TEAM_COUNTS,
  TEMPLATE_DEFAULT_FORMAT,
  clampElo,
  createTeamsFromTemplate,
  resizeTeams,
  runPlayoffMonteCarlo,
  simulatePlayoffBracket,
  type MonteCarloTeamStat,
  type PlayoffState,
  type PlayoffTeam,
  type RoundKey,
  type SeriesFormat,
  type SeriesMatch,
  type TeamCount,
  type TemplateId,
} from '@/utils/playoffSim';

type ActiveTab = 'bracket' | 'teams' | 'monteCarlo';

const TEMPLATES_ORDER: readonly TemplateId[] = ['basketball', 'football', 'hockey', 'esports'];

function buildInitialState(): PlayoffState {
  const preset = TEMPLATE_DEFAULT_FORMAT.basketball;
  const teams = createTeamsFromTemplate('basketball', preset.teamCount);
  return simulatePlayoffBracket(
    teams,
    preset.teamCount,
    preset.format,
    preset.homeAdvantage,
    {},
    undefined,
    undefined,
    undefined,
    true
  );
}

const INITIAL_STATE: PlayoffState = buildInitialState();

export function PlayoffSimulator() {
  const t = useTranslations('tools.playoffSimulator.ui');

  const [template, setTemplate] = useState<TemplateId>('basketball');
  const [state, setState] = useState<PlayoffState>(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState<ActiveTab>('bracket');
  const [monteCarlo, setMonteCarlo] = useState<MonteCarloTeamStat[] | null>(null);
  const [simRunCount, setSimRunCount] = useState(1);

  const lockCount = useMemo(
    () => Object.keys(state.lockedWinners).length,
    [state.lockedWinners]
  );

  const roundLabel = (key: RoundKey): string => {
    switch (key) {
      case 'firstRound':
        return t('roundFirst');
      case 'quarterfinals':
        return t('roundQuarterfinals');
      case 'semifinals':
        return t('roundSemifinals');
      case 'finals':
        return t('roundFinals');
    }
  };

  const formatLabel = (fmt: SeriesFormat): string => {
    switch (fmt) {
      case 1:
        return t('formatBo1');
      case 3:
        return t('formatBo3');
      case 5:
        return t('formatBo5');
      case 7:
        return t('formatBo7');
    }
  };

  const templateLabel = (id: TemplateId): string => {
    switch (id) {
      case 'basketball':
        return t('templateBasketball');
      case 'football':
        return t('templateFootball');
      case 'hockey':
        return t('templateHockey');
      case 'esports':
        return t('templateEsports');
    }
  };

  const handleLoadTemplate = (id: TemplateId) => {
    const preset = TEMPLATE_DEFAULT_FORMAT[id];
    const teams = createTeamsFromTemplate(id, preset.teamCount);
    const next = simulatePlayoffBracket(teams, preset.teamCount, preset.format, preset.homeAdvantage);
    setTemplate(id);
    setState(next);
    setMonteCarlo(null);
    setSimRunCount((c) => c + 1);
  };

  const handleTeamCountChange = (nextCount: TeamCount) => {
    const resized = resizeTeams(state.teams, nextCount, template);
    const next = simulatePlayoffBracket(resized, nextCount, state.seriesFormat, state.homeAdvantage);
    setState(next);
    setMonteCarlo(null);
    setSimRunCount((c) => c + 1);
  };

  const handleFormatChange = (nextFormat: SeriesFormat) => {
    const next = simulatePlayoffBracket(
      state.teams,
      state.teamCount,
      nextFormat,
      state.homeAdvantage,
      state.lockedWinners
    );
    setState(next);
    setMonteCarlo(null);
    setSimRunCount((c) => c + 1);
  };

  const handleHomeAdvantageChange = (value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    const next = simulatePlayoffBracket(
      state.teams,
      state.teamCount,
      state.seriesFormat,
      clamped,
      state.lockedWinners
    );
    setState(next);
    setMonteCarlo(null);
  };

  const handleSimulateBracket = () => {
    const next = simulatePlayoffBracket(
      state.teams,
      state.teamCount,
      state.seriesFormat,
      state.homeAdvantage,
      state.lockedWinners
    );
    setState(next);
    setSimRunCount((c) => c + 1);
  };

  const handleClearLocks = () => {
    const next = simulatePlayoffBracket(
      state.teams,
      state.teamCount,
      state.seriesFormat,
      state.homeAdvantage,
      {}
    );
    setState(next);
    setSimRunCount((c) => c + 1);
  };

  const handleToggleLock = (match: SeriesMatch, teamId: string) => {
    if (match.isBye || !match.teamA || !match.teamB) return;
    const nextLocks = { ...state.lockedWinners };
    if (nextLocks[match.id] === teamId) {
      delete nextLocks[match.id];
    } else {
      nextLocks[match.id] = teamId;
    }
    const next = simulatePlayoffBracket(
      state.teams,
      state.teamCount,
      state.seriesFormat,
      state.homeAdvantage,
      nextLocks,
      state.rounds,
      match.roundIndex,
      match.id
    );
    setState(next);
    setSimRunCount((c) => c + 1);
  };

  const handleUpdateTeam = (index: number, patch: Partial<Pick<PlayoffTeam, 'name' | 'elo'>>) => {
    const updatedTeams = state.teams.map((team, idx) =>
      idx === index
        ? {
            ...team,
            name: patch.name !== undefined ? patch.name : team.name,
            elo: patch.elo !== undefined ? clampElo(patch.elo) : team.elo,
          }
        : team
    );
    const next = simulatePlayoffBracket(
      updatedTeams,
      state.teamCount,
      state.seriesFormat,
      state.homeAdvantage,
      state.lockedWinners
    );
    setState(next);
    setMonteCarlo(null);
  };

  const handleReseedByElo = () => {
    const sorted = [...state.teams]
      .sort((a, b) => b.elo - a.elo)
      .map((team, idx) => ({ ...team, seed: idx + 1 }));
    const next = simulatePlayoffBracket(
      sorted,
      state.teamCount,
      state.seriesFormat,
      state.homeAdvantage,
      {}
    );
    setState(next);
    setMonteCarlo(null);
    setSimRunCount((c) => c + 1);
  };

  const handleRunMonteCarlo = () => {
    const stats = runPlayoffMonteCarlo(
      state.teams,
      state.teamCount,
      state.seriesFormat,
      state.homeAdvantage,
      1000
    );
    setMonteCarlo(stats);
    setActiveTab('monteCarlo');
    setSimRunCount((c) => c + 1);
  };

  const finalMatch = state.rounds[state.rounds.length - 1]?.matches[0];
  const finalScoreText =
    finalMatch && !finalMatch.isBye
      ? `${Math.max(finalMatch.winsA, finalMatch.winsB)}-${Math.min(finalMatch.winsA, finalMatch.winsB)}`
      : '';

  const getExportText = (): string => {
    if (activeTab === 'monteCarlo' && monteCarlo) {
      const header = `${t('exportMcHeader')} (${state.teamCount} · Bo${state.seriesFormat} · +${state.homeAdvantage} Elo)`;
      const lines = monteCarlo.map(
        (row, idx) =>
          `${idx + 1}. #${row.team.seed} ${row.team.name} (Elo ${row.team.elo}) — ${t('colChampionPct')}: ${row.championPct.toFixed(1)}% | ${t('colFinalPct')}: ${row.finalPct.toFixed(1)}% | ${t('colSfPct')}: ${row.semifinalPct.toFixed(1)}%`
      );
      return [header, '', ...lines].join('\n');
    }

    const lines: string[] = [
      `${t('exportBracketHeader')} (${state.teamCount} · Bo${state.seriesFormat} · +${state.homeAdvantage} Elo)`,
      state.champion
        ? `${t('championLabel')}: #${state.champion.seed} ${state.champion.name} (${finalScoreText})`
        : '',
      state.runnerUp ? `${t('runnerUpLabel')}: #${state.runnerUp.seed} ${state.runnerUp.name}` : '',
      '',
    ].filter(Boolean);

    for (const round of state.rounds) {
      lines.push(`=== ${roundLabel(round.key)} ===`);
      for (const m of round.matches) {
        if (m.isBye && m.teamA) {
          lines.push(`  #${m.teamA.seed} ${m.teamA.name} — ${t('byeBadge')}`);
        } else if (m.teamA && m.teamB) {
          const lockMark = m.lockedWinnerId ? ` [${t('lockedTag')}]` : '';
          lines.push(
            `  #${m.teamA.seed} ${m.teamA.name} ${m.winsA}-${m.winsB} #${m.teamB.seed} ${m.teamB.name}${lockMark}`
          );
        }
      }
      lines.push('');
    }
    return lines.join('\n');
  };

  const getExportCsv = (): string => {
    if (activeTab === 'monteCarlo' && monteCarlo) {
      const header = [
        t('csvRank'),
        t('csvSeed'),
        t('csvTeam'),
        t('csvElo'),
        t('csvSfPct'),
        t('csvFinalPct'),
        t('csvChampionPct'),
      ]
        .map(csvCell)
        .join(',');
      const rows = monteCarlo.map((row, idx) =>
        [
          String(idx + 1),
          String(row.team.seed),
          row.team.name,
          String(row.team.elo),
          row.semifinalPct.toFixed(1),
          row.finalPct.toFixed(1),
          row.championPct.toFixed(1),
        ]
          .map(csvCell)
          .join(',')
      );
      return [header, ...rows].join('\n');
    }

    const header = [
      t('csvRound'),
      t('csvHigherSeed'),
      t('csvLowerSeed'),
      t('csvScore'),
      t('csvWinner'),
      t('csvWinProb'),
      t('csvLocked'),
    ]
      .map(csvCell)
      .join(',');
    const rows: string[] = [];
    for (const round of state.rounds) {
      for (const m of round.matches) {
        if (m.isBye && m.teamA) {
          rows.push(
            [
              roundLabel(round.key),
              `#${m.teamA.seed} ${m.teamA.name}`,
              t('byeBadge'),
              '-',
              m.teamA.name,
              '100.0%',
              'No',
            ]
              .map(csvCell)
              .join(',')
          );
        } else if (m.teamA && m.teamB) {
          const winnerName = m.winnerId === m.teamA.id ? m.teamA.name : m.teamB.name;
          rows.push(
            [
              roundLabel(round.key),
              `#${m.teamA.seed} ${m.teamA.name}`,
              `#${m.teamB.seed} ${m.teamB.name}`,
              `${m.winsA}-${m.winsB}`,
              winnerName,
              `${(m.seriesWinProbA * 100).toFixed(1)}%`,
              m.lockedWinnerId ? 'Yes' : 'No',
            ]
              .map(csvCell)
              .join(',')
          );
        }
      }
    }
    return [header, ...rows].join('\n');
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Settings & Preset Controls */}
      <div className="card p-4 sm:p-5 bg-white space-y-5 min-w-0">
        {/* Preset Templates */}
        <div className="space-y-2 min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500" dir="auto">
            {t('templateLabel')}
          </div>
          <div className="flex flex-wrap gap-2">
            {TEMPLATES_ORDER.map((id) => {
              const active = template === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleLoadTemplate(id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                  }`}
                >
                  {templateLabel(id)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Team Count, Series Format, Home Advantage */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
          {/* Team Count */}
          <div className="space-y-2 min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500" dir="auto">
              {t('teamCountLabel')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TEAM_COUNTS.map((cnt) => {
                const active = state.teamCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => handleTeamCountChange(cnt)}
                    dir="ltr"
                    className={`px-2.5 py-1.5 rounded-lg text-sm font-semibold border tabular-nums transition-colors ${
                      active
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {cnt}
                  </button>
                );
              })}
            </div>
            {(state.teamCount === 12 || state.teamCount === 14) && (
              <p dir="auto" className="text-xs text-primary-700">
                {state.teamCount === 12 ? t('byeNote12') : t('byeNote14')}
              </p>
            )}
          </div>

          {/* Series Format */}
          <div className="space-y-2 min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500" dir="auto">
              {t('seriesFormatLabel')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SERIES_FORMATS.map((fmt) => {
                const active = state.seriesFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleFormatChange(fmt)}
                    className={`px-2.5 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                      active
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {formatLabel(fmt)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Home Advantage Slider */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="playoff-home-adv"
                dir="auto"
                className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
              >
                {t('homeAdvantageLabel')}
              </label>
              <span
                dir="ltr"
                className="text-xs font-bold text-primary-700 bg-primary-50 border border-primary-200 rounded px-2 py-0.5 tabular-nums"
              >
                +{state.homeAdvantage} Elo
              </span>
            </div>
            <input
              id="playoff-home-adv"
              type="range"
              min={0}
              max={100}
              step={5}
              value={state.homeAdvantage}
              onChange={(e) => handleHomeAdvantageChange(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-neutral-400 tabular-nums" dir="ltr">
              <span>+0</span>
              <span>+{DEFAULT_HOME_ADVANTAGE}</span>
              <span>+100</span>
            </div>
          </div>
        </div>

        {/* Action Buttons + Export Toolbar */}
        <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSimulateBracket}
              className="btn btn-primary text-sm py-2 px-4"
            >
              {t('simulateButton')}
            </button>
            <button
              type="button"
              onClick={handleRunMonteCarlo}
              className="btn btn-secondary text-sm py-2 px-4"
            >
              {t('monteCarloButton')}
            </button>
            {lockCount > 0 && (
              <button
                type="button"
                onClick={handleClearLocks}
                className="btn btn-secondary text-sm py-2 px-3 text-amber-800 border-amber-300 bg-amber-50 hover:bg-amber-100"
              >
                {t('clearLocksButton', { count: lockCount })}
              </button>
            )}
          </div>

          <ResultToolbar
            getText={getExportText}
            getCsv={getExportCsv}
            fileName={activeTab === 'monteCarlo' ? 'playoff_monte_carlo_1000' : 'playoff_bracket'}
            labels={{
              copy: t('copyButton'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        </div>
      </div>

      {/* 2. Champion & Finals Summary Banner */}
      <div
        aria-live="polite"
        data-sim-run={simRunCount}
        className="card p-4 sm:p-5 bg-gradient-to-br from-primary-50/80 via-white to-amber-50/60 border border-primary-200/80 min-w-0"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center min-w-0">
          <div className="min-w-0">
            <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              {t('championLabel')}
            </div>
            {state.champion ? (
              <div className="mt-1 flex items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="shrink-0 inline-flex items-center justify-center rounded-md bg-amber-500 text-white text-xs font-bold px-2 py-0.5 tabular-nums"
                >
                  #{state.champion.seed}
                </span>
                <span dir="auto" className="text-lg font-bold text-neutral-900 truncate">
                  {state.champion.name}
                </span>
              </div>
            ) : null}
          </div>

          <div className="min-w-0">
            <div dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('runnerUpLabel')}
            </div>
            {state.runnerUp ? (
              <div className="mt-1 flex items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="shrink-0 inline-flex items-center justify-center rounded-md bg-neutral-200 text-neutral-800 text-xs font-semibold px-2 py-0.5 tabular-nums"
                >
                  #{state.runnerUp.seed}
                </span>
                <span dir="auto" className="text-base font-semibold text-neutral-800 truncate">
                  {state.runnerUp.name}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap sm:justify-end gap-2 items-center min-w-0">
            {finalScoreText && (
              <span
                dir="ltr"
                className="inline-flex items-center rounded-lg bg-white border border-primary-200 px-3 py-1 text-sm font-bold text-primary-800 tabular-nums"
              >
                {t('finalsScoreLabel')}: {finalScoreText}
              </span>
            )}
            <span
              dir="ltr"
              className="inline-flex items-center rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 tabular-nums"
            >
              {state.teamCount} · Bo{state.seriesFormat} · +{state.homeAdvantage} Elo
            </span>
          </div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-2">
        {(
          [
            { id: 'bracket', label: t('tabBracket') },
            { id: 'teams', label: t('tabTeams', { count: state.teamCount }) },
            { id: 'monteCarlo', label: t('tabMonteCarlo') },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                active
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Tab Content */}
      {activeTab === 'bracket' && (
        <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {t('bracketHint')}
            </p>
            <span dir="auto" className="text-xs text-neutral-500">
              {t('winProbLegend')}
            </span>
          </div>

          <div className="overflow-x-auto pb-2" dir="ltr">
            <div
              className="grid gap-4 items-stretch"
              style={{
                gridTemplateColumns: `repeat(${state.rounds.length}, minmax(220px, 1fr))`,
                minWidth: `${state.rounds.length * 236}px`,
              }}
            >
              {state.rounds.map((round) => (
                <div key={round.roundIndex} className="flex flex-col gap-3 min-w-0">
                  <div className="rounded-lg bg-neutral-100 px-3 py-2 text-center">
                    <div dir="auto" className="text-xs font-bold uppercase tracking-wide text-neutral-700">
                      {roundLabel(round.key)}
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-around gap-3">
                    {round.matches.map((match) => {
                      const probPctA = Math.round(match.seriesWinProbA * 100);
                      return (
                        <div
                          key={match.id}
                          className={`rounded-xl border p-2.5 space-y-1.5 bg-white shadow-sm transition-colors ${
                            match.lockedWinnerId
                              ? 'border-amber-400 ring-1 ring-amber-200'
                              : 'border-neutral-200'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1">
                            <span className="font-mono">
                              {match.isBye ? t('byeBadge') : `Bo${state.seriesFormat}`}
                            </span>
                            {!match.isBye && match.teamA && match.teamB && (
                              <span className="tabular-nums">
                                #{match.teamA.seed} {probPctA}%
                              </span>
                            )}
                          </div>

                          {/* Team A Row */}
                          {match.teamA && (
                            <button
                              type="button"
                              disabled={match.isBye}
                              onClick={() => match.teamA && handleToggleLock(match, match.teamA.id)}
                              aria-label={t('lockWinnerAria', { team: match.teamA.name })}
                              className={`w-full flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start transition-colors ${
                                match.winnerId === match.teamA.id
                                  ? 'bg-primary-50 text-primary-950 font-semibold'
                                  : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                              } ${match.isBye ? 'cursor-default' : 'cursor-pointer'}`}
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span className="shrink-0 text-[11px] font-mono text-neutral-500 w-5">
                                  #{match.teamA.seed}
                                </span>
                                <span dir="auto" className="text-xs sm:text-sm truncate">
                                  {match.teamA.name}
                                </span>
                              </span>
                              <span className="shrink-0 flex items-center gap-1">
                                {match.lockedWinnerId === match.teamA.id && (
                                  <span
                                    title={t('lockedTag')}
                                    className="text-[10px] font-bold uppercase px-1 py-0.5 rounded bg-amber-100 text-amber-800"
                                  >
                                    {t('lockShort')}
                                  </span>
                                )}
                                <span className="text-xs sm:text-sm font-bold tabular-nums w-4 text-center">
                                  {match.isBye ? '—' : match.winsA}
                                </span>
                              </span>
                            </button>
                          )}

                          {/* Team B Row or Bye */}
                          {match.isBye ? (
                            <div className="flex items-center justify-between rounded-lg px-2 py-1.5 bg-neutral-50/70 text-neutral-400 text-xs italic">
                              <span dir="auto">{t('byeAdvanceLabel')}</span>
                            </div>
                          ) : match.teamB ? (
                            <button
                              type="button"
                              onClick={() => match.teamB && handleToggleLock(match, match.teamB.id)}
                              aria-label={t('lockWinnerAria', { team: match.teamB.name })}
                              className={`w-full flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start transition-colors cursor-pointer ${
                                match.winnerId === match.teamB.id
                                  ? 'bg-primary-50 text-primary-950 font-semibold'
                                  : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span className="shrink-0 text-[11px] font-mono text-neutral-500 w-5">
                                  #{match.teamB.seed}
                                </span>
                                <span dir="auto" className="text-xs sm:text-sm truncate">
                                  {match.teamB.name}
                                </span>
                              </span>
                              <span className="shrink-0 flex items-center gap-1">
                                {match.lockedWinnerId === match.teamB.id && (
                                  <span
                                    title={t('lockedTag')}
                                    className="text-[10px] font-bold uppercase px-1 py-0.5 rounded bg-amber-100 text-amber-800"
                                  >
                                    {t('lockShort')}
                                  </span>
                                )}
                                <span className="text-xs sm:text-sm font-bold tabular-nums w-4 text-center">
                                  {match.winsB}
                                </span>
                              </span>
                            </button>
                          ) : null}

                          {/* Game-by-game sequence indicators for multi-game series */}
                          {!match.isBye && match.games.length > 1 && match.teamA && (
                            <div className="flex flex-wrap gap-1 pt-1 px-1">
                              {match.games.map((g) => {
                                const aWon = g.winnerId === match.teamA?.id;
                                return (
                                  <span
                                    key={g.gameNumber}
                                    className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-mono tabular-nums ${
                                      aWon
                                        ? 'bg-primary-100 text-primary-800'
                                        : 'bg-neutral-200 text-neutral-700'
                                    }`}
                                  >
                                    G{g.gameNumber}:#{aWon ? match.teamA?.seed : match.teamB?.seed}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {t('teamsHint')}
            </p>
            <button
              type="button"
              onClick={handleReseedByElo}
              className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
            >
              {t('reseedByEloButton')}
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('colSeed')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                    {t('colTeamName')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('colEloRating')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {state.teams.map((team, idx) => (
                  <tr key={team.id}>
                    <td dir="ltr" className="px-3 py-2 text-start font-mono font-semibold text-neutral-600 whitespace-nowrap">
                      #{team.seed}
                    </td>
                    <td className="px-3 py-2 min-w-[160px]">
                      <input
                        type="text"
                        dir="auto"
                        value={team.name}
                        maxLength={40}
                        aria-label={t('teamNameAria', { seed: team.seed })}
                        onChange={(e) => handleUpdateTeam(idx, { name: e.target.value })}
                        className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="flex items-center gap-2" dir="ltr">
                        <input
                          type="number"
                          min={MIN_ELO}
                          max={MAX_ELO}
                          step={5}
                          value={team.elo}
                          aria-label={t('teamEloAria', { seed: team.seed })}
                          onChange={(e) => handleUpdateTeam(idx, { elo: Number(e.target.value) })}
                          className="w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-sm font-mono tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none"
                        />
                        <input
                          type="range"
                          min={1200}
                          max={1900}
                          step={5}
                          value={Math.max(1200, Math.min(1900, team.elo))}
                          aria-label={t('teamEloSliderAria', { seed: team.seed })}
                          onChange={(e) => handleUpdateTeam(idx, { elo: Number(e.target.value) })}
                          className="hidden sm:block w-28 accent-primary-600 cursor-pointer"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'monteCarlo' && (
        <div className="card p-4 sm:p-5 bg-white space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                {t('mcHeading')}
              </h3>
              <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
                {t('mcDescription')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunMonteCarlo}
              className="btn btn-primary text-sm py-2 px-4 shrink-0"
            >
              {monteCarlo ? t('mcRerunButton') : t('monteCarloButton')}
            </button>
          </div>

          {!monteCarlo ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-6 text-center space-y-3">
              <p dir="auto" className="text-sm text-neutral-600 max-w-xl mx-auto">
                {t('mcEmptyPrompt')}
              </p>
              <button
                type="button"
                onClick={handleRunMonteCarlo}
                className="btn btn-primary text-sm py-2 px-5"
              >
                {t('monteCarloButton')}
              </button>
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              {/* Bar chart legend */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary-600" />
                  <span dir="auto">{t('colChampionPct')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
                  <span dir="auto">{t('colFinalPct')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-neutral-300" />
                  <span dir="auto">{t('colSfPct')}</span>
                </span>
              </div>

              {/* Odds Table with visual distribution bars */}
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colSeed')}
                      </th>
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700">
                        {t('colTeamName')}
                      </th>
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colEloRating')}
                      </th>
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colSfPct')}
                      </th>
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colFinalPct')}
                      </th>
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colChampionPct')}
                      </th>
                      <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 min-w-[140px]">
                        {t('colDistribution')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {monteCarlo.map((row) => (
                      <tr key={row.team.id}>
                        <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-neutral-500 whitespace-nowrap">
                          #{row.team.seed}
                        </td>
                        <td dir="auto" className="px-2.5 sm:px-3 py-2 text-start font-medium text-neutral-900">
                          {row.team.name}
                        </td>
                        <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-neutral-600 tabular-nums whitespace-nowrap">
                          {row.team.elo}
                        </td>
                        <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-neutral-700 tabular-nums whitespace-nowrap">
                          {row.semifinalPct.toFixed(1)}%
                        </td>
                        <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-sky-700 tabular-nums whitespace-nowrap">
                          {row.finalPct.toFixed(1)}%
                        </td>
                        <td dir="ltr" className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs font-bold text-primary-700 tabular-nums whitespace-nowrap">
                          {row.championPct.toFixed(1)}%
                        </td>
                        <td className="px-2.5 sm:px-3 py-2" dir="ltr">
                          <div className="relative h-3 w-full rounded-full bg-neutral-100 overflow-hidden">
                            <div
                              className="absolute inset-y-0 left-0 bg-neutral-300 rounded-full"
                              style={{ width: `${Math.min(100, row.semifinalPct)}%` }}
                            />
                            <div
                              className="absolute inset-y-0 left-0 bg-sky-400 rounded-full"
                              style={{ width: `${Math.min(100, row.finalPct)}%` }}
                            />
                            <div
                              className="absolute inset-y-0 left-0 bg-primary-600 rounded-full"
                              style={{ width: `${Math.min(100, row.championPct)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
