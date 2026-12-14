import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { D100_PATH, D20_PATH, SIX_DICE_PATH } from '@/config/tools';

type PoolKey = 'oneD12' | 'twoD12' | 'threeD12' | 'halfSplit';

interface PoolRow {
  key: PoolKey;
  notation: string;
  range: string;
  meanSd: string;
  peak: string;
  highlight?: boolean;
}

const POOL_ROWS: PoolRow[] = [
  {
    key: 'oneD12',
    notation: '1d12',
    range: '1–12 (12)',
    meanSd: '6.50 (±3.45)',
    peak: '1/12 (8.33%)',
    highlight: true,
  },
  {
    key: 'twoD12',
    notation: '2d12',
    range: '2–24 (144)',
    meanSd: '13.00 (±4.88)',
    peak: '13 (8.33%)',
  },
  {
    key: 'threeD12',
    notation: '3d12',
    range: '3–36 (1,728)',
    meanSd: '19.50 (±5.98)',
    peak: '19 & 20 (6.25%)',
  },
  {
    key: 'halfSplit',
    notation: '1–6 / 7–12',
    range: '6 + 6 faces',
    meanSd: '50.00% / 50.00%',
    peak: '6/12 (50.00%)',
  },
];

/** d12 十二面骰精确概率与多颗 d12 对照表、d12 vs 2d6 vs d20 选型对比与隐私说明（服务端组件） */
export async function D12Guide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.d12.guide' });

  return (
    <section aria-labelledby="d12-guide-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="d12-guide-heading"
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
            1–12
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
            8.33%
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
            6.50
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statAverageDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statMaxRollLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            3× vs 2d6
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statMaxRollDetail')}
          </p>
        </div>
      </div>

      {/* 表 1：1d12 / 2d12 / 3d12 数学参数与 TRPG / 日常 12 等分用途对照表 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 mb-3 break-words">
          {t('poolsTitle')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colNotation')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colRangeOutcomes')}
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
                  {t('colPeakFace')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colCommonUses')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {POOL_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                  <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                    <span dir="ltr" className={row.highlight ? 'text-primary-700' : undefined}>
                      {row.notation}
                    </span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.range}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.meanSd}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                    <span dir="ltr">{row.peak}</span>
                  </td>
                  <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                    {t(`pools.${row.key}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="mt-3 text-xs sm:text-sm text-neutral-500 break-words">
          {t('dodecahedronNote')}
        </p>
      </div>

      {/* 表 2：d12 vs 2d6 vs d20 选型对比 */}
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
                  <span dir="ltr">1d12</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">12 (1–12)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('distD12')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">6.50 (±3.45)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compareD12Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">2d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">36 (2–12)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('dist2d6')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">7.00 (±2.42)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare2d6Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">1d20</span>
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
          href="/dnd-dice-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDndDice')}
        </LocalizedLink>
        <LocalizedLink
          href={D20_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkD20')}
        </LocalizedLink>
        <LocalizedLink
          href={D100_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkD100')}
        </LocalizedLink>
        <LocalizedLink
          href={SIX_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkSixDice')}
        </LocalizedLink>
      </div>
    </section>
  );
}
