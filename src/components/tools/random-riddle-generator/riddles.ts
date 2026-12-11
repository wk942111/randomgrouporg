import { csvCell } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';

/** 谜语分类（顺序即页面显示顺序） */
export const CATEGORIES = ['classic', 'logic', 'nature', 'short'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;

/** 难度等级 */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type DifficultyFilter = 'all' | Difficulty;

/** 文案中的单条谜语结构（位于 ui.riddles.<category>） */
export interface RiddleEntry {
  riddle: string;
  hint: string;
  answer: string;
}

export type RiddleBank = Record<Category, RiddleEntry[]>;

/** 带元信息的完整谜语对象 */
export interface RiddleItem extends RiddleEntry {
  key: string;
  category: Category;
  index: number;
  difficulty: Difficulty;
}

/**
 * 每条谜语的难度映射（e 简单 / m 中等 / h 困难）。
 * 17 种语言的谜语顺序完全一致：每类 15 条，前 5 条简单、中 5 条中等、后 5 条困难。
 */
const DIFFICULTY_CODES: Record<Category, string> = {
  classic: 'eeeeemmmmmhhhhh',
  logic: 'eeeeemmmmmhhhhh',
  nature: 'eeeeemmmmmhhhhh',
  short: 'eeeeemmmmmhhhhh',
};

const CODE_TO_DIFFICULTY: Record<string, Difficulty> = {
  e: 'easy',
  m: 'medium',
  h: 'hard',
};

export function getDifficulty(category: Category, index: number): Difficulty {
  return CODE_TO_DIFFICULTY[DIFFICULTY_CODES[category].charAt(index)] ?? 'medium';
}

export function riddleKey(category: Category, index: number): string {
  return `${category}:${index}`;
}

/** 按分类与难度构建谜语池（顺序固定，便于服务端与筛选统计保持稳定） */
export function buildPool(
  bank: RiddleBank,
  category: CategoryFilter,
  difficulty: DifficultyFilter
): RiddleItem[] {
  const categories = category === 'all' ? CATEGORIES : [category];
  return categories
    .flatMap((cat) =>
      (bank[cat] ?? []).map((entry, index) => ({
        ...entry,
        key: riddleKey(cat, index),
        category: cat,
        index,
        difficulty: getDifficulty(cat, index),
      }))
    )
    .filter((item) => difficulty === 'all' || item.difficulty === difficulty);
}

/** 通过持久化 key 解析为当前语言下的谜语 */
export function resolveRiddleKey(bank: RiddleBank, key: string): RiddleItem | null {
  const separator = key.indexOf(':');
  if (separator <= 0) return null;
  const category = key.slice(0, separator) as Category;
  const index = Number.parseInt(key.slice(separator + 1), 10);
  if (!CATEGORIES.includes(category) || Number.isNaN(index) || index < 0) return null;
  const entry = bank[category]?.[index];
  if (!entry) return null;
  return {
    ...entry,
    key,
    category,
    index,
    difficulty: getDifficulty(category, index),
  };
}

export interface DrawRiddlesResult {
  items: RiddleItem[];
  used: Set<string>;
  /** 本次抽取过程中是否触发了重新洗牌 */
  reshuffled: boolean;
}

/**
 * 不重复抽取指定数量的谜语：
 * - 优先从当前筛选池中尚未抽出的题里随机取；
 * - 未抽出的题不足时自动清空当前池的已用记录并重新洗牌，尽量避免与当前正在展示的题连续重复。
 */
export function drawRiddles(
  pool: readonly RiddleItem[],
  used: ReadonlySet<string>,
  count: number,
  currentItems: readonly RiddleItem[] = []
): DrawRiddlesResult {
  if (pool.length === 0 || count <= 0) {
    return { items: [], used: new Set(used), reshuffled: false };
  }

  const target = Math.min(count, pool.length);
  const nextUsed = new Set(used);
  const picked: RiddleItem[] = [];
  const pickedKeys = new Set<string>();
  const currentKeys = new Set(currentItems.map((item) => item.key));
  let reshuffled = false;

  const takeFrom = (candidates: readonly RiddleItem[], needed: number) => {
    const shuffled = shuffle(candidates);
    for (const item of shuffled) {
      if (picked.length >= needed) break;
      if (pickedKeys.has(item.key)) continue;
      picked.push(item);
      pickedKeys.add(item.key);
      nextUsed.add(item.key);
    }
  };

  const unused = pool.filter((item) => !nextUsed.has(item.key));
  takeFrom(unused, target);

  if (picked.length < target) {
    reshuffled = true;
    pool.forEach((item) => nextUsed.delete(item.key));
    picked.forEach((item) => nextUsed.add(item.key));

    const preferred = pool.filter((item) => !pickedKeys.has(item.key) && !currentKeys.has(item.key));
    takeFrom(preferred, target);

    if (picked.length < target) {
      const fallback = pool.filter((item) => !pickedKeys.has(item.key));
      takeFrom(fallback, target);
    }
  }

  return { items: picked, used: nextUsed, reshuffled };
}

/** 单题替换：从池里抽一条不在当前列表中的新谜语 */
export function drawReplacement(
  pool: readonly RiddleItem[],
  used: ReadonlySet<string>,
  shownKeys: ReadonlySet<string>
): { item: RiddleItem | null; used: Set<string>; reshuffled: boolean } {
  const candidates = pool.filter((item) => !shownKeys.has(item.key));
  if (candidates.length === 0) {
    return { item: null, used: new Set(used), reshuffled: false };
  }
  const nextUsed = new Set(used);
  let unused = candidates.filter((item) => !nextUsed.has(item.key));
  let reshuffled = false;
  if (unused.length === 0) {
    reshuffled = true;
    candidates.forEach((item) => nextUsed.delete(item.key));
    unused = candidates;
  }
  const item = unused[randomInt(unused.length)];
  nextUsed.add(item.key);
  return { item, used: nextUsed, reshuffled };
}

/** 从 localStorage 读取收藏 key 列表（容错隔离） */
export function readFavoriteKeys(storageKey: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string');
  } catch {
    return [];
  }
}

