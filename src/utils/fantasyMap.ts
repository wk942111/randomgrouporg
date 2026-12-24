import { createPrivateHash } from '@/utils/privateHash';
import { randomInt } from '@/utils/random';

export type MapTemplate = 'continent' | 'twinContinents' | 'archipelago' | 'islandChain';
export type MapVisualStyle = 'parchment' | 'terrain' | 'lineart';
export type BiomeType =
  | 'deepOcean'
  | 'shallowOcean'
  | 'tundra'
  | 'desert'
  | 'grassland'
  | 'forest'
  | 'swamp'
  | 'mountain'
  | 'snowPeak';
export type SettlementKind = 'capital' | 'port' | 'city';

export interface FantasyMapConfig {
  seed: string;
  template: MapTemplate;
  style: MapVisualStyle;
  seaLevel: number; // 25..75
  climate: number; // 0..100 (cold -> warm)
  moisture: number; // 0..100 (dry -> wet)
  fragmentation: number; // 0..100 (smooth -> jagged/fragmented)
  settlementCount: number; // 3..18
  showBorders: boolean;
  showRivers: boolean;
  showLabels: boolean;
}

export interface RiverPoint {
  x: number; // grid space [0..cols]
  y: number; // grid space [0..rows]
}

export interface MapSettlement {
  id: string;
  name: string;
  realmName: string;
  realmIndex: number;
  kind: SettlementKind;
  biome: BiomeType;
  gx: number;
  gy: number;
  coord: string;
}

export interface GeneratedWorld {
  config: FantasyMapConfig;
  seedUint32: number;
  seedHex: string;
  worldName: string;
  cols: number;
  rows: number;
  elevations: Float32Array;
  biomes: BiomeType[];
  realmIds: Int16Array; // -1 for water, 0..k-1 for realm index
  rivers: RiverPoint[][];
  settlements: MapSettlement[];
  realmCount: number;
  stats: {
    landPct: number;
    oceanPct: number;
    riverCount: number;
    settlementCount: number;
    realmCount: number;
  };
}

export const MAP_CANVAS_WIDTH = 1280;
export const MAP_CANVAS_HEIGHT = 832;
export const GRID_COLS = 160;
export const GRID_ROWS = 104;

export const DEFAULT_FANTASY_MAP_CONFIG: FantasyMapConfig = {
  seed: 'A7C4E92B',
  template: 'continent',
  style: 'parchment',
  seaLevel: 46,
  climate: 52,
  moisture: 55,
  fragmentation: 44,
  settlementCount: 9,
  showBorders: true,
  showRivers: true,
  showLabels: true,
};

export const TEMPLATE_DEFAULTS: Record<
  MapTemplate,
  Pick<FantasyMapConfig, 'seaLevel' | 'climate' | 'moisture' | 'fragmentation' | 'settlementCount'>
> = {
  continent: {
    seaLevel: 46,
    climate: 52,
    moisture: 55,
    fragmentation: 42,
    settlementCount: 9,
  },
  twinContinents: {
    seaLevel: 50,
    climate: 50,
    moisture: 52,
    fragmentation: 48,
    settlementCount: 12,
  },
  archipelago: {
    seaLevel: 60,
    climate: 62,
    moisture: 64,
    fragmentation: 74,
    settlementCount: 10,
  },
  islandChain: {
    seaLevel: 64,
    climate: 58,
    moisture: 60,
    fragmentation: 66,
    settlementCount: 8,
  },
};

export const fantasyMapShareHash = createPrivateHash('#fmap=', '__fantasy_map_share__');

/** 使用浏览器加密随机数生成 32-bit 大写十六进制世界种子 */
export function generateSeedHex(): string {
  const high = randomInt(0x10000);
  const low = randomInt(0x10000);
  const value = ((high << 16) | low) >>> 0;
  return value.toString(16).toUpperCase().padStart(8, '0');
}

