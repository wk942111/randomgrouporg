import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { HAND_PROBABILITY_SPECS } from './pokerEngine';

const COMPARE_ROWS = ['holeCards', 'boardCards', 'bestHandRule', 'maxPlayers', 'bestFor'] as const;

/**
 * Server-side deep reference module for poker-hand-generator:
 * 1. Exact C(52,5) = 2,598,960 10-rank combinatorial probability table
 * 2. Texas Hold'em vs. Omaha vs. 5-Card Draw rule comparison table
 * 3. Web Crypto Fisher-Yates single-deck algorithm & non-gambling zero-upload privacy boundary
 * 4. Internal cluster links via LocalizedLink
 */
export async function PokerHandGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.pokerHandGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="poker-hand-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="poker-hand-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Standard 52-Card 5-Card Poker Hand Ranking & Exact Combinatorial Probabilities */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('oddsTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('oddsTableNote')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRank')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHand')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombos')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProbability')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOdds')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {HAND_PROBABILITY_SPECS.map((row) => (
                <tr
                  key={row.category}
                  className={row.rankNumber <= 2 ? 'bg-primary-50/35' : undefined}
                >
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums font-semibold text-neutral-500"
                  >
                    #{row.rankNumber}
                  </td>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`hands.${row.category}`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-xs sm:text-sm text-neutral-800"
                  >
                    {row.example}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-700"
                  >
                    {row.combinations}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums font-semibold text-primary-700"
                  >
                    {row.probability}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-600"
                  >
                    {row.odds}
                  </td>
                </tr>
              ))}
              <tr className="bg-neutral-50 font-semibold">
                <td className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-500">—</td>
                <th scope="row" dir="auto" className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-900">
                  {t('totalRowLabel')}
                </th>
                <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-neutral-600">
                  C(52, 5)
                </td>
                <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-900">
                  2,598,960
                </td>
                <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-900">
                  100.00%
                </td>
                <td className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-500">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Texas Hold'em vs. Omaha vs. 5-Card Draw Variant Comparison */}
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
                  {t('compareColHoldem')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColOmaha')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColDraw')}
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
                    {t(`compareRows.${rowKey}.holdem`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.omaha`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.draw`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Shuffle Algorithm & Entertainment / Zero-Upload Privacy Boundary */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            Fisher–Yates(52) &middot; C(52, 5) = 2,598,960 &middot; window.crypto.getRandomValues()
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
            100% Client-Side &middot; Zero Server Uploads &middot; Study &amp; Simulation Only
          </p>
        </div>
      </div>

      {/* 4. Internal Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-card-generator" className={linkClass}>
          {t('linkCardGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
