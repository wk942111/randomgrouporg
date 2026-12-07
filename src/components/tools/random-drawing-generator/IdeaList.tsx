import { getTranslations } from 'next-intl/server';
import { LEVELS, type IdeaBank, type MixBank } from './ideas';

interface IdeaListProps {
  locale: string;
}

/**
 * 按难度列出全部题目，并附上画法限制（服务端组件），
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function IdeaList({ locale }: IdeaListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.drawingGenerator.ui' });
  const ideas = t.raw('ideas') as IdeaBank;
  const { twist: twists } = t.raw('mix') as MixBank;
  const total = LEVELS.reduce((sum, level) => sum + ideas[level].length, 0);

  return (
    <section aria-labelledby="drawing-idea-list" className="card p-6 bg-white mt-8">
      <h2 id="drawing-idea-list" className="text-2xl font-bold text-neutral-900">
        {t('listTitle', { total })}
      </h2>
      <p className="mt-2 text-neutral-600">{t('listIntro')}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {LEVELS.map((level) => (
          <div key={level} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">{t(`listHeadings.${level}`)}</h3>
            <ul className="mt-3 list-disc ps-5 space-y-1 text-neutral-700 marker:text-neutral-400">
              {ideas[level].map((idea) => (
                <li key={idea} className="break-words">
                  {idea}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-neutral-900">{t('twistsTitle')}</h3>
      <p className="mt-2 text-neutral-600">{t('twistsIntro', { total: twists.length })}</p>
      <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3 list-disc ps-5 text-neutral-700 marker:text-neutral-400">
        {twists.map((twist) => (
          <li key={twist} className="break-words">
            {twist}
          </li>
        ))}
      </ul>
    </section>
  );
}
