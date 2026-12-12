import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ScaleRow {
  players: number;
  rounds: number;
  matchesPerRound: string;
  swissTotal: number;
  roundRobinTotal: string;
  highlight?: boolean;
}

const SCALE_ROWS: ScaleRow[] = [
  { players: 4, rounds: 2, matchesPerRound: '2', swissTotal: 4, roundRobinTotal: '6' },
  { players: 8, rounds: 3, matchesPerRound: '4', swissTotal: 12, roundRobinTotal: '28', highlight: true },
  { players: 9, rounds: 4, matchesPerRound: '4 + 1 BYE', swissTotal: 16, roundRobinTotal: '36' },
  { players: 16, rounds: 4, matchesPerRound: '8', swissTotal: 32, roundRobinTotal: '120', highlight: true },
  { players: 32, rounds: 5, matchesPerRound: '16', swissTotal: 80, roundRobinTotal: '496' },
  { players: 64, rounds: 6, matchesPerRound: '32', swissTotal: 192, roundRobinTotal: '2,016' },
];

const COMPARE_ROWS = ['rounds', 'elimination', 'matches16', 'tiebreaker', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 4–64 名选手标准瑞士轮推荐轮次与单循环总场次精确对照表、
 * 瑞士轮 vs 单淘汰 vs 单循环选型对比表、
 * Web Crypto 配对算法 + Buchholz 对手分与本地零上传隐私说明，以及站内集群互链。
 */
export async function SwissTournamentGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.swissTournamentGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="swiss-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="swiss-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4–64 名选手标准瑞士轮轮次与总场次精确对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scaleTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPlayers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRounds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPerRound')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSwissTotal')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRoundRobinTotal')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCALE_ROWS.map((row) => (
                <tr key={row.players} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.players}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.rounds}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.matchesPerRound}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.swissTotal}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-600 tabular-nums whitespace-nowrap"
                  >
                    {row.roundRobinTotal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 瑞士轮 vs 单淘汰 vs 单循环选型对比 */}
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
                  {t('compareColSwiss')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColElimination')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColRoundRobin')}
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
                  <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                    {t(`compareRows.${rowKey}.swiss`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.elimination`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.roundRobin`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层配对算法、Buchholz 破同分公式与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            R = ⌈log₂ N⌉ &nbsp;|&nbsp; Buchholz(p) = &Sigma; Points(opp)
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
            window.crypto.getRandomValues() · 0 server uploads
          </p>
        </div>
      </div>

      {/* 4. 赛事与抽签相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobin')}
        </LocalizedLink>
        <LocalizedLink href="/chess960-generator" className={linkClass}>
          {t('linkChess960')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
      </div>
    </section>
  );
}
