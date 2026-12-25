import { randomInt } from '@/utils/random';
import { csvCell } from '@/utils/download';

export type PresetId = 'diceBet' | 'lotteryTicket' | 'insurancePolicy' | 'businessDecision';

export interface OutcomeRowInput {
  id: string;
  label: string;
  valueInput: string;
  probInput: string;
}

export interface ParsedOutcomeRow {
  id: string;
  label: string;
  value: number | null;
  prob: number | null;
  valueError: boolean;
  probError: boolean;
}

export interface DistributionStep {
  id: string;
  label: string;
  x: number;
  p: number;
  contribution: number;
  deviation: number;
  varianceTerm: number;
}

export interface DistributionAnalysis {
  parsedRows: ParsedOutcomeRow[];
  hasAnyError: boolean;
  probSum: number;
  probDiff: number;
  canNormalize: boolean;
  isValid: boolean;
  expectedValue: number;
  variance: number;
  stdDev: number;
  median: number;
  modeValue: number;
  modeProb: number;
  winRate: number;
  lossRate: number;
  breakEvenRate: number;
  minX: number;
  maxX: number;
  steps: DistributionStep[];
}

export interface SimulationPoint {
  trial: number;
  runningMean: number;
}

export interface SimulationMilestone {
  trials: number;
  observedMean: number;
  error: number;
}

export interface SimulationResult {
  trials: number;
  theoreticalEv: number;
  points: SimulationPoint[];
  milestones: SimulationMilestone[];
  minRunningMean: number;
  maxRunningMean: number;
  observedCounts: Record<string, number>;
}

export interface PresetRowTemplate {
  labelKey: string;
  valueInput: string;
  probInput: string;
}

export const PRESET_ROWS: Record<PresetId, PresetRowTemplate[]> = {
  diceBet: [
    { labelKey: 'presetDiceRow1', valueInput: '4', probInput: '1/6' },
    { labelKey: 'presetDiceRow2', valueInput: '1', probInput: '2/6' },
    { labelKey: 'presetDiceRow3', valueInput: '-2.5', probInput: '3/6' },
  ],
  lotteryTicket: [
    { labelKey: 'presetLotteryRow1', valueInput: '498', probInput: '0.1%' },
    { labelKey: 'presetLotteryRow2', valueInput: '18', probInput: '2%' },
    { labelKey: 'presetLotteryRow3', valueInput: '3', probInput: '8%' },
    { labelKey: 'presetLotteryRow4', valueInput: '-2', probInput: '89.9%' },
  ],
  insurancePolicy: [
    { labelKey: 'presetInsuranceRow1', valueInput: '600', probInput: '0.92' },
    { labelKey: 'presetInsuranceRow2', valueInput: '-1400', probInput: '0.065' },
    { labelKey: 'presetInsuranceRow3', valueInput: '-24400', probInput: '0.015' },
  ],
  businessDecision: [
    { labelKey: 'presetBusinessRow1', valueInput: '120000', probInput: '15%' },
    { labelKey: 'presetBusinessRow2', valueInput: '25000', probInput: '35%' },
    { labelKey: 'presetBusinessRow3', valueInput: '0', probInput: '20%' },
    { labelKey: 'presetBusinessRow4', valueInput: '-40000', probInput: '30%' },
  ],
};

const PROB_SUM_TOLERANCE = 1e-5;
const POW_2_25 = 0x2000000;
const POW_2_28 = 0x10000000;
const POW_2_53 = 9007199254740992;

function normalizeNumericString(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return '';
  if (!trimmed.includes('.') && (trimmed.match(/,/g)?.length ?? 0) === 1) {
    return trimmed.replace(',', '.');
  }
  return trimmed.replace(/,/g, '');
}

/** 解析离散结果数值 xᵢ（支持正负数与小数） */
export function parseOutcomeInput(raw: string): number | null {
  const cleaned = normalizeNumericString(raw);
  if (!cleaned) return null;
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/** 解析概率 pᵢ（支持小数 0.25、百分比 25% 或分数 1/4） */
export function parseProbabilityInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.endsWith('%')) {
    const inner = normalizeNumericString(trimmed.slice(0, -1));
    if (!inner || !/^[+]?(\d+(\.\d+)?|\.\d+)$/.test(inner)) return null;
    const pct = Number(inner);
    if (!Number.isFinite(pct) || pct < 0) return null;
    return pct / 100;
  }

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length !== 2) return null;
    const numStr = normalizeNumericString(parts[0]);
    const denStr = normalizeNumericString(parts[1]);
    if (
      !numStr ||
      !denStr ||
      !/^[+]?(\d+(\.\d+)?|\.\d+)$/.test(numStr) ||
      !/^[+]?(\d+(\.\d+)?|\.\d+)$/.test(denStr)
    ) {
      return null;
    }
    const numerator = Number(numStr);
    const denominator = Number(denStr);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0 || numerator < 0) {
      return null;
    }
    return numerator / denominator;
  }

  const cleaned = normalizeNumericString(trimmed);
  if (!cleaned || !/^[+]?(\d+(\.\d+)?|\.\d+)$/.test(cleaned)) return null;
  const val = Number(cleaned);
  return Number.isFinite(val) && val >= 0 ? val : null;
}

