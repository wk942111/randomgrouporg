import { parseLines, randomInt } from '@/utils/random';

/** 自定义转盘：选项解析、扇区与文字布局（纯逻辑） */

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 100;

/** 转盘中心与半径（SVG viewBox 为 0 0 200 200） */
export const CENTER = 100;
export const RADIUS = 96;
/** 中央按钮半径 */
export const HUB_RADIUS = 17;

/** 文字外缘半径（给指针留出位置）与内缘最小半径 */
const LABEL_OUTER = 88;
const LABEL_INNER = HUB_RADIUS + 5;
const MAX_FONT_SIZE = 15;
/** 能放下更大字号时，宁可截断也不再缩小到这个字号以下 */
const MIN_FONT_SIZE = 5.5;
const LINE_HEIGHT = 1.15;

/** 扇区配色，文字与底色对比度均不低于 4.5:1 */
export const PALETTE = [
  { fill: 'fill-primary-600', text: 'fill-white', banner: 'bg-primary-600 text-white' },
  { fill: 'fill-amber-400', text: 'fill-neutral-900', banner: 'bg-amber-400 text-neutral-900' },
  { fill: 'fill-red-600', text: 'fill-white', banner: 'bg-red-600 text-white' },
  { fill: 'fill-accent-700', text: 'fill-white', banner: 'bg-accent-700 text-white' },
  { fill: 'fill-purple-600', text: 'fill-white', banner: 'bg-purple-600 text-white' },
  { fill: 'fill-orange-400', text: 'fill-neutral-900', banner: 'bg-orange-400 text-neutral-900' },
  { fill: 'fill-cyan-700', text: 'fill-white', banner: 'bg-cyan-700 text-white' },
  { fill: 'fill-pink-700', text: 'fill-white', banner: 'bg-pink-700 text-white' },
] as const;

export interface WheelOption {
  label: string;
  /** 该选项在列表中出现的行数 */
  weight: number;
  /** 去重后的序号，用于让颜色在移除其他选项后尽量保持不变 */
  index: number;
}

export interface WheelSlice extends WheelOption {
  /** 起始角度与大小（度），从 3 点钟方向（指针处）顺时针计算 */
  start: number;
  size: number;
  /** PALETTE 下标 */
  color: number;
}

/** 解析选项：重复行合并为一个选项，行数即权重 */
export function parseOptions(text: string): { lineCount: number; options: WheelOption[] } {
  const lines = parseLines(text);
  const byLabel = new Map<string, WheelOption>();
  lines.slice(0, MAX_OPTIONS).forEach((label) => {
    const existing = byLabel.get(label);
    if (existing) existing.weight += 1;
    else byLabel.set(label, { label, weight: 1, index: byLabel.size });
  });
  return { lineCount: lines.length, options: Array.from(byLabel.values()) };
}

/** 按权重划分扇区，并保证相邻扇区（含首尾）颜色不同 */
export function buildSlices(options: readonly WheelOption[]): WheelSlice[] {
  const total = options.reduce((sum, option) => sum + option.weight, 0);
  const slices: WheelSlice[] = [];
  let used = 0;
  options.forEach((option, position) => {
    const previous = slices[position - 1]?.color;
    const first = position > 0 && position === options.length - 1 ? slices[0].color : undefined;
    let color = option.index % PALETTE.length;
    while (color === previous || color === first) color = (color + 3) % PALETTE.length;
    slices.push({
      ...option,
      start: (used / total) * 360,
      size: (option.weight / total) * 360,
      color,
    });
    used += option.weight;
  });
  return slices;
}

/** 按权重随机选出一个扇区 */
export function pickSlice(slices: readonly WheelSlice[]): WheelSlice {
  const total = slices.reduce((sum, slice) => sum + slice.weight, 0);
  let ticket = randomInt(total);
  for (const slice of slices) {
    if (ticket < slice.weight) return slice;
    ticket -= slice.weight;
  }
  return slices[slices.length - 1];
}

/**
 * 让指针停在该扇区内部所需的转盘角度（0–360）。
 * 落点取扇区宽度的 20%–80%，避开边界线。
 * 指针固定在 3 点钟方向：转盘顺时针转 R 度后，指针指向转盘本地角度 (-R mod 360)。
 */
export function landingRotation(slice: WheelSlice): number {
  const offset = (20 + randomInt(61)) / 100;
  return (360 - ((slice.start + slice.size * offset) % 360)) % 360;
}

function polar(angle: number, r: number): string {
  const rad = (angle * Math.PI) / 180;
  return `${(CENTER + r * Math.cos(rad)).toFixed(2)},${(CENTER + r * Math.sin(rad)).toFixed(2)}`;
}

