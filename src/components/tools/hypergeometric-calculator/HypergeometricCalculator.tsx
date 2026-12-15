'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_POPULATION,
  calculateHypergeometric,
  runHypergeometricSimulation,
  validateHypergeometricParams,
  type HypergeometricParams,
  type SimulationSummary,
} from '@/utils/hypergeometric';

type PresetId = 'mtg' | 'yugioh' | 'poker' | 'qa' | 'raffle';

interface PresetDefinition {
  id: PresetId;
  params: HypergeometricParams;
}

const PRESETS: readonly PresetDefinition[] = [
  { id: 'mtg', params: { N: 60, K: 4, n: 7, k: 1 } },
  { id: 'yugioh', params: { N: 40, K: 3, n: 5, k: 1 } },
  { id: 'poker', params: { N: 52, K: 4, n: 5, k: 1 } },
  { id: 'qa', params: { N: 200, K: 10, n: 20, k: 2 } },
  { id: 'raffle', params: { N: 100, K: 5, n: 10, k: 1 } },
];

const DEFAULT_PARAMS: HypergeometricParams = { N: 60, K: 4, n: 7, k: 1 };
const STORAGE_KEY = 'hypergeometricCalculator.params.v1';

function formatPercent(prob: number): string {
  const pct = prob * 100;
  if (pct === 0) return '0.00%';
  if (pct < 0.01) return '<0.01%';
  if (pct > 99.99 && pct < 100) return '>99.99%';
  return `${pct.toFixed(2)}%`;
}

function formatDecimal(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return '0';
  if (value === 0) return '0';
  if (Math.abs(value) < 0.0001) return value.toExponential(2);
  return value.toFixed(digits);
}

function formatSignedPp(diff: number): string {
  const pp = diff * 100;
  const sign = pp >= 0 ? '+' : '';
  return `${sign}${pp.toFixed(2)} pp`;
}

function sanitizeIntInput(raw: string): string {
  return raw.replace(/[^\d]/g, '').slice(0, 7);
}

interface RawParamTexts {
  N: string;
  K: string;
  n: string;
  k: string;
}

function toRawTexts(p: HypergeometricParams): RawParamTexts {
  return {
    N: String(p.N),
    K: String(p.K),
    n: String(p.n),
    k: String(p.k),
  };
}

