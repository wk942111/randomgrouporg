import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { FOUR_DIGIT_PATH, SIX_DIGIT_PATH } from '@/config/tools';

const TABLE_ROWS = ['uniqueSmall', 'uniqueLarge', 'withRepeats', 'fixedWidth'] as const;

/**
 * 随机数生成器主页面服务端深度参考模块：
 * 抽样模式与范围上限对照表、自定义范围 vs 固定位数 vs 骰子/彩票选型对比、
 * Web Crypto 无取模偏差与纯浏览器本地零上传边界说明及集群互链。
 */
export async function NumberGeneratorGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.numberGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700';

  return (
    <section
      aria-labelledby="number-generator-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-6"
    >
      <div className="min-w-0">
        <h2
          id="number-generator-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 抽样模式与算法对照表 */}
      <div className="space-y-2 min-w-0">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
          {t('tableCaption')}
        </p>
        <div className="mt-2 overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBounds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAlgorithm')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TABLE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rows.${rowKey}.mode`)}
                  </th>
                  <td dir="ltr" className={`${cell} text-start tabular-nums whitespace-nowrap`}>
                    {t(`rows.${rowKey}.bounds`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${rowKey}.algorithm`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${rowKey}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 工具选型对比：自定义范围 vs 固定位数 vs 骰子/彩票 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
          <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/50 p-3.5">
            <p dir="auto" className="text-sm font-semibold text-primary-950 break-words">
              {t('compareRangeTitle')}
            </p>
            <p
              dir="auto"
              className="mt-1 text-xs sm:text-sm text-neutral-700 leading-relaxed break-words"
            >
              {t('compareRangeBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareDigitTitle')}
            </p>
            <p
              dir="auto"
              className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words"
            >
              {t('compareDigitBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareGameTitle')}
            </p>
            <p
              dir="auto"
              className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words"
            >
              {t('compareGameBody')}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Web Crypto 无取模偏差算法与纯浏览器本地零上传边界 + 集群互链 */}
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 min-w-0">
        <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
          {t('privacyBody')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <LocalizedLink href={FOUR_DIGIT_PATH} className={linkClass}>
            {t('linkFourDigit')}
          </LocalizedLink>
          <LocalizedLink href={SIX_DIGIT_PATH} className={linkClass}>
            {t('linkSixDigit')}
          </LocalizedLink>
          <LocalizedLink href="/dice-roller" className={linkClass}>
            {t('linkDice')}
          </LocalizedLink>
          <LocalizedLink href="/lottery-number-generator" className={linkClass}>
            {t('linkLottery')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}
