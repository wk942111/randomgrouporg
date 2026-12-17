'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BOOK_GENRES,
  SUBTITLE_RECOMMENDED_GENRES,
  formatTitleLine,
  formatTitlesAsCsv,
  formatTitlesAsTxt,
  generateBookTitles,
  type BookGenre,
  type GeneratedBookTitle,
  type LengthStyleFilter,
} from '@/utils/bookTitleGenerator';

const FAVORITES_STORAGE_KEY = 'rg_book_title_favorites_v1';
const BATCH_SIZE = 10;

const LENGTH_OPTIONS: readonly LengthStyleFilter[] = ['all', 'minimal', 'classic', 'sentence'];

function loadFavorites(): GeneratedBookTitle[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GeneratedBookTitle =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as GeneratedBookTitle).id === 'string' &&
        typeof (item as GeneratedBookTitle).title === 'string'
    );
  } catch {
    return [];
  }
}

function persistFavorites(items: readonly GeneratedBookTitle[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function BookTitleGeneratorTool() {
  const t = useTranslations('tools.bookTitleGenerator.ui');

  const [genre, setGenre] = useState<BookGenre>('fantasy');
  const [lengthStyle, setLengthStyle] = useState<LengthStyleFilter>('all');
  const [keyword1, setKeyword1] = useState('');
  const [keyword2, setKeyword2] = useState('');
  const [includeSubtitle, setIncludeSubtitle] = useState(false);
  const [subtitleManuallyToggled, setSubtitleManuallyToggled] = useState(false);
  const [results, setResults] = useState<GeneratedBookTitle[]>([]);
  const [favorites, setFavorites] = useState<GeneratedBookTitle[]>([]);
  const [activeTab, setActiveTab] = useState<'results' | 'favorites'>('results');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const runGeneration = useCallback(
    (
      nextGenre: BookGenre,
      nextLength: LengthStyleFilter,
      nextKw1: string,
      nextKw2: string,
      nextSubtitle: boolean
    ) => {
      const batch = generateBookTitles({
        genre: nextGenre,
        lengthStyle: nextLength,
        keywords: [nextKw1, nextKw2],
        includeSubtitle: nextSubtitle,
        count: BATCH_SIZE,
      });
      setResults(batch);
      setCopiedId(null);
      setCopiedAll(false);
    },
    []
  );

  useEffect(() => {
    setFavorites(loadFavorites());
    runGeneration('fantasy', 'all', '', '', false);
  }, [runGeneration]);

  const handleGenreSelect = (nextGenre: BookGenre) => {
    setGenre(nextGenre);
    const shouldRecommend = SUBTITLE_RECOMMENDED_GENRES.has(nextGenre);
    const nextSubtitle = subtitleManuallyToggled ? includeSubtitle : shouldRecommend;
    if (!subtitleManuallyToggled) {
      setIncludeSubtitle(shouldRecommend);
    }
    setActiveTab('results');
    runGeneration(nextGenre, lengthStyle, keyword1, keyword2, nextSubtitle);
  };

  const handleLengthSelect = (nextLength: LengthStyleFilter) => {
    setLengthStyle(nextLength);
    setActiveTab('results');
    runGeneration(genre, nextLength, keyword1, keyword2, includeSubtitle);
  };

  const handleSubtitleToggle = () => {
    const next = !includeSubtitle;
    setIncludeSubtitle(next);
    setSubtitleManuallyToggled(true);
    setActiveTab('results');
    runGeneration(genre, lengthStyle, keyword1, keyword2, next);
  };

  const handleGenerateClick = () => {
    setActiveTab('results');
    runGeneration(genre, lengthStyle, keyword1, keyword2, includeSubtitle);
  };

  const handleClearKeywords = () => {
    setKeyword1('');
    setKeyword2('');
    setActiveTab('results');
    runGeneration(genre, lengthStyle, '', '', includeSubtitle);
  };

  const favoriteKeySet = useMemo(() => {
    return new Set(favorites.map((item) => formatTitleLine(item).toLowerCase()));
  }, [favorites]);

  const toggleFavorite = (item: GeneratedBookTitle) => {
    const key = formatTitleLine(item).toLowerCase();
    setFavorites((prev) => {
      const exists = prev.some((fav) => formatTitleLine(fav).toLowerCase() === key);
      const updated = exists
        ? prev.filter((fav) => formatTitleLine(fav).toLowerCase() !== key)
        : [item, ...prev];
      persistFavorites(updated);
      return updated;
    });
  };

  const clearFavorites = () => {
    setFavorites([]);
    persistFavorites([]);
  };

  const copyText = async (text: string, id?: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', 'true');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      if (id) {
        setCopiedId(id);
        setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
      } else {
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 1600);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const displayedList = activeTab === 'favorites' ? favorites : results;
  const isSubtitleRecommended = SUBTITLE_RECOMMENDED_GENRES.has(genre);

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* 1. Genre selector (10 genres) */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('genreLabel')}
            </span>
            <span dir="auto" className="text-xs text-neutral-500 break-words">
              {t('genreHint')}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 min-w-0" role="radiogroup" aria-label={t('genreLabel')}>
            {BOOK_GENRES.map((g) => {
              const selected = genre === g;
              return (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleGenreSelect(g)}
                  dir="auto"
                  className={`rounded-xl border px-3 py-2 text-start text-xs sm:text-sm font-medium transition-all break-words min-w-0 ${
                    selected
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50/70 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                  }`}
                >
                  {t(`genres.${g}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Keywords + Length Style + Subtitle Switch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1 border-t border-neutral-100 min-w-0">
          {/* Keywords */}
          <div className="lg:col-span-6 space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <label htmlFor="book-kw-1" dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('keywordsLabel')}
              </label>
              {(keyword1.trim() || keyword2.trim()) && (
                <button
                  type="button"
                  onClick={handleClearKeywords}
                  dir="auto"
                  className="text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  {t('clearKeywords')}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
              <input
                id="book-kw-1"
                type="text"
                value={keyword1}
                onChange={(e) => setKeyword1(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerateClick();
                }}
                maxLength={32}
                placeholder={t('keyword1Placeholder')}
                dir="auto"
                className="w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
              <input
                id="book-kw-2"
                type="text"
                value={keyword2}
                onChange={(e) => setKeyword2(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerateClick();
                }}
                maxLength={32}
                placeholder={t('keyword2Placeholder')}
                dir="auto"
                aria-label={t('keyword2Placeholder')}
                className="w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          {/* Length Filter */}
          <div className="lg:col-span-6 space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-900 break-words">
              {t('lengthLabel')}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 min-w-0" role="radiogroup" aria-label={t('lengthLabel')}>
              {LENGTH_OPTIONS.map((opt) => {
                const selected = lengthStyle === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleLengthSelect(opt)}
                    dir="auto"
                    className={`rounded-xl border px-2.5 py-2 text-center text-xs sm:text-sm font-medium transition-colors break-words min-w-0 ${
                      selected
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    {t(`lengths.${opt}`)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Subtitle toggle + Primary Generate CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-neutral-100 min-w-0">
          <button
            type="button"
            role="switch"
            aria-checked={includeSubtitle}
            onClick={handleSubtitleToggle}
            className="flex items-start sm:items-center gap-3 text-start min-w-0 group"
          >
            <span
              className={`relative mt-0.5 sm:mt-0 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                includeSubtitle ? 'bg-primary-600' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                  includeSubtitle ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </span>
            <span className="min-w-0 space-y-0.5">
              <span className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                  {t('subtitleToggleLabel')}
                </span>
                {isSubtitleRecommended && (
                  <span
                    dir="auto"
                    className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800"
                  >
                    {t('subtitleRecommendedBadge')}
                  </span>
                )}
              </span>
              <span dir="auto" className="block text-xs text-neutral-500 break-words">
                {t('subtitleToggleHint')}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={handleGenerateClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 active:scale-[0.99] transition-all shrink-0"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
            </svg>
            <span dir="auto">{t('generateButton')}</span>
          </button>
        </div>
      </div>

      {/* Results & Favorites Card */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        {/* Tabs & Export Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-neutral-100 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('results')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'results'
                  ? 'bg-primary-600 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <span dir="auto">{t('resultsTab')}</span>
              <span dir="ltr" className="tabular-nums opacity-90">
                ({results.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-amber-500 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <span dir="auto">{t('favoritesTab')}</span>
              <span dir="ltr" className="tabular-nums opacity-90">
                ({favorites.length})
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              disabled={displayedList.length === 0}
              onClick={() => copyText(formatTitlesAsTxt(displayedList))}
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 transition-colors"
            >
              {copiedAll ? t('copiedAll') : t('copyAll')}
            </button>
            <button
              type="button"
              disabled={displayedList.length === 0}
              onClick={() =>
                downloadBlob(
                  formatTitlesAsTxt(displayedList),
                  `book-titles-${genre}.txt`,
                  'text/plain;charset=utf-8'
                )
              }
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 transition-colors"
            >
              {t('exportTxt')}
            </button>
            <button
              type="button"
              disabled={displayedList.length === 0}
              onClick={() =>
                downloadBlob(
                  formatTitlesAsCsv(displayedList),
                  `book-titles-${genre}.csv`,
                  'text/csv;charset=utf-8'
                )
              }
              dir="auto"
              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 transition-colors"
            >
              {t('exportCsv')}
            </button>
            {activeTab === 'favorites' && favorites.length > 0 && (
              <button
                type="button"
                onClick={clearFavorites}
                dir="auto"
                className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
              >
                {t('clearFavorites')}
              </button>
            )}
          </div>
        </div>

        {/* Title List */}
        <div aria-live="polite" className="min-w-0">
          {displayedList.length === 0 ? (
            <p dir="auto" className="py-8 text-center text-sm text-neutral-500 break-words">
              {activeTab === 'favorites' ? t('emptyFavorites') : t('loadingTitles')}
            </p>
          ) : (
            <ol className="divide-y divide-neutral-100 min-w-0">
              {displayedList.map((item, idx) => {
                const isFav = favoriteKeySet.has(formatTitleLine(item).toLowerCase());
                const isCopied = copiedId === item.id;
                return (
                  <li
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 py-3 first:pt-1 last:pb-1 min-w-0"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        dir="ltr"
                        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-xs font-semibold text-neutral-600 tabular-nums"
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p dir="auto" className="text-sm sm:text-base font-bold text-neutral-900 break-words">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                            {item.subtitle}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
                          <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-medium text-neutral-700">
                            {t(`genres.${item.genre}`)}
                          </span>
                          <span className="rounded bg-primary-50 px-1.5 py-0.5 font-medium text-primary-700">
                            {t(`lengths.${item.lengthStyle}`)}
                          </span>
                          <span dir="ltr" className="tabular-nums">
                            {t('wordCountBadge', { count: item.wordCount })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item)}
                        aria-label={isFav ? t('unfavoriteAction') : t('favoriteAction')}
                        title={isFav ? t('unfavoriteAction') : t('favoriteAction')}
                        className={`inline-flex items-center justify-center rounded-lg border p-2 transition-colors ${
                          isFav
                            ? 'border-amber-300 bg-amber-50 text-amber-600 hover:bg-amber-100'
                            : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 hover:text-amber-600'
                        }`}
                      >
                        <svg
                          aria-hidden="true"
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill={isFav ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(formatTitleLine(item), item.id)}
                        dir="auto"
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        {isCopied ? t('copied') : t('copy')}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
