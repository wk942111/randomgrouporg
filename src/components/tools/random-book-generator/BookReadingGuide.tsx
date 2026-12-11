import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { READING_TIME_BENCHMARKS } from './bookCatalog';

interface BookReadingGuideProps {
  locale: string;
}

interface ModeComparisonItem {
  mode: string;
  bestFor: string;
  setup: string;
  benefit: string;
}

/**
 * Pure async Server Component for /random-book-generator GEO information gain:
 * 1. Deterministic page-to-reading-time conversion table (275 words/page at 200 / 250 / 300 wpm)
 * 2. Blind genre-challenge draw vs. classroom curated syllabus selection comparison
 * 3. Web Crypto Fisher-Yates unbiased shuffle & browser-local zero-upload privacy boundary
 * 4. Internal cluster links via LocalizedLink
 */
export async function BookReadingGuide({ locale }: BookReadingGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.bookGenerator.guide' });
  const modes = t.raw('modes') as ModeComparisonItem[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="book-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-6"
    >
      <div>
        <h2
          id="book-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* Deterministic Page Count vs. Reading Time Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900">
          {t('tableTitle')}
        </h3>
        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="book-guide-heading"
        >
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPages')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWords')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpeed200')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpeed250')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpeed300')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {READING_TIME_BENCHMARKS.map((row) => (
                <tr key={row.pages}>
                  <th
                    scope="row"
                    className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums`}
                  >
                    <bdi dir="ltr">{t('pagesUnit', { pages: row.pages })}</bdi>
                  </th>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{row.words.toLocaleString('en-US')}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{t('hoursUnit', { hours: row.hours200 })}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums font-medium text-neutral-900`}>
                    <bdi dir="ltr">{t('hoursUnit', { hours: row.hours250 })}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{t('hoursUnit', { hours: row.hours300 })}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
          {t('tableNote')}
        </p>
      </div>

      {/* Mode Selection Comparison: Blind Genre Challenge vs Classroom Syllabus Draw */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900">
          {t('comparisonTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {modes.map((item) => (
            <div
              key={item.mode}
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-2 min-w-0"
            >
              <h4 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
                {item.mode}
              </h4>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                <strong className="text-neutral-900">{t('labelBestFor')}: </strong>
                {item.bestFor}
              </p>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                <strong className="text-neutral-900">{t('labelSetup')}: </strong>
                {item.setup}
              </p>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                <strong className="text-neutral-900">{t('labelBenefit')}: </strong>
                {item.benefit}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Fairness Algorithm & Local Privacy Boundary */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 space-y-1.5 min-w-0">
        <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
          {t('methodTitle')}
        </h3>
        <p dir="auto" className="text-xs sm:text-sm text-neutral-700 leading-relaxed break-words">
          {t('methodBody')}
        </p>
      </div>

      {/* Internal Cluster Links */}
      <p
        dir="auto"
        className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
      >
        <span>{t('relatedLinksIntro')}</span>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/random-quote-generator" className={linkClass}>
          {t('linkRandomQuote')}
        </LocalizedLink>
        <LocalizedLink href="/random-movie-generator" className={linkClass}>
          {t('linkRandomMovie')}
        </LocalizedLink>
      </p>
    </section>
  );
}
