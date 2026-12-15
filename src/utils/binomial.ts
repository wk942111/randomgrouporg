import { randomInt } from '@/utils/random';

export const MAX_TRIALS = 10_000;
export const MAX_SIMULATION_TRIALS = 10_000;

export interface BinomialParams {
  /** Number of independent Bernoulli trials (n) */
  n: number;
  /** Probability of success on each trial (0 <= p <= 1) */
  p: number;
  /** Target number of successes (0 <= k <= n) */
  k: number;
}

export interface BinomialRow {
  x: number;
  pmf: number;
  cdfLessOrEqual: number;
  cdfGreaterOrEqual: number;
}

export interface BinomialResult {
  params: BinomialParams;
  pmf: number;
  pLessThan: number;
  pLessOrEqual: number;
  pGreaterThan: number;
  pGreaterOrEqual: number;
  mean: number;
  variance: number;
  stdDev: number;
  mode: number;
  secondMode: number | null;
  skewness: number;
  /** Normal approximation with ±0.5 continuity correction */
  normalApproxEligible: boolean;
  normalApproxPmf: number;
  normalApproxLessOrEqual: number;
  normalApproxGreaterOrEqual: number;
  /** Poisson approximation with lambda = n * p */
  poissonApproxEligible: boolean;
  poissonApproxPmf: number;
  poissonApproxLessOrEqual: number;
  poissonApproxGreaterOrEqual: number;
  /** Full or centered significant rows for table & chart */
  rows: BinomialRow[];
  /** Whether rows represent a centered window rather than full [0, n] */
  rowsTruncated: boolean;
}

export interface BinomialSimulationSummary {
  trials: number;
  exactHits: number;
  atMostHits: number;
  atLeastHits: number;
  lessThanHits: number;
  greaterThanHits: number;
  observedMean: number;
  counts: Record<number, number>;
}

const LOG_FACT_TABLE_SIZE = 256;
const LOG_FACT_TABLE = new Float64Array(LOG_FACT_TABLE_SIZE + 1);
for (let i = 1; i <= LOG_FACT_TABLE_SIZE; i++) {
  LOG_FACT_TABLE[i] = LOG_FACT_TABLE[i - 1] + Math.log(i);
}

// Lanczos approximation (g = 7, 9 coefficients) for ln(Gamma(z))
const LANCZOS_G = 7;
const LANCZOS_COEFFS = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

/** Lanczos log-gamma ln(Gamma(z)) for z > 0 */
export function logGamma(z: number): number {
  if (z <= 0) return Number.NaN;
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const shifted = z - 1;
  let sum = LANCZOS_COEFFS[0];
  for (let i = 1; i < LANCZOS_COEFFS.length; i++) {
    sum += LANCZOS_COEFFS[i] / (shifted + i);
  }
  const t = shifted + LANCZOS_G + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(sum);
}

/** Natural logarithm of n! without factorial overflow */
export function logFactorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return Number.NaN;
  if (n <= LOG_FACT_TABLE_SIZE) return LOG_FACT_TABLE[n];
  return logGamma(n + 1);
}

/** Natural logarithm of binomial coefficient C(n, k) */
export function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return Number.NEGATIVE_INFINITY;
  if (k === 0 || k === n) return 0;
  return logFactorial(n) - logFactorial(k) - logFactorial(n - k);
}

function clampProb(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Exact binomial PMF P(X = k) using log-gamma / log-factorial arithmetic */
export function binomialPmf(n: number, p: number, k: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  const logP = logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p);
  if (!Number.isFinite(logP)) return 0;
  return clampProb(Math.exp(logP));
}

/** Poisson PMF P(Y = k) with rate lambda = n * p */
export function poissonPmf(lambda: number, k: number): number {
  if (k < 0 || !Number.isInteger(k)) return 0;
  if (lambda <= 0) return k === 0 ? 1 : 0;
  const logP = -lambda + k * Math.log(lambda) - logFactorial(k);
  if (!Number.isFinite(logP)) return 0;
  return clampProb(Math.exp(logP));
}

/** Error function approximation (Abramowitz & Stegun 7.1.26, max error < 1.5e-7) */
function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t);
  return sign * (1 - poly * Math.exp(-ax * ax));
}

/** Standard normal CDF Phi(z) */
export function standardNormalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  return clampProb(0.5 * (1 + erfApprox(z / Math.SQRT2)));
}

