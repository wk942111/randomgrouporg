import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface LayoutRow {
  key: 'tricolor' | 'cross' | 'starCrescent' | 'stripes' | 'emblem';
  ratios: string;
}

const LAYOUT_ROWS: LayoutRow[] = [
  { key: 'tricolor', ratios: '2:3 · 1:2 · 3:5' },
  { key: 'cross', ratios: '28:37 · 1:1 · 1:2' },
  { key: 'starCrescent', ratios: '2:3 · 1:2 · 1.219:1' },
  { key: 'stripes', ratios: '10:19 · 2:3 · 11:28' },
  { key: 'emblem', ratios: '2:3 · 7:10 · 1:2' },
];

const METHOD_ROWS = ['focus', 'strength', 'classroomTip'] as const;

/**
 * 服务端深度参考模块：
 * 世界各国国旗构图类型/纵横比对照表、按大洲探索 vs 按色彩构图对比选型表、
 * Web Crypto 离线矢量渲染与零上传隐私边界说明，以及地理工具集群互链。
 */
export async function FlagReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomFlagGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="flag-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="flag-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 世界各国国旗常见构图类型、比例规范与典型代表对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('layoutTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRatios')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFeatures')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMemoryTip')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {LAYOUT_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`layouts.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.ratios}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`layouts.${row.key}.features`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`layouts.${row.key}.examples`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`layouts.${row.key}.memoryTip`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 按大洲探索 vs 按色彩/构图相似性辨识方法选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('methodCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('methodCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('methodColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColContinent')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColVisual')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {METHOD_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`methodRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.byContinent`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.byVisual`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法透明度与纯离线矢量零上传边界 */}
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

      {/* 4. 地理工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountryGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-city-generator" className={linkClass}>
          {t('linkCityGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-state-generator" className={linkClass}>
          {t('linkStateGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
