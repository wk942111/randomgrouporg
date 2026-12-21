'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  ALBUM_CATALOG,
  ALBUM_DECADES,
  ALBUM_GENRES,
  type AlbumDecade,
  type AlbumGenre,
  type AlbumRecord,
} from '@/utils/albumCatalog';
import { shuffle } from '@/utils/random';
import { copyText, csvCell, downloadText } from '@/utils/download';

interface ListenLogEntry {
  albumId: string;
  listenedAt: string;
  rating: number; // 0 = unrated, 1-5 stars
  note: string;
}

type ListenLogMap = Record<string, ListenLogEntry>;

const STORAGE_KEY = 'rg_album_club_log_v1';
const DRAW_COUNT_OPTIONS = [1, 3, 4, 5] as const;

type GenreUiKey =
  | 'genreRock'
  | 'genreJazz'
  | 'genreSoulRnb'
  | 'genreHipHop'
  | 'genreElectronic'
  | 'genreFolkIndie'
  | 'genrePop'
  | 'genreMetalPunk'
  | 'genreClassicalAmbient';

const GENRE_KEY_MAP: Record<AlbumGenre, GenreUiKey> = {
  rock: 'genreRock',
  jazz: 'genreJazz',
  'soul-rnb': 'genreSoulRnb',
  'hip-hop': 'genreHipHop',
  electronic: 'genreElectronic',
  'folk-indie': 'genreFolkIndie',
  pop: 'genrePop',
  'metal-punk': 'genreMetalPunk',
  'classical-ambient': 'genreClassicalAmbient',
};

function readLogFromStorage(): ListenLogMap {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: ListenLogMap = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const item = val as Partial<ListenLogEntry>;
      result[key] = {
        albumId: typeof item.albumId === 'string' ? item.albumId : key,
        listenedAt: typeof item.listenedAt === 'string' ? item.listenedAt : '',
        rating:
          typeof item.rating === 'number' && item.rating >= 0 && item.rating <= 5
            ? Math.round(item.rating)
            : 0,
        note: typeof item.note === 'string' ? item.note.slice(0, 240) : '',
      };
    }
    return result;
  } catch {
    return {};
  }
}

function writeLogToStorage(log: ListenLogMap): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

