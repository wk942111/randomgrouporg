import { getTranslations } from 'next-intl/server';
import { CATEGORIES, type WordBank } from './words';

interface WordListProps {
  locale: string;
}

/**
 * 「全部词语」列表（服务端组件）：按分类分组输出完整词库，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function WordList({ locale }: WordListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.charadesGenerator.ui' });
  const bank = t.raw('words') as WordBank;
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <section aria-labelledby="charades-all-words" className="card p-6 bg-white mt-8">
      <h2 id="charades-all-words" className="text-2xl font-bold text-neutral-900">
        {t('allWordsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allWordsIntro', { total })}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">{t(`listHeadings.${category}`)}</h3>
            <ul className="mt-3 columns-2 sm:columns-3 gap-4 text-sm text-neutral-700">
              {(bank[category] ?? []).map((word) => (
                <li key={word} className="break-inside-avoid break-words hyphens-auto py-0.5">
                  {word}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
