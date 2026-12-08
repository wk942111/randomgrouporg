import { getTranslations } from 'next-intl/server';
import { DECADES, SONGS, decadeOf, titleLang } from './songs';

interface SongListProps {
  locale: string;
}

/**
 * 完整曲目（服务端组件）：按年代分组输出歌名、歌手与年份，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function SongList({ locale }: SongListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.songGenerator.ui' });

  return (
    <section aria-labelledby="song-full-list" className="card p-6 bg-white mt-8">
      <h2 id="song-full-list" className="text-2xl font-bold text-neutral-900">
        {t('listTitle', { total: SONGS.length })}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('listIntro')}
      </p>

      <div className="mt-6 gap-8 md:columns-2 xl:columns-3">
        {DECADES.map((decade) => (
          <div key={decade} className="min-w-0 mb-8">
            <h3 className="text-lg font-semibold text-neutral-900 break-after-avoid">
              {t('listDecade', { decade: String(decade) })}
            </h3>
            <ul className="mt-3 space-y-2 text-neutral-700">
              {SONGS.filter((song) => decadeOf(song) === decade).map((song) => (
                <li key={song.id} className="break-words break-inside-avoid">
                  <bdi lang={titleLang(song)} className="font-medium">
                    {song.title}
                  </bdi>{' '}
                  <span className="text-neutral-500">({song.year})</span>
                  <span className="block text-sm text-neutral-500">
                    <bdi>{song.artist}</bdi>
                  </span>
                  {(song.romanized || song.artistRomanized) && (
                    <bdi className="block text-sm text-neutral-500">
                      {[song.romanized, song.artistRomanized].filter(Boolean).join(' – ')}
                    </bdi>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
