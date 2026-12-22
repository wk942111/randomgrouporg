import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TWO_TRUTHS_SCENARIOS } from '@/utils/twoTruthsData';

const MODE_COMPARE_ROWS = ['flow', 'icebreak', 'fairness', 'bestFor'] as const;

/**
 * Server-rendered reference guide for Two Truths and a Lie:
 * 1) 4-scenario safe topic boundaries & pacing table
 * 2) Live spoken screen-share vs. remote anonymous hash-link comparison
 * 3) Web Crypto 3! = 6 uniform permutation & privateHash zero-upload privacy boundary
 * 4) Related party & icebreaker cluster links
 */
export async function TwoTruthsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.twoTruthsAndALie.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="two-truths-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="two-truths-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4-Scenario Safe Topic Boundaries & Pacing Guide */}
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
                  {t('colThemes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAvoid')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRoundTime')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGroupSize')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TWO_TRUTHS_SCENARIOS.map((scenario, idx) => (
                <tr key={scenario} className={idx === 0 ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scenarios.${scenario}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenarios.${scenario}.themes`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scenarios.${scenario}.avoid`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="auto"
                      className="inline-block rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-800"
                    >
                      {t(`scenarios.${scenario}.roundTime`)}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="auto"
                      className="inline-block rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-800"
                    >
                      {t(`scenarios.${scenario}.groupSize`)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Live Projection Mode vs. Remote Anonymous Link Mode */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modeColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColLive')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColRemote')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.live`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.remote`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Cryptographic 3! = 6 Shuffle & Private Hash Zero-Upload Boundary */}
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
            P(&pi;) = 1 / 3! = 1 / 6 &approx; 16.67%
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
            #ttal=&lt;len36&gt;.&lt;base64url&gt; &rarr; 0 server uploads
          </p>
        </div>
      </div>

      {/* 4. Related Icebreaker & Party Game Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/icebreaker-questions" className={linkClass}>
          {t('linkIcebreaker')}
        </LocalizedLink>
        <LocalizedLink href="/never-have-i-ever-questions" className={linkClass}>
          {t('linkNeverHaveIEver')}
        </LocalizedLink>
        <LocalizedLink href="/would-you-rather-questions" className={linkClass}>
          {t('linkWouldYouRather')}
        </LocalizedLink>
        <LocalizedLink href="/paranoia-questions" className={linkClass}>
          {t('linkParanoia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
