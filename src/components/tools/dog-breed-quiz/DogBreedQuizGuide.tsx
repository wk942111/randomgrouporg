import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const GROUP_ROWS = [
  'sporting',
  'hound',
  'working',
  'terrier',
  'toy',
  'nonSporting',
  'herding',
] as const;

const STRATEGY_ROWS = ['focus', 'lookalikes', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 7 大经典犬种组别核心培育用途与识别特征对照表、
 * 分组专项练习 vs 全量跨组随机测验选型对比、
 * Web Crypto Fisher-Yates 无放回抽题与同组高混淆干扰项说明及零上传隐私边界、
 * 以及犬种/动物科普集群互链。
 */
export async function DogBreedQuizGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dogBreedQuiz.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dog-breed-quiz-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dog-breed-quiz-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 7 大经典犬种组别核心培育用途与识别特征对照表 */}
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
                  {t('colPurpose')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTraits')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConfusable')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GROUP_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`groupRows.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.purpose`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.examples`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.traits`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.confusable`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 分组专项识别练习 vs 全量跨组随机测验 选型对比 */}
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
                  {t('cmpColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColFocused')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColCrossGroup')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STRATEGY_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.focused`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.crossGroup`)}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates (56 breeds &middot; 7 groups)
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
            100% browser-local &middot; 0 uploads &middot; TXT mistake export
          </p>
        </div>
      </div>

      {/* 4. 相关犬种与动物科普工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-dog-breed-generator" className={linkClass}>
          {t('linkDogBreedGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/animal-trivia" className={linkClass}>
          {t('linkAnimalTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTriviaGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