/** 将任意用户输入字符串或 8 位十六进制种子映射为确定性 32-bit 无符号整数 */
export function parseSeedToUint32(seedInput: string): number {
  const cleaned = seedInput.trim();
  if (/^[0-9a-fA-F]{1,8}$/.test(cleaned)) {
    return parseInt(cleaned, 16) >>> 0;
  }
  const source = cleaned.length > 0 ? cleaned : DEFAULT_FANTASY_MAP_CONFIG.seed;
  let hash = 0x811c9dc5;
  for (let i = 0; i < source.length; i++) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** 将当前配置编码为紧凑 URL 片段参数 */
export function encodeFantasyMapConfig(config: FantasyMapConfig): string {
  const tmplMap: Record<MapTemplate, string> = {
    continent: 'c',
    twinContinents: 't',
    archipelago: 'a',
    islandChain: 'i',
  };
  const styleMap: Record<MapVisualStyle, string> = {
    parchment: 'p',
    terrain: 't',
    lineart: 'l',
  };
  const flags =
    (config.showBorders ? 1 : 0) | (config.showRivers ? 2 : 0) | (config.showLabels ? 4 : 0);
  const safeSeed = encodeURIComponent((config.seed.trim() || DEFAULT_FANTASY_MAP_CONFIG.seed).slice(0, 24));
  return [
    safeSeed,
    tmplMap[config.template],
    styleMap[config.style],
    clampInt(config.seaLevel, 25, 75),
    clampInt(config.climate, 0, 100),
    clampInt(config.moisture, 0, 100),
    clampInt(config.fragmentation, 0, 100),
    clampInt(config.settlementCount, 3, 18),
    flags,
  ].join('.');
}

/** 从 URL 片段解析世界配置，不合法时返回 null */
export function decodeFantasyMapConfig(token: string): Partial<FantasyMapConfig> | null {
  const parts = token.split('.');
  if (parts.length < 9) return null;
  const revTmpl: Record<string, MapTemplate> = {
    c: 'continent',
    t: 'twinContinents',
    a: 'archipelago',
    i: 'islandChain',
  };
  const revStyle: Record<string, MapVisualStyle> = {
    p: 'parchment',
    t: 'terrain',
    l: 'lineart',
  };
  const template = revTmpl[parts[1]];
  const style = revStyle[parts[2]];
  if (!template || !style) return null;

  let seed = DEFAULT_FANTASY_MAP_CONFIG.seed;
  try {
    seed = decodeURIComponent(parts[0]).slice(0, 24) || DEFAULT_FANTASY_MAP_CONFIG.seed;
  } catch {
    seed = DEFAULT_FANTASY_MAP_CONFIG.seed;
  }

  const seaLevel = clampInt(Number(parts[3]), 25, 75);
  const climate = clampInt(Number(parts[4]), 0, 100);
  const moisture = clampInt(Number(parts[5]), 0, 100);
  const fragmentation = clampInt(Number(parts[6]), 0, 100);
  const settlementCount = clampInt(Number(parts[7]), 3, 18);
  const flags = Number(parts[8]);
  if (Number.isNaN(flags)) return null;

  return {
    seed,
    template,
    style,
    seaLevel,
    climate,
    moisture,
    fragmentation,
    settlementCount,
    showBorders: (flags & 1) !== 0,
    showRivers: (flags & 2) !== 0,
    showLabels: (flags & 4) !== 0,
  };
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** 确定性 Mulberry32 伪随机数生成器 */
function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 2D 平滑值噪声与分形布朗运动 (fBm) */
function createNoise2D(seed: number) {
  const rng = createMulberry32(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  const base = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    base[i] = i;
    vals[i] = rng();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = base[i];
    base[i] = base[j];
    base[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    perm[i] = base[i & 255];
  }

  const hashVal = (ix: number, iy: number): number => {
    return vals[perm[(perm[ix & 255] + (iy & 255)) & 255]];
  };

  const smooth = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

  const sample = (x: number, y: number): number => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const v00 = hashVal(ix, iy);
    const v10 = hashVal(ix + 1, iy);
    const v01 = hashVal(ix, iy + 1);
    const v11 = hashVal(ix + 1, iy + 1);
    const nx0 = v00 + (v10 - v00) * fx;
    const nx1 = v01 + (v11 - v01) * fx;
    return nx0 + (nx1 - nx0) * fy;
  };

  const fbm = (x: number, y: number, octaves: number, lacunarity = 2.05, gain = 0.5): number => {
    let amp = 1;
    let freq = 1;
    let total = 0;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      total += sample(x * freq, y * freq) * amp;
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return total / norm;
  };

  return { sample, fbm };
}

const WORLD_PREFIXES = [
  'Aethel',
  'Val',
  'Eld',
  'Sol',
  'Kael',
  'Myr',
  'Oryn',
  'Thal',
  'Vyr',
  'Cael',
  'Drak',
  'Lyr',
  'Nyr',
  'Syl',
  'Kor',
  'Bel',
];

const WORLD_SUFFIXES = [
  'gard',
  'oria',
  'mere',
  'heim',
  'thas',
  'ia',
  'mark',
  'fall',
  'reach',
  'vale',
  'spire',
  'crest',
  'hold',
  'haven',
  'lands',
  'march',
];

const CITY_STARTS = [
  'Ald',
  'Bran',
  'Cairn',
  'Dun',
  'Ebon',
  'Frost',
  'Gale',
  'High',
  'Iron',
  'Jade',
  'Keld',
  'Lark',
  'Mire',
  'North',
  'Oakh',
  'Pyre',
  'Raven',
  'Silver',
  'Storm',
  'Thorn',
  'Umber',
  'Vael',
  'West',
  'Yew',
];

const CITY_ENDS = [
  'watch',
  'ford',
  'bridge',
  'keep',
  'stead',
  'wick',
  'burgh',
  'fell',
  'crest',
  'barrow',
  'vale',
  'gate',
  'spire',
  'moor',
  'dale',
  'rock',
];

const PORT_ENDS = [
  'port',
  'haven',
  'bay',
  'quay',
  'harbor',
  'cove',
  'landing',
  'tide',
  'anchorage',
  'shores',
];

const REALM_TITLES = [
  'Crown of',
  'Duchy of',
  'Dominion of',
  'March of',
  'Republic of',
  'Realm of',
  'Barony of',
  'Principality of',
];

function generateUniqueName(
  rng: () => number,
  starts: readonly string[],
  ends: readonly string[],
  used: Set<string>
): string {
  for (let attempt = 0; attempt < 40; attempt++) {
    const a = starts[Math.floor(rng() * starts.length)];
    const b = ends[Math.floor(rng() * ends.length)];
    const candidate = a + b;
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  const fallback = `${starts[Math.floor(rng() * starts.length)]}${ends[Math.floor(rng() * ends.length)]} ${used.size + 1}`;
  used.add(fallback);
  return fallback;
}

function isLandBiome(biome: BiomeType): boolean {
  return biome !== 'deepOcean' && biome !== 'shallowOcean';
}

function formatGridCoord(gx: number, gy: number): string {
  const colBucket = Math.min(15, Math.floor((gx / GRID_COLS) * 16));
  const rowBucket = Math.min(9, Math.floor((gy / GRID_ROWS) * 10)) + 1;
  return `${String.fromCharCode(65 + colBucket)}${rowBucket}`;
}

/** 评估不同地形模板在归一化坐标 (nx, ny) ∈ [-1, 1] 上的大陆掩膜 */
function evaluateTemplateMask(
  template: MapTemplate,
  nx: number,
  ny: number,
  angleOffset: number,
  archipelagoCenters: readonly { x: number; y: number; r: number }[]
): number {
  const edgeFade = Math.max(
    0,
    1 - Math.pow(Math.max(Math.abs(nx), Math.abs(ny)), 4.5) * 0.95
  );

  if (template === 'continent') {
    const dist = Math.hypot(nx * 0.96, ny * 1.12);
    const core = clamp01(1.18 - dist * 1.08);
    return core * edgeFade;
  }

  if (template === 'twinContinents') {
    const dWest = Math.hypot((nx + 0.48) * 1.35, (ny + 0.08) * 1.2);
    const dEast = Math.hypot((nx - 0.48) * 1.35, (ny - 0.08) * 1.2);
    const west = clamp01(1.12 - dWest * 1.15);
    const east = clamp01(1.12 - dEast * 1.15);
    // 中央海峡抑制
    const straitDip = Math.exp(-Math.pow(nx * 4.2, 2)) * 0.34;
    return clamp01(Math.max(west, east) - straitDip) * edgeFade;
  }

  if (template === 'archipelago') {
    let best = 0;
    for (let i = 0; i < archipelagoCenters.length; i++) {
      const c = archipelagoCenters[i];
      const d = Math.hypot(nx - c.x, ny - c.y) / c.r;
      const influence = clamp01(1.06 - d);
      if (influence > best) best = influence;
    }
    return best * edgeFade;
  }

  // islandChain: 沿对角弧线分布的火山岛链
  const cosA = Math.cos(angleOffset);
  const sinA = Math.sin(angleOffset);
  const rx = nx * cosA - ny * sinA;
  const ry = nx * sinA + ny * cosA;
  const curveY = Math.sin(rx * 2.5) * 0.22;
  const distToSpine = Math.abs(ry - curveY);
  const spine = clamp01(1 - distToSpine * 2.65);
  const pulse = 0.72 + 0.28 * Math.cos(rx * 9.5);
  const endTaper = clamp01(1 - Math.pow(Math.abs(rx) / 0.96, 3));
  return spine * pulse * endTaper * edgeFade;
}

/** 确定性生成完整奇幻大陆世界数据 */
export function generateFantasyWorld(config: FantasyMapConfig): GeneratedWorld {
  const seedUint32 = parseSeedToUint32(config.seed);
  const seedHex = seedUint32.toString(16).toUpperCase().padStart(8, '0');
  const rng = createMulberry32(seedUint32 ^ 0x9e3779b9);

  const elevNoise = createNoise2D((seedUint32 + 1013) >>> 0);
  const warpNoise = createNoise2D((seedUint32 + 4099) >>> 0);
  const moistNoise = createNoise2D((seedUint32 + 8191) >>> 0);
  const ridgeNoise = createNoise2D((seedUint32 + 12289) >>> 0);

  const usedNames = new Set<string>();
  const worldCoreName = generateUniqueName(rng, WORLD_PREFIXES, WORLD_SUFFIXES, usedNames);
  const worldName = worldCoreName;

  // 为群岛模板生成 7 个随机岛屿群中心
  const archipelagoCenters: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < 7; i++) {
    archipelagoCenters.push({
      x: (rng() - 0.5) * 1.45,
      y: (rng() - 0.5) * 1.35,
      r: 0.26 + rng() * 0.22,
    });
  }
  const chainAngle = (rng() - 0.5) * 0.6 + 0.35;

  const cols = GRID_COLS;
  const rows = GRID_ROWS;
  const totalCells = cols * rows;
  const elevations = new Float32Array(totalCells);
  const biomes: BiomeType[] = new Array(totalCells);

  const fragNorm = clamp01(config.fragmentation / 100);
  const baseFreq = 2.6 + fragNorm * 3.8;
  const warpStrength = 0.28 + fragNorm * 0.42;
  const seaNorm = 0.26 + ((config.seaLevel - 25) / 50) * 0.46; // maps 25..75 -> 0.26..0.72
  const climateBias = (config.climate - 50) / 100; // -0.5..+0.5
  const moistureBias = (config.moisture - 50) / 100; // -0.5..+0.5

  let landCells = 0;

  for (let y = 0; y < rows; y++) {
    const ny = (y / (rows - 1)) * 2 - 1;
    // 纬度基础温度：南北两极冷、赤道暖
    const latitudeTemp = 1 - Math.abs(ny) * 0.88;

    for (let x = 0; x < cols; x++) {
      const nx = (x / (cols - 1)) * 2 - 1;
      const idx = y * cols + x;

      const wx = (warpNoise.fbm(nx * 2.1 + 3.1, ny * 2.1 + 1.7, 3) - 0.5) * warpStrength;
      const wy = (warpNoise.fbm(nx * 2.1 + 8.4, ny * 2.1 + 5.2, 3) - 0.5) * warpStrength;

      const mask = evaluateTemplateMask(config.template, nx + wx * 0.45, ny + wy * 0.45, chainAngle, archipelagoCenters);
      const rawNoise = elevNoise.fbm((nx + wx) * baseFreq + 11.3, (ny + wy) * baseFreq + 7.9, 5);
      const ridge = 1 - Math.abs(ridgeNoise.fbm((nx + wx) * (baseFreq * 1.15) + 21.1, (ny + wy) * (baseFreq * 1.15) + 14.5, 4) * 2 - 1);

      // 组合掩膜、分形噪声与山脊隆起
      const maskWeight = config.template === 'archipelago' ? 0.54 : 0.62;
      const elev = clamp01(mask * maskWeight + rawNoise * (1 - maskWeight) + ridge * 0.14 * mask);
      elevations[idx] = elev;

      if (elev < seaNorm) {
        biomes[idx] = elev < seaNorm - 0.085 ? 'deepOcean' : 'shallowOcean';
      } else {
        landCells++;
        const alt = clamp01((elev - seaNorm) / Math.max(0.08, 1 - seaNorm));
        const temp = clamp01(latitudeTemp + climateBias * 0.72 - alt * 0.56);
        const moist = clamp01(
          moistNoise.fbm(nx * 3.1 + 4.5, ny * 3.1 + 9.2, 4) + moistureBias * 0.65 - alt * 0.12
        );

        if (alt > 0.74 || (alt > 0.62 && temp < 0.38)) {
          biomes[idx] = 'snowPeak';
        } else if (alt > 0.55) {
          biomes[idx] = 'mountain';
        } else if (temp < 0.29) {
          biomes[idx] = 'tundra';
        } else if (alt < 0.18 && moist > 0.64 && temp > 0.34) {
          biomes[idx] = 'swamp';
        } else if (moist < 0.36 && temp > 0.44) {
          biomes[idx] = 'desert';
        } else if (moist > 0.5) {
          biomes[idx] = 'forest';
        } else {
          biomes[idx] = 'grassland';
        }
      }
    }
  }

  // 2. 河流生成：从高地/山脉源头沿最陡坡度流向海洋
  const rivers: RiverPoint[][] = [];
  const riverCandidates: { x: number; y: number; e: number }[] = [];
  for (let y = 3; y < rows - 3; y += 2) {
    for (let x = 3; x < cols - 3; x += 2) {
      const idx = y * cols + x;
      if (elevations[idx] > seaNorm + 0.22 && (biomes[idx] === 'mountain' || biomes[idx] === 'snowPeak' || elevations[idx] > seaNorm + 0.3)) {
        riverCandidates.push({ x, y, e: elevations[idx] });
      }
    }
  }
  // 确定性洗牌候选源头
  for (let i = riverCandidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = riverCandidates[i];
    riverCandidates[i] = riverCandidates[j];
    riverCandidates[j] = tmp;
  }

  const maxRivers = Math.min(12, Math.max(3, Math.round((landCells / totalCells) * 20)));
  const usedSources: { x: number; y: number }[] = [];
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];

  for (let c = 0; c < riverCandidates.length && rivers.length < maxRivers; c++) {
    const src = riverCandidates[c];
    let tooClose = false;
    for (let u = 0; u < usedSources.length; u++) {
      if (Math.hypot(src.x - usedSources[u].x, src.y - usedSources[u].y) < 16) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    const path: RiverPoint[] = [{ x: src.x + 0.5, y: src.y + 0.5 }];
    const visited = new Set<number>([src.y * cols + src.x]);
    let cx = src.x;
    let cy = src.y;
    let reachedOcean = false;

    for (let step = 0; step < 90; step++) {
      let bestX = -1;
      let bestY = -1;
      let bestE = elevations[cy * cols + cx];
      let fallbackX = -1;
      let fallbackY = -1;
      let fallbackE = Infinity;

      for (let d = 0; d < dirs.length; d++) {
        const nx = cx + dirs[d][0];
        const ny = cy + dirs[d][1];
        if (nx < 1 || nx >= cols - 1 || ny < 1 || ny >= rows - 1) continue;
        const nIdx = ny * cols + nx;
        if (visited.has(nIdx)) continue;
        const ne = elevations[nIdx];
        if (ne < bestE) {
          bestE = ne;
          bestX = nx;
          bestY = ny;
        }
        if (ne < fallbackE) {
          fallbackE = ne;
          fallbackX = nx;
          fallbackY = ny;
        }
      }

      if (bestX === -1) {
        if (fallbackX !== -1 && fallbackE < elevations[cy * cols + cx] + 0.015) {
          bestX = fallbackX;
          bestY = fallbackY;
        } else {
          break;
        }
      }

      cx = bestX;
      cy = bestY;
      visited.add(cy * cols + cx);
      path.push({ x: cx + 0.5, y: cy + 0.5 });

      if (!isLandBiome(biomes[cy * cols + cx])) {
        reachedOcean = true;
        break;
      }
    }

    if (reachedOcean && path.length >= 7) {
      rivers.push(path);
      usedSources.push({ x: src.x, y: src.y });
    }
  }

  // 3. 城邦、首都与港口自动布点
  const coastalCandidates: { x: number; y: number }[] = [];
  const inlandCandidates: { x: number; y: number }[] = [];

  for (let y = 5; y < rows - 5; y++) {
    for (let x = 5; x < cols - 5; x++) {
      const idx = y * cols + x;
      const b = biomes[idx];
      if (!isLandBiome(b) || b === 'snowPeak' || b === 'mountain') continue;
      const touchesWater =
        !isLandBiome(biomes[idx - 1]) ||
        !isLandBiome(biomes[idx + 1]) ||
        !isLandBiome(biomes[idx - cols]) ||
        !isLandBiome(biomes[idx + cols]);
      if (touchesWater) {
        coastalCandidates.push({ x, y });
      } else {
        inlandCandidates.push({ x, y });
      }
    }
  }

  const shuffleArray = <T,>(arr: T[]): void => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  };
  shuffleArray(coastalCandidates);
  shuffleArray(inlandCandidates);

  const desiredCount = clampInt(config.settlementCount, 3, 18);
  const capitalCount = Math.min(desiredCount, Math.max(2, Math.min(5, Math.ceil(desiredCount / 3))));
  const minDistBase = Math.max(10, Math.round(24 - desiredCount * 0.55));

  const pickedCoords: { x: number; y: number; coastal: boolean }[] = [];

  const tryPickFrom = (pool: { x: number; y: number }[], coastal: boolean, limit: number, minDist: number) => {
    for (let i = 0; i < pool.length && pickedCoords.length < limit; i++) {
      const p = pool[i];
      let ok = true;
      for (let j = 0; j < pickedCoords.length; j++) {
        if (Math.hypot(p.x - pickedCoords[j].x, p.y - pickedCoords[j].y) < minDist) {
          ok = false;
          break;
        }
      }
      if (ok) {
        pickedCoords.push({ x: p.x, y: p.y, coastal });
      }
    }
  };

  // 先混合挑选港口与内陆据点
  const targetPorts = Math.max(1, Math.round(desiredCount * 0.42));
  tryPickFrom(coastalCandidates, true, targetPorts, minDistBase);
  tryPickFrom(inlandCandidates, false, desiredCount, minDistBase);
  if (pickedCoords.length < desiredCount) {
    tryPickFrom(coastalCandidates, true, desiredCount, Math.max(6, minDistBase - 5));
    tryPickFrom(inlandCandidates, false, desiredCount, Math.max(6, minDistBase - 5));
  }

  // 选出最分散的首都节点作为 Voronoi 政权核心
  const capitalIndices: number[] = [];
  if (pickedCoords.length > 0) {
    capitalIndices.push(0);
    while (capitalIndices.length < Math.min(capitalCount, pickedCoords.length)) {
      let bestIdx = -1;
      let bestMinD = -1;
      for (let i = 0; i < pickedCoords.length; i++) {
        if (capitalIndices.includes(i)) continue;
        let minD = Infinity;
        for (let c = 0; c < capitalIndices.length; c++) {
          const cap = pickedCoords[capitalIndices[c]];
          const d = Math.hypot(pickedCoords[i].x - cap.x, pickedCoords[i].y - cap.y);
          if (d < minD) minD = d;
        }
        if (minD > bestMinD) {
          bestMinD = minD;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      capitalIndices.push(bestIdx);
    }
  }

  const realmNames: string[] = [];
  for (let r = 0; r < capitalIndices.length; r++) {
    const root = generateUniqueName(rng, WORLD_PREFIXES, WORLD_SUFFIXES, usedNames);
    const title = REALM_TITLES[Math.floor(rng() * REALM_TITLES.length)];
    realmNames.push(`${title} ${root}`);
  }

  // 4. Voronoi 政权区域归属（仅陆地）
  const realmIds = new Int16Array(totalCells);
  realmIds.fill(-1);
  if (capitalIndices.length > 0) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        if (!isLandBiome(biomes[idx])) continue;
        let bestRealm = 0;
        let bestDist = Infinity;
        for (let r = 0; r < capitalIndices.length; r++) {
          const cap = pickedCoords[capitalIndices[r]];
          // 轻微地形扰动使国界更贴近山川走势
          const d = Math.hypot(x - cap.x, y - cap.y) + elevations[idx] * 4.5;
          if (d < bestDist) {
            bestDist = d;
            bestRealm = r;
          }
        }
        realmIds[idx] = bestRealm;
      }
    }
  }

  const settlements: MapSettlement[] = pickedCoords.map((p, index) => {
    const capPos = capitalIndices.indexOf(index);
    const kind: SettlementKind = capPos !== -1 ? 'capital' : p.coastal ? 'port' : 'city';
    const rIdx = realmIds[p.y * cols + p.x] >= 0 ? realmIds[p.y * cols + p.x] : 0;
    const name =
      kind === 'port'
        ? generateUniqueName(rng, CITY_STARTS, PORT_ENDS, usedNames)
        : generateUniqueName(rng, CITY_STARTS, CITY_ENDS, usedNames);
    return {
      id: `settlement-${index + 1}`,
      name,
      realmName: realmNames[rIdx] ?? worldName,
      realmIndex: rIdx,
      kind,
      biome: biomes[p.y * cols + p.x],
      gx: p.x,
      gy: p.y,
      coord: formatGridCoord(p.x, p.y),
    };
  });

  // 首都排在前面，其次港口，最后内陆城镇
  settlements.sort((a, b) => {
    const rank: Record<SettlementKind, number> = { capital: 0, port: 1, city: 2 };
    return rank[a.kind] - rank[b.kind] || a.name.localeCompare(b.name);
  });

  const landPct = Math.round((landCells / totalCells) * 100);

  return {
    config,
    seedUint32,
    seedHex,
    worldName,
    cols,
    rows,
    elevations,
    biomes,
    realmIds,
    rivers,
    settlements,
    realmCount: realmNames.length,
    stats: {
      landPct,
      oceanPct: 100 - landPct,
      riverCount: rivers.length,
      settlementCount: settlements.length,
      realmCount: realmNames.length,
    },
  };
}

