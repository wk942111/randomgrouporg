import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface LeagueRuleRow {
  key: 'nba' | 'nhl' | 'mlb' | 'custom';
  teams: string;
  drawnPicks: string;
  worstOdds: string;
  highlight?: boolean;
}

const LEAGUE_RULE_ROWS: LeagueRuleRow[] = [
  { key: 'nba', teams: '14', drawnPicks: 'Top 4', worstOdds: '14.0% (×3)', highlight: true },
  { key: 'nhl', teams: '16', drawnPicks: 'Top 2', worstOdds: '18.5%' },
  { key: 'mlb', teams: '18', drawnPicks: 'Top 6', worstOdds: '16.5% (×3)' },
  { key: 'custom', teams: '2–30', drawnPicks: '1–N', worstOdds: 'Custom' },
];

const COMPARE_ROWS = ['mechanism', 'antiTanking', 'fairness', 'bestFor'] as const;

/**
 * 服务端深度参考模块（挂载到 ToolPage reference 槽位）：
 * 1. NBA / NHL / MLB 及自定义梦幻联赛选秀乐透规则核心参数对照表
 * 2. 加权乒乓球乐透 vs 完全均等随机洗牌 vs 逆战绩固定顺位选型对比
 * 3. 无放回加权抽样 + 跳幅约束校验器 + 10,000 次蒙特卡洛与 Web Crypto 零上传隐私边界
 * 4. 相关工具集群互链
 */
export async function DraftLotteryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.draftLotterySimulator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="draft-lottery-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="draft-lottery-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. NBA / NHL / MLB 及自定义梦幻联赛选秀乐透规则核心参数对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('rulesTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colLeague')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTeams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDrawnPicks')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWorstOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colJumpLimit')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {LEAGUE_RULE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`leagues.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm tabular-nums text-neutral-800">
                      {row.teams}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs sm:text-sm tabular-nums text-neutral-800">
                      {row.drawnPicks}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-semibold text-xs sm:text-sm tabular-nums text-primary-700">
                      {row.key === 'custom' ? t('leagues.custom.oddsLabel') : row.worstOdds}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`leagues.${row.key}.jumpLimit`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 加权乒乓球乐透 vs 完全均等随机洗牌 vs 逆战绩固定顺位选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWeighted')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColUniform')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColInverse')}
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
                    {t(`compareRows.${rowKey}.weighted`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.uniform`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.inverse`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法与隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            P(i | S) = bᵢ / &Sigma;ⱼ&isin;S bⱼ &nbsp;&middot;&nbsp; jump &le; 10 (NHL)
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-3">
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
            window.crypto.getRandomValues() &rarr; 10,000 local trials · 0 uploads
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/nba-draft-simulator" className={linkClass}>
          {t('linkNbaDraft')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
        <LocalizedLink href="/raffle-winner-picker" className={linkClass}>
          {t('linkRafflePicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
