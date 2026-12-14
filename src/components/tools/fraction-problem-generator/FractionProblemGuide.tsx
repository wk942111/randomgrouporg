import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RuleRowSpec {
  key: 'likeAddSub' | 'unlikeAddSub' | 'multiply' | 'divide';
  formula: string;
  example: string;
}

const RULE_ROWS: readonly RuleRowSpec[] = [
  {
    key: 'likeAddSub',
    formula: 'a/d ± b/d = (a ± b) / d',
    example: '3/8 + 1/8 = 4/8 = 1/2',
  },
  {
    key: 'unlikeAddSub',
    formula: 'a/b ± c/d = (a·d ± c·b) / (b·d)',
    example: '2/3 + 1/4 = 8/12 + 3/12 = 11/12',
  },
  {
    key: 'multiply',
    formula: '(a/b) × (c/d) = (a·c) / (b·d)',
    example: '3/4 × 2/5 = 6/20 = 3/10',
  },
  {
    key: 'divide',
    formula: '(a/b) ÷ (c/d) = (a/b) × (d/c)',
    example: '3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8 = 1 7/8',
  },
];

const COMPARE_ROWS = ['gradeLevel', 'mathObjective', 'classroomFit'] as const;

/**
 * 服务端深度参考模块：
 * 1. 分数四则运算规则速查表（同分母加减、异分母通分加减、乘法、除法倒数相乘公式、化简步骤与例题）
 * 2. 分数专项练习题 vs 综合四则运算题 vs 乘法口诀专项练习教学选型对比表
 * 3. Web Crypto 随机出题 + 欧几里得 GCD 自动约分算法说明，以及儿童/课堂零上传隐私边界
 * 4. 站内数学与课堂工具集群互链（LocalizedLink）
 */
export async function FractionProblemGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.fractionProblemGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 text-start break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fraction-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fraction-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 分数四则运算规则速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('rulesTableTitle')}
        </h3>
        <div
          className="overflow-x-auto rounded-xl border border-neutral-200"
          tabIndex={0}
          role="region"
          aria-labelledby="fraction-guide-heading"
        >
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colOperation')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormula')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSteps')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExample')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {RULE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rules.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap align-top">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.formula}
                    </code>
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`rules.${row.key}.steps`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap align-top">
                    <bdi
                      dir="ltr"
                      className="font-mono text-xs font-semibold text-primary-800 tabular-nums"
                    >
                      {row.example}
                    </bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 教学选型对比：分数专项 vs 综合四则运算 vs 乘法口诀专项 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFractions')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColGeneralMath')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMultiplication')}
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
                  <td dir="auto" className={cell}>
                    {t(`compareRows.${rowKey}.fractions`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`compareRows.${rowKey}.generalMath`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`compareRows.${rowKey}.multiplication`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 随机出题与欧几里得 GCD 约分算法 + 儿童课堂零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all tabular-nums"
          >
            gcd(a, b) = gcd(b, a mod b) &middot; lcm(a, b) = |a &times; b| / gcd(a, b)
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

      {/* 4. 站内数学与课堂工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathProblem')}
        </LocalizedLink>
        <LocalizedLink href="/multiplication-problem-generator" className={linkClass}>
          {t('linkMultiplication')}
        </LocalizedLink>
        <LocalizedLink href="/random-decimal-generator" className={linkClass}>
          {t('linkDecimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
      </div>
    </section>
  );
}
