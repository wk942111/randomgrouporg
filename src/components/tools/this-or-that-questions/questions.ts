import { randomInt, shuffle } from '@/utils/random';

/** 6 大分类（顺序即页面显示与目录顺序） */
export const CATEGORIES = [
  'food',
  'travel',
  'popCulture',
  'workStudy',
  'everyday',
  'funny',
] as const;

export type Category = (typeof CATEGORIES)[number];

/** 分类筛选：全部混合或单个分类 */
export type CategoryFilter = 'all' | Category;

/** 批量生成数量选项 */
export const BATCH_COUNTS = [5, 10, 20] as const;
export type BatchCount = (typeof BATCH_COUNTS)[number];

/** 10 题快问快答（Lightning Round）题数 */
export const LIGHTNING_ROUND_SIZE = 10;

/** 一组二选一偏好项（来自文案 ui.questions.<分类>） */
export interface ThisOrThatPair {
  optionA: string;
  optionB: string;
}

/** 题库结构 */
export type QuestionBank = Record<Category, ThisOrThatPair[]>;

/** 带唯一 ID 和分类标记的题目对象 */
export interface QuestionItem extends ThisOrThatPair {
  id: string;
  category: Category;
  index: number;
}

export type ChoiceSide = 'a' | 'b';

export interface PickRecord {
  item: QuestionItem;
  side: ChoiceSide;
}

export function makeQuestionId(category: Category, index: number): string {
  return `${category}:${index}`;
}

/** 构建全部题目的 ID 索引，方便收藏夹等场景按 ID O(1) 查找 */
export function buildQuestionIndex(bank: QuestionBank): Map<string, QuestionItem> {
  const indexMap = new Map<string, QuestionItem>();
  for (const category of CATEGORIES) {
    const list = bank[category] ?? [];
    list.forEach((pair, index) => {
      const id = makeQuestionId(category, index);
      indexMap.set(id, { id, category, index, optionA: pair.optionA, optionB: pair.optionB });
    });
  }
  return indexMap;
}

/** 按分类筛选展开题目列表（未洗牌，供 SSR 与首次水合使用） */
export function buildQuestionPool(bank: QuestionBank, filter: CategoryFilter): QuestionItem[] {
  const categories = filter === 'all' ? CATEGORIES : [filter];
  return categories.flatMap((category) =>
    (bank[category] ?? []).map((pair, index) => ({
      id: makeQuestionId(category, index),
      category,
      index,
      optionA: pair.optionA,
      optionB: pair.optionB,
    }))
  );
}

/** 洗牌；若新牌堆第一题与上一题相同，则交换避免连续重复 */
export function shuffleDeck(pool: readonly QuestionItem[], previousId?: string): QuestionItem[] {
  const deck = shuffle(pool);
  if (deck.length > 1 && previousId && deck[0].id === previousId) {
    const swapIndex = 1 + randomInt(deck.length - 1);
    [deck[0], deck[swapIndex]] = [deck[swapIndex], deck[0]];
  }
  return deck;
}

export interface BatchDrawResult {
  items: QuestionItem[];
  used: Set<string>;
  reshuffled: boolean;
}

/**
 * 不重复批量抽取指定数量（5/10/20）：
 * 优先从未抽过的题池中抽取；不足时自动重置当前筛选池并补齐，避免同一批内重复。
 */
export function drawBatchQuestions(
  pool: readonly QuestionItem[],
  used: ReadonlySet<string>,
  count: number,
  previousIds: readonly string[] = []
): BatchDrawResult {
  if (pool.length === 0 || count <= 0) {
    return { items: [], used: new Set(used), reshuffled: false };
  }

  const targetCount = Math.min(count, pool.length);
  const poolIds = new Set(pool.map((item) => item.id));
  const nextUsed = new Set(used);

  const unused = pool.filter((item) => !nextUsed.has(item.id));
  let reshuffled = false;
  const chosen: QuestionItem[] = [];

  if (unused.length >= targetCount) {
    chosen.push(...shuffle(unused).slice(0, targetCount));
  } else {
    chosen.push(...shuffle(unused));
    const chosenIds = new Set(chosen.map((item) => item.id));
    // 清除当前筛选池的已用记录，重新洗牌补齐剩余数量
    poolIds.forEach((id) => nextUsed.delete(id));
    reshuffled = true;

    const remainingNeed = targetCount - chosen.length;
    const prevSet = new Set(previousIds);
    const candidates = pool.filter((item) => !chosenIds.has(item.id));
    const preferred = candidates.filter((item) => !prevSet.has(item.id));
    const fallback = candidates.filter((item) => prevSet.has(item.id));
    const refill = [...shuffle(preferred), ...shuffle(fallback)].slice(0, remainingNeed);
    chosen.push(...refill);
  }

  chosen.forEach((item) => nextUsed.add(item.id));
  return { items: chosen, used: nextUsed, reshuffled };
}

/** 批量或闪电轮中替换单道题目，尽量不与当前展示项重复 */
export function swapSingleQuestion(
  pool: readonly QuestionItem[],
  used: ReadonlySet<string>,
  currentItems: readonly QuestionItem[],
  replaceIndex: number
): BatchDrawResult {
  if (pool.length <= 1 || replaceIndex < 0 || replaceIndex >= currentItems.length) {
    return { items: [...currentItems], used: new Set(used), reshuffled: false };
  }

  const currentIds = new Set(currentItems.map((item) => item.id));
  const nextUsed = new Set(used);
  let reshuffled = false;

  let candidates = pool.filter((item) => !nextUsed.has(item.id) && !currentIds.has(item.id));
  if (candidates.length === 0) {
    pool.forEach((item) => nextUsed.delete(item.id));
    currentItems.forEach((item) => nextUsed.add(item.id));
    candidates = pool.filter((item) => !currentIds.has(item.id));
    reshuffled = true;
  }

  if (candidates.length === 0) {
    return { items: [...currentItems], used: nextUsed, reshuffled };
  }

  const replacement = candidates[randomInt(candidates.length)];
  const nextItems = [...currentItems];
  nextItems[replaceIndex] = replacement;
  nextUsed.add(replacement.id);
  return { items: nextItems, used: nextUsed, reshuffled };
}
