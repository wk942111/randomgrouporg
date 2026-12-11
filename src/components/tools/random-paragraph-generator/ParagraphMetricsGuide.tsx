import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ReferenceRow {
  scenario: string;
  paragraphs: string;
  lengthRange: string;
  readingTime: string;
}

interface ComparisonPoint {
  title: string;
  realText: string;
  loremIpsum: string;
}

interface ParagraphMetricsGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 标准段落长度与用途参考表（overflow-x-auto 适配 320px 手机屏幕）
 * 2. Real Random Paragraphs vs. Lorem Ipsum 对比说明 + 站内相关工具互链
 */
export async function ParagraphMetricsGuide({ locale }: ParagraphMetricsGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.paragraphGenerator.guide' });
  const rows = t.raw('tableRows') as ReferenceRow[];
  const comparisons = t.raw('comparisonPoints') as ComparisonPoint[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <div className="mt-8 space-y-8">
      {/* 区块 1：标准段落长度与用途参考表 */}
      <section aria-labelledby="paragraph-metrics-guide" className="card p-4 sm:p-6 bg-white">
        <h2
          id="paragraph-metrics-guide"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('tableTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('tableIntro')}
        </p>

        <div
          className="mt-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="paragraph-metrics-guide"
        >
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colParagraphs')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colReadingTime')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((row) => (
                <tr key={row.scenario}>
                  <th
                    scope="row"
                    dir="auto"
                    className={`${bodyCell} text-start font-medium text-neutral-900`}
                  >
                    {row.scenario}
                  </th>
                  <td dir="auto" className={`${bodyCell} tabular-nums`}>
                    {row.paragraphs}
                  </td>
                  <td dir="auto" className={`${bodyCell} tabular-nums`}>
                    {row.lengthRange}
                  </td>
                  <td dir="auto" className={`${bodyCell} tabular-nums`}>
                    {row.readingTime}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500 break-words">
          {t('rateNote')}
        </p>
      </section>

      {/* 区块 2：Real Random Paragraphs vs. Lorem Ipsum 对比说明 */}
      <section aria-labelledby="real-vs-lorem" className="card p-4 sm:p-6 bg-white">
        <h2
          id="real-vs-lorem"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('comparisonTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('comparisonIntro')}
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {comparisons.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 min-w-0 space-y-2.5"
            >
              <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {item.title}
              </h3>
              <div className="space-y-1.5 text-sm">
                <p dir="auto" className="text-neutral-800 break-words">
                  <span className="font-semibold text-primary-700">{t('realLabel')}: </span>
                  {item.realText}
                </p>
                <p dir="auto" className="text-neutral-600 break-words">
                  <span className="font-semibold text-neutral-700">{t('loremLabel')}: </span>
                  {item.loremIpsum}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p
          dir="auto"
          className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
        >
          <span>{t('relatedLinksIntro')}</span>
          <LocalizedLink href="/random-sentence-generator" className={linkClass}>
            {t('linkSentenceGenerator')}
          </LocalizedLink>
          <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
            {t('linkWritingPrompt')}
          </LocalizedLink>
        </p>
      </section>
    </div>
  );
}
