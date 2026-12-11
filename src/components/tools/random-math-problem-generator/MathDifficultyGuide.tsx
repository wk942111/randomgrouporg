import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface DifficultyTierRow {
  tier: string;
  stage: string;
  range: string;
  operations: string;
  constraints: string;
  time20: string;
}

interface MathDifficultyGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 四档算术难度阶梯对照表（overflow-x-auto + text-start 适配 320px 与 RTL）
 * 2. 在线即时批改 vs 打印/导出作业单选型对比
 * 3. Web Crypto 均匀采样、整除反推算法（a = b × q）及课堂儿童本地零上传隐私边界
 * 4. 站内课堂教学工具集群互链
 */
export async function MathDifficultyGuide({ locale }: MathDifficultyGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.mathProblemGenerator.guide' });
  const tierRows = t.raw('tierRows') as DifficultyTierRow[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700 text-start';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section aria-labelledby="math-guide-heading" className="card p-4 sm:p-6 bg-white min-w-0 space-y-8">
      {/* 区块 1：四档算术难度阶梯对照表 */}
      <div className="min-w-0">
        <h2
          id="math-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>

        <div
          className="mt-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="math-guide-heading"
        >
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTier')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOps')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConstraints')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTime')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {tierRows.map((row) => (
                <tr key={row.tier}>
                  <th
                    scope="row"
                    dir="auto"
                    className={`${bodyCell} font-semibold text-neutral-900 whitespace-nowrap`}
                  >
                    {row.tier}
                  </th>
                  <td dir="auto" className={bodyCell}>
                    {row.stage}
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums font-medium text-neutral-900`}>
                    <bdi dir="ltr">{row.range}</bdi>
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.operations}
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.constraints}
                  </td>
                  <td dir="auto" className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    {row.time20}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 区块 2：在线即时批改 vs 打印/导出作业单选型对比 */}
      <div className="min-w-0 pt-6 border-t border-neutral-100">
        <h3 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0">
            <h4 dir="auto" className="font-semibold text-neutral-900 break-words">
              {t('quizModeTitle')}
            </h4>
            <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
              {t('quizModeBody')}
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0">
            <h4 dir="auto" className="font-semibold text-neutral-900 break-words">
              {t('worksheetModeTitle')}
            </h4>
            <p dir="auto" className="mt-1.5 text-sm text-neutral-600 leading-relaxed break-words">
              {t('worksheetModeBody')}
            </p>
          </div>
        </div>
      </div>

      {/* 区块 3：Web Crypto 均匀采样、整除反推算法与儿童隐私保护 */}
      <div className="min-w-0 pt-6 border-t border-neutral-100 space-y-3">
        <h3 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
          {t('algorithmPrivacyTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 leading-relaxed break-words">
          {t('algorithmBody')}
        </p>
        <p dir="auto" className="text-sm text-neutral-600 leading-relaxed break-words">
          {t('privacyBody')}
        </p>
      </div>

      {/* 区块 4：站内课堂教学工具集群互链 */}
      <p
        dir="auto"
        className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
      >
        <span>{t('relatedLinksIntro')}</span>
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumberGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
        <LocalizedLink href="/random-riddle-generator" className={linkClass}>
          {t('linkRiddleGenerator')}
        </LocalizedLink>
      </p>
    </section>
  );
}
