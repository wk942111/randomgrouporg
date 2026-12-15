import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface SettlementTableRow {
  key: 'village' | 'town' | 'city' | 'blackMarketHub';
  stockRange: string;
  varianceRange: string;
  goldCap: string;
  highlight?: boolean;
}

const SETTLEMENT_ROWS: SettlementTableRow[] = [
  { key: 'village', stockRange: '8–10', varianceRange: '0.95×–1.15×', goldCap: '500 GP' },
  { key: 'town', stockRange: '10–14', varianceRange: '0.90×–1.10×', goldCap: '2,000 GP', highlight: true },
  { key: 'city', stockRange: '14–20', varianceRange: '0.85×–1.20×', goldCap: '10,000 GP' },
  { key: 'blackMarketHub', stockRange: '8–16', varianceRange: '0.75×–1.50×', goldCap: '15,000 GP' },
];

const MODE_ROWS = ['pricing', 'availability', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * D&D 5e 聚落规模与商店库存上限/定价系数对照表、3 种跑团经济管理模式选型对比、
 * GP/SP/CP 实时定价算例、Web Crypto 加权抽样与 100% 本地零上传边界说明及站内集群互链。
 */
export async function DndShopGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndShopGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-shop-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-shop-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. D&D 5e 聚落规模与商店库存上限及定价系数对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('settlementTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSettlement')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStockLimit')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMaxRarity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPriceRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGoldCap')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SETTLEMENT_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`settlements.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-800"
                  >
                    {row.stockRange}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`settlements.${row.key}.maxRarity`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.varianceRange}
                    </code>
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-medium tabular-nums text-neutral-900"
                  >
                    {row.goldCap}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 3 种跑团经济管理模式选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modeColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColFixed')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColBlackMarket')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColWeighted')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.fixed`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.blackMarket`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.weighted`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 定价算例与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('exampleTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('exampleBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('exampleBaseLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                50 GP
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('exampleMultLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                1.05× · 1.25×
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('exampleFinalLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                66 GP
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
            CP = round(BaseCP &times; LocalVar &times; Mult) &middot; 1 GP = 10 SP = 100 CP
          </p>
        </div>
      </div>

      {/* 4. 相关跑团工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDndDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkDndStatRoller')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyNameGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
