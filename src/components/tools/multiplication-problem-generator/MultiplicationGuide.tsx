import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface StageRowSpec {
  key: 'starter' | 'intermediate' | 'challenge' | 'fullGrid';
  range: string;
  orderedFacts: string;
  maxProduct: string;
  highlight?: boolean;
}

const STAGE_ROWS: readonly StageRowSpec[] = [
  { key: 'starter', range: '1–5 × 1–12', orderedFacts: '60', maxProduct: '60' },
  { key: 'intermediate', range: '6–9 × 1–12', orderedFacts: '48', maxProduct: '108' },
  { key: 'challenge', range: '10–12 × 1–12', orderedFacts: '36', maxProduct: '144' },
  {
    key: 'fullGrid',
    range: '1–12 × 1–12',
    orderedFacts: '144 (78)',
    maxProduct: '144',
    highlight: true,
  },
];

const COMPARE_ROWS = ['gradeStage', 'skillGoal', 'classroomUse'] as const;

/**
 * 服务端深度参考模块：
 * 1. 1–12 乘法表精确算式组合数（144 有序 / 78 交换律去重）与分阶段速算规律表
 * 2. 乘法专项练习 vs 逆向填空练习 vs 综合四则运算选型对比表
 * 3. Web Crypto Fisher-Yates 无偏洗牌算法说明与儿童课堂 100% 本地零上传隐私边界
 * 4. 站内数学与课堂工具集群互链（LocalizedLink）
 */
export async function MultiplicationGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.multiplicationGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 text-start break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="multiplication-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="multiplication-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 1–12 乘法表分阶段精确组合数与速算规律表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('stageTableTitle')}
        </h3>
        <div
          className="overflow-x-auto rounded-xl border border-neutral-200"
          tabIndex={0}
          role="region"
          aria-labelledby="multiplication-guide-heading"
        >
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFactsCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMaxProduct')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStrategy')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STAGE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`stages.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.range}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono font-semibold text-neutral-900 tabular-nums">
                    <bdi dir="ltr">{row.orderedFacts}</bdi>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-neutral-800 tabular-nums">
                    <bdi dir="ltr">{row.maxProduct}</bdi>
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`stages.${row.key}.strategy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 乘法专项练习 vs 逆向填空练习 vs 综合四则运算选型对比 */}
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
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFocused')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColInverse')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFourOps')}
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
                    {t(`compareRows.${rowKey}.focused`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`compareRows.${rowKey}.inverse`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`compareRows.${rowKey}.fourOps`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无偏洗牌算法与儿童课堂零上传隐私边界 */}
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
            12 &times; 12 = 144 &rarr; (144 &minus; 12) / 2 + 12 = 78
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
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumberGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
        <LocalizedLink href="/bingo-card-generator" className={linkClass}>
          {t('linkBingoCard')}
        </LocalizedLink>
      </div>
    </section>
  );
}
