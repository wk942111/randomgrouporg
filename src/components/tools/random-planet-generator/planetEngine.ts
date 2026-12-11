import { randomInt } from '@/utils/random';

export const PLANET_TYPES = [
  'terrestrial',
  'ocean',
  'desert',
  'ice',
  'volcanic',
  'gasGiant',
  'exotic',
] as const;

export type PlanetType = (typeof PLANET_TYPES)[number];
export type PlanetTypeFilter = 'all' | PlanetType;

export const PLANET_TYPE_FILTERS: readonly PlanetTypeFilter[] = ['all', ...PLANET_TYPES];

export const NAME_STYLES = ['mixed', 'lyrical', 'catalog'] as const;
export type NameStyle = (typeof NAME_STYLES)[number];

export const STAR_CLASSES = ['M', 'K', 'G', 'F', 'A', 'binary'] as const;
export type StarClass = (typeof STAR_CLASSES)[number];

export const ATMOSPHERE_IDS = [
  'nitrogenOxygen',
  'oxygenRich',
  'thinNitrogen',
  'humidNitrogenOxygen',
  'denseMist',
  'aridDusty',
  'thinCO2',
  'dryOxygen',
  'cryoNitrogen',
  'thinFrost',
  'sulfurAsh',
  'denseCO2',
  'hydrogenHelium',
  'ammoniaBands',
  'ionizedNeon',
  'methaneHaze',
  'exoticXenon',
] as const;
export type AtmosphereId = (typeof ATMOSPHERE_IDS)[number];

export const BREATHABILITY_IDS = [
  'breathable',
  'filterMask',
  'respirator',
  'sealedSuit',
  'hostile',
] as const;
export type BreathabilityId = (typeof BREATHABILITY_IDS)[number];

export const RING_STYLES = ['none', 'faint', 'dust', 'icy', 'broad', 'luminous'] as const;
export type RingStyle = (typeof RING_STYLES)[number];

export const LOCKABLE_FIELDS = [
  'name',
  'type',
  'star',
  'gravity',
  'atmosphere',
  'moonsRings',
  'landmark',
  'ecology',
  'hook',
] as const;
export type PlanetLockField = (typeof LOCKABLE_FIELDS)[number];

/** 每种行星类型在多语词库中的固定条目数 */
export const LANDMARKS_PER_TYPE = 6;
export const ECOLOGIES_PER_TYPE = 5;
export const HOOKS_PER_TYPE = 6;

export interface PlanetVisual {
  paletteIndex: number;
  bandCount: number;
  tiltDeg: number;
  cloudOpacity: number;
  featureSeed: number;
  moonAngleDeg: number;
}

export interface PlanetProfile {
  id: number;
  name: string;
  type: PlanetType;
  star: StarClass;
  /** 表面（气态巨行星为 1 bar 云顶）重力，单位 g，严格位于 [0.30, 2.60] */
  gravityG: number;
  atmosphere: AtmosphereId;
  breathability: BreathabilityId;
  moons: number;
  ring: RingStyle;
  landmarkIndex: number;
  ecologyIndex: number;
  hookIndex: number;
  visual: PlanetVisual;
  locks: PlanetLockField[];
}

export interface PlanetTypeBank {
  landmarks: string[];
  ecologies: string[];
  hooks: string[];
}

export type PlanetContentBank = Record<PlanetType, PlanetTypeBank>;

interface AtmospherePair {
  atmosphere: AtmosphereId;
  breathability: BreathabilityId;
}

export interface PlanetTypePhysics {
  /** 重力范围（单位 0.01g，整数便于无浮点偏差抽样） */
  minGravityCenti: number;
  maxGravityCenti: number;
  starWeights: readonly { star: StarClass; weight: number }[];
  atmospheres: readonly AtmospherePair[];
  minMoons: number;
  maxMoons: number;
  ringWeights: readonly { ring: RingStyle; weight: number }[];
}

/**
 * 7 大行星类型的物理约束模型（基于天文学与系外行星科学常识）：
 * - 重力总区间锁定在 0.30g–2.60g，并随行星类型分档
 * - 大气成分与呼吸适宜度严格配对，杜绝气态巨星“可直接呼吸”等物理矛盾
 */
