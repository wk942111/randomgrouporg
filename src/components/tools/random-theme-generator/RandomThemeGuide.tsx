import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const SCENE_ROWS = [
  { key: 'party', swatches: ['#111827', '#B45309', '#F59E0B'] },
  { key: 'gameJam', swatches: ['#0F172A', '#EC4899', '#06B6D4'] },
  { key: 'photoArt', swatches: ['#1E293B', '#64748B', '#BAE6FD'] },
  { key: 'presentation', swatches: ['#111827', '#DC2626', '#2563EB'] },
  { key: 'writing', swatches: ['#2E1065', '#7C3AED', '#C4B5FD'] },
  { key: 'teamEvent', swatches: ['#064E3B', '#10B981', '#F59E0B'] },
] as const;

const COMPARE_ROWS = ['homogeneity', 'alignment', 'visualClarity', 'iteration'] as const;

/**
 * 服务端深度参考模块：
 * 6 大场景主题维度与视觉选型矩阵、单主题词 vs 三维锁定混搭效率对比、
 * Web Crypto Fisher-Yates 无重复抽样与零上传隐私边界说明及站内集群互链。
 */
export async function RandomThemeGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomThemeGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="theme-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="theme-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 六大场景主题维度与团队创意选型矩阵 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('matrixTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCoreExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMoodEra')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPaletteCue')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAudience')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCENE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scenes.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenes.${row.key}.core`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenes.${row.key}.mood`)}
                  </td>
                  <td className={`${cell} text-start`}>
                    <div className="flex items-center gap-1.5 mb-1" dir="ltr">
                      {row.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-3.5 h-3.5 rounded-sm border border-black/10 shrink-0"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span dir="auto" className="block">
                      {t(`scenes.${row.key}.palette`)}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenes.${row.key}.audience`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 单一宽泛主题词 vs 三维锁定混搭模式选型对比 */}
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
                  {t('compareColSingle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColThreeDim')}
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
                    {t(`compareRows.${rowKey}.single`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start bg-primary-50/35`}>
                    {t(`compareRows.${rowKey}.threeDim`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无偏抽样算法说明与零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            84 Core &times; 24 Mood/Era &times; 24 Palettes = 48,384 combinations
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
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
            window.crypto.getRandomValues() · 0 bytes uploaded
          </p>
        </div>
      </div>

      {/* 4. 站内创意工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-topic-generator" className={linkClass}>
          {t('linkTopicGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkColorPalette')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/icebreaker-questions" className={linkClass}>
          {t('linkIcebreaker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
