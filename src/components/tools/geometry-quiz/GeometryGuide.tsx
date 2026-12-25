import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FormulaRow {
  key:
    | 'rectangle'
    | 'triangle'
    | 'trapezoid'
    | 'circleSector'
    | 'rightTriangle'
    | 'regularPolygon'
    | 'cylinder'
    | 'coneSphere';
  perimeterOrSurface: string;
  areaOrVolume: string;
  highlight?: boolean;
}

const FORMULA_ROWS: FormulaRow[] = [
  {
    key: 'rectangle',
    perimeterOrSurface: 'P = 2(w + h)',
    areaOrVolume: 'A = w × h',
  },
  {
    key: 'triangle',
    perimeterOrSurface: 'P = a + b + c',
    areaOrVolume: 'A = ½ × b × h',
    highlight: true,
  },
  {
    key: 'trapezoid',
    perimeterOrSurface: 'P = b₁ + b₂ + s₁ + s₂',
    areaOrVolume: 'A = ½(b₁ + b₂) × h',
  },
  {
    key: 'circleSector',
    perimeterOrSurface: 'C = 2πr',
    areaOrVolume: 'A = πr² ; (θ/360°)πr²',
  },
  {
    key: 'rightTriangle',
    perimeterOrSurface: 'a² + b² = c²',
    areaOrVolume: 'c = √(a² + b²)',
    highlight: true,
  },
  {
    key: 'regularPolygon',
    perimeterOrSurface: 'P = n × s',
    areaOrVolume: 'S = (n − 2) × 180°',
  },
  {
    key: 'cylinder',
    perimeterOrSurface: 'SA = 2πr(r + h)',
    areaOrVolume: 'V = πr²h',
  },
  {
    key: 'coneSphere',
    perimeterOrSurface: 'SA_sphere = 4πr²',
    areaOrVolume: 'V = ⅓πr²h ; ⁴⁄₃πr³',
  },
];

const COMPARE_ROWS = ['memorization', 'visuals', 'transfer', 'workflow'] as const;

/**
 * 服务端深度参考模块：
 * 平面与立体几何高频公式速查表、程序化动态参数出题 vs 固定静态题库选型对比、
 * 典型约束算例与 Web Crypto 零上传边界说明、站内数学工具集群互链。
 */
export async function GeometryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.geometryQuiz.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="geometry-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="geometry-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 平面与立体几何高频面积/体积/角度核心公式速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formulaTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colShape')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPerimeterSurface')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAreaVolume')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConstraints')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPitfalls')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMULA_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formulas.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.perimeterOrSurface}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.areaOrVolume}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formulas.${row.key}.constraints`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formulas.${row.key}.pitfalls`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 程序化动态参数几何出题（带实时 SVG 图示）vs 固定静态题库 */}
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
                  {t('compareColDynamic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStatic')}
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
                    {t(`compareRows.${rowKey}.dynamic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.static`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 几何约束算例与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('exampleTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('exampleBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                2 × (3, 4, 5)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                6² + 8² = 10²
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                ∠A + ∠B + ∠C
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                52° + 63° + 65°
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                V = πr²h
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                π × 4² × 6 = 96π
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
            window.crypto.getRandomValues() &rarr; Valid Geometric Domain &rarr; Local SVG &amp; Solver
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-shape-generator" className={linkClass}>
          {t('linkShapeGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathProblems')}
        </LocalizedLink>
        <LocalizedLink href="/fraction-problem-generator" className={linkClass}>
          {t('linkFractionProblems')}
        </LocalizedLink>
        <LocalizedLink href="/multiplication-problem-generator" className={linkClass}>
          {t('linkMultiplicationProblems')}
        </LocalizedLink>
      </div>
    </section>
  );
}