export const PLANET_PHYSICS: Record<PlanetType, PlanetTypePhysics> = {
  terrestrial: {
    minGravityCenti: 75,
    maxGravityCenti: 135,
    starWeights: [
      { star: 'G', weight: 36 },
      { star: 'K', weight: 32 },
      { star: 'F', weight: 16 },
      { star: 'M', weight: 8 },
      { star: 'binary', weight: 8 },
    ],
    atmospheres: [
      { atmosphere: 'nitrogenOxygen', breathability: 'breathable' },
      { atmosphere: 'oxygenRich', breathability: 'breathable' },
      { atmosphere: 'thinNitrogen', breathability: 'filterMask' },
    ],
    minMoons: 0,
    maxMoons: 2,
    ringWeights: [
      { ring: 'none', weight: 85 },
      { ring: 'faint', weight: 15 },
    ],
  },
  ocean: {
    minGravityCenti: 85,
    maxGravityCenti: 155,
    starWeights: [
      { star: 'G', weight: 32 },
      { star: 'K', weight: 28 },
      { star: 'F', weight: 22 },
      { star: 'M', weight: 10 },
      { star: 'binary', weight: 8 },
    ],
    atmospheres: [
      { atmosphere: 'humidNitrogenOxygen', breathability: 'breathable' },
      { atmosphere: 'denseMist', breathability: 'filterMask' },
    ],
    minMoons: 1,
    maxMoons: 3,
    ringWeights: [
      { ring: 'none', weight: 82 },
      { ring: 'faint', weight: 18 },
    ],
  },
  desert: {
    minGravityCenti: 45,
    maxGravityCenti: 115,
    starWeights: [
      { star: 'G', weight: 28 },
      { star: 'K', weight: 26 },
      { star: 'F', weight: 22 },
      { star: 'M', weight: 12 },
      { star: 'binary', weight: 12 },
    ],
    atmospheres: [
      { atmosphere: 'aridDusty', breathability: 'filterMask' },
      { atmosphere: 'thinCO2', breathability: 'respirator' },
      { atmosphere: 'dryOxygen', breathability: 'breathable' },
    ],
    minMoons: 0,
    maxMoons: 2,
    ringWeights: [
      { ring: 'none', weight: 84 },
      { ring: 'dust', weight: 16 },
    ],
  },
  ice: {
    minGravityCenti: 30,
    maxGravityCenti: 95,
    starWeights: [
      { star: 'M', weight: 32 },
      { star: 'K', weight: 30 },
      { star: 'G', weight: 18 },
      { star: 'F', weight: 10 },
      { star: 'binary', weight: 10 },
    ],
    atmospheres: [
      { atmosphere: 'cryoNitrogen', breathability: 'sealedSuit' },
      { atmosphere: 'thinFrost', breathability: 'respirator' },
    ],
    minMoons: 0,
    maxMoons: 4,
    ringWeights: [
      { ring: 'none', weight: 58 },
      { ring: 'faint', weight: 18 },
      { ring: 'icy', weight: 24 },
    ],
  },
  volcanic: {
    minGravityCenti: 70,
    maxGravityCenti: 175,
    starWeights: [
      { star: 'M', weight: 28 },
      { star: 'F', weight: 22 },
      { star: 'A', weight: 18 },
      { star: 'K', weight: 16 },
      { star: 'binary', weight: 16 },
    ],
    atmospheres: [
      { atmosphere: 'sulfurAsh', breathability: 'sealedSuit' },
      { atmosphere: 'denseCO2', breathability: 'hostile' },
    ],
    minMoons: 0,
    maxMoons: 2,
    ringWeights: [
      { ring: 'none', weight: 86 },
      { ring: 'dust', weight: 14 },
    ],
  },
  gasGiant: {
    minGravityCenti: 135,
    maxGravityCenti: 260,
    starWeights: [
      { star: 'G', weight: 24 },
      { star: 'F', weight: 24 },
      { star: 'A', weight: 20 },
      { star: 'K', weight: 18 },
      { star: 'binary', weight: 14 },
    ],
    atmospheres: [
      { atmosphere: 'hydrogenHelium', breathability: 'hostile' },
      { atmosphere: 'ammoniaBands', breathability: 'hostile' },
    ],
    minMoons: 4,
    maxMoons: 18,
    ringWeights: [
      { ring: 'broad', weight: 46 },
      { ring: 'icy', weight: 24 },
      { ring: 'faint', weight: 18 },
      { ring: 'none', weight: 12 },
    ],
  },
  exotic: {
    minGravityCenti: 40,
    maxGravityCenti: 220,
    starWeights: [
      { star: 'A', weight: 28 },
      { star: 'binary', weight: 28 },
      { star: 'F', weight: 22 },
      { star: 'K', weight: 12 },
      { star: 'M', weight: 10 },
    ],
    atmospheres: [
      { atmosphere: 'ionizedNeon', breathability: 'sealedSuit' },
      { atmosphere: 'methaneHaze', breathability: 'respirator' },
      { atmosphere: 'exoticXenon', breathability: 'filterMask' },
    ],
    minMoons: 1,
    maxMoons: 6,
    ringWeights: [
      { ring: 'luminous', weight: 42 },
      { ring: 'broad', weight: 32 },
      { ring: 'icy', weight: 26 },
    ],
  },
};

