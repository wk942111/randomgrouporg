import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface StandardRow {
  key: 'email' | 'phone' | 'uuid' | 'dateOfBirth' | 'address' | 'excludedPii';
  sample: string;
  highlight?: boolean;
}

const STANDARD_ROWS: readonly StandardRow[] = [
  { key: 'email', sample: 'elena.bennett42@example.com', highlight: true },
  { key: 'phone', sample: '+1 (202) 555-0148', highlight: true },
  { key: 'uuid', sample: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' },
  { key: 'dateOfBirth', sample: '1994-07-19' },
  { key: 'address', sample: '412 Samplebrook Ave, Austin, TX 78742' },
  { key: 'excludedPii', sample: 'Omitted by design' },
] as const;

const COMPARE_ROWS = ['privacyLaw', 'reidRisk', 'deliverySpeed', 'edgeCases'] as const;

/**
 * Server-rendered deep reference module for Fake Identity Generator:
 * - RFC/ISO reserved test-data standards table (5 columns)
 * - Synthetic reserved test data vs. anonymized production data comparison
 * - Web Crypto getRandomValues & zero-upload privacy boundary
 * - Cluster internal links via LocalizedLink
 */
export async function FakeIdentityGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.fakeIdentityGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fake-identity-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fake-identity-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. RFC / ISO Reserved Test Standards Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('standardsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colField')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStandard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCompliance')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colQaChecks')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STANDARD_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/35' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`standards.${row.key}.field`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`standards.${row.key}.standard`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 align-top text-start">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 break-all"
                    >
                      {row.key === 'excludedPii' ? t('standards.excludedPii.sampleLabel') : row.sample}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`standards.${row.key}.compliance`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`standards.${row.key}.qaChecks`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Synthetic Reserved Data vs. Anonymized Production Data */}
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
                  {t('compareColSynthetic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMaskedProd')}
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
                    {t(`compareRows.${rowKey}.synthetic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.maskedProd`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Algorithm & Zero-Upload Privacy Boundary */}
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
          window.crypto.getRandomValues() &middot; RFC 2606 (@example.com/.org/.net) &middot; NANPA 555-0100..555-0199 &middot; RFC 4122 v4
        </p>
      </div>

      {/* 4. Related Tools Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-name-generator" className={linkClass}>
          {t('linkNameGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-birthday-generator" className={linkClass}>
          {t('linkBirthdayGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-phone-number-generator" className={linkClass}>
          {t('linkPhoneGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-json-generator" className={linkClass}>
          {t('linkJsonGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
