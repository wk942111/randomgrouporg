import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const DIMENSION_ROWS = [
  'habits',
  'childhood',
  'weaknesses',
  'bonds',
  'skills',
  'fantasy',
] as const;

const COMPARE_ROWS = ['focus', 'scope', 'ocWorkflow', 'fanficTtrpg'] as const;

/**
 * 服务端深度参考模块：
 * 6 类角色脑洞（Headcanon）维度与叙事作用对照表、
 * 碎片化角色小习惯（Headcanon）vs 完整三幕主线剧情协同分工对比、
 * Fisher-Yates 无重复洗牌与零上传隐私边界说明，以及站内创意集群互链。
 */
export async function HeadcanonGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.headcanonGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="headcanon-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="headcanon-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 类角色脑洞（Headcanon）维度、叙事作用与创作适用场景对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('dimensionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colElements')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRole')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTone')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenarios')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIMENSION_ROWS.map((rowKey) => (
                <tr key={rowKey} className={rowKey === 'bonds' ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`dimensions.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.elements`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.role`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.tone`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.scenarios`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 碎片化角色小习惯（Headcanon）vs 完整三幕主线剧情 协同分工对比 */}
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
                  {t('compareColHeadcanon')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMainPlot')}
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
                    {t(`compareRows.${rowKey}.headcanon`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.mainPlot`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无重复洗牌算法引擎与 100% 浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            crypto.getRandomValues() &rarr; Fisher-Yates (264 cards) &rarr; he / she / they
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-3">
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
            #hc=&lt;len&gt;.&lt;base64url&gt; &rarr; local memory only · 0 server uploads
          </p>
        </div>
      </div>

      {/* 4. 相关创意工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/oc-generator" className={linkClass}>
          {t('linkOcGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/ship-name-generator" className={linkClass}>
          {t('linkShipName')}
        </LocalizedLink>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/random-quote-generator" className={linkClass}>
          {t('linkQuoteGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
