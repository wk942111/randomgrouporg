import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { FRUIT_CATEGORIES, FruitCategory } from '@/utils/fruitData';

const COMPARE_ROWS = ['vocab', 'smoothie', 'drawing', 'fullMeal'] as const;

/**
 * 服务端深度参考模块：
 * 6 大水果植物学分类速查表、专精水果随机器 vs 综合正餐随机器选型对比、
 * Web Crypto Fisher-Yates 算法与 100% 浏览器本地零上传隐私边界说明及集群互链。
 */
export async function RandomFruitGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomFruitGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fruit-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fruit-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大水果植物学分类、气候带、风味维度与代表速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('taxonomyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colClimate')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFlavor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colColors')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FRUIT_CATEGORIES.map((cat: FruitCategory) => (
                <tr key={cat}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`taxonomy.${cat}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`taxonomy.${cat}.climate`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`taxonomy.${cat}.flavor`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`taxonomy.${cat}.colors`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`taxonomy.${cat}.examples`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 专精水果随机器 vs 综合食物/正餐随机器 选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColTask')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFruitTool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMealTool')}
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
                    {t(`compareRows.${rowKey}.task`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fruitTool`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.mealTool`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法原理与 100% 浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            P(fruit) = 1 / N_filtered · Fisher-Yates (crypto.getRandomValues)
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

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-food-generator" className={linkClass}>
          {t('linkFoodGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-meal-generator" className={linkClass}>
          {t('linkMealGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-flower-generator" className={linkClass}>
          {t('linkFlowerGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-generator" className={linkClass}>
          {t('linkColorGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
