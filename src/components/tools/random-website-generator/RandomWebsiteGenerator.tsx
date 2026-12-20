'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  CATEGORY_COUNTS,
  CURATED_WEBSITES,
  WEBSITE_BY_ID,
  WEBSITE_CATEGORY_ORDER,
  type CuratedWebsite,
  type WebsiteCategoryId,
} from '@/utils/websiteData';

const VISITED_STORAGE_KEY = 'randomWebsiteGenerator.visited.v1';
const FAVORITES_STORAGE_KEY = 'randomWebsiteGenerator.favorites.v1';

const ROLL_TICKS = 6;
const ROLL_INTERVAL_MS = 45;

const CATEGORY_BADGE_STYLES: Readonly<Record<WebsiteCategoryId, string>> = {
  science: 'border-sky-200 bg-sky-50 text-sky-800',
  museum: 'border-amber-200 bg-amber-50 text-amber-800',
  toys: 'border-violet-200 bg-violet-50 text-violet-800',
  art: 'border-rose-200 bg-rose-50 text-rose-800',
  knowledge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  relax: 'border-teal-200 bg-teal-50 text-teal-800',
};

type ListTab = 'favorites' | 'history';

function readStoredIds(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const valid: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && WEBSITE_BY_ID.has(item) && !seen.has(item)) {
        seen.add(item);
        valid.push(item);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function RandomWebsiteGenerator() {
  const t = useTranslations('tools.randomWebsiteGenerator.ui');

  const [selectedCategories, setSelectedCategories] = useState<WebsiteCategoryId[]>([
    ...WEBSITE_CATEGORY_ORDER,
  ]);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [historyIds, setHistoryIds] = useState<string[]>([]);
  const [currentSite, setCurrentSite] = useState<CuratedWebsite | null>(null);
  const [rollingSite, setRollingSite] = useState<CuratedWebsite | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [copiedCurrent, setCopiedCurrent] = useState(false);
  const [activeTab, setActiveTab] = useState<ListTab>('favorites');
  const [hydrated, setHydrated] = useState(false);

  const rollTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setVisitedIds(readStoredIds(VISITED_STORAGE_KEY));
    setFavoriteIds(readStoredIds(FAVORITES_STORAGE_KEY));
    setHydrated(true);

    return () => {
      if (rollTimerRef.current !== null) window.clearInterval(rollTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(visitedIds));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [visitedIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [favoriteIds, hydrated]);

  const isAllSelected = selectedCategories.length === WEBSITE_CATEGORY_ORDER.length;

  const filteredPool = useMemo(() => {
    const allowed = new Set(selectedCategories);
    return CURATED_WEBSITES.filter((site) => allowed.has(site.category));
  }, [selectedCategories]);

  const visitedSet = useMemo(() => new Set(visitedIds), [visitedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const unvisitedPool = useMemo(
    () => filteredPool.filter((site) => !visitedSet.has(site.id)),
    [filteredPool, visitedSet],
  );

  const exploredInFilterCount = filteredPool.length - unvisitedPool.length;
  const progressPercent =
    filteredPool.length > 0 ? Math.round((exploredInFilterCount / filteredPool.length) * 100) : 0;

  const favoriteSites = useMemo(
    () =>
      favoriteIds
        .map((id) => WEBSITE_BY_ID.get(id))
        .filter((site): site is CuratedWebsite => site !== undefined),
    [favoriteIds],
  );

  const historySites = useMemo(
    () =>
      historyIds
        .map((id) => WEBSITE_BY_ID.get(id))
        .filter((site): site is CuratedWebsite => site !== undefined),
    [historyIds],
  );

  const categoryLabel = (category: WebsiteCategoryId): string => {
    switch (category) {
      case 'science':
        return t('catScience');
      case 'museum':
        return t('catMuseum');
      case 'toys':
        return t('catToys');
      case 'art':
        return t('catArt');
      case 'knowledge':
        return t('catKnowledge');
      case 'relax':
        return t('catRelax');
    }
  };

  const handleSelectAll = () => {
    setSelectedCategories([...WEBSITE_CATEGORY_ORDER]);
  };

  const handleToggleCategory = (category: WebsiteCategoryId) => {
    setSelectedCategories((prev) => {
      if (prev.length === WEBSITE_CATEGORY_ORDER.length) {
        return [category];
      }
      if (prev.includes(category)) {
        const next = prev.filter((item) => item !== category);
        return next.length === 0 ? [...WEBSITE_CATEGORY_ORDER] : next;
      }
      return [...prev, category];
    });
  };

  const handleDiscover = () => {
    if (isRolling || unvisitedPool.length === 0) return;

    const chosen = unvisitedPool[randomInt(unvisitedPool.length)];
    if (!chosen) return;

    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
      rollTimerRef.current = null;
    }

    setIsRolling(true);
    let tick = 0;

    rollTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick >= ROLL_TICKS) {
        if (rollTimerRef.current !== null) {
          window.clearInterval(rollTimerRef.current);
          rollTimerRef.current = null;
        }
        setRollingSite(null);
        setCurrentSite(chosen);
        setIsRolling(false);
        setVisitedIds((prev) => (prev.includes(chosen.id) ? prev : [...prev, chosen.id]));
        setHistoryIds((prev) => [chosen.id, ...prev.filter((id) => id !== chosen.id)].slice(0, 60));
      } else {
        const previewPool = unvisitedPool.length > 1 ? unvisitedPool : filteredPool;
        setRollingSite(previewPool[randomInt(previewPool.length)] ?? chosen);
      }
    }, ROLL_INTERVAL_MS);
  };

  const handleResetQueue = () => {
    if (isAllSelected) {
      setVisitedIds([]);
    } else {
      const filterIds = new Set(filteredPool.map((site) => site.id));
      setVisitedIds((prev) => prev.filter((id) => !filterIds.has(id)));
    }
  };

  const handleToggleFavorite = (siteId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(siteId) ? prev.filter((id) => id !== siteId) : [siteId, ...prev],
    );
  };

  const handleClearFavorites = () => {
    setFavoriteIds([]);
  };

  const handleCopyCurrentUrl = async () => {
    if (!currentSite) return;
    const ok = await copyText(currentSite.url);
    if (ok) {
      setCopiedCurrent(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCurrent(false), 2000);
    }
  };

  const formatListAsText = (sites: readonly CuratedWebsite[]): string =>
    sites
      .map(
        (site, idx) =>
          `${idx + 1}. ${site.name} [${categoryLabel(site.category)}] — ${site.url}\n   ${site.tagline}`,
      )
      .join('\n');

  const formatListAsCsv = (sites: readonly CuratedWebsite[]): string => {
    const header = [t('csvName'), t('csvCategory'), t('csvDomain'), t('csvUrl'), t('csvDescription')]
      .map(csvCell)
      .join(',');
    const rows = sites.map((site) =>
      [site.name, categoryLabel(site.category), site.domain, site.url, site.tagline]
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  };

  const displayedSite = isRolling ? rollingSite ?? currentSite : currentSite;
  const activeListSites = activeTab === 'favorites' ? favoriteSites : historySites;
  const isCurrentFavorite = currentSite ? favoriteSet.has(currentSite.id) : false;

  return (
    <div className="space-y-6 min-w-0">
      {/* Category Filters */}
      <div className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h2 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('categoriesHeading')}
          </h2>
          <span
            dir="auto"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
          >
            <svg
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                clipRule="evenodd"
              />
            </svg>
            {t('sfwVerifiedBadge', { count: CURATED_WEBSITES.length })}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 min-w-0" role="group" aria-label={t('categoriesHeading')}>
          <button
            type="button"
            onClick={handleSelectAll}
            aria-pressed={isAllSelected}
            className={`inline-flex max-w-full items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
              isAllSelected
                ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            <span dir="auto" className="break-words">
              {t('catAll')}
            </span>
            <span
              dir="ltr"
              className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                isAllSelected ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {CURATED_WEBSITES.length}
            </span>
          </button>

          {WEBSITE_CATEGORY_ORDER.map((category) => {
            const active = !isAllSelected && selectedCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleToggleCategory(category)}
                aria-pressed={active}
                className={`inline-flex max-w-full items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? 'border-primary-600 bg-primary-50 text-primary-800 shadow-sm'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span dir="auto" className="break-words">
                  {categoryLabel(category)}
                </span>
                <span
                  dir="ltr"
                  className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                    active ? 'bg-primary-100 text-primary-800' : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {CATEGORY_COUNTS[category]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Explored Dedup Queue Progress & Primary Action */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm min-w-0">
          <div dir="auto" className="font-medium text-neutral-700 break-words">
            {t('queueProgressLabel', {
              explored: exploredInFilterCount,
              total: filteredPool.length,
              remaining: unvisitedPool.length,
            })}
          </div>
          <button
            type="button"
            onClick={handleResetQueue}
            disabled={exploredInFilterCount === 0}
            className="text-xs font-medium text-primary-700 hover:text-primary-800 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors"
          >
            {t('resetQueueButton')}
          </button>
        </div>

        <div
          className="h-2 w-full overflow-hidden rounded-full bg-neutral-200"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('queueProgressAria')}
        >
          <div
            className="h-full rounded-full bg-primary-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleDiscover}
            disabled={isRolling || unvisitedPool.length === 0}
            className="btn btn-primary w-full sm:w-auto px-6 py-3 text-base font-semibold disabled:opacity-50"
          >
            {isRolling
              ? t('discoveringLabel')
              : currentSite
                ? t('discoverNextButton')
                : t('discoverButton')}
          </button>

          {unvisitedPool.length === 0 && (
            <button
              type="button"
              onClick={handleResetQueue}
              className="btn btn-secondary w-full sm:w-auto px-4 py-2.5 text-sm"
            >
              {t('resetAndContinueButton')}
            </button>
          )}
        </div>

        {unvisitedPool.length === 0 && (
          <p dir="auto" className="text-xs sm:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 break-words">
            {t('queueExhaustedMessage')}
          </p>
        )}
      </div>

      {/* Safe Preview Card (Zero Blind Redirects) */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm min-w-0"
      >
        {displayedSite ? (
          <div className="space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  dir="auto"
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    CATEGORY_BADGE_STYLES[displayedSite.category]
                  }`}
                >
                  {categoryLabel(displayedSite.category)}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                >
                  <svg
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {t('httpsBadge')}
                </span>
              </div>
              <span dir="auto" className="text-xs text-neutral-500">
                {t('safePreviewNotice')}
              </span>
            </div>

            <div className="space-y-1.5 min-w-0">
              <h3
                dir="auto"
                className={`text-xl sm:text-2xl font-bold text-neutral-900 break-words transition-opacity ${
                  isRolling ? 'opacity-60' : 'opacity-100'
                }`}
              >
                {displayedSite.name}
              </h3>
              <p
                dir="ltr"
                className="inline-block max-w-full rounded-lg bg-neutral-100 px-2.5 py-1 text-xs sm:text-sm font-mono text-neutral-700 break-all"
              >
                {displayedSite.domain}
              </p>
              <p dir="auto" className="pt-1 text-sm sm:text-base leading-relaxed text-neutral-700 break-words">
                {displayedSite.tagline}
              </p>
            </div>

            {!isRolling && currentSite && (
              <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-2.5 min-w-0">
                <a
                  href={currentSite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary inline-flex items-center justify-center gap-1.5 text-sm px-4 py-2.5 w-full sm:w-auto"
                >
                  <span dir="auto">{t('openSiteButton')}</span>
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5z"
                      clipRule="evenodd"
                    />
                    <path
                      fillRule="evenodd"
                      d="M6.194 12.753a.75.75 0 001.06.053L16.5 4.44v2.81a.75.75 0 001.5 0v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 000 1.5h2.553l-9.056 8.194a.75.75 0 00-.053 1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>

                <button
                  type="button"
                  onClick={() => handleToggleFavorite(currentSite.id)}
                  aria-pressed={isCurrentFavorite}
                  className={`btn text-sm px-4 py-2.5 ${
                    isCurrentFavorite
                      ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                      : 'btn-secondary'
                  }`}
                >
                  {isCurrentFavorite ? t('savedBookmarkButton') : t('saveBookmarkButton')}
                </button>

                <button
                  type="button"
                  onClick={handleCopyCurrentUrl}
                  className="btn btn-secondary text-sm px-4 py-2.5"
                >
                  {copiedCurrent ? t('copied') : t('copyUrlButton')}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center space-y-2 min-w-0">
            <p dir="auto" className="text-base font-semibold text-neutral-800 break-words">
              {t('emptyTitle')}
            </p>
            <p dir="auto" className="text-sm text-neutral-600 max-w-lg mx-auto break-words">
              {t('emptyDescription')}
            </p>
          </div>
        )}
      </div>

      {/* Bookmarks & Explored History */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <div className="flex flex-wrap gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-primary-50 text-primary-800 border border-primary-200'
                  : 'text-neutral-600 hover:bg-neutral-50 border border-transparent'
              }`}
            >
              <span dir="auto">{t('favoritesTab')}</span>{' '}
              <span dir="ltr" className="tabular-nums text-xs opacity-80">
                ({favoriteSites.length})
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              className={`rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-primary-50 text-primary-800 border border-primary-200'
                  : 'text-neutral-600 hover:bg-neutral-50 border border-transparent'
              }`}
            >
              <span dir="auto">{t('historyTab')}</span>{' '}
              <span dir="ltr" className="tabular-nums text-xs opacity-80">
                ({historySites.length})
              </span>
            </button>
          </div>

          {activeListSites.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <ResultToolbar
                getText={() => formatListAsText(activeListSites)}
                getCsv={() => formatListAsCsv(activeListSites)}
                fileName={
                  activeTab === 'favorites'
                    ? 'saved_random_websites'
                    : 'explored_random_websites'
                }
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
              {activeTab === 'favorites' && (
                <button
                  type="button"
                  onClick={handleClearFavorites}
                  className="btn btn-secondary text-sm py-2 px-3 text-neutral-600"
                >
                  {t('clearBookmarksButton')}
                </button>
              )}
            </div>
          )}
        </div>

        {activeListSites.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500 py-4 text-center break-words">
            {activeTab === 'favorites' ? t('emptyFavorites') : t('emptyHistory')}
          </p>
        ) : (
          <ul className="divide-y divide-neutral-100 min-w-0">
            {activeListSites.map((site) => {
              const saved = favoriteSet.has(site.id);
              return (
                <li
                  key={site.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setCurrentSite(site)}
                        dir="auto"
                        className="text-start font-semibold text-sm text-neutral-900 hover:text-primary-700 break-words"
                      >
                        {site.name}
                      </button>
                      <span
                        dir="auto"
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          CATEGORY_BADGE_STYLES[site.category]
                        }`}
                      >
                        {categoryLabel(site.category)}
                      </span>
                    </div>
                    <p dir="ltr" className="text-xs font-mono text-neutral-500 break-all">
                      {site.domain}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-primary-200 bg-primary-50/70 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100 transition-colors"
                    >
                      {t('openShortButton')}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(site.id)}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                    >
                      {saved ? t('removeBookmarkButton') : t('saveShortButton')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
