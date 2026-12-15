import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const FORM_ROWS = ['haiku', 'senryu', 'tanka', 'limerick'] as const;
const COMPARE_ROWS = ['syllables', 'kigo', 'kireji', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 传统俳句与短歌/川柳/五行打油诗格律对照表、严格 5-7-5 vs 现代自由俳句 vs 川柳选型对比、
 * 启发式音节计数算法与 Web Crypto 零上传隐私边界说明及集群互链。
 */
export async function HaikuGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.haikuGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="haiku-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="haiku-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 传统俳句与短歌、川柳、五行打油诗格律结构对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colForm')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLines')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMeter')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colImagery')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGrade')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORM_ROWS.map((rowKey) => (
                <tr key={rowKey} className={rowKey === 'haiku' ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`forms.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`forms.${rowKey}.lines`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`forms.${rowKey}.meter`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`forms.${rowKey}.imagery`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`forms.${rowKey}.grade`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 严格 5-7-5 俳句 vs 现代自由俳句 vs 川柳选型对比 */}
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
                  {t('colFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStrict')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colModern')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSenryu')}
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
                    {t(`compareRows.${rowKey}.modern`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.senryu`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 启发式音节计数引擎与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-words"
          >
            Red (1) ma-ple (2) leaves (1) fall (1) = 5 &middot; spin-ning (2) slow (1) a-cross (2)
            the (1) path (1) = 7 &middot; au-tumn (2) folds (1) the (1) year (1) = 5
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
            crypto.getRandomValues(Uint32Array) &rarr; 5-7-5 verified locally
          </p>
        </div>
      </div>

      {/* 4. 相关创意写作与课堂工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-adjective-generator" className={linkClass}>
          {t('linkAdjectiveGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-noun-generator" className={linkClass}>
          {t('linkNounGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
