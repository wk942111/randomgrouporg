import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface StructureRow {
  key: 'tac' | 'snr' | 'checkDigit' | 'svn';
  positions: string;
  length: string;
  highlight?: boolean;
}

const STRUCTURE_ROWS: readonly StructureRow[] = [
  { key: 'tac', positions: '1–8', length: '8', highlight: true },
  { key: 'snr', positions: '9–14', length: '6' },
  { key: 'checkDigit', positions: '15', length: '1', highlight: true },
  { key: 'svn', positions: '15–16', length: '2' },
];

const COMPARE_ROWS = ['format', 'checksum', 'useCase'] as const;

/**
 * 服务端深度参考模块：
 * 15 位 IMEI 与 16 位 IMEISV 字段结构表、IMEI vs IMEISV vs MEID/MAC 选型对比表、
 * 00440110123456 -> 校验位 1 的 Luhn Mod-10 算例、Web Crypto 零上传与测试合规边界说明、集群互链。
 */
export async function ImeiGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.imeiGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="imei-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="imei-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 15 位 IMEI 与 16 位 IMEISV 字段结构及校验规则表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('structureTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colField')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPositions')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMeaning')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRule')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STRUCTURE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`fields.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.positions}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.length}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`fields.${row.key}.meaning`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`fields.${row.key}.rule`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. IMEI vs IMEISV vs MEID / MAC 选型对比表 */}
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
                  {t('cmpColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColImei15')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColImeisv16')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColMeidMac')}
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
                    {t(`compareRows.${rowKey}.imei15`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.imeisv16`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.meidMac`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Luhn Mod-10 算例 + Web Crypto 本地零上传与 QA 合规边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('exampleTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('exampleBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                TAC (1–8)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-mono font-bold text-primary-700 tabular-nums">
                00440110
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                SNR (9–14)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-mono font-bold text-neutral-900 tabular-nums">
                123456
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                CD (15)
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-mono font-bold text-emerald-700 tabular-nums">
                1 (39+1=40)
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
            CD = (10 − (Σ Luhn(d₁..d₁₄) mod 10)) mod 10
          </p>
        </div>
      </div>

      {/* 4. 相关开发与 QA 测试工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-mac-address-generator" className={linkClass}>
          {t('linkMacAddress')}
        </LocalizedLink>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuidGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-phone-number-generator" className={linkClass}>
          {t('linkPhoneNumber')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkStringGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
