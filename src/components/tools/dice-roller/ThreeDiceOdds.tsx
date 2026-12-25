import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TWO_DICE_PATH } from '@/config/tools';

interface ThreeDiceRow {
  total: number;
  ways: number;
  atLeastWays: number;
}

const TOTAL_OUTCOMES = 216;
const PEAK_WAYS = 27;
const TRIPLES_WAYS = 6;
const MIDDLE_BAND_WAYS = 25 + 27 + 27 + 25; // sums 9–12 = 104/216

/** 三颗六面骰（3d6）全部 216 种等可能组合按点数和（3–18）统计 */
const WAYS_BY_TOTAL: number[] = Array.from({ length: 19 }, () => 0);
for (let a = 1; a <= 6; a += 1) {
  for (let b = 1; b <= 6; b += 1) {
    for (let c = 1; c <= 6; c += 1) {
      WAYS_BY_TOTAL[a + b + c] += 1;
    }
  }
}

const THREE_DICE_ROWS: ThreeDiceRow[] = (() => {
  const rows: ThreeDiceRow[] = [];
  let runningAtLeast = TOTAL_OUTCOMES;
  for (let total = 3; total <= 18; total += 1) {
    const ways = WAYS_BY_TOTAL[total];
    rows.push({ total, ways, atLeastWays: runningAtLeast });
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

/** 3d6 点数和精确数学概率表与钟形曲线可视化（服务端组件） */
export async function ThreeDiceOdds({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.threeDice.odds' });

  const peakPercent = formatPercent(locale, PEAK_WAYS);
  const triplesPercent = formatPercent(locale, TRIPLES_WAYS);
  const extremePercent = formatPercent(locale, 1);
  const middleBandPercent = formatPercent(locale, MIDDLE_BAND_WAYS);

  return (
    <section aria-labelledby="three-dice-odds-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="three-dice-odds-heading"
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
            10 &amp; 11
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statMostCommonDetail', { ways: '27/216', percent: peakPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statAverageLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            10.5
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statAverageDetail', { percent: middleBandPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statTriplesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {triplesPercent}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statTriplesDetail', { ways: '6/216' })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statOutcomesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            216
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statOutcomesDetail')}
          </p>
        </div>
      </div>

      {/* 3d6 钟形曲线概率可视化条 */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-800 mb-3 break-words">
          {t('curveTitle')}
        </h3>
        <div className="overflow-x-auto pb-1">
          <div
            dir="ltr"
            role="img"
            aria-label={t('curveTitle')}
            className="grid gap-1 sm:gap-1.5 items-end h-32 pt-4 min-w-[300px]"
            style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
          >
            {THREE_DICE_ROWS.map((row) => {
              const isPeak = row.ways === PEAK_WAYS;
              const heightPercent = Math.max(4, Math.round((row.ways / PEAK_WAYS) * 100));
              return (
                <div
                  key={row.total}
                  className="flex flex-col items-center justify-end h-full min-w-0"
                  title={`${row.total}: ${row.ways}/216 (${formatPercent(locale, row.ways)})`}
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[22px] rounded-t ${
                        isPeak ? 'bg-primary-600' : 'bg-primary-400/80'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1 text-[10px] sm:text-xs tabular-nums leading-none ${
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
      </div>

      {/* 3–18 完整概率分布表 */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm text-neutral-700">
          <thead>
            <tr className="border-b border-neutral-200">
              <th
                scope="col"
                className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
              >
                {t('colTotal')}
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
                {t('colAtLeast')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {THREE_DICE_ROWS.map((row) => {
              const isPeak = row.ways === PEAK_WAYS;
              const barPercent = (row.ways / PEAK_WAYS) * 100;
              return (
                <tr key={row.total} className={isPeak ? 'bg-primary-50/60' : undefined}>
                  <td className="px-2 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                    <span dir="ltr">{row.total}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        dir="ltr"
                        className={`min-w-[3.5rem] ${isPeak ? 'font-semibold text-primary-700' : ''}`}
                      >
                        {row.ways}/216
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block h-2 w-24 rounded-full bg-neutral-100 overflow-hidden"
                      >
                        <span
                          className={`block h-full rounded-full ${isPeak ? 'bg-primary-600' : 'bg-primary-400'}`}
                          style={{ width: `${barPercent}%` }}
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

      <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500 break-words">
        {t('triplesNote', { percent: triplesPercent, extreme: extremePercent })}
      </p>

      {/* 互链 2-dice 与 dnd-dice-roller */}
      <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('relatedLinksLabel')}
        </span>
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
