import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface MathRefRow {
  key: 'sigma1' | 'sigma2' | 'sigma3' | 'uniformMean' | 'uniformVar';
  formula: string;
  exactValue: string;
  highlight?: boolean;
}

const MATH_REF_ROWS: MathRefRow[] = [
  { key: 'sigma1', formula: 'μ ± 1σ', exactValue: '68.27%', highlight: true },
  { key: 'sigma2', formula: 'μ ± 2σ', exactValue: '95.45%' },
  { key: 'sigma3', formula: 'μ ± 3σ', exactValue: '99.73%' },
  { key: 'uniformMean', formula: '(a + b) / 2', exactValue: '0.50 (on [0, 1])' },
  { key: 'uniformVar', formula: '(b − a)² / 12', exactValue: 'σ = (b − a) / √12' },
];

const COMPARE_ROWS = ['domain', 'shape', 'method', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 正态分布 68-95-99.7 经验法则与均匀分布核心数学参数表、
 * 随机整数 vs 连续均匀小数 vs 正态分布（Box-Muller）选型对比、
 * 53-bit Web Crypto 与浏览器本地零上传隐私边界及站内集群互链。
 */
export async function DecimalDistributionGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.decimalGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="decimal-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="decimal-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 正态分布 68-95-99.7 法则与均匀分布数学参数表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('mathTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colParameter')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormula')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExactValue')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colNotes')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MATH_REF_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`mathRows.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.formula}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono font-semibold text-primary-800"
                    >
                      {row.exactValue}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`mathRows.${row.key}.note`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 随机整数 vs 连续均匀小数 vs 正态分布（Box-Muller）选型对比 */}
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
                  {t('compareColInteger')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColUniform')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNormal')}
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
                    {t(`compareRows.${rowKey}.integer`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.uniform`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.normal`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Box-Muller 公式与 53-bit Web Crypto 零上传隐私边界 */}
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
            Z₀ = √(−2 ln U₁) · cos(2π U₂), &nbsp; X = μ + σ · Z₀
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
            u = (Uint21 × 2³² + Uint32) / 2⁵³ ∈ (0, 1)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumberGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathProblem')}
        </LocalizedLink>
        <LocalizedLink href="/lottery-number-generator" className={linkClass}>
          {t('linkLotteryNumber')}
        </LocalizedLink>
      </div>
    </section>
  );
}
