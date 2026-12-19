import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const ELEMENT_ROWS = [
  'origin',
  'mentorRival',
  'incitingEvent',
  'idealBondFlaw',
  'openHooks',
] as const;

const COMPARE_ROWS = ['length', 'prepSpeed', 'dmIntegration', 'tableFlexibility'] as const;

/**
 * 服务端深度参考模块：
 * 1. D&D 5e 角色背景故事 5 大核心叙事要素与跑团联动价值表
 * 2. 短钩子驱动型背景 vs 长篇自传型背景 跑团选型对比
 * 3. SRD 职业-阵营-背景冲突相容矩阵与 Web Crypto 零上传隐私边界说明
 * 4. 相关 D&D / 奇幻角色工具集群互链
 */
export async function DndBackstoryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndBackstoryGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-backstory-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-backstory-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. D&D 5e 角色背景故事 5 大核心叙事要素与跑团联动价值表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('elementsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colElement')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colQuestion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPlayerHandle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDmHook')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPitfall')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ELEMENT_ROWS.map((rowKey, idx) => (
                <tr key={rowKey} className={idx === 4 ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`elements.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`elements.${rowKey}.question`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`elements.${rowKey}.playerHandle`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`elements.${rowKey}.dmHook`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`elements.${rowKey}.pitfall`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 短钩子驱动型背景 vs 长篇自传型背景 跑团选型对比 */}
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
                  {t('compareColShortHook')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColLongBio')}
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
                  <td dir="auto" className={`${cell} text-start bg-primary-50/30`}>
                    {t(`compareRows.${rowKey}.shortHook`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.longBio`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. SRD 相容矩阵算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('matrixTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('matrixBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            12 SRD Classes &times; 9 SRD Races &times; 3 Tones &rarr; 6 Story Beats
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
            window.crypto.getRandomValues() &rarr; 0 Server Requests
          </p>
        </div>
      </div>

      {/* 4. 相关 D&D 与角色创作工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-character-generator" className={linkClass}>
          {t('linkDndCharacter')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-npc-generator" className={linkClass}>
          {t('linkDndNpc')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkRandomCharacter')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
