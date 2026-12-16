import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NBA_LOTTERY_ODDS } from '@/utils/nbaDraft';

const COMPARE_ROWS = ['topOdds', 'drawnPicks', 'antiTanking', 'bestFor'] as const;

/**
 * Server-side SEO/GEO reference module for NBA Draft Simulator:
 * 1. Official 14-team NBA Draft Lottery combination & odds table (1,000 active combinations)
 * 2. Lottery format comparison (2019 Flattened NBA vs. Pre-2019 Linear Weighted vs. Fantasy Custom)
 * 3. C(14,4) = 1,001 - 1 prefix-sum algorithm & browser-local Web Crypto zero-upload boundary
 * 4. Related tool cluster links using LocalizedLink
 */
export async function NbaDraftGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.nbaDraftSimulator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="nba-draft-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="nba-draft-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Official 14-team NBA Draft Lottery combination & odds table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('oddsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSeed')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombinations')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFirstPick')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTopFour')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWorstPick')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {NBA_LOTTERY_ODDS.map((row) => (
                <tr key={row.seed} className={row.seed <= 3 ? 'bg-primary-50/35' : undefined}>
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    #{row.seed}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.combinations} / 1,000
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start font-medium text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.firstPickOdds.toFixed(1)}%
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start text-neutral-800 tabular-nums whitespace-nowrap"
                  >
                    {row.top4Odds.toFixed(1)}%
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start text-neutral-600 tabular-nums whitespace-nowrap"
                  >
                    #{row.worstPick}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Lottery format & anti-tanking mechanism comparison */}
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
                  {t('compareColFlattened')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColLinear')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFantasy')}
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
                    {t(`compareRows.${rowKey}.flattened`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.linear`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fantasy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Algorithm math & browser-local zero-upload privacy boundary */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            C(14, 4) = 1,001 &minus; 1 = 1,000 combos &middot; Picks #1&ndash;#4 without replacement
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
            window.crypto.getRandomValues() &middot; 100% client-side
          </p>
        </div>
      </div>

      {/* 4. Related tool cluster links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/random-nba-team-generator" className={linkClass}>
          {t('linkNbaTeam')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
      </div>
    </section>
  );
}
