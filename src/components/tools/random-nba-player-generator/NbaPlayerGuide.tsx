import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import type { NbaPosition } from '@/utils/nbaPlayers';

interface PositionRowMeta {
  code: NbaPosition;
  heightRange: string;
}

const POSITION_ROWS: readonly PositionRowMeta[] = [
  { code: 'PG', heightRange: '6\'0"–6\'7" (183–201 cm)' },
  { code: 'SG', heightRange: '6\'2"–6\'8" (188–203 cm)' },
  { code: 'SF', heightRange: '6\'6"–6\'11" (198–211 cm)' },
  { code: 'PF', heightRange: '6\'6"–7\'0" (198–213 cm)' },
  { code: 'C', heightRange: '6\'9"–7\'6" (206–229 cm)' },
];

const COMPARE_ROWS = ['sampling', 'balance', 'bestFor'] as const;

/**
 * Server-rendered GEO depth reference module:
 * - NBA 5-position roles & random roster reference table (PG/SG/SF/PF/C)
 * - Mode comparison: Open-Position Free Draw vs Position-Locked Starting 5 vs Mystery Quiz
 * - Offline dataset scope + Web Crypto Fisher-Yates & zero-upload privacy boundary
 * - Related cluster links via LocalizedLink
 */
export async function NbaPlayerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.randomNbaPlayerGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="nba-player-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="nba-player-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. NBA Five-Position Roles & Random Roster Reference Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('positionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPosCode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPosName')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTacticalRole')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHeightRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colChallengeUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {POSITION_ROWS.map((row) => (
                <tr key={row.code}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-bold text-primary-700 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono text-primary-800"
                    >
                      {row.code}
                    </code>
                  </th>
                  <td dir="auto" className={`${cell} font-semibold text-neutral-900 text-start`}>
                    {t(`positions.${row.code}.name`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`positions.${row.code}.role`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="text-xs font-mono text-neutral-700 tabular-nums">
                      {row.heightRange}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`positions.${row.code}.challenge`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Open-Position Free Draw vs Position-Locked Starting 5 Comparison */}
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
                  {t('compareColFreeDraw')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStarting5')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColQuiz')}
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
                    {t(`compareRows.${rowKey}.freeDraw`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.starting5`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.quiz`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Stratified Sampling & Web Crypto Zero-Upload Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('poolTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('poolBody')}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. Related Cluster Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-nba-team-generator" className={linkClass}>
          {t('linkNbaTeam')}
        </LocalizedLink>
        <LocalizedLink href="/random-lineup-generator" className={linkClass}>
          {t('linkLineup')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
      </div>
    </section>
  );
}
