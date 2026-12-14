import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface PhoneRangeRow {
  country: string;
  regulator: string;
  pattern: string;
  e164Sample: string;
  poolSize: string;
}

interface FormatComparisonCard {
  title: string;
  badge: string;
  summary: string;
  bestFor: string;
}

interface RandomPhoneNumberGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 各国电信监管机构官方保留虚构测试号段对照表（NANPA / Ofcom / ACMA / ARCEP / BNetzA / PTS / 日本 0000 占位 / ITU-T +999）
 * 2. E.164 国际标准格式 vs 国际/本地展示格式 vs 表单正则边界选型对比
 * 3. Web Crypto 本地随机与零上传隐私边界、非真实号码合规说明及集群互链
 */
export async function RandomPhoneNumberGuide({ locale }: RandomPhoneNumberGuideProps) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.randomPhoneNumberGenerator.guide',
  });
  const rows = t.raw('rows') as PhoneRangeRow[];
  const comparisonCards = t.raw('comparisonCards') as FormatComparisonCard[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="phone-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0"
    >
      <h2
        id="phone-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('tableTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('tableIntro')}
      </p>

      <div
        className="mt-5 overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-labelledby="phone-guide-heading"
      >
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th scope="col" className={headCell}>
                {t('colCountry')}
              </th>
              <th scope="col" className={headCell}>
                {t('colRegulator')}
              </th>
              <th scope="col" className={headCell}>
                {t('colPattern')}
              </th>
              <th scope="col" className={headCell}>
                {t('colE164')}
              </th>
              <th scope="col" className={headCell}>
                {t('colPool')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((row) => (
              <tr key={`${row.country}-${row.pattern}`}>
                <th
                  scope="row"
                  dir="auto"
                  className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                >
                  {row.country}
                </th>
                <td dir="auto" className={`${bodyCell} whitespace-nowrap`}>
                  {row.regulator}
                </td>
                <td
                  className={`${bodyCell} whitespace-nowrap font-mono text-xs sm:text-sm tabular-nums text-neutral-900`}
                >
                  <bdi dir="ltr">{row.pattern}</bdi>
                </td>
                <td
                  className={`${bodyCell} whitespace-nowrap font-mono text-xs sm:text-sm tabular-nums text-neutral-900`}
                >
                  <bdi dir="ltr">{row.e164Sample}</bdi>
                </td>
                <td
                  className={`${bodyCell} whitespace-nowrap font-mono text-xs sm:text-sm tabular-nums text-neutral-800`}
                >
                  <bdi dir="ltr">{row.poolSize}</bdi>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500 break-words leading-relaxed">
        {t('tableNote')}
      </p>

      {/* 格式与测试边界选型对比 */}
      <div className="mt-8 pt-6 border-t border-neutral-100 min-w-0">
        <h2
          id="phone-comparison-heading"
          dir="auto"
          className="text-lg sm:text-xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('comparisonTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('comparisonIntro')}
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-3 min-w-0">
          {comparisonCards.map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 min-w-0 flex flex-col justify-between gap-3"
            >
              <div className="min-w-0 space-y-2">
                <span className="inline-block rounded-md bg-primary-50 px-2.5 py-1 text-xs font-mono font-medium tabular-nums text-primary-700 break-all">
                  <bdi dir="ltr">{card.badge}</bdi>
                </span>
                <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {card.title}
                </h3>
                <p dir="auto" className="text-sm text-neutral-600 break-words leading-relaxed">
                  {card.summary}
                </p>
              </div>
              <p
                dir="auto"
                className="text-xs text-neutral-700 pt-2 border-t border-neutral-200/80 break-words"
              >
                {card.bestFor}
              </p>
            </article>
          ))}
        </div>
      </div>

      <p
        dir="auto"
        className="mt-6 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
      >
        <span>{t('relatedLinksIntro')}</span>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuid')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkString')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumber')}
        </LocalizedLink>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountry')}
        </LocalizedLink>
      </p>
    </section>
  );
}
