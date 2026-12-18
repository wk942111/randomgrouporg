import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface VariantRow {
  key: 'individual' | 'grouped' | 'side' | 'reroll';
  formula: string;
  highlight?: boolean;
}

const VARIANT_ROWS: readonly VariantRow[] = [
  { key: 'individual', formula: '1d20 + DEX', highlight: true },
  { key: 'grouped', formula: '1d20 + DEX (Group)' },
  { key: 'side', formula: '1d20 (Side)' },
  { key: 'reroll', formula: '1d20 + DEX / Round' },
] as const;

const COMPARE_KEYS = ['individual', 'grouped', 'side', 'reroll'] as const;

/**
 * 服务端深度参考模块：
 * 4 种桌面跑团先攻规则变体对比表、速度与战术不可预测性选型指南、
 * CSPRNG 拒绝采样与浏览器本地零上传隐私说明，以及 D&D 集群互链。
 */
export async function DndInitiativeGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndInitiativeTracker.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-initiative-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-initiative-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 种桌面跑团先攻规则变体、随机机制与战斗节奏对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colVariant')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormula')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTiebreaker')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTactics')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {VARIANT_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`variants.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.formula}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`variants.${row.key}.tiebreaker`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`variants.${row.key}.tactics`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`variants.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 选型对比：推进速度与战术不可预测性权衡 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
          {COMPARE_KEYS.map((key) => (
            <div
              key={key}
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 min-w-0 space-y-1.5"
            >
              <h4 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t(`compareItems.${key}.title`)}
              </h4>
              <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
                {t(`compareItems.${key}.body`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. CSPRNG 算法与本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            Init = Uniform(1..20) + DEX &rarr; Sort(Init, DEX, CSPRNG)
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. D&D 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-encounter-generator" className={linkClass}>
          {t('linkEncounter')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDice')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkStat')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-shop-generator" className={linkClass}>
          {t('linkShop')}
        </LocalizedLink>
      </div>
    </section>
  );
}
