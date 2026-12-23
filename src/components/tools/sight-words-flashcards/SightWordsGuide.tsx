import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const LIST_ROWS = [
  'dolchEarly',
  'dolchElementary',
  'fryFirst',
  'frySecondThird',
  'customWeekly',
] as const;

const COMPARE_ROWS = ['focus', 'progression', 'transition', 'routine'] as const;

/**
 * 服务端深度参考模块：
 * Dolch 视觉词表与 Fry 高频词表分级规模及适用年龄对比表、
 * Dolch vs Fry 在学前至小学三年级日常 5 分钟闪卡衔接选型对比、
 * Web Crypto Fisher-Yates 无放回洗牌与错词优先复现算法说明、
 * 浏览器本地语音零上传儿童合规隐私边界及站内集群互链。
 */
export async function SightWordsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.sightWordsFlashcards.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="sight-words-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="sight-words-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Dolch 视觉词表与 Fry 高频词表分级规模及适用年龄对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('listTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSystem')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScale')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBasis')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAge')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGoal')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {LIST_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`lists.${rowKey}.system`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`lists.${rowKey}.scale`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`lists.${rowKey}.basis`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`lists.${rowKey}.age`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`lists.${rowKey}.goal`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Dolch vs Fry 学前至三年级日常 5 分钟闪卡衔接选型对比 */}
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
                  {t('compareColDolch')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFry')}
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
                    {t(`compareRows.${rowKey}.dolch`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fry`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto Fisher-Yates 洗牌算法与儿童合规本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            crypto.getRandomValues() &rarr; Fisher-Yates &rarr; Needs-Review Priority Queue (2x)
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
            window.speechSynthesis (local) &middot; localStorage only &middot; 0 uploads
          </p>
        </div>
      </div>

      {/* 4. 相关识字与课堂工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/phonics-flashcards" className={linkClass}>
          {t('linkPhonicsFlashcards')}
        </LocalizedLink>
        <LocalizedLink href="/spelling-test-generator" className={linkClass}>
          {t('linkSpellingTest')}
        </LocalizedLink>
        <LocalizedLink href="/word-ladder" className={linkClass}>
          {t('linkWordLadder')}
        </LocalizedLink>
        <LocalizedLink href="/random-letter-generator" className={linkClass}>
          {t('linkLetterGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
