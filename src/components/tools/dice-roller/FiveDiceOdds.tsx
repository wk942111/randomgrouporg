import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { THREE_DICE_PATH, TWO_DICE_PATH } from '@/config/tools';

interface SumRow {
  total: number;
  ways: number;
}

type HandKey =
  | 'fiveOfAKind'
  | 'fourOfAKind'
  | 'fullHouse'
  | 'largeStraight'
  | 'threeOfAKind'
  | 'twoPair'
  | 'onePair'
  | 'highCard';

interface HandRow {
  key: HandKey;
  example: string;
  ways: number;
  highlight?: boolean;
}

const TOTAL_OUTCOMES = 6 ** 5; // 7,776
const PEAK_WAYS = 780; // sums 17 and 18

/**
 * 模块顶层精确穷举 5d6 全部 6^5 = 7,776 种等可能有序结果：
 * 1. 统计点数和 5–30 分布
 * 2. 严格互斥完备划分 8 类单次投掷经典牌型（合计 = 7,776）
 * 3. 单独统计小顺（含大顺）与纯小顺（不含大顺）
 */
const { SUM_ROWS, MIDDLE_BAND_WAYS, HAND_COUNTS, SMALL_STRAIGHT_WAYS, PURE_SMALL_STRAIGHT_WAYS } =
  (() => {
    const waysByTotal: number[] = Array.from({ length: 31 }, () => 0);
    const handCounts: Record<HandKey, number> = {
      fiveOfAKind: 0,
      fourOfAKind: 0,
      fullHouse: 0,
      largeStraight: 0,
      threeOfAKind: 0,
      twoPair: 0,
      onePair: 0,
      highCard: 0,
    };
    let smallStraightWays = 0;
    let pureSmallStraightWays = 0;

    for (let a = 1; a <= 6; a += 1) {
      for (let b = 1; b <= 6; b += 1) {
        for (let c = 1; c <= 6; c += 1) {
          for (let d = 1; d <= 6; d += 1) {
            for (let e = 1; e <= 6; e += 1) {
              waysByTotal[a + b + c + d + e] += 1;

              const faceFreq = [0, 0, 0, 0, 0, 0, 0];
              faceFreq[a] += 1;
              faceFreq[b] += 1;
              faceFreq[c] += 1;
              faceFreq[d] += 1;
              faceFreq[e] += 1;

              const counts: number[] = [];
              for (let face = 1; face <= 6; face += 1) {
                if (faceFreq[face] > 0) counts.push(faceFreq[face]);
              }
              counts.sort((x, y) => y - x);

              const has1234 =
                faceFreq[1] > 0 && faceFreq[2] > 0 && faceFreq[3] > 0 && faceFreq[4] > 0;
              const has2345 =
                faceFreq[2] > 0 && faceFreq[3] > 0 && faceFreq[4] > 0 && faceFreq[5] > 0;
              const has3456 =
                faceFreq[3] > 0 && faceFreq[4] > 0 && faceFreq[5] > 0 && faceFreq[6] > 0;
              const isLargeStraight = (has1234 && faceFreq[5] > 0) || (has2345 && faceFreq[6] > 0);
              const isSmallStraight = has1234 || has2345 || has3456;

              if (isSmallStraight) {
                smallStraightWays += 1;
                if (!isLargeStraight) pureSmallStraightWays += 1;
              }

              if (counts[0] === 5) {
                handCounts.fiveOfAKind += 1;
              } else if (counts[0] === 4) {
                handCounts.fourOfAKind += 1;
              } else if (counts[0] === 3 && counts[1] === 2) {
                handCounts.fullHouse += 1;
              } else if (isLargeStraight) {
                handCounts.largeStraight += 1;
              } else if (counts[0] === 3) {
                handCounts.threeOfAKind += 1;
              } else if (counts[0] === 2 && counts[1] === 2) {
                handCounts.twoPair += 1;
              } else if (counts[0] === 2) {
                handCounts.onePair += 1;
              } else {
                handCounts.highCard += 1;
              }
            }
          }
        }
      }
    }

    const sumRows: SumRow[] = [];
    let middleBandWays = 0;
    for (let total = 5; total <= 30; total += 1) {
      const ways = waysByTotal[total];
      sumRows.push({ total, ways });
      if (total >= 14 && total <= 21) middleBandWays += ways;
    }

    return {
      SUM_ROWS: sumRows,
      MIDDLE_BAND_WAYS: middleBandWays,
      HAND_COUNTS: handCounts,
      SMALL_STRAIGHT_WAYS: smallStraightWays,
      PURE_SMALL_STRAIGHT_WAYS: pureSmallStraightWays,
    };
  })();

const HAND_ROWS: HandRow[] = [
  { key: 'fiveOfAKind', example: '6-6-6-6-6', ways: HAND_COUNTS.fiveOfAKind, highlight: true },
  { key: 'fourOfAKind', example: '5-5-5-5-2', ways: HAND_COUNTS.fourOfAKind },
  { key: 'fullHouse', example: '4-4-4-2-2', ways: HAND_COUNTS.fullHouse },
  { key: 'largeStraight', example: '1-2-3-4-5', ways: HAND_COUNTS.largeStraight },
  { key: 'threeOfAKind', example: '3-3-3-6-1', ways: HAND_COUNTS.threeOfAKind },
  { key: 'twoPair', example: '6-6-4-4-1', ways: HAND_COUNTS.twoPair },
  { key: 'onePair', example: '5-5-6-3-1', ways: HAND_COUNTS.onePair, highlight: true },
  { key: 'highCard', example: '1-2-3-4-6', ways: HAND_COUNTS.highCard },
];

const MAX_HAND_WAYS = HAND_COUNTS.onePair; // 3,600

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

