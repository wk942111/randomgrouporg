import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface StructureRow {
  key: 'wmi' | 'vds' | 'checkDigit' | 'year' | 'plant' | 'serial';
  positions: string;
  length: string;
  weights: string;
  highlight?: boolean;
}

const STRUCTURE_ROWS: readonly StructureRow[] = [
  { key: 'wmi', positions: '1–3', length: '3', weights: '8, 7, 6' },
  { key: 'vds', positions: '4–8', length: '5', weights: '5, 4, 3, 2, 10' },
  { key: 'checkDigit', positions: '9', length: '1', weights: '0 (mod 11)', highlight: true },
  { key: 'year', positions: '10', length: '1', weights: '9' },
  { key: 'plant', positions: '11', length: '1', weights: '8' },
  { key: 'serial', positions: '12–17', length: '6', weights: '7, 6, 5, 4, 3, 2' },
];

const COMPARE_ROWS = ['pos9Rule', 'regexPattern', 'yearCodeRule', 'qaRecommendation'] as const;

/**
 * 服务端深度参考模块：
 * ISO 3779 17 位 VIN 结构分段、字符权重与年份码对照表；
 * 北美强制第 9 位校验位规范 vs 欧洲部分非强制校验位格式对比；
 * ISO 3779 模 11 算法与 window.crypto.getRandomValues() 本地零上传隐私边界及站内互链。
 */
export async function VinReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.vinGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="vin-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="vin-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. ISO 3779 17 位 VIN 结构分段、权重与年份码对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('structureTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPosition')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSegment')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEncoding')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRestrictions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STRUCTURE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.positions}
                    </code>
                  </td>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`segments.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.length}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    <span>{t(`segments.${row.key}.encoding`)}</span>
                    <div className="mt-1">
                      <code
                        dir="ltr"
                        className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-700"
                      >
                        {row.weights}
                      </code>
                    </div>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`segments.${row.key}.rules`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 北美强制第 9 位校验规范 vs 欧洲非强制校验格式选型对比 */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNorthAmerica')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColEurope')}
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
                    {t(`compareRows.${rowKey}.northAmerica`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.europe`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法与本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            weights = [8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2] · check = (Σ vᵢ·wᵢ) mod 11 (10 → X)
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
            window.crypto.getRandomValues() · 100% client-side · 0 server requests
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-mac-address-generator" className={linkClass}>
          {t('linkMacAddress')}
        </LocalizedLink>
        <LocalizedLink href="/random-json-generator" className={linkClass}>
          {t('linkRandomJson')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkRandomString')}
        </LocalizedLink>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuid')}
        </LocalizedLink>
      </div>
    </section>
  );
}
