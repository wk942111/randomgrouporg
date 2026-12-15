import { randomInt } from '@/utils/random';

export const MAX_POPULATION = 1_000_000;
export const MAX_SIMULATION_TRIALS = 10_000;

export interface HypergeometricParams {
  /** Population size (N) */
  N: number;
  /** Success states in population (K) */
  K: number;
  /** Number of draws without replacement (n) */
  n: number;
  /** Target number of successes (k) */
  k: number;
}

export interface HypergeometricRow {
  x: number;
  pmf: number;
  cdfLessOrEqual: number;
  cdfGreaterOrEqual: number;
}

export interface HypergeometricResult {
  params: HypergeometricParams;
  kMin: number;
  kMax: number;
  inSupport: boolean;
  pmf: number;
  pLessThan: number;
  pLessOrEqual: number;
  pGreaterThan: number;
  pGreaterOrEqual: number;
  mean: number;
  variance: number;
  stdDev: number;
  mode: number;
  samplingRatio: number;
  binomialApproxPmf: number;
  binomialApproxAtLeast: number;
  /** Full or centered significant rows for table & chart */
  rows: HypergeometricRow[];
  /** Whether rows represent the full support [kMin, kMax] */
  rowsTruncated: boolean;
}

export interface SimulationSummary {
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

/** Exact hypergeometric PMF P(X = k) using log-gamma / log-factorial arithmetic */
export function hypergeometricPmf(N: number, K: number, n: number, k: number): number {
  const kMin = Math.max(0, n - (N - K));
  const kMax = Math.min(n, K);
  if (k < kMin || k > kMax) return 0;
  const logP = logChoose(K, k) + logChoose(N - K, n - k) - logChoose(N, n);
  if (!Number.isFinite(logP)) return 0;
  const p = Math.exp(logP);
  return Math.min(1, Math.max(0, p));
}

/** Exact binomial PMF P(Y = k) for comparison with replacement */
export function binomialPmf(n: number, p: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  const logP = logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p);
  if (!Number.isFinite(logP)) return 0;
  return Math.min(1, Math.max(0, Math.exp(logP)));
}