/** 扇区路径；整圆无法用一段圆弧表示，由调用方改画 circle */
export function slicePath({ start, size }: WheelSlice): string {
  const largeArc = size > 180 ? 1 : 0;
  return `M${CENTER},${CENTER} L${polar(start, RADIUS)} A${RADIUS},${RADIUS} 0 ${largeArc} 1 ${polar(start + size, RADIUS)} Z`;
}

let segmenter: Intl.Segmenter | null | undefined;

/** 按字素（用户看到的一个字）拆分，最多取 limit 个；不支持 Intl.Segmenter 时按码点拆分 */
export function splitGraphemes(text: string, limit: number): string[] {
  if (segmenter === undefined) {
    segmenter =
      typeof Intl !== 'undefined' && 'Segmenter' in Intl
        ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
        : null;
  }
  const result: string[] = [];
  if (segmenter) {
    const iterator = segmenter.segment(text)[Symbol.iterator]();
    for (let next = iterator.next(); !next.done && result.length < limit; next = iterator.next()) {
      result.push(next.value.segment);
    }
    return result;
  }
  return Array.from(text).slice(0, limit);
}

/** 估算一个字素的宽度（单位 em，粗体） */
function graphemeWidth(grapheme: string): number {
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(grapheme) && !/^[\d#*]/.test(grapheme)) return 1.3;
  if (/[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(grapheme)) return 1.02;
  if (/[\u{20000}-\u{3FFFF}]/u.test(grapheme)) return 1.02;
  // 泰语 sara am 与前一个辅音同属一个字素，但占两格宽度
  if (grapheme.includes('\u0E33')) return 1.15;
  if (/^[iljtfrI.,:;'|!()[\] -]/.test(grapheme)) return 0.4;
  if (/^[mwMW@%]/.test(grapheme)) return 0.95;
  if (/^\p{Lu}/u.test(grapheme)) return 0.74;
  return 0.62;
}

const ELLIPSIS = '…';
const ELLIPSIS_WIDTH = 0.9;
/** 参与布局的最大字素数：最小字号下也放不下更多 */
const MAX_LABEL_GRAPHEMES = 60;

export interface LabelLayout {
  text: string;
  fontSize: number;
  /** 文字中心的横坐标（旋转前，水平向右） */
  x: number;
  /** 旋转角度（度） */
  angle: number;
  isRtl: boolean;
}

/** 扇区文字：沿半径方向排列、靠外缘对齐；先缩小字号，仍放不下时按字素截断 */
export function labelLayout(slice: WheelSlice): LabelLayout {
  const halfTan = slice.size >= 180 ? Infinity : Math.tan((slice.size * Math.PI) / 360);
  /** 指定字号下，扇区足够宽的最小半径 */
  const innerRadius = (fontSize: number) =>
    Math.max(LABEL_INNER, (fontSize * LINE_HEIGHT) / (2 * halfTan));
  const available = (fontSize: number) => LABEL_OUTER - innerRadius(fontSize);

  // 扇区越窄字号越小：保证约 60% 半径处仍能放下一行文字
  const maxFontSize = Math.min(MAX_FONT_SIZE, (2 * 0.6 * RADIUS * halfTan) / LINE_HEIGHT);
  const minFontSize = Math.min(maxFontSize * 0.85, MIN_FONT_SIZE);

  const graphemes = splitGraphemes(slice.label, MAX_LABEL_GRAPHEMES + 1);
  const widths = graphemes.map(graphemeWidth);
  const isTooLong = graphemes.length > MAX_LABEL_GRAPHEMES;
  const fullWidth = widths.reduce((sum, width) => sum + width, 0);

  let fontSize = maxFontSize;
  while (fontSize > minFontSize && fullWidth * fontSize > available(fontSize)) {
    fontSize = Math.max(minFontSize, fontSize * 0.95);
  }

  let text = slice.label;
  let width = fullWidth;
  if (isTooLong || fullWidth * fontSize > available(fontSize)) {
    const limit = available(fontSize) / fontSize - ELLIPSIS_WIDTH;
    let kept = 0;
    width = 0;
    while (kept < graphemes.length && width + widths[kept] <= limit) {
      width += widths[kept];
      kept += 1;
    }
    text = `${graphemes.slice(0, kept).join('').trimEnd()}${ELLIPSIS}`;
    width += ELLIPSIS_WIDTH;
  }

  return {
    text,
    fontSize: Number(fontSize.toFixed(2)),
    x: Number((CENTER + LABEL_OUTER - (width * fontSize) / 2).toFixed(2)),
    angle: Number((slice.start + slice.size / 2).toFixed(2)),
    // 第一个字母是希伯来文或阿拉伯文时按从右到左排版
    isRtl: /^[^\p{L}]*[֐-ࣿיִ-﷿ﹰ-ﻼ]/u.test(slice.label),
  };
}
