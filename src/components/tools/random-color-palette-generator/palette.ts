import { randomInt } from '@/utils/random';

/** 色彩和谐算法模式 */
export const HARMONY_MODES = [
  'random',
  'analogous',
  'complementary',
  'splitComplementary',
  'triadic',
  'monochromatic',
] as const;

export type HarmonyMode = (typeof HARMONY_MODES)[number];

/** 配色情绪 / 色调约束 */
export const PALETTE_MOODS = ['any', 'pastel', 'vibrant', 'dark', 'earthy'] as const;
export type PaletteMood = (typeof PALETTE_MOODS)[number];

/** 支持的色块数量（3–6 色，默认 5 色） */
export const PALETTE_SIZES = [3, 4, 5, 6] as const;
export type PaletteSize = (typeof PALETTE_SIZES)[number];

export const DEFAULT_PALETTE_SIZE: PaletteSize = 5;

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

export type WcagGrade = 'aaa' | 'aa' | 'aaLarge' | 'fail';

export interface ContrastCheck {
  ratio: number;
  grade: WcagGrade;
}

export interface SwatchContrast {
  onWhite: ContrastCheck;
  onDark: ContrastCheck;
  bestText: 'white' | 'dark';
  bestRatio: number;
  bestGrade: WcagGrade;
}

export interface PaletteSwatch {
  id: number;
  hex: string;
  locked: boolean;
}

/** WCAG 2.1 参考前景色：纯白 #FFFFFF 与深色文本 #111827 */
export const WHITE_RGB: Rgb = { r: 255, g: 255, b: 255 };
export const DARK_RGB: Rgb = { r: 17, g: 24, b: 39 };
export const WHITE_HEX = '#FFFFFF';
export const DARK_HEX = '#111827';

type Range = readonly [number, number];

interface MoodSpec {
  s: Range;
  l: Range;
  /** 仅在无锁定锚点时为自然大地色系偏好温暖低饱和色相区 */
  preferredHueBands?: readonly Range[];
}

const MOOD_SPECS: Record<PaletteMood, MoodSpec> = {
  any: { s: [38, 86], l: [22, 82] },
  pastel: { s: [48, 82], l: [74, 90] },
  vibrant: { s: [76, 98], l: [42, 60] },
  dark: { s: [24, 72], l: [11, 32] },
  earthy: {
    s: [20, 52],
    l: [24, 74],
    preferredHueBands: [
      [12, 48], // terracotta, ochre, warm brown
      [68, 152], // olive, moss, sage green
      [192, 224], // muted slate & mineral blue
    ],
  },
};

/** 规范化色相到 [0, 360) */
export function normalizeHue(h: number): number {
  const mod = h % 360;
  return mod < 0 ? mod + 360 : mod;
}

/** 夹紧数值到 [min, max] */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** 返回 [min, max] 含两端的加密随机整数 */
function randomBetween([min, max]: Range): number {
  if (max <= min) return min;
  return min + randomInt(max - min + 1);
}

/** HSL（h: 0–360，s/l: 0–100）转 RGB（0–255） */
export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hue = normalizeHue(h);
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;

  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) =>
    light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  return {
    r: Math.round(clamp(f(0), 0, 1) * 255),
    g: Math.round(clamp(f(8), 0, 1) * 255),
    b: Math.round(clamp(f(4), 0, 1) * 255),
  };
}

