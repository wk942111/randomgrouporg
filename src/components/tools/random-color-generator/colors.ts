import { randomInt } from '@/utils/random';

/** 颜色风格：在 HSL 空间按不同范围随机 */
export const COLOR_STYLES = ['any', 'pastel', 'vivid', 'dark', 'light', 'grayscale'] as const;
export type ColorStyle = (typeof COLOR_STYLES)[number];

/** 大致色相名（文案键在 ui.colorNames 下） */
export type HueName =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'brown'
  | 'gray'
  | 'black'
  | 'white';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

type Range = readonly [number, number];

/** 各风格的 HSL 范围（含两端），色相统一 0–359 */
const STYLE_RANGES: Record<ColorStyle, { s: Range; l: Range }> = {
  any: { s: [0, 100], l: [6, 94] },
  pastel: { s: [55, 95], l: [76, 88] },
  vivid: { s: [80, 100], l: [45, 58] },
  dark: { s: [30, 90], l: [12, 30] },
  light: { s: [15, 70], l: [86, 96] },
  grayscale: { s: [0, 0], l: [4, 96] },
};

/** 返回 [min, max] 的随机整数 */
function randomBetween([min, max]: Range): number {
  return min + randomInt(max - min + 1);
}

/** HSL（h 0–360，s/l 0–100）转 RGB（0–255） */
export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
}

/** RGB 转 HSL（取整），用于展示，保证与 HEX 一致 */
export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hexToRgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/** 按风格生成一个随机颜色，返回大写 HEX */
export function randomColor(style: ColorStyle): string {
  const range = STYLE_RANGES[style];
  const hsl: Hsl = {
    h: style === 'grayscale' ? 0 : randomInt(360),
    s: randomBetween(range.s),
    l: randomBetween(range.l),
  };
  return rgbToHex(hslToRgb(hsl));
}

export function formatRgb({ r, g, b }: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl({ h, s, l }: Hsl): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/** WCAG 相对亮度 */
function relativeLuminance({ r, g, b }: Rgb): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** 根据对比度选择色卡上的文字颜色：白字对比度更高时返回 true */
export function prefersWhiteText(rgb: Rgb): boolean {
  const luminance = relativeLuminance(rgb);
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  return contrastWithWhite > contrastWithBlack;
}

/** 根据 HSL 估计大致色相名 */
export function hueName({ h, s, l }: Hsl): HueName {
  if (l <= 10) return 'black';
  if (l >= 95) return 'white';
  if (s < 12 || (s < 20 && (l < 20 || l > 85))) {
    if (l < 18) return 'black';
    if (l > 88) return 'white';
    return 'gray';
  }
  if (h < 15 || h >= 340) {
    return l >= 72 ? 'pink' : 'red';
  }
  if (h < 45) {
    if (l >= 85) return h < 30 ? 'pink' : 'yellow';
    if (l < 42 || (s < 45 && l < 60)) return 'brown';
    return 'orange';
  }
  if (h < 70) {
    if (l < 30) return 'brown';
    return 'yellow';
  }
  if (h < 165) return 'green';
  if (h < 195) return 'cyan';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';
  if (h < 320 && l < 45) return 'purple';
  return 'pink';
}