/** Validate binomial parameters and return an error code if invalid */
export function validateBinomialParams(
  params: BinomialParams
): 'invalidInput' | 'nRange' | 'pRange' | 'kRange' | null {
  const { n, p, k } = params;
  if (!Number.isInteger(n) || !Number.isInteger(k) || !Number.isFinite(p)) {
    return 'invalidInput';
  }
  if (n < 1 || n > MAX_TRIALS) return 'nRange';
  if (p < 0 || p > 1) return 'pRange';
  if (k < 0 || k > n) return 'kRange';
  return null;
}

/** Compute exact binomial PMF, cumulative probabilities, moments, and Normal/Poisson approximations */
export function calculateBinomial(params: BinomialParams): BinomialResult {
  const { n, p, k } = params;
  const mean = n * p;
  const variance = n * p * (1 - p);
  const stdDev = Math.sqrt(Math.max(0, variance));
  const skewness = stdDev > 0 ? (1 - 2 * p) / stdDev : 0;

  // Mode(s): floor((n + 1) * p), with dual mode when (n + 1) * p is an integer in [1, n]
  const rawModeVal = (n + 1) * p;
  let mode = Math.min(n, Math.max(0, Math.floor(rawModeVal)));
  let secondMode: number | null = null;
  if (p > 0 && p < 1 && Math.abs(rawModeVal - Math.round(rawModeVal)) < 1e-12) {
    const m = Math.round(rawModeVal);
    if (m >= 1 && m <= n) {
      mode = m - 1;
      secondMode = m;
    }
  }

  // Evaluate full support [0, n] (n <= 10,000 runs in ~1-2ms with Lanczos log-gamma)
  const rawPmfs = new Float64Array(n + 1);
  let totalMass = 0;
  for (let x = 0; x <= n; x++) {
    const prob = binomialPmf(n, p, x);
    rawPmfs[x] = prob;
    totalMass += prob;
  }

  const norm = totalMass > 0 && Math.abs(1 - totalMass) < 1e-6 ? 1 / totalMass : 1;

  // Compute exact five probabilities directly via tail sums to minimize cancellation
  const pmf = clampProb(rawPmfs[k] * norm);
  let pLessThan = 0;
  for (let x = 0; x < k; x++) {
    pLessThan += rawPmfs[x] * norm;
  }
  let pGreaterThan = 0;
  for (let x = k + 1; x <= n; x++) {
    pGreaterThan += rawPmfs[x] * norm;
  }
  const pLessOrEqual = k === n ? 1 : clampProb(pLessThan + pmf);
  const pGreaterOrEqual = k === 0 ? 1 : clampProb(pGreaterThan + pmf);

  // Build rows for display & export (cap to centered 161-row window when n > 160 so DOM stays smooth)
  let winStart = 0;
  let winEnd = n;
  let rowsTruncated = false;
  if (n > 160) {
    const center = Math.round(mean);
    winStart = Math.max(0, center - 80);
    winEnd = Math.min(n, winStart + 160);
    if (winEnd - winStart < 160) {
      winStart = Math.max(0, winEnd - 160);
    }
    rowsTruncated = true;
  }

  let runningCumLe = 0;
  for (let x = 0; x < winStart; x++) {
    runningCumLe += rawPmfs[x] * norm;
  }

  const rows: BinomialRow[] = [];
  for (let x = winStart; x <= winEnd; x++) {
    const prob = clampProb(rawPmfs[x] * norm);
    const cdfGe = x === 0 ? 1 : clampProb(1 - runningCumLe);
    runningCumLe = x === n ? 1 : clampProb(runningCumLe + prob);
    rows.push({
      x,
      pmf: prob,
      cdfLessOrEqual: runningCumLe,
      cdfGreaterOrEqual: cdfGe,
    });
  }

  // Normal approximation with ±0.5 continuity correction
  const normalApproxEligible = mean >= 5 && n * (1 - p) >= 5;
  let normalApproxPmf = 0;
  let normalApproxLessOrEqual = 0;
  let normalApproxGreaterOrEqual = 0;
  if (stdDev > 0) {
    const zUpper = (k + 0.5 - mean) / stdDev;
    const zLower = (k - 0.5 - mean) / stdDev;
    normalApproxLessOrEqual = standardNormalCdf(zUpper);
    normalApproxGreaterOrEqual = clampProb(1 - standardNormalCdf(zLower));
    normalApproxPmf = clampProb(normalApproxLessOrEqual - standardNormalCdf(zLower));
  } else {
    normalApproxPmf = k === Math.round(mean) ? 1 : 0;
    normalApproxLessOrEqual = k >= mean ? 1 : 0;
    normalApproxGreaterOrEqual = k <= mean ? 1 : 0;
  }

  // Poisson approximation with lambda = n * p
  const poissonApproxEligible = n >= 20 && p <= 0.05;
  const lambda = mean;
  const poissonApproxPmf = poissonPmf(lambda, k);
  let poissonApproxLessOrEqual = 0;
  if (lambda === 0) {
    poissonApproxLessOrEqual = 1;
  } else {
    const poisStart = Math.max(0, Math.floor(lambda - Math.max(80, 15 * Math.sqrt(lambda))));
    for (let x = poisStart; x <= k; x++) {
      poissonApproxLessOrEqual += poissonPmf(lambda, x);
    }
    poissonApproxLessOrEqual = clampProb(poissonApproxLessOrEqual);
  }
  const poissonLessThan =
    k > 0 ? clampProb(poissonApproxLessOrEqual - poissonApproxPmf) : 0;
  const poissonApproxGreaterOrEqual = clampProb(1 - poissonLessThan);

  return {
    params,
    pmf,
    pLessThan: clampProb(pLessThan),
    pLessOrEqual,
    pGreaterThan: clampProb(pGreaterThan),
    pGreaterOrEqual,
    mean,
    variance,
    stdDev,
    mode,
    secondMode,
    skewness,
    normalApproxEligible,
    normalApproxPmf,
    normalApproxLessOrEqual,
    normalApproxGreaterOrEqual,
    poissonApproxEligible,
    poissonApproxPmf,
    poissonApproxLessOrEqual,
    poissonApproxGreaterOrEqual,
    rows,
    rowsTruncated,
  };
}

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

