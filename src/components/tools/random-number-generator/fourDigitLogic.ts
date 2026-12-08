import { randomInt } from '@/utils/random';

export const DIGIT_OPTIONS = [3, 4, 5, 6] as const;
export type DigitCount = (typeof DIGIT_OPTIONS)[number];

export interface DigitRules {
  digits: DigitCount;
  /** 允许前导零：0000–9999；否则 1000–9999 */
  leadingZero: boolean;
  /** 同一个号码里各位数字不重复 */
  uniqueDigits: boolean;
  /** 排除容易猜的组合，规则见 isEasyToGuess */
  excludeEasy: boolean;
}

export function formatCode(value: number, digits: number): string {
  return String(value).padStart(digits, '0');
}

/** 每一位都等于前面第 distance 位加 step（模 10） */
function followsStep(digits: number[], distance: number, step: number): boolean {
  for (let i = distance; i < digits.length; i++) {
    if (digits[i] !== (digits[i - distance] + step + 10) % 10) return false;
  }
  return true;
}

/** 成对出现：1122、112233 */
function isPairs(digits: number[]): boolean {
  if (digits.length % 2 !== 0) return false;
  for (let i = 0; i < digits.length; i += 2) {
    if (digits[i] !== digits[i + 1]) return false;
  }
  return true;
}

/**
 * 容易猜的组合（页面文案列出了同样的规则，修改时要同步）：
 * 1. 各位相同：1111；
 * 2. 连续递增或递减，9 和 0 视为相邻：1234、4321、7890；
 * 3. 重复的图案（4 位及以上）：1212、123123，以及成对的 1122、112233；
 * 4. 仅 4 位：1900–2099 的年份，键盘中间一列 2580、0852。
 */
export function isEasyToGuess(digits: number[]): boolean {
  if (followsStep(digits, 1, 0) || followsStep(digits, 1, 1) || followsStep(digits, 1, -1)) {
    return true;
  }
  if (digits.length < 4) return false;
  if (followsStep(digits, 2, 0) || isPairs(digits)) return true;
  if (digits.length === 6) return followsStep(digits, 3, 0);
  if (digits.length === 4) {
    const value = digits.reduce((sum, digit) => sum * 10 + digit, 0);
    return (value >= 1900 && value <= 2099) || value === 2580 || value === 852;
  }
  return false;
}

/** 符合规则的全部号码（最多 100 万个整数） */
export function buildCandidates({
  digits,
  leadingZero,
  uniqueDigits,
  excludeEasy,
}: DigitRules): number[] {
  const end = 10 ** digits;
  const result: number[] = [];
  const buffer: number[] = new Array(digits).fill(0);
  for (let value = leadingZero ? 0 : end / 10; value < end; value++) {
    if (!uniqueDigits && !excludeEasy) {
      result.push(value);
      continue;
    }
    let rest = value;
    let seen = 0;
    let hasRepeat = false;
    for (let i = digits - 1; i >= 0; i--) {
      const digit = rest % 10;
      rest = (rest - digit) / 10;
      buffer[i] = digit;
      if (seen & (1 << digit)) hasRepeat = true;
      seen |= 1 << digit;
    }
    if (uniqueDigits && hasRepeat) continue;
    if (excludeEasy && isEasyToGuess(buffer)) continue;
    result.push(value);
  }
  return result;
}

/** 从候选号码中抽取；不允许重复时 count 不能超过候选数量 */
export function drawCodes(
  candidates: number[],
  digits: number,
  count: number,
  allowDuplicates: boolean
): string[] {
  const used = new Set<number>();
  const result: string[] = [];
  while (result.length < count) {
    const value = candidates[randomInt(candidates.length)];
    if (!allowDuplicates) {
      if (used.has(value)) continue;
      used.add(value);
    }
    result.push(formatCode(value, digits));
  }
  return result;
}
