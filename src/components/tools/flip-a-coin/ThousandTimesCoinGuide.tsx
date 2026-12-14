import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getCoinPresetPath } from '@/config/tools';

interface BandRow {
  id: 'exact' | 'sigma1' | 'sigma2' | 'sigma3';
  range: string;
  share: string;
  prob: string;
  barPct: number;
  highlight?: boolean;
}

interface CompareRow {
  preset: string;
  sigma: string;
  band: string;
  use: string;
}

const BAND_ROWS: BandRow[] = [
  { id: 'exact', range: '500', share: '50.0%', prob: '2.52%', barPct: 12 },
  { id: 'sigma1', range: '484–516', share: '48.4%–51.6%', prob: '≈ 68.3%', barPct: 68, highlight: true },
  { id: 'sigma2', range: '468–532', share: '46.8%–53.2%', prob: '≈ 95.4%', barPct: 95 },
  { id: 'sigma3', range: '453–547', share: '45.3%–54.7%', prob: '≈ 99.7%', barPct: 100 },
];

/** 1000 次公平抛硬币二项分布 B(1000, 0.5) 置信区间表、大数定律收窄对比与隐私声明（纯服务端组件） */
export async function ThousandTimesCoinGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.coinFlip.thousandTimes.odds' });
  const compareRows = t.raw('compareRows') as CompareRow[];

  const bandLabels: Record<BandRow['id'], string> = {
    exact: t('rowExact'),
    sigma1: t('rowSigma1'),
    sigma2: t('rowSigma2'),
    sigma3: t('rowSigma3'),
  };

  return (
    <section aria-labelledby="thousand-coin-odds-heading" className="card p-4 sm:p-6 bg-white min-w-0">
      <h2
        id="thousand-coin-odds-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* B(1000, 0.5) 二项分布与 ±1σ/±2σ/±3σ 置信区间对照表 */}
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
                  {t('colBand')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colHeadsRange')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colShare')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colProbability')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BAND_ROWS.map((row) => (
                <tr key={row.id} className={row.highlight ? 'bg-primary-50/60' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {bandLabels[row.id]}
                  </th>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr" className={row.highlight ? 'font-semibold text-primary-700' : undefined}>
                      {row.range}
                    </span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.share}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        dir="ltr"
                        className={`min-w-[4.25rem] ${row.highlight ? 'font-semibold text-primary-700' : ''}`}
                      >
                        {row.prob}
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block h-2 w-24 rounded-full bg-neutral-100 overflow-hidden"
                      >
                        <span
                          className={`block h-full rounded-full ${row.highlight ? 'bg-primary-600' : 'bg-primary-400'}`}
                          style={{ width: `${row.barPct}%` }}
                        />
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-neutral-200 bg-neutral-50/70 font-semibold text-neutral-900">
                <th scope="row" dir="auto" className="px-2 sm:px-3 py-2 text-start whitespace-nowrap">
                  {t('totalRowLabel')}
                </th>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">0–1,000</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">0%–100%</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">100%</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* 1000 次 vs 100 次 vs 10 次 vs 3/5 次 大数定律收窄与预设选型对比 */}
      <div className="mt-8">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('compareTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('compareColPreset')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('compareColSigma')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('compareColBand')}
                </th>
                <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700">
                  {t('compareColUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {compareRows.map((item, idx) => (
                <tr key={item.preset} className={idx === 3 ? 'bg-primary-50/50' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {item.preset}
                  </th>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{item.sigma}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{item.band}</span>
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

      {/* Web Crypto 独立同分布伯努利试验与浏览器本地零上传隐私边界 */}
      <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50/80 p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {t('privacyHeading')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
          {t('privacyNote')}
        </p>
      </div>

      {/* 集群站内互链 */}
      <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('relatedLinksLabel')}
        </span>
        <LocalizedLink
          href="/flip-a-coin"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkMain')}
        </LocalizedLink>
        <LocalizedLink
          href={getCoinPresetPath(100)}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkHundredTimes')}
        </LocalizedLink>
        <LocalizedLink
          href={getCoinPresetPath(10)}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkTenTimes')}
        </LocalizedLink>
        <LocalizedLink
          href={getCoinPresetPath(5)}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkFiveTimes')}
        </LocalizedLink>
        <LocalizedLink
          href="/dice-roller/d100"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkD100')}
        </LocalizedLink>
      </div>
    </section>
  );
}
