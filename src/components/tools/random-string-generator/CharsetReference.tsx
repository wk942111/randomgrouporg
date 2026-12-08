import { getTranslations } from 'next-intl/server';
import { BigCount, formatBits } from './formatStats';
import { AMBIGUOUS, DIGITS, LOWER, SYMBOLS, UPPER, countCombinations, log2 } from './stringLogic';

const couponSize = Array.from(UPPER + DIGITS).filter((char) => !AMBIGUOUS.includes(char)).length;

/** 文案 key → 字符集大小 */
const CHARSETS = [
  ['digits', DIGITS.length],
  ['hex', 16],
  ['lower', LOWER.length],
  ['coupon', couponSize],
  ['alphanumeric', UPPER.length + LOWER.length + DIGITS.length],
  ['base64url', UPPER.length + LOWER.length + DIGITS.length + 2],
  ['all', UPPER.length + LOWER.length + DIGITS.length + SYMBOLS.length],
] as const;

const LENGTHS = [4, 6, 8, 12, 16, 32];

/** 「字符集 / 长度与组合数」参考表（服务端组件），数值全部由代码计算 */
export async function CharsetReference({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.stringGenerator.ui' });
  const headCell = 'px-3 py-2 text-start font-semibold text-neutral-700';

  return (
    <section aria-labelledby="string-combinations" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="string-combinations" className="text-2xl font-bold text-neutral-900">
        {t('reference.title')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">{t('reference.intro')}</p>

      {/* 表格较宽，手机上只在表格内部横向滚动 */}
      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="string-combinations">
        <table className="w-full min-w-[860px] text-sm text-neutral-700">
          <thead>
            <tr className="border-b border-neutral-200">
              <th scope="col" className={headCell}>{t('reference.colCharset')}</th>
              {LENGTHS.map((length) => (
                <th key={length} scope="col" className={headCell}>
                  {t('reference.colLength', { length })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {CHARSETS.map(([key, size]) => (
              <tr key={key}>
                <th scope="row" className="px-3 py-2 text-start align-top font-medium text-neutral-900">
                  <span dir="auto">{t(`reference.rows.${key}`)}</span>{' '}
                  <span className="font-normal text-neutral-500">({size})</span>
                </th>
                {LENGTHS.map((length) => {
                  const combinations = countCombinations([size], length, false, false);
                  return (
                    <td key={length} className="px-3 py-2 align-top tabular-nums">
                      <BigCount value={combinations} locale={locale} />
                      <span className="block whitespace-nowrap text-xs text-neutral-500">
                        {t('bits', { bits: formatBits(locale, log2(combinations)) })}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p dir="auto" className="mt-4 text-sm text-neutral-600">{t('reference.note')}</p>
    </section>
  );
}
