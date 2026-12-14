import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

/**
 * Pure async Server Component providing deep GEO reference content for the
 * Random Chess Opening Generator:
 * 1. Complete ECO Classification System (Volumes A–E) reference table
 * 2. Training Mode Selection Comparison (Random Standard Openings vs Chess960 vs Fixed Repertoire)
 * 3. Web Crypto uniform sampling + local SAN-to-FEN replay zero-upload privacy boundary
 * 4. Cluster internal links via LocalizedLink
 */
export async function RandomChessOpeningGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomChessOpeningGenerator.guide' });

  const ecoRows = [
    {
      range: 'A00–A99',
      category: t('ecoRowACat'),
      moves: t('ecoRowAMoves'),
      style: t('ecoRowAStyle'),
    },
    {
      range: 'B00–B99',
      category: t('ecoRowBCat'),
      moves: t('ecoRowBMoves'),
      style: t('ecoRowBStyle'),
    },
    {
      range: 'C00–C99',
      category: t('ecoRowCCat'),
      moves: t('ecoRowCMoves'),
      style: t('ecoRowCStyle'),
    },
    {
      range: 'D00–D99',
      category: t('ecoRowDCat'),
      moves: t('ecoRowDMoves'),
      style: t('ecoRowDStyle'),
    },
    {
      range: 'E00–E99',
      category: t('ecoRowECat'),
      moves: t('ecoRowEMoves'),
      style: t('ecoRowEStyle'),
    },
  ];

  const comparisonRows = [
    {
      metric: t('compRowSetupLabel'),
      randomOpening: t('compRowSetupRandom'),
      chess960: t('compRowSetup960'),
      fixedRep: t('compRowSetupFixed'),
    },
    {
      metric: t('compRowSkillLabel'),
      randomOpening: t('compRowSkillRandom'),
      chess960: t('compRowSkill960'),
      fixedRep: t('compRowSkillFixed'),
    },
    {
      metric: t('compRowTheoryLabel'),
      randomOpening: t('compRowTheoryRandom'),
      chess960: t('compRowTheory960'),
      fixedRep: t('compRowTheoryFixed'),
    },
    {
      metric: t('compRowBestForLabel'),
      randomOpening: t('compRowBestForRandom'),
      chess960: t('compRowBestFor960'),
      fixedRep: t('compRowBestForFixed'),
    },
  ];

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="chess-opening-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      {/* Heading & intro */}
      <div className="min-w-0">
        <h2
          id="chess-opening-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. ECO Classification A–E Reference Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('ecoTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('ecoColRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ecoColCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ecoColMoves')}
                </th>
                <th scope="col" className={headCell}>
                  {t('ecoColStyle')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ecoRows.map((row) => (
                <tr key={row.range}>
                  <td className={`${bodyCell} font-mono font-bold tabular-nums text-primary-700 whitespace-nowrap`}>
                    <span dir="ltr">{row.range}</span>
                  </td>
                  <td dir="auto" className={`${bodyCell} font-medium text-neutral-900 break-words`}>
                    {row.category}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.moves}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.style}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Training Mode Selection Comparison */}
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
                  {t('compColRandom')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compCol960')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compColFixed')}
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
                    {row.randomOpening}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.chess960}
                  </td>
                  <td dir="auto" className={`${bodyCell} break-words`}>
                    {row.fixedRep}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto sampling & local SAN-to-FEN replay privacy boundary */}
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
        <LocalizedLink href="/chess960-generator" className={linkClass}>
          {t('linkChess960')}
        </LocalizedLink>
        <LocalizedLink href="/swiss-tournament-generator" className={linkClass}>
          {t('linkSwissTournament')}
        </LocalizedLink>
        <LocalizedLink href="/double-elimination-bracket-generator" className={linkClass}>
          {t('linkDoubleElim')}
        </LocalizedLink>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobin')}
        </LocalizedLink>
      </p>
    </section>
  );
}
