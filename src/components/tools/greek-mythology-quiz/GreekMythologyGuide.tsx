import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const OLYMPIAN_KEYS = [
  'zeus',
  'hera',
  'poseidon',
  'demeter',
  'athena',
  'apollo',
  'artemis',
  'ares',
  'aphrodite',
  'hephaestus',
  'hermes',
  'dionysus',
] as const;

const SYSTEM_COMPARE_ROWS = ['literature', 'classroom', 'astronomy'] as const;

/**
 * 服务端深度参考模块：
 * 奥林匹斯十二主神希腊/罗马对应名称与核心职司象征速查表、
 * 希腊与罗马古典神话命名体系选型辨析、
 * Web Crypto Fisher-Yates 无放回抽题与浏览器本地零上传隐私边界及站内互链。
 */
export async function GreekMythologyGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.greekMythologyQuiz.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="greek-mythology-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="greek-mythology-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 奥林匹斯十二主神希腊/罗马对应名称与核心职司象征速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colGreek')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRoman')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDomain')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSymbols')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMyth')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {OLYMPIAN_KEYS.map((key, idx) => (
                <tr key={key} className={idx % 2 === 1 ? 'bg-neutral-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`olympians.${key}.greek`)}
                  </th>
                  <td dir="auto" className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-primary-800 whitespace-nowrap">
                    {t(`olympians.${key}.roman`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`olympians.${key}.domain`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`olympians.${key}.symbols`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`olympians.${key}.myth`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 希腊与罗马古典神话命名体系交叉辨析 */}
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
                  {t('compareColContext')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColGreek')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColRoman')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SYSTEM_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.greek`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.roman`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法透明与浏览器本地零上传隐私边界 */}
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
          window.crypto.getRandomValues() → Fisher-Yates shuffle (without replacement)
        </p>
      </div>

      {/* 4. 相关历史与知识测验集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/history-trivia" className={linkClass}>
          {t('linkHistoryTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/us-history-quiz" className={linkClass}>
          {t('linkUsHistoryQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkRandomTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/planet-quiz" className={linkClass}>
          {t('linkPlanetQuiz')}
        </LocalizedLink>
      </div>
    </section>
  );
}
