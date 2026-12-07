import { parseFormula } from './diceFormula';

export const MAX_SAVED_ROLLS = 12;
export const MAX_ROLL_NAME_LENGTH = 30;
const STORAGE_KEY = 'dndDiceRoller.saved';

export interface SavedRoll {
  /** 同时作为唯一标识，同名保存会覆盖 */
  name: string;
  formula: string;
}

function isSavedRoll(value: unknown): value is SavedRoll {
  if (typeof value !== 'object' || value === null) return false;
  const { name, formula } = value as Record<string, unknown>;
  return typeof name === 'string' && typeof formula === 'string' && parseFormula(formula).ok;
}

export function loadSavedRolls(): SavedRoll[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isSavedRoll).slice(0, MAX_SAVED_ROLLS) : [];
  } catch {
    return [];
  }
}

export function storeSavedRolls(rolls: SavedRoll[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rolls));
  } catch {
    // 隐私模式或存储已满时忽略，保存仅在本次访问中有效
  }
}
