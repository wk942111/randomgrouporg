'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { parseLines } from '@/utils/random';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  PLAYOFF_TEAMS_OPTIONS,
  REGULAR_WEEKS_OPTIONS,
  TEAM_COUNT_OPTIONS,
  decodeShareConfig,
  encodeShareConfig,
  fantasyScheduleHash,
  generateSchedule,
  getAllowedDivisions,
  getAllowedPlayoffTeams,
  getRecommendedPlayoffTeams,
  type DivisionCount,
  type GeneratedSchedule,
  type PlayoffTeams,
  type RegularWeeks,
  type TeamCount,
} from './scheduleEngine';

type ViewTab = 'byWeek' | 'byTeam' | 'playoffs' | 'diagnostics';

const DIVISION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function buildDefaultTeamNames(count: TeamCount, prefix: string): string[] {
  return Array.from({ length: count }, (_, idx) => `${prefix} ${idx + 1}`);
}

export function FantasyFootballScheduleGenerator() {
  const t = useTranslations('tools.fantasyFootballScheduleGenerator.ui');

  const defaultPrefix = t('defaultTeamPrefix');

  const [teamCount, setTeamCount] = useState<TeamCount>(12);
  const [divisions, setDivisions] = useState<DivisionCount>(3);
  const [regularWeeks, setRegularWeeks] = useState<RegularWeeks>(14);
  const [playoffTeams, setPlayoffTeams] = useState<PlayoffTeams>(6);
  const [teamsInput, setTeamsInput] = useState<string>(() =>
    buildDefaultTeamNames(12, defaultPrefix).join('\n')
  );

  // 首屏严格确定性初始赛程（不调用随机函数，防止 SSR Hydration Mismatch）
  const [schedule, setSchedule] = useState<GeneratedSchedule>(() =>
    generateSchedule(
      {
        teamCount: 12,
        divisions: 3,
        regularWeeks: 14,
        playoffTeams: 6,
        teamNames: buildDefaultTeamNames(12, defaultPrefix),
      },
      { randomize: false }
    )
  );

  const [activeTab, setActiveTab] = useState<ViewTab>('byWeek');
  const [selectedWeek, setSelectedWeek] = useState<number>(0); // 0 = 全部周
  const [selectedTeamId, setSelectedTeamId] = useState<number>(0);
  const [copiedAction, setCopiedAction] = useState<'text' | 'share' | null>(null);
  const [shuffleCount, setShuffleCount] = useState<number>(0);

  // 解析已输入的球队名（自动清除常见选秀编号前缀如 "1. " 或 "1) "）
  const parsedNames = useMemo(() => {
    const raw = parseLines(teamsInput).map((line) => line.replace(/^\d+[.)\-:\s]+\s*/, '').trim());
    return raw.filter((line) => line.length > 0);
  }, [teamsInput]);

  // 客户端读取私密分享 Hash（如存在）
  useEffect(() => {
    const token = fantasyScheduleHash.read();
    if (!token) return;
    const decoded = decodeShareConfig(token);
    if (!decoded) return;

    fantasyScheduleHash.remember(token);
    setTeamCount(decoded.teamCount);
    setDivisions(decoded.divisions);
    setRegularWeeks(decoded.regularWeeks);
    setPlayoffTeams(decoded.playoffTeams);
    const names =
      decoded.teamNames.length > 0
        ? decoded.teamNames
        : buildDefaultTeamNames(decoded.teamCount, defaultPrefix);
    setTeamsInput(names.join('\n'));
    setSchedule(generateSchedule({ ...decoded, teamNames: names }, { randomize: false }));
    setSelectedWeek(0);
    setSelectedTeamId(0);
  }, [defaultPrefix]);

  const allowedDivisions = useMemo(() => getAllowedDivisions(teamCount), [teamCount]);
  const allowedPlayoffs = useMemo(() => getAllowedPlayoffTeams(teamCount), [teamCount]);

  const divisionLabel = (divIdx: number, totalDivs: DivisionCount): string => {
    if (totalDivs === 1) return t('singleDivisionBadge');
    const letter = DIVISION_LETTERS[divIdx] ?? String(divIdx + 1);
    return t('divisionBadge', { letter });
  };

  const resolveEffectiveNames = (count: TeamCount, inputNames: string[]): string[] => {
    const base = buildDefaultTeamNames(count, defaultPrefix);
    return base.map((fallback, idx) => inputNames[idx] || fallback);
  };

  const regenerate = (
    next: {
      teamCount?: TeamCount;
      divisions?: DivisionCount;
      regularWeeks?: RegularWeeks;
      playoffTeams?: PlayoffTeams;
      names?: string[];
    },
    randomize: boolean
  ) => {
    const nextCount = next.teamCount ?? teamCount;
    const allowedDivs = getAllowedDivisions(nextCount);
    const desiredDiv = next.divisions ?? divisions;
    const nextDiv: DivisionCount = allowedDivs.includes(desiredDiv)
      ? desiredDiv
      : allowedDivs.includes(2)
        ? 2
        : 1;

    const allowedP = getAllowedPlayoffTeams(nextCount);
    const desiredP = next.playoffTeams ?? playoffTeams;
    const nextP: PlayoffTeams = allowedP.includes(desiredP)
      ? desiredP
      : getRecommendedPlayoffTeams(nextCount);

    const nextWeeks = next.regularWeeks ?? regularWeeks;
    const effectiveNames = resolveEffectiveNames(nextCount, next.names ?? parsedNames);

    const generated = generateSchedule(
      {
        teamCount: nextCount,
        divisions: nextDiv,
        regularWeeks: nextWeeks,
        playoffTeams: nextP,
        teamNames: effectiveNames,
      },
      { randomize }
    );

    setSchedule(generated);
    setSelectedWeek((prev) => (prev > nextWeeks ? 0 : prev));
    setSelectedTeamId((prev) => (prev >= nextCount ? 0 : prev));
    if (randomize) {
      setShuffleCount((c) => c + 1);
    }
  };

  const handleTeamCountChange = (nextCount: TeamCount) => {
    const allowedDivs = getAllowedDivisions(nextCount);
    const nextDiv: DivisionCount = allowedDivs.includes(divisions)
      ? divisions
      : nextCount === 12
        ? 3
        : 2;
    const allowedP = getAllowedPlayoffTeams(nextCount);
    const nextP: PlayoffTeams = allowedP.includes(playoffTeams)
      ? playoffTeams
      : getRecommendedPlayoffTeams(nextCount);

    setTeamCount(nextCount);
    setDivisions(nextDiv);
    setPlayoffTeams(nextP);

    // 如果当前文本全是默认队名，同步扩缩队名列表，保留自定义队名
    const nextNames = resolveEffectiveNames(nextCount, parsedNames);
    setTeamsInput(nextNames.join('\n'));
    regenerate(
      {
        teamCount: nextCount,
        divisions: nextDiv,
        playoffTeams: nextP,
        names: nextNames,
      },
      false
    );
  };

  const handleDivisionChange = (nextDiv: DivisionCount) => {
    setDivisions(nextDiv);
    regenerate({ divisions: nextDiv }, false);
  };

  const handleRegularWeeksChange = (nextWeeks: RegularWeeks) => {
    setRegularWeeks(nextWeeks);
    regenerate({ regularWeeks: nextWeeks }, false);
  };

  const handlePlayoffTeamsChange = (nextP: PlayoffTeams) => {
    setPlayoffTeams(nextP);
    regenerate({ playoffTeams: nextP }, false);
  };

  const handleLoadSampleTeams = () => {
    const samples = parseLines(t('sampleTeamsList'));
    const fitted = resolveEffectiveNames(teamCount, samples);
    setTeamsInput(fitted.join('\n'));
    regenerate({ names: fitted }, false);
  };

  const handleResetDefaultTeams = () => {
    const defaults = buildDefaultTeamNames(teamCount, defaultPrefix);
    setTeamsInput(defaults.join('\n'));
    regenerate({ names: defaults }, false);
  };

  const handleGenerateRandom = () => {
    regenerate({}, true);
  };

  const handleApplyDeterministic = () => {
    regenerate({}, false);
  };

  const formatScheduleTxt = (): string => {
    const lines: string[] = [];
    const divDesc =
      schedule.divisions === 1
        ? t('singleDivisionBadge')
        : t('divisionsOption', { count: schedule.divisions });

    lines.push(
      t('txtHeader', {
        teams: schedule.teams.length,
        divisions: divDesc,
        weeks: schedule.regularWeeks,
        playoffs: schedule.playoffTeams,
      })
    );
    lines.push('');

    if (schedule.divisions > 1) {
      for (let d = 0; d < schedule.divisions; d++) {
        const members = schedule.teams
          .filter((team) => team.divisionIndex === d)
          .map((team) => team.name)
          .join(', ');
        lines.push(`${divisionLabel(d, schedule.divisions)}: ${members}`);
      }
      lines.push('');
    }

    for (const wk of schedule.weeks) {
      lines.push(`=== ${t('weekLabel', { week: wk.week })} ===`);
      for (const m of wk.matchups) {
        const away = schedule.teams[m.awayId]?.name ?? '';
        const home = schedule.teams[m.homeId]?.name ?? '';
        const tag =
          schedule.divisions > 1
            ? m.isDivisional
              ? ` [${t('badgeDivisional')}]`
              : ` [${t('badgeCrossDivision')}]`
            : '';
        lines.push(`  ${away} @ ${home}${tag}`);
      }
      lines.push('');
    }

    lines.push(`=== ${t('playoffsTab')} ===`);
    for (const round of schedule.playoffs) {
      const roundTitle = t(`playoffRounds.${round.roundKey}`);
      const byeNote =
        round.byeSeeds.length > 0
          ? ` (${t('byeLabel')}: ${round.byeSeeds.join(', ')})`
          : '';
      lines.push(`${t('weekLabel', { week: round.week })} — ${roundTitle}${byeNote}`);
      for (const slot of round.matchups) {
        lines.push(
          `  ${t(`playoffSlots.${slot.labelKey}`)}: ${slot.topSeed} vs ${slot.bottomSeed}`
        );
      }
    }

    return lines.join('\n');
  };

  const formatScheduleCsv = (): string => {
    const header = [
      t('csvWeek'),
      t('csvAwayTeam'),
      t('csvHomeTeam'),
      t('csvAwayDivision'),
      t('csvHomeDivision'),
      t('csvMatchupType'),
    ]
      .map(csvCell)
      .join(',');

    const rows: string[] = [header];
    for (const wk of schedule.weeks) {
      for (const m of wk.matchups) {
        const away = schedule.teams[m.awayId];
        const home = schedule.teams[m.homeId];
        const typeLabel =
          schedule.divisions === 1
            ? t('badgeRegular')
            : m.isDivisional
              ? t('badgeDivisional')
              : t('badgeCrossDivision');
        rows.push(
          [
            String(wk.week),
            away?.name ?? '',
            home?.name ?? '',
            divisionLabel(away?.divisionIndex ?? 0, schedule.divisions),
            divisionLabel(home?.divisionIndex ?? 0, schedule.divisions),
            typeLabel,
          ]
            .map(csvCell)
            .join(',')
        );
      }
    }
    return rows.join('\n');
  };

  const handleCopySchedule = async () => {
    const ok = await copyText(formatScheduleTxt());
    if (ok) {
      setCopiedAction('text');
      window.setTimeout(() => setCopiedAction(null), 2000);
    }
  };

  const handleExportTxt = () => {
    downloadText(
      `fantasy-football-schedule-${schedule.teams.length}teams-${schedule.regularWeeks}wks.txt`,
      formatScheduleTxt(),
      'text/plain'
    );
  };

  const handleExportCsv = () => {
    downloadText(
      `fantasy-football-schedule-${schedule.teams.length}teams-${schedule.regularWeeks}wks.csv`,
      formatScheduleCsv(),
      'text/csv'
    );
  };

  const handleCopyShareLink = async () => {
    const token = encodeShareConfig({
      teamCount: schedule.teams.length as TeamCount,
      divisions: schedule.divisions,
      regularWeeks: schedule.regularWeeks,
      playoffTeams: schedule.playoffTeams,
      teamNames: schedule.teams.map((team) => team.name),
    });
    if (!token) return;
    fantasyScheduleHash.remember(token);
    const shareUrl = `${window.location.origin}${window.location.pathname}#ff=${token}`;
    const ok = await copyText(shareUrl);
    if (ok) {
      setCopiedAction('share');
      window.setTimeout(() => setCopiedAction(null), 2000);
    }
  };

  const visibleWeeks = useMemo(() => {
    if (selectedWeek === 0) return schedule.weeks;
    return schedule.weeks.filter((w) => w.week === selectedWeek);
  }, [schedule.weeks, selectedWeek]);

  const selectedTeamSchedule = useMemo(() => {
    const team = schedule.teams[selectedTeamId] ?? schedule.teams[0];
    if (!team) return [];
    return schedule.weeks.map((wk) => {
      const m = wk.matchups.find((x) => x.homeId === team.id || x.awayId === team.id);
      if (!m) return null;
      const isHome = m.homeId === team.id;
      const opponent = schedule.teams[isHome ? m.awayId : m.homeId];
      return {
        week: wk.week,
        isHome,
        opponentName: opponent?.name ?? '',
        opponentDivision: opponent?.divisionIndex ?? 0,
        isDivisional: m.isDivisional,
      };
    });
  }, [schedule, selectedTeamId]);

  const playoffStartWeek = schedule.regularWeeks + 1;
  const playoffEndWeek =
    schedule.playoffs[schedule.playoffs.length - 1]?.week ?? schedule.regularWeeks + 3;

  const pillBase =
    'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer';
  const pillActive = 'border-primary-600 bg-primary-600 text-white shadow-sm';
  const pillIdle =
    'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60';
  const pillDisabled =
    'border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed';

  return (
    <div className="space-y-6 min-w-0">
      {/* 顶部配置区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* 左侧：联赛规模、分区、周次与季后赛设置 */}
        <div className="lg:col-span-7 card p-4 sm:p-6 bg-white space-y-5 min-w-0">
          {/* 1. 球队数量 */}
          <div className="space-y-2 min-w-0">
            <label dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('teamCountLabel')}
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('teamCountLabel')}>
              {TEAM_COUNT_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => handleTeamCountChange(count)}
                  className={`${pillBase} ${teamCount === count ? pillActive : pillIdle}`}
                  aria-pressed={teamCount === count}
                >
                  <span dir="ltr" className="tabular-nums">
                    {count}
                  </span>{' '}
                  <span dir="auto">{t('teamsUnit')}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. 分区结构 */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label dir="auto" className="block text-sm font-semibold text-neutral-800">
                {t('divisionsLabel')}
              </label>
              <span dir="auto" className="text-xs text-neutral-500">
                {t('divisionsHint', {
                  perDiv: teamCount / divisions,
                })}
              </span>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('divisionsLabel')}>
              {([1, 2, 3, 4] as const).map((divCount) => {
                const allowed = allowedDivisions.includes(divCount);
                const label =
                  divCount === 1
                    ? t('noDivisionsOption')
                    : t('divisionsOption', { count: divCount });
                return (
                  <button
                    key={divCount}
                    type="button"
                    disabled={!allowed}
                    onClick={() => allowed && handleDivisionChange(divCount)}
                    className={`${pillBase} ${
                      !allowed ? pillDisabled : divisions === divCount ? pillActive : pillIdle
                    }`}
                    aria-pressed={divisions === divCount}
                  >
                    <span dir="auto">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 常规赛周次 & 季后赛名额 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <div className="space-y-2 min-w-0">
              <label dir="auto" className="block text-sm font-semibold text-neutral-800">
                {t('regularWeeksLabel')}
              </label>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t('regularWeeksLabel')}>
                {REGULAR_WEEKS_OPTIONS.map((wk) => (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => handleRegularWeeksChange(wk)}
                    className={`${pillBase} ${regularWeeks === wk ? pillActive : pillIdle}`}
                    aria-pressed={regularWeeks === wk}
                  >
                    <span dir="ltr" className="tabular-nums">
                      {wk}
                    </span>{' '}
                    <span dir="auto">{t('weeksUnit')}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 min-w-0">
              <label dir="auto" className="block text-sm font-semibold text-neutral-800">
                {t('playoffTeamsLabel')}
              </label>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t('playoffTeamsLabel')}>
                {PLAYOFF_TEAMS_OPTIONS.map((pCount) => {
                  const allowed = allowedPlayoffs.includes(pCount);
                  return (
                    <button
                      key={pCount}
                      type="button"
                      disabled={!allowed}
                      onClick={() => allowed && handlePlayoffTeamsChange(pCount)}
                      className={`${pillBase} ${
                        !allowed ? pillDisabled : playoffTeams === pCount ? pillActive : pillIdle
                      }`}
                      aria-pressed={playoffTeams === pCount}
                    >
                      <span dir="ltr" className="tabular-nums">
                        {pCount}
                      </span>{' '}
                      <span dir="auto">{t('teamsUnit')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. 主操作按钮 */}
          <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleGenerateRandom}
              className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors cursor-pointer"
            >
              <span dir="auto">{t('generateButton')}</span>
            </button>
            <button
              type="button"
              onClick={handleApplyDeterministic}
              className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <span dir="auto">{t('keepOrderButton')}</span>
            </button>
            {shuffleCount > 0 && (
              <span dir="auto" className="text-xs text-primary-700 font-medium">
                {t('shuffledBadge', { count: shuffleCount })}
              </span>
            )}
          </div>
        </div>

        {/* 右侧：自定义球队名单多行输入 */}
        <div className="lg:col-span-5 card p-4 sm:p-6 bg-white flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <label
              htmlFor="ff-team-names-input"
              dir="auto"
              className="text-sm font-semibold text-neutral-800"
            >
              {t('teamNamesLabel')}
            </label>
            <span dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
              {Math.min(parsedNames.length, teamCount)} / {teamCount}
            </span>
          </div>

          <textarea
            id="ff-team-names-input"
            dir="auto"
            rows={8}
            value={teamsInput}
            onChange={(e) => setTeamsInput(e.target.value)}
            placeholder={t('teamNamesPlaceholder')}
            className="w-full flex-1 rounded-xl border border-neutral-300 bg-neutral-50/50 px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-y min-w-0"
          />

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('teamNamesHint', { count: teamCount })}
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleLoadSampleTeams}
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100/70 transition-colors cursor-pointer"
            >
              <span dir="auto">{t('loadSampleButton')}</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefaultTeams}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <span dir="auto">{t('defaultNamesButton')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 结果与赛程诊断区 */}
      <section
        aria-live="polite"
        aria-labelledby="ff-schedule-results-heading"
        className="card p-4 sm:p-6 bg-white space-y-5 min-w-0"
      >
        {/* 结果标题 + 导出栏 */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-4 min-w-0">
          <div className="space-y-1 min-w-0">
            <h2
              id="ff-schedule-results-heading"
              dir="auto"
              className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
            >
              {t('resultsTitle')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('resultsSummary', {
                teams: schedule.teams.length,
                weeks: schedule.regularWeeks,
                playoffStart: playoffStartWeek,
                playoffEnd: playoffEndWeek,
                conflicts: schedule.diagnostics.backToBackConflicts.length,
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopySchedule}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <span dir="auto">{copiedAction === 'text' ? t('copied') : t('copyButton')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <span dir="auto">{t('exportCsv')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <span dir="auto">{t('exportTxt')}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors cursor-pointer"
            >
              <span dir="auto">{copiedAction === 'share' ? t('shareCopied') : t('shareButton')}</span>
            </button>
          </div>
        </div>

        {/* 快捷均衡度状态条 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 min-w-0">
            <p dir="auto" className="text-xs font-medium text-emerald-800">
              {t('kpiBackToBackLabel')}
            </p>
            <p dir="ltr" className="mt-1 text-base font-bold text-emerald-900 tabular-nums">
              {schedule.diagnostics.backToBackConflicts.length}
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
            <p dir="auto" className="text-xs font-medium text-neutral-600">
              {t('kpiHomeAwaySpreadLabel')}
            </p>
            <p dir="ltr" className="mt-1 text-base font-bold text-neutral-900 tabular-nums">
              &le; {schedule.diagnostics.maxHomeAwayDiff}
            </p>
          </div>
          <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-3 min-w-0">
            <p dir="auto" className="text-xs font-medium text-primary-800">
              {t('kpiMatchupSplitLabel')}
            </p>
            <p dir="auto" className="mt-1 text-sm font-bold text-primary-950 break-words">
              {schedule.divisions > 1
                ? t('kpiMatchupSplitDivValue', {
                    divGames: schedule.diagnostics.totalDivisionalGames,
                    crossGames: schedule.diagnostics.totalNonDivisionalGames,
                  })
                : t('kpiMatchupSplitSingleValue', {
                    totalGames: schedule.diagnostics.totalNonDivisionalGames,
                  })}
            </p>
          </div>
        </div>

        {/* 分区名册概览（仅在启用多分区时展示） */}
        {schedule.divisions > 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
            {Array.from({ length: schedule.divisions }, (_, d) => {
              const members = schedule.teams.filter((team) => team.divisionIndex === d);
              return (
                <div
                  key={d}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 space-y-1.5 min-w-0"
                >
                  <p dir="auto" className="text-xs font-bold uppercase tracking-wide text-primary-700">
                    {divisionLabel(d, schedule.divisions)}
                  </p>
                  <ul className="space-y-1 text-xs text-neutral-700">
                    {members.map((member) => (
                      <li key={member.id} dir="auto" className="truncate">
                        {member.name}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        {/* 视图切换标签 */}
        <div
          className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3"
          role="tablist"
          aria-label={t('viewSwitchAria')}
        >
          {(
            [
              { id: 'byWeek', label: t('byWeekTab') },
              { id: 'byTeam', label: t('byTeamTab') },
              { id: 'playoffs', label: t('playoffsTab') },
              { id: 'diagnostics', label: t('diagnosticsTab') },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${pillBase} ${activeTab === tab.id ? pillActive : pillIdle}`}
            >
              <span dir="auto">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: 按周次视图 */}
        {activeTab === 'byWeek' && (
          <div className="space-y-4 min-w-0">
            {/* 周次快速筛选 */}
            <div className="flex flex-wrap gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => setSelectedWeek(0)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  selectedWeek === 0 ? pillActive : pillIdle
                }`}
              >
                <span dir="auto">{t('allWeeksFilter')}</span>
              </button>
              {schedule.weeks.map((wk) => (
                <button
                  key={wk.week}
                  type="button"
                  onClick={() => setSelectedWeek(wk.week)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    selectedWeek === wk.week ? pillActive : pillIdle
                  }`}
                >
                  <span dir="ltr" className="tabular-nums">
                    W{wk.week}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
              {visibleWeeks.map((wk) => (
                <div
                  key={wk.week}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 space-y-2.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 pb-2">
                    <h3 dir="auto" className="text-sm font-bold text-neutral-900">
                      {t('weekLabel', { week: wk.week })}
                    </h3>
                    <span dir="ltr" className="text-xs text-neutral-500 tabular-nums">
                      {wk.matchups.length} {t('gamesUnit')}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {wk.matchups.map((m, idx) => {
                      const away = schedule.teams[m.awayId];
                      const home = schedule.teams[m.homeId];
                      return (
                        <li
                          key={`${wk.week}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200/70 bg-white px-2.5 py-2 text-xs sm:text-sm min-w-0"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span dir="auto" className="font-medium text-neutral-800 break-words">
                              {away?.name}
                            </span>
                            <span dir="ltr" className="text-xs font-semibold text-neutral-400">
                              @
                            </span>
                            <span dir="auto" className="font-semibold text-neutral-950 break-words">
                              {home?.name}
                            </span>
                          </div>
                          {schedule.divisions > 1 && (
                            <span
                              dir="auto"
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                m.isDivisional
                                  ? 'bg-primary-100 text-primary-800'
                                  : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              {m.isDivisional ? t('badgeDivisional') : t('badgeCrossDivision')}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: 按单队视图 */}
        {activeTab === 'byTeam' && (
          <div className="space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <label
                htmlFor="ff-team-select"
                dir="auto"
                className="text-sm font-semibold text-neutral-800"
              >
                {t('selectTeamLabel')}
              </label>
              <select
                id="ff-team-select"
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(Number(e.target.value))}
                dir="auto"
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 max-w-full"
              >
                {schedule.teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {schedule.divisions > 1
                      ? `${team.name} (${divisionLabel(team.divisionIndex, schedule.divisions)})`
                      : team.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('csvWeek')}
                    </th>
                    <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colVenue')}
                    </th>
                    <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colOpponent')}
                    </th>
                    <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('csvMatchupType')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {selectedTeamSchedule.map((entry) => {
                    if (!entry) return null;
                    return (
                      <tr key={entry.week}>
                        <td className="px-3 py-2 text-start whitespace-nowrap">
                          <span dir="ltr" className="font-semibold text-neutral-900 tabular-nums">
                            W{entry.week}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-start whitespace-nowrap">
                          <span
                            dir="auto"
                            className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${
                              entry.isHome
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {entry.isHome ? t('venueHome') : t('venueAway')}
                          </span>
                        </td>
                        <td dir="auto" className="px-3 py-2 text-start font-medium text-neutral-900 break-words">
                          {entry.opponentName}
                        </td>
                        <td className="px-3 py-2 text-start whitespace-nowrap">
                          <span dir="auto" className="text-xs text-neutral-600">
                            {schedule.divisions === 1
                              ? t('badgeRegular')
                              : entry.isDivisional
                                ? t('badgeDivisional')
                                : t('badgeCrossDivision')}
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

        {/* TAB 3: 季后赛顺位框架 */}
        {activeTab === 'playoffs' && (
          <div className="space-y-4 min-w-0">
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {schedule.divisions > 1
                ? t('playoffSeedingDivRule', {
                    divisions: schedule.divisions,
                    playoffTeams: schedule.playoffTeams,
                    startWeek: playoffStartWeek,
                    endWeek: playoffEndWeek,
                  })
                : t('playoffSeedingSingleRule', {
                    playoffTeams: schedule.playoffTeams,
                    startWeek: playoffStartWeek,
                    endWeek: playoffEndWeek,
                  })}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
              {schedule.playoffs.map((round) => (
                <div
                  key={round.roundKey}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 space-y-3 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-neutral-200 pb-2">
                    <h3 dir="auto" className="text-sm font-bold text-neutral-900">
                      {t(`playoffRounds.${round.roundKey}`)}
                    </h3>
                    <span
                      dir="ltr"
                      className="rounded-md bg-primary-100 px-2 py-0.5 text-xs font-semibold text-primary-800 tabular-nums"
                    >
                      W{round.week}
                    </span>
                  </div>

                  {round.byeSeeds.length > 0 && (
                    <div className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs text-primary-900">
                      <span dir="auto" className="font-semibold">
                        {t('byeLabel')}:
                      </span>{' '}
                      <span dir="ltr" className="font-mono font-bold">
                        {round.byeSeeds.join(', ')}
                      </span>
                    </div>
                  )}

                  <ul className="space-y-2">
                    {round.matchups.map((slot) => (
                      <li
                        key={slot.labelKey}
                        className="rounded-lg border border-neutral-200 bg-white p-2.5 space-y-1"
                      >
                        <p dir="auto" className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                          {t(`playoffSlots.${slot.labelKey}`)}
                        </p>
                        <p dir="ltr" className="text-sm font-bold text-neutral-900 tabular-nums">
                          {slot.topSeed} vs {slot.bottomSeed}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: 均衡度诊断与 H2H 交手矩阵 */}
        {activeTab === 'diagnostics' && (
          <div className="space-y-6 min-w-0">
            {/* 主客场与分区赛汇总表 */}
            <div className="space-y-2.5 min-w-0">
              <h3 dir="auto" className="text-base font-semibold text-neutral-900">
                {t('balanceTableTitle')}
              </h3>
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colTeam')}
                      </th>
                      {schedule.divisions > 1 && (
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('colDivision')}
                        </th>
                      )}
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colHome')}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colAway')}
                      </th>
                      {schedule.divisions > 1 && (
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('colDivGames')}
                        </th>
                      )}
                      <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colUniqueOpponents')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {schedule.diagnostics.teamBalances.map((row) => (
                      <tr key={row.teamId}>
                        <th scope="row" dir="auto" className="px-3 py-2 text-start font-semibold text-neutral-900 break-words">
                          {row.teamName}
                        </th>
                        {schedule.divisions > 1 && (
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-600 whitespace-nowrap">
                            {divisionLabel(row.divisionIndex, schedule.divisions)}
                          </td>
                        )}
                        <td className="px-3 py-2 text-start whitespace-nowrap">
                          <span dir="ltr" className="tabular-nums font-medium text-neutral-800">
                            {row.homeGames}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-start whitespace-nowrap">
                          <span dir="ltr" className="tabular-nums font-medium text-neutral-800">
                            {row.awayGames}
                          </span>
                        </td>
                        {schedule.divisions > 1 && (
                          <td className="px-3 py-2 text-start whitespace-nowrap">
                            <span dir="ltr" className="tabular-nums font-medium text-primary-700">
                              {row.divisionGames}
                            </span>
                          </td>
                        )}
                        <td className="px-3 py-2 text-start whitespace-nowrap">
                          <span dir="ltr" className="tabular-nums text-neutral-700">
                            {row.uniqueOpponents}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 对手交手次数矩阵（Head-to-Head Matrix） */}
            <div className="space-y-2.5 min-w-0">
              <div className="space-y-1">
                <h3 dir="auto" className="text-base font-semibold text-neutral-900">
                  {t('h2hMatrixTitle')}
                </h3>
                <p dir="auto" className="text-xs text-neutral-600 break-words">
                  {t('h2hMatrixHint')}
                </p>
              </div>
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('colTeam')}
                      </th>
                      {schedule.teams.map((team) => (
                        <th
                          key={team.id}
                          scope="col"
                          title={team.name}
                          className="px-2 py-2 text-start font-semibold text-neutral-600 whitespace-nowrap"
                        >
                          <span dir="ltr" className="tabular-nums">
                            T{team.id + 1}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {schedule.teams.map((rowTeam) => (
                      <tr key={rowTeam.id}>
                        <th
                          scope="row"
                          dir="auto"
                          className="px-2.5 py-1.5 text-start font-medium text-neutral-900 whitespace-nowrap"
                        >
                          <span dir="ltr" className="me-1.5 text-[11px] font-semibold text-neutral-400 tabular-nums">
                            T{rowTeam.id + 1}
                          </span>
                          {rowTeam.name}
                        </th>
                        {schedule.teams.map((colTeam) => {
                          const meetings = schedule.diagnostics.headToHead[rowTeam.id][colTeam.id];
                          const sameDiv =
                            schedule.divisions > 1 &&
                            rowTeam.divisionIndex === colTeam.divisionIndex &&
                            rowTeam.id !== colTeam.id;
                          return (
                            <td
                              key={colTeam.id}
                              className={`px-2 py-1.5 text-start whitespace-nowrap ${
                                rowTeam.id === colTeam.id
                                  ? 'bg-neutral-100 text-neutral-400'
                                  : sameDiv
                                    ? 'bg-primary-50/70 font-semibold text-primary-900'
                                    : 'text-neutral-700'
                              }`}
                            >
                              <span dir="ltr" className="tabular-nums">
                                {rowTeam.id === colTeam.id ? '—' : meetings}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
