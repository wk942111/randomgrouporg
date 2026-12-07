import { randomInt } from './random';

/**
 * 日期统一用“UTC 天数”（1970-01-01 起的天数）表示和计算，
 * 不受用户时区与夏令时影响；只有“今天”取自用户的本地日期。
 */

export const MAX_COUNT = 100;
export const MIN_DATE = '1000-01-01';
export const MAX_DATE = '9999-12-31';

const DAY_MS = 86_400_000;
const MINUTES_PER_DAY = 24 * 60;

export type DateFormat = 'long' | 'iso' | 'mdy' | 'dmy';
export type SortOrder = 'none' | 'asc' | 'desc';
export type DateError = 'invalidDate' | 'invalidRange' | 'noWeekday' | 'noMatch' | 'notEnough';

export interface DateOptions {
  /** 起止日期（YYYY-MM-DD），含两端 */
  start: string;
  end: string;
  count: number;
  /** 允许的星期，0 = 周日 … 6 = 周六 */
  weekdays: readonly number[];
  unique: boolean;
}

export interface RandomDate {
  /** UTC 天数 */
  day: number;
  /** 当天的第几分钟（0–1439） */
  minutes: number;
}

/** 年月日（month 从 1 开始）转 UTC 天数；日期不存在（如 2 月 30 日）时返回 null */
export function dayFromYmd(year: number, month: number, date: number): number | null {
  const value = new Date(0);
  value.setUTCFullYear(year, month - 1, date);
  if (
    value.getUTCFullYear() !== year ||
    value.getUTCMonth() !== month - 1 ||
    value.getUTCDate() !== date
  ) {
    return null;
  }
  return value.getTime() / DAY_MS;
}

/** 解析 YYYY-MM-DD；格式不对、日期不存在或超出支持范围时返回 null */
export function parseIsoDate(text: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match || text < MIN_DATE || text > MAX_DATE) return null;
  return dayFromYmd(Number(match[1]), Number(match[2]), Number(match[3]));
}

export function toUtcDate(day: number): Date {
  return new Date(day * DAY_MS);
}

/** 星期，0 = 周日 … 6 = 周六 */
export function weekdayOf(day: number): number {
  return toUtcDate(day).getUTCDay();
}

/** 数字格式的日期，始终使用公历 */
export function formatNumeric(day: number, format: Exclude<DateFormat, 'long'>): string {
  const value = toUtcDate(day);
  const y = String(value.getUTCFullYear()).padStart(4, '0');
  const m = String(value.getUTCMonth() + 1).padStart(2, '0');
  const d = String(value.getUTCDate()).padStart(2, '0');
  if (format === 'mdy') return `${m}/${d}/${y}`;
  if (format === 'dmy') return `${d}/${m}/${y}`;
  return `${y}-${m}-${d}`;
}

/** 加减整年；2 月 29 日落到平年时取 2 月 28 日 */
export function addYears(day: number, years: number): number {
  const value = toUtcDate(day);
  const year = value.getUTCFullYear() + years;
  const month = value.getUTCMonth() + 1;
  const date = value.getUTCDate();
  return dayFromYmd(year, month, date) ?? (dayFromYmd(year, month, date - 1) as number);
}

/** 用户本地的“今天” */
export function getToday(now = new Date()): number {
  return dayFromYmd(now.getFullYear(), now.getMonth() + 1, now.getDate()) as number;
}

export type PresetId = 'thisYear' | 'next30' | 'next12Months' | 'past100' | 'years1990' | 'years2000';

export interface DatePreset {
  id: PresetId;
  start: string;
  end: string;
}

/** 快捷范围，均含两端；“未来 30 天”从今天算起共 30 天 */
export function getPresets(today: number): DatePreset[] {
  const iso = (day: number) => formatNumeric(day, 'iso');
  const year = toUtcDate(today).getUTCFullYear();
  return [
    { id: 'thisYear', start: `${year}-01-01`, end: `${year}-12-31` },
    { id: 'next30', start: iso(today), end: iso(today + 29) },
    { id: 'next12Months', start: iso(today), end: iso(addYears(today, 1) - 1) },
    { id: 'past100', start: iso(addYears(today, -100)), end: iso(today) },
    { id: 'years1990', start: '1990-01-01', end: '1999-12-31' },
    { id: 'years2000', start: '2000-01-01', end: '2009-12-31' },
  ];
}

/** 范围内符合星期条件的日期集合，可按序号直接取第 n 个，无需逐日枚举 */
interface DatePool {
  size: number;
  at: (index: number) => number;
}

function createPool(start: number, end: number, weekdays: readonly number[]): DatePool {
  // 从起始日开始的一周内，哪些偏移量符合星期条件
  const offsets = [0, 1, 2, 3, 4, 5, 6].filter((offset) =>
    weekdays.includes(weekdayOf(start + offset))
  );
  const length = end - start + 1;
  const remainder = length % 7;
  return {
    size:
      Math.floor(length / 7) * offsets.length +
      offsets.filter((offset) => offset < remainder).length,
    at: (index) =>
      start + Math.floor(index / offsets.length) * 7 + offsets[index % offsets.length],
  };
}

