import { randomInt } from '@/utils/random';

/** ISO 3779 valid VIN characters (33 chars; excludes I, O, Q) */
export const VIN_VALID_CHARS = '0123456789ABCDEFGHJKLMNPRSTUVWXYZ';
export const VIN_VALID_LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const VIN_DIGITS = '0123456789';

/** ISO 3779 / 49 CFR 565 character transliteration values */
export const VIN_TRANSLITERATION: Record<string, number> = {
  '0': 0,
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  E: 5,
  F: 6,
  G: 7,
  H: 8,
  J: 1,
  K: 2,
  L: 3,
  M: 4,
  N: 5,
  P: 7,
  R: 9,
  S: 2,
  T: 3,
  U: 4,
  V: 5,
  W: 6,
  X: 7,
  Y: 8,
  Z: 9,
};

/** Fixed ISO 3779 positional weights for positions 1..17 */
export const VIN_POSITION_WEIGHTS: readonly number[] = [
  8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2,
];

/** 30-year model year code cycle (excludes I, O, Q, U, Z, 0) covering 1980-2039 */
export const VIN_YEAR_CODES: readonly string[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K',
  'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V', 'W', 'X',
  'Y', '1', '2', '3', '4', '5', '6', '7', '8', '9',
];

export const VIN_MIN_YEAR = 1980;
export const VIN_MAX_YEAR = 2039;

export type VinRegionPreset = 'test' | 'northAmerica' | 'europe' | 'asia' | 'any';

export type VinDecodedRegion =
  | 'africa'
  | 'asia'
  | 'europe'
  | 'northAmerica'
  | 'oceania'
  | 'southAmerica'
  | 'unknown';

/** Synthetic QA/test WMI prefixes grouped by ISO 3779 world region */
export const VIN_WMI_PRESETS: Record<Exclude<VinRegionPreset, 'any'>, readonly string[]> = {
  test: ['1XX', '5XX', 'WXX', 'JXX', '9XX', 'ZXX', '1TA', '5TA'],
  northAmerica: ['1TA', '1US', '1TS', '2CA', '3MX', '4NA', '5EV', '5US'],
  europe: ['WDE', 'WTA', 'VFR', 'SGB', 'ZTR', 'YSE', 'XNL', 'TPL'],
  asia: ['JJP', 'JTA', 'KKR', 'LCN', 'MTH', 'NTR', 'PPH', 'RTA'],
};

export interface VinModelYearOption {
  year: number;
  code: string;
}

export const VIN_MODEL_YEAR_OPTIONS: readonly VinModelYearOption[] = Array.from(
  { length: VIN_MAX_YEAR - VIN_MIN_YEAR + 1 },
  (_, idx) => {
    const year = VIN_MAX_YEAR - idx;
    const code = VIN_YEAR_CODES[(year - VIN_MIN_YEAR) % 30];
    return { year, code };
  },
);

export interface VinRecord {
  vin: string;
  wmi: string;
  vds: string;
  checkDigit: string;
  yearCode: string;
  modelYear: number;
  plantCode: string;
  serialNumber: string;
  region: VinDecodedRegion;
  weightedSum: number;
  remainder: number;
}

export interface VinCharBreakdown {
  position: number;
  char: string;
  transliterated: number | null;
  weight: number;
  product: number | null;
}

export interface VinValidationResult {
  normalized: string;
  length: number;
  hasValidLength: boolean;
  forbiddenChars: string[];
  invalidChars: string[];
  isStructurallyValid: boolean;
  actualCheckDigit: string;
  expectedCheckDigit: string | null;
  isCheckDigitValid: boolean;
  weightedSum: number | null;
  remainder: number | null;
  wmi: string;
  vds: string;
  yearCode: string;
  possibleYears: number[];
  resolvedYear: number | null;
  plantCode: string;
  serialNumber: string;
  region: VinDecodedRegion;
  breakdown: VinCharBreakdown[];
}

function pickChar(alphabet: string): string {
  return alphabet[randomInt(alphabet.length)];
}

/** Return the ISO 3779 10th-position year code for a year between 1980 and 2039 */
export function getYearCode(year: number): string {
  const clamped = Math.min(VIN_MAX_YEAR, Math.max(VIN_MIN_YEAR, Math.floor(year)));
  return VIN_YEAR_CODES[(clamped - VIN_MIN_YEAR) % 30];
}

/** Decode candidate years (1980-2039) from a 10th-position code and optional 7th-position char */
export function decodeModelYears(
  yearCode: string,
  pos7Char?: string,
): { possibleYears: number[]; resolvedYear: number | null } {
  const idx = VIN_YEAR_CODES.indexOf(yearCode.toUpperCase());
  if (idx === -1) {
    return { possibleYears: [], resolvedYear: null };
  }
  const earlyYear = VIN_MIN_YEAR + idx; // 1980-2009
  const modernYear = earlyYear + 30; // 2010-2039
  const possibleYears = [earlyYear, modernYear];

  if (pos7Char) {
    if (/^[0-9]$/.test(pos7Char)) {
      return { possibleYears, resolvedYear: earlyYear };
    }
    if (/^[A-HJ-NPR-Z]$/.test(pos7Char.toUpperCase())) {
      return { possibleYears, resolvedYear: modernYear };
    }
  }
  return { possibleYears, resolvedYear: null };
}

