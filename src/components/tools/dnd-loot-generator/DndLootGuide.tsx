import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface CrTierRow {
  key: 'cr0_4' | 'cr5_10' | 'cr11_16' | 'cr17_plus';
  tierLabel: string;
  individualCoins: string;
  hoardCoins: string;
  valuablesRange: string;
  magicOdds: string;
  highlight?: boolean;
}

const CR_TABLE_ROWS: readonly CrTierRow[] = [
  {
    key: 'cr0_4',
    tierLabel: 'CR 0–4',
    individualCoins: '5d6 CP – 1d6 PP',
    hoardCoins: '6d6×100 CP · 3d6×100 SP · 2d6×10 GP',
    valuablesRange: '10–50 GP Gems / 25 GP Art',
    magicOdds: '64% (d100 37–100)',
  },
  {
    key: 'cr5_10',
    tierLabel: 'CR 5–10',
    individualCoins: '4d6×100 CP – 3d6 PP',
    hoardCoins: '2d6×100 CP · 2d6×1k SP · 6d6×100 GP · 3d6×10 PP',
    valuablesRange: '50–100 GP Gems / 25–250 GP Art',
    magicOdds: '72% (d100 29–100)',
    highlight: true,
  },
  {
    key: 'cr11_16',
    tierLabel: 'CR 11–16',
    individualCoins: '4d6×100 SP – 2d6×10 PP',
    hoardCoins: '4d6×1,000 GP · 5d6×100 PP',
    valuablesRange: '500–1,000 GP Gems / 250–750 GP Art',
    magicOdds: '85% (d100 16–100)',
  },
  {
    key: 'cr17_plus',
    tierLabel: 'CR 17+',
    individualCoins: '2d6×1,000 EP – 2d6×100 PP',
    hoardCoins: '12d6×1,000 GP · 8d6×1,000 PP',
    valuablesRange: '1,000–5,000 GP Gems / 2,500–7,500 GP Art',
    magicOdds: '86% (d100 15–100)',
  },
];

const ECONOMY_ROWS = ['pacing', 'rarity', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * D&D 5e 四个 CR 档位单怪掉落与宝库价值预期对照表、
 * 单怪掉落 vs Boss 宝库 vs 小队均分经济平衡对比、
 * 币种汇率换算与 Web Crypto 零上传隐私边界及站内互链。
 */
export async function DndLootGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndLootGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-loot-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-loot-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. D&D 5e 四个 CR 档位单怪掉落与宝库战利品价值预期对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('crTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTier')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colIndividual')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHoardCoins')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colValuables')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMagicOdds')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CR_TABLE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <span dir="ltr" className="block font-bold">
                      {row.tierLabel}
                    </span>
                    <span dir="auto" className="block text-xs font-normal text-neutral-500">
                      {t(`tiers.${row.key}`)}
                    </span>
                  </th>
                  <td className={`${cell} text-start`}>
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.individualCoins}
                    </code>
                  </td>
                  <td className={`${cell} text-start`}>
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.hoardCoins}
                    </code>
                  </td>
                  <td dir="ltr" className={`${cell} text-start text-xs font-medium text-neutral-700`}>
                    {row.valuablesRange}
                  </td>
                  <td dir="ltr" className={`${cell} text-start whitespace-nowrap font-semibold text-primary-700 tabular-nums`}>
                    {row.magicOdds}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 单怪掉落 vs 阶段性 Boss 宝库 vs 小队均分经济平衡选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('economyCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('economyCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('ecoColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ecoColIndividual')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ecoColHoard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ecoColPartySplit')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ECONOMY_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`ecoRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`ecoRows.${rowKey}.individual`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`ecoRows.${rowKey}.hoard`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`ecoRows.${rowKey}.partySplit`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 币种汇率换算与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('currencyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('currencyBody')}
          </p>
          <dl className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500">
                1 PP
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                10 GP
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500">
                1 GP
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                2 EP
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500">
                1 GP
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                10 SP
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500">
                1 GP
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                100 CP
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            crypto.getRandomValues() &rarr; d100 + polyhedral SRD tables (0 server uploads)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDndDice')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkDndStats')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
      </div>
    </section>
  );
}
