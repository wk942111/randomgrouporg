import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ComparisonRow {
  key: 'lateral' | 'riddle' | 'brainteaser' | 'trivia';
  highlight?: boolean;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  { key: 'lateral', highlight: true },
  { key: 'riddle' },
  { key: 'brainteaser' },
  { key: 'trivia' },
];

/**
 * Server-rendered depth reference module for Lateral Thinking Puzzles:
 * - Semantic HTML comparison table (Lateral Thinking Puzzles vs. Traditional Brainteasers & Riddles)
 * - Format selection guide (open-ended group inquiry vs. one-way Q&A)
 * - Fisher-Yates Web Crypto shuffle algorithm & 100% browser-local privacy boundary
 * - Verified internal cluster links via LocalizedLink
 */
export async function LateralThinkingGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.lateralThinkingPuzzles.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="lateral-thinking-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="lateral-thinking-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Mechanism Comparison Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colInteraction')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTime')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSkill')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGroup')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rows.${row.key}.type`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.interaction`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`rows.${row.key}.time`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.skill`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`rows.${row.key}.group`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Format Selection Perspective: Group Inquiry vs. One-Way Riddles */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('comparisonTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
            <h4 dir="auto" className="text-base font-semibold text-primary-950 break-words">
              {t('lateralModeTitle')}
            </h4>
            <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
              {t('lateralModeBody')}
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
            <h4 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('traditionalModeTitle')}
            </h4>
            <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
              {t('traditionalModeBody')}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Algorithm & Browser-Local Zero-Upload Privacy Boundary */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 4. Cluster Internal Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-riddle-generator" className={linkClass}>
          {t('linkRiddleGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/two-truths-and-a-lie" className={linkClass}>
          {t('linkTwoTruths')}
        </LocalizedLink>
        <LocalizedLink href="/charades-generator" className={linkClass}>
          {t('linkCharades')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
