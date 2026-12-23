import { randomInt } from '@/utils/random';
import { csvCell } from '@/utils/download';

export type UkPostcodeFormat =
  | 'A9 9AA'
  | 'A99 9AA'
  | 'A9A 9AA'
  | 'AA9 9AA'
  | 'AA99 9AA'
  | 'AA9A 9AA';

export type UkNation = 'england' | 'scotland' | 'wales' | 'northernIreland';

export type UkGenerationMode = 'realAreas' | 'synthetic';

export interface UkAreaConfig {
  prefix: string;
  city: string;
  nation: UkNation;
  formats: readonly UkPostcodeFormat[];
  featured?: boolean;
}

export interface GeneratedUkPostcode {
  id: number;
  postcode: string;
  outward: string;
  inward: string;
  format: UkPostcodeFormat;
  areaPrefix: string;
  areaCity: string | null;
  nation: UkNation | null;
  mode: UkGenerationMode;
  bs7666Valid: boolean;
}

export interface UkPostcodeValidationResult {
  normalized: string;
  strictValid: boolean;
  looseValid: boolean;
  format: UkPostcodeFormat | null;
  outward: string | null;
  inward: string | null;
  reasonCode:
    | 'empty'
    | 'pass'
    | 'length'
    | 'firstChar'
    | 'secondChar'
    | 'thirdChar'
    | 'fourthChar'
    | 'inwardDigit'
    | 'inwardLetters'
    | 'structure';
}

export const ALL_UK_FORMATS: readonly UkPostcodeFormat[] = [
  'A9 9AA',
  'A99 9AA',
  'A9A 9AA',
  'AA9 9AA',
  'AA99 9AA',
  'AA9A 9AA',
] as const;

/** Official BS 7666 / Royal Mail position character whitelists */
export const FIRST_POS_LETTERS = 'ABCDEFGHIJKLMNOPRSTUWYZ'; // Excludes Q, V, X
export const SECOND_POS_LETTERS = 'ABCDEFGHKLMNOPQRSTUVWXY'; // Excludes I, J, Z
export const THIRD_POS_A9A_LETTERS = 'ABCDEFGHJKPSTUW'; // Official A9A 3rd-position set
export const FOURTH_POS_AA9A_LETTERS = 'ABEHMNPRVWXY'; // Official AA9A 4th-position set
export const INWARD_UNIT_LETTERS = 'ABDEFGHJLNPQRSTUWXYZ'; // Excludes C, I, K, M, O, V
const DIGITS = '0123456789';

/** Official BS 7666 strict regex and loose structural regex for QA comparison */
export const UK_POSTCODE_STRICT_REGEX =
  /^(?:[A-PR-UWYZ][0-9][0-9]?|[A-PR-UWYZ][A-HK-Y][0-9][0-9]?|[A-PR-UWYZ][0-9][ABCDEFGHJKPSTUW]|[A-PR-UWYZ][A-HK-Y][0-9][ABEHMNPRVWXY])\s?[0-9][ABD-HJLNP-UW-Z]{2}$/i;

export const UK_POSTCODE_LOOSE_REGEX = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$/i;

