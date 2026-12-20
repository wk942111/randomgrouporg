'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import {
  COLLEGES,
  filterColleges,
  type CollegeConference,
  type CollegeControl,
  type CollegeFilters,
  type CollegeRecord,
  type CollegeRegion,
  type CollegeSize,
} from '@/utils/collegeData';
import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';

interface HistoryEntry {
  id: number;
  colleges: CollegeRecord[];
}

const DEFAULT_FILTERS: CollegeFilters = {
  region: 'all',
  control: 'all',
  size: 'all',
  conference: 'all',
};

const REGION_OPTIONS: readonly ('all' | CollegeRegion)[] = [
  'all',
  'northeast',
  'midwest',
  'south',
  'west',
  'international',
];

const CONTROL_OPTIONS: readonly ('all' | CollegeControl)[] = ['all', 'public', 'private'];

const SIZE_OPTIONS: readonly ('all' | CollegeSize)[] = ['all', 'small', 'medium', 'large'];

const CONFERENCE_OPTIONS: readonly ('all' | CollegeConference)[] = [
  'all',
  'sec',
  'bigTen',
  'acc',
  'big12',
  'ivy',
  'ncaaOther',
  'liberalArtsD3',
  'international',
];

const MIN_COUNT = 1;
const MAX_COUNT = 12;
const MAX_HISTORY = 8;

