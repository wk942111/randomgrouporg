import { randomInt, shuffle } from '@/utils/random';

export const MIN_LENGTH = 3;
export const MAX_LENGTH = 12;
export const MAX_UNIQUE_LENGTH = 10;
export const QUICK_LENGTHS = [4, 6, 8] as const;

export const MIN_COUNT = 1;
export const MAX_COUNT = 50;

export type PinStrengthLevel = 'basic' | 'standard' | 'strong' | 'veryStrong';

export interface PinOptions {
  length: number;
  count: number;
  allowLeadingZero: boolean;
  noRepeatedDigits: boolean;
  noSequential: boolean;
  excludeCommonWeak: boolean;
}

export interface PinSpaceAnalysis {
  baseCombinations: number;
  effectiveCombinations: number;
  entropyBits: number;
  strength: PinStrengthLevel;
  noRepeatApplied: boolean;
}

export const DEFAULT_PIN_OPTIONS: PinOptions = {
  length: 6,
  count: 5,
  allowLeadingZero: true,
  noRepeatedDigits: false,
  noSequential: false,
  excludeCommonWeak: true,
};

/** 常见弱 PIN 显式黑名单（含高频键盘图案、重复段与常见组合） */
const COMMON_WEAK_PINS_BY_LENGTH: Readonly<Record<number, readonly string[]>> = {
  3: [
    '000', '111', '222', '333', '444', '555', '666', '777', '888', '999',
    '012', '123', '234', '345', '456', '567', '678', '789',
    '987', '876', '765', '654', '543', '432', '321', '210',
    '101', '121', '007', '911', '110', '120', '258', '852', '147', '369',
  ],
  4: [
    '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999',
    '1234', '4321', '0123', '3210', '2345', '5432', '3456', '6543', '4567', '7654',
    '5678', '8765', '6789', '9876', '1212', '2121', '1010', '0101', '2020', '1313',
    '6969', '1122', '2233', '3344', '4455', '5566', '6677', '7788', '8899', '0011',
    '1004', '2000', '2001', '2002', '2023', '2024', '2025', '2026', '1999', '1998',
    '1990', '1989', '1988', '1987', '1986', '1985', '1984', '1980', '1970', '0007',
    '2580', '0852', '1470', '3690', '1590', '1379', '9731', '2468', '8642', '1357',
    '7531', '0420', '1000', '1230', '0987', '4320',
  ],
  5: [
    '00000', '11111', '22222', '33333', '44444', '55555', '66666', '77777', '88888', '99999',
    '12345', '54321', '01234', '43210', '23456', '65432', '56789', '98765',
    '12321', '10101', '12121', '25800', '14789', '11223', '10000', '90210',
  ],
  6: [
    '000000', '111111', '222222', '333333', '444444', '555555', '666666', '777777', '888888', '999999',
    '123456', '654321', '012345', '543210', '234567', '765432', '345678', '876543', '456789', '987654',
    '123123', '121212', '101010', '010101', '112233', '223344', '334455', '445566', '556677', '667788',
    '778899', '001122', '111222', '222333', '123321', '159753', '357951', '147258', '258369', '147852',
    '258025', '085208', '102030', '110011', '123654', '654123', '246810', '135790',
  ],
  7: [
    '0000000', '1111111', '2222222', '3333333', '4444444', '5555555', '6666666', '7777777', '8888888', '9999999',
    '1234567', '7654321', '0123456', '6543210', '3456789', '9876543', '1234321', '8675309',
  ],
  8: [
    '00000000', '11111111', '22222222', '33333333', '44444444', '55555555', '66666666', '77777777', '88888888', '99999999',
    '12345678', '87654321', '01234567', '76543210', '23456789', '98765432',
    '12341234', '11223344', '12121212', '01010101', '10101010', '11112222', '12344321', '25802580',
    '14725836', '19900101', '20000101',
  ],
  9: [
    '000000000', '111111111', '222222222', '333333333', '444444444',
    '555555555', '666666666', '777777777', '888888888', '999999999',
    '123456789', '987654321', '012345678', '876543210', '123123123',
  ],
  10: [
    '0000000000', '1111111111', '2222222222', '3333333333', '4444444444',
    '5555555555', '6666666666', '7777777777', '8888888888', '9999999999',
    '0123456789', '9876543210', '1234567890', '1234512345', '1122334455', '1212121212',
  ],
  11: [
    '00000000000', '11111111111', '22222222222', '33333333333', '44444444444',
    '55555555555', '66666666666', '77777777777', '88888888888', '99999999999',
    '01234567890', '12345678901', '98765432109',
  ],
  12: [
    '000000000000', '111111111111', '222222222222', '333333333333', '444444444444',
    '555555555555', '666666666666', '777777777777', '888888888888', '999999999999',
    '123456789012', '012345678901', '123456123456', '123412341234', '112233445566', '121212121212',
  ],
};

