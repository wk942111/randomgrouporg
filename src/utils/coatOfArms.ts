import { randomInt } from '@/utils/random';

export type ShieldShapeId = 'heater' | 'french' | 'spanish' | 'swiss' | 'lozenge' | 'kite';

export type FieldDivisionId =
  | 'plain'
  | 'perPale'
  | 'perFess'
  | 'quarterly'
  | 'perBend'
  | 'chevron'
  | 'cross'
  | 'saltire';

export type TinctureId = 'or' | 'argent' | 'gules' | 'azure' | 'vert' | 'sable' | 'purpure';

export type TinctureGroup = 'metal' | 'colour';

export type ChargeId =
  | 'lion'
  | 'eagle'
  | 'dragon'
  | 'castle'
  | 'swordShield'
  | 'starMoon'
  | 'fleurDeLis'
  | 'crown'
  | 'stag'
  | 'oakTree';

export interface TinctureDef {
  id: TinctureId;
  heraldicName: string;
  group: TinctureGroup;
  hex: string;
  borderHex: string;
}

export interface ShieldShapeDef {
  id: ShieldShapeId;
  blazonName: string;
  path: string;
  chargeX: number;
  chargeY: number;
  chargeScale: number;
}

export interface MottoPreset {
  id: string;
  latin: string;
  meaningEn: string;
}

export interface CoatOfArmsLocks {
  shape: boolean;
  division: boolean;
  tinctures: boolean;
  charge: boolean;
  motto: boolean;
}

export interface CoatOfArmsConfig {
  seed: string;
  shape: ShieldShapeId;
  division: FieldDivisionId;
  primaryTincture: TinctureId;
  secondaryTincture: TinctureId;
  charge: ChargeId;
  chargeTincture: TinctureId;
  showMotto: boolean;
  motto: string;
  ruleOfTincture: boolean;
}

export interface TinctureComplianceResult {
  compliant: boolean;
  fieldContrast: boolean;
  chargeContrast: boolean;
}

export const TINCTURES: readonly TinctureDef[] = [
  { id: 'or', heraldicName: 'Or', group: 'metal', hex: '#F4C430', borderHex: '#713F12' },
  { id: 'argent', heraldicName: 'Argent', group: 'metal', hex: '#F8FAFC', borderHex: '#334155' },
  { id: 'gules', heraldicName: 'Gules', group: 'colour', hex: '#C81E1E', borderHex: '#450A0A' },
  { id: 'azure', heraldicName: 'Azure', group: 'colour', hex: '#1D4ED8', borderHex: '#172554' },
  { id: 'vert', heraldicName: 'Vert', group: 'colour', hex: '#15803D', borderHex: '#052E16' },
  { id: 'sable', heraldicName: 'Sable', group: 'colour', hex: '#18181B', borderHex: '#09090B' },
  { id: 'purpure', heraldicName: 'Purpure', group: 'colour', hex: '#7E22CE', borderHex: '#3B0764' },
] as const;

export const TINCTURE_MAP: Record<TinctureId, TinctureDef> = {
  or: TINCTURES[0],
  argent: TINCTURES[1],
  gules: TINCTURES[2],
  azure: TINCTURES[3],
  vert: TINCTURES[4],
  sable: TINCTURES[5],
  purpure: TINCTURES[6],
};

export const METAL_TINCTURES: readonly TinctureId[] = ['or', 'argent'];
export const COLOUR_TINCTURES: readonly TinctureId[] = [
  'gules',
  'azure',
  'vert',
  'sable',
  'purpure',
];