/** 将收藏 key 列表写入 localStorage（容错隔离） */
export function writeFavoriteKeys(storageKey: string, keys: readonly string[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(keys));
  } catch {
    // 隐私模式或存储受限时静默降级
  }
}

export interface TextExportLabels {
  hintPrefix: string;
  answerPrefix: string;
  categoryLabel: (category: Category) => string;
  difficultyLabel: (difficulty: Difficulty) => string;
}

/** 格式化为纯文本（支持仅题目或含提示与答案） */
export function formatRiddlesText(
  items: readonly RiddleItem[],
  includeAnswers: boolean,
  labels: TextExportLabels
): string {
  return items
    .map((item, idx) => {
      const header = `${idx + 1}. [${labels.categoryLabel(item.category)} · ${labels.difficultyLabel(
        item.difficulty
      )}] ${item.riddle}`;
      if (!includeAnswers) return header;
      return `${header}\n   ${labels.hintPrefix} ${item.hint}\n   ${labels.answerPrefix} ${item.answer}`;
    })
    .join('\n\n');
}

export interface CsvExportHeaders {
  number: string;
  category: string;
  difficulty: string;
  riddle: string;
  hint: string;
  answer: string;
}

/** 格式化为 CSV（支持仅题目或含提示与答案） */
export function formatRiddlesCsv(
  items: readonly RiddleItem[],
  includeAnswers: boolean,
  headers: CsvExportHeaders,
  categoryLabel: (category: Category) => string,
  difficultyLabel: (difficulty: Difficulty) => string
): string {
  const headerRow = includeAnswers
    ? [
        headers.number,
        headers.category,
        headers.difficulty,
        headers.riddle,
        headers.hint,
        headers.answer,
      ]
    : [headers.number, headers.category, headers.difficulty, headers.riddle];

  const rows = items.map((item, idx) => {
    const base = [
      String(idx + 1),
      categoryLabel(item.category),
      difficultyLabel(item.difficulty),
      item.riddle,
    ];
    return includeAnswers ? [...base, item.hint, item.answer] : base;
  });

  return [headerRow, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}
