import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  GUIDE_TABLE_FORM_IDS,
  TOTAL_PROMPT_COMBINATIONS,
  getFormMeta,
} from '@/utils/poetryPromptData';

const COMPARE_ROWS = ['rhythm', 'imagery', 'classroom', 'revision'] as const;

/**
 * 服务端深度参考模块：
 * 8 种经典诗歌体裁格律结构、韵脚模式与教学练习难度对照表、
 * 严格格律诗体 vs 无韵自由诗选型对比、
 * Web Crypto 多维组合算法与浏览器本地零上传隐私边界及集群互链。
 */
export async function PoetryPromptGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.poetryPromptGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="poetry-prompt-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="poetry-prompt-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 8 种经典诗歌体裁格律结构、韵脚模式与教学练习难度对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colForm')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStructure')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConstraint')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDifficulty')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTheme')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GUIDE_TABLE_FORM_IDS.map((formId) => {
                const meta = getFormMeta(formId);
                return (
                  <tr key={formId}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {t(`tableForms.${formId}.name`)}
                    </th>
                    <td dir="auto" className={`${cell} text-start`}>
                      {t(`tableForms.${formId}.structure`)}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                      <code
                        dir="ltr"
                        className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                      >
                        {meta.patternCode}
                      </code>
                      <div dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                        {t(`tableForms.${formId}.constraint`)}
                      </div>
                    </td>
                    <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                      {t(`tableForms.${formId}.difficulty`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {t(`tableForms.${formId}.theme`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 严格格律诗体 vs 无韵自由诗教学选型对比 */}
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
                  {t('compareColMetered')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFreeVerse')}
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
                    {t(`compareRows.${rowKey}.metered`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.freeVerse`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 多维 Web Crypto 抽样算法与零上传隐私边界 */}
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
            10 × 12 × 8 × 10 × 10 = {TOTAL_PROMPT_COMBINATIONS.toLocaleString('en-US')}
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
            window.crypto.getRandomValues() → localStorage / .txt / .md
          </p>
        </div>
      </div>

      {/* 4. 写作与课堂工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/haiku-generator" className={linkClass}>
          {t('linkHaikuGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/random-sentence-generator" className={linkClass}>
          {t('linkSentenceGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/book-title-generator" className={linkClass}>
          {t('linkBookTitle')}
        </LocalizedLink>
      </div>
    </section>
  );
}
