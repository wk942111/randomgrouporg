import { shuffle } from '@/utils/random';

export const MIN_TICKETS = 1;
export const MAX_TICKETS = 10;
export const HISTORY_SIZE = 10;

export const CUSTOM_MIN_BALLS = 1;
export const CUSTOM_MAX_MAIN_BALLS = 20;
export const CUSTOM_MAX_BONUS_BALLS = 5;
export const CUSTOM_MIN_VALUE = 1;
export const CUSTOM_MAX_VALUE = 99;

export const PRESET_IDS = [
  'powerball',
  'megaMillions',
  'euroMillions',
  'euroJackpot',
  'ukNational',
  'classic649',
  'custom',
] as const;

export type LotteryPresetId = (typeof PRESET_IDS)[number];

export type BonusTone = 'red' | 'gold' | 'none';

export interface LotteryRule {
  mainCount: number;
  mainMin: number;
  mainMax: number;
  bonusCount: number;
  bonusMin: number;
  bonusMax: number;
  bonusTone: BonusTone;
}

export const PRESET_RULES: Record<Exclude<LotteryPresetId, 'custom'>, LotteryRule> = {
  powerball: {
    mainCount: 5,
    mainMin: 1,
    mainMax: 69,
    bonusCount: 1,
    bonusMin: 1,
    bonusMax: 26,
    bonusTone: 'red',
  },
  megaMillions: {
    mainCount: 5,
    mainMin: 1,
    mainMax: 70,
    bonusCount: 1,
    bonusMin: 1,
    bonusMax: 25,
    bonusTone: 'gold',
  },
  euroMillions: {
    mainCount: 5,
    mainMin: 1,
    mainMax: 50,
    bonusCount: 2,
    bonusMin: 1,
    bonusMax: 12,
    bonusTone: 'gold',
  },
  euroJackpot: {
    mainCount: 5,
    mainMin: 1,
    mainMax: 50,
    bonusCount: 2,
    bonusMin: 1,
    bonusMax: 12,
    bonusTone: 'gold',
  },
  ukNational: {
    mainCount: 6,
    mainMin: 1,
    mainMax: 59,
    bonusCount: 0,
    bonusMin: 1,
    bonusMax: 10,
    bonusTone: 'none',
  },
  classic649: {
    mainCount: 6,
    mainMin: 1,
    mainMax: 49,
    bonusCount: 0,
    bonusMin: 1,
    bonusMax: 10,
    bonusTone: 'none',
  },
};

export const DEFAULT_CUSTOM_RULE: LotteryRule = {
  mainCount: 6,
  mainMin: 1,
  mainMax: 49,
  bonusCount: 1,
  bonusMin: 1,
  bonusMax: 25,
  bonusTone: 'gold',
};

export interface LotteryTicket {
  main: number[];
  bonus: number[];
}

export interface TicketLocks {
  main: number[];
  bonus: number[];
}

export type LotteryError =
  | 'invalidMainRange'
  | 'invalidBonusRange'
  | 'invalidLuckyFormat'
  | 'luckyOutOfRange'
  | 'excludedOutOfRange'
  | 'luckyOverlap'
  | 'tooManyLucky'
  | 'notEnoughMain';

export interface ParsedConstraints {
  include: number[];
  exclude: number[];
  error: LotteryError | null;
}

/** 解析逗号或空格分隔的整数列表，自动去重 */
function parseNumberList(raw: string): { numbers: number[]; invalid: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { numbers: [], invalid: false };
  const tokens = trimmed.split(/[\s,，、;；]+/).filter(Boolean);
  const unique: number[] = [];
  const seen = new Set<number>();
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) return { numbers: [], invalid: true };
    const value = Number.parseInt(token, 10);
    if (!Number.isSafeInteger(value)) return { numbers: [], invalid: true };
    if (!seen.has(value)) {
      seen.add(value);
      unique.push(value);
    }
  }
  return { numbers: unique, invalid: false };
}

/** 校验彩票规则与固定/排除幸运号约束 */
export function validateLottery(
  rule: LotteryRule,
  includeRaw: string,
  excludeRaw: string
): ParsedConstraints {
  const mainPoolSize = rule.mainMax - rule.mainMin + 1;
  if (
    !Number.isInteger(rule.mainMin) ||
    !Number.isInteger(rule.mainMax) ||
    !Number.isInteger(rule.mainCount) ||
    rule.mainCount < CUSTOM_MIN_BALLS ||
    rule.mainMin > rule.mainMax ||
    mainPoolSize < rule.mainCount
  ) {
    return { include: [], exclude: [], error: 'invalidMainRange' };
  }

  if (rule.bonusCount > 0) {
    const bonusPoolSize = rule.bonusMax - rule.bonusMin + 1;
    if (
      !Number.isInteger(rule.bonusMin) ||
      !Number.isInteger(rule.bonusMax) ||
      !Number.isInteger(rule.bonusCount) ||
      rule.bonusMin > rule.bonusMax ||
      bonusPoolSize < rule.bonusCount
    ) {
      return { include: [], exclude: [], error: 'invalidBonusRange' };
    }
  }

  const inc = parseNumberList(includeRaw);
  const exc = parseNumberList(excludeRaw);
  if (inc.invalid || exc.invalid) {
    return { include: [], exclude: [], error: 'invalidLuckyFormat' };
  }

  if (inc.numbers.some((n) => n < rule.mainMin || n > rule.mainMax)) {
    return { include: [], exclude: [], error: 'luckyOutOfRange' };
  }
  if (exc.numbers.some((n) => n < rule.mainMin || n > rule.mainMax)) {
    return { include: [], exclude: [], error: 'excludedOutOfRange' };
  }

  const excludeSet = new Set(exc.numbers);
  if (inc.numbers.some((n) => excludeSet.has(n))) {
    return { include: [], exclude: [], error: 'luckyOverlap' };
  }
  if (inc.numbers.length > rule.mainCount) {
    return { include: [], exclude: [], error: 'tooManyLucky' };
  }
  if (mainPoolSize - exc.numbers.length < rule.mainCount) {
    return { include: [], exclude: [], error: 'notEnoughMain' };
  }

  return { include: inc.numbers, exclude: exc.numbers, error: null };
}

