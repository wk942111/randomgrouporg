import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ScaleRow {
  teams: number;
  wbMatches: number;
  lbMatches: number;
  grandFinals: string;
  totalMatches: string;
  rounds: string;
  highlight?: boolean;
}

const SCALE_ROWS: ScaleRow[] = [
  { teams: 4, wbMatches: 3, lbMatches: 2, grandFinals: '1–2', totalMatches: '6–7', rounds: '2 / 2' },
  {
    teams: 8,
    wbMatches: 7,
    lbMatches: 6,
    grandFinals: '1–2',
    totalMatches: '14–15',
    rounds: '3 / 4',
    highlight: true,
  },
  {
    teams: 16,
    wbMatches: 15,
    lbMatches: 14,
    grandFinals: '1–2',
    totalMatches: '30–31',
    rounds: '4 / 6',
    highlight: true,
  },
  {
    teams: 32,
    wbMatches: 31,
    lbMatches: 30,
    grandFinals: '1–2',
    totalMatches: '62–63',
    rounds: '5 / 8',
  },
];

const COMPARE_ROWS = ['elimination', 'matches8', 'matches16', 'runnerUp', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 4/8/16/32 队双败淘汰赛胜者组/败者组/总场次（2N-2 至 2N-1）与轮次精确对照表、
 * 双败淘汰 vs 单败淘汰 vs 瑞士制 vs 单循环赛选型对比表、
 * Web Crypto Fisher-Yates 洗牌与本地零上传隐私边界说明，以及站内集群互链。
 */
export async function DoubleEliminationGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.doubleEliminationBracket.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="double-elim-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="double-elim-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4/8/16/32 队双败淘汰赛场次与轮次精确对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scaleTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTeams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWinnersMatches')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLosersMatches')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGrandFinals')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTotalMatches')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRounds')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCALE_ROWS.map((row) => (
                <tr key={row.teams} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.teams}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.wbMatches}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.lbMatches}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.grandFinals}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.totalMatches}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-600 tabular-nums whitespace-nowrap"
                  >
                    {row.rounds}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
          {t('scaleTableNote')}
        </p>
      </div>

      {/* 2. 四大主流赛制选型对比（双败淘汰 vs 单败淘汰 vs 瑞士制 vs 单循环） */}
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
                  {t('compareColDouble')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSingle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSwiss')}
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
                    {t(`compareRows.${rowKey}.double`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.single`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.swiss`)}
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

      {/* 3. 底层随机洗牌算法与 100% 本地零上传隐私边界 */}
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
            Matches = 2N − 2 (or 2N − 1 with Reset) &nbsp;|&nbsp; LB Rounds = 2(log₂ S − 1)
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
          {t('linkSingleBracket')}
        </LocalizedLink>
        <LocalizedLink href="/swiss-tournament-generator" className={linkClass}>
          {t('linkSwiss')}
        </LocalizedLink>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobin')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
      </div>
    </section>
  );
}
