import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const MATRIX_ROWS = ['wheel', 'veto', 'bracket'] as const;
const SCENARIO_ROWS = ['couples', 'friends', 'teams'] as const;

/**
 * 服务端深度参考模块：
 * 1. 3 种就餐随机决策模式与菜系预算矩阵选型表
 * 2. 纯随机单抽 vs 5-2-1 否决权 vs 自定义本地餐厅转盘（情侣/朋友/团队效率与满意度对比）
 * 3. Web Crypto 拒绝采样 + 多维交集过滤 + Fisher-Yates 洗牌与浏览器本地零上传隐私边界
 * 4. 4 条饮食与决策工具集群互链
 */
export async function RestaurantDecisionGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.randomRestaurantGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="restaurant-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="restaurant-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 种就餐随机决策模式与菜系预算矩阵选型表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('matrixTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGroupSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFilters')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAntiDeadlock')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MATRIX_ROWS.map((rowKey, idx) => (
                <tr key={rowKey} className={idx === 1 ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`matrixRows.${rowKey}.mode`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`matrixRows.${rowKey}.groupSize`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`matrixRows.${rowKey}.filters`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`matrixRows.${rowKey}.antiDeadlock`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`matrixRows.${rowKey}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 情侣 / 朋友聚会 / 团队聚餐三大场景对比 */}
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
                  {t('compareColScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPureRandom')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColVeto')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCustomWheel')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCENARIO_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.pureRandom`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.veto`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.customWheel`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 5-2-1 流程公式与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('stepLabelDeal')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                5 → 2 → 1
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('stepLabelUniform')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                P = 1 / n
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('stepLabelCuisines')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                16 × 3 × 4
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
            window.crypto.getRandomValues(Uint32Array) + Fisher-Yates · #restaurant=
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
        <LocalizedLink href="/random-decision-maker" className={linkClass}>
          {t('linkDecisionMaker')}
        </LocalizedLink>
        <LocalizedLink href="/spin-the-wheel" className={linkClass}>
          {t('linkSpinWheel')}
        </LocalizedLink>
      </div>
    </section>
  );
}
