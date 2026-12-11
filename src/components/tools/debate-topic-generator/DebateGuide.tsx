import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { DEBATE_CATEGORIES, type DebateBank, type DebateLevel } from './debates';

interface DebateFormatRow {
  format: string;
  stages: string;
  duration: string;
  groupSize: string;
}

interface DebateGuideProps {
  locale: string;
}

const LEVEL_BADGE_CLASS: Record<DebateLevel, string> = {
  beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  intermediate: 'bg-sky-50 text-sky-700 border-sky-200',
  advanced: 'bg-violet-50 text-violet-700 border-violet-200',
};

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 常见课堂/社团辩论赛制时间分配对照表（带 overflow-x-auto 适配 320px）
 * 2. 互链 /random-topic-generator 与 /classroom-timer
 * 3. 全部 60 条精选辩题按 5 大主题折叠目录（<details>），保持页面清爽同时确保完整收录与 AI 可读性
 */
export async function DebateGuide({ locale }: DebateGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.debateTopicGenerator' });
  const bank = t.raw('ui.topics') as DebateBank;
  const formats = t.raw('guide.formats') as DebateFormatRow[];
  const total = DEBATE_CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <div className="mt-8 space-y-8">
      {/* 赛制时间分配对照表 */}
      <section aria-labelledby="debate-formats-heading" className="card p-5 sm:p-6 bg-white">
        <h2
          id="debate-formats-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
        >
          {t('guide.formatsTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed">
          {t('guide.formatsIntro')}
        </p>

        <div className="mt-4 overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[540px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.format')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start">
                  {t('guide.tableHeaders.stages')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start whitespace-nowrap">
                  {t('guide.tableHeaders.duration')}
                </th>
                <th scope="col" className="py-2.5 px-3 font-semibold text-start whitespace-nowrap">
                  {t('guide.tableHeaders.groupSize')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-neutral-700">
              {formats.map((row) => (
                <tr key={row.format} className="align-top hover:bg-neutral-50/70">
                  <th
                    scope="row"
                    dir="auto"
                    className="py-3 px-3 font-semibold text-neutral-900 text-start"
                  >
                    {row.format}
                  </th>
                  <td dir="auto" className="py-3 px-3 leading-relaxed">
                    {row.stages}
                  </td>
                  <td dir="auto" className="py-3 px-3 whitespace-nowrap font-medium text-neutral-900">
                    {row.duration}
                  </td>
                  <td dir="auto" className="py-3 px-3 whitespace-nowrap">
                    {row.groupSize}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 站内课堂工具互链 */}
        <p
          dir="auto"
          className="mt-4 rounded-xl bg-primary-50/70 border border-primary-100 px-4 py-3 text-sm text-neutral-700 leading-relaxed"
        >
          {t('guide.crossLinkBefore')}{' '}
          <LocalizedLink
            href="/random-topic-generator"
            className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            {t('guide.topicLinkLabel')}
          </LocalizedLink>
          {t('guide.crossLinkBetween')}{' '}
          <LocalizedLink
            href="/classroom-timer"
            className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            {t('guide.timerLinkLabel')}
          </LocalizedLink>
          {t('guide.crossLinkAfter')}
        </p>
      </section>

      {/* 全部 60 条精选辩题按分类服务端目录（<details> 折叠分组） */}
      <section aria-labelledby="debate-directory-heading" className="card p-5 sm:p-6 bg-white">
        <h2
          id="debate-directory-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
        >
          {t('guide.directoryTitle', { total })}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed">
          {t('guide.directoryIntro', { total })}
        </p>

        <div className="mt-5 space-y-3">
          {DEBATE_CATEGORIES.map((category) => {
            const entries = bank[category] ?? [];
            return (
              <details
                key={category}
                className="rounded-xl border border-neutral-200 bg-neutral-50/50 open:bg-white"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-base font-semibold text-neutral-900 hover:text-primary-700">
                  <span dir="auto">{t(`ui.categories.${category}`)}</span>
                  <span className="shrink-0 rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                    {t('guide.categoryCount', { count: entries.length })}
                  </span>
                </summary>
                <ol className="divide-y divide-neutral-200 border-t border-neutral-200 px-4 py-2">
                  {entries.map((entry, index) => (
                    <li key={index} className="py-3.5 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p
                          dir="auto"
                          className="font-semibold text-neutral-900 break-words flex-1 min-w-0"
                        >
                          {index + 1}. {entry.topic}
                        </p>
                        <span
                          dir="auto"
                          className={`shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${LEVEL_BADGE_CLASS[entry.level]}`}
                        >
                          {t(`ui.levels.${entry.level}`)}
                        </span>
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-2 text-sm text-neutral-600">
                        <p dir="auto" className="break-words">
                          <span className="font-semibold text-emerald-700">
                            {t('ui.proAngleLabel')}:
                          </span>{' '}
                          {entry.pro}
                        </p>
                        <p dir="auto" className="break-words">
                          <span className="font-semibold text-amber-700">
                            {t('ui.conAngleLabel')}:
                          </span>{' '}
                          {entry.con}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
