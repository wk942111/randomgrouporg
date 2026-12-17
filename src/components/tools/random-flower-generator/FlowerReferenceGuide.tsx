import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const SEASON_KEYS = ['spring', 'summer', 'autumn', 'winter'] as const;
const COMPARE_ROW_KEYS = ['goal', 'realism', 'palette', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 四季观赏花卉与花语色系参考表、双维约束筛选 vs 跨季纯随机混搭选型对比、
 * Web Crypto 无放回采样算法与浏览器零上传隐私边界、以及相关工具集群互链。
 */
export async function FlowerReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomFlowerGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="flower-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="flower-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 四季代表性观赏花卉、花期、花语与色系搭配参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('seasonTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSeason')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFlowers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colColors')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMeaning')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRole')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SEASON_KEYS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`seasons.${key}.season`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`seasons.${key}.flowers`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`seasons.${key}.colors`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`seasons.${key}.meaning`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`seasons.${key}.role`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 双维约束筛选 vs 跨季纯随机混搭选型对比 */}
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
                  {t('compareColConstrained')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCrossSeason')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROW_KEYS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.constrained`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.crossSeason`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无放回采样算法与 100% 本地零上传隐私边界 */}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates(pool) &rarr; slice(0, k)
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <span
              dir="ltr"
              className="rounded bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-700"
            >
              #B91C1C
            </span>
            <span
              dir="ltr"
              className="rounded bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-700"
            >
              #7C3AED
            </span>
            <span
              dir="ltr"
              className="rounded bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono text-neutral-700"
            >
              #FACC15
            </span>
          </div>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkColorPalette')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-generator" className={linkClass}>
          {t('linkColorGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-fact-generator" className={linkClass}>
          {t('linkFactGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
