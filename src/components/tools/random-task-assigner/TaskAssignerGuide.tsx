import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface BalanceRow {
  key: 'p4t4' | 'p4t6' | 'p5t3' | 'p6t4' | 'p3t10' | 'p8t12';
  pair: string;
  loadRange: string;
  equalCycle: string;
  fullCycle: string;
  highlight?: boolean;
}

const BALANCE_ROWS: BalanceRow[] = [
  { key: 'p4t4', pair: 'P = 4, T = 4', loadRange: '1 – 1', equalCycle: '1 (lcm 4)', fullCycle: '4' },
  { key: 'p4t6', pair: 'P = 4, T = 6', loadRange: '1 – 2', equalCycle: '2 (lcm 12)', fullCycle: '4', highlight: true },
  { key: 'p5t3', pair: 'P = 5, T = 3', loadRange: '0 – 1', equalCycle: '5 (lcm 15)', fullCycle: '5' },
  { key: 'p6t4', pair: 'P = 6, T = 4', loadRange: '0 – 1', equalCycle: '3 (lcm 12)', fullCycle: '6', highlight: true },
  { key: 'p3t10', pair: 'P = 3, T = 10', loadRange: '3 – 4', equalCycle: '3 (lcm 30)', fullCycle: '3' },
  { key: 'p8t12', pair: 'P = 8, T = 12', loadRange: '1 – 2', equalCycle: '2 (lcm 24)', fullCycle: '8' },
];

const COMPARE_ROWS = ['fairness', 'repeats', 'multiPeriod', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 典型 (P, T) 负载与完整轮换周期数学表、均衡分配器 vs 家务转盘 vs 独立抽签选型对比、
 * Web Crypto Fisher–Yates + 轮询均衡算法与零上传隐私边界及集群互链。
 */
export async function TaskAssignerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.taskAssigner.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="task-assigner-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="task-assigner-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 典型人数 P 与任务数 T 的确定性负载与轮换周期表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('mathTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSetup')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMinMax')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRemainder')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEqualCycle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFullCycle')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BALANCE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.pair}
                    </code>
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                  >
                    {row.loadRange}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.remainder`)}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.equalCycle}
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                  >
                    {row.fullCycle}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 均衡任务分配器 vs 转盘随机 vs 纯独立抽签选型对比 */}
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
                  {t('compareColAssigner')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWheel')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColIndependent')}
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
                  <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                    {t(`compareRows.${rowKey}.assigner`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.wheel`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.independent`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法保证与 100% 浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            min = &lfloor;T / P&rfloor;, max = &lceil;T / P&rceil;, max &minus; min &le; 1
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
            cycle_equal = P / gcd(P, T) &middot; cycle_full = P
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/chore-wheel" className={linkClass}>
          {t('linkChoreWheel')}
        </LocalizedLink>
        <LocalizedLink href="/random-team-generator" className={linkClass}>
          {t('linkTeamGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-pair-generator" className={linkClass}>
          {t('linkPairGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/seating-chart-generator" className={linkClass}>
          {t('linkSeatingChart')}
        </LocalizedLink>
      </div>
    </section>
  );
}
