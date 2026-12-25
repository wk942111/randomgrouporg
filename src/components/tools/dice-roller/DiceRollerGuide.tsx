import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { D20_PATH, TWO_DICE_PATH } from '@/config/tools';

type DieKey = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';

interface PolyhedralRow {
  key: DieKey;
  label: string;
  range: string;
  singleFace: string;
  mean: string;
  stdDev: string;
  highlight?: boolean;
}

const POLYHEDRAL_ROWS: PolyhedralRow[] = [
  { key: 'd4', label: 'd4', range: '1–4', singleFace: '25.00%', mean: '2.50', stdDev: '±1.12' },
  {
    key: 'd6',
    label: 'd6',
    range: '1–6',
    singleFace: '16.67%',
    mean: '3.50',
    stdDev: '±1.71',
    highlight: true,
  },
  { key: 'd8', label: 'd8', range: '1–8', singleFace: '12.50%', mean: '4.50', stdDev: '±2.29' },
  { key: 'd10', label: 'd10', range: '1–10', singleFace: '10.00%', mean: '5.50', stdDev: '±2.87' },
  { key: 'd12', label: 'd12', range: '1–12', singleFace: '8.33%', mean: '6.50', stdDev: '±3.45' },
  {
    key: 'd20',
    label: 'd20',
    range: '1–20',
    singleFace: '5.00%',
    mean: '10.50',
    stdDev: '±5.77',
    highlight: true,
  },
  { key: 'd100', label: 'd100', range: '1–100', singleFace: '1.00%', mean: '50.50', stdDev: '±28.87' },
];

/** 多面骰精确概率与期望表、工具选型对比与 Web Crypto 零上传说明（服务端组件） */
export async function DiceRollerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.diceRoller.guide' });

  return (
    <section aria-labelledby="dice-roller-guide-heading" className="card p-4 sm:p-6 bg-white mt-8">
      <h2
        id="dice-roller-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 4 项核心能力指标 */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/60 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-primary-700 break-words">
            {t('statTypesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            d4–d100
          </p>
          <p className="mt-0.5 text-xs text-neutral-600" dir="auto">
            {t('statTypesDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statPoolLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            1–12
          </p>
          <p className="mt-0.5 text-xs text-neutral-600" dir="auto">
            {t('statPoolDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statModifierLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            −50 / +50
          </p>
          <p className="mt-0.5 text-xs text-neutral-600" dir="auto">
            {t('statModifierDetail')}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3">
          <p dir="auto" className="text-xs font-medium text-neutral-600 break-words">
            {t('statModesLabel')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            Adv / Dis
          </p>
          <p className="mt-0.5 text-xs text-neutral-600" dir="auto">
            {t('statModesDetail')}
          </p>
        </div>
      </div>

      {/* 表 1：7 种标准多面骰概率、均值与标准差参考表 */}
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
                  {t('colDie')}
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
                  {t('colSingleFace')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colMean')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colStdDev')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colCommonUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {POLYHEDRAL_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/50' : undefined}>
                  <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                    <span dir="ltr" className={row.highlight ? 'text-primary-700' : undefined}>
                      {row.label}
                    </span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.range}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.singleFace}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.mean}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                    <span dir="ltr">{row.stdDev}</span>
                  </td>
                  <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                    {t(`uses.${row.key}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 表 2：普通骰子工具 vs D&D 跑团骰子 vs 随机数生成器 选型对比 */}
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
                  {t('colTool')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colDiceRange')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colModes')}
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
                <td dir="auto" className="px-2 sm:px-3 py-2 font-semibold text-primary-700 whitespace-nowrap">
                  {t('compareDiceLabel')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap font-medium">
                  <span dir="ltr">d4–d100 (1–12)</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compareDiceModes')}
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-700 font-medium">
                  {t('compareDiceUse')}
                </td>
              </tr>
              <tr>
                <td dir="auto" className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  {t('compareDndLabel')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">d4–d100 + 4d6kh3</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compareDndModes')}
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compareDndUse')}
                </td>
              </tr>
              <tr>
                <td dir="auto" className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                  {t('compareRngLabel')}
                </td>
                <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                  <span dir="ltr">min–max</span>
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compareRngModes')}
                </td>
                <td dir="auto" className="px-2 sm:px-3 py-2 text-neutral-600">
                  {t('compareRngUse')}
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

      {/* 站内相关工具集群互链（仅链接现存页面） */}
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
        <LocalizedLink
          href="/random-number-generator"
          className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('linkRng')}
        </LocalizedLink>
      </div>
    </section>
  );
}
