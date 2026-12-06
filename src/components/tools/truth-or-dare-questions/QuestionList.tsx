import { getTranslations } from 'next-intl/server';
import { CATEGORIES, type Category } from './deck';

/**
 * 「全部题目」列表（服务端组件）：按分类分组，直接输出到 HTML，方便搜索引擎收录，
 * 也方便不想点按钮、只想照着念的用户。只读取 tools.truthOrDare.ui 下的文案。
 */
export async function QuestionList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.truthOrDare.ui' });
  const truths = t.raw('truths') as Record<Category, string[]>;
  const dares = t.raw('dares') as Record<Category, string[]>;
  const total = CATEGORIES.reduce(
    (sum, category) => sum + (truths[category]?.length ?? 0) + (dares[category]?.length ?? 0),
    0
  );

  return (
    <section className="card p-6 bg-white mt-8" aria-labelledby="truth-or-dare-all">
      <h2 id="truth-or-dare-all" className="text-2xl font-bold text-neutral-900">
        {t('allQuestionsTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allQuestionsIntro', { total })}</p>

      <div className="mt-6 space-y-10">
        {CATEGORIES.map((category) => (
          <div key={category}>
            <h3 className="text-xl font-semibold text-neutral-900">{t(`listHeadings.${category}`)}</h3>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div className="min-w-0">
                <h4 className="font-medium text-primary-700">{t('truthsHeading')}</h4>
                <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-neutral-700 break-words">
                  {(truths[category] ?? []).map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ol>
              </div>
              <div className="min-w-0">
                <h4 className="font-medium text-neutral-900">{t('daresHeading')}</h4>
                <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-neutral-700 break-words">
                  {(dares[category] ?? []).map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
