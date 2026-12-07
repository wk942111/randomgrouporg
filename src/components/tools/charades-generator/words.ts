import { randomInt } from '@/utils/random';

/** 词语分类（顺序即页面上的显示顺序） */
export const CATEGORIES = [
  'actions',
  'animals',
  'jobs',
  'objects',
  'sports',
  'feelings',
  'kids',
  'holiday',
] as const;

export type Category = (typeof CATEGORIES)[number];

/** 词库（来自文案 ui.words.<分类>） */
export type WordBank = Record<Category, string[]>;

/** 一张词语卡：所在分类和在该分类数组中的下标 */
export interface WordCard {
  category: Category;
  index: number;
}

export function cardKey(card: WordCard): string {
  return `${card.category}:${card.index}`;
}

/** 把选中的分类展开成词语卡列表 */
export function buildPool(bank: WordBank, selected: readonly Category[]): WordCard[] {
  return CATEGORIES.filter((category) => selected.includes(category)).flatMap((category) =>
    (bank[category] ?? []).map((_, index) => ({ category, index }))
  );
}

export interface DrawResult {
  card: WordCard;
  used: ReadonlySet<string>;
  /** 词语用完、已重新洗牌 */
  reshuffled: boolean;
}

/**
 * 从尚未出现过的词语中随机发一张（等价于从洗好的牌堆顶取牌，
 * 这样中途更换分类时，已经出现过的词也不会再次出现）。
 * 全部用完后重新洗牌，并避免和上一张连续重复。
 */
export function drawCard(
  pool: readonly WordCard[],
  used: ReadonlySet<string>,
  previous: WordCard | null
): DrawResult | null {
  if (pool.length === 0) return null;

  let candidates = pool.filter((card) => !used.has(cardKey(card)));
  const nextUsed = new Set(used);
  const reshuffled = candidates.length === 0;
  if (reshuffled) {
    pool.forEach((card) => nextUsed.delete(cardKey(card)));
    const previousKey = previous ? cardKey(previous) : null;
    candidates = pool.filter((card) => cardKey(card) !== previousKey);
    if (candidates.length === 0) candidates = [...pool];
  }

  const card = candidates[randomInt(candidates.length)];
  nextUsed.add(cardKey(card));
  return { card, used: nextUsed, reshuffled };
}

// 中日韩文字的宽度约为拉丁字母的 1.8 倍
const WIDE_CHAR = /[぀-ヿ㐀-鿿가-힯]/;

/** 按最长的一段文字计算字号，保证长词在手机上也不会撑破页面 */
export function wordFontSize(text: string, isFullscreen: boolean): string {
  const longest = Math.max(
    1,
    ...text
      .split(/[\s-]+/)
      .map((part) =>
        Array.from(part).reduce((sum, char) => sum + (WIDE_CHAR.test(char) ? 1.8 : 1), 0)
      )
  );
  return isFullscreen
    ? `min(12vw, 14vh, ${(130 / longest).toFixed(1)}vw)`
    : `max(1.25rem, min(3.75rem, 11vw, ${(110 / longest).toFixed(1)}vw, ${Math.round(800 / longest)}px))`;
}
