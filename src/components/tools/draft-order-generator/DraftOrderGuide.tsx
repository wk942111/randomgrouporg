import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface TenTeamRow {
  slot: number;
  linearPicks: [number, number, number];
  linearAvg: string;
  snakePicks: [number, number, number];
  snakeAvg: string;
  trrPicks: [number, number, number];
  trrAvg: string;
}

/**
 * 10 支队伍前 3 轮（共 30 个顺位）确定性数学对照表：
 * - Linear: R1 = s, R2 = 10 + s, R3 = 20 + s
 * - Snake:  R1 = s, R2 = 21 - s, R3 = 20 + s
 * - 3RR:    R1 = s, R2 = 21 - s, R3 = 31 - s
 */
const TEN_TEAM_COMPARISON: TenTeamRow[] = Array.from({ length: 10 }, (_, index) => {
  const s = index + 1;
  const linear: [number, number, number] = [s, 10 + s, 20 + s];
  const snake: [number, number, number] = [s, 21 - s, 20 + s];
  const trr: [number, number, number] = [s, 21 - s, 31 - s];
  const avg = (picks: [number, number, number]) =>
    ((picks[0] + picks[1] + picks[2]) / 3).toFixed(2);

  return {
    slot: s,
    linearPicks: linear,
    linearAvg: avg(linear),
    snakePicks: snake,
    snakeAvg: avg(snake),
    trrPicks: trr,
    trrAvg: avg(trr),
  };
});

/**
 * 选秀顺位数学模型（线性 vs 蛇形 vs 第三轮反转 3RR）、抽签机制对比与本地隐私边界
 * 纯服务端组件（GEO 深度信息增益模块）
 */
export async function DraftOrderGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.draftOrderGenerator.guide' });

  const summaryCards = [
    {
      label: t('cardLinearLabel'),
      value: t('cardLinearValue'),
      detail: t('cardLinearDetail'),
      highlight: false,
    },
    {
      label: t('cardSnakeLabel'),
      value: t('cardSnakeValue'),
      detail: t('cardSnakeDetail'),
      highlight: false,
    },
    {
      label: t('card3rrLabel'),
      value: t('card3rrValue'),
      detail: t('card3rrDetail'),
      highlight: true,
    },
  ];

  const modeRows = [
    {
      factor: t('modeRowAlgoLabel'),
      equal: t('modeRowAlgoEqual'),
      lottery: t('modeRowAlgoLottery'),
    },
    {
      factor: t('modeRowOddsLabel'),
      equal: t('modeRowOddsEqual'),
      lottery: t('modeRowOddsLottery'),
    },
    {
      factor: t('modeRowUseLabel'),
      equal: t('modeRowUseEqual'),
      lottery: t('modeRowUseLottery'),
    },
    {
      factor: t('modeRowFairnessLabel'),
      equal: t('modeRowFairnessEqual'),
      lottery: t('modeRowFairnessLottery'),
    },
  ];

  return (
    <section
      aria-labelledby="draft-order-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      {/* 1. 选秀规则概览与前 3 轮均值核心指标 */}
      <div className="min-w-0">
        <h2
          id="draft-order-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className={`min-w-0 rounded-lg border px-4 py-3 ${
                card.highlight
                  ? 'border-primary-200 bg-primary-50/60'
                  : 'border-neutral-200 bg-neutral-50'
              }`}
            >
              <p
                dir="auto"
                className={`text-xs font-semibold break-words ${
                  card.highlight ? 'text-primary-700' : 'text-neutral-600'
                }`}
              >
                {card.label}
              </p>
              <p
                dir="ltr"
                className="mt-1 text-base sm:text-lg font-bold tabular-nums text-neutral-900 break-words"
              >
                {card.value}
              </p>
              <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                {card.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. 10 支队伍前 3 轮精确数学对比表 */}
      <div className="min-w-0">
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
                  {t('colSlot')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colLinearPicks')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colLinearAvg')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colSnakePicks')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('colSnakeAvg')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-primary-700 whitespace-nowrap"
                >
                  {t('col3rrPicks')}
                </th>
                <th
                  scope="col"
                  className="px-2.5 sm:px-3 py-2 text-start font-semibold text-primary-700 whitespace-nowrap"
                >
                  {t('col3rrAvg')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TEN_TEAM_COMPARISON.map((row) => {
                const isEdge = row.slot === 1 || row.slot === 10;
                return (
                  <tr key={row.slot} className={isEdge ? 'bg-primary-50/40' : undefined}>
                    <td className="px-2.5 sm:px-3 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                      <span dir="ltr">#{row.slot}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{row.linearPicks.join(', ')}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{row.linearAvg}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{row.snakePicks.join(', ')}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums whitespace-nowrap">
                      <span dir="ltr">{row.snakeAvg}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums font-medium text-neutral-900 whitespace-nowrap">
                      <span dir="ltr">{row.trrPicks.join(', ')}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2 tabular-nums font-semibold text-primary-700 whitespace-nowrap">
                      <span dir="ltr">{row.trrAvg}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p dir="auto" className="mt-2.5 text-xs sm:text-sm text-neutral-500 break-words">
          {t('tableCaption')}
        </p>
      </div>

      {/* 3. 等权抽签 vs 乐透加权抽签对比表 */}
      <div className="min-w-0 space-y-3">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>

        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full text-sm text-neutral-700">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th
                  scope="col"
                  className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('modeColFactor')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                >
                  {t('modeColEqual')}
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-start font-semibold text-primary-700 whitespace-nowrap"
                >
                  {t('modeColLottery')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {modeRows.map((row) => (
                <tr key={row.factor}>
                  <td dir="auto" className="px-3 py-2.5 font-medium text-neutral-900 break-words">
                    {row.factor}
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 break-words">
                    {row.equal}
                  </td>
                  <td dir="auto" className="px-3 py-2.5 text-neutral-700 break-words">
                    {row.lottery}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. 算法透明度与零上传隐私边界 */}
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-1.5">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
          {t('privacyTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 leading-relaxed break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 5. 联赛集群工具互链 */}
      <div className="min-w-0 space-y-2.5">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
          {t('clusterTitle')}
        </h3>
        <div className="flex flex-wrap gap-2.5">
          <LocalizedLink
            href="/round-robin-generator"
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/70 px-3.5 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words"
          >
            {t('linkRoundRobin')}
          </LocalizedLink>
          <LocalizedLink
            href="/bracket-generator"
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/70 px-3.5 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words"
          >
            {t('linkBracket')}
          </LocalizedLink>
          <LocalizedLink
            href="/weighted-random-picker"
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50/70 px-3.5 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words"
          >
            {t('linkWeighted')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}
