import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const OCCASION_ROWS = ['work', 'casual', 'athleisure', 'formal', 'dateNight'] as const;
const RULE_ROWS = ['principle', 'dailyFit', 'creativeFit', 'riskControl'] as const;

/**
 * 服务端深度参考模块：
 * 5 大常见穿搭场合色彩比例与核心单品结构参考表、
 * 同色系渐变 vs 中性色+跳色 vs 互补撞色选型对比、
 * Web Crypto 条件约束抽样与零上传隐私边界说明及站内互链。
 */
export async function OutfitGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomOutfitGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="outfit-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="outfit-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5 大常见穿搭场合色彩比例与核心单品结构参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('occasionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colOccasion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colColorRatio')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCorePieces')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFootwearAcc')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLayering')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {OCCASION_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`occasions.${rowKey}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {t(`occasions.${rowKey}.ratio`)}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`occasions.${rowKey}.corePieces`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`occasions.${rowKey}.footwearAcc`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`occasions.${rowKey}.layering`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 三大配色法则选型对比（同色系渐变 vs 中性+跳色 vs 互补撞色） */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('harmonyCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('harmonyCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('ruleColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ruleColMonochrome')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ruleColNeutralAccent')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ruleColComplementary')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {RULE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`ruleRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`ruleRows.${rowKey}.monochrome`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`ruleRows.${rowKey}.neutralAccent`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`ruleRows.${rowKey}.complementary`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 条件约束抽样算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 truncate">
                {t('ratioBaseLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                60%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 truncate">
                {t('ratioSecondaryLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                30%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 truncate">
                {t('ratioAccentLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                10%
              </dd>
            </div>
          </dl>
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
            window.crypto.getRandomValues() &rarr; 100% browser-local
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
        <LocalizedLink href="/random-color-generator" className={linkClass}>
          {t('linkColorGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
