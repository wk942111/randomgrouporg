'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { DecadeGame, type GameState } from './DecadeGame';
import { FilterChips } from './FilterChips';
import { SongTitle } from './SongTitle';
import {
  DECADES,
  GENRES,
  LANGUAGES,
  SONGS,
  SONGS_BY_ID,
  drawFromRound,
  filterSongs,
  songLine,
  youtubeSearchUrl,
  type Genre,
  type Song,
  type SongLanguage,
} from './songs';

type Mode = 'pick' | 'guess';
type CountOption = '1' | '5' | '10';

interface Draw {
  id: number;
  /** 抽取时要求的数量 */
  size: number;
  songs: Song[];
  restarted: boolean;
}

const COUNT_OPTIONS: CountOption[] = ['1', '5', '10'];
const GAME_ROUNDS = 10;
const ROLL_DURATION_MS = 900;
const ROLL_TICK_MS = 80;
const HIDDEN_STORAGE_KEY = 'song-generator-hidden';
const SAVED_STORAGE_KEY = 'song-generator-saved';

const GENRE_COUNTS = Object.fromEntries(
  GENRES.map((genre) => [genre, SONGS.filter((song) => song.genre === genre).length])
) as Record<Genre, number>;
const LANGUAGE_COUNTS = Object.fromEntries(
  LANGUAGES.map((lang) => [lang, SONGS.filter((song) => song.lang === lang).length])
) as Record<SongLanguage, number>;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 读取保存的歌曲 id，忽略已不在曲库中的 */
function loadIds(key: string): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed)).filter(
      (id): id is string => typeof id === 'string' && SONGS_BY_ID.has(id)
    );
  } catch {
    return [];
  }
}

function saveIds(key: string, ids: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // 隐私模式等情况下无法保存，仅在本次访问中生效
  }
}

function toSongs(ids: readonly string[]): Song[] {
  return ids.flatMap((id) => SONGS_BY_ID.get(id) ?? []);
}

