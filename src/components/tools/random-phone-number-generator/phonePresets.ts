import { randomInt, shuffle } from '@/utils/random';

export type PhoneRegionId =
  | 'us'
  | 'ukMobile'
  | 'ukLondon'
  | 'au'
  | 'fr'
  | 'de'
  | 'jp'
  | 'se'
  | 'generic';

export type PhoneFormatId = 'e164' | 'international' | 'national' | 'digits';

export interface PhoneRegionPreset {
  id: PhoneRegionId;
  countryCode: string;
  regulator: string;
  pattern: string;
  poolSize: number | null;
}

export interface GeneratedPhoneItem {
  display: string;
  e164: string;
  international: string;
  national: string;
  digits: string;
  regionId: PhoneRegionId;
  countryCode: string;
  regulator: string;
}

export interface CappedNotice {
  requested: number;
  generated: number;
  poolSize: number;
}

export interface ParsedGenericPattern {
  template: string;
  xCount: number;
  totalDigits: number;
  poolSize: number;
  countryCode: string;
}

export const MIN_COUNT = 1;
export const MAX_COUNT = 50;
export const DEFAULT_COUNT = 10;
export const DEFAULT_GENERIC_PATTERN = '+999 555 01XX';
export const ENUMERATE_DEDUP_LIMIT = 1000;

export const GENERIC_QUICK_PATTERNS = [
  '+999 555 01XX',
  '+999 000 XXXX',
  '+1 (212) 555-01XX',
  '+44 7700 900XXX',
] as const;

/**
 * 常见合法北美城市区号（严格排除 N11、555、800/833/844/855/866/877/888、900 等特殊码），
 * 仅与 NANPA 官方明文保留的 555-0100 至 555-0199 组合使用。
 */
const SAFE_NANP_AREA_CODES = [
  '201', '202', '206', '212', '213', '305', '310', '312',
  '404', '415', '416', '512', '514', '604', '617', '646',
  '650', '702', '713', '718', '720', '818', '917', '949',
] as const;

export const PHONE_REGION_PRESETS: readonly PhoneRegionPreset[] = [
  {
    id: 'us',
    countryCode: '+1',
    regulator: 'NANPA',
    pattern: '+1 (NPA) 555-01XX',
    poolSize: SAFE_NANP_AREA_CODES.length * 100,
  },
  {
    id: 'ukMobile',
    countryCode: '+44',
    regulator: 'Ofcom',
    pattern: '+44 7700 900XXX',
    poolSize: 1000,
  },
  {
    id: 'ukLondon',
    countryCode: '+44',
    regulator: 'Ofcom',
    pattern: '+44 20 7946 0XXX',
    poolSize: 1000,
  },
  {
    id: 'au',
    countryCode: '+61',
    regulator: 'ACMA',
    pattern: '+61 491 570/571 XXX',
    poolSize: 2000,
  },
  {
    id: 'fr',
    countryCode: '+33',
    regulator: 'ARCEP',
    pattern: '+33 6 39 98 / 1 99 00 XX XX',
    poolSize: 20000,
  },
  {
    id: 'de',
    countryCode: '+49',
    regulator: 'BNetzA',
    pattern: '+49 152 90182XXX / 30 23125XXX',
    poolSize: 2000,
  },
  {
    id: 'jp',
    countryCode: '+81',
    regulator: '0000 Prefix',
    pattern: '+81 90-0000-XXXX',
    poolSize: 10000,
  },
  {
    id: 'se',
    countryCode: '+46',
    regulator: 'PTS',
    pattern: '+46 70 174 06 XX',
    poolSize: 100,
  },
  {
    id: 'generic',
    countryCode: '+999',
    regulator: 'ITU-T Test',
    pattern: '+999 555 01XX',
    poolSize: null,
  },
];

const RESERVED_SAFE_PREFIXES = [
  '999',
  '155501',
  '447700900',
  '442079460',
  '61491570',
  '61491571',
  '3363998',
  '3319900',
  '4915290182',
  '493023125',
  '81900000',
  '467017406',
] as const;

const EXCLUDED_NANP_NPAS = new Set([
  '555',
  '800',
  '833',
  '844',
  '855',
  '866',
  '877',
  '888',
  '900',
  '950',
  '976',
]);

function isSafeNanpFictional(compact: string): boolean {
  const m = /^1([2-9][0-8]\d)55501[0-9X]{2}$/.exec(compact);
  if (!m) return false;
  const npa = m[1];
  if (npa.endsWith('11') || EXCLUDED_NANP_NPAS.has(npa)) return false;
  return true;
}

function padDigits(value: number, width: number): string {
  return String(value).padStart(width, '0');
}

/**
 * 严格校验自定义不可分配测试号段模板：
 * 仅允许 ITU-T 未分配国家码 +999 或各国官方明文保留的测试前缀，
 * 严禁生成任何可拨通的真实个人手机号。
 */
