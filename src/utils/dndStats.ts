import { randomInt } from '@/utils/random';

export type RollMethod = '4d6kh3' | '4d6kh3Reroll1' | '3d6' | '2d6plus6';

export type AbilityKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export const ABILITY_KEYS: readonly AbilityKey[] = [
  'STR',
  'DEX',
  'CON',
  'INT',
  'WIS',
  'CHA',
] as const;

export const STANDARD_ARRAY: readonly number[] = [15, 14, 13, 12, 10, 8] as const;
export const STANDARD_ARRAY_TOTAL = 72;
export const STANDARD_ARRAY_MODIFIER_TOTAL = 5;
export const POINT_BUY_BUDGET = 27;

export interface DieOutcome {
  /** 最终点数 (1..6) */
  value: number;
  /** 是否在 drop lowest 规则中被舍弃 */
  dropped: boolean;
  /** 在 reroll 1s 规则下，该骰位重掷掉的 1 点次数 */
  rerolledOnes: number;
}

export interface StatRoll {
  id: string;
  total: number;
  modifier: number;
  dice: DieOutcome[];
  bonus: number;
}

export interface PointBuySummary {
  totalCost: number;
  deltaFrom27: number;
  above15: number[];
  below8: number[];
  withinStandardRange: boolean;
}

export interface AbilitySetSummary {
  totalScore: number;
  totalModifier: number;
  deltaFromStandard: number;
  averageScore: number;
  pointBuy: PointBuySummary;
}

export interface HistoryEntry {
  id: string;
  method: RollMethod;
  rolls: StatRoll[];
  assignment: AbilityKey[];
  totalScore: number;
  totalModifier: number;
  pointBuyCost: number;
  timestamp: number;
}

export interface RollMethodSpec {
  id: RollMethod;
  formula: string;
  minScore: number;
  maxScore: number;
  mean: string;
  expectedTotal: string;
  combinations: string;
  chance18: string;
  recommended?: boolean;
}

export const ROLL_METHOD_SPECS: readonly RollMethodSpec[] = [
  {
    id: '4d6kh3',
    formula: '4d6kh3',
    minScore: 3,
    maxScore: 18,
    mean: '12.2446',
    expectedTotal: '73.47',
    combinations: '1,296',
    chance18: '1.62%',
    recommended: true,
  },
  {
    id: '4d6kh3Reroll1',
    formula: '4d6kh3 r1',
    minScore: 6,
    maxScore: 18,
    mean: '13.4336',
    expectedTotal: '80.60',
    combinations: '625',
    chance18: '2.72%',
  },
  {
    id: '3d6',
    formula: '3d6',
    minScore: 3,
    maxScore: 18,
    mean: '10.5000',
    expectedTotal: '63.00',
    combinations: '216',
    chance18: '0.46%',
  },
  {
    id: '2d6plus6',
    formula: '2d6 + 6',
    minScore: 8,
    maxScore: 18,
    mean: '13.0000',
    expectedTotal: '78.00',
    combinations: '36',
    chance18: '2.78%',
  },
] as const;

/** D&D 5e PHB 27-Point Buy 标准单属性开销表（8–15） */
const STANDARD_POINT_BUY_TABLE: Record<number, number> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};

/** 超出 15 时的常见延展购点估算（16:+3, 17:+3, 18:+4） */
const EXTENDED_HIGH_POINT_BUY: Record<number, number> = {
  16: 12,
  17: 15,
  18: 19,
};

/** 使用安全随机源掷单颗公平 d6（严格 1..6） */
export function rollD6(): number {
  return randomInt(6) + 1;
}

/** 计算 D&D 5e 属性调整值：floor((score - 10) / 2) */
export function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** 格式化调整值（带 + / - 号） */
export function formatModifier(modifier: number): string {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
}

/** 格式化与基准值的差值（正数带 +，0 显示 0） */
export function formatSignedDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  return `${delta}`;
}

