import { rollDice, rollDie, type RollMode } from '../dice-roller/diceUtils';

export type CheckKind = 'attack' | 'check';
export const CHECK_KINDS: CheckKind[] = ['attack', 'check'];

export interface CheckConfig {
  kind: CheckKind;
  mode: RollMode;
  modifier: number;
  /** 目标 AC 或 DC，null 表示未填写 */
  target: number | null;
}

export type CheckOutcome = 'criticalHit' | 'automaticMiss' | 'hit' | 'miss' | 'success' | 'failure';

export interface CheckRoll extends CheckConfig {
  /** 普通检定 1 颗，优势/劣势 2 颗 */
  rolls: number[];
  keptIndex: number;
  /** 采用的那颗 d20 的点数 */
  natural: number;
  total: number;
  /** 没有目标值且无法自动判定时为 null */
  outcome: CheckOutcome | null;
}

/**
 * 5e 判定：攻击检定自然 20 必中且暴击、自然 1 必失；
 * 属性检定和豁免只比较总数与 DC，自然 20 / 1 不会自动成败。
 */
export function judgeCheck(
  kind: CheckKind,
  natural: number,
  total: number,
  target: number | null
): CheckOutcome | null {
  if (kind === 'attack') {
    if (natural === 20) return 'criticalHit';
    if (natural === 1) return 'automaticMiss';
    if (target === null) return null;
    return total >= target ? 'hit' : 'miss';
  }
  if (target === null) return null;
  return total >= target ? 'success' : 'failure';
}

export function rollCheck(config: CheckConfig): CheckRoll {
  const { kind, mode, modifier, target } = config;
  const roll = rollDice({ sides: '20', count: 1, modifier, mode }, 0);
  return {
    ...config,
    rolls: roll.rolls,
    keptIndex: roll.keptIndex ?? 0,
    natural: roll.sum,
    total: roll.total,
    outcome: judgeCheck(kind, roll.sum, roll.total, target),
  };
}

export interface AbilityScore {
  rolls: number[];
  droppedIndex: number;
  score: number;
  modifier: number;
}

export const ABILITY_COUNT = 6;

/** 属性值对应的修正值 */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** 掷 4d6，去掉最低的一颗 */
function rollAbilityScore(): AbilityScore {
  const rolls = Array.from({ length: 4 }, () => rollDie(6));
  const droppedIndex = rolls.indexOf(Math.min(...rolls));
  const score = rolls.reduce((sum, value, index) => (index === droppedIndex ? sum : sum + value), 0);
  return { rolls, droppedIndex, score, modifier: abilityModifier(score) };
}

export function rollAbilityScores(): AbilityScore[] {
  return Array.from({ length: ABILITY_COUNT }, rollAbilityScore);
}

/** 始终带符号的修正值，如 +2、+0、-1 */
export function signed(value: number): string {
  return value < 0 ? String(value) : `+${value}`;
}
