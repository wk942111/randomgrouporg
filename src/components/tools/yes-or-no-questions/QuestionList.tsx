import { getTranslations } from 'next-intl/server';
import { CATEGORIES, type QuestionBank } from './questions';

interface QuestionListProps {
  locale: string;
}

/** 「全部问题」列表（服务端组件）：按分类输出完整题库，不依赖 JavaScript */
export async function QuestionList({ locale }: QuestionListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.yesNoQuestions.ui' });
  const bank = t.raw('questions') as QuestionBank;
  const total = CATEGORIES.reduce((sum, category) => sum + bank[category].length, 0);

  return (
    <section aria-labelledby="yes-no-all-questions" className="card p-6 bg-white mt-8">
      <h2 id="yes-no-all-questions" className="text-2xl font-bold text-neutral-900">
        {t('allQuestionsTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('allQuestionsIntro', { total })}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">
              {t(`listHeadings.${category}`)}
            </h3>
            <ol className="mt-3 list-decimal ps-7 space-y-2 text-neutral-700 marker:text-neutral-400">
              {bank[category].map((question, index) => (
                <li key={index} className="break-words ps-1">
                  {question}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
