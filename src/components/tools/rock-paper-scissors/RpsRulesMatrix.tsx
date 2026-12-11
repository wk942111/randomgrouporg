import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  ALL_MATCHUPS,
  CLASSIC_MOVES,
  EXTENDED_MOVES,
  evaluateRound,
  getBeatsForMove,
  getLosesToForMove,
} from './rpsLogic';

/**
 * 专属服务端 GEO 信息增益模块：
 * 经典 3 手势完整胜负矩阵与精确概率、三局两胜/五局三胜 50/50 对称公平性说明、
 * 以及 5 手势（Rock-Paper-Scissors-Lizard-Spock）10 条完整克制关系速查表与站内互链。
 */
export async function RpsRulesMatrix({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.rockPaperScissors.rulesGuide' });
  const tUi = await getTranslations({ locale, namespace: 'tools.rockPaperScissors.ui' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  const outcomeBadge = (outcome: 'win' | 'lose' | 'draw') => {
    if (outcome === 'win') {
      return 'inline-block rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800';
    }
    if (outcome === 'lose') {
      return 'inline-block rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-800';
    }
    return 'inline-block rounded-full border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700';
  };

  return (
    <section
      aria-labelledby="rps-rules-matrix-heading"
      className="card mt-8 bg-white p-4 sm:p-6 min-w-0"
    >
      <h2
        id="rps-rules-matrix-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 一、经典 3 手势完整胜负克制表 & 精确概率 */}
      <div className="mt-6 space-y-4 min-w-0">
        <div className="min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('classicTitle')}
          </h3>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('classicIntro')}
          </p>
        </div>

        {/* 经典 3 手势精确概率卡 */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 min-w-0">
            <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              {t('probWinLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-emerald-950 tabular-nums">
              1/3 (33.33%)
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
            <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('probDrawLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
              1/3 (33.33%)
            </dd>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 min-w-0">
            <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-rose-800">
              {t('probLoseLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-rose-950 tabular-nums">
              1/3 (33.33%)
            </dd>
          </div>
        </dl>

        {/* 3x3 胜负矩阵 */}
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('matrixCorner')}
                </th>
                {CLASSIC_MOVES.map((colMove) => (
                  <th key={colMove} scope="col" className={headCell}>
                    {tUi(`moves.${colMove}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CLASSIC_MOVES.map((rowMove) => (
                <tr key={rowMove}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap bg-neutral-50/60"
                  >
                    {tUi(`moves.${rowMove}`)}
                  </th>
                  {CLASSIC_MOVES.map((colMove) => {
                    const evaluation = evaluateRound(rowMove, colMove);
                    return (
                      <td key={colMove} className={cell}>
                        <span className={outcomeBadge(evaluation.outcome)}>
                          {t(`cell.${evaluation.outcome}`)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Best of 3 / Best of 5 对称 50/50 公平性说明 */}
        <div className="rounded-xl border border-primary-100 bg-primary-50/60 p-4 min-w-0">
          <h4 dir="auto" className="text-sm font-semibold text-primary-950 break-words">
            {t('seriesFairnessTitle')}
          </h4>
          <p dir="auto" className="mt-1.5 text-sm leading-relaxed text-primary-900/90 break-words">
            {t('seriesFairnessBody')}
          </p>
        </div>
      </div>

      {/* 二、5 手势（Rock-Paper-Scissors-Lizard-Spock）10 条完整胜负关系速查表 */}
      <div className="mt-8 pt-6 border-t border-neutral-100 space-y-5 min-w-0">
        <div className="min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('extendedTitle')}
          </h3>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('extendedIntro')}
          </p>
        </div>

        {/* 5 手势精确概率卡 */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 min-w-0">
            <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              {t('probWinLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-emerald-950 tabular-nums">
              2/5 (40%)
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 min-w-0">
            <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
              {t('probDrawLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
              1/5 (20%)
            </dd>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 min-w-0">
            <dt dir="auto" className="text-xs font-semibold uppercase tracking-wide text-rose-800">
              {t('probLoseLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-lg font-bold text-rose-950 tabular-nums">
              2/5 (40%)
            </dd>
          </div>
        </dl>

        {/* 5 手势每个手势克制 2 种 / 被克制 2 种汇总表 */}
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMove')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBeats')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLosesTo')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {EXTENDED_MOVES.map((move) => {
                const beats = getBeatsForMove(move, 'extended')
                  .map((m) => tUi(`moves.${m}`))
                  .join(' · ');
                const losesTo = getLosesToForMove(move, 'extended')
                  .map((m) => tUi(`moves.${m}`))
                  .join(' · ');
                return (
                  <tr key={move}>
                    <th
                      scope="row"
                      className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap"
                    >
                      {tUi(`moves.${move}`)}
                    </th>
                    <td dir="auto" className={`${cell} text-emerald-800 font-medium break-words`}>
                      {beats}
                    </td>
                    <td dir="auto" className={`${cell} text-rose-800 break-words`}>
                      {losesTo}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 10 条完整胜负关系速查表 */}
        <div className="min-w-0">
          <h4 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('tenRulesTitle')}
          </h4>
          <div className="mt-2.5 overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    #
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colWinner')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colLoser')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colRule')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {ALL_MATCHUPS.map((rule, index) => (
                  <tr key={rule.key}>
                    <td className={`${cell} tabular-nums whitespace-nowrap text-neutral-500`}>
                      {index + 1}
                    </td>
                    <td className={`${cell} font-semibold text-emerald-800 whitespace-nowrap`}>
                      {tUi(`moves.${rule.winner}`)}
                    </td>
                    <td className={`${cell} text-rose-800 whitespace-nowrap`}>
                      {tUi(`moves.${rule.loser}`)}
                    </td>
                    <td dir="auto" className={`${cell} break-words`}>
                      {tUi(`rules.${rule.key}`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 站内互链：抛硬币 & 是/否转盘 */}
      <p className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
        <span dir="auto">{t('moreDecisionTools')}</span>
        <LocalizedLink href="/flip-a-coin" className={linkClass}>
          {t('linkCoinFlip')}
        </LocalizedLink>
        <LocalizedLink href="/yes-or-no-wheel" className={linkClass}>
          {t('linkYesNoWheel')}
        </LocalizedLink>
      </p>
    </section>
  );
}
