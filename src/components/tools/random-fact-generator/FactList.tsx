import { getTranslations } from 'next-intl/server';
import { CATEGORIES, type FactBank } from './facts';

interface FactListProps {
  locale: string;
}

/**
 * 「全部冷知识」列表（服务端组件）：按分类输出完整内容。
 * 每个分类放在 <details> 里控制页面长度，折叠时内容也在 HTML 中。
 */
export async function FactList({ locale }: FactListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.factGenerator.ui' });
  const bank = t.raw('facts') as FactBank;
  const total = CATEGORIES.reduce((sum, category) => sum + bank[category].length, 0);

  return (
    <section aria-labelledby="fact-generator-all" className="card p-6 bg-white mt-8">
      <h2 id="fact-generator-all" className="text-2xl font-bold text-neutral-900">
        {t('allTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('allIntro', { total })}
      </p>

      <div className="mt-6 space-y-3">
        {CATEGORIES.map((category, position) => (
          <details
            key={category}
            open={position === 0}
            className="rounded-xl border border-neutral-200 bg-white"
          >
            <summary className="cursor-pointer px-4 py-3 text-neutral-900 hover:text-primary-700">
              <h3 className="inline text-lg font-semibold">{t(`listHeadings.${category}`)}</h3>{' '}
              <span className="text-sm text-neutral-500">({bank[category].length})</span>
            </summary>
            <ol className="grid list-decimal gap-x-12 gap-y-4 border-t border-neutral-200 py-4 pe-4 ps-11 text-neutral-700 marker:text-neutral-400 lg:grid-cols-2">
              {bank[category].map((item, index) => (
                <li key={index} className="min-w-0 break-words ps-1">
                  <p dir="auto" className="font-medium text-neutral-900">
                    {item.fact}
                  </p>
                  <p dir="auto" className="mt-1 text-sm">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </section>
  );
}
