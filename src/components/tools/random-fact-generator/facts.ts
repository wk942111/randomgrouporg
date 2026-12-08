import { shuffle } from '@/utils/random';

/** 冷知识分类（顺序即页面上的显示顺序） */
export const CATEGORIES = ['animals', 'space', 'body', 'science', 'history', 'food'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;

/** 一条冷知识（来自文案 ui.facts.<分类>）：一句事实 + 一句说明 */
export interface FactText {
  fact: string;
  detail: string;
}

export type FactBank = Record<Category, FactText[]>;

export interface Fact extends FactText {
  /** `分类:下标`。各语言条目顺序一致，收藏只存 key，切换语言后仍然有效 */
  key: string;
  category: Category;
}

/** 按分类取出冷知识（顺序固定） */
export function buildPool(bank: FactBank, filter: CategoryFilter): Fact[] {
  const categories = filter === 'all' ? CATEGORIES : [filter];
  return categories.flatMap((category) =>
    bank[category].map((item, index) => ({ ...item, category, key: `${category}:${index}` }))
  );
}

export interface FactDraw {
  facts: Fact[];
  used: ReadonlySet<string>;
  /** 当前分类已全部看过、重新洗牌 */
  reshuffled: boolean;
}

/**
 * 随机抽 count 条，没看过的优先；剩余不够时重新洗牌补足，
 * 并尽量避开正在显示的 current。
 */
export function drawFacts(
  pool: readonly Fact[],
  used: ReadonlySet<string>,
  count: number,
  current: readonly Fact[]
): FactDraw {
  const nextUsed = new Set(used);
  let facts = shuffle(pool.filter(({ key }) => !used.has(key))).slice(0, count);
  const reshuffled = facts.length < count;
  if (reshuffled) {
    const avoid = new Set([...facts, ...current].map(({ key }) => key));
    const refill = shuffle(pool.filter(({ key }) => !avoid.has(key)));
    facts = facts.concat(refill.slice(0, count - facts.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }
  facts.forEach(({ key }) => nextUsed.add(key));
  return { facts, used: nextUsed, reshuffled };
}

/** 与总数 120 互质的步长：相邻两天的分类不同，120 天内不重复 */
const DAILY_STEP = 37;

/** 「今日冷知识」：只由本地日期决定，同一天打开看到的是同一条 */
export function getDailyFact(facts: readonly Fact[], date: Date): Fact {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  return facts[(day * DAILY_STEP) % facts.length];
}

const STORAGE_KEY = 'factGenerator.favorites';

/** 读取收藏的 key；已不存在的条目会被忽略 */
export function loadSavedKeys(facts: readonly Fact[]): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(facts.map(({ key }) => key));
    return Array.from(new Set(parsed)).filter((key) => valid.has(key));
  } catch {
    return [];
  }
}

export function storeSavedKeys(keys: readonly string[]): void {
  try {
    if (keys.length > 0) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 隐私模式等无法写入时忽略，收藏仅在本次访问中有效
  }
}
