import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { CLASSES } from './dndCharacterData';

const METHOD_ROWS = ['average', 'variance', 'bestFor'] as const;

/**
 * 服务端深度参考模块（纯 Server Component）：
 * D&D 5e SRD 12 大职业主属性与生命骰对照表、三种属性生成规则选型对比、
 * Web Crypto 4d6 底层算法与浏览器本地零上传隐私边界、以及桌面 RPG 相关工具集群互链。
 */
export async function DndCharacterGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndCharacterGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-character-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-character-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. D&D 5e 12 大职业主属性与生命骰对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('classTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colClass')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPrimary')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSecondary')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHitDie')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSaves')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CLASSES.map((cls) => (
                <tr key={cls.id}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`classes.${cls.id}`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start font-medium text-primary-800`}>
                    {t(`abilities.${cls.priority[0]}`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`abilities.${cls.priority[1]}`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      d{cls.hitDie}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`abilities.${cls.savingThrows[0]}`)} / {t(`abilities.${cls.savingThrows[1]}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 4d6 弃最低 vs Standard Array vs 27 Point Buy 建卡选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('methodCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('methodCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('methodColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColRoll4d6')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColStandard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColPointBuy')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {METHOD_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`methodRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.roll4d6`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.standard`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.pointBuy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            mod = floor((score - 10) / 2) &middot; PB = floor((Lv - 1) / 4) + 2
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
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
            4d6 drop lowest &rarr; E[X] &approx; 12.24 &middot; Web Crypto CSPRNG
          </p>
        </div>
      </div>

      {/* 4. 桌面 RPG 集群工具互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkStatRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-backstory-generator" className={linkClass}>
          {t('linkBackstory')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-npc-generator" className={linkClass}>
          {t('linkNpcGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
