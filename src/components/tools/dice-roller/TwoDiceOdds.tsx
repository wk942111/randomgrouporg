import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { THREE_DICE_PATH } from '@/config/tools';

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
      numberingSystem: 'latn',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)}%`;
  } catch {
    return `${value.toFixed(2)}%`;
  }
}

/** 2d6 点数和精确数学概率表、2d6 vs 1d12 vs 3d6 对比与隐私说明（服务端组件） */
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
          <p dir="auto" className="text-xs font-medium text-primary-700 break-words">
            {t('statMostCommonLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            7
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statMostCommonDetail', { ways: '6/36', percent: sevenPercent })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statDoublesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {doublesPercent}
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statDoublesDetail', { ways: '6/36' })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statOutcomesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            36
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statOutcomesDetail')}
          </p>
        </div>
      </div>

      {/* 表 1：2–12 概率分布表 */}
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

      {/* 表 2：2d6 vs 1d12 vs 3d6 选型与分布对比 */}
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
                  <span dir="ltr">2d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">36 (2–12)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">7.00 (±2.42)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">7 (16.67%)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compare2d6Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">1d12</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">12 (1–12)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">6.50 (±3.45)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">1–12 (8.33%)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare1d12Use')}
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

      {/* Web Crypto 独立双骰采样与零上传隐私边界 */}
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
          href="/dice-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDiceRoller')}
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
