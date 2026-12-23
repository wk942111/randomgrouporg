'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  CONFEDERATIONS,
  TEAM_BY_ID,
  createTournament,
  resimulateMatchesOnly,
  runMonteCarloSimulation,
  updateGroupMatchScore,
  updateKnockoutMatchScore,
  type Confederation,
  type KnockoutMatch,
  type KnockoutRoundKey,
  type MonteCarloRow,
  type TournamentState,
} from '@/utils/worldCupEngine';

type ActiveTab = 'groups' | 'thirdPlace' | 'knockout' | 'monteCarlo';
type KnockoutFilter = 'all' | 'r32' | 'r16' | 'qf' | 'finals';

const CONFED_BADGE: Record<Confederation, string> = {
  UEFA: 'bg-sky-50 text-sky-700 border-sky-200',
  CONMEBOL: 'bg-amber-50 text-amber-800 border-amber-200',
  CONCACAF: 'bg-rose-50 text-rose-700 border-rose-200',
  CAF: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  AFC: 'bg-violet-50 text-violet-700 border-violet-200',
  OFC: 'bg-teal-50 text-teal-800 border-teal-200',
};

const INITIAL_TOURNAMENT: TournamentState = createTournament(false);

export function WorldCupSimulator() {
  const t = useTranslations('tools.worldCupSimulator.ui');

  const [tournament, setTournament] = useState<TournamentState>(INITIAL_TOURNAMENT);
  const [activeTab, setActiveTab] = useState<ActiveTab>('groups');
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({ 0: true });
  const [knockoutFilter, setKnockoutFilter] = useState<KnockoutFilter>('all');
  const [monteCarloRows, setMonteCarloRows] = useState<MonteCarloRow[] | null>(null);
  const [monteCarloMode, setMonteCarloMode] = useState<'fixedDraw' | 'redrawEach'>('fixedDraw');
  const [confedFilter, setConfedFilter] = useState<Confederation | 'ALL'>('ALL');
  const [simVersion, setSimVersion] = useState(0);

  const champion = TEAM_BY_ID[tournament.championId];
  const runnerUp = TEAM_BY_ID[tournament.runnerUpId];
  const thirdTeam = TEAM_BY_ID[tournament.thirdPlaceId];
  const finalMatch = tournament.knockout.final[0];

  const handleNewDraw = () => {
    const next = createTournament(true);
    setTournament(next);
    setMonteCarloRows(null);
    setSimVersion((v) => v + 1);
  };

  const handleResimulateMatches = () => {
    const next = resimulateMatchesOnly(tournament);
    setTournament(next);
    setSimVersion((v) => v + 1);
  };

  const handleRunMonteCarlo = (mode: 'fixedDraw' | 'redrawEach' = monteCarloMode) => {
    setMonteCarloMode(mode);
    const fixedGroups = mode === 'fixedDraw' ? tournament.groups.map((g) => g.teams) : null;
    const rows = runMonteCarloSimulation(fixedGroups, 1000);
    setMonteCarloRows(rows);
    setActiveTab('monteCarlo');
    setSimVersion((v) => v + 1);
  };

  const toggleGroupMatches = (index: number) => {
    setExpandedGroups((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const expandAllGroups = (open: boolean) => {
    const next: Record<number, boolean> = {};
    for (let i = 0; i < 12; i++) next[i] = open;
    setExpandedGroups(next);
  };

  const filteredMonteCarlo = useMemo(() => {
    if (!monteCarloRows) return [];
    if (confedFilter === 'ALL') return monteCarloRows;
    return monteCarloRows.filter((row) => row.team.confed === confedFilter);
  }, [monteCarloRows, confedFilter]);

  const formatScoreLine = (m: KnockoutMatch) => {
    const base = `${m.homeGoals}-${m.awayGoals}`;
    if (m.penHome !== undefined && m.penAway !== undefined) {
      return `${base} (${m.penHome}-${m.penAway} pen)`;
    }
    if (m.extraTime) return `${base} (AET)`;
    return base;
  };

  const getExportText = () => {
    if (activeTab === 'monteCarlo' && monteCarloRows) {
      const header = `${t('exportMcTitle')} (${monteCarloMode === 'fixedDraw' ? t('mcModeFixed') : t('mcModeRedraw')})`;
      const lines = monteCarloRows.map(
        (row, idx) =>
          `${idx + 1}. ${row.team.code} ${row.team.name} (${row.team.confed}, Elo ${row.team.elo}) — Title ${row.titlePct.toFixed(1)}% | Final ${row.finalPct.toFixed(1)}% | SF ${row.sfPct.toFixed(1)}% | R32 ${row.r32Pct.toFixed(1)}%`
      );
      return [header, '', ...lines].join('\n');
    }

    const lines: string[] = [
      `${t('championLabel')}: ${champion.name} (${champion.code})`,
      `${t('runnerUpLabel')}: ${runnerUp.name} (${runnerUp.code}) — ${formatScoreLine(finalMatch)}`,
      `${t('thirdPlaceLabel')}: ${thirdTeam.name} (${thirdTeam.code})`,
      '',
    ];

    for (const group of tournament.groups) {
      lines.push(`${t('groupPrefix')} ${group.letter}`);
      for (const st of group.standings) {
        const marker = st.qualified ? (st.qualifiedViaThird ? ' [3rd Q]' : ' [Q]') : '';
        lines.push(
          `  ${st.position}. ${st.team.code} ${st.team.name} — ${st.points} pts (GD ${st.gd >= 0 ? `+${st.gd}` : st.gd}, GF ${st.gf})${marker}`
        );
      }
      lines.push('');
    }
    return lines.join('\n');
  };

  const getExportCsv = () => {
    if (activeTab === 'monteCarlo' && monteCarloRows) {
      const header = [
        t('csvRank'),
        t('csvTeam'),
        t('csvCode'),
        t('csvConfed'),
        t('csvElo'),
        t('csvR32'),
        t('csvQf'),
        t('csvSf'),
        t('csvFinal'),
        t('csvTitle'),
      ]
        .map(csvCell)
        .join(',');
      const rows = monteCarloRows.map((row, idx) =>
        [
          String(idx + 1),
          row.team.name,
          row.team.code,
          row.team.confed,
          String(row.team.elo),
          row.r32Pct.toFixed(1),
          row.qfPct.toFixed(1),
          row.sfPct.toFixed(1),
          row.finalPct.toFixed(1),
          row.titlePct.toFixed(1),
        ]
          .map(csvCell)
          .join(',')
      );
      return [header, ...rows].join('\n');
    }

    const header = [
      t('csvGroup'),
      t('csvRank'),
      t('csvTeam'),
      t('csvCode'),
      t('csvConfed'),
      t('csvPts'),
      t('csvGd'),
      t('csvGf'),
      t('csvQualified'),
    ]
      .map(csvCell)
      .join(',');
    const rows: string[] = [];
    for (const g of tournament.groups) {
      for (const st of g.standings) {
        rows.push(
          [
            g.letter,
            String(st.position),
            st.team.name,
            st.team.code,
            st.team.confed,
            String(st.points),
            String(st.gd),
            String(st.gf),
            st.qualified ? 'YES' : 'NO',
          ]
            .map(csvCell)
            .join(',')
        );
      }
    }
    return [header, ...rows].join('\n');
  };

  const renderKnockoutCard = (match: KnockoutMatch, roundKey: KnockoutRoundKey) => {
    const home = TEAM_BY_ID[match.homeId];
    const away = TEAM_BY_ID[match.awayId];
    const homeWon = match.winnerId === home.id;
    const awayWon = match.winnerId === away.id;
    const isTied = match.homeGoals === match.awayGoals;

    return (
      <div
        key={match.id}
        className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2 shadow-sm min-w-0"
      >
        <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
          <span dir="ltr" className="font-semibold text-neutral-600 tabular-nums">
            {match.label}
          </span>
          {match.penHome !== undefined && match.penAway !== undefined ? (
            <span
              dir="ltr"
              className="rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800 border border-amber-200 tabular-nums"
            >
              {t('penBadge')} {match.penHome}-{match.penAway}
            </span>
          ) : match.extraTime ? (
            <span
              dir="ltr"
              className="rounded bg-neutral-100 px-1.5 py-0.5 font-medium text-neutral-700"
            >
              {t('aetBadge')}
            </span>
          ) : null}
        </div>

        {/* Home row */}
        <div
          className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 ${
            homeWon ? 'bg-primary-50/70 ring-1 ring-primary-200' : 'bg-neutral-50'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              dir="ltr"
              className="shrink-0 rounded bg-neutral-900 px-1.5 py-0.5 text-[11px] font-bold text-white tracking-wider"
            >
              {home.code}
            </span>
            <span
              dir="auto"
              className={`text-xs sm:text-sm truncate ${
                homeWon ? 'font-bold text-primary-900' : 'text-neutral-700'
              }`}
            >
              {home.name}
            </span>
          </div>
          <div dir="ltr" className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label={t('decreaseGoalsAria', { team: home.code })}
              onClick={() =>
                setTournament((prev) =>
                  updateKnockoutMatchScore(prev, roundKey, match.id, match.homeGoals - 1, match.awayGoals)
                )
              }
              className="h-6 w-6 rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-100"
            >
              -
            </button>
            <span className="w-5 text-center text-sm font-bold text-neutral-900 tabular-nums">
              {match.homeGoals}
            </span>
            <button
              type="button"
              aria-label={t('increaseGoalsAria', { team: home.code })}
              onClick={() =>
                setTournament((prev) =>
                  updateKnockoutMatchScore(prev, roundKey, match.id, match.homeGoals + 1, match.awayGoals)
                )
              }
              className="h-6 w-6 rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-100"
            >
              +
            </button>
          </div>
        </div>

        {/* Away row */}
        <div
          className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 ${
            awayWon ? 'bg-primary-50/70 ring-1 ring-primary-200' : 'bg-neutral-50'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              dir="ltr"
              className="shrink-0 rounded bg-neutral-800 px-1.5 py-0.5 text-[11px] font-bold text-white tracking-wider"
            >
              {away.code}
            </span>
            <span
              dir="auto"
              className={`text-xs sm:text-sm truncate ${
                awayWon ? 'font-bold text-primary-900' : 'text-neutral-700'
              }`}
            >
              {away.name}
            </span>
          </div>
          <div dir="ltr" className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label={t('decreaseGoalsAria', { team: away.code })}
              onClick={() =>
                setTournament((prev) =>
                  updateKnockoutMatchScore(prev, roundKey, match.id, match.homeGoals, match.awayGoals - 1)
                )
              }
              className="h-6 w-6 rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-100"
            >
              -
            </button>
            <span className="w-5 text-center text-sm font-bold text-neutral-900 tabular-nums">
              {match.awayGoals}
            </span>
            <button
              type="button"
              aria-label={t('increaseGoalsAria', { team: away.code })}
              onClick={() =>
                setTournament((prev) =>
                  updateKnockoutMatchScore(prev, roundKey, match.id, match.homeGoals, match.awayGoals + 1)
                )
              }
              className="h-6 w-6 rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-100"
            >
              +
            </button>
          </div>
        </div>

        {isTied && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span dir="auto" className="text-neutral-500">
              {t('penWinnerPrompt')}
            </span>
            <div dir="ltr" className="flex gap-1">
              <button
                type="button"
                onClick={() =>
                  setTournament((prev) =>
                    updateKnockoutMatchScore(prev, roundKey, match.id, match.homeGoals, match.awayGoals, true)
                  )
                }
                className={`rounded px-2 py-0.5 font-semibold border ${
                  homeWon
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {home.code}
              </button>
              <button
                type="button"
                onClick={() =>
                  setTournament((prev) =>
                    updateKnockoutMatchScore(prev, roundKey, match.id, match.homeGoals, match.awayGoals, false)
                  )
                }
                className={`rounded px-2 py-0.5 font-semibold border ${
                  awayWon
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {away.code}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNewDraw}
            className="btn btn-primary text-sm py-2.5 px-4"
          >
            {t('newDrawButton')}
          </button>
          <button
            type="button"
            onClick={handleResimulateMatches}
            className="btn btn-secondary text-sm py-2.5 px-4"
          >
            {t('resimulateButton')}
          </button>
          <button
            type="button"
            onClick={() => handleRunMonteCarlo(monteCarloMode)}
            className="btn btn-secondary text-sm py-2.5 px-4"
          >
            {t('monteCarloButton')}
          </button>
        </div>

        <ResultToolbar
          getText={getExportText}
          getCsv={getExportCsv}
          fileName={activeTab === 'monteCarlo' ? 'world_cup_monte_carlo_1000' : 'world_cup_simulation'}
          labels={{
            copy: t('copyButton'),
            copied: t('copied'),
            exportTxt: t('exportTxt'),
            exportCsv: t('exportCsv'),
          }}
        />
      </div>

      {/* Live Podium & Draw Verification Summary */}
      <div
        aria-live="polite"
        data-sim-version={simVersion}
        className="rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/70 via-white to-emerald-50/40 p-4 sm:p-5 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-primary-100/80">
          <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
            {t('tournamentSummaryHeading')}
          </span>
          <span
            dir="auto"
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
              tournament.drawValid
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {tournament.drawValid ? t('drawValidBadge') : t('drawInvalidBadge')}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <div className="rounded-xl border border-primary-200 bg-white p-3 min-w-0">
            <p dir="auto" className="text-xs font-semibold text-primary-700">
              {t('championLabel')}
            </p>
            <div className="mt-1 flex items-center gap-2 min-w-0">
              <span
                dir="ltr"
                className="shrink-0 rounded bg-primary-600 px-2 py-0.5 text-xs font-bold text-white"
              >
                {champion.code}
              </span>
              <span dir="auto" className="text-base font-extrabold text-neutral-900 truncate">
                {champion.name}
              </span>
            </div>
            <p dir="ltr" className="mt-1 text-xs text-neutral-500 tabular-nums">
              {champion.confed} · Elo {champion.elo} · {formatScoreLine(finalMatch)}
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
            <p dir="auto" className="text-xs font-semibold text-neutral-500">
              {t('runnerUpLabel')}
            </p>
            <div className="mt-1 flex items-center gap-2 min-w-0">
              <span
                dir="ltr"
                className="shrink-0 rounded bg-neutral-800 px-2 py-0.5 text-xs font-bold text-white"
              >
                {runnerUp.code}
              </span>
              <span dir="auto" className="text-base font-bold text-neutral-900 truncate">
                {runnerUp.name}
              </span>
            </div>
            <p dir="ltr" className="mt-1 text-xs text-neutral-500 tabular-nums">
              {runnerUp.confed} · Elo {runnerUp.elo}
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-3 min-w-0">
            <p dir="auto" className="text-xs font-semibold text-neutral-500">
              {t('thirdPlaceLabel')}
            </p>
            <div className="mt-1 flex items-center gap-2 min-w-0">
              <span
                dir="ltr"
                className="shrink-0 rounded bg-amber-600 px-2 py-0.5 text-xs font-bold text-white"
              >
                {thirdTeam.code}
              </span>
              <span dir="auto" className="text-base font-bold text-neutral-900 truncate">
                {thirdTeam.name}
              </span>
            </div>
            <p dir="ltr" className="mt-1 text-xs text-neutral-500 tabular-nums">
              {thirdTeam.confed} · Elo {thirdTeam.elo}
            </p>
          </div>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3" role="tablist">
        {(
          [
            ['groups', t('tabGroups')],
            ['thirdPlace', t('tabThirdPlace')],
            ['knockout', t('tabKnockout')],
            ['monteCarlo', t('tabMonteCarlo')],
          ] as [ActiveTab, string][]
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            role="tab"
            aria-selected={activeTab === tabKey}
            onClick={() => setActiveTab(tabKey)}
            className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              activeTab === tabKey
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: 12 Groups & Inline Score Tweaking */}
      {activeTab === 'groups' && (
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p dir="auto" className="text-neutral-600 break-words">
              {t('groupsHint')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => expandAllGroups(true)}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                {t('expandAllMatches')}
              </button>
              <button
                type="button"
                onClick={() => expandAllGroups(false)}
                className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                {t('collapseAllMatches')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 min-w-0">
            {tournament.groups.map((group) => {
              const isOpen = Boolean(expandedGroups[group.index]);
              return (
                <article
                  key={group.letter}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 space-y-3 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 dir="auto" className="text-sm font-bold text-neutral-900">
                      {t('groupHeading', { letter: group.letter })}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleGroupMatches(group.index)}
                      className="text-xs font-semibold text-primary-700 hover:text-primary-800"
                    >
                      {isOpen ? t('hideMatchesButton') : t('editMatchesButton')}
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
                          <th scope="col" className="px-2 py-1.5 text-start font-semibold">
                            {t('colTeam')}
                          </th>
                          <th scope="col" className="px-1.5 py-1.5 text-start font-semibold">
                            {t('colW')}
                          </th>
                          <th scope="col" className="px-1.5 py-1.5 text-start font-semibold">
                            {t('colD')}
                          </th>
                          <th scope="col" className="px-1.5 py-1.5 text-start font-semibold">
                            {t('colL')}
                          </th>
                          <th scope="col" className="px-1.5 py-1.5 text-start font-semibold">
                            {t('colGd')}
                          </th>
                          <th scope="col" className="px-2 py-1.5 text-start font-semibold">
                            {t('colPts')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {group.standings.map((st) => (
                          <tr
                            key={st.team.id}
                            className={
                              st.position <= 2
                                ? 'bg-primary-50/40'
                                : st.qualifiedViaThird
                                  ? 'bg-emerald-50/50'
                                  : undefined
                            }
                          >
                            <td className="px-2 py-1.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  dir="ltr"
                                  className="shrink-0 font-mono font-bold text-neutral-900"
                                >
                                  {st.team.code}
                                </span>
                                <span
                                  dir="ltr"
                                  className={`shrink-0 rounded border px-1 py-0.5 text-[10px] font-semibold ${CONFED_BADGE[st.team.confed]}`}
                                >
                                  {st.team.confed}
                                </span>
                                {st.qualifiedViaThird && (
                                  <span
                                    dir="ltr"
                                    className="shrink-0 rounded bg-emerald-600 px-1 text-[10px] font-bold text-white"
                                  >
                                    Q
                                  </span>
                                )}
                              </div>
                            </td>
                            <td dir="ltr" className="px-1.5 py-1.5 tabular-nums text-neutral-700">
                              {st.won}
                            </td>
                            <td dir="ltr" className="px-1.5 py-1.5 tabular-nums text-neutral-700">
                              {st.drawn}
                            </td>
                            <td dir="ltr" className="px-1.5 py-1.5 tabular-nums text-neutral-700">
                              {st.lost}
                            </td>
                            <td dir="ltr" className="px-1.5 py-1.5 tabular-nums text-neutral-700">
                              {st.gd >= 0 ? `+${st.gd}` : st.gd}
                            </td>
                            <td
                              dir="ltr"
                              className="px-2 py-1.5 tabular-nums font-bold text-neutral-900"
                            >
                              {st.points}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {isOpen && (
                    <div className="space-y-1.5 pt-1">
                      {group.matches.map((m) => {
                        const home = TEAM_BY_ID[m.homeId];
                        const away = TEAM_BY_ID[m.awayId];
                        return (
                          <div
                            key={m.id}
                            dir="ltr"
                            className="flex items-center justify-between gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs"
                          >
                            <span className="w-10 font-bold text-neutral-800">{home.code}</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={t('decreaseGoalsAria', { team: home.code })}
                                onClick={() =>
                                  setTournament((prev) =>
                                    updateGroupMatchScore(
                                      prev,
                                      group.index,
                                      m.id,
                                      m.homeGoals - 1,
                                      m.awayGoals
                                    )
                                  )
                                }
                                className="h-5 w-5 rounded border border-neutral-300 bg-neutral-50 font-bold text-neutral-700 hover:bg-neutral-100"
                              >
                                -
                              </button>
                              <span className="w-4 text-center font-bold tabular-nums text-neutral-900">
                                {m.homeGoals}
                              </span>
                              <button
                                type="button"
                                aria-label={t('increaseGoalsAria', { team: home.code })}
                                onClick={() =>
                                  setTournament((prev) =>
                                    updateGroupMatchScore(
                                      prev,
                                      group.index,
                                      m.id,
                                      m.homeGoals + 1,
                                      m.awayGoals
                                    )
                                  )
                                }
                                className="h-5 w-5 rounded border border-neutral-300 bg-neutral-50 font-bold text-neutral-700 hover:bg-neutral-100"
                              >
                                +
                              </button>
                              <span className="px-0.5 text-neutral-400">:</span>
                              <button
                                type="button"
                                aria-label={t('decreaseGoalsAria', { team: away.code })}
                                onClick={() =>
                                  setTournament((prev) =>
                                    updateGroupMatchScore(
                                      prev,
                                      group.index,
                                      m.id,
                                      m.homeGoals,
                                      m.awayGoals - 1
                                    )
                                  )
                                }
                                className="h-5 w-5 rounded border border-neutral-300 bg-neutral-50 font-bold text-neutral-700 hover:bg-neutral-100"
                              >
                                -
                              </button>
                              <span className="w-4 text-center font-bold tabular-nums text-neutral-900">
                                {m.awayGoals}
                              </span>
                              <button
                                type="button"
                                aria-label={t('increaseGoalsAria', { team: away.code })}
                                onClick={() =>
                                  setTournament((prev) =>
                                    updateGroupMatchScore(
                                      prev,
                                      group.index,
                                      m.id,
                                      m.homeGoals,
                                      m.awayGoals + 1
                                    )
                                  )
                                }
                                className="h-5 w-5 rounded border border-neutral-300 bg-neutral-50 font-bold text-neutral-700 hover:bg-neutral-100"
                              >
                                +
                              </button>
                            </div>
                            <span className="w-10 text-end font-bold text-neutral-800">
                              {away.code}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 8 Best Third-Place Ranking Table */}
      {activeTab === 'thirdPlace' && (
        <div className="space-y-3 min-w-0">
          <p dir="auto" className="text-sm text-neutral-600 break-words">
            {t('thirdPlaceHint')}
          </p>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colRank')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colGroup')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colTeam')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colPts')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colGd')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colGf')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    {t('colStatus')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {tournament.thirdPlaceTable.map((row, idx) => {
                  const qualified = idx < 8;
                  return (
                    <tr key={row.team.id} className={qualified ? 'bg-emerald-50/40' : undefined}>
                      <td dir="ltr" className="px-3 py-2 font-bold tabular-nums text-neutral-800">
                        {idx + 1}
                      </td>
                      <td dir="ltr" className="px-3 py-2 font-semibold text-neutral-700">
                        {row.groupLetter}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span dir="ltr" className="font-mono text-xs font-bold text-neutral-900">
                            {row.team.code}
                          </span>
                          <span dir="auto" className="text-neutral-800 font-medium">
                            {row.team.name}
                          </span>
                        </div>
                      </td>
                      <td dir="ltr" className="px-3 py-2 font-bold tabular-nums text-neutral-900">
                        {row.points}
                      </td>
                      <td dir="ltr" className="px-3 py-2 tabular-nums text-neutral-700">
                        {row.gd >= 0 ? `+${row.gd}` : row.gd}
                      </td>
                      <td dir="ltr" className="px-3 py-2 tabular-nums text-neutral-700">
                        {row.gf}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          dir="auto"
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                            qualified
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-neutral-100 text-neutral-600'
                          }`}
                        >
                          {qualified ? t('statusQualified') : t('statusEliminated')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: 32-Team Knockout Bracket */}
      {activeTab === 'knockout' && (
        <div className="space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {t('knockoutHint')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', t('filterAllRounds')],
                  ['r32', t('roundR32')],
                  ['r16', t('roundR16')],
                  ['qf', t('roundQf')],
                  ['finals', t('roundFinals')],
                ] as [KnockoutFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setKnockoutFilter(key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    knockoutFilter === key
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(knockoutFilter === 'all' || knockoutFilter === 'r32') && (
            <div className="space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900">
                {t('roundR32')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
                {tournament.knockout.r32.map((m) => renderKnockoutCard(m, 'r32'))}
              </div>
            </div>
          )}

          {(knockoutFilter === 'all' || knockoutFilter === 'r16') && (
            <div className="space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900">
                {t('roundR16')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
                {tournament.knockout.r16.map((m) => renderKnockoutCard(m, 'r16'))}
              </div>
            </div>
          )}

          {(knockoutFilter === 'all' || knockoutFilter === 'qf') && (
            <div className="space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900">
                {t('roundQf')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
                {tournament.knockout.qf.map((m) => renderKnockoutCard(m, 'qf'))}
              </div>
            </div>
          )}

          {(knockoutFilter === 'all' || knockoutFilter === 'finals') && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
              <div className="space-y-2.5 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900">
                  {t('roundSf')}
                </h3>
                <div className="space-y-3">
                  {tournament.knockout.sf.map((m) => renderKnockoutCard(m, 'sf'))}
                </div>
              </div>
              <div className="space-y-2.5 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900">
                  {t('roundThirdPlace')}
                </h3>
                {tournament.knockout.thirdPlace.map((m) => renderKnockoutCard(m, 'thirdPlace'))}
              </div>
              <div className="space-y-2.5 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-primary-700">
                  {t('roundFinal')}
                </h3>
                {tournament.knockout.final.map((m) => renderKnockoutCard(m, 'final'))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: 1,000-Run Monte Carlo Championship Odds */}
      {activeTab === 'monteCarlo' && (
        <div className="space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
            <div className="space-y-1 min-w-0">
              <p dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('mcHeading')}
              </p>
              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {t('mcDescription')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleRunMonteCarlo('fixedDraw')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                  monteCarloMode === 'fixedDraw'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {t('mcRunFixed')}
              </button>
              <button
                type="button"
                onClick={() => handleRunMonteCarlo('redrawEach')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                  monteCarloMode === 'redrawEach'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {t('mcRunRedraw')}
              </button>
            </div>
          </div>

          {!monteCarloRows ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-8 text-center space-y-3">
              <p dir="auto" className="text-sm text-neutral-600 max-w-lg mx-auto">
                {t('mcEmptyPrompt')}
              </p>
              <button
                type="button"
                onClick={() => handleRunMonteCarlo('fixedDraw')}
                className="btn btn-primary text-sm py-2.5 px-5"
              >
                {t('monteCarloButton')}
              </button>
            </div>
          ) : (
            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfedFilter('ALL')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold border ${
                    confedFilter === 'ALL'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-700 border-neutral-300'
                  }`}
                >
                  {t('filterAllConfeds')}
                </button>
                {CONFEDERATIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    dir="ltr"
                    onClick={() => setConfedFilter(c)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold border ${
                      confedFilter === c
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white text-neutral-700 border-neutral-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colRank')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colTeam')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colElo')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colR32Pct')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colQfPct')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colSfPct')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colFinalPct')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold">
                        {t('colTitlePct')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredMonteCarlo.map((row, idx) => {
                      const barWidth = Math.min(100, Math.round(row.titlePct * 3.5));
                      return (
                        <tr key={row.team.id} className={idx < 3 ? 'bg-primary-50/35' : undefined}>
                          <td dir="ltr" className="px-2.5 py-2 font-bold tabular-nums text-neutral-700">
                            {idx + 1}
                          </td>
                          <td className="px-2.5 py-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span dir="ltr" className="font-mono text-xs font-bold text-neutral-900">
                                {row.team.code}
                              </span>
                              <span dir="auto" className="text-neutral-800 font-medium truncate">
                                {row.team.name}
                              </span>
                              <span
                                dir="ltr"
                                className={`rounded border px-1 text-[10px] font-semibold ${CONFED_BADGE[row.team.confed]}`}
                              >
                                {row.team.confed}
                              </span>
                            </div>
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 tabular-nums text-neutral-600">
                            {row.team.elo}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 tabular-nums text-neutral-700">
                            {row.r32Pct.toFixed(1)}%
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 tabular-nums text-neutral-700">
                            {row.qfPct.toFixed(1)}%
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 tabular-nums text-neutral-700">
                            {row.sfPct.toFixed(1)}%
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 tabular-nums text-neutral-700">
                            {row.finalPct.toFixed(1)}%
                          </td>
                          <td className="px-2.5 py-2 min-w-[120px]">
                            <div className="flex items-center gap-2">
                              <span
                                dir="ltr"
                                className="w-12 font-bold tabular-nums text-primary-700"
                              >
                                {row.titlePct.toFixed(1)}%
                              </span>
                              <div className="flex-1 h-2 rounded-full bg-neutral-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-primary-600"
                                  style={{ width: `${barWidth}%` }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
