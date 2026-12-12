import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface OddsRow {
  poolSize: string;
  ticketsHeld: '1' | '5';
  draw1: string;
  draw3: string;
  draw10: string;
  highlight?: boolean;
}

/**
 * 基于精确超几何分布无放回公式 P = 1 - C(N - k, m) / C(N, m) 预先验算的精确中奖概率：
 * N = 总奖券数，k = 单人持票数，m = 无放回抽取奖项数。
 */
const ODDS_ROWS: OddsRow[] = [
  { poolSize: '50', ticketsHeld: '1', draw1: '2.00%', draw3: '6.00%', draw10: '20.00%' },
  { poolSize: '50', ticketsHeld: '5', draw1: '10.00%', draw3: '27.60%', draw10: '68.94%', highlight: true },
  { poolSize: '100', ticketsHeld: '1', draw1: '1.00%', draw3: '3.00%', draw10: '10.00%' },
  { poolSize: '100', ticketsHeld: '5', draw1: '5.00%', draw3: '14.40%', draw10: '41.62%', highlight: true },
  { poolSize: '500', ticketsHeld: '1', draw1: '0.20%', draw3: '0.60%', draw10: '2.00%' },
  { poolSize: '500', ticketsHeld: '5', draw1: '1.00%', draw3: '2.98%', draw10: '9.65%', highlight: true },
  { poolSize: '1,000', ticketsHeld: '1', draw1: '0.10%', draw3: '0.30%', draw10: '1.00%' },
  { poolSize: '1,000', ticketsHeld: '5', draw1: '0.50%', draw3: '1.49%', draw10: '4.91%', highlight: true },
];

const COMPARE_ROWS = ['tiers', 'weights', 'dedupe', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 精确无放回抽奖中奖概率表、三类抽签工具选型对比、
 * Web Crypto Fisher-Yates 无偏算法与浏览器本地零上传隐私边界、站内集群互链。
 */
export async function RaffleGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.raffleWinnerPicker.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="raffle-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="raffle-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 精确无放回中奖概率参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('oddsTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('oddsTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPoolSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTicketsHeld')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDraw1')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDraw3')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDraw10')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ODDS_ROWS.map((row) => (
                <tr
                  key={`${row.poolSize}-${row.ticketsHeld}`}
                  className={row.highlight ? 'bg-primary-50/40' : undefined}
                >
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.poolSize}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.ticketsHeld}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-800 tabular-nums whitespace-nowrap"
                  >
                    {row.draw1}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-800 tabular-nums whitespace-nowrap"
                  >
                    {row.draw3}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.draw10}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p
          dir="ltr"
          className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-mono text-neutral-700 break-all"
        >
          P(win &ge; 1) = 1 &minus; C(N &minus; k, m) / C(N, m)
        </p>
      </div>

      {/* 2. 多奖项抽奖 vs 单名抽取器 vs 加权随机抽取 选型对比表 */}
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
                  {t('compareColRaffle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColName')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWeighted')}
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
                  <td dir="auto" className={`${cell} text-start bg-primary-50/30 font-medium text-neutral-900`}>
                    {t(`compareRows.${rowKey}.raffle`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.name`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.weighted`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 无偏算法与浏览器本地零上传隐私边界 */}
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
            window.crypto.getRandomValues() &rarr; Fisher&ndash;Yates (no replacement)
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

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/lottery-number-generator" className={linkClass}>
          {t('linkLotteryNumbers')}
        </LocalizedLink>
        <LocalizedLink href="/spin-the-wheel" className={linkClass}>
          {t('linkSpinWheel')}
        </LocalizedLink>
      </div>
    </section>
  );
}
