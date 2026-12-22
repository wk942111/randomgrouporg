import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const TAXONOMY_ROWS = [
  'mammals',
  'marine',
  'birds',
  'reptilesAmphibians',
  'insectsArthropods',
  'endangeredHabitats',
] as const;

const MODE_COMPARE_ROWS = ['classroomWarmup', 'familyGame', 'zooFieldTrip'] as const;

/**
 * 服务端深度参考模块：
 * 动物百科随机问答 6 大物种分类与科普题型对照表、
 * 多选百科问答 vs 真假冷知识速判参与度对比、
 * Web Crypto Fisher-Yates 无放回抽样算法与浏览器本地零上传隐私边界、
 * 以及相关动物与问答工具集群互链。
 */
export async function AnimalTriviaGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.animalTrivia.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="animal-trivia-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="animal-trivia-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大物种分类与科普题型对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('groupTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colGroup')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConcepts')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMisconceptions')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDifficulty')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSetting')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TAXONOMY_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`groups.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groups.${rowKey}.concepts`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groups.${rowKey}.misconceptions`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`groups.${rowKey}.difficulty`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groups.${rowKey}.setting`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 多选百科问答 vs 真假冷知识速判参与度对比 */}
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
                  {t('modeColScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColMcq')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColTf')}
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
                    {t(`modeRows.${rowKey}.mcq`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.tf`)}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues() &rarr; Fisher-Yates (deck + 4 options)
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
            100% browser-local &middot; 0 uploads &middot; TXT export
          </p>
        </div>
      </div>

      {/* 4. 相关动物与百科问答工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-bird-generator" className={linkClass}>
          {t('linkBirdGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-fish-generator" className={linkClass}>
          {t('linkFishGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTriviaGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
