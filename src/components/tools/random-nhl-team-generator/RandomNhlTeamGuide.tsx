import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  NHL_DIVISION_STATS,
  TOTAL_CANADA_TEAMS,
  TOTAL_NHL_TEAMS,
  TOTAL_US_TEAMS,
} from './nhlTeams';

const MODE_COMPARE_ROWS = ['scope', 'pairing', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1) NHL 2 大赛区 × 4 大分区 32 支现役球队完整结构对照表（含美加分布与单抽概率）
 * 2) 单队随机选队 vs 跨赛区/同分区随机对阵 vs NHL 锦标赛批量抽签选型对比
 * 3) Web Crypto window.crypto.getRandomValues() 均匀抽样数学原理与 100% 本地零上传边界
 * 4) 体育随机与赛事对阵集群互链
 */
export async function RandomNhlTeamGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomNhlTeamGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="nhl-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="nhl-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. NHL 2 大赛区 × 4 大分区完整 32 支现役球队结构对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('divisionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colConference')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDivision')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSplit')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTeams')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {NHL_DIVISION_STATS.map((stat) => (
                <tr key={stat.division}>
                  <td
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-800 whitespace-nowrap"
                  >
                    {t(`conferences.${stat.conference}`)}
                  </td>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`divisions.${stat.division}`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {stat.count} ({stat.oddsPercent})
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {stat.usCount} US · {stat.caCount} CA
                  </td>
                  <td dir="ltr" className={`${cell} text-start text-xs sm:text-sm`}>
                    {stat.teamsSummary}
                  </td>
                </tr>
              ))}
              <tr className="bg-primary-50/40 font-semibold">
                <th
                  scope="row"
                  colSpan={2}
                  dir="auto"
                  className="px-2.5 sm:px-3 py-2.5 text-start font-bold text-neutral-900 break-words"
                >
                  {t('totalLabel')}
                </th>
                <td
                  dir="ltr"
                  className="px-2.5 sm:px-3 py-2.5 text-start font-bold text-primary-700 tabular-nums whitespace-nowrap"
                >
                  {TOTAL_NHL_TEAMS} (3.13%)
                </td>
                <td
                  dir="ltr"
                  className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-800 tabular-nums whitespace-nowrap"
                >
                  {TOTAL_US_TEAMS} US · {TOTAL_CANADA_TEAMS} CA
                </td>
                <td dir="auto" className={`${cell} text-start font-normal`}>
                  {t('totalNotes')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 抽签模式选型对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modeColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColSingle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColMatchup')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColBatch')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.single`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.matchup`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.batch`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 均匀抽样算法与零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            P(team) = 1 / N · C(32, 2) = 496 · East vs West = 256
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. 体育球队与赛事对阵集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-nfl-team-generator" className={linkClass}>
          {t('linkNflTeams')}
        </LocalizedLink>
        <LocalizedLink href="/random-nba-team-generator" className={linkClass}>
          {t('linkNbaTeams')}
        </LocalizedLink>
        <LocalizedLink href="/random-mlb-team-generator" className={linkClass}>
          {t('linkMlbTeams')}
        </LocalizedLink>
        <LocalizedLink href="/random-soccer-team-generator" className={linkClass}>
          {t('linkSoccerTeams')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
      </div>
    </section>
  );
}
