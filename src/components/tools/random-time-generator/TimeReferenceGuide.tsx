import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  CLOCK_CONVERSION_ROWS,
  getDailySlotMetrics,
  type TimeStepKey,
} from './timeLogic';

const SLOT_METRICS = getDailySlotMetrics();

const STEP_LABEL_KEYS: Record<TimeStepKey, string> = {
  '1': 'step1s',
  '60': 'step1m',
  '300': 'step5m',
  '900': 'step15m',
  '1800': 'step30m',
  '3600': 'step1h',
};

const STEP_USE_KEYS: Record<TimeStepKey, string> = {
  '1': 'use1s',
  '60': 'use1m',
  '300': 'use5m',
  '900': 'use15m',
  '1800': 'use30m',
  '3600': 'use1h',
};

/**
 * 每日离散时间槽数学规模表 + 12h/24h 换算对照表 + 相关工具互链（服务端直出 GEO 信息增益模块）
 */
export async function TimeReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.timeGenerator.guide' });
  const formatter = new Intl.NumberFormat(locale);

  return (
    <section
      aria-labelledby="time-reference-guide-heading"
      className="card p-4 sm:p-6 bg-white mt-8 space-y-8"
    >
      {/* 1. 每日离散时间槽数学规模表 */}
      <div className="space-y-4">
        <div>
          <h2
            id="time-reference-guide-heading"
            dir="auto"
            className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
          >
            {t('slotsTitle')}
          </h2>
          <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
            {t('slotsIntro')}
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colStep')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colSlots')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colExactProb')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colPercent')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colTypicalUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SLOT_METRICS.map((row) => {
                const formattedSlots = formatter.format(row.slots);
                return (
                  <tr
                    key={row.stepKey}
                    className={row.stepKey === '60' ? 'bg-primary-50/40' : undefined}
                  >
                    <td dir="auto" className="px-2.5 sm:px-3 py-2 font-medium text-neutral-900 whitespace-nowrap">
                      {t(STEP_LABEL_KEYS[row.stepKey])}
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                      <span dir="ltr">{formattedSlots}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{`1 / ${formattedSlots}`}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums text-primary-700 font-medium whitespace-nowrap">
                      <span dir="ltr">{row.probabilityPercent}</span>
                    </td>
                    <td dir="auto" className="px-2.5 sm:px-3 py-2 text-neutral-600 break-words">
                      {t(STEP_USE_KEYS[row.stepKey])}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
          {t('slotsNote')}
        </p>
      </div>

      {/* 2. 12 小时制与 24 小时制快速换算对照表 */}
      <div className="space-y-3">
        <div>
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('conversionTitle')}
          </h3>
          <p dir="auto" className="mt-1.5 text-sm text-neutral-600 break-words">
            {t('conversionIntro')}
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('col24h')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('col12h')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colIso')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colMilestone')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CLOCK_CONVERSION_ROWS.map((row) => (
                <tr
                  key={row.seconds}
                  className={row.highlight ? 'bg-primary-50/40' : undefined}
                >
                  <td className="px-2.5 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                    <span dir="ltr">{row.h24}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 font-medium tabular-nums text-primary-700 whitespace-nowrap">
                    <span dir="ltr">{row.h12}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 tabular-nums text-neutral-600 whitespace-nowrap">
                    <span dir="ltr">{row.iso}</span>
                  </td>
                  <td dir="auto" className="px-2.5 sm:px-3 py-2 text-neutral-700 break-words">
                    {t(row.labelKey)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 时间工具互链 */}
      <div className="flex flex-wrap gap-3 pt-1">
        <LocalizedLink
          href="/random-date-generator"
          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/70 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words"
        >
          {t('linkDateGenerator')}
        </LocalizedLink>
        <LocalizedLink
          href="/classroom-timer"
          className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors break-words"
        >
          {t('linkClassroomTimer')}
        </LocalizedLink>
      </div>
    </section>
  );
}
