import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const SCENARIO_ROWS = ['baseball', 'basketball', 'presentations', 'relay', 'party'] as const;
const COMPARE_ROWS = ['structure', 'locking', 'benchSplit', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 常见场景出场顺序/阵容配置参考表（棒垒球 9 人打序、篮球/电竞 5 人首发+替补、课堂演讲顺位、接力棒次、派对/辩论）；
 * 2. 相近工具选型对比表（随机出场阵容生成器 vs 选秀顺位生成器 vs 列表随机打乱器 vs 随机分组器）；
 * 3. Web Crypto Fisher-Yates 条件无偏全排列算法与 100% 浏览器本地零上传隐私边界；
 * 4. 4 条站内集群互链。
 */
export async function RandomLineupGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomLineupGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="lineup-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="lineup-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 常见场景阵容与出场顺序配置参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scenariosTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('scenariosTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStarters')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBench')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLockStrategy')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPermutations')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCENARIO_ROWS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scenarioRows.${key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-neutral-800 tabular-nums whitespace-nowrap"
                  >
                    {t(`scenarioRows.${key}.starters`)}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {t(`scenarioRows.${key}.bench`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenarioRows.${key}.lockStrategy`)}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {t(`scenarioRows.${key}.permutations`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 四类随机排序与分组工具选型对比表 */}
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
                  {t('compareColLineup')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColDraft')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColList')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColTeam')}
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
                  <td
                    dir="auto"
                    className={`${cell} text-start bg-primary-50/30 font-medium text-neutral-900`}
                  >
                    {t(`compareRows.${rowKey}.lineup`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.draft`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.list`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.team`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 无偏全排列算法与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues() &rarr; Fisher&ndash;Yates · P = 1 / (n &minus; k)!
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

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/list-randomizer" className={linkClass}>
          {t('linkListRandomizer')}
        </LocalizedLink>
        <LocalizedLink href="/random-team-generator" className={linkClass}>
          {t('linkTeamGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
