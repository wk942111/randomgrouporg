import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { FIVE_DICE_PATH, THREE_DICE_PATH } from '@/config/tools';

interface SumRow {
  total: number;
  ways: number;
}

type BandKey = 'low' | 'belowAvg' | 'center' | 'aboveAvg' | 'high';

interface BandRow {
  key: BandKey;
  range: string;
  ways: number;
  cumulativeWays: number;
  highlight?: boolean;
}

const TOTAL_OUTCOMES = 6 ** 4; // 1,296
const PEAK_WAYS = 146; // sum 14

/**
 * 模块顶层精确穷举 4d6 全部 6^4 = 1,296 种等可能有序结果：
 * 1. 统计点数和 4–24 精确分布
 * 2. 划分 5 个互斥完备区间（4–8 / 9–12 / 13–15 / 16–19 / 20–24，合计 = 1,296）
 * 3. 统计 11–17 核心区间与四同点（四豹子）精确组合数
 */
const { SUM_ROWS, BAND_ROWS, MIDDLE_BAND_WAYS, FOUR_KIND_WAYS } = (() => {
  const waysByTotal: number[] = Array.from({ length: 25 }, () => 0);
  let fourKindWays = 0;

  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      for (let c = 1; c <= 6; c += 1) {
        for (let d = 1; d <= 6; d += 1) {
          waysByTotal[a + b + c + d] += 1;
          if (a === b && b === c && c === d) {
            fourKindWays += 1;
          }
        }
      }
    }
  }

  const sumRows: SumRow[] = [];
  let middleBandWays = 0;
  for (let total = 4; total <= 24; total += 1) {
    const ways = waysByTotal[total];
    sumRows.push({ total, ways });
    if (total >= 11 && total <= 17) middleBandWays += ways;
  }

  const bandDefs: { key: BandKey; min: number; max: number; highlight?: boolean }[] = [
    { key: 'low', min: 4, max: 8 },
    { key: 'belowAvg', min: 9, max: 12 },
    { key: 'center', min: 13, max: 15, highlight: true },
    { key: 'aboveAvg', min: 16, max: 19 },
    { key: 'high', min: 20, max: 24 },
  ];

  const bandRows: BandRow[] = [];
  let running = 0;
  for (const def of bandDefs) {
    let ways = 0;
    for (let s = def.min; s <= def.max; s += 1) {
      ways += waysByTotal[s];
    }
    running += ways;
    bandRows.push({
      key: def.key,
      range: `${def.min}–${def.max}`,
      ways,
      cumulativeWays: running,
      highlight: def.highlight,
    });
  }

  return {
    SUM_ROWS: sumRows,
    BAND_ROWS: bandRows,
    MIDDLE_BAND_WAYS: middleBandWays,
    FOUR_KIND_WAYS: fourKindWays,
  };
})();

const MAX_BAND_WAYS = BAND_ROWS.reduce((max, row) => Math.max(max, row.ways), 1);