// --- 科幻星球命名引擎 ---

const LYRICAL_ONSETS = [
  'Ael', 'Aer', 'Al', 'An', 'Ar', 'Ast', 'Aur', 'Az',
  'Bel', 'Bor', 'Cae', 'Cal', 'Cas', 'Cel', 'Cor', 'Cyr',
  'Dae', 'Del', 'Dor', 'Drak', 'Eir', 'El', 'Ery', 'Eth',
  'Fae', 'Gal', 'Hal', 'Hel', 'Il', 'Iol', 'Is', 'Kae',
  'Kal', 'Kar', 'Kel', 'Kor', 'Kyr', 'Lae', 'Lir', 'Lor',
  'Lum', 'Lyr', 'Mae', 'Mar', 'Mel', 'Mir', 'Mor', 'Nae',
  'Ner', 'Nyx', 'Oph', 'Or', 'Pha', 'Pol', 'Pyr', 'Qor',
  'Rae', 'Rel', 'Ryn', 'Sae', 'Sel', 'Ser', 'Sol', 'Syl',
  'Tae', 'Tal', 'Tar', 'Thal', 'Tor', 'Tyr', 'Ul', 'Vae',
  'Val', 'Var', 'Vel', 'Ver', 'Vey', 'Vor', 'Xan', 'Xyl',
  'Yar', 'Zae', 'Zal', 'Zel', 'Zeph', 'Zor', 'Zyr',
] as const;

const LYRICAL_MIDDLES = [
  'a', 'an', 'ar', 'el', 'en', 'er', 'i', 'il', 'in', 'ir',
  'o', 'ol', 'on', 'or', 'u', 'ul', 'ur', 'ae', 'ia', 'io',
] as const;

const LYRICAL_ENDINGS = [
  'a', 'ara', 'aris', 'ea', 'ela', 'en', 'eon', 'era', 'eria', 'es',
  'ia', 'ian', 'ion', 'ira', 'is', 'ora', 'oria', 'os', 'un', 'ura',
  'us', 'yra', 'yne', 'on', 'alis', 'eth', 'ix', 'ov', 'ar', 'em',
] as const;

const ROMAN_NUMERALS = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'XI', 'Prime'] as const;

const CATALOG_PREFIXES = [
  'Kepler', 'Gliese', 'Cygnus', 'Lyra', 'Vega', 'Draco', 'Orion',
  'Carina', 'Vela', 'Perseus', 'Aquila', 'Centauri', 'LHS', 'HD',
  'K2', 'TOI', 'TRAPPIST', 'Ross', 'Wolf', 'Tau',
] as const;

const ORBIT_LETTERS = ['b', 'c', 'd', 'e', 'f', 'g'] as const;

function pick<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function pickWeighted<T extends { weight: number }>(items: readonly T[]): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = randomInt(total);
  for (const item of items) {
    if (roll < item.weight) return item;
    roll -= item.weight;
  }
  return items[items.length - 1];
}

/** 校验生成的星名音韵自然，无连续三同字母、无连续三元音、无四连辅音及重复音节 */
export function isCleanPlanetName(name: string): boolean {
  const trimmed = name.trim();
  if (trimmed.length < 4 || trimmed.length > 26) return false;
  if (!/^[A-Z][A-Za-z0-9 -]*[A-Za-z0-9]$/.test(trimmed)) return false;
  if (/\s{2,}|--|-\s|\s-/.test(trimmed)) return false;

  const primaryWord = trimmed.split(/[\s-]/)[0];
  if (/(.)\1\1/i.test(primaryWord)) return false;
  if (/[bcdfghjklmnpqrstvwxz]{4,}/i.test(primaryWord)) return false;
  if (/[aeiouy]{3,}/i.test(primaryWord)) return false;
  // 避免如 "oror" / "erer" / "iaia" 这类机械重复双字符音节
  if (/([a-z]{2})\1/i.test(primaryWord)) return false;
  return true;
}

