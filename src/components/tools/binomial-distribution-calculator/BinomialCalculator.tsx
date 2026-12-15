'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_TRIALS,
  calculateBinomial,
  runBinomialSimulation,
  validateBinomialParams,
  type BinomialParams,
  type BinomialSimulationSummary,
} from '@/utils/binomial';

type PresetId = 'coin' | 'dice' | 'abTest' | 'gacha' | 'quiz';
type ChartView = 'pmf' | 'cdf';
type TailHighlight = 'eq' | 'le' | 'ge' | 'lt' | 'gt';

interface PresetDefinition {
  id: PresetId;
  params: BinomialParams;
}

const PRESETS: readonly PresetDefinition[] = [
  { id: 'coin', params: { n: 10, p: 0.5, k: 5 } },
  { id: 'dice', params: { n: 12, p: 0.1667, k: 2 } },
  { id: 'abTest', params: { n: 100, p: 0.08, k: 10 } },
  { id: 'gacha', params: { n: 50, p: 0.02, k: 1 } },
  { id: 'quiz', params: { n: 20, p: 0.25, k: 6 } },
];

const DEFAULT_PARAMS: BinomialParams = { n: 10, p: 0.5, k: 5 };
const STORAGE_KEY = 'binomialDistributionCalculator.params.v1';

function formatPercent(prob: number): string {
  if (prob >= 1 - 1e-12) return '100.00%';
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
  return raw.replace(/[^\d]/g, '').slice(0, 5);
}

function sanitizeProbInput(raw: string): string {
  const normalized = raw.replace(',', '.').replace(/[^\d.]/g, '');
  const parts = normalized.split('.');
  if (parts.length <= 1) return normalized.slice(0, 8);
  return `${parts[0].slice(0, 2)}.${parts.slice(1).join('').slice(0, 6)}`;
}

interface RawParamTexts {
  n: string;
  p: string;
  k: string;
}

function toRawTexts(params: BinomialParams): RawParamTexts {
  return {
    n: String(params.n),
    p: String(Number(params.p.toFixed(6))),
    k: String(params.k),
  };
}

function isBarHighlighted(x: number, k: number, tail: TailHighlight): boolean {
  if (tail === 'eq') return x === k;
  if (tail === 'le') return x <= k;
  if (tail === 'ge') return x >= k;
  if (tail === 'lt') return x < k;
  return x > k;
}

