import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const FORMAT_ROWS = [
  { key: 'snake', highlight: false },
  { key: 'thirdRoundReversal', highlight: true },
  { key: 'linear', highlight: false },
] as const;

const COMPARE_ROWS = ['goal', 'timing', 'mechanics', 'output'] as const;

/**
 * 服务端深度参考模块：
 * 1. 梦幻联赛 3 种选秀顺位制（Snake / 3RR / Linear）公平性与策略对比表
 * 2. 全流程模拟选秀（Fantasy Draft Simulator）vs 纯顺位抽签（Draft Order Generator）选型对比
 * 3. 位置稀缺权重 + 受控随机扰动 ADP 模型与 Web Crypto 零上传隐私边界
 * 4. 站内梦幻体育/随机选队集群互链
 */
export async function FantasyDraftGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.fantasyDraftSimulator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fantasy-draft-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fantasy-draft-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 种选秀顺位制（Snake / 3RR / Linear）公平性与策略对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPickFlow')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFirstPickEdge')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLeagueType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStrategy')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formats.${row.key}.name`)}
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-neutral-800 whitespace-nowrap">
                    {t(`formats.${row.key}.pickFlow`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.firstPickEdge`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.leagueType`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.strategy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 全流程模拟选秀 vs 纯顺位抽签 选型对比 */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSimulator')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColOrderGen')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.simulator`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.orderGen`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. AI 稀缺价值模型 + Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            Score = BaseADP × Scarcity × RosterNeed + CSPRNGNoise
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
            window.crypto.getRandomValues(Uint32Array) · 0 KB uploaded
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-football-team-name-generator" className={linkClass}>
          {t('linkFantasyTeamName')}
        </LocalizedLink>
        <LocalizedLink href="/random-nfl-team-generator" className={linkClass}>
          {t('linkNflTeam')}
        </LocalizedLink>
        <LocalizedLink href="/random-nba-team-generator" className={linkClass}>
          {t('linkNbaTeam')}
        </LocalizedLink>
      </div>
    </section>
  );
}
