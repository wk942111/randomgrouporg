import { flipSide, type Side } from './coinUtils';

export interface Run {
  side: Side;
  /** 从 0 开始的起始位置 */
  start: number;
  length: number;
}

export function flipMany(times: number): Side[] {
  return Array.from({ length: times }, flipSide);
}

export function countHeads(sides: Side[]): number {
  return sides.filter((side) => side === 'heads').length;
}

/** 最长的连续同一面；长度相同时取最先出现的 */
export function longestRun(sides: Side[]): Run | null {
  let best: Run | null = null;
  let start = 0;
  for (let i = 1; i <= sides.length; i++) {
    if (i < sides.length && sides[i] === sides[start]) continue;
    if (!best || i - start > best.length) best = { side: sides[start], start, length: i - start };
    start = i;
  }
  return best;
}

/** 抛 times 次公平硬币时，正面次数为 0…times 的概率 */
export function headsProbabilities(times: number): number[] {
  const result = [0.5 ** times];
  for (let k = 1; k <= times; k++) result.push((result[k - 1] * (times - k + 1)) / k);
  return result;
}

export function sumRange(values: number[], from: number, to: number): number {
  return values.slice(from, to + 1).reduce((sum, value) => sum + value, 0);
}
