import { randomInt } from '@/utils/random';

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

/** 53-bit cryptographically secure uniform float in [0, 1) via Web Crypto */
export function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

export function clampProbability(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Parse probability strings in decimal ("0.4", ".25", "0,4"),
 * percentage ("40%"), or fraction ("1/6", "3 / 8") formats.
 */
export function parseProbabilityInput(raw: string): number | null {
  const trimmed = raw.trim().replace(/,/g, '.');
  if (!trimmed) return null;

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length !== 2) return null;
    const num = Number(parts[0].trim());
    const den = Number(parts[1].trim());
    if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0 || num < 0) return null;
    const val = num / den;
    if (val < 0 || val > 1 + 1e-12) return null;
    return clampProbability(val);
  }

  if (trimmed.endsWith('%')) {
    const pct = Number(trimmed.slice(0, -1).trim());
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) return null;
    return clampProbability(pct / 100);
  }

  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0 || num > 1) return null;
  return clampProbability(num);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export interface ReducedFraction {
  num: number;
  den: number;
  exact: boolean;
}

/** Convert probability in [0, 1] to a reduced rational approximation via continued fractions */
export function toReducedFraction(p: number, maxDenom = 10000): ReducedFraction {
  const value = clampProbability(p);
  if (value <= 1e-12) return { num: 0, den: 1, exact: true };
  if (1 - value <= 1e-12) return { num: 1, den: 1, exact: true };

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = value;

  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDenom) break;
    h2 = h1;
    h1 = h;
    k2 = k1;
    k1 = k;
    const rem = b - a;
    if (rem <= 1e-12) break;
    b = 1 / rem;
  }

  const divisor = gcd(h1, k1);
  const num = h1 / divisor;
  const den = k1 / divisor;
  const exact = Math.abs(num / den - value) < 1e-7;
  return { num, den, exact };
}

export function formatDecimal(value: number, maxDigits = 4): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(maxDigits));
  if (Math.abs(rounded) < 1e-12) return '0';
  return rounded.toString();
}

export function formatPercent(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—';
  const pct = value * 100;
  const rounded = Number(pct.toFixed(digits));
  if (Math.abs(rounded) < 1e-12) return '0%';
  return `${rounded}%`;
}

export function formatFraction(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const { num, den, exact } = toReducedFraction(value);
  return exact ? `${num}/${den}` : `≈ ${num}/${den}`;
}

export function formatSignedDelta(sim: number, theory: number): string {
  const diffPct = (sim - theory) * 100;
  const sign = diffPct > 0.005 ? '+' : '';
  return `${sign}${diffPct.toFixed(2)}%`;
}

/* ==================== Mode 1: Two Independent Events ==================== */

export interface TwoEventsResult {
  pA: number;
  pB: number;
  pNotA: number;
  pNotB: number;
  pAnd: number;
  pOr: number;
  pOnlyA: number;
  pOnlyB: number;
  pXor: number;
  pNeither: number;
}

export function computeTwoEvents(pAInput: number, pBInput: number): TwoEventsResult {
  const pA = clampProbability(pAInput);
  const pB = clampProbability(pBInput);
  const pNotA = clampProbability(1 - pA);
  const pNotB = clampProbability(1 - pB);
  const pAnd = clampProbability(pA * pB);
  const pOnlyA = clampProbability(pA * pNotB);
  const pOnlyB = clampProbability(pNotA * pB);
  const pOr = clampProbability(pA + pB - pAnd);
  const pXor = clampProbability(pOnlyA + pOnlyB);
  const pNeither = clampProbability(pNotA * pNotB);

  return { pA, pB, pNotA, pNotB, pAnd, pOr, pOnlyA, pOnlyB, pXor, pNeither };
}

export interface TwoEventsSimulation {
  trials: number;
  pA: number;
  pB: number;
  pAnd: number;
  pOr: number;
  pOnlyA: number;
  pOnlyB: number;
  pXor: number;
  pNeither: number;
}

export function simulateTwoEvents(
  pAInput: number,
  pBInput: number,
  trials = 10000
): TwoEventsSimulation {
  const pA = clampProbability(pAInput);
  const pB = clampProbability(pBInput);
  let hitsA = 0;
  let hitsB = 0;
  let hitsAnd = 0;
  let hitsOr = 0;
  let hitsOnlyA = 0;
  let hitsOnlyB = 0;
  let hitsXor = 0;
  let hitsNeither = 0;

  for (let i = 0; i < trials; i++) {
    const a = randomUnitFloat53() < pA;
    const b = randomUnitFloat53() < pB;
    if (a) hitsA++;
    if (b) hitsB++;
    if (a && b) hitsAnd++;
    if (a || b) hitsOr++;
    if (a && !b) hitsOnlyA++;
    if (!a && b) hitsOnlyB++;
    if (a !== b) hitsXor++;
    if (!a && !b) hitsNeither++;
  }

  return {
    trials,
    pA: hitsA / trials,
    pB: hitsB / trials,
    pAnd: hitsAnd / trials,
    pOr: hitsOr / trials,
    pOnlyA: hitsOnlyA / trials,
    pOnlyB: hitsOnlyB / trials,
    pXor: hitsXor / trials,
    pNeither: hitsNeither / trials,
  };
}