/** Decode geographic region from 1st WMI character per ISO 3779 */
export function decodeVinRegion(firstChar: string): VinDecodedRegion {
  if (!firstChar) return 'unknown';
  const c = firstChar.toUpperCase();
  if (c >= 'A' && c <= 'H') return 'africa';
  if (c >= 'J' && c <= 'R') return 'asia';
  if (c >= 'S' && c <= 'Z') return 'europe';
  if (c >= '1' && c <= '5') return 'northAmerica';
  if (c === '6' || c === '7') return 'oceania';
  if (c === '8' || c === '9') return 'southAmerica';
  return 'unknown';
}

/** Compute weighted sum, remainder, and ISO 3779 9th-position check digit */
export function computeVinCheckDigit(vin17: string): {
  checkDigit: string;
  weightedSum: number;
  remainder: number;
} {
  const upper = vin17.toUpperCase();
  let weightedSum = 0;
  for (let i = 0; i < 17; i++) {
    const val = VIN_TRANSLITERATION[upper[i]] ?? 0;
    weightedSum += val * VIN_POSITION_WEIGHTS[i];
  }
  const remainder = weightedSum % 11;
  const checkDigit = remainder === 10 ? 'X' : String(remainder);
  return { checkDigit, weightedSum, remainder };
}

/** Sanitize a custom WMI prefix to at most 3 valid ISO 3779 characters */
export function sanitizeCustomWmi(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^0-9A-HJ-NPR-Z]/g, '')
    .slice(0, 3);
}

/** Deterministic SSR-safe valid sample VIN (ISO 3779 compliant) */
export function createDefaultSampleVin(): VinRecord {
  const wmi = '1TA';
  const vds = '4B8G2'; // pos 7 = 'G' (letter -> 2010-2039)
  const modelYear = 2026;
  const yearCode = getYearCode(modelYear); // 'T'
  const plantCode = 'A';
  const serialNumber = '104829';
  const draft = `${wmi}${vds}0${yearCode}${plantCode}${serialNumber}`;
  const { checkDigit, weightedSum, remainder } = computeVinCheckDigit(draft);
  const vin = `${wmi}${vds}${checkDigit}${yearCode}${plantCode}${serialNumber}`;
  return {
    vin,
    wmi,
    vds,
    checkDigit,
    yearCode,
    modelYear,
    plantCode,
    serialNumber,
    region: decodeVinRegion(wmi[0]),
    weightedSum,
    remainder,
  };
}

export interface GenerateVinOptions {
  regionPreset: VinRegionPreset;
  year: number | 'random';
  customWmi?: string;
}

/** Generate a single ISO 3779 compliant 17-character synthetic test VIN */
export function generateVin(options: GenerateVinOptions): VinRecord {
  const cleanedCustom = sanitizeCustomWmi(options.customWmi ?? '');
  let wmi = '';

  if (cleanedCustom.length === 3) {
    wmi = cleanedCustom;
  } else {
    const pool =
      options.regionPreset === 'any'
        ? [
            ...VIN_WMI_PRESETS.test,
            ...VIN_WMI_PRESETS.northAmerica,
            ...VIN_WMI_PRESETS.europe,
            ...VIN_WMI_PRESETS.asia,
          ]
        : VIN_WMI_PRESETS[options.regionPreset];
    const baseWmi = pool[randomInt(pool.length)];
    wmi =
      cleanedCustom.length > 0
        ? (cleanedCustom + baseWmi.slice(cleanedCustom.length)).slice(0, 3)
        : baseWmi;
  }

  const modelYear =
    options.year === 'random'
      ? VIN_MIN_YEAR + randomInt(VIN_MAX_YEAR - VIN_MIN_YEAR + 1)
      : Math.min(VIN_MAX_YEAR, Math.max(VIN_MIN_YEAR, options.year));
  const yearCode = getYearCode(modelYear);

  // VDS: positions 4, 5, 6, 7, 8 (indices 3..7)
  // Per 49 CFR 565: pos 7 numeric => 1980-2009; pos 7 alphabetic => 2010-2039
  const pos4 = pickChar(VIN_VALID_CHARS);
  const pos5 = pickChar(VIN_VALID_CHARS);
  const pos6 = pickChar(VIN_VALID_CHARS);
  const pos7 = modelYear >= 2010 ? pickChar(VIN_VALID_LETTERS) : pickChar(VIN_DIGITS);
  const pos8 = pickChar(VIN_VALID_CHARS);
  const vds = `${pos4}${pos5}${pos6}${pos7}${pos8}`;

  const plantCode = pickChar(VIN_VALID_CHARS);

  let serialNumber = '';
  for (let i = 0; i < 6; i++) {
    serialNumber += pickChar(VIN_DIGITS);
  }

  const draft = `${wmi}${vds}0${yearCode}${plantCode}${serialNumber}`;
  const { checkDigit, weightedSum, remainder } = computeVinCheckDigit(draft);
  const vin = `${wmi}${vds}${checkDigit}${yearCode}${plantCode}${serialNumber}`;

  return {
    vin,
    wmi,
    vds,
    checkDigit,
    yearCode,
    modelYear,
    plantCode,
    serialNumber,
    region: decodeVinRegion(wmi[0]),
    weightedSum,
    remainder,
  };
}

