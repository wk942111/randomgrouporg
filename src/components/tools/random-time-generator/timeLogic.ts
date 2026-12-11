import { randomInt, shuffle } from '@/utils/random';

export const SECONDS_PER_DAY = 86_400;
export const DEFAULT_COUNT = 5;
export const MAX_COUNT = 50;

export type TimeStepKey = '1' | '60' | '300' | '900' | '1800' | '3600';
export type TimeFormat = 'h24' | 'h12' | 'iso';
export type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';
export type TimePresetId = 'fullDay' | 'workHours' | 'morning' | 'evening' | 'overnight';

export type TimeError = 'invalidTime' | 'invalidCount' | 'noMatch' | 'notEnough';

export interface TimePreset {
  id: TimePresetId;
  start: string;
  end: string;
}

export interface ResolvedTimeRange {
  startSec: number;
  endSec: number;
  linearEnd: number;
  crossesMidnight: boolean;
  stepSeconds: number;
  firstSlot: number;
  lastSlot: number;
  available: number;
}

export interface RandomTimeItem {
  /** 当天自 00:00:00 起的秒数 [0, 86399] */
  seconds: number;
  /** 相对本次抽样起点的线性偏移秒数，跨午夜排序时按区间先后排列 */
  rangeOffset: number;
  period: TimePeriod;
}

export interface GenerateTimesOptions {
  start: string;
  end: string;
  step: TimeStepKey;
  count: number;
  unique: boolean;
}

export interface DailySlotMetric {
  stepKey: TimeStepKey;
  stepSeconds: number;
  slots: number;
  probabilityPercent: string;
}

export interface ClockConversionRow {
  seconds: number;
  h24: string;
  h12: string;
  iso: string;
  labelKey:
    | 'convMidnight'
    | 'convEarlyNight'
    | 'convMorningStart'
    | 'convWorkStart'
    | 'convNoon'
    | 'convEarlyAfternoon'
    | 'convWorkEnd'
    | 'convEveningStart'
    | 'convOvernightStart'
    | 'convEndOfDay';
  highlight?: boolean;
}

export const STEP_SECONDS: Record<TimeStepKey, number> = {
  '1': 1,
  '60': 60,
  '300': 300,
  '900': 900,
  '1800': 1800,
  '3600': 3600,
};

export const TIME_STEP_KEYS: readonly TimeStepKey[] = ['1', '60', '300', '900', '1800', '3600'];

export const TIME_PRESETS: readonly TimePreset[] = [
  { id: 'fullDay', start: '00:00', end: '23:59' },
  { id: 'workHours', start: '09:00', end: '17:00' },
  { id: 'morning', start: '06:00', end: '12:00' },
  { id: 'evening', start: '18:00', end: '23:00' },
  { id: 'overnight', start: '22:00', end: '06:00' },
];

/**
 * 解析 HH:MM 或 HH:MM:SS 文本为自午夜起的秒数。
 * 当作为结束时间传入且格式为 HH:MM 的 23:59 时，按全天最末一秒 23:59:59 (86399) 处理，
 * 以便 00:00–23:59 在精确到秒步长下完整覆盖 86,400 个时间槽。
 */
export function parseTimeInput(value: string, options?: { isEnd?: boolean }): number | null {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const hasSeconds = match[3] !== undefined;
  const seconds = hasSeconds ? Number(match[3]) : 0;

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    !Number.isInteger(seconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    return null;
  }

  if (options?.isEnd && !hasSeconds && hours === 23 && minutes === 59) {
    return SECONDS_PER_DAY - 1;
  }

  return hours * 3600 + minutes * 60 + seconds;
}

/** 计算给定起止时间与步长下的所有合法离散时间槽元数据，支持跨午夜区间 */
export function resolveTimeRange(
  start: string,
  end: string,
  step: TimeStepKey
): ResolvedTimeRange | null {
  const startSec = parseTimeInput(start);
  const endSec = parseTimeInput(end, { isEnd: true });
  const stepSeconds = STEP_SECONDS[step];
  if (startSec === null || endSec === null || !stepSeconds) return null;

  const crossesMidnight = startSec > endSec;
  const linearEnd = crossesMidnight ? endSec + SECONDS_PER_DAY : endSec;
  const firstSlot = Math.ceil(startSec / stepSeconds);
  const lastSlot = Math.floor(linearEnd / stepSeconds);
  const available = Math.max(0, lastSlot - firstSlot + 1);

  return {
    startSec,
    endSec,
    linearEnd,
    crossesMidnight,
    stepSeconds,
    firstSlot,
    lastSlot,
    available,
  };
}

