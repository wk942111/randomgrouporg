import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface MethodRow {
  key: 'exact' | 'poisson' | 'normal' | 'hypergeometric';
  paramRule: string;
  complexity: string;
  highlight?: boolean;
}

const METHOD_ROWS: readonly MethodRow[] = [
  {
    key: 'exact',
    paramRule: '1 ≤ n ≤ 10,000; 0 ≤ p ≤ 1',
    complexity: 'O(n) · IEEE-754',
    highlight: true,
  },
  {
    key: 'poisson',
    paramRule: 'n ≥ 20, p ≤ 0.05 (λ = np)',
    complexity: 'O(k)',
  },
  {
    key: 'normal',
    paramRule: 'np ≥ 5 & n(1−p) ≥ 5 (±0.5)',
    complexity: 'O(1)',
  },
  {
    key: 'hypergeometric',
    paramRule: 'n / N > 5% (finite N)',
    complexity: 'O(n)',
  },
];

interface BenchmarkRow {
  key: 'coin' | 'gacha' | 'abTest' | 'quiz';
  params: string;
  exact: string;
  poisson: string;
  normal: string;
}

const BENCHMARK_ROWS: readonly BenchmarkRow[] = [
  {
    key: 'coin',
    params: 'n=10, p=0.50, k≥5',
    exact: '62.30%',
    poisson: '55.95% (−6.35 pp)',
    normal: '62.41% (+0.10 pp)',
  },
  {
    key: 'gacha',
    params: 'n=50, p=0.02, k≥1',
    exact: '63.58%',
    poisson: '63.21% (−0.37 pp)',
    normal: '69.32% (+5.74 pp)',
  },
  {
    key: 'abTest',
    params: 'n=100, p=0.08, k≥10',
    exact: '27.80%',
    poisson: '28.34% (+0.54 pp)',
    normal: '29.02% (+1.21 pp)',
  },
  {
    key: 'quiz',
    params: 'n=20, p=0.25, k≥6',
    exact: '38.28%',
    poisson: '38.40% (+0.12 pp)',
    normal: '39.81% (+1.53 pp)',
  },
];

/**
 * 服务端深度参考模块：
 * 二项分布、泊松近似、正态近似与超几何分布适用边界及精度对照表、
 * 经典场景尾部近似误差基准表、50 抽 2% 掉率精确算例、
 * 对数伽马高精度防溢出算法与 100% 浏览器本地零上传隐私边界及集群互链。
 */
export async function BinomialGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.binomialDistributionCalculator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="binomial-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="binomial-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 二项分布、泊松近似、正态近似与超几何分布适用边界对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMethod')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAssumptions')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colParams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colComplexity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCases')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {METHOD_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`methods.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methods.${row.key}.assumptions`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                    >
                      {row.paramRule}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                    >
                      {row.complexity}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methods.${row.key}.useCases`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 经典场景精确二项概率与泊松/正态近似误差对照表 */}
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
                  {t('benchColExact')}
                </th>
                <th scope="col" className={headCell}>
                  {t('benchColPoisson')}
                </th>
                <th scope="col" className={headCell}>
                  {t('benchColNormal')}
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
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold tabular-nums text-primary-700 whitespace-nowrap"
                  >
                    {row.exact}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start tabular-nums text-neutral-600 whitespace-nowrap"
                  >
                    {row.poisson}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start tabular-nums text-neutral-600 whitespace-nowrap"
                  >
                    {row.normal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 精确算例与 Lanczos 对数伽马 + 本地零上传边界 */}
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
              <dd
                dir="ltr"
                className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums"
              >
                36.42%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 font-mono">
                P(X = 1)
              </dt>
              <dd
                dir="ltr"
                className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums"
              >
                37.16%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 font-mono">
                P(X &ge; 1)
              </dt>
              <dd
                dir="ltr"
                className="mt-0.5 text-xs sm:text-sm font-bold text-emerald-700 tabular-nums"
              >
                63.58%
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
            ln P(X=k) = ln C(n,k) + k·ln(p) + (n−k)·ln(1−p)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/hypergeometric-calculator" className={linkClass}>
          {t('linkHypergeometric')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
