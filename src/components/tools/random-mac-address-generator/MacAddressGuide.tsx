import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface IeeeBitRowDef {
  key: 'uaaUnicast' | 'uaaMulticast' | 'laaUnicast' | 'laaMulticast';
  ulBit: '0' | '1';
  igBit: '0' | '1';
  secondNibbles: string;
  examplePrefix: string;
  highlight?: boolean;
}

const IEEE_BIT_ROWS: readonly IeeeBitRowDef[] = [
  {
    key: 'uaaUnicast',
    ulBit: '0',
    igBit: '0',
    secondNibbles: '0, 4, 8, C',
    examplePrefix: '00:1A:2B:xx:xx:xx',
  },
  {
    key: 'uaaMulticast',
    ulBit: '0',
    igBit: '1',
    secondNibbles: '1, 5, 9, D',
    examplePrefix: '01:00:5E:xx:xx:xx',
  },
  {
    key: 'laaUnicast',
    ulBit: '1',
    igBit: '0',
    secondNibbles: '2, 6, A, E',
    examplePrefix: '02:42:AC:xx:xx:xx',
    highlight: true,
  },
  {
    key: 'laaMulticast',
    ulBit: '1',
    igBit: '1',
    secondNibbles: '3, 7, B, F',
    examplePrefix: '03:00:00:xx:xx:xx',
  },
];

interface FormatRowDef {
  key: 'colon' | 'hyphen' | 'cisco' | 'plain';
  example: string;
}

const FORMAT_ROWS: readonly FormatRowDef[] = [
  { key: 'colon', example: '02:1A:2B:3C:4D:5E' },
  { key: 'hyphen', example: '02-1A-2B-3C-4D-5E' },
  { key: 'cisco', example: '021A.2B3C.4D5E' },
  { key: 'plain', example: '021A2B3C4D5E' },
];

/**
 * 服务端深度参考模块：
 * 1. IEEE 802 首字节比特位（U/L 与 I/G 位）4 种组合规则与后缀范围表
 * 2. MAC 地址跨系统格式对照表（Linux/macOS 冒号 vs Windows 连字符 vs Cisco 点分 vs 无分隔符）
 * 3. LAA 本地测试地址 vs 厂商 OUI 地址选型对比与 Web Crypto 零上传边界说明
 * 4. 相关网络与开发者工具集群互链
 */
export async function MacAddressGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.macAddressGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-2.5 sm:px-3 py-2.5 text-start align-top text-neutral-700';

  return (
    <section
      aria-labelledby="mac-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      {/* 1. IEEE 802 首字节比特位（U/L 与 I/G 位）规则表 */}
      <div className="min-w-0">
        <h2
          id="mac-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>

        <h3 dir="auto" className="mt-6 text-lg font-semibold text-neutral-900 break-words">
          {t('bitsTableTitle')}
        </h3>
        <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
          {t('bitsTableIntro')}
        </p>

        <div className="mt-3 overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colBitUl')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBitIg')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSecondHex')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAddressType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBitUsage')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {IEEE_BIT_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <td className={`${bodyCell} font-mono font-semibold tabular-nums whitespace-nowrap`}>
                    <span dir="ltr">{row.ulBit}</span>
                  </td>
                  <td className={`${bodyCell} font-mono font-semibold tabular-nums whitespace-nowrap`}>
                    <span dir="ltr">{row.igBit}</span>
                  </td>
                  <td className={`${bodyCell} font-mono font-semibold text-primary-700 whitespace-nowrap`}>
                    <span dir="ltr">{row.secondNibbles}</span>
                  </td>
                  <td dir="auto" className={`${bodyCell} font-medium text-neutral-900 min-w-[140px] break-words`}>
                    {t(`bitRows.${row.key}.type`)}
                  </td>
                  <td className={`${bodyCell} font-mono text-xs sm:text-sm whitespace-nowrap`}>
                    <code dir="ltr">{row.examplePrefix}</code>
                  </td>
                  <td dir="auto" className={`${bodyCell} min-w-[190px] break-words`}>
                    {t(`bitRows.${row.key}.usage`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. MAC 格式跨系统对照表 */}
      <div className="min-w-0 space-y-3">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatsTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('formatsTableIntro')}
        </p>

        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormatStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormatExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormatSystems')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((row) => (
                <tr key={row.key}>
                  <td dir="auto" className={`${bodyCell} font-semibold text-neutral-900 whitespace-nowrap`}>
                    {t(`formatRows.${row.key}.style`)}
                  </td>
                  <td className={`${bodyCell} font-mono text-xs sm:text-sm text-primary-700 whitespace-nowrap`}>
                    <code dir="ltr">{row.example}</code>
                  </td>
                  <td dir="auto" className={`${bodyCell} min-w-[200px] break-words`}>
                    {t(`formatRows.${row.key}.systems`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. LAA 测试地址 vs 厂商 OUI 地址选型对比 */}
      <div className="min-w-0 space-y-3">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="min-w-0 rounded-xl border border-primary-100 bg-primary-50/50 p-4 space-y-1.5">
            <h4 dir="auto" className="text-sm sm:text-base font-semibold text-primary-950 break-words">
              {t('compareLaaTitle')}
            </h4>
            <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
              {t('compareLaaBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-1.5">
            <h4 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
              {t('compareOuiTitle')}
            </h4>
            <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
              {t('compareOuiBody')}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Web Crypto 零上传边界说明 */}
      <div className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-1.5">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 5. 相关网络与随机工具互链 */}
      <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
        <span dir="auto">{t('relatedPrompt')}</span>
        <LocalizedLink
          href="/random-ip-generator"
          className="font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800"
        >
          {t('linkIpGenerator')}
        </LocalizedLink>
        <LocalizedLink
          href="/random-uuid-generator"
          className="font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800"
        >
          {t('linkUuidGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
