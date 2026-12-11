import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface HarmonyRowDef {
  key: 'analogous' | 'complementary' | 'splitComplementary' | 'triadic' | 'monochromatic';
  angle: string;
  samples: readonly string[];
}

const HARMONY_ROWS: readonly HarmonyRowDef[] = [
  {
    key: 'analogous',
    angle: '±30°',
    samples: ['#2563EB', '#3B82F6', '#0EA5E9', '#06B6D4'],
  },
  {
    key: 'complementary',
    angle: '180°',
    samples: ['#1D4ED8', '#3B82F6', '#F97316', '#EA580C'],
  },
  {
    key: 'splitComplementary',
    angle: '150° / 210°',
    samples: ['#2563EB', '#F59E0B', '#EF4444'],
  },
  {
    key: 'triadic',
    angle: '120° / 240°',
    samples: ['#2563EB', '#DC2626', '#16A34A'],
  },
  {
    key: 'monochromatic',
    angle: '0°',
    samples: ['#1E3A8A', '#2563EB', '#60A5FA', '#BFDBFE'],
  },
];

interface WcagRowDef {
  key: 'aaNormal' | 'aaLarge' | 'aaaNormal' | 'aaaLarge';
  level: 'AA' | 'AAA';
  ratio: string;
  badgeClass: string;
}

const WCAG_ROWS: readonly WcagRowDef[] = [
  {
    key: 'aaNormal',
    level: 'AA',
    ratio: '≥ 4.5:1',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  {
    key: 'aaLarge',
    level: 'AA',
    ratio: '≥ 3.0:1',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    key: 'aaaNormal',
    level: 'AAA',
    ratio: '≥ 7.0:1',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    key: 'aaaLarge',
    level: 'AAA',
    ratio: '≥ 4.5:1',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
];

/**
 * 色彩和谐几何规则速查表 + WCAG 2.1 文本可读性对比度标准表（服务端直出 GEO 信息增益模块）
 */
export async function ColorHarmonyGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.colorPaletteGenerator.guide' });

  return (
    <section
      aria-labelledby="color-harmony-guide-heading"
      className="card p-4 sm:p-6 bg-white mt-8 space-y-8"
    >
      {/* 1. 5 大经典色彩和谐几何规则速查表 */}
      <div>
        <h2
          id="color-harmony-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>

        <div className="mt-4 overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colHarmony')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colAngle')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colFeel')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colUses')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {HARMONY_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className="px-3 py-2.5 font-semibold text-neutral-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
                        {row.samples.map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span dir="auto">{t(`harmonies.${row.key}.name`)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs sm:text-sm font-medium text-primary-700 whitespace-nowrap">
                    <span dir="ltr">{row.angle}</span>
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 min-w-[160px] break-words">
                    {t(`harmonies.${row.key}.feel`)}
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 min-w-[180px] break-words">
                    {t(`harmonies.${row.key}.uses`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. WCAG 2.1 文本可读性对比度标准速查表 */}
      <div className="space-y-3">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('wcagTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('wcagIntro')}
        </p>

        <div className="rounded-lg border border-primary-100 bg-primary-50/50 px-3.5 py-2.5 text-xs sm:text-sm text-neutral-700 flex flex-wrap items-center gap-2">
          <span dir="auto" className="font-medium text-primary-800">
            {t('wcagFormulaLabel')}
          </span>
          <code dir="ltr" className="font-mono font-semibold text-neutral-900">
            (L1 + 0.05) / (L2 + 0.05)
          </code>
          <span dir="auto" className="text-neutral-600">
            {t('wcagFormulaNote')}
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colWcagLevel')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colWcagText')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colWcagRatio')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colWcagGuidance')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {WCAG_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span
                      dir="ltr"
                      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-semibold font-mono ${row.badgeClass}`}
                    >
                      WCAG {row.level}
                    </span>
                  </td>
                  <td dir="auto" className="px-3 py-2.5 font-medium text-neutral-900 min-w-[150px] break-words">
                    {t(`wcag.${row.key}.text`)}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-semibold text-neutral-900 whitespace-nowrap">
                    <span dir="ltr">{row.ratio}</span>
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 min-w-[180px] break-words">
                    {t(`wcag.${row.key}.guidance`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 站内互链（LocalizedLink） */}
      <div className="flex flex-wrap gap-3 pt-1">
        <LocalizedLink
          href="/random-color-generator"
          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/70 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words"
        >
          {t('colorGeneratorLink')}
        </LocalizedLink>
        <LocalizedLink
          href="/random-drawing-generator"
          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors break-words"
        >
          {t('drawingGeneratorLink')}
        </LocalizedLink>
      </div>
    </section>
  );
}
