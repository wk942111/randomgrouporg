import { addYears, dayFromYmd, formatNumeric, toUtcDate, type DateFormat } from './dateGenerator';
import { randomInt } from './random';

/**
 * 生日相关的纯函数。日期沿用 dateGenerator 的“UTC 天数”表示，不受时区与夏令时影响；
 * “今天”由调用方传入用户本地的日期。
 *
 * 2 月 29 日出生的人：平年里按 3 月 1 日长一岁，年龄与生日倒计时使用同一规则。
 */

export const MAX_COUNT = 100;
export const MAX_AGE = 120;
export const MIN_YEAR = 1900;
/** 只含月和日时借用的闰年，保证 2 月 29 日也在内 */
const MONTH_DAY_YEAR = 2000;

/** 通行的星座日期：每个星座的第一天 [月, 日]，从 1 月开始排列 */
const SIGN_STARTS = [
  ['aquarius', 1, 20],
  ['pisces', 2, 19],
  ['aries', 3, 21],
  ['taurus', 4, 20],
  ['gemini', 5, 21],
  ['cancer', 6, 21],
  ['leo', 7, 23],
  ['virgo', 8, 23],
  ['libra', 9, 23],
  ['scorpio', 10, 23],
  ['sagittarius', 11, 22],
  ['capricorn', 12, 22],
] as const;

export type Sign = (typeof SIGN_STARTS)[number][0];

/** 按传统顺序（白羊座开始）排列；符号后加文本变体选择符，避免显示成彩色 emoji */
export const SIGNS: { id: Sign; symbol: string }[] = [
  { id: 'aries', symbol: '♈︎' },
  { id: 'taurus', symbol: '♉︎' },
  { id: 'gemini', symbol: '♊︎' },
  { id: 'cancer', symbol: '♋︎' },
  { id: 'leo', symbol: '♌︎' },
  { id: 'virgo', symbol: '♍︎' },
  { id: 'libra', symbol: '♎︎' },
  { id: 'scorpio', symbol: '♏︎' },
  { id: 'sagittarius', symbol: '♐︎' },
  { id: 'capricorn', symbol: '♑︎' },
  { id: 'aquarius', symbol: '♒︎' },
  { id: 'pisces', symbol: '♓︎' },
];

const monthOf = (day: number) => toUtcDate(day).getUTCMonth() + 1;
const dateOf = (day: number) => toUtcDate(day).getUTCDate();

export function signOf(day: number): Sign {
  const value = monthOf(day) * 100 + dateOf(day);
  // 1 月 1 日至 19 日属于上一年 12 月开始的摩羯座
  let sign: Sign = 'capricorn';
  for (const [id, month, date] of SIGN_STARTS) {
    if (value >= month * 100 + date) sign = id;
  }
  return sign;
}

/** 星座的第一天和最后一天（UTC 天数，年份仅用于格式化月和日） */
export function signRange(sign: Sign): { start: number; end: number } {
  const index = SIGN_STARTS.findIndex(([id]) => id === sign);
  const startOf = ([, month, date]: (typeof SIGN_STARTS)[number]) =>
    dayFromYmd(MONTH_DAY_YEAR, month, date) as number;
  return {
    start: startOf(SIGN_STARTS[index]),
    end: startOf(SIGN_STARTS[(index + 1) % SIGN_STARTS.length]) - 1,
  };
}

/** 到 today 为止的周岁 */
export function ageOn(birth: number, today: number): number {
  const years = toUtcDate(today).getUTCFullYear() - toUtcDate(birth).getUTCFullYear();
  const hadBirthday =
    monthOf(today) * 100 + dateOf(today) >= monthOf(birth) * 100 + dateOf(birth);
  return hadBirthday ? years : years - 1;
}

/** 距下次生日的天数，今天过生日时为 0；今天刚出生的人从明年的生日算起 */
export function daysToBirthday(birth: number, today: number): number {
  const month = monthOf(birth);
  const date = dateOf(birth);
  const thisYear = toUtcDate(today).getUTCFullYear();
  const birthdayIn = (year: number) =>
    dayFromYmd(year, month, date) ?? (dayFromYmd(year, 3, 1) as number);
  const next = birthdayIn(thisYear);
  return (next >= today && birth !== today ? next : birthdayIn(thisYear + 1)) - today;
}

export type BirthdayRange =
  | { mode: 'age'; min: number; max: number }
  | { mode: 'year'; min: number; max: number }
  | { mode: 'monthDay' };

/** 'any'、月份 1–12 或星座 */
export type BirthdayFilter = 'any' | number | Sign;

/** 条件对应的起止日期（含两端，不晚于今天） */
function resolveRange(range: BirthdayRange, today: number): { start: number; end: number } {
  if (range.mode === 'age') {
    return {
      // 刚满 max + 1 岁的人的生日再往后一天
      start: addYears(today, -(range.max + 1)) + 1,
      end: addYears(today, -range.min),
    };
  }
  const [min, max] =
    range.mode === 'year' ? [range.min, range.max] : [MONTH_DAY_YEAR, MONTH_DAY_YEAR];
  const end = dayFromYmd(max, 12, 31) as number;
  return {
    start: dayFromYmd(min, 1, 1) as number,
    end: range.mode === 'year' ? Math.min(today, end) : end,
  };
}

