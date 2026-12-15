import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface DistributionRow {
  key: 'hypergeometric' | 'binomial';
  pmfFormula: string;
  momentsFormula: string;
  highlight?: boolean;
}

const DISTRIBUTION_ROWS: readonly DistributionRow[] = [
  {
    key: 'hypergeometric',
    pmfFormula: 'C(K, k) · C(N − K, n − k) / C(N, n)',
    momentsFormula: 'μ = nK/N, σ² = n(K/N)(1 − K/N)(N − n)/(N − 1)',
    highlight: true,
  },
  {
    key: 'binomial',
    pmfFormula: 'C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ',
    momentsFormula: 'μ = np, σ² = np(1 − p)',
  },
];

interface BenchmarkRow {
  key: 'mtg' | 'yugioh' | 'poker' | 'qa';
  params: string;
  ratio: string;
  exact: string;
  binomial: string;
}

const BENCHMARK_ROWS: readonly BenchmarkRow[] = [
  {
    key: 'mtg',
    params: 'N=60, K=4, n=7, k≥1',
    ratio: '11.67%',
    exact: '39.95%',
    binomial: '38.30% (−1.65 pp)',
  },
  {
    key: 'yugioh',
    params: 'N=40, K=3, n=5, k≥1',
    ratio: '12.50%',
    exact: '33.76%',
    binomial: '32.28% (−1.47 pp)',
  },
  {
    key: 'poker',
    params: 'N=52, K=4, n=5, k≥1',
    ratio: '9.62%',
    exact: '34.12%',
    binomial: '32.98% (−1.13 pp)',
  },
  {
    key: 'qa',
    params: 'N=200, K=10, n=20, k≥2',
    ratio: '10.00%',
    exact: '26.28%',
    binomial: '26.42% (+0.13 pp)',
  },
];

/**
 * 服务端深度参考模块：
 * 超几何分布（无放回）vs 二项分布（有放回）核心公式及适用临界条件对比表、
 * 卡牌与质检经典概率速查表、60 张牌库精确算例、对数伽马防溢出算法与本地零上传隐私边界及站内互链。
 */
export async function HypergeometricGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.hypergeometricCalculator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="hypergeometric-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="hypergeometric-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 超几何分布（无放回）与二项分布（有放回）核心公式及临界条件对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDistribution')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSampling')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormula')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMoments')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colApproximation')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DISTRIBUTION_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`dist.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dist.${row.key}.sampling`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                    >
                      {row.pmfFormula}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                    >
                      {row.momentsFormula}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dist.${row.key}.approx`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 经典卡牌起手与抽样基准对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('benchmarkTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('benchColScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('benchColParams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('benchColRatio')}
                </th>
                <th scope="col" className={headCell}>
                  {t('benchColExact')}
                </th>
                <th scope="col" className={headCell}>
                  {t('benchColBinomial')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BENCHMARK_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`bench.${row.key}`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.params}
                    </code>
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start tabular-nums text-neutral-700 whitespace-nowrap">
                    {row.ratio}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-semibold tabular-nums text-primary-700 whitespace-nowrap">
                    {row.exact}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start tabular-nums text-neutral-600 whitespace-nowrap">
                    {row.binomial}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 数值算例与 Lanczos 对数伽马 + 本地零上传边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('exampleTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('exampleBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 font-mono">
                P(X = 0)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                60.05%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 font-mono">
                P(X = 1)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                33.63%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 font-mono">
                P(X &ge; 1)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-emerald-700 tabular-nums">
                39.95%
              </dd>
            </div>
          </dl>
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
            ln P(X=k) = ln C(K,k) + ln C(N−K,n−k) − ln C(N,n)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/binomial-distribution-calculator" className={linkClass}>
          {t('linkBinomial')}
        </LocalizedLink>
        <LocalizedLink href="/random-card-generator" className={linkClass}>
          {t('linkCardGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/poker-hand-generator" className={linkClass}>
          {t('linkPokerHand')}
        </LocalizedLink>
        <LocalizedLink href="/raffle-winner-picker" className={linkClass}>
          {t('linkRafflePicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
