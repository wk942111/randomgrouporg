import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { locales, type Locale } from '@/i18n/locales';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import { toSentenceArgs } from '../would-you-rather-questions-for-kids/kidsQuestions';
import { CATEGORIES, buildPool, type QuestionBank } from './hardQuestions';

interface HardQuestionListProps {
  locale: string;
}

/**
 * 「全部问题」列表（服务端组件）：按分类输出完整题库和每题的追问，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function HardQuestionList({ locale }: HardQuestionListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.wouldYouRatherHard.ui' });
  const bank = t.raw('questions') as QuestionBank;
  const total = buildPool(bank, 'all').length;

  return (
    <section
      dir={locales[locale as Locale].dir}
      aria-labelledby="wyr-hard-all-questions"
      className="card p-4 sm:p-6 bg-white mt-8"
    >
      <h2 id="wyr-hard-all-questions" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('listIntro', { total })}</p>

      <div className="mt-6 space-y-8">
        {CATEGORIES.map((category) => (
          <div key={category}>
            <h3 className="text-lg font-semibold text-neutral-900">
              {t(`listHeadings.${category}`)}
            </h3>
            <ol className="mt-3 list-decimal ps-7 text-neutral-800 marker:text-neutral-400 lg:columns-2 lg:gap-8">
              {bank[category].map((question, index) => (
                <li key={index} className="mb-4 break-words break-inside-avoid ps-1">
                  {capitalizeFirst(t('listItem', toSentenceArgs(question, locale)), locale)}
                  <span className="mt-1 block text-sm text-neutral-600">
                    <span className="font-medium text-primary-700">{t('twistLabel')}</span>{' '}
                    {question.twist}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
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
