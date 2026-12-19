import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface TierRow {
  key: 'low' | 'mid' | 'high' | 'legendary';
  crRange: string;
  pb: string;
  acRange: string;
  hitDice: string;
  highlight?: boolean;
}

const TIER_ROWS: TierRow[] = [
  { key: 'low', crRange: 'CR 1/4 – 2', pb: '+2', acRange: '12 – 15', hitDice: 'd4 – d8' },
  { key: 'mid', crRange: 'CR 3 – 7', pb: '+2 ~ +3', acRange: '14 – 17', hitDice: 'd6 – d10', highlight: true },
  { key: 'high', crRange: 'CR 8 – 14', pb: '+3 ~ +5', acRange: '16 – 19', hitDice: 'd8 – d12' },
  { key: 'legendary', crRange: 'CR 15 – 20', pb: '+5 ~ +6', acRange: '18 – 21', hitDice: 'd10 – d20' },
];

const COMPARE_ROWS = ['structure', 'prepTime', 'tableFrequency', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 5e 战斗属性面板核心档位（低/中/高/传奇）基准数值结构对照表
 * 2. 战斗即用型怪物/NPC 属性面板 vs 玩家六维骰点器 vs 玩家完整角色卡选型对比
 * 3. 5e SRD 精确联动公式 + Web Crypto 浏览器本地零上传隐私边界
 * 4. 4 条 D&D 站内工具集群互链
 */
export async function DndStatBlockGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndStatBlockGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-statblock-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-statblock-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5e 战斗属性面板核心档位基准数值结构对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tierTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTier')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPb')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAc')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHitDice')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colActions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TIER_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    <div>{t(`tiers.${row.key}.name`)}</div>
                    <div dir="ltr" className="text-xs font-mono font-normal text-neutral-500">
                      {row.crRange}
                    </div>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.pb}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.acRange}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.hitDice}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${row.key}.actions`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 战斗即用型怪物/NPC 属性面板 vs 玩家六维骰点器 vs 玩家完整角色卡对比 */}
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
                  {t('compareColStatBlock')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStatRoller')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCharSheet')}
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
                    {t(`compareRows.${rowKey}.statBlock`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.statRoller`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.charSheet`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 5e SRD 精确联动算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('formulaTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('formulaBody')}
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('formulaModLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-mono font-bold text-primary-700 break-all">
                floor((Score - 10) / 2)
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('formulaHitLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-mono font-bold text-neutral-900 break-all">
                Ability Mod + PB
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
            window.crypto.getRandomValues() · 0 server uploads
          </p>
        </div>
      </div>

      {/* 4. D&D 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-encounter-generator" className={linkClass}>
          {t('linkEncounterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-npc-generator" className={linkClass}>
          {t('linkNpcGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkStatRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-initiative-tracker" className={linkClass}>
          {t('linkInitiativeTracker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
