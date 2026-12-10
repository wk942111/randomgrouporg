import { randomInt } from '@/utils/random';
import { PASSPHRASE_WORDS } from './wordlist';

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;
export const QUICK_LENGTHS = [12, 16, 24, 32] as const;

export const MIN_WORDS = 4;
export const MAX_WORDS = 8;

export const MIN_COUNT = 1;
export const MAX_COUNT = 20;

export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const DIGITS = '0123456789';
/** 选用主流网站普遍支持的符号，不含引号、反斜杠与空格，减少粘贴转义问题 */
export const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?~';
export const AMBIGUOUS = '0O1lI';

export const CHAR_TYPES = ['upper', 'lower', 'digits', 'symbols'] as const;
export type CharType = (typeof CHAR_TYPES)[number];

export type PasswordMode = 'password' | 'passphrase';
export type PassphraseSeparator = '-' | ' ' | '.' | '_';
export type StrengthLevel = 'weak' | 'fair' | 'strong' | 'veryStrong';

export const SEPARATOR_IDS = ['hyphen', 'space', 'dot', 'underscore'] as const;
export type SeparatorId = (typeof SEPARATOR_IDS)[number];

export const SEPARATOR_CHARS: Record<SeparatorId, PassphraseSeparator> = {
  hyphen: '-',
  space: ' ',
  dot: '.',
  underscore: '_',
};

const TYPE_CHARS: Record<CharType, string> = {
  upper: UPPER,
  lower: LOWER,
  digits: DIGITS,
  symbols: SYMBOLS,
};

export interface PasswordOptions {
  mode: PasswordMode;
  // 字符密码设置
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  // 词组密码设置
  wordCount: number;
  separator: SeparatorId;
  capitalize: boolean;
  includeNumber: boolean;
  // 通用设置
  count: number;
}

export const DEFAULT_OPTIONS: PasswordOptions = {
  mode: 'password',
  length: 16,
  upper: true,
  lower: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
  wordCount: 5,
  separator: 'hyphen',
  capitalize: true,
  includeNumber: true,
  count: 1,
};

export interface PasswordAnalysis {
  error: 'noCharset' | null;
  /** 字符密码模式为字符集大小；词组模式为词库单词数 */
  poolSize: number;
  combinations: bigint;
  entropyBits: number;
  strength: StrengthLevel;
}

/** 构造选中的字符集分组（各组互不重叠，按需排除易混淆字符） */
export function buildCharPools(options: PasswordOptions): string[][] {
  const allowed = (char: string) => !options.excludeAmbiguous || !AMBIGUOUS.includes(char);
  return CHAR_TYPES.filter((type) => options[type])
    .map((type) => Array.from(TYPE_CHARS[type]).filter(allowed))
    .filter((pool) => pool.length > 0);
}

/** 计算大整数的以 2 为底对数 */
function log2BigInt(value: bigint): number {
  if (value <= BigInt(1)) return 0;
  const bits = value.toString(2).length;
  if (bits <= 53) return Math.log2(Number(value));
  const shift = bits - 53;
  return Math.log2(Number(value >> BigInt(shift))) + shift;
}

/** 大整数幂运算 */
function powBigInt(base: number, exponent: number): bigint {
  let result = BigInt(1);
  const b = BigInt(base);
  for (let i = 0; i < exponent; i++) result *= b;
  return result;
}

/** 使用容斥原理精确计算「每种已选字符集至少出现 1 次」的可能密码总数 */
function countWithAtLeastOne(poolSizes: number[], length: number): bigint {
  const totalSize = poolSizes.reduce((sum, size) => sum + size, 0);
  if (poolSizes.length === 1) return powBigInt(totalSize, length);

  let total = BigInt(0);
  const maskCount = 1 << poolSizes.length;
  for (let mask = 0; mask < maskCount; mask++) {
    let remaining = totalSize;
    let isOdd = false;
    for (let i = 0; i < poolSizes.length; i++) {
      if (mask & (1 << i)) {
        remaining -= poolSizes[i];
        isOdd = !isOdd;
      }
    }
    const part = powBigInt(remaining, length);
    total = isOdd ? total - part : total + part;
  }
  return total;
}

