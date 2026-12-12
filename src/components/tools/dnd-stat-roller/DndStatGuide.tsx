import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ROLL_METHOD_SPECS } from '@/utils/dndStats';

const BUILD_COMPARE_ROWS = ['range', 'fun', 'balance', 'customization', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 4 种 D&D 掷骰规则精确数学对比表、4d6kh3 vs 标准数组 vs 27 购点法选型对比、
 * D&D 5e 调整值与 27 购点速查、Web Crypto 零上传隐私边界及站内集群互链。
 */
export async function DndStatGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndStatRoller.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-stat-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-stat-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 种 D&D 掷骰规则精确数学对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('mathTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMethod')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMean')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExpectedSum')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombos')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colChance18')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ROLL_METHOD_SPECS.map((row) => (
                <tr key={row.id} className={row.recommended ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    <span>{t(`methods.${row.id}.name`)}</span>{' '}
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-normal text-neutral-700"
                    >
                      {row.formula}
                    </code>
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-700">
                    {row.minScore}–{row.maxScore}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-semibold tabular-nums text-neutral-900">
                    {row.mean}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-700">
                    {row.expectedTotal}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-700">
                    {row.combinations}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-primary-700 font-medium">
                    {row.chance18}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 掷骰建卡 (4d6kh3) vs 标准数组 vs 27 购点法选型对比 */}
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
                  {t('compareColRolling')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStandard')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPointBuy')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BUILD_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.rolling`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.standard`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.pointBuy`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 调整值公式对照与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('modifierTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('modifierBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            Modifier = floor((Score &minus; 10) / 2)
          </p>
          <dl className="grid grid-cols-3 gap-2 pt-0.5">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                Score 8
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-amber-700 tabular-nums">
                &minus;1 · 0 pt
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                Score 14
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                +2 · 7 pts
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                Score 18
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-emerald-700 tabular-nums">
                +4 · &gt;15
              </dd>
            </div>
          </dl>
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
            P(d6 = k) = 1/6 &middot; window.crypto.getRandomValues()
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
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacterGen')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
