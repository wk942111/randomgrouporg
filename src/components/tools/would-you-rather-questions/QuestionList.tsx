import { getTranslations } from 'next-intl/server';
import { CATEGORIES, capitalizeFirst, type QuestionBank } from './questions';

interface QuestionListProps {
  locale: string;
}

/**
 * 「全部问题」列表（服务端组件）：按分类分组输出完整题库，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function QuestionList({ locale }: QuestionListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.wouldYouRather.ui' });
  const bank = t.raw('questions') as QuestionBank;
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <section aria-labelledby="wyr-all-questions" className="card p-6 bg-white mt-8">
      <h2 id="wyr-all-questions" className="text-2xl font-bold text-neutral-900">
        {t('allQuestionsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allQuestionsIntro', { total })}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {CATEGORIES.map((category) => {
          const questions = bank[category] ?? [];
          return (
            <div key={category} className="min-w-0">
              <h3 className="text-lg font-semibold text-neutral-900">
                {t(`listHeadings.${category}`)}
              </h3>
              <ol className="mt-3 list-decimal pl-6 space-y-2 text-neutral-700 marker:text-neutral-400">
                {questions.map((question, index) => (
                  <li key={index} className="break-words pl-1">
                    {capitalizeFirst(t('listItem', { a: question.a, b: question.b }), locale)}
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}
