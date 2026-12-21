import { randomInt } from '@/utils/random';

export type MapMode = 'battlemap' | 'hexcrawl';
export type BattlemapBiome = 'forest' | 'camp' | 'ruins' | 'riverCrossing' | 'cavernMouth';
export type MapSizePreset = 'small' | 'medium' | 'large';

export type LandmarkCategory =
  | 'cover'
  | 'highGround'
  | 'ambush'
  | 'camp'
  | 'ruin'
  | 'crossing'
  | 'cavern'
  | 'settlement'
  | 'fortress'
  | 'sanctuary'
  | 'lair'
  | 'harbor';

export interface MapConfig {
  mode: MapMode;
  biome: BattlemapBiome;
  size: MapSizePreset;
  seed: string;
  showGrid: boolean;
  showLabels: boolean;
  vegetationDensity: number; // 0..100
  waterLevel: number; // 0..100
  roadCurviness: number; // 0..100
}

export interface MapLandmark {
  id: string;
  code: string;
  category: LandmarkCategory;
  gridX: number;
  gridY: number;
  coordLabel: string;
  normX: number;
  normY: number;
  elevation: 'low' | 'mid' | 'high';
}

export interface LegendItem {
  key: string;
  color: string;
  stroke?: string;
}

export interface GeneratedMapData {
  config: MapConfig;
  cols: number;
  rows: number;
  cellUnit: 'ft' | 'mi';
  cellScale: number;
  canvasWidth: number;
  canvasHeight: number;
  landmarks: MapLandmark[];
  legendItems: LegendItem[];
  stats: {
    waterPct: number;
    coverCount: number;
    landmarkCount: number;
  };
}

export const BATTLEMAP_SIZES: Record<MapSizePreset, { cols: number; rows: number }> = {
  small: { cols: 16, rows: 12 },
  medium: { cols: 24, rows: 18 },
  large: { cols: 32, rows: 24 },
};

export const HEXCRAWL_SIZES: Record<MapSizePreset, { cols: number; rows: number }> = {
  small: { cols: 10, rows: 8 },
  medium: { cols: 14, rows: 10 },
  large: { cols: 18, rows: 13 },
};

export const DEFAULT_MAP_CONFIG: MapConfig = {
  mode: 'battlemap',
  biome: 'forest',
  size: 'medium',
  seed: 'DRAGON24',
  showGrid: true,
  showLabels: true,
  vegetationDensity: 55,
  waterLevel: 38,
  roadCurviness: 50,
};

const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** 生成加密随机初始种子（基于 Web Crypto randomInt，严禁 Math.random） */
export function generateRandomSeed(): string {
  let out = '';
  for (let i = 0; i < 8; i++) {
    if (i === 4) out += '-';
    out += SEED_ALPHABET[randomInt(SEED_ALPHABET.length)];
  }
  return out;
}

/** FNV-1a 32-bit 字符串哈希，将任意用户种子转为确定性 32 位整数 */
export function hashSeed(seedText: string): number {
  const normalized = (seedText.trim() || 'DRAGON24').toUpperCase();
  let h = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 确定性伪随机数流，用于种子化程序生成与 100% 确定性重放 */
export function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 2D 确定性值噪声（带五次平滑插值） */
function createValueNoise2D(seed: number): (x: number, y: number) => number {
  const s = seed >>> 0;
  const hashGrid = (ix: number, iy: number): number => {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

  return (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = fade(x - ix);
    const fy = fade(y - iy);
    const v00 = hashGrid(ix, iy);
    const v10 = hashGrid(ix + 1, iy);
    const v01 = hashGrid(ix, iy + 1);
    const v11 = hashGrid(ix + 1, iy + 1);
    const nx0 = v00 + (v10 - v00) * fx;
    const nx1 = v01 + (v11 - v01) * fx;
    return nx0 + (nx1 - nx0) * fy;
  };
}

/** 多层分形布朗运动（fBm）高度场采样，返回 [0, 1] */
function fbm2D(
  noise: (x: number, y: number) => number,
  x: number,
  y: number,
  octaves = 4,
  persistence = 0.5,
  lacunarity = 2.05
): number {
  let sum = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise(x * freq, y * freq) * amp;
    norm += amp;
    amp *= persistence;
    freq *= lacunarity;
  }
  return sum / norm;
}

interface Point2D {
  x: number;
  y: number;
}

/** 泊松盘采样（Bridson 算法），在地图内自然、均匀分布植被/掩体/战术地标 */
function poissonDiscSample(
  width: number,
  height: number,
  minDist: number,
  rng: () => number,
  maxPoints: number,
  margin: number,
  isValid?: (x: number, y: number) => boolean
): Point2D[] {
  if (minDist <= 2 || maxPoints <= 0) return [];
  const cellSize = minDist / Math.SQRT2;
  const gridW = Math.max(1, Math.ceil(width / cellSize));
  const gridH = Math.max(1, Math.ceil(height / cellSize));
  const grid = new Int32Array(gridW * gridH).fill(-1);
  const points: Point2D[] = [];
  const active: number[] = [];

  const fits = (px: number, py: number): boolean => {
    if (px < margin || px > width - margin || py < margin || py > height - margin) return false;
    if (isValid && !isValid(px, py)) return false;
    const gx = Math.floor(px / cellSize);
    const gy = Math.floor(py / cellSize);
    const minDistSq = minDist * minDist;
    for (let dy = -2; dy <= 2; dy++) {
      const ny = gy + dy;
      if (ny < 0 || ny >= gridH) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const nx = gx + dx;
        if (nx < 0 || nx >= gridW) continue;
        const idx = grid[ny * gridW + nx];
        if (idx !== -1) {
          const p = points[idx];
          const ddx = p.x - px;
          const ddy = p.y - py;
          if (ddx * ddx + ddy * ddy < minDistSq) return false;
        }
      }
    }
    return true;
  };

  const addPoint = (px: number, py: number) => {
    const idx = points.length;
    points.push({ x: px, y: py });
    active.push(idx);
    const gx = Math.min(gridW - 1, Math.max(0, Math.floor(px / cellSize)));
    const gy = Math.min(gridH - 1, Math.max(0, Math.floor(py / cellSize)));
    grid[gy * gridW + gx] = idx;
  };

  // 找到若干初始种子点以确保连通区域都能采样
  for (let attempt = 0; attempt < 80 && points.length < 2; attempt++) {
    const sx = margin + rng() * Math.max(1, width - margin * 2);
    const sy = margin + rng() * Math.max(1, height - margin * 2);
    if (fits(sx, sy)) {
      addPoint(sx, sy);
    }
  }

  const k = 22;
  while (active.length > 0 && points.length < maxPoints) {
    const aIdx = Math.floor(rng() * active.length);
    const base = points[active[aIdx]];
    let placed = false;
    for (let i = 0; i < k; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = minDist * (1 + rng());
      const cx = base.x + Math.cos(angle) * dist;
      const cy = base.y + Math.sin(angle) * dist;
      if (fits(cx, cy)) {
        addPoint(cx, cy);
        placed = true;
        break;
      }
    }
    if (!placed) {
      active.splice(aIdx, 1);
    }
  }

  return points;
}

