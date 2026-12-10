import { randomInt } from '@/utils/random';

/** 精选写作提示题材，对应文案 ui.prompts.<genre> */
export const GENRES = ['fantasy', 'mystery', 'slice', 'classroom', 'firstLine'] as const;
export type Genre = (typeof GENRES)[number];
export type GenreFilter = 'all' | Genre;
export const GENRE_FILTERS: readonly GenreFilter[] = ['all', ...GENRES];
export type PromptBank = Record<Genre, string[]>;

/** 故事要素混搭的三项组成，对应文案 ui.mix.<part> */
export const MIX_PARTS = ['protagonist', 'setting', 'conflict'] as const;
export type MixPart = (typeof MIX_PARTS)[number];
export type StoryMixBank = Record<MixPart, string[]>;

export interface PromptRef {
  group: Genre | MixPart;
  index: number;
}

export type StoryMix = Record<MixPart, PromptRef>;

export const MIN_BATCH = 1;
export const MAX_BATCH = 5;

export const refKey = ({ group, index }: PromptRef): string => `${group}:${index}`;

const refsOf = (group: PromptRef['group'], items: readonly string[]): PromptRef[] =>
  items.map((_, index) => ({ group, index }));

/** 按题材筛选生成待抽池 */
export const buildPromptPool = (bank: PromptBank, filter: GenreFilter): PromptRef[] =>
  (filter === 'all' ? GENRES : [filter]).flatMap((genre) => refsOf(genre, bank[genre]));

export interface BatchDraw {
  items: PromptRef[];
  used: Set<string>;
  reshuffled: boolean;
}

/**
 * 批量抽取 count 条不重复的写作提示；
 * 若当前筛选池未抽过的数量不足，则自动重新洗牌，并尽量避开上一批已显示的条目。
 */
export function drawPromptBatch(
  pool: readonly PromptRef[],
  used: ReadonlySet<string>,
  count: number,
  previous: readonly PromptRef[] = []
): BatchDraw {
  const safeCount = Math.min(Math.max(1, count), pool.length);
  const nextUsed = new Set(used);
  const picked: PromptRef[] = [];
  const pickedKeys = new Set<string>();
  const previousKeys = new Set(previous.map(refKey));
  let reshuffled = false;

  const pickOne = (candidates: PromptRef[]): PromptRef => {
    const item = candidates[randomInt(candidates.length)];
    picked.push(item);
    const key = refKey(item);
    pickedKeys.add(key);
    nextUsed.add(key);
    return item;
  };

  while (picked.length < safeCount) {
    let candidates = pool.filter((ref) => {
      const key = refKey(ref);
      return !nextUsed.has(key) && !pickedKeys.has(key);
    });

    if (candidates.length === 0) {
      reshuffled = true;
      pool.forEach((ref) => nextUsed.delete(refKey(ref)));
      // 重新洗牌后先避开本批已选和上一批刚显示的条目
      candidates = pool.filter((ref) => {
        const key = refKey(ref);
        return !pickedKeys.has(key) && !previousKeys.has(key);
      });
      if (candidates.length === 0) {
        candidates = pool.filter((ref) => !pickedKeys.has(refKey(ref)));
      }
      if (candidates.length === 0) break;
    }

    pickOne(candidates);
  }

  return { items: picked, used: nextUsed, reshuffled };
}

/** 重新抽取混搭中的指定要素，其余保持不变；首次调用时传入全部三项 */
export function drawStoryMix(
  bank: StoryMixBank,
  used: ReadonlySet<string>,
  current: StoryMix | null,
  parts: readonly MixPart[]
): { mix: StoryMix; used: Set<string> } {
  const mix = { ...current } as StoryMix;
  let nextUsed = new Set(used);

  parts.forEach((part) => {
    const pool = refsOf(part, bank[part]);
    const previous = current?.[part] ? [current[part]] : [];
    const draw = drawPromptBatch(pool, nextUsed, 1, previous);
    if (draw.items[0]) {
      mix[part] = draw.items[0];
    }
    nextUsed = draw.used;
  });

  return { mix, used: nextUsed };
}
