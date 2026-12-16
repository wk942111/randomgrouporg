'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import {
  computeBayes,
  computeRepeatedTrials,
  computeTwoEvents,
  computeWeightedSpace,
  formatDecimal,
  formatFraction,
  formatPercent,
  formatSignedDelta,
  parseProbabilityInput,
  simulateBayes,
  simulateRepeatedTrials,
  simulateTwoEvents,
  simulateWeightedSpace,
  type BayesResult,
  type BayesSimulation,
  type RepeatedTrialsResult,
  type RepeatedTrialsSimulation,
  type TwoEventsResult,
  type TwoEventsSimulation,
  type WeightedEventInput,
  type WeightedSpaceResult,
  type WeightedSpaceSimulation,
} from '@/utils/probabilityMath';

type CalculatorMode = 'twoEvents' | 'bayes' | 'repeated' | 'weighted';

interface WeightedRowState {
  id: string;
  label: string;
  weightText: string;
}

const MONTE_CARLO_TRIALS = 10000;

const EVENT_COLORS = [
  '#2563eb',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#0ea5e9',
  '#8b5cf6',
  '#14b8a6',
  '#f97316',
];

const INITIAL_WEIGHTED_ROWS: WeightedRowState[] = [
  { id: 'ev-1', label: 'A', weightText: '3' },
  { id: 'ev-2', label: 'B', weightText: '2' },
  { id: 'ev-3', label: 'C', weightText: '1' },
];

interface ProbFieldProps {
  id: string;
  label: string;
  symbol: string;
  rawText: string;
  numericValue: number;
  isValid: boolean;
  invalidMessage: string;
  onTextChange: (next: string) => void;
  onSliderChange: (next: number) => void;
}

function ProbInputField({
  id,
  label,
  symbol,
  rawText,
  numericValue,
  isValid,
  invalidMessage,
  onTextChange,
  onSliderChange,
}: ProbFieldProps) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <label htmlFor={id} dir="auto" className="text-sm font-medium text-neutral-800 break-words">
          {label}{' '}
          <code
            dir="ltr"
            className="rounded bg-white border border-neutral-200 px-1.5 py-0.5 text-xs font-mono text-primary-700"
          >
            {symbol}
          </code>
        </label>
        <span dir="ltr" className="text-xs font-semibold text-primary-700 tabular-nums">
          {formatPercent(numericValue)} · {formatFraction(numericValue)}
        </span>
      </div>
      <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2.5 min-w-0">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          dir="ltr"
          value={rawText}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="0.5 / 1/2"
          className={`w-full min-[380px]:w-28 shrink-0 rounded-lg border px-2.5 py-1.5 text-sm font-mono bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-500 ${
            isValid ? 'border-neutral-300 text-neutral-900' : 'border-rose-400 text-rose-700'
          }`}
          aria-invalid={!isValid}
        />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={Number(numericValue.toFixed(4))}
          onChange={(e) => onSliderChange(Number(e.target.value))}
          aria-label={symbol}
          className="w-full min-w-0 accent-primary-600 cursor-pointer"
        />
      </div>
      {!isValid && (
        <p dir="auto" className="text-xs text-rose-600 break-words">
          {invalidMessage}
        </p>
      )}
    </div>
  );
}

function VennDiagramSvg({
  result,
  titleLabel,
  neitherLabel,
}: {
  result: TwoEventsResult;
  titleLabel: string;
  neitherLabel: string;
}) {
  const aOpacity = 0.14 + result.pA * 0.28;
  const bOpacity = 0.14 + result.pB * 0.28;

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 min-w-0">
      <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2 break-words">
        {titleLabel}
      </p>
      <div dir="ltr">
        <svg
          viewBox="0 0 360 220"
          className="w-full max-w-[380px] mx-auto h-auto block"
          role="img"
          aria-label={titleLabel}
          direction="ltr"
        >
        <rect
          x="8"
          y="8"
          width="344"
          height="204"
          rx="12"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />
        <text x="20" y="26" fontSize="11" fontWeight="700" fill="#64748b">
          Ω = 100%
        </text>

        <circle
          cx="140"
          cy="112"
          r="68"
          fill={`rgba(37, 99, 235, ${aOpacity.toFixed(2)})`}
          stroke="#2563eb"
          strokeWidth="2"
        />
        <circle
          cx="220"
          cy="112"
          r="68"
          fill={`rgba(16, 185, 129, ${bOpacity.toFixed(2)})`}
          stroke="#059669"
          strokeWidth="2"
        />

        <text x="98" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d4ed8">
          A ({formatPercent(result.pA, 1)})
        </text>
        <text x="262" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#047857">
          B ({formatPercent(result.pB, 1)})
        </text>

        <text x="108" y="108" textAnchor="middle" fontSize="10" fill="#1e3a8a">
          A \ B
        </text>
        <text x="108" y="124" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">
          {formatPercent(result.pOnlyA, 1)}
        </text>
        <text x="108" y="138" textAnchor="middle" fontSize="9.5" fill="#475569">
          {formatDecimal(result.pOnlyA, 3)}
        </text>

        <text x="180" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
          A ∩ B
        </text>
        <text x="180" y="124" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
          {formatPercent(result.pAnd, 1)}
        </text>
        <text x="180" y="138" textAnchor="middle" fontSize="9.5" fill="#334155">
          {formatDecimal(result.pAnd, 3)}
        </text>

        <text x="252" y="108" textAnchor="middle" fontSize="10" fill="#065f46">
          B \ A
        </text>
        <text x="252" y="124" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065f46">
          {formatPercent(result.pOnlyB, 1)}
        </text>
        <text x="252" y="138" textAnchor="middle" fontSize="9.5" fill="#475569">
          {formatDecimal(result.pOnlyB, 3)}
        </text>

        <text x="342" y="200" textAnchor="end" fontSize="10.5" fontWeight="600" fill="#475569">
          {neitherLabel}: {formatPercent(result.pNeither, 1)} ({formatDecimal(result.pNeither, 3)})
        </text>
        </svg>
      </div>
    </div>
  );
}

