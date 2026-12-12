import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { SOCCER_LEAGUE_STATS, TOTAL_SOCCER_TEAMS } from '@/data/soccerTeams';

const MODE_COMPARE_ROWS = ['scope', 'balance', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 140 支球队 7 大联赛/国家队精确分布与单抽概率表、
 * 全池随机 vs 同联赛 vs 同星级 1v1 公平匹配选型对比、
 * Web Crypto Fisher–Yates 算法与零上传隐私边界及站内体育集群互链。
 */
export async function SoccerTeamGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.soccerTeamGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="soccer-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="soccer-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 内置 7 大球队池与精确概率分布表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('poolTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTierRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colNotes')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SOCCER_LEAGUE_STATS.map((stat) => (
                <tr key={stat.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`pools.${stat.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {stat.count}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {stat.oddsFraction} = {stat.oddsPercent}
                    </code>
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {stat.tierRange}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`pools.${stat.key}.notes`)}
                  </td>
                </tr>
              ))}
              <tr className="bg-primary-50/40 font-semibold">
                <th
                  scope="row"
                  dir="auto"
                  className="px-2.5 sm:px-3 py-2.5 text-start font-bold text-neutral-900 break-words"
                >
                  {t('poolTotalLabel')}
                </th>
                <td
                  dir="ltr"
                  className="px-2.5 sm:px-3 py-2.5 text-start font-bold text-primary-700 tabular-nums whitespace-nowrap"
                >
                  {TOTAL_SOCCER_TEAMS}
                </td>
                <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                  <code
                    dir="ltr"
                    className="rounded bg-primary-100/80 px-1.5 py-0.5 text-xs font-mono text-primary-900 tabular-nums"
                  >
                    1/{TOTAL_SOCCER_TEAMS} = {(100 / TOTAL_SOCCER_TEAMS).toFixed(2)}%
                  </code>
                </td>
                <td
                  dir="ltr"
                  className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-800 tabular-nums whitespace-nowrap"
                >
                  3.5★–5★
                </td>
                <td dir="auto" className={`${cell} text-start font-normal`}>
                  {t('poolTotalNotes')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 全池随机 vs 同联赛抽队 vs 同星级 1v1 公平匹配选型对比 */}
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
                  {t('modeColFullPool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColSameLeague')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColSameTier')}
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
                    {t(`modeRows.${rowKey}.fullPool`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.sameLeague`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.sameTier`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无偏 Fisher–Yates 洗牌算法与零上传隐私边界 */}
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
            P(team) = 1 / N · C(140, 2) = 9,730 matchups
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

      {/* 4. 体育与赛事工具集群互链 */}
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
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
      </div>
    </section>
  );
}
