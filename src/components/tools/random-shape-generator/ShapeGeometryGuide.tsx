import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ReferenceRow {
  key:
    | 'triangle'
    | 'square'
    | 'pentagon'
    | 'hexagon'
    | 'octagon'
    | 'dodecagon'
    | 'circle'
    | 'cube'
    | 'octahedron';
  sidesOrFaces: string;
  angleSum: string;
  symmetry: string;
  highlight?: boolean;
}

const REFERENCE_ROWS: readonly ReferenceRow[] = [
  { key: 'triangle', sidesOrFaces: '3', angleSum: '180° · 60°', symmetry: '3' },
  { key: 'square', sidesOrFaces: '4', angleSum: '360° · 90°', symmetry: '4' },
  { key: 'pentagon', sidesOrFaces: '5', angleSum: '540° · 108°', symmetry: '5' },
  { key: 'hexagon', sidesOrFaces: '6', angleSum: '720° · 120°', symmetry: '6', highlight: true },
  { key: 'octagon', sidesOrFaces: '8', angleSum: '1080° · 135°', symmetry: '8' },
  { key: 'dodecagon', sidesOrFaces: '12', angleSum: '1800° · 150°', symmetry: '12' },
  { key: 'circle', sidesOrFaces: '1 arc', angleSum: '360°', symmetry: '∞' },
  { key: 'cube', sidesOrFaces: '6F · 12E · 8V', angleSum: '90° × 24', symmetry: '9' },
  { key: 'octahedron', sidesOrFaces: '8F · 12E · 6V', angleSum: '60° × 24', symmetry: '9' },
];

const COMPARE_ROWS = ['goal', 'output', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 常见正多边形与几何体边数/内角和/对称轴数量参考表、
 * 几何教学模式 vs 美术速写构图模式选型对比、
 * 极坐标三角函数 + 等轴投影 + Web Crypto 零上传隐私边界说明与集群互链。
 */
export async function ShapeGeometryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomShapeGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="shape-geometry-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="shape-geometry-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 常见正多边形与几何体边数、内角和及对称轴数量参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('refTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colShape')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSides')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAngles')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSymmetry')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUsage')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {REFERENCE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rows.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.sidesOrFaces}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.angleSum}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.symmetry}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.usage`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 模式选型对比：几何教学模式 vs 美术速写构图模式 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStudy')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColComposition')}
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
                    {t(`compareRows.${rowKey}.study`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.composition`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层向量算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            x = cₓ + r·cos(2πk/n), y = cᵧ + r·sin(2πk/n) · Σθ = (n − 2) × 180°
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-3">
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
            window.crypto.getRandomValues() → SVG DOM / Canvas PNG (0 KB uploaded)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-generator" className={linkClass}>
          {t('linkColorGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkPaletteGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
