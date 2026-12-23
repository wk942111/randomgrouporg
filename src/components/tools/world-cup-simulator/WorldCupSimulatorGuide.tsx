import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface StageRow {
  key: 'potDraw' | 'groupStage' | 'roundOf32' | 'r16Qf' | 'semifinals' | 'finals';
  teams: string;
  matches: string;
  highlight?: boolean;
}

const STAGE_ROWS: StageRow[] = [
  { key: 'potDraw', teams: '48', matches: '0', highlight: true },
  { key: 'groupStage', teams: '48', matches: '72' },
  { key: 'roundOf32', teams: '32', matches: '16', highlight: true },
  { key: 'r16Qf', teams: '16 → 8', matches: '12' },
  { key: 'semifinals', teams: '4', matches: '2' },
  { key: 'finals', teams: '4', matches: '2' },
];

const FORMAT_COMPARE_ROWS = [
  'qualificationRate',
  'thirdPlaceRule',
  'upsetVariance',
  'matchLoad',
] as const;

/**
 * 服务端深度参考模块：
 * 48 队 12 组国际足球杯赛抽签分档约束与赛制阶段对照表、
 * 32 队 8 组 vs 48 队 12 组（含 8 支最佳第三名）概率分布与冷门方差对比、
 * Web Crypto 回溯求解器与 Elo 泊松蒙特卡洛零上传边界及集群互链。
 */
export async function WorldCupSimulatorGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.worldCupSimulator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="world-cup-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="world-cup-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 48 队 12 组抽签分档约束与赛制阶段对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('stageTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTeams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMatches')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRule')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConstraint')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STAGE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`stages.${row.key}.name`)}
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-xs text-neutral-800 tabular-nums">
                    {row.teams}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-xs text-neutral-800 tabular-nums">
                    {row.matches}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`stages.${row.key}.rule`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`stages.${row.key}.constraint`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 32 队 8 组 vs 48 队 12 组（含 8 支最佳第三名）赛制选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('formatCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareCol32')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareCol48')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.format32`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.format48`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法模型与 Web Crypto 浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            λ_home = 1.32 &middot; exp((Elo_A &minus; Elo_B) / 650)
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
            crypto.getRandomValues() + Backtracking CSP &rarr; 100% Local
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracketGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/double-elimination-bracket-generator" className={linkClass}>
          {t('linkDoubleElimination')}
        </LocalizedLink>
        <LocalizedLink href="/random-soccer-team-generator" className={linkClass}>
          {t('linkSoccerTeamGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobinGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
