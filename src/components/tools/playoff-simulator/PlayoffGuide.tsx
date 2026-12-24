import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface SeriesRow {
  key: 'bo1' | 'bo3' | 'bo5' | 'bo7';
  prob60: string;
  prob65: string;
  highlight?: boolean;
}

const SERIES_ROWS: SeriesRow[] = [
  { key: 'bo1', prob60: '60.0%', prob65: '65.0%' },
  { key: 'bo3', prob60: '64.8%', prob65: '71.8%' },
  { key: 'bo5', prob60: '68.3%', prob65: '76.5%' },
  { key: 'bo7', prob60: '71.0%', prob65: '80.0%', highlight: true },
];

const COMPARE_ROWS = [
  'upsetVariance',
  'convergence',
  'homeCourt',
  'bestFor',
] as const;

/**
 * Server-rendered reference guide for the Playoff Simulator:
 * Bo1/Bo3/Bo5/Bo7 binomial amplification table, Bo1 vs Bo7 comparison,
 * logistic Elo + Web Crypto zero-upload boundary, and cluster cross-links.
 */
export async function PlayoffGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.playoffSimulator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="playoff-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="playoff-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Bo1 / Bo3 / Bo5 / Bo7 Series Favorite Amplification Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('seriesTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProb60')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProb65')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUpset')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLeagues')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SERIES_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`seriesRows.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs font-semibold text-neutral-800 tabular-nums whitespace-nowrap"
                  >
                    {row.prob60}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.prob65}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`seriesRows.${row.key}.upset`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`seriesRows.${row.key}.leagues`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Single-Game Elimination (Bo1) vs. Best-of-7 Series Comparison */}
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
                  {t('compareColBo1')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBo7')}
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
                    {t(`compareRows.${rowKey}.bo1`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.bo7`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Logistic Elo Engine & Web Crypto Zero-Upload Privacy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            P(A) = 1 / (1 + 10^(&minus;(Elo_A + H &minus; Elo_B) / 400))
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
            window.crypto.getRandomValues() &rarr; 1,000&times; Local Monte Carlo
          </p>
        </div>
      </div>

      {/* 4. Related Tournament Tools Cross-Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/world-cup-simulator" className={linkClass}>
          {t('linkWorldCupSimulator')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracketGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/double-elimination-bracket-generator" className={linkClass}>
          {t('linkDoubleElimination')}
        </LocalizedLink>
        <LocalizedLink href="/nba-draft-simulator" className={linkClass}>
          {t('linkNbaDraftSimulator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
