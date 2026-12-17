'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shuffle } from '@/utils/random';
import {
  COLOR_SWATCH_HEX,
  FLOWER_COLORS,
  FLOWER_DATABASE,
  FLOWER_HABITS,
  FLOWER_MEANING_THEMES,
  FLOWER_SEASONS,
  INITIAL_SHOWCASE_IDS,
  filterFlowers,
  type FlowerColor,
  type FlowerEntry,
  type FlowerHabit,
  type FlowerMeaningTheme,
  type FlowerSeason,
} from '@/utils/flowerData';

const STEM_COUNTS = [1, 3, 4, 5] as const;
type StemCount = (typeof STEM_COUNTS)[number];

function getInitialFlowers(): FlowerEntry[] {
  const picked = INITIAL_SHOWCASE_IDS.map((id) =>
    FLOWER_DATABASE.find((item) => item.id === id)
  ).filter((item): item is FlowerEntry => Boolean(item));
  return picked.length > 0 ? picked : FLOWER_DATABASE.slice(0, 3);
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function FlowerGeneratorTool() {
  const t = useTranslations('tools.randomFlowerGenerator.ui');

  const [color, setColor] = useState<FlowerColor | 'all'>('all');
  const [season, setSeason] = useState<FlowerSeason | 'all'>('all');
  const [meaning, setMeaning] = useState<FlowerMeaningTheme | 'all'>('all');
  const [habit, setHabit] = useState<FlowerHabit | 'all'>('all');
  const [stemCount, setStemCount] = useState<StemCount>(3);
  const [results, setResults] = useState<FlowerEntry[]>(() => getInitialFlowers());
  const [lockedFocalId, setLockedFocalId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredPool = useMemo(
    () => filterFlowers({ color, season, meaning, habit }),
    [color, season, meaning, habit]
  );

  const hasActiveFilters =
    color !== 'all' || season !== 'all' || meaning !== 'all' || habit !== 'all';

  const triggerCopyFeedback = useCallback((key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  }, []);

  const drawFlowers = useCallback(
    (targetCount: number, pool: FlowerEntry[], keepFocalId: string | null) => {
      const focalFlower = keepFocalId
        ? results.find((item) => item.id === keepFocalId) ?? null
        : null;

      if (pool.length === 0) {
        if (focalFlower) {
          setResults([focalFlower]);
        } else {
          setResults([]);
        }
        return;
      }

      if (focalFlower) {
        const remainingPool = pool.filter((item) => item.id !== focalFlower.id);
        const companions = shuffle([...remainingPool]).slice(0, Math.max(0, targetCount - 1));
        setResults([focalFlower, ...companions]);
        return;
      }

      const drawn = shuffle([...pool]).slice(0, targetCount);
      setResults(drawn);
    },
    [results]
  );

  const handleGenerate = useCallback(() => {
    drawFlowers(stemCount, filteredPool, lockedFocalId);
  }, [drawFlowers, stemCount, filteredPool, lockedFocalId]);

  const handleGenerateBouquet = useCallback(() => {
    const bouquetSizes: readonly StemCount[] = [3, 4, 5];
    const pickedSize = shuffle([...bouquetSizes])[0] ?? 3;
    setStemCount(pickedSize);
    drawFlowers(pickedSize, filteredPool, lockedFocalId);
  }, [drawFlowers, filteredPool, lockedFocalId]);

  const handleResetFilters = useCallback(() => {
    setColor('all');
    setSeason('all');
    setMeaning('all');
    setHabit('all');
    setLockedFocalId(null);
    const drawn = shuffle([...FLOWER_DATABASE]).slice(0, stemCount);
    setResults(drawn);
  }, [stemCount]);

  const handleToggleFocalLock = useCallback((flower: FlowerEntry) => {
    setLockedFocalId((prev) => {
      if (prev === flower.id) {
        return null;
      }
      setResults((current) => {
        const others = current.filter((item) => item.id !== flower.id);
        return [flower, ...others];
      });
      return flower.id;
    });
  }, []);

  const handleCopyHex = useCallback(
    async (hex: string, key: string) => {
      try {
        await navigator.clipboard.writeText(hex);
        triggerCopyFeedback(key);
      } catch {
        // Clipboard unavailable in restricted contexts
      }
    },
    [triggerCopyFeedback]
  );

  const bouquetSwatches = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const flower of results) {
      for (const hex of flower.palette) {
        if (!seen.has(hex)) {
          seen.add(hex);
          list.push(hex);
        }
      }
    }
    return list;
  }, [results]);

  const buildPlainTextPlan = useCallback(() => {
    const lines: string[] = [t('exportHeader'), ''];
    results.forEach((flower, index) => {
      const roleTag =
        flower.id === lockedFocalId || index === 0 ? t('focalBadge') : t('companionBadge');
      const seasonsText = flower.seasons.map((s) => t(`seasons.${s}`)).join(', ');
      lines.push(
        `${index + 1}. ${flower.name} (${flower.scientificName}) [${roleTag}]`,
        `   ${t('meaningLabel')}: ${t(`meanings.${flower.meaningTheme}`)} — ${flower.meaningText}`,
        `   ${t('bloomLabel')}: ${flower.bloomPeriod} (${seasonsText})`,
        `   ${t('paletteLabel')}: ${flower.palette.join(', ')}`,
        `   ${t('careLabel')}: ${flower.careTip}`,
        ''
      );
    });
    return lines.join('\n').trim();
  }, [results, lockedFocalId, t]);

  const handleCopyPlan = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildPlainTextPlan());
      triggerCopyFeedback('plan');
    } catch {
      // Clipboard unavailable
    }
  }, [results.length, buildPlainTextPlan, triggerCopyFeedback]);

  const triggerDownload = useCallback((content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const handleExportTxt = useCallback(() => {
    if (results.length === 0) return;
    triggerDownload(buildPlainTextPlan(), 'flower-bouquet-plan.txt', 'text/plain;charset=utf-8');
  }, [results.length, buildPlainTextPlan, triggerDownload]);

  const handleExportCsv = useCallback(() => {
    if (results.length === 0) return;
    const header = [
      t('csvColRole'),
      t('csvColName'),
      t('csvColScientific'),
      t('csvColSeasons'),
      t('csvColBloom'),
      t('csvColMeaning'),
      t('csvColPalette'),
      t('csvColCare'),
    ]
      .map(escapeCsvCell)
      .join(',');

    const rows = results.map((flower, index) => {
      const roleTag =
        flower.id === lockedFocalId || index === 0 ? t('focalBadge') : t('companionBadge');
      const seasonsText = flower.seasons.map((s) => t(`seasons.${s}`)).join(' / ');
      return [
        roleTag,
        flower.name,
        flower.scientificName,
        seasonsText,
        flower.bloomPeriod,
        `${t(`meanings.${flower.meaningTheme}`)}: ${flower.meaningText}`,
        flower.palette.join(' '),
        flower.careTip,
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    const csvContent = `\uFEFF${header}\n${rows.join('\n')}\n`;
    triggerDownload(csvContent, 'flower-bouquet-plan.csv', 'text/csv;charset=utf-8');
  }, [results, lockedFocalId, t, triggerDownload]);

  const chipBase =
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer';
  const chipActive = 'border-primary-600 bg-primary-600 text-white';
  const chipIdle =
    'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60';

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-5 space-y-4 min-w-0">
        {/* Top Row: Stem Count + Pool Status + Primary Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span dir="auto" className="text-xs font-semibold text-neutral-700">
              {t('countLabel')}
            </span>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5">
              {STEM_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    setStemCount(count);
                    drawFlowers(count, filteredPool, lockedFocalId);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                    stemCount === count
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span dir="ltr">{count}</span>
                </button>
              ))}
            </div>
            <span
              dir="auto"
              className="rounded-full bg-white border border-neutral-200 px-2.5 py-1 text-xs text-neutral-600 tabular-nums"
            >
              {t('matchedCount', { matched: filteredPool.length, total: FLOWER_DATABASE.length })}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                {t('resetFilters')}
              </button>
            )}
          </div>
        </div>

        {/* Multi-Dimensional Filter Chips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1 min-w-0">
          {/* Color Filter */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600">
              {t('filterColor')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setColor('all')}
                className={`${chipBase} ${color === 'all' ? chipActive : chipIdle}`}
              >
                {t('allOption')}
              </button>
              {FLOWER_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`${chipBase} ${color === c ? chipActive : chipIdle}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: COLOR_SWATCH_HEX[c] }}
                  />
                  <span>{t(`colors.${c}`)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Season Filter */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600">
              {t('filterSeason')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSeason('all')}
                className={`${chipBase} ${season === 'all' ? chipActive : chipIdle}`}
              >
                {t('allOption')}
              </button>
              {FLOWER_SEASONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`${chipBase} ${season === s ? chipActive : chipIdle}`}
                >
                  {t(`seasons.${s}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Meaning Theme Filter */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600">
              {t('filterMeaning')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMeaning('all')}
                className={`${chipBase} ${meaning === 'all' ? chipActive : chipIdle}`}
              >
                {t('allOption')}
              </button>
              {FLOWER_MEANING_THEMES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMeaning(m)}
                  className={`${chipBase} ${meaning === m ? chipActive : chipIdle}`}
                >
                  {t(`meanings.${m}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Growth Habit Filter */}
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600">
              {t('filterHabit')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setHabit('all')}
                className={`${chipBase} ${habit === 'all' ? chipActive : chipIdle}`}
              >
                {t('allOption')}
              </button>
              {FLOWER_HABITS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHabit(h)}
                  className={`${chipBase} ${habit === h ? chipActive : chipIdle}`}
                >
                  {t(`habits.${h}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-neutral-200/80">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={filteredPool.length === 0 && !lockedFocalId}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span>{lockedFocalId ? t('rerollCompanions') : t('generateButton')}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateBouquet}
            disabled={filteredPool.length === 0 && !lockedFocalId}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary-300 bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-800 hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2a4 4 0 0 1 3 6.6A4 4 0 0 1 18.6 15 4 4 0 0 1 12 18.6 4 4 0 0 1 5.4 15 4 4 0 0 1 9 8.6 4 4 0 0 1 12 2Z" />
            </svg>
            <span>{t('bouquetButton')}</span>
          </button>

          {lockedFocalId && (
            <button
              type="button"
              onClick={() => setLockedFocalId(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              <span>{t('unlockFocal')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Area */}
      <div aria-live="polite" className="space-y-4 min-w-0">
        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center space-y-3">
            <p dir="auto" className="text-sm font-medium text-neutral-700">
              {t('emptyState')}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {t('resetFilters')}
            </button>
          </div>
        ) : (
          <>
            {/* Combined Bouquet Palette Bar + Export Actions */}
            <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span dir="auto" className="text-xs font-semibold text-neutral-700">
                    {t('bouquetSummaryTitle', { count: results.length })}
                  </span>
                  {lockedFocalId && (
                    <span
                      dir="auto"
                      className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900"
                    >
                      {t('focalLockedHint')}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {bouquetSwatches.slice(0, 9).map((hex) => {
                    const swatchKey = `ribbon-${hex}`;
                    const isCopied = copiedKey === swatchKey;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleCopyHex(hex, swatchKey)}
                        title={t('copyHexHint', { hex })}
                        className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-xs font-mono text-neutral-700 hover:border-primary-300 transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 rounded-sm border border-black/15 shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                        <span dir="ltr">{isCopied ? t('copiedShort') : hex}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyPlan}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {copiedKey === 'plan' ? t('copiedPlan') : t('copyPlan')}
                </button>
                <button
                  type="button"
                  onClick={handleExportTxt}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportTxt')}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportCsv')}
                </button>
              </div>
            </div>

            {/* Flower Cards Grid */}
            <div
              className={`grid grid-cols-1 ${
                results.length > 1 ? 'md:grid-cols-2 lg:grid-cols-3' : ''
              } gap-4 min-w-0`}
            >
              {results.map((flower, idx) => {
                const isLocked = lockedFocalId === flower.id;
                const isFocalPosition = isLocked || (lockedFocalId === null && idx === 0 && results.length > 1);
                return (
                  <article
                    key={flower.id}
                    className={`rounded-xl border p-4 bg-white flex flex-col justify-between gap-3.5 min-w-0 transition-shadow ${
                      isLocked
                        ? 'border-amber-400 ring-2 ring-amber-200/70 shadow-sm'
                        : 'border-neutral-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="space-y-3 min-w-0">
                      {/* Card Top Palette Strip */}
                      <div className="flex h-2 w-full overflow-hidden rounded-full border border-black/5">
                        {flower.palette.map((hex) => (
                          <span
                            key={hex}
                            className="flex-1"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      {/* Name + Scientific Name + Focal Lock Button */}
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3
                              dir="auto"
                              className="text-base font-bold text-neutral-900 break-words"
                            >
                              {flower.name}
                            </h3>
                            {isFocalPosition && (
                              <span
                                dir="auto"
                                className="rounded-full bg-primary-50 border border-primary-200 px-2 py-0.5 text-[11px] font-semibold text-primary-700"
                              >
                                {t('focalBadge')}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-500 break-words">
                            <em dir="ltr" className="italic font-serif">
                              {flower.scientificName}
                            </em>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleFocalLock(flower)}
                          aria-pressed={isLocked}
                          className={`shrink-0 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
                            isLocked
                              ? 'border-amber-400 bg-amber-50 text-amber-900'
                              : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-primary-300 hover:text-primary-700'
                          }`}
                        >
                          <svg
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            {isLocked ? (
                              <>
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </>
                            ) : (
                              <>
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                              </>
                            )}
                          </svg>
                          <span>{isLocked ? t('lockedLabel') : t('lockFocal')}</span>
                        </button>
                      </div>

                      {/* Badges: Seasons + Habits + Meaning Theme */}
                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-rose-50 border border-rose-200/80 px-2 py-0.5 text-[11px] font-medium text-rose-800">
                          {t(`meanings.${flower.meaningTheme}`)}
                        </span>
                        {flower.seasons.map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                          >
                            {t(`seasons.${s}`)}
                          </span>
                        ))}
                        {flower.habits.map((h) => (
                          <span
                            key={h}
                            className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
                          >
                            {t(`habits.${h}`)}
                          </span>
                        ))}
                      </div>

                      {/* Meaning Text */}
                      <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2.5 space-y-1">
                        <span dir="auto" className="block text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                          {t('meaningLabel')}
                        </span>
                        <p dir="auto" className="text-xs leading-relaxed text-neutral-700 break-words">
                          {flower.meaningText}
                        </p>
                      </div>

                      {/* Bloom Period + Care Tip */}
                      <dl className="space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <dt dir="auto" className="font-semibold text-neutral-600">
                            {t('bloomLabel')}:
                          </dt>
                          <dd dir="ltr" className="text-neutral-800 font-medium">
                            {flower.bloomPeriod}
                          </dd>
                        </div>
                        <div className="space-y-0.5">
                          <dt dir="auto" className="font-semibold text-neutral-600">
                            {t('careLabel')}:
                          </dt>
                          <dd dir="auto" className="text-neutral-600 leading-relaxed break-words">
                            {flower.careTip}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Clickable HEX Bouquet Swatches */}
                    <div className="pt-2.5 border-t border-neutral-100 space-y-1.5">
                      <span dir="auto" className="block text-[11px] font-semibold text-neutral-500">
                        {t('paletteLabel')}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {flower.palette.map((hex) => {
                          const key = `${flower.id}-${hex}`;
                          const isCopied = copiedKey === key;
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => handleCopyHex(hex, key)}
                              title={t('copyHexHint', { hex })}
                              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-mono text-neutral-700 hover:border-primary-300 hover:bg-primary-50/40 transition-colors"
                            >
                              <span
                                aria-hidden="true"
                                className="h-3.5 w-3.5 rounded border border-black/15 shrink-0"
                                style={{ backgroundColor: hex }}
                              />
                              <span dir="ltr">{isCopied ? t('copiedShort') : hex}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