/** 计算离散随机变量的精确中位数与众数 */
function computeMedianAndMode(steps: readonly DistributionStep[]): {
  median: number;
  modeValue: number;
  modeProb: number;
} {
  const byValue = new Map<number, number>();
  for (const s of steps) {
    byValue.set(s.x, (byValue.get(s.x) ?? 0) + s.p);
  }
  const sorted = Array.from(byValue.entries()).sort((a, b) => a[0] - b[0]);

  let modeValue = sorted[0][0];
  let modeProb = sorted[0][1];
  for (const [val, prob] of sorted) {
    if (prob > modeProb) {
      modeValue = val;
      modeProb = prob;
    }
  }

  let cumulative = 0;
  let median = sorted[sorted.length - 1][0];
  for (let i = 0; i < sorted.length; i++) {
    const [val, prob] = sorted[i];
    cumulative += prob;
    if (Math.abs(cumulative - 0.5) <= 1e-9 && i + 1 < sorted.length) {
      median = (val + sorted[i + 1][0]) / 2;
      break;
    }
    if (cumulative >= 0.5) {
      median = val;
      break;
    }
  }

  return { median, modeValue, modeProb };
}

/** 精确计算期望 E(X)、方差 Var(X)、标准差 σ、中位数与盈亏概率 */
export function analyzeDistribution(rows: readonly OutcomeRowInput[]): DistributionAnalysis {
  const parsedRows: ParsedOutcomeRow[] = rows.map((row) => {
    const value = parseOutcomeInput(row.valueInput);
    const prob = parseProbabilityInput(row.probInput);
    return {
      id: row.id,
      label: row.label,
      value,
      prob,
      valueError: value === null,
      probError: prob === null,
    };
  });

  const hasAnyError = parsedRows.some((r) => r.valueError || r.probError);
  const probSum = parsedRows.reduce((acc, r) => acc + (r.prob ?? 0), 0);
  const probDiff = probSum - 1;
  const canNormalize = !parsedRows.some((r) => r.probError) && probSum > 0 && Math.abs(probDiff) > PROB_SUM_TOLERANCE;
  const isValid = parsedRows.length > 0 && !hasAnyError && Math.abs(probDiff) <= PROB_SUM_TOLERANCE;

  if (!isValid) {
    return {
      parsedRows,
      hasAnyError,
      probSum,
      probDiff,
      canNormalize,
      isValid: false,
      expectedValue: 0,
      variance: 0,
      stdDev: 0,
      median: 0,
      modeValue: 0,
      modeProb: 0,
      winRate: 0,
      lossRate: 0,
      breakEvenRate: 0,
      minX: 0,
      maxX: 0,
      steps: [],
    };
  }

  const normalizedSum = probSum > 0 ? probSum : 1;
  const rawSteps = parsedRows.map((r) => {
    const x = r.value as number;
    const p = (r.prob as number) / normalizedSum;
    return {
      id: r.id,
      label: r.label,
      x,
      p,
      contribution: x * p,
    };
  });

  const expectedValue = rawSteps.reduce((acc, s) => acc + s.contribution, 0);
  const steps: DistributionStep[] = rawSteps.map((s) => {
    const deviation = s.x - expectedValue;
    return {
      ...s,
      deviation,
      varianceTerm: deviation * deviation * s.p,
    };
  });

  const variance = Math.max(0, steps.reduce((acc, s) => acc + s.varianceTerm, 0));
  const stdDev = Math.sqrt(variance);
  const { median, modeValue, modeProb } = computeMedianAndMode(steps);

  let winRate = 0;
  let lossRate = 0;
  let breakEvenRate = 0;
  let minX = steps[0].x;
  let maxX = steps[0].x;

  for (const s of steps) {
    if (s.x > 0) winRate += s.p;
    else if (s.x < 0) lossRate += s.p;
    else breakEvenRate += s.p;
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
  }

  return {
    parsedRows,
    hasAnyError: false,
    probSum,
    probDiff,
    canNormalize: false,
    isValid: true,
    expectedValue,
    variance,
    stdDev,
    median,
    modeValue,
    modeProb,
    winRate,
    lossRate,
    breakEvenRate,
    minX,
    maxX,
    steps,
  };
}