function clampProb(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Validate hypergeometric parameters and return an error code if invalid */
export function validateHypergeometricParams(
  params: HypergeometricParams
): 'invalidInt' | 'nRange' | 'kPopRange' | 'drawRange' | 'targetRange' | null {
  const { N, K, n, k } = params;
  if (
    !Number.isInteger(N) ||
    !Number.isInteger(K) ||
    !Number.isInteger(n) ||
    !Number.isInteger(k)
  ) {
    return 'invalidInt';
  }
  if (N < 1 || N > MAX_POPULATION) return 'nRange';
  if (K < 0 || K > N) return 'kPopRange';
  if (n < 0 || n > N) return 'drawRange';
  if (k < 0 || k > n) return 'targetRange';
  return null;
}

/** Compute complete hypergeometric PMF, cumulative probabilities, moments, and binomial comparison */
export function calculateHypergeometric(params: HypergeometricParams): HypergeometricResult {
  const { N, K, n, k } = params;
  const kMin = Math.max(0, n - (N - K));
  const kMax = Math.min(n, K);
  const inSupport = k >= kMin && k <= kMax;

  const mean = N > 0 ? (n * K) / N : 0;
  const pSuccess = N > 0 ? K / N : 0;
  const variance =
    N > 1 ? (n * pSuccess * (1 - pSuccess) * (N - n)) / (N - 1) : 0;
  const stdDev = Math.sqrt(Math.max(0, variance));
  const rawMode = Math.floor(((n + 1) * (K + 1)) / (N + 2));
  const mode = Math.min(kMax, Math.max(kMin, rawMode));
  const samplingRatio = N > 0 ? n / N : 0;

  // Determine exact integration window covering full probability mass
  const supportLen = kMax - kMin + 1;
  let winStart = kMin;
  let winEnd = kMax;
  let truncated = false;

  if (supportLen > 2000) {
    const spread = Math.max(60, Math.ceil(14 * stdDev) + 20);
    winStart = Math.max(kMin, Math.floor(mean) - spread);
    winEnd = Math.min(kMax, Math.ceil(mean) + spread);
    if (k >= kMin && k <= kMax) {
      if (k < winStart && winStart - k <= 500) winStart = k;
      if (k > winEnd && k - winEnd <= 500) winEnd = k;
    }
    truncated = winStart > kMin || winEnd < kMax;
  }

  const rawPmfs: Array<{ x: number; p: number }> = [];
  let totalMass = 0;
  for (let x = winStart; x <= winEnd; x++) {
    const p = hypergeometricPmf(N, K, n, x);
    rawPmfs.push({ x, p });
    totalMass += p;
  }

  // Normalize tiny floating-point drift if total mass is close to 1
  const norm = totalMass > 0 && Math.abs(1 - totalMass) < 1e-6 ? 1 / totalMass : 1;

  const fullRows: HypergeometricRow[] = [];
  let cumLe = 0;
  for (let i = 0; i < rawPmfs.length; i++) {
    const x = rawPmfs[i].x;
    const p = clampProb(rawPmfs[i].p * norm);
    const cdfGe = clampProb(1 - cumLe);
    cumLe = clampProb(cumLe + p);
    fullRows.push({
      x,
      pmf: p,
      cdfLessOrEqual: cumLe,
      cdfGreaterOrEqual: cdfGe,
    });
  }

  // Extract exact five probabilities for target k
  const pmf = inSupport ? hypergeometricPmf(N, K, n, k) : 0;
  let pLessThan = 0;
  let pLessOrEqual = 0;
  let pGreaterThan = 0;
  let pGreaterOrEqual = 0;

  if (k < kMin) {
    pLessThan = 0;
    pLessOrEqual = 0;
    pGreaterThan = 1;
    pGreaterOrEqual = 1;
  } else if (k > kMax) {
    pLessThan = 1;
    pLessOrEqual = 1;
    pGreaterThan = 0;
    pGreaterOrEqual = 0;
  } else if (k < winStart) {
    pLessThan = 0;
    pLessOrEqual = pmf;
    pGreaterOrEqual = 1;
    pGreaterThan = clampProb(1 - pmf);
  } else if (k > winEnd) {
    pLessOrEqual = 1;
    pLessThan = clampProb(1 - pmf);
    pGreaterOrEqual = pmf;
    pGreaterThan = 0;
  } else {
    const idx = k - winStart;
    const row = fullRows[idx];
    pLessOrEqual = row.cdfLessOrEqual;
    pGreaterOrEqual = row.cdfGreaterOrEqual;
    pLessThan = idx > 0 ? fullRows[idx - 1].cdfLessOrEqual : 0;
    pGreaterThan = idx + 1 < fullRows.length ? fullRows[idx + 1].cdfGreaterOrEqual : 0;
  }

  // Binomial approximation for comparison (with replacement, p = K / N)
  const binomialApproxPmf = binomialPmf(n, pSuccess, k);
  let binomialApproxAtLeast = 0;
  if (k <= 0) {
    binomialApproxAtLeast = 1;
  } else if (k > n) {
    binomialApproxAtLeast = 0;
  } else {
    const bStd = Math.sqrt(Math.max(0, n * pSuccess * (1 - pSuccess)));
    const bStart = Math.max(0, Math.floor(mean - Math.max(50, 14 * bStd)));
    const bEnd = Math.min(n, Math.ceil(mean + Math.max(50, 14 * bStd)));
    if (k <= bStart) {
      binomialApproxAtLeast = 1;
    } else if (k > bEnd) {
      binomialApproxAtLeast = 0;
    } else {
      for (let x = k; x <= bEnd; x++) {
        binomialApproxAtLeast += binomialPmf(n, pSuccess, x);
      }
      binomialApproxAtLeast = clampProb(binomialApproxAtLeast);
    }
  }

  // Keep UI table/chart responsive for huge supports while preserving full accuracy for normal decks
  let displayRows = fullRows;
  let rowsTruncated = truncated;
  if (fullRows.length > 160) {
    const centerX = Math.round(mean);
    const halfSpan = 60;
    const sliceStart = Math.max(0, centerX - winStart - halfSpan);
    const sliceEnd = Math.min(fullRows.length, sliceStart + 121);
    displayRows = fullRows.slice(sliceStart, sliceEnd);
    rowsTruncated = true;
  }

  return {
    params,
    kMin,
    kMax,
    inSupport,
    pmf: clampProb(pmf),
    pLessThan: clampProb(pLessThan),
    pLessOrEqual: clampProb(pLessOrEqual),
    pGreaterThan: clampProb(pGreaterThan),
    pGreaterOrEqual: clampProb(pGreaterOrEqual),
    mean,
    variance,
    stdDev,
    mode,
    samplingRatio,
    binomialApproxPmf: clampProb(binomialApproxPmf),
    binomialApproxAtLeast: clampProb(binomialApproxAtLeast),
    rows: displayRows,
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
 * Single exact hypergeometric trial via sequential without-replacement urn draws
 * driven by window.crypto.getRandomValues() through randomInt.
 */
function sampleUrnOnce(N: number, K: number, n: number): number {
  if (n === 0 || K === 0) return 0;
  if (n === N) return K;
  if (K === N) return n;

  // Exploit hypergeometric symmetries to minimize draw steps:
  // H(N, K, n) = H(N, n, K) = K - H(N, K, N - n) = n - H(N, N - K, n)
  const drawsIfDirect = Math.min(n, K);
  const drawsIfComplementN = Math.min(N - n, K);
  const drawsIfComplementK = Math.min(n, N - K);
  const minSteps = Math.min(drawsIfDirect, drawsIfComplementN, drawsIfComplementK);

  const runUrn = (pop: number, succ: number, draws: number): number => {
    let remN = pop;
    let remK = succ;
    let hits = 0;
    for (let i = 0; i < draws; i++) {
      if (remK <= 0) break;
      if (remK >= remN) {
        hits += draws - i;
        break;
      }
      if (randomInt(remN) < remK) {
        hits += 1;
        remK -= 1;
      }
      remN -= 1;
    }
    return hits;
  };

  if (minSteps === drawsIfDirect) {
    return n <= K ? runUrn(N, K, n) : runUrn(N, n, K);
  }
  if (minSteps === drawsIfComplementN) {
    const missed = N - n <= K ? runUrn(N, K, N - n) : runUrn(N, N - n, K);
    return K - missed;
  }
  const failures = n <= N - K ? runUrn(N, N - K, n) : runUrn(N, n, N - K);
  return n - failures;
}

/**
 * Run empirical Monte Carlo simulation backed 100% by Web Crypto randomInt.
 * Uses direct sequential without-replacement urn draws when step count is modest,
 * and exact CSPRNG inverse-CDF binary search when population & draw sizes are huge.
 */
export function runHypergeometricSimulation(
  params: HypergeometricParams,
  trials: number
): SimulationSummary {
  const { N, K, n, k } = params;
  const safeTrials = Math.min(MAX_SIMULATION_TRIALS, Math.max(1, Math.round(trials)));
  const minSteps = Math.min(n, N - n, K, N - K);

  const counts: Record<number, number> = {};
  let exactHits = 0;
  let atMostHits = 0;
  let atLeastHits = 0;
  let lessThanHits = 0;
  let greaterThanHits = 0;
  let sumX = 0;

  if (minSteps <= 350) {
    for (let t = 0; t < safeTrials; t++) {
      const x = sampleUrnOnce(N, K, n);
      counts[x] = (counts[x] ?? 0) + 1;
      sumX += x;
      if (x === k) exactHits += 1;
      if (x <= k) atMostHits += 1;
      if (x >= k) atLeastHits += 1;
      if (x < k) lessThanHits += 1;
      if (x > k) greaterThanHits += 1;
    }
  } else {
    // Exact inverse-CDF table over significant mass window using 53-bit CSPRNG floats
    const computed = calculateHypergeometric(params);
    const cdfRows = computed.rows;
    const total = cdfRows.length > 0 ? cdfRows[cdfRows.length - 1].cdfLessOrEqual : 1;
    for (let t = 0; t < safeTrials; t++) {
      const u = randomUnitFloat53() * total;
      let lo = 0;
      let hi = cdfRows.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (u <= cdfRows[mid].cdfLessOrEqual) {
          hi = mid;
        } else {
          lo = mid + 1;
        }
      }
      const x = cdfRows[lo]?.x ?? 0;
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
