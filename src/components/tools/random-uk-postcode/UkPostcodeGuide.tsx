import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FormatSpecRow {
  key: 'a9' | 'a99' | 'a9a' | 'aa9' | 'aa99' | 'aa9a';
  template: string;
  example: string;
  length: string;
  areas: string;
}

const FORMAT_SPEC_ROWS: readonly FormatSpecRow[] = [
  { key: 'a9', template: 'A9 9AA', example: 'M1 1AE', length: '6', areas: 'M, B, L, G, S, E, N, W' },
  { key: 'a99', template: 'A99 9AA', example: 'M60 1NW', length: '7', areas: 'M, B, L, G, S, E, N, W' },
  { key: 'a9a', template: 'A9A 9AA', example: 'W1A 0AX', length: '7', areas: 'E, N, W (Central London)' },
  { key: 'aa9', template: 'AA9 9AA', example: 'CR2 6XH', length: '7', areas: 'EH, CF, BT, SW, EC, CR, OX' },
  { key: 'aa99', template: 'AA99 9AA', example: 'DN55 1PT', length: '8', areas: 'EH, CF, BT, SW, BS, LS, DN' },
  { key: 'aa9a', template: 'AA9A 9AA', example: 'EC1A 1BB', length: '8', areas: 'EC, WC, SW, NW, SE (London)' },
];

const COMPARE_ROWS = ['charRules', 'checkoutForms', 'geocodingQa', 'falsePositives'] as const;

export async function UkPostcodeGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomUkPostcode.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="uk-postcode-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="uk-postcode-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Official BS 7666 / Royal Mail 6 Postcode Formats Reference Table */}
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
                  {t('colExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAreas')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRegexNotes')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_SPEC_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-2 py-0.5 text-xs font-mono font-bold text-primary-800"
                    >
                      {row.template}
                    </code>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.example}
                    </code>
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-neutral-800 tabular-nums whitespace-nowrap"
                  >
                    {row.length}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 align-top text-start font-mono text-xs text-neutral-800 break-words"
                  >
                    {row.areas}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.notes`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Strict BS 7666 Character Whitelist vs Loose Regex Comparison */}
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
                  {t('compareColStrict')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColLoose')}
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
                    {t(`compareRows.${rowKey}.strict`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.loose`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto BS 7666 Algorithm & Zero-Upload Privacy Boundary */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues() &rarr; Pos1:!QVX &middot; Pos2:!IJZ &middot; Inward:!CIKMOV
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
            Outward (2–4 chars) + Space + Inward (9AA) &middot; 100% Browser-Local
          </p>
        </div>
      </div>

      {/* 4. Related Tools Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-zip-code-generator" className={linkClass}>
          {t('linkZipCode')}
        </LocalizedLink>
        <LocalizedLink href="/fake-identity-generator" className={linkClass}>
          {t('linkFakeIdentity')}
        </LocalizedLink>
        <LocalizedLink href="/random-phone-number-generator" className={linkClass}>
          {t('linkPhoneNumber')}
        </LocalizedLink>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountry')}
        </LocalizedLink>
      </div>
    </section>
  );
}
