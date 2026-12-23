import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface SubregionRow {
  key: 'northern' | 'western' | 'eastern' | 'southern' | 'all';
  countDisplay: string;
  highlight?: boolean;
}

const SUBREGION_ROWS: readonly SubregionRow[] = [
  { key: 'northern', countDisplay: '10' },
  { key: 'western', countDisplay: '7 (+2)' },
  { key: 'eastern', countDisplay: '10' },
  { key: 'southern', countDisplay: '13 (+4)' },
  { key: 'all', countDisplay: '40 / 46', highlight: true },
];

const COMPARE_ROWS = ['scope', 'classroom', 'speedrun', 'precision'] as const;

/**
 * Server-rendered European geography reference module:
 * 1. 4 European subregions + microstate toggle difficulty table
 * 2. Standard Mode (40 states) vs. Full Master Mode (46 states incl. 6 microstates) comparison
 * 3. Lightweight ISO-3166 polygon vector dataset, Web Crypto Fisher-Yates engine & zero-upload boundary
 * 4. Related geography cluster links via LocalizedLink
 */
export async function EuropeanCountriesQuizGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.europeanCountriesQuiz.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="european-countries-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="european-countries-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. European 4 Subregions & Microstate Toggle Difficulty Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('distTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRegion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHotspots')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMicrostates')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTargetTime')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SUBREGION_ROWS.map((row) => (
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
                    {row.countDisplay}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.hotspots`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`regions.${row.key}.microstates`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`regions.${row.key}.targetTime`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Standard Mode (40) vs. Full Master Mode (46 incl. 6 Microstates) Comparison */}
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
                  {t('compareColStandard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMaster')}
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
                    {t(`compareRows.${rowKey}.standard`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.master`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. ISO Vector Geometry, Web Crypto Fisher-Yates & Zero-Upload Privacy */}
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
            ISO-3166 (40/46) + window.crypto.getRandomValues() &rarr; Fisher-Yates (1/N)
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
        <LocalizedLink href="/world-map-quiz" className={linkClass}>
          {t('linkWorldMapQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/african-countries-quiz" className={linkClass}>
          {t('linkAfricanCountriesQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/geography-trivia" className={linkClass}>
          {t('linkGeographyTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-flag-generator" className={linkClass}>
          {t('linkFlagGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