/** 纯 CSS/SVG 黑胶唱片 + 几何艺术封套（零外部网络请求） */
function VinylSleeveArt({ album, compact = false }: { album: AlbumRecord; compact?: boolean }) {
  const [c1, c2, c3] = album.palette;
  const monogram = album.artist
    .replace(/^The\s+/i, '')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 select-none ${
        compact ? 'w-24 h-20' : 'w-36 h-28 sm:w-44 sm:h-32'
      }`}
    >
      {/* 伸出的黑胶圆盘 */}
      <svg
        viewBox="0 0 120 120"
        className={`absolute top-1/2 -translate-y-1/2 end-0 ${
          compact ? 'w-16 h-16' : 'w-24 h-24 sm:w-28 sm:h-28'
        }`}
      >
        <circle cx="60" cy="60" r="58" fill="#171717" />
        <circle cx="60" cy="60" r="52" fill="none" stroke="#2e2e2e" strokeWidth="1" />
        <circle cx="60" cy="60" r="45" fill="none" stroke="#262626" strokeWidth="1" />
        <circle cx="60" cy="60" r="38" fill="none" stroke="#333333" strokeWidth="1" />
        <circle cx="60" cy="60" r="31" fill="none" stroke="#262626" strokeWidth="1" />
        <circle cx="60" cy="60" r="21" fill={c2} />
        <circle cx="60" cy="60" r="14" fill={c3} fillOpacity="0.35" />
        <circle cx="60" cy="60" r="4" fill="#fafafa" />
      </svg>

      {/* 左侧方形唱片封套 */}
      <div
        className={`relative z-10 overflow-hidden rounded-lg shadow-md border border-black/15 flex flex-col justify-between p-2 ${
          compact ? 'w-20 h-20' : 'w-28 h-28 sm:w-32 sm:h-32'
        }`}
        style={{
          background: `linear-gradient(135deg, ${c1} 0%, ${c2} 65%, ${c3} 100%)`,
        }}
      >
        <div
          className="pointer-events-none absolute -top-5 -end-5 rounded-full opacity-25"
          style={{
            width: compact ? '3.5rem' : '5rem',
            height: compact ? '3.5rem' : '5rem',
            backgroundColor: c3,
          }}
        />
        <div className="relative flex items-center justify-between gap-1">
          <span
            dir="ltr"
            className="rounded bg-black/45 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums"
          >
            {album.year}
          </span>
          <span
            dir="ltr"
            className="text-[10px] font-semibold tracking-wider text-white/80 uppercase"
          >
            LP
          </span>
        </div>
        <div className="relative">
          <span
            dir="ltr"
            className={`block font-black tracking-tight text-white/95 leading-none ${
              compact ? 'text-xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {monogram}
          </span>
          <span
            dir="ltr"
            className="mt-1 block truncate text-[10px] font-medium text-white/85"
          >
            {album.decade}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RandomAlbumGenerator() {
  const t = useTranslations('tools.randomAlbumGenerator.ui');

  const [selectedDecade, setSelectedDecade] = useState<AlbumDecade | 'all'>('all');
  const [selectedGenre, setSelectedGenre] = useState<AlbumGenre | 'all'>('all');
  const [drawCount, setDrawCount] = useState<number>(1);
  const [excludeListened, setExcludeListened] = useState<boolean>(true);
  const [listenLog, setListenLog] = useState<ListenLogMap>({});
  const [drawnAlbums, setDrawnAlbums] = useState<AlbumRecord[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [showLogPanel, setShowLogPanel] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [poolExhaustedError, setPoolExhaustedError] = useState<boolean>(false);

  // 客户端安全加载 localStorage，并在首次挂载时抽 1 张初始推荐
  useEffect(() => {
    const saved = readLogFromStorage();
    setListenLog(saved);
    const initialPool = ALBUM_CATALOG.filter((a) => !saved[a.id]);
    const pool = initialPool.length > 0 ? initialPool : [...ALBUM_CATALOG];
    setDrawnAlbums(shuffle(pool).slice(0, 1));
  }, []);

  const albumById = useMemo(() => {
    const map = new Map<string, AlbumRecord>();
    for (const album of ALBUM_CATALOG) {
      map.set(album.id, album);
    }
    return map;
  }, []);

  const matchingAlbums = useMemo(() => {
    return ALBUM_CATALOG.filter((album) => {
      if (selectedDecade !== 'all' && album.decade !== selectedDecade) return false;
      if (selectedGenre !== 'all' && album.genre !== selectedGenre) return false;
      return true;
    });
  }, [selectedDecade, selectedGenre]);

  const eligiblePool = useMemo(() => {
    if (!excludeListened) return matchingAlbums;
    return matchingAlbums.filter((album) => !listenLog[album.id]);
  }, [matchingAlbums, excludeListened, listenLog]);

  const listenedCount = useMemo(() => {
    return Object.keys(listenLog).filter((id) => albumById.has(id)).length;
  }, [listenLog, albumById]);

  const progressPct = Math.round((listenedCount / ALBUM_CATALOG.length) * 100);

  const averageRating = useMemo(() => {
    const rated = Object.values(listenLog).filter(
      (entry) => albumById.has(entry.albumId) && entry.rating > 0,
    );
    if (rated.length === 0) return null;
    const sum = rated.reduce((acc, item) => acc + item.rating, 0);
    return (sum / rated.length).toFixed(1);
  }, [listenLog, albumById]);

  const sortedLogEntries = useMemo(() => {
    return Object.values(listenLog)
      .filter((entry) => albumById.has(entry.albumId))
      .sort((a, b) => b.listenedAt.localeCompare(a.listenedAt));
  }, [listenLog, albumById]);

  const updateLog = useCallback((updater: (prev: ListenLogMap) => ListenLogMap) => {
    setListenLog((prev) => {
      const next = updater(prev);
      writeLogToStorage(next);
      return next;
    });
  }, []);

  const handleDraw = useCallback(() => {
    setCopied(false);
    if (eligiblePool.length === 0) {
      setPoolExhaustedError(true);
      setDrawnAlbums([]);
      return;
    }
    setPoolExhaustedError(false);
    const count = Math.min(drawCount, eligiblePool.length);
    const picked = shuffle(eligiblePool).slice(0, count);
    setDrawnAlbums(picked);
  }, [eligiblePool, drawCount]);

  const handleResetFilters = useCallback(() => {
    setSelectedDecade('all');
    setSelectedGenre('all');
    setPoolExhaustedError(false);
  }, []);

  const toggleListened = useCallback(
    (albumId: string) => {
      updateLog((prev) => {
        const next = { ...prev };
        if (next[albumId]) {
          delete next[albumId];
        } else {
          next[albumId] = {
            albumId,
            listenedAt: new Date().toISOString().slice(0, 10),
            rating: 0,
            note: '',
          };
        }
        return next;
      });
    },
    [updateLog],
  );

  const setAlbumRating = useCallback(
    (albumId: string, rating: number) => {
      updateLog((prev) => {
        const existing = prev[albumId];
        return {
          ...prev,
          [albumId]: {
            albumId,
            listenedAt: existing?.listenedAt || new Date().toISOString().slice(0, 10),
            rating: existing?.rating === rating ? 0 : rating,
            note: existing?.note ?? '',
          },
        };
      });
    },
    [updateLog],
  );

  const setAlbumNote = useCallback(
    (albumId: string, note: string) => {
      const trimmed = note.slice(0, 240);
      updateLog((prev) => {
        const existing = prev[albumId];
        return {
          ...prev,
          [albumId]: {
            albumId,
            listenedAt: existing?.listenedAt || new Date().toISOString().slice(0, 10),
            rating: existing?.rating ?? 0,
            note: trimmed,
          },
        };
      });
    },
    [updateLog],
  );

  const handleCopyList = useCallback(async () => {
    if (drawnAlbums.length === 0) return;
    const lines = drawnAlbums.map((album, idx) => {
      const entry = listenLog[album.id];
      const ratingPart = entry && entry.rating > 0 ? ` [${entry.rating}/5]` : '';
      return `${idx + 1}. ${album.artist} — ${album.title} (${album.year}, ${album.subgenre}, ${album.runtimeMin} min)${ratingPart}`;
    });
    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [drawnAlbums, listenLog]);

  const handleExportCsv = useCallback(() => {
    const headers = [
      t('csvTitle'),
      t('csvArtist'),
      t('csvYear'),
      t('csvGenre'),
      t('csvSubgenre'),
      t('csvRuntime'),
      t('csvStatus'),
      t('csvRating'),
      t('csvDate'),
      t('csvNote'),
    ];
    const rows: string[] = [headers.map(csvCell).join(',')];

    // 优先导出已听打卡日志；若尚无打卡，则导出当前抽出的听歌清单
    const targetList =
      sortedLogEntries.length > 0
        ? sortedLogEntries
            .map((entry) => albumById.get(entry.albumId))
            .filter((item): item is AlbumRecord => Boolean(item))
        : drawnAlbums;

    for (const album of targetList) {
      const entry = listenLog[album.id];
      const genreLabel = t(GENRE_KEY_MAP[album.genre]);
      rows.push(
        [
          album.title,
          album.artist,
          String(album.year),
          genreLabel,
          album.subgenre,
          String(album.runtimeMin),
          entry ? t('statusListened') : t('statusQueued'),
          entry && entry.rating > 0 ? String(entry.rating) : '',
          entry?.listenedAt ?? '',
          entry?.note ?? '',
        ]
          .map(csvCell)
          .join(','),
      );
    }

    downloadText('album-listening-log.csv', rows.join('\n'), 'text/csv');
  }, [sortedLogEntries, drawnAlbums, listenLog, albumById, t]);

  const handleClearAllLog = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    updateLog(() => ({}));
    setConfirmReset(false);
  }, [confirmReset, updateLog]);

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 筛选与听歌俱乐部控制面板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* 年代筛选 */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('decadeLabel')}
            </span>
            <span dir="ltr" className="text-xs text-neutral-500 tabular-nums">
              {t('poolStatus', {
                matching: matchingAlbums.length,
                eligible: eligiblePool.length,
              })}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('decadeLabel')}>
            <button
              type="button"
              onClick={() => {
                setSelectedDecade('all');
                setPoolExhaustedError(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                selectedDecade === 'all'
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {t('allDecades')}
            </button>
            {ALBUM_DECADES.map((decade) => (
              <button
                key={decade}
                type="button"
                dir="ltr"
                onClick={() => {
                  setSelectedDecade(decade);
                  setPoolExhaustedError(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium tabular-nums transition-colors ${
                  selectedDecade === decade
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {decade}
              </button>
            ))}
          </div>
        </div>

        {/* 流派筛选 */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-semibold text-neutral-800">
            {t('genreLabel')}
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('genreLabel')}>
            <button
              type="button"
              onClick={() => {
                setSelectedGenre('all');
                setPoolExhaustedError(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                selectedGenre === 'all'
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {t('allGenres')}
            </button>
            {ALBUM_GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                dir="auto"
                onClick={() => {
                  setSelectedGenre(genre);
                  setPoolExhaustedError(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  selectedGenre === genre
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {t(GENRE_KEY_MAP[genre])}
              </button>
            ))}
          </div>
        </div>

        {/* 抽取数量 + 自动排除已听开关 + 抽取按钮 */}
        <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <div className="flex items-center gap-2">
              <span dir="auto" className="text-sm font-medium text-neutral-700">
                {t('countLabel')}
              </span>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                {DRAW_COUNT_OPTIONS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    dir="ltr"
                    onClick={() => setDrawCount(count)}
                    className={`px-2.5 py-1 rounded-md text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                      drawCount === count
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none min-w-0">
              <input
                type="checkbox"
                checked={excludeListened}
                onChange={(e) => {
                  setExcludeListened(e.target.checked);
                  setPoolExhaustedError(false);
                }}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="text-sm text-neutral-700 break-words">
                {t('excludeListenedLabel')}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDraw}
              className="btn-primary px-5 py-2.5 text-sm sm:text-base font-semibold flex-1 sm:flex-none"
            >
              {drawCount === 1 ? t('spinSingleButton') : t('spinMultiButton', { count: drawCount })}
            </button>
            {(selectedDecade !== 'all' || selectedGenre !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2.5 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. 抽取结果区（aria-live="polite" + <h2>） */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-4 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 min-w-0">
          <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {drawnAlbums.length > 1
              ? t('resultsMultiHeading', { count: drawnAlbums.length })
              : t('resultsHeading')}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyList}
              disabled={drawnAlbums.length === 0}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 transition-colors"
            >
              {copied ? t('copied') : t('copyButton')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={drawnAlbums.length === 0 && sortedLogEntries.length === 0}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 transition-colors"
            >
              {t('exportCsvButton')}
            </button>
          </div>
        </div>

        {poolExhaustedError ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-2">
            <p dir="auto" className="font-medium break-words">
              {t('emptyPoolMessage')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
              >
                {t('resetFiltersButton')}
              </button>
              {excludeListened && (
                <button
                  type="button"
                  onClick={() => {
                    setExcludeListened(false);
                    setPoolExhaustedError(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 transition-colors"
                >
                  {t('includeListenedButton')}
                </button>
              )}
            </div>
          </div>
        ) : drawnAlbums.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500 py-6 text-center">
            {t('emptyState')}
          </p>
        ) : (
          <div className="space-y-4">
            {drawnAlbums.map((album) => {
              const entry = listenLog[album.id];
              const isListened = Boolean(entry);
              const currentRating = entry?.rating ?? 0;

              return (
                <article
                  key={album.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-4 min-w-0">
                    <VinylSleeveArt album={album} compact={drawnAlbums.length > 1} />

                    <div className="flex-1 min-w-0 space-y-2 w-full">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3
                            dir="auto"
                            className="text-lg sm:text-xl font-bold text-neutral-900 break-words leading-snug"
                          >
                            {album.title}
                          </h3>
                          <p
                            dir="auto"
                            className="text-sm sm:text-base font-medium text-primary-700 break-words"
                          >
                            {album.artist}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleListened(album.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold shrink-0 transition-colors ${
                            isListened
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-white border border-neutral-300 text-neutral-800 hover:bg-neutral-100'
                          }`}
                        >
                          {isListened ? t('markedListenedButton') : t('markListenedButton')}
                        </button>
                      </div>

                      {/* 元数据徽章行 */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          dir="ltr"
                          className="rounded-md bg-neutral-900 text-white px-2 py-0.5 font-semibold tabular-nums"
                        >
                          {album.year}
                        </span>
                        <span
                          dir="auto"
                          className="rounded-md bg-primary-100 text-primary-800 px-2 py-0.5 font-medium"
                        >
                          {t(GENRE_KEY_MAP[album.genre])}
                        </span>
                        <span
                          dir="auto"
                          className="rounded-md bg-neutral-200/80 text-neutral-800 px-2 py-0.5 font-medium"
                        >
                          {album.subgenre}
                        </span>
                        <span
                          dir="ltr"
                          className="rounded-md border border-neutral-200 bg-white text-neutral-700 px-2 py-0.5 font-medium tabular-nums"
                        >
                          {t('runtimeMinutes', { minutes: album.runtimeMin })}
                        </span>
                      </div>

                      {/* 历史影响一句话点评 */}
                      <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                        <span className="font-semibold text-neutral-900">{t('impactLabel')}: </span>
                        {album.impact}
                      </p>
                    </div>
                  </div>

                  {/* 每日听歌俱乐部评分与简短乐评栏 */}
                  <div className="pt-3 border-t border-neutral-200/80 flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span dir="auto" className="text-xs font-semibold text-neutral-600">
                        {t('ratingLabel')}
                      </span>
                      <div className="inline-flex items-center gap-0.5" dir="ltr">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setAlbumRating(album.id, star)}
                            aria-label={t('rateStarAria', { star })}
                            aria-pressed={currentRating >= star}
                            className={`p-0.5 text-lg leading-none transition-transform hover:scale-110 ${
                              currentRating >= star ? 'text-amber-500' : 'text-neutral-300'
                            }`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        dir="auto"
                        value={entry?.note ?? ''}
                        onChange={(e) => setAlbumNote(album.id, e.target.value)}
                        placeholder={t('notePlaceholder')}
                        aria-label={t('noteAriaLabel', { title: album.title })}
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm text-neutral-800 placeholder:text-neutral-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. 每日听歌俱乐部（Album-a-Day Tracker）进度与已听日志 */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 space-y-1">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('trackerHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('trackerProgress', {
                listened: listenedCount,
                total: ALBUM_CATALOG.length,
                percent: progressPct,
              })}
              {averageRating ? ` · ${t('averageRatingLabel', { avg: averageRating })}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowLogPanel((prev) => !prev);
              setConfirmReset(false);
            }}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {showLogPanel
              ? t('hideLogButton')
              : t('showLogButton', { count: listenedCount })}
          </button>
        </div>

        {/* 进度条 */}
        <div
          role="progressbar"
          aria-valuenow={listenedCount}
          aria-valuemin={0}
          aria-valuemax={ALBUM_CATALOG.length}
          aria-label={t('trackerHeading')}
          className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100"
        >
          <div
            className="h-full rounded-full bg-primary-600 transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>

        {/* 展开的已听日志清单 */}
        {showLogPanel && (
          <div className="pt-2 space-y-3 min-w-0">
            {sortedLogEntries.length === 0 ? (
              <p dir="auto" className="text-sm text-neutral-500 py-3">
                {t('emptyLogMessage')}
              </p>
            ) : (
              <>
                <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100 rounded-xl border border-neutral-200">
                  {sortedLogEntries.map((entry) => {
                    const album = albumById.get(entry.albumId);
                    if (!album) return null;
                    return (
                      <div
                        key={entry.albumId}
                        className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                              {album.title}
                            </span>
                            <span dir="auto" className="text-xs text-neutral-500 break-words">
                              — {album.artist}
                            </span>
                            <span dir="ltr" className="text-xs text-neutral-400 tabular-nums">
                              ({album.year})
                            </span>
                          </div>
                          {entry.note && (
                            <p dir="auto" className="text-xs text-neutral-600 break-words">
                              {entry.note}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {entry.rating > 0 && (
                            <span
                              dir="ltr"
                              className="text-xs font-semibold text-amber-600 tabular-nums"
                            >
                              {'★'.repeat(entry.rating)}
                            </span>
                          )}
                          <span dir="ltr" className="text-xs text-neutral-400 tabular-nums">
                            {entry.listenedAt}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleListened(album.id)}
                            className="text-xs font-medium text-neutral-500 hover:text-red-600 transition-colors"
                          >
                            {t('removeLogButton')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    {t('exportCsvButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllLog}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      confirmReset
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'border border-red-200 text-red-700 hover:bg-red-50'
                    }`}
                  >
                    {confirmReset ? t('confirmClearLogButton') : t('clearLogButton')}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