/** 按信息熵（bit）划分密码强度等级 */
export function classifyStrength(entropyBits: number): StrengthLevel {
  if (entropyBits < 40) return 'weak';
  if (entropyBits < 60) return 'fair';
  if (entropyBits < 80) return 'strong';
  return 'veryStrong';
}

/** 校验设置并计算实时信息熵与密码强度 */
export function analyzePassword(options: PasswordOptions): PasswordAnalysis {
  if (options.mode === 'passphrase') {
    const wordPoolSize = PASSPHRASE_WORDS.length;
    const words = Math.min(MAX_WORDS, Math.max(MIN_WORDS, Math.round(options.wordCount)));
    let combinations = powBigInt(wordPoolSize, words);
    if (options.includeNumber) {
      // 在随机选中的某个词后附加 0–99 的数字，与词位组合严格单射
      combinations *= BigInt(words) * BigInt(100);
    }
    const entropyBits = log2BigInt(combinations);
    return {
      error: null,
      poolSize: wordPoolSize,
      combinations,
      entropyBits,
      strength: classifyStrength(entropyBits),
    };
  }

  const pools = buildCharPools(options);
  const poolSizes = pools.map((pool) => pool.length);
  const poolSize = poolSizes.reduce((sum, size) => sum + size, 0);

  if (poolSize === 0) {
    return {
      error: 'noCharset',
      poolSize: 0,
      combinations: BigInt(0),
      entropyBits: 0,
      strength: 'weak',
    };
  }

  const length = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(options.length)));
  const combinations = countWithAtLeastOne(poolSizes, length);
  const entropyBits = log2BigInt(combinations);
  return {
    error: null,
    poolSize,
    combinations,
    entropyBits,
    strength: classifyStrength(entropyBits),
  };
}

/**
 * 生成单条字符密码：保证每种已选字符集至少出现 1 个字符。
 * 使用拒绝采样，确保所有符合条件的密码具有完全相等的生成概率。
 */
function generateSingleCharPassword(pools: string[][], length: number): string {
  const charset = pools.flat();
  const poolIndexByChar = new Map<string, number>();
  pools.forEach((pool, index) => pool.forEach((char) => poolIndexByChar.set(char, index)));

  for (;;) {
    const chars: string[] = [];
    const covered = new Set<number>();
    for (let i = 0; i < length; i++) {
      const char = charset[randomInt(charset.length)];
      chars.push(char);
      covered.add(poolIndexByChar.get(char) as number);
      // 剩余空位已不足以补齐缺失的字符集时，提前重抽
      if (pools.length - covered.size > length - i - 1) break;
    }
    if (chars.length === length && covered.size === pools.length) {
      return chars.join('');
    }
  }
}

/** 生成单条词组密码（Passphrase） */
function generateSinglePassphrase(options: PasswordOptions): string {
  const wordCount = Math.min(MAX_WORDS, Math.max(MIN_WORDS, Math.round(options.wordCount)));
  const separator = SEPARATOR_CHARS[options.separator];
  const words: string[] = [];

  for (let i = 0; i < wordCount; i++) {
    const raw = PASSPHRASE_WORDS[randomInt(PASSPHRASE_WORDS.length)];
    words.push(options.capitalize ? raw[0].toUpperCase() + raw.slice(1) : raw);
  }

  if (options.includeNumber) {
    const targetIndex = randomInt(wordCount);
    const num = randomInt(100);
    words[targetIndex] = `${words[targetIndex]}${num}`;
  }

  return words.join(separator);
}

/** 批量生成密码或词组密码；调用前应先用 analyzePassword 确认无错误 */
export function generatePasswords(options: PasswordOptions): string[] {
  const count = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(options.count)));
  if (options.mode === 'passphrase') {
    return Array.from({ length: count }, () => generateSinglePassphrase(options));
  }

  const pools = buildCharPools(options);
  if (pools.length === 0) return [];
  const length = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(options.length)));
  return Array.from({ length: count }, () => generateSingleCharPassword(pools, length));
}
