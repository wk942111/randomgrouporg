import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const FORMAT_ROWS = [
  { key: 'movie', episodes: '1', runtime: '1.5–2.5 h' },
  { key: 'cour1', episodes: '10–14', runtime: '4.0–5.6 h' },
  { key: 'cour2', episodes: '20–28', runtime: '8.0–11.2 h' },
  { key: 'multiSeason', episodes: '36–75', runtime: '14.4–30.0 h' },
  { key: 'longRunning', episodes: '100+', runtime: '40+ h' },
] as const;

const COMPARE_ROWS = ['focus', 'overlap', 'timeBudget', 'fatigue', 'bestFor'] as const;

/**
 * Server-rendered GEO depth reference module for Random Anime Generator:
 * Anime length/cour & runtime reference table, Demographic vs. Genre+Length
 * selection comparison, Web Crypto Fisher-Yates & zero-upload privacy boundary,
 * and internal cluster links.
 */
export async function AnimePickerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomAnimeGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="anime-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="anime-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Anime Format, Cour Length & Watch-Time Reference Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEpisodes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRuntime')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPacing')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formats.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-800 tabular-nums">
                      {row.episodes}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs rounded bg-primary-50 px-1.5 py-0.5 text-primary-800 tabular-nums">
                      {row.runtime}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.pacing`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.scenario`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="text-xs text-neutral-500 break-words">
          {t('formatTableNote')}
        </p>
      </div>

      {/* 2. Selection Strategy Comparison: Demographic Labels vs. Genre + Episode Budget */}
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
                  {t('compareColDemographic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColGenreBudget')}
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
                    {t(`compareRows.${rowKey}.demographic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.genreBudget`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Offline Index & Web Crypto Algorithm + Local Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            crypto.getRandomValues() &rarr; Fisher-Yates(pool) &rarr; slice(0, k)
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
            Hours = (Episodes &times; 24 min) &divide; 60
          </p>
        </div>
      </div>

      {/* 4. Internal Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-movie-generator" className={linkClass}>
          {t('linkMovieGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkSongGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-book-generator" className={linkClass}>
          {t('linkBookGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