export function BinomialCalculator() {
  const t = useTranslations('tools.binomialDistributionCalculator.ui');

  const [texts, setTexts] = useState<RawParamTexts>(() => toRawTexts(DEFAULT_PARAMS));
  const [activePreset, setActivePreset] = useState<PresetId | null>('coin');
  const [chartView, setChartView] = useState<ChartView>('pmf');
  const [tailHighlight, setTailHighlight] = useState<TailHighlight>('ge');
  const [simTrials, setSimTrials] = useState<number>(1000);
  const [simulation, setSimulation] = useState<BinomialSimulationSummary | null>(null);
  const [showFullTable, setShowFullTable] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Restore saved parameters locally if available
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BinomialParams>;
        if (
          typeof parsed.n === 'number' &&
          typeof parsed.p === 'number' &&
          typeof parsed.k === 'number'
        ) {
          const candidate: BinomialParams = {
            n: Math.round(parsed.n),
            p: parsed.p,
            k: Math.round(parsed.k),
          };
          if (validateBinomialParams(candidate) === null) {
            setTexts(toRawTexts(candidate));
            const matched = PRESETS.find(
              (preset) =>
                preset.params.n === candidate.n &&
                Math.abs(preset.params.p - candidate.p) < 1e-6 &&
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

  const parsedParams = useMemo<BinomialParams | null>(() => {
    if (texts.n === '' || texts.p === '' || texts.k === '' || texts.p === '.') {
      return null;
    }
    const nVal = Number(texts.n);
    const pVal = Number(texts.p);
    const kVal = Number(texts.k);
    if (!Number.isFinite(nVal) || !Number.isFinite(pVal) || !Number.isFinite(kVal)) {
      return null;
    }
    return { n: nVal, p: pVal, k: kVal };
  }, [texts]);

  const validationError = useMemo(() => {
    if (!parsedParams) return 'invalidInput' as const;
    return validateBinomialParams(parsedParams);
  }, [parsedParams]);

  const result = useMemo(() => {
    if (!parsedParams || validationError !== null) return null;
    return calculateBinomial(parsedParams);
  }, [parsedParams, validationError]);

  useEffect(() => {
    if (!isHydrated || !parsedParams || validationError !== null) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsedParams));
    } catch {
      // Ignore storage failures
    }
  }, [parsedParams, validationError, isHydrated]);

  const updateIntField = (field: 'n' | 'k', rawValue: string) => {
    const cleaned = sanitizeIntInput(rawValue);
    setTexts((prev) => ({ ...prev, [field]: cleaned }));
    setActivePreset(null);
    setSimulation(null);
  };

  const updateProbField = (rawValue: string) => {
    const cleaned = sanitizeProbInput(rawValue);
    setTexts((prev) => ({ ...prev, p: cleaned }));
    setActivePreset(null);
    setSimulation(null);
  };

  const stepIntField = (field: 'n' | 'k', delta: number) => {
    setTexts((prev) => {
      const curN = Math.min(MAX_TRIALS, Math.max(1, Number(prev.n) || 1));
      const curVal = prev[field] === '' ? 0 : Number(prev[field]);
      if (field === 'n') {
        const nextN = Math.min(MAX_TRIALS, Math.max(1, curVal + delta));
        const nextK = Math.min(nextN, Math.max(0, Number(prev.k) || 0));
        return { ...prev, n: String(nextN), k: String(nextK) };
      }
      const nextK = Math.min(curN, Math.max(0, curVal + delta));
      return { ...prev, k: String(nextK) };
    });
    setActivePreset(null);
    setSimulation(null);
  };

  const stepProbField = (delta: number) => {
    setTexts((prev) => {
      const curP = prev.p === '' || prev.p === '.' ? 0 : Number(prev.p);
      const nextP = Math.min(1, Math.max(0, Math.round((curP + delta) * 10000) / 10000));
      return { ...prev, p: String(nextP) };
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
    setActivePreset('coin');
    setChartView('pmf');
    setTailHighlight('ge');
    setSimulation(null);
  };

  const handleSelectTargetK = (x: number) => {
    setTexts((prev) => ({ ...prev, k: String(x) }));
    setActivePreset(null);
    if (simulation && parsedParams) {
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
    const summary = runBinomialSimulation(parsedParams, simTrials);
    setSimulation(summary);
  };

  // Cap visible chart bars to 24 centered around mode/peak for legibility on mobile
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

  const maxBarValue = useMemo(() => {
    if (!chartRows.length) return 1;
    if (chartView === 'cdf') return 1;
    let peak = 0;
    for (const row of chartRows) {
      if (row.pmf > peak) peak = row.pmf;
      if (simulation) {
        const simP = (simulation.counts[row.x] ?? 0) / simulation.trials;
        if (simP > peak) peak = simP;
      }
    }
    return peak > 0 ? peak : 1;
  }, [chartRows, chartView, simulation]);

  const getText = () => {
    if (!result) return '';
    const { n, p, k } = result.params;
    const lines = [
      t('txtHeader', { n, p: formatDecimal(p, 4), k }),
      `P(X = ${k}) = ${formatPercent(result.pmf)} (${formatDecimal(result.pmf, 6)})`,
      `P(X < ${k}) = ${formatPercent(result.pLessThan)} (${formatDecimal(result.pLessThan, 6)})`,
      `P(X <= ${k}) = ${formatPercent(result.pLessOrEqual)} (${formatDecimal(result.pLessOrEqual, 6)})`,
      `P(X > ${k}) = ${formatPercent(result.pGreaterThan)} (${formatDecimal(result.pGreaterThan, 6)})`,
      `P(X >= ${k}) = ${formatPercent(result.pGreaterOrEqual)} (${formatDecimal(result.pGreaterOrEqual, 6)})`,
      `${t('statMean')}: ${formatDecimal(result.mean, 4)} | ${t('statVariance')}: ${formatDecimal(result.variance, 4)} | ${t('statStdDev')}: ${formatDecimal(result.stdDev, 4)}`,
      `${t('approxNormalLabel')} P(X >= ${k}): ${formatPercent(result.normalApproxGreaterOrEqual)} | ${t('approxPoissonLabel')} P(X >= ${k}): ${formatPercent(result.poissonApproxGreaterOrEqual)}`,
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
    const csvRows = result.rows.map((row) => {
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
    if (validationError === 'invalidInput') return t('errorInvalidInput');
    if (validationError === 'nRange') return t('errorTrialsRange');
    if (validationError === 'pRange') return t('errorProbRange');
    return t('errorTargetRange');
  }, [validationError, t]);

  const tableRows = useMemo(() => {
    if (!result) return [];
    if (showFullTable || result.rows.length <= 12) return result.rows;
    return result.rows.slice(0, 12);
  }, [result, showFullTable]);

  const highlightedTailProb = useMemo(() => {
    if (!result) return 0;
    if (tailHighlight === 'eq') return result.pmf;
    if (tailHighlight === 'le') return result.pLessOrEqual;
    if (tailHighlight === 'ge') return result.pGreaterOrEqual;
    if (tailHighlight === 'lt') return result.pLessThan;
    return result.pGreaterThan;
  }, [result, tailHighlight]);

  const tailLabels: Record<TailHighlight, string> = {
    eq: `X = ${result?.params.k ?? 0}`,
    le: `X ≤ ${result?.params.k ?? 0}`,
    ge: `X ≥ ${result?.params.k ?? 0}`,
    lt: `X < ${result?.params.k ?? 0}`,
    gt: `X > ${result?.params.k ?? 0}`,
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left panel: Presets, parameters (n, p, k), and CSPRNG Bernoulli simulator */}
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

          {/* 3 Core Parameters: n, p, k */}
          <div className="space-y-3.5 min-w-0">
            {/* n: Number of trials */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0">
              <label
                htmlFor="binom-param-n"
                dir="auto"
                className="block text-sm font-medium text-neutral-800 break-words"
              >
                <code
                  dir="ltr"
                  className="me-1.5 inline-block rounded bg-primary-100/80 px-1.5 py-0.5 text-xs font-bold font-mono text-primary-800"
                >
                  n
                </code>
                {t('labelTrialsN')}
              </label>
              <div className="inline-flex w-full max-w-full items-center rounded-lg border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => stepIntField('n', -1)}
                  aria-label="− n"
                  className="px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                >
                  −
                </button>
                <input
                  id="binom-param-n"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={texts.n}
                  onChange={(e) => updateIntField('n', e.target.value)}
                  className="min-w-0 flex-1 border-x border-neutral-200 px-2 py-2 text-center text-sm font-semibold text-neutral-900 tabular-nums outline-none focus:bg-primary-50"
                />
                <button
                  type="button"
                  onClick={() => stepIntField('n', 1)}
                  aria-label="+ n"
                  className="px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                >
                  +
                </button>
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('hintTrialsN')}
              </p>
            </div>

            {/* p: Single-trial success probability */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <label
                  htmlFor="binom-param-p"
                  dir="auto"
                  className="text-sm font-medium text-neutral-800 break-words min-w-0"
                >
                  <code
                    dir="ltr"
                    className="me-1.5 inline-block rounded bg-primary-100/80 px-1.5 py-0.5 text-xs font-bold font-mono text-primary-800"
                  >
                    p
                  </code>
                  {t('labelProbP')}
                </label>
                {parsedParams && parsedParams.p >= 0 && parsedParams.p <= 1 && (
                  <span
                    dir="ltr"
                    className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono font-semibold text-primary-700 tabular-nums"
                  >
                    {(parsedParams.p * 100).toFixed(2)}%
                  </span>
                )}
              </div>
              <div className="inline-flex w-full max-w-full items-center rounded-lg border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => stepProbField(-0.05)}
                  aria-label="− 0.05 p"
                  className="px-2.5 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                >
                  −0.05
                </button>
                <input
                  id="binom-param-p"
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={texts.p}
                  onChange={(e) => updateProbField(e.target.value)}
                  className="min-w-0 flex-1 border-x border-neutral-200 px-2 py-2 text-center text-sm font-semibold text-neutral-900 tabular-nums outline-none focus:bg-primary-50"
                />
                <button
                  type="button"
                  onClick={() => stepProbField(0.05)}
                  aria-label="+ 0.05 p"
                  className="px-2.5 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                >
                  +0.05
                </button>
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('hintProbP')}
              </p>
            </div>

            {/* k: Target successes */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0">
              <label
                htmlFor="binom-param-k"
                dir="auto"
                className="block text-sm font-medium text-neutral-800 break-words"
              >
                <code
                  dir="ltr"
                  className="me-1.5 inline-block rounded bg-primary-100/80 px-1.5 py-0.5 text-xs font-bold font-mono text-primary-800"
                >
                  k
                </code>
                {t('labelTargetK')}
              </label>
              <div className="inline-flex w-full max-w-full items-center rounded-lg border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => stepIntField('k', -1)}
                  aria-label="− k"
                  className="px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                >
                  −
                </button>
                <input
                  id="binom-param-k"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={texts.k}
                  onChange={(e) => updateIntField('k', e.target.value)}
                  className="min-w-0 flex-1 border-x border-neutral-200 px-2 py-2 text-center text-sm font-semibold text-neutral-900 tabular-nums outline-none focus:bg-primary-50"
                />
                <button
                  type="button"
                  onClick={() => stepIntField('k', 1)}
                  aria-label="+ k"
                  className="px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 shrink-0"
                >
                  +
                </button>
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {result
                  ? t('hintTargetKRange', { max: result.params.n })
                  : t('hintTargetK')}
              </p>
            </div>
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

          {/* CSPRNG Bernoulli Trial Simulation Controls */}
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

        {/* Right panel: Exact Probabilities, Approximations, Moments, Dual PMF/CDF Chart, Simulation & Table */}
        <div className="min-w-0 lg:w-3/5 space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {result && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={`binomial_n${result.params.n}_p${result.params.p}_k${result.params.k}`}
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
              {/* 5 Exact & Cumulative Probability Cards + Approximation Summary */}
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setTailHighlight('eq')}
                  className={`text-start rounded-xl border-2 p-3.5 min-w-0 transition-colors ${
                    tailHighlight === 'eq'
                      ? 'border-primary-500 bg-primary-50/90'
                      : 'border-primary-200 bg-primary-50/50 hover:border-primary-400'
                  }`}
                >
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
                  <div
                    dir="ltr"
                    className="mt-0.5 text-xs font-mono text-primary-700/80 tabular-nums"
                  >
                    {formatDecimal(result.pmf, 6)}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTailHighlight('ge')}
                  className={`text-start rounded-xl border-2 p-3.5 min-w-0 transition-colors ${
                    tailHighlight === 'ge'
                      ? 'border-emerald-500 bg-emerald-50/90'
                      : 'border-emerald-200 bg-emerald-50/50 hover:border-emerald-400'
                  }`}
                >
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
                  <div
                    dir="ltr"
                    className="mt-0.5 text-xs font-mono text-emerald-700/80 tabular-nums"
                  >
                    {formatDecimal(result.pGreaterOrEqual, 6)}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTailHighlight('le')}
                  className={`text-start rounded-xl border p-3.5 min-w-0 transition-colors ${
                    tailHighlight === 'le'
                      ? 'border-primary-500 bg-primary-50/60 ring-1 ring-primary-400'
                      : 'border-neutral-200 bg-neutral-50/80 hover:border-primary-300'
                  }`}
                >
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
                </button>

                <button
                  type="button"
                  onClick={() => setTailHighlight('lt')}
                  className={`text-start rounded-xl border p-3.5 min-w-0 transition-colors ${
                    tailHighlight === 'lt'
                      ? 'border-primary-500 bg-primary-50/60 ring-1 ring-primary-400'
                      : 'border-neutral-200 bg-neutral-50/80 hover:border-primary-300'
                  }`}
                >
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
                </button>

                <button
                  type="button"
                  onClick={() => setTailHighlight('gt')}
                  className={`text-start rounded-xl border p-3.5 min-w-0 transition-colors ${
                    tailHighlight === 'gt'
                      ? 'border-primary-500 bg-primary-50/60 ring-1 ring-primary-400'
                      : 'border-neutral-200 bg-neutral-50/80 hover:border-primary-300'
                  }`}
                >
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
                </button>

                {/* Normal & Poisson Approximation Quick Comparison Card */}
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0 space-y-1.5">
                  <div className="text-xs font-medium text-neutral-600 break-words" dir="auto">
                    {t('approxCardTitle')}
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span dir="auto" className="text-neutral-600">
                        {t('approxNormalLabel')}
                      </span>
                      <span dir="ltr" className="font-mono font-semibold text-neutral-900 tabular-nums">
                        {formatPercent(result.normalApproxGreaterOrEqual)}
                      </span>
                    </div>
                    <div
                      dir="auto"
                      className={`text-[11px] font-medium ${
                        result.normalApproxEligible ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {result.normalApproxEligible
                        ? t('approxNormalFit', {
                            diff: formatSignedPp(
                              result.normalApproxGreaterOrEqual - result.pGreaterOrEqual
                            ),
                          })
                        : t('approxNormalCaution')}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5 border-t border-neutral-100">
                      <span dir="auto" className="text-neutral-600">
                        {t('approxPoissonLabel')}
                      </span>
                      <span dir="ltr" className="font-mono font-semibold text-neutral-900 tabular-nums">
                        {formatPercent(result.poissonApproxGreaterOrEqual)}
                      </span>
                    </div>
                    <div
                      dir="auto"
                      className={`text-[11px] font-medium ${
                        result.poissonApproxEligible ? 'text-emerald-700' : 'text-neutral-500'
                      }`}
                    >
                      {result.poissonApproxEligible
                        ? t('approxPoissonFit', {
                            diff: formatSignedPp(
                              result.poissonApproxGreaterOrEqual - result.pGreaterOrEqual
                            ),
                          })
                        : t('approxPoissonCaution')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Distribution Moments Strip */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statMean')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums"
                  >
                    {formatDecimal(result.mean, 4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statVariance')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums"
                  >
                    {formatDecimal(result.variance, 4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statStdDev')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums"
                  >
                    {formatDecimal(result.stdDev, 4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0">
                  <dt dir="auto" className="text-xs text-neutral-500 break-words">
                    {t('statMode')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums"
                  >
                    {result.secondMode !== null
                      ? `${result.mode}, ${result.secondMode}`
                      : result.mode}
                  </dd>
                </div>
              </dl>

              {/* Interactive Dual PMF / CDF Bar Chart with Tail Shading */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5 sm:p-4 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                      {chartView === 'pmf' ? t('chartHeadingPmf') : t('chartHeadingCdf')}
                    </h3>
                    <p dir="auto" className="text-xs text-neutral-500 break-words">
                      {t('chartClickHint')}
                    </p>
                  </div>
                  <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 text-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => setChartView('pmf')}
                      dir="ltr"
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        chartView === 'pmf'
                          ? 'bg-primary-600 text-white'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      PMF
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartView('cdf')}
                      dir="ltr"
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        chartView === 'cdf'
                          ? 'bg-primary-600 text-white'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      CDF
                    </button>
                  </div>
                </div>

                {/* Highlighted tail indicator bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-primary-600" aria-hidden="true" />
                      <span dir="auto">{t('legendHighlighted')}</span>
                      <code dir="ltr" className="font-mono font-semibold text-primary-800">
                        P({tailLabels[tailHighlight]}) = {formatPercent(highlightedTailProb)}
                      </code>
                    </span>
                    {simulation && chartView === 'pmf' && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
                        <span dir="auto">{t('legendSimulated')}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto pb-1">
                  <div
                    dir="ltr"
                    className="flex items-end gap-1.5 h-44 pt-5 px-1"
                    style={{
                      minWidth: chartRows.length > 10 ? `${chartRows.length * 36}px` : undefined,
                    }}
                  >
                    {chartRows.map((row) => {
                      const isTarget = row.x === result.params.k;
                      const inTail = isBarHighlighted(row.x, result.params.k, tailHighlight);
                      const val = chartView === 'pmf' ? row.pmf : row.cdfLessOrEqual;
                      const theoryPct = Math.max(val > 0 ? 2 : 0, (val / maxBarValue) * 100);
                      const simProb =
                        simulation && chartView === 'pmf'
                          ? (simulation.counts[row.x] ?? 0) / simulation.trials
                          : null;
                      const simPct =
                        simProb !== null
                          ? Math.max(simProb > 0 ? 2 : 0, (simProb / maxBarValue) * 100)
                          : 0;

                      return (
                        <button
                          key={row.x}
                          type="button"
                          onClick={() => handleSelectTargetK(row.x)}
                          title={`k = ${row.x} | P(X=${row.x}) = ${formatPercent(row.pmf)} | P(X≤${row.x}) = ${formatPercent(row.cdfLessOrEqual)}${
                            simProb !== null ? ` | Sim = ${formatPercent(simProb)}` : ''
                          }`}
                          aria-pressed={isTarget}
                          className="group flex-1 min-w-[26px] h-full flex flex-col items-center justify-end gap-1 focus:outline-none"
                        >
                          <span
                            className={`text-[10px] font-mono tabular-nums leading-none ${
                              isTarget
                                ? 'font-bold text-primary-700'
                                : 'text-neutral-500 group-hover:text-neutral-800'
                            }`}
                          >
                            {val >= 0.01 ? `${(val * 100).toFixed(0)}%` : val > 0 ? '<1%' : '0%'}
                          </span>
                          <div className="w-full flex-1 flex items-end justify-center gap-0.5">
                            <div
                              className={`rounded-t transition-all ${
                                simProb !== null ? 'w-1/2' : 'w-full max-w-[34px]'
                              } ${
                                isTarget
                                  ? 'bg-primary-700'
                                  : inTail
                                    ? 'bg-primary-500 group-hover:bg-primary-600'
                                    : 'bg-primary-200 group-hover:bg-primary-400'
                              }`}
                              style={{ height: `${theoryPct}%` }}
                            />
                            {simProb !== null && (
                              <div
                                className="w-1/2 rounded-t bg-emerald-500/85 transition-all"
                                style={{ height: `${simPct}%` }}
                              />
                            )}
                          </div>
                          <span
                            className={`text-xs font-mono tabular-nums px-1 rounded ${
                              isTarget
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
                        const simCount = simulation ? (simulation.counts[row.x] ?? 0) : 0;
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
