'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  COLOR_SWATCH_HEX,
  ComboRole,
  drawSmoothieCombo,
  drawUniqueFruits,
  filterFruits,
  FRUIT_CATEGORIES,
  FRUIT_CLIMATES,
  FRUIT_COLORS,
  FRUIT_FLAVORS,
  FruitCategory,
  FruitClimate,
  FruitColor,
  FruitFilter,
  FruitProfile,
  FRUITS,
  SmoothieComboSlot,
} from '@/utils/fruitData';

type GeneratorMode = 'pick' | 'combo';

const FAVORITES_STORAGE_KEY = 'rg_random_fruit_favorites_v1';
const QUICK_COUNTS = [1, 3, 6, 12] as const;

const DEFAULT_FILTER: FruitFilter = {
  category: 'all',
  climate: 'all',
  flavor: 'all',
  color: 'all',
};

const FRUIT_BY_ID = new Map<string, FruitProfile>(FRUITS.map((item) => [item.id, item]));

const INITIAL_DRAWN_FRUITS: FruitProfile[] = [
  FRUIT_BY_ID.get('strawberry')!,
  FRUIT_BY_ID.get('mango')!,
  FRUIT_BY_ID.get('yuzu')!,
];

const INITIAL_COMBO_SLOTS: SmoothieComboSlot[] = [
  { role: 'base', fruit: FRUIT_BY_ID.get('banana')! },
  { role: 'hero', fruit: FRUIT_BY_ID.get('strawberry')! },
  { role: 'accent', fruit: FRUIT_BY_ID.get('passion-fruit')! },
];

