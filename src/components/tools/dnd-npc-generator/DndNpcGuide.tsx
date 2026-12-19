import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface AttitudeRow {
  key: 'hostile' | 'indifferent' | 'neutral' | 'friendly' | 'loyal';
  dc: string;
  highlight?: boolean;
}

const ATTITUDE_ROWS: readonly AttitudeRow[] = [
  { key: 'hostile', dc: 'DC 20+' },
  { key: 'indifferent', dc: 'DC 15' },
  { key: 'neutral', dc: 'DC 12', highlight: true },
  { key: 'friendly', dc: 'DC 10' },
  { key: 'loyal', dc: 'DC 5' },
] as const;

const COMPARE_ROWS = ['prepTime', 'tablePacing', 'statDepth', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 跑团 NPC 扮演 5 大立体要素与态度反应速查表、
 * 完整战斗角色卡（PC）vs 轻量化 3 要素叙事 NPC 卡对比、
 * 6 表离线加权 Web Crypto 引擎与零上传隐私边界、D&D 集群互链。
 */
export async function DndNpcGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndNpcGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-npc-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-npc-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 跑团 NPC 扮演 5 大立体要素与态度反应速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('attitudeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTier')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCue')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDc')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHook')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTip')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ATTITUDE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`attitudes.${row.key}.tier`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`attitudes.${row.key}.cue`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-semibold text-neutral-800"
                    >
                      {row.dc}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`attitudes.${row.key}.hook`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`attitudes.${row.key}.tip`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 完整战斗角色卡（PC）vs 轻量化 3 要素叙事 NPC 卡对比 */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPc')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNpc')}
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
                    {t(`compareRows.${rowKey}.pc`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.npc`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法（6 表无偏加权 + Web Crypto）与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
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

      {/* 4. D&D 与跑团工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-character-generator" className={linkClass}>
          {t('linkDndCharacter')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-block-generator" className={linkClass}>
          {t('linkDndStatBlock')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-name-generator" className={linkClass}>
          {t('linkDndName')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
