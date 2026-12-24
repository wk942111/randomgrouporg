import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const DISCIPLINE_ROWS = [
  'physics',
  'chemistry',
  'biology',
  'astronomy',
  'earthScience',
] as const;

const COMPARE_ROWS = ['scope', 'depth', 'classroomUse'] as const;

/**
 * 服务端深度参考模块：
 * 综合科学随机问答 5 大学科主题与难度梯度对照表、
 * 综合科学跨学科随机问答 vs 单学科专项测验选型对比、
 * Web Crypto Fisher-Yates 无放回抽题与浏览器本地零上传隐私边界、
 * 以及科学科普工具集群互链。
 */
export async function ScienceTriviaGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.scienceTrivia.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="science-trivia-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="science-trivia-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 综合科学随机问答 5 大学科主题与难度梯度对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('disciplineTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDiscipline')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDomains')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEasyTopics')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHardTopics')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colClassroomStage')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DISCIPLINE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`disciplines.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`disciplines.${rowKey}.domains`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`disciplines.${rowKey}.easyTopics`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`disciplines.${rowKey}.hardTopics`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`disciplines.${rowKey}.classroomStage`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 综合科学跨学科随机问答 vs 单学科专项测验选型对比 */}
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
                  {t('compareColInterdisciplinary')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSingleSubject')}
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
                    {t(`compareRows.${rowKey}.interdisciplinary`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.singleSubject`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层随机抽题算法与浏览器本地零上传隐私边界 */}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates (queue + 4 choices)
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
            100% browser-local &middot; 0 uploads &middot; TXT study notes
          </p>
        </div>
      </div>

      {/* 4. 相关科学科普与问答工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/planet-quiz" className={linkClass}>
          {t('linkPlanetQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/random-element-generator" className={linkClass}>
          {t('linkElementGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTriviaGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/animal-trivia" className={linkClass}>
          {t('linkAnimalTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
