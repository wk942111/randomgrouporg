import { getTranslations } from 'next-intl/server';
import {
  CLASSIC_ANSWERS,
  CLASSIC_NEGATIVE_IDS,
  CLASSIC_NEUTRAL_IDS,
  CLASSIC_POSITIVE_IDS,
} from './magic8BallData';

/**
 * 经典 20 条神奇 8 号球标准答复一览表（服务端组件）：
 * 直接输出到 HTML 利于搜索引擎收录，同时方便用户浏览经典答复与概率分布。
 */
export async function AnswerList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.magic8Ball.ui' });

  const groups = [
    {
      key: 'positive',
      heading: t('listGroupPositive', { count: CLASSIC_POSITIVE_IDS.length }),
      ids: CLASSIC_POSITIVE_IDS,
      badgeClass: 'bg-accent-50 text-accent-800 border-accent-200',
    },
    {
      key: 'neutral',
      heading: t('listGroupNeutral', { count: CLASSIC_NEUTRAL_IDS.length }),
      ids: CLASSIC_NEUTRAL_IDS,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
      key: 'negative',
      heading: t('listGroupNegative', { count: CLASSIC_NEGATIVE_IDS.length }),
      ids: CLASSIC_NEGATIVE_IDS,
      badgeClass: 'bg-red-50 text-red-800 border-red-200',
    },
  ] as const;

  return (
    <section className="card mt-8 bg-white p-6" aria-labelledby="magic-8-ball-all-answers">
      <h2 id="magic-8-ball-all-answers" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">
        {t('listIntro', { total: CLASSIC_ANSWERS.length })}
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {groups.map((group) => (
          <div
            key={group.key}
            className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4"
          >
            <h3
              className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${group.badgeClass}`}
            >
              {group.heading}
            </h3>
            <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-sm text-neutral-800 break-words">
              {group.ids.map((id) => (
                <li key={id} dir="auto">
                  {t(`classicAnswers.${id}`)}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
