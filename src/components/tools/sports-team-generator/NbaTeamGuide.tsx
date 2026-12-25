import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { LEAGUES, teamFullName } from '@/utils/sportsTeams';

const DIVISION_ORDER = [
  { conference: 'East', division: 'Atlantic' },
  { conference: 'East', division: 'Central' },
  { conference: 'East', division: 'Southeast' },
  { conference: 'West', division: 'Northwest' },
  { conference: 'West', division: 'Pacific' },
  { conference: 'West', division: 'Southwest' },
] as const;

const MODE_COMPARE_ROWS = ['fullLeague', 'conference', 'division', 'noRepeatMulti'] as const;

/**
 * 服务端深度参考模块：
 * 1) NBA 东西部 2 大赛区 × 6 大分区 30 支现役球队完整结构对照表
 * 2) 全联盟 / 单赛区 / 单分区 / 不重复多队抽签模式选型对比表
 * 3) Web Crypto Fisher–Yates 均匀洗牌算法与 100% 本地零上传、无商标关联边界
 * 4) 体育球队与赛事对阵集群互链
 */
export async function NbaTeamGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.nbaTeamGenerator.guide' });
  const tUi = await getTranslations({ locale, namespace: 'tools.nbaTeamGenerator.ui' });

  const divisionRows = DIVISION_ORDER.map(({ conference, division }) => {
    const teams = LEAGUES.nba.teams.filter(
      (team) => team.conference === conference && team.division === division
    );
    return {
      conference,
      division,
      count: teams.length,
      teamsSummary: teams.map((team) => `${teamFullName(team)} (${team.abbr})`).join(' · '),
    };
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="nba-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="nba-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. NBA 东西部 6 赛区 30 支球队结构参考表 */}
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
                  {t('colTeams')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {divisionRows.map((row) => (
                <tr key={row.division}>
                  <td
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-800 whitespace-nowrap"
                  >
                    {tUi(`conferences.${row.conference}`)}
                  </td>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {tUi(`divisions.${row.division}`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.count} (16.67%)
                  </td>
                  <td dir="ltr" className={`${cell} text-start text-xs sm:text-sm`}>
                    {row.teamsSummary}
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
                  30 (3.33%)
                </td>
                <td dir="auto" className={`${cell} text-start font-normal`}>
                  {t('totalNotes')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 筛选范围与抽签模式选型对比表 */}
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
                  {t('modeColMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColPool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColBestFor')}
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
                    {t(`modeRows.${rowKey}.mode`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.pool`)}
                  </td>
                  <td dir="ltr" className={`${cell} text-start font-medium tabular-nums whitespace-nowrap`}>
                    {t(`modeRows.${rowKey}.odds`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 均匀洗牌算法与本地零上传隐私边界 */}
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
            P(team) = 1 / N &middot; C(30, 2) = 435 &middot; East vs West = 225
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

      {/* 4. 相关体育与赛事工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-nba-player-generator" className={linkClass}>
          {t('linkNbaPlayer')}
        </LocalizedLink>
        <LocalizedLink href="/random-nfl-team-generator" className={linkClass}>
          {t('linkNflTeams')}
        </LocalizedLink>
        <LocalizedLink href="/random-mlb-team-generator" className={linkClass}>
          {t('linkMlbTeams')}
        </LocalizedLink>
        <LocalizedLink href="/random-nhl-team-generator" className={linkClass}>
          {t('linkNhlTeams')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
      </div>
    </section>
  );
}
