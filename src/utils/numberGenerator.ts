import { randomInt } from './random';

export type SortOrder = 'none' | 'asc' | 'desc';

/** 允许输入的整数范围（randomInt 基于 32 位随机数，范围大小不能超过 2^32） */
export const NUMBER_LIMIT = 1_000_000_000;
export const MAX_COUNT = 1000;

export interface NumberOptions {
  min: number;
  max: number;
  count: number;
  allowDuplicates: boolean;
  sort: SortOrder;
}

export type NumberError = 'invalidRange' | 'invalidCount' | 'notEnoughNumbers';

/** 校验参数，返回错误类型；参数有效时返回 null */
export function validateNumberOptions({ min, max, count, allowDuplicates }: NumberOptions): NumberError | null {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max) return 'invalidRange';
  if (Math.abs(min) > NUMBER_LIMIT || Math.abs(max) > NUMBER_LIMIT) return 'invalidRange';
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) return 'invalidCount';
  if (!allowDuplicates && count > max - min + 1) return 'notEnoughNumbers';
  return null;
}

/** [min, max] 内的随机整数（含两端） */
export function randomBetween(min: number, max: number): number {
  return min + randomInt(max - min + 1);
}

function pickUnique(min: number, max: number, count: number): number[] {
  const size = max - min + 1;

  // 范围较小：部分 Fisher–Yates 洗牌
  if (size <= 10000) {
    const pool = Array.from({ length: size }, (_, index) => min + index);
    for (let i = 0; i < count; i++) {
      const j = i + randomInt(size - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
  }

  // 范围很大：拒绝采样（count ≤ 1000，远小于范围，冲突极少）
  const picked = new Set<number>();
  const result: number[] = [];
  while (result.length < count) {
    const value = randomBetween(min, max);
    if (!picked.has(value)) {
      picked.add(value);
      result.push(value);
    }
  }
  return result;
}

/** 生成随机整数；调用前应先通过 validateNumberOptions 校验 */
export function generateNumbers(options: NumberOptions): number[] {
  const { min, max, count, allowDuplicates, sort } = options;
  const numbers = allowDuplicates
    ? Array.from({ length: count }, () => randomBetween(min, max))
    : pickUnique(min, max, count);

  if (sort === 'asc') numbers.sort((a, b) => a - b);
  if (sort === 'desc') numbers.sort((a, b) => b - a);
  return numbers;
}