export function RandomFruitGenerator() {
  const t = useTranslations('tools.randomFruitGenerator.ui');

  const [mode, setMode] = useState<GeneratorMode>('pick');
  const [count, setCount] = useState<number>(3);
  const [filter, setFilter] = useState<FruitFilter>(DEFAULT_FILTER);
  const [drawnFruits, setDrawnFruits] = useState<FruitProfile[]>(INITIAL_DRAWN_FRUITS);
  const [comboSlots, setComboSlots] = useState<SmoothieComboSlot[]>(INITIAL_COMBO_SLOTS);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is string => typeof id === 'string' && FRUIT_BY_ID.has(id)
          );
          setFavoriteIds(valid);
        }
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  const persistFavorites = (next: string[]) => {
    setFavoriteIds(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  };

  const toggleFavorite = (id: string) => {
    const exists = favoriteIds.includes(id);
    const next = exists ? favoriteIds.filter((item) => item !== id) : [id, ...favoriteIds];
    persistFavorites(next);
  };

  const matchedPool = useMemo(() => filterFruits(filter), [filter]);
  const favoriteFruits = useMemo(
    () =>
      favoriteIds
        .map((id) => FRUIT_BY_ID.get(id))
        .filter((item): item is FruitProfile => item !== undefined),
    [favoriteIds]
  );

  const hasActiveFilter =
    filter.category !== 'all' ||
    filter.climate !== 'all' ||
    filter.flavor !== 'all' ||
    filter.color !== 'all';

  const handleGenerate = () => {
    setShowFavorites(false);
    if (mode === 'combo') {
      setComboSlots(drawSmoothieCombo(matchedPool));
    } else {
      setDrawnFruits(drawUniqueFruits(matchedPool, count));
    }
  };

  const handleResetFilters = () => {
    setFilter(DEFAULT_FILTER);
    if (mode === 'combo') {
      setComboSlots(drawSmoothieCombo(FRUITS));
    } else {
      setDrawnFruits(drawUniqueFruits(FRUITS, count));
    }
  };

  const handleModeChange = (nextMode: GeneratorMode) => {
    setMode(nextMode);
    setShowFavorites(false);
    if (nextMode === 'combo') {
      setComboSlots(drawSmoothieCombo(matchedPool));
    } else {
      setDrawnFruits(drawUniqueFruits(matchedPool, count));
    }
  };

  const activeItemsForExport: { roleLabel?: string; fruit: FruitProfile }[] = useMemo(() => {
    if (showFavorites) {
      return favoriteFruits.map((fruit) => ({ fruit }));
    }
    if (mode === 'combo') {
      return comboSlots.map((slot) => ({
        roleLabel: t(`comboRole.${slot.role}`),
        fruit: slot.fruit,
      }));
    }
    return drawnFruits.map((fruit) => ({ fruit }));
  }, [showFavorites, favoriteFruits, mode, comboSlots, drawnFruits, t]);

  const getExportText = () => {
    if (activeItemsForExport.length === 0) return '';
    return activeItemsForExport
      .map(({ roleLabel, fruit }, idx) => {
        const prefix = roleLabel ? `[${roleLabel}] ` : `${idx + 1}. `;
        return `${prefix}${fruit.emoji} ${fruit.name} (${fruit.scientificName}) — ${t(
          `category.${fruit.category}`
        )} | ${t(`climate.${fruit.climate}`)} | ${t(`flavor.${fruit.flavor}`)} | ${t(
          `season.${fruit.season}`
        )}`;
      })
      .join('\n');
  };

  const getExportCsv = () => {
    const header = [
      t('csvColIndex'),
      t('csvColName'),
      t('csvColScientific'),
      t('csvColCategory'),
      t('csvColClimate'),
      t('csvColFlavor'),
      t('csvColColor'),
      t('csvColSeason'),
    ]
      .map(csvCell)
      .join(',');

    const rows = activeItemsForExport.map(({ roleLabel, fruit }, idx) =>
      [
        roleLabel ?? String(idx + 1),
        fruit.name,
        fruit.scientificName,
        t(`category.${fruit.category}`),
        t(`climate.${fruit.climate}`),
        t(`flavor.${fruit.flavor}`),
        t(`color.${fruit.color}`),
        t(`season.${fruit.season}`),
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...rows].join('\n');
  };

  const renderFruitCard = (fruit: FruitProfile, roleBadge?: ComboRole) => {
    const isFav = favoriteIds.includes(fruit.id);

    return (
      <article
        key={`${roleBadge ?? 'pick'}-${fruit.id}`}
        className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 shadow-sm hover:border-primary-300 transition-colors min-w-0 flex flex-col justify-between gap-3"
      >
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className="text-2xl sm:text-3xl leading-none shrink-0 select-none"
              aria-hidden="true"
            >
              {fruit.emoji}
            </span>
            <div className="min-w-0">
              {roleBadge && (
                <span className="inline-block mb-1 rounded-full bg-primary-100 px-2 py-0.5 text-xs font-semibold text-primary-800">
                  {t(`comboRole.${roleBadge}`)}
                </span>
              )}
              <h3
                dir="auto"
                className="text-base font-semibold text-neutral-900 leading-snug break-words"
              >
                {fruit.name}
              </h3>
              <p
                dir="ltr"
                className="text-xs italic text-neutral-500 leading-snug break-words"
              >
                {fruit.scientificName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(fruit.id)}
            aria-pressed={isFav}
            aria-label={isFav ? t('removeFavoriteAria', { name: fruit.name }) : t('addFavoriteAria', { name: fruit.name })}
            className={`shrink-0 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
              isFav
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <span aria-hidden="true">{isFav ? '★' : '☆'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-neutral-700">
            <span
              className="h-2.5 w-2.5 rounded-full border border-neutral-300 shrink-0"
              style={{ backgroundColor: fruit.fleshHex }}
              aria-hidden="true"
            />
            <span>{t(`color.${fruit.color}`)}</span>
          </span>
          <span className="rounded-full bg-primary-50 px-2 py-0.5 font-medium text-primary-800">
            {t(`category.${fruit.category}`)}
          </span>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
            {t(`flavor.${fruit.flavor}`)}
          </span>
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-neutral-700">
            {t(`climate.${fruit.climate}`)}
          </span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">
            {t(`season.${fruit.season}`)}
          </span>
        </div>
      </article>
    );
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* 左侧控制面板 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <OptionToggle<GeneratorMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'pick', label: t('modePick') },
              { value: 'combo', label: t('modeCombo') },
            ]}
          />

          {mode === 'pick' ? (
            <div className="space-y-2.5 min-w-0">
              <NumberStepper
                label={t('countLabel')}
                value={count}
                onChange={setCount}
                min={1}
                max={12}
                hint={t('countHint')}
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_COUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCount(preset)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      count === preset
                        ? 'border-primary-300 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr">{preset}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p dir="auto" className="rounded-lg border border-primary-100 bg-primary-50/60 p-3 text-sm text-primary-900 break-words">
              {t('comboModeHint')}
            </p>
          )}

          {/* 植物学分类筛选 */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="fruit-category-select"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('filterCategoryLabel')}
            </label>
            <select
              id="fruit-category-select"
              value={filter.category}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  category: e.target.value as FruitCategory | 'all',
                }))
              }
              className="input-field w-full text-sm"
            >
              <option value="all">{t('filterAll')}</option>
              {FRUIT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`category.${cat}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 气候带与风味筛选 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="fruit-climate-select"
                className="block text-sm font-medium text-neutral-700"
              >
                {t('filterClimateLabel')}
              </label>
              <select
                id="fruit-climate-select"
                value={filter.climate}
                onChange={(e) =>
                  setFilter((prev) => ({
                    ...prev,
                    climate: e.target.value as FruitClimate | 'all',
                  }))
                }
                className="input-field w-full text-sm"
              >
                <option value="all">{t('filterAll')}</option>
                {FRUIT_CLIMATES.map((cl) => (
                  <option key={cl} value={cl}>
                    {t(`climate.${cl}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="fruit-flavor-select"
                className="block text-sm font-medium text-neutral-700"
              >
                {t('filterFlavorLabel')}
              </label>
              <select
                id="fruit-flavor-select"
                value={filter.flavor}
                onChange={(e) =>
                  setFilter((prev) => ({
                    ...prev,
                    flavor: e.target.value as FruitFilter['flavor'],
                  }))
                }
                className="input-field w-full text-sm"
              >
                <option value="all">{t('filterAll')}</option>
                {FRUIT_FLAVORS.map((fl) => (
                  <option key={fl} value={fl}>
                    {t(`flavor.${fl}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 颜色色点筛选 */}
          <fieldset className="space-y-2 min-w-0">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('filterColorLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={filter.color === 'all'}
                onClick={() => setFilter((prev) => ({ ...prev, color: 'all' }))}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter.color === 'all'
                    ? 'border-primary-400 bg-primary-50 text-primary-800'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {t('filterAll')}
              </button>
              {FRUIT_COLORS.map((col: FruitColor) => {
                const active = filter.color === col;
                return (
                  <button
                    key={col}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter((prev) => ({ ...prev, color: col }))}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-400 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-neutral-300 shrink-0"
                      style={{ backgroundColor: COLOR_SWATCH_HEX[col] }}
                      aria-hidden="true"
                    />
                    <span>{t(`color.${col}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 匹配池统计与操作按钮 */}
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-600 pt-1">
            <span dir="auto">
              {t('poolSummary', { matched: matchedPool.length, total: FRUITS.length })}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-medium text-primary-700 hover:underline shrink-0"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={matchedPool.length === 0}
              className="btn btn-primary flex-1 min-w-[140px] disabled:opacity-50"
            >
              {mode === 'combo' ? t('generateComboButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={() => setShowFavorites((prev) => !prev)}
              aria-pressed={showFavorites}
              className={`btn btn-secondary text-sm px-3.5 ${
                showFavorites ? 'ring-2 ring-primary-300' : ''
              }`}
            >
              {t('favoritesToggle', { count: favoriteIds.length })}
            </button>
          </div>
        </div>

        {/* 右侧结果展示区 */}
        <div
          className="lg:w-3/5 min-w-0 flex flex-col gap-4 border-t lg:border-t-0 lg:border-s border-neutral-100 pt-5 lg:pt-0 lg:ps-6"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {showFavorites
                  ? t('favoritesTitle', { count: favoriteFruits.length })
                  : mode === 'combo'
                  ? t('comboResultsTitle')
                  : t('resultsTitle')}
              </h2>
              {!showFavorites && mode === 'pick' && drawnFruits.length > 0 && drawnFruits.length < count && (
                <p dir="auto" className="mt-0.5 text-xs text-amber-700 break-words">
                  {t('cappedNotice', { shown: drawnFruits.length, requested: count })}
                </p>
              )}
            </div>

            {activeItemsForExport.length > 0 && (
              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName={
                  showFavorites
                    ? 'favorite_fruits'
                    : mode === 'combo'
                    ? 'fruit_smoothie_combo'
                    : 'random_fruits'
                }
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {showFavorites ? (
            favoriteFruits.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-600">
                {t('emptyFavorites')}
              </div>
            ) : (
              <div className="space-y-3 min-w-0">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => persistFavorites([])}
                    className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline"
                  >
                    {t('clearFavoritesButton')}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {favoriteFruits.map((fruit) => renderFruitCard(fruit))}
                </div>
              </div>
            )
          ) : matchedPool.length === 0 ? (
            <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-6 text-center space-y-3">
              <p dir="auto" className="text-sm text-amber-900 break-words">
                {t('noMatchMessage')}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-secondary text-sm py-1.5 px-4"
              >
                {t('resetFiltersButton')}
              </button>
            </div>
          ) : mode === 'combo' ? (
            <div className="space-y-4 min-w-0">
              {comboSlots.length < 3 && (
                <p dir="auto" className="text-xs text-amber-700 break-words">
                  {t('comboPoolShortNotice', { count: comboSlots.length })}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 min-w-0">
                {comboSlots.map((slot) => renderFruitCard(slot.fruit, slot.role))}
              </div>
              {comboSlots.length === 3 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-sm text-emerald-950 min-w-0">
                  <p dir="auto" className="font-medium break-words">
                    {t('comboRecipeSummary', {
                      base: comboSlots[0].fruit.name,
                      hero: comboSlots[1].fruit.name,
                      accent: comboSlots[2].fruit.name,
                    })}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              {drawnFruits.map((fruit) => renderFruitCard(fruit))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
