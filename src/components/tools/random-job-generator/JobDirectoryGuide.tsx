import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  CATEGORY_BADGE_CLASSES,
  JOB_CATEGORIES,
  JOBS_PER_CATEGORY,
  TOTAL_JOBS,
  parseJobs,
  type JobBank,
  type JobCategory,
} from './jobs';

interface JobDirectoryGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 8 大职业领域概览表（每领域数量、代表职业、适用场景，支持 320px 横向容器滚动）
 * 2. 全部 160 个职业按领域分组的 <details> 服务端直出完整目录，并互链角色生成器与比划猜
 */
export async function JobDirectoryGuide({ locale }: JobDirectoryGuideProps) {
  const tGuide = await getTranslations({ locale, namespace: 'tools.jobGenerator.guide' });
  const tUi = await getTranslations({ locale, namespace: 'tools.jobGenerator.ui' });
  const tNames = await getTranslations({ locale, namespace: 'common.toolNames' });

  const allJobs = parseJobs(tUi.raw('jobs') as JobBank);
  const jobsByCategory = new Map<JobCategory, typeof allJobs>();
  for (const category of JOB_CATEGORIES) {
    jobsByCategory.set(
      category,
      allJobs.filter((job) => job.category === category)
    );
  }

  // 概览表代表职业选取：从每个领域取 4 个最具画面感的代表职业（索引 0, 2, 5, 6）
  const sampleIndices = [0, 2, 5, 6] as const;
  const separator = locale === 'zh' || locale === 'zh-Hant' || locale === 'ja' ? '、' : ', ';

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <div className="mt-8 space-y-8">
      {/* 区块 1：8 大职业领域概览表 */}
      <section aria-labelledby="job-fields-overview" className="card p-4 sm:p-6 bg-white">
        <h2
          id="job-fields-overview"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {tGuide('overviewTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {tGuide('overviewIntro', { total: TOTAL_JOBS, fields: JOB_CATEGORIES.length })}
        </p>

        <div
          className="mt-5 overflow-x-auto rounded-lg border border-neutral-200"
          tabIndex={0}
          role="region"
          aria-labelledby="job-fields-overview"
        >
          <table className="w-full min-w-[600px] text-sm text-start">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th scope="col" className={headCell}>
                  {tGuide('colField')}
                </th>
                <th scope="col" className={headCell}>
                  {tGuide('colCount')}
                </th>
                <th scope="col" className={headCell}>
                  {tGuide('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {tGuide('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {JOB_CATEGORIES.map((category) => {
                const group = jobsByCategory.get(category) ?? [];
                const examples = sampleIndices
                  .map((idx) => group[idx]?.name)
                  .filter((name): name is string => Boolean(name))
                  .join(separator);

                return (
                  <tr key={category}>
                    <th scope="row" className={`${bodyCell} text-start font-medium text-neutral-900`}>
                      <span
                        dir="auto"
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[category]}`}
                      >
                        {tUi(`categories.${category}`)}
                      </span>
                    </th>
                    <td className={`${bodyCell} tabular-nums font-medium text-neutral-900`}>
                      {group.length || JOBS_PER_CATEGORY}
                    </td>
                    <td dir="auto" className={`${bodyCell} break-words`}>
                      {examples}
                    </td>
                    <td dir="auto" className={`${bodyCell} text-neutral-600 break-words`}>
                      {tGuide(`fieldBestFor.${category}`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 区块 2：全部 160 个职业按领域分组的服务端完整目录 */}
      <section aria-labelledby="job-complete-directory" className="card p-4 sm:p-6 bg-white">
        <h2
          id="job-complete-directory"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {tGuide('directoryTitle', { total: TOTAL_JOBS })}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {tGuide('directoryIntro', { total: TOTAL_JOBS, fields: JOB_CATEGORIES.length })}
        </p>

        <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
          {JOB_CATEGORIES.map((category) => {
            const group = jobsByCategory.get(category) ?? [];
            return (
              <details key={category}>
                <summary className="cursor-pointer py-4 text-neutral-900 hover:text-primary-700">
                  <h3 className="inline text-base sm:text-lg font-semibold">
                    <span dir="auto">{tUi(`categories.${category}`)}</span>{' '}
                    <span className="font-normal text-neutral-500 tabular-nums">
                      ({group.length})
                    </span>
                  </h3>
                </summary>
                <ul className="grid gap-3 pb-6 sm:grid-cols-2">
                  {group.map((job) => (
                    <li
                      key={job.id}
                      className="rounded-lg border border-neutral-100 bg-neutral-50/70 p-3 min-w-0"
                    >
                      <p dir="auto" className="font-semibold text-neutral-900 break-words">
                        {job.name}
                      </p>
                      <p dir="auto" className="mt-1 text-xs sm:text-sm text-neutral-600 break-words">
                        {job.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>

        <p
          dir="auto"
          className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
        >
          <span>{tGuide('relatedIntro')}</span>
          <LocalizedLink href="/random-character-generator" className={linkClass}>
            {tNames('characterGenerator')}
          </LocalizedLink>
          <LocalizedLink href="/charades-generator" className={linkClass}>
            {tNames('charadesGenerator')}
          </LocalizedLink>
        </p>
      </section>
    </div>
  );
}