/** 计算单项属性的 27-Point Buy 等效购点数（8–15 为 PHB 精确值，区间外按延展阶梯估算） */
export function getPointBuyCost(score: number): number {
  if (score in STANDARD_POINT_BUY_TABLE) {
    return STANDARD_POINT_BUY_TABLE[score];
  }
  if (score in EXTENDED_HIGH_POINT_BUY) {
    return EXTENDED_HIGH_POINT_BUY[score];
  }
  if (score < 8) {
    return score - 8;
  }
  return 19 + (score - 18) * 4;
}

/** 评估一组 6 维属性的 27-Point Buy 等效点数及超限情况 */
export function evaluatePointBuy(scores: readonly number[]): PointBuySummary {
  let totalCost = 0;
  const above15: number[] = [];
  const below8: number[] = [];

  for (const score of scores) {
    totalCost += getPointBuyCost(score);
    if (score > 15) above15.push(score);
    if (score < 8) below8.push(score);
  }

  return {
    totalCost,
    deltaFrom27: totalCost - POINT_BUY_BUDGET,
    above15,
    below8,
    withinStandardRange: above15.length === 0 && below8.length === 0,
  };
}

/** 汇总 6 维属性集合的总和、总调整值、与标准数组（72）差值及等效购点 */
export function summarizeAbilitySet(rolls: readonly StatRoll[]): AbilitySetSummary {
  const scores = rolls.map((r) => r.total);
  const totalScore = scores.reduce((acc, v) => acc + v, 0);
  const totalModifier = rolls.reduce((acc, r) => acc + r.modifier, 0);
  const averageScore = rolls.length > 0 ? totalScore / rolls.length : 0;

  return {
    totalScore,
    totalModifier,
    deltaFromStandard: totalScore - STANDARD_ARRAY_TOTAL,
    averageScore,
    pointBuy: evaluatePointBuy(scores),
  };
}

/** 按指定规则掷单个属性槽 */
export function rollSingleStat(method: RollMethod, slotId: string): StatRoll {
  if (method === '3d6') {
    const dice: DieOutcome[] = Array.from({ length: 3 }, () => ({
      value: rollD6(),
      dropped: false,
      rerolledOnes: 0,
    }));
    const total = dice.reduce((sum, d) => sum + d.value, 0);
    return { id: slotId, total, modifier: getModifier(total), dice, bonus: 0 };
  }

  if (method === '2d6plus6') {
    const dice: DieOutcome[] = Array.from({ length: 2 }, () => ({
      value: rollD6(),
      dropped: false,
      rerolledOnes: 0,
    }));
    const total = dice[0].value + dice[1].value + 6;
    return { id: slotId, total, modifier: getModifier(total), dice, bonus: 6 };
  }

  // 4d6kh3 或 4d6kh3Reroll1（重掷所有 1 点直至 2–6，严格落在 6–18）
  const rerollOnes = method === '4d6kh3Reroll1';
  const dice: DieOutcome[] = Array.from({ length: 4 }, () => {
    let rerolledCount = 0;
    let face = rollD6();
    if (rerollOnes) {
      while (face === 1) {
        rerolledCount += 1;
        face = rollD6();
      }
    }
    return {
      value: face,
      dropped: false,
      rerolledOnes: rerolledCount,
    };
  });

  // 仅标记一颗最低骰为 dropped
  let minIdx = 0;
  for (let i = 1; i < dice.length; i++) {
    if (dice[i].value < dice[minIdx].value) {
      minIdx = i;
    }
  }
  dice[minIdx].dropped = true;

  const total = dice.reduce((sum, d) => (d.dropped ? sum : sum + d.value), 0);
  return { id: slotId, total, modifier: getModifier(total), dice, bonus: 0 };
}

/** 一次掷完整 6 维属性 */
export function rollFullAbilitySet(method: RollMethod, autoSort: boolean): StatRoll[] {
  const rolls = ABILITY_KEYS.map((_, index) => rollSingleStat(method, `slot-${index}`));
  if (autoSort) {
    rolls.sort((a, b) => b.total - a.total);
  }
  return rolls;
}

/** 构造标准数组对应的展示结构（便于对照） */
export function buildStandardArrayRolls(): StatRoll[] {
  return STANDARD_ARRAY.map((score, index) => ({
    id: `std-${index}`,
    total: score,
    modifier: getModifier(score),
    dice: [],
    bonus: 0,
  }));
}
