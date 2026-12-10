import { getTranslations } from 'next-intl/server';

interface TwoDiceRow {
  total: number;
  ways: number;
  combinations: string;
}

const TOTAL_OUTCOMES = 36;
const DOUBLES_WAYS = 6;

/** 两颗六面骰（2d6）所有 36 种等可能组合按点数和分组 */
const TWO_DICE_ROWS: TwoDiceRow[] = Array.from({ length: 11 }, (_, index) => {
  const total = index + 2;
  const pairs: string[] = [];
  for (let first = 1; first <= 6; first += 1) {
    const second = total - first;
    if (second >= 1 && second <= 6) {
      pairs.push(`${first}+${second}`);
    }
  }
  return {
    total,
    ways: pairs.length,
    combinations: pairs.join(', '),
  };
});

function formatPercent(locale: string, ways: number): string {
  const value = (ways / TOTAL_OUTCOMES) * 100;
  try {
    return `${new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)}%`;
  } catch {
    return `${value.toFixed(2)}%`;
  }
}

/** 2d6 点数和精确数学概率表（服务端组件） */
export async function TwoDiceOdds({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.twoDice.odds' });
  const doublesPercent = formatPercent(locale, DOUBLES_WAYS);
  const sevenPercent = formatPercent(locale, 6);

  return (
    <section aria-labelledby="two-dice-odds-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="two-dice-odds-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 关键统计摘要 */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/60 px-4 py-3">
          <p className="text-xs font-medium text-primary-700 break-words">{t('statMostCommonLabel')}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            7
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statMostCommonDetail', { ways: '6/36', percent: sevenPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p className="text-xs font-medium text-neutral-600 break-words">{t('statDoublesLabel')}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {doublesPercent}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statDoublesDetail', { ways: '6/36' })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p className="text-xs font-medium text-neutral-600 break-words">{t('statOutcomesLabel')}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            36
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statOutcomesDetail')}
          </p>
        </div>
      </div>

      {/* 2–12 概率分布表 */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm text-neutral-700">
          <thead>
            <tr className="border-b border-neutral-200">
              <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                {t('colTotal')}
              </th>
              <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                {t('colWays')}
              </th>
              <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                {t('colProbability')}
              </th>
              <th scope="col" className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                {t('colCombinations')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {TWO_DICE_ROWS.map((row) => {
              const isPeak = row.total === 7;
              const barPercent = (row.ways / 6) * 100;
              return (
                <tr key={row.total} className={isPeak ? 'bg-primary-50/60' : undefined}>
                  <td className="px-2 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                    <span dir="ltr">{row.total}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className={isPeak ? 'font-semibold text-primary-700' : undefined}>
                        {row.ways}/36
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block h-2 w-16 rounded-full bg-neutral-100 overflow-hidden"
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
                  <td className="px-2 sm:px-3 py-2 font-mono text-xs sm:text-sm text-neutral-600">
                    <span dir="ltr">{row.combinations}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500 break-words">
        {t('doublesNote', { percent: doublesPercent })}
      </p>
    </section>
  );
}
