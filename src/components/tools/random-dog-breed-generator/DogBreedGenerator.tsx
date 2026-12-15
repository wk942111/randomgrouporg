'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  AKC_GROUPS,
  DEFAULT_FILTERS,
  DOG_BREEDS,
  DOG_SIZES,
  LEVELS,
  LIFESTYLE_PRESETS,
  drawDogBreeds,
  filterDogBreeds,
  filtersForPreset,
  type AkcGroup,
  type DogBreed,
  type DogBreedFilters,
  type DogSize,
  type Level3,
  type LifestylePreset,
} from '@/utils/dogBreeds';

type ActiveTab = 'results' | 'favorites';

const FAVORITES_STORAGE_KEY = 'randomDogBreedGenerator.favorites.v1';

const LEVEL_SEGMENTS: Record<Level3, number> = {
  low: 1,
  moderate: 2,
  high: 3,
};

function levelBarColor(level: Level3, kind: 'energy' | 'shedding'): string {
  if (kind === 'energy') {
    if (level === 'low') return 'bg-emerald-500';
    if (level === 'moderate') return 'bg-amber-500';
    return 'bg-primary-600';
  }
  if (level === 'low') return 'bg-emerald-500';
  if (level === 'moderate') return 'bg-amber-500';
  return 'bg-rose-500';
}

