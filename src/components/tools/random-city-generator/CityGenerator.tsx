'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import { createCountryNamer, flagEmoji } from '@/utils/countries';
import {
  CITIES,
  CITY_COUNTS_BY_CONTINENT,
  DISPLAY_CONTINENTS,
  filterCities,
  type City,
  type CityNameMap,
  type CityTag,
  type Continent,
} from './cities';

const MIN_COUNT = 1;
const MAX_COUNT = 20;
const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 650;
const ROLL_TICK_MS = 65;

interface HistoryEntry {
  id: number;
  cities: City[];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function CityGenerator() {
  const t = useTranslations('tools.cityGenerator.ui');
  const locale = useLocale();
  const capitalsOnlyId = useId();
  const excludeDrawnId = useId();

  const cityNames = t.raw('cities') as CityNameMap;
  const countryNameOf = useMemo(() => createCountryNamer(locale), [locale]);

  const [selected, setSelected] = useState<Continent[]>([...DISPLAY_CONTINENTS]);
  const [capitalsOnly, setCapitalsOnly] = useState(false);
  const [count, setCount] = useState(1);
  const [excludeDrawn, setExcludeDrawn] = useState(false);

  const [result, setResult] = useState<City[] | null>(null);
  const [preview, setPreview] = useState<City[] | null>(null);
  const [drawnIds, setDrawnIds] = useState<ReadonlySet<string>>(() => new Set<string>());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const historyIdRef = useRef(0);

  const pool = useMemo(
    () => filterCities(selected, capitalsOnly),
    [selected, capitalsOnly]
  );

  const available = useMemo(
    () => (excludeDrawn ? pool.filter((city) => !drawnIds.has(city.id)) : pool),
    [pool, excludeDrawn, drawnIds]
  );

  const isRolling = preview !== null;
  const shown = preview ?? result;

  const stopTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current = {};
  };

  useEffect(() => stopTimers, []);

  const cityNameOf = (city: City) => cityNames[city.id] ?? city.english;
  const continentLabel = (continent: Continent) => t(`continents.${continent}`);
  const tagLabel = (tag: CityTag) => t(`tags.${tag}`);

  const toggleContinent = (continent: Continent) => {
    setError(null);
    setSelected((current) =>
      current.includes(continent)
        ? current.filter((item) => item !== continent)
        : DISPLAY_CONTINENTS.filter((item) => item === continent || current.includes(item))
    );
  };

  const selectAllContinents = () => {
    setError(null);
    setSelected([...DISPLAY_CONTINENTS]);
  };

  const finish = (picked: City[]) => {
    stopTimers();
    setPreview(null);
    setResult(picked);
    if (excludeDrawn) {
      setDrawnIds((prev) => {
        const next = new Set(prev);
        picked.forEach((city) => next.add(city.id));
        return next;
      });
    }
    historyIdRef.current += 1;
    const entry = { id: historyIdRef.current, cities: picked };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const handleGenerate = () => {
    if (isRolling) return;
    if (selected.length === 0) {
      setError(t('errorNoContinent'));
      return;
    }
    if (available.length === 0) {
      setError(t('errorPoolExhausted'));
      return;
    }
    if (count > available.length) {
      setError(t('errorTooMany', { available: available.length }));
      return;
    }
    setError(null);

    // 不重复抽取：Fisher–Yates 洗牌后取前 count 个
    const picked = shuffle(available).slice(0, count);
    if (prefersReducedMotion()) {
      finish(picked);
      return;
    }

    const randomPreview = () =>
      Array.from({ length: picked.length }, () => available[randomInt(available.length)]);
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(
      () => setPreview(randomPreview()),
      ROLL_TICK_MS
    );
    timersRef.current.timeout = window.setTimeout(() => finish(picked), ROLL_DURATION_MS);
  };

  const handleClear = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setError(null);
  };

  const handleResetDrawn = () => {
    setDrawnIds(new Set());
    setError(null);
  };

  const describeCity = (city: City) => {
    const flag = flagEmoji(city.countryCode);
    const name = cityNameOf(city);
    const country = countryNameOf(city.countryCode);
    const capitalSuffix = city.isCapital ? ` · ${t('capitalBadge')}` : '';
    const tags = city.tags.map(tagLabel).join(', ');
    return `${flag} ${name}, ${country} (${continentLabel(city.continent)}${capitalSuffix}) — ${tags}`;
  };

  const toPlainText = (): string => {
    if (!result) return '';
    if (result.length === 1) return describeCity(result[0]);
    return result.map((city, index) => `${index + 1}. ${describeCity(city)}`).join('\n');
  };