function colIndexToLetters(col0: number): string {
  let n = col0;
  let result = '';
  do {
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return result;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(c1: [number, number, number], c2: [number, number, number], t: number): [number, number, number] {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(c1[0], c2[0], k)),
    Math.round(lerp(c1[1], c2[1], k)),
    Math.round(lerp(c1[2], c2[2], k)),
  ];
}

interface BiomePalette {
  waterDeep: [number, number, number];
  waterShallow: [number, number, number];
  shore: [number, number, number];
  lowGround: [number, number, number];
  midGround: [number, number, number];
  highGround: [number, number, number];
  road: string;
  roadEdge: string;
  treePrimary: string;
  treeAccent: string;
  rockColor: string;
  contourColor: string;
}

const BATTLEMAP_PALETTES: Record<BattlemapBiome, BiomePalette> = {
  forest: {
    waterDeep: [38, 92, 122],
    waterShallow: [74, 140, 158],
    shore: [179, 169, 134],
    lowGround: [104, 146, 86],
    midGround: [128, 166, 98],
    highGround: [154, 178, 118],
    road: '#c7ae83',
    roadEdge: '#9e855c',
    treePrimary: '#2f6838',
    treeAccent: '#488848',
    rockColor: '#7a807c',
    contourColor: 'rgba(54, 78, 42, 0.24)',
  },
  camp: {
    waterDeep: [44, 96, 126],
    waterShallow: [80, 142, 160],
    shore: [192, 174, 136],
    lowGround: [138, 156, 98],
    midGround: [164, 174, 116],
    highGround: [182, 186, 134],
    road: '#cfa976',
    roadEdge: '#9e7c50',
    treePrimary: '#3e6d39',
    treeAccent: '#5c8c4a',
    rockColor: '#868077',
    contourColor: 'rgba(92, 82, 52, 0.22)',
  },
  ruins: {
    waterDeep: [45, 86, 108],
    waterShallow: [78, 124, 136],
    shore: [166, 158, 138],
    lowGround: [132, 144, 112],
    midGround: [156, 158, 134],
    highGround: [176, 174, 154],
    road: '#b5ab96',
    roadEdge: '#80796b',
    treePrimary: '#456a46',
    treeAccent: '#63895d',
    rockColor: '#8c887e',
    contourColor: 'rgba(68, 66, 58, 0.28)',
  },
  riverCrossing: {
    waterDeep: [32, 88, 128],
    waterShallow: [72, 146, 176],
    shore: [204, 188, 146],
    lowGround: [118, 158, 96],
    midGround: [142, 174, 110],
    highGround: [166, 186, 128],
    road: '#cbb082',
    roadEdge: '#977d56',
    treePrimary: '#346d3d',
    treeAccent: '#528f50',
    rockColor: '#7d8280',
    contourColor: 'rgba(48, 76, 48, 0.22)',
  },
  cavernMouth: {
    waterDeep: [30, 68, 92],
    waterShallow: [58, 108, 124],
    shore: [120, 118, 112],
    lowGround: [112, 116, 104],
    midGround: [134, 132, 120],
    highGround: [96, 92, 88],
    road: '#9b9182',
    roadEdge: '#6e665c',
    treePrimary: '#3c5a40',
    treeAccent: '#547855',
    rockColor: '#66635f',
    contourColor: 'rgba(38, 36, 34, 0.34)',
  },
};

function drawCompassAndScale(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scaleText: string,
  barPx: number
) {
  ctx.save();
  // 比例尺胶囊（左下角）
  const pad = 16;
  const pillW = Math.max(150, barPx + 42);
  const pillH = 42;
  const rx = pad;
  const ry = h - pad - pillH;
  ctx.fillStyle = 'rgba(250, 246, 236, 0.90)';
  ctx.strokeStyle = 'rgba(72, 60, 44, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(rx, ry, pillW, pillH, 8);
  ctx.fill();
  ctx.stroke();

  // 比例尺刻度条
  const bx = rx + 14;
  const by = ry + 14;
  ctx.fillStyle = '#3f3428';
  ctx.fillRect(bx, by, barPx / 2, 5);
  ctx.fillStyle = '#faf6ec';
  ctx.fillRect(bx + barPx / 2, by, barPx / 2, 5);
  ctx.strokeStyle = '#3f3428';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx, by, barPx, 5);

  ctx.fillStyle = '#2d241b';
  ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(scaleText, bx, by + 10);

  // 迷你指北针（右上角）
  const cx = w - 38;
  const cy = 38;
  ctx.fillStyle = 'rgba(250, 246, 236, 0.88)';
  ctx.strokeStyle = 'rgba(72, 60, 44, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 北指针
  ctx.fillStyle = '#9b2c2c';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 15);
  ctx.lineTo(cx + 5, cy);
  ctx.lineTo(cx - 5, cy);
  ctx.closePath();
  ctx.fill();

  // 南指针
  ctx.fillStyle = '#5c4d3c';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 15);
  ctx.lineTo(cx + 5, cy);
  ctx.lineTo(cx - 5, cy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2d241b';
  ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, cy - 19);
  ctx.restore();
}

function drawLandmarkBadge(ctx: CanvasRenderingContext2D, x: number, y: number, code: string) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = '#9b2c2c';
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fef6e4';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, x, y + 0.5);
  ctx.restore();
}

