import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { FOUR_DIGIT_PATH, THREE_DIGIT_PATH } from '@/config/tools';

const SPACE_STRICT = 90;
const SPACE_WITH_LEADING = 100;
const ENTROPY_STRICT = Math.log2(SPACE_STRICT); // 6.491853 bits
const ENTROPY_WITH_LEADING = Math.log2(SPACE_WITH_LEADING); // 6.643856 bits
const PROB_STRICT_PCT = 100 / SPACE_STRICT; // 1.111...%
const PROB_LEADING_PCT = 100 / SPACE_WITH_LEADING; // 1.00%

interface TwoDigitScaleRow {
  key: string;
  labelKey: 'row2StrictLabel' | 'row2PaddedLabel' | 'row3Label' | 'row4Label' | 'row6Label' | 'row8Label';
  range: string;
  space: number;
  oddsText: string;
  useCaseKey: 'row2StrictUse' | 'row2PaddedUse' | 'row3Use' | 'row4Use' | 'row6Use' | 'row8Use';
  isCurrent?: boolean;
}

const SCALE_ROWS: readonly TwoDigitScaleRow[] = [
  {
    key: '2-strict',
    labelKey: 'row2StrictLabel',
    range: '10–99',
    space: SPACE_STRICT,
    oddsText: '1/90 (1.11%)',
    useCaseKey: 'row2StrictUse',
    isCurrent: true,
  },
  {
    key: '2-padded',
    labelKey: 'row2PaddedLabel',
    range: '00–99',
    space: SPACE_WITH_LEADING,
    oddsText: '1/100 (1.00%)',
    useCaseKey: 'row2PaddedUse',
  },
  {
    key: '3-digit',
    labelKey: 'row3Label',
    range: '000–999',
    space: 1_000,
    oddsText: '1/1,000 (0.10%)',
    useCaseKey: 'row3Use',
  },
  {
    key: '4-digit',
    labelKey: 'row4Label',
    range: '0000–9999',
    space: 10_000,
    oddsText: '1/10,000 (0.01%)',
    useCaseKey: 'row4Use',
  },
  {
    key: '6-digit',
    labelKey: 'row6Label',
    range: '000000–999999',
    space: 1_000_000,
    oddsText: '1/1,000,000',
    useCaseKey: 'row6Use',
  },
  {
    key: '8-digit',
    labelKey: 'row8Label',
    range: '00000000–99999999',
    space: 100_000_000,
    oddsText: '1/100,000,000',
    useCaseKey: 'row8Use',
  },
];

function formatInt(locale: string, value: number): string {
  try {
    return new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).format(value);
  } catch {
    return String(value);
  }
}

function formatDecimal(locale: string, value: number, digits = 2): string {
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

/** 2 位随机数空间对比、多位数用途表、10–99 vs 1–100 vs PIN 选型与 Web Crypto 零上传隐私边界（服务端组件） */
export async function TwoDigitGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.numberGenerator.twoDigit.guide' });

  return (
    <section
      aria-labelledby="two-digit-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0"
    >
      <h2
        id="two-digit-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 2 位两种核心范围速览 */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="min-w-0 rounded-lg border border-primary-100 bg-primary-50/60 px-4 py-3.5">
          <p dir="auto" className="text-xs font-semibold text-primary-700 break-words">
            {t('spaceStrictTitle')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {formatInt(locale, SPACE_STRICT)}
          </p>
          <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 break-words">
            {t('spaceStrictDetail', {
              count: formatInt(locale, SPACE_STRICT),
              prob: `${formatDecimal(locale, PROB_STRICT_PCT, 2)}%`,
              bits: formatDecimal(locale, ENTROPY_STRICT, 2),
            })}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3.5">
          <p dir="auto" className="text-xs font-semibold text-neutral-600 break-words">
            {t('spaceLeadingTitle')}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900" dir="ltr">
            {formatInt(locale, SPACE_WITH_LEADING)}
          </p>
          <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 break-words">
            {t('spaceLeadingDetail', {
              count: formatInt(locale, SPACE_WITH_LEADING),
              prob: `${formatDecimal(locale, PROB_LEADING_PCT, 2)}%`,
              bits: formatDecimal(locale, ENTROPY_WITH_LEADING, 2),
            })}
          </p>
        </div>
      </div>

      {/* 2 位（10–99 / 00–99）与 3/4/6/8 位随机数字空间与用途对比表 */}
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
                  {t('colMode')}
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
                  {t('colSpace')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colOdds')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700"
                >
                  {t('colUseCases')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCALE_ROWS.map((row) => (
                <tr key={row.key} className={row.isCurrent ? 'bg-primary-50/60' : undefined}>
                  <td className="px-2 sm:px-3 py-2 font-semibold text-neutral-900 whitespace-nowrap">
                    <span dir="auto">{t(row.labelKey)}</span>
                    {row.isCurrent && (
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
                      className={row.isCurrent ? 'font-semibold text-primary-700' : undefined}
                    >
                      {formatInt(locale, row.space)}
                    </span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.oddsText}</span>
                  </td>
                  <td className="px-2 sm:px-3 py-2 text-xs sm:text-sm text-neutral-600">
                    <span dir="auto">{t(row.useCaseKey)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2 位随机数（10–99）vs 1–100 范围随机数 vs 4/6 位验证码与 PIN 码选型对比 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="min-w-0 rounded-lg border border-primary-200 bg-primary-50/40 p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareTwoDigitTitle')}
            </p>
            <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
              {t('compareTwoDigitBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('compareRangeTitle')}
            </p>
            <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
              {t('compareRangeBody')}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5">
            <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('comparePinTitle')}
            </p>
            <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed break-words">
              {t('comparePinBody')}
            </p>
          </div>
        </div>
      </div>

      {/* Web Crypto 拒绝采样算法与纯浏览器本地零上传隐私边界 + 集群互链 */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
          {t('safetyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
          {t('safetyBody')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <LocalizedLink
            href="/random-number-generator"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkNumberGenerator')}
          </LocalizedLink>
          <LocalizedLink
            href="/random-number-generator/1-100"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkOneToHundred')}
          </LocalizedLink>
          <LocalizedLink
            href={THREE_DIGIT_PATH}
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkThreeDigit')}
          </LocalizedLink>
          <LocalizedLink
            href={FOUR_DIGIT_PATH}
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkFourDigit')}
          </LocalizedLink>
          <LocalizedLink
            href="/random-pin-generator"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkPinGenerator')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}
