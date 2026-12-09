import { randomInt } from '@/utils/random';

/** 题目分类（顺序即页面上的显示顺序），对应文案 ui.questions.<分类> */
export const CATEGORIES = ['powers', 'food', 'awkward', 'animals', 'adult'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;
export const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];

export interface Question {
  a: string;
  b: string;
}

export type QuestionBank = Record<Category, Question[]>;

export interface QuestionRef {
  category: Category;
  index: number;
}

export const refKey = ({ category, index }: QuestionRef): string => `${category}:${index}`;

/** 按分类展开成题目引用列表（顺序固定） */
export function buildPool(bank: QuestionBank, filter: CategoryFilter): QuestionRef[] {
  const categories = filter === 'all' ? CATEGORIES : [filter];
  return categories.flatMap((category) => bank[category].map((_, index) => ({ category, index })));
}

export interface DrawResult {
  ref: QuestionRef;
  /** 更新后的「已出现」题目 */
  seen: string[];
  /** 这一范围的题已全部出现过，重新开始 */
  isRestarted: boolean;
}

/** 从范围内抽一道没出现过的题，不与当前题重复；全部出现过后重新开始 */
export function drawQuestion(
  pool: QuestionRef[],
  seen: string[],
  currentKey?: string
): DrawResult {
  const seenSet = new Set(seen);
  const unseen = pool.filter((ref) => !seenSet.has(refKey(ref)));
  const isRestarted = unseen.length === 0;
  const candidates = (isRestarted ? pool : unseen).filter((ref) => refKey(ref) !== currentKey);
  const ref = candidates[randomInt(candidates.length)];

  const poolKeys = new Set(pool.map(refKey));
  const kept = isRestarted ? seen.filter((key) => !poolKeys.has(key)) : seen;
  return { ref, seen: [...kept, refKey(ref)], isRestarted };
}

// 这些语言的「{a} 或 {b}」句式里没有逗号；选项 A 自带逗号时，连词前补一个，读起来才不含混
const COMMA_LOCALES = ['en', 'pt', 'es', 'de', 'fr', 'nl', 'pl', 'it', 'sv', 'vi'];

/** 把选项填进整句前的处理 */
export function toSentenceArgs({ a, b }: Question, locale: string): { a: string; b: string } {
  if (COMMA_LOCALES.includes(locale) && a.includes(',')) return { a: `${a},`, b };
  if (locale === 'ar' && a.includes('،')) return { a: `${a}،`, b };
  return { a, b };
}

// ---------- 好笑程度与排行 ----------

/** 1 微笑，2 大笑，3 笑出眼泪 */
export const LEVELS = [1, 2, 3] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_EMOJI: Record<Level, string> = { 1: '🙂', 2: '😄', 3: '🤣' };

/** 一道评过的题；数组按评分的先后排列 */
export interface Rating {
  key: string;
  level: Level;
}

export const BOARD_SIZE = 5;

/** 最好笑的几道：先比好笑程度，相同时后评的在前，这样新题总有机会上榜 */
export function topRatings(ratings: Rating[]): Rating[] {
  return [...ratings]
    .reverse()
    .sort((left, right) => right.level - left.level)
    .slice(0, BOARD_SIZE);
}

// ---------- 本机保存（本局评分与已出现的题） ----------

const STORAGE_KEY = 'wouldYouRatherFunny';

export interface SavedGame {
  seen: string[];
  ratings: Rating[];
}

/** 读取上次的进度；只保留题库里仍存在的题 */
export function loadGame(validKeys: Set<string>): SavedGame {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SavedGame>;
    const seen = Array.isArray(data.seen) ? data.seen : [];
    const ratings = Array.isArray(data.ratings) ? data.ratings : [];
    return {
      seen: seen.filter((key) => validKeys.has(key)),
      ratings: ratings.filter(
        (item) => validKeys.has(item?.key) && LEVELS.includes(item?.level)
      ),
    };
  } catch {
    return { seen: [], ratings: [] };
  }
}

export function saveGame(game: SavedGame): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
  } catch {
    // 存储不可用时忽略，本次访问内仍然有效
  }
}
