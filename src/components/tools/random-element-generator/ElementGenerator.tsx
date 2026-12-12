'use client';

import { useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '@/components/tools/shared/OptionToggle';
import { NumberStepper } from '@/components/tools/shared/NumberStepper';
import { ResultToolbar } from '@/components/tools/shared/ResultToolbar';
import {
  ELEMENT_CATEGORIES,
  ELEMENT_CATEGORY_COUNTS,
  ELEMENT_PERIODS,
  PERIODIC_ELEMENTS,
  type ChemicalElement,
  type ElementCategory,
  type ElementState,
} from '@/data/periodicElements';
import { shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';

type GeneratorMode = 'draw' | 'flashcard';
type FlashcardHideField = 'name' | 'symbol';
type CategoryFilter = 'all' | ElementCategory;
type PeriodFilter = 'all' | `${1 | 2 | 3 | 4 | 5 | 6 | 7}`;
type StateFilter = 'all' | ElementState;

const CATEGORY_BADGE_STYLES: Record<ElementCategory, { card: string; badge: string; symbol: string }> = {
  alkaliMetal: {
    card: 'border-rose-200 bg-rose-50/40',
    badge: 'bg-rose-100 text-rose-800',
    symbol: 'text-rose-700',
  },
  alkalineEarth: {
    card: 'border-amber-200 bg-amber-50/40',
    badge: 'bg-amber-100 text-amber-800',
    symbol: 'text-amber-700',
  },
  transitionMetal: {
    card: 'border-sky-200 bg-sky-50/40',
    badge: 'bg-sky-100 text-sky-800',
    symbol: 'text-sky-700',
  },
  postTransition: {
    card: 'border-teal-200 bg-teal-50/40',
    badge: 'bg-teal-100 text-teal-800',
    symbol: 'text-teal-700',
  },
  metalloid: {
    card: 'border-emerald-200 bg-emerald-50/40',
    badge: 'bg-emerald-100 text-emerald-800',
    symbol: 'text-emerald-700',
  },
  reactiveNonmetal: {
    card: 'border-indigo-200 bg-indigo-50/40',
    badge: 'bg-indigo-100 text-indigo-800',
    symbol: 'text-indigo-700',
  },
  halogen: {
    card: 'border-cyan-200 bg-cyan-50/40',
    badge: 'bg-cyan-100 text-cyan-800',
    symbol: 'text-cyan-700',
  },
  nobleGas: {
    card: 'border-violet-200 bg-violet-50/40',
    badge: 'bg-violet-100 text-violet-800',
    symbol: 'text-violet-700',
  },
  lanthanide: {
    card: 'border-fuchsia-200 bg-fuchsia-50/40',
    badge: 'bg-fuchsia-100 text-fuchsia-800',
    symbol: 'text-fuchsia-700',
  },
  actinide: {
    card: 'border-orange-200 bg-orange-50/40',
    badge: 'bg-orange-100 text-orange-800',
    symbol: 'text-orange-700',
  },
};

export function ElementGenerator() {
  const t = useTranslations('tools.elementGenerator.ui');
  const categorySelectId = useId();
  const periodSelectId = useId();

  const [mode, setMode] = useState<GeneratorMode>('draw');
  const [hideField, setHideField] = useState<FlashcardHideField>('name');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [stateFilter, setStateFilter] = useState<StateFilter>('all');
  const [count, setCount] = useState<number>(3);
  const [results, setResults] = useState<ChemicalElement[]>([]);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);

  const matchingPool = useMemo(() => {
    return PERIODIC_ELEMENTS.filter((el) => {
      if (categoryFilter !== 'all' && el.category !== categoryFilter) return false;
      if (periodFilter !== 'all' && String(el.period) !== periodFilter) return false;
      if (stateFilter !== 'all' && el.state !== stateFilter) return false;
      return true;
    });
  }, [categoryFilter, periodFilter, stateFilter]);

  const effectiveDrawCount = Math.min(count, matchingPool.length);

  const handleGenerate = () => {
    if (matchingPool.length === 0) return;
    const picked = shuffle(matchingPool).slice(0, effectiveDrawCount);
    setResults(picked);
    setRevealedIds([]);
  };

  const handleResetFilters = () => {
    setCategoryFilter('all');
    setPeriodFilter('all');
    setStateFilter('all');
  };

  const handleClear = () => {
    setResults([]);
    setRevealedIds([]);
  };

  const toggleRevealCard = (atomicNumber: number) => {
    setRevealedIds((prev) =>
      prev.includes(atomicNumber)
        ? prev.filter((id) => id !== atomicNumber)
        : [...prev, atomicNumber]
    );
  };

  const allRevealed = results.length > 0 && revealedIds.length === results.length;

  const handleToggleRevealAll = () => {
    if (allRevealed) {
      setRevealedIds([]);
    } else {
      setRevealedIds(results.map((el) => el.atomicNumber));
    }
  };

  const formatGroupLabel = (el: ChemicalElement) => {
    if (el.group !== null) {
      return t('groupValue', { group: el.group });
    }
    return el.category === 'lanthanide' ? t('seriesLanthanide') : t('seriesActinide');
  };

  const getCategoryLabel = (cat: ElementCategory) => t(`categories.${cat}`);
  const getStateLabel = (st: ElementState) => t(`states.${st}`);

  const buildPlainText = () => {
    return results
      .map(
        (el) =>
          `#${el.atomicNumber} ${el.symbol} - ${el.name} | ${t('massShort', {
            mass: el.atomicMass,
          })} | ${t('periodValue', { period: el.period })}, ${formatGroupLabel(el)} | ${getCategoryLabel(
            el.category
          )} | ${getStateLabel(el.state)}`
      )
      .join('\n');
  };

  const buildCsv = () => {
    const header = [
      t('csvAtomicNumber'),
      t('csvSymbol'),
      t('csvName'),
      t('csvAtomicMass'),
      t('csvPeriod'),
      t('csvGroup'),
      t('csvCategory'),
      t('csvState'),
    ]
      .map(csvCell)
      .join(',');

    const rows = results.map((el) =>
      [
        String(el.atomicNumber),
        el.symbol,
        el.name,
        el.atomicMass,
        String(el.period),
        el.group !== null ? String(el.group) : formatGroupLabel(el),
        getCategoryLabel(el.category),
        getStateLabel(el.state),
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...rows].join('\n');
  };

  const hasActiveFilters =
    categoryFilter !== 'all' || periodFilter !== 'all' || stateFilter !== 'all';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left column: settings */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <OptionToggle<GeneratorMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(nextMode) => {
              setMode(nextMode);
              setRevealedIds([]);
            }}
            options={[
              { value: 'draw', label: t('modeDraw') },
              { value: 'flashcard', label: t('modeFlashcard') },
            ]}
          />

          {mode === 'flashcard' && (
            <OptionToggle<FlashcardHideField>
              label={t('hideFieldLabel')}
              value={hideField}
              onChange={(nextField) => {
                setHideField(nextField);
                setRevealedIds([]);
              }}
              options={[
                { value: 'name', label: t('hideNameOption') },
                { value: 'symbol', label: t('hideSymbolOption') },
              ]}
            />
          )}

          <div className="min-w-0 space-y-2">
            <label
              htmlFor={categorySelectId}
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('categoryFilterLabel')}
            </label>
            <select
              id={categorySelectId}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
              className="input-field w-full text-sm"
            >
              <option value="all">{t('categoryAll', { count: PERIODIC_ELEMENTS.length })}</option>
              {ELEMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t('categoryOptionWithCount', {
                    label: getCategoryLabel(cat),
                    count: ELEMENT_CATEGORY_COUNTS[cat],
                  })}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 space-y-2">
            <label
              htmlFor={periodSelectId}
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('periodFilterLabel')}
            </label>
            <select
              id={periodSelectId}
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value as PeriodFilter)}
              className="input-field w-full text-sm"
            >
              <option value="all">{t('periodAll')}</option>
              {ELEMENT_PERIODS.map((p) => (
                <option key={p} value={String(p)}>
                  {t('periodValue', { period: p })}
                </option>
              ))}
            </select>
          </div>

          <OptionToggle<StateFilter>
            label={t('stateFilterLabel')}
            value={stateFilter}
            onChange={setStateFilter}
            options={[
              { value: 'all', label: t('stateAll') },
              { value: 'gas', label: t('states.gas') },
              { value: 'liquid', label: t('states.liquid') },
              { value: 'solid', label: t('states.solid') },
            ]}
          />

          <div
            className={`rounded-lg border px-3 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2 min-w-0 ${
              matchingPool.length === 0
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-primary-100 bg-primary-50/60 text-primary-900'
            }`}
          >
            <span dir="auto" className="font-medium break-words">
              {matchingPool.length === 0
                ? t('poolEmptyNotice')
                : t('poolSummary', { count: matchingPool.length })}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold underline hover:no-underline shrink-0"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={1}
            max={12}
            hint={
              matchingPool.length > 0 && count > matchingPool.length
                ? t('countCappedHint', { count: matchingPool.length })
                : t('countHint')
            }
          />

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={matchingPool.length === 0}
              className="btn btn-primary flex-1 min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {mode === 'flashcard'
                ? t('generateQuizButton', { count: Math.max(1, effectiveDrawCount) })
                : t('generateButton', { count: Math.max(1, effectiveDrawCount) })}
            </button>
            {results.length > 0 && (
              <button type="button" onClick={handleClear} className="btn btn-secondary">
                {t('clearButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right column: results */}
        <div className="lg:w-3/5 min-w-0 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {mode === 'flashcard' ? t('quizResultsTitle') : t('resultsTitle')}
              </h2>
              {results.length > 0 && mode === 'flashcard' && (
                <p dir="auto" className="text-xs text-neutral-500 mt-0.5 break-words">
                  {t('revealedProgress', {
                    revealed: revealedIds.length,
                    total: results.length,
                  })}
                </p>
              )}
            </div>

            {results.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {mode === 'flashcard' && (
                  <button
                    type="button"
                    onClick={handleToggleRevealAll}
                    className="btn btn-secondary text-sm py-2 px-3"
                  >
                    {allRevealed ? t('hideAllButton') : t('revealAllButton')}
                  </button>
                )}
                <ResultToolbar
                  getText={buildPlainText}
                  getCsv={buildCsv}
                  fileName="random_chemical_elements"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center space-y-4">
              <div
                dir="ltr"
                className="mx-auto w-24 h-24 rounded-xl border-2 border-primary-200 bg-white shadow-sm flex flex-col items-center justify-center p-2"
                aria-hidden="true"
              >
                <span className="text-[11px] font-semibold text-neutral-400 self-start leading-none">
                  79
                </span>
                <span className="text-3xl font-bold text-primary-600 leading-tight">Au</span>
                <span className="text-[11px] font-medium text-neutral-500 leading-none">Gold</span>
              </div>
              <p dir="auto" className="text-sm text-neutral-600 max-w-md mx-auto break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
              {results.map((el) => {
                const style = CATEGORY_BADGE_STYLES[el.category];
                const isRevealed = mode === 'draw' || revealedIds.includes(el.atomicNumber);
                const maskSymbol = mode === 'flashcard' && !isRevealed && hideField === 'symbol';
                const maskName = mode === 'flashcard' && !isRevealed && hideField === 'name';

                return (
                  <article
                    key={el.atomicNumber}
                    className={`rounded-xl border p-4 transition-colors min-w-0 flex flex-col justify-between gap-3 ${style.card}`}
                  >
                    <div className="space-y-3 min-w-0">
                      {/* Top bar: Atomic number & Atomic mass */}
                      <div
                        dir="ltr"
                        className="flex items-baseline justify-between gap-2 text-xs font-mono text-neutral-600"
                      >
                        <span className="font-bold text-neutral-800 text-sm tabular-nums">
                          {el.atomicNumber}
                        </span>
                        <span className="tabular-nums truncate" title={t('atomicMassLabel')}>
                          {el.atomicMass} u
                        </span>
                      </div>

                      {/* Center tile: Chemical Symbol & Standard Name */}
                      <div className="text-center py-2 space-y-1.5 min-w-0">
                        {maskSymbol ? (
                          <div
                            dir="ltr"
                            className="mx-auto inline-flex min-w-[4.5rem] items-center justify-center rounded-lg border-2 border-dashed border-neutral-300 bg-white/80 px-3 py-1.5 text-2xl font-bold text-neutral-400"
                          >
                            ?
                          </div>
                        ) : (
                          <div
                            dir="ltr"
                            className={`text-4xl font-extrabold tracking-tight leading-none ${style.symbol}`}
                          >
                            {el.symbol}
                          </div>
                        )}

                        {maskName ? (
                          <div className="mx-auto inline-flex items-center justify-center rounded-md border border-dashed border-neutral-300 bg-white/80 px-3 py-1 text-xs font-medium text-neutral-500">
                            {t('hiddenNamePlaceholder')}
                          </div>
                        ) : (
                          <div
                            dir="ltr"
                            className="text-base font-semibold text-neutral-900 break-words"
                          >
                            {el.name}
                          </div>
                        )}
                      </div>

                      {/* Metadata chips */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
                        <span
                          dir="auto"
                          className={`rounded-full px-2.5 py-0.5 font-medium break-words ${style.badge}`}
                        >
                          {getCategoryLabel(el.category)}
                        </span>
                        <span
                          dir="auto"
                          className="rounded-full bg-white/90 border border-neutral-200 px-2.5 py-0.5 text-neutral-700"
                        >
                          {t('periodValue', { period: el.period })} · {formatGroupLabel(el)}
                        </span>
                        <span
                          dir="auto"
                          className="rounded-full bg-white/90 border border-neutral-200 px-2.5 py-0.5 text-neutral-700"
                        >
                          {getStateLabel(el.state)}
                        </span>
                      </div>
                    </div>

                    {mode === 'flashcard' && (
                      <button
                        type="button"
                        onClick={() => toggleRevealCard(el.atomicNumber)}
                        className="w-full rounded-lg border border-neutral-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-50 transition-colors"
                      >
                        {isRevealed ? t('hideAnswerButton') : t('revealAnswerButton')}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
