import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const GROUP_SIZE_ROWS = ['solo', 'duo', 'smallGroup', 'party'] as const;
const MODE_COMPARE_ROWS = ['soloBacklog', 'duoNight', 'groupParty'] as const;

/**
 * Server-only reference guide for Random Game Generator:
 * - 4 player-group-size game format & decision-length reference table
 * - Curated Library Discovery vs. Custom Backlog Picker comparison table
 * - Web Crypto Fisher-Yates / weighted algorithm & browser-local zero-upload privacy boundary
 * - Cluster internal links via LocalizedLink
 */
export async function RandomGameGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomGameGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="random-game-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="random-game-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Player group size & game format reference table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('groupTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPlayers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDuration')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOnboarding')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFilterCombo')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GROUP_SIZE_ROWS.map((rowKey) => (
                <tr key={rowKey} className={rowKey === 'smallGroup' ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`groupRows.${rowKey}.players`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.format`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 whitespace-nowrap tabular-nums">
                    {t(`groupRows.${rowKey}.duration`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.onboarding`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`groupRows.${rowKey}.filterCombo`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Curated library vs. custom backlog picker comparison */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modeColScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColCurated')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColBacklog')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.scenario`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.curated`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.backlog`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Underlying algorithm & zero-upload privacy boundary */}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates / Weighted CDF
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
            168 offline titles · #games= private hash · 0 server uploads
          </p>
        </div>
      </div>

      {/* 4. Related tools cluster links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/game-title-generator" className={linkClass}>
          {t('linkGameTitle')}
        </LocalizedLink>
        <LocalizedLink href="/random-movie-generator" className={linkClass}>
          {t('linkMovieGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/spin-the-wheel" className={linkClass}>
          {t('linkSpinWheel')}
        </LocalizedLink>
        <LocalizedLink href="/charades-generator" className={linkClass}>
          {t('linkCharades')}
        </LocalizedLink>
      </div>
    </section>
  );
}
