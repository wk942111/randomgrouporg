import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const BODY_ROWS = ['sports', 'suv', 'sedan', 'pickup', 'hatchback', 'classic'] as const;
const COMPARE_ROWS = ['poolScope', 'balance', 'surprise', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 6 大汽车车身分类与动力驱动布局随机抽样维度表
 * 2. 精准筛选抽车 vs 全量无约束盲抽选型对比
 * 3. Web Crypto 拒绝采样与无放回抽样算法说明 + 浏览器本地零上传隐私边界
 * 4. 站内相关工具集群互链（LocalizedLink）
 */
export async function RandomCarGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomCarGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="random-car-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="random-car-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大汽车车身分类与动力驱动布局随机抽样维度表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('bodyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colBody')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStructure')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDrivetrain')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEraSpan')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUsage')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BODY_ROWS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`bodyRows.${key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`bodyRows.${key}.structure`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-neutral-800 whitespace-nowrap">
                    {t(`bodyRows.${key}.drivetrain`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-neutral-700 whitespace-nowrap">
                    {t(`bodyRows.${key}.eraSpan`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`bodyRows.${key}.usage`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 精准筛选抽车 vs 全量无约束随机盲抽选型对比 */}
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
                  {t('compareColFiltered')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBlind')}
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
                    {t(`compareRows.${rowKey}.filtered`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.blind`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法原理与浏览器本地零上传隐私边界 */}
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
        <LocalizedLink href="/vin-generator" className={linkClass}>
          {t('linkVinGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-generator" className={linkClass}>
          {t('linkColorGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-game-generator" className={linkClass}>
          {t('linkGameGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
