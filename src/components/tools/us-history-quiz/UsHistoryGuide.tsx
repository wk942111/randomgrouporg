import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface EraTableRow {
  key: 'colonial' | 'revolution' | 'civilWar' | 'gilded' | 'worldWars' | 'coldWar';
  period: string;
}

const ERA_TABLE_ROWS: readonly EraTableRow[] = [
  { key: 'colonial', period: '1607–1763' },
  { key: 'revolution', period: '1764–1800' },
  { key: 'civilWar', period: '1801–1877' },
  { key: 'gilded', period: '1878–1913' },
  { key: 'worldWars', period: '1914–1945' },
  { key: 'coldWar', period: '1946–Present' },
] as const;

const STRATEGY_ROWS = ['scope', 'recall', 'pacing', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 美国历史 6 大核心时期划分与高频考试主题对照表、
 * 分时期专项抽测 vs 全时期混合无放回综合模拟备考策略对比、
 * Web Crypto Fisher-Yates 算法与零上传隐私边界及站内互链。
 */
export async function UsHistoryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.usHistoryQuiz.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="us-history-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="us-history-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 美国历史 6 大核心时期划分与高频考试主题对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('eraTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colEra')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPeriod')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEvents')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPitfalls')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colQuizSize')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ERA_TABLE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`eraRows.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.period}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`eraRows.${row.key}.events`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`eraRows.${row.key}.pitfalls`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`eraRows.${row.key}.quizSize`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 分时期模块化专项随机抽测 vs 全时期混合无放回综合模拟 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('strategyTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('strategyIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('strategyColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('strategyColFocused')}
                </th>
                <th scope="col" className={headCell}>
                  {t('strategyColMixed')}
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
                    {t(`strategyRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`strategyRows.${rowKey}.focused`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`strategyRows.${rowKey}.mixed`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Fisher-Yates 无放回抽题算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. 集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/history-trivia" className={linkClass}>
          {t('linkHistoryTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/us-capitals-quiz" className={linkClass}>
          {t('linkUsCapitals')}
        </LocalizedLink>
        <LocalizedLink href="/greek-mythology-quiz" className={linkClass}>
          {t('linkGreekMythology')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkRandomTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
