import { randomInt, shuffle } from '@/utils/random';

export type Era = 'BC' | 'AD';
export type SortOrder = 'random' | 'asc' | 'desc';

export type ZodiacKey =
  | 'rat'
  | 'ox'
  | 'tiger'
  | 'rabbit'
  | 'dragon'
  | 'snake'
  | 'horse'
  | 'goat'
  | 'monkey'
  | 'rooster'
  | 'dog'
  | 'pig';

export type YearPresetId =
  | '1980s'
  | '1990s'
  | '2000s'
  | '20thCentury'
  | 'last100'
  | 'ancientMedieval';

export interface YearPreset {
  id: YearPresetId;
  startYear: number;
  startEra: Era;
  endYear: number;
  endEra: Era;
}

export interface GeneratedYearItem {
  id: string;
  astroYear: number;
  year: number;
  era: Era;
  century: number;
  isLeapYear: boolean;
  zodiacKey: ZodiacKey;
  sexagenaryPinyin: string;
  sexagenaryHanzi: string;
}

export interface GenerateYearsOptions {
  startYear: number;
  startEra: Era;
  endYear: number;
  endEra: Era;
  count: number;
  leapOnly: boolean;
  noRepeats: boolean;
  sortOrder: SortOrder;
}

export interface GenerateYearsResult {
  items: GeneratedYearItem[];
  totalSpan: number;
  availableCount: number;
  truncatedByUnique: boolean;
  crossesZeroGap: boolean;
  error: 'invalidRange' | 'noLeapYears' | null;
}

export const MIN_HISTORICAL_YEAR = 1;
export const MAX_HISTORICAL_YEAR = 9999;
export const MIN_COUNT = 1;
export const MAX_COUNT = 50;

export const YEAR_PRESETS: readonly YearPreset[] = [
  { id: '1980s', startYear: 1980, startEra: 'AD', endYear: 1989, endEra: 'AD' },
  { id: '1990s', startYear: 1990, startEra: 'AD', endYear: 1999, endEra: 'AD' },
  { id: '2000s', startYear: 2000, startEra: 'AD', endYear: 2009, endEra: 'AD' },
  { id: '20thCentury', startYear: 1901, startEra: 'AD', endYear: 2000, endEra: 'AD' },
  { id: 'last100', startYear: 1927, startEra: 'AD', endYear: 2026, endEra: 'AD' },
  { id: 'ancientMedieval', startYear: 500, startEra: 'BC', endYear: 1500, endEra: 'AD' },
] as const;

const ZODIAC_KEYS: readonly ZodiacKey[] = [
  'rat',
  'ox',
  'tiger',
  'rabbit',
  'dragon',
  'snake',
  'horse',
  'goat',
  'monkey',
  'rooster',
  'dog',
  'pig',
] as const;

const HEAVENLY_STEMS_HANZI = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
const EARTHLY_BRANCHES_HANZI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

const HEAVENLY_STEMS_PINYIN = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'] as const;
const EARTHLY_BRANCHES_PINYIN = [
  'Zi',
  'Chou',
  'Yin',
  'Mao',
  'Chen',
  'Si',
  'Wu',
  'Wei',
  'Shen',
  'You',
  'Xu',
  'Hai',
] as const;

/** Clamp historical year number to safe positive integer bounds [1, 9999]. */
export function clampHistoricalYear(value: number): number {
  if (!Number.isFinite(value)) return MIN_HISTORICAL_YEAR;
  const rounded = Math.trunc(Math.abs(value));
  if (rounded < MIN_HISTORICAL_YEAR) return MIN_HISTORICAL_YEAR;
  if (rounded > MAX_HISTORICAL_YEAR) return MAX_HISTORICAL_YEAR;
  return rounded;
}

/**
 * Convert historical year (no Year 0: 1 BC immediately precedes 1 AD)
 * to continuous astronomical year numbering (1 BC = 0, 2 BC = -1, 1 AD = 1).
 */
export function toAstronomicalYear(year: number, era: Era): number {
  const safeYear = clampHistoricalYear(year);
  return era === 'BC' ? 1 - safeYear : safeYear;
}

/**
 * Convert astronomical year back to historical year + era (skipping Year 0).
 */
export function fromAstronomicalYear(astroYear: number): { year: number; era: Era } {
  if (astroYear >= 1) {
    return { year: astroYear, era: 'AD' };
  }
  return { year: 1 - astroYear, era: 'BC' };
}

/**
 * Strict proleptic Gregorian leap-year rule on astronomical year:
 * divisible by 4 and not 100, or divisible by 400.
 */
export function isGregorianLeapYear(astroYear: number): boolean {
  return (astroYear % 4 === 0 && astroYear % 100 !== 0) || astroYear % 400 === 0;
}

/** Compute 1-based century number from positive historical year (e.g. 2000 -> 20, 2001 -> 21). */
export function getCenturyNumber(year: number): number {
  const safeYear = clampHistoricalYear(year);
  return Math.floor((safeYear - 1) / 100) + 1;
}

/** Compute localized zodiac key and sexagenary cycle label from astronomical year. */
export function getZodiacAndSexagenary(astroYear: number): {
  zodiacKey: ZodiacKey;
  sexagenaryPinyin: string;
  sexagenaryHanzi: string;
} {
  const branchIndex = (((astroYear - 4) % 12) + 12) % 12;
  const stemIndex = (((astroYear - 4) % 10) + 10) % 10;
  return {
    zodiacKey: ZODIAC_KEYS[branchIndex],
    sexagenaryPinyin: `${HEAVENLY_STEMS_PINYIN[stemIndex]}-${EARTHLY_BRANCHES_PINYIN[branchIndex]}`,
    sexagenaryHanzi: `${HEAVENLY_STEMS_HANZI[stemIndex]}${EARTHLY_BRANCHES_HANZI[branchIndex]}`,
  };
}

