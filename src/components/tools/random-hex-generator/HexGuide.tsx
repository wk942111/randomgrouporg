import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface BitWidthRow {
  key: 'bit32' | 'bit64' | 'bit128' | 'bit160' | 'bit256' | 'bit512';
  bits: string;
  bytes: string;
  hexChars: string;
  space: string;
  highlight?: boolean;
}

const BIT_WIDTH_ROWS: readonly BitWidthRow[] = [
  { key: 'bit32', bits: '32-bit', bytes: '4', hexChars: '8', space: '2³² ≈ 4.29 × 10⁹' },
  { key: 'bit64', bits: '64-bit', bytes: '8', hexChars: '16', space: '2⁶⁴ ≈ 1.84 × 10¹⁹' },
  { key: 'bit128', bits: '128-bit', bytes: '16', hexChars: '32', space: '2¹²⁸ ≈ 3.40 × 10³⁸', highlight: true },
  { key: 'bit160', bits: '160-bit', bytes: '20', hexChars: '40', space: '2¹⁶⁰ ≈ 1.46 × 10⁴⁸' },
  { key: 'bit256', bits: '256-bit', bytes: '32', hexChars: '64', space: '2²⁵⁶ ≈ 1.16 × 10⁷⁷', highlight: true },
  { key: 'bit512', bits: '512-bit', bytes: '64', hexChars: '128', space: '2⁵¹² ≈ 1.34 × 10¹⁵⁴' },
] as const;

const COMPARE_ROWS = ['encoding', 'format', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 常见位宽与十六进制长度/熵空间对照表、Hex vs UUID v4 vs Base64/随机字符串选型对比、
 * Web Crypto CSPRNG 字节映射机制与浏览器本地零上传隐私边界、相关开发工具互链。
 */
export async function HexGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.hexGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="hex-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="hex-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 常见位宽、字节数、十六进制长度与密钥空间对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('bitTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colBitWidth')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBytes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHexChars')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colKeyspace')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCases')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BIT_WIDTH_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-900">
                      {row.bits}
                    </code>
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm tabular-nums whitespace-nowrap text-neutral-800">
                    {row.bytes} B
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm tabular-nums whitespace-nowrap text-neutral-800">
                    {row.hexChars}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs whitespace-nowrap text-neutral-800">
                    {row.space}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`bitRows.${row.key}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 随机十六进制 vs UUID v4 vs Base64 / 随机字符串 选型对比 */}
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
                  {t('compareColHex')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColUuid')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBase64')}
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
                    {t(`compareRows.${rowKey}.hex`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.uuid`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.base64`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. CSPRNG 字节映射机制与浏览器本地零上传隐私边界 */}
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
            b &isin; [0, 255] &rarr; hex[b &gt;&gt;&gt; 4] + hex[b &amp; 15] &middot; 16^(2B) = 2^(8B)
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
            window.crypto.getRandomValues(new Uint8Array(B))
          </p>
        </div>
      </div>

      {/* 4. 相关开发者与随机凭证工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuidGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-mac-address-generator" className={linkClass}>
          {t('linkMacGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-password-generator" className={linkClass}>
          {t('linkPasswordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkStringGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