export function HypergeometricCalculator() {
  const t = useTranslations('tools.hypergeometricCalculator.ui');

  const [texts, setTexts] = useState<RawParamTexts>(() => toRawTexts(DEFAULT_PARAMS));
  const [activePreset, setActivePreset] = useState<PresetId | null>('mtg');
  const [simTrials, setSimTrials] = useState<number>(1000);
  const [simulation, setSimulation] = useState<SimulationSummary | null>(null);
  const [showFullTable, setShowFullTable] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Restore saved parameters locally if available
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<HypergeometricParams>;
        if (
          typeof parsed.N === 'number' &&
          typeof parsed.K === 'number' &&
          typeof parsed.n === 'number' &&
          typeof parsed.k === 'number'
        ) {
          const candidate: HypergeometricParams = {
            N: Math.round(parsed.N),
            K: Math.round(parsed.K),
            n: Math.round(parsed.n),
            k: Math.round(parsed.k),
          };
          if (validateHypergeometricParams(candidate) === null) {
            setTexts(toRawTexts(candidate));
            const matched = PRESETS.find(
              (preset) =>
                preset.params.N === candidate.N &&
                preset.params.K === candidate.K &&
                preset.params.n === candidate.n &&
                preset.params.k === candidate.k
            );
            setActivePreset(matched?.id ?? null);
          }
        }
      }
    } catch {
      // Ignore storage failures
    }
    setIsHydrated(true);
  }, []);

  const parsedParams = useMemo<HypergeometricParams | null>(() => {
    if (texts.N === '' || texts.K === '' || texts.n === '' || texts.k === '') {
      return null;
    }
    return {
      N: Number(texts.N),
      K: Number(texts.K),
      n: Number(texts.n),
      k: Number(texts.k),
    };
  }, [texts]);

  const validationError = useMemo(() => {
    if (!parsedParams) return 'invalidInt' as const;
    return validateHypergeometricParams(parsedParams);
  }, [parsedParams]);

  const result = useMemo(() => {
    if (!parsedParams || validationError !== null) return null;
    return calculateHypergeometric(parsedParams);
  }, [parsedParams, validationError]);

  useEffect(() => {
    if (!isHydrated || !parsedParams || validationError !== null) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsedParams));
    } catch {
      // Ignore storage failures
    }
  }, [parsedParams, validationError, isHydrated]);

  const updateField = (field: keyof RawParamTexts, rawValue: string) => {
    const cleaned = sanitizeIntInput(rawValue);
    setTexts((prev) => ({ ...prev, [field]: cleaned }));
    setActivePreset(null);
    setSimulation(null);
  };

  const stepField = (field: keyof RawParamTexts, delta: number) => {
    setTexts((prev) => {
      const curN = Number(prev.N) || 1;
      const curVal = prev[field] === '' ? 0 : Number(prev[field]);
      let nextVal = curVal + delta;
      if (field === 'N') {
        nextVal = Math.min(MAX_POPULATION, Math.max(1, nextVal));
      } else if (field === 'K' || field === 'n') {
        nextVal = Math.min(curN, Math.max(0, nextVal));
      } else {
        const curDraw = Number(prev.n) || 0;
        nextVal = Math.min(curDraw, Math.max(0, nextVal));
      }
      const next: RawParamTexts = { ...prev, [field]: String(nextVal) };
      if (field === 'N') {
        const nextK = Math.min(nextVal, Number(prev.K) || 0);
        const nextDraw = Math.min(nextVal, Number(prev.n) || 0);
        const nextTarget = Math.min(nextDraw, Number(prev.k) || 0);
        next.K = String(nextK);
        next.n = String(nextDraw);
        next.k = String(nextTarget);
      } else if (field === 'n') {
        const nextTarget = Math.min(nextVal, Number(prev.k) || 0);
        next.k = String(nextTarget);
      }
      return next;
    });
    setActivePreset(null);
    setSimulation(null);
  };

  const applyPreset = (preset: PresetDefinition) => {
    setTexts(toRawTexts(preset.params));
    setActivePreset(preset.id);
    setSimulation(null);
  };

  const handleReset = () => {
    setTexts(toRawTexts(DEFAULT_PARAMS));
    setActivePreset('mtg');
    setSimulation(null);
  };

  const handleSelectTargetK = (x: number) => {
    setTexts((prev) => ({ ...prev, k: String(x) }));
    setActivePreset(null);
    if (simulation && parsedParams) {
      // Re-aggregate existing simulation counts for newly selected k without losing empirical draws
      let exactHits = 0;
      let atMostHits = 0;
      let atLeastHits = 0;
      let lessThanHits = 0;
      let greaterThanHits = 0;
      for (const [keyStr, count] of Object.entries(simulation.counts)) {
        const val = Number(keyStr);
        if (val === x) exactHits += count;
        if (val <= x) atMostHits += count;
        if (val >= x) atLeastHits += count;
        if (val < x) lessThanHits += count;
        if (val > x) greaterThanHits += count;
      }
      setSimulation({
        ...simulation,
        exactHits,
        atMostHits,
        atLeastHits,
        lessThanHits,
        greaterThanHits,
      });
    }
  };

  const handleRunSimulation = () => {
    if (!parsedParams || validationError !== null) return;
    const summary = runHypergeometricSimulation(parsedParams, simTrials);
    setSimulation(summary);
  };

  // Chart bars: cap to 24 visible centered bars around mode/target so bars stay legible on mobile
  const chartRows = useMemo(() => {
    if (!result) return [];
    const rows = result.rows;
    if (rows.length <= 24) return rows;
    const peakIdx = rows.reduce(
      (bestIdx, row, idx, arr) => (row.pmf > arr[bestIdx].pmf ? idx : bestIdx),
      0
    );
    const start = Math.max(0, Math.min(rows.length - 24, peakIdx - 11));
    return rows.slice(start, start + 24);
  }, [result]);

  const maxBarProb = useMemo(() => {
    if (!chartRows.length) return 1;
    let peak = 0;
    for (const row of chartRows) {
      if (row.pmf > peak) peak = row.pmf;
      if (simulation) {
        const simP = (simulation.counts[row.x] ?? 0) / simulation.trials;
        if (simP > peak) peak = simP;
      }
    }
    return peak > 0 ? peak : 1;
  }, [chartRows, simulation]);

  const getText = () => {
    if (!result) return '';
    const { N, K, n, k } = result.params;
    const lines = [
      t('txtHeader', { N, K, n, k }),
      `P(X = ${k}) = ${formatPercent(result.pmf)} (${formatDecimal(result.pmf, 6)})`,
      `P(X < ${k}) = ${formatPercent(result.pLessThan)} (${formatDecimal(result.pLessThan, 6)})`,
      `P(X <= ${k}) = ${formatPercent(result.pLessOrEqual)} (${formatDecimal(result.pLessOrEqual, 6)})`,
      `P(X > ${k}) = ${formatPercent(result.pGreaterThan)} (${formatDecimal(result.pGreaterThan, 6)})`,
      `P(X >= ${k}) = ${formatPercent(result.pGreaterOrEqual)} (${formatDecimal(result.pGreaterOrEqual, 6)})`,
      `${t('statMean')}: ${formatDecimal(result.mean, 4)} | ${t('statVariance')}: ${formatDecimal(result.variance, 4)} | ${t('statStdDev')}: ${formatDecimal(result.stdDev, 4)}`,
    ];
    if (simulation) {
      lines.push('');
      lines.push(
        t('txtSimSummary', {
          trials: simulation.trials,
          exact: formatPercent(simulation.exactHits / simulation.trials),
          atLeast: formatPercent(simulation.atLeastHits / simulation.trials),
          mean: formatDecimal(simulation.observedMean, 4),
        })
      );
    }
    return lines.join('\n');
  };

  const getCsv = () => {
    if (!result) return '';
    const header = [
      t('csvK'),
      t('csvPmf'),
      t('csvPmfPct'),
      t('csvCdfLe'),
      t('csvCdfGe'),
      ...(simulation ? [t('csvSimFreq'), t('csvSimProb')] : []),
    ];
    // Export full k = 0..min(n, K) whenever small enough, otherwise full computed support rows
    const rowsToExport = result.rows;
    const csvRows = rowsToExport.map((row) => {
      const base = [
        String(row.x),
        row.pmf.toFixed(8),
        (row.pmf * 100).toFixed(4),
        row.cdfLessOrEqual.toFixed(8),
        row.cdfGreaterOrEqual.toFixed(8),
      ];
      if (simulation) {
        const freq = simulation.counts[row.x] ?? 0;
        base.push(String(freq), (freq / simulation.trials).toFixed(6));
      }
      return base.map(csvCell).join(',');
    });
    return [header.map(csvCell).join(','), ...csvRows].join('\n');
  };

  const errorMessage = useMemo(() => {
    if (!validationError) return null;
    if (validationError === 'invalidInt') return t('errorInvalidInt');
    if (validationError === 'nRange') return t('errorPopulationRange');
    if (validationError === 'kPopRange') return t('errorSuccessPopRange');
    if (validationError === 'drawRange') return t('errorSampleRange');
    return t('errorTargetRange');
  }, [validationError, t]);

  const tableRows = useMemo(() => {
    if (!result) return [];
    if (showFullTable || result.rows.length <= 12) return result.rows;
    return result.rows.slice(0, 12);
  }, [result, showFullTable]);

  const finiteCorrectionSignificant = result ? result.samplingRatio > 0.05 : false;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left panel: Presets, parameters (N, K, n, k), and CSPRNG simulation trigger */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('presetsHeading')}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('resetButton')}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {PRESETS.map((preset) => {
                const isActive = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors break-words ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/40'
                    }`}
                  >
                    {t(`preset_${preset.id}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Numeric Parameters */}
          <div className="space-y-3.5 min-w-0">
            {(
              [
                {
                  key: 'N',
                  symbol: 'N',
                  label: t('labelN'),
                  hint: t('hintN'),
                },
                {
                  key: 'K',
                  symbol: 'K',
                  label: t('labelK'),
                  hint: t('hintK'),
                },
                {
                  key: 'n',
                  symbol: 'n',
                  label: t('labelSampleN'),
                  hint: t('hintSampleN'),
                },
                {
                  key: 'k',
                  symbol: 'k',
                  label: t('labelTargetK'),
                  hint: result
                    ? t('hintTargetKRange', { min: result.kMin, max: result.kMax })
                    : t('hintTargetK'),
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <label
                    htmlFor={`hg-param-${item.key}`}
                    dir="auto"
                    className="text-sm font-medium text-neutral-800 break-words min-w-0"
                  >
                    <code
                      dir="ltr"
                      className="me-1.5 inline-block rounded bg-primary-100/80 px-1.5 py-0.5 text-xs font-bold font-mono text-primary-800"
                    >
                      {item.symbol}
                    </code>
                    {item.label}
                  </label>
                </div>

                <div className="flex items-center gap-2 min-w-0">
                  <div className="inline-flex max-w-full flex-1 items-center rounded-lg border border-neutral-200 bg-white">
                    <button
                      type="button"
                      onClick={() => stepField(item.key, -1)}
                      aria-label={`− ${item.symbol}`}
                      className="px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                    >
                      −
                    </button>
                    <input
                      id={`hg-param-${item.key}`}
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={texts[item.key]}
                      onChange={(e) => updateField(item.key, e.target.value)}
                      className="min-w-0 flex-1 border-x border-neutral-200 px-2 py-2 text-center text-sm font-semibold text-neutral-900 tabular-nums outline-none focus:bg-primary-50"
                    />
                    <button
                      type="button"
                      onClick={() => stepField(item.key, 1)}
                      aria-label={`+ ${item.symbol}`}
                      className="px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                    >
                      +
                    </button>
                  </div>
                </div>

                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {item.hint}
                </p>
              </div>
            ))}
          </div>

          {errorMessage && (
            <div
              role="alert"
              dir="auto"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 break-words"
            >
              {errorMessage}
            </div>
          )}

          {/* CSPRNG Simulation Controls */}
          <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-3.5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('simHeading')}
              </span>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 text-xs">
                {[1000, 10000].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setSimTrials(count)}
                    dir="ltr"
                    className={`rounded-md px-2 py-1 font-medium tabular-nums transition-colors ${
                      simTrials === count
                        ? 'bg-primary-600 text-white'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {count.toLocaleString('en-US')}
                  </button>
                ))}
              </div>
            </div>
            <p dir="auto" className="text-xs text-neutral-600 break-words">
              {t('simDescription')}
            </p>
            <button
              type="button"
              onClick={handleRunSimulation}
              disabled={!result}
              className="btn btn-primary w-full text-sm py-2.5 disabled:opacity-50"
            >
              {t('simRunButton', { trials: simTrials.toLocaleString('en-US') })}
            </button>
          </div>
        </div>

        {/* Right panel: Exact Probabilities, Moments, Chart, Simulation Comparison & PMF/CDF Table */}
        <div className="min-w-0 lg:w-3/5 space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {result && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={`hypergeometric_N${result.params.N}_K${result.params.K}_n${result.params.n}`}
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
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center text-sm text-neutral-500">
              <p dir="auto">{t('emptyState')}</p>
            </div>
          ) : (
            <>
              {/* Out-of-support informational banner */}
              {!result.inSupport && (
                <div
                  dir="auto"
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 break-words"
                >
                  {t('outOfSupportNotice', {
                    k: result.params.k,
                    min: result.kMin,
                    max: result.kMax,
                  })}
                </div>
              )}

              {/* 5 Exact & Cumulative Probability Cards */}
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-0">
                <div className="rounded-xl border-2 border-primary-300 bg-primary-50/70 p-3.5 min-w-0">
                  <div className="text-xs font-medium text-primary-800 break-words" dir="auto">
                    {t('probExactLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xs font-mono text-primary-700">
                    P(X = {result.params.k})
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 text-xl sm:text-2xl font-bold text-primary-900 tabular-nums"
                  >
                    {formatPercent(result.pmf)}
                  </div>
                  <div dir="ltr" className="mt-0.5 text-xs font-mono text-primary-700/80 tabular-nums">
                    {formatDecimal(result.pmf, 6)}
                  </div>
                </div>

                <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/60 p-3.5 min-w-0">
                  <div className="text-xs font-medium text-emerald-800 break-words" dir="auto">
                    {t('probAtLeastLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xs font-mono text-emerald-700">
                    P(X &ge; {result.params.k})
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 text-xl sm:text-2xl font-bold text-emerald-900 tabular-nums"
                  >
                    {formatPercent(result.pGreaterOrEqual)}
                  </div>
                  <div dir="ltr" className="mt-0.5 text-xs font-mono text-emerald-700/80 tabular-nums">
                    {formatDecimal(result.pGreaterOrEqual, 6)}
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0">
                  <div className="text-xs font-medium text-neutral-600 break-words" dir="auto">
                    {t('probAtMostLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xs font-mono text-neutral-500">
                    P(X &le; {result.params.k})
                  </div>
                  <div dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
                    {formatPercent(result.pLessOrEqual)}
                  </div>
                  <div dir="ltr" className="mt-0.5 text-xs font-mono text-neutral-500 tabular-nums">
                    {formatDecimal(result.pLessOrEqual, 6)}
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0">
                  <div className="text-xs font-medium text-neutral-600 break-words" dir="auto">
                    {t('probLessThanLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xs font-mono text-neutral-500">
                    P(X &lt; {result.params.k})
                  </div>
                  <div dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
                    {formatPercent(result.pLessThan)}
                  </div>
                  <div dir="ltr" className="mt-0.5 text-xs font-mono text-neutral-500 tabular-nums">
                    {formatDecimal(result.pLessThan, 6)}
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0">
                  <div className="text-xs font-medium text-neutral-600 break-words" dir="auto">
                    {t('probGreaterThanLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xs font-mono text-neutral-500">
                    P(X &gt; {result.params.k})
                  </div>
                  <div dir="ltr" className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
                    {formatPercent(result.pGreaterThan)}
                  </div>
                  <div dir="ltr" className="mt-0.5 text-xs font-mono text-neutral-500 tabular-nums">
                    {formatDecimal(result.pGreaterThan, 6)}
                  </div>
                </div>

                {/* Binomial Comparison Card */}
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0">
                  <div className="text-xs font-medium text-neutral-600 break-words" dir="auto">
                    {t('binomialCompareLabel')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xs font-mono text-neutral-500">
                    n / N = {formatPercent(result.samplingRatio)}
                  </div>
                  <div dir="ltr" className="mt-1 text-sm font-bold text-neutral-900 tabular-nums">
                    {formatPercent(result.binomialApproxAtLeast)}
                  </div>
                  <div
                    dir="auto"
                    className={`mt-0.5 text-xs font-medium break-words ${
                      finiteCorrectionSignificant ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {finiteCorrectionSignificant
                      ? t('samplingRatioHigh', {
                          diff: formatSignedPp(
                            result.pGreaterOrEqual - result.binomialApproxAtLeast
                          ),
                        })
                      : t('samplingRatioLow')}
                  </div>
                </div>
              </div>

              {/* Distribution Moments Strip */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statMean')}
                  </dt>
                  <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                    {formatDecimal(result.mean, 4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statVariance')}
                  </dt>
                  <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                    {formatDecimal(result.variance, 4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statStdDev')}
                  </dt>
                  <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                    {formatDecimal(result.stdDev, 4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statMode')}
                  </dt>
                  <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                    {result.mode}
                  </dd>
                </div>
              </dl>

              {/* Interactive PMF Bar Chart */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 sm:p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                    {t('chartHeading')}
                  </h3>
                  <span dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('chartClickHint')}
                  </span>
                </div>

                {simulation && (
                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-primary-600" aria-hidden="true" />
                      {t('legendTheory')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
                      {t('legendSimulated')}
                    </span>
                  </div>
                )}

                <div className="overflow-x-auto pb-1">
                  <div
                    dir="ltr"
                    className="flex items-end gap-1.5 h-44 pt-5 px-1"
                    style={{
                      minWidth: chartRows.length > 10 ? `${chartRows.length * 36}px` : undefined,
                    }}
                  >
                    {chartRows.map((row) => {
                      const isSelected = row.x === result.params.k;
                      const theoryPct = Math.max(2, (row.pmf / maxBarProb) * 100);
                      const simProb = simulation
                        ? (simulation.counts[row.x] ?? 0) / simulation.trials
                        : null;
                      const simPct =
                        simProb !== null ? Math.max(simProb > 0 ? 2 : 0, (simProb / maxBarProb) * 100) : 0;

                      return (
                        <button
                          key={row.x}
                          type="button"
                          onClick={() => handleSelectTargetK(row.x)}
                          title={`k = ${row.x} | P(X=${row.x}) = ${formatPercent(row.pmf)}${
                            simProb !== null ? ` | Sim = ${formatPercent(simProb)}` : ''
                          }`}
                          aria-pressed={isSelected}
                          className="group flex-1 min-w-[26px] h-full flex flex-col items-center justify-end gap-1 focus:outline-none"
                        >
                          <span
                            className={`text-[10px] font-mono tabular-nums leading-none ${
                              isSelected
                                ? 'font-bold text-primary-700'
                                : 'text-neutral-500 group-hover:text-neutral-800'
                            }`}
                          >
                            {row.pmf >= 0.01 ? `${(row.pmf * 100).toFixed(0)}%` : '<1%'}
                          </span>
                          <div className="w-full flex-1 flex items-end justify-center gap-0.5">
                            <div
                              className={`rounded-t transition-all ${
                                simulation ? 'w-1/2' : 'w-full max-w-[34px]'
                              } ${
                                isSelected
                                  ? 'bg-primary-600'
                                  : 'bg-primary-300 group-hover:bg-primary-500'
                              }`}
                              style={{ height: `${theoryPct}%` }}
                            />
                            {simulation && (
                              <div
                                className="w-1/2 rounded-t bg-emerald-500/85 transition-all"
                                style={{ height: `${simPct}%` }}
                              />
                            )}
                          </div>
                          <span
                            className={`text-xs font-mono tabular-nums px-1 rounded ${
                              isSelected
                                ? 'bg-primary-100 text-primary-800 font-bold'
                                : 'text-neutral-600'
                            }`}
                          >
                            {row.x}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* CSPRNG Simulation Verification Table */}
              {simulation && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 sm:p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <h3 dir="auto" className="text-sm font-semibold text-emerald-950 break-words">
                      {t('simResultTitle', {
                        trials: simulation.trials.toLocaleString('en-US'),
                      })}
                    </h3>
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-emerald-200/80 bg-white">
                    <table className="w-full text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-emerald-100 bg-emerald-50/60">
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                            {t('simColMetric')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                            {t('simColTheory')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                            {t('simColObserved')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                            {t('simColDiff')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        <tr>
                          <th scope="row" dir="ltr" className="px-2.5 py-2 text-start font-mono text-neutral-800">
                            P(X = {result.params.k})
                          </th>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-700">
                            {formatPercent(result.pmf)}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums font-medium text-emerald-800">
                            {formatPercent(simulation.exactHits / simulation.trials)} ({simulation.exactHits})
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-600">
                            {formatSignedPp(simulation.exactHits / simulation.trials - result.pmf)}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" dir="ltr" className="px-2.5 py-2 text-start font-mono text-neutral-800">
                            P(X &le; {result.params.k})
                          </th>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-700">
                            {formatPercent(result.pLessOrEqual)}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums font-medium text-emerald-800">
                            {formatPercent(simulation.atMostHits / simulation.trials)} ({simulation.atMostHits})
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-600">
                            {formatSignedPp(
                              simulation.atMostHits / simulation.trials - result.pLessOrEqual
                            )}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" dir="ltr" className="px-2.5 py-2 text-start font-mono text-neutral-800">
                            P(X &ge; {result.params.k})
                          </th>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-700">
                            {formatPercent(result.pGreaterOrEqual)}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums font-medium text-emerald-800">
                            {formatPercent(simulation.atLeastHits / simulation.trials)} ({simulation.atLeastHits})
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-600">
                            {formatSignedPp(
                              simulation.atLeastHits / simulation.trials - result.pGreaterOrEqual
                            )}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" dir="auto" className="px-2.5 py-2 text-start font-medium text-neutral-800">
                            {t('statMean')}
                          </th>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-700">
                            {formatDecimal(result.mean, 4)}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums font-medium text-emerald-800">
                            {formatDecimal(simulation.observedMean, 4)}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-neutral-600">
                            {simulation.observedMean - result.mean >= 0 ? '+' : ''}
                            {(simulation.observedMean - result.mean).toFixed(4)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Full PMF / CDF Distribution Table */}
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                    {t('tableHeading')}
                  </h3>
                  {result.rows.length > 12 && (
                    <button
                      type="button"
                      onClick={() => setShowFullTable((v) => !v)}
                      className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                    >
                      {showFullTable
                        ? t('tableCollapse')
                        : t('tableExpandAll', { count: result.rows.length })}
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                          <span dir="ltr">k</span>
                        </th>
                        <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                          <span dir="ltr">P(X = k)</span>
                        </th>
                        <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                          <span dir="ltr">P(X &le; k)</span>
                        </th>
                        <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                          <span dir="ltr">P(X &ge; k)</span>
                        </th>
                        {simulation && (
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                            {t('tableColSim')}
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {tableRows.map((row) => {
                        const isSelected = row.x === result.params.k;
                        const simCount = simulation ? simulation.counts[row.x] ?? 0 : 0;
                        return (
                          <tr
                            key={row.x}
                            onClick={() => handleSelectTargetK(row.x)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-primary-50/80 font-semibold text-primary-900'
                                : 'hover:bg-neutral-50 text-neutral-700'
                            }`}
                          >
                            <th
                              scope="row"
                              dir="ltr"
                              className="px-2.5 py-2 text-start font-mono tabular-nums"
                            >
                              {row.x}
                            </th>
                            <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums">
                              {formatPercent(row.pmf)}
                            </td>
                            <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums">
                              {formatPercent(row.cdfLessOrEqual)}
                            </td>
                            <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums">
                              {formatPercent(row.cdfGreaterOrEqual)}
                            </td>
                            {simulation && (
                              <td dir="ltr" className="px-2.5 py-2 text-start tabular-nums text-emerald-700">
                                {formatPercent(simCount / simulation.trials)} ({simCount})
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
