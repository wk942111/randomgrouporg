import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ModelRow {
  key: 'normalAdultMale' | 'normalAdultFemale' | 'normalFantasy' | 'uniformRange';
  defaultSpec: string;
  highlight?: boolean;
}

const MODEL_ROWS: readonly ModelRow[] = [
  { key: 'normalAdultMale', defaultSpec: "μ = 175.5 cm (5'9\"), σ = 7.1 cm", highlight: true },
  { key: 'normalAdultFemale', defaultSpec: "μ = 162.5 cm (5'4\"), σ = 6.5 cm" },
  { key: 'normalFantasy', defaultSpec: 'μ = 96–380 cm, σ = 5.5–38 cm' },
  { key: 'uniformRange', defaultSpec: '[Min, Max] ∈ [30, 600] cm' },
];

const COMPARE_ROWS = ['characterCast', 'classroomStats', 'qaTesting'] as const;

/**
 * 服务端深度参考模块：
 * 正态分布（高斯）与均匀分布身高抽样模型参数对照表、Box-Muller 与均匀区间选型对比、
 * Web Crypto 零上传隐私边界与集群工具互链。
 */
export async function HeightSamplingGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomHeightGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="height-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="height-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 正态分布（高斯）与均匀分布身高抽样模型参数对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modelTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colModel')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDispersion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExtremes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCases')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODEL_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`models.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.defaultSpec}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`models.${row.key}.dispersion`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`models.${row.key}.extremes`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`models.${row.key}.useCases`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Box-Muller 正态抽样 vs 均匀区间抽样选型对比 */}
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
                  {t('compareColScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNormal')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColUniform')}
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
                    {t(`compareRows.${rowKey}.normal`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.uniform`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Box-Muller 算法原理与 Web Crypto 本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            z = &radic;(&minus;2 ln u&#8321;) &middot; cos(2&pi; u&#8322;), &nbsp; h = &mu; + &sigma;&middot;z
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
            window.crypto.getRandomValues(Uint32Array) &rarr; 100% Browser-Local
          </p>
        </div>
      </div>

      {/* 4. 集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/fake-identity-generator" className={linkClass}>
          {t('linkFakeIdentity')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacter')}
        </LocalizedLink>
        <LocalizedLink href="/random-decimal-generator" className={linkClass}>
          {t('linkDecimal')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumber')}
        </LocalizedLink>
      </div>
    </section>
  );
}
