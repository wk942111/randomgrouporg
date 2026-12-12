import { randomInt } from '@/utils/random';

export type DistributionMode = 'uniform' | 'normal';
export type SortOrder = 'none' | 'asc' | 'desc';

export const MIN_COUNT = 1;
export const MAX_COUNT = 500;
export const MIN_DECIMALS = 1;
export const MAX_DECIMALS = 6;
export const VALUE_LIMIT = 1_000_000_000;

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

export interface DecimalGeneratorOptions {
  mode: DistributionMode;
  count: number;
  decimals: number;
  sort: SortOrder;
  allowDuplicates: boolean;
  /** Uniform distribution bounds */
  min: number;
  max: number;
  /** Normal (Gaussian) distribution parameters */
  mean: number;
  stdDev: number;
  useBounds: boolean;
  clampMin: number;
  clampMax: number;
}

export type DecimalValidationError =
  | { code: 'invalidRange' }
  | { code: 'invalidCount' }
  | { code: 'invalidDecimals' }
  | { code: 'invalidMean' }
  | { code: 'invalidStdDev' }
  | { code: 'invalidClampRange' }
  | { code: 'notEnoughUnique'; capacity: number };

export interface SampleStats {
  count: number;
  min: number;
  max: number;
  mean: number;
  median: number;
  stdDev: number;
}

export interface DecimalDrawResult {
  mode: DistributionMode;
  decimals: number;
  values: number[];
  formatted: string[];
  stats: SampleStats;
  clampedCount: number;
}

/**
 * 构造 53-bit IEEE-754 精度均匀随机浮点 u ∈ [0, 1)，
 * 严格基于 Web Crypto randomInt（无 Math.random）。
 */
export function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/**
 * 构造严格开区间 (0, 1) 的 53-bit 均匀随机浮点，
 * 确保 Box-Muller 变换中 ln(u1) 恒为有限实数。
 */
export function randomOpenUnitFloat53(): number {
  let u = 0;
  while (u <= 0 || u >= 1) {
    u = randomUnitFloat53();
  }
  return u;
}

/**
 * Box-Muller 变换：由一对独立开区间 (0, 1) 均匀样本生成两个独立标准正态样本 N(0, 1)。
 */
export function sampleStandardNormalPair(): [number, number] {
  const u1 = randomOpenUnitFloat53();
  const u2 = randomOpenUnitFloat53();
  const radius = Math.sqrt(-2 * Math.log(u1));
  const theta = 2 * Math.PI * u2;
  return [radius * Math.cos(theta), radius * Math.sin(theta)];
}

/** 按指定小数位四舍五入并规避 -0 */
export function roundDecimal(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) || rounded === 0 ? 0 : rounded;
}

/** 格式化为固定小数位字符串并消除 "-0.00" */
export function formatDecimal(value: number, decimals: number): string {
  const rounded = roundDecimal(value, decimals);
  const text = rounded.toFixed(decimals);
  return Number(text) === 0 ? (0).toFixed(decimals) : text;
}

/** 计算区间 [min, max] 内在指定小数位下可表示的互异数值个数 */
export function countDistinctDecimals(min: number, max: number, decimals: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) return 0;
  const factor = 10 ** decimals;
  const loGrid = Math.ceil(min * factor - 1e-9);
  const hiGrid = Math.floor(max * factor + 1e-9);
  if (hiGrid < loGrid) return 0;
  const diff = hiGrid - loGrid + 1;
  return Number.isSafeInteger(diff) ? diff : Number.MAX_SAFE_INTEGER;
}

