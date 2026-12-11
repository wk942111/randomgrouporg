import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getCoinPresetPath } from '@/config/tools';

interface BinomialRow {
  heads: number;
  ways: number;
  atLeastWays: number;
}

interface CompareRow {
  preset: string;
  space: string;
  peak: string;
  use: string;
}

const TOTAL_OUTCOMES = 1024;
const COMBINATIONS = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1] as const;
const PEAK_WAYS = 252;

const BINOMIAL_ROWS: BinomialRow[] = (() => {
  const rows: BinomialRow[] = [];
  let runningAtLeast = TOTAL_OUTCOMES;
  for (let k = 0; k <= 10; k += 1) {
    const ways = COMBINATIONS[k];
    rows.push({ heads: k, ways, atLeastWays: runningAtLeast });
    runningAtLeast -= ways;
  }
  return rows;
})();

function formatPercent(locale: string, ways: number): string {
  const value = (ways / TOTAL_OUTCOMES) * 100;
  try {
    return `${new Intl.NumberFormat(locale, {
      numberingSystem: 'latn',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)}%`;
  } catch {
    return `${value.toFixed(2)}%`;
  }
}

/** 10 次公平抛硬币精确二项分布概率表、实验选型对比与隐私说明（纯服务端组件） */
export async function TenCoinOdds({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.coinFlip.tenTimes.odds' });
  const compareRows = t.raw('compareRows') as CompareRow[];

  return (
    <section aria-labelledby="ten-coin-odds-heading" className="card p-4 sm:p-6 bg-white min-w-0">
      <h2
        id="ten-coin-odds-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 11 行完整二项分布概率表 P(X = k) = C(10, k) / 1024 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colHeads')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colCombinations')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colExactProb')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colCumulative')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BINOMIAL_ROWS.map((row) => {
                const isPeak = row.ways === PEAK_WAYS;
                const barWidth = (row.ways / PEAK_WAYS) * 100;
                return (
                  <tr key={row.heads} className={isPeak ? 'bg-primary-50/60' : undefined}>
                    <th
                      scope="row"
                      className="px-2 sm:px-3 py-2 text-start font-semibold tabular-nums text-neutral-900 whitespace-nowrap"
                    >
                      <span dir="ltr">{row.heads}</span>
                    </th>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className={`min-w-[4.5rem] ${isPeak ? 'font-semibold text-primary-700' : ''}`}
                        >
                          {row.ways}/1024
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-block h-2 w-24 rounded-full bg-neutral-100 overflow-hidden"
                        >
                          <span
                            className={`block h-full rounded-full ${isPeak ? 'bg-primary-600' : 'bg-primary-400'}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </span>
                      </div>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr" className={isPeak ? 'font-semibold text-primary-700' : undefined}>
                        {formatPercent(locale, row.ways)}
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                      <span dir="ltr">{formatPercent(locale, row.atLeastWays)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3 次 vs 10 次 vs 100 次抛硬币实验选型对比 */}
      <div className="mt-8">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('compareTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('compareColPreset')}
                </th>
                <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('compareColSpace')}
                </th>
                <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                  {t('compareColPeak')}
                </th>
                <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700">
                  {t('compareColUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {compareRows.map((item, idx) => (
                <tr key={item.preset} className={idx === 1 ? 'bg-primary-50/50' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {item.preset}
                  </th>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{item.space}</span>
                  </td>
                  <td dir="auto" className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    {item.peak}
                  </td>
                  <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600 break-words">
                    {item.use}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Web Crypto 独立伯努利试验与浏览器本地零上传隐私边界 */}
      <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50/80 p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {t('privacyHeading')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
          {t('privacyNote')}
        </p>
      </div>

      {/* 站内互链 */}
      <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('relatedLinksLabel')}
        </span>
        <LocalizedLink
          href={getCoinPresetPath(3)}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkThreeTimes')}
        </LocalizedLink>
        <LocalizedLink
          href={getCoinPresetPath(100)}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkHundredTimes')}
        </LocalizedLink>
        <LocalizedLink
          href="/yes-or-no-wheel"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkYesNoWheel')}
        </LocalizedLink>
      </div>
    </section>
  );
}
