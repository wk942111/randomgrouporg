import { createPrivateHash } from '@/utils/privateHash';
import { randomInt, shuffle } from '@/utils/random';

export type ArchetypeId =
  | 'highlandNordic'
  | 'desertEmpire'
  | 'islandArchipelago'
  | 'forestElven'
  | 'steamIndustrial'
  | 'easternDynasty';

export type ArchetypeFilter = 'mixed' | ArchetypeId;

export type GovernmentType = 'monarchy' | 'parliament' | 'theocracy';

export type GovernmentFilter = 'any' | GovernmentType;

export type GenerationMode = 'single' | 'continent';

export interface FieldLocks {
  name: boolean;
  government: boolean;
  capital: boolean;
  terrain: boolean;
  heraldry: boolean;
  lore: boolean;
}

export interface HeraldryPalette {
  id: number;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

export interface KingdomProfile {
  id: string;
  archetype: ArchetypeId;
  shortName: string;
  government: GovernmentType;
  titleVariant: number;
  capitalName: string;
  terrainIdx: number;
  heraldryColorIdx: number;
  heraldryEmblemIdx: number;
  mottoIdx: number;
  loreIdx: number;
  relationIdx: number;
}

export interface SharedKingdomPayload {
  v: 1;
  mode: GenerationMode;
  archetypeFilter: ArchetypeFilter;
  governmentFilter: GovernmentFilter;
  kingdoms: KingdomProfile[];
}

export const ARCHETYPE_IDS: readonly ArchetypeId[] = [
  'highlandNordic',
  'desertEmpire',
  'islandArchipelago',
  'forestElven',
  'steamIndustrial',
  'easternDynasty',
] as const;

export const GOVERNMENT_TYPES: readonly GovernmentType[] = [
  'monarchy',
  'parliament',
  'theocracy',
] as const;

export const MIN_CONTINENT_SIZE = 6;
export const MAX_CONTINENT_SIZE = 12;
export const DEFAULT_CONTINENT_SIZE = 8;
export const MAX_FAVORITES = 48;

export const DEFAULT_LOCKS: FieldLocks = {
  name: false,
  government: false,
  capital: false,
  terrain: false,
  heraldry: false,
  lore: false,
};

export const HERALDRY_PALETTES: readonly HeraldryPalette[] = [
  { id: 0, primaryHex: '#1e3a5f', secondaryHex: '#e2e8f0', accentHex: '#93c5fd' },
  { id: 1, primaryHex: '#881337', secondaryHex: '#f59e0b', accentHex: '#fde68a' },
  { id: 2, primaryHex: '#14532d', secondaryHex: '#d9f99d', accentHex: '#facc15' },
  { id: 3, primaryHex: '#4c1d95', secondaryHex: '#e9d5ff', accentHex: '#f59e0b' },
  { id: 4, primaryHex: '#27272a', secondaryHex: '#d97706', accentHex: '#fbbf24' },
  { id: 5, primaryHex: '#0f766e', secondaryHex: '#f8fafc', accentHex: '#5eead4' },
];

interface ArchetypePhonemes {
  realmPrefixes: readonly string[];
  realmSuffixes: readonly string[];
  capitalPrefixes: readonly string[];
  capitalSuffixes: readonly string[];
  preferredColors: readonly number[];
  preferredEmblems: readonly number[];
}

/**
 * 6 大文化/地形原型多语系音素构词表：
 * 每原型 16 前缀 × 12 后缀 = 192 专有王国短称（6 原型合计 1,152 专有短称），
 * 首都独立 16 × 12 = 192 音素组合，并附带原型色盘与纹章约束。
 */
const ARCHETYPE_PHONEMES: Record<ArchetypeId, ArchetypePhonemes> = {
  highlandNordic: {
    realmPrefixes: [
      'Skald', 'Valk', 'Krag', 'Frost', 'Jor', 'Thorn', 'Ulf', 'Bryn',
      'Hald', 'Svar', 'Drak', 'Eir', 'Grim', 'Nord', 'Ostr', 'Vind',
    ],
    realmSuffixes: [
      'heim', 'gard', 'mark', 'hold', 'fjord', 'fell', 'vik', 'land',
      'borg', 'dal', 'skar', 'stead',
    ],
    capitalPrefixes: [
      'Hrafn', 'Bjorn', 'Rime', 'Solv', 'Keld', 'Tarn', 'Varg', 'Run',
      'Askr', 'Fenr', 'Gald', 'Hrim', 'Ise', 'Kald', 'Loke', 'Sigr',
    ],
    capitalSuffixes: [
      'borg', 'hold', 'havn', 'hall', 'keep', 'spire', 'gate', 'watch',
      'fjord', 'helm', 'crag', 'stad',
    ],
    preferredColors: [0, 4, 1, 5],
    preferredEmblems: [0, 1, 4],
  },
  desertEmpire: {
    realmPrefixes: [
      'Qar', 'Zahr', 'Sahr', 'Khar', 'Mir', 'Asha', 'Taz', 'Noor',
      'Shad', 'Khor', 'Riy', 'Sult', 'Vaz', 'Zul', 'Dhar', 'Amir',
    ],
    realmSuffixes: [
      'abad', 'astan', 'mir', 'qir', 'dara', 'sahr', 'shahar', 'kand',
      'mar', 'zar', 'tar', 'alir',
    ],
    capitalPrefixes: [
      'Al-Qar', 'Zaf', 'Samar', 'Khas', 'Nadir', 'Qas', 'Rash', 'Shams',
      'Tarik', 'Yas', 'Bahr', 'Dar', 'Fajr', 'Hadi', 'Jaz', 'Malik',
    ],
    capitalSuffixes: [
      'qir', 'zar', 'abad', 'kand', 'oasis', 'dara', 'mar', 'sara',
      'minar', 'shahar', 'hal', 'pur',
    ],
    preferredColors: [1, 4, 3, 0],
    preferredEmblems: [1, 3, 5],
  },
  islandArchipelago: {
    realmPrefixes: [
      'Pelag', 'Coral', 'Maris', 'Thal', 'Vela', 'Naut', 'Ocea', 'Siren',
      'Tide', 'Caly', 'Aure', 'Bore', 'Delph', 'Iso', 'Lago', 'Zeph',
    ],
    realmSuffixes: [
      'is', 'os', 'ara', 'mar', 'port', 'haven', 'reach', 'isle',
      'cove', 'bay', 'tide', 'mere',
    ],
    capitalPrefixes: [
      'Port', 'Aure', 'Sol', 'Vela', 'Nere', 'Cala', 'Miro', 'Sera',
      'Luma', 'Brin', 'Cove', 'Dora', 'Kaly', 'Onda', 'Riva', 'Tala',
    ],
    capitalSuffixes: [
      'haven', 'port', 'bay', 'mar', 'os', 'spire', 'quay', 'harbor',
      'gate', 'reef', 'crown', 'watch',
    ],
    preferredColors: [5, 0, 1, 2],
    preferredEmblems: [2, 1, 0],
  },
  forestElven: {
    realmPrefixes: [
      'Syl', 'Ael', 'Loth', 'Elen', 'Fae', 'Gal', 'Thal', 'Vael',
      'Cael', 'Mir', 'Nym', 'Orin', 'Ril', 'Tael', 'Yav', 'Lyr',
    ],
    realmSuffixes: [
      'wyn', 'dor', 'riel', 'lor', 'vale', 'wood', 'glade', 'thia',
      'lith', 'mir', 'sael', 'en',
    ],
    capitalPrefixes: [
      'Elen', 'Lira', 'Sera', 'Aure', 'Cala', 'Fael', 'Gala', 'Ilyn',
      'Loth', 'Myra', 'Nael', 'Oren', 'Quen', 'Rael', 'Syla', 'Vira',
    ],
    capitalSuffixes: [
      'glade', 'spire', 'vale', 'haven', 'lor', 'thia', 'mir', 'song',
      'crown', 'wood', 'dell', 'well',
    ],
    preferredColors: [2, 5, 3, 0],
    preferredEmblems: [3, 2, 5],
  },
  steamIndustrial: {
    realmPrefixes: [
      'Iron', 'Brass', 'Cog', 'Valk', 'Kess', 'Bram', 'Alder', 'Corv',
      'Garr', 'Harrow', 'Morn', 'Pyre', 'Rivet', 'Smelt', 'Vane', 'Wren',
    ],
    realmSuffixes: [
      'ford', 'wick', 'haven', 'burg', 'spire', 'works', 'crest', 'shire',
      'ton', 'reach', 'gate', 'stead',
    ],
    capitalPrefixes: [
      'New', 'Grand', 'Forge', 'Foundry', 'Ash', 'Coal', 'Cinder', 'Crank',
      'Flint', 'Gild', 'Kiln', 'Loom', 'Mill', 'Steam', 'Vault', 'Weld',
    ],
    capitalSuffixes: [
      'burg', 'works', 'gate', 'spire', 'ford', 'wick', 'hall', 'yard',
      'bridge', 'port', 'watch', 'ton',
    ],
    preferredColors: [4, 1, 0, 3],
    preferredEmblems: [4, 0, 1],
  },
  easternDynasty: {
    realmPrefixes: [
      'Tian', 'Shen', 'Long', 'Qing', 'Xuan', 'Hua', 'Feng', 'Yu',
      'Cang', 'Ming', 'Lan', 'Bai', 'Yun', 'Jin', 'Rui', 'Zhao',
    ],
    realmSuffixes: [
      'zhou', 'jing', 'yuan', 'hai', 'shan', 'ling', 'chao', 'gu',
      'tan', 'cheng', 'ming', 'du',
    ],
    capitalPrefixes: [
      'Chang', 'Luo', 'Jian', 'Lin', 'Nan', 'Bei', 'Dong', 'Xi',
      'He', 'Tai', 'An', 'Cheng', 'Guang', 'Heng', 'Ping', 'Yong',
    ],
    capitalSuffixes: [
      'jing', 'du', 'cheng', 'an', 'yang', 'zhou', 'ling', 'men',
      'tai', 'guan', 'ting', 'fu',
    ],
    preferredColors: [1, 3, 2, 0],
    preferredEmblems: [5, 1, 3],
  },
};

export const KINGDOM_HASH_PREFIX = '#kingdom=';
export const kingdomShareHash = createPrivateHash(KINGDOM_HASH_PREFIX, 'kingdomNameShare');

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

/** 消除连接处重复双辅音或生硬拼写，保持音素流畅可读 */
function joinPhonemes(prefix: string, suffix: string): string {
  const cleanPrefix = prefix.trim();
  const cleanSuffix = suffix.trim();
  if (!cleanPrefix) return cleanSuffix;
  if (!cleanSuffix) return cleanPrefix;

  if (cleanPrefix.includes(' ')) {
    return `${cleanPrefix} ${cleanSuffix.charAt(0).toUpperCase()}${cleanSuffix.slice(1)}`;
  }

  const last = cleanPrefix[cleanPrefix.length - 1].toLowerCase();
  const first = cleanSuffix[0].toLowerCase();
  if (last === first && !['a', 'e', 'i', 'o', 'u'].includes(last)) {
    return `${cleanPrefix}${cleanSuffix.slice(1)}`;
  }
  return `${cleanPrefix}${cleanSuffix}`;
}

export function generateShortName(archetype: ArchetypeId, exclude?: ReadonlySet<string>): string {
  const bank = ARCHETYPE_PHONEMES[archetype];
  for (let attempt = 0; attempt < 40; attempt++) {
    const candidate = joinPhonemes(pickRandom(bank.realmPrefixes), pickRandom(bank.realmSuffixes));
    if (!exclude || !exclude.has(candidate.toLowerCase())) {
      return candidate;
    }
  }
  return joinPhonemes(pickRandom(bank.realmPrefixes), pickRandom(bank.realmSuffixes));
}

export function generateCapitalName(
  archetype: ArchetypeId,
  realmShortName: string,
  exclude?: ReadonlySet<string>,
): string {
  const bank = ARCHETYPE_PHONEMES[archetype];
  const realmLower = realmShortName.toLowerCase();
  for (let attempt = 0; attempt < 40; attempt++) {
    const candidate = joinPhonemes(
      pickRandom(bank.capitalPrefixes),
      pickRandom(bank.capitalSuffixes),
    );
    const lower = candidate.toLowerCase();
    if (lower !== realmLower && (!exclude || !exclude.has(lower))) {
      return candidate;
    }
  }
  return joinPhonemes(pickRandom(bank.capitalPrefixes), pickRandom(bank.capitalSuffixes));
}

function nextId(): string {
  const n1 = randomInt(0x100000).toString(36);
  const n2 = randomInt(0x100000).toString(36);
  return `k_${n1}_${n2}`;
}

export function resolveArchetype(filter: ArchetypeFilter): ArchetypeId {
  return filter === 'mixed' ? pickRandom(ARCHETYPE_IDS) : filter;
}

export function resolveGovernment(filter: GovernmentFilter): GovernmentType {
  return filter === 'any' ? pickRandom(GOVERNMENT_TYPES) : filter;
}

export function generateKingdomProfile(
  archetypeFilter: ArchetypeFilter,
  governmentFilter: GovernmentFilter,
  options?: {
    previous?: KingdomProfile | null;
    locks?: FieldLocks;
    excludeNames?: ReadonlySet<string>;
    excludeCapitals?: ReadonlySet<string>;
    forcedArchetype?: ArchetypeId;
    relationIdx?: number;
  },
): KingdomProfile {
  const prev = options?.previous ?? null;
  const locks = options?.locks ?? DEFAULT_LOCKS;

  const archetype: ArchetypeId =
    options?.forcedArchetype ??
    (prev && archetypeFilter !== 'mixed' && prev.archetype === archetypeFilter
      ? prev.archetype
      : prev && Object.values(locks).some(Boolean) && archetypeFilter === 'mixed'
        ? prev.archetype
        : resolveArchetype(archetypeFilter));

  const bank = ARCHETYPE_PHONEMES[archetype];

  const shortName =
    prev && locks.name
      ? prev.shortName
      : generateShortName(archetype, options?.excludeNames);

  const government =
    prev && locks.government
      ? prev.government
      : resolveGovernment(governmentFilter);

  const titleVariant =
    prev && locks.name && locks.government ? prev.titleVariant : randomInt(3);

  const capitalName =
    prev && locks.capital
      ? prev.capitalName
      : generateCapitalName(archetype, shortName, options?.excludeCapitals);

  const terrainIdx = prev && locks.terrain ? prev.terrainIdx : randomInt(4);

  const heraldryColorIdx =
    prev && locks.heraldry
      ? prev.heraldryColorIdx
      : randomInt(10) < 8
        ? pickRandom(bank.preferredColors)
        : randomInt(HERALDRY_PALETTES.length);

  const heraldryEmblemIdx =
    prev && locks.heraldry
      ? prev.heraldryEmblemIdx
      : randomInt(10) < 8
        ? pickRandom(bank.preferredEmblems)
        : randomInt(6);

  const mottoIdx = prev && locks.lore ? prev.mottoIdx : randomInt(6);
  const loreIdx = prev && locks.lore ? prev.loreIdx : randomInt(6);
  const relationIdx = options?.relationIdx ?? (prev ? prev.relationIdx : randomInt(6));

  return {
    id: prev ? prev.id : nextId(),
    archetype,
    shortName,
    government,
    titleVariant,
    capitalName,
    terrainIdx,
    heraldryColorIdx,
    heraldryEmblemIdx,
    mottoIdx,
    loreIdx,
    relationIdx,
  };
}

/**
 * 生成 6–12 个邻国构成的大陆势力图谱：
 * - mixed 模式下先用 Fisher–Yates 洗牌覆盖全部 6 大原型，再无偏补充至 count
 * - 所有邻国短称与首都名保证严格去重
 */
export function generateContinentAtlas(
  count: number,
  archetypeFilter: ArchetypeFilter,
  governmentFilter: GovernmentFilter,
): KingdomProfile[] {
  const safeCount = Math.min(MAX_CONTINENT_SIZE, Math.max(MIN_CONTINENT_SIZE, Math.round(count)));
  const archetypePlan: ArchetypeId[] = [];

  if (archetypeFilter === 'mixed') {
    const base = shuffle(ARCHETYPE_IDS);
    for (let i = 0; i < safeCount; i++) {
      if (i < base.length) {
        archetypePlan.push(base[i]);
      } else {
        archetypePlan.push(pickRandom(ARCHETYPE_IDS));
      }
    }
  } else {
    for (let i = 0; i < safeCount; i++) {
      archetypePlan.push(archetypeFilter);
    }
  }

  const relationOrder = shuffle([0, 1, 2, 3, 4, 5]);
  const usedNames = new Set<string>();
  const usedCapitals = new Set<string>();
  const result: KingdomProfile[] = [];

  for (let i = 0; i < safeCount; i++) {
    const profile = generateKingdomProfile(archetypeFilter, governmentFilter, {
      forcedArchetype: archetypePlan[i],
      excludeNames: usedNames,
      excludeCapitals: usedCapitals,
      relationIdx: relationOrder[i % relationOrder.length],
    });
    usedNames.add(profile.shortName.toLowerCase());
    usedCapitals.add(profile.capitalName.toLowerCase());
    result.push({ ...profile, id: nextId() });
  }

  return result;
}

/** Base64URL 编码/解码，供 privateHash 隐私分享链接使用 */
function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): string | null {
  try {
    const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function isArchetypeId(val: unknown): val is ArchetypeId {
  return typeof val === 'string' && (ARCHETYPE_IDS as readonly string[]).includes(val);
}

function isGovernmentType(val: unknown): val is GovernmentType {
  return typeof val === 'string' && (GOVERNMENT_TYPES as readonly string[]).includes(val);
}

function clampIndex(val: unknown, maxExclusive: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  const n = Math.floor(val);
  return Math.min(maxExclusive - 1, Math.max(0, n));
}

export function encodeKingdomShare(payload: SharedKingdomPayload): string {
  const compact = {
    v: 1 as const,
    m: payload.mode === 'continent' ? 'c' : 's',
    a: payload.archetypeFilter,
    g: payload.governmentFilter,
    k: payload.kingdoms.slice(0, MAX_CONTINENT_SIZE).map((item) => [
      item.archetype,
      item.shortName.slice(0, 48),
      item.government,
      item.titleVariant,
      item.capitalName.slice(0, 48),
      item.terrainIdx,
      item.heraldryColorIdx,
      item.heraldryEmblemIdx,
      item.mottoIdx,
      item.loreIdx,
      item.relationIdx,
    ]),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeKingdomShare(token: string): SharedKingdomPayload | null {
  if (!token || token.length > 8192) return null;
  const decoded = fromBase64Url(token);
  if (!decoded) return null;
  try {
    const parsed = JSON.parse(decoded) as Record<string, unknown>;
    if (parsed.v !== 1 || !Array.isArray(parsed.k) || parsed.k.length === 0) return null;
    const mode: GenerationMode = parsed.m === 'c' ? 'continent' : 'single';
    const archetypeFilter: ArchetypeFilter =
      parsed.a === 'mixed' || isArchetypeId(parsed.a) ? parsed.a : 'mixed';
    const governmentFilter: GovernmentFilter =
      parsed.g === 'any' || isGovernmentType(parsed.g) ? parsed.g : 'any';

    const kingdoms: KingdomProfile[] = [];
    for (const row of parsed.k.slice(0, MAX_CONTINENT_SIZE)) {
      if (!Array.isArray(row) || row.length < 10) continue;
      if (!isArchetypeId(row[0]) || !isGovernmentType(row[2])) continue;
      const shortName = typeof row[1] === 'string' ? row[1].trim().slice(0, 48) : '';
      const capitalName = typeof row[4] === 'string' ? row[4].trim().slice(0, 48) : '';
      if (!shortName || !capitalName) continue;
      kingdoms.push({
        id: nextId(),
        archetype: row[0],
        shortName,
        government: row[2],
        titleVariant: clampIndex(row[3], 3),
        capitalName,
        terrainIdx: clampIndex(row[5], 4),
        heraldryColorIdx: clampIndex(row[6], HERALDRY_PALETTES.length),
        heraldryEmblemIdx: clampIndex(row[7], 6),
        mottoIdx: clampIndex(row[8], 6),
        loreIdx: clampIndex(row[9], 6),
        relationIdx: clampIndex(row[10], 6),
      });
    }

    if (kingdoms.length === 0) return null;
    return { v: 1, mode, archetypeFilter, governmentFilter, kingdoms };
  } catch {
    return null;
  }
}
