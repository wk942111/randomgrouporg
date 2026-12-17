import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const THEME_ROWS = ['wisdom', 'humor', 'career', 'love', 'growth'] as const;
const MODE_ROWS = ['seed', 'repeat', 'ritual', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 5 类幸运饼干签文风格对照表、随机抽签 vs 每日一签模式对比表、
 * Web Crypto CSPRNG 无放回算法说明与 privateHash 本地零上传隐私边界、站内集群互链。
 */
export async function FortuneCookieGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.fortuneCookieGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fortune-cookie-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fortune-cookie-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5 类幸运饼干签文风格特点与适用互动场景对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('themeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExtras')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {THEME_ROWS.map((themeKey) => (
                <tr key={themeKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`themes.${themeKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`themes.${themeKey}.style`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`themes.${themeKey}.length`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`themes.${themeKey}.extras`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`themes.${themeKey}.useCase`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 随机抽签模式 vs 每日一签模式对比 */}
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
                  {t('modeColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColRandom')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColDaily')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.random`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.daily`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法透明度与本地零上传隐私边界 */}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates (n = 275) + 6/69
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
            privateHash (#cookie=&lt;base64url&gt;) &middot; 100% local &middot; 0 uploads
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-quote-generator" className={linkClass}>
          {t('linkQuoteGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/magic-8-ball" className={linkClass}>
          {t('linkMagic8Ball')}
        </LocalizedLink>
        <LocalizedLink href="/random-tarot-card-generator" className={linkClass}>
          {t('linkTarotCard')}
        </LocalizedLink>
        <LocalizedLink href="/lottery-number-generator" className={linkClass}>
          {t('linkLotteryNumbers')}
        </LocalizedLink>
      </div>
    </section>
  );
}