export function RandomCollegeGenerator() {
  const t = useTranslations('tools.randomCollegeGenerator.ui');

  const [filters, setFilters] = useState<CollegeFilters>(DEFAULT_FILTERS);
  const [drawCount, setDrawCount] = useState<number>(3);
  const [results, setResults] = useState<CollegeRecord[]>([]);
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [nextHistoryId, setNextHistoryId] = useState<number>(1);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const matchingPool = useMemo(() => filterColleges(filters), [filters]);
  const lockedSet = useMemo(() => new Set(lockedIds), [lockedIds]);
  const hasActiveFilters =
    filters.region !== 'all' ||
    filters.control !== 'all' ||
    filters.size !== 'all' ||
    filters.conference !== 'all';

  const getRegionLabel = (region: 'all' | CollegeRegion) => t(`regions.${region}`);
  const getControlLabel = (control: 'all' | CollegeControl) => t(`controls.${control}`);
  const getSizeLabel = (size: 'all' | CollegeSize) => t(`sizes.${size}`);
  const getConferenceLabel = (conference: 'all' | CollegeConference) =>
    t(`conferences.${conference}`);
  const getSpecialtyLabel = (specialty: CollegeRecord['specialty']) =>
    t(`specialties.${specialty}`);

  const updateFilter = <K extends keyof CollegeFilters>(key: K, value: CollegeFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setStatusMessage('');
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setStatusMessage('');
  };

  const handleGenerate = () => {
    if (matchingPool.length === 0) {
      setStatusMessage(t('errorEmptyPool'));
      return;
    }

    // Keep locked cards that are currently displayed, up to drawCount
    const keptLocked = results.filter((item) => lockedSet.has(item.id)).slice(0, drawCount);
    const keptIds = new Set(keptLocked.map((item) => item.id));
    const slotsNeeded = Math.max(0, drawCount - keptLocked.length);
    const available = matchingPool.filter((item) => !keptIds.has(item.id));
    const drawn = slotsNeeded > 0 ? shuffle(available).slice(0, slotsNeeded) : [];
    const nextResults = [...keptLocked, ...drawn];

    setResults(nextResults);
    setLockedIds(keptLocked.map((item) => item.id));

    if (nextResults.length < drawCount) {
      setStatusMessage(t('poolCappedNotice', { count: nextResults.length }));
    } else {
      setStatusMessage(t('generatedNotice', { count: nextResults.length }));
    }

    if (nextResults.length > 0) {
      setHistory((prev) => [{ id: nextHistoryId, colleges: nextResults }, ...prev].slice(0, MAX_HISTORY));
      setNextHistoryId((prev) => prev + 1);
    }
  };

  const toggleLock = (id: string) => {
    setLockedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const rerollCard = (index: number) => {
    const currentIds = new Set(results.map((item) => item.id));
    const candidates = matchingPool.filter((item) => !currentIds.has(item.id));
    if (candidates.length === 0) {
      setStatusMessage(t('rerollNoAlternative'));
      return;
    }
    const replacement = candidates[randomInt(candidates.length)];
    const replacedId = results[index]?.id;
    const nextResults = results.map((item, idx) => (idx === index ? replacement : item));
    setResults(nextResults);
    if (replacedId) {
      setLockedIds((prev) => prev.filter((id) => id !== replacedId));
    }
    setStatusMessage(t('rerolledNotice', { name: replacement.name }));
  };

  const handleUnlockAll = () => {
    setLockedIds([]);
  };

  const handleClear = () => {
    setResults([]);
    setLockedIds([]);
    setStatusMessage('');
  };

  const restoreHistory = (entry: HistoryEntry) => {
    setResults(entry.colleges);
    setLockedIds([]);
    setStatusMessage(t('restoredHistoryNotice', { count: entry.colleges.length }));
  };

  const getPlainText = () => {
    return results
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} — ${item.city}, ${item.stateOrCountry} | ${getControlLabel(item.control)} | ${getSizeLabel(item.size)} | ${t('foundedShort', { year: item.founded })} | ${getSpecialtyLabel(item.specialty)} | ${t('mascotPrefix')}: ${item.mascot}`,
      )
      .join('\n');
  };

  const getCsvText = () => {
    const header = [
      t('csvRank'),
      t('csvName'),
      t('csvLocation'),
      t('csvRegion'),
      t('csvControl'),
      t('csvSize'),
      t('csvConference'),
      t('csvFounded'),
      t('csvSpecialty'),
      t('csvMascot'),
    ]
      .map(csvCell)
      .join(',');

    const rows = results.map((item, index) =>
      [
        String(index + 1),
        item.name,
        `${item.city}, ${item.stateOrCountry}`,
        getRegionLabel(item.region),
        getControlLabel(item.control),
        getSizeLabel(item.size),
        getConferenceLabel(item.conference),
        String(item.founded),
        getSpecialtyLabel(item.specialty),
        item.mascot,
      ]
        .map(csvCell)
        .join(','),
    );

    return [header, ...rows].join('\n');
  };

  const pillClass = (active: boolean) =>
    active
      ? 'rounded-lg border border-primary-600 bg-primary-600 px-3 py-1.5 text-xs sm:text-sm font-medium text-white transition-colors'
      : 'rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60 transition-colors';

  return (
    <div className="space-y-6 min-w-0">
      {/* Filter & Controls Card */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h2 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
            {t('filtersHeading')}
          </h2>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-xs sm:text-sm font-medium text-primary-800 border border-primary-100">
              <span dir="auto">{t('matchingPoolLabel')}</span>
              <span dir="ltr" className="ms-1.5 font-semibold tabular-nums">
                {matchingPool.length} / {COLLEGES.length}
              </span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs sm:text-sm font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
              >
                {t('resetFiltersButton')}
              </button>
            )}
          </div>
        </div>

        {/* Region Filter */}
        <div className="space-y-2 min-w-0">
          <span dir="auto" className="block text-sm font-medium text-neutral-700">
            {t('regionLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {REGION_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => updateFilter('region', option)}
                aria-pressed={filters.region === option}
                className={pillClass(filters.region === option)}
              >
                {getRegionLabel(option)}
              </button>
            ))}
          </div>
        </div>

        {/* Control & Size Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('controlLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {CONTROL_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => updateFilter('control', option)}
                  aria-pressed={filters.control === option}
                  className={pillClass(filters.control === option)}
                >
                  {getControlLabel(option)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700">
              {t('sizeLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {SIZE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => updateFilter('size', option)}
                  aria-pressed={filters.size === option}
                  className={pillClass(filters.size === option)}
                >
                  {getSizeLabel(option)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Conference Select & Draw Count */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start min-w-0">
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="college-conference-select"
              dir="auto"
              className="block text-sm font-medium text-neutral-700"
            >
              {t('conferenceLabel')}
            </label>
            <select
              id="college-conference-select"
              value={filters.conference}
              onChange={(event) =>
                updateFilter('conference', event.target.value as 'all' | CollegeConference)
              }
              className="w-full max-w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            >
              {CONFERENCE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {getConferenceLabel(option)}
                </option>
              ))}
            </select>
          </div>

          <NumberStepper
            label={t('drawCountLabel')}
            value={drawCount}
            onChange={setDrawCount}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('drawCountHint')}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-neutral-100">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={matchingPool.length === 0}
            className="btn btn-primary px-5 py-2.5 text-sm sm:text-base disabled:opacity-50"
          >
            {drawCount === 1
              ? t('generateSingleButton')
              : t('generateBatchButton', { count: drawCount })}
          </button>

          {lockedIds.length > 0 && (
            <button
              type="button"
              onClick={handleUnlockAll}
              className="btn btn-secondary px-4 py-2 text-sm"
            >
              {t('unlockAllButton', { count: lockedIds.length })}
            </button>
          )}

          {results.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary px-4 py-2 text-sm"
            >
              {t('clearButton')}
            </button>
          )}
        </div>

        {/* Live Status Banner */}
        <div aria-live="polite" className="min-h-[1.25rem]">
          {matchingPool.length === 0 ? (
            <p dir="auto" className="text-sm font-medium text-rose-600 break-words">
              {t('errorEmptyPool')}
            </p>
          ) : (
            statusMessage && (
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {statusMessage}
              </p>
            )
          )}
        </div>
      </div>

      {/* Results Section */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900 break-words">
              {t('resultsHeading')}
            </h2>
            {results.length > 0 && (
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                {t('resultsSubheading', {
                  count: results.length,
                  locked: lockedIds.length,
                })}
              </p>
            )}
          </div>

          {results.length > 0 && (
            <ResultToolbar
              getText={getPlainText}
              getCsv={getCsvText}
              fileName="random_colleges"
              labels={{
                copy: t('copyButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          )}
        </div>

        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center">
            <p dir="auto" className="text-sm sm:text-base text-neutral-600 break-words">
              {t('emptyState')}
            </p>
          </div>
        ) : (
          <div
            aria-live="polite"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0"
          >
            {results.map((college, index) => {
              const isLocked = lockedSet.has(college.id);
              return (
                <article
                  key={college.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 min-w-0 transition-colors ${
                    isLocked
                      ? 'border-primary-400 bg-primary-50/40 shadow-sm'
                      : 'border-neutral-200 bg-neutral-50/40'
                  }`}
                >
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-flex h-6 min-w-[1.5rem] shrink-0 items-center justify-center rounded-md bg-primary-100 px-1.5 text-xs font-bold text-primary-800 tabular-nums"
                      >
                        #{index + 1}
                      </span>
                      <div className="flex flex-wrap justify-end gap-1.5 min-w-0">
                        <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-700">
                          {getControlLabel(college.control)}
                        </span>
                        <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-700">
                          {getConferenceLabel(college.conference)}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h3
                        dir="auto"
                        className="text-base font-bold text-neutral-900 leading-snug break-words"
                      >
                        {college.name}
                      </h3>
                      <p dir="auto" className="mt-0.5 text-xs sm:text-sm text-neutral-600 break-words">
                        {college.city}, {college.stateOrCountry} · {getRegionLabel(college.region)}
                      </p>
                    </div>

                    <dl className="grid grid-cols-2 gap-2 pt-1 text-xs min-w-0">
                      <div className="rounded-lg bg-white border border-neutral-100 p-2 min-w-0">
                        <dt dir="auto" className="text-neutral-500">
                          {t('cardFoundedLabel')}
                        </dt>
                        <dd dir="ltr" className="mt-0.5 font-semibold text-neutral-900 tabular-nums">
                          {college.founded}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white border border-neutral-100 p-2 min-w-0">
                        <dt dir="auto" className="text-neutral-500">
                          {t('cardSizeLabel')}
                        </dt>
                        <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                          {getSizeLabel(college.size)}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white border border-neutral-100 p-2 min-w-0 col-span-2">
                        <dt dir="auto" className="text-neutral-500">
                          {t('cardSpecialtyLabel')}
                        </dt>
                        <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                          {getSpecialtyLabel(college.specialty)}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span
                        dir="auto"
                        className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-900 break-words"
                      >
                        {t('mascotPrefix')}: {college.mascot}
                      </span>
                    </div>
                  </div>

                  {/* Card Actions: Lock & Reroll */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200/70">
                    <button
                      type="button"
                      onClick={() => toggleLock(college.id)}
                      aria-pressed={isLocked}
                      className={`flex-1 min-w-[5.5rem] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isLocked
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {isLocked ? t('lockedLabel') : t('lockButton')}
                    </button>
                    <button
                      type="button"
                      onClick={() => rerollCard(index)}
                      className="flex-1 min-w-[5.5rem] rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50/70 transition-colors"
                    >
                      {t('rerollButton')}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <div className="card p-4 sm:p-6 bg-white space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('historyHeading')}
            </h2>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs sm:text-sm font-medium text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
            >
              {t('clearHistoryButton')}
            </button>
          </div>
          <ul className="divide-y divide-neutral-100">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 min-w-0"
              >
                <div className="min-w-0 flex-1">
                  <span dir="ltr" className="text-xs font-semibold text-primary-700 tabular-nums me-2">
                    #{entry.id}
                  </span>
                  <span dir="auto" className="text-xs sm:text-sm text-neutral-700 break-words">
                    {entry.colleges.map((c) => c.name).join(' · ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => restoreHistory(entry)}
                  className="shrink-0 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50"
                >
                  {t('restoreButton')}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
