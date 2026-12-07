import { randomInt, shuffle } from '@/utils/random';

/** 题目分类（顺序即页面上的显示顺序） */
export const CATEGORIES = ['science', 'geography', 'history', 'animals', 'sports', 'arts'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type DifficultyFilter = 'all' | Difficulty;

/** 一道四选一题（来自文案 ui.questions.<分类>），options[0] 固定为正确答案 */
export interface TriviaQuestion {
  question: string;
  options: string[];
  fact: string;
}

export type TriviaBank = Record<Category, TriviaQuestion[]>;

/** 题目引用：所在分类和在该分类数组中的下标 */
export interface QuestionRef {
  category: Category;
  index: number;
}

/**
 * 每道题的难度，按分类和下标对应（e 简单 / m 中等 / h 困难）。
 * 各语言的题目顺序一致，因此共用这份数据；调整题目顺序时要同步修改。
 */
const DIFFICULTY_CODES: Record<Category, string> = {
  science: 'eeeeeeeemmmmmmmhhhhh',
  geography: 'eeeeeeeemmmmmmmhhhhh',
  history: 'eeeeeeeemmmmmmmhhhhh',
  animals: 'eeeeeeeemmmmmmmhhhhh',
  sports: 'eeeeeeeemmmmmmmhhhhh',
  arts: 'eeeeeeeemmmmmmmhhhhh',
};

const CODE_TO_DIFFICULTY: Record<string, Difficulty> = { e: 'easy', m: 'medium', h: 'hard' };

export function getDifficulty({ category, index }: QuestionRef): Difficulty {
  return CODE_TO_DIFFICULTY[DIFFICULTY_CODES[category].charAt(index)] ?? 'medium';
}

export function refKey({ category, index }: QuestionRef): string {
  return `${category}:${index}`;
}

/** 按分类和难度筛选出题目引用列表（顺序固定） */
export function buildPool(
  bank: TriviaBank,
  category: CategoryFilter,
  difficulty: DifficultyFilter
): QuestionRef[] {
  const categories = category === 'all' ? CATEGORIES : [category];
  return categories
    .flatMap((item) => (bank[item] ?? []).map((_, index) => ({ category: item, index })))
    .filter((ref) => difficulty === 'all' || getDifficulty(ref) === difficulty);
}

/** 当前这道题：题目引用 + 选项的显示顺序（值为 options 下标，0 是正确答案） */
export interface Round {
  ref: QuestionRef;
  order: number[];
}

export interface DrawResult {
  round: Round;
  used: ReadonlySet<string>;
  /** 符合条件的题目已全部出过、重新洗牌 */
  reshuffled: boolean;
}

/**
 * 从还没出过的题目中随机抽一道（中途更换分类或难度时，出过的题也不会再出现）。
 * 符合条件的题目用完后重新洗牌，并避免与上一题连续重复。
 */
export function drawQuestion(
  pool: readonly QuestionRef[],
  used: ReadonlySet<string>,
  previousKey?: string
): DrawResult | null {
  if (pool.length === 0) return null;

  const nextUsed = new Set(used);
  let candidates = pool.filter((ref) => !nextUsed.has(refKey(ref)));
  const reshuffled = candidates.length === 0;
  if (reshuffled) {
    pool.forEach((ref) => nextUsed.delete(refKey(ref)));
    candidates = [...pool];
  }
  if (candidates.length > 1) {
    candidates = candidates.filter((ref) => refKey(ref) !== previousKey);
  }

  const ref = candidates[randomInt(candidates.length)];
  nextUsed.add(refKey(ref));
  return { round: { ref, order: shuffle([0, 1, 2, 3]) }, used: nextUsed, reshuffled };
}
