import { getTranslations } from 'next-intl/server';
import { DECADES, MOVIES, decadeOf, type MovieTexts } from './movies';

interface MovieListProps {
  locale: string;
}

/**
 * 完整片单（服务端组件）：按年代分组输出片名与年份，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function MovieList({ locale }: MovieListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.movieGenerator.ui' });
  const titles = t.raw('titles') as MovieTexts;

  return (
    <section aria-labelledby="movie-full-list" className="card p-6 bg-white mt-8">
      <h2 id="movie-full-list" className="text-2xl font-bold text-neutral-900">
        {t('listTitle', { total: MOVIES.length })}
      </h2>
      <p className="mt-2 text-neutral-600">{t('listIntro')}</p>

      <div className="mt-6 gap-8 md:columns-2 xl:columns-3">
        {DECADES.map((decade) => (
          <div key={decade} className="min-w-0 mb-8">
            <h3 className="text-lg font-semibold text-neutral-900 break-after-avoid">
              {t('listDecade', { decade: String(decade) })}
            </h3>
            <ul className="mt-3 space-y-2 text-neutral-700">
              {MOVIES.filter((movie) => decadeOf(movie) === decade).map((movie) => {
                const title = titles[movie.id] ?? movie.title;
                return (
                  <li key={movie.id} dir="auto" className="break-words break-inside-avoid">
                    <bdi>{title}</bdi> <span className="text-neutral-500">({movie.year})</span>
                    {title !== movie.title && (
                      <bdi lang="en" className="block text-sm text-neutral-500">
                        {movie.title}
                      </bdi>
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
