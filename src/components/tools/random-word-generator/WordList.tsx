import { getTranslations } from 'next-intl/server';
import { WORD_TYPES, supportsLetterFilter, type WordBank } from './words';

interface WordListProps {
  locale: string;
}

/**
 * 「完整词表」（服务端组件）：按词性分组输出全部词语。
 * 内容折叠在 <details> 里，但始终在 HTML 中，方便搜索引擎收录。
 */
export async function WordList({ locale }: WordListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.wordGenerator.ui' });
  const bank = t.raw('words') as WordBank;
  const total = WORD_TYPES.reduce((sum, type) => sum + bank[type].length, 0);

  // 字母文字和泰语按字典顺序排列；中文、日语保持原顺序
  const isSortable = supportsLetterFilter(locale) || locale === 'th';
  const sorted = (words: string[]) =>
    isSortable ? [...words].sort(new Intl.Collator(locale).compare) : words;

  return (
    <section aria-labelledby="word-generator-all-words" className="card p-6 bg-white mt-8">
      <h2 id="word-generator-all-words" className="text-2xl font-bold text-neutral-900">
        {t('allWordsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allWordsIntro', { total })}</p>

      <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
        {WORD_TYPES.map((type) => (
          <details key={type}>
            <summary className="cursor-pointer py-4 text-neutral-900 hover:text-primary-700">
              <h3 className="inline text-lg font-semibold">
                {t(`types.${type}`)} <span className="font-normal text-neutral-500">({bank[type].length})</span>
              </h3>
            </summary>
            <ul className="columns-2 sm:columns-4 lg:columns-6 gap-4 pb-6 text-sm text-neutral-700">
              {sorted(bank[type]).map((word) => (
                <li key={word} className="break-inside-avoid break-words py-0.5">
                  {word}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
