import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const MODE_ROWS = ['fairness', 'doubleShift', 'biasResistance', 'bestFor'] as const;
const TOOL_ROWS = ['structure', 'staffing', 'conflictGuard', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1) 排班模式对照表（均衡轮排 vs 纯随机抽签 vs 固定轮转）
 * 2) 相近工具选型对比（随机排班表 vs 随机任务分配 vs 家务转盘）
 * 3) Web Crypto Fisher-Yates + 最小负载优先算法说明与 100% 浏览器本地零上传隐私边界
 * 4) 相关工具集群互链（>= 2 条 LocalizedLink）
 */
export async function RandomShiftSchedulerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomShiftScheduler.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="shift-scheduler-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="shift-scheduler-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 排班模式对照表：均衡轮排 vs 纯随机抽签 vs 固定轮转 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modesTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modesTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modesColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modesColBalanced')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modesColPureRandom')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modesColFixed')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                    {t(`modeRows.${rowKey}.balanced`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.pureRandom`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.fixed`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 相近工具选型对比：随机排班表 vs 随机任务分配 vs 家务转盘 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareToolsTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareToolsIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColScheduler')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColAssigner')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWheel')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TOOL_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`toolRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                    {t(`toolRows.${rowKey}.scheduler`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`toolRows.${rowKey}.assigner`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`toolRows.${rowKey}.wheel`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法与 100% 浏览器本地零上传隐私边界 */}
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
            S = D &times; &Sigma;n_k &middot; target = &lfloor;S / P&rfloor;..&lceil;S / P&rceil;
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
            crypto.getRandomValues() &middot; 0 KB uploaded
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-task-assigner" className={linkClass}>
          {t('linkTaskAssigner')}
        </LocalizedLink>
        <LocalizedLink href="/chore-wheel" className={linkClass}>
          {t('linkChoreWheel')}
        </LocalizedLink>
        <LocalizedLink href="/random-team-generator" className={linkClass}>
          {t('linkTeamGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/round-robin-generator" className={linkClass}>
          {t('linkRoundRobin')}
        </LocalizedLink>
      </div>
    </section>
  );
}
