'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  buildYearsCsv,
  buildYearsTextList,
  clampHistoricalYear,
  generateRandomYears,
  inspectYearRange,
  MAX_COUNT,
  MAX_HISTORICAL_YEAR,
  MIN_COUNT,
  MIN_HISTORICAL_YEAR,
  YEAR_PRESETS,
  type Era,
  type GeneratedYearItem,
  type SortOrder,
  type YearPreset,
  type YearPresetId,
  type ZodiacKey,
} from '@/utils/yearGenerator';

const COUNT_QUICK_OPTIONS = [1, 5, 10, 20, 50] as const;

type ViewMode = 'cards' | 'timeline';

export function YearGeneratorTool() {
  const t = useTranslations('tools.randomYearGenerator.ui');

  const [startYearInput, setStartYearInput] = useState<string>('1900');
  const [startEra, setStartEra] = useState<Era>('AD');
  const [endYearInput, setEndYearInput] = useState<string>('2026');
  const [endEra, setEndEra] = useState<Era>('AD');
  const [activePreset, setActivePreset] = useState<YearPresetId | null>(null);

  const [count, setCount] = useState<number>(6);
  const [leapOnly, setLeapOnly] = useState<boolean>(false);
  const [noRepeats, setNoRepeats] = useState<boolean>(true);
  const [sortOrder, setSortOrder] = useState<SortOrder>('random');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');

  const [items, setItems] = useState<GeneratedYearItem[]>([]);
  const [errorKey, setErrorKey] = useState<'invalidRange' | 'noLeapYears' | null>(null);
  const [truncatedCount, setTruncatedCount] = useState<number | null>(null);

  const [quizMasked, setQuizMasked] = useState<boolean>(true);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copyFeedback, setCopyFeedback] = useState<'list' | 'csv' | null>(null);

  const parsedStartYear = useMemo(() => {
    const parsed = Number.parseInt(startYearInput, 10);
    return Number.isNaN(parsed) ? 1900 : clampHistoricalYear(parsed);
  }, [startYearInput]);

  const parsedEndYear = useMemo(() => {
    const parsed = Number.parseInt(endYearInput, 10);
    return Number.isNaN(parsed) ? 2026 : clampHistoricalYear(parsed);
  }, [endYearInput]);

  const rangeInfo = useMemo(
    () => inspectYearRange(parsedStartYear, startEra, parsedEndYear, endEra),
    [parsedStartYear, startEra, parsedEndYear, endEra]
  );

  const runGeneration = useCallback(
    (overrides?: {
      startYear?: number;
      startEra?: Era;
      endYear?: number;
      endEra?: Era;
      count?: number;
      leapOnly?: boolean;
      noRepeats?: boolean;
      sortOrder?: SortOrder;
    }) => {
      const sYear = overrides?.startYear ?? parsedStartYear;
      const sEra = overrides?.startEra ?? startEra;
      const eYear = overrides?.endYear ?? parsedEndYear;
      const eEra = overrides?.endEra ?? endEra;
      const drawCount = overrides?.count ?? count;
      const drawLeapOnly = overrides?.leapOnly ?? leapOnly;
      const drawNoRepeats = overrides?.noRepeats ?? noRepeats;
      const drawSortOrder = overrides?.sortOrder ?? sortOrder;

      const result = generateRandomYears({
        startYear: sYear,
        startEra: sEra,
        endYear: eYear,
        endEra: eEra,
        count: drawCount,
        leapOnly: drawLeapOnly,
        noRepeats: drawNoRepeats,
        sortOrder: drawSortOrder,
      });

      setItems(result.items);
      setErrorKey(result.error);
      setTruncatedCount(result.truncatedByUnique ? result.items.length : null);
      setRevealedIds({});
      setCopyFeedback(null);
    },
    [parsedStartYear, startEra, parsedEndYear, endEra, count, leapOnly, noRepeats, sortOrder]
  );

  // Initial client-side Web Crypto generation on mount
  useEffect(() => {
    runGeneration({
      startYear: 1900,
      startEra: 'AD',
      endYear: 2026,
      endEra: 'AD',
      count: 6,
      leapOnly: false,
      noRepeats: true,
      sortOrder: 'random',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyPreset = (preset: YearPreset) => {
    setStartYearInput(String(preset.startYear));
    setStartEra(preset.startEra);
    setEndYearInput(String(preset.endYear));
    setEndEra(preset.endEra);
    setActivePreset(preset.id);
    runGeneration({
      startYear: preset.startYear,
      startEra: preset.startEra,
      endYear: preset.endYear,
      endEra: preset.endEra,
    });
  };

  const handleYearBlur = (which: 'start' | 'end') => {
    if (which === 'start') {
      setStartYearInput(String(parsedStartYear));
    } else {
      setEndYearInput(String(parsedEndYear));
    }
  };

  const formatEraLabel = useCallback(
    (era: Era): string => (era === 'BC' ? t('eraBC') : t('eraAD')),
    [t]
  );

  const formatYearDisplay = useCallback(
    (item: GeneratedYearItem): string => {
      if (item.era === 'BC') {
        return t('yearBCFormat', { year: item.year });
      }
      if (startEra === 'BC' || endEra === 'BC') {
        return t('yearADFormat', { year: item.year });
      }
      return String(item.year);
    },
    [endEra, startEra, t]
  );

  const formatCenturyLabel = useCallback(
    (item: GeneratedYearItem): string =>
      item.era === 'BC'
        ? t('centuryBCFormat', { century: item.century })
        : t('centuryADFormat', { century: item.century }),
    [t]
  );

  const formatZodiacLabel = useCallback(
    (zodiacKey: ZodiacKey): string => t(`zodiacs.${zodiacKey}`),
    [t]
  );

  const timelineItems = useMemo(() => {
    return [...items].sort((a, b) => a.astroYear - b.astroYear);
  }, [items]);

  const toggleRevealCard = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMaskAll = () => {
    setQuizMasked(true);
    setRevealedIds({});
  };

  const handleRevealAll = () => {
    setQuizMasked(false);
    setRevealedIds({});
  };

  const buildCsvString = useCallback(() => {
    return buildYearsCsv(
      items,
      {
        year: t('csvHeaderYear'),
        era: t('csvHeaderEra'),
        century: t('csvHeaderCentury'),
        leapYear: t('csvHeaderLeap'),
        zodiac: t('csvHeaderZodiac'),
        sexagenary: t('csvHeaderSexagenary'),
      },
      {
        formatYear: (item) =>
          item.era === 'BC'
            ? t('yearBCFormat', { year: item.year })
            : t('yearADFormat', { year: item.year }),
        formatEra: formatEraLabel,
        formatCentury: formatCenturyLabel,
        formatLeap: (isLeap) => (isLeap ? t('leapBadge') : t('commonYearBadge')),
        formatZodiac: formatZodiacLabel,
      }
    );
  }, [formatCenturyLabel, formatEraLabel, formatZodiacLabel, items, t]);

  const copyToClipboard = async (text: string, type: 'list' | 'csv') => {
    if (!text) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopyFeedback(type);
      window.setTimeout(() => {
        setCopyFeedback((current) => (current === type ? null : current));
      }, 2200);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleCopyList = () => {
    const listText = buildYearsTextList(items, formatYearDisplay);
    void copyToClipboard(listText, 'list');
  };

  const handleCopyCsv = () => {
    const csv = buildCsvString();
    void copyToClipboard(csv, 'csv');
  };

  const handleDownloadCsv = () => {
    if (items.length === 0) return;
    const csv = `\uFEFF${buildCsvString()}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'random-years.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const leapResultCount = useMemo(
    () => items.filter((item) => item.isLeapYear).length,
    [items]
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Quick Era & Decade Presets */}
      <div className="space-y-2.5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('presetsLabel')}
          </span>
          {rangeInfo.valid && (
            <span
              dir="auto"
              className="text-xs text-neutral-500 tabular-nums break-words"
            >
              {t('rangeSummary', {
                total: rangeInfo.totalSpan.toLocaleString(),
                leaps: rangeInfo.leapCount.toLocaleString(),
              })}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {YEAR_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                  isSelected
                    ? 'border-primary-500 bg-primary-600 text-white shadow-sm'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/70'
                }`}
              >
                <span dir="auto">{t(`presets.${preset.id}`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Custom BC / AD Range Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        {/* Start Year */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2 min-w-0">
          <label
            htmlFor="ryg-start-year"
            dir="auto"
            className="block text-xs font-semibold uppercase tracking-wide text-neutral-600 break-words"
          >
            {t('startYearLabel')}
          </label>
          <div className="flex items-stretch gap-2 min-w-0">
            <input
              id="ryg-start-year"
              type="number"
              inputMode="numeric"
              min={MIN_HISTORICAL_YEAR}
              max={MAX_HISTORICAL_YEAR}
              value={startYearInput}
              dir="ltr"
              onChange={(e) => {
                setStartYearInput(e.target.value);
                setActivePreset(null);
              }}
              onBlur={() => handleYearBlur('start')}
              className="w-full min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base font-semibold text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <div
              role="group"
              aria-label={t('startEraLabel')}
              className="inline-flex shrink-0 rounded-lg border border-neutral-300 bg-white p-0.5"
            >
              {(['BC', 'AD'] as const).map((era) => (
                <button
                  key={era}
                  type="button"
                  onClick={() => {
                    setStartEra(era);
                    setActivePreset(null);
                  }}
                  aria-pressed={startEra === era}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    startEra === era
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {formatEraLabel(era)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* End Year */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2 min-w-0">
          <label
            htmlFor="ryg-end-year"
            dir="auto"
            className="block text-xs font-semibold uppercase tracking-wide text-neutral-600 break-words"
          >
            {t('endYearLabel')}
          </label>
          <div className="flex items-stretch gap-2 min-w-0">
            <input
              id="ryg-end-year"
              type="number"
              inputMode="numeric"
              min={MIN_HISTORICAL_YEAR}
              max={MAX_HISTORICAL_YEAR}
              value={endYearInput}
              dir="ltr"
              onChange={(e) => {
                setEndYearInput(e.target.value);
                setActivePreset(null);
              }}
              onBlur={() => handleYearBlur('end')}
              className="w-full min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base font-semibold text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <div
              role="group"
              aria-label={t('endEraLabel')}
              className="inline-flex shrink-0 rounded-lg border border-neutral-300 bg-white p-0.5"
            >
              {(['BC', 'AD'] as const).map((era) => (
                <button
                  key={era}
                  type="button"
                  onClick={() => {
                    setEndEra(era);
                    setActivePreset(null);
                  }}
                  aria-pressed={endEra === era}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    endEra === era
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {formatEraLabel(era)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Zero-Year Astronomical Continuity Note */}
      {rangeInfo.valid && rangeInfo.crossesZeroGap && (
        <p
          dir="auto"
          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-900 break-words"
        >
          {t('noYearZeroNote')}
        </p>
      )}

      {/* 3. Quantity, Filters & Sort Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0">
        {/* Batch Quantity */}
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="ryg-count"
              dir="auto"
              className="text-xs font-semibold uppercase tracking-wide text-neutral-600 break-words"
            >
              {t('countLabel')}
            </label>
            <input
              id="ryg-count"
              type="number"
              inputMode="numeric"
              min={MIN_COUNT}
              max={MAX_COUNT}
              value={count}
              dir="ltr"
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed)) {
                  setCount(Math.min(MAX_COUNT, Math.max(MIN_COUNT, parsed)));
                }
              }}
              className="w-16 rounded-md border border-neutral-300 px-2 py-1 text-center text-sm font-semibold text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COUNT_QUICK_OPTIONS.map((num) => (
              <button
                key={num}
                type="button"
                dir="ltr"
                onClick={() => setCount(num)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                  count === num
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Toggles */}
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2.5 min-w-0">
          <span
            dir="auto"
            className="block text-xs font-semibold uppercase tracking-wide text-neutral-600 break-words"
          >
            {t('filtersLabel')}
          </span>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={leapOnly}
              onChange={(e) => setLeapOnly(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto" className="text-sm text-neutral-800 break-words">
              {t('leapOnlyLabel')}
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={noRepeats}
              onChange={(e) => setNoRepeats(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto" className="text-sm text-neutral-800 break-words">
              {t('noRepeatsLabel')}
            </span>
          </label>
        </div>

        {/* Sort Order */}
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2.5 min-w-0">
          <span
            dir="auto"
            className="block text-xs font-semibold uppercase tracking-wide text-neutral-600 break-words"
          >
            {t('sortLabel')}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['random', 'asc', 'desc'] as const).map((order) => (
              <button
                key={order}
                type="button"
                onClick={() => setSortOrder(order)}
                aria-pressed={sortOrder === order}
                className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors break-words ${
                  sortOrder === order
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span dir="auto">{t(`sortOptions.${order}`)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Primary Action Bar + View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 min-w-0">
        <button
          type="button"
          onClick={() => runGeneration()}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-primary-700 active:scale-[0.99] transition-all"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4 shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39zm1.23-3.723a.75.75 0 00.219-.53V2.929a.75.75 0 00-1.5 0V5.36l-.31-.31A7 7 0 003.239 8.188a.75.75 0 101.448.389A5.5 5.5 0 0113.89 6.11l.311.31h-2.432a.75.75 0 000 1.5h4.243a.75.75 0 00.53-.219z"
              clipRule="evenodd"
            />
          </svg>
          <span dir="auto">{t('generateButton')}</span>
        </button>

        {/* View Mode Switcher: Cards vs Classroom Timeline Quiz */}
        <div
          role="group"
          aria-label={t('viewModeLabel')}
          className="inline-flex w-full sm:w-auto rounded-xl border border-neutral-200 bg-neutral-100 p-1 min-w-0"
        >
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            aria-pressed={viewMode === 'cards'}
            className={`flex-1 sm:flex-initial rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors break-words ${
              viewMode === 'cards'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <span dir="auto">{t('viewCards')}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            aria-pressed={viewMode === 'timeline'}
            className={`flex-1 sm:flex-initial rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors break-words ${
              viewMode === 'timeline'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <span dir="auto">{t('viewTimelineQuiz')}</span>
          </button>
        </div>
      </div>

      {/* 5. Validation Error or Unique Cap Notice */}
      {errorKey && (
        <div
          role="alert"
          dir="auto"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 break-words"
        >
          {t(`errors.${errorKey}`)}
        </div>
      )}

      {truncatedCount !== null && !errorKey && (
        <p
          dir="auto"
          className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs sm:text-sm text-blue-900 break-words"
        >
          {t('uniqueCapNotice', { actual: truncatedCount })}
        </p>
      )}

      {/* 6. Results Area (aria-live polite) */}
      <div aria-live="polite" className="space-y-4 min-w-0">
        {items.length > 0 && (
          <>
            {/* Result Summary + Export Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-neutral-200 pb-3 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-600 min-w-0">
                <span dir="auto" className="font-semibold text-neutral-900 break-words">
                  {t('resultCountLabel', { count: items.length })}
                </span>
                <span aria-hidden="true" className="text-neutral-300">
                  •
                </span>
                <span dir="auto" className="break-words">
                  {t('leapCountInBatch', { count: leapResultCount })}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyList}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <span dir="auto">
                    {copyFeedback === 'list' ? t('copiedFeedback') : t('copyListButton')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCsv}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <span dir="auto">
                    {copyFeedback === 'csv' ? t('copiedFeedback') : t('copyCsvButton')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="rounded-lg border border-primary-200 bg-primary-50/70 px-2.5 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100/70 transition-colors"
                >
                  <span dir="auto">{t('downloadCsvButton')}</span>
                </button>
              </div>
            </div>

            {viewMode === 'cards' ? (
              /* Standard Grid Cards View */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
                {items.map((item, idx) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm hover:border-primary-300 transition-colors min-w-0 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <span
                          dir="ltr"
                          className="text-xs font-medium text-neutral-400 tabular-nums"
                        >
                          #{idx + 1}
                        </span>
                        <div
                          dir="ltr"
                          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 tabular-nums break-words"
                        >
                          {formatYearDisplay(item)}
                        </div>
                      </div>
                      <span
                        dir="auto"
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isLeapYear
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {item.isLeapYear ? t('leapBadge') : t('commonYearBadge')}
                      </span>
                    </div>

                    <dl className="grid grid-cols-2 gap-2 border-t border-neutral-100 pt-2.5 text-xs min-w-0">
                      <div className="min-w-0">
                        <dt dir="auto" className="text-neutral-500 break-words">
                          {t('metaCentury')}
                        </dt>
                        <dd
                          dir="auto"
                          className="mt-0.5 font-semibold text-neutral-800 break-words"
                        >
                          {formatCenturyLabel(item)}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt dir="auto" className="text-neutral-500 break-words">
                          {t('metaZodiac')}
                        </dt>
                        <dd
                          dir="auto"
                          className="mt-0.5 font-semibold text-neutral-800 break-words"
                        >
                          {formatZodiacLabel(item.zodiacKey)}{' '}
                          <span dir="ltr" className="font-normal text-neutral-500">
                            ({item.sexagenaryHanzi} · {item.sexagenaryPinyin})
                          </span>
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            ) : (
              /* Classroom Historical Timeline Quiz Mode */
              <div className="space-y-4 min-w-0">
                <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-3.5 flex flex-wrap items-center justify-between gap-3 min-w-0">
                  <div className="min-w-0 space-y-0.5">
                    <h3
                      dir="auto"
                      className="text-sm font-bold text-primary-950 break-words"
                    >
                      {t('quizBannerTitle')}
                    </h3>
                    <p
                      dir="auto"
                      className="text-xs text-primary-900/80 break-words"
                    >
                      {t('quizBannerDesc')}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleMaskAll}
                      className="rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100/60 transition-colors"
                    >
                      <span dir="auto">{t('quizMaskAll')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRevealAll}
                      className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                      <span dir="auto">{t('quizRevealAll')}</span>
                    </button>
                  </div>
                </div>

                <ol className="relative space-y-3 border-s-2 border-primary-200 ps-4 sm:ps-5 ms-2 min-w-0">
                  {timelineItems.map((item, idx) => {
                    const isRevealed = quizMasked ? Boolean(revealedIds[item.id]) : true;
                    return (
                      <li key={item.id} className="relative min-w-0">
                        <span
                          aria-hidden="true"
                          className="absolute -start-[23px] sm:-start-[27px] top-4 h-3 w-3 rounded-full border-2 border-primary-600 bg-white"
                        />
                        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                          <div className="flex flex-wrap items-center gap-3 min-w-0">
                            <span
                              dir="ltr"
                              className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-primary-50 px-2 text-xs font-bold text-primary-700 tabular-nums"
                            >
                              {idx + 1}
                            </span>
                            <span
                              dir="ltr"
                              className="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums"
                            >
                              {formatYearDisplay(item)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            {isRevealed ? (
                              <>
                                <span
                                  dir="auto"
                                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-800 break-words"
                                >
                                  {formatCenturyLabel(item)}
                                </span>
                                <span
                                  dir="auto"
                                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold break-words ${
                                    item.isLeapYear
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-neutral-100 text-neutral-700'
                                  }`}
                                >
                                  {item.isLeapYear ? t('leapBadge') : t('commonYearBadge')}
                                </span>
                                <span
                                  dir="auto"
                                  className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 break-words"
                                >
                                  {formatZodiacLabel(item.zodiacKey)}{' '}
                                  <span dir="ltr">({item.sexagenaryHanzi})</span>
                                </span>
                              </>
                            ) : (
                              <span
                                dir="auto"
                                className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-500 break-words"
                              >
                                {t('quizHiddenPlaceholder')}
                              </span>
                            )}

                            {quizMasked && (
                              <button
                                type="button"
                                onClick={() => toggleRevealCard(item.id)}
                                className="rounded-lg border border-primary-200 bg-primary-50/70 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100/70 transition-colors"
                              >
                                <span dir="auto">
                                  {isRevealed ? t('quizHideOne') : t('quizRevealOne')}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