  const toCsv = (): string => {
    if (!result) return '';
    const header = [
      t('csvCity'),
      t('csvEnglish'),
      t('csvCountry'),
      t('csvContinent'),
      t('csvCapital'),
      t('csvTags'),
    ]
      .map(csvCell)
      .join(',');
    const rows = result.map((city) =>
      [
        cityNameOf(city),
        city.english,
        countryNameOf(city.countryCode),
        continentLabel(city.continent),
        city.isCapital ? t('yes') : t('no'),
        city.tags.map(tagLabel).join(' / '),
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const allSelected = selected.length === DISPLAY_CONTINENTS.length;
  const isSingle = shown?.length === 1;
  const cardMotion = `transition duration-300 motion-reduce:transition-none ${
    isRolling ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
  }`;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('continentsLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={allSelected}
                onClick={selectAllContinents}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                  allSelected
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t('allContinents')}
              </button>
              {DISPLAY_CONTINENTS.map((continent) => {
                const isActive = selected.includes(continent);
                return (
                  <button
                    key={continent}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleContinent(continent)}
                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:border-primary-300'
                    }`}
                  >
                    {continentLabel(continent)}{' '}
                    <span className="text-xs opacity-70">
                      ({CITY_COUNTS_BY_CONTINENT[continent]})
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <input
                id={capitalsOnlyId}
                type="checkbox"
                checked={capitalsOnly}
                onChange={(event) => {
                  setCapitalsOnly(event.target.checked);
                  setError(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <label htmlFor={capitalsOnlyId} className="text-sm font-medium text-neutral-700">
                {t('capitalsOnlyLabel')}
              </label>
            </div>

            <div className="flex items-start gap-3">
              <input
                id={excludeDrawnId}
                type="checkbox"
                checked={excludeDrawn}
                onChange={(event) => {
                  setExcludeDrawn(event.target.checked);
                  setError(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <label htmlFor={excludeDrawnId} className="text-sm font-medium text-neutral-700">
                {t('excludeDrawnLabel')}
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-500">
              <span>
                {t('availableCount', { count: available.length, total: CITIES.length })}
              </span>
              {excludeDrawn && drawnIds.size > 0 && (
                <button
                  type="button"
                  onClick={handleResetDrawn}
                  className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('resetDrawnButton')}
                </button>
              )}
            </div>
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={(next) => {
              setCount(next);
              setError(null);
            }}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {result ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果区 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !isRolling && (
              <ResultToolbar
                getText={toPlainText}
                getCsv={toCsv}
                fileName="random_cities"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[300px] bg-neutral-50 rounded-lg p-4"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shown ? (
              isSingle ? (
                <div className="h-full min-h-[268px] flex items-center justify-center">
                  <div
                    className={`w-full max-w-md bg-white rounded-xl shadow-sm p-6 sm:p-8 text-center ${cardMotion}`}
                  >
                    <div className="text-6xl leading-none mb-3" aria-hidden="true">
                      {flagEmoji(shown[0].countryCode)}
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold text-neutral-900 break-words">
                      {cityNameOf(shown[0])}
                    </p>
                    {cityNameOf(shown[0]) !== shown[0].english && (
                      <p lang="en" className="mt-1 text-sm text-neutral-500 break-words">
                        {shown[0].english}
                      </p>
                    )}
                    <p className="mt-2 text-base font-medium text-neutral-700 break-words">
                      {countryNameOf(shown[0].countryCode)}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
                        {continentLabel(shown[0].continent)}
                      </span>
                      {shown[0].isCapital && (
                        <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-800">
                          ★ {t('capitalBadge')}
                        </span>
                      )}
                      {shown[0].tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-block rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600"
                        >
                          {tagLabel(tag)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <ol className="grid gap-3 sm:grid-cols-2">
                  {shown.map((city, index) => (
                    <li
                      key={isRolling ? index : `${index}-${city.id}`}
                      className={`bg-white rounded-lg p-4 shadow-sm flex items-start gap-3 min-w-0 ${cardMotion}`}
                    >
                      <span className="text-3xl leading-none shrink-0 mt-0.5" aria-hidden="true">
                        {flagEmoji(city.countryCode)}
                      </span>
                      <div className="min-w-0 flex-1 text-start">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-neutral-400 tabular-nums">
                            #{index + 1}
                          </span>
                          {city.isCapital && (
                            <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                              {t('capitalBadge')}
                            </span>
                          )}
                        </div>
                        <p className="font-semibold text-neutral-900 break-words mt-0.5">
                          {cityNameOf(city)}
                        </p>
                        {cityNameOf(city) !== city.english && (
                          <p lang="en" className="text-xs text-neutral-400 break-words">
                            {city.english}
                          </p>
                        )}
                        <p className="text-sm text-neutral-600 break-words">
                          {countryNameOf(city.countryCode)}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-700">
                            {continentLabel(city.continent)}
                          </span>
                          {city.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600"
                            >
                              {tagLabel(tag)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400 px-4">
                {t('empty')}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>
            {history.length > 0 ? (
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="px-3 py-2 text-sm text-neutral-700 break-words text-start"
                  >
                    {entry.cities
                      .map((city) => `${flagEmoji(city.countryCode)} ${cityNameOf(city)}`)
                      .join(', ')}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">
                {t('historyEmpty', { max: HISTORY_SIZE })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