/** Build full metadata item for an astronomical year. */
export function buildYearItem(astroYear: number, index: number): GeneratedYearItem {
  const { year, era } = fromAstronomicalYear(astroYear);
  const { zodiacKey, sexagenaryPinyin, sexagenaryHanzi } = getZodiacAndSexagenary(astroYear);
  return {
    id: `${astroYear}-${index}`,
    astroYear,
    year,
    era,
    century: getCenturyNumber(year),
    isLeapYear: isGregorianLeapYear(astroYear),
    zodiacKey,
    sexagenaryPinyin,
    sexagenaryHanzi,
  };
}

/** Inspect range statistics without mutating state. */
export function inspectYearRange(
  startYear: number,
  startEra: Era,
  endYear: number,
  endEra: Era
): {
  valid: boolean;
  minAstro: number;
  maxAstro: number;
  totalSpan: number;
  leapCount: number;
  crossesZeroGap: boolean;
} {
  const minAstro = toAstronomicalYear(startYear, startEra);
  const maxAstro = toAstronomicalYear(endYear, endEra);
  if (minAstro > maxAstro) {
    return {
      valid: false,
      minAstro,
      maxAstro,
      totalSpan: 0,
      leapCount: 0,
      crossesZeroGap: false,
    };
  }
  const totalSpan = maxAstro - minAstro + 1;
  let leapCount = 0;
  for (let y = minAstro; y <= maxAstro; y++) {
    if (isGregorianLeapYear(y)) leapCount++;
  }
  return {
    valid: true,
    minAstro,
    maxAstro,
    totalSpan,
    leapCount,
    crossesZeroGap: minAstro <= 0 && maxAstro >= 1,
  };
}

/**
 * Draw 1–50 random historical years using Web Crypto rejection sampling
 * via `@/utils/random` (`randomInt` / `shuffle`).
 */
export function generateRandomYears(options: GenerateYearsOptions): GenerateYearsResult {
  const safeCount = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.trunc(options.count) || 1));
  const range = inspectYearRange(
    options.startYear,
    options.startEra,
    options.endYear,
    options.endEra
  );

  if (!range.valid) {
    return {
      items: [],
      totalSpan: 0,
      availableCount: 0,
      truncatedByUnique: false,
      crossesZeroGap: false,
      error: 'invalidRange',
    };
  }

  const candidates: number[] = [];
  for (let y = range.minAstro; y <= range.maxAstro; y++) {
    if (!options.leapOnly || isGregorianLeapYear(y)) {
      candidates.push(y);
    }
  }

  if (candidates.length === 0) {
    return {
      items: [],
      totalSpan: range.totalSpan,
      availableCount: 0,
      truncatedByUnique: false,
      crossesZeroGap: range.crossesZeroGap,
      error: 'noLeapYears',
    };
  }

  let pickedAstro: number[] = [];
  let truncatedByUnique = false;

  if (options.noRepeats) {
    const drawCount = Math.min(safeCount, candidates.length);
    truncatedByUnique = drawCount < safeCount;

    if (candidates.length <= 512) {
      pickedAstro = shuffle(candidates).slice(0, drawCount);
    } else {
      // Partial Fisher–Yates using rejection-sampled randomInt for O(drawCount) speed
      const pool = [...candidates];
      for (let i = 0; i < drawCount; i++) {
        const j = i + randomInt(pool.length - i);
        const tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
        pickedAstro.push(pool[i]);
      }
    }
  } else {
    for (let i = 0; i < safeCount; i++) {
      pickedAstro.push(candidates[randomInt(candidates.length)]);
    }
  }

  if (options.sortOrder === 'asc') {
    pickedAstro.sort((a, b) => a - b);
  } else if (options.sortOrder === 'desc') {
    pickedAstro.sort((a, b) => b - a);
  }

  const items = pickedAstro.map((astroYear, idx) => buildYearItem(astroYear, idx));

  return {
    items,
    totalSpan: range.totalSpan,
    availableCount: candidates.length,
    truncatedByUnique,
    crossesZeroGap: range.crossesZeroGap,
    error: null,
  };
}

/** Escape a single CSV cell safely. */
function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Build a newline-separated plain text list of formatted years. */
export function buildYearsTextList(
  items: readonly GeneratedYearItem[],
  formatYearLabel: (item: GeneratedYearItem) => string
): string {
  return items.map((item) => formatYearLabel(item)).join('\n');
}

/** Build UTF-8 CSV content for copy or download. */
export function buildYearsCsv(
  items: readonly GeneratedYearItem[],
  headers: {
    year: string;
    era: string;
    century: string;
    leapYear: string;
    zodiac: string;
    sexagenary: string;
  },
  formatters: {
    formatYear: (item: GeneratedYearItem) => string;
    formatEra: (era: Era) => string;
    formatCentury: (item: GeneratedYearItem) => string;
    formatLeap: (isLeap: boolean) => string;
    formatZodiac: (zodiacKey: ZodiacKey) => string;
  }
): string {
  const headerRow = [
    headers.year,
    headers.era,
    headers.century,
    headers.leapYear,
    headers.zodiac,
    headers.sexagenary,
  ]
    .map(escapeCsvCell)
    .join(',');

  const rows = items.map((item) =>
    [
      formatters.formatYear(item),
      formatters.formatEra(item.era),
      formatters.formatCentury(item),
      formatters.formatLeap(item.isLeapYear),
      formatters.formatZodiac(item.zodiacKey),
      `${item.sexagenaryHanzi} (${item.sexagenaryPinyin})`,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headerRow, ...rows].join('\n');
}