function BayesTreeSvg({
  result,
  titleLabel,
}: {
  result: BayesResult;
  titleLabel: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 min-w-0">
      <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2 break-words">
        {titleLabel}
      </p>
      <div dir="ltr">
        <svg
          viewBox="0 0 430 236"
          className="w-full max-w-[440px] mx-auto h-auto block"
          role="img"
          aria-label={titleLabel}
          direction="ltr"
        >
        <rect x="4" y="4" width="422" height="228" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />

        {/* Root to A / not A */}
        <line x1="48" y1="118" x2="146" y2="64" stroke="#2563eb" strokeWidth="2" />
        <line x1="48" y1="118" x2="146" y2="172" stroke="#64748b" strokeWidth="2" />

        {/* A to B / not B */}
        <line x1="174" y1="64" x2="294" y2="38" stroke="#2563eb" strokeWidth="2.5" />
        <line x1="174" y1="64" x2="294" y2="90" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* not A to B / not B */}
        <line x1="174" y1="172" x2="294" y2="146" stroke="#f59e0b" strokeWidth="2.5" />
        <line x1="174" y1="172" x2="294" y2="198" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* Nodes */}
        <circle cx="38" cy="118" r="14" fill="#0f172a" />
        <text x="38" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
          Ω
        </text>

        <circle cx="160" cy="64" r="15" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
        <text x="160" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
          A
        </text>

        <circle cx="160" cy="172" r="15" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
        <text x="160" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
          ¬A
        </text>

        {/* Branch probability labels */}
        <text x="90" y="80" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1d4ed8">
          {formatPercent(result.priorA, 1)}
        </text>
        <text x="90" y="164" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
          {formatPercent(result.priorNotA, 1)}
        </text>

        <text x="232" y="42" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1d4ed8">
          B|A: {formatPercent(result.pBGivenA, 1)}
        </text>
        <text x="232" y="92" textAnchor="middle" fontSize="9.5" fill="#64748b">
          ¬B|A: {formatPercent(1 - result.pBGivenA, 1)}
        </text>
        <text x="232" y="150" textAnchor="middle" fontSize="10" fontWeight="600" fill="#b45309">
          B|¬A: {formatPercent(result.pBGivenNotA, 1)}
        </text>
        <text x="232" y="200" textAnchor="middle" fontSize="9.5" fill="#64748b">
          ¬B|¬A: {formatPercent(1 - result.pBGivenNotA, 1)}
        </text>

        {/* Leaf pill boxes */}
        <rect x="298" y="23" width="118" height="30" rx="7" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
        <text x="357" y="36" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">
          A ∩ B
        </text>
        <text x="357" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1d4ed8">
          {formatPercent(result.jointAB, 2)}
        </text>

        <rect x="298" y="75" width="118" height="30" rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="357" y="88" textAnchor="middle" fontSize="9.5" fill="#475569">
          A ∩ ¬B
        </text>
        <text x="357" y="100" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
          {formatPercent(result.jointANotB, 2)}
        </text>

        <rect x="298" y="131" width="118" height="30" rx="7" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
        <text x="357" y="144" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400e">
          ¬A ∩ B
        </text>
        <text x="357" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">
          {formatPercent(result.jointNotAB, 2)}
        </text>

        <rect x="298" y="183" width="118" height="30" rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="357" y="196" textAnchor="middle" fontSize="9.5" fill="#475569">
          ¬A ∩ ¬B
        </text>
        <text x="357" y="208" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
          {formatPercent(result.jointNotANotB, 2)}
        </text>
        </svg>
      </div>
    </div>
  );
}

function RepeatedTrialsTreeSvg({
  result,
  titleLabel,
  allSuccessLabel,
  atLeastOneLabel,
  allFailLabel,
}: {
  result: RepeatedTrialsResult;
  titleLabel: string;
  allSuccessLabel: string;
  atLeastOneLabel: string;
  allFailLabel: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 min-w-0">
      <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2 break-words">
        {titleLabel}
      </p>
      <div dir="ltr">
        <svg
          viewBox="0 0 430 220"
          className="w-full max-w-[440px] mx-auto h-auto block"
          role="img"
          aria-label={titleLabel}
          direction="ltr"
        >
        <rect x="4" y="4" width="422" height="212" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />

        {/* Stage lines */}
        <line x1="48" y1="110" x2="142" y2="54" stroke="#10b981" strokeWidth="2.2" />
        <line x1="48" y1="110" x2="142" y2="166" stroke="#f43f5e" strokeWidth="2.2" />

        {/* Continuation to n */}
        <line x1="168" y1="54" x2="262" y2="42" stroke="#10b981" strokeWidth="2.2" />
        <line x1="168" y1="54" x2="262" y2="110" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="4 3" />
        <line x1="168" y1="166" x2="262" y2="110" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="4 3" />
        <line x1="168" y1="166" x2="262" y2="178" stroke="#f43f5e" strokeWidth="2.2" />

        {/* Root node */}
        <circle cx="36" cy="110" r="14" fill="#0f172a" />
        <text x="36" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
          n={result.n}
        </text>

        {/* Trial 1 nodes */}
        <circle cx="155" cy="54" r="14" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
        <text x="155" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">
          S₁
        </text>
        <circle cx="155" cy="166" r="14" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2" />
        <text x="155" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9f1239">
          F₁
        </text>

        <text x="90" y="72" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
          p = {formatDecimal(result.p, 3)}
        </text>
        <text x="90" y="156" textAnchor="middle" fontSize="10" fontWeight="600" fill="#be123c">
          1−p = {formatDecimal(result.q, 3)}
        </text>

        <text x="214" y="38" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#047857">
          × p^(n−1)
        </text>
        <text x="214" y="188" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#be123c">
          × (1−p)^(n−1)
        </text>

        {/* Outcome summary boxes */}
        <rect x="266" y="22" width="148" height="40" rx="8" fill="#d1fae5" stroke="#059669" strokeWidth="1.5" />
        <text x="340" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065f46">
          p^{result.n} · {allSuccessLabel}
        </text>
        <text x="340" y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
          {formatPercent(result.pAllSuccess, 2)}
        </text>

        <rect x="266" y="90" width="148" height="40" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
        <text x="340" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">
          1−(1−p)^{result.n} · {atLeastOneLabel}
        </text>
        <text x="340" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
          {formatPercent(result.pAtLeastOne, 2)}
        </text>

        <rect x="266" y="158" width="148" height="40" rx="8" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.5" />
        <text x="340" y="174" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
          (1−p)^{result.n} · {allFailLabel}
        </text>
        <text x="340" y="189" textAnchor="middle" fontSize="11" fontWeight="700" fill="#be123c">
          {formatPercent(result.pAllFail, 2)}
        </text>
        </svg>
      </div>
    </div>
  );
}

