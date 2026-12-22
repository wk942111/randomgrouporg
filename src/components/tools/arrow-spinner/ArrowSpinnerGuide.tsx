import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ComparisonRow {
  key: 'arrowSpinner' | 'spinWheel' | 'dice';
  highlight?: boolean;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  { key: 'arrowSpinner', highlight: true },
  { key: 'spinWheel' },
  { key: 'dice' },
];

const INTERACTION_ROWS = ['tabletop', 'classroom', 'boardgame'] as const;

/**
 * 服务端深度参考模块：
 * 指针转盘（Arrow Spinner）与文字大转盘及骰子选型对比表、
 * 固定圆盘转箭头 vs 旋转圆盘定指针交互差异、
 * Web Crypto 0–360° 均匀分布与累积分布反演算法及零上传隐私边界、站内集群互链。
 */
export async function ArrowSpinnerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.arrowSpinner.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="arrow-spinner-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="arrow-spinner-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 指针转盘与文字大转盘及骰子选型对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpatial')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMaxSectors')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVisualFocus')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`tools.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.spatial`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.maxSectors`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.visualFocus`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`tools.${row.key}.useCase`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 固定扇区转箭头 vs 旋转圆盘定指针交互差异 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('interactionTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('interactionIntro')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
          {INTERACTION_ROWS.map((key) => (
            <div
              key={key}
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 min-w-0 space-y-1.5"
            >
              <h4 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t(`interactionCards.${key}.title`)}
              </h4>
              <p dir="auto" className="text-sm leading-relaxed text-neutral-600 break-words">
                {t(`interactionCards.${key}.body`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. 底层加密算法与本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            &theta; = u &times; 360&deg; &isin; [0&deg;, 360&deg;), &nbsp; u = (Uint21 &times; 2&sup3;&sup2; + Uint32) / 2&sup5;&sup3;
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
        <LocalizedLink href="/spin-the-wheel" className={linkClass}>
          {t('linkSpinWheel')}
        </LocalizedLink>
        <LocalizedLink href="/twister-spinner" className={linkClass}>
          {t('linkTwisterSpinner')}
        </LocalizedLink>
        <LocalizedLink href="/yes-or-no-wheel" className={linkClass}>
          {t('linkYesNoWheel')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
      </div>
    </section>
  );
}
