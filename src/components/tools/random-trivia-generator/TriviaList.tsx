import { getTranslations } from 'next-intl/server';
import { CATEGORIES, getDifficulty, type TriviaBank } from './trivia';

interface TriviaListProps {
  locale: string;
}

/** 列表里选项的显示顺序：按题号错开，避免正确答案总在第一个（服务端输出需固定，不能随机） */
function listOptions(options: string[], index: number): string[] {
  const offset = (index * 3 + Math.floor(index / 4) + 1) % options.length;
  return [...options.slice(offset), ...options.slice(0, offset)];
}

/**
 * 「全部题目与答案」列表（服务端组件）：按分类分组输出完整题库，
 * 答案收在 <details> 里避免剧透，但始终在 HTML 中，方便搜索引擎收录。
 */
export async function TriviaList({ locale }: TriviaListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.triviaGenerator.ui' });
  const bank = t.raw('questions') as TriviaBank;
  const letters = t.raw('optionLetters') as string[];
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <section aria-labelledby="trivia-all-questions" className="card p-6 bg-white mt-8">
      <h2 id="trivia-all-questions" className="text-2xl font-bold text-neutral-900">
        {t('allTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allIntro', { total })}</p>
      <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        {t('spoilerNote')}
      </p>

      <div className="mt-6 grid gap-x-8 gap-y-10 lg:grid-cols-2">
        {CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">{t(`categories.${category}`)}</h3>
            <ol className="mt-3 list-decimal ps-7 space-y-4 text-neutral-700 marker:text-neutral-400">
              {(bank[category] ?? []).map((item, index) => (
                <li key={index} className="break-words ps-1">
                  <p className="font-medium text-neutral-900">
                    {item.question}{' '}
                    <span className="text-xs font-normal text-neutral-500">
                      ({t(`difficulties.${getDifficulty({ category, index })}`)})
                    </span>
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-neutral-600">
                    {listOptions(item.options, index).map((option, position) => (
                      <li key={option}>
                        {letters[position]}. <bdi>{option}</bdi>
                      </li>
                    ))}
                  </ul>
                  <details className="mt-1 text-sm">
                    <summary className="inline-block cursor-pointer py-1 font-medium text-primary-600 hover:text-primary-700">
                      {t('showAnswer')}
                    </summary>
                    <p className="font-semibold text-neutral-900">
                      {t('answerLine', { answer: item.options[0] })}
                    </p>
                    <p>{item.fact}</p>
                  </details>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
