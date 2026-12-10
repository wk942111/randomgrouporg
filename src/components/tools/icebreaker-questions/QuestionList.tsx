import { getTranslations } from 'next-intl/server';
import { CATEGORIES, type QuestionBank } from './deck';

interface QuestionListProps {
  locale: string;
}

/** 按场景分组的精选破冰问题列表（服务端组件）：直接输出到 HTML，利于 SEO 收录与备课查阅 */
export async function QuestionList({ locale }: QuestionListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.icebreakerQuestions.ui' });
  const bank = t.raw('questions') as QuestionBank;
  const total = CATEGORIES.reduce((sum, category) => sum + (bank[category]?.length ?? 0), 0);

  return (
    <section aria-labelledby="icebreaker-questions-all" className="card p-6 bg-white mt-8">
      <h2 id="icebreaker-questions-all" className="text-2xl font-bold text-neutral-900">
        {t('allQuestionsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allQuestionsIntro', { total })}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-neutral-900">
                {t(`listHeadings.${category}`)}
              </h3>
              <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
                {t('durationBadge', { time: t(`durations.${category}`) })}
              </span>
            </div>
            <ol className="mt-3 list-decimal ps-7 space-y-2 text-neutral-700 marker:text-neutral-400">
              {(bank[category] ?? []).map((question, index) => (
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