export interface StylePalette {
  biomes: Record<BiomeType, string>;
  coastStroke: string;
  coastRipple: string;
  riverStroke: string;
  borderStrokes: string[];
  realmTints: string[];
  mountainFill: string;
  mountainStroke: string;
  treeStroke: string;
  labelColor: string;
  labelHalo: string;
  frameOuter: string;
  frameInner: string;
  cartoucheBg: string;
  capitalColor: string;
  portColor: string;
  cityColor: string;
}

export const MAP_PALETTES: Record<MapVisualStyle, StylePalette> = {
  parchment: {
    biomes: {
      deepOcean: '#C7B89B',
      shallowOcean: '#D7C9AE',
      tundra: '#E9E2CE',
      desert: '#E6D1A5',
      grassland: '#E5D8B7',
      forest: '#CFC59B',
      swamp: '#C2BA94',
      mountain: '#B7A484',
      snowPeak: '#EFE9D8',
    },
    coastStroke: '#4D3822',
    coastRipple: 'rgba(77, 56, 34, 0.28)',
    riverStroke: '#5E7C8A',
    borderStrokes: ['#8B2E24', '#2F5B78', '#4F6A2E', '#7D4F1D', '#6A3A6D'],
    realmTints: [
      'rgba(168, 72, 56, 0.08)',
      'rgba(55, 108, 142, 0.08)',
      'rgba(92, 128, 56, 0.08)',
      'rgba(154, 106, 44, 0.08)',
      'rgba(124, 72, 130, 0.08)',
    ],
    mountainFill: '#C5B392',
    mountainStroke: '#57402A',
    treeStroke: '#5F663C',
    labelColor: '#2E1F11',
    labelHalo: 'rgba(246, 238, 217, 0.88)',
    frameOuter: '#4D3822',
    frameInner: '#8C7250',
    cartoucheBg: 'rgba(245, 236, 214, 0.92)',
    capitalColor: '#8B2219',
    portColor: '#1E5270',
    cityColor: '#3E2B19',
  },
  terrain: {
    biomes: {
      deepOcean: '#1F5C8B',
      shallowOcean: '#3C84B5',
      tundra: '#CFDCE2',
      desert: '#E4CA86',
      grassland: '#8CBF6A',
      forest: '#4A8B4E',
      swamp: '#63805B',
      mountain: '#8F8273',
      snowPeak: '#F4F7FA',
    },
    coastStroke: '#1B3E57',
    coastRipple: 'rgba(255, 255, 255, 0.34)',
    riverStroke: '#2E79B8',
    borderStrokes: ['#C82A2A', '#7C3AED', '#D97706', '#0F766E', '#BE185D'],
    realmTints: [
      'rgba(220, 38, 38, 0.07)',
      'rgba(124, 58, 237, 0.07)',
      'rgba(217, 119, 6, 0.07)',
      'rgba(15, 118, 110, 0.07)',
      'rgba(190, 24, 93, 0.07)',
    ],
    mountainFill: '#A39788',
    mountainStroke: '#4D453E',
    treeStroke: '#28592C',
    labelColor: '#141B24',
    labelHalo: 'rgba(255, 255, 255, 0.88)',
    frameOuter: '#1D3549',
    frameInner: '#5E84A1',
    cartoucheBg: 'rgba(255, 255, 255, 0.9)',
    capitalColor: '#B91C1C',
    portColor: '#0369A1',
    cityColor: '#1F2937',
  },
  lineart: {
    biomes: {
      deepOcean: '#EAECEF',
      shallowOcean: '#F3F4F6',
      tundra: '#FAFAFA',
      desert: '#FFFFFF',
      grassland: '#FFFFFF',
      forest: '#F7F7F7',
      swamp: '#F1F2F4',
      mountain: '#EDEDED',
      snowPeak: '#FFFFFF',
    },
    coastStroke: '#111827',
    coastRipple: 'rgba(17, 24, 39, 0.22)',
    riverStroke: '#374151',
    borderStrokes: ['#111827', '#374151', '#1F2937', '#4B5563', '#111827'],
    realmTints: [
      'rgba(17, 24, 39, 0.03)',
      'rgba(17, 24, 39, 0.06)',
      'rgba(17, 24, 39, 0.02)',
      'rgba(17, 24, 39, 0.05)',
      'rgba(17, 24, 39, 0.04)',
    ],
    mountainFill: '#FFFFFF',
    mountainStroke: '#111827',
    treeStroke: '#374151',
    labelColor: '#111827',
    labelHalo: 'rgba(255, 255, 255, 0.94)',
    frameOuter: '#111827',
    frameInner: '#6B7280',
    cartoucheBg: 'rgba(255, 255, 255, 0.95)',
    capitalColor: '#111827',
    portColor: '#1F2937',
    cityColor: '#111827',
  },
};

