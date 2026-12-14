import { randomInt } from '@/utils/random';

export type GradientType = 'linear' | 'radial' | 'conic';
export type GradientStyle = 'any' | 'pastel' | 'vibrant' | 'dark';

export interface GradientStop {
  id: string;
  hex: string;
  position: number;
  locked: boolean;
}

export interface GradientConfig {
  type: GradientType;
  angle: number;
  stops: GradientStop[];
}

export interface GradientIdea extends GradientConfig {
  id: string;
}

export const GRADIENT_TYPES: readonly GradientType[] = ['linear', 'radial', 'conic'];
export const GRADIENT_STYLES: readonly GradientStyle[] = ['any', 'pastel', 'vibrant', 'dark'];
export const STOP_COUNT_OPTIONS = [2, 3, 4] as const;
export const ANGLE_PRESETS = [0, 45, 90, 135, 180, 270] as const;
export const INSPIRATION_COUNT = 6;
export const PNG_WIDTH = 1600;
export const PNG_HEIGHT = 900;

interface StyleRange {
  satMin: number;
  satMax: number;
  lightMin: number;
  lightMax: number;
}

const STYLE_RANGES: Record<GradientStyle, StyleRange> = {
  any: { satMin: 48, satMax: 94, lightMin: 30, lightMax: 76 },
  pastel: { satMin: 48, satMax: 80, lightMin: 74, lightMax: 89 },
  vibrant: { satMin: 84, satMax: 100, lightMin: 46, lightMax: 61 },
  dark: { satMin: 36, satMax: 78, lightMin: 11, lightMax: 29 },
};

/** 确定性首屏默认值，避免 SSR 与水合闪烁 */
export const INITIAL_GRADIENT: GradientConfig = {
  type: 'linear',
  angle: 135,
  stops: [
    { id: 'stop-0', hex: '#4F46E5', position: 0, locked: false },
    { id: 'stop-1', hex: '#06B6D4', position: 100, locked: false },
  ],
};

export const INITIAL_IDEAS: readonly GradientIdea[] = [
  {
    id: 'idea-0',
    type: 'linear',
    angle: 135,
    stops: [
      { id: 'i0-0', hex: '#6366F1', position: 0, locked: false },
      { id: 'i0-1', hex: '#EC4899', position: 100, locked: false },
    ],
  },
  {
    id: 'idea-1',
    type: 'linear',
    angle: 45,
    stops: [
      { id: 'i1-0', hex: '#0EA5E9', position: 0, locked: false },
      { id: 'i1-1', hex: '#10B981', position: 100, locked: false },
    ],
  },
  {
    id: 'idea-2',
    type: 'linear',
    angle: 120,
    stops: [
      { id: 'i2-0', hex: '#F97316', position: 0, locked: false },
      { id: 'i2-1', hex: '#E11D48', position: 100, locked: false },
    ],
  },
  {
    id: 'idea-3',
    type: 'radial',
    angle: 90,
    stops: [
      { id: 'i3-0', hex: '#8B5CF6', position: 0, locked: false },
      { id: 'i3-1', hex: '#1E1B4B', position: 100, locked: false },
    ],
  },
  {
    id: 'idea-4',
    type: 'linear',
    angle: 160,
    stops: [
      { id: 'i4-0', hex: '#FDE68A', position: 0, locked: false },
      { id: 'i4-1', hex: '#F9A8D4', position: 100, locked: false },
    ],
  },
  {
    id: 'idea-5',
    type: 'conic',
    angle: 60,
    stops: [
      { id: 'i5-0', hex: '#14B8A6', position: 0, locked: false },
      { id: 'i5-1', hex: '#3B82F6', position: 50, locked: false },
      { id: 'i5-2', hex: '#A855F7', position: 100, locked: false },
    ],
  },
];

function randomRange(min: number, max: number): number {
  if (max <= min) return min;
  return min + randomInt(max - min + 1);
}