function formatInt(locale: string, value: number): string {
  try {
    return new Intl.NumberFormat(locale, {
      numberingSystem: 'latn',
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return String(value);
  }
}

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

/** 4d6 点数和分布柱图、5 区间精确概率表、4d6 vs 4d6kh3 vs 3d6 对比与隐私说明（服务端组件） */
export async function FourDiceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.fourDice.guide' });

  const totalFormatted = formatInt(locale, TOTAL_OUTCOMES);
  const peakPercent = formatPercent(locale, PEAK_WAYS);
  const middleBandPercent = formatPercent(locale, MIDDLE_BAND_WAYS);
  const fourKindPercent = formatPercent(locale, FOUR_KIND_WAYS);
  const extremePercent = formatPercent(locale, 1);

  return (
    <section aria-labelledby="four-dice-guide-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="four-dice-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 4 项核心统计摘要 */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/60 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-primary-700 break-words">
            {t('statPeakLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            14
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statPeakDetail', {
              ways: `146/${totalFormatted}`,
              percent: peakPercent,
            })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statAverageLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            14.00
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statAverageDetail', { percent: middleBandPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statFourKindLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {fourKindPercent}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statFourKindDetail', {
              ways: `6/${totalFormatted}`,
              oneIn: '1 / 216',
            })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statOutcomesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {totalFormatted}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statOutcomesDetail')}
          </p>
        </div>
      </div>

      {/* 4d6 点数和 4–24 精确分布柱图（固定 LTR，外层横向可滚防 320px 溢出） */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-800 mb-3 break-words">
          {t('curveTitle')}
        </h3>
        <div className="overflow-x-auto pb-1">
          <div
            dir="ltr"
            role="img"
            aria-label={t('curveTitle')}
            className="grid gap-1 items-end h-32 pt-4 min-w-[380px]"
            style={{ gridTemplateColumns: 'repeat(21, minmax(0, 1fr))' }}
          >
            {SUM_ROWS.map((row) => {
              const isPeak = row.ways === PEAK_WAYS;
              const heightPercent = Math.max(4, Math.round((row.ways / PEAK_WAYS) * 100));
              return (
                <div
                  key={row.total}
                  className="flex flex-col items-center justify-end h-full min-w-0"
                  title={`${row.total}: ${row.ways}/${TOTAL_OUTCOMES} (${formatPercent(locale, row.ways)})`}
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[16px] rounded-t ${
                        isPeak ? 'bg-primary-600' : 'bg-primary-400/80'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1 text-[10px] tabular-nums leading-none ${
                      isPeak ? 'font-bold text-primary-700' : 'text-neutral-600'
                    }`}
                  >
                    {row.total}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <p dir="auto" className="mt-2 text-xs text-neutral-500 break-words">
          {t('curveCaption', {
            peakWays: `146/${totalFormatted}`,
            peakPercent,
            extremeWays: `1/${totalFormatted}`,
            extremePercent,
          })}
        </p>
      </div>

      {/* 表 1：4d6 和值区间精确概率表（5 区间互斥完备，总和 = 1,296） */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('bandsTitle')}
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
                  {t('colWays')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colProbability')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colCumulative')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colBandNote')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BAND_ROWS.map((row) => {
                const barPercent = Math.max(4, (row.ways / MAX_BAND_WAYS) * 100);
                return (
                  <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                    <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                      <span dir="ltr">{row.range}</span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className={`min-w-[5.25rem] ${row.highlight ? 'font-semibold text-primary-700' : ''}`}
                        >
                          {formatInt(locale, row.ways)}/{totalFormatted}
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-block h-2 w-24 rounded-full bg-neutral-100 overflow-hidden"
                        >
                          <span
                            className={`block h-full rounded-full ${row.highlight ? 'bg-primary-600' : 'bg-primary-400'}`}
                            style={{ width: `${barPercent}%` }}
                          />
                        </span>
                      </div>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span
                        dir="ltr"
                        className={row.highlight ? 'font-semibold text-primary-700' : undefined}
                      >
                        {formatPercent(locale, row.ways)}
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                      <span dir="ltr">{formatPercent(locale, row.cumulativeWays)}</span>
                    </td>
                    <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                      {t(`bands.${row.key}`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-neutral-200 bg-neutral-50/80 font-semibold text-neutral-900">
                <td dir="auto" className="px-2 sm:px-3 py-2 whitespace-nowrap">
                  {t('totalRowLabel')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">
                    {totalFormatted}/{totalFormatted}
                  </span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">100.00%</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">100.00%</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600 font-normal">
                  {t('totalRowNote')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* 表 2：4d6 全和 vs 4d6 去最低 (4d6kh3) vs 3d6 选型对比 */}
      <div className="mt-6 pt-5 border-t border-neutral-100">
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
                  {t('colPool')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colOutcomes')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colMeanSpread')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colPeak')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              <tr className="bg-primary-50/50">
                <td className="px-2 sm:px-3 py-2 font-semibold text-primary-700 whitespace-nowrap">
                  <span dir="ltr">4d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">{totalFormatted} (4–24)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">14.00 (±3.42)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">14 ({peakPercent})</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compare4d6Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">4d6kh3</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">{totalFormatted} (3–18)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">12.24 (±2.85)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">13 (13.27%)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare4d6kh3Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">3d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">216 (3–18)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">10.50 (±2.96)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">10 &amp; 11 (12.50%)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare3d6Use')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Web Crypto 独立 4 骰采样与零上传隐私边界 */}
      <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-xs sm:text-sm text-neutral-600 break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 站内相关骰子工具互链 */}
      <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('relatedLinksLabel')}
        </span>
        <LocalizedLink
          href="/dnd-stat-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDndStat')}
        </LocalizedLink>
        <LocalizedLink
          href={THREE_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkThreeDice')}
        </LocalizedLink>
        <LocalizedLink
          href={FIVE_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkFiveDice')}
        </LocalizedLink>
        <LocalizedLink
          href="/dice-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDiceRoller')}
        </LocalizedLink>
      </div>
    </section>
  );
}
