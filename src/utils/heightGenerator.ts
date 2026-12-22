import { randomInt } from '@/utils/random';

export type SamplingEngine = 'normal' | 'uniform';
export type ProfileGroup = 'human' | 'fantasy' | 'custom';

export type HeightPresetId =
  | 'adultMale'
  | 'adultFemale'
  | 'adultMixed'
  | 'teenager'
  | 'fantasyHuman'
  | 'elf'
  | 'dwarf'
  | 'halfling'
  | 'orc'
  | 'giant'
  | 'custom';

export interface HeightPresetConfig {
  id: HeightPresetId;
  group: ProfileGroup;
  meanCm: number;
  sdCm: number;
  minCm: number;
  maxCm: number;
}

export interface GenerateHeightOptions {
  engine: SamplingEngine;
  meanCm: number;
  sdCm: number;
  minCm: number;
  maxCm: number;
  count: number;
}

export interface FeetInches {
  feet: number;
  inches: number;
  totalInches: number;
  formatted: string;
}

export interface GeneratedHeightSample {
  index: number;
  cm: number;
  meters: string;
  feet: number;
  inches: number;
  imperial: string;
  percentile: number;
  zScore: number;
  deltaFromMeanCm: number;
}

export interface HistogramBin {
  minCm: number;
  maxCm: number;
  count: number;
  pct: number;
}

export interface HeightBatchStats {
  count: number;
  meanCm: number;
  medianCm: number;
  minCm: number;
  maxCm: number;
  sdCm: number;
  bins: HistogramBin[];
}

export interface HeightBatchResult {
  engine: SamplingEngine;
  referenceMeanCm: number;
  referenceSdCm: number;
  minCm: number;
  maxCm: number;
  samples: GeneratedHeightSample[];
  stats: HeightBatchStats;
}

export const MAX_BATCH_COUNT = 100;
export const ABS_MIN_CM = 30;
export const ABS_MAX_CM = 600;

export const HEIGHT_PRESETS: readonly HeightPresetConfig[] = [
  { id: 'adultMale', group: 'human', meanCm: 175.5, sdCm: 7.1, minCm: 145, maxCm: 215 },
  { id: 'adultFemale', group: 'human', meanCm: 162.5, sdCm: 6.5, minCm: 135, maxCm: 198 },
  { id: 'adultMixed', group: 'human', meanCm: 169.0, sdCm: 9.3, minCm: 135, maxCm: 215 },
  { id: 'teenager', group: 'human', meanCm: 164.0, sdCm: 9.5, minCm: 125, maxCm: 200 },
  { id: 'fantasyHuman', group: 'fantasy', meanCm: 172.0, sdCm: 9.0, minCm: 145, maxCm: 205 },
  { id: 'elf', group: 'fantasy', meanCm: 183.0, sdCm: 7.5, minCm: 160, maxCm: 210 },
  { id: 'dwarf', group: 'fantasy', meanCm: 134.0, sdCm: 6.5, minCm: 112, maxCm: 155 },
  { id: 'halfling', group: 'fantasy', meanCm: 96.0, sdCm: 5.5, minCm: 78, maxCm: 115 },
  { id: 'orc', group: 'fantasy', meanCm: 202.0, sdCm: 11.0, minCm: 175, maxCm: 238 },
  { id: 'giant', group: 'fantasy', meanCm: 380.0, sdCm: 38.0, minCm: 280, maxCm: 520 },
  { id: 'custom', group: 'custom', meanCm: 170.0, sdCm: 8.0, minCm: 140, maxCm: 205 },
] as const;

export function getPresetConfig(id: HeightPresetId): HeightPresetConfig {
  return HEIGHT_PRESETS.find((preset) => preset.id === id) ?? HEIGHT_PRESETS[0];
}

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

/**
 * Generates a 53-bit uniform floating-point number in [0, 1) using Web Crypto
 * `getRandomValues()` with fallback to unbiased rejection-sampled `randomInt`.
 */
export function randomUnitFloat53(): number {
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoApi?.getRandomValues) {
    const buffer = new Uint32Array(2);
    cryptoApi.getRandomValues(buffer);
    const high = buffer[0] >>> 11;
    const low = buffer[1];
    return (high * POW2_32 + low) / POW2_53;
  }
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** Standard normal variate N(0, 1) via Box-Muller transform. */
export function sampleStandardNormal(): number {
  const u1 = 1 - randomUnitFloat53(); // strictly in (0, 1]
  const u2 = randomUnitFloat53();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** Truncated normal sampling in centimeters using Box-Muller rejection sampling. */
export function sampleTruncatedNormalCm(
  meanCm: number,
  sdCm: number,
  minCm: number,
  maxCm: number
): number {
  const low = Math.min(minCm, maxCm);
  const high = Math.max(minCm, maxCm);
  if (high - low < 0.1 || sdCm <= 0) {
    return round1(Math.min(high, Math.max(low, meanCm)));
  }

  for (let attempt = 0; attempt < 64; attempt++) {
    const candidate = meanCm + sdCm * sampleStandardNormal();
    if (candidate >= low && candidate <= high) {
      return round1(candidate);
    }
  }

  const fallback = meanCm + sdCm * sampleStandardNormal();
  return round1(Math.min(high, Math.max(low, fallback)));
}

/** Uniform sampling in [minCm, maxCm] at 0.1 cm precision via unbiased rejection sampling. */
export function sampleUniformCm(minCm: number, maxCm: number): number {
  const lowTenths = Math.round(Math.min(minCm, maxCm) * 10);
  const highTenths = Math.round(Math.max(minCm, maxCm) * 10);
  const span = highTenths - lowTenths;
  if (span <= 0) return lowTenths / 10;
  return (lowTenths + randomInt(span + 1)) / 10;
}

/** Abramowitz & Stegun 7.1.26 approximation of erf(x), max error < 1.5e-7. */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t);
  return sign * (1 - poly * Math.exp(-ax * ax));
}

