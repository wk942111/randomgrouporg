import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { FOUR_DIGIT_PATH } from '@/config/tools';

const SPACE_WITH_LEADING = 1_000_000;
const SPACE_STRICT = 900_000;
const ENTROPY_WITH_LEADING = Math.log2(SPACE_WITH_LEADING); // 19.931569 bits
const ENTROPY_STRICT = Math.log2(SPACE_STRICT); // 19.779565 bits
const THRESHOLD_WITH_LEADING = 1178; // 50.02%
const THRESHOLD_STRICT = 1118; // 50.05%

const COLLISION_SAMPLE_SIZES = [50, 100, 500, 1000, 1178, 2000, 3000] as const;

/** 精确计算有放回抽取 n 次在大小为 space 的空间中至少发生一次碰撞的概率 */
function exactBirthdayCollision(draws: number, space: number): number {
  let logNoCollision = 0;
  for (let i = 0; i < draws; i += 1) {
    logNoCollision += Math.log(1 - i / space);
  }
  return 1 - Math.exp(logNoCollision);
}

const COLLISION_ROWS = COLLISION_SAMPLE_SIZES.map((draws) => ({
  draws,
  withLeading: exactBirthdayCollision(draws, SPACE_WITH_LEADING) * 100,
  strict: exactBirthdayCollision(draws, SPACE_STRICT) * 100,
}));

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

/** 6 位随机数字组合规模、熵与精确生日碰撞数学速查（服务端组件） */
export async function SixDigitGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.numberGenerator.sixDigit.guide' });

  return (
    <section aria-labelledby="six-digit-guide-heading" className="card p-4 sm:p-6 bg-white min-w-0">
      <h2
        id="six-digit-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 两种组合空间对比 */}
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
              bits: formatDecimal(locale, ENTROPY_WITH_LEADING),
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
              bits: formatDecimal(locale, ENTROPY_STRICT),
              threshold: formatInt(locale, THRESHOLD_STRICT),
            })}
          </p>
        </div>
      </div>

      {/* 精确生日碰撞概率表 */}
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
                  {t('colDraws')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colWithLeading')}
                </th>
                <th
                  scope="col"
                  className="px-2 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colStrict')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COLLISION_ROWS.map((row) => {
                const isThreshold = row.draws === THRESHOLD_WITH_LEADING;
                return (
                  <tr key={row.draws} className={isThreshold ? 'bg-primary-50/60' : undefined}>
                    <td className="px-2 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                      <span dir="ltr">N = {formatInt(locale, row.draws)}</span>
                      {isThreshold && (
                        <span className="ms-2 inline-block rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          {t('thresholdBadge')}
                        </span>
                      )}
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span
                        dir="ltr"
                        className={isThreshold ? 'font-semibold text-primary-700' : undefined}
                      >
                        {formatDecimal(locale, row.withLeading)}%
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{formatDecimal(locale, row.strict)}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 安全边界与适用场景 + 站内互链 */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
          {t('safetyTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
          {t('safetyBody')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <LocalizedLink
            href="/random-password-generator"
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkPassword')}
          </LocalizedLink>
          <LocalizedLink
            href={FOUR_DIGIT_PATH}
            className="inline-block max-w-full break-words rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            {t('linkFourDigit')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}
