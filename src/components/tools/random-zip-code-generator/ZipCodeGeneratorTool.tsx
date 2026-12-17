'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  US_STATES_LIST,
  US_ZIP_RECORDS,
  generateZipBatch,
  formatZipsAsCsv,
  formatZipsAsJson,
  formatZipsAsTxt,
  type GeneratedZipItem,
  type USRegion,
  type USTimezone,
  type ZipFormat,
} from '@/utils/usZipData';

const QUICK_COUNTS = [1, 5, 10, 25, 50] as const;
const REGIONS: ReadonlyArray<USRegion> = ['northeast', 'midwest', 'south', 'west'];
const TIMEZONES: ReadonlyArray<USTimezone> = [
  'eastern',
  'central',
  'mountain',
  'pacific',
  'alaska',
  'hawaii',
];

const INITIAL_DEFAULTS: ReadonlyArray<GeneratedZipItem> = [
  { ...US_ZIP_RECORDS[158], formatted: US_ZIP_RECORDS[158].zip, plus4: null },
  { ...US_ZIP_RECORDS[20], formatted: US_ZIP_RECORDS[20].zip, plus4: null },
  { ...US_ZIP_RECORDS[65], formatted: US_ZIP_RECORDS[65].zip, plus4: null },
  { ...US_ZIP_RECORDS[215], formatted: US_ZIP_RECORDS[215].zip, plus4: null },
  { ...US_ZIP_RECORDS[45], formatted: US_ZIP_RECORDS[45].zip, plus4: null },
];

