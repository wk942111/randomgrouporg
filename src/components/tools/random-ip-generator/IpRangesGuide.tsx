import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface IpRangeRow {
  range: string;
  cidr: string;
  addresses: string;
  purpose: string;
  routing: string;
}

interface ComparisonCard {
  title: string;
  badge: string;
  summary: string;
  bestFor: string;
}

interface IpRangesGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. IPv4 / IPv6 常见保留段与地址空间对比表（RFC 5737 / RFC 1918 / RFC 3849 / RFC 4193 / 全局单播）
 * 2. 测试文档段 vs 私网段 vs 公网随机地址选型对比
 * 3. 网络与开发测试工具集群互链
 */
export async function IpRangesGuide({ locale }: IpRangesGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.ipGenerator.guide' });
  const rows = t.raw('rows') as IpRangeRow[];
  const comparisonCards = t.raw('comparisonCards') as ComparisonCard[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section aria-labelledby="ip-guide-heading" className="card p-4 sm:p-6 bg-white min-w-0">
      <h2
        id="ip-guide-heading"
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
        aria-labelledby="ip-guide-heading"
      >
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th scope="col" className={headCell}>
                {t('colRange')}
              </th>
              <th scope="col" className={headCell}>
                {t('colCidr')}
              </th>
              <th scope="col" className={headCell}>
                {t('colAddresses')}
              </th>
              <th scope="col" className={headCell}>
                {t('colPurpose')}
              </th>
              <th scope="col" className={headCell}>
                {t('colRouting')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((row) => (
              <tr key={`${row.range}-${row.cidr}`}>
                <th
                  scope="row"
                  dir="auto"
                  className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                >
                  {row.range}
                </th>
                <td className={`${bodyCell} whitespace-nowrap font-mono text-xs sm:text-sm text-neutral-900`}>
                  <bdi dir="ltr">{row.cidr}</bdi>
                </td>
                <td dir="auto" className={`${bodyCell} whitespace-nowrap tabular-nums text-neutral-900`}>
                  <bdi dir="ltr">{row.addresses}</bdi>
                </td>
                <td dir="auto" className={bodyCell}>
                  {row.purpose}
                </td>
                <td dir="auto" className={bodyCell}>
                  {row.routing}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500 break-words">
        {t('tableNote')}
      </p>

      {/* 选型对比区：测试文档段 vs 私网段 vs 公网随机地址 */}
      <div className="mt-8 pt-6 border-t border-neutral-100 min-w-0">
        <h2
          id="ip-comparison-heading"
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
                <span className="inline-block rounded-md bg-primary-50 px-2.5 py-1 text-xs font-mono font-medium text-primary-700 break-all">
                  <bdi dir="ltr">{card.badge}</bdi>
                </span>
                <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {card.title}
                </h3>
                <p dir="auto" className="text-sm text-neutral-600 break-words leading-relaxed">
                  {card.summary}
                </p>
              </div>
              <p dir="auto" className="text-xs text-neutral-700 pt-2 border-t border-neutral-200/80 break-words">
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
        <LocalizedLink href="/random-mac-address-generator" className={linkClass}>
          {t('linkMacAddress')}
        </LocalizedLink>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuid')}
        </LocalizedLink>
      </p>
    </section>
  );
}