/** 将所有有效非负概率一键归一化至和为 1（保持最后一项吸收舍入残差） */
export function normalizeProbabilities(rows: readonly OutcomeRowInput[]): OutcomeRowInput[] {
  const parsed = rows.map((r) => parseProbabilityInput(r.probInput));
  if (parsed.some((p) => p === null)) return [...rows];
  const total = parsed.reduce<number>((acc, p) => acc + (p as number), 0);
  if (total <= 0) return [...rows];

  const decimals = 6;
  const scale = 10 ** decimals;
  const scaled = parsed.map((p) => Math.round(((p as number) / total) * scale));
  const sumScaled = scaled.reduce((a, b) => a + b, 0);
  const diff = scale - sumScaled;

  let adjustIdx = scaled.length - 1;
  for (let i = scaled.length - 1; i >= 0; i--) {
    if (scaled[i] + diff >= 0) {
      adjustIdx = i;
      break;
    }
  }
  scaled[adjustIdx] += diff;

  return rows.map((row, idx) => {
    const val = scaled[idx] / scale;
    const formatted = Number(val.toFixed(decimals)).toString();
    return { ...row, probInput: formatted };
  });
}

/** 53-bit Web Crypto 均匀随机数 [0, 1)，全部通过 @/utils/random 获取熵源 */
function randomUniform53(): number {
  const hi = randomInt(POW_2_25);
  const lo = randomInt(POW_2_28);
  return (hi * POW_2_28 + lo) / POW_2_53;
}

/** 生成对数-线性采样点，兼顾前期大幅波动与 10,000 轮尾部收敛细节 */
function buildCheckpointSet(trials: number): Set<number> {
  const set = new Set<number>();
  for (let n = 1; n <= Math.min(20, trials); n++) set.add(n);
  for (let n = 25; n <= Math.min(100, trials); n += 5) set.add(n);
  for (let n = 120; n <= Math.min(500, trials); n += 20) set.add(n);
  for (let n = 550; n <= Math.min(2000, trials); n += 50) set.add(n);
  for (let n = 2200; n <= trials; n += 200) set.add(n);
  set.add(100);
  set.add(1000);
  set.add(trials);
  return set;
}

/** 运行 10,000 轮浏览器本地蒙特卡洛收敛模拟（CDF 前缀和 + 二分查找） */
export function runMonteCarloSimulation(
  steps: readonly DistributionStep[],
  theoreticalEv: number,
  trials = 10000
): SimulationResult {
  const active = steps.filter((s) => s.p > 0);
  const cdf: number[] = [];
  let runningCdf = 0;
  for (let i = 0; i < active.length; i++) {
    runningCdf += active[i].p;
    cdf.push(i === active.length - 1 ? 1 : runningCdf);
  }

  const checkpoints = buildCheckpointSet(trials);
  const points: SimulationPoint[] = [];
  const milestoneTrials = [100, 1000, trials];
  const milestoneMap = new Map<number, SimulationMilestone>();
  const observedCounts: Record<string, number> = {};
  for (const s of steps) {
    observedCounts[s.id] = 0;
  }

  let cumulativeSum = 0;
  let minRunningMean = Number.POSITIVE_INFINITY;
  let maxRunningMean = Number.NEGATIVE_INFINITY;

  for (let t = 1; t <= trials; t++) {
    const u = randomUniform53();
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (u < cdf[mid]) hi = mid;
      else lo = mid + 1;
    }
    const chosen = active[lo];
    cumulativeSum += chosen.x;
    observedCounts[chosen.id] = (observedCounts[chosen.id] ?? 0) + 1;

    if (checkpoints.has(t)) {
      const mean = cumulativeSum / t;
      points.push({ trial: t, runningMean: mean });
      if (mean < minRunningMean) minRunningMean = mean;
      if (mean > maxRunningMean) maxRunningMean = mean;
      if (milestoneTrials.includes(t)) {
        milestoneMap.set(t, {
          trials: t,
          observedMean: mean,
          error: mean - theoreticalEv,
        });
      }
    }
  }

  const milestones = milestoneTrials
    .map((n) => milestoneMap.get(n))
    .filter((m): m is SimulationMilestone => Boolean(m));

  return {
    trials,
    theoreticalEv,
    points,
    milestones,
    minRunningMean: Number.isFinite(minRunningMean) ? minRunningMean : theoreticalEv,
    maxRunningMean: Number.isFinite(maxRunningMean) ? maxRunningMean : theoreticalEv,
    observedCounts,
  };
}

