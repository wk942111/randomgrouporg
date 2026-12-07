import type { WheelOption } from '../spin-the-wheel/wheelUtils';

/** 数字转盘：范围、排除输入的解析与标签布局（纯逻辑） */

export const MIN_NUMBERS = 2;
export const MAX_NUMBERS = 200;
/** 最小值、最大值允许的绝对值上限 */
export const NUMBER_LIMIT = 9999;

export const STEPS = [1, 2, 5, 10] as const;
export type Step = (typeof STEPS)[number];

export type RangeError = 'invalid' | 'order' | 'tooMany' | 'tooFew';

export interface NumberRange {
  error: RangeError | null;
  /** 转盘上的全部数字；有错误时为空 */
  numbers: number[];
  /** 排除之后的数字个数（超出上限时用于提示） */
  count: number;
  /** 范围内被排除的数字个数 */
  excludedCount: number;
}

/** 解析整数输入，无效时返回 null */
export function parseInteger(text: string): number | null {
  const trimmed = text.trim();
  if (!/^[+-]?\d+$/.test(trimmed)) return null;
  // 加 0 把 -0 变成 0
  const value = Number(trimmed) + 0;
  return Math.abs(value) <= NUMBER_LIMIT ? value : null;
}

/**
 * 解析要排除的数字，返回闭区间列表。
 * 逗号、空格、换行、顿号等都可作分隔符，支持 10-15 这样的区间，兼容全角和阿拉伯数字。
 */
export function parseExcluded(text: string): [number, number][] {
  const normalized = text
    .normalize('NFKC')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[‐-―−~〜]/g, '-');
  // “3 -5” 视为 3 和 -5；“3-5”“3 - 5” 视为区间
  const matches = normalized.matchAll(/(-?\d+)(?:(?:-|\s+-\s+)(-?\d+))?/g);
  return Array.from(matches, (match): [number, number] => {
    const first = Number(match[1]);
    const second = match[2] === undefined ? first : Number(match[2]);
    return [Math.min(first, second), Math.max(first, second)];
  });
}

export function buildRange(minText: string, maxText: string, step: number, excludeText: string): NumberRange {
  const min = parseInteger(minText);
  const max = parseInteger(maxText);
  const failed = (error: RangeError, count = 0, excludedCount = 0): NumberRange => ({
    error,
    numbers: [],
    count,
    excludedCount,
  });
  if (min === null || max === null) return failed('invalid');
  if (min >= max) return failed('order');

  const excluded = parseExcluded(excludeText);
  const numbers: number[] = [];
  let excludedCount = 0;
  for (let value = min; value <= max; value += step) {
    if (excluded.some(([from, to]) => value >= from && value <= to)) excludedCount += 1;
    else numbers.push(value);
  }
  if (numbers.length > MAX_NUMBERS) return failed('tooMany', numbers.length, excludedCount);
  if (numbers.length < MIN_NUMBERS) return failed('tooFew', numbers.length, excludedCount);
  return { error: null, numbers, count: numbers.length, excludedCount };
}

/** 转为 wheelUtils 的选项；index 取原始序号，移除其他数字后颜色基本不变 */
export function toWheelOptions(numbers: readonly number[]): WheelOption[] {
  return numbers.map((value, index) => ({ label: String(value), weight: 1, index }));
}

/** 标签外缘半径（给指针留出位置），与中央圆盘外的最小半径 */
export const LABEL_OUTER = 86;
const LABEL_INNER = 24;
const MAX_FONT_SIZE = 20;
/** 低于这个字号就改为隔几个显示 */
const MIN_FONT_SIZE = 4.5;
const DENSE_FONT_SIZE = 5.4;
/** 数字没有上下伸部，行高可以小于 1 */
const DIGIT_HEIGHT = 0.95;
/** 粗体数字的宽度（em） */
export const DIGIT_WIDTH = 0.62;

export interface LabelPlan {
  fontSize: number;
  /** 每隔几个扇区显示一个标签；1 表示全部显示 */
  stride: number;
}

/** 按扇区数量和最长数字的位数决定字号与显示间隔 */
export function planLabels(count: number, maxLength: number): LabelPlan {
  const fitByWidth = (LABEL_OUTER - LABEL_INNER) / (maxLength * DIGIT_WIDTH);
  const limit = Math.min(MAX_FONT_SIZE, fitByWidth);
  /** 标签内端处的扇区宽度刚好等于文字高度时的字号 */
  const fitFontSize = (stride: number) => {
    const size = (360 / count) * stride;
    if (size >= 180) return limit;
    const chord = 2 * Math.tan((size * Math.PI) / 360);
    return Math.min(limit, (chord * LABEL_OUTER) / (DIGIT_HEIGHT + chord * maxLength * DIGIT_WIDTH));
  };

  let stride = 1;
  while (fitFontSize(stride) < MIN_FONT_SIZE && stride < count) stride += 1;
  const fontSize = stride === 1 ? fitFontSize(1) : Math.min(DENSE_FONT_SIZE, fitFontSize(stride));
  return { fontSize: Number(fontSize.toFixed(2)), stride };
}