function resolvePool(options: Omit<DateOptions, 'count' | 'unique'>): DatePool | DateError {
  const start = parseIsoDate(options.start);
  const end = parseIsoDate(options.end);
  if (start === null || end === null) return 'invalidDate';
  if (start > end) return 'invalidRange';
  if (options.weekdays.length === 0) return 'noWeekday';
  return createPool(start, end, options.weekdays);
}

/** 符合条件的日期数量；范围无效时返回 null */
export function countMatchingDates(options: Omit<DateOptions, 'count' | 'unique'>): number | null {
  const pool = resolvePool(options);
  return typeof pool === 'string' ? null : pool.size;
}

/** 从 [0, size) 中不重复地抽取 count 个序号（稀疏的部分 Fisher–Yates 洗牌） */
function pickUniqueIndexes(size: number, count: number): number[] {
  const moved = new Map<number, number>();
  return Array.from({ length: count }, (_, i) => {
    const j = i + randomInt(size - i);
    const picked = moved.get(j) ?? j;
    moved.set(j, moved.get(i) ?? i);
    return picked;
  });
}

/** 生成随机日期（顺序随机，每个日期附带一个随机时间）；参数无效时返回错误类型 */
export function generateDates(options: DateOptions): RandomDate[] | DateError {
  const pool = resolvePool(options);
  if (typeof pool === 'string') return pool;
  if (pool.size === 0) return 'noMatch';
  if (options.unique && options.count > pool.size) return 'notEnough';

  const indexes = options.unique
    ? pickUniqueIndexes(pool.size, options.count)
    : Array.from({ length: options.count }, () => randomInt(pool.size));
  return indexes.map((index) => ({ day: pool.at(index), minutes: randomInt(MINUTES_PER_DAY) }));
}

export function sortDates(dates: readonly RandomDate[], order: SortOrder): RandomDate[] {
  if (order === 'none') return [...dates];
  const sign = order === 'asc' ? 1 : -1;
  return [...dates].sort((a, b) => sign * (a.day - b.day || a.minutes - b.minutes));
}

/**
 * 页面语言对应的 Intl 区域：
 * 泰语长格式使用当地习惯的佛历（พ.ศ.），其余语言一律使用公历；
 * 阿拉伯语使用 0–9 数字，与站内其他阿拉伯语页面一致。
 */
function intlLocale(locale: string): string {
  if (locale === 'th') return 'th-u-ca-buddhist-nu-latn';
  return `${locale}-u-ca-gregory-nu-latn`;
}

export interface DateFormatter {
  /** 不带星期的日期 */
  date: (day: number, format: DateFormat) => string;
  /** 带星期的日期，用于复制和导出 TXT */
  dateWithWeekday: (day: number, format: DateFormat) => string;
  weekday: (day: number) => string;
  /** 星期简称，0 = 周日 … 6 = 周六 */
  weekdayShort: (weekday: number) => string;
  time: (minutes: number, hour12: boolean) => string;
}

export function createDateFormatter(locale: string): DateFormatter {
  const tag = intlLocale(locale);
  const base: Intl.DateTimeFormatOptions = { timeZone: 'UTC' };
  const longParts: Intl.DateTimeFormatOptions = {
    ...base,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  const long = new Intl.DateTimeFormat(tag, longParts);
  const full = new Intl.DateTimeFormat(tag, { ...longParts, weekday: 'long' });
  const weekdayLong = new Intl.DateTimeFormat(tag, { ...base, weekday: 'long' });
  const weekdayShort = new Intl.DateTimeFormat(tag, { ...base, weekday: 'short' });
  const time12 = new Intl.DateTimeFormat(tag, {
    ...base,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  // 部分浏览器在时间里使用窄不换行空格，统一成普通空格，方便粘贴和导出
  const clean = (text: string) => text.replace(/[  ]/g, ' ');

  const date = (day: number, format: DateFormat) =>
    format === 'long' ? clean(long.format(toUtcDate(day))) : formatNumeric(day, format);
  const weekday = (day: number) => weekdayLong.format(toUtcDate(day));

  return {
    date,
    weekday,
    dateWithWeekday: (day, format) =>
      format === 'long'
        ? clean(full.format(toUtcDate(day)))
        : `${formatNumeric(day, format)} (${weekday(day)})`,
    // 1970-01-04（第 3 天）是周日
    weekdayShort: (index) => weekdayShort.format(toUtcDate(3 + index)),
    time: (minutes, hour12) => {
      if (hour12) return clean(time12.format(new Date(minutes * 60_000)));
      const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
      return `${hours}:${String(minutes % 60).padStart(2, '0')}`;
    },
  };
}