/** 按小时划分四个清晰时段标签，供卡片与 CSV 导出复用 */
export function getTimePeriod(seconds: number): TimePeriod {
  const normalized = ((Math.floor(seconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const hour = Math.floor(normalized / 3600);
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night';
}

/**
 * 格式化时间：
 * - h24: 14:35（秒级步长时 14:35:08）
 * - h12: 2:35 PM（秒级步长时 2:35:08 PM；00:00 -> 12:00 AM；12:00 -> 12:00 PM）
 * - iso: 始终输出 ISO 8601 本地时间 14:35:00
 */
export function formatTime(
  seconds: number,
  format: TimeFormat,
  includeSeconds = false
): string {
  const normalized = ((Math.floor(seconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const hours = Math.floor(normalized / 3600);
  const minutes = Math.floor((normalized % 3600) / 60);
  const secs = normalized % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');

  if (format === 'iso') {
    return `${hh}:${mm}:${ss}`;
  }
  if (format === 'h24') {
    return includeSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
  }

  const meridiem = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return includeSeconds ? `${hour12}:${mm}:${ss} ${meridiem}` : `${hour12}:${mm} ${meridiem}`;
}

/**
 * 使用 Floyd 算法在 O(k) 时间内无偏差抽取 k 个不重复索引，
 * 避免 86,400 秒级区间分配全量数组，再经 Fisher–Yates 洗牌输出随机顺序。
 */
function sampleDistinctIndices(total: number, count: number): number[] {
  const chosen = new Set<number>();
  for (let j = total - count; j < total; j++) {
    const candidate = randomInt(j + 1);
    chosen.add(chosen.has(candidate) ? j : candidate);
  }
  return shuffle(Array.from(chosen));
}

/** 生成随机时间数组；输入不合法或可选时间槽不足时返回错误码 */
export function generateTimes(
  options: GenerateTimesOptions
): { items: RandomTimeItem[]; range: ResolvedTimeRange } | TimeError {
  if (!Number.isInteger(options.count) || options.count < 1 || options.count > MAX_COUNT) {
    return 'invalidCount';
  }

  const range = resolveTimeRange(options.start, options.end, options.step);
  if (!range) return 'invalidTime';
  if (range.available === 0) return 'noMatch';
  if (options.unique && options.count > range.available) return 'notEnough';

  const offsets = options.unique
    ? sampleDistinctIndices(range.available, options.count)
    : Array.from({ length: options.count }, () => randomInt(range.available));

  const items: RandomTimeItem[] = offsets.map((slotOffset) => {
    const linearSec = (range.firstSlot + slotOffset) * range.stepSeconds;
    const seconds = linearSec % SECONDS_PER_DAY;
    return {
      seconds,
      rangeOffset: linearSec - range.startSec,
      period: getTimePeriod(seconds),
    };
  });

  return { items, range };
}

/** 按区间时间先后排序（跨午夜区间如 22:00–06:00 会把 22:xx 排在 00:xx 之前） */
export function sortTimesChronologically(items: readonly RandomTimeItem[]): RandomTimeItem[] {
  return [...items].sort((a, b) => a.rangeOffset - b.rangeOffset || a.seconds - b.seconds);
}

/** 计算 24 小时内各步长的精确时间槽总数与单槽抽取概率 */
export function getDailySlotMetrics(): DailySlotMetric[] {
  return TIME_STEP_KEYS.map((stepKey) => {
    const stepSeconds = STEP_SECONDS[stepKey];
    const slots = SECONDS_PER_DAY / stepSeconds;
    const pct = (100 / slots).toFixed(slots >= 10_000 ? 6 : 4);
    return {
      stepKey,
      stepSeconds,
      slots,
      probabilityPercent: `${pct}%`,
    };
  });
}

const CONVERSION_SPEC: readonly {
  seconds: number;
  labelKey: ClockConversionRow['labelKey'];
  highlight?: boolean;
}[] = [
  { seconds: 0, labelKey: 'convMidnight', highlight: true },
  { seconds: 3600, labelKey: 'convEarlyNight' },
  { seconds: 6 * 3600, labelKey: 'convMorningStart' },
  { seconds: 9 * 3600, labelKey: 'convWorkStart' },
  { seconds: 12 * 3600, labelKey: 'convNoon', highlight: true },
  { seconds: 13 * 3600, labelKey: 'convEarlyAfternoon' },
  { seconds: 17 * 3600, labelKey: 'convWorkEnd' },
  { seconds: 18 * 3600, labelKey: 'convEveningStart' },
  { seconds: 22 * 3600, labelKey: 'convOvernightStart' },
  { seconds: 23 * 3600 + 59 * 60, labelKey: 'convEndOfDay' },
];

export const CLOCK_CONVERSION_ROWS: readonly ClockConversionRow[] = CONVERSION_SPEC.map((row) => ({
  seconds: row.seconds,
  h24: formatTime(row.seconds, 'h24', false),
  h12: formatTime(row.seconds, 'h12', false),
  iso: formatTime(row.seconds, 'iso', true),
  labelKey: row.labelKey,
  highlight: row.highlight,
}));