/** 53-bit uniform [0, 1) float backed strictly by Web Crypto randomInt */
function randomUnitFloat53(): number {
  const hi = randomInt(POW2_21);
  const lo = randomInt(POW2_32);
  return (hi * POW2_32 + lo) / POW2_53;
}

/**
 * Run empirical Monte Carlo simulation backed 100% by Web Crypto randomInt.
 * Uses direct independent Bernoulli trials when n <= 250, and exact CSPRNG
 * inverse-CDF binary search over the full exact CDF when n > 250.
 */
export function runBinomialSimulation(
  params: BinomialParams,
  trials: number
): BinomialSimulationSummary {
  const { n, p, k } = params;
  const safeTrials = Math.min(MAX_SIMULATION_TRIALS, Math.max(1, Math.round(trials)));

  const counts: Record<number, number> = {};
  let exactHits = 0;
  let atMostHits = 0;
  let atLeastHits = 0;
  let lessThanHits = 0;
  let greaterThanHits = 0;
  let sumX = 0;

  if (n <= 250) {
    for (let t = 0; t < safeTrials; t++) {
      let x = 0;
      if (p >= 1) {
        x = n;
      } else if (p > 0) {
        for (let i = 0; i < n; i++) {
          if (randomUnitFloat53() < p) x += 1;
        }
      }
      counts[x] = (counts[x] ?? 0) + 1;
      sumX += x;
      if (x === k) exactHits += 1;
      if (x <= k) atMostHits += 1;
      if (x >= k) atLeastHits += 1;
      if (x < k) lessThanHits += 1;
      if (x > k) greaterThanHits += 1;
    }
  } else {
    // Build exact full CDF over significant probability mass around mean
    const mean = n * p;
    const stdDev = Math.sqrt(Math.max(0, n * p * (1 - p)));
    const spread = Math.max(80, Math.ceil(14 * stdDev) + 20);
    const startX = Math.max(0, Math.floor(mean) - spread);
    const endX = Math.min(n, Math.ceil(mean) + spread);

    const xs: number[] = [];
    const cdfs: number[] = [];
    let cum = 0;
    for (let x = startX; x <= endX; x++) {
      cum += binomialPmf(n, p, x);
      xs.push(x);
      cdfs.push(cum);
    }
    const total = cum > 0 ? cum : 1;

    for (let t = 0; t < safeTrials; t++) {
      const u = randomUnitFloat53() * total;
      let lo = 0;
      let hi = cdfs.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (u <= cdfs[mid]) {
          hi = mid;
        } else {
          lo = mid + 1;
        }
      }
      const x = xs[lo] ?? 0;
      counts[x] = (counts[x] ?? 0) + 1;
      sumX += x;
      if (x === k) exactHits += 1;
      if (x <= k) atMostHits += 1;
      if (x >= k) atLeastHits += 1;
      if (x < k) lessThanHits += 1;
      if (x > k) greaterThanHits += 1;
    }
  }

  return {
    trials: safeTrials,
    exactHits,
    atMostHits,
    atLeastHits,
    lessThanHits,
    greaterThanHits,
    observedMean: sumX / safeTrials,
    counts,
  };
}