export const SHIELD_SHAPES: readonly ShieldShapeDef[] = [
  {
    id: 'heater',
    blazonName: 'Heater',
    path: 'M 74 44 L 326 44 L 326 176 C 326 266 264 326 200 356 C 136 326 74 266 74 176 Z',
    chargeX: 200,
    chargeY: 180,
    chargeScale: 1.0,
  },
  {
    id: 'french',
    blazonName: 'French',
    path: 'M 72 44 L 328 44 L 328 242 C 328 296 296 320 246 328 C 224 332 210 340 200 358 C 190 340 176 332 154 328 C 104 320 72 296 72 242 Z',
    chargeX: 200,
    chargeY: 184,
    chargeScale: 1.0,
  },
  {
    id: 'spanish',
    blazonName: 'Spanish',
    path: 'M 76 44 L 324 44 L 324 224 A 124 128 0 0 1 76 224 Z',
    chargeX: 200,
    chargeY: 182,
    chargeScale: 1.0,
  },
  {
    id: 'swiss',
    blazonName: 'Swiss',
    path: 'M 70 46 Q 135 66 200 42 Q 265 66 330 46 L 316 112 Q 332 154 316 202 C 304 274 256 326 200 356 C 144 326 96 274 84 202 Q 68 154 84 112 Z',
    chargeX: 200,
    chargeY: 184,
    chargeScale: 0.94,
  },
  {
    id: 'lozenge',
    blazonName: 'Lozenge',
    path: 'M 200 34 L 336 196 L 200 358 L 64 196 Z',
    chargeX: 200,
    chargeY: 196,
    chargeScale: 0.84,
  },
  {
    id: 'kite',
    blazonName: 'Kite',
    path: 'M 88 94 A 112 58 0 0 1 312 94 C 312 198 258 298 200 362 C 142 298 88 198 88 94 Z',
    chargeX: 200,
    chargeY: 168,
    chargeScale: 0.88,
  },
] as const;

export const SHIELD_SHAPE_MAP: Record<ShieldShapeId, ShieldShapeDef> = {
  heater: SHIELD_SHAPES[0],
  french: SHIELD_SHAPES[1],
  spanish: SHIELD_SHAPES[2],
  swiss: SHIELD_SHAPES[3],
  lozenge: SHIELD_SHAPES[4],
  kite: SHIELD_SHAPES[5],
};

export const FIELD_DIVISIONS: readonly FieldDivisionId[] = [
  'plain',
  'perPale',
  'perFess',
  'quarterly',
  'perBend',
  'chevron',
  'cross',
  'saltire',
] as const;

export const CHARGES: readonly ChargeId[] = [
  'lion',
  'eagle',
  'dragon',
  'castle',
  'swordShield',
  'starMoon',
  'fleurDeLis',
  'crown',
  'stag',
  'oakTree',
] as const;

export const MOTTO_PRESETS: readonly MottoPreset[] = [
  { id: 'fortis', latin: 'FORTIS ET FIDELIS', meaningEn: 'Brave and faithful' },
  { id: 'audaces', latin: 'AUDACES FORTUNA JUVAT', meaningEn: 'Fortune favors the bold' },
  { id: 'astra', latin: 'PER ASPERA AD ASTRA', meaningEn: 'Through hardship to the stars' },
  { id: 'vigilans', latin: 'SEMPER VIGILANS', meaningEn: 'Always vigilant' },
  { id: 'veritas', latin: 'VINCIT OMNIA VERITAS', meaningEn: 'Truth conquers all' },
  { id: 'honor', latin: 'HONOR ET VIRTUS', meaningEn: 'Honor and virtue' },
  { id: 'unitas', latin: 'EX UNITATE VIRES', meaningEn: 'From unity, strength' },
  { id: 'retrorsum', latin: 'NUNQUAM RETRORSUM', meaningEn: 'Never backward' },
  { id: 'lux', latin: 'LUX IN TENEBRIS', meaningEn: 'Light in darkness' },
  { id: 'fide', latin: 'FIDE ET ARMIS', meaningEn: 'By faith and arms' },
  { id: 'invictus', latin: 'INVICTUS MANEO', meaningEn: 'I remain unconquered' },
  { id: 'subSole', latin: 'SUB SOLE SUB UMBRA', meaningEn: 'In sun and in shade' },
] as const;