/** 在给定区间内抽取指定数量的不重复号码，同时保留已固定与已锁定的号码 */
function drawPool(params: {
  count: number;
  min: number;
  max: number;
  include: number[];
  exclude: Set<number>;
  previous?: number[];
  lockedValues?: Set<number>;
  sortAsc: boolean;
}): number[] {
  const { count, min, max, include, exclude, previous, lockedValues, sortAsc } = params;
  if (count <= 0) return [];

  // 合并固定幸运号与当前行已锁定号码（去重且不超过 count）
  const keptOrder: Array<{ index: number | null; value: number }> = [];
  const used = new Set<number>();

  if (previous && lockedValues && lockedValues.size > 0) {
    previous.forEach((value, index) => {
      if (
        lockedValues.has(value) &&
        value >= min &&
        value <= max &&
        !exclude.has(value) &&
        !used.has(value) &&
        used.size < count
      ) {
        used.add(value);
        keptOrder.push({ index, value });
      }
    });
  }

  for (const value of include) {
    if (!used.has(value) && used.size < count) {
      used.add(value);
      keptOrder.push({ index: null, value });
    }
  }

  const candidates: number[] = [];
  for (let n = min; n <= max; n++) {
    if (!exclude.has(n) && !used.has(n)) candidates.push(n);
  }

  const needed = count - used.size;
  const fresh = shuffle(candidates).slice(0, needed);

  if (sortAsc) {
    return [...Array.from(used), ...fresh].sort((a, b) => a - b);
  }

  // 未排序时：锁定球尽量留在原位，其余空位按随机顺序填充
  const slots: Array<number | null> = Array.from({ length: count }, () => null);
  const unpositioned: number[] = [];
  for (const item of keptOrder) {
    if (item.index !== null && item.index < count && slots[item.index] === null) {
      slots[item.index] = item.value;
    } else {
      unpositioned.push(item.value);
    }
  }

  const fillQueue = shuffle([...unpositioned, ...fresh]);
  let cursor = 0;
  return slots.map((slot) => (slot !== null ? slot : fillQueue[cursor++]));
}

/** 生成一组或多组彩票号码 */
export function generateLotteryTickets(params: {
  rule: LotteryRule;
  ticketCount: number;
  sortAsc: boolean;
  include: number[];
  exclude: number[];
  previousTickets?: LotteryTicket[];
  locks?: TicketLocks[];
}): LotteryTicket[] {
  const { rule, ticketCount, sortAsc, include, exclude, previousTickets, locks } = params;
  const count = Math.min(MAX_TICKETS, Math.max(MIN_TICKETS, Math.round(ticketCount)));
  const excludeSet = new Set(exclude);
  const emptySet = new Set<number>();

  return Array.from({ length: count }, (_, rowIndex) => {
    const prev = previousTickets?.[rowIndex];
    const rowLock = locks?.[rowIndex];
    const main = drawPool({
      count: rule.mainCount,
      min: rule.mainMin,
      max: rule.mainMax,
      include,
      exclude: excludeSet,
      previous: prev?.main,
      lockedValues: rowLock ? new Set(rowLock.main) : undefined,
      sortAsc,
    });
    const bonus = drawPool({
      count: rule.bonusCount,
      min: rule.bonusMin,
      max: rule.bonusMax,
      include: [],
      exclude: emptySet,
      previous: prev?.bonus,
      lockedValues: rowLock ? new Set(rowLock.bonus) : undefined,
      sortAsc,
    });
    return { main, bonus };
  });
}

/** 将单个球号格式化为两位补零文本（便于复制与展示对齐） */
export function formatBall(value: number): string {
  return value >= 0 && value < 10 ? `0${value}` : String(value);
}

/** 格式化单注号码为纯文本 */
export function formatTicketLine(ticket: LotteryTicket): string {
  const mainText = ticket.main.map(formatBall).join(' ');
  if (ticket.bonus.length === 0) return mainText;
  return `${mainText} + ${ticket.bonus.map(formatBall).join(' ')}`;
}
