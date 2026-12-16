'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  ANIME_CATALOG,
  ANIME_DECADES,
  ANIME_GENRES,
  ANIME_LENGTHS,
  ANIME_STATUSES,
  drawRandomAnime,
  estimateWatchHours,
  filterAnimeCatalog,
  type AnimeDecade,
  type AnimeFilterOptions,
  type AnimeGenre,
  type AnimeItem,
  type AnimeLength,
  type AnimeStatus,
} from '@/utils/animeCatalog';

const WATCHED_STORAGE_KEY = 'rg_anime_watched_v1';
const WATCHLIST_STORAGE_KEY = 'rg_anime_watchlist_v1';

const BATCH_OPTIONS = [1, 3, 5] as const;
type BatchSize = (typeof BATCH_OPTIONS)[number];
type ActiveTab = 'picks' | 'watchlist';

const DEFAULT_FILTERS: AnimeFilterOptions = {
  genre: 'all',
  decade: 'all',
  length: 'all',
  status: 'all',
};

const CATALOG_BY_ID = new Map<string, AnimeItem>(ANIME_CATALOG.map((item) => [item.id, item]));

function readStoredIdList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && CATALOG_BY_ID.has(id));
  } catch {
    return [];
  }
}

function writeStoredIdList(key: string, ids: readonly string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function RandomAnimeGenerator() {
  const t = useTranslations('tools.randomAnimeGenerator.ui');

  const [filters, setFilters] = useState<AnimeFilterOptions>(DEFAULT_FILTERS);
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [excludeWatched, setExcludeWatched] = useState(true);
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [showWatchedList, setShowWatchedList] = useState(false);
  const [picks, setPicks] = useState<AnimeItem[]>([]);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('picks');
  const [storageReady, setStorageReady] = useState(false);

  // Read localStorage strictly on mount to avoid SSR hydration mismatches.
  useEffect(() => {
    setWatchedIds(readStoredIdList(WATCHED_STORAGE_KEY));
    setWatchlistIds(readStoredIdList(WATCHLIST_STORAGE_KEY));
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    writeStoredIdList(WATCHED_STORAGE_KEY, watchedIds);
  }, [storageReady, watchedIds]);

  useEffect(() => {
    if (!storageReady) return;
    writeStoredIdList(WATCHLIST_STORAGE_KEY, watchlistIds);
  }, [storageReady, watchlistIds]);

  const watchedSet = useMemo(() => new Set(watchedIds), [watchedIds]);
  const watchlistSet = useMemo(() => new Set(watchlistIds), [watchlistIds]);

  const eligiblePool = useMemo(
    () => filterAnimeCatalog(filters, watchedSet, !excludeWatched),
    [filters, watchedSet, excludeWatched],
  );

  const matchingIgnoringWatched = useMemo(
    () => filterAnimeCatalog(filters, watchedSet, true),
    [filters, watchedSet],
  );

  const watchlistItems = useMemo(
    () =>
      watchlistIds
        .map((id) => CATALOG_BY_ID.get(id))
        .filter((item): item is AnimeItem => item !== undefined),
    [watchlistIds],
  );

  const watchedItems = useMemo(
    () =>
      watchedIds
        .map((id) => CATALOG_BY_ID.get(id))
        .filter((item): item is AnimeItem => item !== undefined),
    [watchedIds],
  );

  const totalWatchlistHours = useMemo(() => {
    const sum = watchlistItems.reduce((acc, item) => acc + estimateWatchHours(item), 0);
    return Math.round(sum * 10) / 10;
  }, [watchlistItems]);

  const hasActiveFilters =
    filters.genre !== 'all' ||
    filters.decade !== 'all' ||
    filters.length !== 'all' ||
    filters.status !== 'all';

  const handleDraw = (size: BatchSize = batchSize) => {
    setBatchSize(size);
    const drawn = drawRandomAnime(eligiblePool, size);
    setPicks(drawn);
    setHasDrawn(true);
    setActiveTab('picks');
  };

  const handleSwapPick = (targetId: string) => {
    const currentIds = new Set(picks.map((item) => item.id));
    const candidates = eligiblePool.filter((item) => !currentIds.has(item.id));
    if (candidates.length === 0) return;
    const [replacement] = drawRandomAnime(candidates, 1);
    if (!replacement) return;
    setPicks((prev) => prev.map((item) => (item.id === targetId ? replacement : item)));
  };

  const handleMarkWatched = (itemId: string) => {
    const nextWatched = watchedSet.has(itemId) ? watchedIds : [...watchedIds, itemId];
    setWatchedIds(nextWatched);

    if (excludeWatched) {
      const nextWatchedSet = new Set(nextWatched);
      const currentIds = new Set(picks.map((item) => item.id));
      const nextPool = filterAnimeCatalog(filters, nextWatchedSet, false).filter(
        (item) => !currentIds.has(item.id),
      );
      const [replacement] = drawRandomAnime(nextPool, 1);
      setPicks((prev) =>
        replacement
          ? prev.map((item) => (item.id === itemId ? replacement : item))
          : prev.filter((item) => item.id !== itemId),
      );
    }
  };

  const handleRemoveWatched = (itemId: string) => {
    setWatchedIds((prev) => prev.filter((id) => id !== itemId));
  };

  const handleResetWatched = () => {
    setWatchedIds([]);
    setShowWatchedList(false);
  };

  const handleToggleWatchlist = (itemId: string) => {
    setWatchlistIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const formatLengthBadge = (item: AnimeItem): string => {
    const hours = estimateWatchHours(item);
    if (item.length === 'movie') {
      return t('movieRuntimeBadge', { hours: hours.toFixed(1) });
    }
    return t('seriesRuntimeBadge', { episodes: item.episodes, hours: hours.toFixed(1) });
  };

  const activeExportItems = activeTab === 'watchlist' ? watchlistItems : picks;

  const formatExportText = (): string => {
    if (activeExportItems.length === 0) return '';
    return activeExportItems
      .map((item, idx) => {
        const genreText = item.genres.map((g) => t(`genres.${g}`)).join(' / ');
        const statusText = t(`statuses.${item.status}`);
        const runtime = formatLengthBadge(item);
        const romajiSuffix = item.romaji !== item.title ? ` (${item.romaji})` : '';
        return `${idx + 1}. ${item.title}${romajiSuffix} [${item.year} · ${genreText} · ${runtime} · ${statusText}]\n   ${item.hook}`;
      })
      .join('\n\n');
  };

  const formatExportCsv = (): string => {
    const header = [
      t('csvTitle'),
      t('csvRomaji'),
      t('csvGenres'),
      t('csvYear'),
      t('csvEpisodes'),
      t('csvEstHours'),
      t('csvStatus'),
      t('csvHook'),
    ]
      .map(csvCell)
      .join(',');

    const rows = activeExportItems.map((item) =>
      [
        item.title,
        item.romaji,
        item.genres.map((g) => t(`genres.${g}`)).join(' / '),
        String(item.year),
        String(item.episodes),
        estimateWatchHours(item).toFixed(1),
        t(`statuses.${item.status}`),
        item.hook,
      ]
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  };

  const chipClass = (active: boolean) =>
    `rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors break-words ${
      active
        ? 'border-primary-600 bg-primary-600 text-white'
        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
    }`;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left column: Filters & Draw Controls */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* Batch mode selector */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-800">
              {t('drawModeLabel')}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {BATCH_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setBatchSize(size)}
                  className={`rounded-lg border px-2 py-2 text-xs sm:text-sm font-medium transition-colors ${
                    batchSize === size
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  {t(`batchOption${size}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Genre filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-800">
              {t('genreLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, genre: 'all' }))}
                className={chipClass(filters.genre === 'all')}
              >
                {t('filterAll')}
              </button>
              {ANIME_GENRES.map((genre: AnimeGenre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, genre }))}
                  className={chipClass(filters.genre === genre)}
                >
                  {t(`genres.${genre}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Decade filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-800">
              {t('decadeLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, decade: 'all' }))}
                className={chipClass(filters.decade === 'all')}
              >
                {t('filterAll')}
              </button>
              {ANIME_DECADES.map((decade: AnimeDecade) => (
                <button
                  key={decade}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, decade }))}
                  dir="ltr"
                  className={chipClass(filters.decade === decade)}
                >
                  {decade}
                </button>
              ))}
            </div>
          </div>

          {/* Length filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-800">
              {t('lengthLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, length: 'all' }))}
                className={chipClass(filters.length === 'all')}
              >
                {t('filterAll')}
              </button>
              {ANIME_LENGTHS.map((length: AnimeLength) => (
                <button
                  key={length}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, length }))}
                  className={chipClass(filters.length === length)}
                >
                  {t(`lengths.${length}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Status filter */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-800">
              {t('statusLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, status: 'all' }))}
                className={chipClass(filters.status === 'all')}
              >
                {t('filterAll')}
              </button>
              {ANIME_STATUSES.map((status: AnimeStatus) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, status }))}
                  className={chipClass(filters.status === status)}
                >
                  {t(`statuses.${status}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Watched / Skipped exclusion box */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 space-y-2.5 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={excludeWatched}
                onChange={(e) => setExcludeWatched(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span dir="auto" className="text-xs sm:text-sm text-neutral-700 leading-snug">
                {t('excludeWatchedLabel')}
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
              <span dir="auto">
                {t('watchedCountSummary', { count: watchedIds.length })}
              </span>
              {watchedIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowWatchedList((prev) => !prev)}
                    className="font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                  >
                    {showWatchedList ? t('hideWatchedButton') : t('manageWatchedButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetWatched}
                    className="font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
                  >
                    {t('resetWatchedButton')}
                  </button>
                </div>
              )}
            </div>

            {showWatchedList && watchedItems.length > 0 && (
              <div className="max-h-36 overflow-y-auto rounded-lg border border-neutral-200 bg-white p-2 space-y-1">
                {watchedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs text-neutral-700 py-0.5"
                  >
                    <span dir="auto" className="truncate">
                      {item.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveWatched(item.id)}
                      className="shrink-0 text-primary-700 hover:text-primary-800 font-medium"
                    >
                      {t('restoreButton')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pool status + Main CTA buttons */}
          <div className="space-y-2.5 pt-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
              <span dir="auto">
                {t('matchingPoolStatus', {
                  eligible: eligiblePool.length,
                  total: ANIME_CATALOG.length,
                })}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                >
                  {t('resetFiltersButton')}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleDraw(batchSize)}
              disabled={eligiblePool.length === 0}
              className="btn btn-primary w-full py-3 text-sm sm:text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {batchSize === 1
                ? t('drawTonightButton')
                : t('drawBatchButton', { count: batchSize })}
            </button>
          </div>
        </div>

        {/* Right column: Picks & Personal Watchlist */}
        <div className="lg:w-3/5 min-w-0 flex flex-col space-y-4">
          {/* Header + Tab switcher + Export toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900">
                {activeTab === 'picks' ? t('resultsHeading') : t('watchlistHeading')}
              </h2>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('picks')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    activeTab === 'picks'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabPicks', { count: picks.length })}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('watchlist')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    activeTab === 'watchlist'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabWatchlist', { count: watchlistItems.length })}
                </button>
              </div>
            </div>

            {activeExportItems.length > 0 && (
              <ResultToolbar
                getText={formatExportText}
                getCsv={formatExportCsv}
                fileName={activeTab === 'watchlist' ? 'anime_watchlist' : 'random_anime_picks'}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {/* Live result content */}
          <div aria-live="polite" className="flex-1 min-w-0 space-y-3">
            {activeTab === 'picks' ? (
              !hasDrawn ? (
                <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center space-y-4">
                  <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-md mx-auto">
                    {t('emptyState', { total: ANIME_CATALOG.length })}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDraw(1)}
                      disabled={eligiblePool.length === 0}
                      className="btn btn-primary text-sm py-2 px-4"
                    >
                      {t('drawTonightButton')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDraw(3)}
                      disabled={eligiblePool.length === 0}
                      className="btn btn-secondary text-sm py-2 px-4"
                    >
                      {t('drawBatchButton', { count: 3 })}
                    </button>
                  </div>
                </div>
              ) : picks.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 text-center space-y-3">
                  <p dir="auto" className="text-sm text-amber-900 font-medium">
                    {matchingIgnoringWatched.length > 0
                      ? t('allWatchedEmptyState')
                      : t('noMatchesEmptyState')}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="btn btn-secondary text-xs py-1.5 px-3"
                      >
                        {t('resetFiltersButton')}
                      </button>
                    )}
                    {watchedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={handleResetWatched}
                        className="btn btn-secondary text-xs py-1.5 px-3"
                      >
                        {t('resetWatchedButton')}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {picks.map((item) => {
                    const isSaved = watchlistSet.has(item.id);
                    const isWatched = watchedSet.has(item.id);
                    const canSwap = eligiblePool.length > picks.length;

                    return (
                      <article
                        key={item.id}
                        className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 space-y-2.5 min-w-0"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 min-w-0">
                          <div className="min-w-0">
                            <h3
                              dir="auto"
                              className="text-base sm:text-lg font-semibold text-neutral-900 break-words"
                            >
                              {item.title}
                            </h3>
                            {item.romaji !== item.title && (
                              <p
                                dir="auto"
                                className="text-xs text-neutral-500 break-words mt-0.5"
                              >
                                {item.romaji}
                              </p>
                            )}
                          </div>
                          <span
                            className={`self-start shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              item.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {t(`statuses.${item.status}`)}
                          </span>
                        </div>

                        {/* Tags row */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {item.genres.map((genre) => (
                            <span
                              key={genre}
                              className="rounded-md bg-primary-50 text-primary-700 border border-primary-100 px-2 py-0.5 font-medium"
                            >
                              {t(`genres.${genre}`)}
                            </span>
                          ))}
                          <span
                            dir="ltr"
                            className="rounded-md bg-white border border-neutral-200 text-neutral-700 px-2 py-0.5 tabular-nums"
                          >
                            {item.year}
                          </span>
                          <span
                            dir="ltr"
                            className="rounded-md bg-white border border-neutral-200 text-neutral-700 px-2 py-0.5 tabular-nums"
                          >
                            {formatLengthBadge(item)}
                          </span>
                          <span className="rounded-md bg-neutral-100 text-neutral-600 px-2 py-0.5">
                            {t(`demographics.${item.demographic}`)}
                          </span>
                        </div>

                        {/* Spoiler-free hook */}
                        <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
                          {item.hook}
                        </p>

                        {/* Card actions */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleToggleWatchlist(item.id)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              isSaved
                                ? 'border-primary-600 bg-primary-50 text-primary-700'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                            }`}
                          >
                            {isSaved ? t('savedWatchlistButton') : t('saveWatchlistButton')}
                          </button>

                          {canSwap && (
                            <button
                              type="button"
                              onClick={() => handleSwapPick(item.id)}
                              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-300 transition-colors"
                            >
                              {t('swapButton')}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleMarkWatched(item.id)}
                            disabled={isWatched}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-neutral-300 hover:text-neutral-900 transition-colors disabled:opacity-50"
                          >
                            {isWatched ? t('markedWatchedButton') : t('markWatchedButton')}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : watchlistItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto">
                  {t('watchlistEmptyState')}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primary-50/60 border border-primary-100 px-3 py-2 text-xs text-primary-900">
                  <span dir="auto">
                    {t('watchlistSummary', {
                      count: watchlistItems.length,
                      hours: totalWatchlistHours.toFixed(1),
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setWatchlistIds([])}
                    className="font-medium text-primary-700 hover:text-primary-900 underline underline-offset-2"
                  >
                    {t('clearWatchlistButton')}
                  </button>
                </div>

                {watchlistItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2 min-w-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                          {item.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-neutral-600">
                          <span dir="ltr" className="tabular-nums">
                            {item.year}
                          </span>
                          <span>·</span>
                          <span dir="ltr" className="tabular-nums">
                            {formatLengthBadge(item)}
                          </span>
                          <span>·</span>
                          <span>{t(`statuses.${item.status}`)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleWatchlist(item.id)}
                        className="shrink-0 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:border-neutral-300"
                      >
                        {t('removeButton')}
                      </button>
                    </div>
                    <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                      {item.hook}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
