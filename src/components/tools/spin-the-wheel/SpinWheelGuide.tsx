import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ToolCompareRow {
  key: 'spinWheel' | 'weightedPicker' | 'namePicker' | 'yesNoWheel' | 'arrowSpinner';
  highlight?: boolean;
}

const COMPARE_ROWS: ToolCompareRow[] = [
  { key: 'spinWheel', highlight: true },
  { key: 'weightedPicker' },
  { key: 'namePicker' },
  { key: 'yesNoWheel' },
  { key: 'arrowSpinner' },
];

/**
 * 服务端深度参考模块：
 * 1) 自定义转盘 vs 加权抽取器 vs 名字抽签器 vs 是/否转盘 vs 指针转盘选型对比表
 * 2) Web Crypto 预先抽签与重复行加权原理 + 100% 本地存储与 # 隐私哈希分享边界
 * 3) 转盘与随机抽签工具集群互链
 */
export async function SpinWheelGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.spinWheel.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="spin-wheel-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="spin-wheel-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 自定义转盘 vs 加权抽取器 vs 名字抽签器 vs 是/否转盘 vs 指针转盘选型对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colInput')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`tools.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.input`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.odds`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Web Crypto 预先定果原理与本地零上传 / # 隐私哈希分享边界 */}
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
            P(slice) = w&#7522; / &Sigma;w &middot; landing &isin; [20%, 80%]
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

      {/* 3. 相关抽签与转盘工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/yes-or-no-wheel" className={linkClass}>
          {t('linkYesNoWheel')}
        </LocalizedLink>
        <LocalizedLink href="/arrow-spinner" className={linkClass}>
          {t('linkArrowSpinner')}
        </LocalizedLink>
        <LocalizedLink href="/list-randomizer" className={linkClass}>
          {t('linkListRandomizer')}
        </LocalizedLink>
      </div>
    </section>
  );
}
