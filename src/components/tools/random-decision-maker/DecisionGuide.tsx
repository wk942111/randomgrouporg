import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ModeTableRow {
  key: 'equal' | 'weighted' | 'knockout';
  recommendedRange: string;
  highlight?: boolean;
}

const MODE_TABLE_ROWS: ModeTableRow[] = [
  { key: 'equal', recommendedRange: '2–12' },
  { key: 'weighted', recommendedRange: '2–16', highlight: true },
  { key: 'knockout', recommendedRange: '4–32' },
];

/**
 * 服务端深度参考模块：
 * 3 种随机与半随机决策模式（等权/加权/淘汰赛）5 列选型对比表、
 * 日常琐事 vs 重要团队拍板适用边界、底层算法与零上传隐私边界说明、站内集群互链。
 */
export async function DecisionGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomDecisionMaker.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words text-start';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="decision-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="decision-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 种随机与半随机决策模式 5 列选型对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMechanism')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOptionRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPreferenceInput')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_TABLE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modes.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={cell}>
                    {t(`modes.${row.key}.mechanism`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap align-top">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.recommendedRange}
                    </code>
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`modes.${row.key}.preferenceInput`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`modes.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 低成本日常琐事 vs 重要团队方案拍板 选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('comparisonTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
            <h4 dir="auto" className="text-base font-semibold text-primary-950 break-words">
              {t('lowStakesTitle')}
            </h4>
            <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
              {t('lowStakesBody')}
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
            <h4 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('highStakesTitle')}
            </h4>
            <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
              {t('highStakesBody')}
            </p>
          </div>
        </div>
      </div>

      {/* 3. 底层算法与浏览器本地零上传隐私边界 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5 min-w-0 space-y-2.5">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
          {t('algorithmPrivacyTitle')}
        </h3>
        <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
          {t('algorithmPrivacyBody')}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
            <div dir="ltr" className="text-xs font-mono font-semibold text-primary-700">
              P(i) = 1 / N
            </div>
            <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
              {t('formulaEqualLabel')}
            </div>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
            <div dir="ltr" className="text-xs font-mono font-semibold text-primary-700">
              CDF + O(log n)
            </div>
            <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
              {t('formulaWeightedLabel')}
            </div>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
            <div dir="ltr" className="text-xs font-mono font-semibold text-primary-700">
              Fisher-Yates O(n)
            </div>
            <div dir="auto" className="mt-0.5 text-xs text-neutral-600 break-words">
              {t('formulaKnockoutLabel')}
            </div>
          </div>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
        <LocalizedLink href="/spin-the-wheel" className={linkClass}>
          {t('linkSpinWheel')}
        </LocalizedLink>
        <LocalizedLink href="/yes-or-no-wheel" className={linkClass}>
          {t('linkYesNoWheel')}
        </LocalizedLink>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracketGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