/** Generate a batch of 1..100 unique ISO 3779 synthetic test VINs */
export function generateVinBatch(count: number, options: GenerateVinOptions): VinRecord[] {
  const safeCount = Math.min(100, Math.max(1, Math.floor(count)));
  const seen = new Set<string>();
  const results: VinRecord[] = [];
  let attempts = 0;
  const maxAttempts = safeCount * 5;

  while (results.length < safeCount && attempts < maxAttempts) {
    attempts += 1;
    const record = generateVin(options);
    if (!seen.has(record.vin)) {
      seen.add(record.vin);
      results.push(record);
    }
  }
  return results;
}

/** Validate and parse any candidate 17-character VIN string */
export function parseAndValidateVin(rawInput: string): VinValidationResult {
  const normalized = rawInput.toUpperCase().replace(/[\s-]+/g, '');
  const length = normalized.length;
  const hasValidLength = length === 17;

  const forbiddenSet = new Set<string>();
  const invalidSet = new Set<string>();

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (ch === 'I' || ch === 'O' || ch === 'Q') {
      forbiddenSet.add(ch);
    } else if (VIN_TRANSLITERATION[ch] === undefined) {
      invalidSet.add(ch);
    }
  }

  const forbiddenChars = Array.from(forbiddenSet);
  const invalidChars = Array.from(invalidSet);
  const isStructurallyValid =
    hasValidLength && forbiddenChars.length === 0 && invalidChars.length === 0;

  const wmi = normalized.slice(0, 3);
  const vds = normalized.slice(3, 8);
  const actualCheckDigit = normalized[8] ?? '';
  const yearCode = normalized[9] ?? '';
  const plantCode = normalized[10] ?? '';
  const serialNumber = normalized.slice(11, 17);
  const region = decodeVinRegion(wmi[0] ?? '');

  const { possibleYears, resolvedYear } = decodeModelYears(yearCode, normalized[6]);

  const breakdown: VinCharBreakdown[] = Array.from(
    { length: Math.min(17, normalized.length) },
    (_, i) => {
      const ch = normalized[i];
      const weight = VIN_POSITION_WEIGHTS[i];
      const transliterated = VIN_TRANSLITERATION[ch] ?? null;
      const product = transliterated !== null ? transliterated * weight : null;
      return {
        position: i + 1,
        char: ch,
        transliterated,
        weight,
        product,
      };
    },
  );

  if (!isStructurallyValid) {
    return {
      normalized,
      length,
      hasValidLength,
      forbiddenChars,
      invalidChars,
      isStructurallyValid,
      actualCheckDigit,
      expectedCheckDigit: null,
      isCheckDigitValid: false,
      weightedSum: null,
      remainder: null,
      wmi,
      vds,
      yearCode,
      possibleYears,
      resolvedYear,
      plantCode,
      serialNumber,
      region,
      breakdown,
    };
  }

  const { checkDigit, weightedSum, remainder } = computeVinCheckDigit(normalized);
  const isCheckDigitValid = actualCheckDigit === checkDigit;

  return {
    normalized,
    length,
    hasValidLength,
    forbiddenChars,
    invalidChars,
    isStructurallyValid,
    actualCheckDigit,
    expectedCheckDigit: checkDigit,
    isCheckDigitValid,
    weightedSum,
    remainder,
    wmi,
    vds,
    yearCode,
    possibleYears,
    resolvedYear,
    plantCode,
    serialNumber,
    region,
    breakdown,
  };
}

export function formatVinsAsTxt(records: readonly VinRecord[]): string {
  return records.map((r) => r.vin).join('\n');
}

export function formatVinsAsCsv(records: readonly VinRecord[]): string {
  const header =
    'vin,wmi,vds,check_digit,year_code,model_year,plant_code,serial_number,region';
  const rows = records.map(
    (r) =>
      `${r.vin},${r.wmi},${r.vds},${r.checkDigit},${r.yearCode},${r.modelYear},${r.plantCode},${r.serialNumber},${r.region}`,
  );
  return [header, ...rows].join('\n');
}

export function formatVinsAsJson(records: readonly VinRecord[]): string {
  const payload = records.map((r) => ({
    vin: r.vin,
    wmi: r.wmi,
    vds: r.vds,
    checkDigit: r.checkDigit,
    yearCode: r.yearCode,
    modelYear: r.modelYear,
    plantCode: r.plantCode,
    serialNumber: r.serialNumber,
    region: r.region,
    validIso3779: true,
  }));
  return JSON.stringify(payload, null, 2);
}