/** Normal cumulative distribution function Φ((x - μ) / σ). */
export function normalCdf(x: number, mean: number, sd: number): number {
  if (sd <= 0) return x < mean ? 0 : 1;
  const z = (x - mean) / (sd * Math.SQRT2);
  return 0.5 * (1 + erf(z));
}

/** Compute population percentile in [1, 99] for a height value. */
export function computePercentile(
  cm: number,
  engine: SamplingEngine,
  meanCm: number,
  sdCm: number,
  minCm: number,
  maxCm: number
): number {
  let cdf: number;
  if (engine === 'normal') {
    cdf = normalCdf(cm, meanCm, sdCm);
  } else {
    const span = maxCm - minCm;
    cdf = span > 0 ? (cm - minCm) / span : 0.5;
  }
  const pct = Math.round(cdf * 100);
  return Math.min(99, Math.max(1, pct));
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatCm(cm: number): string {
  return `${cm.toFixed(1)} cm`;
}

export function cmToMeters(cm: number): string {
  return `${(cm / 100).toFixed(2)} m`;
}

export function cmToFeetInches(cm: number): FeetInches {
  const totalInches = cm / 2.54;
  const roundedInches = Math.max(0, Math.round(totalInches));
  const feet = Math.floor(roundedInches / 12);
  const inches = roundedInches % 12;
  return {
    feet,
    inches,
    totalInches: round1(totalInches),
    formatted: `${feet}'${inches}"`,
  };
}

export function formatSignedDeltaCm(deltaCm: number): string {
  const rounded = round1(deltaCm);
  if (rounded > 0) return `+${rounded.toFixed(1)} cm`;
  if (rounded < 0) return `${rounded.toFixed(1)} cm`;
  return '0.0 cm';
}

function buildHistogram(values: readonly number[]): HistogramBin[] {
  if (values.length === 0) return [];
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);

  if (maxVal - minVal < 0.2) {
    return [
      {
        minCm: round1(minVal),
        maxCm: round1(maxVal),
        count: values.length,
        pct: 100,
      },
    ];
  }

  const binCount = values.length < 10 ? 5 : values.length < 30 ? 6 : 8;
  const width = (maxVal - minVal) / binCount;
  const counts = new Array<number>(binCount).fill(0);

  for (const val of values) {
    const rawIdx = Math.floor((val - minVal) / width);
    const idx = Math.min(binCount - 1, Math.max(0, rawIdx));
    counts[idx] += 1;
  }

  return counts.map((count, idx) => ({
    minCm: round1(minVal + idx * width),
    maxCm: round1(idx === binCount - 1 ? maxVal : minVal + (idx + 1) * width),
    count,
    pct: round1((count / values.length) * 100),
  }));
}

export function generateHeightBatch(options: GenerateHeightOptions): HeightBatchResult {
  const count = Math.min(MAX_BATCH_COUNT, Math.max(1, Math.round(options.count)));
  const minCm = Math.max(ABS_MIN_CM, Math.min(ABS_MAX_CM, options.minCm));
  const maxCm = Math.max(minCm + 0.1, Math.min(ABS_MAX_CM, options.maxCm));
  const referenceMeanCm =
    options.engine === 'normal' ? options.meanCm : round1((minCm + maxCm) / 2);
  const referenceSdCm =
    options.engine === 'normal'
      ? Math.max(0.5, options.sdCm)
      : round1((maxCm - minCm) / Math.sqrt(12));

  const samples: GeneratedHeightSample[] = [];
  const cmValues: number[] = [];

  for (let i = 0; i < count; i++) {
    const cm =
      options.engine === 'normal'
        ? sampleTruncatedNormalCm(referenceMeanCm, referenceSdCm, minCm, maxCm)
        : sampleUniformCm(minCm, maxCm);
    cmValues.push(cm);
    const fi = cmToFeetInches(cm);
    const percentile = computePercentile(
      cm,
      options.engine,
      referenceMeanCm,
      referenceSdCm,
      minCm,
      maxCm
    );
    const zScore = referenceSdCm > 0 ? round1((cm - referenceMeanCm) / referenceSdCm) : 0;
    samples.push({
      index: i + 1,
      cm,
      meters: cmToMeters(cm),
      feet: fi.feet,
      inches: fi.inches,
      imperial: fi.formatted,
      percentile,
      zScore,
      deltaFromMeanCm: round1(cm - referenceMeanCm),
    });
  }

  const sorted = [...cmValues].sort((a, b) => a - b);
  const sum = cmValues.reduce((acc, v) => acc + v, 0);
  const meanCm = round1(sum / count);
  const mid = Math.floor(count / 2);
  const medianCm =
    count % 2 === 1 ? sorted[mid] : round1((sorted[mid - 1] + sorted[mid]) / 2);
  const variance =
    count > 1
      ? cmValues.reduce((acc, v) => acc + (v - meanCm) * (v - meanCm), 0) / (count - 1)
      : 0;

  return {
    engine: options.engine,
    referenceMeanCm: round1(referenceMeanCm),
    referenceSdCm: round1(referenceSdCm),
    minCm: round1(minCm),
    maxCm: round1(maxCm),
    samples,
    stats: {
      count,
      meanCm,
      medianCm,
      minCm: sorted[0],
      maxCm: sorted[sorted.length - 1],
      sdCm: round1(Math.sqrt(variance)),
      bins: buildHistogram(cmValues),
    },
  };
}
