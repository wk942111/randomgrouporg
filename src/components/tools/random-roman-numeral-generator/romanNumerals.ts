import { randomInt, shuffle } from '@/utils/random';

export const ROMAN_MIN = 1;
export const ROMAN_MAX = 3999;

export type RangePresetId = 'basic' | 'clockChapter' | 'years' | 'full' | 'custom';

export interface RangePreset {
  id: Exclude<RangePresetId, 'custom'>;
  min: number;
  max: number;
}

export const ROMAN_RANGE_PRESETS: readonly RangePreset[] = [
  { id: 'basic', min: 1, max: 20 },
  { id: 'clockChapter', min: 1, max: 100 },
  { id: 'years', min: 1900, max: 2099 },
  { id: 'full', min: 1, max: 3999 },
] as const;

export interface RomanStep {
  value: number;
  symbol: string;
  isSubtractive: boolean;
}

export interface GeneratedRomanItem {
  id: string;
  value: number;
  roman: string;
  steps: RomanStep[];
  breakdown: string;
}

export interface RomanReferenceRow {
  key: string;
  symbol: string;
  value: number;
  kind: 'base' | 'subtractive';
  formula: string;
}

/** Complete ordered chart of the 7 base symbols and 6 standard subtractive pairs */
export const ROMAN_REFERENCE_ROWS: readonly RomanReferenceRow[] = [
  { key: 'I', symbol: 'I', value: 1, kind: 'base', formula: '1' },
  { key: 'IV', symbol: 'IV', value: 4, kind: 'subtractive', formula: '5 − 1' },
  { key: 'V', symbol: 'V', value: 5, kind: 'base', formula: '5' },
  { key: 'IX', symbol: 'IX', value: 9, kind: 'subtractive', formula: '10 − 1' },
  { key: 'X', symbol: 'X', value: 10, kind: 'base', formula: '10' },
  { key: 'XL', symbol: 'XL', value: 40, kind: 'subtractive', formula: '50 − 10' },
  { key: 'L', symbol: 'L', value: 50, kind: 'base', formula: '50' },
  { key: 'XC', symbol: 'XC', value: 90, kind: 'subtractive', formula: '100 − 10' },
  { key: 'C', symbol: 'C', value: 100, kind: 'base', formula: '100' },
  { key: 'CD', symbol: 'CD', value: 400, kind: 'subtractive', formula: '500 − 100' },
  { key: 'D', symbol: 'D', value: 500, kind: 'base', formula: '500' },
  { key: 'CM', symbol: 'CM', value: 900, kind: 'subtractive', formula: '1000 − 100' },
  { key: 'M', symbol: 'M', value: 1000, kind: 'base', formula: '1000' },
] as const;

const GREEDY_TOKENS: readonly { value: number; symbol: string; isSubtractive: boolean }[] = [
  { value: 1000, symbol: 'M', isSubtractive: false },
  { value: 900, symbol: 'CM', isSubtractive: true },
  { value: 500, symbol: 'D', isSubtractive: false },
  { value: 400, symbol: 'CD', isSubtractive: true },
  { value: 100, symbol: 'C', isSubtractive: false },
  { value: 90, symbol: 'XC', isSubtractive: true },
  { value: 50, symbol: 'L', isSubtractive: false },
  { value: 40, symbol: 'XL', isSubtractive: true },
  { value: 10, symbol: 'X', isSubtractive: false },
  { value: 9, symbol: 'IX', isSubtractive: true },
  { value: 5, symbol: 'V', isSubtractive: false },
  { value: 4, symbol: 'IV', isSubtractive: true },
  { value: 1, symbol: 'I', isSubtractive: false },
];

const SINGLE_SYMBOL_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

const CANONICAL_ROMAN_REGEX =
  /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

export function clampRomanValue(num: number): number {
  if (!Number.isFinite(num)) return ROMAN_MIN;
  return Math.min(ROMAN_MAX, Math.max(ROMAN_MIN, Math.trunc(num)));
}

/** Convert an integer in [1, 3999] into canonical subtractive Roman numerals */
export function toRoman(num: number): string {
  const n = Math.trunc(num);
  if (!Number.isInteger(n) || n < ROMAN_MIN || n > ROMAN_MAX) {
    return '';
  }
  let remaining = n;
  let result = '';
  for (const token of GREEDY_TOKENS) {
    while (remaining >= token.value) {
      result += token.symbol;
      remaining -= token.value;
    }
  }
  return result;
}

