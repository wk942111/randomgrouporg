import { getTranslations } from 'next-intl/server';
import { CATEGORIES, type SentenceBank } from './sentences';

interface SentenceListProps {
  locale: string;
}

/** 「全部句子」列表（服务端组件）：按类型输出完整句库，不依赖 JavaScript */
export async function SentenceList({ locale }: SentenceListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.sentenceGenerator.ui' });
  const bank = t.raw('sentences') as SentenceBank;
  const total = CATEGORIES.reduce((sum, category) => sum + bank[category].length, 0);

  return (
    <section aria-labelledby="sentence-generator-all" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="sentence-generator-all" className="text-2xl font-bold text-neutral-900">
        {t('allSentencesTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('allSentencesIntro', { total })}
      </p>

      <div className="mt-6 space-y-3">
        {CATEGORIES.map((category, position) => (
          <details
            key={category}
            open={position === 0}
            className="rounded-lg border border-neutral-200"
          >
            <summary className="cursor-pointer px-4 py-3 hover:text-primary-700">
              <h3 className="inline text-lg font-semibold">{t(`listHeadings.${category}`)}</h3>{' '}
              <span className="text-sm text-neutral-500">({bank[category].length})</span>
            </summary>
            <ol className="list-decimal space-y-2 border-t border-neutral-200 py-4 pe-4 ps-12 text-neutral-700 marker:text-neutral-400">
              {bank[category].map((sentence, index) => (
                <li key={index} className="break-words ps-1">
                  {sentence}
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </section>
  );
}
