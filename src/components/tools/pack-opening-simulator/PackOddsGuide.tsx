import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface MechanicRow {
  key: 'bernoulli' | 'hardOnly' | 'softHard' | 'generous';
  baseRate: string;
  pityTrigger: string;
  expectedPulls: string;
  varianceBound: string;
  highlight?: boolean;
}

const MECHANIC_ROWS: readonly MechanicRow[] = [
  {
    key: 'bernoulli',
    baseRate: '1.0%',
    pityTrigger: '—',
    expectedPulls: '100.00 (1.00%)',
    varianceBound: 'SD 99.50 · ∞ (99% ≤ 459)',
  },
  {
    key: 'hardOnly',
    baseRate: '1.0%',
    pityTrigger: '80',
    expectedPulls: '55.25 (1.81%)',
    varianceBound: 'SD 27.96 · ≤ 80',
  },
  {
    key: 'softHard',
    baseRate: '1.0%',
    pityTrigger: '65 (+6%/pull) / 80',
    expectedPulls: '49.89 (2.00%)',
    varianceBound: 'SD 23.49 · ≤ 80',
    highlight: true,
  },
  {
    key: 'generous',
    baseRate: '3.0%',
    pityTrigger: '36 (+6%/pull) / 50',
    expectedPulls: '23.37 (4.28%)',
    varianceBound: 'SD 14.14 · ≤ 50',
  },
] as const;

const COMPARE_ROWS = ['expectedCost', 'variance', 'fairness'] as const;

/**
 * 服务端深度参考模块：
 * 无保底独立抽卡与软/硬保底机制理论期望对比表、独立伯努利 vs 软/硬保底机制选型对比、
 * Web Crypto 离散概率反演与零上传隐私边界说明及概率统计工具集群互链。
 */
export async function PackOddsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.packOpeningSimulator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="pack-odds-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="pack-odds-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 无保底独立抽卡与软/硬保底机制理论期望对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('oddsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMechanic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBaseRate')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPityTrigger')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExpectedPulls')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWorstCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MECHANIC_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`mechanics.${row.key}`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm text-neutral-800 tabular-nums">
                      {row.baseRate}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm text-neutral-800 tabular-nums">
                      {row.pityTrigger}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm font-semibold text-primary-700 tabular-nums">
                      {row.expectedPulls}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs text-neutral-700 tabular-nums">
                      {row.varianceBound}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 纯独立伯努利抽卡 vs 软/硬保底机制选型对比 */}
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
                  {t('compareColBernoulli')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPity')}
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
                    {t(`compareRows.${rowKey}.bernoulli`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.pity`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层概率算法与零上传纯教育模拟边界 */}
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
            E[T] = &Sigma; k &middot; P(T = k),&nbsp; p_eff = 1 / E[T]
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
            window.crypto.getRandomValues() &rarr; u &isin; [0, 1)
          </p>
        </div>
      </div>

      {/* 4. 概率与随机卡牌工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/probability-calculator" className={linkClass}>
          {t('linkProbability')}
        </LocalizedLink>
        <LocalizedLink href="/binomial-distribution-calculator" className={linkClass}>
          {t('linkBinomial')}
        </LocalizedLink>
        <LocalizedLink href="/hypergeometric-calculator" className={linkClass}>
          {t('linkHypergeometric')}
        </LocalizedLink>
        <LocalizedLink href="/random-card-generator" className={linkClass}>
          {t('linkRandomCard')}
        </LocalizedLink>
      </div>
    </section>
  );
}
