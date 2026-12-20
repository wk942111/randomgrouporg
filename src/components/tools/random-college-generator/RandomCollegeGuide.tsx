import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const ARCHETYPE_KEYS = [
  'publicFlagship',
  'privateResearch',
  'liberalArts',
  'techStem',
  'internationalUni',
] as const;

const STRATEGY_ROWS = ['classroom', 'writing', 'sports'] as const;

/**
 * 服务端深度参考模块：
 * 美国及国际高校 5 类常见校园原型与多维筛选维度对照表、
 * 四类院校在不同随机抽取场景下的筛选策略对比、
 * 220+ 离线院校池 + Web Crypto Fisher-Yates 无放回算法与浏览器零上传边界说明及集群互链。
 */
export async function RandomCollegeGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomCollegeGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="college-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="college-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 美国及国际高校 5 类常见校园原型与多维筛选维度对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('archetypeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colArchetype')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colControl')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLocation')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenarios')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ARCHETYPE_KEYS.map((key, index) => (
                <tr key={key} className={index === 0 ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`archetypes.${key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`archetypes.${key}.size`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`archetypes.${key}.control`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`archetypes.${key}.location`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`archetypes.${key}.scenarios`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 大型公立研究型、私立文理学院、理工专精与国际高校筛选策略对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('strategyTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('strategyIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('stratColGoal')}
                </th>
                <th scope="col" className={headCell}>
                  {t('stratColFlagship')}
                </th>
                <th scope="col" className={headCell}>
                  {t('stratColLiberalArts')}
                </th>
                <th scope="col" className={headCell}>
                  {t('stratColStem')}
                </th>
                <th scope="col" className={headCell}>
                  {t('stratColGlobal')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STRATEGY_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`strategyRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`strategyRows.${rowKey}.flagship`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`strategyRows.${rowKey}.liberalArts`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`strategyRows.${rowKey}.stem`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`strategyRows.${rowKey}.global`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法管道与浏览器本地零上传隐私边界 */}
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
        </div>
      </div>

      {/* 4. 相关地理与角色工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-state-generator" className={linkClass}>
          {t('linkStateGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-city-generator" className={linkClass}>
          {t('linkCityGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountryGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacterGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