/* ==================== Mode 2: Conditional & Bayes' Theorem ==================== */

export interface BayesResult {
  priorA: number;
  priorNotA: number;
  pBGivenA: number;
  pBGivenNotA: number;
  jointAB: number;
  jointANotB: number;
  jointNotAB: number;
  jointNotANotB: number;
  pB: number;
  pNotB: number;
  posteriorAGivenB: number | null;
  posteriorNotAGivenB: number | null;
  posteriorAGivenNotB: number | null;
  posteriorNotAGivenNotB: number | null;
}

export function computeBayes(
  priorAInput: number,
  pBGivenAInput: number,
  pBGivenNotAInput: number
): BayesResult {
  const priorA = clampProbability(priorAInput);
  const priorNotA = clampProbability(1 - priorA);
  const pBGivenA = clampProbability(pBGivenAInput);
  const pBGivenNotA = clampProbability(pBGivenNotAInput);

  const jointAB = clampProbability(priorA * pBGivenA);
  const jointANotB = clampProbability(priorA * (1 - pBGivenA));
  const jointNotAB = clampProbability(priorNotA * pBGivenNotA);
  const jointNotANotB = clampProbability(priorNotA * (1 - pBGivenNotA));

  const pB = clampProbability(jointAB + jointNotAB);
  const pNotB = clampProbability(1 - pB);

  const posteriorAGivenB = pB > 1e-15 ? clampProbability(jointAB / pB) : null;
  const posteriorNotAGivenB = pB > 1e-15 ? clampProbability(jointNotAB / pB) : null;
  const posteriorAGivenNotB = pNotB > 1e-15 ? clampProbability(jointANotB / pNotB) : null;
  const posteriorNotAGivenNotB = pNotB > 1e-15 ? clampProbability(jointNotANotB / pNotB) : null;

  return {
    priorA,
    priorNotA,
    pBGivenA,
    pBGivenNotA,
    jointAB,
    jointANotB,
    jointNotAB,
    jointNotANotB,
    pB,
    pNotB,
    posteriorAGivenB,
    posteriorNotAGivenB,
    posteriorAGivenNotB,
    posteriorNotAGivenNotB,
  };
}

export interface BayesSimulation {
  trials: number;
  countB: number;
  countAB: number;
  pB: number;
  jointAB: number;
  jointNotAB: number;
  posteriorAGivenB: number | null;
  posteriorAGivenNotB: number | null;
}

export function simulateBayes(
  priorAInput: number,
  pBGivenAInput: number,
  pBGivenNotAInput: number,
  trials = 10000
): BayesSimulation {
  const priorA = clampProbability(priorAInput);
  const pBGivenA = clampProbability(pBGivenAInput);
  const pBGivenNotA = clampProbability(pBGivenNotAInput);

  let countB = 0;
  let countNotB = 0;
  let countAB = 0;
  let countNotAB = 0;
  let countANotB = 0;

  for (let i = 0; i < trials; i++) {
    const a = randomUnitFloat53() < priorA;
    const b = randomUnitFloat53() < (a ? pBGivenA : pBGivenNotA);
    if (b) {
      countB++;
      if (a) countAB++;
      else countNotAB++;
    } else {
      countNotB++;
      if (a) countANotB++;
    }
  }

  return {
    trials,
    countB,
    countAB,
    pB: countB / trials,
    jointAB: countAB / trials,
    jointNotAB: countNotAB / trials,
    posteriorAGivenB: countB > 0 ? countAB / countB : null,
    posteriorAGivenNotB: countNotB > 0 ? countANotB / countNotB : null,
  };
}

/* ==================== Mode 3: Repeated Independent Trials ==================== */

export interface RepeatedTrialsResult {
  p: number;
  q: number;
  n: number;
  pAtLeastOne: number;
  pAllSuccess: number;
  pAllFail: number;
  pExactlyOne: number;
  expectedSuccesses: number;
}