export function parseGenericPattern(raw: string): ParsedGenericPattern | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('+')) return null;
  if (!/^\+[0-9Xx\s\-()]+$/.test(trimmed)) return null;

  const compact = trimmed.replace(/[^0-9Xx]/g, '').toUpperCase();
  const xCount = (compact.match(/X/g) ?? []).length;
  if (xCount < 1 || xCount > 8) return null;
  if (compact.length < 7 || compact.length > 15) return null;

  const isWhitelisted =
    RESERVED_SAFE_PREFIXES.some((prefix) => compact.startsWith(prefix)) ||
    isSafeNanpFictional(compact);
  if (!isWhitelisted) return null;

  const ccMatch = /^\+(\d{1,3})/.exec(trimmed);
  const countryCode = ccMatch ? `+${ccMatch[1]}` : '+999';

  return {
    template: trimmed,
    xCount,
    totalDigits: compact.length,
    poolSize: 10 ** xCount,
    countryCode,
  };
}

function formatByStyle(
  item: Omit<GeneratedPhoneItem, 'display'>,
  format: PhoneFormatId
): GeneratedPhoneItem {
  const display =
    format === 'e164'
      ? item.e164
      : format === 'international'
        ? item.international
        : format === 'national'
          ? item.national
          : item.digits;
  return { ...item, display };
}

function buildGenericItem(
  parsed: ParsedGenericPattern,
  digitSequence: string,
  format: PhoneFormatId
): GeneratedPhoneItem {
  let cursor = 0;
  const international = parsed.template.replace(/[Xx]/g, () => {
    const ch = digitSequence[cursor] ?? '0';
    cursor += 1;
    return ch;
  });
  const digits = international.replace(/\D/g, '');
  const e164 = `+${digits}`;
  const strippedNational = international
    .replace(new RegExp(`^\\${parsed.countryCode}[\\s-]*`), '')
    .trim();
  const national = strippedNational || digits;

  return formatByStyle(
    {
      e164,
      international,
      national,
      digits,
      regionId: 'generic',
      countryCode: parsed.countryCode,
      regulator: 'ITU-T Test',
    },
    format
  );
}

function buildSwedenItem(suffix: number, format: PhoneFormatId): GeneratedPhoneItem {
  const xx = padDigits(suffix, 2);
  const digits = `467017406${xx}`;
  return formatByStyle(
    {
      e164: `+${digits}`,
      international: `+46 70 174 06 ${xx}`,
      national: `070-174 06 ${xx}`,
      digits,
      regionId: 'se',
      countryCode: '+46',
      regulator: 'PTS',
    },
    format
  );
}

function buildUkMobileItem(suffix: number, format: PhoneFormatId): GeneratedPhoneItem {
  const xxx = padDigits(suffix, 3);
  const digits = `447700900${xxx}`;
  return formatByStyle(
    {
      e164: `+${digits}`,
      international: `+44 7700 900${xxx}`,
      national: `07700 900${xxx}`,
      digits,
      regionId: 'ukMobile',
      countryCode: '+44',
      regulator: 'Ofcom',
    },
    format
  );
}

function buildUkLondonItem(suffix: number, format: PhoneFormatId): GeneratedPhoneItem {
  const xxx = padDigits(suffix, 3);
  const digits = `442079460${xxx}`;
  return formatByStyle(
    {
      e164: `+${digits}`,
      international: `+44 20 7946 0${xxx}`,
      national: `020 7946 0${xxx}`,
      digits,
      regionId: 'ukLondon',
      countryCode: '+44',
      regulator: 'Ofcom',
    },
    format
  );
}

