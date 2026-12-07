import { shuffle } from '@/utils/random';

/** 词性（顺序即页面上的显示顺序） */
export const WORD_TYPES = ['nouns', 'verbs', 'adjectives'] as const;

export type WordType = (typeof WORD_TYPES)[number];

/** 词库（来自文案 ui.words.<词性>），同一语言内三组之间也没有重复词 */
export type WordBank = Record<WordType, string[]>;

export interface Word {
  text: string;
  type: WordType;
}

export interface ResultWord extends Word {
  locked: boolean;
}

export type WordLength = 'short' | 'medium' | 'long';

/** [短词最多字母数, 中等长度最多字母数]；未列出的语言（中日泰）不显示长度筛选 */
const LENGTH_LIMITS: Record<string, readonly [number, number]> = {
  en: [5, 7],
  ko: [2, 3],
  pt: [5, 7],
  es: [5, 7],
  de: [5, 8],
  fr: [5, 7],
  vi: [4, 7],
  ar: [3, 4],
  hu: [4, 6],
  nl: [4, 7],
  pl: [5, 7],
  it: [6, 8],
  sv: [4, 6],
};

/**
 * 支持首字母筛选的语言，以及归并首字母时要保留的变音符号（NFD 组合字符）。
 * 例如法语 É 归入 E，而瑞典语 Å Ä Ö、波兰语 Ś Ż、西班牙语 Ñ 是独立字母。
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

function matchesLength(word: string, length: WordLength, [short, medium]: readonly [number, number]) {
  const count = letterCount(word);
  if (length === 'short') return count <= short;
  if (length === 'medium') return count > short && count <= medium;
  return count > medium;
}

/** 按词性和长度取出候选词；types 为空表示全部词性，length 为空表示不限 */
export function buildPool(
  bank: WordBank,
  types: readonly WordType[],
  length: WordLength | '',
  locale: string
): Word[] {
  const limits = getLengthLimits(locale);
  return WORD_TYPES.filter((type) => types.length === 0 || types.includes(type)).flatMap((type) =>
    (bank[type] ?? [])
      .filter((text) => !length || !limits || matchesLength(text, length, limits))
      .map((text) => ({ text, type }))
  );
}

/**
 * 生成一组不重复的词：锁定的词保留（尽量留在原位置），其余位置从候选词中随机补齐。
 * 候选词不够时返回的数量会少于 count；锁定的词多于 count 时全部保留。
 */
export function generateWords(
  pool: readonly Word[],
  count: number,
  current: readonly ResultWord[]
): ResultWord[] {
  const locked = current.filter((word) => word.locked);
  const size = Math.max(count, locked.length);
  const slots = new Array<ResultWord | undefined>(size).fill(undefined);
  const moved: ResultWord[] = [];
  current.forEach((word, index) => {
    if (!word.locked) return;
    if (index < size) slots[index] = word;
    else moved.push(word);
  });

  const lockedTexts = new Set(locked.map((word) => word.text));
  const fresh = shuffle(pool.filter((word) => !lockedTexts.has(word.text)));
  const filler = [...moved, ...fresh.map((word) => ({ ...word, locked: false }))];
  let next = 0;
  return slots
    .map((slot) => slot ?? filler[next++])
    .filter((word): word is ResultWord => word !== undefined);
}