/** Representative real UK Postcode Areas mapped to nations & allowed BS 7666 formats */
export const UK_POSTCODE_AREAS: readonly UkAreaConfig[] = [
  // Featured major hubs
  { prefix: 'SW', city: 'London (South West)', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA', 'AA9A 9AA'], featured: true },
  { prefix: 'EC', city: 'London (City East)', nation: 'england', formats: ['AA9 9AA', 'AA9A 9AA'], featured: true },
  { prefix: 'WC', city: 'London (City West)', nation: 'england', formats: ['AA9 9AA', 'AA9A 9AA'], featured: true },
  { prefix: 'W', city: 'London (West)', nation: 'england', formats: ['A9 9AA', 'A99 9AA', 'A9A 9AA'], featured: true },
  { prefix: 'E', city: 'London (East)', nation: 'england', formats: ['A9 9AA', 'A99 9AA', 'A9A 9AA'], featured: true },
  { prefix: 'N', city: 'London (North)', nation: 'england', formats: ['A9 9AA', 'A99 9AA', 'A9A 9AA'], featured: true },
  { prefix: 'NW', city: 'London (North West)', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA', 'AA9A 9AA'], featured: true },
  { prefix: 'SE', city: 'London (South East)', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA', 'AA9A 9AA'], featured: true },
  { prefix: 'M', city: 'Manchester', nation: 'england', formats: ['A9 9AA', 'A99 9AA'], featured: true },
  { prefix: 'B', city: 'Birmingham', nation: 'england', formats: ['A9 9AA', 'A99 9AA'], featured: true },
  { prefix: 'EH', city: 'Edinburgh', nation: 'scotland', formats: ['AA9 9AA', 'AA99 9AA'], featured: true },
  { prefix: 'BT', city: 'Belfast', nation: 'northernIreland', formats: ['AA9 9AA', 'AA99 9AA'], featured: true },
  { prefix: 'CF', city: 'Cardiff', nation: 'wales', formats: ['AA9 9AA', 'AA99 9AA'], featured: true },
  // Additional England areas
  { prefix: 'L', city: 'Liverpool', nation: 'england', formats: ['A9 9AA', 'A99 9AA'] },
  { prefix: 'LS', city: 'Leeds', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'S', city: 'Sheffield', nation: 'england', formats: ['A9 9AA', 'A99 9AA'] },
  { prefix: 'BS', city: 'Bristol', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'OX', city: 'Oxford', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'CB', city: 'Cambridge', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'BN', city: 'Brighton', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'NE', city: 'Newcastle upon Tyne', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'CR', city: 'Croydon', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'DN', city: 'Doncaster', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'NG', city: 'Nottingham', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'LE', city: 'Leicester', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'RG', city: 'Reading', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'SO', city: 'Southampton', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'YO', city: 'York', nation: 'england', formats: ['AA9 9AA', 'AA99 9AA'] },
  // Additional Scotland areas
  { prefix: 'G', city: 'Glasgow', nation: 'scotland', formats: ['A9 9AA', 'A99 9AA'] },
  { prefix: 'AB', city: 'Aberdeen', nation: 'scotland', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'DD', city: 'Dundee', nation: 'scotland', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'IV', city: 'Inverness', nation: 'scotland', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'FK', city: 'Falkirk', nation: 'scotland', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'PH', city: 'Perth', nation: 'scotland', formats: ['AA9 9AA', 'AA99 9AA'] },
  // Additional Wales areas
  { prefix: 'SA', city: 'Swansea', nation: 'wales', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'NP', city: 'Newport', nation: 'wales', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'LL', city: 'Llandudno', nation: 'wales', formats: ['AA9 9AA', 'AA99 9AA'] },
  { prefix: 'LD', city: 'Llandrindod Wells', nation: 'wales', formats: ['AA9 9AA'] },
];

function pickChar(charset: string): string {
  return charset[randomInt(charset.length)];
}

function pickNonZeroDigit(): string {
  return String(1 + randomInt(9));
}

function generateInwardCode(): string {
  return `${pickChar(DIGITS)}${pickChar(INWARD_UNIT_LETTERS)}${pickChar(INWARD_UNIT_LETTERS)}`;
}

function generateOutwardForFormat(format: UkPostcodeFormat, fixedArea?: string): string {
  const isTwoLetter = format.startsWith('AA');
  const area =
    fixedArea ??
    (isTwoLetter
      ? `${pickChar(FIRST_POS_LETTERS)}${pickChar(SECOND_POS_LETTERS)}`
      : pickChar(FIRST_POS_LETTERS));

  switch (format) {
    case 'A9 9AA':
    case 'AA9 9AA':
      return `${area}${pickNonZeroDigit()}`;
    case 'A99 9AA':
    case 'AA99 9AA':
      return `${area}${pickNonZeroDigit()}${pickChar(DIGITS)}`;
    case 'A9A 9AA':
      return `${area}${pickNonZeroDigit()}${pickChar(THIRD_POS_A9A_LETTERS)}`;
    case 'AA9A 9AA':
      return `${area}${pickNonZeroDigit()}${pickChar(FOURTH_POS_AA9A_LETTERS)}`;
  }
}

export interface GenerateUkPostcodeOptions {
  mode: UkGenerationMode;
  count: number;
  nation: UkNation | 'all';
  areaPrefix: string | 'all';
  format: UkPostcodeFormat | 'all';
  includeSpace: boolean;
}

export function getMatchingUkAreas(
  nation: UkNation | 'all',
  areaPrefix: string | 'all',
  format: UkPostcodeFormat | 'all',
): UkAreaConfig[] {
  return UK_POSTCODE_AREAS.filter((area) => {
    if (nation !== 'all' && area.nation !== nation) return false;
    if (areaPrefix !== 'all' && area.prefix !== areaPrefix) return false;
    if (format !== 'all' && !area.formats.includes(format)) return false;
    return true;
  });
}

export function generateUkPostcodes(options: GenerateUkPostcodeOptions): GeneratedUkPostcode[] {
  const safeCount = Math.max(1, Math.min(500, Math.floor(options.count) || 1));
  const results: GeneratedUkPostcode[] = [];

  if (options.mode === 'realAreas') {
    const candidates = getMatchingUkAreas(options.nation, options.areaPrefix, options.format);
    if (candidates.length === 0) return [];

    for (let i = 0; i < safeCount; i++) {
      const area = candidates[randomInt(candidates.length)];
      const format =
        options.format !== 'all'
          ? options.format
          : area.formats[randomInt(area.formats.length)];
      const outward = generateOutwardForFormat(format, area.prefix);
      const inward = generateInwardCode();
      const postcode = options.includeSpace ? `${outward} ${inward}` : `${outward}${inward}`;

      results.push({
        id: i + 1,
        postcode,
        outward,
        inward,
        format,
        areaPrefix: area.prefix,
        areaCity: area.city,
        nation: area.nation,
        mode: 'realAreas',
        bs7666Valid: UK_POSTCODE_STRICT_REGEX.test(postcode),
      });
    }
    return results;
  }

  // Pure BS 7666 synthetic mode
  for (let i = 0; i < safeCount; i++) {
    const format =
      options.format !== 'all'
        ? options.format
        : ALL_UK_FORMATS[randomInt(ALL_UK_FORMATS.length)];
    const outward = generateOutwardForFormat(format);
    const inward = generateInwardCode();
    const postcode = options.includeSpace ? `${outward} ${inward}` : `${outward}${inward}`;
    const areaPrefix = format.startsWith('AA') ? outward.slice(0, 2) : outward.slice(0, 1);

    results.push({
      id: i + 1,
      postcode,
      outward,
      inward,
      format,
      areaPrefix,
      areaCity: null,
      nation: null,
      mode: 'synthetic',
      bs7666Valid: UK_POSTCODE_STRICT_REGEX.test(postcode),
    });
  }

  return results;
}

/** Deterministic SSR-safe initial showcase batch covering all 4 UK nations and 6 formats */
export const INITIAL_UK_POSTCODES: readonly GeneratedUkPostcode[] = [
  { id: 1, postcode: 'SW1A 2AA', outward: 'SW1A', inward: '2AA', format: 'AA9A 9AA', areaPrefix: 'SW', areaCity: 'London (South West)', nation: 'england', mode: 'realAreas', bs7666Valid: true },
  { id: 2, postcode: 'M1 1AE', outward: 'M1', inward: '1AE', format: 'A9 9AA', areaPrefix: 'M', areaCity: 'Manchester', nation: 'england', mode: 'realAreas', bs7666Valid: true },
  { id: 3, postcode: 'B33 8TH', outward: 'B33', inward: '8TH', format: 'A99 9AA', areaPrefix: 'B', areaCity: 'Birmingham', nation: 'england', mode: 'realAreas', bs7666Valid: true },
  { id: 4, postcode: 'W1A 0AX', outward: 'W1A', inward: '0AX', format: 'A9A 9AA', areaPrefix: 'W', areaCity: 'London (West)', nation: 'england', mode: 'realAreas', bs7666Valid: true },
  { id: 5, postcode: 'EH1 1YZ', outward: 'EH1', inward: '1YZ', format: 'AA9 9AA', areaPrefix: 'EH', areaCity: 'Edinburgh', nation: 'scotland', mode: 'realAreas', bs7666Valid: true },
  { id: 6, postcode: 'CF10 3NQ', outward: 'CF10', inward: '3NQ', format: 'AA99 9AA', areaPrefix: 'CF', areaCity: 'Cardiff', nation: 'wales', mode: 'realAreas', bs7666Valid: true },
  { id: 7, postcode: 'BT1 5GS', outward: 'BT1', inward: '5GS', format: 'AA9 9AA', areaPrefix: 'BT', areaCity: 'Belfast', nation: 'northernIreland', mode: 'realAreas', bs7666Valid: true },
  { id: 8, postcode: 'EC1A 1BB', outward: 'EC1A', inward: '1BB', format: 'AA9A 9AA', areaPrefix: 'EC', areaCity: 'London (City East)', nation: 'england', mode: 'realAreas', bs7666Valid: true },
  { id: 9, postcode: 'G12 8QQ', outward: 'G12', inward: '8QQ', format: 'A99 9AA', areaPrefix: 'G', areaCity: 'Glasgow', nation: 'scotland', mode: 'realAreas', bs7666Valid: true },
  { id: 10, postcode: 'L1 8JQ', outward: 'L1', inward: '8JQ', format: 'A9 9AA', areaPrefix: 'L', areaCity: 'Liverpool', nation: 'england', mode: 'realAreas', bs7666Valid: true },
];

export function detectUkPostcodeFormat(compact: string): UkPostcodeFormat | null {
  if (!/^[A-Z0-9]{5,7}$/.test(compact)) return null;
  const outward = compact.slice(0, -3);
  const inward = compact.slice(-3);
  if (!/^[0-9][A-Z]{2}$/.test(inward)) return null;

  if (/^[A-Z][0-9]$/.test(outward)) return 'A9 9AA';
  if (/^[A-Z][0-9]{2}$/.test(outward)) return 'A99 9AA';
  if (/^[A-Z][0-9][A-Z]$/.test(outward)) return 'A9A 9AA';
  if (/^[A-Z]{2}[0-9]$/.test(outward)) return 'AA9 9AA';
  if (/^[A-Z]{2}[0-9]{2}$/.test(outward)) return 'AA99 9AA';
  if (/^[A-Z]{2}[0-9][A-Z]$/.test(outward)) return 'AA9A 9AA';
  return null;
}

export function validateUkPostcode(rawInput: string): UkPostcodeValidationResult {
  const trimmed = rawInput.trim().toUpperCase();
  if (!trimmed) {
    return {
      normalized: '',
      strictValid: false,
      looseValid: false,
      format: null,
      outward: null,
      inward: null,
      reasonCode: 'empty',
    };
  }

  const compact = trimmed.replace(/\s+/g, '');
  if (!/^[A-Z0-9]+$/.test(compact) || compact.length < 5 || compact.length > 7) {
    return {
      normalized: trimmed,
      strictValid: false,
      looseValid: false,
      format: null,
      outward: null,
      inward: null,
      reasonCode: 'length',
    };
  }

  const outward = compact.slice(0, -3);
  const inward = compact.slice(-3);
  const normalized = `${outward} ${inward}`;
  const looseValid = UK_POSTCODE_LOOSE_REGEX.test(normalized);
  const format = detectUkPostcodeFormat(compact);

  if (!/^[0-9]/.test(inward)) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format,
      outward,
      inward,
      reasonCode: 'inwardDigit',
    };
  }

  if (!format) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format: null,
      outward,
      inward,
      reasonCode: 'structure',
    };
  }

  if (!FIRST_POS_LETTERS.includes(outward[0])) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format,
      outward,
      inward,
      reasonCode: 'firstChar',
    };
  }

  if (format.startsWith('AA') && !SECOND_POS_LETTERS.includes(outward[1])) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format,
      outward,
      inward,
      reasonCode: 'secondChar',
    };
  }

  if (format === 'A9A 9AA' && !THIRD_POS_A9A_LETTERS.includes(outward[2])) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format,
      outward,
      inward,
      reasonCode: 'thirdChar',
    };
  }

  if (format === 'AA9A 9AA' && !FOURTH_POS_AA9A_LETTERS.includes(outward[3])) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format,
      outward,
      inward,
      reasonCode: 'fourthChar',
    };
  }

  if (
    !INWARD_UNIT_LETTERS.includes(inward[1]) ||
    !INWARD_UNIT_LETTERS.includes(inward[2])
  ) {
    return {
      normalized,
      strictValid: false,
      looseValid,
      format,
      outward,
      inward,
      reasonCode: 'inwardLetters',
    };
  }

  const strictValid = UK_POSTCODE_STRICT_REGEX.test(normalized);
  return {
    normalized,
    strictValid,
    looseValid,
    format,
    outward,
    inward,
    reasonCode: strictValid ? 'pass' : 'structure',
  };
}

