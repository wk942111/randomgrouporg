'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  BODY_STYLES,
  CAR_CATALOG,
  DEFAULT_CAR_FILTER,
  ERAS,
  ORIGIN_REGIONS,
  POWERTRAINS,
  createCreativeBrief,
  drawCarsWithLocks,
  drawDuelPair,
  filterCars,
  getInitialCreativeBrief,
  type BodyStyle,
  type CarFilter,
  type CarModel,
  type CreativeBrief,
  type Era,
  type OriginRegion,
  type Powertrain,
} from '@/utils/carCatalog';
import { randomInt } from '@/utils/random';

type ToolMode = 'batch' | 'duel';

interface DrawnCarItem {
  car: CarModel;
  locked: boolean;
  brief: CreativeBrief;
}

interface DuelMatchup {
  p1: DrawnCarItem;
  p2: DrawnCarItem;
}

const INITIAL_BATCH_INDICES = [0, 32, 160] as const;

function buildInitialBatch(): DrawnCarItem[] {
  return INITIAL_BATCH_INDICES.map((catalogIdx, i) => ({
    car: CAR_CATALOG[catalogIdx],
    locked: false,
    brief: getInitialCreativeBrief(i),
  }));
}

function buildInitialDuel(): DuelMatchup {
  return {
    p1: {
      car: CAR_CATALOG[0],
      locked: false,
      brief: getInitialCreativeBrief(0),
    },
    p2: {
      car: CAR_CATALOG[1],
      locked: false,
      brief: getInitialCreativeBrief(2),
    },
  };
}

