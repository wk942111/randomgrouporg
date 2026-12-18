import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { WESTERN_SIGNS, WESTERN_ELEMENT_BADGE } from '@/utils/zodiacData';

const COMPARE_ROWS = ['arcOdds', 'eliminations', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 西方十二星座速查表（日期/四象/形态/守护星）、等权 12 扇区 vs 筛选子集星盘选型对比、
 * Web Crypto 先选后转无偏算法与零上传隐私边界说明及站内互链。
 */
export async function ZodiacWheelGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.zodiacWheel.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="zodiac-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="zodiac-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 西方十二星座日期区间、四象元素、形态属性与传统守护星速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSign')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDates')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colElement')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colModality')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRuler')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {WESTERN_SIGNS.map((sign) => (
                <tr key={sign.id}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <span dir="ltr" aria-hidden="true" className="me-1.5 font-normal">
                      {sign.symbol}
                    </span>
                    {t(`signs.${sign.id}.name`)}
                  </th>
                  <td
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 whitespace-nowrap tabular-nums"
                  >
                    {t(`signs.${sign.id}.dates`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="auto"
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${WESTERN_ELEMENT_BADGE[sign.element]}`}
                    >
                      {t(`elements.${sign.element}`)}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`modalities.${sign.modality}`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`signs.${sign.id}.ruler`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 等权 12 扇区星盘 vs 四象/自定义子集筛选转盘选型对比 */}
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
                  {t('compareColFull')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSubset')}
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
                    {t(`compareRows.${rowKey}.full`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.subset`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 先选后转无偏算法 & 浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            P(sign) = 1 / N · &theta; = 360&deg; / N (N &isin; [1, 12])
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
        <LocalizedLink href="/spin-the-wheel" className={linkClass}>
          {t('linkSpinWheel')}
        </LocalizedLink>
        <LocalizedLink href="/random-tarot-card-generator" className={linkClass}>
          {t('linkTarotCard')}
        </LocalizedLink>
        <LocalizedLink href="/random-birthday-generator" className={linkClass}>
          {t('linkBirthdayGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/magic-8-ball" className={linkClass}>
          {t('linkMagic8Ball')}
        </LocalizedLink>
      </div>
    </section>
  );
}
