import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const DIFFICULTY_TIERS = ['beginner', 'elementary', 'intermediate', 'advanced'] as const;
const COMPARE_ROWS = ['mechanic', 'cognitiveFocus', 'prepFormat', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 打乱拼词练习（Word Scramble）4 档难度参数与适用课堂阶段对照表
 * 2. Word Scramble vs. Word Search vs. Anagram 教学选型对比表
 * 3. Fisher-Yates 错排重抽算法说明与 Web Crypto / privateHash 浏览器本地零上传边界
 * 4. 相关词汇与课堂工具集群互链
 */
export async function WordScrambleGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.wordScrambleGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="word-scramble-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="word-scramble-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 档难度参数与适用课堂阶段对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('difficultyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTier')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWordLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFirstLetter')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDerangement')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIFFICULTY_TIERS.map((tier, idx) => (
                <tr key={tier} className={idx === 1 ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`tiers.${tier}.name`)}
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-xs text-neutral-800">
                    {t(`tiers.${tier}.length`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${tier}.hint`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${tier}.strategy`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${tier}.scenario`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Word Scramble vs. Word Search vs. Anagram 教学选型对比表 */}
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
                  {t('compareColScramble')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWordSearch')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColAnagram')}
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
                    {t(`compareRows.${rowKey}.scramble`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.wordSearch`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.anagram`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 错排保证算法与浏览器本地零上传边界 */}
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
            shuffle(codePoints) &rarr; reject if output === input (distinct &ge; 2)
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
            window.crypto.getRandomValues() &middot; local privateHash (#scramble=...)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/5-letter-word-generator" className={linkClass}>
          {t('linkFiveLetterWord')}
        </LocalizedLink>
        <LocalizedLink href="/random-letter-generator" className={linkClass}>
          {t('linkLetterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-riddle-generator" className={linkClass}>
          {t('linkRiddleGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
