import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ELEMENT_CATEGORY_SUMMARIES, PERIODIC_ELEMENTS } from '@/data/periodicElements';

const STUDY_COMPARE_ROWS = ['setup', 'memory', 'bestFor'] as const;

/**
 * Server-rendered periodic table reference module mounted into ToolPage's `reference` slot.
 * Renders the 10-family IUPAC breakdown table (summing to 118), 3 study-mode comparison table,
 * Web Crypto Fisher-Yates & zero-upload privacy boundary, and cluster cross-links.
 */
export async function PeriodicTableGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.elementGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="periodic-table-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="periodic-table-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 10-category IUPAC Periodic Table Reference Table (Sum = 118) */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('familyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTraits')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ELEMENT_CATEGORY_SUMMARIES.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`families.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.count}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.examples}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`families.${row.key}.traits`)}
                  </td>
                </tr>
              ))}
              <tr className="bg-primary-50/40 font-semibold">
                <th
                  scope="row"
                  dir="auto"
                  className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-900 break-words"
                >
                  {t('totalRowLabel')}
                </th>
                <td
                  dir="ltr"
                  className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-primary-800 tabular-nums whitespace-nowrap"
                >
                  {PERIODIC_ELEMENTS.length}
                </td>
                <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                  <code
                    dir="ltr"
                    className="rounded bg-white px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                  >
                    Z = 1–118
                  </code>
                </td>
                <td dir="auto" className={`${cell} text-start`}>
                  {t('totalRowNote')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Study Mode Comparison Table */}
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
                  {t('compareColFlashcard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStructured')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFiltered')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STUDY_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.flashcard`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.structured`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.filtered`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Algorithm & 298 K State Breakdown + Zero-Upload Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 truncate">
                {t('stateGasLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-primary-700 tabular-nums">
                11
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 truncate">
                {t('stateLiquidLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 tabular-nums">
                2
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 truncate">
                {t('stateSolidLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 tabular-nums">
                105
              </dd>
            </div>
          </dl>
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
            window.crypto.getRandomValues() · Fisher-Yates · Z = 1..118
          </p>
        </div>
      </div>

      {/* 4. Cluster cross-links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-planet-generator" className={linkClass}>
          {t('linkPlanet')}
        </LocalizedLink>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathProblem')}
        </LocalizedLink>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountry')}
        </LocalizedLink>
      </div>
    </section>
  );
}
