import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { SIX_DICE_PATH } from '@/config/tools';

type TierKey = 'low' | 'belowAvg' | 'nearBelow' | 'peak' | 'nearAbove' | 'strong' | 'spike';

interface BracketRow {
  key: TierKey;
  range: string;
  combinations: string;
  exactProb: string;
  cumGe: string;
  highlight?: boolean;
}

/** Exact 4d10 segmented probability table via (x + x^2 + ... + x^10)^4 / 10,000 */
const BRACKET_ROWS: BracketRow[] = [
  { key: 'low', range: '4–11', combinations: '330', exactProb: '3.30%', cumGe: '100.00%' },
  { key: 'belowAvg', range: '12–17', combinations: '1,910', exactProb: '19.10%', cumGe: '96.70%' },
  { key: 'nearBelow', range: '18–21', combinations: '2,425', exactProb: '24.25%', cumGe: '77.60%' },
  {
    key: 'peak',
    range: '22',
    combinations: '670',
    exactProb: '6.70%',
    cumGe: '53.35%',
    highlight: true,
  },
  { key: 'nearAbove', range: '23–26', combinations: '2,425', exactProb: '24.25%', cumGe: '46.65%' },
  { key: 'strong', range: '27–32', combinations: '1,910', exactProb: '19.10%', cumGe: '22.40%' },
  { key: 'spike', range: '33–40', combinations: '330', exactProb: '3.30%', cumGe: '3.30%' },
];

/** 4d10 分段精确概率表、4d10 vs 6d6 vs 3d10 实战选型对比与 Web Crypto 隐私说明（服务端组件） */
export async function FourD10Guide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.4d10.guide' });

  return (
    <section aria-labelledby="four-d10-guide-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="four-d10-guide-heading"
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
            4–40
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statRangeDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statMeanLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            22.00
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statMeanDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statBurstLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            9.97%
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statBurstDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statPoolLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            75.99%
          </p>
          <p className="mt-0.5 text-xs text-neutral-600 tabular-nums" dir="auto">
            {t('statPoolDetail')}
          </p>
        </div>
      </div>

      {/* 表 1：4d10 分段精确概率分布与 D&D 伤害档位对照表 */}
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
                  {t('colRange')}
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
                  {t('colCumProb')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colTier')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BRACKET_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                  <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                    <span dir="ltr" className={row.highlight ? 'text-primary-700' : undefined}>
                      {row.range}
                    </span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.combinations}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.exactProb}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                    <span dir="ltr">{row.cumGe}</span>
                  </td>
                  <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                    {t(`tiers.${row.key}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="mt-3 text-xs sm:text-sm text-neutral-500 break-words">
          {t('spellNote')}
        </p>
      </div>

      {/* 表 2：4d10 vs 6d6 vs 3d10 选型对比 */}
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
                  {t('colMeanSd')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colHighBurst')}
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
                  <span dir="ltr">4d10</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">4–40 (10,000)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">22.00 (±5.74)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">9.97%</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compare4d10Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">6d6</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">6–36 (46,656)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">21.00 (±4.18)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">1.97%</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare6d6Use')}
                </td>
              </tr>
              <tr>
                <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  <span dir="ltr">3d10</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">3–30 (1,000)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">16.50 (±4.97)</span>
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">0.10%</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compare3d10Use')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Web Crypto 拒绝采样算法与本地零上传隐私边界 */}
      <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4">
        <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-xs sm:text-sm text-neutral-600 break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 站内相关骰子与概率工具集群互链 */}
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
          href="/dnd-stat-roller"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkDndStat')}
        </LocalizedLink>
        <LocalizedLink
          href={SIX_DICE_PATH}
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkSixDice')}
        </LocalizedLink>
        <LocalizedLink
          href="/random-number-generator"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkNumberGen')}
        </LocalizedLink>
      </div>
    </section>
  );
}