const WEAK_SET_CACHE: Record<number, ReadonlySet<string>> = Object.fromEntries(
  Object.entries(COMMON_WEAK_PINS_BY_LENGTH).map(([len, list]) => [Number(len), new Set(list)])
);

/** 检查是否包含连续 3 位及以上递增或递减数字（如 123 / 987） */
export function hasSequentialRun(pin: string): boolean {
  if (pin.length < 3) return false;
  for (let i = 0; i <= pin.length - 3; i++) {
    const a = pin.charCodeAt(i);
    const b = pin.charCodeAt(i + 1);
    const c = pin.charCodeAt(i + 2);
    const d1 = b - a;
    const d2 = c - b;
    if ((d1 === 1 && d2 === 1) || (d1 === -1 && d2 === -1)) {
      return true;
    }
  }
  return false;
}

/** 检查是否存在任何重复数字 */
export function hasRepeatedDigits(pin: string): boolean {
  let mask = 0;
  for (let i = 0; i < pin.length; i++) {
    const bit = 1 << (pin.charCodeAt(i) - 48);
    if ((mask & bit) !== 0) return true;
    mask |= bit;
  }
  return false;
}

/** 检查是否为全相同数字（如 0000 / 777777） */
function isAllSameDigit(pin: string): boolean {
  for (let i = 1; i < pin.length; i++) {
    if (pin.charCodeAt(i) !== pin.charCodeAt(0)) return false;
  }
  return pin.length > 0;
}

/** 检查是否在常见弱 PIN 黑名单中 */
export function isCommonWeakPin(pin: string): boolean {
  if (isAllSameDigit(pin)) return true;
  const set = WEAK_SET_CACHE[pin.length];
  return set ? set.has(pin) : false;
}

function clampLength(len: number): number {
  return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(len)));
}

function clampCount(count: number): number {
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(count)));
}

/** 计算排列数 P(n, k) */
function permutation(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 0; i < k; i++) {
    result *= n - i;
  }
  return result;
}

/** 精确计算“允许重复数字 + 禁止 3 位连续递增/递减序列”的有效组合数 */
function countNonSequentialAllowRepeat(length: number, allowLeadingZero: boolean): number {
  // prevState: 0 = 无方向(初始或非±1), 1 = 上一步 +1, 2 = 上一步 -1
  let dp: number[][] = Array.from({ length: 10 }, () => [0, 0, 0]);
  const startDigit = allowLeadingZero ? 0 : 1;
  for (let d = startDigit; d <= 9; d++) {
    dp[d][0] = 1;
  }

  for (let step = 1; step < length; step++) {
    const next: number[][] = Array.from({ length: 10 }, () => [0, 0, 0]);
    for (let prev = 0; prev <= 9; prev++) {
      const [c0, cPlus, cMinus] = dp[prev];
      if (c0 === 0 && cPlus === 0 && cMinus === 0) continue;
      for (let d = 0; d <= 9; d++) {
        const diff = d - prev;
        if (diff === 1) {
          // 如果上一步已经是 +1，再 +1 会形成 3 位递增序列，跳过 cPlus
          next[d][1] += c0 + cMinus;
        } else if (diff === -1) {
          // 如果上一步已经是 -1，再 -1 会形成 3 位递减序列，跳过 cMinus
          next[d][2] += c0 + cPlus;
        } else {
          next[d][0] += c0 + cPlus + cMinus;
        }
      }
    }
    dp = next;
  }

  let total = 0;
  for (let d = 0; d <= 9; d++) {
    total += dp[d][0] + dp[d][1] + dp[d][2];
  }
  return total;
}

const NO_REPEAT_NON_SEQ_CACHE = new Map<string, number>();

/** 精确计算“禁止重复数字 + 禁止 3 位连续递增/递减序列”的有效组合数 (k <= 10) */
function countNonSequentialNoRepeat(length: number, allowLeadingZero: boolean): number {
  if (length > MAX_UNIQUE_LENGTH) return 0;
  const cacheKey = `${length}:${allowLeadingZero ? 1 : 0}`;
  const cached = NO_REPEAT_NON_SEQ_CACHE.get(cacheKey);
  if (cached !== undefined) return cached;

  // 状态压缩：key = (mask << 5) | (lastDigit << 2) | dirState (dirState: 0/1/2)
  let current = new Map<number, number>();
  const startDigit = allowLeadingZero ? 0 : 1;
  for (let d = startDigit; d <= 9; d++) {
    current.set(((1 << d) << 5) | (d << 2) | 0, 1);
  }

  for (let step = 1; step < length; step++) {
    const next = new Map<number, number>();
    current.forEach((ways, state) => {
      const mask = state >> 5;
      const prev = (state >> 2) & 0x0f;
      const dir = state & 0x03;
      for (let d = 0; d <= 9; d++) {
        if ((mask & (1 << d)) !== 0) continue;
        const diff = d - prev;
        let nextDir = 0;
        if (diff === 1) {
          if (dir === 1) continue;
          nextDir = 1;
        } else if (diff === -1) {
          if (dir === 2) continue;
          nextDir = 2;
        }
        const nextState = (((mask | (1 << d)) << 5) | (d << 2) | nextDir);
        next.set(nextState, (next.get(nextState) ?? 0) + ways);
      }
    });
    current = next;
  }

  let total = 0;
  current.forEach((ways) => {
    total += ways;
  });
  NO_REPEAT_NON_SEQ_CACHE.set(cacheKey, total);
  return total;
}