export function formatUkPostcodesTxt(items: readonly GeneratedUkPostcode[]): string {
  return items.map((item) => item.postcode).join('\n');
}

export function formatUkPostcodesCsv(items: readonly GeneratedUkPostcode[]): string {
  const header = 'postcode,outward_code,inward_code,format,area_prefix,city,nation,mode,bs7666_valid';
  const rows = items.map((item) =>
    [
      csvCell(item.postcode),
      csvCell(item.outward),
      csvCell(item.inward),
      csvCell(item.format),
      csvCell(item.areaPrefix),
      csvCell(item.areaCity ?? 'Synthetic'),
      csvCell(item.nation ?? 'synthetic'),
      csvCell(item.mode),
      item.bs7666Valid ? 'true' : 'false',
    ].join(','),
  );
  return [header, ...rows].join('\n');
}

export function formatUkPostcodesJson(items: readonly GeneratedUkPostcode[]): string {
  const payload = items.map((item) => ({
    postcode: item.postcode,
    outwardCode: item.outward,
    inwardCode: item.inward,
    format: item.format,
    areaPrefix: item.areaPrefix,
    city: item.areaCity,
    nation: item.nation,
    mode: item.mode,
    bs7666Valid: item.bs7666Valid,
  }));
  return JSON.stringify(payload, null, 2);
}

function sqlQuote(value: string | null): string {
  if (value === null) return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

export function formatUkPostcodesSql(items: readonly GeneratedUkPostcode[]): string {
  if (items.length === 0) return '';
  const values = items.map(
    (item) =>
      `  (${sqlQuote(item.postcode)}, ${sqlQuote(item.outward)}, ${sqlQuote(item.inward)}, ${sqlQuote(item.format)}, ${sqlQuote(item.areaPrefix)}, ${sqlQuote(item.nation ?? 'synthetic')})`,
  );
  return `INSERT INTO uk_postcode_test_samples (postcode, outward_code, inward_code, format, area_prefix, nation) VALUES\n${values.join(',\n')};`;
}