export function computeRepeatedTrials(pInput: number, nInput: number): RepeatedTrialsResult {
  const p = clampProbability(pInput);
  const q = clampProbability(1 - p);
  const n = Math.max(1, Math.min(1000, Math.round(nInput)));

  const pAllSuccess = p === 1 ? 1 : p === 0 ? 0 : Math.pow(p, n);
  const pAllFail = p === 0 ? 1 : p === 1 ? 0 : Math.pow(q, n);
  const pAtLeastOne =
    p === 0 ? 0 : p === 1 ? 1 : clampProbability(-Math.expm1(n * Math.log1p(-p)));
  const pExactlyOne =
    n === 1 ? p : p === 0 || p === 1 ? 0 : clampProbability(n * p * Math.pow(q, n - 1));
  const expectedSuccesses = n * p;

  return {
    p,
    q,
    n,
    pAtLeastOne,
    pAllSuccess,
    pAllFail,
    pExactlyOne,
    expectedSuccesses,
  };
}

export interface RepeatedTrialsSimulation {
  trials: number;
  pAtLeastOne: number;
  pAllSuccess: number;
  pAllFail: number;
  pExactlyOne: number;
}

export function simulateRepeatedTrials(
  pInput: number,
  nInput: number,
  trials = 10000
): RepeatedTrialsSimulation {
  const p = clampProbability(pInput);
  const n = Math.max(1, Math.min(1000, Math.round(nInput)));

  let atLeastOne = 0;
  let allSuccess = 0;
  let allFail = 0;
  let exactlyOne = 0;

  if (n <= 30) {
    for (let i = 0; i < trials; i++) {
      let successes = 0;
      for (let j = 0; j < n; j++) {
        if (randomUnitFloat53() < p) successes++;
      }
      if (successes >= 1) atLeastOne++;
      if (successes === n) allSuccess++;
      if (successes === 0) allFail++;
      if (successes === 1) exactlyOne++;
    }
  } else {
    const exact = computeRepeatedTrials(p, n);
    const t0 = exact.pAllFail;
    const t1 = t0 + exact.pExactlyOne;
    const tAll = t1 + exact.pAllSuccess;

    for (let i = 0; i < trials; i++) {
      const u = randomUnitFloat53();
      if (u < t0) {
        allFail++;
      } else if (u < t1) {
        exactlyOne++;
        atLeastOne++;
      } else if (u < tAll) {
        allSuccess++;
        atLeastOne++;
      } else {
        atLeastOne++;
      }
    }
  }

  return {
    trials,
    pAtLeastOne: atLeastOne / trials,
    pAllSuccess: allSuccess / trials,
    pAllFail: allFail / trials,
    pExactlyOne: exactlyOne / trials,
  };
}

/* ==================== Mode 4: Custom Weighted Event Space ==================== */

export interface WeightedEventInput {
  id: string;
  label: string;
  weight: number;
}

export interface WeightedEventComputed {
  id: string;
  label: string;
  weight: number;
  probability: number;
  complement: number;
}

export interface WeightedSpaceResult {
  totalWeight: number;
  events: WeightedEventComputed[];
}

export function computeWeightedSpace(
  items: readonly WeightedEventInput[]
): WeightedSpaceResult {
  const validItems = items.map((item) => ({
    ...item,
    weight: Number.isFinite(item.weight) && item.weight > 0 ? item.weight : 0,
  }));
  const totalWeight = validItems.reduce((sum, item) => sum + item.weight, 0);

  const events: WeightedEventComputed[] = validItems.map((item) => {
    const probability = totalWeight > 0 ? clampProbability(item.weight / totalWeight) : 0;
    return {
      id: item.id,
      label: item.label,
      weight: item.weight,
      probability,
      complement: clampProbability(1 - probability),
    };
  });

  return { totalWeight, events };
}

export interface WeightedSpaceSimulation {
  trials: number;
  counts: number[];
  frequencies: number[];
}

export function simulateWeightedSpace(
  events: readonly WeightedEventComputed[],
  trials = 10000
): WeightedSpaceSimulation {
  const counts = new Array<number>(events.length).fill(0);
  const cdf = new Float64Array(events.length);
  let acc = 0;
  for (let i = 0; i < events.length; i++) {
    acc += events[i].probability;
    cdf[i] = acc;
  }

  if (acc > 0 && events.length > 0) {
    for (let t = 0; t < trials; t++) {
      const target = randomUnitFloat53() * acc;
      let lo = 0;
      let hi = events.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (target < cdf[mid]) {
          hi = mid;
        } else {
          lo = mid + 1;
        }
      }
      counts[lo]++;
    }
  }

  return {
    trials,
    counts,
    frequencies: counts.map((c) => c / trials),
  };
}