function formatOneIn(locale: string, ways: number): string {
  const ratio = TOTAL_OUTCOMES / ways;
  const isInteger = Math.abs(ratio - Math.round(ratio)) < 1e-9;
  try {
    const formatted = new Intl.NumberFormat(locale, {
      numberingSystem: 'latn',
      minimumFractionDigits: isInteger ? 0 : 1,
      maximumFractionDigits: isInteger ? 0 : 1,
    }).format(ratio);
    return `1 / ${formatted}`;
  } catch {
    return `1 / ${isInteger ? Math.round(ratio) : ratio.toFixed(1)}`;
  }
}

/** 5d6 点数和分布柱图、单次投掷经典牌型精确概率表与 2d6/3d6/5d6 选型对比（服务端组件） */
export async function FiveDiceOdds({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.fiveDice.odds' });

  const totalFormatted = formatInt(locale, TOTAL_OUTCOMES);
  const peakPercent = formatPercent(locale, PEAK_WAYS);
  const middleBandPercent = formatPercent(locale, MIDDLE_BAND_WAYS);
  const fiveKindPercent = formatPercent(locale, HAND_COUNTS.fiveOfAKind);
  const fiveKindOneIn = formatOneIn(locale, HAND_COUNTS.fiveOfAKind);
  const smallStraightPercent = formatPercent(locale, SMALL_STRAIGHT_WAYS);
  const pureSmallStraightPercent = formatPercent(locale, PURE_SMALL_STRAIGHT_WAYS);

  return (
    <section aria-labelledby="five-dice-odds-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="five-dice-odds-heading"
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
            {t('statMostCommonLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            17 &amp; 18
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statMostCommonDetail', {
              ways: `780/${totalFormatted}`,
              percent: peakPercent,
            })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statAverageLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            17.50
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statAverageDetail', { percent: middleBandPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statFiveKindLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {fiveKindPercent}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statFiveKindDetail', {
              ways: `6/${totalFormatted}`,
              oneIn: fiveKindOneIn,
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

      {/* 5d6 点数和 5–30 精确分布柱图（固定 LTR，外层横向可滚防 320px 溢出） */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-800 mb-3 break-words">
          {t('curveTitle')}
        </h3>
        <div className="overflow-x-auto pb-1">
          <div
            dir="ltr"
            role="img"
            aria-label={t('curveTitle')}
            className="grid gap-1 items-end h-32 pt-4 min-w-[440px]"
            style={{ gridTemplateColumns: 'repeat(26, minmax(0, 1fr))' }}
          >
            {SUM_ROWS.map((row) => {
              const isPeak = row.ways === PEAK_WAYS;
              const heightPercent = Math.max(3, Math.round((row.ways / PEAK_WAYS) * 100));
              return (
                <div
                  key={row.total}
                  className="flex flex-col items-center justify-end h-full min-w-0"
                  title={`${row.total}: ${row.ways}/${TOTAL_OUTCOMES} (${formatPercent(locale, row.ways)})`}
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[14px] rounded-t ${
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
          {t('curveCaption')}
        </p>
      </div>

      {/* 表 1：5 颗骰子单次投掷经典牌型精确概率表（互斥完备合计 = 7,776） */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('handsTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colHand')}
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
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colOddsRatio')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {HAND_ROWS.map((row) => {
                const barPercent = Math.max(2, (row.ways / MAX_HAND_WAYS) * 100);
                return (
                  <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                    <td
                      dir="auto"
                      className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap"
                    >
                      {t(`hands.${row.key}`)}
                    </td>
                    <td className="px-2 sm:px-3 py-2 font-mono text-xs text-neutral-600 whitespace-nowrap">
                      <span dir="ltr">{row.example}</span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className={`min-w-[5.5rem] ${row.highlight ? 'font-semibold text-primary-700' : ''}`}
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
                      <span dir="ltr">{formatOneIn(locale, row.ways)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-neutral-200 bg-neutral-50/80 font-semibold text-neutral-900">
                <td dir="auto" className="px-2 sm:px-3 py-2 whitespace-nowrap" colSpan={2}>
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
                  <span dir="ltr">1 / 1</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p dir="auto" className="mt-3 text-xs sm:text-sm text-neutral-500 break-words">
          {t('smallStraightNote', {
            ways: `${formatInt(locale, SMALL_STRAIGHT_WAYS)}/${totalFormatted}`,
            percent: smallStraightPercent,
            pureWays: `${formatInt(locale, PURE_SMALL_STRAIGHT_WAYS)}/${totalFormatted}`,
            purePercent: pureSmallStraightPercent,
          })}
        </p>
      </div>

      {/* 表 2：2d6 vs 3d6 vs 5d6 选型与方差对比 */}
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
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">2d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">36 (2–12)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">7.00 (±2.42)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">7 (16.67%)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare2d6Use')}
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
              <tr className="bg-primary-50/50">
                <td className="px-2 sm:px-3 py-2 font-semibold text-primary-700 whitespace-nowrap">
                  <span dir="ltr">5d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">{totalFormatted} (5–30)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">17.50 (±3.82)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">17 &amp; 18 ({peakPercent})</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compare5d6Use')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Web Crypto 独立 5 骰采样与零上传隐私边界 */}
      <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-xs sm:text-sm text-neutral-600 break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 站内相关骰子工具互链（>= 2 条 LocalizedLink） */}
      <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('relatedLinksLabel')}
        </span>
        <LocalizedLink
          href={THREE_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkThreeDice')}
        </LocalizedLink>
        <LocalizedLink
          href={TWO_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkTwoDice')}
        </LocalizedLink>
        <LocalizedLink
          href="/dnd-dice-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDndDice')}
        </LocalizedLink>
      </div>
    </section>
  );
}