export function SongGenerator() {
  const t = useTranslations('tools.songGenerator.ui');
  const filtersId = useId();

  const [mode, setMode] = useState<Mode>('pick');
  const [count, setCount] = useState<CountOption>('1');
  const [decades, setDecades] = useState<number[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [languages, setLanguages] = useState<SongLanguage[]>([]);
  // 手机端筛选默认收起，桌面端始终显示
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [draw, setDraw] = useState<Draw | null>(null);
  const [preview, setPreview] = useState<Song | null>(null);
  const [played, setPlayed] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);

  const [game, setGame] = useState<GameState | null>(null);
  const [gamePlayed, setGamePlayed] = useState<string[]>([]);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const drawIdRef = useRef(0);

  const isGuess = mode === 'guess';
  const matches = useMemo(
    // 猜年代时不按年代筛选，否则等于提示答案
    () => filterSongs({ decades: isGuess ? [] : decades, genres, languages }),
    [isGuess, decades, genres, languages]
  );
  const pool = useMemo(
    () => (isGuess ? matches : matches.filter((song) => !hidden.includes(song.id))),
    [isGuess, matches, hidden]
  );
  const hiddenCount = matches.length - pool.length;
  const remaining = pool.filter((song) => !played.includes(song.id)).length;
  const isRolling = preview !== null;
  const hasFilters = (!isGuess && decades.length > 0) || genres.length > 0 || languages.length > 0;

  useEffect(() => {
    setHidden(loadIds(HIDDEN_STORAGE_KEY));
    setSaved(loadIds(SAVED_STORAGE_KEY));
    const timers = timersRef.current;
    return () => {
      window.clearInterval(timers.interval);
      window.clearTimeout(timers.timeout);
    };
  }, []);

  const updateHidden = (next: string[]) => {
    setHidden(next);
    saveIds(HIDDEN_STORAGE_KEY, next);
  };

  const updateSaved = (next: string[]) => {
    setSaved(next);
    saveIds(SAVED_STORAGE_KEY, next);
  };

  const toggleId = (ids: readonly string[], id: string) =>
    ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];

  const resetFilters = () => {
    setDecades([]);
    setGenres([]);
    setLanguages([]);
  };

  const handleDraw = () => {
    if (isRolling || pool.length === 0) return;

    const size = Number(count);
    const result = drawFromRound(pool, played, size, draw?.songs.map((song) => song.id));
    const finish = () => {
      window.clearInterval(timersRef.current.interval);
      setPreview(null);
      setPlayed(result.played);
      drawIdRef.current += 1;
      setDraw({
        id: drawIdRef.current,
        size,
        songs: result.picked,
        restarted: result.restarted && pool.length > size,
      });
    };

    // 歌单直接列出，只有单曲有翻动动画
    if (size > 1 || pool.length === 1 || prefersReducedMotion()) {
      finish();
      return;
    }
    setPreview(pool[randomInt(pool.length)]);
    timersRef.current.interval = window.setInterval(
      () => setPreview(pool[randomInt(pool.length)]),
      ROLL_TICK_MS
    );
    timersRef.current.timeout = window.setTimeout(finish, ROLL_DURATION_MS);
  };

  const handleStartGame = () => {
    if (pool.length === 0) return;
    const result = drawFromRound(pool, gamePlayed, GAME_ROUNDS, game?.songs.map((song) => song.id));
    setGamePlayed(result.played);
    setGame({ songs: result.picked, answers: [], index: 0 });
  };

  const toText = (songs: readonly Song[]) =>
    songs.length === 1
      ? songLine(songs[0])
      : songs.map((song, index) => `${index + 1}. ${songLine(song)}`).join('\n');

  const toCsv = (songs: readonly Song[]) =>
    [
      [t('csvTitle'), t('csvArtist'), t('csvYear'), t('csvGenre'), t('csvLanguage')],
      ...songs.map((song) => [
        song.romanized ? `${song.title} (${song.romanized})` : song.title,
        song.artistRomanized ? `${song.artist} (${song.artistRomanized})` : song.artist,
        String(song.year),
        t(`genres.${song.genre}`),
        t(`languages.${song.lang}`),
      ]),
    ]
      .map((row) => row.map(csvCell).join(','))
      .join('\n');

  const toolbarLabels = {
    copy: t('copyButton'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const renderSong = (song: Song, isLarge: boolean) => {
    const isSaved = saved.includes(song.id);
    const isHidden = hidden.includes(song.id);
    // 歌单每行有三个操作，用小号按钮；.btn 的内边距是固定的，这里不用
    const actionClass = (isOn = false) =>
      `inline-flex items-center justify-center rounded-lg border font-medium ${
        isLarge ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs'
      } ${
        isOn
          ? 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100'
          : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
      }`;
    return (
      <article className={isLarge ? 'w-full bg-white rounded-xl shadow-sm p-6 sm:p-8 text-center' : 'min-w-0 flex-1'}>
        <div className={isHidden ? 'opacity-50' : ''}>
          <SongTitle song={song} isLarge={isLarge} />
          <p
            dir="auto"
            className={`text-sm text-neutral-500 ${isLarge ? 'mt-3 text-center' : 'mt-1'}`}
          >
            <bdi className="font-medium text-neutral-700">{song.year}</bdi> ·{' '}
            <bdi>{t(`genres.${song.genre}`)}</bdi> · <bdi>{t(`languages.${song.lang}`)}</bdi>
          </p>
        </div>
        <div className={`flex flex-wrap gap-2 ${isLarge ? 'mt-5 justify-center' : 'mt-2'}`}>
          <a
            href={youtubeSearchUrl(song)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className={actionClass()}
          >
            {t('youtube')}
          </a>
          <button
            type="button"
            aria-pressed={isSaved}
            onClick={() => updateSaved(toggleId(saved, song.id))}
            className={actionClass(isSaved)}
          >
            {isSaved ? t('savedState') : t('saveButton')}
          </button>
          <button
            type="button"
            onClick={() => updateHidden(toggleId(hidden, song.id))}
            className={actionClass(isHidden)}
          >
            {isHidden ? t('hideUndo') : t('hideButton')}
          </button>
        </div>
      </article>
    );
  };

  /** 已收藏 / 已隐藏列表中的一行 */
  const renderRow = (song: Song, actionLabel: string, onAction: () => void) => (
    <li key={song.id} className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="min-w-0 break-words text-neutral-700">
        <bdi>{song.title}</bdi> – <bdi>{song.artist}</bdi> <bdi>({song.year})</bdi>
      </span>
      <button
        type="button"
        aria-label={`${actionLabel}: ${song.title}`}
        onClick={onAction}
        className="shrink-0 text-primary-700 hover:text-primary-800 underline underline-offset-2"
      >
        {actionLabel}
      </button>
    </li>
  );

  const savedSongs = toSongs(saved);
  const hiddenSongs = toSongs(hidden);
  const selectedText = (labels: string[], anyLabel: string) => (labels.length > 0 ? labels.join(', ') : anyLabel);
  const detailsClass = 'rounded-lg border border-neutral-200 px-4 py-3';

  return (
    <div className="card p-6 bg-white space-y-6">
      <OptionToggle
        label={t('modeLabel')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'pick', label: t('modePick') },
          { value: 'guess', label: t('modeGuess') },
        ]}
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          {!isGuess && (
            <OptionToggle
              label={t('countLabel')}
              value={count}
              onChange={setCount}
              options={COUNT_OPTIONS.map((value) => ({
                value,
                label: value === '1' ? t('countOne') : t('countMany', { count: Number(value) }),
              }))}
            />
          )}

          <button
            type="button"
            onClick={isGuess ? handleStartGame : handleDraw}
            disabled={pool.length === 0 || (!isGuess && isRolling)}
            className="btn btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isGuess
              ? game
                ? t('guessRestart')
                : t('guessStart')
              : count === '1'
                ? t('generateOne')
                : t('generateMany')}
          </button>

          {pool.length === 0 && (
            <p dir="auto" role="status" className="text-sm text-red-700">
              {matches.length === 0 ? t('noMatch') : t('allHidden')}
            </p>
          )}

          <button
            type="button"
            aria-expanded={isFilterOpen}
            aria-controls={filtersId}
            onClick={() => setIsFilterOpen((current) => !current)}
            className="btn btn-secondary w-full lg:hidden"
          >
            {isFilterOpen ? t('filtersClose') : t('filtersOpen')}
          </button>

          <div id={filtersId} className={`space-y-4 ${isFilterOpen ? '' : 'hidden lg:block'}`}>
            {isGuess ? (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('guessFilterNote')}
              </p>
            ) : (
              <fieldset className="space-y-2">
                <legend className="block text-sm font-medium text-neutral-700">{t('decadesLabel')}</legend>
                <FilterChips
                  anyLabel={t('anyDecade')}
                  options={DECADES.map((decade) => ({
                    value: decade,
                    label: t('decade', { decade: String(decade) }),
                  }))}
                  selected={decades}
                  onChange={setDecades}
                />
              </fieldset>
            )}

            <details className={detailsClass}>
              <summary dir="auto" className="cursor-pointer text-sm font-medium text-neutral-700">
                {t('genresSummary', {
                  value: selectedText(genres.map((genre) => t(`genres.${genre}`)), t('anyGenre')),
                })}
              </summary>
              <div className="mt-3">
                <FilterChips
                  anyLabel={t('anyGenre')}
                  options={GENRES.map((genre) => ({
                    value: genre,
                    label: t(`genres.${genre}`),
                    count: GENRE_COUNTS[genre],
                  }))}
                  selected={genres}
                  onChange={setGenres}
                />
              </div>
            </details>

            <details className={detailsClass}>
              <summary dir="auto" className="cursor-pointer text-sm font-medium text-neutral-700">
                {t('languagesSummary', {
                  value: selectedText(languages.map((lang) => t(`languages.${lang}`)), t('anyLanguage')),
                })}
              </summary>
              <div className="mt-3">
                <FilterChips
                  anyLabel={t('anyLanguage')}
                  options={LANGUAGES.map((lang) => ({
                    value: lang,
                    label: t(`languages.${lang}`),
                    count: LANGUAGE_COUNTS[lang],
                  }))}
                  selected={languages}
                  onChange={setLanguages}
                />
              </div>
            </details>

            <div className="rounded-lg bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
              <p dir="auto" className="font-medium">
                {t('available', { count: pool.length, total: SONGS.length })}
              </p>
              {!isGuess && (
                <p dir="auto" className="mt-1 text-neutral-500">
                  {t('remaining', { count: remaining })}
                </p>
              )}
              {hiddenCount > 0 && (
                <p dir="auto" className="mt-1 text-neutral-500">
                  {t('hiddenCount', { count: hiddenCount })}
                </p>
              )}
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {t('resetFilters')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          {isGuess ? (
            <>
              <h2 className="text-lg font-medium text-neutral-900">{t('guessTitle')}</h2>
              <DecadeGame game={game} onChange={setGame} />
            </>
          ) : (
            <>
              <h2 className="text-lg font-medium text-neutral-900">
                {draw && draw.size > 1 ? t('resultsMany') : t('resultsOne')}
              </h2>

              <div
                className="min-h-[340px] bg-neutral-50 rounded-lg p-4 flex flex-col justify-center gap-3"
                aria-live="polite"
                aria-busy={isRolling}
              >
                {preview ? (
                  <div aria-hidden="true" className="w-full bg-white rounded-xl shadow-sm p-6 text-center opacity-70">
                    <p dir="auto" className="text-2xl font-semibold text-neutral-900 truncate text-center">
                      {preview.title}
                    </p>
                    <p dir="auto" className="mt-2 text-neutral-500 truncate text-center">
                      {preview.artist}
                    </p>
                  </div>
                ) : draw ? (
                  <>
                    {draw.restarted && (
                      <p dir="auto" className="text-sm text-neutral-600">
                        {t('newRound')}
                      </p>
                    )}
                    {draw.songs.length < draw.size && (
                      <p dir="auto" className="text-sm text-neutral-600">
                        {t('fewerMatches')}
                      </p>
                    )}
                    {draw.size === 1 ? (
                      renderSong(draw.songs[0], true)
                    ) : (
                      <ol className="w-full divide-y divide-neutral-100 rounded-xl bg-white shadow-sm px-4">
                        {draw.songs.map((song, index) => (
                          <li key={song.id} className="flex gap-3 py-3">
                            <span className="w-6 shrink-0 text-end font-medium text-neutral-400">{index + 1}</span>
                            {renderSong(song, false)}
                          </li>
                        ))}
                      </ol>
                    )}
                  </>
                ) : (
                  <p dir="auto" className="text-center text-neutral-500 px-4">
                    {t('empty')}
                  </p>
                )}
              </div>

              {draw && !isRolling && (
                <div className="flex flex-wrap gap-2">
                  <ResultToolbar
                    getText={() => toText(draw.songs)}
                    getCsv={() => toCsv(draw.songs)}
                    fileName="random_songs"
                    labels={toolbarLabels}
                  />
                  {draw.songs.length > 1 && (
                    <button
                      type="button"
                      disabled={draw.songs.every((song) => saved.includes(song.id))}
                      onClick={() =>
                        updateSaved(Array.from(new Set([...saved, ...draw.songs.map((song) => song.id)])))
                      }
                      className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {t('saveAll')}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 收藏与排除（保存在本机浏览器） */}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <details className={`${detailsClass} min-w-0`}>
          <summary className="cursor-pointer text-sm font-medium text-neutral-700">
            {t('savedTitle', { count: saved.length })}
          </summary>
          <div className="mt-3 space-y-3">
            <p dir="auto" className="text-sm text-neutral-500">
              {saved.length > 0 ? t('savedNote') : t('savedEmpty')}
            </p>
            {saved.length > 0 && (
              <>
                <ResultToolbar
                  getText={() => toText(savedSongs)}
                  getCsv={() => toCsv(savedSongs)}
                  fileName="saved_songs"
                  labels={toolbarLabels}
                />
                <ul className="divide-y divide-neutral-100 max-h-72 overflow-y-auto">
                  {savedSongs.map((song) =>
                    renderRow(song, t('remove'), () => updateSaved(saved.filter((id) => id !== song.id)))
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() => updateSaved([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearSaved')}
                </button>
              </>
            )}
          </div>
        </details>

        <details className={`${detailsClass} min-w-0`}>
          <summary className="cursor-pointer text-sm font-medium text-neutral-700">
            {t('hiddenTitle', { count: hidden.length })}
          </summary>
          <div className="mt-3 space-y-3">
            <p dir="auto" className="text-sm text-neutral-500">
              {hidden.length > 0 ? t('hiddenNote') : t('hiddenEmpty')}
            </p>
            {hidden.length > 0 && (
              <>
                <ul className="divide-y divide-neutral-100 max-h-72 overflow-y-auto">
                  {hiddenSongs.map((song) =>
                    renderRow(song, t('restore'), () => updateHidden(hidden.filter((id) => id !== song.id)))
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() => updateHidden([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('restoreAll')}
                </button>
              </>
            )}
          </div>
        </details>
      </div>
    </div>
  );
}