/** 校验生成器参数 */
export function validateDecimalOptions(
  options: DecimalGeneratorOptions
): DecimalValidationError | null {
  const { mode, count, decimals, allowDuplicates, min, max, mean, stdDev, useBounds, clampMin, clampMax } =
    options;

  if (!Number.isInteger(count) || count < MIN_COUNT || count > MAX_COUNT) {
    return { code: 'invalidCount' };
  }
  if (!Number.isInteger(decimals) || decimals < MIN_DECIMALS || decimals > MAX_DECIMALS) {
    return { code: 'invalidDecimals' };
  }

  if (mode === 'uniform') {
    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      Math.abs(min) > VALUE_LIMIT ||
      Math.abs(max) > VALUE_LIMIT ||
      min >= max
    ) {
      return { code: 'invalidRange' };
    }
    if (!allowDuplicates) {
      const capacity = countDistinctDecimals(min, max, decimals);
      if (count > capacity) {
        return { code: 'notEnoughUnique', capacity };
      }
    }
  } else {
    if (!Number.isFinite(mean) || Math.abs(mean) > VALUE_LIMIT) {
      return { code: 'invalidMean' };
    }
    if (!Number.isFinite(stdDev) || stdDev <= 0 || stdDev > VALUE_LIMIT) {
      return { code: 'invalidStdDev' };
    }
    if (useBounds) {
      if (
        !Number.isFinite(clampMin) ||
        !Number.isFinite(clampMax) ||
        Math.abs(clampMin) > VALUE_LIMIT ||
        Math.abs(clampMax) > VALUE_LIMIT ||
        clampMin >= clampMax
      ) {
        return { code: 'invalidClampRange' };
      }
      if (!allowDuplicates) {
        const capacity = countDistinctDecimals(clampMin, clampMax, decimals);
        if (count > capacity) {
          return { code: 'notEnoughUnique', capacity };
        }
      }
    }
  }

  return null;
}

/** 计算样本描述统计（最小值、最大值、样本均值、中位数、无偏样本标准差） */
export function computeSampleStats(values: readonly number[]): SampleStats {
  const n = values.length;
  if (n === 0) {
    return { count: 0, min: 0, max: 0, mean: 0, median: 0, stdDev: 0 };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[n - 1];

  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += values[i];
  }
  const mean = sum / n;

  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  let stdDev = 0;
  if (n >= 2) {
    let sqDiffSum = 0;
    for (let i = 0; i < n; i++) {
      const diff = values[i] - mean;
      sqDiffSum += diff * diff;
    }
    stdDev = Math.sqrt(sqDiffSum / (n - 1));
  }

  return { count: n, min, max, mean, median, stdDev };
}

/**
 * 稀疏 Fisher-Yates 抽样：在整数网格 [loGrid, hiGrid] 中无放回补足剩余不重复小数，
 * 避免高密度去重时拒绝采样耗时过长。
 */
function fillUniqueFromGrid(
  loGrid: number,
  hiGrid: number,
  decimals: number,
  needed: number,
  existingKeys: Set<string>
): number[] {
  const factor = 10 ** decimals;
  const total = hiGrid - loGrid + 1;
  const result: number[] = [];
  if (total <= 0 || needed <= 0) return result;

  // 若网格不大，直接构造未选候选池进行局部洗牌
  if (total <= 20000) {
    const pool: number[] = [];
    for (let g = loGrid; g <= hiGrid; g++) {
      const v = roundDecimal(g / factor, decimals);
      const key = formatDecimal(v, decimals);
      if (!existingKeys.has(key)) {
        pool.push(v);
      }
    }
    const take = Math.min(needed, pool.length);
    for (let i = 0; i < take; i++) {
      const j = i + randomInt(pool.length - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
      result.push(pool[i]);
      existingKeys.add(formatDecimal(pool[i], decimals));
    }
    return result;
  }

  // 超大网格采用稀疏索引随机抽取
  let guard = 0;
  const maxGuard = needed * 40;
  while (result.length < needed && guard < maxGuard) {
    guard++;
    const offset =
      total <= 0xffffffff ? randomInt(total) : Math.floor(randomUnitFloat53() * total);
    const v = roundDecimal((loGrid + offset) / factor, decimals);
    const key = formatDecimal(v, decimals);
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      result.push(v);
    }
  }
  return result;
}

