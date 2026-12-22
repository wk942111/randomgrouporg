import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RegionRow {
  key: 'africa' | 'asia' | 'europe' | 'northAmerica' | 'southAmerica' | 'oceania' | 'world';
  count: number;
  highlight?: boolean;
}

const REGION_ROWS: RegionRow[] = [
  { key: 'africa', count: 54 },
  { key: 'asia', count: 46 },
  { key: 'europe', count: 46 },
  { key: 'northAmerica', count: 23 },
  { key: 'southAmerica', count: 12 },
  { key: 'oceania', count: 14 },
  { key: 'world', count: 195, highlight: true },
];

const STRATEGY_ROWS = ['retention', 'warmup', 'cognitive', 'review'] as const;

/**
 * Server-rendered geography reference module:
 * 1. 3 quiz modes + 6 continents & 195-country difficulty distribution table
 * 2. Continent-chunked random drill vs. full 195-country no-repeat run selection comparison
 * 3. Built-in ISO-3166 vector map, Web Crypto Fisher-Yates algorithm, and zero-upload privacy boundary
 * 4. Cluster internal links via LocalizedLink
 */
export async function WorldMapQuizGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.worldMapQuiz.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="world-map-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="world-map-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 Quiz Modes & Continent Country-Count Difficulty Distribution Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('distTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRegionMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCountryCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDuration')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHotspots')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAudience')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {REGION_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`regions.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums"
                  >
                    {row.count}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`regions.${row.key}.duration`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.hotspots`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.audience`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Continent-Chunked Drill vs. Full 195-Country No-Repeat Run Comparison */}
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
                  {t('compareColChunked')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFullRun')}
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
                    {t(`compareRows.${rowKey}.chunked`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fullRun`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Underlying Vector Dataset, Web Crypto Fisher-Yates & Zero-Upload Privacy */}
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
            ISO-3166 (195) + window.crypto.getRandomValues() &rarr; Fisher-Yates (1/N)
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

      {/* 4. Related Geography & Classroom Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountryGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-flag-generator" className={linkClass}>
          {t('linkFlagGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/geography-trivia" className={linkClass}>
          {t('linkGeographyTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkRandomTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
