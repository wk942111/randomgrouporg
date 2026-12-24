import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RegionGuideRow {
  key: 'northeast' | 'midwest' | 'south' | 'west';
  stateCount: number;
  highlight?: boolean;
}

const REGION_GUIDE_ROWS: RegionGuideRow[] = [
  { key: 'northeast', stateCount: 9 },
  { key: 'midwest', stateCount: 12 },
  { key: 'south', stateCount: 16, highlight: true },
  { key: 'west', stateCount: 13 },
];

const COMPARE_ROWS = ['memoryDepth', 'spellingTraps', 'pacing', 'mistakeFix'] as const;

/**
 * 服务端深度参考模块：
 * 1. 美国 4 大地理分区州数与高频易混「非最大城市首府」速查表
 * 2. 四选一识别练习 vs 键盘主动拼写回忆的记忆巩固效果选型对比
 * 3. 完整 50 州与官方首府映射、Web Crypto Fisher-Yates 无放回洗牌与零上传隐私边界
 * 4. 地理/历史测验集群互链（LocalizedLink）
 */
export async function UsCapitalsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.usCapitalsQuiz.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="us-capitals-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="us-capitals-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 美国 4 大地理分区州数与高频易混「非最大城市首府」速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('regionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRegion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStateCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTrickyExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMisconceptions')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStrategy')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {REGION_GUIDE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words whitespace-nowrap"
                  >
                    {t(`regions.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums"
                  >
                    {row.stateCount}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.trickyExamples`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.misconceptions`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.strategy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 选择题识别 vs 键盘主动拼写回忆选型对比 */}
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
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColChoice')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColTyping')}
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
                    {t(`compareRows.${rowKey}.choice`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.typing`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层洗牌算法与浏览器本地零上传隐私边界 */}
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
            50 US States &middot; 4 Regions &middot; window.crypto.getRandomValues() &rarr; Fisher-Yates (1/N)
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

      {/* 4. 相关地理与知识测验集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-state-generator" className={linkClass}>
          {t('linkStateGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/world-map-quiz" className={linkClass}>
          {t('linkWorldMapQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/geography-trivia" className={linkClass}>
          {t('linkGeographyTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/history-trivia" className={linkClass}>
          {t('linkHistoryTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
