import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TOTAL_FISH_COUNT } from '@/utils/fishData';

const ZONE_KEYS = ['coralReef', 'freshwater', 'brackish', 'pelagic', 'deepSea'] as const;
const COMPARE_ROWS = ['streamlining', 'coloration', 'teaching'] as const;

/**
 * 服务端深度参考模块（挂载至 <ToolPage reference={...}>）：
 * 1. 5 大水生生态带鱼类体型、水层习性与视觉色彩特征对照表
 * 2. 热带珊瑚礁鱼、淡水水族鱼、远洋洄游鱼与深海生物发光鱼选型对比
 * 3. 150+ 离线词库 + Web Crypto Fisher-Yates 无偏无放回抽样与零上传隐私边界
 * 4. 相关生物与配色工具集群互链
 */
export async function RandomFishGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomFishGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fish-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fish-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro', { count: TOTAL_FISH_COUNT })}
        </p>
      </div>

      {/* 1. 5 大水生生态带鱼类特征对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('zoneTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colZone')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSalinityDepth')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLengthRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colColorMorphology')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCreativeResearch')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ZONE_KEYS.map((key, idx) => (
                <tr key={key} className={idx === 0 ? 'bg-primary-50/35' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`zones.${key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`zones.${key}.salinityDepth`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 align-top text-start text-neutral-700 whitespace-nowrap tabular-nums">
                    {t(`zones.${key}.lengthRange`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`zones.${key}.morphology`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`zones.${key}.uses`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 四大鱼类类群选型对比 */}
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
                  {t('cmpColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColReef')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColAquarium')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColPelagic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColDeepSea')}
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
                    {t(`compareRows.${rowKey}.reef`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.aquarium`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.pelagic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.deepSea`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法与客户端零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody', { count: TOTAL_FISH_COUNT })}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues(Uint32Array) &rarr; Fisher-Yates(pool).slice(0, k)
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
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-bird-generator" className={linkClass}>
          {t('linkBirdGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkColorPalette')}
        </LocalizedLink>
      </div>
    </section>
  );
}
