import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface GradientTypeRow {
  key: 'linear' | 'radial' | 'conic';
  fnName: string;
  syntax: string;
  highlight?: boolean;
}

const GRADIENT_TYPE_ROWS: readonly GradientTypeRow[] = [
  {
    key: 'linear',
    fnName: 'linear-gradient()',
    syntax: 'linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)',
    highlight: true,
  },
  {
    key: 'radial',
    fnName: 'radial-gradient()',
    syntax: 'radial-gradient(circle at center, #8B5CF6 0%, #1E1B4B 100%)',
  },
  {
    key: 'conic',
    fnName: 'conic-gradient()',
    syntax: 'conic-gradient(from 60deg at 50% 50%, #14B8A6 0%, #A855F7 100%)',
  },
] as const;

const COMPARE_ROWS = ['structure', 'visualRole', 'format', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * linear / radial / conic 三种 CSS 渐变语法与用途对照表、
 * CSS 渐变 vs 单色十六进制 vs 多色配色方案选型对比、
 * Web Crypto CSPRNG HSL/RGB 色彩算法与浏览器本地 Canvas PNG 零上传隐私边界、
 * 以及相关配色与创意工具集群互链。
 */
export async function RandomGradientGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.randomGradientGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="gradient-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="gradient-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. linear-gradient vs radial-gradient vs conic-gradient 语法与用途对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('syntaxTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSyntax')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDirection')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCases')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GRADIENT_TYPE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-900"
                    >
                      {row.fnName}
                    </code>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 align-top text-start">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-50 px-1.5 py-0.5 text-xs font-mono text-neutral-800 break-all"
                    >
                      {row.syntax}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t.raw(`syntaxRows.${row.key}.direction`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t.raw(`syntaxRows.${row.key}.uses`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. CSS 渐变 vs 单色十六进制 vs 配色方案调色板 选型对比 */}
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
                  {t('compareColGradient')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColHex')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPalette')}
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
                    {t(`compareRows.${rowKey}.gradient`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.hex`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.palette`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. CSPRNG HSL/RGB 色彩算法与浏览器本地 Canvas PNG 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            H &isin; [0, 359] &middot; S, L &rarr; RGB(#RRGGBB) via window.crypto.getRandomValues()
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
            HTMLCanvasElement &rarr; toBlob(&apos;image/png&apos;) &middot; 0 KB uploaded
          </p>
        </div>
      </div>

      {/* 4. 相关配色与创意视觉工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-color-generator" className={linkClass}>
          {t('linkColorGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkPaletteGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-hex-generator" className={linkClass}>
          {t('linkHexGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
