'use client';

import { useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { parseLines } from '@/utils/random';
import {
  DEFAULT_QUICK_COUNT,
  MAX_TEAMS,
  MIN_TEAMS,
  buildQuickTeamList,
  computeStandings,
  countScoredMatches,
  createSchedule,
  getResolvedScore,
  getTeamFixtures,
  type RoundRobinFormat,
  type Schedule,
  type ScoresMap,
  type SeedMode,
} from './roundRobin';

type ViewMode = 'rounds' | 'team' | 'standings';

/** 格式化净胜球字符串，带符号且始终保持 LTR 数字方向 */
function formatGoalDiff(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return '0';
}

export function RoundRobinGenerator() {
  const t = useTranslations('tools.roundRobinGenerator.ui');
  const titleId = useId();
  const teamSelectId = useId();

  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [quickCount, setQuickCount] = useState(DEFAULT_QUICK_COUNT);
  const [format, setFormat] = useState<RoundRobinFormat>('single');
  const [seedMode, setSeedMode] = useState<SeedMode>('random');
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [scores, setScores] = useState<ScoresMap>({});
  const [viewMode, setViewMode] = useState<ViewMode>('rounds');
  const [selectedTeam, setSelectedTeam] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const names = parseLines(text);

  const scoredCount = useMemo(
    () => (schedule ? countScoredMatches(schedule, scores) : 0),
    [schedule, scores]
  );

  const standings = useMemo(
    () => (schedule ? computeStandings(schedule, scores) : []),
    [schedule, scores]
  );

  const teamFixtures = useMemo(() => {
    if (!schedule) return [];
    const safeIndex = selectedTeam < schedule.teams.length ? selectedTeam : 0;
    return getTeamFixtures(schedule, safeIndex);
  }, [schedule, selectedTeam]);

  const handleGenerate = () => {
    if (names.length < MIN_TEAMS) {
      setError(t('errorNotEnough'));
      return;
    }
    if (names.length > MAX_TEAMS) {
      setError(t('errorTooMany', { count: names.length }));
      return;
    }
    setError(null);
    setScores({});
    setSelectedTeam(0);
    setSchedule(createSchedule(names, format, seedMode));
  };

  const handleClear = () => {
    setText('');
    setTitle('');
    setSchedule(null);
    setScores({});
    setViewMode('rounds');
    setSelectedTeam(0);
    setError(null);
  };

  const handleSample = () => {
    setText(t('sampleNames'));
    setError(null);
  };

  const handleQuickFill = () => {
    setText(buildQuickTeamList(quickCount, (number) => t('quickTeamName', { number })));
    setError(null);
  };

  const handleScoreChange = (matchId: string, side: 'home' | 'away', rawValue: string) => {
    // 仅允许非负整数（最多 4 位），避免无效字符
    const cleaned = rawValue.replace(/[^\d]/g, '').slice(0, 4);
    setScores((current) => {
      const existing = current[matchId] ?? { home: '', away: '' };
      const updated = { ...existing, [side]: cleaned };
      if (!updated.home && !updated.away) {
        const next = { ...current };
        delete next[matchId];
        return next;
      }
      return { ...current, [matchId]: updated };
    });
  };

  const getText = (): string => {
    if (!schedule) return '';
    const lines: string[] = [];
    if (title.trim()) lines.push(title.trim());
    lines.push(
      schedule.hasBye
        ? t('summaryWithBye', {
            teams: schedule.teams.length,
            rounds: schedule.rounds.length,
            matches: schedule.totalMatches,
          })
        : t('summary', {
            teams: schedule.teams.length,
            rounds: schedule.rounds.length,
            matches: schedule.totalMatches,
          }),
      ''
    );

    for (const round of schedule.rounds) {
      const legSuffix =
        schedule.format === 'double' ? ` (${t('legLabel', { leg: round.leg })})` : '';
      lines.push(`== ${t('roundTitle', { number: round.round })}${legSuffix} ==`);
      for (const match of round.matches) {
        const homeName = schedule.teams[match.home].name;
        const awayName = schedule.teams[match.away].name;
        const resolved = getResolvedScore(scores[match.id]);
        if (resolved) {
          lines.push(`${homeName} ${resolved.home} - ${resolved.away} ${awayName}`);
        } else {
          lines.push(`${homeName} ${t('vs')} ${awayName}`);
        }
      }
      if (round.byeTeam !== null) {
        lines.push(`${t('byeBadge')}: ${schedule.teams[round.byeTeam].name}`);
      }
      lines.push('');
    }

    if (scoredCount > 0) {
      lines.push(`== ${t('txtStandingsHeader')} ==`);
      standings.forEach((row, index) => {
        lines.push(
          `${index + 1}. ${row.name} — ${t('colPlayed')}:${row.played} ${t('colWon')}:${row.won} ${t('colDrawn')}:${row.drawn} ${t('colLost')}:${row.lost} ${t('colGoalDiff')}:${formatGoalDiff(row.goalDifference)} ${t('colPoints')}:${row.points}`
        );
      });
    }

    return lines.join('\n').trimEnd();
  };

  const getCsv = (): string => {
    if (!schedule) return '';
    const header = [
      t('csvRound'),
      t('csvMatch'),
      t('csvHome'),
      t('csvAway'),
      t('csvHomeScore'),
      t('csvAwayScore'),
    ]
      .map(csvCell)
      .join(',');

    const rows: string[] = [header];
    for (const round of schedule.rounds) {
      for (const match of round.matches) {
        const homeName = schedule.teams[match.home].name;
        const awayName = schedule.teams[match.away].name;
        const resolved = getResolvedScore(scores[match.id]);
        rows.push(
          [
            String(round.round),
            String(match.matchNumber),
            homeName,
            awayName,
            resolved ? String(resolved.home) : '',
            resolved ? String(resolved.away) : '',
          ]
            .map(csvCell)
            .join(',')
        );
      }
      if (round.byeTeam !== null) {
        rows.push(
          [
            String(round.round),
            t('byeBadge'),
            schedule.teams[round.byeTeam].name,
            t('byeBadge'),
            '',
            '',
          ]
            .map(csvCell)
            .join(',')
        );
      }
    }

    return rows.join('\n');
  };

  const renderMatchScoreInputs = (matchId: string, homeName: string, awayName: string) => {
    const score = scores[matchId] ?? { home: '', away: '' };
    return (
      <div className="flex items-center justify-center gap-1.5 shrink-0">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          dir="ltr"
          value={score.home}
          onChange={(event) => handleScoreChange(matchId, 'home', event.target.value)}
          placeholder="–"
          aria-label={t('homeScoreAria', { team: homeName })}
          className="w-12 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-center text-sm tabular-nums text-neutral-900 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
        <span className="text-xs font-semibold text-neutral-400" aria-hidden="true">
          :
        </span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          dir="ltr"
          value={score.away}
          onChange={(event) => handleScoreChange(matchId, 'away', event.target.value)}
          placeholder="–"
          aria-label={t('awayScoreAria', { team: awayName })}
          className="w-12 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-center text-sm tabular-nums text-neutral-900 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
        />
      </div>
    );
  };

  const hasAnyScoreInput = Object.keys(scores).length > 0;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 左侧：名单输入与赛制设置 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <div className="space-y-3">
            <NameListInput
              label={t('namesLabel')}
              value={text}
              onChange={setText}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: names.length })}
              minHeightClass="min-h-[200px]"
            />

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={handleSample}
                className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('sampleButton')}
              </button>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
              <div className="flex flex-wrap items-end gap-3">
                <NumberStepper
                  label={t('quickCountLabel')}
                  value={quickCount}
                  onChange={setQuickCount}
                  min={MIN_TEAMS}
                  max={MAX_TEAMS}
                />
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="btn btn-secondary text-sm py-2 px-3"
                >
                  {t('quickFillButton', { count: quickCount })}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor={titleId} className="block text-sm font-medium text-neutral-700">
              {t('titleLabel')}
            </label>
            <input
              id={titleId}
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('titlePlaceholder')}
              maxLength={80}
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <OptionToggle
              label={t('formatLabel')}
              value={format}
              onChange={setFormat}
              options={[
                { value: 'single', label: t('formatSingle') },
                { value: 'double', label: t('formatDouble') },
              ]}
            />
            <p className="text-sm text-neutral-500">
              {format === 'single' ? t('formatSingleHint') : t('formatDoubleHint')}
            </p>
          </div>

          <div className="space-y-2">
            <OptionToggle
              label={t('seedingLabel')}
              value={seedMode}
              onChange={setSeedMode}
              options={[
                { value: 'random', label: t('seedRandom') },
                { value: 'ordered', label: t('seedOrdered') },
              ]}
            />
            <p className="text-sm text-neutral-500">
              {seedMode === 'random' ? t('seedRandomHint') : t('seedOrderedHint')}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleGenerate} className="btn btn-primary flex-1">
              {schedule ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧：赛程结果、单队筛选与实时积分榜 */}
        <div className="lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900 min-w-0 break-words">
              {schedule && title.trim() ? title.trim() : t('resultsTitle')}
            </h2>
            {schedule && (
              <div className="flex flex-wrap gap-2">
                <ResultToolbar
                  getText={getText}
                  getCsv={getCsv}
                  fileName="round_robin_schedule"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
                <button
                  type="button"
                  onClick={() => setScores({})}
                  disabled={!hasAnyScoreInput}
                  className="btn btn-secondary text-sm py-2 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t('resetScoresButton')}
                </button>
              </div>
            )}
          </div>

          <div aria-live="polite" className="space-y-3">
            {schedule && (
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {schedule.hasBye
                  ? t('summaryWithBye', {
                      teams: schedule.teams.length,
                      rounds: schedule.rounds.length,
                      matches: schedule.totalMatches,
                    })
                  : t('summary', {
                      teams: schedule.teams.length,
                      rounds: schedule.rounds.length,
                      matches: schedule.totalMatches,
                    })}
              </p>
            )}
          </div>

          {schedule ? (
            <div className="space-y-4 min-w-0">
              {/* 视图模式切换：按轮次 / 按队伍 / 积分榜 */}
              <div
                role="group"
                aria-label={t('viewModeLabel')}
                className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1"
              >
                {(
                  [
                    { value: 'rounds' as const, label: t('viewByRound') },
                    { value: 'team' as const, label: t('viewByTeam') },
                    {
                      value: 'standings' as const,
                      label:
                        scoredCount > 0
                          ? t('viewStandingsScored', {
                              scored: scoredCount,
                              total: schedule.totalMatches,
                            })
                          : t('viewStandings'),
                    },
                  ] as const
                ).map((tab) => {
                  const isActive = viewMode === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setViewMode(tab.value)}
                      className={`max-w-full break-words px-3 py-1.5 text-sm rounded-md transition-colors ${
                        isActive
                          ? 'bg-white text-primary-700 shadow-sm font-medium'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {viewMode !== 'standings' && (
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('scoreHint')}
                </p>
              )}

              {/* 视图 1：按轮次查看 */}
              {viewMode === 'rounds' && (
                <div className="space-y-4">
                  {schedule.rounds.map((round) => (
                    <section
                      key={round.round}
                      aria-label={t('roundTitle', { number: round.round })}
                      className="rounded-lg border border-neutral-200 bg-white overflow-hidden"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 border-b border-neutral-200 px-3 sm:px-4 py-2.5">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <h3 className="text-sm font-semibold text-neutral-900">
                            {t('roundTitle', { number: round.round })}
                          </h3>
                          {schedule.format === 'double' && (
                            <span className="rounded-full bg-primary-50 border border-primary-200 px-2 py-0.5 text-xs font-medium text-primary-700">
                              {t('legLabel', { leg: round.leg })}
                            </span>
                          )}
                        </div>
                        {round.byeTeam !== null && (
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 break-words">
                            <span className="font-semibold shrink-0">{t('byeBadge')}:</span>
                            <span className="break-words">
                              {schedule.teams[round.byeTeam].name}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="divide-y divide-neutral-100">
                        {round.matches.map((match) => {
                          const homeTeam = schedule.teams[match.home];
                          const awayTeam = schedule.teams[match.away];
                          const resolved = getResolvedScore(scores[match.id]);
                          const homeWon = resolved !== null && resolved.home > resolved.away;
                          const awayWon = resolved !== null && resolved.away > resolved.home;

                          return (
                            <div
                              key={match.id}
                              className="px-3 sm:px-4 py-2.5 flex flex-col gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-3"
                            >
                              <div className="flex items-center justify-between gap-2 sm:justify-end min-w-0">
                                <span
                                  dir="auto"
                                  className={`min-w-0 break-words text-sm sm:text-end ${
                                    homeWon
                                      ? 'font-semibold text-primary-700'
                                      : awayWon
                                        ? 'text-neutral-500'
                                        : 'font-medium text-neutral-900'
                                  }`}
                                >
                                  {homeTeam.name}
                                </span>
                                <span className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-500">
                                  {t('homeBadge')}
                                </span>
                              </div>

                              {renderMatchScoreInputs(match.id, homeTeam.name, awayTeam.name)}

                              <div className="flex items-center justify-between gap-2 sm:justify-start min-w-0">
                                <span className="order-2 sm:order-1 shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-500">
                                  {t('awayBadge')}
                                </span>
                                <span
                                  dir="auto"
                                  className={`order-1 sm:order-2 min-w-0 break-words text-sm sm:text-start ${
                                    awayWon
                                      ? 'font-semibold text-primary-700'
                                      : homeWon
                                        ? 'text-neutral-500'
                                        : 'font-medium text-neutral-900'
                                  }`}
                                >
                                  {awayTeam.name}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              )}

              {/* 视图 2：按队伍筛选查看 */}
              {viewMode === 'team' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={teamSelectId}
                      className="block text-sm font-medium text-neutral-700"
                    >
                      {t('selectTeamLabel')}
                    </label>
                    <select
                      id={teamSelectId}
                      value={selectedTeam}
                      onChange={(event) => setSelectedTeam(Number(event.target.value))}
                      className="input-field"
                    >
                      {schedule.teams.map((team) => (
                        <option key={team.index} value={team.index}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-lg border border-neutral-200 bg-white divide-y divide-neutral-100 overflow-hidden">
                    {teamFixtures.map((fixture) => {
                      if (fixture.isBye || !fixture.match || fixture.opponent === null) {
                        const teamName = schedule.teams[selectedTeam]?.name ?? '';
                        return (
                          <div
                            key={fixture.round}
                            className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/60 px-3 sm:px-4 py-3 text-sm"
                          >
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-semibold text-neutral-700">
                                {t('roundTitle', { number: fixture.round })}
                              </span>
                              {schedule.format === 'double' && (
                                <span className="rounded-full bg-white border border-neutral-200 px-2 py-0.5 text-xs text-neutral-600">
                                  {t('legLabel', { leg: fixture.leg })}
                                </span>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 break-words">
                              {t('byeNote', { team: teamName })}
                            </span>
                          </div>
                        );
                      }

                      const homeTeam = schedule.teams[fixture.match.home];
                      const awayTeam = schedule.teams[fixture.match.away];
                      const opponentTeam = schedule.teams[fixture.opponent];
                      const resolved = getResolvedScore(scores[fixture.match.id]);
                      const teamWon =
                        resolved !== null &&
                        (fixture.isHome
                          ? resolved.home > resolved.away
                          : resolved.away > resolved.home);
                      const teamLost =
                        resolved !== null &&
                        (fixture.isHome
                          ? resolved.home < resolved.away
                          : resolved.away < resolved.home);

                      return (
                        <div
                          key={fixture.match.id}
                          className="px-3 sm:px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="text-xs font-semibold text-neutral-500 shrink-0">
                              {t('roundTitle', { number: fixture.round })}
                            </span>
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                fixture.isHome
                                  ? 'bg-primary-50 text-primary-700'
                                  : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              {fixture.isHome ? t('homeBadge') : t('awayBadge')}
                            </span>
                            <span
                              dir="auto"
                              className={`min-w-0 break-words text-sm ${
                                teamWon
                                  ? 'font-semibold text-primary-700'
                                  : teamLost
                                    ? 'text-neutral-500'
                                    : 'font-medium text-neutral-900'
                              }`}
                            >
                              {t('vs')} {opponentTeam.name}
                            </span>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2">
                            <span className="text-xs text-neutral-400 sm:hidden">
                              {homeTeam.name} : {awayTeam.name}
                            </span>
                            {renderMatchScoreInputs(
                              fixture.match.id,
                              homeTeam.name,
                              awayTeam.name
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 视图 3：实时积分榜 */}
              {viewMode === 'standings' && (
                <div className="space-y-3">
                  {scoredCount === 0 && (
                    <p
                      dir="auto"
                      className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-600 break-words"
                    >
                      {t('standingsEmptyHint')}
                    </p>
                  )}

                  <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
                    <table className="w-full text-sm text-neutral-700">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                          <th scope="col" className="px-2.5 py-2 text-start whitespace-nowrap">
                            {t('colRank')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start">
                            {t('colTeam')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colPlayed')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colWon')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colDrawn')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colLost')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colGoalsFor')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colGoalsAgainst')}
                          </th>
                          <th scope="col" className="px-2 py-2 text-center whitespace-nowrap">
                            {t('colGoalDiff')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-center whitespace-nowrap">
                            {t('colPoints')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {standings.map((row, index) => {
                          const isLeader = index === 0 && scoredCount > 0 && row.played > 0;
                          return (
                            <tr
                              key={row.teamIndex}
                              className={isLeader ? 'bg-primary-50/60' : undefined}
                            >
                              <td className="px-2.5 py-2 tabular-nums font-medium text-neutral-500 whitespace-nowrap">
                                <span dir="ltr">{index + 1}</span>
                              </td>
                              <td
                                dir="auto"
                                className={`px-2.5 py-2 break-words ${
                                  isLeader
                                    ? 'font-semibold text-primary-800'
                                    : 'font-medium text-neutral-900'
                                }`}
                              >
                                {row.name}
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{row.played}</span>
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{row.won}</span>
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{row.drawn}</span>
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{row.lost}</span>
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{row.goalsFor}</span>
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{row.goalsAgainst}</span>
                              </td>
                              <td className="px-2 py-2 text-center tabular-nums whitespace-nowrap">
                                <span dir="ltr">{formatGoalDiff(row.goalDifference)}</span>
                              </td>
                              <td className="px-2.5 py-2 text-center tabular-nums font-bold text-neutral-900 whitespace-nowrap">
                                <span dir="ltr">{row.points}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <p dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('standingsRuleNote')}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="min-h-[280px] rounded-lg border border-dashed border-neutral-200 bg-neutral-50 flex items-center justify-center p-6 text-center text-neutral-500">
              <p dir="auto" className="max-w-md text-sm break-words">
                {t('empty')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