export function RandomCarGenerator() {
  const t = useTranslations('tools.randomCarGenerator.ui');

  const [mode, setMode] = useState<ToolMode>('batch');
  const [filter, setFilter] = useState<CarFilter>(DEFAULT_CAR_FILTER);
  const [count, setCount] = useState<number>(3);
  const [showBrief, setShowBrief] = useState<boolean>(true);
  const [sameBodyDuel, setSameBodyDuel] = useState<boolean>(true);
  const [batchItems, setBatchItems] = useState<DrawnCarItem[]>(buildInitialBatch);
  const [duel, setDuel] = useState<DuelMatchup | null>(buildInitialDuel);
  const [statusError, setStatusError] = useState<string | null>(null);

  const matchingPool = useMemo(() => filterCars(filter), [filter]);
  const lockedCount = useMemo(
    () => batchItems.filter((item) => item.locked).length,
    [batchItems]
  );

  const hasActiveFilter =
    filter.body !== 'all' ||
    filter.powertrain !== 'all' ||
    filter.region !== 'all' ||
    filter.era !== 'all';

  const updateFilter = <K extends keyof CarFilter>(key: K, value: CarFilter[K]) => {
    setFilter((prev) => ({ ...prev, [key]: value }));
    setStatusError(null);
  };

  const handleResetFilters = () => {
    setFilter(DEFAULT_CAR_FILTER);
    setStatusError(null);
  };

  const handleGenerateBatch = () => {
    const lockedItems = batchItems.filter((item) => item.locked);
    if (matchingPool.length === 0 && lockedItems.length === 0) {
      setStatusError(t('errorEmptyPool'));
      return;
    }
    setStatusError(null);

    const lockedCars = lockedItems.map((item) => item.car);
    const lockedBriefMap = new Map(lockedItems.map((item) => [item.car.id, item.brief]));
    const lockedIdSet = new Set(lockedCars.map((c) => c.id));

    const drawn = drawCarsWithLocks(matchingPool, count, lockedCars);
    const nextItems: DrawnCarItem[] = drawn.map((car) => ({
      car,
      locked: lockedIdSet.has(car.id),
      brief: lockedBriefMap.get(car.id) ?? createCreativeBrief(),
    }));
    setBatchItems(nextItems);
  };

  const handleDrawDuel = () => {
    const pair = drawDuelPair(matchingPool, sameBodyDuel);
    if (!pair) {
      setStatusError(t('errorDuelPool'));
      return;
    }
    setStatusError(null);
    setDuel({
      p1: { car: pair.p1, locked: false, brief: createCreativeBrief() },
      p2: { car: pair.p2, locked: false, brief: createCreativeBrief() },
    });
  };

  const handleRerollDuelSide = (side: 'p1' | 'p2') => {
    if (!duel) {
      handleDrawDuel();
      return;
    }
    const otherCar = side === 'p1' ? duel.p2.car : duel.p1.car;
    let candidates = matchingPool.filter((c) => c.id !== otherCar.id);
    if (sameBodyDuel) {
      const sameBodyCandidates = candidates.filter((c) => c.body === otherCar.body);
      if (sameBodyCandidates.length > 0) {
        candidates = sameBodyCandidates;
      }
    }
    if (candidates.length === 0) {
      setStatusError(t('errorDuelPool'));
      return;
    }
    setStatusError(null);
    const nextCar = candidates[randomInt(candidates.length)];
    setDuel((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [side]: { car: nextCar, locked: false, brief: createCreativeBrief() },
      };
    });
  };

  const handleToggleLock = (carId: string) => {
    setBatchItems((prev) =>
      prev.map((item) => (item.car.id === carId ? { ...item, locked: !item.locked } : item))
    );
  };

  const handleUnlockAll = () => {
    setBatchItems((prev) => prev.map((item) => ({ ...item, locked: false })));
  };

  const handleRerollBrief = (carId: string, duelSide?: 'p1' | 'p2') => {
    if (duelSide) {
      setDuel((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          [duelSide]: { ...prev[duelSide], brief: createCreativeBrief() },
        };
      });
      return;
    }
    setBatchItems((prev) =>
      prev.map((item) =>
        item.car.id === carId ? { ...item, brief: createCreativeBrief() } : item
      )
    );
  };

  const formatPromptLine = (brief: CreativeBrief): string => {
    const paintName = t(`paints.${brief.paint.id}`);
    const finishName = t(`finishes.${brief.paint.finish}`);
    const sceneName = t(`scenes.${brief.scene}`);
    const lightingName = t(`lightings.${brief.lighting}`);
    const angleName = t(`angles.${brief.angle}`);
    return t('promptTemplate', {
      paint: paintName,
      finish: finishName,
      hex: brief.paint.hex,
      scene: sceneName,
      lighting: lightingName,
      angle: angleName,
    });
  };

  const activeItemsForExport: DrawnCarItem[] = useMemo(() => {
    if (mode === 'duel') {
      return duel ? [duel.p1, duel.p2] : [];
    }
    return batchItems;
  }, [mode, duel, batchItems]);

  const buildPlainText = (): string => {
    if (activeItemsForExport.length === 0) return '';
    const header =
      mode === 'duel'
        ? t('exportDuelHeader')
        : t('exportBatchHeader', { count: activeItemsForExport.length });

    const lines = activeItemsForExport.map((item, idx) => {
      const prefix =
        mode === 'duel'
          ? idx === 0
            ? t('playerOneLabel')
            : t('playerTwoLabel')
          : `#${idx + 1}`;
      const traitsText = item.car.traits.map((tr) => t(`traits.${tr}`)).join(' / ');
      const base = `${prefix}: ${item.car.make} ${item.car.model} (${item.car.years}) | ${t(
        `bodies.${item.car.body}`
      )} | ${t(`powertrains.${item.car.powertrain}`)} | ${item.car.drivetrain} | ${traitsText}`;
      return showBrief ? `${base}\n  ${formatPromptLine(item.brief)}` : base;
    });

    return [header, ...lines].join('\n');
  };

  const buildCsv = (): string => {
    const headerRow = [
      t('csvSlot'),
      t('csvMake'),
      t('csvModel'),
      t('csvYears'),
      t('csvBody'),
      t('csvPowertrain'),
      t('csvDrivetrain'),
      t('csvRegion'),
      t('csvTraits'),
      t('csvPrompt'),
    ]
      .map(csvCell)
      .join(',');

    const dataRows = activeItemsForExport.map((item, idx) => {
      const slot =
        mode === 'duel'
          ? idx === 0
            ? t('playerOneLabel')
            : t('playerTwoLabel')
          : String(idx + 1);
      const traitsText = item.car.traits.map((tr) => t(`traits.${tr}`)).join('; ');
      return [
        slot,
        item.car.make,
        item.car.model,
        item.car.years,
        t(`bodies.${item.car.body}`),
        t(`powertrains.${item.car.powertrain}`),
        item.car.drivetrain,
        t(`regions.${item.car.region}`),
        traitsText,
        formatPromptLine(item.brief),
      ]
        .map(csvCell)
        .join(',');
    });

    return [headerRow, ...dataRows].join('\n');
  };

  const pillClass = (active: boolean) =>
    `rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
      active
        ? 'border-primary-600 bg-primary-600 text-white'
        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
    }`;

  const renderCarCard = (
    item: DrawnCarItem,
    options: { badgeLabel: string; duelSide?: 'p1' | 'p2' }
  ) => {
    const { car, locked, brief } = item;
    return (
      <article
        key={options.duelSide ? `${options.duelSide}-${car.id}` : car.id}
        className={`rounded-xl border p-4 min-w-0 flex flex-col justify-between gap-3 transition-colors ${
          locked
            ? 'border-primary-300 bg-primary-50/35'
            : 'border-neutral-200 bg-white'
        }`}
      >
        <div className="space-y-3 min-w-0">
          {/* Card top bar */}
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="inline-flex items-center rounded-md bg-primary-100 px-2 py-0.5 text-xs font-semibold text-primary-800">
                  {options.badgeLabel}
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-mono font-medium text-neutral-700"
                >
                  {car.years}
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-md bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-600"
                >
                  {car.country}
                </span>
              </div>
              <h3
                dir="auto"
                className="text-base sm:text-lg font-bold text-neutral-900 leading-snug break-words"
              >
                {car.make} {car.model}
              </h3>
            </div>

            {options.duelSide ? (
              <button
                type="button"
                onClick={() => handleRerollDuelSide(options.duelSide!)}
                className="shrink-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                {t('rerollOneButton')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleToggleLock(car.id)}
                aria-pressed={locked}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  locked
                    ? 'border-primary-500 bg-primary-600 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {locked ? t('lockedLabel') : t('lockLabel')}
              </button>
            )}
          </div>

          {/* Spec badges */}
          <dl className="grid grid-cols-3 gap-2 text-xs min-w-0">
            <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
              <dt dir="auto" className="text-neutral-500 truncate">
                {t('specBody')}
              </dt>
              <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                {t(`bodies.${car.body}`)}
              </dd>
            </div>
            <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
              <dt dir="auto" className="text-neutral-500 truncate">
                {t('specPowertrain')}
              </dt>
              <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                {t(`powertrains.${car.powertrain}`)}
              </dd>
            </div>
            <div className="rounded-lg bg-neutral-50 border border-neutral-100 p-2 min-w-0">
              <dt dir="auto" className="text-neutral-500 truncate">
                {t('specDrivetrain')}
              </dt>
              <dd dir="ltr" className="mt-0.5 font-mono font-semibold text-neutral-900">
                {car.drivetrain}
              </dd>
            </div>
          </dl>

          {/* Design traits */}
          <div className="flex flex-wrap gap-1.5 min-w-0">
            {car.traits.map((trait) => (
              <span
                key={trait}
                dir="auto"
                className="inline-flex max-w-full items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs text-neutral-700 break-words"
              >
                {t(`traits.${trait}`)}
              </span>
            ))}
          </div>
        </div>

        {/* Creative art / 3D modeling prompt panel */}
        {showBrief && (
          <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/80 p-3 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold text-neutral-700 break-words">
                {t('creativeBriefTitle')}
              </span>
              <button
                type="button"
                onClick={() => handleRerollBrief(car.id, options.duelSide)}
                className="shrink-0 text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {t('rerollBriefButton')}
              </button>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="h-5 w-5 shrink-0 rounded-full border border-neutral-300 shadow-inner"
                style={{ backgroundColor: brief.paint.hex }}
              />
              <span dir="auto" className="text-xs font-medium text-neutral-800 break-words">
                {t(`paints.${brief.paint.id}`)} ({t(`finishes.${brief.paint.finish}`)})
              </span>
              <code
                dir="ltr"
                className="ms-auto shrink-0 rounded bg-white px-1.5 py-0.5 text-[11px] font-mono text-neutral-600 border border-neutral-200"
              >
                {brief.paint.hex}
              </code>
            </div>
            <p dir="auto" className="text-xs leading-relaxed text-neutral-600 break-words">
              {formatPromptLine(brief)}
            </p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Mode selector & filter panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div
            role="tablist"
            aria-label={t('modeLabel')}
            className="inline-flex max-w-full flex-wrap rounded-xl border border-neutral-200 bg-neutral-50 p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'batch'}
              onClick={() => {
                setMode('batch');
                setStatusError(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'batch'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeBatch')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'duel'}
              onClick={() => {
                setMode('duel');
                setStatusError(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'duel'
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('modeDuel')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm min-w-0">
            <span
              dir="auto"
              className="rounded-full bg-primary-50 border border-primary-200 px-3 py-1 font-medium text-primary-800"
            >
              {t('matchingPoolBadge', {
                matched: matchingPool.length,
                total: CAR_CATALOG.length,
              })}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs sm:text-sm font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>
        </div>

        {/* Multi-dimensional Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {/* Body Style */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('filterBodyLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateFilter('body', 'all')}
                className={pillClass(filter.body === 'all')}
              >
                {t('filterAll')}
              </button>
              {BODY_STYLES.map((body: BodyStyle) => (
                <button
                  key={body}
                  type="button"
                  onClick={() => updateFilter('body', body)}
                  className={pillClass(filter.body === body)}
                >
                  {t(`bodies.${body}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Powertrain */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('filterPowertrainLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateFilter('powertrain', 'all')}
                className={pillClass(filter.powertrain === 'all')}
              >
                {t('filterAll')}
              </button>
              {POWERTRAINS.map((pt: Powertrain) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => updateFilter('powertrain', pt)}
                  className={pillClass(filter.powertrain === pt)}
                >
                  {t(`powertrains.${pt}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Origin Region */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('filterRegionLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateFilter('region', 'all')}
                className={pillClass(filter.region === 'all')}
              >
                {t('filterAll')}
              </button>
              {ORIGIN_REGIONS.map((region: OriginRegion) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => updateFilter('region', region)}
                  className={pillClass(filter.region === region)}
                >
                  {t(`regions.${region}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Era */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('filterEraLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateFilter('era', 'all')}
                className={pillClass(filter.era === 'all')}
              >
                {t('filterAll')}
              </button>
              {ERAS.map((era: Era) => (
                <button
                  key={era}
                  type="button"
                  onClick={() => updateFilter('era', era)}
                  className={pillClass(filter.era === era)}
                >
                  {t(`eras.${era}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action controls row */}
        <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-end gap-4 min-w-0">
            {mode === 'batch' ? (
              <NumberStepper
                label={t('drawCountLabel')}
                value={count}
                onChange={setCount}
                min={1}
                max={10}
              />
            ) : (
              <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={sameBodyDuel}
                  onChange={(e) => setSameBodyDuel(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span dir="auto">{t('sameBodyDuelLabel')}</span>
              </label>
            )}

            <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer select-none py-2">
              <input
                type="checkbox"
                checked={showBrief}
                onChange={(e) => setShowBrief(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('showBriefToggle')}</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {mode === 'batch' && lockedCount > 0 && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="btn btn-secondary text-sm py-2.5 px-4"
              >
                {t('unlockAllButton', { count: lockedCount })}
              </button>
            )}
            <button
              type="button"
              onClick={mode === 'batch' ? handleGenerateBatch : handleDrawDuel}
              className="btn btn-primary text-sm sm:text-base py-2.5 px-5"
            >
              {mode === 'batch'
                ? count === 1
                  ? t('generateSingleButton')
                  : t('generateBatchButton', { count })
                : t('generateDuelButton')}
            </button>
          </div>
        </div>

        {statusError && (
          <p
            role="alert"
            dir="auto"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 break-words"
          >
            {statusError}
          </p>
        )}
      </div>

      {/* Results Area */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-4 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {mode === 'duel' ? t('duelResultsTitle') : t('batchResultsTitle')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {mode === 'duel'
                ? t('duelResultsHint')
                : t('batchResultsHint', { count: batchItems.length })}
            </p>
          </div>

          {activeItemsForExport.length > 0 && (
            <ResultToolbar
              getText={buildPlainText}
              getCsv={buildCsv}
              fileName={mode === 'duel' ? 'random_car_duel' : 'random_car_picks'}
              labels={{
                copy: t('copyButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          )}
        </div>

        {mode === 'duel' ? (
          duel ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch min-w-0">
              {renderCarCard(duel.p1, {
                badgeLabel: t('playerOneLabel'),
                duelSide: 'p1',
              })}
              {renderCarCard(duel.p2, {
                badgeLabel: t('playerTwoLabel'),
                duelSide: 'p2',
              })}
            </div>
          ) : (
            <p dir="auto" className="text-sm text-neutral-500 py-6 text-center">
              {t('emptyState')}
            </p>
          )
        ) : batchItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            {batchItems.map((item, idx) =>
              renderCarCard(item, { badgeLabel: `#${idx + 1}` })
            )}
          </div>
        ) : (
          <p dir="auto" className="text-sm text-neutral-500 py-6 text-center">
            {t('emptyState')}
          </p>
        )}
      </div>
    </div>
  );
}
