import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ReferenceStyleRow {
  key:
    | 'darkAcademia'
    | 'cottagecore'
    | 'cyberpunk'
    | 'y2k'
    | 'vaporwave'
    | 'solarpunk'
    | 'goblincore'
    | 'japandi'
    | 'artDeco'
    | 'bauhaus'
    | 'brutalism'
    | 'dreamcore';
  swatches: [string, string, string];
}

const REFERENCE_STYLES: readonly ReferenceStyleRow[] = [
  { key: 'darkAcademia', swatches: ['#2B2118', '#7A5C43', '#E8DFD5'] },
  { key: 'cottagecore', swatches: ['#5D6E4E', '#E8D5B7', '#D49A7C'] },
  { key: 'cyberpunk', swatches: ['#0B0D17', '#FF2A85', '#00F0FF'] },
  { key: 'y2k', swatches: ['#C8D6E5', '#FF66C4', '#4DA6FF'] },
  { key: 'vaporwave', swatches: ['#FF71CE', '#01CDFE', '#B967FF'] },
  { key: 'solarpunk', swatches: ['#1D6F52', '#F4C44E', '#2A8FA3'] },
  { key: 'goblincore', swatches: ['#3A4A2D', '#7F5539', '#DDE2C6'] },
  { key: 'japandi', swatches: ['#F3EFE8', '#A89780', '#5A6154'] },
  { key: 'artDeco', swatches: ['#0F2A2E', '#D4AF37', '#F2DFB6'] },
  { key: 'bauhaus', swatches: ['#D9261C', '#1A4B8C', '#F2C12E'] },
  { key: 'brutalism', swatches: ['#2B2D2F', '#9AA0A6', '#E04F26'] },
  { key: 'dreamcore', swatches: ['#9AD1FF', '#F7B2D9', '#FFF3B0'] },
];

const COMPARE_ROWS = ['paletteStrategy', 'characterDesign', 'moodboard', 'brandIdentity'] as const;

/**
 * 服务端深度参考模块：
 * 12 大代表视觉美学流派色域/材质/意象对照表、单一纯粹美学 vs 双美学跨界混搭选型对比、
 * Web Crypto 无重复抽签与色板融合算法说明、本地零上传隐私边界及站内集群互链。
 */
export async function AestheticGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomAestheticGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="aesthetic-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="aesthetic-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 12 大代表性视觉美学流派对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPalette')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMaterial')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMotifs')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {REFERENCE_STYLES.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`styles.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    <div className="flex items-center gap-1.5 mb-1" aria-hidden="true">
                      {row.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="inline-block h-3 w-3 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span>{t(`styles.${row.key}.palette`)}</span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`styles.${row.key}.material`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`styles.${row.key}.motifs`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`styles.${row.key}.scenario`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 单一纯粹美学 vs 双美学跨界混搭选型对比 */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSingle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFusion')}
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
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fusion`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法机制与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            bridgeRGB = 0.5 &times; paletteA[1] + 0.5 &times; paletteB[1]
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
            window.crypto.getRandomValues() &rarr; HTML5 Canvas PNG
          </p>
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
        <LocalizedLink href="/random-gradient-generator" className={linkClass}>
          {t('linkGradientGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
