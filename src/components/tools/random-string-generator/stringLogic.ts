import { randomInt } from '@/utils/random';

export const MAX_LENGTH = 256;
export const MAX_COUNT = 500;
export const MAX_CUSTOM = 100;
export const MAX_AFFIX = 32;
export const MAX_GROUP = 64;

export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const DIGITS = '0123456789';
/** 不含引号、反引号和反斜杠，避免粘贴到代码或 CSV 时出问题 */
export const SYMBOLS = '!#$%&()*+,-./:;<=>?@[]^_{|}~';
export const AMBIGUOUS = '0O1lI';

export const CHAR_TYPES = ['upper', 'lower', 'digits', 'symbols'] as const;
export type CharType = (typeof CHAR_TYPES)[number];

const TYPE_CHARS: Record<CharType, string> = {
  upper: UPPER,
  lower: LOWER,
  digits: DIGITS,
  symbols: SYMBOLS,
};

export interface StringOptions {
  /** uuid 格式固定，忽略长度、字符集和分组设置 */
  format: 'custom' | 'uuid';
  length: number;
  count: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  custom: string;
  excludeAmbiguous: boolean;
  atLeastOne: boolean;
  uniqueStrings: boolean;
  uniqueChars: boolean;
  prefix: string;
  suffix: string;
  /** 每组字符数，0 表示不分组 */
  groupSize: number;
  separator: string;
}

export const DEFAULT_OPTIONS: StringOptions = {
  format: 'custom',
  length: 16,
  count: 5,
  upper: true,
  lower: true,
  digits: true,
  symbols: false,
  custom: '',
  excludeAmbiguous: false,
  atLeastOne: false,
  uniqueStrings: true,
  uniqueChars: false,
  prefix: '',
  suffix: '',
  groupSize: 0,
  separator: '-',
};

export const PRESET_IDS = ['alphanumeric', 'hex', 'base64url', 'coupon', 'uuid'] as const;
export type PresetId = (typeof PRESET_IDS)[number];

/** 预设只改格式相关的设置，保留数量和前后缀 */
const PRESET_BASE: Partial<StringOptions> = {
  format: 'custom',
  upper: false,
  lower: false,
  digits: true,
  symbols: false,
  custom: '',
  excludeAmbiguous: false,
  atLeastOne: false,
  uniqueChars: false,
  groupSize: 0,
  separator: '-',
};

export const PRESETS: Record<PresetId, Partial<StringOptions>> = {
  alphanumeric: { ...PRESET_BASE, upper: true, lower: true, length: 16 },
  hex: { ...PRESET_BASE, custom: 'abcdef', length: 32 },
  base64url: { ...PRESET_BASE, upper: true, lower: true, custom: '-_', length: 32 },
  coupon: { ...PRESET_BASE, upper: true, excludeAmbiguous: true, length: 12, groupSize: 4 },
  uuid: { format: 'uuid' },
};

/** 选中的字符分组：互不重叠，自定义字符只保留其他分组里没有的 */
export function buildPools(options: StringOptions): string[][] {
  const allowed = (char: string) => !options.excludeAmbiguous || !AMBIGUOUS.includes(char);
  const pools = CHAR_TYPES.filter((type) => options[type]).map((type) =>
    Array.from(TYPE_CHARS[type]).filter(allowed)
  );
  const used = new Set(pools.flat());
  const custom = Array.from(new Set(Array.from(options.custom))).filter(
    (char) => !/\s/.test(char) && !used.has(char) && allowed(char)
  );
  return [...pools, custom].filter((pool) => pool.length > 0);
}

/** 长度为 length 的字符串个数；unique 为 true 时同一串内字符不重复（排列数） */
function countArrangements(size: number, length: number, unique: boolean): bigint {
  if (unique && length > size) return BigInt(0);
  let total = BigInt(1);
  for (let i = 0; i < length; i++) total *= BigInt(unique ? size - i : size);
  return total;
}

/** 按全部约束精确计算可能的字符串个数（“每类至少一个”用容斥原理） */
export function countCombinations(
  poolSizes: number[],
  length: number,
  atLeastOne: boolean,
  uniqueChars: boolean
): bigint {
  const size = poolSizes.reduce((sum, value) => sum + value, 0);
  if (!atLeastOne) return countArrangements(size, length, uniqueChars);

  let total = BigInt(0);
  for (let mask = 0; mask < 1 << poolSizes.length; mask++) {
    let remaining = size;
    let isOdd = false;
    poolSizes.forEach((value, index) => {
      if (mask & (1 << index)) {
        remaining -= value;
        isOdd = !isOdd;
      }
    });
    const part = countArrangements(remaining, length, uniqueChars);
    total = isOdd ? total - part : total + part;
  }
  return total;
}

