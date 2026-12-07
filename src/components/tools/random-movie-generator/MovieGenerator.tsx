'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { randomInt, shuffle } from '@/utils/random';
import { copyText } from '@/utils/download';
import {
  DECADES,
  GENRES,
  MOVIES,
  MOVIES_BY_ID,
  filterMovies,
  type Genre,
  type Movie,
  type MovieTexts,
} from './movies';

type Mode = 'one' | 'three';
type RuntimeOption = 'any' | '90' | '120' | '150';

interface Draw {
  id: number;
  mode: Mode;
  movies: Movie[];
  /** 三选一模式下用户选中的影片 */
  pickedId: string | null;
}

const RUNTIME_OPTIONS: RuntimeOption[] = ['any', '90', '120', '150'];
const OPTIONS_COUNT = 3;
const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 900;
const ROLL_TICK_MS = 80;
const SEEN_STORAGE_KEY = 'movie-generator-seen';

const GENRE_COUNTS = Object.fromEntries(
  GENRES.map((genre) => [genre, MOVIES.filter((movie) => movie.genres.includes(genre)).length])
) as Record<Genre, number>;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 读取“看过”列表，忽略已不在片单中的 id */
function loadSeen(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(SEEN_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed)).filter(
      (id): id is string => typeof id === 'string' && MOVIES_BY_ID.has(id)
    );
  } catch {
    return [];
  }
}

function saveSeen(ids: string[]): void {
  try {
    window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // 隐私模式等情况下无法保存，仅在本次访问中生效
  }
}

function toggleItem<T>(items: readonly T[], item: T): T[] {
  return items.includes(item) ? items.filter((value) => value !== item) : [...items, item];
}