export function DogBreedGenerator() {
  const t = useTranslations('tools.randomDogBreedGenerator.ui');

  const [preset, setPreset] = useState<LifestylePreset>('custom');
  const [filters, setFilters] = useState<DogBreedFilters>(DEFAULT_FILTERS);
  const [drawCount, setDrawCount] = useState<number>(3);
  const [avoidRepeats, setAvoidRepeats] = useState<boolean>(true);
  const [drawnIds, setDrawnIds] = useState<string[]>([]);
  const [results, setResults] = useState<DogBreed[]>([]);
  const [poolExhausted, setPoolExhausted] = useState<boolean>(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('results');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // 读取本地收藏列表
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validIds = new Set(DOG_BREEDS.map((b) => b.id));
          setFavoriteIds(parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id)));
        }
      }
    } catch {
      // 存储不可用时忽略
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // 存储不可用时忽略
    }
  }, [favoriteIds, isLoaded]);

  const candidates = useMemo(() => filterDogBreeds(DOG_BREEDS, filters), [filters]);
  const drawnSet = useMemo(() => new Set(drawnIds), [drawnIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const remainingUniqueCount = useMemo(
    () => candidates.filter((b) => !drawnSet.has(b.id)).length,
    [candidates, drawnSet]
  );

  const favoriteBreeds = useMemo(() => {
    const byId = new Map(DOG_BREEDS.map((b) => [b.id, b]));
    return favoriteIds
      .map((id) => byId.get(id))
      .filter((b): b is DogBreed => Boolean(b));
  }, [favoriteIds]);

  const updateFilter = <K extends keyof DogBreedFilters>(key: K, value: DogBreedFilters[K]) => {
    setPreset('custom');
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPoolExhausted(false);
  };

  const runDraw = (
    nextCandidates: readonly DogBreed[],
    nextCount: number,
    nextAvoidRepeats: boolean,
    currentDrawnIds: readonly string[]
  ) => {
    const { picks, poolExhausted: exhausted } = drawDogBreeds(nextCandidates, nextCount, {
      avoidRepeats: nextAvoidRepeats,
      drawnIds: new Set(currentDrawnIds),
    });
    if (picks.length > 0) {
      setResults(picks);
      setActiveTab('results');
      if (nextAvoidRepeats) {
        const nextSet = new Set(currentDrawnIds);
        picks.forEach((p) => nextSet.add(p.id));
        setDrawnIds(Array.from(nextSet));
      }
    }
    setPoolExhausted(exhausted);
  };

  const handleApplyPreset = (nextPreset: LifestylePreset) => {
    const nextFilters = filtersForPreset(nextPreset);
    setPreset(nextPreset);
    setFilters(nextFilters);
    setDrawnIds([]);
    setPoolExhausted(false);
    const nextCandidates = filterDogBreeds(DOG_BREEDS, nextFilters);
    runDraw(nextCandidates, drawCount, avoidRepeats, []);
  };

  const handleDraw = () => {
    runDraw(candidates, drawCount, avoidRepeats, drawnIds);
  };

  const handleResetFilters = () => {
    setPreset('custom');
    setFilters(DEFAULT_FILTERS);
    setDrawnIds([]);
    setPoolExhausted(false);
  };

  const handleResetDrawnPool = () => {
    setDrawnIds([]);
    setPoolExhausted(false);
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearFavorites = () => {
    setFavoriteIds([]);
  };

  const exportList = activeTab === 'favorites' ? favoriteBreeds : results;

  const formatBreedLine = (breed: DogBreed, index: number) => {
    const traitsText = breed.traits.map((k) => t(`traits.${k}`)).join(', ');
    return [
      `${index + 1}. ${breed.name} (${t(`groups.${breed.akcGroup}`)} · FCI #${breed.fciGroup})`,
      `   ${t('metricOrigin')}: ${t(`origins.${breed.originCode}`)} | ${t('metricSize')}: ${t(`sizes.${breed.size}`)}`,
      `   ${t('metricHeight')}: ${breed.heightCm[0]}–${breed.heightCm[1]} cm | ${t('metricWeight')}: ${breed.weightKg[0]}–${breed.weightKg[1]} kg | ${t('metricLifespan')}: ${breed.lifespanYears[0]}–${breed.lifespanYears[1]} ${t('yearsUnit')}`,
      `   ${t('energyLabel')}: ${t(`levels.${breed.energy}`)} | ${t('sheddingLabel')}: ${t(`levels.${breed.shedding}`)} | ${t('groomingLabel')}: ${t(`careLevels.${breed.grooming}`)}`,
      `   ${t('traitsLabel')}: ${traitsText}`,
      `   ${t('careTipLabel')}: ${t(`careTips.${breed.careTipKey}`)}`,
    ].join('\n');
  };

  const getText = () => {
    if (exportList.length === 0) return '';
    return exportList.map((b, i) => formatBreedLine(b, i)).join('\n\n');
  };

  const getCsv = () => {
    if (exportList.length === 0) return '';
    const header = [
      t('csvBreed'),
      t('csvAkcGroup'),
      t('csvFciGroup'),
      t('csvOrigin'),
      t('csvSize'),
      t('csvHeight'),
      t('csvWeight'),
      t('csvLifespan'),
      t('csvEnergy'),
      t('csvShedding'),
      t('csvHypoallergenic'),
      t('csvGrooming'),
      t('csvApartment'),
      t('csvFamily'),
      t('csvTraits'),
    ];
    const rows = exportList.map((b) =>
      [
        csvCell(b.name),
        csvCell(t(`groups.${b.akcGroup}`)),
        csvCell(`FCI #${b.fciGroup}`),
        csvCell(t(`origins.${b.originCode}`)),
        csvCell(t(`sizes.${b.size}`)),
        csvCell(`${b.heightCm[0]}-${b.heightCm[1]} cm`),
        csvCell(`${b.weightKg[0]}-${b.weightKg[1]} kg`),
        csvCell(`${b.lifespanYears[0]}-${b.lifespanYears[1]}`),
        csvCell(t(`levels.${b.energy}`)),
        csvCell(t(`levels.${b.shedding}`)),
        csvCell(b.hypoallergenic ? t('yesLabel') : t('noLabel')),
        csvCell(t(`careLevels.${b.grooming}`)),
        csvCell(b.apartmentFriendly ? t('yesLabel') : t('noLabel')),
        csvCell(b.familyFriendly ? t('yesLabel') : t('noLabel')),
        csvCell(b.traits.map((k) => t(`traits.${k}`)).join('; ')),
      ].join(',')
    );
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const chipClass = (active: boolean) =>
    `max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
      active
        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
    }`;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：生活方式预设 + 多维筛选面板 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          {/* 生活方式趣味匹配预设 */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('presetsHeading')}
              </span>
              <span
                dir="auto"
                className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
              >
                {t('matchCount', { matched: candidates.length, total: DOG_BREEDS.length })}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {LIFESTYLE_PRESETS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={preset === key}
                  onClick={() => handleApplyPreset(key)}
                  className={chipClass(preset === key)}
                >
                  {t(`presets.${key}`)}
                </button>
              ))}
            </div>
          </div>

          {/* AKC 7 大犬组 */}
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="dog-akc-group"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('groupFilterLabel')}
            </label>
            <select
              id="dog-akc-group"
              dir="auto"
              value={filters.akcGroup}
              onChange={(e) => updateFilter('akcGroup', e.target.value as AkcGroup | 'all')}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            >
              <option value="all">{t('allGroupsOption')}</option>
              {AKC_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {t(`groups.${g}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 体型筛选 */}
          <fieldset className="space-y-1.5 min-w-0">
            <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {t('sizeFilterLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              <button
                type="button"
                aria-pressed={filters.size === 'all'}
                onClick={() => updateFilter('size', 'all')}
                className={chipClass(filters.size === 'all')}
              >
                {t('anyOption')}
              </button>
              {DOG_SIZES.map((s: DogSize) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={filters.size === s}
                  onClick={() => updateFilter('size', s)}
                  className={chipClass(filters.size === s)}
                >
                  {t(`sizes.${s}`)}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 活力/运动量 + 掉毛程度 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <fieldset className="space-y-1.5 min-w-0">
              <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('energyFilterLabel')}
              </legend>
              <div className="flex flex-wrap gap-1.5 min-w-0">
                <button
                  type="button"
                  aria-pressed={filters.energy === 'all'}
                  onClick={() => updateFilter('energy', 'all')}
                  className={chipClass(filters.energy === 'all')}
                >
                  {t('anyOption')}
                </button>
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={filters.energy === lvl}
                    onClick={() => updateFilter('energy', lvl)}
                    className={chipClass(filters.energy === lvl)}
                  >
                    {t(`levels.${lvl}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5 min-w-0">
              <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('sheddingFilterLabel')}
              </legend>
              <div className="flex flex-wrap gap-1.5 min-w-0">
                <button
                  type="button"
                  aria-pressed={filters.shedding === 'all'}
                  onClick={() => updateFilter('shedding', 'all')}
                  className={chipClass(filters.shedding === 'all')}
                >
                  {t('anyOption')}
                </button>
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={filters.shedding === lvl}
                    onClick={() => updateFilter('shedding', lvl)}
                    className={chipClass(filters.shedding === lvl)}
                  >
                    {t(`levels.${lvl}`)}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {/* 居住与护理特征勾选 */}
          <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
            <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={filters.apartmentOnly}
                onChange={(e) => updateFilter('apartmentOnly', e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto" className="break-words">{t('apartmentOnlyLabel')}</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={filters.familyOnly}
                onChange={(e) => updateFilter('familyOnly', e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto" className="break-words">{t('familyOnlyLabel')}</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm text-neutral-700 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={filters.hypoallergenicOnly}
                onChange={(e) => updateFilter('hypoallergenicOnly', e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto" className="break-words">{t('hypoallergenicOnlyLabel')}</span>
            </label>
          </div>

          {/* 抽取数量与去重设置 */}
          <div className="space-y-3 min-w-0">
            <NumberStepper
              label={t('drawCountLabel')}
              value={drawCount}
              onChange={setDrawCount}
              min={1}
              max={6}
              hint={t('drawCountHint')}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={avoidRepeats}
                  onChange={(e) => {
                    setAvoidRepeats(e.target.checked);
                    setPoolExhausted(false);
                  }}
                  className="h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto" className="break-words">{t('avoidRepeatsLabel')}</span>
              </label>

              {avoidRepeats && drawnIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetDrawnPool}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('resetPoolButton', { remaining: remainingUniqueCount })}
                </button>
              )}
            </div>
          </div>

          {/* 主操作按钮 */}
          <div className="flex flex-wrap gap-2.5 pt-1 min-w-0">
            <button
              type="button"
              onClick={handleDraw}
              disabled={candidates.length === 0 || (avoidRepeats && remainingUniqueCount === 0)}
              className="btn btn-primary flex-1 min-w-[140px] justify-center disabled:opacity-50"
            >
              {drawCount > 1
                ? t('generateManyButton', { count: Math.min(drawCount, Math.max(1, candidates.length)) })
                : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-secondary"
            >
              {t('resetFiltersButton')}
            </button>
          </div>

          {candidates.length === 0 && (
            <p role="alert" dir="auto" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 break-words">
              {t('noMatchWarning')}
            </p>
          )}

          {poolExhausted && candidates.length > 0 && (
            <div className="rounded-lg border border-primary-200 bg-primary-50 p-3 text-xs text-primary-900 flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="break-words">{t('poolExhaustedNotice')}</span>
              <button
                type="button"
                onClick={handleResetDrawnPool}
                className="font-semibold text-primary-700 underline underline-offset-2 shrink-0"
              >
                {t('resetPoolNow')}
              </button>
            </div>
          )}
        </div>

        {/* 右侧：抽取结果与收藏对比区 */}
        <div className="min-w-0 lg:w-3/5 flex flex-col gap-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {activeTab === 'results' ? t('resultsHeading') : t('favoritesHeading')}
              </h2>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('results')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    activeTab === 'results'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabResults', { count: results.length })}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('favorites')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    activeTab === 'favorites'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('tabFavorites', { count: favoriteBreeds.length })}
                </button>
              </div>
            </div>

            {exportList.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={activeTab === 'favorites' ? 'favorite_dog_breeds' : 'random_dog_breeds'}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {activeTab === 'results' ? (
            results.length === 0 ? (
              <div className="flex-1 rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-3 min-h-[260px]">
                <p dir="auto" className="text-sm text-neutral-600 max-w-md break-words">
                  {t('emptyState')}
                </p>
                <button
                  type="button"
                  onClick={handleDraw}
                  disabled={candidates.length === 0}
                  className="btn btn-primary text-sm"
                >
                  {t('quickDrawButton')}
                </button>
              </div>
            ) : (
              <div
                className={`grid gap-4 min-w-0 ${
                  results.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {results.map((breed) => {
                  const isFav = favoriteSet.has(breed.id);
                  return (
                    <article
                      key={breed.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 flex flex-col gap-3 min-w-0"
                    >
                      {/* 顶部：犬种名 + 组别 + 收藏按钮 */}
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0 space-y-1">
                          <h3
                            dir="ltr"
                            className="text-base font-bold text-neutral-900 break-words leading-snug"
                          >
                            {breed.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span
                              dir="auto"
                              className="rounded-md bg-primary-100/80 px-2 py-0.5 font-medium text-primary-800"
                            >
                              {t(`groups.${breed.akcGroup}`)}
                            </span>
                            <span
                              dir="ltr"
                              className="rounded-md bg-neutral-200/70 px-1.5 py-0.5 font-mono text-[11px] text-neutral-700"
                            >
                              FCI #{breed.fciGroup}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(breed.id)}
                          aria-pressed={isFav}
                          aria-label={isFav ? t('removeFavoriteAria') : t('addFavoriteAria')}
                          className={`shrink-0 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
                            isFav
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-neutral-200 bg-white text-neutral-600 hover:border-amber-300 hover:text-amber-700'
                          }`}
                        >
                          {isFav ? t('savedLabel') : t('saveLabel')}
                        </button>
                      </div>

                      {/* 4 项基础规格格 */}
                      <dl className="grid grid-cols-2 gap-2 text-xs min-w-0">
                        <div className="rounded-lg border border-neutral-200/80 bg-white p-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 break-words">{t('metricHeight')}</dt>
                          <dd dir="ltr" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                            {breed.heightCm[0]}–{breed.heightCm[1]} cm
                          </dd>
                        </div>
                        <div className="rounded-lg border border-neutral-200/80 bg-white p-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 break-words">{t('metricWeight')}</dt>
                          <dd dir="ltr" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                            {breed.weightKg[0]}–{breed.weightKg[1]} kg
                          </dd>
                        </div>
                        <div className="rounded-lg border border-neutral-200/80 bg-white p-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 break-words">{t('metricLifespan')}</dt>
                          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                            <span dir="ltr" className="tabular-nums">
                              {breed.lifespanYears[0]}–{breed.lifespanYears[1]}
                            </span>{' '}
                            {t('yearsUnit')}
                          </dd>
                        </div>
                        <div className="rounded-lg border border-neutral-200/80 bg-white p-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 break-words">{t('metricOrigin')}</dt>
                          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                            {t(`origins.${breed.originCode}`)}
                          </dd>
                        </div>
                      </dl>

                      {/* 活力 / 掉毛 / 美容维度条 */}
                      <div className="space-y-1.5 text-xs min-w-0">
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span dir="auto" className="text-neutral-600">{t('energyLabel')}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span dir="auto" className="font-medium text-neutral-800">
                              {t(`levels.${breed.energy}`)}
                            </span>
                            <span className="inline-flex gap-0.5" aria-hidden="true">
                              {[1, 2, 3].map((step) => (
                                <span
                                  key={step}
                                  className={`h-2 w-3 rounded-sm ${
                                    step <= LEVEL_SEGMENTS[breed.energy]
                                      ? levelBarColor(breed.energy, 'energy')
                                      : 'bg-neutral-200'
                                  }`}
                                />
                              ))}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span dir="auto" className="text-neutral-600">{t('sheddingLabel')}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span dir="auto" className="font-medium text-neutral-800">
                              {t(`levels.${breed.shedding}`)}
                            </span>
                            <span className="inline-flex gap-0.5" aria-hidden="true">
                              {[1, 2, 3].map((step) => (
                                <span
                                  key={step}
                                  className={`h-2 w-3 rounded-sm ${
                                    step <= LEVEL_SEGMENTS[breed.shedding]
                                      ? levelBarColor(breed.shedding, 'shedding')
                                      : 'bg-neutral-200'
                                  }`}
                                />
                              ))}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span dir="auto" className="text-neutral-600">{t('groomingLabel')}</span>
                          <span dir="auto" className="font-medium text-neutral-800">
                            {t(`careLevels.${breed.grooming}`)}
                          </span>
                        </div>
                      </div>

                      {/* 适配徽章：低敏 / 公寓 / 家庭 */}
                      <div className="flex flex-wrap gap-1.5 text-[11px] min-w-0">
                        <span
                          dir="auto"
                          className="rounded-full bg-neutral-200/70 px-2 py-0.5 font-medium text-neutral-700"
                        >
                          {t(`sizes.${breed.size}`)}
                        </span>
                        {breed.hypoallergenic && (
                          <span
                            dir="auto"
                            className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800"
                          >
                            {t('badgeHypoallergenic')}
                          </span>
                        )}
                        {breed.apartmentFriendly && (
                          <span
                            dir="auto"
                            className="rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800"
                          >
                            {t('badgeApartment')}
                          </span>
                        )}
                        {breed.familyFriendly && (
                          <span
                            dir="auto"
                            className="rounded-full bg-violet-100 px-2 py-0.5 font-medium text-violet-800"
                          >
                            {t('badgeFamily')}
                          </span>
                        )}
                      </div>

                      {/* 性格关键词 */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs min-w-0">
                        {breed.traits.map((traitKey) => (
                          <span
                            key={traitKey}
                            dir="auto"
                            className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-neutral-700"
                          >
                            {t(`traits.${traitKey}`)}
                          </span>
                        ))}
                      </div>

                      {/* 饲养提示 */}
                      <p
                        dir="auto"
                        className="mt-auto rounded-lg bg-white border border-neutral-200/80 p-2.5 text-xs leading-relaxed text-neutral-600 break-words"
                      >
                        <strong className="text-neutral-800">{t('careTipLabel')}: </strong>
                        {t(`careTips.${breed.careTipKey}`)}
                      </p>
                    </article>
                  );
                })}
              </div>
            )
          ) : favoriteBreeds.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center flex flex-col items-center justify-center min-h-[240px]">
              <p dir="auto" className="text-sm text-neutral-600 max-w-md break-words">
                {t('favoritesEmpty')}
              </p>
            </div>
          ) : (
            <div className="space-y-3 min-w-0">
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={clearFavorites}
                  className="text-xs font-medium text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearFavoritesButton')}
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('csvBreed')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('csvAkcGroup')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('metricSize')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('metricWeight')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('energyLabel')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('sheddingLabel')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('badgeApartment')}
                      </th>
                      <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                        {t('actionColumn')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {favoriteBreeds.map((b) => (
                      <tr key={b.id} className="bg-white">
                        <th scope="row" dir="ltr" className="px-2.5 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap">
                          {b.name}
                        </th>
                        <td dir="auto" className="px-2.5 py-2 text-start text-neutral-700 whitespace-nowrap">
                          {t(`groups.${b.akcGroup}`)}
                        </td>
                        <td dir="auto" className="px-2.5 py-2 text-start text-neutral-700 whitespace-nowrap">
                          {t(`sizes.${b.size}`)}
                        </td>
                        <td dir="ltr" className="px-2.5 py-2 text-start text-neutral-700 tabular-nums whitespace-nowrap">
                          {b.weightKg[0]}–{b.weightKg[1]} kg
                        </td>
                        <td dir="auto" className="px-2.5 py-2 text-start text-neutral-700 whitespace-nowrap">
                          {t(`levels.${b.energy}`)}
                        </td>
                        <td dir="auto" className="px-2.5 py-2 text-start text-neutral-700 whitespace-nowrap">
                          {t(`levels.${b.shedding}`)}
                        </td>
                        <td dir="auto" className="px-2.5 py-2 text-start text-neutral-700 whitespace-nowrap">
                          {b.apartmentFriendly ? t('yesLabel') : t('noLabel')}
                        </td>
                        <td className="px-2.5 py-2 text-start whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(b.id)}
                            className="text-xs text-red-600 hover:text-red-700 underline underline-offset-2"
                          >
                            {t('removeButton')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
