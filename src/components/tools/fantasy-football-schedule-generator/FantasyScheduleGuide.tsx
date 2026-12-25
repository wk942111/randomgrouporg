import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface LeaguePresetRow {
  key: 'teams8' | 'teams10' | 'teams12' | 'teams14' | 'teams16';
  size: string;
  regularWeeks: string;
  highlight?: boolean;
}

const LEAGUE_PRESET_ROWS: LeaguePresetRow[] = [
  { key: 'teams8', size: '8', regularWeeks: '13–14' },
  { key: 'teams10', size: '10', regularWeeks: '13–14' },
  { key: 'teams12', size: '12', regularWeeks: '14', highlight: true },
  { key: 'teams14', size: '14', regularWeeks: '13–14' },
  { key: 'teams16', size: '16', regularWeeks: '14' },
];

const SOS_ROWS = ['sosFairness', 'rivalryGames', 'playoffSeeding', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 8–16 队梦幻橄榄球联赛标准配置表、无分区 vs 双分区 vs 三分区 SOS 公平性对比、
 * Berger 圆桌算法与 Web Crypto 零上传隐私边界说明及站内工具集群互链。
 */
export async function FantasyScheduleGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.fantasyFootballScheduleGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="ff-schedule-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="ff-schedule-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 8–16 队梦幻橄榄球联赛常规赛周次、分区与季后赛标准配置表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('configTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colLeagueSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDivisions')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRegularWeeks')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPlayoffs')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCoverage')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {LEAGUE_PRESET_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <span dir="ltr" className="tabular-nums">
                      {row.size}
                    </span>{' '}
                    <span dir="auto">{t('teamsLabel')}</span>
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`presets.${row.key}.divisions`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.regularWeeks}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`presets.${row.key}.playoffs`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`presets.${row.key}.coverage`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 无分区纯循环 vs 双分区 vs 三分区在 14 周常规赛中的 SOS 公平性对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNoDiv')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColTwoDiv')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColThreeDiv')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SOS_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.noDiv`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.twoDiv`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.threeDiv`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Berger 圆桌算法与 Web Crypto 零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            Berger(N) = N&minus;1 rounds &middot; |H&minus;A| &le; 1 &middot; Back-to-Back = 0
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues() &rarr; Fisher-Yates (0 server uploads)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobin')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-football-team-name-generator" className={linkClass}>
          {t('linkTeamNames')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
      </div>
    </section>
  );
}
