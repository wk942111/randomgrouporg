import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface BingoColRow {
  letter: 'B' | 'I' | 'N' | 'G' | 'O';
  range: string;
  countShare: string;
  slotKey: 'fiveNumbers' | 'fourPlusFree';
  badgeClass: string;
}

const BINGO_75_ROWS: BingoColRow[] = [
  { letter: 'B', range: '1 – 15', countShare: '15 (20.0%)', slotKey: 'fiveNumbers', badgeClass: 'bg-primary-600 text-white' },
  { letter: 'I', range: '16 – 30', countShare: '15 (20.0%)', slotKey: 'fiveNumbers', badgeClass: 'bg-rose-600 text-white' },
  { letter: 'N', range: '31 – 45', countShare: '15 (20.0%)', slotKey: 'fourPlusFree', badgeClass: 'bg-accent-600 text-white' },
  { letter: 'G', range: '46 – 60', countShare: '15 (20.0%)', slotKey: 'fiveNumbers', badgeClass: 'bg-amber-600 text-white' },
  { letter: 'O', range: '61 – 75', countShare: '15 (20.0%)', slotKey: 'fiveNumbers', badgeClass: 'bg-indigo-600 text-white' },
];

const COMPARE_ROWS = ['pool', 'cardLayout', 'winPatterns', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 75 球 B-I-N-G-O 列区间分布表、75 球美式 vs 90 球英式宾果规则对比表、
 * Web Crypto Fisher-Yates 无放回洗牌与本地零上传隐私边界、站内互链。
 */
export async function BingoCallerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.bingoNumberGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const numCell = 'px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-xs sm:text-sm text-neutral-800 tabular-nums';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="bingo-caller-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="bingo-caller-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 75 球 B-I-N-G-O 列区间分布表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('columnTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colLetter')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colShare')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCardSlots')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BINGO_75_ROWS.map((row) => (
                <tr key={row.letter} className={row.letter === 'N' ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-semibold text-neutral-900"
                  >
                    <span
                      dir="ltr"
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${row.badgeClass}`}
                    >
                      {row.letter}
                    </span>
                  </th>
                  <td dir="ltr" className={numCell}>
                    {row.range}
                  </td>
                  <td dir="ltr" className={numCell}>
                    {row.countShare}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`slots.${row.slotKey}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 75 球美式 vs 90 球英式宾果规则对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compCol75')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compCol90')}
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
                    {t(`compareRows.${rowKey}.ball75`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.ball90`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto Fisher-Yates 无放回洗牌与本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            75! &asymp; 2.48 &times; 10¹⁰⁹ &middot; 90! &asymp; 1.49 &times; 10¹³⁸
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
        <LocalizedLink href="/bingo-card-generator" className={linkClass}>
          {t('linkBingoCard')}
        </LocalizedLink>
        <LocalizedLink href="/lottery-number-generator" className={linkClass}>
          {t('linkLottery')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumberGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-wheel" className={linkClass}>
          {t('linkNumberWheel')}
        </LocalizedLink>
      </div>
    </section>
  );
}
