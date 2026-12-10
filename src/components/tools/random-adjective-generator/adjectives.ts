import { randomInt, shuffle } from '@/utils/random';

/** 形容词的语义类别（顺序即页面上的显示顺序） */
export const ADJECTIVE_CATEGORIES = [
  'personality',
  'appearance',
  'emotion',
  'sensory',
  'positive',
  'intense',
] as const;

export type AdjectiveCategory = (typeof ADJECTIVE_CATEGORIES)[number];

/** 词库（来自文案 ui.adjectives.<类别>），同一语言内六类之间无重复词 */
export type AdjectiveBank = Record<AdjectiveCategory, string[]>;

export interface Adjective {
  text: string;
  category: AdjectiveCategory;
}

export interface ResultAdjective extends Adjective {
  locked: boolean;
}

export type WordLength = 'short' | 'medium' | 'long';

/** [短词最多字母数, 中等长度最多字母数]；未列出的语言（中日泰）不显示长度筛选 */
const LENGTH_LIMITS: Record<string, readonly [number, number]> = {
  en: [5, 8],
  ko: [2, 3],
  pt: [6, 9],
  es: [6, 9],
  de: [5, 8],
  fr: [5, 8],
  vi: [5, 8],
  ar: [4, 5],
  hu: [5, 8],
  nl: [5, 8],
  pl: [6, 9],
  it: [6, 9],
  sv: [5, 8],
};

/**
 * 支持首字母筛选的语言，以及归并首字母时要保留的变音符号（NFD 组合字符）。
 * 未列出的语言（中日泰）不显示首字母筛选。
 */
const KEPT_MARKS: Record<string, string> = {
  en: '',
  ko: '',
  pt: '',
  es: '̃',
  de: '',
  fr: '',
  vi: '̛̂̆',
  ar: '',
  hu: '̈',
  nl: '',
  pl: '́̇',
  it: '',
  sv: '̈̊',
};

/** 韩语初声（按 Unicode 顺序） */
const HANGUL_INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

export function getLengthLimits(locale: string): readonly [number, number] | null {
  return LENGTH_LIMITS[locale] ?? null;
}

export function supportsLetterFilter(locale: string): boolean {
  return locale in KEPT_MARKS;
}

/** 词语的首字母（筛选用），韩语返回初声，阿拉伯语把 أ إ آ 归入 ا */
export function firstLetter(word: string, locale: string): string {
  const first = Array.from(word.normalize('NFC'))[0] ?? '';

  const syllable = first.charCodeAt(0) - 0xac00;
  if (syllable >= 0 && syllable < 11172) return HANGUL_INITIALS[Math.floor(syllable / 588)];

  const kept = KEPT_MARKS[locale] ?? '';
  return first
    .toLocaleUpperCase(locale)
    .normalize('NFD')
    .replace(/̋/g, '̈') // 匈牙利语 Ő、Ű 与 Ö、Ü 归为一组
    .replace(/[̀-ͯٓ-ٕ]/g, (mark) => (kept.includes(mark) ? mark : ''))
    .normalize('NFC');
}

/** 字母数（韩语为音节数），不计空格、连字符、撇号和阿拉伯语标音符号 */
function letterCount(word: string): number {
  return Array.from(word.normalize('NFC').replace(/[\s'’\u064b-\u0652-]/g, '')).length;
}

function matchesLength(
  word: string,
  length: WordLength,
  [short, medium]: readonly [number, number]
): boolean {
  const count = letterCount(word);
  if (length === 'short') return count <= short;
  if (length === 'medium') return count > short && count <= medium;
  return count > medium;
}

/** 展开整个词库 */
export function parseAdjectives(bank: AdjectiveBank): Adjective[] {
  return ADJECTIVE_CATEGORIES.flatMap((category) =>
    (bank[category] ?? []).map((text) => ({ text, category }))
  );
}

/** 按类别和词长筛选候选形容词；categories 为空表示全部，length 为空表示不限 */
export function buildAdjectivePool(
  bank: AdjectiveBank,
  categories: readonly AdjectiveCategory[],
  length: WordLength | '',
  locale: string
): Adjective[] {
  const limits = getLengthLimits(locale);
  return ADJECTIVE_CATEGORIES.filter(
    (category) => categories.length === 0 || categories.includes(category)
  ).flatMap((category) =>
    (bank[category] ?? [])
      .filter((text) => !length || !limits || matchesLength(text, length, limits))
      .map((text) => ({ text, category }))
  );
}

/**
 * 生成一组形容词：锁定的词保留（尽量留在原位置），其余位置从候选词中随机补齐。
 * uniqueOnly 为 true 时保证结果不重复（候选不足时返回实际数量）；
 * uniqueOnly 为 false 时允许重复抽取，凑满请求数量。
 */
export function generateAdjectives(
  pool: readonly Adjective[],
  count: number,
  current: readonly ResultAdjective[],
  uniqueOnly = true
): ResultAdjective[] {
  const locked = current.filter((item) => item.locked);
  const size = Math.max(count, locked.length);
  const slots = new Array<ResultAdjective | undefined>(size).fill(undefined);
  const moved: ResultAdjective[] = [];

  current.forEach((item, index) => {
    if (!item.locked) return;
    if (index < size) slots[index] = item;
    else moved.push(item);
  });

  if (uniqueOnly) {
    const lockedTexts = new Set(locked.map((item) => item.text));
    const fresh = shuffle(pool.filter((item) => !lockedTexts.has(item.text)));
    const filler = [...moved, ...fresh.map((item) => ({ ...item, locked: false }))];
    let next = 0;
    return slots
      .map((slot) => slot ?? filler[next++])
      .filter((item): item is ResultAdjective => item !== undefined);
  }

  let movedIndex = 0;
  return slots
    .map((slot) => {
      if (slot) return slot;
      if (movedIndex < moved.length) return moved[movedIndex++];
      if (pool.length === 0) return undefined;
      const picked = pool[randomInt(pool.length)];
      return { ...picked, locked: false };
    })
    .filter((item): item is ResultAdjective => item !== undefined);
}