/** 生成随机小数样本及描述统计 */
export function generateDecimalSample(options: DecimalGeneratorOptions): DecimalDrawResult {
  const {
    mode,
    count,
    decimals,
    sort,
    allowDuplicates,
    min,
    max,
    mean,
    stdDev,
    useBounds,
    clampMin,
    clampMax,
  } = options;

  const rawValues: number[] = [];
  let clampedCount = 0;

  if (mode === 'uniform') {
    const span = max - min;
    if (allowDuplicates) {
      for (let i = 0; i < count; i++) {
        const val = roundDecimal(min + randomUnitFloat53() * span, decimals);
        rawValues.push(Math.min(max, Math.max(min, val)));
      }
    } else {
      const seen = new Set<string>();
      const maxRejectionAttempts = count * 30;
      let attempts = 0;
      while (rawValues.length < count && attempts < maxRejectionAttempts) {
        attempts++;
        const candidate = Math.min(max, Math.max(min, roundDecimal(min + randomUnitFloat53() * span, decimals)));
        const key = formatDecimal(candidate, decimals);
        if (!seen.has(key)) {
          seen.add(key);
          rawValues.push(candidate);
        }
      }
      if (rawValues.length < count) {
        const factor = 10 ** decimals;
        const loGrid = Math.ceil(min * factor - 1e-9);
        const hiGrid = Math.floor(max * factor + 1e-9);
        const extras = fillUniqueFromGrid(loGrid, hiGrid, decimals, count - rawValues.length, seen);
        rawValues.push(...extras);
      }
    }
  } else {
    let spare: number | null = null;
    const nextStandardNormal = (): number => {
      if (spare !== null) {
        const val = spare;
        spare = null;
        return val;
      }
      const [z0, z1] = sampleStandardNormalPair();
      spare = z1;
      return z0;
    };

    const drawOneNormal = (): { value: number; clamped: boolean } => {
      if (!useBounds) {
        return { value: roundDecimal(mean + stdDev * nextStandardNormal(), decimals), clamped: false };
      }
      const maxResamples = 80;
      let lastRaw = mean;
      for (let attempt = 0; attempt < maxResamples; attempt++) {
        lastRaw = mean + stdDev * nextStandardNormal();
        if (lastRaw >= clampMin && lastRaw <= clampMax) {
          const rounded = roundDecimal(lastRaw, decimals);
          if (rounded >= clampMin && rounded <= clampMax) {
            return { value: rounded, clamped: false };
          }
        }
      }
      const clamped = Math.min(clampMax, Math.max(clampMin, lastRaw));
      return { value: roundDecimal(clamped, decimals), clamped: true };
    };

    if (allowDuplicates) {
      for (let i = 0; i < count; i++) {
        const sample = drawOneNormal();
        if (sample.clamped) clampedCount++;
        rawValues.push(sample.value);
      }
    } else {
      const seen = new Set<string>();
      const maxAttempts = Math.max(5000, count * 60);
      let attempts = 0;
      while (rawValues.length < count && attempts < maxAttempts) {
        attempts++;
        const sample = drawOneNormal();
        const key = formatDecimal(sample.value, decimals);
        if (!seen.has(key)) {
          seen.add(key);
          if (sample.clamped) clampedCount++;
          rawValues.push(sample.value);
        }
      }
    }
  }

  const ordered =
    sort === 'asc'
      ? [...rawValues].sort((a, b) => a - b)
      : sort === 'desc'
        ? [...rawValues].sort((a, b) => b - a)
        : rawValues;

  const formatted = ordered.map((v) => formatDecimal(v, decimals));
  const stats = computeSampleStats(ordered);

  return {
    mode,
    decimals,
    values: ordered,
    formatted,
    stats,
    clampedCount,
  };
}
