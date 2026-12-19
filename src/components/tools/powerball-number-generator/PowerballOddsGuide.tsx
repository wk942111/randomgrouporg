import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

type TierKey =
  | 'tier5pb'
  | 'tier5'
  | 'tier4pb'
  | 'tier4'
  | 'tier3pb'
  | 'tier3'
  | 'tier2pb'
  | 'tier1pb'
  | 'tier0pb';

interface PrizeTierRow {
  key: TierKey;
  matchCode: string;
  combinations: string;
  odds: string;
  hasPowerball: boolean;
  highlight?: boolean;
}

const PRIZE_TIER_ROWS: PrizeTierRow[] = [
  {
    key: 'tier5pb',
    matchCode: '5 + PB',
    combinations: '1',
    odds: '1 : 292,201,338',
    hasPowerball: true,
    highlight: true,
  },
  {
    key: 'tier5',
    matchCode: '5 + 0',
    combinations: '25',
    odds: '1 : 11,688,054',
    hasPowerball: false,
  },
  {
    key: 'tier4pb',
    matchCode: '4 + PB',
    combinations: '320',
    odds: '1 : 913,129',
    hasPowerball: true,
  },
  {
    key: 'tier4',
    matchCode: '4 + 0',
    combinations: '8,000',
    odds: '1 : 36,525',
    hasPowerball: false,
  },
  {
    key: 'tier3pb',
    matchCode: '3 + PB',
    combinations: '20,160',
    odds: '1 : 14,494',
    hasPowerball: true,
  },
  {
    key: 'tier3',
    matchCode: '3 + 0',
    combinations: '504,000',
    odds: '1 : 580',
    hasPowerball: false,
  },
  {
    key: 'tier2pb',
    matchCode: '2 + PB',
    combinations: '416,640',
    odds: '1 : 701',
    hasPowerball: true,
  },
  {
    key: 'tier1pb',
    matchCode: '1 + PB',
    combinations: '3,176,880',
    odds: '1 : 92',
    hasPowerball: true,
  },
  {
    key: 'tier0pb',
    matchCode: '0 + PB',
    combinations: '7,624,512',
    odds: '1 : 38',
    hasPowerball: true,
  },
];

const COMPARE_ROWS = ['jackpotOdds', 'numberSpread', 'splitRisk', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. Powerball（5/69 + 1/26）全部 9 个奖级组合数与精确中奖概率速查表（总中奖概率 1 in 24.87）
 * 2. CSPRNG 随机机选（Quick Pick）vs 生日/连号自选对比选型表
 * 3. Fisher-Yates + Web Crypto 采样算法公式与浏览器本地零上传隐私/娱乐边界说明
 * 4. 相关随机工具集群互链
 */
export async function PowerballOddsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.powerballNumberGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="powerball-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="powerball-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Powerball 全部 9 档奖级组合数与精确概率速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('oddsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMatch')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCombos')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHasPowerball')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBasePrize')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PRIZE_TIER_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <span dir="ltr" className="font-mono tabular-nums">
                      {row.matchCode}
                    </span>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm tabular-nums text-neutral-800">
                      {row.combinations}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm font-medium tabular-nums text-neutral-900">
                      {row.odds}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {row.hasPowerball ? t('yesLabel') : t('noLabel')}
                  </td>
                  <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                    {t(`tiers.${row.key}`)}
                  </td>
                </tr>
              ))}
              <tr className="bg-neutral-50/90 font-semibold">
                <th
                  scope="row"
                  dir="auto"
                  className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                >
                  {t('overallRowLabel')}
                </th>
                <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                  <span dir="ltr" className="font-mono text-xs sm:text-sm tabular-nums text-neutral-900">
                    11,750,538
                  </span>
                </td>
                <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                  <span dir="ltr" className="font-mono text-xs sm:text-sm tabular-nums text-primary-700">
                    1 : 24.87
                  </span>
                </td>
                <td dir="auto" className={`${cell} text-start`}>
                  {t('overallHasPb')}
                </td>
                <td dir="auto" className={`${cell} text-start`}>
                  {t('overallPrizeNote')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 纯随机 CSPRNG 机选（Quick Pick）vs 生日/连号自选对比 */}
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
                  {t('compareColQuickPick')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBirthday')}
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
                    {t(`compareRows.${rowKey}.quickPick`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.birthday`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法公式与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            C(69, 5) &times; 26 = 11,238,513 &times; 26 = 292,201,338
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
        <LocalizedLink href="/lottery-number-generator" className={linkClass}>
          {t('linkLottery')}
        </LocalizedLink>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkRandomNumber')}
        </LocalizedLink>
        <LocalizedLink href="/bingo-number-generator" className={linkClass}>
          {t('linkBingo')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
