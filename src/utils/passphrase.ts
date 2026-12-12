import { BITS_PER_WORD, PASSPHRASE_WORDLIST, WORDLIST_SIZE } from '@/data/passphraseWordlist';
import { randomInt } from '@/utils/random';

export const MIN_WORDS = 3;
export const MAX_WORDS = 10;
export const DEFAULT_WORDS = 5;
export const QUICK_WORD_COUNTS = [4, 5, 6, 8] as const;

export const MIN_COUNT = 1;
export const MAX_COUNT = 10;
export const DEFAULT_COUNT = 5;

export const SEPARATOR_IDS = ['hyphen', 'underscore', 'space', 'dot', 'none', 'digit'] as const;
export type SeparatorId = (typeof SEPARATOR_IDS)[number];

export const CASE_FORMATS = ['lower', 'title', 'upper', 'randomWordUpper'] as const;
export type CaseFormat = (typeof CASE_FORMATS)[number];

export type StrengthLevel = 'weak' | 'fair' | 'strong' | 'veryStrong';

/** 16 个清晰易辨的键盘符号（不含连字符、下划线、点号与数字），精确贡献 log2(16) = 4.00 bits */
export const APPEND_SYMBOLS = '!@#$%^&*+=?~:;<>';

export const SEPARATOR_CHARS: Record<Exclude<SeparatorId, 'digit'>, string> = {
  hyphen: '-',
  underscore: '_',
  space: ' ',
  dot: '.',
  none: '',
};

export interface PassphraseOptions {
  wordCount: number;
  count: number;
  separator: SeparatorId;
  caseFormat: CaseFormat;
  appendDigit: boolean;
  appendSymbol: boolean;
}

export const DEFAULT_OPTIONS: PassphraseOptions = {
  wordCount: DEFAULT_WORDS,
  count: DEFAULT_COUNT,
  separator: 'hyphen',
  caseFormat: 'lower',
  appendDigit: false,
  appendSymbol: false,
};

export interface PassphraseToken {
  kind: 'word' | 'separator' | 'extra';
  text: string;
}

export interface GeneratedPassphrase {
  value: string;
  tokens: PassphraseToken[];
  charLength: number;
}

export interface EntropyAnalysis {
  entropyBits: number;
  baseWordBits: number;
  extraBits: number;
  combinationsMantissa: number;
  combinationsExponent: number;
  combinationsFormatted: string;
  strength: StrengthLevel;
  wordlistSize: number;
  bitsPerWord: number;
}

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

function toSuperscript(num: number): string {
  return String(num)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

export function clampWordCount(value: number): number {
  return Math.min(MAX_WORDS, Math.max(MIN_WORDS, Math.round(value)));
}

export function clampBatchCount(value: number): number {
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value)));
}

/** 根据总香农信息熵划分安全强度等级（对齐 11 bits/词的 4/6/8 词里程碑） */
export function getStrengthLevel(entropyBits: number): StrengthLevel {
  if (entropyBits < 44) return 'weak';
  if (entropyBits < 66) return 'fair';
  if (entropyBits < 88) return 'strong';
  return 'veryStrong';
}

/** 实时精确计算当前配置下的香农信息熵（bits）与总组合空间 */
export function analyzePassphrase(options: PassphraseOptions): EntropyAnalysis {
  const n = clampWordCount(options.wordCount);
  const baseWordBits = n * Math.log2(PASSPHRASE_WORDLIST.length);
  const separatorBits = options.separator === 'digit' ? (n - 1) * Math.log2(10) : 0;
  const caseBits = options.caseFormat === 'randomWordUpper' ? Math.log2(n) : 0;
  const digitBits = options.appendDigit ? Math.log2(10) : 0;
  const symbolBits = options.appendSymbol ? Math.log2(APPEND_SYMBOLS.length) : 0;

  const extraBits = separatorBits + caseBits + digitBits + symbolBits;
  const entropyBits = baseWordBits + extraBits;

  const log10Total = entropyBits * Math.log10(2);
  const exponent = Math.floor(log10Total);
  const rawMantissa = Math.pow(10, log10Total - exponent);
  const roundedMantissa = Math.round(rawMantissa * 100) / 100;
  const combinationsExponent = roundedMantissa >= 10 ? exponent + 1 : exponent;
  const combinationsMantissa = roundedMantissa >= 10 ? roundedMantissa / 10 : roundedMantissa;

  const combinationsFormatted = `${combinationsMantissa.toFixed(2)} × 10${toSuperscript(combinationsExponent)}`;

  return {
    entropyBits,
    baseWordBits,
    extraBits,
    combinationsMantissa,
    combinationsExponent,
    combinationsFormatted,
    strength: getStrengthLevel(entropyBits),
    wordlistSize: WORDLIST_SIZE,
    bitsPerWord: BITS_PER_WORD,
  };
}

function formatWord(word: string, caseFormat: CaseFormat, isSelectedUpper: boolean): string {
  switch (caseFormat) {
    case 'lower':
      return word;
    case 'title':
      return word.charAt(0).toUpperCase() + word.slice(1);
    case 'upper':
      return word.toUpperCase();
    case 'randomWordUpper':
      return isSelectedUpper ? word.toUpperCase() : word;
  }
}

/** 使用无偏 Web Crypto 拒绝采样独立抽取一条助记口令 */
export function generatePassphrase(options: PassphraseOptions): GeneratedPassphrase {
  const n = clampWordCount(options.wordCount);
  const upperIdx = options.caseFormat === 'randomWordUpper' ? randomInt(n) : -1;
  const digitIdx = options.appendDigit ? randomInt(n) : -1;
  const symbolIdx = options.appendSymbol ? randomInt(n) : -1;

  const digitChar = options.appendDigit ? String(randomInt(10)) : '';
  const symbolChar = options.appendSymbol
    ? APPEND_SYMBOLS.charAt(randomInt(APPEND_SYMBOLS.length))
    : '';

  const tokens: PassphraseToken[] = [];

  for (let i = 0; i < n; i++) {
    const rawWord = PASSPHRASE_WORDLIST[randomInt(PASSPHRASE_WORDLIST.length)];
    const formatted = formatWord(rawWord, options.caseFormat, i === upperIdx);
    tokens.push({ kind: 'word', text: formatted });

    if (i === digitIdx && digitChar) {
      tokens.push({ kind: 'extra', text: digitChar });
    }
    if (i === symbolIdx && symbolChar) {
      tokens.push({ kind: 'extra', text: symbolChar });
    }

    if (i < n - 1) {
      const sepText =
        options.separator === 'digit'
          ? String(randomInt(10))
          : SEPARATOR_CHARS[options.separator];
      if (sepText.length > 0) {
        tokens.push({ kind: 'separator', text: sepText });
      }
    }
  }

  const value = tokens.map((token) => token.text).join('');
  return {
    value,
    tokens,
    charLength: value.length,
  };
}

export function generatePassphrases(options: PassphraseOptions): GeneratedPassphrase[] {
  const count = clampBatchCount(options.count);
  return Array.from({ length: count }, () => generatePassphrase(options));
}