/** HSL (0-360, 0-100, 0-100) 转标准大写 #RRGGBB */
export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (channel: number) =>
    Math.round((channel + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function normalizeHex(raw: string): string {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return '#4F46E5';
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const safe = normalizeHex(hex).slice(1);
  return {
    r: parseInt(safe.slice(0, 2), 16),
    g: parseInt(safe.slice(2, 4), 16),
    b: parseInt(safe.slice(4, 6), 16),
  };
}

/** 依据相对亮度为色块标签返回高对比文字颜色 */
export function getContrastInk(hex: string): '#111827' | '#FFFFFF' {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (v: number) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.42 ? '#111827' : '#FFFFFF';
}

export function getEvenPositions(count: number): number[] {
  const safeCount = Math.max(2, Math.min(4, Math.round(count)));
  if (safeCount === 2) return [0, 100];
  if (safeCount === 3) return [0, 50, 100];
  return [0, 33, 67, 100];
}

export function randomAngle(): number {
  return randomInt(361);
}

export function clampAngle(angle: number): number {
  if (!Number.isFinite(angle)) return 135;
  return Math.max(0, Math.min(360, Math.round(angle)));
}

/** 基于 CSPRNG（randomInt）生成和谐多色标，并保留已锁定色标 */
export function generateGradientStops(
  count: number,
  style: GradientStyle,
  previousStops: readonly GradientStop[] = [],
  idPrefix = 'stop'
): GradientStop[] {
  const safeCount = Math.max(2, Math.min(4, Math.round(count)));
  const positions = getEvenPositions(safeCount);
  const range = STYLE_RANGES[style];

  const baseHue = randomInt(360);
  const direction = randomInt(2) === 0 ? 1 : -1;
  const stepSpread = randomRange(32, 92);

  return positions.map((position, index) => {
    const prev = previousStops[index];
    if (prev?.locked) {
      return {
        ...prev,
        id: `${idPrefix}-${index}`,
        position,
      };
    }

    const jitter = randomRange(-14, 14);
    const hue = (baseHue + direction * index * stepSpread + jitter + 360) % 360;
    const sat = randomRange(range.satMin, range.satMax);
    const light = randomRange(range.lightMin, range.lightMax);

    return {
      id: `${idPrefix}-${index}`,
      hex: hslToHex(hue, sat, light),
      position,
      locked: false,
    };
  });
}

export function resizeStops(
  previousStops: readonly GradientStop[],
  nextCount: number,
  style: GradientStyle
): GradientStop[] {
  const safeCount = Math.max(2, Math.min(4, Math.round(nextCount)));
  const positions = getEvenPositions(safeCount);
  const generated = generateGradientStops(safeCount, style, previousStops);

  return positions.map((position, index) => {
    const existing = previousStops[index];
    if (existing) {
      return {
        ...existing,
        id: `stop-${index}`,
        position,
      };
    }
    return {
      ...generated[index],
      id: `stop-${index}`,
      position,
    };
  });
}

export function generateInspirationIdeas(
  type: GradientType,
  stopCount: number,
  style: GradientStyle
): GradientIdea[] {
  return Array.from({ length: INSPIRATION_COUNT }, (_, idx) => ({
    id: `idea-${idx}-${randomInt(1_000_000)}`,
    type,
    angle: randomAngle(),
    stops: generateGradientStops(stopCount, style, [], `idea-${idx}`),
  }));
}

export function buildGradientValue(
  type: GradientType,
  angle: number,
  stops: readonly GradientStop[]
): string {
  const safeStops = stops.length >= 2 ? stops : INITIAL_GRADIENT.stops;
  const stopList = safeStops.map((s) => `${s.hex} ${s.position}%`).join(', ');
  const safeAngle = clampAngle(angle);

  if (type === 'radial') {
    return `radial-gradient(circle at center, ${stopList})`;
  }
  if (type === 'conic') {
    return `conic-gradient(from ${safeAngle}deg at 50% 50%, ${stopList})`;
  }
  return `linear-gradient(${safeAngle}deg, ${stopList})`;
}

export function buildCssCode(
  type: GradientType,
  angle: number,
  stops: readonly GradientStop[]
): string {
  const fallback = stops[0]?.hex ?? '#4F46E5';
  const gradientValue = buildGradientValue(type, angle, stops);
  return `background: ${fallback};\nbackground: ${gradientValue};`;
}

/** 在本地 HTMLCanvasElement 上准确还原 CSS linear / radial / conic 渐变 */
export function drawGradientOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  type: GradientType,
  angle: number,
  stops: readonly GradientStop[]
): void {
  const safeStops = stops.length >= 2 ? stops : INITIAL_GRADIENT.stops;
  const safeAngle = clampAngle(angle);
  const cx = width / 2;
  const cy = height / 2;

  if (type === 'linear') {
    // CSS linear-gradient: 0deg 向上、90deg 向右，梯度线长度 = |w*sin(a)| + |h*cos(a)|
    const rad = (safeAngle * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = -Math.cos(rad);
    const halfLength = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;

    const grad = ctx.createLinearGradient(
      cx - dx * halfLength,
      cy - dy * halfLength,
      cx + dx * halfLength,
      cy + dy * halfLength
    );
    safeStops.forEach((s) => grad.addColorStop(s.position / 100, s.hex));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (type === 'radial') {
    const radius = Math.hypot(cx, cy);
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    safeStops.forEach((s) => grad.addColorStop(s.position / 100, s.hex));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  // Conic gradient: CSS 0deg 在正上方，Canvas createConicGradient 0rad 在正右方
  const conicFn = (
    ctx as CanvasRenderingContext2D & {
      createConicGradient?: (startAngle: number, x: number, y: number) => CanvasGradient;
    }
  ).createConicGradient;
  if (typeof conicFn === 'function') {
    const startRad = ((safeAngle - 90) * Math.PI) / 180;
    const grad = conicFn.call(ctx, startRad, cx, cy);
    safeStops.forEach((s) => grad.addColorStop(s.position / 100, s.hex));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  // 兜底：不支持 createConicGradient 的极旧环境退回线性绘制
  const fallbackGrad = ctx.createLinearGradient(0, 0, width, height);
  safeStops.forEach((s) => fallbackGrad.addColorStop(s.position / 100, s.hex));
  ctx.fillStyle = fallbackGrad;
  ctx.fillRect(0, 0, width, height);
}

export function exportGradientPng(
  type: GradientType,
  angle: number,
  stops: readonly GradientStop[],
  width = PNG_WIDTH,
  height = PNG_HEIGHT
): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve(false);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve(false);
      return;
    }

    drawGradientOnCanvas(ctx, width, height, type, angle, stops);

    const hexTag = stops
      .map((s) => s.hex.replace('#', '').toLowerCase())
      .join('-');
    const fileName = `gradient-${type}-${clampAngle(angle)}deg-${hexTag}.png`;

    const triggerDownload = (url: string, revoke: boolean) => {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revoke) URL.revokeObjectURL(url);
      resolve(true);
    };

    const toBlobFn = (
      canvas as HTMLCanvasElement & {
        toBlob?: (callback: BlobCallback, type?: string, quality?: number) => void;
      }
    ).toBlob;
    if (typeof toBlobFn === 'function') {
      toBlobFn.call(
        canvas,
        (blob) => {
          if (!blob) {
            resolve(false);
            return;
          }
          const url = URL.createObjectURL(blob);
          triggerDownload(url, true);
        },
        'image/png'
      );
    } else {
      triggerDownload(canvas.toDataURL('image/png'), false);
    }
  });
}
