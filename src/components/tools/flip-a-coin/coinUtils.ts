import { randomInt } from '@/utils/random';

export type Side = 'heads' | 'tails';
export type CoinMode = 'free' | 'bestOf3' | 'bestOf5';

export const BEST_OF: Record<Exclude<CoinMode, 'free'>, number> = { bestOf3: 3, bestOf5: 5 };

export interface Streak {
  side: Side | null;
  length: number;
}

export interface CoinStats {
  heads: number;
  tails: number;
  current: Streak;
  longest: Streak;
}

export const EMPTY_STATS: CoinStats = {
  heads: 0,
  tails: 0,
  current: { side: null, length: 0 },
  longest: { side: null, length: 0 },
};

export function flipSide(): Side {
  return randomInt(2) === 0 ? 'heads' : 'tails';
}

/** 连续抛硬币直到某一面先拿到多数（三局两胜 / 五局三胜） */
export function playSeries(bestOf: number): { sides: Side[]; winner: Side; score: string } {
  const need = Math.ceil(bestOf / 2);
  const sides: Side[] = [];
  let heads = 0;
  let tails = 0;
  while (heads < need && tails < need) {
    const side = flipSide();
    sides.push(side);
    if (side === 'heads') heads += 1;
    else tails += 1;
  }
  const winner: Side = heads > tails ? 'heads' : 'tails';
  return { sides, winner, score: `${Math.max(heads, tails)}–${Math.min(heads, tails)}` };
}

/** 按顺序累计正反面次数与连续纪录 */
export function applyStats(stats: CoinStats, sides: Side[]): CoinStats {
  let { heads, tails } = stats;
  let current = { ...stats.current };
  let longest = { ...stats.longest };
  for (const side of sides) {
    if (side === 'heads') heads += 1;
    else tails += 1;
    current = current.side === side ? { side, length: current.length + 1 } : { side, length: 1 };
    if (current.length > longest.length) longest = { ...current };
  }
  return { heads, tails, current, longest };
}

/** 静止时的角度：正面 0°，反面 180° */
export function restRotation(side: Side): number {
  return side === 'heads' ? 0 : 180;
}

/** 从当前角度多翻 turns 圈后停在指定面 */
export function nextRotation(current: number, side: Side, turns: number): number {
  const mod = ((current % 360) + 360) % 360;
  return current + turns * 360 + ((restRotation(side) - mod + 360) % 360);
}
