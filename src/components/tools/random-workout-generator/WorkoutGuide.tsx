import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface TrainingGoalRow {
  goal: string;
  sets: string;
  repsOrTime: string;
  rest: string;
  tempoFocus: string;
}

interface EquipmentCard {
  name: string;
  space: string;
  progression: string;
  bestFor: string;
}

interface WorkoutGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 深度参考模块：
 * 1. 四大训练目标（力量 / 肌肥大 / 肌耐力 / 有氧间歇 HIIT）组数、次数、休息与节奏标准对照表
 * 2. 徒手自重 vs 居家哑铃 vs 健身房器械选型对比
 * 3. Web Crypto Fisher-Yates 动作编排算法与浏览器本地零上传隐私边界
 * 4. 站内健康/日常规划集群互链
 */
export async function WorkoutGuide({ locale }: WorkoutGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.workoutGenerator.guide' });
  const goalRows = t.raw('goalRows') as TrainingGoalRow[];
  const equipmentCards = t.raw('equipmentCards') as EquipmentCard[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section aria-labelledby="workout-guide-heading" className="card p-4 sm:p-6 bg-white min-w-0">
      <h2
        id="workout-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 四大训练目标标准参数对照表 */}
      <div
        className="mt-5 overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-labelledby="workout-guide-heading"
      >
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th scope="col" className={headCell}>
                {t('colGoal')}
              </th>
              <th scope="col" className={headCell}>
                {t('colSets')}
              </th>
              <th scope="col" className={headCell}>
                {t('colRepsOrTime')}
              </th>
              <th scope="col" className={headCell}>
                {t('colRest')}
              </th>
              <th scope="col" className={headCell}>
                {t('colTempoFocus')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {goalRows.map((row) => (
              <tr key={row.goal}>
                <th
                  scope="row"
                  dir="auto"
                  className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                >
                  {row.goal}
                </th>
                <td className={`${bodyCell} whitespace-nowrap tabular-nums font-medium text-neutral-900`}>
                  <bdi dir="ltr">{row.sets}</bdi>
                </td>
                <td className={`${bodyCell} whitespace-nowrap tabular-nums font-medium text-neutral-900`}>
                  <bdi dir="ltr">{row.repsOrTime}</bdi>
                </td>
                <td className={`${bodyCell} whitespace-nowrap tabular-nums font-medium text-neutral-900`}>
                  <bdi dir="ltr">{row.rest}</bdi>
                </td>
                <td dir="auto" className={bodyCell}>
                  {row.tempoFocus}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p dir="auto" className="mt-3 text-xs sm:text-sm text-neutral-500 break-words">
        {t('tableNote')}
      </p>

      {/* 徒手自重 vs 哑铃居家 vs 健身房器械选型对比 */}
      <div className="mt-7 pt-6 border-t border-neutral-100 min-w-0">
        <h3
          dir="auto"
          className="text-lg font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('equipmentTitle')}
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
          {equipmentCards.map((card) => (
            <div
              key={card.name}
              className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2"
            >
              <h4 dir="auto" className="font-semibold text-neutral-900 break-words">
                {card.name}
              </h4>
              <p dir="auto" className="text-sm text-neutral-700 break-words">
                <span className="font-medium text-neutral-900">{t('labelSpace')}: </span>
                {card.space}
              </p>
              <p dir="auto" className="text-sm text-neutral-700 break-words">
                <span className="font-medium text-neutral-900">{t('labelProgression')}: </span>
                {card.progression}
              </p>
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {card.bestFor}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 算法与本地零上传隐私边界 */}
      <div className="mt-7 pt-6 border-t border-neutral-100 min-w-0 space-y-2">
        <h3
          dir="auto"
          className="text-lg font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('algorithmTitle')}
        </h3>
        <p dir="auto" className="text-sm sm:text-base leading-relaxed text-neutral-600 break-words">
          {t('algorithmText')}
        </p>
      </div>

      {/* 集群互链 */}
      <p
        dir="auto"
        className="mt-6 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
      >
        <span>{t('relatedLinksIntro')}</span>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkTimer')}
        </LocalizedLink>
        <LocalizedLink href="/random-food-generator" className={linkClass}>
          {t('linkFood')}
        </LocalizedLink>
        <LocalizedLink href="/chore-wheel" className={linkClass}>
          {t('linkChoreWheel')}
        </LocalizedLink>
      </p>
    </section>
  );
}
