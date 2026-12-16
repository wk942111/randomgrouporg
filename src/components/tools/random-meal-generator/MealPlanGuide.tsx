import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const DIET_ROWS = [
  { key: 'regular', prepRange: '10–45 min' },
  { key: 'vegetarian', prepRange: '10–35 min' },
  { key: 'vegan', prepRange: '10–45 min' },
  { key: 'lowCarb', prepRange: '10–30 min' },
  { key: 'glutenFree', prepRange: '10–40 min' },
  { key: 'mediterranean', prepRange: '12–40 min' },
] as const;

const COMPARE_ROWS = ['balance', 'variety', 'execution', 'idealFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 6 种常见饮食模式宏量结构与备餐时长对比表；
 * 2. 单品随机食物抽签 vs 结构化完整餐食/周计划生成选型对比；
 * 3. Web Crypto 无偏洗牌算法、结构化膳食库与 100% 浏览器本地零上传隐私边界；
 * 4. 相关工具集群互链。
 */
export async function MealPlanGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomMealGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="meal-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="meal-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 种常见饮食模式宏量结构与备餐时长对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('dietTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDiet')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCarbs')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProtein')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPrepTime')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIET_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`dietRows.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dietRows.${row.key}.carbs`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dietRows.${row.key}.protein`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-medium text-neutral-800 tabular-nums"
                    >
                      {row.prepRange}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dietRows.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="text-xs text-neutral-500 break-words">
          {t('dietTableNote')}
        </p>
      </div>

      {/* 2. 单品随机食物抽签 vs 结构化完整餐食/周计划生成选型对比 */}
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
                  {t('compareColSingleFood')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStructuredMeal')}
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
                    {t(`compareRows.${rowKey}.singleFood`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start bg-primary-50/30`}>
                    {t(`compareRows.${rowKey}.structuredMeal`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法约束抽样与零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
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
        <LocalizedLink href="/random-food-generator" className={linkClass}>
          {t('linkFoodGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-workout-generator" className={linkClass}>
          {t('linkWorkoutGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/chore-wheel" className={linkClass}>
          {t('linkChoreWheel')}
        </LocalizedLink>
      </div>
    </section>
  );
}
