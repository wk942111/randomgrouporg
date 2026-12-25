import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RarityTierRow {
  key: 'common' | 'uncommon' | 'rare' | 'veryRare' | 'legendary' | 'artifact';
  levelRange: string;
  powerScale: string;
  highlight?: boolean;
}

const RARITY_ROWS: readonly RarityTierRow[] = [
  { key: 'common', levelRange: 'Lv 1–4', powerScale: 'Utility / DC 11' },
  { key: 'uncommon', levelRange: 'Lv 3–6', powerScale: '+1 / 1d6 / DC 13' },
  { key: 'rare', levelRange: 'Lv 5–10', powerScale: '+1–+2 / 2d6 / DC 15', highlight: true },
  { key: 'veryRare', levelRange: 'Lv 11–16', powerScale: '+2 / 4d6 / DC 17' },
  { key: 'legendary', levelRange: 'Lv 17–20', powerScale: '+3 / 6d6 / DC 18' },
  { key: 'artifact', levelRange: 'Lv 17–20+', powerScale: '+3–+4 / 8d8 / DC 20' },
] as const;

const COMPARE_ROWS = ['goal', 'control', 'pacing', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 6 档魔法物品稀有度与强度参考表、宝箱掉落表 vs 自制剧情神器选型对比、
 * Web Crypto 互斥冲突过滤抽样引擎与零上传隐私边界、以及桌面跑团工具集群互链。
 */
export async function MagicItemGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.magicItemGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="magic-item-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="magic-item-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 档魔法物品稀有度、建议玩家等级与附魔强度参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('rarityTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRarity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLevel')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAttunement')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPower')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPlacement')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {RARITY_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`tiers.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.levelRange}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${row.key}.attunement`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.powerScale}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${row.key}.placement`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 宝箱战利品表 vs 自制剧情神器选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColLoot')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBespoke')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.loot`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.bespoke`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法机制与零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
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
            window.crypto.getRandomValues(Uint32Array) &rarr; conflict-filtered draw
          </p>
        </div>
      </div>

      {/* 4. 桌面跑团工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-loot-generator" className={linkClass}>
          {t('linkLoot')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-shop-generator" className={linkClass}>
          {t('linkShop')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-encounter-generator" className={linkClass}>
          {t('linkEncounter')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-character-generator" className={linkClass}>
          {t('linkCharacter')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-map-generator" className={linkClass}>
          {t('linkMap')}
        </LocalizedLink>
      </div>
    </section>
  );
}
