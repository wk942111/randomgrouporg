import { getTranslations } from 'next-intl/server';
import { getWordDir, getWordLang, groupByInitial, loadWords } from './words';

interface WordListProps {
  locale: string;
}

/**
 * 「完整词表」（服务端组件）：按首字母分组输出全部单词。
 * 内容折叠在 <details> 里，但始终在 HTML 中，方便搜索引擎收录；
 * 每组只用一段文字而不是逐词列表，控制页面体积。
 */
export async function WordList({ locale }: WordListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.fiveLetterWord.ui' });
  const lang = getWordLang(locale);
  const words = await loadWords(lang);

  return (
    <section aria-labelledby="five-letter-word-list" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="five-letter-word-list" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('listIntro', { total: words.length })}
      </p>

      <div
        lang={lang}
        dir={getWordDir(lang)}
        className="mt-6 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2"
      >
        {groupByInitial(words, lang).map((group) => (
          <details key={group.label} className="rounded-lg border border-neutral-200 open:col-span-full">
            <summary className="cursor-pointer px-3 py-2 text-neutral-900 hover:text-primary-700">
              <h3 className="inline font-semibold">
                {group.label}{' '}
                <span className="text-sm font-normal text-neutral-500">({group.words.length})</span>
              </h3>
            </summary>
            <p className="px-3 pb-4 leading-7 text-neutral-700 [word-spacing:0.5rem]">
              {group.words.join(' ')}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
