import { shuffle } from '@/utils/random';

/** 5 大辩题主题分类，对应文案 ui.topics.<分类> */
export const DEBATE_CATEGORIES = [
  'education',
  'technology',
  'society',
  'environment',
  'fun',
] as const;

export type DebateCategory = (typeof DEBATE_CATEGORIES)[number];
export type CategoryFilter = DebateCategory | 'all';

/** 难度分级 */
export const DEBATE_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export type DebateLevel = (typeof DEBATE_LEVELS)[number];
export type LevelFilter = DebateLevel | 'all';

/** 支持的单题与批量抽取数量 */
export const DRAW_COUNTS = [1, 3, 5, 10] as const;
export type DrawCount = (typeof DRAW_COUNTS)[number];

export interface DebateEntry {
  topic: string;
  level: DebateLevel;
  /** 正方核心切入点 */
  pro: string;
  /** 反方核心切入点 */
  con: string;
}

export type DebateBank = Record<DebateCategory, DebateEntry[]>;

export interface DebateItem extends DebateEntry {
  /** 唯一标识：`<category>:<index>` */
  id: string;
  category: DebateCategory;
}

export interface DebateDrawResult {
  items: DebateItem[];
  /** 已抽过的辩题 ID（切换筛选时保留记录，避免短期内重复） */
  used: Set<string>;
  /** 本次抽取时当前筛选池已抽完并重新洗牌 */
  reshuffled: boolean;
}

/** 按主题分类和难度展开可选辩题池 */
export function buildDebatePool(
  bank: DebateBank,
  category: CategoryFilter,
  level: LevelFilter
): DebateItem[] {
  return DEBATE_CATEGORIES.filter((item) => category === 'all' || item === category).flatMap(
    (itemCategory) =>
      (bank[itemCategory] ?? [])
        .map(
          (entry, index): DebateItem => ({
            ...entry,
            id: `${itemCategory}:${index}`,
            category: itemCategory,
          })
        )
        .filter((item) => level === 'all' || item.level === level)
  );
}

/** 根据 ID 列表从题库中还原辩题（切换语言时保持收藏夹文案同步本地化） */
export function buildDebateIndex(bank: DebateBank): Map<string, DebateItem> {
  const map = new Map<string, DebateItem>();
  for (const item of buildDebatePool(bank, 'all', 'all')) {
    map.set(item.id, item);
  }
  return map;
}

/**
 * 从当前筛选池中无重复随机抽取最多 count 条辩题。
 * 未抽余量不足时，先取完剩余项，再清空该池已用记录并重新洗牌补足（尽量避开当前展示项）。
 */
export function drawDebates(
  pool: DebateItem[],
  used: ReadonlySet<string>,
  count: number,
  current: readonly DebateItem[]
): DebateDrawResult {
  if (pool.length === 0) {
    return { items: [], used: new Set(Array.from(used)), reshuffled: false };
  }

  const targetCount = Math.min(count, pool.length);
  const nextUsed = new Set(Array.from(used));
  let items = shuffle(pool.filter(({ id }) => !used.has(id))).slice(0, targetCount);
  const reshuffled = items.length < targetCount;

  if (reshuffled) {
    const pickedIds = new Set(items.map(({ id }) => id));
    const currentIds = new Set(current.map(({ id }) => id));
    const seen = shuffle(pool.filter(({ id }) => used.has(id) && !pickedIds.has(id)));
    const refill = [
      ...seen.filter(({ id }) => !currentIds.has(id)),
      ...seen.filter(({ id }) => currentIds.has(id)),
    ];
    items = items.concat(refill.slice(0, targetCount - items.length));
    pool.forEach(({ id }) => nextUsed.delete(id));
  }

  items.forEach(({ id }) => nextUsed.add(id));
  return { items, used: nextUsed, reshuffled };
}

/** 在批量视图中仅替换某一条辩题，尽量避免与当前列表重复 */
export function swapSingleDebate(
  pool: DebateItem[],
  used: ReadonlySet<string>,
  current: readonly DebateItem[],
  replaceIndex: number
): DebateDrawResult {
  const visibleIds = new Set(current.map(({ id }) => id));
  const candidates = pool.filter(({ id }) => !visibleIds.has(id));
  if (candidates.length === 0) {
    return { items: [...current], used: new Set(Array.from(used)), reshuffled: false };
  }

  const nextUsed = new Set(Array.from(used));
  const unseen = shuffle(candidates.filter(({ id }) => !used.has(id)));
  let replacement: DebateItem;
  let reshuffled = false;

  if (unseen.length > 0) {
    replacement = unseen[0];
  } else {
    reshuffled = true;
    pool.forEach(({ id }) => nextUsed.delete(id));
    current.forEach(({ id }, idx) => {
      if (idx !== replaceIndex) nextUsed.add(id);
    });
    replacement = shuffle(candidates)[0];
  }

  nextUsed.add(replacement.id);
  const items = current.map((item, idx) => (idx === replaceIndex ? replacement : item));
  return { items, used: nextUsed, reshuffled };
}
