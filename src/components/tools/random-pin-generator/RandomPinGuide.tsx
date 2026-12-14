import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface PinEntropyRow {
  key: 'd4' | 'd6' | 'd8' | 'd10' | 'd12';
  combosAll: string;
  bitsAll: string;
  noRepeat: string;
  highlight?: boolean;
}

const PIN_ENTROPY_ROWS: PinEntropyRow[] = [
  { key: 'd4', combosAll: '10,000 (10⁴)', bitsAll: '13.29 bits', noRepeat: '5,040 · 12.30 bits' },
  { key: 'd6', combosAll: '1,000,000 (10⁶)', bitsAll: '19.93 bits', noRepeat: '151,200 · 17.21 bits', highlight: true },
  { key: 'd8', combosAll: '100,000,000 (10⁸)', bitsAll: '26.58 bits', noRepeat: '1,814,400 · 20.79 bits' },
  { key: 'd10', combosAll: '10,000,000,000 (10¹⁰)', bitsAll: '33.22 bits', noRepeat: '3,628,800 · 21.79 bits' },
  { key: 'd12', combosAll: '10¹²', bitsAll: '39.86 bits', noRepeat: '— (k > 10)' },
];

const COMPARE_ROWS = ['charset', 'inputSpeed', 'boundary', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 4/6/8/10/12 位 PIN 码组合空间与香农信息熵对照表（含不重复排列 P(10, k)）、
 * 纯数字 PIN vs 随机强密码 vs 助记词密码短语三方选型对比、
 * window.crypto.getRandomValues() CSPRNG 与零上传隐私边界、以及集群互链。
 */
export async function RandomPinGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomPinGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="pin-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="pin-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 不同位数 PIN 组合空间与信息熵对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('entropyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDigits')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombosAll')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBitsAll')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colNoRepeat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PIN_ENTROPY_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`entropyRows.${row.key}.label`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm text-neutral-800 tabular-nums">
                      {row.combosAll}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.bitsAll}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.noRepeat}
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

      {/* 2. 纯数字 PIN 码 vs 随机强密码 vs 助记词密码短语 选型对比 */}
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
                  {t('compareColPin')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPassword')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPassphrase')}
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
                    {t(`compareRows.${rowKey}.pin`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.password`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.passphrase`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. CSPRNG 算法机制与纯本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            H = log₂(10ᵏ) ≈ 3.3219k bits · P(10, k) = 10! / (10 − k)!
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
            window.crypto.getRandomValues() · CSPRNG · 0 uploads · RAM only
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
        <LocalizedLink href="/random-passphrase-generator" className={linkClass}>
          {t('linkPassphrase')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumber')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkString')}
        </LocalizedLink>
      </div>
    </section>
  );
}
