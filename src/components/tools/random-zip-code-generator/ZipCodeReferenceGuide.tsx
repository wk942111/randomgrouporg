import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface PrefixZoneRow {
  digit: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
  states: string;
  range: string;
}

const PREFIX_ZONE_ROWS: ReadonlyArray<PrefixZoneRow> = [
  { digit: '0', states: 'CT, MA, ME, NH, NJ, RI, VT', range: '01001–08989' },
  { digit: '1', states: 'DE, NY, PA', range: '10001–19980' },
  { digit: '2', states: 'DC, MD, NC, SC, VA, WV', range: '20001–29945' },
  { digit: '3', states: 'AL, FL, GA, MS, TN', range: '30002–39901' },
  { digit: '4', states: 'IN, KY, MI, OH', range: '40003–49971' },
  { digit: '5', states: 'IA, MN, MT, ND, SD, WI', range: '50001–59937' },
  { digit: '6', states: 'IL, KS, MO, NE', range: '60001–69367' },
  { digit: '7', states: 'AR, LA, OK, TX', range: '70001–79999' },
  { digit: '8', states: 'AZ, CO, ID, NM, NV, UT, WY', range: '80001–89883' },
  { digit: '9', states: 'AK, CA, HI, OR, WA', range: '90001–99950' },
];

const COMPARE_ROWS = ['precision', 'format', 'shipping', 'testing'] as const;

export async function ZipCodeReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomZipCodeGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="zip-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="zip-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 美国 USPS 邮编首数字（0–9）地理大区与典型州对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('prefixTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPrefix')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colArea')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStates')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTimezones')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PREFIX_ZONE_ROWS.map((row) => (
                <tr key={row.digit}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-2 py-0.5 text-xs font-mono font-bold text-primary-800"
                    >
                      {row.digit}xxxx
                    </code>
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`prefixes.${row.digit}.area`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 align-top text-start font-mono text-xs text-neutral-800 break-words">
                    {row.states}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`prefixes.${row.digit}.timezones`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.range}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 标准 5 位 ZIP vs 9 位 ZIP+4 选型对比 */}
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
                  {t('compareColZip5')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColZip9')}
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
                    {t(`compareRows.${rowKey}.zip5`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.zip9`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法采样与浏览器本地零上传隐私边界 */}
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
            window.crypto.getRandomValues(Uint32Array) &rarr; ZIP5 / ZIP+4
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
            ZIP5: 10001 &nbsp;|&nbsp; ZIP+4: 10001-4821
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-state-generator" className={linkClass}>
          {t('linkStateGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-coordinate-generator" className={linkClass}>
          {t('linkCoordinateGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-phone-number-generator" className={linkClass}>
          {t('linkPhoneGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