/** 渲染野外遭遇战术战棋图（5 ft 方格网格） */
function renderBattlemap(
  ctx: CanvasRenderingContext2D,
  config: MapConfig,
  width: number,
  height: number
): GeneratedMapData {
  const { cols, rows } = BATTLEMAP_SIZES[config.size];
  const cellW = width / cols;
  const cellH = height / rows;
  const baseSeed = hashSeed(`${config.seed}|battle|${config.biome}|${config.size}`);
  const rng = createMulberry32(baseSeed);
  const elevNoise = createValueNoise2D(baseSeed ^ 0x51a7f3);
  const detailNoise = createValueNoise2D(baseSeed ^ 0x9e3779b9);
  const palette = BATTLEMAP_PALETTES[config.biome];

  const waterNorm = config.waterLevel / 100;
  const vegNorm = config.vegetationDensity / 100;
  const curveNorm = config.roadCurviness / 100;

  // 道路样条函数（横穿或斜穿战场）
  const roadPhase = rng() * Math.PI * 2;
  const roadFreq = 1.2 + curveNorm * 2.1;
  const roadAmp = height * (0.04 + curveNorm * 0.22);
  const roadBaseY = height * (0.44 + (rng() - 0.5) * 0.16);
  const roadYAt = (x: number): number => {
    const t = x / width;
    const wave =
      Math.sin(t * Math.PI * roadFreq + roadPhase) * roadAmp +
      Math.sin(t * Math.PI * (roadFreq * 2.1) - roadPhase * 0.7) * (roadAmp * 0.28);
    return clamp(roadBaseY + wave, height * 0.14, height * 0.86);
  };

  // 河谷渡口主河道函数（纵向弯曲）
  const riverPhase = rng() * Math.PI * 2;
  const riverAmp = width * (0.04 + curveNorm * 0.16);
  const riverBaseX = width * (0.48 + (rng() - 0.5) * 0.14);
  const riverWidth = width * (0.08 + waterNorm * 0.11);
  const riverXAt = (y: number): number => {
    const t = y / height;
    return clamp(
      riverBaseX + Math.sin(t * Math.PI * (1.4 + curveNorm * 1.6) + riverPhase) * riverAmp,
      width * 0.22,
      width * 0.78
    );
  };

  // 洞穴入口坐标（仅 cavernMouth 使用）
  const cavernCenterX = width * (0.46 + (rng() - 0.5) * 0.16);
  const cavernCenterY = height * 0.24;

  // 水位阈值
  const waterThreshold =
    config.biome === 'riverCrossing'
      ? 0.22 + waterNorm * 0.22
      : config.biome === 'camp'
        ? 0.12 + waterNorm * 0.26
        : 0.16 + waterNorm * 0.34;

  const sampleElevation = (px: number, py: number): number => {
    const nx = (px / width) * 3.8;
    const ny = (py / height) * 2.85;
    let e = fbm2D(elevNoise, nx, ny, 4, 0.52, 2.05);

    if (config.biome === 'riverCrossing') {
      const dx = Math.abs(px - riverXAt(py));
      const channel = clamp(1 - dx / riverWidth, 0, 1);
      e -= channel * 0.62;
    } else if (config.biome === 'camp') {
      const dx = (px - width * 0.5) / (width * 0.28);
      const dy = (py - height * 0.52) / (height * 0.28);
      const dist = Math.hypot(dx, dy);
      if (dist < 1.15) {
        e = lerp(0.56, e, clamp(dist / 1.15, 0, 1));
      }
    } else if (config.biome === 'cavernMouth') {
      const dx = (px - cavernCenterX) / (width * 0.35);
      const dy = (py - cavernCenterY) / (height * 0.26);
      const dist = Math.hypot(dx, dy);
      if (py < height * 0.32) {
        e += (1 - py / (height * 0.32)) * 0.28;
      }
      if (dist < 0.72) {
        e -= (1 - dist / 0.72) * 0.36;
      }
    }
    return clamp(e, 0, 1);
  };

  // 1. 分层地形高度场像素渲染（4px 采样栅格 + 线性放大保证性能与柔和纹理）
  const step = 4;
  const sw = Math.ceil(width / step);
  const sh = Math.ceil(height / step);
  const offCanvas = document.createElement('canvas');
  offCanvas.width = sw;
  offCanvas.height = sh;
  const offCtx = offCanvas.getContext('2d');
  const elevGrid = new Float32Array(sw * sh);
  let waterSamples = 0;

  if (offCtx) {
    const img = offCtx.createImageData(sw, sh);
    const data = img.data;

    for (let gy = 0; gy < sh; gy++) {
      const py = (gy + 0.5) * step;
      for (let gx = 0; gx < sw; gx++) {
        const px = (gx + 0.5) * step;
        const e = sampleElevation(px, py);
        elevGrid[gy * sw + gx] = e;
        const grain = (detailNoise(px * 0.045, py * 0.045) - 0.5) * 0.08;
        const ev = clamp(e + grain, 0, 1);

        let rgb: [number, number, number];
        if (ev < waterThreshold - 0.07) {
          rgb = palette.waterDeep;
          waterSamples++;
        } else if (ev < waterThreshold) {
          const t = (ev - (waterThreshold - 0.07)) / 0.07;
          rgb = mixRgb(palette.waterDeep, palette.waterShallow, t);
          waterSamples++;
        } else if (ev < waterThreshold + 0.05) {
          const t = (ev - waterThreshold) / 0.05;
          rgb = mixRgb(palette.shore, palette.lowGround, t);
        } else if (ev < 0.64) {
          const t = (ev - (waterThreshold + 0.05)) / Math.max(0.05, 0.64 - (waterThreshold + 0.05));
          rgb = mixRgb(palette.lowGround, palette.midGround, t);
        } else {
          const t = (ev - 0.64) / 0.36;
          rgb = mixRgb(palette.midGround, palette.highGround, t);
        }

        const idx = (gy * sw + gx) * 4;
        data[idx] = rgb[0];
        data[idx + 1] = rgb[1];
        data[idx + 2] = rgb[2];
        data[idx + 3] = 255;
      }
    }
    offCtx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offCanvas, 0, 0, width, height);
  }

  const waterPct = Math.round((waterSamples / (sw * sh)) * 100);

  // 2. 绘制等高线与海岸高光
  const contourLevels = [waterThreshold, 0.56, 0.68, 0.78];
  ctx.save();
  for (let gy = 1; gy < sh - 1; gy++) {
    for (let gx = 1; gx < sw - 1; gx++) {
      const e = elevGrid[gy * sw + gx];
      const eR = elevGrid[gy * sw + gx + 1];
      const eD = elevGrid[(gy + 1) * sw + gx];
      for (const lvl of contourLevels) {
        if ((e < lvl && (eR >= lvl || eD >= lvl)) || (e >= lvl && (eR < lvl || eD < lvl))) {
          ctx.fillStyle =
            lvl === waterThreshold ? 'rgba(244, 248, 250, 0.42)' : palette.contourColor;
          ctx.fillRect(gx * step, gy * step, step, step);
          break;
        }
      }
    }
  }
  ctx.restore();

  // 3. 道路与渡口木桥绘制
  const roadHalfW = Math.max(16, cellW * 0.68);
  const drawRoadPath = () => {
    ctx.beginPath();
    const segments = 64;
    for (let i = 0; i <= segments; i++) {
      const px = (i / segments) * width;
      const py = roadYAt(px);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  drawRoadPath();
  ctx.strokeStyle = palette.roadEdge;
  ctx.lineWidth = roadHalfW * 2 + 6;
  ctx.globalAlpha = 0.72;
  ctx.stroke();

  drawRoadPath();
  ctx.strokeStyle = palette.road;
  ctx.lineWidth = roadHalfW * 1.85;
  ctx.globalAlpha = 0.88;
  ctx.stroke();

  // 车辙细线
  ctx.strokeStyle = 'rgba(84, 64, 42, 0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 12]);
  drawRoadPath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 河谷渡口木桥
  let crossingPt: Point2D | null = null;
  if (config.biome === 'riverCrossing') {
    const midY = roadYAt(riverBaseX);
    const midX = riverXAt(midY);
    crossingPt = { x: midX, y: midY };
    const bridgeLen = riverWidth * 1.55;
    const bridgeH = roadHalfW * 1.65;
    ctx.save();
    ctx.translate(midX, midY);
    const slope = (roadYAt(midX + 20) - roadYAt(midX - 20)) / 40;
    ctx.rotate(Math.atan(slope));
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-bridgeLen / 2 + 4, -bridgeH / 2 + 6, bridgeLen, bridgeH);
    ctx.fillStyle = '#8b5e34';
    ctx.strokeStyle = '#4a2e16';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-bridgeLen / 2, -bridgeH / 2, bridgeLen, bridgeH);
    ctx.strokeRect(-bridgeLen / 2, -bridgeH / 2, bridgeLen, bridgeH);
    // 木板纹
    ctx.strokeStyle = 'rgba(56, 32, 14, 0.55)';
    ctx.lineWidth = 1.5;
    const plankCount = 12;
    for (let i = 1; i < plankCount; i++) {
      const px = -bridgeLen / 2 + (bridgeLen * i) / plankCount;
      ctx.beginPath();
      ctx.moveTo(px, -bridgeH / 2);
      ctx.lineTo(px, bridgeH / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. 场景专属核心结构（营地帐篷与篝火 / 遗迹石墙 / 洞穴峭壁入口）
  const anchorLandmarks: Array<{ x: number; y: number; category: LandmarkCategory }> = [];

  if (config.biome === 'camp') {
    const cx = width * 0.5;
    const cy = clamp(roadYAt(cx) - height * 0.14, height * 0.24, height * 0.72);
    // 篝火暖光
    const fireGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cellW * 1.6);
    fireGrad.addColorStop(0, 'rgba(255, 196, 70, 0.92)');
    fireGrad.addColorStop(0.4, 'rgba(234, 108, 36, 0.42)');
    fireGrad.addColorStop(1, 'rgba(234, 108, 36, 0)');
    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, cellW * 1.6, 0, Math.PI * 2);
    ctx.fill();
    // 篝火石圈
    ctx.fillStyle = '#5c5852';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff6b1a';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    // 环绕帐篷（4 顶）
    const tentColors = ['#d8c49b', '#c6a57a', '#b66d4a', '#cfc2a6'];
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + 0.45 + (rng() - 0.5) * 0.25;
      const dist = cellW * (1.85 + rng() * 0.65);
      const tx = clamp(cx + Math.cos(a) * dist, 70, width - 70);
      const ty = clamp(cy + Math.sin(a) * dist, 70, height - 70);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(-20 + 4, -14 + 5, 40, 28);
      ctx.fillStyle = tentColors[i % tentColors.length];
      ctx.strokeStyle = '#5c4632';
      ctx.lineWidth = 2;
      ctx.fillRect(-20, -14, 40, 28);
      ctx.strokeRect(-20, -14, 40, 28);
      // 帐篷屋脊线
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();
      ctx.restore();
    }
    anchorLandmarks.push({ x: cx, y: cy, category: 'camp' });
  }

  if (config.biome === 'ruins') {
    const rx = width * (0.48 + (rng() - 0.5) * 0.14);
    const ry = height * (0.48 + (rng() - 0.5) * 0.14);
    const rw = width * 0.28;
    const rh = height * 0.26;
    ctx.save();
    // 破损石砖广场
    ctx.fillStyle = 'rgba(196, 190, 174, 0.72)';
    ctx.fillRect(rx - rw / 2, ry - rh / 2, rw, rh);
    ctx.strokeStyle = 'rgba(92, 86, 76, 0.45)';
    ctx.lineWidth = 1;
    for (let gx = rx - rw / 2; gx <= rx + rw / 2; gx += 26) {
      ctx.beginPath();
      ctx.moveTo(gx, ry - rh / 2);
      ctx.lineTo(gx, ry + rh / 2);
      ctx.stroke();
    }
    for (let gy = ry - rh / 2; gy <= ry + rh / 2; gy += 26) {
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, gy);
      ctx.lineTo(rx + rw / 2, gy);
      ctx.stroke();
    }
    // 断壁残垣
    const wallSegments = [
      [rx - rw / 2, ry - rh / 2, rw * 0.42, 12],
      [rx + rw * 0.08, ry - rh / 2, rw * 0.42, 12],
      [rx - rw / 2, ry - rh / 2, 12, rh * 0.62],
      [rx + rw / 2 - 12, ry - rh * 0.15, 12, rh * 0.65],
      [rx - rw * 0.34, ry + rh / 2 - 12, rw * 0.58, 12],
    ];
    for (const [wx, wy, ww, wh] of wallSegments) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.fillRect(wx + 5, wy + 5, ww, wh);
      ctx.fillStyle = '#7c786e';
      ctx.strokeStyle = '#47443d';
      ctx.lineWidth = 2;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeRect(wx, wy, ww, wh);
    }
    // 石柱
    for (let i = 0; i < 6; i++) {
      const px = rx - rw * 0.3 + (i % 3) * (rw * 0.3);
      const py = ry - rh * 0.22 + Math.floor(i / 3) * (rh * 0.44);
      ctx.fillStyle = '#9b968a';
      ctx.strokeStyle = '#4f4c45';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    anchorLandmarks.push({ x: rx, y: ry, category: 'ruin' });
  }

  if (config.biome === 'cavernMouth') {
    ctx.save();
    // 北侧山崖阴影与暗黑洞口
    ctx.fillStyle = '#4c4844';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height * 0.28);
    ctx.quadraticCurveTo(cavernCenterX + 120, height * 0.34, cavernCenterX + 74, height * 0.24);
    ctx.quadraticCurveTo(cavernCenterX, height * 0.14, cavernCenterX - 74, height * 0.24);
    ctx.quadraticCurveTo(cavernCenterX - 120, height * 0.34, 0, height * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2d2a28';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 深邃洞口渐变
    const caveGrad = ctx.createRadialGradient(
      cavernCenterX,
      cavernCenterY - 26,
      12,
      cavernCenterX,
      cavernCenterY - 8,
      115
    );
    caveGrad.addColorStop(0, '#0f1014');
    caveGrad.addColorStop(0.65, '#22242a');
    caveGrad.addColorStop(1, 'rgba(34, 36, 42, 0)');
    ctx.fillStyle = caveGrad;
    ctx.beginPath();
    ctx.ellipse(cavernCenterX, cavernCenterY - 12, 92, 64, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    anchorLandmarks.push({ x: cavernCenterX, y: cavernCenterY + 12, category: 'cavern' });
  }

  if (crossingPt) {
    anchorLandmarks.push({ x: crossingPt.x, y: crossingPt.y, category: 'crossing' });
  }

  // 5. 泊松盘采样放置石块掩体（Cover Boulders）与树木植被（Trees）
  const isLandOffRoad = (x: number, y: number, extraRoadBuf = 10): boolean => {
    const e = sampleElevation(x, y);
    if (e < waterThreshold + 0.03) return false;
    if (Math.abs(y - roadYAt(x)) < roadHalfW + extraRoadBuf) return false;
    if (config.biome === 'cavernMouth' && y < height * 0.26) return false;
    return true;
  };

  // 石块掩体
  const rockMinDist = lerp(175, 95, clamp(0.35 + (1 - vegNorm) * 0.45, 0, 1));
  const rockMax = config.biome === 'cavernMouth' || config.biome === 'ruins' ? 28 : 16;
  const rockPoints = poissonDiscSample(
    width,
    height,
    rockMinDist,
    rng,
    rockMax,
    46,
    (x, y) => isLandOffRoad(x, y, 12)
  );

  for (const pt of rockPoints) {
    const r = 10 + rng() * 13;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(rng() * Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(4, 5, r * 1.12, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.rockColor;
    ctx.strokeStyle = 'rgba(38, 36, 34, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const sides = 7;
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const rad = r * (0.78 + rng() * 0.34);
      const vx = Math.cos(a) * rad;
      const vy = Math.sin(a) * rad * 0.85;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 顶部受光面
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.22, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 植被树冠（由植被密度滑块控制泊松盘最小间距与数量）
  const maxTrees =
    vegNorm <= 0.04
      ? 0
      : Math.round(
          (config.biome === 'forest' ? 95 : config.biome === 'cavernMouth' ? 35 : 65) * vegNorm
        );
  const treeMinDist = lerp(125, 48, vegNorm);
  const treePoints = poissonDiscSample(
    width,
    height,
    treeMinDist,
    rng,
    maxTrees,
    36,
    (x, y) => {
      if (!isLandOffRoad(x, y, 16)) return false;
      if (config.biome === 'camp') {
        const distCamp = Math.hypot(x - width * 0.5, y - height * 0.45);
        if (distCamp < cellW * 3.1) return false;
      }
      if (config.biome === 'ruins') {
        const distRuin = Math.hypot(x - width * 0.5, y - height * 0.5);
        if (distRuin < width * 0.14) return false;
      }
      return true;
    }
  );

  for (const pt of treePoints) {
    const r = 15 + rng() * 14;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    // 地面树影
    ctx.fillStyle = 'rgba(18, 28, 16, 0.24)';
    ctx.beginPath();
    ctx.arc(6, 7, r * 0.98, 0, Math.PI * 2);
    ctx.fill();

    // 多叶冠轮廓
    ctx.fillStyle = palette.treePrimary;
    ctx.strokeStyle = 'rgba(20, 42, 20, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const lobes = 9;
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2;
      const rad = r * (0.82 + (i % 2 === 0 ? 0.22 : 0.04));
      const vx = Math.cos(a) * rad;
      const vy = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 树冠高光层
    ctx.fillStyle = palette.treeAccent;
    ctx.beginPath();
    ctx.arc(-r * 0.2, -r * 0.22, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. VTT 5 英尺方格网格叠加与边缘坐标
  if (config.showGrid) {
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 26, 22, 0.28)';
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c++) {
      const x = Math.round(c * cellW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = Math.round(r * cellH) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 顶边与左边坐标提示（每隔 2 格避免大尺寸拥挤）
    const labelStep = cols > 24 ? 2 : 1;
    ctx.fillStyle = 'rgba(255, 252, 244, 0.78)';
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let c = 0; c < cols; c += labelStep) {
      ctx.fillText(colIndexToLetters(c), c * cellW + cellW / 2, 4);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let r = 0; r < rows; r += labelStep) {
      ctx.fillText(String(r + 1), 5, r * cellH + cellH / 2);
    }
    ctx.restore();
  }

  // 7. 生成并绘制战术地标（高地、伏击点、掩体群、场景核心）
  const landmarks: MapLandmark[] = [];
  const usedPts: Point2D[] = [];

  const pushLandmark = (x: number, y: number, category: LandmarkCategory) => {
    if (landmarks.length >= 6) return;
    const gx = clamp(Math.floor(x / cellW), 0, cols - 1);
    const gy = clamp(Math.floor(y / cellH), 0, rows - 1);
    const e = sampleElevation(x, y);
    const code = String.fromCharCode(65 + landmarks.length);
    landmarks.push({
      id: `bm-${code}`,
      code,
      category,
      gridX: gx + 1,
      gridY: gy + 1,
      coordLabel: `${colIndexToLetters(gx)}${gy + 1}`,
      normX: Number((x / width).toFixed(3)),
      normY: Number((y / height).toFixed(3)),
      elevation: e > 0.66 ? 'high' : e < waterThreshold + 0.08 ? 'low' : 'mid',
    });
    usedPts.push({ x, y });
  };

  for (const a of anchorLandmarks) {
    pushLandmark(a.x, a.y, a.category);
  }

  // 寻找最高点作为高地（High Ground）
  let bestHigh: Point2D | null = null;
  let bestHighVal = -1;
  for (let i = 0; i < 60; i++) {
    const px = 80 + rng() * (width - 160);
    const py = 80 + rng() * (height - 160);
    const e = sampleElevation(px, py);
    const farEnough = usedPts.every((p) => Math.hypot(p.x - px, p.y - py) > 150);
    if (farEnough && e > bestHighVal) {
      bestHighVal = e;
      bestHigh = { x: px, y: py };
    }
  }
  if (bestHigh) {
    pushLandmark(bestHigh.x, bestHigh.y, 'highGround');
  }

  // 道路旁伏击点（Ambush）
  const ambushX = width * (0.24 + rng() * 0.52);
  const ambushSign = rng() > 0.5 ? 1 : -1;
  const ambushY = clamp(roadYAt(ambushX) + ambushSign * (roadHalfW + 46), 70, height - 70);
  if (usedPts.every((p) => Math.hypot(p.x - ambushX, p.y - ambushY) > 130)) {
    pushLandmark(ambushX, ambushY, 'ambush');
  }

  // 从石块掩体或泊松点补足 5 个战术地标
  const coverCandidates = poissonDiscSample(width, height, 175, rng, 10, 75, (x, y) => {
    const e = sampleElevation(x, y);
    if (e < waterThreshold + 0.04) return false;
    return usedPts.every((p) => Math.hypot(p.x - x, p.y - y) > 145);
  });

  const extraCategories: LandmarkCategory[] = ['cover', 'ambush', 'highGround', 'cover'];
  let extraIdx = 0;
  for (const pt of coverCandidates) {
    if (landmarks.length >= 5) break;
    pushLandmark(pt.x, pt.y, extraCategories[extraIdx % extraCategories.length]);
    extraIdx++;
  }

  if (config.showLabels) {
    for (const lm of landmarks) {
      drawLandmarkBadge(ctx, lm.normX * width, lm.normY * height, lm.code);
    }
  }

  // 比例尺（显示 2 格 = 10 ft）
  drawCompassAndScale(ctx, width, height, `1 sq = 5 ft (${cols * 5}×${rows * 5} ft)`, Math.min(110, cellW * 2));

  const legendItems: LegendItem[] = [
    { key: 'water', color: `rgb(${palette.waterShallow.join(',')})` },
    { key: 'lowland', color: `rgb(${palette.lowGround.join(',')})` },
    { key: 'highland', color: `rgb(${palette.highGround.join(',')})` },
    { key: 'road', color: palette.road, stroke: palette.roadEdge },
    { key: 'canopy', color: palette.treePrimary },
    { key: 'coverRock', color: palette.rockColor },
  ];

  return {
    config: { ...config },
    cols,
    rows,
    cellUnit: 'ft',
    cellScale: 5,
    canvasWidth: width,
    canvasHeight: height,
    landmarks,
    legendItems,
    stats: {
      waterPct,
      coverCount: rockPoints.length + treePoints.length,
      landmarkCount: landmarks.length,
    },
  };
}

type HexBiome = 'ocean' | 'coast' | 'plains' | 'forest' | 'hills' | 'mountains' | 'swamp';

interface HexCell {
  col: number;
  row: number;
  cx: number;
  cy: number;
  elev: number;
  moist: number;
  biome: HexBiome;
}

const HEX_BIOME_FILL: Record<HexBiome, string> = {
  ocean: '#2b5d82',
  coast: '#538db0',
  plains: '#c8d08e',
  forest: '#6b965d',
  hills: '#b6a374',
  mountains: '#8c8a88',
  swamp: '#6c8064',
};

function traceFlatTopHex(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const vx = cx + radius * Math.cos(angle);
    const vy = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

function drawHexTerrainGlyph(ctx: CanvasRenderingContext2D, cell: HexCell, r: number) {
  const { cx, cy, biome } = cell;
  ctx.save();
  if (biome === 'forest') {
    ctx.fillStyle = '#3b6434';
    const offsets = [
      [-r * 0.28, -r * 0.1],
      [r * 0.24, -r * 0.14],
      [0, r * 0.16],
    ];
    for (const [ox, oy] of offsets) {
      ctx.beginPath();
      ctx.moveTo(cx + ox, cy + oy - r * 0.26);
      ctx.lineTo(cx + ox + r * 0.18, cy + oy + r * 0.12);
      ctx.lineTo(cx + ox - r * 0.18, cy + oy + r * 0.12);
      ctx.closePath();
      ctx.fill();
    }
  } else if (biome === 'mountains') {
    // 群山剪影 + 雪顶
    ctx.fillStyle = '#5f5c59';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.44, cy + r * 0.24);
    ctx.lineTo(cx - r * 0.12, cy - r * 0.32);
    ctx.lineTo(cx + r * 0.12, cy + r * 0.12);
    ctx.lineTo(cx + r * 0.24, cy - r * 0.22);
    ctx.lineTo(cx + r * 0.48, cy + r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2f4f7';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.12, cy - r * 0.32);
    ctx.lineTo(cx - r * 0.22, cy - r * 0.12);
    ctx.lineTo(cx - r * 0.04, cy - r * 0.12);
    ctx.closePath();
    ctx.fill();
  } else if (biome === 'hills') {
    ctx.strokeStyle = 'rgba(92, 74, 44, 0.62)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - r * 0.18, cy + r * 0.12, r * 0.22, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + r * 0.2, cy + r * 0.04, r * 0.2, Math.PI, 0);
    ctx.stroke();
  } else if (biome === 'swamp') {
    ctx.strokeStyle = 'rgba(42, 62, 46, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.3, cy + r * 0.1);
    ctx.lineTo(cx + r * 0.3, cy + r * 0.1);
    ctx.moveTo(cx - r * 0.16, cy - r * 0.1);
    ctx.lineTo(cx - r * 0.16, cy + r * 0.1);
    ctx.moveTo(cx + r * 0.12, cy - r * 0.14);
    ctx.lineTo(cx + r * 0.12, cy + r * 0.1);
    ctx.stroke();
  } else if (biome === 'ocean' || biome === 'coast') {
    ctx.strokeStyle = 'rgba(225, 242, 255, 0.26)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.26, cy);
    ctx.quadraticCurveTo(cx - r * 0.12, cy - r * 0.1, cx, cy);
    ctx.quadraticCurveTo(cx + r * 0.12, cy + r * 0.1, cx + r * 0.26, cy);
    ctx.stroke();
  }
  ctx.restore();
}

function getHexNeighbors(col: number, row: number, cols: number, rows: number): Array<[number, number]> {
  // Odd-q vertical layout (flat-top hex)
  const odd = col % 2 === 1;
  const deltas: Array<[number, number]> = odd
    ? [
        [1, 0],
        [1, 1],
        [0, 1],
        [-1, 1],
        [-1, 0],
        [0, -1],
      ]
    : [
        [1, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
        [-1, -1],
        [0, -1],
      ];
  const out: Array<[number, number]> = [];
  for (const [dc, dr] of deltas) {
    const nc = col + dc;
    const nr = row + dr;
    if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
      out.push([nc, nr]);
    }
  }
  return out;
}

/** 渲染六边形区域探索图（Hexcrawl，6 英里/格） */
function renderHexcrawl(
  ctx: CanvasRenderingContext2D,
  config: MapConfig,
  width: number,
  height: number
): GeneratedMapData {
  const { cols, rows } = HEXCRAWL_SIZES[config.size];
  const baseSeed = hashSeed(`${config.seed}|hexcrawl|${config.size}`);
  const rng = createMulberry32(baseSeed);
  const elevNoise = createValueNoise2D(baseSeed ^ 0x243f6a88);
  const moistNoise = createValueNoise2D(baseSeed ^ 0x85a308d3);

  const waterNorm = config.waterLevel / 100;
  const vegNorm = config.vegetationDensity / 100;
  const curveNorm = config.roadCurviness / 100;

  // 羊皮纸底色
  ctx.fillStyle = '#e7dcc5';
  ctx.fillRect(0, 0, width, height);

  // 计算居中平顶六边形半径
  const padX = 42;
  const padY = 44;
  const availW = width - padX * 2;
  const availH = height - padY * 2;
  const rByW = availW / (1.5 * (cols - 1) + 2);
  const rByH = availH / (Math.sqrt(3) * (rows + 0.5));
  const radius = Math.min(rByW, rByH);
  const hexH = Math.sqrt(3) * radius;
  const gridPixelW = radius * (1.5 * (cols - 1) + 2);
  const gridPixelH = hexH * (rows + 0.5);
  const startX = (width - gridPixelW) / 2 + radius;
  const startY = (height - gridPixelH) / 2 + hexH / 2;

  const seaLevel = 0.22 + waterNorm * 0.34;
  const coastLevel = seaLevel + 0.08;
  const forestMoistThreshold = lerp(0.76, 0.34, vegNorm);

  const cells: HexCell[] = [];
  const gridMap: HexCell[][] = Array.from({ length: cols }, () => []);
  let waterCount = 0;

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const cx = startX + c * (radius * 1.5);
      const cy = startY + r * hexH + (c % 2 === 1 ? hexH / 2 : 0);
      const nx = (c / cols) * 3.1;
      const ny = (r / rows) * 2.5;
      let elev = fbm2D(elevNoise, nx, ny, 4, 0.55, 2.0);
      // 温和大陆边缘衰减，防止四边全被海洋吞没
      const edgeDx = (c / Math.max(1, cols - 1) - 0.5) * 2;
      const edgeDy = (r / Math.max(1, rows - 1) - 0.5) * 2;
      const edgeDist = Math.hypot(edgeDx, edgeDy);
      elev = clamp(elev - Math.max(0, edgeDist - 0.85) * 0.26, 0, 1);

      const moist = fbm2D(moistNoise, nx + 7.3, ny + 4.1, 3, 0.5, 2.0);

      let biome: HexBiome;
      if (elev < seaLevel) {
        biome = 'ocean';
        waterCount++;
      } else if (elev < coastLevel) {
        biome = 'coast';
        waterCount++;
      } else if (elev > 0.74) {
        biome = 'mountains';
      } else if (elev > 0.62) {
        biome = 'hills';
      } else if (elev < coastLevel + 0.08 && moist > 0.56) {
        biome = 'swamp';
      } else if (moist >= forestMoistThreshold) {
        biome = 'forest';
      } else {
        biome = 'plains';
      }

      const cell: HexCell = { col: c, row: r, cx, cy, elev, moist, biome };
      cells.push(cell);
      gridMap[c][r] = cell;
    }
  }

  // 1. 绘制六边形底色与生态图标
  for (const cell of cells) {
    traceFlatTopHex(ctx, cell.cx, cell.cy, radius + 0.4);
    ctx.fillStyle = HEX_BIOME_FILL[cell.biome];
    ctx.fill();
    drawHexTerrainGlyph(ctx, cell, radius);

    if (config.showGrid) {
      traceFlatTopHex(ctx, cell.cx, cell.cy, radius);
      ctx.strokeStyle = 'rgba(56, 46, 34, 0.34)';
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }
  }

  // 2. 选择区域地标节点（陆地六边形，使用最小间距过滤保证分布开阔）
  const landCells = cells.filter((c) => c.biome !== 'ocean' && c.biome !== 'coast');
  const shuffledLand = [...landCells];
  for (let i = shuffledLand.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledLand[i], shuffledLand[j]] = [shuffledLand[j], shuffledLand[i]];
  }

  const poiCells: Array<{ cell: HexCell; category: LandmarkCategory }> = [];
  const minPoiDist = radius * 3.6;

  for (const cell of shuffledLand) {
    if (poiCells.length >= 6) break;
    const tooClose = poiCells.some(
      (p) => Math.hypot(p.cell.cx - cell.cx, p.cell.cy - cell.cy) < minPoiDist
    );
    if (tooClose) continue;

    // 检查是否靠海 -> 港口
    const neighbors = getHexNeighbors(cell.col, cell.row, cols, rows);
    const nearWater = neighbors.some(
      ([nc, nr]) => gridMap[nc][nr].biome === 'coast' || gridMap[nc][nr].biome === 'ocean'
    );

    let category: LandmarkCategory;
    if (nearWater && !poiCells.some((p) => p.category === 'harbor')) {
      category = 'harbor';
    } else if (cell.biome === 'mountains' || cell.biome === 'hills') {
      category = poiCells.some((p) => p.category === 'fortress') ? 'lair' : 'fortress';
    } else if (cell.biome === 'swamp') {
      category = 'ruin';
    } else if (cell.biome === 'forest') {
      category = poiCells.some((p) => p.category === 'sanctuary') ? 'ruin' : 'sanctuary';
    } else {
      category = 'settlement';
    }
    poiCells.push({ cell, category });
  }

  // 3. 在地标间铺设六边形商路网（Dijkstra 地形加权最短路）
  const findHexPath = (start: HexCell, goal: HexCell): HexCell[] => {
    const key = (c: number, r: number) => `${c},${r}`;
    const dist = new Map<string, number>();
    const prev = new Map<string, HexCell>();
    const queue: Array<{ cell: HexCell; cost: number }> = [{ cell: start, cost: 0 }];
    dist.set(key(start.col, start.row), 0);

    const terrainCost = (b: HexBiome): number => {
      if (b === 'plains') return 1;
      if (b === 'forest') return 1.5;
      if (b === 'hills') return 1.8;
      if (b === 'swamp') return 2.8;
      if (b === 'mountains') return 4.2;
      if (b === 'coast') return 5.5;
      return 12;
    };

    while (queue.length > 0) {
      queue.sort((a, b) => a.cost - b.cost);
      const current = queue.shift()!;
      if (current.cell === goal) break;
      const curKey = key(current.cell.col, current.cell.row);
      if (current.cost > (dist.get(curKey) ?? Infinity)) continue;

      for (const [nc, nr] of getHexNeighbors(current.cell.col, current.cell.row, cols, rows)) {
        const nextCell = gridMap[nc][nr];
        const jitter = 1 + (rng() - 0.5) * curveNorm * 0.85;
        const nextCost = current.cost + terrainCost(nextCell.biome) * Math.max(0.4, jitter);
        const nk = key(nc, nr);
        if (nextCost < (dist.get(nk) ?? Infinity)) {
          dist.set(nk, nextCost);
          prev.set(nk, current.cell);
          queue.push({ cell: nextCell, cost: nextCost });
        }
      }
    }

    const path: HexCell[] = [];
    let cur: HexCell | undefined = goal;
    while (cur) {
      path.push(cur);
      if (cur === start) break;
      cur = prev.get(key(cur.col, cur.row));
    }
    return path.reverse();
  };

  if (poiCells.length >= 2) {
    ctx.save();
    ctx.strokeStyle = '#6d3b1e';
    ctx.lineWidth = Math.max(2.6, radius * 0.085);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([7, 6]);

    for (let i = 0; i < poiCells.length - 1; i++) {
      const path = findHexPath(poiCells[i].cell, poiCells[i + 1].cell);
      if (path.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].cx, path[0].cy);
      for (let k = 1; k < path.length; k++) {
        const p0 = path[k - 1];
        const p1 = path[k];
        const midX = (p0.cx + p1.cx) / 2 + (rng() - 0.5) * radius * 0.22 * curveNorm;
        const midY = (p0.cy + p1.cy) / 2 + (rng() - 0.5) * radius * 0.22 * curveNorm;
        ctx.quadraticCurveTo(midX, midY, p1.cx, p1.cy);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 4. 六边形 4 位经典探索坐标（0101）
  if (config.showGrid && radius >= 24) {
    ctx.save();
    ctx.fillStyle = 'rgba(38, 30, 22, 0.58)';
    ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    for (const cell of cells) {
      const code = `${String(cell.col + 1).padStart(2, '0')}${String(cell.row + 1).padStart(2, '0')}`;
      ctx.fillText(code, cell.cx, cell.cy + hexH * 0.44);
    }
    ctx.restore();
  }

  // 5. 生成地标列表并绘制图钉标记
  const landmarks: MapLandmark[] = poiCells.map((item, idx) => {
    const code = String.fromCharCode(65 + idx);
    const coordLabel = `${String(item.cell.col + 1).padStart(2, '0')}${String(item.cell.row + 1).padStart(2, '0')}`;
    if (config.showLabels) {
      drawLandmarkBadge(ctx, item.cell.cx, item.cell.cy - 2, code);
    }
    return {
      id: `hex-${code}`,
      code,
      category: item.category,
      gridX: item.cell.col + 1,
      gridY: item.cell.row + 1,
      coordLabel,
      normX: Number((item.cell.cx / width).toFixed(3)),
      normY: Number((item.cell.cy / height).toFixed(3)),
      elevation: item.cell.elev > 0.65 ? 'high' : item.cell.elev < coastLevel + 0.08 ? 'low' : 'mid',
    };
  });

  // 装饰性地图外框
  ctx.save();
  ctx.strokeStyle = 'rgba(84, 64, 42, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, width - 20, height - 20);
  ctx.restore();

  drawCompassAndScale(
    ctx,
    width,
    height,
    `1 hex = 6 mi (${cols * 6}×${rows * 6} mi)`,
    Math.min(110, radius * 2)
  );

  const legendItems: LegendItem[] = [
    { key: 'ocean', color: HEX_BIOME_FILL.ocean },
    { key: 'coast', color: HEX_BIOME_FILL.coast },
    { key: 'plains', color: HEX_BIOME_FILL.plains },
    { key: 'forest', color: HEX_BIOME_FILL.forest },
    { key: 'hills', color: HEX_BIOME_FILL.hills },
    { key: 'mountains', color: HEX_BIOME_FILL.mountains },
    { key: 'swamp', color: HEX_BIOME_FILL.swamp },
  ];

  return {
    config: { ...config },
    cols,
    rows,
    cellUnit: 'mi',
    cellScale: 6,
    canvasWidth: width,
    canvasHeight: height,
    landmarks,
    legendItems,
    stats: {
      waterPct: Math.round((waterCount / Math.max(1, cells.length)) * 100),
      coverCount: landCells.length,
      landmarkCount: landmarks.length,
    },
  };
}

/** 统一主渲染入口，返回完整生成数据供 UI 与 JSON 导出使用 */
export function renderDndMap(canvas: HTMLCanvasElement, config: MapConfig): GeneratedMapData {
  const width = 1280;
  const height = config.mode === 'battlemap' ? 960 : 900;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const dims = config.mode === 'battlemap' ? BATTLEMAP_SIZES[config.size] : HEXCRAWL_SIZES[config.size];
    return {
      config: { ...config },
      cols: dims.cols,
      rows: dims.rows,
      cellUnit: config.mode === 'battlemap' ? 'ft' : 'mi',
      cellScale: config.mode === 'battlemap' ? 5 : 6,
      canvasWidth: width,
      canvasHeight: height,
      landmarks: [],
      legendItems: [],
      stats: { waterPct: 0, coverCount: 0, landmarkCount: 0 },
    };
  }

  ctx.clearRect(0, 0, width, height);
  return config.mode === 'battlemap'
    ? renderBattlemap(ctx, config, width, height)
    : renderHexcrawl(ctx, config, width, height);
}

/** 将当前地图种子配置与地标列表序列化为可复现 JSON */
export function buildMapExportJson(data: GeneratedMapData): string {
  return JSON.stringify(
    {
      generator: 'randomgroup.org/dnd-map-generator',
      seed: data.config.seed,
      mode: data.config.mode,
      biome: data.config.mode === 'battlemap' ? data.config.biome : 'multi-biome-hexcrawl',
      grid: {
        columns: data.cols,
        rows: data.rows,
        scalePerCell: `${data.cellScale} ${data.cellUnit}`,
        showGrid: data.config.showGrid,
        showLabels: data.config.showLabels,
      },
      terrainParameters: {
        vegetationDensity: data.config.vegetationDensity,
        waterLevel: data.config.waterLevel,
        roadCurviness: data.config.roadCurviness,
      },
      stats: data.stats,
      landmarks: data.landmarks.map((lm) => ({
        pin: lm.code,
        category: lm.category,
        coordinate: lm.coordLabel,
        elevation: lm.elevation,
      })),
    },
    null,
    2
  );
}