function getStrengthLevel(entropyBits: number): PinStrengthLevel {
  if (entropyBits < 14) return 'basic';
  if (entropyBits < 20) return 'standard';
  if (entropyBits < 27) return 'strong';
  return 'veryStrong';
}

/** 实时精确分析当前 PIN 配置的组合空间与信息熵 */
export function analyzePinSpace(options: PinOptions): PinSpaceAnalysis {
  const length = clampLength(options.length);
  const noRepeatApplied = options.noRepeatedDigits && length <= MAX_UNIQUE_LENGTH;

  // 基准组合空间（仅按位数与前导零规则）
  const baseCombinations = options.allowLeadingZero
    ? 10 ** length
    : 9 * 10 ** (length - 1);

  let effectiveCombinations: number;
  if (noRepeatApplied) {
    if (options.noSequential) {
      effectiveCombinations = countNonSequentialNoRepeat(length, options.allowLeadingZero);
    } else {
      effectiveCombinations = options.allowLeadingZero
        ? permutation(10, length)
        : 9 * permutation(9, length - 1);
    }
  } else if (options.noSequential) {
    effectiveCombinations = countNonSequentialAllowRepeat(length, options.allowLeadingZero);
  } else {
    effectiveCombinations = baseCombinations;
  }

  // 精确扣除满足前面约束的常见弱 PIN，避免重复扣减
  if (options.excludeCommonWeak) {
    const weakList = COMMON_WEAK_PINS_BY_LENGTH[length] ?? [];
    let deducted = 0;
    for (const pin of weakList) {
      if (!options.allowLeadingZero && pin.charCodeAt(0) === 48) continue;
      if (noRepeatApplied && hasRepeatedDigits(pin)) continue;
      if (options.noSequential && hasSequentialRun(pin)) continue;
      deducted += 1;
    }
    effectiveCombinations = Math.max(0, effectiveCombinations - deducted);
  }

  const entropyBits = effectiveCombinations > 0 ? Math.log2(effectiveCombinations) : 0;

  return {
    baseCombinations,
    effectiveCombinations,
    entropyBits,
    strength: getStrengthLevel(entropyBits),
    noRepeatApplied,
  };
}

/** 使用 CSPRNG (randomInt / shuffle) 生成单条候选 PIN */
function drawCandidatePin(length: number, allowLeadingZero: boolean, noRepeat: boolean): string {
  if (noRepeat) {
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    if (allowLeadingZero) {
      return shuffle(digits).slice(0, length).join('');
    }
    const first = 1 + randomInt(9);
    const rest = shuffle(digits.filter((d) => d !== first)).slice(0, length - 1);
    return `${first}${rest.join('')}`;
  }

  let result = '';
  for (let i = 0; i < length; i++) {
    const digit = i === 0 && !allowLeadingZero ? 1 + randomInt(9) : randomInt(10);
    result += String(digit);
  }
  return result;
}

/** 批量生成符合安全过滤条件的 CSPRNG 随机 PIN 码 */
export function generatePins(options: PinOptions): string[] {
  const length = clampLength(options.length);
  const count = clampCount(options.count);
  const noRepeat = options.noRepeatedDigits && length <= MAX_UNIQUE_LENGTH;

  const pins: string[] = [];
  const seen = new Set<string>();
  const maxAttempts = Math.max(count * 80, 1000);
  let attempts = 0;

  while (pins.length < count && attempts < maxAttempts) {
    attempts += 1;
    const candidate = drawCandidatePin(length, options.allowLeadingZero, noRepeat);
    if (options.noSequential && hasSequentialRun(candidate)) continue;
    if (options.excludeCommonWeak && isCommonWeakPin(candidate)) continue;
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    pins.push(candidate);
  }

  return pins;
}

/** 将大整数格式化为易读拉丁数字字符串 */
export function formatCombinations(locale: string, value: number): string {
  if (value >= 1e12) {
    return value.toExponential(2).replace('e+', ' × 10^');
  }
  return new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    maximumFractionDigits: 0,
  }).format(value);
}

/** 格式化信息熵位数 */
export function formatBits(locale: string, bits: number): string {
  const rounded = Math.round(bits * 100) / 100;
  return new Intl.NumberFormat(locale, {
    numberingSystem: 'latn',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded);
}
