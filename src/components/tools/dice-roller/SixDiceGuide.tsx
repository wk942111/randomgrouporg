import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { D12_PATH, FIVE_DICE_PATH, FOUR_DICE_PATH } from '@/config/tools';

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

type PatternKey =
  | 'sixOfAKind'
  | 'fiveOfAKind'
  | 'twoTriplets'
  | 'straight'
  | 'threePairs'
  | 'fourOfAKind'
  | 'farkleBust';

interface PatternRow {
  key: PatternKey;
  example: string;
  ways: number;
  highlight?: boolean;
}

const TOTAL_OUTCOMES = 6 ** 6; // 46,656
const PEAK_WAYS = 4332; // sum 21

/**
 * 模块顶层精确穷举 6d6 全部 6^6 = 46,656 种等可能有序结果：
 * 1. 统计点数和 6–36 精确分布
 * 2. 划分 5 个互斥完备区间（6–13 / 14–18 / 19–23 / 24–28 / 29–36，合计 = 46,656）
 * 3. 统计 17–25 核心区间及 Farkle / 10,000 单次掷 6 颗骰子的经典牌型精确组合数
 */
const { SUM_ROWS, BAND_ROWS, MIDDLE_BAND_WAYS, PATTERN_ROWS, STRAIGHT_WAYS } = (() => {
  const waysByTotal: number[] = Array.from({ length: 37 }, () => 0);
  let sixOfAKind = 0;
  let fiveOfAKind = 0;
  let twoTriplets = 0;
  let straight = 0;
  let threePairs = 0;
  let fourOfAKind = 0;
  let farkleBust = 0;

  for (let a = 1; a <= 6; a += 1) {
    for (let b = 1; b <= 6; b += 1) {
      for (let c = 1; c <= 6; c += 1) {
        for (let d = 1; d <= 6; d += 1) {
          for (let e = 1; e <= 6; e += 1) {
            for (let f = 1; f <= 6; f += 1) {
              waysByTotal[a + b + c + d + e + f] += 1;

              const freq = [0, 0, 0, 0, 0, 0, 0];
              freq[a] += 1;
              freq[b] += 1;
              freq[c] += 1;
              freq[d] += 1;
              freq[e] += 1;
              freq[f] += 1;

              let maxFreq = 0;
              let pairCount = 0;
              let tripleCount = 0;
              for (let face = 1; face <= 6; face += 1) {
                const count = freq[face];
                if (count > maxFreq) maxFreq = count;
                if (count === 2) pairCount += 1;
                if (count === 3) tripleCount += 1;
              }

              if (maxFreq === 6) {
                sixOfAKind += 1;
              } else if (maxFreq === 5) {
                fiveOfAKind += 1;
              } else if (maxFreq === 4) {
                fourOfAKind += 1;
              } else if (tripleCount === 2) {
                twoTriplets += 1;
              } else if (pairCount === 3) {
                threePairs += 1;
              } else if (maxFreq === 1) {
                straight += 1;
              }

              // 标准 Farkle 6 骰首掷爆点：无 1、无 5、无三同以上、非三对、非 1–6 顺子
              if (freq[1] === 0 && freq[5] === 0 && maxFreq < 3 && pairCount !== 3) {
                farkleBust += 1;
              }
            }
          }
        }
      }
    }
  }

  const sumRows: SumRow[] = [];
  let middleBandWays = 0;
  for (let total = 6; total <= 36; total += 1) {
    const ways = waysByTotal[total];
    sumRows.push({ total, ways });
    if (total >= 17 && total <= 25) middleBandWays += ways;
  }

  const bandDefs: { key: BandKey; min: number; max: number; highlight?: boolean }[] = [
    { key: 'low', min: 6, max: 13 },
    { key: 'belowAvg', min: 14, max: 18 },
    { key: 'center', min: 19, max: 23, highlight: true },
    { key: 'aboveAvg', min: 24, max: 28 },
    { key: 'high', min: 29, max: 36 },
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

  const patternRows: PatternRow[] = [
    { key: 'sixOfAKind', example: '6-6-6-6-6-6', ways: sixOfAKind, highlight: true },
    { key: 'fiveOfAKind', example: '5-5-5-5-5-2', ways: fiveOfAKind },
    { key: 'twoTriplets', example: '3-3-3-6-6-6', ways: twoTriplets },
    { key: 'straight', example: '1-2-3-4-5-6', ways: straight, highlight: true },
    { key: 'threePairs', example: '2-2-4-4-6-6', ways: threePairs },
    { key: 'fourOfAKind', example: '4-4-4-4-2-6', ways: fourOfAKind },
    { key: 'farkleBust', example: '2-2-3-4-6-6', ways: farkleBust },
  ];

  return {
    SUM_ROWS: sumRows,
    BAND_ROWS: bandRows,
    MIDDLE_BAND_WAYS: middleBandWays,
    PATTERN_ROWS: patternRows,
    STRAIGHT_WAYS: straight,
  };
})();

const MAX_BAND_WAYS = BAND_ROWS.reduce((max, row) => Math.max(max, row.ways), 1);
const MAX_PATTERN_WAYS = PATTERN_ROWS.reduce((max, row) => Math.max(max, row.ways), 1);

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

function formatPercent(locale: string, ways: number, digits = 2): string {
  const value = (ways / TOTAL_OUTCOMES) * 100;
  try {
    return `${new Intl.NumberFormat(locale, {
      numberingSystem: 'latn',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value)}%`;
  } catch {
    return `${value.toFixed(digits)}%`;
  }
}

/** 6d6 点数和分布柱图、5 区间精确概率表、Farkle 6 骰组合概率、6d6 vs 5d6 vs 4d6kh3 对比与隐私说明（服务端组件） */
export async function SixDiceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.sixDice.guide' });

  const totalFormatted = formatInt(locale, TOTAL_OUTCOMES);
  const peakWaysFormatted = formatInt(locale, PEAK_WAYS);
  const peakPercent = formatPercent(locale, PEAK_WAYS);
  const middleBandPercent = formatPercent(locale, MIDDLE_BAND_WAYS);
  const straightPercent = formatPercent(locale, STRAIGHT_WAYS);
  const extremePercent = formatPercent(locale, 1, 4);

  return (
    <section aria-labelledby="six-dice-guide-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="six-dice-guide-heading"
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
            21
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statPeakDetail', {
              ways: `${peakWaysFormatted}/${totalFormatted}`,
              percent: peakPercent,
            })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statAverageLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            21.00
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statAverageDetail', { percent: middleBandPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statStraightLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {straightPercent}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statStraightDetail', {
              ways: `720/${totalFormatted}`,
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

      {/* 6d6 点数和 6–36 精确分布柱图（固定 LTR，外层横向可滚防 320px 溢出） */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-800 mb-3 break-words">
          {t('curveTitle')}
        </h3>
        <div className="overflow-x-auto pb-1">
          <div
            dir="ltr"
            role="img"
            aria-label={t('curveTitle')}
            className="grid gap-0.5 items-end h-32 pt-4 min-w-[440px]"
            style={{ gridTemplateColumns: 'repeat(31, minmax(0, 1fr))' }}
          >
            {SUM_ROWS.map((row) => {
              const isPeak = row.ways === PEAK_WAYS;
              const heightPercent = Math.max(3, Math.round((row.ways / PEAK_WAYS) * 100));
              const showLabel = row.total % 3 === 0 || row.total === 21 || row.total === 36;
              return (
                <div
                  key={row.total}
                  className="flex flex-col items-center justify-end h-full min-w-0"
                  title={`${row.total}: ${row.ways}/${TOTAL_OUTCOMES} (${formatPercent(locale, row.ways)})`}
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[12px] rounded-t ${
                        isPeak ? 'bg-primary-600' : 'bg-primary-400/80'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1 text-[10px] tabular-nums leading-none ${
                      isPeak
                        ? 'font-bold text-primary-700'
                        : showLabel
                          ? 'text-neutral-600'
                          : 'text-transparent select-none'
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
            peakWays: `${peakWaysFormatted}/${totalFormatted}`,
            peakPercent,
            extremeWays: `1/${totalFormatted}`,
            extremePercent,
          })}
        </p>
      </div>

      {/* 表 1：6d6 和值区间精确概率表（5 区间互斥完备，总和 = 46,656） */}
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
                          className={`min-w-[6.75rem] ${row.highlight ? 'font-semibold text-primary-700' : ''}`}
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

      {/* 表 2：Farkle / 10,000 单次 6 骰经典牌型精确概率表 */}
      <div className="mt-6 pt-5 border-t border-neutral-100">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('patternsTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colPattern')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colExample')}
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
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colPatternNote')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PATTERN_ROWS.map((row) => {
                const barPercent = Math.max(4, (row.ways / MAX_PATTERN_WAYS) * 100);
                const digits = row.key === 'sixOfAKind' ? 4 : 2;
                return (
                  <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                    <td
                      dir="auto"
                      className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap"
                    >
                      {t(`patterns.${row.key}.label`)}
                    </td>
                    <td className="px-2 sm:px-3 py-2 font-mono text-xs text-neutral-600 whitespace-nowrap">
                      <span dir="ltr">{row.example}</span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className={`min-w-[6.25rem] ${row.highlight ? 'font-semibold text-primary-700' : ''}`}
                        >
                          {formatInt(locale, row.ways)}/{totalFormatted}
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-block h-2 w-20 rounded-full bg-neutral-100 overflow-hidden"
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
                        {formatPercent(locale, row.ways, digits)}
                      </span>
                    </td>
                    <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                      {t(`patterns.${row.key}.note`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 表 3：6d6 vs 5d6 (Yahtzee) vs 4d6 drop lowest 选型对比 */}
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
                  <span dir="ltr">6d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">{totalFormatted} (6–36)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">21.00 (±4.18)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">21 ({peakPercent})</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compare6d6Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">5d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">{formatInt(locale, 7776)} (5–30)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">17.50 (±3.82)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">17 &amp; 18 (10.03%)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare5d6Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">4d6kh3</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">{formatInt(locale, 1296)} (3–18)</span>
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
            </tbody>
          </table>
        </div>
      </div>

      {/* Web Crypto 独立 6 骰采样与零上传隐私边界 */}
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
          href="/dice-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink
          href={FIVE_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkFiveDice')}
        </LocalizedLink>
        <LocalizedLink
          href={FOUR_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkFourDice')}
        </LocalizedLink>
        <LocalizedLink
          href={D12_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkD12')}
        </LocalizedLink>
      </div>
    </section>
  );
}
