'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ALL_UK_FORMATS,
  INITIAL_UK_POSTCODES,
  UK_POSTCODE_AREAS,
  formatUkPostcodesCsv,
  formatUkPostcodesJson,
  formatUkPostcodesSql,
  formatUkPostcodesTxt,
  generateUkPostcodes,
  validateUkPostcode,
  type GeneratedUkPostcode,
  type UkGenerationMode,
  type UkNation,
  type UkPostcodeFormat,
} from '@/utils/ukPostcode';

const QUICK_COUNTS = [1, 5, 10, 50, 100, 500] as const;
const NATIONS: readonly UkNation[] = ['england', 'scotland', 'wales', 'northernIreland'];
const VALIDATOR_SAMPLES = ['SW1A 1AA', 'M1 1AE', 'W1A 0AX', 'Q1 1AA', 'EC1A 1CI'] as const;
const DEFAULT_VISIBLE_LIMIT = 30;

export function UkPostcodeGenerator() {
  const t = useTranslations('tools.randomUkPostcode.ui');

  const [mode, setMode] = useState<UkGenerationMode>('realAreas');
  const [nation, setNation] = useState<UkNation | 'all'>('all');
  const [areaPrefix, setAreaPrefix] = useState<string>('all');
  const [format, setFormat] = useState<UkPostcodeFormat | 'all'>('all');
  const [count, setCount] = useState<number>(10);
  const [includeSpace, setIncludeSpace] = useState<boolean>(true);

  const [results, setResults] = useState<GeneratedUkPostcode[]>(() => [...INITIAL_UK_POSTCODES]);
  const [showAllRows, setShowAllRows] = useState<boolean>(false);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [validatorInput, setValidatorInput] = useState<string>('SW1A 2AA');

  const filteredAreas = useMemo(() => {
    return UK_POSTCODE_AREAS.filter((area) => nation === 'all' || area.nation === nation);
  }, [nation]);

  const runGenerate = useCallback(
    (overrides?: {
      mode?: UkGenerationMode;
      nation?: UkNation | 'all';
      areaPrefix?: string;
      format?: UkPostcodeFormat | 'all';
      count?: number;
      includeSpace?: boolean;
    }) => {
      const next = generateUkPostcodes({
        mode: overrides?.mode ?? mode,
        nation: overrides?.nation ?? nation,
        areaPrefix: overrides?.areaPrefix ?? areaPrefix,
        format: overrides?.format ?? format,
        count: overrides?.count ?? count,
        includeSpace: overrides?.includeSpace ?? includeSpace,
      });
      setResults(next);
      setShowAllRows(false);
      setCopiedAll(false);
      setCopiedCode(null);
    },
    [mode, nation, areaPrefix, format, count, includeSpace],
  );

  useEffect(() => {
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleModeChange = (nextMode: UkGenerationMode) => {
    setMode(nextMode);
    runGenerate({ mode: nextMode });
  };

  const handleNationChange = (nextNation: UkNation | 'all') => {
    const stillValidArea =
      areaPrefix === 'all' ||
      UK_POSTCODE_AREAS.some(
        (area) => area.prefix === areaPrefix && (nextNation === 'all' || area.nation === nextNation),
      );
    const nextArea = stillValidArea ? areaPrefix : 'all';
    setNation(nextNation);
    setAreaPrefix(nextArea);
    runGenerate({ nation: nextNation, areaPrefix: nextArea });
  };

  const handleAreaChange = (nextArea: string) => {
    setAreaPrefix(nextArea);
    runGenerate({ areaPrefix: nextArea });
  };

  const handleFormatChange = (nextFormat: UkPostcodeFormat | 'all') => {
    setFormat(nextFormat);
    runGenerate({ format: nextFormat });
  };

  const handleCountChange = (raw: number) => {
    const clamped = Math.max(1, Math.min(500, Math.floor(raw) || 1));
    setCount(clamped);
    runGenerate({ count: clamped });
  };

  const handleSpaceChange = (nextSpace: boolean) => {
    setIncludeSpace(nextSpace);
    runGenerate({ includeSpace: nextSpace });
  };

  const handleResetFilters = () => {
    setNation('all');
    setAreaPrefix('all');
    setFormat('all');
    runGenerate({ nation: 'all', areaPrefix: 'all', format: 'all' });
  };

  const handleCopyAll = async () => {
    if (results.length === 0) return;
    const ok = await copyText(formatUkPostcodesTxt(results));
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const handleCopySingle = async (code: string) => {
    const ok = await copyText(code);
    if (ok) {
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1500);
    }
  };

  const handleExport = (kind: 'txt' | 'csv' | 'json' | 'sql') => {
    if (results.length === 0) return;
    const suffix = mode === 'synthetic' ? 'synthetic' : nation;
    if (kind === 'txt') {
      downloadText(`uk-postcodes-${suffix}.txt`, formatUkPostcodesTxt(results), 'text/plain');
    } else if (kind === 'csv') {
      downloadText(`uk-postcodes-${suffix}.csv`, formatUkPostcodesCsv(results), 'text/csv');
    } else if (kind === 'json') {
      downloadText(
        `uk-postcodes-${suffix}.json`,
        formatUkPostcodesJson(results),
        'application/json',
      );
    } else {
      downloadText(`uk-postcodes-${suffix}.sql`, formatUkPostcodesSql(results), 'text/plain');
    }
  };

  const validation = useMemo(() => validateUkPostcode(validatorInput), [validatorInput]);

  const reasonText = useMemo(() => {
    switch (validation.reasonCode) {
      case 'empty':
        return t('validatorReasonEmpty');
      case 'pass':
        return t('validatorReasonPass');
      case 'length':
        return t('validatorReasonLength');
      case 'firstChar':
        return t('validatorReasonFirstChar');
      case 'secondChar':
        return t('validatorReasonSecondChar');
      case 'thirdChar':
        return t('validatorReasonThirdChar');
      case 'fourthChar':
        return t('validatorReasonFourthChar');
      case 'inwardDigit':
        return t('validatorReasonInwardDigit');
      case 'inwardLetters':
        return t('validatorReasonInwardLetters');
      default:
        return t('validatorReasonStructure');
    }
  }, [validation.reasonCode, t]);

  const visibleResults = useMemo(() => {
    if (showAllRows || results.length <= DEFAULT_VISIBLE_LIMIT) return results;
    return results.slice(0, DEFAULT_VISIBLE_LIMIT);
  }, [results, showAllRows]);

  const hasActiveFilter = nation !== 'all' || areaPrefix !== 'all' || format !== 'all';

  return (
    <div className="space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* QA Privacy Banner */}
        <div className="rounded-xl border border-primary-100 bg-primary-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-primary-900 break-words">
          <p dir="auto">{t('qaBadge')}</p>
        </div>

        {/* Row 1: Generation Mode + Batch Size */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('modeLabel')}
            </span>
            <div
              role="group"
              aria-label={t('modeLabel')}
              className="grid grid-cols-2 gap-2 rounded-xl bg-neutral-100 p-1"
            >
              <button
                type="button"
                onClick={() => handleModeChange('realAreas')}
                aria-pressed={mode === 'realAreas'}
                className={`rounded-lg px-2.5 py-2 text-xs sm:text-sm font-semibold transition-colors break-words ${
                  mode === 'realAreas'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <span dir="auto">{t('modeRealAreas')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('synthetic')}
                aria-pressed={mode === 'synthetic'}
                className={`rounded-lg px-2.5 py-2 text-xs sm:text-sm font-semibold transition-colors break-words ${
                  mode === 'synthetic'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <span dir="auto">{t('modeSynthetic')}</span>
              </button>
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {mode === 'realAreas' ? t('modeRealAreasHint') : t('modeSyntheticHint')}
            </p>
          </div>

          <div className="space-y-2 min-w-0">
            <label
              htmlFor="uk-postcode-count"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800"
            >
              {t('countLabel')}
            </label>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <input
                id="uk-postcode-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                value={count}
                dir="ltr"
                onChange={(e) => handleCountChange(Number(e.target.value))}
                className="w-24 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_COUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    dir="ltr"
                    onClick={() => handleCountChange(preset)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                      count === preset
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <label className="inline-flex items-center gap-2 pt-1 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeSpace}
                onChange={(e) => handleSpaceChange(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('includeSpaceLabel')}</span>
            </label>
          </div>
        </div>

        {/* Row 2: Nation / Area / Format Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="uk-nation-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('nationLabel')}
            </label>
            <select
              id="uk-nation-select"
              value={nation}
              disabled={mode === 'synthetic'}
              onChange={(e) => handleNationChange(e.target.value as UkNation | 'all')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{t('allNations')}</option>
              {NATIONS.map((n) => (
                <option key={n} value={n}>
                  {t(`nations.${n}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="uk-area-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('areaLabel')}
            </label>
            <select
              id="uk-area-select"
              value={areaPrefix}
              disabled={mode === 'synthetic'}
              onChange={(e) => handleAreaChange(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{t('allAreas')}</option>
              {filteredAreas.map((area) => (
                <option key={area.prefix} value={area.prefix}>
                  {area.prefix} — {area.city}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="uk-format-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('formatLabel')}
            </label>
            <select
              id="uk-format-select"
              value={format}
              onChange={(e) => handleFormatChange(e.target.value as UkPostcodeFormat | 'all')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{t('allFormats')}</option>
              {ALL_UK_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => runGenerate()}
            className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span dir="auto">{t('generateButton')}</span>
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              <span dir="auto">{t('resetFilters')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Area */}
      <div aria-live="polite" className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center space-y-3">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('noMatchTitle')}
            </h2>
            <p dir="auto" className="text-sm text-neutral-600 break-words max-w-md mx-auto">
              {t('noMatchBody', { format: format === 'all' ? '' : format })}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleFormatChange('all')}
                className="btn-primary px-4 py-2 text-sm font-semibold"
              >
                <span dir="auto">{t('switchToAllFormats')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('synthetic')}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                <span dir="auto">{t('modeSynthetic')}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Top Bar: Heading + Summary + Copy & Export */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
              <div className="min-w-0">
                <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                  {t('resultsHeading')}
                </h2>
                <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                  {t('resultSummary', {
                    count: results.length,
                    mode: mode === 'realAreas' ? t('modeRealAreas') : t('modeSynthetic'),
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
                >
                  <span dir="auto">{copiedAll ? t('copiedAll') : t('copyAll')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('txt')}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportTxt')}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('csv')}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('json')}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportJson')}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('sql')}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportSql')}
                </button>
              </div>
            </div>

            {results.length > DEFAULT_VISIBLE_LIMIT && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
                <p dir="auto" className="break-words">
                  {t('showingPreviewHint', {
                    shown: visibleResults.length,
                    total: results.length,
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllRows((prev) => !prev)}
                  className="shrink-0 font-semibold text-primary-700 hover:underline"
                >
                  <span dir="auto">
                    {showAllRows
                      ? t('showLessButton', { shown: DEFAULT_VISIBLE_LIMIT })
                      : t('showAllButton', { total: results.length })}
                  </span>
                </button>
              </div>
            )}

            {/* Postcode Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
              {visibleResults.map((item) => {
                const isCopied = copiedCode === item.postcode;
                return (
                  <div
                    key={`${item.id}-${item.postcode}`}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 hover:border-primary-300 transition-colors flex flex-col justify-between gap-2.5 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setValidatorInput(item.postcode)}
                        className="text-start min-w-0"
                        title={t('validatorHeading')}
                      >
                        <span
                          dir="ltr"
                          className="inline-block text-lg sm:text-xl font-bold font-mono tracking-tight text-neutral-900 tabular-nums break-all hover:text-primary-700 transition-colors"
                        >
                          {item.postcode}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopySingle(item.postcode)}
                        className="shrink-0 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
                      >
                        <span dir="auto">{isCopied ? t('copiedItem') : t('copyItem')}</span>
                      </button>
                    </div>

                    <div className="text-xs sm:text-sm font-medium text-neutral-700 break-words">
                      {item.areaCity && item.nation ? (
                        <span dir="auto">
                          <span dir="ltr" className="font-semibold text-neutral-900">
                            {item.areaPrefix}
                          </span>{' '}
                          · {item.areaCity} ({t(`nations.${item.nation}`)})
                        </span>
                      ) : (
                        <span dir="auto">{t('syntheticAreaLabel')}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <code
                        dir="ltr"
                        className="rounded-md bg-primary-50 border border-primary-100 px-2 py-0.5 font-mono font-semibold text-primary-800"
                      >
                        {item.format}
                      </code>
                      <code
                        dir="ltr"
                        className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 font-mono text-neutral-600"
                      >
                        {item.outward} + {item.inward}
                      </code>
                      <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-medium text-emerald-700">
                        <span dir="auto">{t('validBadge')}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Instant BS 7666 Format Regex Validator */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="space-y-1 min-w-0">
          <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
            {t('validatorHeading')}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
            <span dir="auto">{t('validatorSamplesLabel')}</span>
            {VALIDATOR_SAMPLES.map((sample) => (
              <button
                key={sample}
                type="button"
                dir="ltr"
                onClick={() => setValidatorInput(sample)}
                className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-xs text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 min-w-0">
          <input
            type="text"
            value={validatorInput}
            dir="ltr"
            onChange={(e) => setValidatorInput(e.target.value)}
            placeholder={t('validatorPlaceholder')}
            aria-label={t('validatorHeading')}
            className="flex-1 min-w-0 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-mono text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
          <button
            type="button"
            onClick={() => setValidatorInput((prev) => prev.trim().toUpperCase())}
            className="btn btn-secondary shrink-0 px-4 py-2 text-sm font-semibold"
          >
            <span dir="auto">{t('validatorButton')}</span>
          </button>
        </div>

        <div
          className={`rounded-xl border p-3.5 text-sm space-y-1.5 min-w-0 ${
            validation.strictValid
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
              : validation.looseValid
                ? 'border-amber-200 bg-amber-50/80 text-amber-900'
                : 'border-neutral-200 bg-neutral-50 text-neutral-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="font-semibold break-words">
              {validation.strictValid
                ? t('validatorStatusValid')
                : validation.looseValid
                  ? t('validatorStatusLooseOnly')
                  : t('validatorStatusInvalid')}
            </span>
            {validation.format && validation.outward && validation.inward && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span dir="ltr" className="rounded bg-white/80 px-2 py-0.5 border border-current/15">
                  {t('validatorDetailFormat', { format: validation.format })}
                </span>
                <span dir="ltr" className="rounded bg-white/80 px-2 py-0.5 border border-current/15">
                  {t('validatorDetailSplit', {
                    outward: validation.outward,
                    inward: validation.inward,
                  })}
                </span>
              </div>
            )}
          </div>
          <p dir="auto" className="text-xs sm:text-sm opacity-90 break-words">
            {reasonText}
          </p>
        </div>
      </div>
    </div>
  );
}
