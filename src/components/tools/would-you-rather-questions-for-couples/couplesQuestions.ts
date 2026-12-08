import { shuffle } from '@/utils/random';

/** 题目分类（顺序即页面上的显示顺序），对应文案 ui.questions.<分类> */
export const CATEGORIES = ['dateNight', 'romance', 'future', 'funny', 'deep'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;
export const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];

/** secret：两人各自秘密选择；guess：一人选、另一人猜；discuss：只看题聊天 */
export const MODES = ['secret', 'guess', 'discuss'] as const;
export type Mode = (typeof MODES)[number];

export type Choice = 'a' | 'b';

/** 两位玩家的编号 */
export type Player = 0 | 1;

export const otherPlayer = (player: Player): Player => (player === 0 ? 1 : 0);

export interface Question {
  a: string;
  b: string;
}

export type QuestionBank = Record<Category, Question[]>;

export interface QuestionRef {
  category: Category;
  index: number;
}

/** 一道答完的题：starter 先选，另一人后选（猜测模式下为猜的答案） */
export interface Answer {
  ref: QuestionRef;
  starter: Player;
  first: Choice;
  second: Choice;
}

export const isMatch = (answer: Answer): boolean => answer.first === answer.second;

export const refKey = ({ category, index }: QuestionRef): string => `${category}:${index}`;

/** 按分类展开成题目引用列表（未洗牌，顺序固定） */
export function buildPool(bank: QuestionBank, filter: CategoryFilter): QuestionRef[] {
  const categories = filter === 'all' ? CATEGORIES : [filter];
  return categories.flatMap((category) => bank[category].map((_, index) => ({ category, index })));
}

export interface DrawResult {
  ref: QuestionRef;
  /** 更新后的「已看过」题目 */
  seen: string[];
  /** 这一范围的题已看完，重新开始 */
  isRestarted: boolean;
}

/**
 * 从范围内抽一道没看过的题，全部看过后重新开始。
 * 重新开始后，本轮已出现的题（avoidKeys）排在最后，并按 avoidKeys 的顺序重用。
 */
export function drawQuestion(
  pool: QuestionRef[],
  seen: string[],
  avoidKeys: string[]
): DrawResult {
  const seenSet = new Set(seen);
  const unseen = pool.filter((ref) => !seenSet.has(refKey(ref)));
  const isRestarted = unseen.length === 0;

  const avoidRank = (ref: QuestionRef) => avoidKeys.indexOf(refKey(ref));
  const [ref] = shuffle(isRestarted ? pool : unseen).sort(
    (left, right) => avoidRank(left) - avoidRank(right)
  );

  const poolKeys = new Set(pool.map(refKey));
  const kept = isRestarted ? seen.filter((key) => !poolKeys.has(key)) : seen;
  return { ref, seen: [...kept, refKey(ref)], isRestarted };
}

// ---------- 本机保存（昵称与已看过的题） ----------

const STORAGE_KEY = 'wouldYouRatherCouples';

export interface SavedData {
  names: [string, string];
  seen: string[];
}

export const NAME_MAX_LENGTH = 20;

const toName = (value: unknown): string =>
  typeof value === 'string' ? value.slice(0, NAME_MAX_LENGTH) : '';

export function loadSaved(): SavedData {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SavedData>;
    const names = Array.isArray(data.names) ? data.names : [];
    return {
      names: [toName(names[0]), toName(names[1])],
      seen: Array.isArray(data.seen) ? data.seen.filter((key) => typeof key === 'string') : [],
    };
  } catch {
    return { names: ['', ''], seen: [] };
  }
}

export function saveData(data: SavedData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 存储不可用时忽略，本次访问内仍然有效
  }
}
