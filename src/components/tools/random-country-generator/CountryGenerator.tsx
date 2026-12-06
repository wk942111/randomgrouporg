'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  CONTINENTS,
  CONTINENT_COUNTS,
  COUNTRIES,
  createCountryNamer,
  filterCountries,
  flagEmoji,
  type Continent,
  type Country,
} from '@/utils/countries';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 700;
const ROLL_TICK_MS = 70;

interface HistoryEntry {
  id: number;
  countries: Country[];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function CountryGenerator() {
  const t = useTranslations('tools.countryGenerator.ui');
  const locale = useLocale();
  const nameOf = useMemo(() => createCountryNamer(locale), [locale]);

  const [selected, setSelected] = useState<Continent[]>([...CONTINENTS]);
  const [count, setCount] = useState(1);
  const [result, setResult] = useState<Country[] | null>(null);
  const [preview, setPreview] = useState<Country[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const historyIdRef = useRef(0);

  const pool = useMemo(() => filterCountries(selected), [selected]);
  const isRolling = preview !== null;
  const shown = preview ?? result;

  const stopTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current = {};
  };

  useEffect(() => stopTimers, []);

  const continentLabel = (continent: Continent) => t(`continents.${continent}`);

  const toggleContinent = (continent: Continent) => {
    setError(null);
    setSelected((current) =>
      current.includes(continent)
        ? current.filter((item) => item !== continent)
        : CONTINENTS.filter((item) => item === continent || current.includes(item))
    );
  };

  const selectAll = () => {
    setError(null);
    setSelected([...CONTINENTS]);
  };

  const finish = (picked: Country[]) => {
    stopTimers();
    setPreview(null);
    setResult(picked);
    historyIdRef.current += 1;
    const entry = { id: historyIdRef.current, countries: picked };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const handleGenerate = () => {
    if (isRolling) return;
    if (pool.length === 0) {
      setError(t('errorNoContinent'));
      return;
    }
    if (count > pool.length) {
      setError(t('errorTooMany', { available: pool.length }));
      return;
    }
    setError(null);

    // 不重复：洗牌后取前 count 个
    const picked = shuffle(pool).slice(0, count);
    if (prefersReducedMotion()) {
      finish(picked);
      return;
    }

    const randomPreview = () =>
      Array.from({ length: picked.length }, () => pool[randomInt(pool.length)]);
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(() => setPreview(randomPreview()), ROLL_TICK_MS);
    timersRef.current.timeout = window.setTimeout(() => finish(picked), ROLL_DURATION_MS);
  };

  const handleClear = () => {
    stopTimers();
    setPreview(null);
    setResult(null);
    setError(null);
  };

  const describe = (country: Country) =>
    `${flagEmoji(country.code)} ${nameOf(country.code)} (${continentLabel(country.continent)})`;

  const toPlainText = (): string => {
    if (!result) return '';
    if (result.length === 1) return describe(result[0]);
    return result.map((country, index) => `${index + 1}. ${describe(country)}`).join('\n');
  };

  const toCsv = (): string => {
    if (!result) return '';
    const header = [t('csvCode'), t('csvName'), t('csvContinent')].map(csvCell).join(',');
    const rows = result.map((country) =>
      [country.code, nameOf(country.code), continentLabel(country.continent)].map(csvCell).join(',')
    );
    return [header, ...rows].join('\n');
  };

  const allSelected = selected.length === CONTINENTS.length;
  const isSingle = shown?.length === 1;
  const cardMotion = `transition duration-300 motion-reduce:transition-none ${
    isRolling ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
  }`;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('continentsLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={allSelected}
                onClick={selectAll}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                  allSelected
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t('allContinents')}
              </button>
              {CONTINENTS.map((continent) => {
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
                    <span className="text-xs opacity-70">({CONTINENT_COUNTS[continent]})</span>
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-neutral-500">
              {t('availableCount', { count: pool.length, total: COUNTRIES.length })}
            </p>
          </fieldset>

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
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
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

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !isRolling && (
              <ResultToolbar
                getText={toPlainText}
                getCsv={toCsv}
                fileName="random_countries"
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
                    className={`w-full max-w-sm bg-white rounded-xl shadow-sm p-8 text-center ${cardMotion}`}
                  >
                    <div className="text-8xl leading-none mb-4" aria-hidden="true">
                      {flagEmoji(shown[0].code)}
                    </div>
                    <p className="text-3xl font-semibold text-neutral-900 break-words">
                      {nameOf(shown[0].code)}
                    </p>
                    <p className="mt-3 inline-block rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700">
                      {continentLabel(shown[0].continent)}
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {shown.map((country, index) => (
                    <li
                      key={isRolling ? index : `${index}-${country.code}`}
                      className={`bg-white rounded-lg p-4 shadow-sm flex items-center gap-3 min-w-0 ${cardMotion}`}
                    >
                      <span className="text-4xl leading-none shrink-0" aria-hidden="true">
                        {flagEmoji(country.code)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-400">#{index + 1}</p>
                        <p className="font-medium text-neutral-900 break-words">{nameOf(country.code)}</p>
                        <p className="text-xs font-medium text-primary-600">
                          {continentLabel(country.continent)}
                        </p>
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
                  <li key={entry.id} className="px-3 py-2 text-sm text-neutral-700 break-words">
                    {entry.countries
                      .map((country) => `${flagEmoji(country.code)} ${nameOf(country.code)}`)
                      .join(', ')}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