function drawRegionItem(
  regionId: PhoneRegionId,
  format: PhoneFormatId,
  parsedGeneric: ParsedGenericPattern | null
): GeneratedPhoneItem | null {
  if (regionId === 'us') {
    const npa = SAFE_NANP_AREA_CODES[randomInt(SAFE_NANP_AREA_CODES.length)];
    const xx = padDigits(randomInt(100), 2);
    const digits = `1${npa}55501${xx}`;
    return formatByStyle(
      {
        e164: `+${digits}`,
        international: `+1 (${npa}) 555-01${xx}`,
        national: `(${npa}) 555-01${xx}`,
        digits,
        regionId: 'us',
        countryCode: '+1',
        regulator: 'NANPA',
      },
      format
    );
  }

  if (regionId === 'ukMobile') {
    return buildUkMobileItem(randomInt(1000), format);
  }

  if (regionId === 'ukLondon') {
    return buildUkLondonItem(randomInt(1000), format);
  }

  if (regionId === 'au') {
    const block = randomInt(2) === 0 ? '570' : '571';
    const xxx = padDigits(randomInt(1000), 3);
    const digits = `61491${block}${xxx}`;
    return formatByStyle(
      {
        e164: `+${digits}`,
        international: `+61 491 ${block} ${xxx}`,
        national: `0491 ${block} ${xxx}`,
        digits,
        regionId: 'au',
        countryCode: '+61',
        regulator: 'ACMA',
      },
      format
    );
  }

  if (regionId === 'fr') {
    const isMobile = randomInt(2) === 0;
    const g1 = padDigits(randomInt(100), 2);
    const g2 = padDigits(randomInt(100), 2);
    if (isMobile) {
      const digits = `3363998${g1}${g2}`;
      return formatByStyle(
        {
          e164: `+${digits}`,
          international: `+33 6 39 98 ${g1} ${g2}`,
          national: `06 39 98 ${g1} ${g2}`,
          digits,
          regionId: 'fr',
          countryCode: '+33',
          regulator: 'ARCEP',
        },
        format
      );
    }
    const digits = `3319900${g1}${g2}`;
    return formatByStyle(
      {
        e164: `+${digits}`,
        international: `+33 1 99 00 ${g1} ${g2}`,
        national: `01 99 00 ${g1} ${g2}`,
        digits,
        regionId: 'fr',
        countryCode: '+33',
        regulator: 'ARCEP',
      },
      format
    );
  }

  if (regionId === 'de') {
    const isMobile = randomInt(2) === 0;
    const xxx = padDigits(randomInt(1000), 3);
    if (isMobile) {
      const digits = `4915290182${xxx}`;
      return formatByStyle(
        {
          e164: `+${digits}`,
          international: `+49 152 90182${xxx}`,
          national: `0152 90182${xxx}`,
          digits,
          regionId: 'de',
          countryCode: '+49',
          regulator: 'BNetzA',
        },
        format
      );
    }
    const digits = `493023125${xxx}`;
    return formatByStyle(
      {
        e164: `+${digits}`,
        international: `+49 30 23125${xxx}`,
        national: `030 23125${xxx}`,
        digits,
        regionId: 'de',
        countryCode: '+49',
        regulator: 'BNetzA',
      },
      format
    );
  }

  if (regionId === 'jp') {
    const xxxx = padDigits(randomInt(10000), 4);
    const digits = `81900000${xxxx}`;
    return formatByStyle(
      {
        e164: `+${digits}`,
        international: `+81 90-0000-${xxxx}`,
        national: `090-0000-${xxxx}`,
        digits,
        regionId: 'jp',
        countryCode: '+81',
        regulator: '0000 Prefix',
      },
      format
    );
  }

  if (regionId === 'se') {
    return buildSwedenItem(randomInt(100), format);
  }

  if (!parsedGeneric) return null;
  let seq = '';
  for (let i = 0; i < parsedGeneric.xCount; i++) {
    seq += String(randomInt(10));
  }
  return buildGenericItem(parsedGeneric, seq, format);
}

export function generatePhoneBatch(params: {
  regionId: PhoneRegionId;
  format: PhoneFormatId;
  count: number;
  unique: boolean;
  parsedGeneric: ParsedGenericPattern | null;
}): { items: GeneratedPhoneItem[]; cappedNotice: CappedNotice | null } {
  const { regionId, format, count, unique, parsedGeneric } = params;

  if (regionId === 'generic' && !parsedGeneric) {
    return { items: [], cappedNotice: null };
  }

  // 对小容量官方保留池（<= 1000）执行全量枚举 + Fisher-Yates 无偏洗牌，确保绝对去重与超量友好提示
  if (unique && regionId === 'se') {
    const pool = Array.from({ length: 100 }, (_, i) => buildSwedenItem(i, format));
    const actualCount = Math.min(count, pool.length);
    return {
      items: shuffle(pool).slice(0, actualCount),
      cappedNotice:
        count > pool.length
          ? { requested: count, generated: actualCount, poolSize: pool.length }
          : null,
    };
  }

  if (unique && (regionId === 'ukMobile' || regionId === 'ukLondon')) {
    const pool = Array.from({ length: 1000 }, (_, i) =>
      regionId === 'ukMobile'
        ? buildUkMobileItem(i, format)
        : buildUkLondonItem(i, format)
    );
    const actualCount = Math.min(count, pool.length);
    return {
      items: shuffle(pool).slice(0, actualCount),
      cappedNotice: null,
    };
  }

  if (
    unique &&
    regionId === 'generic' &&
    parsedGeneric &&
    parsedGeneric.poolSize <= ENUMERATE_DEDUP_LIMIT
  ) {
    const pool: GeneratedPhoneItem[] = [];
    for (let i = 0; i < parsedGeneric.poolSize; i++) {
      pool.push(buildGenericItem(parsedGeneric, padDigits(i, parsedGeneric.xCount), format));
    }
    const actualCount = Math.min(count, pool.length);
    return {
      items: shuffle(pool).slice(0, actualCount),
      cappedNotice:
        count > pool.length
          ? { requested: count, generated: actualCount, poolSize: pool.length }
          : null,
    };
  }

  const items: GeneratedPhoneItem[] = [];
  const seen = new Set<string>();
  const maxAttempts = count * 20;
  let attempts = 0;

  while (items.length < count && attempts < maxAttempts) {
    attempts += 1;
    const item = drawRegionItem(regionId, format, parsedGeneric);
    if (!item) break;
    if (unique && seen.has(item.e164)) continue;
    seen.add(item.e164);
    items.push(item);
  }

  return { items, cappedNotice: null };
}
