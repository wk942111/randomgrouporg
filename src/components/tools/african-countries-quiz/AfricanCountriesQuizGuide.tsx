import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface SubregionRow {
  key: 'north' | 'west' | 'central' | 'east' | 'southern' | 'all';
  count: number;
  highlight?: boolean;
}

const SUBREGION_ROWS: SubregionRow[] = [
  { key: 'north', count: 6 },
  { key: 'west', count: 16 },
  { key: 'central', count: 9 },
  { key: 'east', count: 18 },
  { key: 'southern', count: 5 },
  { key: 'all', count: 54, highlight: true },
];

const COMPARE_ROWS = ['memoryCurve', 'classroomPacing', 'confusionControl', 'examReadiness'] as const;

/**
 * Server-rendered reference guide for the African Countries Quiz:
 * 1. 5 African geographic subregions country count & high-confusion neighbor reference table
 * 2. 5-subregion chunked progression vs. full 54-country no-repeat exam comparison
 * 3. Lightweight ISO-3166 SVG vector data, Web Crypto Fisher-Yates shuffling, and zero-upload privacy boundary
 * 4. Cluster internal links via LocalizedLink
 */
export async function AfricanCountriesQuizGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.africanCountriesQuiz.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="african-countries-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="african-countries-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Africa 5 Geographic Subregions Country Count & High-Confusion Neighbor Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('subregionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSubregion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCountryCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLandforms')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConfusedNeighbors')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRecommendedRounds')}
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
                    {t(`subregions.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums"
                  >
                    {row.count}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`subregions.${row.key}.landforms`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`subregions.${row.key}.confused`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`subregions.${row.key}.rounds`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 5-Subregion Chunked Practice vs. Full 54-Country No-Repeat Exam Comparison */}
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

      {/* 3. Underlying SVG Vector Boundaries, Web Crypto Fisher-Yates & Zero-Upload Privacy */}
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
            ISO-3166 (54) + window.crypto.getRandomValues() &rarr; Fisher-Yates (1/N)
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

      {/* 4. Cluster Internal Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/world-map-quiz" className={linkClass}>
          {t('linkWorldMapQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/european-countries-quiz" className={linkClass}>
          {t('linkEuropeanCountriesQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/geography-trivia" className={linkClass}>
          {t('linkGeographyTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountryGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
