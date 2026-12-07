import type { AbilityScore, CheckRoll } from './d20Rules';
import type { FormulaRoll } from './diceFormula';

export type RollerTab = 'pool' | 'check' | 'scores';
export const ROLLER_TABS: RollerTab[] = ['pool', 'check', 'scores'];

export interface PoolOutcome {
  tab: 'pool';
  roll: FormulaRoll;
  isCritical: boolean;
  /** 来自已保存的掷骰时的名称 */
  name: string | null;
}

export interface CheckOutcomeResult {
  tab: 'check';
  roll: CheckRoll;
}

export interface ScoresOutcome {
  tab: 'scores';
  scores: AbilityScore[];
}

export type Outcome = PoolOutcome | CheckOutcomeResult | ScoresOutcome;

/** 一次掷骰的文本形式，用于历史记录和复制 */
export interface OutcomeText {
  title: string;
  detail: string;
  total: number;
}
