import { getTranslations } from 'next-intl/server';
import { THEMES, VERSES, type VerseText } from './verses';

interface VerseListProps {
  locale: string;
}

/** 「全部经文」列表（服务端组件）：按主题输出经文全文和出处，便于浏览和收录 */
export async function VerseList({ locale }: VerseListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.bibleVerse.ui' });
  const verses = t.raw('verses') as Record<string, VerseText>;

  return (
    <section aria-labelledby="all-verses" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="all-verses" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('allTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('allIntro', { total: VERSES.length })}
      </p>

      <div className="mt-6 grid gap-x-10 gap-y-10 lg:grid-cols-2">
        {THEMES.map((theme) => (
          <div key={theme} className="min-w-0">
            <h3 dir="auto" className="text-lg font-semibold text-neutral-900">
              {t(`listHeadings.${theme}`)}
            </h3>
            <ul className="mt-3 divide-y divide-neutral-100">
              {VERSES.filter((verse) => verse.theme === theme).map(({ id }) => (
                <li key={id} className="space-y-1 py-3 break-words">
                  <blockquote dir="auto" className="text-neutral-900">
                    {verses[id].text}
                  </blockquote>
                  <p dir="auto" className="text-sm font-semibold text-primary-700">
                    {verses[id].ref}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
