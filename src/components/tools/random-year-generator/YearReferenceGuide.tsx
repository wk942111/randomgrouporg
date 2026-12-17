import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface EraRow {
  key:
    | 'gregorianCycle'
    | 'ancientClassical'
    | 'medieval'
    | 'earlyModern'
    | 'twentiethCentury'
    | 'modernDecades';
  range: string;
  span: string;
  highlight?: boolean;
}

const ERA_ROWS: readonly EraRow[] = [
  {
    key: 'gregorianCycle',
    range: '400-yr cycle',
    span: '400',
    highlight: true,
  },
  {
    key: 'ancientClassical',
    range: '500 BC–500 AD',
    span: '1,000',
  },
  {
    key: 'medieval',
    range: '501 AD–1500 AD',
    span: '1,000',
  },
  {
    key: 'earlyModern',
    range: '1501 AD–1900 AD',
    span: '400',
  },
  {
    key: 'twentiethCentury',
    range: '1901 AD–2000 AD',
    span: '100',
  },
  {
    key: 'modernDecades',
    range: '2001 AD–2026 AD',
    span: '26',
  },
] as const;

const COMPARE_ROWS = ['granularity', 'calendarEdge', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 格里高利历闰年判定规则与常见历史时代年份区间速查表、
 * 随机年份抽取 vs 完整随机日期抽取选型对比、
 * 格里高利历 1900/2000 算例与 Web Crypto 零上传隐私边界及站内集群互链。
 */
export async function YearReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomYearGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="year-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="year-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 格里高利历闰年规则与常见历史时代年份区间速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('eraTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpan')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLeapFeature')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ERA_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`eras.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.range}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs font-semibold text-neutral-800 tabular-nums">
                      {row.span}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`eras.${row.key}.leapFeature`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`eras.${row.key}.scenario`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 随机年份抽取 vs 完整随机日期抽取选型对比 */}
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
                  {t('compareColYear')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColDate')}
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
                    {t(`compareRows.${rowKey}.yearTool`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.dateTool`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 格里高利历闰年算例与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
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
            leap(y) &hArr; (y % 4 === 0 &amp;&amp; y % 100 !== 0) || (y % 400 === 0)
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                1900 AD
              </dt>
              <dd dir="auto" className="mt-0.5 text-xs font-bold text-neutral-800 break-words">
                {t('sample1900')}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                2000 AD
              </dt>
              <dd dir="auto" className="mt-0.5 text-xs font-bold text-primary-700 break-words">
                {t('sample2000')}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                1 BC &rarr; 1 AD
              </dt>
              <dd dir="auto" className="mt-0.5 text-xs font-bold text-neutral-800 break-words">
                {t('sampleZeroGap')}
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
            window.crypto.getRandomValues(Uint32Array) &rarr; limit = 2³² &minus; (2³² % n)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-date-generator" className={linkClass}>
          {t('linkDateGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-birthday-generator" className={linkClass}>
          {t('linkBirthdayGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-roman-numeral-generator" className={linkClass}>
          {t('linkRomanNumeral')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumberGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
