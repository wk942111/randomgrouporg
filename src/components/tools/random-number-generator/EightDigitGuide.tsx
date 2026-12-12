import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { FIVE_DIGIT_PATH, SIX_DIGIT_PATH } from '@/config/tools';

const SPACE_WITH_LEADING = 100_000_000;
const SPACE_STRICT = 90_000_000;
const ENTROPY_WITH_LEADING = Math.log2(SPACE_WITH_LEADING); // 26.575425 bits
const ENTROPY_STRICT = Math.log2(SPACE_STRICT); // 26.423422 bits
const THRESHOLD_WITH_LEADING = 11_774; // sqrt(2 * ln(2) * 10^8) ≈ 11,774.10
const THRESHOLD_STRICT = 11_171; // 50.01% exact threshold for 9 * 10^7

interface DigitScaleRow {
  digits: number;
  range: string;
  space: number;
  strictSpace: number;
  entropy: number;
  threshold: number;
}

const DIGIT_SCALE_ROWS: readonly DigitScaleRow[] = [
  {
    digits: 3,
    range: '000–999',
    space: 1_000,
    strictSpace: 900,
    entropy: Math.log2(1_000),
    threshold: 38,
  },
  {
    digits: 4,
    range: '0000–9999',
    space: 10_000,
    strictSpace: 9_000,
    entropy: Math.log2(10_000),
    threshold: 119,
  },
  {
    digits: 5,
    range: '00000–99999',
    space: 100_000,
    strictSpace: 90_000,
    entropy: Math.log2(100_000),
    threshold: 373,
  },
  {
    digits: 6,
    range: '000000–999999',
    space: 1_000_000,
    strictSpace: 900_000,
    entropy: Math.log2(1_000_000),
    threshold: 1_178,
  },
  {
    digits: 8,
    range: '00000000–99999999',
    space: SPACE_WITH_LEADING,
    strictSpace: SPACE_STRICT,
    entropy: ENTROPY_WITH_LEADING,
    threshold: THRESHOLD_WITH_LEADING,
  },
];

function formatInt(locale: string, value: number): string {
  try {
    return new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).format(value);
  } catch {
    return String(value);
  }
}

function formatDecimal(locale: string, value: number, digits = 3): string {
  try {
    return new Intl.NumberFormat(locale, {
      numberingSystem: 'latn',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return value.toFixed(digits);
  }
}

/** 8 位随机数字组合空间、3–8 位规模对比表、格式选型与 Web Crypto 零上传边界（服务端组件） */
export async function EightDigitGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.numberGenerator.eightDigit.guide' });

  return (
    <section
      aria-labelledby="eight-digit-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0"
    >
      <h2
        id="eight-digit-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 8 位两种组合空间速览 */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/60 px-4 py-3.5">
          <p dir="auto" className="text-xs font-semibold text-primary-700 break-words">
            {t('spaceLeadingTitle')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {formatInt(locale, SPACE_WITH_LEADING)}
          </p>
          <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 break-words">
            {t('spaceLeadingDetail', {
              count: formatInt(locale, SPACE_WITH_LEADING),
              bits: formatDecimal(locale, ENTROPY_WITH_LEADING, 3),
              threshold: formatInt(locale, THRESHOLD_WITH_LEADING),
            })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3.5">
          <p dir="auto" className="text-xs font-semibold text-neutral-600 break-words">
            {t('spaceStrictTitle')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {formatInt(locale, SPACE_STRICT)}
          </p>
          <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 break-words">
            {t('spaceStrictDetail', {
              count: formatInt(locale, SPACE_STRICT),
              bits: formatDecimal(locale, ENTROPY_STRICT, 3),
              threshold: formatInt(locale, THRESHOLD_STRICT),
            })}
          </p>
        </div>
      </div>

      {/* 3 / 4 / 5 / 6 / 8 位随机数字精确规模对比表 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-500 break-words">
          {t('tableCaption')}
        </p>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200">
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colDigits')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colRange')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colFullSpace')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colStrictSpace')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colEntropy')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colCollision')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIGIT_SCALE_ROWS.map((row) => {
                const isCurrent = row.digits === 8;
                return (
                  <tr key={row.digits} className={isCurrent ? 'bg-primary-50/60' : undefined}>
                    <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                      <span dir="auto">{t('digitRowLabel', { digits: row.digits })}</span>
                      {isCurrent && (
                        <span className="ms-2 inline-block rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          {t('currentBadge')}
                        </span>
                      )}
                    </td>
                    <td className="px-2 sm:px-3 py-2 font-mono text-xs sm:text-sm tabular-nums whitespace-nowrap">
                      <span dir="ltr">{row.range}</span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span
                        dir="ltr"
                        className={isCurrent ? 'font-semibold text-primary-700' : undefined}
                      >
                        {formatInt(locale, row.space)}
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{formatInt(locale, row.strictSpace)}</span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{formatDecimal(locale, row.entropy, 3)} bits</span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span
                        dir="ltr"
                        className={isCurrent ? 'font-semibold text-primary-700' : undefined}
                      >
                        N ≈ {formatInt(locale, row.threshold)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 8 位纯数字编码 vs 6 位验证码 vs 随机字符串 / UUID v4 选型对比 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="min-w-0 rounded-lg border border-primary-200 bg-primary-50/40 p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareEightTitle')}
            </p>
            <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
              {t('compareEightBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareSixTitle')}
            </p>
            <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
              {t('compareSixBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareStringUuidTitle')}
            </p>
            <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
              {t('compareStringUuidBody')}
            </p>
          </div>
        </div>
      </div>

      {/* Web Crypto 无偏拒绝采样算法与本地零上传隐私边界 + 集群互链 */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
          {t('safetyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
          {t('safetyBody')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <LocalizedLink
            href={SIX_DIGIT_PATH}
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkSixDigit')}
          </LocalizedLink>
          <LocalizedLink
            href={FIVE_DIGIT_PATH}
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkFiveDigit')}
          </LocalizedLink>
          <LocalizedLink
            href="/random-number-generator"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkNumberGenerator')}
          </LocalizedLink>
          <LocalizedLink
            href="/random-string-generator"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkStringGenerator')}
          </LocalizedLink>
          <LocalizedLink
            href="/random-uuid-generator"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkUuidGenerator')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}
