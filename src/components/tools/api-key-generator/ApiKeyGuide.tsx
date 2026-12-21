import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FormatRow {
  key: 'hex' | 'base64url' | 'base58' | 'base32' | 'alphanumeric';
  alphabetSize: string;
  bitsPerChar: string;
  length256: string;
  highlight?: boolean;
}

const FORMAT_ROWS: readonly FormatRow[] = [
  { key: 'hex', alphabetSize: '16', bitsPerChar: '4.00 bits', length256: '64 chars' },
  {
    key: 'base64url',
    alphabetSize: '64',
    bitsPerChar: '6.00 bits',
    length256: '43 chars',
    highlight: true,
  },
  { key: 'base58', alphabetSize: '58', bitsPerChar: '5.86 bits', length256: '44 chars' },
  { key: 'base32', alphabetSize: '32', bitsPerChar: '5.00 bits', length256: '52 chars' },
  { key: 'alphanumeric', alphabetSize: '62', bitsPerChar: '5.95 bits', length256: '43 chars' },
];

const COMPARE_ROWS = ['entropy', 'keySpace', 'purpose', 'security'] as const;

/**
 * 服务端深度参考模块（严禁 'use client'）：
 * - 常见 API Key / Secret 编码格式（Hex / Base64URL / Base58 / Base32 / Alphanumeric）字符长度与熵密度对照表
 * - 128-bit UUID v4 vs 256-bit Base64URL/Hex 密钥安全等级选型对比
 * - CSPRNG 无偏映射原理与浏览器本地零上传隐私边界
 * - 相关开发者随机工具集群互链
 */
export async function ApiKeyGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.apiKeyGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="apikey-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="apikey-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 编码格式字符长度与熵密度对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAlphabet')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBitsPerChar')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLength256')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formats.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.alphabetSize}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.bitsPerChar}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.length256}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.useCase`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 128-bit UUID v4 vs 256-bit Base64URL/Hex 密钥安全等级选型对比 */}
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
                  {t('compareColUuid')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSecret256')}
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
                    {t(`compareRows.${rowKey}.uuid`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.secret256`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 无偏算法原理与浏览器本地零上传隐私边界 */}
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
            limit = 2³² − (2³² mod N), accept Uint32 &lt; limit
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
            window.crypto.getRandomValues(new Uint8Array(bytes))
          </p>
        </div>
      </div>

      {/* 4. 相关开发者工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-password-generator" className={linkClass}>
          {t('linkPasswordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuidGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkStringGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-hex-generator" className={linkClass}>
          {t('linkHexGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