export function MovieGenerator() {
  const t = useTranslations('tools.movieGenerator.ui');
  const titles = t.raw('titles') as MovieTexts;
  const blurbs = t.raw('blurbs') as MovieTexts;
  const familyHintId = useId();

  const [mode, setMode] = useState<Mode>('one');
  const [genres, setGenres] = useState<Genre[]>([]);
  const [decades, setDecades] = useState<number[]>([]);
  const [runtime, setRuntime] = useState<RuntimeOption>('any');
  const [familyOnly, setFamilyOnly] = useState(false);

  const [draw, setDraw] = useState<Draw | null>(null);
  const [preview, setPreview] = useState<Movie[] | null>(null);
  const [history, setHistory] = useState<Draw[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  const timersRef = useRef<{ interval?: number; timeout?: number; copy?: number }>({});
  const drawIdRef = useRef(0);

  const matches = useMemo(
    () =>
      filterMovies({
        genres,
        decades,
        maxRuntime: runtime === 'any' ? null : Number(runtime),
        familyOnly,
      }),
    [genres, decades, runtime, familyOnly]
  );
  const pool = useMemo(() => matches.filter((movie) => !seen.includes(movie.id)), [matches, seen]);
  const hiddenCount = matches.length - pool.length;
  const isRolling = preview !== null;
  const hasFilters = genres.length > 0 || decades.length > 0 || runtime !== 'any' || familyOnly;

  const stopRolling = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
  };

  useEffect(() => {
    setSeen(loadSeen());
    const timers = timersRef.current;
    return () => {
      window.clearInterval(timers.interval);
      window.clearTimeout(timers.timeout);
      window.clearTimeout(timers.copy);
    };
  }, []);

  const titleOf = (movie: Movie) => titles[movie.id] ?? movie.title;
  const hasEnglishTitle = (movie: Movie) => titleOf(movie) !== movie.title;
  const genreText = (movie: Movie) => movie.genres.map((genre) => t(`genres.${genre}`)).join(' · ');

  const updateSeen = (next: string[]) => {
    setSeen(next);
    saveSeen(next);
  };

  const resetFilters = () => {
    setGenres([]);
    setDecades([]);
    setRuntime('any');
    setFamilyOnly(false);
  };

  const finish = (movies: Movie[]) => {
    stopRolling();
    setPreview(null);
    drawIdRef.current += 1;
    const next: Draw = { id: drawIdRef.current, mode, movies, pickedId: null };
    setDraw(next);
    setHistory((current) => [next, ...current].slice(0, HISTORY_SIZE));
  };

  const handleDraw = () => {
    if (isRolling || pool.length === 0) return;
    setIsCopied(false);

    const size = mode === 'one' ? 1 : OPTIONS_COUNT;
    // 影片足够时避开上一次的结果，避免连续重复
    const previousIds = draw?.movies.map((movie) => movie.id) ?? [];
    const fresh = pool.filter((movie) => !previousIds.includes(movie.id));
    const picked = shuffle(fresh.length >= size ? fresh : pool).slice(0, size);

    if (prefersReducedMotion() || pool.length === 1) {
      finish(picked);
      return;
    }

    const randomPreview = () => picked.map(() => pool[randomInt(pool.length)]);
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(() => setPreview(randomPreview()), ROLL_TICK_MS);
    timersRef.current.timeout = window.setTimeout(() => finish(picked), ROLL_DURATION_MS);
  };

  const handlePick = (movie: Movie) => {
    if (!draw) return;
    const next: Draw = { ...draw, pickedId: draw.pickedId === movie.id ? null : movie.id };
    setIsCopied(false);
    setDraw(next);
    setHistory((current) => current.map((entry) => (entry.id === next.id ? next : entry)));
  };

  const describe = (movie: Movie): string => {
    const name = hasEnglishTitle(movie) ? `${titleOf(movie)} / ${movie.title}` : movie.title;
    const details = `${name} (${movie.year}) · ${t('runtime', { minutes: movie.runtime })} · ${genreText(movie)}`;
    return `${details}\n${blurbs[movie.id] ?? ''}`.trim();
  };

  const handleCopy = async () => {
    if (!draw) return;
    const picked = draw.movies.filter((movie) => movie.id === draw.pickedId);
    const ok = await copyText((picked.length ? picked : draw.movies).map(describe).join('\n\n'));
    setIsCopied(ok);
    window.clearTimeout(timersRef.current.copy);
    timersRef.current.copy = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;

  const renderSeenButton = (movie: Movie) => {
    const isSeen = seen.includes(movie.id);
    return (
      <button
        type="button"
        onClick={() => updateSeen(toggleItem(seen, movie.id))}
        className={`btn text-sm py-2 px-4 ${
          isSeen ? 'bg-primary-50 text-primary-700 hover:bg-primary-100' : 'btn-secondary'
        }`}
      >
        {isSeen ? t('seenUndo') : t('seenButton')}
      </button>
    );
  };

  const renderMovie = (movie: Movie, isLarge: boolean) => {
    const isPicked = draw?.pickedId === movie.id;
    const isDimmed = !isLarge && Boolean(draw?.pickedId) && !isPicked;
    return (
      <article
        className={`w-full min-w-0 bg-white rounded-xl shadow-sm border-2 transition motion-reduce:transition-none ${
          isLarge ? 'p-6 sm:p-8 text-center' : 'p-5'
        } ${isPicked ? 'border-primary-600' : 'border-transparent'} ${isDimmed ? 'opacity-60' : ''}`}
      >
        {isPicked && (
          <p className="mb-2 inline-block rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white">
            {t('picked')}
          </p>
        )}
        <h3
          dir="auto"
          className={`font-semibold text-neutral-900 break-words ${
            isLarge ? 'text-2xl sm:text-3xl text-center' : 'text-lg'
          }`}
        >
          {titleOf(movie)}
        </h3>
        {hasEnglishTitle(movie) && (
          <p lang="en" dir="auto" className={`mt-1 text-neutral-500 break-words ${isLarge ? 'text-center' : 'text-sm'}`}>
            {movie.title}
          </p>
        )}
        <p className="mt-2 text-sm font-medium text-neutral-600">
          <bdi>{movie.year}</bdi> · <bdi>{t('runtime', { minutes: movie.runtime })}</bdi>
        </p>
        <ul className={`mt-3 flex flex-wrap gap-2 text-xs font-medium ${isLarge ? 'justify-center' : ''}`}>
          {movie.genres.map((genre) => (
            <li key={genre} className="rounded-full bg-primary-50 px-3 py-1 text-primary-700">
              {t(`genres.${genre}`)}
            </li>
          ))}
          {movie.family && (
            <li className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-700">{t('familyBadge')}</li>
          )}
        </ul>
        <p dir="auto" className={`mt-4 text-neutral-700 ${isLarge ? 'text-lg text-center' : 'text-sm'}`}>
          {blurbs[movie.id]}
        </p>
        <div className={`mt-5 flex flex-wrap gap-2 ${isLarge ? 'justify-center' : ''}`}>
          {!isLarge && (
            <button
              type="button"
              onClick={() => handlePick(movie)}
              className="btn btn-primary text-sm py-2 px-4"
            >
              {isPicked ? t('unpick') : t('pickThis')}
            </button>
          )}
          {renderSeenButton(movie)}
        </div>
      </article>
    );
  };

  const isChoosing = draw?.mode === 'three' && !draw.pickedId && !isRolling;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 筛选 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'one', label: t('modeOne') },
              { value: 'three', label: t('modeThree') },
            ]}
          />

          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('genresLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={genres.length === 0}
                onClick={() => setGenres([])}
                className={chipClass(genres.length === 0)}
              >
                {t('anyGenre')}
              </button>
              {GENRES.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={genres.includes(genre)}
                  onClick={() => setGenres((current) => toggleItem(current, genre))}
                  className={chipClass(genres.includes(genre))}
                >
                  {t(`genres.${genre}`)} <span className="text-xs opacity-70">({GENRE_COUNTS[genre]})</span>
                </button>
              ))}
            </div>
            <p className="text-sm text-neutral-500">{t('genresHint')}</p>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('decadesLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={decades.length === 0}
                onClick={() => setDecades([])}
                className={chipClass(decades.length === 0)}
              >
                {t('anyDecade')}
              </button>
              {DECADES.map((decade) => (
                <button
                  key={decade}
                  type="button"
                  aria-pressed={decades.includes(decade)}
                  onClick={() => setDecades((current) => toggleItem(current, decade))}
                  className={chipClass(decades.includes(decade))}
                >
                  {t('decade', { decade: String(decade) })}
                </button>
              ))}
            </div>
          </fieldset>

          <OptionToggle
            label={t('runtimeLabel')}
            value={runtime}
            onChange={setRuntime}
            options={RUNTIME_OPTIONS.map((value) => ({
              value,
              label: value === 'any' ? t('anyRuntime') : t('maxRuntime', { minutes: Number(value) }),
            }))}
          />

          <div className="space-y-1">
            <label className="inline-flex items-center gap-3 text-sm font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={familyOnly}
                onChange={(event) => setFamilyOnly(event.target.checked)}
                aria-describedby={familyHintId}
                className="h-5 w-5 shrink-0 rounded border-neutral-300 accent-primary-600"
              />
              {t('familyToggle')}
            </label>
            <p id={familyHintId} className="text-sm text-neutral-500">
              {t('familyHint')}
            </p>
          </div>

          <div className="rounded-lg bg-neutral-50 px-4 py-3 text-sm text-neutral-700" aria-live="polite">
            <p className="font-medium">{t('available', { count: pool.length, total: MOVIES.length })}</p>
            {hiddenCount > 0 && (
              <p className="mt-1 text-neutral-500">{t('hiddenSeen', { count: hiddenCount })}</p>
            )}
            {pool.length === 0 && (
              <p className="mt-1 text-red-700">{matches.length === 0 ? t('noMatch') : t('allSeen')}</p>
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

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">
              {isChoosing ? t('chooseTitle') : t('resultsTitle')}
            </h2>
            {draw && !isRolling && (
              <button type="button" onClick={handleCopy} className="btn btn-secondary text-sm py-2 px-4">
                {isCopied ? t('copied') : t('copyButton')}
              </button>
            )}
          </div>

          {/* 筛选项较多，按钮放在结果上方，桌面端不用滚动就能点到 */}
          <button
            type="button"
            onClick={handleDraw}
            disabled={isRolling || pool.length === 0}
            className="btn btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {draw ? t('regenerateButton') : t('generateButton')}
          </button>

          <div
            className="min-h-[320px] bg-neutral-50 rounded-lg p-4 flex flex-col justify-center gap-3"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {preview ? (
              preview.map((movie, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="w-full bg-white rounded-xl shadow-sm p-6 text-center opacity-70"
                >
                  <p
                    dir="auto"
                    className={`font-semibold text-neutral-900 truncate text-center ${
                      preview.length === 1 ? 'text-2xl' : 'text-lg'
                    }`}
                  >
                    {titleOf(movie)}
                  </p>
                  <p className="mt-2 text-sm text-neutral-500">{movie.year}</p>
                </div>
              ))
            ) : draw ? (
              <>
                {draw.mode === 'three' && draw.movies.length < OPTIONS_COUNT && (
                  <p className="text-sm text-neutral-600">{t('fewerMatches')}</p>
                )}
                {draw.movies.map((movie) => (
                  <div key={`${draw.id}-${movie.id}`} className="w-full min-w-0">
                    {renderMovie(movie, draw.mode === 'one')}
                  </div>
                ))}
              </>
            ) : (
              <p className="text-center text-neutral-400 px-4">{t('empty')}</p>
            )}
          </div>

          {/* 历史 */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>
            {history.length > 0 ? (
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                {history.map((entry) => (
                  <li key={entry.id} className="px-3 py-2 text-sm text-neutral-700 break-words">
                    {entry.movies.map((movie, index) => (
                      <span key={movie.id}>
                        {index > 0 && <span className="text-neutral-400"> / </span>}
                        <bdi className={entry.pickedId === movie.id ? 'font-semibold text-primary-700' : ''}>
                          {entry.pickedId === movie.id && '✓ '}
                          {titleOf(movie)} ({movie.year})
                        </bdi>
                      </span>
                    ))}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>

          {/* 看过的影片（保存在本机浏览器） */}
          <details className="rounded-lg border border-neutral-100 px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-neutral-700">
              {t('seenTitle', { count: seen.length })}
            </summary>
            <div className="mt-3 space-y-3">
              <p className="text-sm text-neutral-500">{seen.length > 0 ? t('seenNote') : t('seenEmpty')}</p>
              {seen.length > 0 && (
                <>
                  <ul className="divide-y divide-neutral-100 max-h-72 overflow-y-auto">
                    {seen.map((id) => {
                      const movie = MOVIES_BY_ID.get(id);
                      if (!movie) return null;
                      return (
                        <li key={id} className="flex items-center justify-between gap-3 py-2 text-sm">
                          <bdi className="min-w-0 break-words text-neutral-700">
                            {titleOf(movie)} ({movie.year})
                          </bdi>
                          <button
                            type="button"
                            aria-label={`${t('restore')}: ${titleOf(movie)}`}
                            onClick={() => updateSeen(seen.filter((value) => value !== id))}
                            className="shrink-0 text-primary-700 hover:text-primary-800 underline underline-offset-2"
                          >
                            {t('restore')}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => updateSeen([])}
                    className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                  >
                    {t('clearSeen')}
                  </button>
                </>
              )}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