export function formatNumber(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) return '0';
  const normalized = Math.abs(value) < 1e-10 ? 0 : value;
  return Number(normalized.toFixed(maxDecimals)).toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
  });
}

export function formatSignedNumber(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) return '0';
  const normalized = Math.abs(value) < 1e-10 ? 0 : value;
  const prefix = normalized > 0 ? '+' : '';
  return `${prefix}${formatNumber(normalized, maxDecimals)}`;
}

export function formatPercent(prob: number, decimals = 2): string {
  if (!Number.isFinite(prob)) return '0%';
  return `${Number((prob * 100).toFixed(decimals))}%`;
}

export interface ReportLabels {
  title: string;
  ev: string;
  variance: string;
  stdDev: string;
  median: string;
  winRate: string;
  lossRate: string;
  breakEvenRate: string;
  colOutcome: string;
  colValue: string;
  colProb: string;
  colContribution: string;
  colVarianceTerm: string;
  simHeader: string;
  simColTrials: string;
  simColObserved: string;
  simColError: string;
}

export function buildReportTxt(
  analysis: DistributionAnalysis,
  simulation: SimulationResult | null,
  labels: ReportLabels
): string {
  const lines: string[] = [
    labels.title,
    '========================================',
    `${labels.ev}: ${formatSignedNumber(analysis.expectedValue, 4)}`,
    `${labels.variance}: ${formatNumber(analysis.variance, 4)}`,
    `${labels.stdDev}: ${formatNumber(analysis.stdDev, 4)}`,
    `${labels.median}: ${formatSignedNumber(analysis.median, 4)}`,
    `${labels.winRate}: ${formatPercent(analysis.winRate)} | ${labels.breakEvenRate}: ${formatPercent(analysis.breakEvenRate)} | ${labels.lossRate}: ${formatPercent(analysis.lossRate)}`,
    '',
    `${labels.colOutcome} | ${labels.colValue} | ${labels.colProb} | ${labels.colContribution} | ${labels.colVarianceTerm}`,
    '----------------------------------------',
  ];

  for (const s of analysis.steps) {
    lines.push(
      `${s.label || '-'} | ${formatNumber(s.x, 4)} | ${formatPercent(s.p, 3)} | ${formatSignedNumber(s.contribution, 4)} | ${formatNumber(s.varianceTerm, 4)}`
    );
  }

  if (simulation) {
    lines.push('', labels.simHeader, '----------------------------------------');
    for (const m of simulation.milestones) {
      lines.push(
        `${m.trials} | ${labels.simColObserved}: ${formatSignedNumber(m.observedMean, 4)} | ${labels.simColError}: ${formatSignedNumber(m.error, 4)}`
      );
    }
  }

  return lines.join('\n');
}

export function buildReportCsv(
  analysis: DistributionAnalysis,
  simulation: SimulationResult | null,
  labels: ReportLabels
): string {
  const rows: string[][] = [
    [labels.colOutcome, labels.colValue, labels.colProb, labels.colContribution, labels.colVarianceTerm],
    ...analysis.steps.map((s) => [
      s.label || '-',
      String(s.x),
      (s.p * 100).toFixed(4) + '%',
      s.contribution.toFixed(6),
      s.varianceTerm.toFixed(6),
    ]),
    [],
    [labels.ev, analysis.expectedValue.toFixed(6)],
    [labels.variance, analysis.variance.toFixed(6)],
    [labels.stdDev, analysis.stdDev.toFixed(6)],
    [labels.median, analysis.median.toFixed(6)],
    [labels.winRate, (analysis.winRate * 100).toFixed(2) + '%'],
    [labels.breakEvenRate, (analysis.breakEvenRate * 100).toFixed(2) + '%'],
    [labels.lossRate, (analysis.lossRate * 100).toFixed(2) + '%'],
  ];

  if (simulation) {
    rows.push([], [labels.simColTrials, labels.simColObserved, labels.simColError]);
    for (const m of simulation.milestones) {
      rows.push([String(m.trials), m.observedMean.toFixed(6), m.error.toFixed(6)]);
    }
  }

  return rows.map((row) => row.map((cell) => csvCell(cell)).join(',')).join('\n');
}
