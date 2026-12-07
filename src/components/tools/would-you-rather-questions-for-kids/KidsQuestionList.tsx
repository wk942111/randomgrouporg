import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import {
  AGES,
  CATEGORIES,
  ageOf,
  buildPool,
  toSentenceArgs,
  type QuestionBank,
} from './kidsQuestions';

interface KidsQuestionListProps {
  locale: string;
}

/**
 * 「全部问题」列表（服务端组件）：按分类和年龄段输出完整题库，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function KidsQuestionList({ locale }: KidsQuestionListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.wouldYouRatherKids.ui' });
  const bank = t.raw('questions') as QuestionBank;
  const total = buildPool(bank, 'all', 'all').length;

  return (
    <section aria-labelledby="wyr-kids-all-questions" className="card p-6 bg-white mt-8">
      <h2 id="wyr-kids-all-questions" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('listIntro', { total })}</p>

      <div className="mt-6 space-y-8">
        {CATEGORIES.map((category) => {
          const pool = buildPool(bank, category, 'all');
          return (
            <div key={category}>
              <h3 className="text-lg font-semibold text-neutral-900">
                {t(`listHeadings.${category}`)}
              </h3>
              <div className="mt-3 grid gap-6 lg:grid-cols-2 lg:gap-8">
                {AGES.map((age) => {
                  const refs = pool.filter((ref) => ageOf(ref) === age);
                  return (
                    <div key={age} className="min-w-0">
                      <h4 className="text-sm font-medium text-primary-700">{t(`ages.${age}`)}</h4>
                      <ol
                        start={refs[0].index + 1}
                        className="mt-2 list-decimal ps-7 space-y-2 text-neutral-700 marker:text-neutral-400"
                      >
                        {refs.map(({ index }) => (
                          <li key={index} className="break-words ps-1">
                            {capitalizeFirst(
                              t('listItem', toSentenceArgs(bank[category][index], locale)),
                              locale
                            )}
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-8 border-t border-neutral-200 pt-4 text-neutral-600">
        {t('moreText')}{' '}
        <LocalizedLink
          href="/would-you-rather-questions"
          className="font-medium text-primary-600 underline underline-offset-2 hover:text-primary-700"
        >
          {t('moreLink')}
        </LocalizedLink>
      </p>
    </section>
  );
}