export const BIOME_LEGEND_KEYS: BiomeType[] = [
  'deepOcean',
  'shallowOcean',
  'grassland',
  'forest',
  'desert',
  'swamp',
  'tundra',
  'mountain',
  'snowPeak',
];

/** 将奇幻世界高精度绘制到 Canvas（1280 × 832） */
export function renderFantasyWorldToCanvas(canvas: HTMLCanvasElement, world: GeneratedWorld): void {
  canvas.width = MAP_CANVAS_WIDTH;
  canvas.height = MAP_CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = MAP_PALETTES[world.config.style];
  const cellW = MAP_CANVAS_WIDTH / world.cols;
  const cellH = MAP_CANVAS_HEIGHT / world.rows;

  // 1. 基础地形与生物群落网格填充
  for (let y = 0; y < world.rows; y++) {
    for (let x = 0; x < world.cols; x++) {
      const idx = y * world.cols + x;
      const biome = world.biomes[idx];
      ctx.fillStyle = palette.biomes[biome];
      ctx.fillRect(x * cellW, y * cellH, cellW + 0.6, cellH + 0.6);

      // 政权柔和底色叠加
      if (world.config.showBorders && world.realmIds[idx] >= 0) {
        const tint = palette.realmTints[world.realmIds[idx] % palette.realmTints.length];
        ctx.fillStyle = tint;
        ctx.fillRect(x * cellW, y * cellH, cellW + 0.5, cellH + 0.5);
      }
    }
  }

  // 2. 黑白线稿与羊皮纸模式的海面细波纹
  if (world.config.style === 'lineart' || world.config.style === 'parchment') {
    ctx.strokeStyle = palette.coastRipple;
    ctx.lineWidth = 1;
    for (let y = 2; y < world.rows - 2; y += 3) {
      for (let x = 2; x < world.cols - 2; x += 6) {
        const idx = y * world.cols + x;
        if (!isLandBiome(world.biomes[idx]) && ((x * 7 + y * 13) % 11 === 0)) {
          const px = x * cellW;
          const py = y * cellH;
          ctx.beginPath();
          ctx.moveTo(px - 5, py);
          ctx.quadraticCurveTo(px, py - 2.5, px + 5, py);
          ctx.stroke();
        }
      }
    }
  }

  // 3. 海岸线轮廓与近海波纹线
  ctx.strokeStyle = palette.coastRipple;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let y = 1; y < world.rows - 1; y++) {
    for (let x = 1; x < world.cols - 1; x++) {
      const idx = y * world.cols + x;
      if (world.biomes[idx] !== 'shallowOcean') continue;
      const nearLand =
        isLandBiome(world.biomes[idx - 1]) ||
        isLandBiome(world.biomes[idx + 1]) ||
        isLandBiome(world.biomes[idx - world.cols]) ||
        isLandBiome(world.biomes[idx + world.cols]);
      if (nearLand && (x + y) % 2 === 0) {
        const px = (x + 0.5) * cellW;
        const py = (y + 0.5) * cellH;
        ctx.moveTo(px - 3, py);
        ctx.lineTo(px + 3, py);
      }
    }
  }
  ctx.stroke();

  ctx.strokeStyle = palette.coastStroke;
  ctx.lineWidth = world.config.style === 'lineart' ? 2.1 : 1.7;
  ctx.beginPath();
  for (let y = 0; y < world.rows; y++) {
    for (let x = 0; x < world.cols; x++) {
      const idx = y * world.cols + x;
      if (!isLandBiome(world.biomes[idx])) continue;
      const px = x * cellW;
      const py = y * cellH;
      if (x > 0 && !isLandBiome(world.biomes[idx - 1])) {
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + cellH);
      }
      if (x < world.cols - 1 && !isLandBiome(world.biomes[idx + 1])) {
        ctx.moveTo(px + cellW, py);
        ctx.lineTo(px + cellW, py + cellH);
      }
      if (y > 0 && !isLandBiome(world.biomes[idx - world.cols])) {
        ctx.moveTo(px, py);
        ctx.lineTo(px + cellW, py);
      }
      if (y < world.rows - 1 && !isLandBiome(world.biomes[idx + world.cols])) {
        ctx.moveTo(px, py + cellH);
        ctx.lineTo(px + cellW, py + cellH);
      }
    }
  }
  ctx.stroke();

  // 4. Voronoi 政治疆界虚线
  if (world.config.showBorders && world.realmCount > 1) {
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.borderStrokes[0];
    ctx.beginPath();
    for (let y = 0; y < world.rows; y++) {
      for (let x = 0; x < world.cols; x++) {
        const idx = y * world.cols + x;
        const r = world.realmIds[idx];
        if (r < 0) continue;
        const px = x * cellW;
        const py = y * cellH;
        if (x < world.cols - 1 && world.realmIds[idx + 1] >= 0 && world.realmIds[idx + 1] !== r) {
          ctx.moveTo(px + cellW, py);
          ctx.lineTo(px + cellW, py + cellH);
        }
        if (y < world.rows - 1 && world.realmIds[idx + world.cols] >= 0 && world.realmIds[idx + world.cols] !== r) {
          ctx.moveTo(px, py + cellH);
          ctx.lineTo(px + cellW, py + cellH);
        }
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // 5. 森林树丛与山脉峰峦符号
  ctx.strokeStyle = palette.treeStroke;
  ctx.lineWidth = 1.1;
  for (let y = 2; y < world.rows - 2; y += 2) {
    for (let x = 2; x < world.cols - 2; x += 2) {
      const idx = y * world.cols + x;
      if (world.biomes[idx] === 'forest' && ((x * 19 + y * 31) % 5 === 0)) {
        const cx = (x + 0.5) * cellW;
        const cy = (y + 0.5) * cellH;
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 3.2, Math.PI, 0);
        ctx.moveTo(cx, cy + 1);
        ctx.lineTo(cx, cy + 4);
        ctx.stroke();
      }
    }
  }

  ctx.lineWidth = 1.3;
  for (let y = 2; y < world.rows - 2; y += 2) {
    for (let x = 2; x < world.cols - 2; x += 2) {
      const idx = y * world.cols + x;
      const b = world.biomes[idx];
      if ((b === 'mountain' || b === 'snowPeak') && ((x * 17 + y * 23) % 3 === 0)) {
        const cx = (x + 0.5) * cellW;
        const cy = (y + 0.65) * cellH;
        const h = b === 'snowPeak' ? 11 : 8;
        const w = b === 'snowPeak' ? 9 : 7;
        ctx.fillStyle = palette.mountainFill;
        ctx.strokeStyle = palette.mountainStroke;
        ctx.beginPath();
        ctx.moveTo(cx - w, cy + 3);
        ctx.lineTo(cx, cy - h);
        ctx.lineTo(cx + w, cy + 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (b === 'snowPeak') {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.36, cy - h * 0.35);
          ctx.lineTo(cx, cy - h);
          ctx.lineTo(cx + w * 0.36, cy - h * 0.35);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  // 6. 河流
  if (world.config.showRivers) {
    ctx.strokeStyle = palette.riverStroke;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let r = 0; r < world.rivers.length; r++) {
      const pts = world.rivers[r];
      if (pts.length < 2) continue;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(pts[0].x * cellW, pts[0].y * cellH);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = ((pts[i].x + pts[i + 1].x) * 0.5) * cellW;
        const my = ((pts[i].y + pts[i + 1].y) * 0.5) * cellH;
        ctx.quadraticCurveTo(pts[i].x * cellW, pts[i].y * cellH, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * cellW, last.y * cellH);
      ctx.stroke();
    }
  }

  // 7. 城邦/首都/港口标记与文字标注
  for (let i = 0; i < world.settlements.length; i++) {
    const s = world.settlements[i];
    const cx = (s.gx + 0.5) * cellW;
    const cy = (s.gy + 0.5) * cellH;

    if (s.kind === 'capital') {
      ctx.fillStyle = palette.labelHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.capitalColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = palette.capitalColor;
      drawStar(ctx, cx, cy, 5, 5.5, 2.5);
      ctx.fill();
    } else if (s.kind === 'port') {
      ctx.fillStyle = palette.labelHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.portColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = palette.portColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = palette.cityColor;
      ctx.strokeStyle = palette.labelHalo;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (world.config.showLabels) {
      ctx.font =
        s.kind === 'capital'
          ? 'bold 14px Georgia, "Times New Roman", serif'
          : '600 12px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const labelY = cy - (s.kind === 'capital' ? 12 : 9);
      ctx.lineWidth = 4;
      ctx.strokeStyle = palette.labelHalo;
      ctx.strokeText(s.name, cx, labelY);
      ctx.fillStyle = palette.labelColor;
      ctx.fillText(s.name, cx, labelY);
    }
  }

  // 8. 复古装饰边框、指北针与图题铭牌
  ctx.strokeStyle = palette.frameOuter;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, MAP_CANVAS_WIDTH - 20, MAP_CANVAS_HEIGHT - 20);
  ctx.strokeStyle = palette.frameInner;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, MAP_CANVAS_WIDTH - 36, MAP_CANVAS_HEIGHT - 36);

  // 右下角指北针
  drawCompassRose(ctx, MAP_CANVAS_WIDTH - 78, MAP_CANVAS_HEIGHT - 78, 34, palette);

  // 左上角世界标题铭牌
  if (world.config.showLabels) {
    const boxX = 34;
    const boxY = 32;
    const boxW = 248;
    const boxH = 58;
    ctx.fillStyle = palette.cartoucheBg;
    ctx.strokeStyle = palette.frameOuter;
    ctx.lineWidth = 1.6;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.fillStyle = palette.labelColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 20px Georgia, "Times New Roman", serif';
    ctx.fillText(world.worldName, boxX + 14, boxY + 10);
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = palette.frameInner;
    ctx.fillText(`SEED ${world.seedHex} · ${world.stats.landPct}% LAND`, boxX + 14, boxY + 37);
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
): void {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawCompassRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  palette: StylePalette
): void {
  ctx.save();
  ctx.fillStyle = palette.cartoucheBg;
  ctx.strokeStyle = palette.frameOuter;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 主方向菱形指针
  const drawNeedle = (angle: number, len: number, width: number, fill: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(width, 0);
    ctx.lineTo(0, len * 0.25);
    ctx.lineTo(-width, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawNeedle(0, r * 0.85, 6, palette.capitalColor);
  drawNeedle(Math.PI, r * 0.72, 5, palette.frameOuter);
  drawNeedle(Math.PI / 2, r * 0.72, 5, palette.frameInner);
  drawNeedle(-Math.PI / 2, r * 0.72, 5, palette.frameInner);

  ctx.fillStyle = palette.labelColor;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, cy - r - 13);
  ctx.restore();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 导出可任意缩放的矢量 SVG 奇幻世界地图（按生物群落水平游程合并路径，体积精简且清晰） */
export function buildFantasyMapSvg(world: GeneratedWorld): string {
  const palette = MAP_PALETTES[world.config.style];
  const cellW = MAP_CANVAS_WIDTH / world.cols;
  const cellH = MAP_CANVAS_HEIGHT / world.rows;

  const biomePaths: Record<BiomeType, string[]> = {
    deepOcean: [],
    shallowOcean: [],
    tundra: [],
    desert: [],
    grassland: [],
    forest: [],
    swamp: [],
    mountain: [],
    snowPeak: [],
  };

  // 将相邻同生物群落单元格按行合并为紧凑矩形路径，避免生成 16,640 个独立节点
  for (let y = 0; y < world.rows; y++) {
    let x = 0;
    const py = (y * cellH).toFixed(1);
    const ch = (cellH + 0.3).toFixed(1);
    while (x < world.cols) {
      const b = world.biomes[y * world.cols + x];
      const startX = x;
      while (x < world.cols && world.biomes[y * world.cols + x] === b) {
        x++;
      }
      if (b === 'deepOcean') continue; // 以深海为画布底色
      const px = (startX * cellW).toFixed(1);
      const cw = ((x - startX) * cellW + 0.3).toFixed(1);
      biomePaths[b].push(`M${px} ${py}h${cw}v${ch}h-${cw}Z`);
    }
  }

  // 海岸线轮廓路径
  const coastSegs: string[] = [];
  for (let y = 0; y < world.rows; y++) {
    for (let x = 0; x < world.cols; x++) {
      const idx = y * world.cols + x;
      if (!isLandBiome(world.biomes[idx])) continue;
      const px = (x * cellW).toFixed(1);
      const py = (y * cellH).toFixed(1);
      const px2 = ((x + 1) * cellW).toFixed(1);
      const py2 = ((y + 1) * cellH).toFixed(1);
      if (x > 0 && !isLandBiome(world.biomes[idx - 1])) coastSegs.push(`M${px} ${py}V${py2}`);
      if (x < world.cols - 1 && !isLandBiome(world.biomes[idx + 1])) coastSegs.push(`M${px2} ${py}V${py2}`);
      if (y > 0 && !isLandBiome(world.biomes[idx - world.cols])) coastSegs.push(`M${px} ${py}H${px2}`);
      if (y < world.rows - 1 && !isLandBiome(world.biomes[idx + world.cols])) coastSegs.push(`M${px} ${py2}H${px2}`);
    }
  }

  // 政治疆界虚线
  const borderSegs: string[] = [];
  if (world.config.showBorders && world.realmCount > 1) {
    for (let y = 0; y < world.rows; y++) {
      for (let x = 0; x < world.cols; x++) {
        const idx = y * world.cols + x;
        const r = world.realmIds[idx];
        if (r < 0) continue;
        const px = (x * cellW).toFixed(1);
        const py = (y * cellH).toFixed(1);
        const px2 = ((x + 1) * cellW).toFixed(1);
        const py2 = ((y + 1) * cellH).toFixed(1);
        if (x < world.cols - 1 && world.realmIds[idx + 1] >= 0 && world.realmIds[idx + 1] !== r) {
          borderSegs.push(`M${px2} ${py}V${py2}`);
        }
        if (y < world.rows - 1 && world.realmIds[idx + world.cols] >= 0 && world.realmIds[idx + world.cols] !== r) {
          borderSegs.push(`M${px} ${py2}H${px2}`);
        }
      }
    }
  }

  // 河流路径
  const riverPaths = world.config.showRivers
    ? world.rivers
        .filter((pts) => pts.length >= 2)
        .map((pts) => {
          const d = pts
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${(p.x * cellW).toFixed(1)} ${(p.y * cellH).toFixed(1)}`)
            .join(' ');
          return `<path d="${d}" fill="none" stroke="${palette.riverStroke}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
        })
        .join('\n    ')
    : '';

  // 山峰矢量图标
  const mountainShapes: string[] = [];
  for (let y = 2; y < world.rows - 2; y += 2) {
    for (let x = 2; x < world.cols - 2; x += 2) {
      const idx = y * world.cols + x;
      const b = world.biomes[idx];
      if ((b === 'mountain' || b === 'snowPeak') && ((x * 17 + y * 23) % 3 === 0)) {
        const cx = (x + 0.5) * cellW;
        const cy = (y + 0.65) * cellH;
        const h = b === 'snowPeak' ? 11 : 8;
        const w = b === 'snowPeak' ? 9 : 7;
        mountainShapes.push(
          `<polygon points="${(cx - w).toFixed(1)},${(cy + 3).toFixed(1)} ${cx.toFixed(1)},${(cy - h).toFixed(1)} ${(cx + w).toFixed(1)},${(cy + 3).toFixed(1)}" fill="${palette.mountainFill}" stroke="${palette.mountainStroke}" stroke-width="1.2"/>`
        );
      }
    }
  }

  // 城邦标记与标注
  const settlementSvg = world.settlements
    .map((s) => {
      const cx = ((s.gx + 0.5) * cellW).toFixed(1);
      const cy = ((s.gy + 0.5) * cellH).toFixed(1);
      const marker =
        s.kind === 'capital'
          ? `<circle cx="${cx}" cy="${cy}" r="7.5" fill="${palette.labelHalo}" stroke="${palette.capitalColor}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3.4" fill="${palette.capitalColor}"/>`
          : s.kind === 'port'
            ? `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${palette.labelHalo}" stroke="${palette.portColor}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="2.2" fill="${palette.portColor}"/>`
            : `<circle cx="${cx}" cy="${cy}" r="4" fill="${palette.cityColor}" stroke="${palette.labelHalo}" stroke-width="1.8"/>`;
      const label = world.config.showLabels
        ? `<text x="${cx}" y="${((s.gy + 0.5) * cellH - (s.kind === 'capital' ? 11 : 8)).toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-size="${s.kind === 'capital' ? 14 : 12}" font-weight="${s.kind === 'capital' ? 'bold' : '600'}" fill="${palette.labelColor}" stroke="${palette.labelHalo}" stroke-width="3.5" paint-order="stroke">${escapeXml(s.name)}</text>`
        : '';
      return `${marker}${label}`;
    })
    .join('\n    ');

  const biomeOrder: BiomeType[] = [
    'shallowOcean',
    'grassland',
    'forest',
    'desert',
    'swamp',
    'tundra',
    'mountain',
    'snowPeak',
  ];

  const biomeLayers = biomeOrder
    .filter((b) => biomePaths[b].length > 0)
    .map((b) => `<path d="${biomePaths[b].join('')}" fill="${palette.biomes[b]}"/>`)
    .join('\n    ');

  const titleCartouche = world.config.showLabels
    ? `<g>
      <rect x="34" y="32" width="248" height="58" fill="${palette.cartoucheBg}" stroke="${palette.frameOuter}" stroke-width="1.6"/>
      <text x="48" y="56" font-family="Georgia, serif" font-size="20" font-weight="bold" fill="${palette.labelColor}">${escapeXml(world.worldName)}</text>
      <text x="48" y="76" font-family="ui-monospace, monospace" font-size="12" fill="${palette.frameInner}">SEED ${world.seedHex} · ${world.stats.landPct}% LAND</text>
    </g>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_CANVAS_WIDTH} ${MAP_CANVAS_HEIGHT}" width="${MAP_CANVAS_WIDTH}" height="${MAP_CANVAS_HEIGHT}">
  <title>${escapeXml(world.worldName)} (Seed ${world.seedHex})</title>
  <rect width="${MAP_CANVAS_WIDTH}" height="${MAP_CANVAS_HEIGHT}" fill="${palette.biomes.deepOcean}"/>
  <g id="biomes">
    ${biomeLayers}
  </g>
  <g id="coastline">
    <path d="${coastSegs.join('')}" fill="none" stroke="${palette.coastStroke}" stroke-width="1.8" stroke-linecap="square"/>
  </g>
  ${
    borderSegs.length > 0
      ? `<g id="borders">
    <path d="${borderSegs.join('')}" fill="none" stroke="${palette.borderStrokes[0]}" stroke-width="2" stroke-dasharray="5 4"/>
  </g>`
      : ''
  }
  <g id="mountains">
    ${mountainShapes.join('\n    ')}
  </g>
  <g id="rivers">
    ${riverPaths}
  </g>
  <g id="settlements">
    ${settlementSvg}
  </g>
  <g id="frame">
    <rect x="10" y="10" width="${MAP_CANVAS_WIDTH - 20}" height="${MAP_CANVAS_HEIGHT - 20}" fill="none" stroke="${palette.frameOuter}" stroke-width="6"/>
    <rect x="18" y="18" width="${MAP_CANVAS_WIDTH - 36}" height="${MAP_CANVAS_HEIGHT - 36}" fill="none" stroke="${palette.frameInner}" stroke-width="1.5"/>
    <g transform="translate(${MAP_CANVAS_WIDTH - 78}, ${MAP_CANVAS_HEIGHT - 78})">
      <circle cx="0" cy="0" r="40" fill="${palette.cartoucheBg}" stroke="${palette.frameOuter}" stroke-width="1.5"/>
      <polygon points="0,-29 6,0 0,8 -6,0" fill="${palette.capitalColor}"/>
      <polygon points="0,25 5,0 0,-6 -5,0" fill="${palette.frameOuter}"/>
      <polygon points="25,0 0,5 -6,0 0,-5" fill="${palette.frameInner}"/>
      <polygon points="-25,0 0,5 6,0 0,-5" fill="${palette.frameInner}"/>
      <text x="0" y="-44" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="bold" fill="${palette.labelColor}">N</text>
    </g>
    ${titleCartouche}
  </g>
</svg>
`;
}
