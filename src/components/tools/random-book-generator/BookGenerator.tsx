'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';
import {
  BOOK_CATALOG,
  BOOK_GENRES,
  BOOK_LENGTH_TIERS,
  BOOKS_BY_ID,
  estimateReadingHours,
  filterBookCatalog,
  type BookEntry,
  type BookGenre,
  type BookLengthTier,
  type BookLocaleCopy,
} from './bookCatalog';

type GenreFilter = 'all' | BookGenre;
type LengthFilter = 'all' | BookLengthTier;

const READING_LIST_KEY = 'book-generator-reading-list';
const EXCLUDED_KEY = 'book-generator-excluded';

const GENRE_BADGE_STYLES: Record<BookGenre, string> = {
  classics: 'bg-amber-50 text-amber-800 border-amber-200',
  scifi: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  mystery: 'bg-rose-50 text-rose-800 border-rose-200',
  history: 'bg-stone-100 text-stone-800 border-stone-200',
  nonfiction: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  adventure: 'bg-sky-50 text-sky-800 border-sky-200',
};

function loadValidBookIds(storageKey: string): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed)).filter(
      (id): id is string => typeof id === 'string' && BOOKS_BY_ID.has(id)
    );
  } catch {
    return [];
  }
}

function saveBookIds(storageKey: string, ids: string[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Ignore storage errors in private browsing mode
  }
}

