'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_COUNT,
  MAX_DECIMALS,
  MIN_COUNT,
  MIN_DECIMALS,
  formatDecimal,
  generateDecimalSample,
  validateDecimalOptions,
  type DecimalDrawResult,
  type DecimalValidationError,
  type DistributionMode,
  type SortOrder,
} from '@/utils/decimalRandom';

interface DrawSnapshot extends DecimalDrawResult {
  requestedCount: number;
  min: number;
  max: number;
  mean: number;
  stdDev: number;
  useBounds: boolean;
  clampMin: number;
  clampMax: number;
}

function parseNumberInput(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
    return Number.NaN;
  }
  return Number(trimmed);
}

export function DecimalGenerator() {
  const t = useTranslations('tools.decimalGenerator.ui');

  const minInputId = useId();
  const maxInputId = useId();
  const meanInputId = useId();
  const stdDevInputId = useId();
  const boundsToggleId = useId();
  const clampMinId = useId();
  const clampMaxId = useId();
  const uniqueToggleId = useId();

  const [mode, setMode] = useState<DistributionMode>('uniform');
  const [minText, setMinText] = useState('0');
  const [maxText, setMaxText] = useState('1');
  const [meanText, setMeanText] = useState('0');
  const [stdDevText, setStdDevText] = useState('1');
  const [useBounds, setUseBounds] = useState(false);
  const [clampMinText, setClampMinText] = useState('-3');
  const [clampMaxText, setClampMaxText] = useState('3');
  const [decimals, setDecimals] = useState(2);
  const [count, setCount] = useState(10);
  const [sort, setSort] = useState<SortOrder>('none');
  const [uniqueOnly, setUniqueOnly] = useState(false);

  const [result, setResult] = useState<DrawSnapshot | null>(null);
  const [error, setError] = useState<DecimalValidationError | null>(null);

  const handleModeChange = (nextMode: DistributionMode) => {
    setMode(nextMode);
    setError(null);
  };

  const applyUniformPreset = (nextMin: string, nextMax: string) => {
    setMode('uniform');
    setMinText(nextMin);
    setMaxText(nextMax);
    setError(null);
  };

  const applyNormalPreset = (
    nextMean: string,
    nextStdDev: string,
    nextBounds?: [string, string]
  ) => {
    setMode('normal');
    setMeanText(nextMean);
    setStdDevText(nextStdDev);
    if (nextBounds) {
      setUseBounds(true);
      setClampMinText(nextBounds[0]);
      setClampMaxText(nextBounds[1]);
    } else {
      setUseBounds(false);
    }
    setError(null);
  };

  const handleGenerate = () => {
    const min = parseNumberInput(minText);
    const max = parseNumberInput(maxText);
    const mean = parseNumberInput(meanText);
    const stdDev = parseNumberInput(stdDevText);
    const clampMin = parseNumberInput(clampMinText);
    const clampMax = parseNumberInput(clampMaxText);

    const options = {
      mode,
      count,
      decimals,
      sort,
      allowDuplicates: !uniqueOnly,
      min,
      max,
      mean,
      stdDev,
      useBounds,
      clampMin,
      clampMax,
    };

    const validationError = validateDecimalOptions(options);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    const drawn = generateDecimalSample(options);
    setResult({
      ...drawn,
      requestedCount: count,
      min,
      max,
      mean,
      stdDev,
      useBounds,
      clampMin,
      clampMax,
    });
  };

  const handleClear = () => {
    setResult(null);
    setError(null);
  };

  const errorMessage = (() => {
    if (!error) return null;
    switch (error.code) {
      case 'invalidRange':
        return t('errorInvalidRange');
      case 'invalidCount':
        return t('errorInvalidCount', { max: MAX_COUNT });
      case 'invalidDecimals':
        return t('errorInvalidDecimals', { max: MAX_DECIMALS });
      case 'invalidMean':
        return t('errorInvalidMean');
      case 'invalidStdDev':
        return t('errorInvalidStdDev');
      case 'invalidClampRange':
        return t('errorInvalidClampRange');
      case 'notEnoughUnique':
        return t('errorNotEnoughUnique', { capacity: error.capacity.toLocaleString() });
    }
  })();

  const statDecimals = result ? Math.min(MAX_DECIMALS, Math.max(result.decimals, 2)) : 2;

  const getSummaryLine = (snapshot: DrawSnapshot): string => {
    if (snapshot.mode === 'uniform') {
      return t('summaryUniform', {
        count: snapshot.formatted.length,
        min: snapshot.min,
        max: snapshot.max,
        decimals: snapshot.decimals,
      });
    }
    if (snapshot.useBounds) {
      return t('summaryNormalBounded', {
        count: snapshot.formatted.length,
        mean: snapshot.mean,
        stdDev: snapshot.stdDev,
        min: snapshot.clampMin,
        max: snapshot.clampMax,
        decimals: snapshot.decimals,
      });
    }
    return t('summaryNormal', {
      count: snapshot.formatted.length,
      mean: snapshot.mean,
      stdDev: snapshot.stdDev,
      decimals: snapshot.decimals,
    });
  };

  const getPlainText = (): string => {
    if (!result) return '';
    const statsLines = [
      `${t('statMin')}: ${formatDecimal(result.stats.min, result.decimals)}`,
      `${t('statMax')}: ${formatDecimal(result.stats.max, result.decimals)}`,
      `${t('statMean')}: ${formatDecimal(result.stats.mean, statDecimals)}`,
      `${t('statMedian')}: ${formatDecimal(result.stats.median, statDecimals)}`,
      `${t('statStdDev')}: ${formatDecimal(result.stats.stdDev, statDecimals)}`,
    ];
    return [getSummaryLine(result), '', ...result.formatted, '', ...statsLines].join('\n');
  };

  const getCsvText = (): string => {
    if (!result) return '';
    const modeLabel = result.mode === 'uniform' ? t('modeUniform') : t('modeNormal');
    const header = [t('csvIndex'), t('csvValue'), t('csvDistribution')].map(csvCell).join(',');
    const rows = result.formatted.map((val, idx) =>
      [String(idx + 1), val, modeLabel].map(csvCell).join(',')
    );
    const statHeader = ['', [t('csvStatMetric'), t('csvStatValue')].map(csvCell).join(',')];
    const statRows = [
      [t('statMin'), formatDecimal(result.stats.min, result.decimals)],
      [t('statMax'), formatDecimal(result.stats.max, result.decimals)],
      [t('statMean'), formatDecimal(result.stats.mean, statDecimals)],
      [t('statMedian'), formatDecimal(result.stats.median, statDecimals)],
      [t('statStdDev'), formatDecimal(result.stats.stdDev, statDecimals)],
    ].map((pair) => pair.map(csvCell).join(','));

    return [header, ...rows, ...statHeader, ...statRows].join('\n');
  };

  const presetButtonClass =
    'rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧参数设置 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          <div className="space-y-2 min-w-0">
            <OptionToggle<DistributionMode>
              label={t('modeLabel')}
              value={mode}
              onChange={handleModeChange}
              options={[
                { value: 'uniform', label: t('modeUniform') },
                { value: 'normal', label: t('modeNormal') },
              ]}
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {mode === 'uniform' ? t('modeUniformHint') : t('modeNormalHint')}
            </p>
          </div>

          {mode === 'uniform' ? (
            <div className="space-y-3 min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
                  {t('presetsLabel')}
                </span>
                <button
                  type="button"
                  onClick={() => applyUniformPreset('0', '1')}
                  className={presetButtonClass}
                >
                  <span dir="ltr">{t('presetUnit')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyUniformPreset('0', '100')}
                  className={presetButtonClass}
                >
                  <span dir="ltr">{t('presetPercent')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyUniformPreset('-1', '1')}
                  className={presetButtonClass}
                >
                  <span dir="ltr">{t('presetSigned')}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 min-w-0">
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor={minInputId}
                    dir="auto"
                    className="block text-sm font-medium text-neutral-700 break-words"
                  >
                    {t('minLabel')}
                  </label>
                  <input
                    id={minInputId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    dir="ltr"
                    value={minText}
                    onChange={(e) => setMinText(e.target.value)}
                    className="input-field w-full tabular-nums"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor={maxInputId}
                    dir="auto"
                    className="block text-sm font-medium text-neutral-700 break-words"
                  >
                    {t('maxLabel')}
                  </label>
                  <input
                    id={maxInputId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    dir="ltr"
                    value={maxText}
                    onChange={(e) => setMaxText(e.target.value)}
                    className="input-field w-full tabular-nums"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 min-w-0 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span dir="auto" className="text-xs font-medium text-neutral-500 me-1">
                  {t('presetsLabel')}
                </span>
                <button
                  type="button"
                  onClick={() => applyNormalPreset('0', '1')}
                  className={presetButtonClass}
                >
                  <span dir="ltr">{t('presetStandardNormal')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyNormalPreset('100', '15')}
                  className={presetButtonClass}
                >
                  <span dir="ltr">{t('presetIqScale')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyNormalPreset('75', '10', ['0', '100'])}
                  className={presetButtonClass}
                >
                  <span dir="ltr">{t('presetExamScore')}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 min-w-0">
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor={meanInputId}
                    dir="auto"
                    className="block text-sm font-medium text-neutral-700 break-words"
                  >
                    {t('meanLabel')}
                  </label>
                  <input
                    id={meanInputId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    dir="ltr"
                    value={meanText}
                    onChange={(e) => setMeanText(e.target.value)}
                    className="input-field w-full tabular-nums"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <label
                    htmlFor={stdDevInputId}
                    dir="auto"
                    className="block text-sm font-medium text-neutral-700 break-words"
                  >
                    {t('stdDevLabel')}
                  </label>
                  <input
                    id={stdDevInputId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0.000001"
                    dir="ltr"
                    value={stdDevText}
                    onChange={(e) => setStdDevText(e.target.value)}
                    className="input-field w-full tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-1 border-t border-neutral-200/80 space-y-2.5 min-w-0">
                <label
                  htmlFor={boundsToggleId}
                  className="flex items-start gap-2.5 cursor-pointer select-none min-w-0"
                >
                  <input
                    id={boundsToggleId}
                    type="checkbox"
                    checked={useBounds}
                    onChange={(e) => setUseBounds(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="min-w-0">
                    <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
                      {t('softBoundsLabel')}
                    </span>
                    <span dir="auto" className="block text-xs text-neutral-500 break-words">
                      {t('softBoundsHint')}
                    </span>
                  </span>
                </label>

                {useBounds && (
                  <div className="grid grid-cols-2 gap-3 min-w-0">
                    <div className="min-w-0 space-y-1">
                      <label
                        htmlFor={clampMinId}
                        dir="auto"
                        className="block text-xs font-medium text-neutral-600 break-words"
                      >
                        {t('clampMinLabel')}
                      </label>
                      <input
                        id={clampMinId}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        dir="ltr"
                        value={clampMinText}
                        onChange={(e) => setClampMinText(e.target.value)}
                        className="input-field w-full text-sm tabular-nums"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <label
                        htmlFor={clampMaxId}
                        dir="auto"
                        className="block text-xs font-medium text-neutral-600 break-words"
                      >
                        {t('clampMaxLabel')}
                      </label>
                      <input
                        id={clampMaxId}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        dir="ltr"
                        value={clampMaxText}
                        onChange={(e) => setClampMaxText(e.target.value)}
                        className="input-field w-full text-sm tabular-nums"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <NumberStepper
              label={t('decimalsLabel')}
              value={decimals}
              onChange={setDecimals}
              min={MIN_DECIMALS}
              max={MAX_DECIMALS}
              hint={t('decimalsHint')}
            />
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={setCount}
              min={MIN_COUNT}
              max={MAX_COUNT}
              hint={t('countHint')}
            />
          </div>

          <OptionToggle<SortOrder>
            label={t('sortLabel')}
            value={sort}
            onChange={setSort}
            options={[
              { value: 'none', label: t('sortNone') },
              { value: 'asc', label: t('sortAsc') },
              { value: 'desc', label: t('sortDesc') },
            ]}
          />

          <label
            htmlFor={uniqueToggleId}
            className="flex items-start gap-2.5 cursor-pointer select-none min-w-0"
          >
            <input
              id={uniqueToggleId}
              type="checkbox"
              checked={uniqueOnly}
              onChange={(e) => setUniqueOnly(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="min-w-0">
              <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
                {t('uniqueLabel')}
              </span>
              <span dir="auto" className="block text-xs text-neutral-500 break-words">
                {t('uniqueHint')}
              </span>
            </span>
          </label>

          {errorMessage && (
            <div
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 break-words"
            >
              {errorMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary"
              disabled={!result && !error}
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧结果展示与实时统计 */}
        <div
          aria-live="polite"
          className="lg:w-3/5 min-w-0 flex flex-col rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {result && (
              <ResultToolbar
                getText={getPlainText}
                getCsv={getCsvText}
                fileName="random_decimals"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {!result ? (
            <div className="flex-1 flex items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white/80 p-8 text-center">
              <p dir="auto" className="text-sm text-neutral-500 max-w-md break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <div className="space-y-5 min-w-0">
              {/* 摘要条 */}
              <div className="rounded-lg border border-primary-100 bg-primary-50/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-primary-900 break-words">
                <span dir="auto">{getSummaryLine(result)}</span>
              </div>

              {/* 样本描述统计卡片 */}
              <div className="space-y-2 min-w-0">
                <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {t('statsHeading')}
                </h3>
                <dl className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-5 gap-2.5 min-w-0">
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 truncate">
                      {t('statMin')}
                    </dt>
                    <dd
                      dir="ltr"
                      className="mt-1 text-sm font-semibold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatDecimal(result.stats.min, result.decimals)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 truncate">
                      {t('statMax')}
                    </dt>
                    <dd
                      dir="ltr"
                      className="mt-1 text-sm font-semibold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatDecimal(result.stats.max, result.decimals)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 truncate">
                      {t('statMean')}
                    </dt>
                    <dd
                      dir="ltr"
                      className="mt-1 text-sm font-semibold text-primary-700 font-mono tabular-nums break-all"
                    >
                      {formatDecimal(result.stats.mean, statDecimals)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 truncate">
                      {t('statMedian')}
                    </dt>
                    <dd
                      dir="ltr"
                      className="mt-1 text-sm font-semibold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatDecimal(result.stats.median, statDecimals)}
                    </dd>
                  </div>
                  <div className="col-span-2 min-[420px]:col-span-1 rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
                    <dt dir="auto" className="text-xs text-neutral-500 truncate">
                      {t('statStdDev')}
                    </dt>
                    <dd
                      dir="ltr"
                      className="mt-1 text-sm font-semibold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatDecimal(result.stats.stdDev, statDecimals)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* 边界提示（若有软截断或正态唯一值不足） */}
              {result.formatted.length < result.requestedCount && (
                <p
                  dir="auto"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 break-words"
                >
                  {t('uniquePartialNote', {
                    actual: result.formatted.length,
                    requested: result.requestedCount,
                  })}
                </p>
              )}
              {result.clampedCount > 0 && (
                <p
                  dir="auto"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 break-words"
                >
                  {t('clampedNote', { count: result.clampedCount })}
                </p>
              )}

              {/* 生成结果列表 */}
              {result.formatted.length === 1 ? (
                <div className="rounded-xl border border-primary-200 bg-white py-8 px-4 text-center min-w-0">
                  <div
                    dir="ltr"
                    className="text-4xl sm:text-5xl font-bold text-primary-700 font-mono tabular-nums break-all"
                  >
                    {result.formatted[0]}
                  </div>
                </div>
              ) : (
                <div
                  dir="ltr"
                  className="max-h-[420px] overflow-y-auto rounded-xl border border-neutral-200 bg-white p-3 min-w-0"
                >
                  <ol className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-4 gap-2 min-w-0">
                    {result.formatted.map((valueText, idx) => (
                      <li
                        key={`${idx}-${valueText}`}
                        className="flex items-center justify-between gap-1.5 rounded-lg border border-neutral-100 bg-neutral-50/80 px-2.5 py-2 min-w-0"
                      >
                        <span className="text-[11px] font-medium text-neutral-400 tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="text-sm font-semibold text-neutral-900 font-mono tabular-nums truncate">
                          {valueText}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
