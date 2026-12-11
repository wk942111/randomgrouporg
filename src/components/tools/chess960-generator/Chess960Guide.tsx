import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getChess960Position } from './scharnagl';

const BENCHMARK_IDS = [0, 518, 959] as const;

/**
 * Pure async Server Component providing deep GEO reference content for Chess960:
 * 1. Deterministic combinatorial proof table (4 × 4 × 6 × 10 × 1 = 960)
 * 2. Official Scharnagl benchmark checkpoints (#0, #518, #959)
 * 3. Chess960 vs Standard Chess (SP #518) opening & castling comparison table
 * 4. Scharnagl bijection & Web Crypto randomInt(0, 960) zero-upload privacy boundary
 * 5. Cluster internal links via LocalizedLink
 */
export async function Chess960Guide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.chess960Generator.guide' });

  const combinatorialRows = [
    {
      step: '1',
      piece: t('combStep1Piece'),
      constraint: t('combStep1Rule'),
      ways: '4',
      cumulative: '4',
    },
    {
      step: '2',
      piece: t('combStep2Piece'),
      constraint: t('combStep2Rule'),
      ways: '4',
      cumulative: '16',
    },
    {
      step: '3',
      piece: t('combStep3Piece'),
      constraint: t('combStep3Rule'),
      ways: '6',
      cumulative: '96',
    },
    {
      step: '4',
      piece: t('combStep4Piece'),
      constraint: t('combStep4Rule'),
      ways: 'C(5,2) = 10',
      cumulative: '960',
    },
    {
      step: '5',
      piece: t('combStep5Piece'),
      constraint: t('combStep5Rule'),
      ways: '1',
      cumulative: '960',
    },
  ];

  const benchmarkPositions = BENCHMARK_IDS.map((id) => ({
    pos: getChess960Position(id),
    note:
      id === 0
        ? t('benchNote0')
        : id === 518
          ? t('benchNote518')
          : t('benchNote959'),
  }));

  const comparisonRows = [
    {
      metric: t('compRowPositionsLabel'),
      chess960: t('compRowPositions960'),
      standard: t('compRowPositionsStd'),
    },
    {
      metric: t('compRowTheoryLabel'),
      chess960: t('compRowTheory960'),
      standard: t('compRowTheoryStd'),
    },
    {
      metric: t('compRowCastlingLabel'),
      chess960: t('compRowCastling960'),
      standard: t('compRowCastlingStd'),
    },
    {
      metric: t('compRowBestForLabel'),
      chess960: t('compRowBestFor960'),
      standard: t('compRowBestForStd'),
    },
  ];

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="chess960-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      {/* Heading & intro */}
      <div className="min-w-0">
        <h2
          id="chess960-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Combinatorial derivation table: 4 x 4 x 6 x 10 x 1 = 960 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('combTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  #
                </th>
                <th scope="col" className={headCell}>
                  {t('combColPiece')}
                </th>
                <th scope="col" className={headCell}>
                  {t('combColRule')}
                </th>
                <th scope="col" className={headCell}>
                  {t('combColWays')}
                </th>
                <th scope="col" className={headCell}>
                  {t('combColTotal')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {combinatorialRows.map((row) => (
                <tr key={row.step}>
                  <td className={`${bodyCell} font-semibold tabular-nums text-neutral-500 whitespace-nowrap`}>
                    <span dir="ltr">{row.step}</span>
                  </td>
                  <td dir="auto" className={`${bodyCell} font-medium text-neutral-900 break-words`}>
                    {row.piece}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.constraint}
                  </td>
                  <td className={`${bodyCell} font-mono font-semibold tabular-nums text-primary-700 whitespace-nowrap`}>
                    <span dir="ltr">{row.ways}</span>
                  </td>
                  <td className={`${bodyCell} font-mono font-semibold tabular-nums text-neutral-900 whitespace-nowrap`}>
                    <span dir="ltr">{row.cumulative}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Official Scharnagl benchmark checkpoints (#0, #518, #959) */}
        <div className="pt-2 space-y-2.5 min-w-0">
          <h4 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('benchTitle')}
          </h4>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {t('benchColSp')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('benchColRank')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('benchColCastling')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('benchColNote')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {benchmarkPositions.map(({ pos, note }) => (
                  <tr key={pos.id} className={pos.isStandard ? 'bg-primary-50/40' : undefined}>
                    <td className={`${bodyCell} font-mono font-bold tabular-nums text-neutral-900 whitespace-nowrap`}>
                      <span dir="ltr">#{pos.id}</span>
                    </td>
                    <td className={`${bodyCell} font-mono font-semibold tracking-wider text-neutral-900 whitespace-nowrap`}>
                      <span dir="ltr">{pos.backRank}</span>
                    </td>
                    <td className={`${bodyCell} font-mono text-neutral-700 whitespace-nowrap`}>
                      <span dir="ltr">{pos.castlingShredder}</span>
                    </td>
                    <td dir="auto" className={`${bodyCell} break-words`}>
                      {note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 2. Chess960 vs Standard Chess (SP #518) comparison */}
      <div className="space-y-3 pt-4 border-t border-neutral-100 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compColMetric')}
                </th>
                <th scope="col" className={`${headCell} text-primary-700`}>
                  {t('compCol960')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compColStd')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {comparisonRows.map((row) => (
                <tr key={row.metric}>
                  <td dir="auto" className={`${bodyCell} font-medium text-neutral-900 break-words`}>
                    {row.metric}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.chess960}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.standard}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Scharnagl bijection & Web Crypto local privacy boundary */}
      <div className="rounded-xl border border-primary-100 bg-primary-50/60 p-4 min-w-0">
        <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
          {t('algorithmTitle')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm leading-relaxed text-primary-900/90 break-words">
          {t('algorithmBody')}
        </p>
      </div>

      {/* 4. Cluster internal links */}
      <p className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
        <span dir="auto">{t('moreToolsPrompt')}</span>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobin')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
      </p>
    </section>
  );
}
