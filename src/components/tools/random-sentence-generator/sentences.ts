import { shuffle } from '@/utils/random';

/** 句库类型，对应文案 ui.sentences.<类型>（顺序即页面显示顺序） */
export const CATEGORIES = ['simple', 'medium', 'complex', 'story'] as const;
export type Category = (typeof CATEGORIES)[number];

export type Filter = 'all' | Category;

export type SentenceBank = Record<Category, string[]>;

export interface Sentence {
  /** 唯一标识，用于记录是否已经出过 */
  key: string;
  category: Category;
  text: string;
}

/** 按类型展开句子 */
export function buildPool(bank: SentenceBank, filter: Filter): Sentence[] {
  const categories = filter === 'all' ? CATEGORIES : CATEGORIES.filter((item) => item === filter);
  return categories.flatMap((category) =>
    bank[category].map((text, index): Sentence => ({ key: `${category}:${index}`, category, text }))
  );
}

export interface SentenceDraw {
  sentences: Sentence[];
  /** 已出过的句子（各类型共用，切换类型后也不会重复） */
  used: Set<string>;
  /** 本次抽取时句子已用完并重新洗牌 */
  reshuffled: boolean;
}

/**
 * 从没出过的句子里随机抽 count 句，不会抽到 kept 里保留的句子。
 * 剩余不足时先出完剩余的，再重新洗牌补足，并尽量避开正在显示的句子。
 */
export function drawSentences(
  pool: Sentence[],
  used: ReadonlySet<string>,
  count: number,
  kept: Sentence[],
  current: Sentence[]
): SentenceDraw {
  const keptKeys = new Set(kept.map(({ key }) => key));
  const available = pool.filter(({ key }) => !keptKeys.has(key));
  const nextUsed = new Set(Array.from(used));

  let sentences = shuffle(available.filter(({ key }) => !used.has(key))).slice(0, count);
  const reshuffled = sentences.length < count && available.length > sentences.length;
  if (reshuffled) {
    const currentKeys = new Set(current.map(({ key }) => key));
    const seen = shuffle(available.filter(({ key }) => used.has(key)));
    const refill = [
      ...seen.filter(({ key }) => !currentKeys.has(key)),
      ...seen.filter(({ key }) => currentKeys.has(key)),
    ];
    sentences = sentences.concat(refill.slice(0, count - sentences.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }
  [...kept, ...sentences].forEach(({ key }) => nextUsed.add(key));
  return { sentences, used: nextUsed, reshuffled };
}
