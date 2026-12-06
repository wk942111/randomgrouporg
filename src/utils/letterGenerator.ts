import { randomInt, shuffle } from './random';

export type LetterCase = 'upper' | 'lower' | 'mixed';
export type LetterSet = 'all' | 'vowels' | 'consonants';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/** 英语元音；Y 归为辅音 */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const MIN_LETTERS = 1;
export const MAX_LETTERS = 100;

/** 从任意文本中提取要排除的字母（忽略大小写、空格和标点），返回大写去重结果 */
export function parseExcluded(text: string): string[] {
  const found = new Set<string>();
  for (const char of text.toUpperCase()) {
    if (char >= 'A' && char <= 'Z') found.add(char);
  }
  return ALPHABET.filter((letter) => found.has(letter));
}

/** 根据字母集合和排除列表得到可抽取的大写字母池 */
export function buildLetterPool(set: LetterSet, excluded: readonly string[]): string[] {
  const excludedSet = new Set(excluded);
  return ALPHABET.filter((letter) => {
    if (excludedSet.has(letter)) return false;
    if (set === 'vowels') return VOWELS.includes(letter);
    if (set === 'consonants') return !VOWELS.includes(letter);
    return true;
  });
}

export function applyCase(letter: string, letterCase: LetterCase): string {
  if (letterCase === 'lower') return letter.toLowerCase();
  if (letterCase === 'mixed') return randomInt(2) === 0 ? letter : letter.toLowerCase();
  return letter;
}

/**
 * 从字母池中随机抽取 count 个字母。
 * allowRepeats 为 false 时不放回抽取，调用方需保证 count ≤ pool.length。
 */
export function generateLetters(
  pool: readonly string[],
  count: number,
  allowRepeats: boolean,
  letterCase: LetterCase
): string[] {
  if (pool.length === 0 || count <= 0) return [];
  const picked = allowRepeats
    ? Array.from({ length: count }, () => pool[randomInt(pool.length)])
    : shuffle(pool).slice(0, count);
  return picked.map((letter) => applyCase(letter, letterCase));
}
