import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const SCENARIO_ROWS = [
  { key: 'remote', count: '1–2', duration: '2–4 min' },
  { key: 'standup', count: '1', duration: '1–2 min', highlight: true },
  { key: 'teamBuilding', count: '3–5', duration: '8–15 min' },
  { key: 'leadership', count: '1–2', duration: '4–6 min' },
  { key: 'officeHumor', count: '2–3', duration: '3–5 min' },
] as const;

const COMPARE_ROWS = ['barrier', 'structure', 'introvert', 'pacing'] as const;

/**
 * Server-rendered GEO & reference guide module:
 * 1) 5-scenario workplace meeting duration & SFW safety boundary table
 * 2) Binary Would-You-Rather vs. Open-Ended Icebreakers comparison table
 * 3) Curated 185-prompt SFW deck, Web Crypto CSPRNG non-repeating queue & zero-upload privacy boundary
 * 4) Topical cluster internal links
 */
export async function WouldYouRatherWorkGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.wouldYouRatherWork.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="wyr-work-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="wyr-work-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5 Workplace Meeting Scenarios Reference Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scenarioTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRecommendedCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDuration')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSafetyBoundary')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormatTip')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCENARIO_ROWS.map((row) => (
                <tr key={row.key} className={'highlight' in row && row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scenarios.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold text-neutral-800 tabular-nums">
                      {row.count}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="inline-block text-xs font-medium text-neutral-700 tabular-nums">
                      {row.duration}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenarios.${row.key}.safety`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenarios.${row.key}.format`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Binary Dilemmas vs Open-Ended Icebreakers Selection Comparison */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWyr')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColOpen')}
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
                    {t(`compareRows.${rowKey}.wyr`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.open`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Facilitation Playbook & Web Crypto Local Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('facilitationTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('facilitationBody')}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates (185 SFW, local memory only)
          </p>
        </div>
      </div>

      {/* 4. Topical Cluster Internal Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/would-you-rather-questions" className={linkClass}>
          {t('linkWouldYouRather')}
        </LocalizedLink>
        <LocalizedLink href="/icebreaker-questions" className={linkClass}>
          {t('linkIcebreakers')}
        </LocalizedLink>
        <LocalizedLink href="/random-question-generator" className={linkClass}>
          {t('linkQuestionGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
