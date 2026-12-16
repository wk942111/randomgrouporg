import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const TIER_ROWS = ['icebreaker', 'funny', 'deep', 'party'] as const;
const COMPARE_ROWS = ['suspense', 'pressure', 'groupSize', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * Paranoia 4 档氛围分级与抛硬币揭秘机制对比表、
 * Paranoia vs Most Likely To vs Truth or Dare 派对玩法选型对比、
 * Web Crypto 独立概率与零上传隐私边界说明，以及集群互链。
 */
export async function ParanoiaGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.paranoiaQuestions.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="paranoia-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="paranoia-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Paranoia 4 档氛围分级与抛硬币揭秘机制对比表 */}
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
                  {t('colStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGroup')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRevealOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTip')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TIER_ROWS.map((tierKey) => (
                <tr key={tierKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`tiers.${tierKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${tierKey}.style`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${tierKey}.group`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-semibold text-primary-700 tabular-nums">
                    {t(`tiers.${tierKey}.odds`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tiers.${tierKey}.tip`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Paranoia vs Most Likely To vs Truth or Dare 派对选型对比 */}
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
                  {t('compareColParanoia')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMostLikely')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColTruthDare')}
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
                    {t(`compareRows.${rowKey}.paranoia`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.mostLikely`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.truthDare`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 抛硬币悬念概率机制与本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('coinMathTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('coinMathBody')}
          </p>
          <dl className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0 text-center">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                25%
              </dt>
              <dd dir="auto" className="mt-0.5 text-xs font-semibold text-neutral-900 break-words">
                {t('oddsLabel25')}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0 text-center">
              <dt dir="ltr" className="text-xs font-medium text-primary-600 tabular-nums">
                50%
              </dt>
              <dd dir="auto" className="mt-0.5 text-xs font-semibold text-primary-700 break-words">
                {t('oddsLabel50')}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0 text-center">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                75%
              </dt>
              <dd dir="auto" className="mt-0.5 text-xs font-semibold text-neutral-900 break-words">
                {t('oddsLabel75')}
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
            crypto.getRandomValues() &rarr; Fisher–Yates + Bernoulli(p)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/most-likely-to-questions" className={linkClass}>
          {t('linkMostLikelyTo')}
        </LocalizedLink>
        <LocalizedLink href="/never-have-i-ever-questions" className={linkClass}>
          {t('linkNeverHaveIEver')}
        </LocalizedLink>
        <LocalizedLink href="/truth-or-dare-questions" className={linkClass}>
          {t('linkTruthOrDare')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
      </div>
    </section>
  );
}
