import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import type { NflPosition, NflSide } from '@/utils/nflPlayers';

interface PositionRowMeta {
  code: NflPosition;
  side: NflSide;
  starters: string;
}

const POSITION_ROWS: readonly PositionRowMeta[] = [
  { code: 'QB', side: 'offense', starters: '1' },
  { code: 'RB', side: 'offense', starters: '1–2' },
  { code: 'WR', side: 'offense', starters: '2–3' },
  { code: 'TE', side: 'offense', starters: '1–2' },
  { code: 'OL', side: 'offense', starters: '5' },
  { code: 'DL', side: 'defense', starters: '3–4' },
  { code: 'LB', side: 'defense', starters: '3–4' },
  { code: 'DB', side: 'defense', starters: '4–5' },
];

const COMPARE_ROWS = ['sampling', 'legality', 'replayability', 'bestFor'] as const;

/**
 * Server-rendered GEO depth reference module for Random NFL Player Generator:
 * - Semantic HTML table of NFL Offense & Defense core positions, starter counts & tactical duties
 * - Mode comparison table: Position-Balanced 11-Starter Lineup vs Full-Pool Free Draw vs Blind Rank 1–10
 * - Offline structured index + Web Crypto Fisher-Yates & zero-upload privacy boundary
 * - Related cluster links via LocalizedLink
 */
export async function NflPlayerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.randomNflPlayerGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="nfl-player-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="nfl-player-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. NFL Offense & Defense Position Duties and Standard Starter Count Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('positionTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colAbbr')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFullName')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUnit')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStarters')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDuty')}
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
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {row.side === 'offense' ? t('unitOffense') : t('unitDefense')}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="text-xs font-mono font-semibold text-neutral-800 tabular-nums">
                      {row.starters}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`positions.${row.code}.duty`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Position-Balanced Lineup vs Full-Pool Random Draw Comparison */}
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
                  {t('compareColBalanced')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFullPool')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBlindRank')}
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
                    {t(`compareRows.${rowKey}.balanced`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fullPool`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.blindRank`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Algorithm & Zero-Upload Privacy Boundary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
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
        <LocalizedLink href="/random-nfl-team-generator" className={linkClass}>
          {t('linkNflTeam')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-football-team-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
        <LocalizedLink href="/random-lineup-generator" className={linkClass}>
          {t('linkLineup')}
        </LocalizedLink>
      </div>
    </section>
  );
}