export function BookGenerator() {
  const t = useTranslations('tools.bookGenerator.ui');
  const booksCopy = t.raw('books') as Record<string, BookLocaleCopy>;
  const excludeCheckboxId = useId();

  const [genre, setGenre] = useState<GenreFilter>('all');
  const [lengthTier, setLengthTier] = useState<LengthFilter>('all');
  const [count, setCount] = useState<number>(1);
  const [excludeDrawn, setExcludeDrawn] = useState<boolean>(true);
  const [drawnIds, setDrawnIds] = useState<string[]>([]);
  const [readingListIds, setReadingListIds] = useState<string[]>([]);
  const [results, setResults] = useState<BookEntry[]>([]);
  const [showReadingList, setShowReadingList] = useState<boolean>(false);

  useEffect(() => {
    setReadingListIds(loadValidBookIds(READING_LIST_KEY));
    setDrawnIds(loadValidBookIds(EXCLUDED_KEY));
  }, []);

  const matchingAll = useMemo(
    () => filterBookCatalog({ genre, lengthTier }),
    [genre, lengthTier]
  );

  const availablePool = useMemo(
    () =>
      filterBookCatalog({
        genre,
        lengthTier,
        excludedIds: excludeDrawn ? drawnIds : undefined,
      }),
    [genre, lengthTier, excludeDrawn, drawnIds]
  );

  const readingListBooks = useMemo(
    () =>
      readingListIds
        .map((id) => BOOKS_BY_ID.get(id))
        .filter((entry): entry is BookEntry => Boolean(entry)),
    [readingListIds]
  );

  const excludedInFilterCount = matchingAll.length - availablePool.length;

  const getCopy = (book: BookEntry): BookLocaleCopy =>
    booksCopy[book.id] ?? { title: book.id, author: '', summary: '' };

  const updateDrawnIds = (next: string[]) => {
    setDrawnIds(next);
    saveBookIds(EXCLUDED_KEY, next);
  };

  const updateReadingListIds = (next: string[]) => {
    setReadingListIds(next);
    saveBookIds(READING_LIST_KEY, next);
  };

  const handleDraw = () => {
    const sourcePool = availablePool.length > 0 ? availablePool : matchingAll;
    if (sourcePool.length === 0) return;

    const resetPoolFirst = excludeDrawn && availablePool.length === 0;
    const drawCount = Math.min(count, sourcePool.length);
    const picked = shuffle(sourcePool).slice(0, drawCount);
    setResults(picked);

    if (excludeDrawn) {
      const pickedIds = picked.map((b) => b.id);
      if (resetPoolFirst) {
        const matchingSet = new Set(matchingAll.map((b) => b.id));
        const keptOtherGenres = drawnIds.filter((id) => !matchingSet.has(id));
        updateDrawnIds(Array.from(new Set([...keptOtherGenres, ...pickedIds])));
      } else {
        updateDrawnIds(Array.from(new Set([...drawnIds, ...pickedIds])));
      }
    }
  };

  const handleSwapBook = (replaceIndex: number) => {
    const currentResultIds = new Set(results.map((b) => b.id));
    const candidates = availablePool.filter((b) => !currentResultIds.has(b.id));
    const fallbackCandidates =
      candidates.length > 0
        ? candidates
        : matchingAll.filter((b) => !currentResultIds.has(b.id));
    if (fallbackCandidates.length === 0) return;

    const replacement = fallbackCandidates[randomInt(fallbackCandidates.length)];
    const nextResults = results.map((item, idx) => (idx === replaceIndex ? replacement : item));
    setResults(nextResults);

    if (excludeDrawn) {
      updateDrawnIds(Array.from(new Set([...drawnIds, replacement.id])));
    }
  };

  const handleToggleReadingList = (bookId: string) => {
    const next = readingListIds.includes(bookId)
      ? readingListIds.filter((id) => id !== bookId)
      : [bookId, ...readingListIds];
    updateReadingListIds(next);
  };

  const handleExcludeSingle = (bookId: string) => {
    if (!drawnIds.includes(bookId)) {
      updateDrawnIds([...drawnIds, bookId]);
    }
  };

  const handleResetPool = () => {
    updateDrawnIds([]);
  };

  const handleResetFilters = () => {
    setGenre('all');
    setLengthTier('all');
    setCount(1);
  };

  const formatBooksText = (entries: readonly BookEntry[]): string =>
    entries
      .map((book, idx) => {
        const copy = getCopy(book);
        const hours = estimateReadingHours(book.pages).toFixed(1);
        return [
          `${idx + 1}. ${copy.title} — ${copy.author} (${book.year})`,
          `   ${t(`genres.${book.genre}`)} | ${t(`lengths.${book.lengthTier}`)} | ${t('pagesCount', { pages: book.pages })} | ${t('readingHours', { hours })}`,
          `   ${copy.summary}`,
        ].join('\n');
      })
      .join('\n\n');

  const formatBooksCsv = (entries: readonly BookEntry[]): string => {
    const headers = [
      t('csvTitle'),
      t('csvAuthor'),
      t('csvYear'),
      t('csvGenre'),
      t('csvLength'),
      t('csvPages'),
      t('csvHours'),
      t('csvSummary'),
    ]
      .map(csvCell)
      .join(',');

    const rows = entries.map((book) => {
      const copy = getCopy(book);
      const hours = estimateReadingHours(book.pages).toFixed(1);
      return [
        copy.title,
        copy.author,
        String(book.year),
        t(`genres.${book.genre}`),
        t(`lengths.${book.lengthTier}`),
        String(book.pages),
        hours,
        copy.summary,
      ]
        .map(csvCell)
        .join(',');
    });

    return [headers, ...rows].join('\n');
  };

  const genreOptions: { value: GenreFilter; label: string }[] = [
    { value: 'all', label: t('genres.all') },
    ...BOOK_GENRES.map((g) => ({ value: g, label: t(`genres.${g}`) })),
  ];

  const lengthOptions: { value: LengthFilter; label: string }[] = [
    { value: 'all', label: t('lengths.all') },
    ...BOOK_LENGTH_TIERS.map((tier) => ({ value: tier, label: t(`lengths.${tier}`) })),
  ];

  const toolbarLabels = {
    copy: t('copy'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const isPoolExhausted = excludeDrawn && availablePool.length === 0 && matchingAll.length > 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Controls */}
      <div className="space-y-5 min-w-0">
        <OptionToggle
          label={t('genreLabel')}
          value={genre}
          options={genreOptions}
          onChange={setGenre}
        />

        <div className="flex flex-col sm:flex-row sm:items-end gap-5 min-w-0">
          <div className="min-w-0 flex-1">
            <OptionToggle
              label={t('lengthLabel')}
              value={lengthTier}
              options={lengthOptions}
              onChange={setLengthTier}
            />
          </div>

          <div className="shrink-0">
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={setCount}
              min={1}
              max={5}
            />
          </div>
        </div>

        {/* Pool controls & draw CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-neutral-100 min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 min-w-0">
            <label
              htmlFor={excludeCheckboxId}
              className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer select-none"
            >
              <input
                id={excludeCheckboxId}
                type="checkbox"
                checked={excludeDrawn}
                onChange={(event) => setExcludeDrawn(event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('excludeDrawnLabel')}</span>
            </label>

            <span className="text-xs sm:text-sm text-neutral-500 tabular-nums" dir="auto">
              {t('poolStatus', {
                available: availablePool.length,
                total: matchingAll.length,
              })}
            </span>

            {drawnIds.length > 0 && (
              <button
                type="button"
                onClick={handleResetPool}
                className="text-xs sm:text-sm font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {t('resetPool', { count: drawnIds.length })}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(genre !== 'all' || lengthTier !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-secondary text-sm py-2 px-3"
              >
                {t('resetFilters')}
              </button>
            )}
            <button
              type="button"
              onClick={handleDraw}
              className="btn btn-primary py-2.5 px-5 text-sm sm:text-base font-semibold"
            >
              {isPoolExhausted ? t('resetAndDrawButton') : t('drawButton', { count })}
            </button>
          </div>
        </div>

        {isPoolExhausted && (
          <p
            dir="auto"
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
          >
            {t('poolExhaustedNotice', { count: excludedInFilterCount })}
          </p>
        )}
      </div>

      {/* Results area */}
      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center space-y-2">
          <p dir="auto" className="text-base font-medium text-neutral-800">
            {t('emptyTitle', { total: BOOK_CATALOG.length })}
          </p>
          <p dir="auto" className="text-sm text-neutral-500">
            {t('emptyHint')}
          </p>
        </div>
      ) : (
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900">
              {t('resultsHeading', { count: results.length })}
            </h3>
            <ResultToolbar
              getText={() => formatBooksText(results)}
              getCsv={() => formatBooksCsv(results)}
              fileName="random_books"
              labels={toolbarLabels}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 min-w-0">
            {results.map((book, index) => {
              const copy = getCopy(book);
              const hours = estimateReadingHours(book.pages).toFixed(1);
              const isSaved = readingListIds.includes(book.id);
              const isExcluded = drawnIds.includes(book.id);
              const canSwap = matchingAll.length > results.length;

              return (
                <article
                  key={`${book.id}-${index}`}
                  className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 shadow-sm transition-colors hover:border-primary-200 min-w-0"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 min-w-0">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${GENRE_BADGE_STYLES[book.genre]}`}
                        >
                          {t(`genres.${book.genre}`)}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs text-neutral-700">
                          {t(`lengths.${book.lengthTier}`)}
                        </span>
                      </div>

                      <h4
                        dir="auto"
                        className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
                      >
                        {copy.title}
                      </h4>
                      <p dir="auto" className="text-sm font-medium text-neutral-600 break-words">
                        {copy.author}{' '}
                        <span className="text-neutral-400">·</span>{' '}
                        <bdi dir="ltr" className="tabular-nums text-neutral-500">
                          {book.year}
                        </bdi>
                      </p>
                    </div>

                    {/* Quantitative reading metrics */}
                    <div className="flex flex-wrap sm:flex-col sm:items-end gap-2 shrink-0 text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-neutral-100 px-2.5 py-1 font-medium text-neutral-800">
                        <bdi dir="ltr" className="tabular-nums">
                          {t('pagesCount', { pages: book.pages })}
                        </bdi>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 font-medium text-primary-800">
                        <bdi dir="ltr" className="tabular-nums">
                          {t('readingHours', { hours })}
                        </bdi>
                      </span>
                    </div>
                  </div>

                  <p
                    dir="auto"
                    className="mt-3 text-sm sm:text-base text-neutral-700 leading-relaxed break-words"
                  >
                    {copy.summary}
                  </p>

                  <div className="mt-4 pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleReadingList(book.id)}
                      aria-pressed={isSaved}
                      className={`text-xs sm:text-sm px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                        isSaved
                          ? 'bg-primary-600 text-white border-primary-600 hover:bg-primary-700'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                      }`}
                    >
                      {isSaved ? t('inReadingList') : t('addToReadingList')}
                    </button>

                    {canSwap && (
                      <button
                        type="button"
                        onClick={() => handleSwapBook(index)}
                        className="text-xs sm:text-sm px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 font-medium transition-colors"
                      >
                        {t('swapBook')}
                      </button>
                    )}

                    {!excludeDrawn && (
                      <button
                        type="button"
                        onClick={() => handleExcludeSingle(book.id)}
                        disabled={isExcluded}
                        className="text-xs sm:text-sm px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 disabled:opacity-50 font-medium transition-colors"
                      >
                        {isExcluded ? t('alreadyExcluded') : t('excludeThisBook')}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Local Reading List Drawer / Panel */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowReadingList((prev) => !prev)}
            aria-expanded={showReadingList}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-neutral-800 hover:text-primary-700"
          >
            <span dir="auto">
              {t('readingListToggle', { count: readingListBooks.length })}
            </span>
            <span aria-hidden="true" className="text-xs text-neutral-500">
              {showReadingList ? '▲' : '▼'}
            </span>
          </button>

          {readingListBooks.length > 0 && (
            <button
              type="button"
              onClick={() => updateReadingListIds([])}
              className="text-xs sm:text-sm text-neutral-500 hover:text-rose-600 underline underline-offset-2"
            >
              {t('clearReadingList')}
            </button>
          )}
        </div>

        {showReadingList && (
          <div className="mt-4 space-y-3 min-w-0">
            {readingListBooks.length === 0 ? (
              <p dir="auto" className="text-sm text-neutral-500">
                {t('readingListEmpty')}
              </p>
            ) : (
              <>
                <ResultToolbar
                  getText={() => formatBooksText(readingListBooks)}
                  getCsv={() => formatBooksCsv(readingListBooks)}
                  fileName="my_reading_list"
                  labels={toolbarLabels}
                />
                <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                  {readingListBooks.map((book) => {
                    const copy = getCopy(book);
                    const hours = estimateReadingHours(book.pages).toFixed(1);
                    return (
                      <li
                        key={book.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm min-w-0"
                      >
                        <div className="min-w-0 flex-1">
                          <p dir="auto" className="font-semibold text-neutral-900 break-words">
                            {copy.title}
                          </p>
                          <p dir="auto" className="text-xs text-neutral-500 break-words">
                            {copy.author} · <bdi dir="ltr">{book.year}</bdi> ·{' '}
                            <bdi dir="ltr">{t('pagesCount', { pages: book.pages })}</bdi> ·{' '}
                            <bdi dir="ltr">{t('readingHours', { hours })}</bdi>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleReadingList(book.id)}
                          className="text-xs font-medium text-rose-600 hover:text-rose-700 px-2 py-1 rounded hover:bg-rose-50 shrink-0"
                        >
                          {t('removeFromReadingList')}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