const SEED_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** 使用 Web Crypto (randomInt) 生成 8 位无歧义随机种子（格式 XXXX-XXXX） */
export function createCryptoSeed(): string {
  let raw = '';
  for (let i = 0; i < 8; i++) {
    raw += SEED_ALPHABET[randomInt(SEED_ALPHABET.length)];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

/** 清理并规范用户输入的种子字符串 */
export function normalizeSeed(input: string): string {
  const cleaned = input.trim().toUpperCase().replace(/\s+/g, '-');
  return cleaned.slice(0, 32);
}

/** FNV-1a 32-bit 哈希，将任意字符串映射为确定性无符号整数 */
function hashSeedString(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32 确定性伪随机数生成器，仅用于由给定种子可复现派生纹章特征 */
function createSeededRng(seed: string): () => number {
  let state = hashSeedString(seed || 'HERALDRY-2026');
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFromSeed<T>(items: readonly T[], next: () => number): T {
  const index = Math.floor(next() * items.length);
  return items[Math.min(index, items.length - 1)];
}

/** 根据 Rule of Tincture 或自由配色派生主色、辅色与图腾色 */
function rollTinctures(
  ruleOfTincture: boolean,
  division: FieldDivisionId,
  next: () => number
): {
  primaryTincture: TinctureId;
  secondaryTincture: TinctureId;
  chargeTincture: TinctureId;
} {
  if (ruleOfTincture) {
    // 传统高对比：优先深色珐琅作主底、金属作辅色或图腾，或反过来
    const primaryIsColour = next() < 0.72;
    const primaryPool = primaryIsColour ? COLOUR_TINCTURES : METAL_TINCTURES;
    const oppositePool = primaryIsColour ? METAL_TINCTURES : COLOUR_TINCTURES;

    const primaryTincture = pickFromSeed(primaryPool, next);
    const secondaryTincture = pickFromSeed(oppositePool, next);

    // 针对普通单色底与交叉分格，确保图腾与主底属于异类（金属 vs 珐琅）
    let chargeTincture: TinctureId;
    if (division === 'plain') {
      chargeTincture = pickFromSeed(oppositePool, next);
    } else if (division === 'chevron' || division === 'cross' || division === 'saltire') {
      // 普通纹带占中轴，图腾优先取另一金属或异类强对比色
      const distinctOpposite = oppositePool.filter((id) => id !== secondaryTincture);
      if (distinctOpposite.length > 0 && next() < 0.7) {
        chargeTincture = pickFromSeed(distinctOpposite, next);
      } else {
        chargeTincture = pickFromSeed(oppositePool, next);
      }
    } else {
      chargeTincture = pickFromSeed(oppositePool, next);
    }

    return { primaryTincture, secondaryTincture, chargeTincture };
  }

  // 自由奇幻模式：全 7 色自由组合（仅避免与主底完全同色导致隐身）
  const allIds = TINCTURES.map((t) => t.id);
  const primaryTincture = pickFromSeed(allIds, next);
  const secondaryCandidates = allIds.filter((id) => id !== primaryTincture);
  const secondaryTincture = pickFromSeed(secondaryCandidates, next);
  const chargeCandidates = allIds.filter((id) => id !== primaryTincture);
  const chargeTincture = pickFromSeed(chargeCandidates, next);

  return { primaryTincture, secondaryTincture, chargeTincture };
}

/** 校验当前配置是否严格符合经典纹章配色法则（Rule of Tincture） */
export function checkRuleOfTincture(config: CoatOfArmsConfig): TinctureComplianceResult {
  const primaryGroup = TINCTURE_MAP[config.primaryTincture].group;
  const secondaryGroup = TINCTURE_MAP[config.secondaryTincture].group;
  const chargeGroup = TINCTURE_MAP[config.chargeTincture].group;

  // 纯色单底不涉及辅色拼接；带分割/纹带时要求主辅属于金属与珐琅异类
  const fieldContrast = config.division === 'plain' ? true : primaryGroup !== secondaryGroup;
  // 中央图腾需与主底色属于异类（金属叠珐琅 或 珐琅叠金属）
  const chargeContrast = chargeGroup !== primaryGroup;

  return {
    compliant: fieldContrast && chargeContrast,
    fieldContrast,
    chargeContrast,
  };
}

/** 由种子确定性生成完整纹章配置，可保留已锁定图层 */
export function generateCoatOfArmsFromSeed(
  seedInput: string,
  options?: {
    ruleOfTincture?: boolean;
    showMotto?: boolean;
    previous?: CoatOfArmsConfig;
    locks?: CoatOfArmsLocks;
  }
): CoatOfArmsConfig {
  const seed = normalizeSeed(seedInput) || createCryptoSeed();
  const ruleOfTincture = options?.ruleOfTincture ?? options?.previous?.ruleOfTincture ?? true;
  const showMotto = options?.showMotto ?? options?.previous?.showMotto ?? true;
  const prev = options?.previous;
  const locks = options?.locks;

  const next = createSeededRng(`${seed}|rot:${ruleOfTincture ? '1' : '0'}`);

  const rolledShape = pickFromSeed(SHIELD_SHAPES, next).id;
  const rolledDivision = pickFromSeed(FIELD_DIVISIONS, next);
  const rolledTinctures = rollTinctures(ruleOfTincture, rolledDivision, next);
  const rolledCharge = pickFromSeed(CHARGES, next);
  const rolledMotto = pickFromSeed(MOTTO_PRESETS, next).latin;

  const shape = locks?.shape && prev ? prev.shape : rolledShape;
  const division = locks?.division && prev ? prev.division : rolledDivision;
  const tinctures =
    locks?.tinctures && prev
      ? {
          primaryTincture: prev.primaryTincture,
          secondaryTincture: prev.secondaryTincture,
          chargeTincture: prev.chargeTincture,
        }
      : rolledTinctures;
  const charge = locks?.charge && prev ? prev.charge : rolledCharge;
  const motto = locks?.motto && prev ? prev.motto : rolledMotto;

  return {
    seed,
    shape,
    division,
    primaryTincture: tinctures.primaryTincture,
    secondaryTincture: tinctures.secondaryTincture,
    charge,
    chargeTincture: tinctures.chargeTincture,
    showMotto,
    motto,
    ruleOfTincture,
  };
}

/** 当用户手动开启 Rule of Tincture 时，温和修正冲突色彩以立刻达标 */
export function enforceRuleOfTincture(config: CoatOfArmsConfig): CoatOfArmsConfig {
  const compliance = checkRuleOfTincture(config);
  if (compliance.compliant) return config;

  const primaryGroup = TINCTURE_MAP[config.primaryTincture].group;
  const oppositePool = primaryGroup === 'colour' ? METAL_TINCTURES : COLOUR_TINCTURES;
  const next = createSeededRng(`${config.seed}|fix`);

  const secondaryTincture =
    config.division !== 'plain' && !compliance.fieldContrast
      ? pickFromSeed(oppositePool, next)
      : config.secondaryTincture;

  const chargeTincture = !compliance.chargeContrast
    ? pickFromSeed(oppositePool, next)
    : config.chargeTincture;

  return {
    ...config,
    secondaryTincture,
    chargeTincture,
    ruleOfTincture: true,
  };
}

/** 返回英文标准纹章描述语（Blazon） */
export function generateBlazon(config: CoatOfArmsConfig): string {
  const p = TINCTURE_MAP[config.primaryTincture].heraldicName;
  const s = TINCTURE_MAP[config.secondaryTincture].heraldicName;
  const c = TINCTURE_MAP[config.chargeTincture].heraldicName;
  const shapeName = SHIELD_SHAPE_MAP[config.shape].blazonName;

  const chargePhrase = getChargeBlazonPhrase(config.charge);
  let fieldPhrase = '';

  switch (config.division) {
    case 'plain':
      fieldPhrase = `${p}`;
      break;
    case 'perPale':
      fieldPhrase = `Party per pale ${p} and ${s}`;
      break;
    case 'perFess':
      fieldPhrase = `Party per fess ${p} and ${s}`;
      break;
    case 'quarterly':
      fieldPhrase = `Quarterly ${p} and ${s}`;
      break;
    case 'perBend':
      fieldPhrase = `Party per bend ${p} and ${s}`;
      break;
    case 'chevron':
      fieldPhrase = `${p}, a chevron ${s}`;
      break;
    case 'cross':
      fieldPhrase = `${p}, a cross ${s}`;
      break;
    case 'saltire':
      fieldPhrase = `${p}, a saltire ${s}`;
      break;
    default:
      fieldPhrase = `${p}`;
      break;
  }

  const connector =
    config.division === 'chevron' || config.division === 'cross' || config.division === 'saltire'
      ? 'overall'
      : 'charged with';

  return `${fieldPhrase}, ${connector} ${chargePhrase} ${c}, upon a ${shapeName} escutcheon.`;
}

function getChargeBlazonPhrase(charge: ChargeId): string {
  switch (charge) {
    case 'lion':
      return 'a lion rampant';
    case 'eagle':
      return 'a double-headed eagle displayed';
    case 'dragon':
      return 'a dragon segreant';
    case 'castle':
      return 'a triple-towered castle';
    case 'swordShield':
      return 'two swords in saltire surmounted by a buckler';
    case 'starMoon':
      return 'a crescent surmounted by an estoile';
    case 'fleurDeLis':
      return 'a fleur-de-lis';
    case 'crown':
      return 'an antique royal crown';
    case 'stag':
      return "a stag's head cabossed";
    case 'oakTree':
      return 'an oak tree eradicated';
    default:
      return 'an emblem';
  }
}

/** 内部 XML 转义，防止自定义格言破坏 SVG 结构 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** 返回分割几何 SVG 标记（将被裁剪在盾形 clipPath 内部） */
function renderDivisionSvg(
  division: FieldDivisionId,
  primaryHex: string,
  secondaryHex: string
): string {
  const baseRect = `<rect x="40" y="20" width="320" height="360" fill="${primaryHex}" />`;

  switch (division) {
    case 'plain':
      return baseRect;
    case 'perPale':
      return `${baseRect}<rect x="200" y="20" width="160" height="360" fill="${secondaryHex}" />`;
    case 'perFess':
      return `${baseRect}<rect x="40" y="192" width="320" height="190" fill="${secondaryHex}" />`;
    case 'quarterly':
      return [
        baseRect,
        `<rect x="200" y="20" width="160" height="172" fill="${secondaryHex}" />`,
        `<rect x="40" y="192" width="160" height="190" fill="${secondaryHex}" />`,
      ].join('');
    case 'perBend':
      return `${baseRect}<polygon points="40,20 360,340 360,380 40,380" fill="${secondaryHex}" />`;
    case 'chevron':
      return `${baseRect}<polygon points="40,248 200,118 360,248 360,308 200,178 40,308" fill="${secondaryHex}" />`;
    case 'cross':
      return [
        baseRect,
        `<rect x="172" y="20" width="56" height="360" fill="${secondaryHex}" />`,
        `<rect x="40" y="160" width="320" height="56" fill="${secondaryHex}" />`,
      ].join('');
    case 'saltire':
      return [
        baseRect,
        `<polygon points="56,20 360,324 344,364 40,60" fill="${secondaryHex}" />`,
        `<polygon points="344,20 40,324 56,364 360,60" fill="${secondaryHex}" />`,
      ].join('');
    default:
      return baseRect;
  }
}

/** 返回规范化坐标系 (-64..64, -64..64) 下的中央图腾清晰矢量 SVG */
function renderChargeSvg(charge: ChargeId, fillHex: string, strokeHex: string): string {
  const style = `fill="${fillHex}" stroke="${strokeHex}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;

  switch (charge) {
    case 'lion':
      return [
        `<path ${style} d="M -6 -52 C 6 -56 18 -48 20 -36 C 28 -36 32 -28 26 -22 L 18 -20 C 24 -12 36 -16 44 -26 C 48 -20 42 -8 30 -4 L 18 -2 C 26 8 34 22 36 38 L 24 44 L 16 26 L 6 18 L 2 44 L -12 46 L -10 18 C -20 12 -24 0 -22 -14 L -36 -6 L -44 -14 L -26 -28 C -30 -38 -20 -50 -6 -52 Z" />`,
        `<path ${style} d="M -20 4 C -38 8 -48 -8 -44 -26 C -42 -34 -34 -38 -28 -32 C -34 -28 -36 -18 -32 -10 C -28 -2 -22 -2 -18 -4 Z" />`,
        `<circle cx="6" cy="-38" r="2.6" fill="${strokeHex}" />`,
      ].join('');
    case 'eagle':
      return [
        `<path ${style} d="M 0 -24 L -12 -46 L -28 -44 L -20 -36 L -16 -24 L -56 -38 L -52 -18 L -62 -10 L -46 -4 L -54 8 L -34 10 L -22 4 L -14 24 L -30 46 L -14 42 L 0 54 L 14 42 L 30 46 L 14 24 L 22 4 L 34 10 L 54 8 L 46 -4 L 62 -10 L 52 -18 L 56 -38 L 16 -24 L 20 -36 L 28 -44 L 12 -46 Z" />`,
        `<path d="M -18 -20 L 0 -10 L 18 -20" fill="none" stroke="${strokeHex}" stroke-width="2.2" />`,
        `<circle cx="-14" cy="-39" r="2.2" fill="${strokeHex}" />`,
        `<circle cx="14" cy="-39" r="2.2" fill="${strokeHex}" />`,
      ].join('');
    case 'dragon':
      return [
        `<path ${style} d="M -8 -52 L 6 -46 L 18 -54 L 14 -38 L 26 -30 L 10 -24 C 14 -12 24 -16 42 -36 C 52 -20 46 2 30 14 L 46 20 L 22 26 C 14 38 -2 48 -24 50 C -40 50 -50 38 -42 26 C -34 16 -22 24 -26 34 C -14 36 -4 28 -4 16 C -16 12 -28 14 -40 22 L -34 6 L -18 0 C -28 -12 -44 -14 -56 -4 C -52 -22 -36 -36 -16 -34 C -18 -42 -14 -48 -8 -52 Z" />`,
        `<circle cx="8" cy="-36" r="2.4" fill="${strokeHex}" />`,
      ].join('');
    case 'castle':
      return [
        `<path ${style} d="M -46 44 L -46 -18 L -36 -18 L -36 -6 L -28 -6 L -28 -18 L -18 -18 L -18 -2 L -14 -2 L -14 -42 L -4 -42 L -4 -30 L 4 -30 L 4 -42 L 14 -42 L 14 -2 L 18 -2 L 18 -18 L 28 -18 L 28 -6 L 36 -6 L 36 -18 L 46 -18 L 46 44 Z" />`,
        `<path d="M -11 44 L -11 22 A 11 11 0 0 1 11 22 L 11 44 Z" fill="${strokeHex}" />`,
        `<rect x="-36" y="4" width="8" height="14" rx="2" fill="${strokeHex}" />`,
        `<rect x="28" y="4" width="8" height="14" rx="2" fill="${strokeHex}" />`,
        `<rect x="-4" y="-20" width="8" height="14" rx="2" fill="${strokeHex}" />`,
      ].join('');
    case 'swordShield':
      return [
        `<path ${style} d="M -48 -46 L -36 -48 L 46 34 L 54 26 L 60 32 L 46 46 L 40 40 L 36 44 L 30 38 L 36 32 L -48 -36 Z" />`,
        `<path ${style} d="M 48 -46 L 36 -48 L -46 34 L -54 26 L -60 32 L -46 46 L -40 40 L -36 44 L -30 38 L -36 32 L 48 -36 Z" />`,
        `<path ${style} d="M -26 -24 L 26 -24 L 26 2 C 26 22 12 34 0 42 C -12 34 -26 22 -26 2 Z" />`,
        `<circle cx="0" cy="4" r="6" fill="${strokeHex}" />`,
      ].join('');
    case 'starMoon':
      return [
        `<path ${style} d="M -42 2 C -42 30 -18 50 10 50 C 32 50 48 36 52 18 C 40 28 24 32 8 28 C -14 24 -26 6 -24 -14 C -36 -8 -42 -2 -42 2 Z" />`,
        `<polygon ${style} points="8,-52 15,-30 36,-36 22,-18 42,-8 20,-4 26,18 8,4 -10,18 -4,-4 -26,-8 -6,-18 -20,-36 1,-30" />`,
      ].join('');
    case 'fleurDeLis':
      return [
        `<path ${style} d="M 0 -56 C 14 -38 18 -14 8 6 L 14 6 C 20 -18 36 -30 50 -20 C 56 -14 52 4 36 12 C 44 12 48 18 44 24 C 34 26 22 20 14 14 L 18 32 L 10 34 C 8 44 4 50 0 56 C -4 50 -8 44 -10 34 L -18 32 L -14 14 C -22 20 -34 26 -44 24 C -48 18 -44 12 -36 12 C -52 4 -56 -14 -50 -20 C -36 -30 -20 -18 -14 6 L -8 6 C -18 -14 -14 -38 0 -56 Z" />`,
        `<rect ${style} x="-24" y="6" width="48" height="10" rx="4" />`,
      ].join('');
    case 'crown':
      return [
        `<path ${style} d="M -48 34 L -56 -18 L -28 6 L -18 -30 L 0 -6 L 18 -30 L 28 6 L 56 -18 L 48 34 Z" />`,
        `<rect ${style} x="-48" y="24" width="96" height="16" rx="4" />`,
        `<circle ${style} cx="-56" cy="-22" r="5" />`,
        `<circle ${style} cx="-18" cy="-35" r="5.5" />`,
        `<circle ${style} cx="18" cy="-35" r="5.5" />`,
        `<circle ${style} cx="56" cy="-22" r="5" />`,
        `<circle cx="-24" cy="32" r="3" fill="${strokeHex}" />`,
        `<circle cx="0" cy="32" r="3.5" fill="${strokeHex}" />`,
        `<circle cx="24" cy="32" r="3" fill="${strokeHex}" />`,
      ].join('');
    case 'stag':
      return [
        `<path ${style} d="M -12 -14 C -24 -28 -32 -40 -48 -46 C -42 -36 -36 -28 -30 -22 L -52 -24 C -42 -16 -32 -12 -22 -8 L -18 0 L -28 6 L -20 14 L -12 10 L -14 32 L 0 48 L 14 32 L 12 10 L 20 14 L 28 6 L 18 0 L 22 -8 C 32 -12 42 -16 52 -24 L 30 -22 C 36 -28 42 -36 48 -46 C 32 -40 24 -28 12 -14 L 20 -36 L 12 -48 L 4 -24 L 0 -16 L -4 -24 L -12 -48 L -20 -36 Z" />`,
        `<circle cx="-6" cy="14" r="2.4" fill="${strokeHex}" />`,
        `<circle cx="6" cy="14" r="2.4" fill="${strokeHex}" />`,
      ].join('');
    case 'oakTree':
      return [
        `<path ${style} d="M 0 -54 C 14 -54 24 -44 24 -34 C 38 -36 48 -24 44 -10 C 52 0 46 16 32 16 C 24 22 14 20 8 16 L 10 36 L 26 48 L 12 48 L 2 42 L 0 52 L -2 42 L -12 48 L -26 48 L -10 36 L -8 16 C -14 20 -24 22 -32 16 C -46 16 -52 0 -44 -10 C -48 -24 -38 -36 -24 -34 C -24 -44 -14 -54 0 -54 Z" />`,
        `<path d="M 0 -30 L 0 12 M 0 -10 L -16 -20 M 0 -6 L 16 -16" fill="none" stroke="${strokeHex}" stroke-width="2.4" stroke-linecap="round" />`,
      ].join('');
    default:
      return `<circle ${style} cx="0" cy="0" r="36" />`;
  }
}

/** 构造完整、独立、无水印的标准矢量 SVG 字符串 */
export function buildCoatOfArmsSvg(
  config: CoatOfArmsConfig,
  options?: { width?: number; height?: number; idPrefix?: string }
): string {
  const width = options?.width ?? 400;
  const height = options?.height ?? 460;
  const prefix = options?.idPrefix ?? 'coa';

  const shapeDef = SHIELD_SHAPE_MAP[config.shape];
  const primary = TINCTURE_MAP[config.primaryTincture];
  const secondary = TINCTURE_MAP[config.secondaryTincture];
  const chargeTincture = TINCTURE_MAP[config.chargeTincture];

  // 为图腾轮廓选择清晰对比描边色
  const chargeStroke =
    chargeTincture.id === 'sable'
      ? '#E4E4E7'
      : chargeTincture.group === 'metal'
        ? '#1E293B'
        : '#0F172A';

  const divisionSvg = renderDivisionSvg(config.division, primary.hex, secondary.hex);
  const chargeSvg = renderChargeSvg(config.charge, chargeTincture.hex, chargeStroke);

  const mottoTrimmed = config.motto.trim().slice(0, 36);
  const mottoSvg =
    config.showMotto && mottoTrimmed.length > 0
      ? [
          `<g aria-label="Motto Ribbon">`,
          `<path d="M 42 396 L 78 386 L 78 424 L 42 432 L 54 414 Z" fill="#D9C398" stroke="#5C4421" stroke-width="2.4" stroke-linejoin="round" />`,
          `<path d="M 358 396 L 322 386 L 322 424 L 358 432 L 346 414 Z" fill="#D9C398" stroke="#5C4421" stroke-width="2.4" stroke-linejoin="round" />`,
          `<path d="M 68 382 Q 200 402 332 382 L 332 422 Q 200 442 68 422 Z" fill="#F6E9CD" stroke="#5C4421" stroke-width="2.6" stroke-linejoin="round" />`,
          `<text x="200" y="411" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${mottoTrimmed.length > 24 ? '12.5' : '14.5'}" font-weight="700" letter-spacing="1.4" fill="#3B2710">${escapeXml(mottoTrimmed.toUpperCase())}</text>`,
          `</g>`,
        ].join('')
      : '';

  const clipId = `${prefix}-shield-clip`;
  const sheenId = `${prefix}-shield-sheen`;
  const rimId = `${prefix}-rim-grad`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460" width="${width}" height="${height}" role="img">`,
    `<defs>`,
    `<clipPath id="${clipId}"><path d="${shapeDef.path}" /></clipPath>`,
    `<linearGradient id="${sheenId}" x1="0%" y1="0%" x2="100%" y2="100%">`,
    `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22" />`,
    `<stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.02" />`,
    `<stop offset="100%" stop-color="#000000" stop-opacity="0.16" />`,
    `</linearGradient>`,
    `<linearGradient id="${rimId}" x1="0%" y1="0%" x2="0%" y2="100%">`,
    `<stop offset="0%" stop-color="#EAB308" />`,
    `<stop offset="50%" stop-color="#CA8A04" />`,
    `<stop offset="100%" stop-color="#854D0E" />`,
    `</linearGradient>`,
    `</defs>`,
    `<g clip-path="url(#${clipId})">`,
    divisionSvg,
    `<g transform="translate(${shapeDef.chargeX}, ${shapeDef.chargeY}) scale(${shapeDef.chargeScale})">`,
    chargeSvg,
    `</g>`,
    `<rect x="40" y="20" width="320" height="360" fill="url(#${sheenId})" />`,
    `</g>`,
    `<path d="${shapeDef.path}" fill="none" stroke="url(#${rimId})" stroke-width="8" stroke-linejoin="round" />`,
    `<path d="${shapeDef.path}" fill="none" stroke="#1E293B" stroke-width="2" stroke-linejoin="round" />`,
    mottoSvg,
    `</svg>`,
  ].join('');
}
