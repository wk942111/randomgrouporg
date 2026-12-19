import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const FAMILY_TABLE_KEYS = [
  'indoEuropean',
  'sinoTibetan',
  'afroasiatic',
  'austronesian',
  'nigerCongo',
  'dravidian',
  'turkic',
  'uralic',
] as const;

const MODE_COMPARE_ROWS = [
  'poolScope',
  'diversityBias',
  'classroomFit',
  'creativeFit',
] as const;

/**
 * 服务端深度参考模块：
 * 世界主要语系代表语言/书写文字/地理分布速查表、全球等权抽样 vs 筛选抽样选型对比、
 * Fisher-Yates Web Crypto 离线零上传说明与集群互链。
 */
export async function RandomLanguageGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomLanguageGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="language-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="language-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 世界主要语系代表语言、书写文字系统与地理分布速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('familyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFamily')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDistribution')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScripts')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTraits')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FAMILY_TABLE_KEYS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`familyRows.${key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${key}.distribution`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${key}.scripts`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${key}.examples`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${key}.traits`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 全球等权抽取 vs 按语系/文字系统筛选抽取选型对比 */}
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
                  {t('modeColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColGlobalUniform')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColFiltered')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.globalUniform`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.filtered`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层随机算法与浏览器本地零上传隐私边界 */}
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
            crypto.getRandomValues() &rarr; Fisher-Yates(pool).slice(0, k)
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
            128 ISO 639-1 / 639-3 records &middot; 100% client-side offline
          </p>
        </div>
      </div>

      {/* 4. 相关地理与文化工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountryGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-flag-generator" className={linkClass}>
          {t('linkFlagGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-city-generator" className={linkClass}>
          {t('linkCityGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTriviaGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