function buildLyricalBase(): string {
  const onset = pick(LYRICAL_ONSETS);
  const useMiddle = randomInt(100) < 52;
  const middle = useMiddle ? pick(LYRICAL_MIDDLES) : '';
  const ending = pick(LYRICAL_ENDINGS);

  // 避免词根与后缀之间元音硬碰元音导致冗长拗口
  if (/[aeiouy]$/i.test(onset + middle) && /^[aeiouy]/i.test(ending)) {
    return onset.charAt(0).toUpperCase() + onset.slice(1).toLowerCase() + 'n' + ending;
  }

  let raw = onset + middle + ending;
  // 去掉拼接边界处的重复相邻字母（如 Val + la -> Vala）
  raw = raw.replace(/([a-z])\1+/gi, (match, char: string) =>
    ['l', 'r', 's', 'n'].includes(char.toLowerCase()) ? char + char : char
  );
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function buildLyricalName(): string {
  for (let attempt = 0; attempt < 24; attempt++) {
    const base = buildLyricalBase();
    if (base.length < 4 || base.length > 12) continue;
    const withNumeral = randomInt(100) < 42 ? `${base} ${pick(ROMAN_NUMERALS)}` : base;
    if (isCleanPlanetName(withNumeral)) return withNumeral;
  }
  return `Vaelora ${pick(ROMAN_NUMERALS)}`;
}

function buildCatalogName(): string {
  const prefix = pick(CATALOG_PREFIXES);
  const isShortCode = prefix === 'LHS' || prefix === 'HD' || prefix === 'K2' || prefix === 'TOI';
  const num = isShortCode ? 100 + randomInt(8900) : 12 + randomInt(988);
  const letter = pick(ORBIT_LETTERS);
  return `${prefix}-${num}${letter}`;
}

export function generatePlanetName(style: NameStyle = 'mixed', exclude?: Set<string>): string {
  for (let attempt = 0; attempt < 30; attempt++) {
    const effectiveStyle =
      style === 'mixed' ? (randomInt(100) < 65 ? 'lyrical' : 'catalog') : style;
    const candidate = effectiveStyle === 'catalog' ? buildCatalogName() : buildLyricalName();
    if (!exclude || !exclude.has(candidate)) return candidate;
  }
  return buildCatalogName();
}

function rollGravityG(type: PlanetType): number {
  const { minGravityCenti, maxGravityCenti } = PLANET_PHYSICS[type];
  const centi = minGravityCenti + randomInt(maxGravityCenti - minGravityCenti + 1);
  return Number((centi / 100).toFixed(2));
}

function rollStar(type: PlanetType): StarClass {
  return pickWeighted(PLANET_PHYSICS[type].starWeights).star;
}

function rollAtmosphere(type: PlanetType): AtmospherePair {
  return pick(PLANET_PHYSICS[type].atmospheres);
}

function rollMoonsAndRings(type: PlanetType): { moons: number; ring: RingStyle } {
  const { minMoons, maxMoons, ringWeights } = PLANET_PHYSICS[type];
  const moons = minMoons + randomInt(maxMoons - minMoons + 1);
  const ring = pickWeighted(ringWeights).ring;
  return { moons, ring };
}

function rollVisual(type: PlanetType): PlanetVisual {
  const bandCount =
    type === 'gasGiant' ? 4 + randomInt(3) : type === 'exotic' ? 2 + randomInt(3) : 1 + randomInt(3);
  return {
    paletteIndex: randomInt(3),
    bandCount,
    tiltDeg: -26 + randomInt(53),
    cloudOpacity: 35 + randomInt(45),
    featureSeed: randomInt(10000),
    moonAngleDeg: randomInt(360),
  };
}

function rollDifferentIndex(length: number, current?: number): number {
  if (length <= 1) return 0;
  if (current === undefined) return randomInt(length);
  const next = randomInt(length - 1);
  return next >= current ? next + 1 : next;
}

export function createPlanet(options: {
  id: number;
  typeFilter: PlanetTypeFilter;
  nameStyle: NameStyle;
  previous?: PlanetProfile;
  excludeNames?: Set<string>;
}): PlanetProfile {
  const { id, typeFilter, nameStyle, previous, excludeNames } = options;
  const locks = previous?.locks ?? [];
  const isLocked = (field: PlanetLockField) => Boolean(previous && locks.includes(field));

  const type: PlanetType = isLocked('type')
    ? previous!.type
    : typeFilter === 'all'
      ? pick(PLANET_TYPES)
      : typeFilter;

  const typeChanged = Boolean(previous && previous.type !== type);

  const name = isLocked('name') ? previous!.name : generatePlanetName(nameStyle, excludeNames);
  const star = isLocked('star') ? previous!.star : rollStar(type);
  const gravityG = isLocked('gravity') && !typeChanged ? previous!.gravityG : rollGravityG(type);

  const atmoPair =
    isLocked('atmosphere') && !typeChanged
      ? { atmosphere: previous!.atmosphere, breathability: previous!.breathability }
      : rollAtmosphere(type);

  const moonsRings =
    isLocked('moonsRings') && !typeChanged
      ? { moons: previous!.moons, ring: previous!.ring }
      : rollMoonsAndRings(type);

  const landmarkIndex =
    isLocked('landmark') && !typeChanged
      ? previous!.landmarkIndex
      : randomInt(LANDMARKS_PER_TYPE);

  const ecologyIndex =
    isLocked('ecology') && !typeChanged
      ? previous!.ecologyIndex
      : randomInt(ECOLOGIES_PER_TYPE);

  const hookIndex =
    isLocked('hook') && !typeChanged
      ? previous!.hookIndex
      : randomInt(HOOKS_PER_TYPE);

  return {
    id,
    name,
    type,
    star,
    gravityG,
    atmosphere: atmoPair.atmosphere,
    breathability: atmoPair.breathability,
    moons: moonsRings.moons,
    ring: moonsRings.ring,
    landmarkIndex,
    ecologyIndex,
    hookIndex,
    visual: rollVisual(type),
    locks: [...locks],
  };
}

/** 生成 1–6 颗星球组成的星系批次，确保同一批次内名称不重复 */
export function createPlanetBatch(options: {
  count: number;
  typeFilter: PlanetTypeFilter;
  nameStyle: NameStyle;
  nextId: () => number;
}): PlanetProfile[] {
  const clamped = Math.max(1, Math.min(6, Math.round(options.count)));
  const usedNames = new Set<string>();
  const batch: PlanetProfile[] = [];

  for (let i = 0; i < clamped; i++) {
    const planet = createPlanet({
      id: options.nextId(),
      typeFilter: options.typeFilter,
      nameStyle: options.nameStyle,
      excludeNames: usedNames,
    });
    usedNames.add(planet.name);
    batch.push(planet);
  }
  return batch;
}

/** 单独重摇某一个字段，同时维持物理约束一致性 */
export function rerollPlanetField(
  planet: PlanetProfile,
  field: PlanetLockField,
  nameStyle: NameStyle,
  siblingNames?: Set<string>
): PlanetProfile {
  if (planet.locks.includes(field)) return planet;

  switch (field) {
    case 'name': {
      const exclude = new Set(siblingNames);
      exclude.add(planet.name);
      return { ...planet, name: generatePlanetName(nameStyle, exclude) };
    }
    case 'type': {
      const others = PLANET_TYPES.filter((t) => t !== planet.type);
      const nextType = pick(others);
      // 切换行星类型后，所有未锁定的属性及受类型约束的物理项按新类型重新生成，保留已锁定的星名/恒星
      return createPlanet({
        id: planet.id,
        typeFilter: nextType,
        nameStyle,
        previous: planet,
        excludeNames: siblingNames,
      });
    }
    case 'star': {
      let nextStar = rollStar(planet.type);
      for (let i = 0; i < 6 && nextStar === planet.star; i++) {
        nextStar = rollStar(planet.type);
      }
      return { ...planet, star: nextStar };
    }
    case 'gravity': {
      let nextGravity = rollGravityG(planet.type);
      for (let i = 0; i < 6 && nextGravity === planet.gravityG; i++) {
        nextGravity = rollGravityG(planet.type);
      }
      return { ...planet, gravityG: nextGravity };
    }
    case 'atmosphere': {
      const pool = PLANET_PHYSICS[planet.type].atmospheres;
      if (pool.length <= 1) return planet;
      const others = pool.filter((item) => item.atmosphere !== planet.atmosphere);
      const next = pick(others);
      return {
        ...planet,
        atmosphere: next.atmosphere,
        breathability: next.breathability,
      };
    }
    case 'moonsRings': {
      let next = rollMoonsAndRings(planet.type);
      for (let i = 0; i < 6 && next.moons === planet.moons && next.ring === planet.ring; i++) {
        next = rollMoonsAndRings(planet.type);
      }
      return { ...planet, moons: next.moons, ring: next.ring };
    }
    case 'landmark':
      return { ...planet, landmarkIndex: rollDifferentIndex(LANDMARKS_PER_TYPE, planet.landmarkIndex) };
    case 'ecology':
      return { ...planet, ecologyIndex: rollDifferentIndex(ECOLOGIES_PER_TYPE, planet.ecologyIndex) };
    case 'hook':
      return { ...planet, hookIndex: rollDifferentIndex(HOOKS_PER_TYPE, planet.hookIndex) };
  }
}

export function formatGravity(gravityG: number): string {
  return `${gravityG.toFixed(2)}g`;
}
