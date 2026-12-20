import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const ORIGIN_KEYS = ['cosmic', 'tech', 'mutant', 'arcane', 'street', 'otherworldly'] as const;

const TIER_COMPARE_ROWS = ['powerScale', 'tension', 'squadSynergy', 'weaknessDesign'] as const;

/**
 * 服务端深度参考模块：
 * 1. 6 大原创超级英雄起源原型、能力边界与叙事弱点设计对照表
 * 2. 高战力宇宙/秘术系 vs 低魔科技/街头系角色选型对比
 * 3. 无版权 IP 依赖的 6 维平衡权重算法与浏览器本地零上传隐私边界
 * 4. 相关创作工具集群互链
 */
export async function SuperheroGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.superheroGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="superhero-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="superhero-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大原创超级英雄起源原型、能力边界与叙事弱点设计对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('originTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colOrigin')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPowerSource')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSquadRole')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWeakness')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConflict')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ORIGIN_KEYS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`origins.${key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`origins.${key}.source`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`origins.${key}.role`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`origins.${key}.weakness`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`origins.${key}.conflict`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 高战力宇宙/秘术系 vs 低魔科技/街头系选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tierCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('tierCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('tierColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('tierColHighPower')}
                </th>
                <th scope="col" className={headCell}>
                  {t('tierColGrounded')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TIER_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`tierRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tierRows.${rowKey}.highPower`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tierRows.${rowKey}.grounded`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 平衡属性池算法与 100% 本地零上传隐私边界 */}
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
            stat_i &isin; [1, 10] &middot; &Sigma; stat_i &isin; [34, 42] &middot; crypto.getRandomValues()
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

      {/* 4. 相关创作工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-power-generator" className={linkClass}>
          {t('linkPowerGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/oc-generator" className={linkClass}>
          {t('linkOcGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-plot-generator" className={linkClass}>
          {t('linkPlotGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