/**
 * Decompose an integer in [1, 3999] into additive & subtractive Roman steps.
 * Consecutive identical repeatable symbols (M, C, X, I) are grouped cleanly,
 * e.g. 1994 -> 1000(M) + 900(CM) + 90(XC) + 4(IV), 2026 -> 2000(MM) + 20(XX) + 5(V) + 1(I).
 */
export function decomposeRoman(num: number): RomanStep[] {
  const n = Math.trunc(num);
  if (!Number.isInteger(n) || n < ROMAN_MIN || n > ROMAN_MAX) {
    return [];
  }
  let remaining = n;
  const steps: RomanStep[] = [];
  for (const token of GREEDY_TOKENS) {
    let repeatCount = 0;
    while (remaining >= token.value) {
      remaining -= token.value;
      repeatCount += 1;
    }
    if (repeatCount > 0) {
      steps.push({
        value: token.value * repeatCount,
        symbol: token.symbol.repeat(repeatCount),
        isSubtractive: token.isSubtractive,
      });
    }
  }
  return steps;
}

export function formatBreakdown(num: number, steps: readonly RomanStep[] = decomposeRoman(num)): string {
  if (steps.length === 0) return '';
  return `${num} = ${steps.map((s) => `${s.value}(${s.symbol})`).join(' + ')}`;
}

export type ParseRomanResult =
  | { ok: true; value: number; canonical: string; steps: RomanStep[]; breakdown: string }
  | { ok: false; reason: 'empty' | 'invalidChars' | 'nonStandard' | 'outOfRange' };

/** Strictly validate and parse a standard subtractive Roman numeral (I..MMMCMXCIX) */
export function parseRoman(raw: string): ParseRomanResult {
  const normalized = raw.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, reason: 'empty' };
  }
  if (/[^IVXLCDM]/.test(normalized)) {
    return { ok: false, reason: 'invalidChars' };
  }
  if (/^M{4,}/.test(normalized)) {
    return { ok: false, reason: 'outOfRange' };
  }
  if (!CANONICAL_ROMAN_REGEX.test(normalized)) {
    return { ok: false, reason: 'nonStandard' };
  }

  let total = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    const curr = SINGLE_SYMBOL_VALUES[normalized[i]];
    const next = i + 1 < normalized.length ? SINGLE_SYMBOL_VALUES[normalized[i + 1]] : 0;
    if (curr < next) {
      total -= curr;
    } else {
      total += curr;
    }
  }

  if (total < ROMAN_MIN || total > ROMAN_MAX) {
    return { ok: false, reason: 'outOfRange' };
  }
  const canonical = toRoman(total);
  if (canonical !== normalized) {
    return { ok: false, reason: 'nonStandard' };
  }

  const steps = decomposeRoman(total);
  return {
    ok: true,
    value: total,
    canonical,
    steps,
    breakdown: formatBreakdown(total, steps),
  };
}

export interface GenerateRomanOptions {
  min: number;
  max: number;
  count: number;
  unique: boolean;
  batchId: number;
}

/**
 * Generate a batch of unbiased random Roman numerals using Web Crypto via `@/utils/random`.
 * When `unique` is true, uses Floyd's O(k) uniform subset sampling + Fisher-Yates shuffle.
 */
export function generateRomanBatch(options: GenerateRomanOptions): GeneratedRomanItem[] {
  const low = clampRomanValue(Math.min(options.min, options.max));
  const high = clampRomanValue(Math.max(options.min, options.max));
  const poolSize = high - low + 1;
  const requested = Math.max(1, Math.min(50, Math.trunc(options.count)));

  let values: number[];
  if (options.unique) {
    const drawCount = Math.min(requested, poolSize);
    const chosenOffsets = new Set<number>();
    for (let j = poolSize - drawCount; j < poolSize; j += 1) {
      const candidate = randomInt(j + 1);
      chosenOffsets.add(chosenOffsets.has(candidate) ? j : candidate);
    }
    values = shuffle(Array.from(chosenOffsets)).map((offset) => low + offset);
  } else {
    values = Array.from({ length: requested }, () => low + randomInt(poolSize));
  }

  return values.map((value, idx) => {
    const steps = decomposeRoman(value);
    return {
      id: `${options.batchId}-${idx}-${value}`,
      value,
      roman: toRoman(value),
      steps,
      breakdown: formatBreakdown(value, steps),
    };
  });
}
