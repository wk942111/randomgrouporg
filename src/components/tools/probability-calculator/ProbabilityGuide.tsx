import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RuleRow {
  key: 'complement' | 'intersection' | 'union' | 'conditional' | 'totalProb' | 'bayes';
  symbol: string;
  generalFormula: string;
  independentFormula: string;
}

const RULE_ROWS: RuleRow[] = [
  {
    key: 'complement',
    symbol: 'P(¬A)',
    generalFormula: '1 − P(A)',
    independentFormula: '1 − P(A)',
  },
  {
    key: 'intersection',
    symbol: 'P(A ∩ B)',
    generalFormula: 'P(A) · P(B | A)',
    independentFormula: 'P(A) · P(B)',
  },
  {
    key: 'union',
    symbol: 'P(A ∪ B)',
    generalFormula: 'P(A) + P(B) − P(A ∩ B)',
    independentFormula: 'P(A) + P(B) − P(A)·P(B)',
  },
  {
    key: 'conditional',
    symbol: 'P(A | B)',
    generalFormula: 'P(A ∩ B) / P(B)',
    independentFormula: 'P(A)',
  },
  {
    key: 'totalProb',
    symbol: 'P(B)',
    generalFormula: 'P(A)P(B|A) + P(¬A)P(B|¬A)',
    independentFormula: 'P(B)',
  },
  {
    key: 'bayes',
    symbol: 'P(A | B)',
    generalFormula: 'P(B|A)·P(A) / P(B)',
    independentFormula: 'P(A)',
  },
];

const COMPARE_ROWS = ['definition', 'intersection', 'union', 'diagram', 'example'] as const;

/**
 * 服务端深度参考模块：
 * 基础概率 6 大核心运算规则速查表、互斥事件 vs 独立事件选型对比、
 * 贝叶斯更新数值示例、高精度运算与 Web Crypto 蒙特卡洛零上传边界说明及站内集群互链。
 */
export async function ProbabilityGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.probabilityCalculator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="probability-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="probability-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 基础概率 6 大核心运算规则速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('rulesTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRule')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSymbol')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGeneral')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colIndependent')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPitfall')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {RULE_ROWS.map((row) => (
                <tr key={row.key} className={row.key === 'bayes' ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rules.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.symbol}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.generalFormula}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono text-primary-900"
                    >
                      {row.independentFormula}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rules.${row.key}.pitfall`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 互斥事件 vs 独立事件：加法与乘法法则选型对比 */}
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
                  {t('compareColMutuallyExclusive')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColIndependent')}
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
                    {t(`compareRows.${rowKey}.mutuallyExclusive`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.independent`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 数值算例与 Web Crypto 蒙特卡洛隐私边界 */}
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
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                P(A)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                1.00%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                P(B)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                5.90%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                P(A | B)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                16.10%
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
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
            P(A | B) = [P(B | A) &times; P(A)] / [P(B | A)P(A) + P(B | &not;A)P(&not;A)]
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
        <LocalizedLink href="/random-card-generator" className={linkClass}>
          {t('linkCardGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