/** 所有符合条件的日期；最多约 4.6 万天，直接枚举 */
export function listBirthdays(
  range: BirthdayRange,
  filter: BirthdayFilter,
  today: number
): number[] {
  const { start, end } = resolveRange(range, today);
  const days: number[] = [];
  for (let day = start; day <= end; day++) {
    if (
      filter === 'any' ||
      (typeof filter === 'number' ? monthOf(day) === filter : signOf(day) === filter)
    ) {
      days.push(day);
    }
  }
  return days;
}

/** 从候选日期中等概率抽取；unique 时调用方需保证 count 不超过候选数量 */
export function pickBirthdays(pool: readonly number[], count: number, unique: boolean): number[] {
  if (!unique) return Array.from({ length: count }, () => pool[randomInt(pool.length)]);
  // 只洗前 count 个位置，候选日期有几万个时也足够快
  const days = [...pool];
  for (let i = 0; i < count; i++) {
    const j = i + randomInt(days.length - i);
    [days[i], days[j]] = [days[j], days[i]];
  }
  return days.slice(0, count);
}

/** 页面语言对应的 Intl 区域：公历、0–9 数字，与日期生成器一致（月和日不涉及泰国佛历年份） */
export function intlTag(locale: string): string {
  return `${locale}-u-ca-gregory-nu-latn`;
}

export function createMonthDayFormatter(
  locale: string,
  month: 'long' | 'short' = 'long'
): (day: number) => string {
  const format = new Intl.DateTimeFormat(intlTag(locale), {
    timeZone: 'UTC',
    month,
    day: 'numeric',
  });
  return (day) => format.format(toUtcDate(day));
}

/** 数字格式的月和日：MM-DD、MM/DD、DD/MM */
export function formatNumericMonthDay(day: number, format: Exclude<DateFormat, 'long'>): string {
  const text = formatNumeric(day, format);
  return format === 'iso' ? text.slice(5) : text.slice(0, 5);
}

/** 中文页显示的生肖 */
const ANIMALS: Record<string, string> = {
  zh: '鼠牛虎兔龙蛇马羊猴鸡狗猪',
  'zh-Hant': '鼠牛虎兔龍蛇馬羊猴雞狗豬',
};

/**
 * 1900–2060 年的春节日期：每年一个 32 进制字符，表示 1 月 21 日之后的天数。
 * 不用 Intl 的农历：它在朔日接近午夜的年份会差一天（如 1954、2027、2030 年，已与香港天文台数据核对）。
 */
const NEW_YEAR_OFFSETS =
  'ati8qe4nc1k9sg5od2lbui7qf3nc2k9rg5oe3lati6pf4nc1k8' +
  'rg6od3masi7pf4nc0j9rg6pd2lash7qf4ncuj8rg6pe2kath7q' +
  'f3mb1j8sh5od2kati7qf4mb1k8rg5nd2lati7pe3mb1k9rg5oc' +
  '2lbti7pe3mc';

/** 中文页返回按春节换年的生肖查询函数，其他语言返回 null；超出春节表的年份也返回 null */
export function createAnimalLookup(locale: string): ((day: number) => string | null) | null {
  const names = ANIMALS[locale];
  if (!names) return null;
  return (day) => {
    const year = toUtcDate(day).getUTCFullYear();
    const offset = NEW_YEAR_OFFSETS[year - MIN_YEAR];
    if (offset === undefined) return null;
    const newYear = (dayFromYmd(year, 1, 21) as number) + parseInt(offset, 32);
    // 公元 4 年是鼠年
    return names[((day >= newYear ? year : year - 1) - 4) % 12];
  };
}

/* ---------- 生日相同的概率 ---------- */

export const MIN_PEOPLE = 2;
export const MAX_PEOPLE = 100;
export const DEFAULT_PEOPLE = 23;
const DAYS_IN_YEAR = 365;

/** people 人中至少两人生日相同的概率，按 365 天等概率计算 */
export function sharedBirthdayChance(people: number): number {
  let allDifferent = 1;
  for (let i = 0; i < people; i++) allDifferent *= (DAYS_IN_YEAR - i) / DAYS_IN_YEAR;
  return 1 - allDifferent;
}

/** 百分比文本：通常 1 位小数；接近 0% 或 100% 时增加位数，避免显示成 100% */
export function formatChance(chance: number, locale: string): string {
  const rest = (1 - chance) * 100;
  const digits = chance < 0.01 ? 2 : rest >= 0.1 ? 1 : Math.ceil(-Math.log10(rest));
  return (
    new Intl.NumberFormat(intlTag(locale), {
      style: 'percent',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
      .format(chance)
      // 统一空格并去掉方向控制符，避免服务端与浏览器的 ICU 版本不同导致文本不一致
      .replace(/\s/g, ' ')
      .replace(/[‎‏؜]/g, '')
  );
}

export interface BirthdayGroup {
  /** UTC 天数（平年），只使用月和日 */
  day: number;
  people: number;
}

/** 随机生成 people 个人的生日（365 天等概率），按日期归组并从 1 月排到 12 月 */
export function simulateGroup(people: number): BirthdayGroup[] {
  const firstDay = dayFromYmd(2001, 1, 1) as number;
  const counts = new Map<number, number>();
  for (let i = 0; i < people; i++) {
    const day = firstDay + randomInt(DAYS_IN_YEAR);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return Array.from(counts, ([day, total]) => ({ day, people: total })).sort(
    (a, b) => a.day - b.day
  );
}
