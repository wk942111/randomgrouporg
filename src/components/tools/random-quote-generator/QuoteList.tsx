import { getTranslations } from 'next-intl/server';
import { CATEGORIES, QUOTES, formatSource, isOriginalLocale, isRtl, type QuoteText } from './quotes';

interface QuoteListProps {
  locale: string;
}

/** 「全部名言」列表（服务端组件）：按分类输出全文、作者、具体出处和原文，便于收录和查证 */
export async function QuoteList({ locale }: QuoteListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.quoteGenerator.ui' });
  const texts = t.raw('quotes') as Record<string, QuoteText>;
  const authors = t.raw('authors') as Record<string, string>;
  const openMark = t('quoteOpen');
  const closeMark = t('quoteClose');
  const authorTotal = new Set(QUOTES.map(({ author }) => author)).size;

  return (
    <section aria-labelledby="all-quotes" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="all-quotes" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('allTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('allIntro', { total: QUOTES.length, authors: authorTotal })}
      </p>

      <div className="mt-6 grid gap-x-10 gap-y-10 lg:grid-cols-2">
        {CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <h3 dir="auto" className="text-lg font-semibold text-neutral-900">
              {t(`listHeadings.${category}`)}
            </h3>
            <ul className="mt-3 divide-y divide-neutral-100">
              {QUOTES.filter((quote) => quote.category === category).map((quote) => {
                const { text, source, note } = texts[quote.id];
                return (
                  <li key={quote.id} className="space-y-1 py-4 break-words">
                    <blockquote dir="auto" className="whitespace-pre-line font-medium text-neutral-900">
                      {openMark}
                      {text}
                      {closeMark}
                    </blockquote>
                    <p dir="auto" className="text-sm text-neutral-600">
                      <span className="font-semibold text-neutral-800">{authors[quote.author]}</span>
                      {' · '}
                      <cite className="not-italic">
                        {formatSource((key, values) => t(key, values), quote, source)}
                      </cite>
                    </p>
                    {note && (
                      <p dir="auto" className="text-sm text-neutral-600">
                        {note}
                      </p>
                    )}
                    {!isOriginalLocale(quote.lang, locale) && (
                      <p className="text-sm text-neutral-500">
                        {t('originalLabel', { language: t(`languages.${quote.lang}`) })}{' '}
                        <bdi lang={quote.lang} dir={isRtl(quote.lang) ? 'rtl' : 'ltr'}>
                          {quote.original.replace(/\n/g, ' / ')}
                        </bdi>
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
