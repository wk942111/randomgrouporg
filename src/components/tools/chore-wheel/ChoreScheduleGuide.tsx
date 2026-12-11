import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ChoreScheduleGuideProps {
  locale: string;
}

interface PrincipleItem {
  title: string;
  description: string;
}

interface CadenceRow {
  cadence: string;
  family: string;
  roommates: string;
  classroom: string;
  rotation: string;
}

const linkClass =
  'font-medium text-primary-600 underline underline-offset-2 hover:text-primary-700';

/**
 * 服务端渲染的 GEO 实用排班指南（放在 <ToolPage> 工具组件下方）：
 * 1. 公平轮值 4 项原则
 * 2. 家庭 / 室友 / 班级值日周期建议对照表（每日 / 每周 / 每月）
 * 3. 相关站内工具直达链接（/spin-the-wheel 与 /random-team-generator）
 */
export async function ChoreScheduleGuide({ locale }: ChoreScheduleGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.choreWheel.guide' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });

  const principles = t.raw('principles') as PrincipleItem[];
  const rows = t.raw('cadenceTable.rows') as CadenceRow[];

  return (
    <section aria-labelledby="chore-schedule-guide" className="card p-5 sm:p-6 bg-white mt-8">
      <h2
        id="chore-schedule-guide"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed">
        {t('intro')}
      </p>

      {/* 公平轮值 4 项原则 */}
      <div className="mt-6">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900">
          {t('principlesTitle')}
        </h3>
        <ol className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {principles.map((item, index) => (
            <li
              key={item.title}
              className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 min-w-0"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white"
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h4 dir="auto" className="font-semibold text-neutral-900 break-words">
                    {item.title}
                  </h4>
                  <p dir="auto" className="mt-1 text-sm text-neutral-600 leading-relaxed break-words">
                    {item.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* 家庭 / 室友 / 班级值日周期建议对照表 */}
      <div className="mt-8">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900">
          {t('cadenceTable.title')}
        </h3>
        <p dir="auto" className="mt-1.5 text-sm text-neutral-600">
          {t('cadenceTable.subtitle')}
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full min-w-[600px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                <th scope="col" className="px-3.5 py-3 font-semibold text-start">
                  {t('cadenceTable.colCadence')}
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold text-start">
                  {t('cadenceTable.colFamily')}
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold text-start">
                  {t('cadenceTable.colRoommates')}
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold text-start">
                  {t('cadenceTable.colClassroom')}
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold text-start">
                  {t('cadenceTable.colRotation')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 bg-white">
              {rows.map((row) => (
                <tr key={row.cadence} className="align-top hover:bg-neutral-50/50">
                  <th
                    scope="row"
                    dir="auto"
                    className="px-3.5 py-3 font-semibold text-neutral-900 whitespace-nowrap text-start"
                  >
                    {row.cadence}
                  </th>
                  <td dir="auto" className="px-3.5 py-3 text-neutral-700 leading-relaxed">
                    {row.family}
                  </td>
                  <td dir="auto" className="px-3.5 py-3 text-neutral-700 leading-relaxed">
                    {row.roommates}
                  </td>
                  <td dir="auto" className="px-3.5 py-3 text-neutral-700 leading-relaxed">
                    {row.classroom}
                  </td>
                  <td dir="auto" className="px-3.5 py-3 font-medium text-primary-700 leading-relaxed">
                    {row.rotation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 关联站内工具 */}
      <div className="mt-6 border-t border-neutral-200 pt-4 text-sm text-neutral-600 space-y-1.5">
        <p dir="auto">
          {t('relatedPrefix')}{' '}
          <LocalizedLink href="/spin-the-wheel" className={linkClass}>
            {tTools('spinWheel.name')}
          </LocalizedLink>
          {' · '}
          <LocalizedLink href="/random-team-generator" className={linkClass}>
            {tTools('teamGenerator.name')}
          </LocalizedLink>
        </p>
      </div>
    </section>
  );
}
