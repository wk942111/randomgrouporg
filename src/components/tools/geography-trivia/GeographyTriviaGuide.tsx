import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import type { GeographyTopicId } from '@/utils/geographyTriviaData';

const TOPIC_ROWS: readonly GeographyTopicId[] = [
  'mountainsRivers',
  'climateLandforms',
  'worldLandmarks',
  'humanBorders',
  'oceansStraits',
  'flagsCapitals',
] as const;

const COMPARE_ROWS = ['knowledgeScope', 'multiplayerPacing', 'bestScenario'] as const;

/**
 * 服务端深度参考模块：
 * 1. 地理百科随机问答 6 大专题覆盖范围与难度分级对照表
 * 2. 地理百科问答 vs 地图点选测验 vs 首都/国旗速记互补选型对比
 * 3. 分层结构化题库 + Web Crypto Fisher-Yates 无放回抽题与本地零上传隐私边界
 * 4. 地理/问答相关工具集群互链
 */
export async function GeographyTriviaGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.geographyTrivia.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="geography-trivia-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="geography-trivia-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大地理专题覆盖范围与难度分级对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('topicTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTopic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCoreConcepts')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDifficultyTiers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRecommendedCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFit')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TOPIC_ROWS.map((topicKey, index) => (
                <tr key={topicKey} className={index % 2 === 1 ? 'bg-neutral-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`topics.${topicKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`topics.${topicKey}.concepts`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`topics.${topicKey}.tiers`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`topics.${topicKey}.recommended`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`topics.${topicKey}.fit`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 地理百科问答 vs 地图点选测验 vs 首都/国旗速记 互补选型对比 */}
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
                  {t('compareColTrivia')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMapQuiz')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCapitals')}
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
                    {t(`compareRows.${rowKey}.trivia`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.mapQuiz`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.capitals`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层无放回随机抽题引擎与本地零上传隐私边界 */}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates deck &amp; option shuffle
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. 相关地理与问答工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/world-map-quiz" className={linkClass}>
          {t('linkWorldMapQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkRandomTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkRandomCountry')}
        </LocalizedLink>
        <LocalizedLink href="/random-flag-generator" className={linkClass}>
          {t('linkRandomFlag')}
        </LocalizedLink>
      </div>
    </section>
  );
}