/** RGB（0–255）转整数 HSL（h: 0–359, s/l: 0–100） */
export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) {
      h = ((gn - bn) / delta) % 6;
    } else if (max === gn) {
      h = (bn - rn) / delta + 2;
    } else {
      h = (rn - gn) / delta + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/** 大写 #RRGGBB 转 RGB */
export function hexToRgb(hex: string): Rgb {
  const clean = hex.trim().replace(/^#/, '');
  const normalized =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const value = Number.parseInt(normalized, 16);
  if (Number.isNaN(value)) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

/** RGB 转大写 #RRGGBB */
export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b]
    .map((part) => clamp(Math.round(part), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

export function formatRgb({ r, g, b }: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl({ h, s, l }: Hsl): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/**
 * W3C WCAG 2.1 sRGB 相对亮度公式：
 * C_lin = C_sRGB <= 0.04045 ? C_sRGB / 12.92 : ((C_sRGB + 0.055) / 1.055)^2.4
 * L = 0.2126 * R_lin + 0.7152 * G_lin + 0.0722 * B_lin
 */
export function relativeLuminance({ r, g, b }: Rgb): number {
  const linearize = (channel: number): number => {
    const c = clamp(channel, 0, 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * W3C WCAG 2.1 对比度公式：(L1 + 0.05) / (L2 + 0.05)，范围 [1.0, 21.0]
 */
export function contrastRatio(rgbA: Rgb, rgbB: Rgb): number {
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/** 按 WCAG 2.1 阈值评定对比度等级 */
export function getWcagGrade(ratio: number): WcagGrade {
  if (ratio >= 7.0) return 'aaa';
  if (ratio >= 4.5) return 'aa';
  if (ratio >= 3.0) return 'aaLarge';
  return 'fail';
}

/** 计算给定颜色对纯白 #FFFFFF 与深色 #111827 文字的完整 WCAG 2.1 对比度信息 */
export function analyzeContrast(hex: string): SwatchContrast {
  const rgb = hexToRgb(hex);
  const whiteRatio = contrastRatio(rgb, WHITE_RGB);
  const darkRatio = contrastRatio(rgb, DARK_RGB);

  const onWhite: ContrastCheck = {
    ratio: whiteRatio,
    grade: getWcagGrade(whiteRatio),
  };
  const onDark: ContrastCheck = {
    ratio: darkRatio,
    grade: getWcagGrade(darkRatio),
  };

  const bestText: 'white' | 'dark' = whiteRatio >= darkRatio ? 'white' : 'dark';
  const best = bestText === 'white' ? onWhite : onDark;

  return {
    onWhite,
    onDark,
    bestText,
    bestRatio: best.ratio,
    bestGrade: best.grade,
  };
}

/** 格式化对比度显示，如 7.4:1 */
export function formatContrastRatio(ratio: number): string {
  return `${ratio.toFixed(1)}:1`;
}

/** 在指定情绪范围内按色块总数生成等距明度阶梯（带轻微自然扰动） */
function buildLightnessRamp(count: number, [minL, maxL]: Range, jitter = 3): number[] {
  if (count <= 1) return [Math.round((minL + maxL) / 2)];
  const step = (maxL - minL) / (count - 1);
  return Array.from({ length: count }, (_, index) => {
    const base = minL + step * index;
    const offset = jitter > 0 ? randomInt(jitter * 2 + 1) - jitter : 0;
    return Math.round(clamp(base + offset, minL, maxL));
  });
}

/** 根据情绪选取基础色相 */
function pickBaseHue(mood: PaletteMood): number {
  const bands = MOOD_SPECS[mood].preferredHueBands;
  if (bands && bands.length > 0) {
    const band = bands[randomInt(bands.length)];
    return normalizeHue(randomBetween(band));
  }
  return randomInt(360);
}

/**
 * 为每种色彩和谐算法计算 count 个候选 HSL 颜色。
 * 所有角度偏移严格遵守经典色轮几何：
 * - analogous: ±30° 范围内均匀分布
 * - complementary: 0° / 180°
 * - splitComplementary: 0° / 150° / 210°
 * - triadic: 0° / 120° / 240°
 * - monochromatic: 0° 同色相，明度与饱和度阶梯变化
 * - random: 黄金角/多色相均衡分布 + 合理明暗层次
 */
function buildHarmonyHsls(
  count: number,
  harmony: HarmonyMode,
  mood: PaletteMood,
  baseHue: number
): Hsl[] {
  const spec = MOOD_SPECS[mood];
  const [minS, maxS] = spec.s;
  const [minL, maxL] = spec.l;
  const midL = Math.round((minL + maxL) / 2);

  if (harmony === 'monochromatic') {
    // 严格保持单一色相，明度由浅到深拉开层次，中段饱和度略高
    const ramp = buildLightnessRamp(count, [minL, maxL], 2);
    const reverse = randomInt(2) === 1;
    const lightnesses = reverse ? [...ramp].reverse() : ramp;
    const baseSat = randomBetween([minS, maxS]);

    return lightnesses.map((l, idx) => {
      const progress = count > 1 ? idx / (count - 1) : 0.5;
      const satOffset = Math.round((0.5 - Math.abs(progress - 0.5)) * 16) - 6;
      return {
        h: normalizeHue(baseHue),
        s: clamp(baseSat + satOffset, minS, maxS),
        l,
      };
    });
  }

  if (harmony === 'analogous') {
    // 在 [-30°, +30°] 内按色块数等距展开，确保相邻色相和谐过渡
    const spread = 60;
    const ramp = buildLightnessRamp(count, [minL, maxL], 4);
    // 让最深或最浅的色块错落分布而不是单调线性
    const lPattern =
      count === 3
        ? [ramp[0], ramp[2], ramp[1]]
        : count === 4
          ? [ramp[0], ramp[2], ramp[3], ramp[1]]
          : count === 5
            ? [ramp[0], ramp[2], ramp[4], ramp[3], ramp[1]]
            : [ramp[0], ramp[2], ramp[4], ramp[5], ramp[3], ramp[1]];

    return Array.from({ length: count }, (_, idx) => {
      const offset = count > 1 ? -spread / 2 + (spread * idx) / (count - 1) : 0;
      const microJitter = randomInt(5) - 2; // ±2° 微调保持在 ±30° 几何带内
      return {
        h: normalizeHue(Math.round(baseHue + clamp(offset + microJitter, -30, 30))),
        s: randomBetween([minS, maxS]),
        l: lPattern[idx] ?? midL,
      };
    });
  }

  if (harmony === 'complementary') {
    // 主色 0° 与互补色 180° 交替或分组配比，含明暗变体适合 UI 主色/强调色/背景色
    const baseCount = Math.ceil(count / 2);
    const compCount = count - baseCount;
    const baseRamp = buildLightnessRamp(baseCount, [minL, maxL], 3);
    const compRamp = buildLightnessRamp(compCount, [minL, maxL], 3).reverse();

    const result: Hsl[] = [];
    for (let i = 0; i < baseCount; i++) {
      result.push({
        h: normalizeHue(baseHue),
        s: randomBetween([minS, maxS]),
        l: baseRamp[i],
      });
    }
    for (let i = 0; i < compCount; i++) {
      result.push({
        h: normalizeHue(baseHue + 180),
        s: randomBetween([minS, maxS]),
        l: compRamp[i],
      });
    }
    return result;
  }

  if (harmony === 'splitComplementary') {
    // 主色 0° + 分裂互补两翼 150° / 210°
    const anchors = [0, 150, 210];
    const ramp = buildLightnessRamp(count, [minL, maxL], 3);
    const anchorOrder: number[] =
      count === 3
        ? [0, 150, 210]
        : count === 4
          ? [0, 0, 150, 210]
          : count === 5
            ? [0, 0, 150, 210, 150]
            : [0, 0, 150, 150, 210, 210];

    return anchorOrder.map((angle, idx) => {
      const sameAnchorIdx = anchorOrder.slice(0, idx).filter((a) => a === angle).length;
      const baseL = ramp[idx] ?? midL;
      const adjustedL =
        sameAnchorIdx > 0
          ? clamp(baseL + (sameAnchorIdx % 2 === 1 ? 14 : -14), minL, maxL)
          : baseL;
      return {
        h: normalizeHue(baseHue + (anchors.includes(angle) ? angle : 0)),
        s: randomBetween([minS, maxS]),
        l: Math.round(adjustedL),
      };
    });
  }

  if (harmony === 'triadic') {
    // 三色组 0° / 120° / 240°
    const ramp = buildLightnessRamp(count, [minL, maxL], 3);
    const anchorOrder: number[] =
      count === 3
        ? [0, 120, 240]
        : count === 4
          ? [0, 0, 120, 240]
          : count === 5
            ? [0, 0, 120, 120, 240]
            : [0, 0, 120, 120, 240, 240];

    return anchorOrder.map((angle, idx) => ({
      h: normalizeHue(baseHue + angle),
      s: randomBetween([minS, maxS]),
      l: ramp[idx] ?? midL,
    }));
  }

  // 'random' — Balanced Random：使用黄金角（~137.5°）加自然偏移，保证色相分散且有明暗层次
  const stepAngle = 42 + randomInt(108); // 42°–149° 步进，兼具跨色相与视觉节奏
  const ramp = buildLightnessRamp(count, [minL, maxL], 5);
  return Array.from({ length: count }, (_, idx) => {
    const jitter = randomInt(25) - 12;
    return {
      h: normalizeHue(Math.round(baseHue + idx * stepAngle + jitter)),
      s: randomBetween([minS, maxS]),
      l: ramp[idx] ?? midL,
    };
  });
}

/**
 * 生成完整配色方案：
 * - 若已有锁定色块，保留锁定位置与色值，并以第一个锁定色块的色相作为和谐锚点重新计算其余色块；
 * - 若无锁定色块，则按所选情绪随机挑选基础色相并生成和谐配色；
 * - 自动避免生成完全重复的 HEX。
 */
export function generatePaletteHexes(
  count: PaletteSize,
  harmony: HarmonyMode,
  mood: PaletteMood,
  existing: readonly PaletteSwatch[] = []
): string[] {
  const lockedAnchors = existing.slice(0, count).filter((item) => item.locked);
  const baseHue =
    lockedAnchors.length > 0
      ? rgbToHsl(hexToRgb(lockedAnchors[0].hex)).h
      : pickBaseHue(mood);

  const candidates = buildHarmonyHsls(count, harmony, mood, baseHue);
  const used = new Set<string>(lockedAnchors.map((item) => item.hex.toUpperCase()));

  return Array.from({ length: count }, (_, idx) => {
    const prev = existing[idx];
    if (prev?.locked) {
      return prev.hex.toUpperCase();
    }

    let hsl = candidates[idx] ?? {
      h: normalizeHue(baseHue + idx * 60),
      s: randomBetween(MOOD_SPECS[mood].s),
      l: randomBetween(MOOD_SPECS[mood].l),
    };
    let hex = rgbToHex(hslToRgb(hsl));

    // 去重微调：若与锁定色或前序色重合，沿明度安全偏移
    let attempts = 0;
    while (used.has(hex) && attempts < 12) {
      attempts += 1;
      const [minL, maxL] = MOOD_SPECS[mood].l;
      const deltaL = attempts % 2 === 1 ? attempts * 6 : -attempts * 6;
      hsl = {
        ...hsl,
        l: clamp(hsl.l + deltaL, minL, maxL),
      };
      hex = rgbToHex(hslToRgb(hsl));
    }

    used.add(hex);
    return hex;
  });
}

/** 导出 CSS Variables 片段 */
export function formatCssVariables(hexes: readonly string[]): string {
  const lines = hexes.map((hex, index) => `  --color-${index + 1}: ${hex};`);
  return [':root {', ...lines, '}'].join('\n');
}

/** 导出 Tailwind 颜色配置片段 */
export function formatTailwindConfig(hexes: readonly string[]): string {
  const lines = hexes.map((hex, index) => `        ${index + 1}: '${hex}',`);
  return [
    '// tailwind.config.js',
    'module.exports = {',
    '  theme: {',
    '    extend: {',
    '      colors: {',
    '        palette: {',
    ...lines,
    '        },',
    '      },',
    '    },',
    '  },',
    '};',
  ].join('\n');
}

/** 导出结构化 JSON（含 HEX/RGB/HSL 与 WCAG 2.1 对比度） */
export function formatPaletteJson(
  hexes: readonly string[],
  harmony: HarmonyMode,
  mood: PaletteMood
): string {
  const payload = {
    harmony,
    mood,
    colors: hexes.map((hex, index) => {
      const rgb = hexToRgb(hex);
      const hsl = rgbToHsl(rgb);
      const contrast = analyzeContrast(hex);
      return {
        index: index + 1,
        hex,
        rgb: formatRgb(rgb),
        hsl: formatHsl(hsl),
        wcag: {
          onWhite: Number(contrast.onWhite.ratio.toFixed(2)),
          onWhiteGrade: contrast.onWhite.grade,
          onDark: Number(contrast.onDark.ratio.toFixed(2)),
          onDarkGrade: contrast.onDark.grade,
          recommendedText: contrast.bestText === 'white' ? WHITE_HEX : DARK_HEX,
        },
      };
    }),
  };
  return JSON.stringify(payload, null, 2);
}

/** 导出纯文本报告 */
export function formatPaletteTxt(
  hexes: readonly string[],
  harmonyLabel: string,
  moodLabel: string
): string {
  const header = `${harmonyLabel} | ${moodLabel}`;
  const rows = hexes.map((hex, index) => {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb);
    const contrast = analyzeContrast(hex);
    return `${index + 1}. ${hex} | ${formatRgb(rgb)} | ${formatHsl(hsl)} | WCAG White ${formatContrastRatio(
      contrast.onWhite.ratio
    )} | Dark ${formatContrastRatio(contrast.onDark.ratio)}`;
  });
  return [header, ...rows].join('\n');
}

/** 校验是否为合法 6 位 HEX */
export function isValidHex(value: string): boolean {
  return /^#[0-9A-F]{6}$/i.test(value.trim());
}
