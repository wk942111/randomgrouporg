import { getTranslations } from 'next-intl/server';
import { CATEGORY_SAMPLES, FANTASY_CATEGORIES } from './nameEngine';

interface CategoryGuideProps {
  locale: string;
}

/**
 * 奇幻种族与地名命名风格指南（服务端组件），
 * 直接输出 7 类奇幻名称说明与代表样例，利于搜索引擎收录。
 */
export async function CategoryGuide({ locale }: CategoryGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.fantasyNameGenerator.ui' });

  return (
    <section aria-labelledby="fantasy-category-guide" className="card p-6 bg-white mt-8">
      <h2 id="fantasy-category-guide" className="text-2xl font-bold text-neutral-900">
        {t('guideTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('guideIntro')}
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {FANTASY_CATEGORIES.map((category) => (
          <div
            key={category}
            className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 space-y-2.5"
          >
            <h3 className="text-lg font-semibold text-neutral-900">
              {t(`categories.${category}`)}
            </h3>
            <p dir="auto" className="text-sm text-neutral-600 leading-relaxed">
              {t(`categoryNotes.${category}`)}
            </p>
            <ul className="flex flex-wrap gap-1.5 pt-1">
              {CATEGORY_SAMPLES[category].map((sample) => (
                <li
                  key={sample}
                  className="rounded-md bg-white border border-neutral-200 px-2.5 py-1 text-sm font-medium text-neutral-800"
                >
                  <bdi dir="ltr">{sample}</bdi>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