function WeightedSpaceDonutSvg({
  result,
  titleLabel,
}: {
  result: WeightedSpaceResult;
  titleLabel: string;
}) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  const segments = result.events.map((ev, idx) => {
    const startOffset = cumulative * circumference;
    const length = ev.probability * circumference;
    cumulative += ev.probability;
    return {
      ...ev,
      color: EVENT_COLORS[idx % EVENT_COLORS.length],
      dashArray: `${length.toFixed(2)} ${(circumference - length).toFixed(2)}`,
      dashOffset: (-startOffset).toFixed(2),
    };
  });

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 min-w-0">
      <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2 break-words">
        {titleLabel}
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 min-w-0">
        <svg
          viewBox="0 0 180 180"
          className="w-full max-w-[180px] h-auto shrink-0 block"
          role="img"
          aria-label={titleLabel}
          direction="ltr"
        >
          <circle cx="90" cy="90" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="24" />
          <g transform="rotate(-90 90 90)">
            {segments.map((seg) =>
              seg.probability > 0 ? (
                <circle
                  key={seg.id}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="24"
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                />
              ) : null
            )}
          </g>
          <text x="90" y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            ΣP = {result.totalWeight > 0 ? '100%' : '0%'}
          </text>
          <text x="90" y="102" textAnchor="middle" fontSize="10" fill="#64748b">
            Σw = {formatDecimal(result.totalWeight, 2)}
          </text>
        </svg>

        <ul className="w-full sm:flex-1 space-y-1.5 min-w-0">
          {segments.map((seg) => (
            <li key={seg.id} className="flex items-center justify-between gap-2 text-xs min-w-0">
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span dir="auto" className="font-medium text-neutral-800 truncate">
                  {seg.label}
                </span>
              </span>
              <span dir="ltr" className="font-mono font-semibold text-neutral-700 tabular-nums shrink-0">
                {formatPercent(seg.probability, 1)} ({formatFraction(seg.probability)})
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ProbabilityCalculator() {
  const t = useTranslations('tools.probabilityCalculator.ui');

  const [mode, setMode] = useState<CalculatorMode>('twoEvents');

  // Mode 1: Two Independent Events
  const [pAText, setPAText] = useState('0.4');
  const [pBText, setPBText] = useState('0.5');
  const [simTwo, setSimTwo] = useState<TwoEventsSimulation | null>(null);

  // Mode 2: Conditional & Bayes' Theorem
  const [priorAText, setPriorAText] = useState('0.01');
  const [pBGivenAText, setPBGivenAText] = useState('0.95');
  const [pBGivenNotAText, setPBGivenNotAText] = useState('0.05');
  const [simBayes, setSimBayes] = useState<BayesSimulation | null>(null);

  // Mode 3: Repeated Independent Trials
  const [trialPText, setTrialPText] = useState('1/6');
  const [trialN, setTrialN] = useState(4);
  const [simRepeated, setSimRepeated] = useState<RepeatedTrialsSimulation | null>(null);

  // Mode 4: Custom Weighted Sample Space
  const [weightedRows, setWeightedRows] = useState<WeightedRowState[]>(INITIAL_WEIGHTED_ROWS);
  const [nextRowSeq, setNextRowSeq] = useState(4);
  const [simWeighted, setSimWeighted] = useState<WeightedSpaceSimulation | null>(null);

  const parsedPA = useMemo(() => parseProbabilityInput(pAText), [pAText]);
  const parsedPB = useMemo(() => parseProbabilityInput(pBText), [pBText]);
  const effectivePA = parsedPA ?? 0.4;
  const effectivePB = parsedPB ?? 0.5;
  const twoResult = useMemo(
    () => computeTwoEvents(effectivePA, effectivePB),
    [effectivePA, effectivePB]
  );

  const parsedPriorA = useMemo(() => parseProbabilityInput(priorAText), [priorAText]);
  const parsedPBGivenA = useMemo(() => parseProbabilityInput(pBGivenAText), [pBGivenAText]);
  const parsedPBGivenNotA = useMemo(
    () => parseProbabilityInput(pBGivenNotAText),
    [pBGivenNotAText]
  );
  const effectivePriorA = parsedPriorA ?? 0.01;
  const effectivePBGivenA = parsedPBGivenA ?? 0.95;
  const effectivePBGivenNotA = parsedPBGivenNotA ?? 0.05;
  const bayesResult = useMemo(
    () => computeBayes(effectivePriorA, effectivePBGivenA, effectivePBGivenNotA),
    [effectivePriorA, effectivePBGivenA, effectivePBGivenNotA]
  );

  const parsedTrialP = useMemo(() => parseProbabilityInput(trialPText), [trialPText]);
  const effectiveTrialP = parsedTrialP ?? 1 / 6;
  const repeatedResult = useMemo(
    () => computeRepeatedTrials(effectiveTrialP, trialN),
    [effectiveTrialP, trialN]
  );

  const weightedInputs: WeightedEventInput[] = useMemo(
    () =>
      weightedRows.map((row, idx) => {
        const parsed = Number(row.weightText.trim().replace(/,/g, '.'));
        return {
          id: row.id,
          label: row.label.trim() || t('weightedDefaultLabel', { index: idx + 1 }),
          weight: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
        };
      }),
    [weightedRows, t]
  );

  const weightedResult = useMemo(() => computeWeightedSpace(weightedInputs), [weightedInputs]);

  const handleModeChange = (nextMode: CalculatorMode) => {
    setMode(nextMode);
  };

  const handleRunMonteCarlo = () => {
    if (mode === 'twoEvents') {
      setSimTwo(simulateTwoEvents(effectivePA, effectivePB, MONTE_CARLO_TRIALS));
    } else if (mode === 'bayes') {
      setSimBayes(
        simulateBayes(effectivePriorA, effectivePBGivenA, effectivePBGivenNotA, MONTE_CARLO_TRIALS)
      );
    } else if (mode === 'repeated') {
      setSimRepeated(simulateRepeatedTrials(effectiveTrialP, trialN, MONTE_CARLO_TRIALS));
    } else if (mode === 'weighted' && weightedResult.totalWeight > 0) {
      setSimWeighted(simulateWeightedSpace(weightedResult.events, MONTE_CARLO_TRIALS));
    }
  };

  const addWeightedRow = () => {
    const id = `ev-${nextRowSeq}`;
    setNextRowSeq((prev) => prev + 1);
    setWeightedRows((prev) => [
      ...prev,
      { id, label: t('weightedDefaultLabel', { index: prev.length + 1 }), weightText: '1' },
    ]);
    setSimWeighted(null);
  };

  const removeWeightedRow = (id: string) => {
    setWeightedRows((prev) => (prev.length > 2 ? prev.filter((r) => r.id !== id) : prev));
    setSimWeighted(null);
  };

  const updateWeightedRow = (id: string, field: 'label' | 'weightText', value: string) => {
    setWeightedRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    setSimWeighted(null);
  };

  const setEqualWeights = () => {
    setWeightedRows((prev) => prev.map((r) => ({ ...r, weightText: '1' })));
    setSimWeighted(null);
  };

  const buildClassroomStepsText = (): string => {
    if (mode === 'twoEvents') {
      const lines = [
        `${t('tabTwoEvents')}`,
        `P(A) = ${formatDecimal(twoResult.pA)} (${formatPercent(twoResult.pA)}, ${formatFraction(twoResult.pA)})`,
        `P(B) = ${formatDecimal(twoResult.pB)} (${formatPercent(twoResult.pB)}, ${formatFraction(twoResult.pB)})`,
        `1. P(A ∩ B) = P(A) × P(B) = ${formatDecimal(twoResult.pA)} × ${formatDecimal(twoResult.pB)} = ${formatDecimal(twoResult.pAnd)} (${formatPercent(twoResult.pAnd)}, ${formatFraction(twoResult.pAnd)})`,
        `2. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = ${formatDecimal(twoResult.pOr)} (${formatPercent(twoResult.pOr)}, ${formatFraction(twoResult.pOr)})`,
        `3. P(A \\ B) = P(A) × (1 − P(B)) = ${formatDecimal(twoResult.pOnlyA)} (${formatPercent(twoResult.pOnlyA)})`,
        `4. P(B \\ A) = (1 − P(A)) × P(B) = ${formatDecimal(twoResult.pOnlyB)} (${formatPercent(twoResult.pOnlyB)})`,
        `5. P(A ⊕ B) = P(A \\ B) + P(B \\ A) = ${formatDecimal(twoResult.pXor)} (${formatPercent(twoResult.pXor)})`,
        `6. P(¬A ∩ ¬B) = (1 − P(A)) × (1 − P(B)) = ${formatDecimal(twoResult.pNeither)} (${formatPercent(twoResult.pNeither)})`,
        `7. P(¬A) = ${formatDecimal(twoResult.pNotA)} (${formatPercent(twoResult.pNotA)}) | P(¬B) = ${formatDecimal(twoResult.pNotB)} (${formatPercent(twoResult.pNotB)})`,
      ];
      if (simTwo) {
        lines.push(
          `---`,
          `${t('monteCarloTitle', { trials: simTwo.trials })}`,
          `P(A ∩ B): ${formatPercent(simTwo.pAnd)} vs ${formatPercent(twoResult.pAnd)}`,
          `P(A ∪ B): ${formatPercent(simTwo.pOr)} vs ${formatPercent(twoResult.pOr)}`,
          `P(¬A ∩ ¬B): ${formatPercent(simTwo.pNeither)} vs ${formatPercent(twoResult.pNeither)}`
        );
      }
      return lines.join('\n');
    }

    if (mode === 'bayes') {
      const postText =
        bayesResult.posteriorAGivenB !== null
          ? `${formatDecimal(bayesResult.posteriorAGivenB)} (${formatPercent(bayesResult.posteriorAGivenB)}, ${formatFraction(bayesResult.posteriorAGivenB)})`
          : t('undefinedLabel');
      const lines = [
        `${t('tabBayes')}`,
        `P(A) = ${formatDecimal(bayesResult.priorA)}, P(B|A) = ${formatDecimal(bayesResult.pBGivenA)}, P(B|¬A) = ${formatDecimal(bayesResult.pBGivenNotA)}`,
        `1. P(A ∩ B) = P(A) × P(B|A) = ${formatDecimal(bayesResult.priorA)} × ${formatDecimal(bayesResult.pBGivenA)} = ${formatDecimal(bayesResult.jointAB, 6)}`,
        `2. P(¬A ∩ B) = (1 − P(A)) × P(B|¬A) = ${formatDecimal(bayesResult.priorNotA)} × ${formatDecimal(bayesResult.pBGivenNotA)} = ${formatDecimal(bayesResult.jointNotAB, 6)}`,
        `3. P(B) = P(A ∩ B) + P(¬A ∩ B) = ${formatDecimal(bayesResult.pB, 6)} (${formatPercent(bayesResult.pB)})`,
        `4. P(A|B) = P(A ∩ B) / P(B) = ${postText}`,
      ];
      if (simBayes) {
        lines.push(
          `---`,
          `${t('monteCarloTitle', { trials: simBayes.trials })}`,
          `P(B): ${formatPercent(simBayes.pB)} vs ${formatPercent(bayesResult.pB)}`,
          `P(A|B): ${simBayes.posteriorAGivenB !== null ? formatPercent(simBayes.posteriorAGivenB) : t('undefinedLabel')} (${simBayes.countAB}/${simBayes.countB})`
        );
      }
      return lines.join('\n');
    }

    if (mode === 'repeated') {
      const lines = [
        `${t('tabRepeated')}`,
        `p = ${formatDecimal(repeatedResult.p)} (${formatFraction(repeatedResult.p)}), n = ${repeatedResult.n}`,
        `1. P(>= 1) = 1 − (1 − p)^n = 1 − (${formatDecimal(repeatedResult.q)})^${repeatedResult.n} = ${formatDecimal(repeatedResult.pAtLeastOne)} (${formatPercent(repeatedResult.pAtLeastOne)})`,
        `2. P(all ${repeatedResult.n}) = p^n = ${formatDecimal(repeatedResult.pAllSuccess, 6)} (${formatPercent(repeatedResult.pAllSuccess)})`,
        `3. P(none) = (1 − p)^n = ${formatDecimal(repeatedResult.pAllFail, 6)} (${formatPercent(repeatedResult.pAllFail)})`,
        `4. P(exactly 1) = n·p·(1 − p)^(n−1) = ${formatDecimal(repeatedResult.pExactlyOne)} (${formatPercent(repeatedResult.pExactlyOne)})`,
        `5. E[X] = n × p = ${formatDecimal(repeatedResult.expectedSuccesses, 3)}`,
      ];
      if (simRepeated) {
        lines.push(
          `---`,
          `${t('monteCarloTitle', { trials: simRepeated.trials })}`,
          `P(>= 1): ${formatPercent(simRepeated.pAtLeastOne)} vs ${formatPercent(repeatedResult.pAtLeastOne)}`,
          `P(none): ${formatPercent(simRepeated.pAllFail)} vs ${formatPercent(repeatedResult.pAllFail)}`
        );
      }
      return lines.join('\n');
    }

    const lines = [
      `${t('tabWeighted')} (Σw = ${formatDecimal(weightedResult.totalWeight, 2)})`,
      ...weightedResult.events.map(
        (ev, idx) =>
          `${idx + 1}. ${ev.label}: w=${formatDecimal(ev.weight, 2)} → P=${formatDecimal(ev.probability)} (${formatPercent(ev.probability)}, ${formatFraction(ev.probability)}), P(¬)=${formatPercent(ev.complement)}`
      ),
    ];
    if (simWeighted) {
      lines.push(
        `---`,
        `${t('monteCarloTitle', { trials: simWeighted.trials })}`,
        ...weightedResult.events.map(
          (ev, idx) =>
            `${ev.label}: ${formatPercent(simWeighted.frequencies[idx] ?? 0)} (${simWeighted.counts[idx] ?? 0}/${simWeighted.trials})`
        )
      );
    }
    return lines.join('\n');
  };

  const tabs: { id: CalculatorMode; label: string }[] = [
    { id: 'twoEvents', label: t('tabTwoEvents') },
    { id: 'bayes', label: t('tabBayes') },
    { id: 'repeated', label: t('tabRepeated') },
    { id: 'weighted', label: t('tabWeighted') },
  ];

  const metricCardClass =
    'rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0 flex flex-col justify-between gap-1';

  return (
    <div className="space-y-6 min-w-0">
      {/* Mode selector tabs */}
      <div
        role="tablist"
        aria-label={t('modeTabsAria')}
        className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2"
      >
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(tab.id)}
              dir="auto"
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors text-start break-words ${
                active
                  ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main split workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* Left: Controls & Presets */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          {mode === 'twoEvents' && (
            <div className="card p-4 bg-white space-y-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('twoEventsHeading')}
                </h2>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('inputFormatHint')}
                </p>
              </div>

              <ProbInputField
                id="prob-a-input"
                label={t('labelEventA')}
                symbol="P(A)"
                rawText={pAText}
                numericValue={effectivePA}
                isValid={parsedPA !== null}
                invalidMessage={t('invalidProbError')}
                onTextChange={(next) => {
                  setPAText(next);
                  setSimTwo(null);
                }}
                onSliderChange={(val) => {
                  setPAText(formatDecimal(val, 2));
                  setSimTwo(null);
                }}
              />

              <ProbInputField
                id="prob-b-input"
                label={t('labelEventB')}
                symbol="P(B)"
                rawText={pBText}
                numericValue={effectivePB}
                isValid={parsedPB !== null}
                invalidMessage={t('invalidProbError')}
                onTextChange={(next) => {
                  setPBText(next);
                  setSimTwo(null);
                }}
                onSliderChange={(val) => {
                  setPBText(formatDecimal(val, 2));
                  setSimTwo(null);
                }}
              />

              <div className="space-y-2 pt-1 min-w-0">
                <p dir="auto" className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
                  {t('presetsLabel')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPAText('1/2');
                      setPBText('1/2');
                      setSimTwo(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetTwoCoins')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPAText('1/6');
                      setPBText('1/4');
                      setSimTwo(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetDieCard')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPAText('0.4');
                      setPBText('0.3');
                      setSimTwo(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetWeather')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'bayes' && (
            <div className="card p-4 bg-white space-y-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('bayesHeading')}
                </h2>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('inputFormatHint')}
                </p>
              </div>

              <ProbInputField
                id="bayes-prior-a"
                label={t('labelPriorA')}
                symbol="P(A)"
                rawText={priorAText}
                numericValue={effectivePriorA}
                isValid={parsedPriorA !== null}
                invalidMessage={t('invalidProbError')}
                onTextChange={(next) => {
                  setPriorAText(next);
                  setSimBayes(null);
                }}
                onSliderChange={(val) => {
                  setPriorAText(formatDecimal(val, 3));
                  setSimBayes(null);
                }}
              />

              <ProbInputField
                id="bayes-b-given-a"
                label={t('labelBGivenA')}
                symbol="P(B|A)"
                rawText={pBGivenAText}
                numericValue={effectivePBGivenA}
                isValid={parsedPBGivenA !== null}
                invalidMessage={t('invalidProbError')}
                onTextChange={(next) => {
                  setPBGivenAText(next);
                  setSimBayes(null);
                }}
                onSliderChange={(val) => {
                  setPBGivenAText(formatDecimal(val, 2));
                  setSimBayes(null);
                }}
              />

              <ProbInputField
                id="bayes-b-given-not-a"
                label={t('labelBGivenNotA')}
                symbol="P(B|¬A)"
                rawText={pBGivenNotAText}
                numericValue={effectivePBGivenNotA}
                isValid={parsedPBGivenNotA !== null}
                invalidMessage={t('invalidProbError')}
                onTextChange={(next) => {
                  setPBGivenNotAText(next);
                  setSimBayes(null);
                }}
                onSliderChange={(val) => {
                  setPBGivenNotAText(formatDecimal(val, 2));
                  setSimBayes(null);
                }}
              />

              <div className="space-y-2 pt-1 min-w-0">
                <p dir="auto" className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
                  {t('presetsLabel')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPriorAText('0.01');
                      setPBGivenAText('0.95');
                      setPBGivenNotAText('0.05');
                      setSimBayes(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetMedicalTest')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPriorAText('0.2');
                      setPBGivenAText('0.85');
                      setPBGivenNotAText('0.1');
                      setSimBayes(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetSpamFilter')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPriorAText('0.05');
                      setPBGivenAText('0.9');
                      setPBGivenNotAText('0.04');
                      setSimBayes(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetQualityCheck')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'repeated' && (
            <div className="card p-4 bg-white space-y-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('repeatedHeading')}
                </h2>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('inputFormatHint')}
                </p>
              </div>

              <ProbInputField
                id="repeated-p"
                label={t('labelSingleSuccess')}
                symbol="p"
                rawText={trialPText}
                numericValue={effectiveTrialP}
                isValid={parsedTrialP !== null}
                invalidMessage={t('invalidProbError')}
                onTextChange={(next) => {
                  setTrialPText(next);
                  setSimRepeated(null);
                }}
                onSliderChange={(val) => {
                  setTrialPText(formatDecimal(val, 2));
                  setSimRepeated(null);
                }}
              />

              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <label htmlFor="repeated-n" dir="auto" className="text-sm font-medium text-neutral-800">
                    {t('labelTrialCount')}{' '}
                    <code
                      dir="ltr"
                      className="rounded bg-white border border-neutral-200 px-1.5 py-0.5 text-xs font-mono text-primary-700"
                    >
                      n
                    </code>
                  </label>
                  <span dir="ltr" className="text-xs font-semibold text-primary-700 tabular-nums">
                    n = {trialN}
                  </span>
                </div>
                <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2.5 min-w-0">
                  <input
                    id="repeated-n"
                    type="number"
                    min={1}
                    max={1000}
                    step={1}
                    dir="ltr"
                    value={trialN}
                    onChange={(e) => {
                      const next = Math.max(1, Math.min(1000, Math.round(Number(e.target.value) || 1)));
                      setTrialN(next);
                      setSimRepeated(null);
                    }}
                    className="w-full min-[380px]:w-24 shrink-0 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm font-mono bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="range"
                    min={1}
                    max={100}
                    step={1}
                    value={Math.min(100, trialN)}
                    onChange={(e) => {
                      setTrialN(Number(e.target.value));
                      setSimRepeated(null);
                    }}
                    aria-label="n"
                    className="w-full min-w-0 accent-primary-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1 min-w-0">
                <p dir="auto" className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
                  {t('presetsLabel')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTrialPText('1/6');
                      setTrialN(4);
                      setSimRepeated(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetRollSix')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrialPText('1/2');
                      setTrialN(5);
                      setSimRepeated(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetFiveHeads')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrialPText('0.01');
                      setTrialN(100);
                      setSimRepeated(null);
                    }}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    {t('presetRareDrop')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'weighted' && (
            <div className="card p-4 bg-white space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h2 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('weightedHeading')}
                </h2>
                <button
                  type="button"
                  onClick={setEqualWeights}
                  className="btn btn-secondary text-xs py-1 px-2.5"
                >
                  {t('equalWeightsButton')}
                </button>
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('weightedHint')}
              </p>

              <div className="space-y-2 min-w-0">
                {weightedRows.map((row, idx) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap min-[380px]:flex-nowrap items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-2 min-w-0"
                  >
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: EVENT_COLORS[idx % EVENT_COLORS.length] }}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      dir="auto"
                      value={row.label}
                      onChange={(e) => updateWeightedRow(row.id, 'label', e.target.value)}
                      aria-label={t('weightedEventNameAria', { index: idx + 1 })}
                      className="flex-1 min-w-0 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      min={0}
                      step="any"
                      dir="ltr"
                      value={row.weightText}
                      onChange={(e) => updateWeightedRow(row.id, 'weightText', e.target.value)}
                      aria-label={t('weightedWeightAria', { index: idx + 1 })}
                      className="w-20 shrink-0 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm font-mono tabular-nums text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeWeightedRow(row.id)}
                      disabled={weightedRows.length <= 2}
                      aria-label={t('removeEventAria', { index: idx + 1 })}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs font-semibold text-neutral-500 hover:text-rose-600 hover:border-rose-200 disabled:opacity-40"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addWeightedRow}
                className="w-full rounded-lg border border-dashed border-primary-300 bg-primary-50/50 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-100/60 transition-colors"
              >
                {t('addEventButton')}
              </button>
            </div>
          )}

          {/* Action card: 10,000 Monte Carlo Trials + Copy/Export Classroom Steps */}
          <div className="card p-4 bg-white space-y-3 min-w-0">
            <button
              type="button"
              onClick={handleRunMonteCarlo}
              disabled={mode === 'weighted' && weightedResult.totalWeight <= 0}
              className="btn btn-primary w-full py-2.5 px-4 text-sm font-semibold disabled:opacity-50"
            >
              {t('runMonteCarloButton', { trials: MONTE_CARLO_TRIALS.toLocaleString('en-US') })}
            </button>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('monteCarloNote')}
            </p>
            <div className="pt-2 border-t border-neutral-100">
              <ResultToolbar
                getText={buildClassroomStepsText}
                fileName={`probability-${mode}`}
                labels={{
                  copy: t('copyStepsButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxtButton'),
                }}
              />
            </div>
          </div>
        </div>

        {/* Right: Synchronized SVG Diagram + Exact Outputs + Monte Carlo Table */}
        <div className="lg:col-span-7 space-y-4 min-w-0" aria-live="polite">
          {mode === 'twoEvents' && (
            <>
              <VennDiagramSvg
                result={twoResult}
                titleLabel={t('vennTitle')}
                neitherLabel={t('metricNeitherShort')}
              />

              <div className="card p-4 bg-white space-y-3 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('exactResultsHeading')}
                </h3>
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
                  {[
                    { label: t('metricAnd'), symbol: 'P(A ∩ B)', val: twoResult.pAnd, highlight: true },
                    { label: t('metricOr'), symbol: 'P(A ∪ B)', val: twoResult.pOr, highlight: true },
                    { label: t('metricOnlyA'), symbol: 'P(A \\ B)', val: twoResult.pOnlyA },
                    { label: t('metricOnlyB'), symbol: 'P(B \\ A)', val: twoResult.pOnlyB },
                    { label: t('metricXor'), symbol: 'P(A ⊕ B)', val: twoResult.pXor },
                    { label: t('metricNeither'), symbol: 'P(¬A ∩ ¬B)', val: twoResult.pNeither },
                    { label: t('metricNotA'), symbol: 'P(¬A)', val: twoResult.pNotA },
                    { label: t('metricNotB'), symbol: 'P(¬B)', val: twoResult.pNotB },
                  ].map((item) => (
                    <div
                      key={item.symbol}
                      className={
                        item.highlight
                          ? 'rounded-xl border border-primary-200 bg-primary-50/60 p-3 min-w-0 flex flex-col justify-between gap-1'
                          : metricCardClass
                      }
                    >
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span dir="auto" className="text-xs font-medium text-neutral-700 break-words">
                          {item.label}
                        </span>
                        <code dir="ltr" className="text-xs font-mono text-primary-700 shrink-0">
                          {item.symbol}
                        </code>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                        <span dir="ltr" className="text-lg font-bold text-neutral-900 tabular-nums">
                          {formatPercent(item.val)}
                        </span>
                        <span dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                          {formatDecimal(item.val)} · {formatFraction(item.val)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {simTwo && (
                <div className="card p-4 bg-white space-y-3 min-w-0">
                  <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                    {t('monteCarloTitle', { trials: simTwo.trials.toLocaleString('en-US') })}
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50">
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                            {t('mcColMetric')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColTheory')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColSimulated')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColDelta')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {[
                          { sym: 'P(A ∩ B)', theory: twoResult.pAnd, sim: simTwo.pAnd },
                          { sym: 'P(A ∪ B)', theory: twoResult.pOr, sim: simTwo.pOr },
                          { sym: 'P(A \\ B)', theory: twoResult.pOnlyA, sim: simTwo.pOnlyA },
                          { sym: 'P(B \\ A)', theory: twoResult.pOnlyB, sim: simTwo.pOnlyB },
                          { sym: 'P(A ⊕ B)', theory: twoResult.pXor, sim: simTwo.pXor },
                          { sym: 'P(¬A ∩ ¬B)', theory: twoResult.pNeither, sim: simTwo.pNeither },
                        ].map((row) => (
                          <tr key={row.sym}>
                            <th scope="row" className="px-3 py-2 text-start font-mono text-xs text-neutral-900 whitespace-nowrap">
                              <span dir="ltr">{row.sym}</span>
                            </th>
                            <td dir="ltr" className="px-3 py-2 text-start tabular-nums text-neutral-700 whitespace-nowrap">
                              {formatPercent(row.theory)}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-start font-semibold tabular-nums text-primary-700 whitespace-nowrap">
                              {formatPercent(row.sim)}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums text-neutral-600 whitespace-nowrap">
                              {formatSignedDelta(row.sim, row.theory)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'bayes' && (
            <>
              <BayesTreeSvg result={bayesResult} titleLabel={t('bayesTreeTitle')} />

              <div className="card p-4 bg-white space-y-4 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('exactResultsHeading')}
                </h3>
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricPosterior')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-primary-700">
                        P(A | B)
                      </code>
                    </div>
                    <p dir="ltr" className="mt-1 text-xl font-bold text-primary-800 tabular-nums">
                      {bayesResult.posteriorAGivenB !== null
                        ? formatPercent(bayesResult.posteriorAGivenB)
                        : t('undefinedLabel')}
                    </p>
                    {bayesResult.posteriorAGivenB !== null && (
                      <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                        {formatDecimal(bayesResult.posteriorAGivenB)} · {formatFraction(bayesResult.posteriorAGivenB)}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricTotalB')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-primary-700">
                        P(B)
                      </code>
                    </div>
                    <p dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
                      {formatPercent(bayesResult.pB)}
                    </p>
                    <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                      {formatDecimal(bayesResult.pB)} · {formatFraction(bayesResult.pB)}
                    </p>
                  </div>

                  <div className={metricCardClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricNotAGivenB')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-neutral-600">
                        P(¬A | B)
                      </code>
                    </div>
                    <p dir="ltr" className="text-base font-bold text-neutral-900 tabular-nums">
                      {bayesResult.posteriorNotAGivenB !== null
                        ? formatPercent(bayesResult.posteriorNotAGivenB)
                        : t('undefinedLabel')}
                    </p>
                  </div>

                  <div className={metricCardClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricAGivenNotB')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-neutral-600">
                        P(A | ¬B)
                      </code>
                    </div>
                    <p dir="ltr" className="text-base font-bold text-neutral-900 tabular-nums">
                      {bayesResult.posteriorAGivenNotB !== null
                        ? formatPercent(bayesResult.posteriorAGivenNotB)
                        : t('undefinedLabel')}
                    </p>
                  </div>
                </div>

                {/* Step-by-step Bayes derivation */}
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-2 min-w-0">
                  <h4 dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                    {t('bayesStepsHeading')}
                  </h4>
                  <ol className="space-y-1.5 text-xs sm:text-sm text-neutral-700 list-decimal list-inside">
                    <li dir="ltr" className="font-mono break-words">
                      P(A ∩ B) = {formatDecimal(bayesResult.priorA)} × {formatDecimal(bayesResult.pBGivenA)} ={' '}
                      <strong>{formatDecimal(bayesResult.jointAB, 5)}</strong>
                    </li>
                    <li dir="ltr" className="font-mono break-words">
                      P(¬A ∩ B) = {formatDecimal(bayesResult.priorNotA)} × {formatDecimal(bayesResult.pBGivenNotA)} ={' '}
                      <strong>{formatDecimal(bayesResult.jointNotAB, 5)}</strong>
                    </li>
                    <li dir="ltr" className="font-mono break-words">
                      P(B) = {formatDecimal(bayesResult.jointAB, 5)} + {formatDecimal(bayesResult.jointNotAB, 5)} ={' '}
                      <strong>{formatDecimal(bayesResult.pB, 5)}</strong> ({formatPercent(bayesResult.pB)})
                    </li>
                    <li dir="ltr" className="font-mono break-words text-primary-800">
                      P(A | B) = {formatDecimal(bayesResult.jointAB, 5)} / {formatDecimal(bayesResult.pB, 5)} ={' '}
                      <strong>
                        {bayesResult.posteriorAGivenB !== null
                          ? `${formatDecimal(bayesResult.posteriorAGivenB, 4)} (${formatPercent(bayesResult.posteriorAGivenB)})`
                          : t('undefinedLabel')}
                      </strong>
                    </li>
                  </ol>
                </div>
              </div>

              {simBayes && (
                <div className="card p-4 bg-white space-y-3 min-w-0">
                  <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                    {t('monteCarloTitle', { trials: simBayes.trials.toLocaleString('en-US') })}
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50">
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                            {t('mcColMetric')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColTheory')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColSimulated')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColDelta')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        <tr>
                          <th scope="row" className="px-3 py-2 text-start font-mono text-xs text-neutral-900">
                            <span dir="ltr">P(B)</span>
                          </th>
                          <td dir="ltr" className="px-3 py-2 text-start tabular-nums">
                            {formatPercent(bayesResult.pB)}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start font-semibold tabular-nums text-primary-700">
                            {formatPercent(simBayes.pB)}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums">
                            {formatSignedDelta(simBayes.pB, bayesResult.pB)}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="px-3 py-2 text-start font-mono text-xs text-neutral-900">
                            <span dir="ltr">P(A | B)</span>
                          </th>
                          <td dir="ltr" className="px-3 py-2 text-start tabular-nums">
                            {bayesResult.posteriorAGivenB !== null
                              ? formatPercent(bayesResult.posteriorAGivenB)
                              : t('undefinedLabel')}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start font-semibold tabular-nums text-primary-700">
                            {simBayes.posteriorAGivenB !== null
                              ? formatPercent(simBayes.posteriorAGivenB)
                              : t('undefinedLabel')}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums">
                            {bayesResult.posteriorAGivenB !== null && simBayes.posteriorAGivenB !== null
                              ? formatSignedDelta(simBayes.posteriorAGivenB, bayesResult.posteriorAGivenB)
                              : '—'}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="px-3 py-2 text-start font-mono text-xs text-neutral-900">
                            <span dir="ltr">P(A ∩ B)</span>
                          </th>
                          <td dir="ltr" className="px-3 py-2 text-start tabular-nums">
                            {formatPercent(bayesResult.jointAB)}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start font-semibold tabular-nums text-primary-700">
                            {formatPercent(simBayes.jointAB)}
                          </td>
                          <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums">
                            {formatSignedDelta(simBayes.jointAB, bayesResult.jointAB)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'repeated' && (
            <>
              <RepeatedTrialsTreeSvg
                result={repeatedResult}
                titleLabel={t('repeatedTreeTitle')}
                allSuccessLabel={t('metricAllSuccessShort')}
                atLeastOneLabel={t('metricAtLeastOneShort')}
                allFailLabel={t('metricAllFailShort')}
              />

              <div className="card p-4 bg-white space-y-3 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('exactResultsHeading')}
                </h3>
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricAtLeastOne')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-primary-700">
                        1 − (1−p)^n
                      </code>
                    </div>
                    <p dir="ltr" className="mt-1 text-xl font-bold text-primary-800 tabular-nums">
                      {formatPercent(repeatedResult.pAtLeastOne)}
                    </p>
                    <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                      {formatDecimal(repeatedResult.pAtLeastOne)} · {formatFraction(repeatedResult.pAtLeastOne)}
                    </p>
                  </div>

                  <div className={metricCardClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricAllSuccess')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-neutral-600">
                        p^n
                      </code>
                    </div>
                    <p dir="ltr" className="text-lg font-bold text-neutral-900 tabular-nums">
                      {formatPercent(repeatedResult.pAllSuccess)}
                    </p>
                    <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                      {formatDecimal(repeatedResult.pAllSuccess, 6)}
                    </p>
                  </div>

                  <div className={metricCardClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricAllFail')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-neutral-600">
                        (1−p)^n
                      </code>
                    </div>
                    <p dir="ltr" className="text-lg font-bold text-neutral-900 tabular-nums">
                      {formatPercent(repeatedResult.pAllFail)}
                    </p>
                    <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                      {formatDecimal(repeatedResult.pAllFail, 6)}
                    </p>
                  </div>

                  <div className={metricCardClass}>
                    <div className="flex items-center justify-between gap-2">
                      <span dir="auto" className="text-xs font-medium text-neutral-700">
                        {t('metricExactlyOne')}
                      </span>
                      <code dir="ltr" className="text-xs font-mono text-neutral-600">
                        E[X] = {formatDecimal(repeatedResult.expectedSuccesses, 2)}
                      </code>
                    </div>
                    <p dir="ltr" className="text-lg font-bold text-neutral-900 tabular-nums">
                      {formatPercent(repeatedResult.pExactlyOne)}
                    </p>
                    <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                      {formatDecimal(repeatedResult.pExactlyOne)}
                    </p>
                  </div>
                </div>
              </div>

              {simRepeated && (
                <div className="card p-4 bg-white space-y-3 min-w-0">
                  <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                    {t('monteCarloTitle', { trials: simRepeated.trials.toLocaleString('en-US') })}
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50">
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                            {t('mcColMetric')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColTheory')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColSimulated')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('mcColDelta')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {[
                          { label: '1 − (1−p)^n', theory: repeatedResult.pAtLeastOne, sim: simRepeated.pAtLeastOne },
                          { label: 'p^n', theory: repeatedResult.pAllSuccess, sim: simRepeated.pAllSuccess },
                          { label: '(1−p)^n', theory: repeatedResult.pAllFail, sim: simRepeated.pAllFail },
                          { label: 'n·p·(1−p)^(n−1)', theory: repeatedResult.pExactlyOne, sim: simRepeated.pExactlyOne },
                        ].map((row) => (
                          <tr key={row.label}>
                            <th scope="row" className="px-3 py-2 text-start font-mono text-xs text-neutral-900 whitespace-nowrap">
                              <span dir="ltr">{row.label}</span>
                            </th>
                            <td dir="ltr" className="px-3 py-2 text-start tabular-nums whitespace-nowrap">
                              {formatPercent(row.theory)}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-start font-semibold tabular-nums text-primary-700 whitespace-nowrap">
                              {formatPercent(row.sim)}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums whitespace-nowrap">
                              {formatSignedDelta(row.sim, row.theory)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'weighted' && (
            <>
              <WeightedSpaceDonutSvg result={weightedResult} titleLabel={t('weightedChartTitle')} />

              <div className="card p-4 bg-white space-y-3 min-w-0">
                <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
                  {t('exactResultsHeading')}
                </h3>
                {weightedResult.totalWeight <= 0 ? (
                  <p dir="auto" className="text-sm text-rose-600 break-words">
                    {t('weightedEmptyError')}
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50">
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700">
                            {t('weightedColEvent')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('weightedColProb')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('weightedColFraction')}
                          </th>
                          <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                            {t('weightedColComplement')}
                          </th>
                          {simWeighted && (
                            <th scope="col" className="px-3 py-2 text-start font-semibold text-primary-700 whitespace-nowrap">
                              {t('mcColSimulated')}
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {weightedResult.events.map((ev, idx) => (
                          <tr key={ev.id}>
                            <th scope="row" dir="auto" className="px-3 py-2 text-start font-semibold text-neutral-900 break-words">
                              {ev.label}
                            </th>
                            <td dir="ltr" className="px-3 py-2 text-start font-semibold tabular-nums text-primary-700 whitespace-nowrap">
                              {formatPercent(ev.probability)}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums text-neutral-700 whitespace-nowrap">
                              {formatFraction(ev.probability)}
                            </td>
                            <td dir="ltr" className="px-3 py-2 text-start tabular-nums text-neutral-600 whitespace-nowrap">
                              {formatPercent(ev.complement)}
                            </td>
                            {simWeighted && (
                              <td dir="ltr" className="px-3 py-2 text-start font-mono text-xs tabular-nums text-emerald-700 whitespace-nowrap">
                                {formatPercent(simWeighted.frequencies[idx] ?? 0)} (
                                {formatSignedDelta(simWeighted.frequencies[idx] ?? 0, ev.probability)})
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
