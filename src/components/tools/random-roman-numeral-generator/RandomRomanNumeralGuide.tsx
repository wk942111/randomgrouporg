import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ROMAN_REFERENCE_ROWS } from './romanNumerals';

const COMPARE_ROW_KEYS = ['fourAndNine', 'zeroAndPlace', 'upperLimit', 'bestFor'] as const;

/**
 * Server-rendered Roman numeral reference module mounted into ToolPage's `reference` slot.
 * Renders the 7 base symbols + 6 subtractive pairs chart, notation comparison table
 * (Standard Subtractive vs. Clock-Face Additive IIII vs. Base-10 Arabic), Web Crypto
 * uniform sampling + zero-upload privacy boundary, and cluster cross-links.
 */
export async function RandomRomanNumeralGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.randomRomanNumeralGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="roman-numeral-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="roman-numeral-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Complete Reference Table: 7 Base Symbols + 6 Subtractive Pairs */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('symbolTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSymbol')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colValue')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormula')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ROMAN_REFERENCE_ROWS.map((row) => (
                <tr
                  key={row.key}
                  className={row.kind === 'subtractive' ? 'bg-amber-50/40' : undefined}
                >
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start font-serif text-base font-bold text-primary-700 whitespace-nowrap"
                  >
                    {row.symbol}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start font-mono font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.value}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.kind === 'subtractive'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-primary-100 text-primary-800'
                      }`}
                    >
                      {row.kind === 'subtractive' ? t('typeSubtractive') : t('typeBase')}
                    </span>
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2 text-start font-mono text-xs text-neutral-700 whitespace-nowrap"
                  >
                    {row.formula}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
          {t('symbolTableNote')}
        </p>
      </div>

      {/* 2. Conceptual Comparison: Standard Subtractive vs. Clock-Face IIII vs. Base-10 Arabic */}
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
                  {t('compareColClock')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColDecimal')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROW_KEYS.map((rowKey) => (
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
                    {t(`compareRows.${rowKey}.clock`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.decimal`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto Uniform Sampling & Zero-Upload Local Privacy */}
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
            window.crypto.getRandomValues() · 1..3999 · I..MMMCMXCIX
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
            1994 = 1000(M) + 900(CM) + 90(XC) + 4(IV)
          </p>
        </div>
      </div>

      {/* 4. Cluster cross-links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumber')}
        </LocalizedLink>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathProblem')}
        </LocalizedLink>
        <LocalizedLink href="/random-element-generator" className={linkClass}>
          {t('linkElement')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
