'use client';

import { titleLang, type Song } from './songs';

interface SongTitleProps {
  song: Song;
  isLarge?: boolean;
}

/** 歌名与歌手（原文，非拉丁字母的附罗马字） */
export function SongTitle({ song, isLarge = false }: SongTitleProps) {
  const align = isLarge ? 'text-center' : '';
  return (
    <>
      <h3
        dir="auto"
        lang={titleLang(song)}
        className={`font-semibold text-neutral-900 break-words ${align} ${isLarge ? 'text-2xl sm:text-3xl' : 'text-base'}`}
      >
        {song.title}
      </h3>
      {song.romanized && (
        <p dir="auto" className={`text-neutral-500 break-words ${align} ${isLarge ? 'mt-1' : 'text-sm'}`}>
          {song.romanized}
        </p>
      )}
      <p dir="auto" className={`text-neutral-700 break-words ${align} ${isLarge ? 'mt-2 text-lg' : 'text-sm'}`}>
        <bdi>{song.artist}</bdi>
        {song.artistRomanized && (
          <>
            {' '}
            <bdi className="text-neutral-500">({song.artistRomanized})</bdi>
          </>
        )}
      </p>
    </>
  );
}
