import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { D20_PATH } from '@/config/tools';

type ThresholdKey =
  | 'critical01'
  | 'extreme10'
  | 'hard25'
  | 'even50'
  | 'high75'
  | 'fumbleRange'
  | 'fumble100';

interface ThresholdRow {
  key: ThresholdKey;
  range: string;
  ways: number;
  percent: string;
  odds: string;
  highlight?: boolean;
}

const THRESHOLD_ROWS: ThresholdRow[] = [
  { key: 'critical01', range: '01', ways: 1, percent: '1%', odds: '1 / 100', highlight: true },
  { key: 'extreme10', range: '1–10', ways: 10, percent: '10%', odds: '1 / 10' },
  { key: 'hard25', range: '1–25', ways: 25, percent: '25%', odds: '1 / 4' },
  { key: 'even50', range: '1–50', ways: 50, percent: '50%', odds: '1 / 2', highlight: true },
  { key: 'high75', range: '1–75', ways: 75, percent: '75%', odds: '3 / 4' },
  { key: 'fumbleRange', range: '96–100', ways: 5, percent: '5%', odds: '1 / 20' },
  { key: 'fumble100', range: '100', ways: 1, percent: '1%', odds: '1 / 100' },
];

/** d100 百分骰精确概率阈值表、d100 vs d20 vs 3d6 选型对比与 Web Crypto 隐私说明（服务端组件） */
export async function D100Guide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.d100.guide' });

  return (
    <section aria-labelledby="d100-guide-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="d100-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 4 项核心概率指标 */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/60 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-primary-700 break-words">
            {t('statRangeLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            1–100
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statRangeDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statSingleFaceLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            1%
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statSingleFaceDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statAverageLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            50.50
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statAverageDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statCritFumbleLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            1% / 5%
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statCritFumbleDetail')}
          </p>
        </div>
      </div>

      {/* 表 1：d100 百分骰精确概率与阈值速查表 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('thresholdTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colThreshold')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colRange')}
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
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colMeaning')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {THRESHOLD_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                  <td
                    dir="auto"
                    className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`thresholds.${row.key}.label`)}
                  </td>
                  <td className="px-2 sm:px-3 py-2 font-mono text-xs text-neutral-700 whitespace-nowrap">
                    <span dir="ltr">{row.range}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        dir="ltr"
                        className={`min-w-[3rem] ${row.highlight ? 'font-semibold text-primary-700' : ''}`}
                      >
                        {row.percent}
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block h-2 w-24 rounded-full bg-neutral-100 overflow-hidden"
                      >
                        <span
                          className={`block h-full rounded-full ${row.highlight ? 'bg-primary-600' : 'bg-primary-400'}`}
                          style={{ width: `${Math.max(3, row.ways)}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                    <span dir="ltr">{row.odds}</span>
                  </td>
                  <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                    {t(`thresholds.${row.key}.meaning`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="mt-3 text-xs sm:text-sm text-neutral-500 break-words">
          {t('percentileNote')}
        </p>
      </div>

      {/* 表 2：d100 vs d20 vs 3d6 选型对比 */}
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
                  {t('colSystem')}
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
                  {t('colDistribution')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colMeanSpread')}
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
                  <span dir="ltr">d100</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">100 (1–100)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('distD100')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">50.50 (±28.87)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compareD100Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">d20</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">20 (1–20)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('distD20')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">10.50 (±5.77)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compareD20Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">3d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">216 (3–18)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('dist3d6')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">10.50 (±2.96)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare3d6Use')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Web Crypto 无偏拒绝采样与本地零上传隐私边界 */}
      <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-xs sm:text-sm text-neutral-600 break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 站内相关骰子与随机数工具互链 */}
      <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
        <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
          {t('relatedLinksLabel')}
        </span>
        <LocalizedLink
          href={D20_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkD20')}
        </LocalizedLink>
        <LocalizedLink
          href="/dnd-dice-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDndDice')}
        </LocalizedLink>
        <LocalizedLink
          href="/dnd-stat-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDndStat')}
        </LocalizedLink>
        <LocalizedLink
          href="/random-number-generator/1-100"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkRng100')}
        </LocalizedLink>
      </div>
    </section>
  );
}
