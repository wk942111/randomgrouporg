import { getTranslations } from 'next-intl/server';
import { LEVELS, type WordBank } from './words';

/**
 * 「全部词语」列表（服务端组件）：按难度分组、紧凑多列，直接输出到 HTML，
 * 方便搜索引擎收录。只读取 tools.pictionaryWords.ui 下的文案。
 */
export async function WordList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.pictionaryWords.ui' });
  const bank = t.raw('words') as WordBank;
  const total = LEVELS.reduce((sum, level) => sum + (bank[level]?.length ?? 0), 0);

  return (
    <section className="card p-6 bg-white mt-8" aria-labelledby="pictionary-all-words">
      <h2 id="pictionary-all-words" className="text-2xl font-bold text-neutral-900">
        {t('allWordsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allWordsIntro', { total })}</p>

      <div className="mt-6 space-y-8">
        {LEVELS.map((level) => (
          <div key={level}>
            <h3 className="text-lg font-semibold text-neutral-900">{t(`listHeadings.${level}`)}</h3>
            <ul
              className={`mt-3 gap-x-6 text-neutral-700 ${
                level === 'phrases'
                  ? 'columns-1 sm:columns-2 lg:columns-3'
                  : 'columns-2 sm:columns-3 md:columns-4 lg:columns-5'
              }`}
            >
              {(bank[level] ?? []).map((word) => (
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