/** 大整数的以 2 为底的对数 */
export function log2(value: bigint): number {
  const bits = value.toString(2).length;
  if (bits <= 53) return Math.log2(Number(value));
  const shift = bits - 53;
  return Math.log2(Number(value >> BigInt(shift))) + shift;
}

/** UUID v4 共 128 位，其中 6 位是固定的版本和变体标记 */
export const UUID_RANDOM_BITS = 122;

export interface StringStats {
  charsetSize: number;
  combinations: bigint;
  entropyBits: number;
}

export type StringError = 'noChars' | 'tooShort' | 'tooLong' | 'notEnough';

export interface StringAnalysis extends StringStats {
  error: StringError | null;
  /** 选中的字符类别数（含自定义字符） */
  typeCount: number;
}

/** 校验设置并计算字符集大小、组合数和信息熵 */
export function analyze(options: StringOptions): StringAnalysis {
  if (options.format === 'uuid') {
    return {
      error: null,
      typeCount: 1,
      charsetSize: 16,
      combinations: BigInt(1) << BigInt(UUID_RANDOM_BITS),
      entropyBits: UUID_RANDOM_BITS,
    };
  }

  const sizes = buildPools(options).map((pool) => pool.length);
  const charsetSize = sizes.reduce((sum, value) => sum + value, 0);
  const base = { typeCount: sizes.length, charsetSize, combinations: BigInt(0), entropyBits: 0 };

  if (charsetSize === 0) return { ...base, error: 'noChars' };
  if (options.uniqueChars && options.length > charsetSize) return { ...base, error: 'tooLong' };
  if (options.atLeastOne && options.length < sizes.length) return { ...base, error: 'tooShort' };

  const combinations = countCombinations(
    sizes,
    options.length,
    options.atLeastOne,
    options.uniqueChars
  );
  return {
    ...base,
    combinations,
    entropyBits: log2(combinations),
    error: options.uniqueStrings && BigInt(options.count) > combinations ? 'notEnough' : null,
  };
}

/** 生成随机部分。“每类至少一个”用整串重抽，保证所有合格的字符串概率相同 */
function randomChars(pools: string[][], options: StringOptions): string[] {
  const { length, atLeastOne, uniqueChars } = options;
  const charset = pools.flat();
  const poolOf = new Map<string, number>();
  pools.forEach((pool, index) => pool.forEach((char) => poolOf.set(char, index)));

  for (;;) {
    const result: string[] = [];
    const seen = new Set<number>();
    for (let i = 0; i < length; i++) {
      // 同一串内不重复：部分 Fisher–Yates，每次从剩余字符里抽
      const index = uniqueChars ? i + randomInt(charset.length - i) : randomInt(charset.length);
      const char = charset[index];
      if (uniqueChars) [charset[i], charset[index]] = [charset[index], charset[i]];
      result.push(char);
      if (atLeastOne) {
        seen.add(poolOf.get(char) as number);
        // 剩余位置已不够补齐缺少的类别，提前重抽
        if (pools.length - seen.size > length - i - 1) break;
      }
    }
    if (result.length === length && (!atLeastOne || seen.size === pools.length)) return result;
  }
}

function groupChars(chars: string[], size: number, separator: string): string {
  if (size <= 0) return chars.join('');
  const groups: string[] = [];
  for (let i = 0; i < chars.length; i += size) groups.push(chars.slice(i, i + size).join(''));
  return groups.join(separator);
}

/** RFC 9562 UUID v4：第 13 位固定为 4，第 17 位为 8、9、a、b 之一 */
export function randomUuid(): string {
  const hex = Array.from({ length: 32 }, () => randomInt(16).toString(16));
  hex[12] = '4';
  hex[16] = '89ab'[randomInt(4)];
  const text = hex.join('');
  return [
    text.slice(0, 8),
    text.slice(8, 12),
    text.slice(12, 16),
    text.slice(16, 20),
    text.slice(20),
  ].join('-');
}

/** 生成字符串列表；调用前应先用 analyze 确认没有错误 */
export function generateStrings(options: StringOptions): string[] {
  const pools = options.format === 'uuid' ? [] : buildPools(options);
  const next = () =>
    options.format === 'uuid'
      ? randomUuid()
      : groupChars(randomChars(pools, options), options.groupSize, options.separator);

  const used = new Set<string>();
  const result: string[] = [];
  while (result.length < options.count) {
    const body = next();
    if (options.uniqueStrings) {
      if (used.has(body)) continue;
      used.add(body);
    }
    result.push(`${options.prefix}${body}${options.suffix}`);
  }
  return result;
}
