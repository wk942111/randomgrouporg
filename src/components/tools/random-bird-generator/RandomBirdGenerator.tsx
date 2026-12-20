'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  BIRD_DIETS,
  BIRD_HABITATS,
  BIRD_MIGRATIONS,
  BIRD_PLUMAGES,
  BIRD_SIZES,
  PLUMAGE_SWATCH_CLASS,
  TOTAL_BIRD_COUNT,
  drawRandomBirds,
  filterBirds,
  formatWingspan,
  type BirdDiet,
  type BirdFilterState,
  type BirdHabitat,
  type BirdMigration,
  type BirdPlumage,
  type BirdSize,
  type BirdSpecies,
} from '@/utils/birdData';

type DisplayMode = 'fieldCard' | 'flashcard';

const DEFAULT_FILTERS: BirdFilterState = {
  habitat: 'all',
  diet: 'all',
  size: 'all',
  migration: 'all',
  plumage: 'all',
};

const MAX_BATCH_SIZE = 12;

export function RandomBirdGenerator() {
  const t = useTranslations('tools.randomBirdGenerator.ui');

  const habitatId = useId();
  const dietId = useId();
  const sizeId = useId();
  const migrationId = useId();
  const plumageId = useId();

  const [filters, setFilters] = useState<BirdFilterState>(DEFAULT_FILTERS);
  const [count, setCount] = useState<number>(3);
  const [filtersLocked, setFiltersLocked] = useState<boolean>(false);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('fieldCard');
  const [results, setResults] = useState<BirdSpecies[]>([]);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);

  const matchingPool = useMemo(() => filterBirds(filters), [filters]);

  const hasActiveFilters =
    filters.habitat !== 'all' ||
    filters.diet !== 'all' ||
    filters.size !== 'all' ||
    filters.migration !== 'all' ||
    filters.plumage !== 'all';

  const effectiveDrawCount = Math.min(count, matchingPool.length);

  // Initial client-side draw after mount to avoid SSR hydration mismatch with Web Crypto
  useEffect(() => {
    const initialPool = filterBirds(DEFAULT_FILTERS);
    setResults(drawRandomBirds(initialPool, 3));
    setHasDrawn(true);
  }, []);

  const handleDraw = (
    overridePool?: readonly BirdSpecies[],
    overrideCount?: number,
    overrideMode?: DisplayMode
  ) => {
    const pool = overridePool ?? matchingPool;
    const requested = overrideCount ?? count;
    const picked = drawRandomBirds(pool, requested);
    setResults(picked);
    setRevealedIds({});
    setHasDrawn(true);
    if (overrideMode) {
      setDisplayMode(overrideMode);
    }
  };

  const handleResetFilters = () => {
    if (filtersLocked) return;
    setFilters(DEFAULT_FILTERS);
  };

  const handleModeChange = (nextMode: DisplayMode) => {
    setDisplayMode(nextMode);
    if (nextMode === 'flashcard') {
      setRevealedIds({});
    }
  };

  const handlePreset = (preset: 'sketch' | 'classroom' | 'quiz') => {
    if (preset === 'sketch') {
      setCount(1);
      handleDraw(matchingPool, 1, 'fieldCard');
    } else if (preset === 'classroom') {
      setCount(6);
      handleDraw(matchingPool, 6, 'fieldCard');
    } else {
      setCount(4);
      handleDraw(matchingPool, 4, 'flashcard');
    }
  };

  const toggleRevealCard = (birdId: string) => {
    setRevealedIds((prev) => ({
      ...prev,
      [birdId]: !prev[birdId],
    }));
  };

  const handleRevealAll = () => {
    const next: Record<string, boolean> = {};
    for (const bird of results) {
      next[bird.id] = true;
    }
    setRevealedIds(next);
  };

  const handleHideAll = () => {
    setRevealedIds({});
  };

  const revealedCount = useMemo(
    () => results.reduce((acc, bird) => acc + (revealedIds[bird.id] ? 1 : 0), 0),
    [results, revealedIds]
  );

  const getContinentsText = (bird: BirdSpecies): string =>
    bird.continents.map((continent) => t(`continents.${continent}`)).join(', ');

  const getPlainText = (): string => {
    const header = t('txtHeader', { count: results.length, pool: matchingPool.length });
    const lines = results.map((bird, index) => {
      const habitatLabel = t(`habitats.${bird.habitat}`);
      const dietLabel = t(`diets.${bird.diet}`);
      const sizeLabel = t(`sizes.${bird.size}`);
      const migrationLabel = t(`migrations.${bird.migration}`);
      const plumageLabel = t(`plumages.${bird.plumage}`);
      const continents = getContinentsText(bird);
      return [
        `${index + 1}. ${bird.commonName} (${bird.scientificName})`,
        `   ${t('labelTaxonomy')}: ${bird.order} / ${bird.family}`,
        `   ${t('labelWingspan')}: ${formatWingspan(bird.wingspanCm)} · ${sizeLabel}`,
        `   ${t('labelHabitat')}: ${habitatLabel} · ${dietLabel} · ${migrationLabel} · ${plumageLabel}`,
        `   ${t('labelContinents')}: ${continents}`,
        `   ${t('labelTraitCue')}: ${bird.traitCue}`,
      ].join('\n');
    });
    return `${header}\n\n${lines.join('\n\n')}`;
  };

  const getCsvText = (): string => {
    const headerRow = [
      t('csvIndex'),
      t('csvCommonName'),
      t('csvScientificName'),
      t('csvOrder'),
      t('csvFamily'),
      t('csvWingspan'),
      t('csvSize'),
      t('csvHabitat'),
      t('csvDiet'),
      t('csvMigration'),
      t('csvPlumage'),
      t('csvContinents'),
      t('csvTraitCue'),
    ]
      .map(csvCell)
      .join(',');

    const dataRows = results.map((bird, index) =>
      [
        String(index + 1),
        bird.commonName,
        bird.scientificName,
        bird.order,
        bird.family,
        formatWingspan(bird.wingspanCm),
        t(`sizes.${bird.size}`),
        t(`habitats.${bird.habitat}`),
        t(`diets.${bird.diet}`),
        t(`migrations.${bird.migration}`),
        t(`plumages.${bird.plumage}`),
        getContinentsText(bird),
        bird.traitCue,
      ]
        .map(csvCell)
        .join(',')
    );

    return [headerRow, ...dataRows].join('\n');
  };

  const selectClass =
    'w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:bg-neutral-100 disabled:text-neutral-500 disabled:cursor-not-allowed';

  return (
    <div className="space-y-6 min-w-0">
      {/* 快捷场景按钮 */}
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span dir="auto" className="text-xs font-medium text-neutral-500 break-words">
          {t('presetsLabel')}
        </span>
        <button
          type="button"
          onClick={() => handlePreset('sketch')}
          disabled={matchingPool.length === 0}
          className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors"
        >
          {t('presetSketch')}
        </button>
        <button
          type="button"
          onClick={() => handlePreset('classroom')}
          disabled={matchingPool.length === 0}
          className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors"
        >
          {t('presetClassroom')}
        </button>
        <button
          type="button"
          onClick={() => handlePreset('quiz')}
          disabled={matchingPool.length === 0}
          className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-100/70 disabled:opacity-40 transition-colors"
        >
          {t('presetQuiz')}
        </button>
      </div>

      {/* 筛选条件控制区 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
              {t('filtersHeading')}
            </h2>
            <p dir="auto" className="text-xs text-neutral-600 break-words tabular-nums">
              {t('poolSummary', { matched: matchingPool.length, total: TOTAL_BIRD_COUNT })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={filtersLocked}
              onClick={() => setFiltersLocked((prev) => !prev)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                filtersLocked
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {filtersLocked ? t('filtersLocked') : t('lockFilters')}
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters || filtersLocked}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors"
            >
              {t('resetFilters')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
          {/* 生态栖息地 */}
          <div className="min-w-0 space-y-1">
            <label htmlFor={habitatId} dir="auto" className="block text-xs font-medium text-neutral-700">
              {t('filterHabitat')}
            </label>
            <select
              id={habitatId}
              value={filters.habitat}
              disabled={filtersLocked}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  habitat: event.target.value as 'all' | BirdHabitat,
                }))
              }
              className={selectClass}
            >
              <option value="all">{t('allOption')}</option>
              {BIRD_HABITATS.map((habitat) => (
                <option key={habitat} value={habitat}>
                  {t(`habitats.${habitat}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 食性 */}
          <div className="min-w-0 space-y-1">
            <label htmlFor={dietId} dir="auto" className="block text-xs font-medium text-neutral-700">
              {t('filterDiet')}
            </label>
            <select
              id={dietId}
              value={filters.diet}
              disabled={filtersLocked}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  diet: event.target.value as 'all' | BirdDiet,
                }))
              }
              className={selectClass}
            >
              <option value="all">{t('allOption')}</option>
              {BIRD_DIETS.map((diet) => (
                <option key={diet} value={diet}>
                  {t(`diets.${diet}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 翼展体型档位 */}
          <div className="min-w-0 space-y-1">
            <label htmlFor={sizeId} dir="auto" className="block text-xs font-medium text-neutral-700">
              {t('filterSize')}
            </label>
            <select
              id={sizeId}
              value={filters.size}
              disabled={filtersLocked}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  size: event.target.value as 'all' | BirdSize,
                }))
              }
              className={selectClass}
            >
              <option value="all">{t('allOption')}</option>
              {BIRD_SIZES.map((size) => (
                <option key={size} value={size}>
                  {t(`sizes.${size}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 迁徙习性 */}
          <div className="min-w-0 space-y-1">
            <label htmlFor={migrationId} dir="auto" className="block text-xs font-medium text-neutral-700">
              {t('filterMigration')}
            </label>
            <select
              id={migrationId}
              value={filters.migration}
              disabled={filtersLocked}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  migration: event.target.value as 'all' | BirdMigration,
                }))
              }
              className={selectClass}
            >
              <option value="all">{t('allOption')}</option>
              {BIRD_MIGRATIONS.map((migration) => (
                <option key={migration} value={migration}>
                  {t(`migrations.${migration}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 羽色主调 */}
          <div className="min-w-0 space-y-1">
            <label htmlFor={plumageId} dir="auto" className="block text-xs font-medium text-neutral-700">
              {t('filterPlumage')}
            </label>
            <select
              id={plumageId}
              value={filters.plumage}
              disabled={filtersLocked}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  plumage: event.target.value as 'all' | BirdPlumage,
                }))
              }
              className={selectClass}
            >
              <option value="all">{t('allOption')}</option>
              {BIRD_PLUMAGES.map((plumage) => (
                <option key={plumage} value={plumage}>
                  {t(`plumages.${plumage}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 数量、模式与抽取按钮 */}
        <div className="pt-2 border-t border-neutral-200/80 flex flex-col md:flex-row md:items-end justify-between gap-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={setCount}
              min={1}
              max={MAX_BATCH_SIZE}
              hint={
                matchingPool.length > 0 && matchingPool.length < count
                  ? t('countCappedHint', { count: matchingPool.length })
                  : t('countHint')
              }
            />
            <OptionToggle<DisplayMode>
              label={t('modeLabel')}
              value={displayMode}
              onChange={handleModeChange}
              options={[
                { value: 'fieldCard', label: t('modeFieldCard') },
                { value: 'flashcard', label: t('modeFlashcard') },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDraw()}
              disabled={matchingPool.length === 0}
              className="btn btn-primary w-full sm:w-auto px-5 py-2.5 text-sm font-semibold disabled:opacity-40"
            >
              {effectiveDrawCount <= 1
                ? t('drawOneButton')
                : t('drawManyButton', { count: effectiveDrawCount })}
            </button>
          </div>
        </div>
      </div>

      {/* 无匹配提示 */}
      {matchingPool.length === 0 && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3 min-w-0"
        >
          <p dir="auto" className="text-sm text-amber-900 break-words">
            {t('emptyPoolNotice')}
          </p>
          {!filtersLocked && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100/60"
            >
              {t('resetFilters')}
            </button>
          )}
        </div>
      )}

      {/* 结果展示区 */}
      <div aria-live="polite" className="space-y-4 min-w-0">
        {hasDrawn && results.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                  {t('resultsHeading')}
                </h2>
                <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words tabular-nums">
                  {t('resultsSummary', { count: results.length, pool: matchingPool.length })}
                </p>
              </div>
              <ResultToolbar
                getText={getPlainText}
                getCsv={getCsvText}
                fileName="random_birds"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            </div>

            {/* 特征猜鸟闪卡控制条 */}
            {displayMode === 'flashcard' && (
              <div className="rounded-xl border border-primary-200 bg-primary-50/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <p dir="auto" className="text-sm font-medium text-primary-950 break-words">
                    {t('flashcardBanner')}
                  </p>
                  <p dir="auto" className="text-xs text-primary-800 tabular-nums">
                    {t('flashcardProgress', { revealed: revealedCount, total: results.length })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRevealAll}
                    disabled={revealedCount === results.length}
                    className="rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100/60 disabled:opacity-40"
                  >
                    {t('revealAllButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleHideAll}
                    disabled={revealedCount === 0}
                    className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                  >
                    {t('hideAllButton')}
                  </button>
                </div>
              </div>
            )}

            {/* 物种档案卡片网格 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
              {results.map((bird, index) => {
                const isMasked = displayMode === 'flashcard' && !revealedIds[bird.id];
                return (
                  <article
                    key={bird.id}
                    className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3 min-w-0"
                  >
                    <div className="space-y-3 min-w-0">
                      {/* 顶部编号 + 栖息地 + 羽色主调 */}
                      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span
                            dir="ltr"
                            className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums"
                          >
                            #{index + 1}
                          </span>
                          <span
                            dir="auto"
                            className="inline-flex items-center rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 break-words"
                          >
                            {t(`habitats.${bird.habitat}`)}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${PLUMAGE_SWATCH_CLASS[bird.plumage]}`}
                          />
                          <span dir="auto" className="break-words">
                            {t(`plumages.${bird.plumage}`)}
                          </span>
                        </span>
                      </div>

                      {/* 物种名称与分类（闪卡模式下遮罩） */}
                      {isMasked ? (
                        <div className="rounded-lg border border-dashed border-primary-300 bg-primary-50/50 p-3 flex flex-wrap items-center justify-between gap-2 min-w-0">
                          <div className="min-w-0">
                            <p dir="auto" className="text-sm font-semibold text-primary-950 break-words">
                              {t('hiddenSpeciesLabel', { index: index + 1 })}
                            </p>
                            <p dir="auto" className="text-xs text-primary-800/90 break-words">
                              {t('hiddenSpeciesHint')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleRevealCard(bird.id)}
                            className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
                          >
                            {t('revealOneButton')}
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2 min-w-0">
                          <div className="min-w-0">
                            <h3
                              dir="ltr"
                              className="text-lg font-bold text-neutral-900 leading-snug break-words"
                            >
                              {bird.commonName}
                            </h3>
                            <p
                              dir="ltr"
                              className="text-sm italic text-primary-700 break-words"
                            >
                              {bird.scientificName}
                            </p>
                            <p dir="ltr" className="mt-0.5 text-xs text-neutral-500 break-words">
                              {bird.order} &middot; {bird.family}
                            </p>
                          </div>
                          {displayMode === 'flashcard' && (
                            <button
                              type="button"
                              onClick={() => toggleRevealCard(bird.id)}
                              className="shrink-0 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                            >
                              {t('hideOneButton')}
                            </button>
                          )}
                        </div>
                      )}

                      {/* 鸟类学核心参数网格 */}
                      <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 text-xs min-w-0">
                        <div className="rounded-lg bg-neutral-50 p-2.5 min-w-0">
                          <dt dir="auto" className="text-neutral-500 font-medium">
                            {t('labelWingspan')}
                          </dt>
                          <dd
                            dir="ltr"
                            className="mt-0.5 font-semibold text-neutral-900 tabular-nums break-words"
                          >
                            {formatWingspan(bird.wingspanCm)}
                          </dd>
                          <dd dir="auto" className="text-neutral-500 break-words">
                            {t(`sizes.${bird.size}`)}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-neutral-50 p-2.5 min-w-0">
                          <dt dir="auto" className="text-neutral-500 font-medium">
                            {t('labelEcology')}
                          </dt>
                          <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                            {t(`diets.${bird.diet}`)}
                          </dd>
                          <dd dir="auto" className="text-neutral-500 break-words">
                            {t(`migrations.${bird.migration}`)}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-neutral-50 p-2.5 min-[360px]:col-span-2 min-w-0">
                          <dt dir="auto" className="text-neutral-500 font-medium">
                            {t('labelContinents')}
                          </dt>
                          <dd dir="auto" className="mt-0.5 font-medium text-neutral-800 break-words">
                            {getContinentsText(bird)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* 视觉速写与辨识特征提示 */}
                    <div className="rounded-lg border border-neutral-100 bg-neutral-50/90 p-3 min-w-0">
                      <p dir="auto" className="text-xs font-semibold text-neutral-700">
                        {t('labelTraitCue')}
                      </p>
                      <p dir="ltr" className="mt-1 text-xs sm:text-sm text-neutral-700 leading-relaxed break-words">
                        {bird.traitCue}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/50 p-6 text-center">
            <p dir="auto" className="text-sm text-neutral-600 break-words">
              {t('emptyState')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
