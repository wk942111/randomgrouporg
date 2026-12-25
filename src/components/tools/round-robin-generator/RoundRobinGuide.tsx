import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getRoundRobinMath } from './roundRobin';

/** 3–16 支队伍循环赛完整速查数据 */
const REFERENCE_ROWS = Array.from({ length: 14 }, (_, index) => getRoundRobinMath(index + 3));

/**
 * 循环赛数学公式、3–16 队速查表与赛制对比（服务端直出 GEO 信息增益模块）
 */
export async function RoundRobinGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.roundRobinGenerator.guide' });

  const formulaCards = [
    {
      label: t('formulaSingleLabel'),
      formula: t('formulaSingleValue'),
      detail: t('formulaSingleDetail'),
      highlight: true,
      dir: 'ltr' as const,
    },
    {
      label: t('formulaDoubleLabel'),
      formula: t('formulaDoubleValue'),
      detail: t('formulaDoubleDetail'),
      highlight: false,
      dir: 'ltr' as const,
    },
    {
      label: t('formulaEvenLabel'),
      formula: t('formulaEvenValue'),
      detail: t('formulaEvenDetail'),
      highlight: false,
      dir: 'auto' as const,
    },
    {
      label: t('formulaOddLabel'),
      formula: t('formulaOddValue'),
      detail: t('formulaOddDetail'),
      highlight: false,
      dir: 'auto' as const,
    },
  ];

  const comparisonRows = [
    {
      metric: t('compareRowGamesLabel'),
      roundRobin: t('compareRowGamesRR'),
      bracket: t('compareRowGamesBracket'),
    },
    {
      metric: t('compareRowGuaranteeLabel'),
      roundRobin: t('compareRowGuaranteeRR'),
      bracket: t('compareRowGuaranteeBracket'),
    },
    {
      metric: t('compareRowBestForLabel'),
      roundRobin: t('compareRowBestForRR'),
      bracket: t('compareRowBestForBracket'),
    },
  ];

  return (
    <section
      aria-labelledby="round-robin-guide-heading"
      className="card p-4 sm:p-6 bg-white mt-8 space-y-8"
    >
      {/* 标题与公式卡片 */}
      <div>
        <h2
          id="round-robin-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {formulaCards.map((card) => (
            <div
              key={card.label}
              className={`min-w-0 rounded-lg border px-4 py-3 ${
                card.highlight
                  ? 'border-primary-100 bg-primary-50/60'
                  : 'border-neutral-200 bg-neutral-50'
              }`}
            >
              <p
                dir="auto"
                className={`text-xs font-medium break-words ${
                  card.highlight ? 'text-primary-700' : 'text-neutral-600'
                }`}
              >
                {card.label}
              </p>
              <p
                dir={card.dir}
                className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-neutral-900 break-words"
              >
                {card.formula}
              </p>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {card.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3–16 队完整速查表 */}
      <div>
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="mt-3 overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colTeams')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colMatchesPerRound')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colSingleRounds')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colSingleMatches')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colDoubleMatches')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colHasBye')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {REFERENCE_ROWS.map((row) => (
                <tr key={row.teams} className={row.teams === 8 ? 'bg-primary-50/40' : undefined}>
                  <td className="px-2.5 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                    <span dir="ltr">{row.teams}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.matchesPerRound}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.singleRounds}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 tabular-nums font-medium text-neutral-900 whitespace-nowrap">
                    <span dir="ltr">{row.singleMatches}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                    <span dir="ltr">{row.doubleMatches}</span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2 whitespace-nowrap">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.hasBye
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {row.hasBye ? t('yes') : t('no')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 循环赛 vs 单败淘汰赛对比 + 站内链接 */}
      <div className="space-y-3">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>

        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('compareColMetric')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-start font-semibold text-primary-700 whitespace-nowrap"
                >
                  {t('compareColRoundRobin')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('compareColBracket')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {comparisonRows.map((row) => (
                <tr key={row.metric}>
                  <td dir="auto" className="px-3 py-2.5 font-medium text-neutral-900 break-words">
                    {row.metric}
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 break-words">
                    {row.roundRobin}
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 break-words">
                    {row.bracket}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pt-1 flex flex-wrap gap-3">
          <LocalizedLink
            href="/bracket-generator"
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/70 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words"
          >
            {t('bracketLinkText')}
          </LocalizedLink>
          <LocalizedLink
            href="/random-team-generator"
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors break-words"
          >
            {t('teamLinkText')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}