export function ZipCodeGeneratorTool() {
  const t = useTranslations('tools.randomZipCodeGenerator.ui');

  const [format, setFormat] = useState<ZipFormat>('zip5');
  const [count, setCount] = useState<number>(5);
  const [region, setRegion] = useState<USRegion | 'all'>('all');
  const [timezone, setTimezone] = useState<USTimezone | 'all'>('all');
  const [stateCode, setStateCode] = useState<string>('all');

  const [results, setResults] = useState<GeneratedZipItem[]>(() => [...INITIAL_DEFAULTS]);
  const [poolSize, setPoolSize] = useState<number>(US_ZIP_RECORDS.length);
  const [capped, setCapped] = useState<boolean>(false);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const runGenerate = useCallback(
    (next?: {
      format?: ZipFormat;
      count?: number;
      region?: USRegion | 'all';
      timezone?: USTimezone | 'all';
      stateCode?: string;
    }) => {
      const batch = generateZipBatch({
        format: next?.format ?? format,
        count: next?.count ?? count,
        region: next?.region ?? region,
        timezone: next?.timezone ?? timezone,
        stateCode: next?.stateCode ?? stateCode,
      });
      setResults(batch.items);
      setPoolSize(batch.poolSize);
      setCapped(batch.capped);
      setCopiedAll(false);
      setCopiedKey(null);
    },
    [format, count, region, timezone, stateCode],
  );

  useEffect(() => {
    runGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredStates = useMemo(() => {
    return US_STATES_LIST.filter((st) => {
      if (region !== 'all' && st.region !== region) return false;
      if (timezone !== 'all') {
        const hasMatch = US_ZIP_RECORDS.some(
          (rec) => rec.stateCode === st.code && rec.timezone === timezone,
        );
        if (!hasMatch) return false;
      }
      return true;
    });
  }, [region, timezone]);

  const handleFormatChange = (nextFormat: ZipFormat) => {
    setFormat(nextFormat);
    runGenerate({ format: nextFormat });
  };

  const handleCountChange = (value: number) => {
    const clamped = Math.max(1, Math.min(50, Math.floor(value) || 1));
    setCount(clamped);
    runGenerate({ count: clamped });
  };

  const handleRegionChange = (nextRegion: USRegion | 'all') => {
    const nextState =
      stateCode !== 'all' &&
      nextRegion !== 'all' &&
      US_STATES_LIST.find((s) => s.code === stateCode)?.region !== nextRegion
        ? 'all'
        : stateCode;
    setRegion(nextRegion);
    setStateCode(nextState);
    runGenerate({ region: nextRegion, stateCode: nextState });
  };

  const handleTimezoneChange = (nextTimezone: USTimezone | 'all') => {
    const nextState =
      stateCode !== 'all' &&
      nextTimezone !== 'all' &&
      !US_ZIP_RECORDS.some((r) => r.stateCode === stateCode && r.timezone === nextTimezone)
        ? 'all'
        : stateCode;
    setTimezone(nextTimezone);
    setStateCode(nextState);
    runGenerate({ timezone: nextTimezone, stateCode: nextState });
  };

  const handleStateChange = (nextState: string) => {
    setStateCode(nextState);
    runGenerate({ stateCode: nextState });
  };

  const handleResetFilters = () => {
    setRegion('all');
    setTimezone('all');
    setStateCode('all');
    runGenerate({ region: 'all', timezone: 'all', stateCode: 'all' });
  };

  const copyText = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyAll = async () => {
    if (results.length === 0) return;
    const ok = await copyText(formatZipsAsTxt(results));
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const handleCopySingle = async (item: GeneratedZipItem) => {
    const ok = await copyText(item.formatted);
    if (ok) {
      setCopiedKey(item.formatted);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  const handleExport = (kind: 'csv' | 'json' | 'txt') => {
    if (results.length === 0) return;
    const content =
      kind === 'csv'
        ? formatZipsAsCsv(results)
        : kind === 'json'
          ? formatZipsAsJson(results)
          : formatZipsAsTxt(results);
    const mime =
      kind === 'csv'
        ? 'text/csv;charset=utf-8'
        : kind === 'json'
          ? 'application/json;charset=utf-8'
          : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `us-zip-codes-${format}.${kind}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilter = region !== 'all' || timezone !== 'all' || stateCode !== 'all';

  return (
    <div className="space-y-6 min-w-0">
      {/* 控制面板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* 第一行：格式切换 + 数量选择 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('formatLabel')}
            </span>
            <div
              role="group"
              aria-label={t('formatLabel')}
              className="grid grid-cols-2 gap-2 rounded-xl bg-neutral-100 p-1"
            >
              <button
                type="button"
                onClick={() => handleFormatChange('zip5')}
                aria-pressed={format === 'zip5'}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors break-words ${
                  format === 'zip5'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('formatZip5')}
              </button>
              <button
                type="button"
                onClick={() => handleFormatChange('zip9')}
                aria-pressed={format === 'zip9'}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors break-words ${
                  format === 'zip9'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('formatZip9')}
              </button>
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <label
              htmlFor="zip-count-input"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800"
            >
              {t('countLabel')}
            </label>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <input
                id="zip-count-input"
                type="number"
                min={1}
                max={50}
                value={count}
                dir="ltr"
                onChange={(e) => handleCountChange(Number(e.target.value))}
                className="w-20 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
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
          </div>
        </div>

        {/* 第二行：大区 / 时区 / 州三维筛选 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="zip-region-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('regionLabel')}
            </label>
            <select
              id="zip-region-select"
              value={region}
              onChange={(e) => handleRegionChange(e.target.value as USRegion | 'all')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{t('allRegions')}</option>
              {REGIONS.map((item) => (
                <option key={item} value={item}>
                  {t(`regions.${item}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="zip-timezone-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('timezoneLabel')}
            </label>
            <select
              id="zip-timezone-select"
              value={timezone}
              onChange={(e) => handleTimezoneChange(e.target.value as USTimezone | 'all')}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{t('allTimezones')}</option>
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {t(`timezones.${tz}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 min-w-0">
            <label
              htmlFor="zip-state-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-700"
            >
              {t('stateLabel')}
            </label>
            <select
              id="zip-state-select"
              value={stateCode}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{t('allStates')}</option>
              {filteredStates.map((st) => (
                <option key={st.code} value={st.code}>
                  {st.code} — {st.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 主操作按钮 */}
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

      {/* 结果展示区 */}
      <div
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-4 min-w-0"
      >
        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center space-y-3">
            <p dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('noMatchTitle')}
            </p>
            <p dir="auto" className="text-sm text-neutral-600 break-words max-w-md mx-auto">
              {t('noMatchBody')}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-primary px-4 py-2 text-sm font-semibold"
            >
              {t('resetFilters')}
            </button>
          </div>
        ) : (
          <>
            {/* 结果顶栏：统计 + 复制 + CSV/JSON/TXT 导出 */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
              <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
                {t('resultSummary', { shown: results.length, pool: poolSize })}
              </p>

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
                  onClick={() => handleExport('txt')}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  {t('exportTxt')}
                </button>
              </div>
            </div>

            {capped && (
              <p
                dir="auto"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 break-words"
              >
                {t('noteCapped', { shown: results.length })}
              </p>
            )}

            {/* 邮编卡片网格 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
              {results.map((item) => {
                const isCopied = copiedKey === item.formatted;
                return (
                  <div
                    key={item.formatted}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 hover:border-primary-300 transition-colors flex flex-col justify-between gap-2.5 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="text-lg sm:text-xl font-bold font-mono tracking-tight text-neutral-900 tabular-nums break-all"
                      >
                        {item.formatted}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopySingle(item)}
                        className="shrink-0 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
                      >
                        <span dir="auto">{isCopied ? t('copiedItem') : t('copyItem')}</span>
                      </button>
                    </div>

                    <div className="text-sm font-medium text-neutral-800 break-words">
                      <span dir="ltr">
                        {item.city}, {item.stateCode}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="rounded-md bg-primary-50 border border-primary-100 px-2 py-0.5 font-medium text-primary-800">
                        <span dir="auto">{t('prefixLabel', { prefix: item.prefix })}</span>
                      </span>
                      <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-600">
                        <span dir="auto">{t(`timezones.${item.timezone}`)}</span>
                      </span>
                      <span className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-neutral-600">
                        <span dir="auto">{t(`regions.${item.region}`)}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
