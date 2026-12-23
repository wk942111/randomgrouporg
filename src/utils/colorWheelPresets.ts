import { randomInt } from '@/utils/random';

export type ColorPresetKey =
  | 'itten12'
  | 'basic6'
  | 'morandi'
  | 'cyberNeon'
  | 'earthTones'
  | 'autumnWinter';

export interface PresetColorDef {
  id: string;
  name: string;
  hex: string;
}

export interface ColorSliceItem {
  id: string;
  name: string;
  hex: string;
  weight: number;
}

export interface WheelColorSlice extends ColorSliceItem {
  startAngle: number;
  sweepAngle: number;
  textColor: '#FFFFFF' | '#111827';
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export type WcagGrade = 'AAA' | 'AA' | 'AA_LARGE' | 'FAIL';

export interface WcagAnalysis {
  whiteRatio: number;
  blackRatio: number;
  bestTextHex: '#FFFFFF' | '#111827';
  bestRatio: number;
  grade: WcagGrade;
}

export interface SpinResultItem {
  step: number;
  sliceId: string;
  name: string;
  hex: string;
  rgb: string;
  hsl: string;
  wcag: WcagAnalysis;
}

export const PRESET_ORDER: readonly ColorPresetKey[] = [
  'itten12',
  'basic6',
  'morandi',
  'cyberNeon',
  'earthTones',
  'autumnWinter',
] as const;

export const MIN_SLICES = 2;
export const MAX_SLICES = 24;
export const MIN_WEIGHT = 1;
export const MAX_WEIGHT = 10;

export const WHEEL_CENTER = 160;
export const WHEEL_RADIUS = 148;
export const WHEEL_HUB_RADIUS = 26;

export const COLOR_PRESETS: Record<ColorPresetKey, readonly PresetColorDef[]> = {
  itten12: [
    { id: 'it-1', name: 'Crimson Red', hex: '#E53935' },
    { id: 'it-2', name: 'Vermilion', hex: '#F4511E' },
    { id: 'it-3', name: 'Tangerine', hex: '#FB8C00' },
    { id: 'it-4', name: 'Marigold', hex: '#FFB300' },
    { id: 'it-5', name: 'Lemon Yellow', hex: '#FDD835' },
    { id: 'it-6', name: 'Chartreuse', hex: '#9CCC65' },
    { id: 'it-7', name: 'Emerald Green', hex: '#43A047' },
    { id: 'it-8', name: 'Teal', hex: '#00897B' },
    { id: 'it-9', name: 'Cobalt Blue', hex: '#1E88E5' },
    { id: 'it-10', name: 'Indigo', hex: '#3949AB' },
    { id: 'it-11', name: 'Royal Violet', hex: '#8E24AA' },
    { id: 'it-12', name: 'Magenta', hex: '#D81B60' },
  ],
  basic6: [
    { id: 'b6-1', name: 'Red', hex: '#E53935' },
    { id: 'b6-2', name: 'Orange', hex: '#FB8C00' },
    { id: 'b6-3', name: 'Yellow', hex: '#FDD835' },
    { id: 'b6-4', name: 'Green', hex: '#43A047' },
    { id: 'b6-5', name: 'Blue', hex: '#1E88E5' },
    { id: 'b6-6', name: 'Purple', hex: '#8E24AA' },
  ],
  morandi: [
    { id: 'mo-1', name: 'Warm Sand', hex: '#C8B6A6' },
    { id: 'mo-2', name: 'Dusty Taupe', hex: '#A4907C' },
    { id: 'mo-3', name: 'Mist Sage', hex: '#B4B8AB' },
    { id: 'mo-4', name: 'Slate Mist', hex: '#8D99AE' },
    { id: 'mo-5', name: 'Muted Rose', hex: '#D4A5A5' },
    { id: 'mo-6', name: 'Soft Lilac', hex: '#B8A9C9' },
    { id: 'mo-7', name: 'Olive Grey', hex: '#9CAF88' },
    { id: 'mo-8', name: 'Oat Cream', hex: '#D8C3A5' },
  ],
  cyberNeon: [
    { id: 'cn-1', name: 'Laser Pink', hex: '#FF006E' },
    { id: 'cn-2', name: 'Cyber Mint', hex: '#00F5D4' },
    { id: 'cn-3', name: 'Electric Violet', hex: '#8338EC' },
    { id: 'cn-4', name: 'Volt Yellow', hex: '#FFBE0B' },
    { id: 'cn-5', name: 'Hyper Blue', hex: '#3A86FF' },
    { id: 'cn-6', name: 'Plasma Orange', hex: '#FB5607' },
    { id: 'cn-7', name: 'Neon Cyan', hex: '#00BBF9' },
    { id: 'cn-8', name: 'Acid Lime', hex: '#39FF14' },
  ],
  earthTones: [
    { id: 'et-1', name: 'Terracotta', hex: '#8C5A3C' },
    { id: 'et-2', name: 'Warm Clay', hex: '#C48F65' },
    { id: 'et-3', name: 'Moss Olive', hex: '#5E6B4F' },
    { id: 'et-4', name: 'Sienna Ochre', hex: '#A67C52' },
    { id: 'et-5', name: 'Espresso Bark', hex: '#4A3728' },
    { id: 'et-6', name: 'Desert Tan', hex: '#D2B48C' },
    { id: 'et-7', name: 'River Stone', hex: '#7A6A53' },
    { id: 'et-8', name: 'Burnt Amber', hex: '#B5651D' },
  ],
  autumnWinter: [
    { id: 'aw-1', name: 'Burgundy Wine', hex: '#722F37' },
    { id: 'aw-2', name: 'Midnight Navy', hex: '#2C3E50' },
    { id: 'aw-3', name: 'Chestnut', hex: '#8B5A2B' },
    { id: 'aw-4', name: 'Hunter Green', hex: '#355E3B' },
    { id: 'aw-5', name: 'Plum Charcoal', hex: '#4A4E69' },
    { id: 'aw-6', name: 'Camel Coat', hex: '#C19A6B' },
    { id: 'aw-7', name: 'Cocoa Wool', hex: '#6B4226' },
    { id: 'aw-8', name: 'Rust Maple', hex: '#B7410E' },
  ],
};

export function createPresetItems(key: ColorPresetKey): ColorSliceItem[] {
  return COLOR_PRESETS[key].map((item) => ({
    id: item.id,
    name: item.name,
    hex: item.hex,
    weight: 1,
  }));
}

/** 校验并标准化 HEX 颜色值为大写 #RRGGBB；非法输入返回 null */
export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex) ?? '#000000';
  const raw = norm.slice(1);
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rn) {
      h = ((gn - bn) / delta) % 6;
    } else if (max === gn) {
      h = (bn - rn) / delta + 2;
    } else {
      h = (rn - gn) / delta + 4;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  return {
    h,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function formatRgb(rgb: RgbColor): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

export function formatHsl(hsl: HslColor): string {
  return `hsl(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`;
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(rgb: RgbColor): number {
  const r = linearizeChannel(rgb.r);
  const g = linearizeChannel(rgb.g);
  const b = linearizeChannel(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getWcagAnalysis(hex: string): WcagAnalysis {
  const whiteRatio = contrastRatio(hex, '#FFFFFF');
  const blackRatio = contrastRatio(hex, '#111827');
  const bestTextHex: '#FFFFFF' | '#111827' = whiteRatio >= blackRatio ? '#FFFFFF' : '#111827';
  const bestRatio = Math.max(whiteRatio, blackRatio);

  let grade: WcagGrade = 'FAIL';
  if (bestRatio >= 7) {
    grade = 'AAA';
  } else if (bestRatio >= 4.5) {
    grade = 'AA';
  } else if (bestRatio >= 3) {
    grade = 'AA_LARGE';
  }

  return {
    whiteRatio,
    blackRatio,
    bestTextHex,
    bestRatio,
    grade,
  };
}

export function buildColorSlices(items: readonly ColorSliceItem[]): WheelColorSlice[] {
  if (items.length === 0) return [];
  const totalWeight = items.reduce((sum, item) => sum + Math.max(MIN_WEIGHT, item.weight), 0);
  let cursor = 0;

  return items.map((item) => {
    const safeWeight = Math.max(MIN_WEIGHT, item.weight);
    const sweepAngle = (safeWeight / totalWeight) * 360;
    const wcag = getWcagAnalysis(item.hex);
    const slice: WheelColorSlice = {
      ...item,
      weight: safeWeight,
      startAngle: cursor,
      sweepAngle,
      textColor: wcag.bestTextHex,
    };
    cursor += sweepAngle;
    return slice;
  });
}

/** 使用 Web Crypto 无偏 randomInt 按权重抽取一个色块 */
export function pickWeightedColorSlice(slices: readonly WheelColorSlice[]): WheelColorSlice {
  const totalWeight = slices.reduce((sum, s) => sum + Math.max(MIN_WEIGHT, Math.round(s.weight)), 0);
  let ticket = randomInt(totalWeight);
  for (const slice of slices) {
    const w = Math.max(MIN_WEIGHT, Math.round(slice.weight));
    if (ticket < w) return slice;
    ticket -= w;
  }
  return slices[slices.length - 1];
}

/** 连续抽取 count 次（支持放回/无放回） */
export function drawColorSequence(
  activeItems: readonly ColorSliceItem[],
  count: number,
  withoutReplacement: boolean
): { picks: SpinResultItem[]; leadSliceId: string | null } {
  if (activeItems.length === 0 || count <= 0) {
    return { picks: [], leadSliceId: null };
  }

  const pool = [...activeItems];
  const actualCount = withoutReplacement ? Math.min(count, pool.length) : count;
  const picks: SpinResultItem[] = [];

  for (let i = 0; i < actualCount; i++) {
    const currentSlices = buildColorSlices(pool);
    const chosen = pickWeightedColorSlice(currentSlices);
    const rgb = hexToRgb(chosen.hex);
    const hsl = rgbToHsl(rgb);
    picks.push({
      step: i + 1,
      sliceId: chosen.id,
      name: chosen.name,
      hex: chosen.hex,
      rgb: formatRgb(rgb),
      hsl: formatHsl(hsl),
      wcag: getWcagAnalysis(chosen.hex),
    });

    if (withoutReplacement) {
      const idx = pool.findIndex((item) => item.id === chosen.id);
      if (idx !== -1) pool.splice(idx, 1);
    }
  }

  return {
    picks,
    leadSliceId: picks.length > 0 ? picks[0].sliceId : null,
  };
}

/** 计算 12 点钟方向指针定格到目标扇区 20%–80% 安全区间的顺时针累积角度 */
export function computeLandingRotation(
  slice: WheelColorSlice,
  currentRotation: number
): number {
  const offset = (20 + randomInt(61)) / 100;
  const targetLocal = (slice.startAngle + slice.sweepAngle * offset) % 360;
  const desiredMod = (360 - targetLocal) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  const delta = (desiredMod - currentMod + 360) % 360;
  const extraTurns = 4 + randomInt(3);
  return currentRotation + extraTurns * 360 + delta;
}

/** 0° 为 12 点钟方向，顺时针转换到 SVG 笛卡尔坐标 */
export function wheelPolar(angleDeg: number, radius: number): string {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const x = WHEEL_CENTER + radius * Math.cos(rad);
  const y = WHEEL_CENTER + radius * Math.sin(rad);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}

export function buildWheelSlicePath(startAngle: number, sweepAngle: number): string {
  const largeArc = sweepAngle > 180 ? 1 : 0;
  const p1 = wheelPolar(startAngle, WHEEL_RADIUS);
  const p2 = wheelPolar(startAngle + sweepAngle, WHEEL_RADIUS);
  return `M${WHEEL_CENTER},${WHEEL_CENTER} L${p1} A${WHEEL_RADIUS},${WHEEL_RADIUS} 0 ${largeArc} 1 ${p2} Z`;
}
