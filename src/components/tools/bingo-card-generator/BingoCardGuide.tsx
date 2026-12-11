import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const SPEC_ROWS = [
  {
    key: 'ball75',
    grid: '5×5',
    formula: 'P(15,5)⁴ × P(15,4) ≈ 5.52 × 10²⁶',
  },
  {
    key: 'ball90',
    grid: '3×9',
    formula: '≈ 2.24 × 10¹⁹',
  },
  {
    key: 'custom3',
    grid: '3×3',
    formula: 'P(N, 8) (8! = 40,320)',
  },
  {
    key: 'custom4',
    grid: '4×4',
    formula: 'P(N, 16) (16! ≈ 2.09 × 10¹³)',
  },
  {
    key: 'custom5',
    grid: '5×5',
    formula: 'P(N, 24) (24! ≈ 6.20 × 10²³)',
  },
] as const;

const WORKFLOW_ROWS = ['playOnline', 'exportBatch'] as const;

/**
 * 专属服务端 GEO 深度参考模块：
 * 1. 75 球标准卡 vs 90 球英式卡 vs 自定义词卡（3×3/4×4/5×5）规格与唯一组合数对照表
 * 2. 在线交互打勾 vs 批量导出发卡选型对比
 * 3. Web Crypto Fisher-Yates 无偏洗牌算法与浏览器本地零上传隐私边界
 * 4. 站内宾果与课堂工具集群互链
 */
export async function BingoCardGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.bingoCardGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="bingo-card-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0"
    >
      <h2
        id="bingo-card-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 一、宾果卡规格与唯一组合数对照表 */}
      <div className="mt-6 space-y-3 min-w-0">
        <div className="min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('specTableTitle')}
          </h3>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('specTableIntro')}
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGrid')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFree')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombinations')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SPEC_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`specs.${row.key}.name`)}
                  </th>
                  <td dir="ltr" className={`${cell} font-mono whitespace-nowrap tabular-nums`}>
                    {row.grid}
                  </td>
                  <td dir="auto" className={`${cell} break-words`}>
                    {t(`specs.${row.key}.range`)}
                  </td>
                  <td dir="auto" className={`${cell} break-words`}>
                    {t(`specs.${row.key}.free`)}
                  </td>
                  <td dir="ltr" className={`${cell} font-mono text-xs sm:text-sm whitespace-nowrap tabular-nums`}>
                    {row.formula}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 二、在线交互打勾 vs 批量导出发卡选型对比 */}
      <div className="mt-8 pt-6 border-t border-neutral-100 space-y-3 min-w-0">
        <div className="min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('workflowTitle')}
          </h3>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('workflowIntro')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {WORKFLOW_ROWS.map((key) => (
            <div
              key={key}
              className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 space-y-2 min-w-0"
            >
              <h4 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t(`workflows.${key}.title`)}
              </h4>
              <p dir="auto" className="text-sm leading-relaxed text-neutral-600 break-words">
                {t(`workflows.${key}.body`)}
              </p>
              <p dir="auto" className="text-xs font-medium text-primary-800 break-words">
                {t(`workflows.${key}.bestFor`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 三、随机算法公平性与本地零上传隐私边界 */}
      <div className="mt-6 rounded-xl border border-primary-100 bg-primary-50/50 p-4 space-y-2 min-w-0">
        <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
          {t('fairnessTitle')}
        </h3>
        <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
          {t('fairnessBody')}
        </p>
      </div>

      {/* 四、站内集群互链 */}
      <p className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
        <span dir="auto">{t('moreToolsLabel')}</span>
        <LocalizedLink href="/bingo-number-generator" className={linkClass}>
          {t('linkBingoCaller')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
      </p>
    </section>
  );
}
