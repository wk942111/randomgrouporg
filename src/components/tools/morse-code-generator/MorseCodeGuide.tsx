import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { GUIDE_REFERENCE_ROWS } from '@/utils/morseCode';

const COMPARE_ROWS = ['charSpeed', 'spacing', 'memoryCurve', 'bestFor'] as const;

/**
 * Pure async Server Component providing deep GEO reference content for the Morse Code Generator:
 * 1. ITU-R M.1677 core character categories & dit-unit timing table (9 representative entries)
 * 2. Standard PARIS timing vs. Farnsworth training method selection comparison
 * 3. ITU 1:3:7 mathematical timing card & Web Audio / Web Crypto zero-upload privacy boundary
 * 4. Cluster internal links via LocalizedLink
 */
export async function MorseCodeGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.morseCodeGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="morse-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="morse-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. ITU-R M.1677 Core Character Categories & Dit-Unit Timing Reference */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colChar')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUnits')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExample')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GUIDE_REFERENCE_ROWS.map((row) => (
                <tr key={row.key}>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {row.category === 'letter'
                      ? t('catLetter')
                      : row.category === 'digit'
                        ? t('catDigit')
                        : t('catPunctuation')}
                  </td>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-bold text-neutral-900 whitespace-nowrap"
                  >
                    <span dir="ltr" className="font-mono">
                      {row.char}
                    </span>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-mono font-semibold tracking-wider text-primary-800"
                    >
                      {row.code}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-800">
                    <span dir="ltr">{row.units}</span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. PARIS Standard Timing vs. Farnsworth Training Method Comparison */}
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
                  {t('compColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compColParis')}
                </th>
                <th scope="col" className={`${headCell} text-primary-700`}>
                  {t('compColFarnsworth')}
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
                    {t(`compareRows.${rowKey}.paris`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.farnsworth`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. ITU 1:3:7 Timing Formula & Web Audio / Web Crypto Zero-Upload Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('timingTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('timingBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            dit = 1.2 / WPM s · dah = 3 dits · char gap = 3 · word gap = 7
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
            Web Audio API (16-bit PCM WAV) + crypto.getRandomValues()
          </p>
        </div>
      </div>

      {/* 4. Cluster Internal Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-letter-generator" className={linkClass}>
          {t('linkLetterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkStringGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-roman-numeral-generator" className={linkClass}>
          {t('linkRomanNumeral')}
        </LocalizedLink>
      </div>
    </section>
  );
}
