'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';
import {
  FISH_SPECIES,
  type DepthZone,
  type FishDiet,
  type FishSpecies,
  type WaterType,
} from '@/utils/fishData';

type FilterWater = 'all' | WaterType;
type FilterDepth = 'all' | DepthZone;
type FilterDiet = 'all' | FishDiet;
type FilterAquarium = 'all' | 'aquarium' | 'wild';
type ViewMode = 'classroom' | 'art';

const FAVORITES_STORAGE_KEY = 'randomFishGenerator.favorites.v1';
const MAX_DRAW_COUNT = 12;

const WATER_OPTIONS: readonly FilterWater[] = ['all', 'freshwater', 'marine', 'brackish'];
const DEPTH_OPTIONS: readonly FilterDepth[] = ['all', 'surface', 'midwater', 'benthic', 'deepSea'];
const DIET_OPTIONS: readonly FilterDiet[] = [
  'all',
  'carnivore',
  'herbivore',
  'omnivore',
  'planktivore',
];
const AQUARIUM_OPTIONS: readonly FilterAquarium[] = ['all', 'aquarium', 'wild'];

const WATER_BADGE_CLASS: Record<WaterType, string> = {
  freshwater: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  marine: 'bg-sky-50 text-sky-800 border-sky-200',
  brackish: 'bg-amber-50 text-amber-800 border-amber-200',
};

const DEPTH_BADGE_CLASS: Record<DepthZone, string> = {
  surface: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  midwater: 'bg-blue-50 text-blue-800 border-blue-200',
  benthic: 'bg-stone-100 text-stone-800 border-stone-200',
  deepSea: 'bg-indigo-50 text-indigo-900 border-indigo-200',
};

function loadFavoriteIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(FISH_SPECIES.map((fish) => fish.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function RandomFishGenerator() {
  const t = useTranslations('tools.randomFishGenerator.ui');

  const [waterFilter, setWaterFilter] = useState<FilterWater>('all');
  const [depthFilter, setDepthFilter] = useState<FilterDepth>('all');
  const [dietFilter, setDietFilter] = useState<FilterDiet>('all');
  const [aquariumFilter, setAquariumFilter] = useState<FilterAquarium>('all');
  const [count, setCount] = useState<number>(3);
  const [viewMode, setViewMode] = useState<ViewMode>('classroom');
  const [quizMask, setQuizMask] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [drawnFish, setDrawnFish] = useState<FishSpecies[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [copiedHexKey, setCopiedHexKey] = useState<string | null>(null);
  const [drawRound, setDrawRound] = useState<number>(0);

  useEffect(() => {
    setFavoriteIds(loadFavoriteIds());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [favoriteIds]);

  const filteredPool = useMemo(() => {
    return FISH_SPECIES.filter((fish) => {
      if (waterFilter !== 'all' && fish.water !== waterFilter) return false;
      if (depthFilter !== 'all' && fish.depth !== depthFilter) return false;
      if (dietFilter !== 'all' && fish.diet !== dietFilter) return false;
      if (aquariumFilter === 'aquarium' && !fish.aquarium) return false;
      if (aquariumFilter === 'wild' && fish.aquarium) return false;
      return true;
    });
  }, [waterFilter, depthFilter, dietFilter, aquariumFilter]);

  const effectiveMaxCount = Math.min(MAX_DRAW_COUNT, Math.max(1, filteredPool.length));
  const clampedCount = Math.min(count, effectiveMaxCount);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const favoriteFish = useMemo(() => {
    const byId = new Map(FISH_SPECIES.map((fish) => [fish.id, fish]));
    return favoriteIds
      .map((id) => byId.get(id))
      .filter((fish): fish is FishSpecies => fish !== undefined);
  }, [favoriteIds]);

  const hasActiveFilters =
    waterFilter !== 'all' ||
    depthFilter !== 'all' ||
    dietFilter !== 'all' ||
    aquariumFilter !== 'all';

  const getWaterLabel = (water: WaterType): string => {
    switch (water) {
      case 'freshwater':
        return t('waterFreshwater');
      case 'marine':
        return t('waterMarine');
      case 'brackish':
        return t('waterBrackish');
    }
  };

  const getDepthLabel = (depth: DepthZone): string => {
    switch (depth) {
      case 'surface':
        return t('depthSurface');
      case 'midwater':
        return t('depthMidwater');
      case 'benthic':
        return t('depthBenthic');
      case 'deepSea':
        return t('depthDeepSea');
    }
  };

  const getDietLabel = (diet: FishDiet): string => {
    switch (diet) {
      case 'carnivore':
        return t('dietCarnivore');
      case 'herbivore':
        return t('dietHerbivore');
      case 'omnivore':
        return t('dietOmnivore');
      case 'planktivore':
        return t('dietPlanktivore');
    }
  };

  const handleDraw = () => {
    if (filteredPool.length === 0) return;
    const drawSize = Math.min(clampedCount, filteredPool.length);
    const sampled = shuffle(filteredPool).slice(0, drawSize);
    setDrawnFish(sampled);
    setRevealedIds({});
    setDrawRound((prev) => prev + 1);
  };

  const handleResetFilters = () => {
    setWaterFilter('all');
    setDepthFilter('all');
    setDietFilter('all');
    setAquariumFilter('all');
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyHex = async (key: string, hex: string) => {
    const ok = await copyText(hex);
    if (ok) {
      setCopiedHexKey(key);
      window.setTimeout(() => {
        setCopiedHexKey((curr) => (curr === key ? null : curr));
      }, 1500);
    }
  };

  const buildTxtExport = (list: readonly FishSpecies[]): string => {
    const lines = [t('exportHeader', { count: list.length })];
    list.forEach((fish, idx) => {
      lines.push(
        `${idx + 1}. ${fish.commonName} (${fish.scientificName}) — ${fish.family}`,
        `   ${t('fieldHabitat')}: ${getWaterLabel(fish.water)} | ${t('fieldDepth')}: ${getDepthLabel(fish.depth)} | ${t('fieldDiet')}: ${getDietLabel(fish.diet)} | ${t('fieldAquarium')}: ${fish.aquarium ? t('aquariumYes') : t('aquariumNo')}`,
        `   ${t('fieldLength')}: ${fish.lengthCm} | ${t('fieldRegion')}: ${fish.region}`,
        `   ${t('fieldPattern')}: ${fish.pattern}`,
        `   ${t('fieldPalette')}: ${fish.palette.join(', ')}`,
        `   ${t('fieldFact')}: ${fish.fact}`,
        '',
      );
    });
    return lines.join('\n').trim();
  };

  const buildCsvExport = (list: readonly FishSpecies[]): string => {
    const header = [
      t('csvCommonName'),
      t('csvScientificName'),
      t('csvFamily'),
      t('csvWater'),
      t('csvDepth'),
      t('csvDiet'),
      t('csvAquarium'),
      t('csvLength'),
      t('csvRegion'),
      t('csvPattern'),
      t('csvPalette'),
      t('csvFact'),
    ]
      .map(csvCell)
      .join(',');

    const rows = list.map((fish) =>
      [
        fish.commonName,
        fish.scientificName,
        fish.family,
        getWaterLabel(fish.water),
        getDepthLabel(fish.depth),
        getDietLabel(fish.diet),
        fish.aquarium ? t('aquariumYes') : t('aquariumNo'),
        fish.lengthCm,
        fish.region,
        fish.pattern,
        fish.palette.join(' / '),
        fish.fact,
      ]
        .map(csvCell)
        .join(','),
    );
    return [header, ...rows].join('\n');
  };

  const chipClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
      active
        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
        : 'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300 hover:bg-primary-50/50'
    }`;

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-neutral-100 min-w-0">
          <div className="min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-900 break-words">
              {t('modeHeading')}
            </span>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 mt-0.5 break-words">
              {viewMode === 'classroom' ? t('modeClassroomHint') : t('modeArtHint')}
            </p>
          </div>
          <div
            role="tablist"
            aria-label={t('modeHeading')}
            className="inline-flex flex-wrap rounded-xl bg-neutral-100 p-1 gap-1 self-start sm:self-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'classroom'}
              onClick={() => setViewMode('classroom')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors break-words ${
                viewMode === 'classroom'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeClassroom')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'art'}
              onClick={() => setViewMode('art')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors break-words ${
                viewMode === 'art'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeArt')}
            </button>
          </div>
        </div>

        {/* Multi-dimensional Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {/* Water type */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('filterWaterLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WATER_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWaterFilter(opt)}
                  className={chipClass(waterFilter === opt)}
                  aria-pressed={waterFilter === opt}
                >
                  {opt === 'all' ? t('filterAll') : getWaterLabel(opt)}
                </button>
              ))}
            </div>
          </div>

          {/* Depth zone */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('filterDepthLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DEPTH_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDepthFilter(opt)}
                  className={chipClass(depthFilter === opt)}
                  aria-pressed={depthFilter === opt}
                >
                  {opt === 'all' ? t('filterAll') : getDepthLabel(opt)}
                </button>
              ))}
            </div>
          </div>

          {/* Diet */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('filterDietLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DIET_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDietFilter(opt)}
                  className={chipClass(dietFilter === opt)}
                  aria-pressed={dietFilter === opt}
                >
                  {opt === 'all' ? t('filterAll') : getDietLabel(opt)}
                </button>
              ))}
            </div>
          </div>

          {/* Aquarium status */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('filterAquariumLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {AQUARIUM_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAquariumFilter(opt)}
                  className={chipClass(aquariumFilter === opt)}
                  aria-pressed={aquariumFilter === opt}
                >
                  {opt === 'all'
                    ? t('filterAll')
                    : opt === 'aquarium'
                      ? t('filterAquariumOnly')
                      : t('filterWildOnly')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Count, Pool Counter & Actions */}
        <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <NumberStepper
              label={t('drawCountLabel')}
              value={clampedCount}
              onChange={(val) => setCount(val)}
              min={1}
              max={effectiveMaxCount}
              hint={t('poolMatchHint', {
                matched: filteredPool.length,
                total: FISH_SPECIES.length,
              })}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {viewMode === 'classroom' && (
              <label className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={quizMask}
                  onChange={(e) => {
                    setQuizMask(e.target.checked);
                    setRevealedIds({});
                  }}
                  className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto" className="break-words">
                  {t('quizMaskLabel')}
                </span>
              </label>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-secondary text-sm py-2 px-3"
              >
                {t('resetFiltersButton')}
              </button>
            )}

            <button
              type="button"
              onClick={handleDraw}
              disabled={filteredPool.length === 0}
              className="btn btn-primary text-sm sm:text-base py-2.5 px-5 disabled:opacity-50"
            >
              {clampedCount === 1
                ? t('generateSingleButton')
                : t('generateManyButton', { count: clampedCount })}
            </button>
          </div>
        </div>

        {filteredPool.length === 0 && (
          <div
            role="status"
            dir="auto"
            className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 break-words"
          >
            {t('emptyPoolWarning')}
          </div>
        )}
      </div>

      {/* Results Area */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0" aria-live="polite">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('resultsHeading')}
            </h2>
            {drawnFish.length > 0 && (
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 mt-0.5 break-words">
                {t('resultsSummary', {
                  count: drawnFish.length,
                  pool: filteredPool.length,
                  round: drawRound,
                })}
              </p>
            )}
          </div>

          {drawnFish.length > 0 && (
            <ResultToolbar
              getText={() => buildTxtExport(drawnFish)}
              getCsv={() => buildCsvExport(drawnFish)}
              fileName="random_fish_list"
              labels={{
                copy: t('copyButton'),
                copied: t('copiedButton'),
                exportTxt: t('exportTxtButton'),
                exportCsv: t('exportCsvButton'),
              }}
            />
          )}
        </div>

        {drawnFish.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center space-y-3">
            <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto break-words">
              {t('emptyStatePrompt')}
            </p>
            <button
              type="button"
              onClick={handleDraw}
              disabled={filteredPool.length === 0}
              className="btn btn-primary text-sm py-2 px-4 disabled:opacity-50"
            >
              {t('quickStartButton')}
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${
              drawnFish.length > 1 ? 'md:grid-cols-2' : ''
            } gap-4 min-w-0`}
          >
            {drawnFish.map((fish, index) => {
              const isFavorite = favoriteSet.has(fish.id);
              const isMasked = viewMode === 'classroom' && quizMask && !revealedIds[fish.id];

              return (
                <article
                  key={`${drawRound}-${fish.id}`}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/40 p-4 flex flex-col justify-between gap-3.5 min-w-0 hover:border-primary-200 transition-colors"
                >
                  <div className="space-y-3 min-w-0">
                    {/* Top color ribbon for Art mode (or compact accent strip in classroom) */}
                    <div
                      className={`w-full overflow-hidden rounded-lg flex ${
                        viewMode === 'art' ? 'h-12 border border-neutral-200' : 'h-2'
                      }`}
                      aria-hidden={viewMode !== 'art'}
                    >
                      {fish.palette.map((hex, swatchIdx) => (
                        <div
                          key={`${fish.id}-bar-${swatchIdx}`}
                          className="flex-1"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>

                    {/* Header row */}
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            dir="ltr"
                            className="inline-flex items-center justify-center rounded-md bg-neutral-200/80 px-1.5 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
                          >
                            #{index + 1}
                          </span>
                          {isMasked ? (
                            <span
                              dir="auto"
                              className="text-base sm:text-lg font-bold text-primary-700 break-words"
                            >
                              {t('quizHiddenSpecies')}
                            </span>
                          ) : (
                            <h3
                              dir="auto"
                              className="text-base sm:text-lg font-bold text-neutral-900 break-words"
                            >
                              {fish.commonName}
                            </h3>
                          )}
                        </div>
                        {!isMasked && (
                          <p dir="ltr" className="text-xs sm:text-sm italic text-neutral-500 mt-0.5 break-words">
                            {fish.scientificName} · <span className="not-italic">{fish.family}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(fish.id)}
                        aria-pressed={isFavorite}
                        className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          isFavorite
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                        }`}
                      >
                        {isFavorite ? t('favoritedButton') : t('favoriteButton')}
                      </button>
                    </div>

                    {/* Taxonomy & Habitat Badges */}
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        dir="auto"
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${WATER_BADGE_CLASS[fish.water]}`}
                      >
                        {getWaterLabel(fish.water)}
                      </span>
                      <span
                        dir="auto"
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${DEPTH_BADGE_CLASS[fish.depth]}`}
                      >
                        {getDepthLabel(fish.depth)}
                      </span>
                      <span
                        dir="auto"
                        className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs font-medium text-neutral-700"
                      >
                        {getDietLabel(fish.diet)}
                      </span>
                      <span
                        dir="auto"
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                          fish.aquarium
                            ? 'border-teal-200 bg-teal-50 text-teal-800'
                            : 'border-neutral-200 bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {fish.aquarium ? t('aquariumBadge') : t('wildBadge')}
                      </span>
                    </div>

                    {/* Art Mode: Interactive HEX Swatches */}
                    {viewMode === 'art' && (
                      <div className="space-y-1.5 min-w-0">
                        <span
                          dir="auto"
                          className="block text-xs font-semibold text-neutral-700 break-words"
                        >
                          {t('artPaletteLabel')}
                        </span>
                        <div className="grid grid-cols-3 gap-2 min-w-0">
                          {fish.palette.map((hex, swatchIdx) => {
                            const key = `${fish.id}-${swatchIdx}`;
                            const isCopied = copiedHexKey === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => handleCopyHex(key, hex)}
                                className="group flex flex-col items-center rounded-lg border border-neutral-200 bg-white p-1.5 hover:border-primary-300 transition-colors min-w-0"
                                title={t('copyHexTitle', { hex })}
                              >
                                <span
                                  className="w-full h-7 rounded-md border border-black/10"
                                  style={{ backgroundColor: hex }}
                                />
                                <span
                                  dir="ltr"
                                  className="mt-1 text-[11px] font-mono font-semibold text-neutral-700 truncate max-w-full"
                                >
                                  {isCopied ? t('hexCopiedShort') : hex}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Structured Species Facts */}
                    <dl className="space-y-1.5 text-xs sm:text-sm min-w-0">
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 min-w-0">
                        <dt dir="auto" className="font-semibold text-neutral-700 shrink-0">
                          {t('fieldLength')}:
                        </dt>
                        <dd dir="ltr" className="text-neutral-800 tabular-nums">
                          {fish.lengthCm}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt dir="auto" className="inline font-semibold text-neutral-700 me-1.5">
                          {t('fieldRegion')}:
                        </dt>
                        <dd dir="auto" className="inline text-neutral-700 break-words">
                          {fish.region}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt dir="auto" className="inline font-semibold text-neutral-700 me-1.5">
                          {t('fieldPattern')}:
                        </dt>
                        <dd dir="auto" className="inline text-neutral-700 break-words">
                          {fish.pattern}
                        </dd>
                      </div>
                    </dl>

                    {/* Ecological Fun Fact */}
                    <div className="rounded-lg border border-primary-100 bg-primary-50/50 p-2.5 text-xs sm:text-sm text-primary-950 break-words">
                      <span dir="auto" className="font-semibold me-1">
                        {t('fieldFact')}:
                      </span>
                      <span dir="auto">{fish.fact}</span>
                    </div>
                  </div>

                  {/* Card Footer: Classroom Reveal or Compact Palette Dots */}
                  <div className="pt-2 border-t border-neutral-200/70 flex flex-wrap items-center justify-between gap-2 min-w-0">
                    {viewMode === 'classroom' ? (
                      <>
                        <div className="flex items-center gap-1.5" aria-label={t('fieldPalette')}>
                          {fish.palette.map((hex, swatchIdx) => (
                            <button
                              key={`${fish.id}-dot-${swatchIdx}`}
                              type="button"
                              onClick={() => handleCopyHex(`${fish.id}-dot-${swatchIdx}`, hex)}
                              className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] font-mono text-neutral-600 hover:border-primary-300"
                              title={t('copyHexTitle', { hex })}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: hex }}
                              />
                              <span dir="ltr">
                                {copiedHexKey === `${fish.id}-dot-${swatchIdx}`
                                  ? t('hexCopiedShort')
                                  : hex}
                              </span>
                            </button>
                          ))}
                        </div>
                        {quizMask && (
                          <button
                            type="button"
                            onClick={() => toggleReveal(fish.id)}
                            className="text-xs font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-2"
                          >
                            {revealedIds[fish.id] ? t('hideAnswerButton') : t('revealAnswerButton')}
                          </button>
                        )}
                      </>
                    ) : (
                      <p dir="auto" className="text-xs text-neutral-500 break-words">
                        {t('artClickHint')}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Saved Favorites & Side-by-Side Comparison */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('favoritesHeading', { count: favoriteFish.length })}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 mt-0.5 break-words">
              {t('favoritesSubtext')}
            </p>
          </div>
          {favoriteFish.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCompare((prev) => !prev)}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {showCompare ? t('hideCompareButton') : t('showCompareButton')}
              </button>
              <button
                type="button"
                onClick={() => setFavoriteIds([])}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 text-rose-700 hover:bg-rose-50"
              >
                {t('clearFavoritesButton')}
              </button>
            </div>
          )}
        </div>

        {favoriteFish.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500 break-words">
            {t('favoritesEmpty')}
          </p>
        ) : (
          <div className="space-y-4 min-w-0">
            {/* Compact Saved Chips */}
            <div className="flex flex-wrap gap-2">
              {favoriteFish.map((fish) => (
                <span
                  key={fish.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs sm:text-sm text-neutral-800 max-w-full"
                >
                  <span className="inline-flex gap-0.5 shrink-0" aria-hidden="true">
                    {fish.palette.map((hex, i) => (
                      <span
                        key={`${fish.id}-fav-${i}`}
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span dir="auto" className="font-medium truncate">
                    {fish.commonName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(fish.id)}
                    aria-label={t('removeFavoriteAria', { name: fish.commonName })}
                    className="text-neutral-400 hover:text-rose-600 font-bold leading-none"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            {/* Side-by-Side Comparison Table */}
            {showCompare && (
              <div className="space-y-3 min-w-0">
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvCommonName')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvWater')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvDepth')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvDiet')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvLength')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvAquarium')}
                        </th>
                        <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('csvPalette')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {favoriteFish.map((fish) => (
                        <tr key={`cmp-${fish.id}`}>
                          <th
                            scope="row"
                            dir="auto"
                            className="px-3 py-2 text-start font-semibold text-neutral-900 break-words"
                          >
                            <div>{fish.commonName}</div>
                            <div dir="ltr" className="text-xs font-normal italic text-neutral-500">
                              {fish.scientificName}
                            </div>
                          </th>
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-700 whitespace-nowrap">
                            {getWaterLabel(fish.water)}
                          </td>
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-700 whitespace-nowrap">
                            {getDepthLabel(fish.depth)}
                          </td>
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-700 whitespace-nowrap">
                            {getDietLabel(fish.diet)}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start text-neutral-700 whitespace-nowrap tabular-nums">
                            {fish.lengthCm}
                          </td>
                          <td dir="auto" className="px-3 py-2 text-start text-neutral-700 whitespace-nowrap">
                            {fish.aquarium ? t('aquariumYes') : t('aquariumNo')}
                          </td>
                          <td className="px-3 py-2 text-start whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {fish.palette.map((hex, i) => (
                                <span
                                  key={`cmp-hex-${fish.id}-${i}`}
                                  dir="ltr"
                                  className="inline-flex items-center gap-1 rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] font-mono text-neutral-700"
                                >
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: hex }}
                                  />
                                  {hex}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <ResultToolbar
                    getText={() => buildTxtExport(favoriteFish)}
                    getCsv={() => buildCsvExport(favoriteFish)}
                    fileName="favorite_fish_comparison"
                    labels={{
                      copy: t('copyButton'),
                      copied: t('copiedButton'),
                      exportTxt: t('exportTxtButton'),
                      exportCsv: t('exportCsvButton'),
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
