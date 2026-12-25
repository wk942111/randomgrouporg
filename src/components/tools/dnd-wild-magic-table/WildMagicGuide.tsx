import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TABLE_DISTRIBUTIONS, type TablePresetId } from './wildMagicTables';

const PRESET_ORDER: readonly TablePresetId[] = ['classic', 'whimsical', 'chaos'];
const COMPARE_FACTORS = ['balance', 'roleplay', 'rookieSafety'] as const;

/**
 * Server-rendered deep reference module for D&D Wild Magic Table:
 * 1. Semantic HTML table comparing all 3 built-in original d100 tables and exact effect distributions.
 * 2. Campaign tone selection comparison (combat balance, roleplay tension, beginner safety).
 * 3. Web Crypto rejection-sampling algorithm & zero-upload local privacy boundary.
 * 4. Internal cluster links via LocalizedLink.
 */
export async function WildMagicGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndWildMagicTable.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="wild-magic-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="wild-magic-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 套原创狂野魔法 d100 随机表效应分布与团风选型表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('distTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBuff')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWhimsy')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colNeutral')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRisk')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PRESET_ORDER.map((presetId) => {
                const dist = TABLE_DISTRIBUTIONS[presetId];
                return (
                  <tr
                    key={presetId}
                    className={presetId === 'classic' ? 'bg-primary-50/40' : undefined}
                  >
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {t(`tables.${presetId}.name`)}
                    </th>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span
                        dir="ltr"
                        className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums"
                      >
                        {dist.buff}%
                      </span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span
                        dir="ltr"
                        className="inline-block rounded bg-fuchsia-50 px-1.5 py-0.5 text-xs font-semibold text-fuchsia-700 tabular-nums"
                      >
                        {dist.whimsy}%
                      </span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span
                        dir="ltr"
                        className="inline-block rounded bg-sky-50 px-1.5 py-0.5 text-xs font-semibold text-sky-700 tabular-nums"
                      >
                        {dist.neutral}%
                      </span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span
                        dir="ltr"
                        className="inline-block rounded bg-rose-50 px-1.5 py-0.5 text-xs font-semibold text-rose-700 tabular-nums"
                      >
                        {dist.risk}%
                      </span>
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {t(`tables.${presetId}.bestFor`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 团风选型对比：战斗平衡性、角色扮演张力与新手团容错率 */}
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
                  {t('compareColClassic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWhimsical')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColChaos')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_FACTORS.map((factor) => (
                <tr key={factor}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${factor}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${factor}.classic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${factor}.whimsical`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${factor}.chaos`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 拒绝采样算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            d100 = 1 + (Uint32 &lt; 2³² − (2³² mod 100)) mod 100
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <dl className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('privacyMetricRng')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                1/100 (1.00%)
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('privacyMetricUpload')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                0 bytes
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* 4. 相关跑团工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-encounter-generator" className={linkClass}>
          {t('linkEncounter')}
        </LocalizedLink>
        <LocalizedLink href="/magic-item-generator" className={linkClass}>
          {t('linkMagicItem')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-loot-generator" className={linkClass}>
          {t('linkLoot')}
        </LocalizedLink>
      </div>
    </section>
  );
}
