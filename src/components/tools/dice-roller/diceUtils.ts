import { randomInt } from '@/utils/random';

export const DICE_SIDES = ['4', '6', '8', '10', '12', '20', '100'] as const;
export type DiceSides = (typeof DICE_SIDES)[number];

export type RollMode = 'normal' | 'advantage' | 'disadvantage';
export const ROLL_MODES: RollMode[] = ['normal', 'advantage', 'disadvantage'];

export const MIN_DICE = 1;
export const MAX_DICE = 12;
export const MIN_MODIFIER = -50;
export const MAX_MODIFIER = 50;

/** 快捷预设：骰子数量 + 面数 */
export const PRESETS: { count: number; sides: DiceSides }[] = [
  { count: 1, sides: '6' },
  { count: 2, sides: '6' },
  { count: 3, sides: '6' },
  { count: 4, sides: '6' },
  { count: 1, sides: '20' },
  { count: 2, sides: '20' },
  { count: 1, sides: '4' },
  { count: 1, sides: '8' },
  { count: 1, sides: '10' },
  { count: 1, sides: '12' },
  { count: 1, sides: '100' },
];

export interface RollConfig {
  sides: DiceSides;
  count: number;
  modifier: number;
  mode: RollMode;
}

export interface RollResult extends RollConfig {
  id: number;
  /** 每颗骰子的点数；优势/劣势时为两次 d20 的结果 */
  rolls: number[];
  /** 优势/劣势时保留的那一次的下标，普通模式为 null */
  keptIndex: number | null;
  /** 骰子点数合计（优势/劣势时为保留的那一次） */
  sum: number;
  /** 加上修正值后的总数 */
  total: number;
}

/** 只有单颗 d20 才能使用优势/劣势 */
export function effectiveMode(sides: DiceSides, count: number, mode: RollMode): RollMode {
  return sides === '20' && count === 1 ? mode : 'normal';
}

/** 掷一颗 n 面骰，返回 1..n */
export function rollDie(sides: number): number {
  return randomInt(sides) + 1;
}

/** 按配置掷骰并计算结果 */
export function rollDice(config: RollConfig, id: number): RollResult {
  const sides = Number(config.sides);
  const mode = effectiveMode(config.sides, config.count, config.mode);

  if (mode !== 'normal') {
    const rolls = [rollDie(20), rollDie(20)];
    const keepHigher = mode === 'advantage';
    const keptIndex = (keepHigher ? rolls[0] >= rolls[1] : rolls[0] <= rolls[1]) ? 0 : 1;
    const sum = rolls[keptIndex];
    return { ...config, mode, id, rolls, keptIndex, sum, total: sum + config.modifier };
  }

  const rolls = Array.from({ length: config.count }, () => rollDie(sides));
  const sum = rolls.reduce((acc, value) => acc + value, 0);
  return { ...config, mode, id, rolls, keptIndex: null, sum, total: sum + config.modifier };
}

/** 修正值文本，如 +3、-2；0 返回空字符串 */
export function formatModifier(modifier: number): string {
  if (modifier === 0) return '';
  return modifier > 0 ? `+${modifier}` : `${modifier}`;
}

/** 骰子记法，如 2d6+3 */
export function notation(count: number, sides: DiceSides, modifier: number): string {
  return `${count}d${sides}${formatModifier(modifier)}`;
}
