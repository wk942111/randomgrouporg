import { getTranslations } from 'next-intl/server';
import { CATEGORIES, PEOPLE, type PeopleTexts } from './people';

interface CelebrityListProps {
  locale: string;
  regions: Record<string, string>;
}

/** 完整名单（服务端组件）：按类别输出姓名、国家/地区和一句介绍，方便搜索引擎收录 */
export async function CelebrityList({ locale, regions }: CelebrityListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.celebrityGenerator.ui' });
  const texts = t.raw('people') as PeopleTexts;

  return (
    <section aria-labelledby="celebrity-full-list" className="card p-6 bg-white mt-8">
      <h2 id="celebrity-full-list" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('listTitle', { total: PEOPLE.length })}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('listIntro')}
      </p>

      <div className="mt-6 space-y-10">
        {CATEGORIES.map((category) => {
          const people = PEOPLE.filter((person) => person.category === category);
          return (
            <div key={category}>
              <h3 dir="auto" className="text-lg font-semibold text-neutral-900">
                {t(`categories.${category}`)} ({people.length})
              </h3>
              <ul className="mt-3 gap-8 md:columns-2 xl:columns-3 text-neutral-700">
                {people.map((person) => (
                  <li key={person.id} className="mb-3 break-words break-inside-avoid">
                    <p dir="auto">
                      <strong className="font-medium text-neutral-900">{texts[person.id].name}</strong>{' '}
                      <bdi className="text-sm text-neutral-500">({regions[person.id]})</bdi>
                    </p>
                    <p dir="auto" className="text-sm text-neutral-600">
                      {texts[person.id].known}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
