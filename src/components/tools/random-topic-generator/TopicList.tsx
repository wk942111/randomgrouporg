import { getTranslations } from 'next-intl/server';
import { LEVELS, USES, type TopicBank } from './topics';

interface TopicListProps {
  locale: string;
}

/** 「全部话题」列表（服务端组件）：按用途和难度输出完整题库，不依赖 JavaScript */
export async function TopicList({ locale }: TopicListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.topicGenerator.ui' });
  const bank = t.raw('topics') as TopicBank;
  const total = USES.reduce(
    (sum, use) => sum + LEVELS.reduce((count, level) => count + bank[use][level].length, 0),
    0
  );

  return (
    <section aria-labelledby="topic-generator-all" className="card p-6 bg-white mt-8">
      <h2 id="topic-generator-all" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('listIntro', { total })}
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {USES.map((use) => (
          <div key={use} className="min-w-0">
            <h3 dir="auto" className="text-xl font-semibold text-neutral-900">
              {t(`listHeadings.${use}`)}
            </h3>
            {LEVELS.map((level) => (
              <div key={level} className="mt-4">
                <h4 dir="auto" className="text-sm font-semibold text-primary-700">
                  {t(`levelHeadings.${level}`)}
                </h4>
                <ul
                  dir="auto"
                  className="mt-2 list-disc ps-5 space-y-2 text-neutral-700 marker:text-neutral-400"
                >
                  {bank[use][level].map(({ topic, tips }, index) => (
                    <li key={index} className="break-words ps-1">
                      {topic}
                      {/* 辩题附上正反方论点 */}
                      {use === 'debate' && (
                        <span className="mt-1 block space-y-0.5 text-sm text-neutral-500">
                          <span className="block">
                            {t('sideLine', { side: t('sides.pro'), name: tips[0] })}
                          </span>
                          <span className="block">
                            {t('sideLine', { side: t('sides.con'), name: tips[1] })}
                          </span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
