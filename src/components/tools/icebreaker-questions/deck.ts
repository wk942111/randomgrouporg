import { csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';

/** 破冰场景分类，对应文案 ui.questions.<分类>（顺序即页面显示顺序） */
export const CATEGORIES = ['work', 'classroom', 'quick', 'creative', 'remote'] as const;
export type Category = (typeof CATEGORIES)[number];

/** 筛选条件：全部或单个场景 */
export type Filter = 'all' | Category;

export type QuestionBank = Record<Category, string[]>;

export interface IcebreakerItem {
  /** 唯一标识，格式为 "<分类>:<下标>"，用于去重和收藏 */
  key: string;
  category: Category;
  text: string;
}

export interface DrawResult {
  items: IcebreakerItem[];
  /** 已抽过的题目 key（各分类共享，切换分类也不会重复） */
  used: Set<string>;
  /** 本次抽题时当前场景题库已用完并重新洗牌 */
  reshuffled: boolean;
}

/** 按筛选条件展开破冰题库 */
export function buildPool(bank: QuestionBank, filter: Filter): IcebreakerItem[] {
  const categories = filter === 'all' ? CATEGORIES : CATEGORIES.filter((item) => item === filter);
  return categories.flatMap((category) =>
    (bank[category] ?? []).map((text, index): IcebreakerItem => ({
      key: `${category}:${index}`,
      category,
      text,
    }))
  );
}

/** 根据 key 查找题目，用于还原本地收藏列表 */
export function resolveIcebreakerKey(bank: QuestionBank, key: string): IcebreakerItem | null {
  const separator = key.indexOf(':');
  if (separator < 0) return null;
  const category = key.slice(0, separator) as Category;
  const index = Number(key.slice(separator + 1));
  if (!CATEGORIES.includes(category) || !Number.isInteger(index) || index < 0) return null;
  const text = bank[category]?.[index];
  if (!text) return null;
  return { key, category, text };
}

/**
 * 从未抽过的题目中随机抽取 count 道；剩余不足时先出完未抽题，
 * 再重新洗牌补足，并尽量避开当前屏幕上正在显示的题目。
 */
export function drawIcebreakers(
  pool: IcebreakerItem[],
  used: ReadonlySet<string>,
  count: number,
  current: IcebreakerItem[]
): DrawResult {
  if (pool.length === 0 || count <= 0) {
    return { items: [], used: new Set(Array.from(used)), reshuffled: false };
  }

  const fresh = shuffle(pool.filter(({ key }) => !used.has(key)));
  const nextUsed = new Set(Array.from(used));

  let items = fresh.slice(0, count);
  const reshuffled = items.length < count && pool.length > items.length;
  if (reshuffled) {
    const currentKeys = new Set(current.map(({ key }) => key));
    const seen = shuffle(pool.filter(({ key }) => used.has(key)));
    const refill = [
      ...seen.filter(({ key }) => !currentKeys.has(key)),
      ...seen.filter(({ key }) => currentKeys.has(key)),
    ];
    items = items.concat(refill.slice(0, count - items.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }

  items.forEach(({ key }) => nextUsed.add(key));
  return { items, used: nextUsed, reshuffled };
}

/** 格式化为纯文本（方便直接粘贴进会议议程或幻灯片） */
export function formatIcebreakersText(items: IcebreakerItem[]): string {
  if (items.length === 1) return items[0].text;
  return items.map((item, index) => `${index + 1}. ${item.text}`).join('\n');
}

/** 格式化为 CSV（含序号、场景、预计耗时与问题） */
export function formatIcebreakersCsv(
  items: IcebreakerItem[],
  headers: { number: string; category: string; duration: string; question: string },
  categoryLabel: (category: Category) => string,
  durationLabel: (category: Category) => string
): string {
  const rows = [
    [headers.number, headers.category, headers.duration, headers.question].map(csvCell).join(','),
    ...items.map((item, index) =>
      [
        String(index + 1),
        categoryLabel(item.category),
        durationLabel(item.category),
        item.text,
      ]
        .map(csvCell)
        .join(',')
    ),
  ];
  return rows.join('\n');
}

/** 安全读取本地收藏的破冰题 key 列表 */
export function readFavoriteKeys(storageKey: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

/** 安全写入本地收藏的破冰题 key 列表 */
export function writeFavoriteKeys(storageKey: string, keys: string[]): void {
  try {
    if (keys.length > 0) window.localStorage.setItem(storageKey, JSON.stringify(keys));
    else window.localStorage.removeItem(storageKey);
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}
