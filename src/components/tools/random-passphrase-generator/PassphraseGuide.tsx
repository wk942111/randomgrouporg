import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface EntropyRow {
  key: 'w3' | 'w4' | 'w5' | 'w6' | 'w7' | 'w8';
  words: number;
  bits2048: string;
  combos2048: string;
  bitsEff: string;
  highlight?: boolean;
}

const ENTROPY_ROWS: EntropyRow[] = [
  { key: 'w3', words: 3, bits2048: '33.0 bits', combos2048: '8.59 × 10⁹', bitsEff: '38.8 bits' },
  { key: 'w4', words: 4, bits2048: '44.0 bits', combos2048: '1.76 × 10¹³', bitsEff: '51.7 bits' },
  { key: 'w5', words: 5, bits2048: '55.0 bits', combos2048: '3.60 × 10¹⁶', bitsEff: '64.6 bits', highlight: true },
  { key: 'w6', words: 6, bits2048: '66.0 bits', combos2048: '7.38 × 10¹⁹', bitsEff: '77.5 bits' },
  { key: 'w7', words: 7, bits2048: '77.0 bits', combos2048: '1.51 × 10²³', bitsEff: '90.5 bits' },
  { key: 'w8', words: 8, bits2048: '88.0 bits', combos2048: '3.09 × 10²⁶', bitsEff: '103.4 bits' },
];

const COMPARE_ROWS = ['memorability', 'entropy', 'typing', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 2,048 词表（11 bits/词）vs EFF 7,776 词表（12.925 bits/词）精确信息熵与组合空间对照表、
 * 助记口令 vs 随机字符密码选型对比、Web Crypto 拒绝采样算法与零上传隐私边界、以及站内互链。
 */
export async function PassphraseGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.passphraseGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="passphrase-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="passphrase-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 词数与词表规模精确信息熵对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('entropyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colWords')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBits2048')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombos2048')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBitsEff')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ENTROPY_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`entropyRows.${row.key}.label`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.bits2048}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm text-neutral-800 tabular-nums">
                      {row.combos2048}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.bitsEff}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`entropyRows.${row.key}.useCase`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 助记口令（Passphrase）vs 随机字符密码选型对比 */}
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
                  {t('compareColPassphrase')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPassword')}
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
                    {t(`compareRows.${rowKey}.passphrase`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.password`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 香农熵公式与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('formulaTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('formulaBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            H = n × log₂(2,048) = 11n bits · 2,048⁵ ≈ 3.60 × 10¹⁶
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
            window.crypto.getRandomValues() · 0 uploads · RAM only
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-password-generator" className={linkClass}>
          {t('linkPassword')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkString')}
        </LocalizedLink>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuid')}
        </LocalizedLink>
        <LocalizedLink href="/random-username-generator" className={linkClass}>
          {t('linkUsername')}
        </LocalizedLink>
      </div>
    </section>
  );
}
