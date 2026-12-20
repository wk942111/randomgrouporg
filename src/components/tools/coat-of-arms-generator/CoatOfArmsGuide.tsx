import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TINCTURES, type TinctureId } from '@/utils/coatOfArms';

const COMPARE_ROWS = ['contrast', 'thumbnail', 'immersion', 'bestFor'] as const;

const TINCTURE_SWATCH_BORDER: Record<TinctureId, string> = {
  or: 'border-amber-600/40',
  argent: 'border-neutral-300',
  gules: 'border-red-900/30',
  azure: 'border-blue-950/30',
  vert: 'border-green-950/30',
  sable: 'border-neutral-900',
  purpure: 'border-purple-950/30',
};

/**
 * 服务端深度参考模块：
 * 经典纹章学 7 大主色（Tinctures）与符号寓意对照表、
 * Rule of Tincture 严格配色 vs 自由奇幻配色选型对比、
 * 盾面分割符号速览、Web Crypto 零上传隐私边界说明与集群互链。
 */
export async function CoatOfArmsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.coatOfArmsGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="coat-of-arms-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="coat-of-arms-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 经典纹章学 7 大主色（Tinctures）对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tinctureTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTincture')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHeraldicName')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMeaning')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRulePairing')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TINCTURES.map((item) => (
                <tr key={item.id}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full border ${TINCTURE_SWATCH_BORDER[item.id]}`}
                        style={{ backgroundColor: item.hex }}
                      />
                      <span>{t(`tinctures.${item.id}.name`)}</span>
                    </span>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-medium text-neutral-900">
                      {item.heraldicName}
                    </span>{' '}
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-700"
                    >
                      {item.hex}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`tinctures.${item.id}.category`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tinctures.${item.id}.meaning`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tinctures.${item.id}.pairing`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 严格 Rule of Tincture vs 自由奇幻配色选型对比 */}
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
                  {t('compareColStrict')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFantasy')}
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
                    {t(`compareRows.${rowKey}.strict`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fantasy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 盾面分割符号含义与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('divisionsTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('divisionsBody')}
          </p>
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
            crypto.getRandomValues() &rarr; Seed &rarr; Parametric SVG / Local PNG
          </p>
        </div>
      </div>

      {/* 4. 相关世界观与视觉设计工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/kingdom-name-generator" className={linkClass}>
          {t('linkKingdomName')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-character-generator" className={linkClass}>
          {t('linkDndCharacter')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkColorPalette')}
        </LocalizedLink>
      </div>
    </section>
  );
}
