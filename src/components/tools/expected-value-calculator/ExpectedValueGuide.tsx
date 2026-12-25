import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ScenarioRow {
  key: 'fairCoin' | 'dieRoll' | 'euRoulette' | 'usRoulette' | 'lottery';
  range: string;
  ev: string;
  sd: string;
  highlight?: boolean;
}

const SCENARIO_ROWS: ScenarioRow[] = [
  { key: 'fairCoin', range: '-$1 to +$1', ev: '$0.00', sd: '$1.00' },
  { key: 'dieRoll', range: '1 to 6', ev: '3.50', sd: '1.71' },
  { key: 'euRoulette', range: '-$1 to +$1', ev: '-$0.0270', sd: '$1.00', highlight: true },
  { key: 'usRoulette', range: '-$1 to +$1', ev: '-$0.0526', sd: '$1.00' },
  { key: 'lottery', range: '-$2 to +$498', ev: '-$0.70', sd: '$16.07' },
];

const METRIC_ROWS = ['definition', 'skewedBehavior', 'decisionRisk', 'bestUse'] as const;

/**
 * 服务端深度参考模块：
 * 1. 常见随机游戏与概率场景单次数学期望对照表（骰子/轮盘/彩票/抛硬币）
 * 2. 数学期望 E(X) 与中位数/众数在高度偏态收益分布中的选型与误导风险对比
 * 3. 精确公式（E(X)、Var(X)、σ）与 Web Crypto 10,000 轮蒙特卡洛零上传边界说明
 * 4. 概率与随机工具集群互链
 */
export async function ExpectedValueGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.expectedValueCalculator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="ev-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="ev-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 常见随机游戏与概率场景单次数学期望对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scenarioTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEv')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSd')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConclusion')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCENARIO_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scenarios.${row.key}.name`)}
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm text-neutral-800 whitespace-nowrap tabular-nums">
                    {row.range}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm font-semibold text-primary-800 whitespace-nowrap tabular-nums">
                    {row.ev}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm text-neutral-700 whitespace-nowrap tabular-nums">
                    {row.sd}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenarios.${row.key}.conclusion`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 数学期望 E(X) vs 中位数 / 众数：偏态收益分布的决策风险对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('metricCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('metricCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('metricColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('metricColEv')}
                </th>
                <th scope="col" className={headCell}>
                  {t('metricColMedian')}
                </th>
                <th scope="col" className={headCell}>
                  {t('metricColMode')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {METRIC_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`metricRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`metricRows.${rowKey}.ev`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`metricRows.${rowKey}.median`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`metricRows.${rowKey}.mode`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 精确计算公式与 Web Crypto 本地 10,000 轮蒙特卡洛零上传边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('formulaTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('formulaBody')}
          </p>
          <div className="space-y-1.5">
            <p
              dir="ltr"
              className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
            >
              E(X) = &mu; = &sum; x&#7522; &middot; p&#7522;
            </p>
            <p
              dir="ltr"
              className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
            >
              Var(X) = &sum; (x&#7522; &minus; &mu;)&sup2; &middot; p&#7522; &nbsp;|&nbsp; &sigma; = &radic;Var(X)
            </p>
          </div>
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
            CDF Binary Search &middot; 10,000 Web Crypto Trials &middot; 0 Bytes Uploaded
          </p>
        </div>
      </div>

      {/* 4. 相关概率与随机工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/probability-calculator" className={linkClass}>
          {t('linkProbabilityCalculator')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkFlipCoin')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
