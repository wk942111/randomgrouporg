import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

/**
 * Pure async Server Component providing deep GEO reference content for Blackjack Simulator:
 * 1. Rule variants table (Decks / Soft 17 / Payout / Splitting & Doubling) and theoretical house-edge impact
 * 2. Basic Strategy vs Mimic Dealer / Intuition comparison over 1,000-hand Monte Carlo runs
 * 3. Web Crypto Fisher-Yates 52xN shoe algorithm, exact conditional bust math & zero-upload educational boundary
 * 4. Cluster internal links via LocalizedLink
 */
export async function BlackjackGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.blackjackSimulator.guide' });

  const ruleRows = [
    {
      id: 'decks',
      option: t('ruleRow1Option'),
      standard: t('ruleRow1Standard'),
      variant: t('ruleRow1Variant'),
      impact: t('ruleRow1Impact'),
      adjustment: t('ruleRow1Adjust'),
    },
    {
      id: 'soft17',
      option: t('ruleRow2Option'),
      standard: t('ruleRow2Standard'),
      variant: t('ruleRow2Variant'),
      impact: t('ruleRow2Impact'),
      adjustment: t('ruleRow2Adjust'),
    },
    {
      id: 'payout',
      option: t('ruleRow3Option'),
      standard: t('ruleRow3Standard'),
      variant: t('ruleRow3Variant'),
      impact: t('ruleRow3Impact'),
      adjustment: t('ruleRow3Adjust'),
    },
    {
      id: 'doubleSplit',
      option: t('ruleRow4Option'),
      standard: t('ruleRow4Standard'),
      variant: t('ruleRow4Variant'),
      impact: t('ruleRow4Impact'),
      adjustment: t('ruleRow4Adjust'),
    },
  ];

  const comparisonRows = [
    {
      id: 'basis',
      metric: t('compRow1Metric'),
      basic: t('compRow1Basic'),
      mimic: t('compRow1Mimic'),
    },
    {
      id: 'edge',
      metric: t('compRow2Metric'),
      basic: t('compRow2Basic'),
      mimic: t('compRow2Mimic'),
    },
    {
      id: 'bust',
      metric: t('compRow3Metric'),
      basic: t('compRow3Basic'),
      mimic: t('compRow3Mimic'),
    },
    {
      id: 'leverage',
      metric: t('compRow4Metric'),
      basic: t('compRow4Basic'),
      mimic: t('compRow4Mimic'),
    },
  ];

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="blackjack-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      {/* Heading & intro */}
      <div className="min-w-0">
        <h2
          id="blackjack-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Rule variants & theoretical house-edge table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('rulesTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('rulesColOption')}
                </th>
                <th scope="col" className={headCell}>
                  {t('rulesColStandard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('rulesColVariant')}
                </th>
                <th scope="col" className={headCell}>
                  {t('rulesColImpact')}
                </th>
                <th scope="col" className={headCell}>
                  {t('rulesColAdjust')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ruleRows.map((row) => (
                <tr key={row.id}>
                  <td dir="auto" className={`${bodyCell} font-medium text-neutral-900 break-words`}>
                    {row.option}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.standard}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.variant}
                  </td>
                  <td dir="auto" className={`${bodyCell} font-medium text-primary-800 break-words`}>
                    {row.impact}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.adjustment}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Basic Strategy vs Mimic Dealer / Intuition comparison */}
      <div className="space-y-3 pt-4 border-t border-neutral-100 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compColMetric')}
                </th>
                <th scope="col" className={`${headCell} text-primary-700`}>
                  {t('compColBasic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compColMimic')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {comparisonRows.map((row) => (
                <tr key={row.id}>
                  <td dir="auto" className={`${bodyCell} font-medium text-neutral-900 break-words`}>
                    {row.metric}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.basic}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.mimic}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Shoe algorithm, conditional bust math & local privacy boundary */}
      <div className="rounded-xl border border-primary-100 bg-primary-50/60 p-4 min-w-0">
        <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
          {t('algorithmTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm leading-relaxed text-primary-900/90 break-words">
          {t('algorithmBody')}
        </p>
      </div>

      {/* 4. Cluster internal links */}
      <p className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
        <span dir="auto">{t('moreToolsPrompt')}</span>
        <LocalizedLink href="/random-card-generator" className={linkClass}>
          {t('linkCardGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/poker-hand-generator" className={linkClass}>
          {t('linkPokerHand')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
      </p>
    </section>
  );
}
