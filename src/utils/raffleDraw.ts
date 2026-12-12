import { parseLines, randomInt, shuffle } from '@/utils/random';

export type PoolMode = 'entries' | 'tickets';
export type EntryRule = 'uniquePerson' | 'perTicket';

export interface PrizeTier {
  id: string;
  name: string;
  count: number;
}

export interface ParsedParticipant {
  /** 归一化后的唯一键（用于合并同名与按人去重） */
  key: string;
  name: string;
  tickets: number;
  startTicket: number;
  endTicket: number;
}

export interface ParsedEntriesPool {
  participants: ParsedParticipant[];
  totalParticipants: number;
  totalTickets: number;
}

export interface TicketRangeConfig {
  start: number;
  end: number;
  prefix: string;
  padLength: number;
}

export interface RaffleWinner {
  rankInTier: number;
  label: string;
  /** 名单模式下的中奖票号（例如 #0042）；区间模式下与 label 一致 */
  ticketCode: string;
  /** 名单模式下的参与人归一化键 */
  participantKey?: string;
  /** 名单模式下该参与人原始总票数 */
  participantTickets?: number;
  /** 票号原始数字（用于区间模式去重与展示） */
  ticketNumber: number;
}

export interface DrawnTierResult {
  tierId: string;
  tierName: string;
  requestedCount: number;
  winners: RaffleWinner[];
  drawnAt: string;
}

export interface RaffleHistoryRecord {
  id: string;
  drawnAt: string;
  poolMode: PoolMode;
  entryRule: EntryRule;
  poolSummaryCount: number;
  poolTotalTickets: number;
  totalWinners: number;
  tiers: DrawnTierResult[];
}

export const MAX_TICKETS_PER_ENTRY = 100000;
export const MAX_TICKET_RANGE_SIZE = 1000000;
export const MAX_PRIZE_TIERS = 20;
export const MAX_WINNERS_PER_TIER = 500;
export const MAX_HISTORY_RECORDS = 10;

const ENTRY_LINE_RE = /^(.*?)\s*[,，:：;\t|]\s*(\d+)\s*$/;

/** 解析参与者名单：支持“姓名”或“姓名, 票数”，同名自动累加票数并分配连续票号区间 */
export function parseParticipantLines(rawText: string): ParsedEntriesPool {
  const lines = parseLines(rawText);
  const byKey = new Map<string, { name: string; tickets: number }>();

  for (const line of lines) {
    let name = line;
    let tickets = 1;

    const match = line.match(ENTRY_LINE_RE);
    if (match && match[1].trim().length > 0) {
      name = match[1].trim();
      const parsedNum = Number.parseInt(match[2], 10);
      if (Number.isFinite(parsedNum) && parsedNum > 0) {
        tickets = Math.min(MAX_TICKETS_PER_ENTRY, parsedNum);
      } else {
        // 明确填写 0 票则跳过该行
        continue;
      }
    }

    const key = name.toLocaleLowerCase();
    const existing = byKey.get(key);
    if (existing) {
      existing.tickets = Math.min(MAX_TICKETS_PER_ENTRY, existing.tickets + tickets);
    } else {
      byKey.set(key, { name, tickets });
    }
  }

  const participants: ParsedParticipant[] = [];
  let cursor = 1;
  for (const [key, entry] of byKey.entries()) {
    const startTicket = cursor;
    const endTicket = cursor + entry.tickets - 1;
    participants.push({
      key,
      name: entry.name,
      tickets: entry.tickets,
      startTicket,
      endTicket,
    });
    cursor = endTicket + 1;
  }

  return {
    participants,
    totalParticipants: participants.length,
    totalTickets: cursor - 1,
  };
}

/** 格式化票号（带自定义前缀和可选零填充位数） */
export function formatTicketCode(ticketNumber: number, prefix: string, padLength: number): string {
  const safePad = Math.max(0, Math.min(8, Math.floor(padLength)));
  const absNum = Math.abs(Math.trunc(ticketNumber));
  const digits = safePad > 0 ? String(absNum).padStart(safePad, '0') : String(absNum);
  const sign = ticketNumber < 0 ? '-' : '';
  return `${prefix}${sign}${digits}`;
}

/** 校验并规范化连续票号区间 */
export function getTicketRangeInfo(config: TicketRangeConfig): {
  valid: boolean;
  totalTickets: number;
  tooLarge: boolean;
  reversed: boolean;
} {
  if (!Number.isInteger(config.start) || !Number.isInteger(config.end)) {
    return { valid: false, totalTickets: 0, tooLarge: false, reversed: false };
  }
  if (config.end < config.start) {
    return { valid: false, totalTickets: 0, tooLarge: false, reversed: true };
  }
  const totalTickets = config.end - config.start + 1;
  if (totalTickets > MAX_TICKET_RANGE_SIZE) {
    return { valid: false, totalTickets, tooLarge: true, reversed: false };
  }
  return { valid: true, totalTickets, tooLarge: false, reversed: false };
}

/**
 * 从连续票号区间中无放回安全抽取 count 张未中奖票号。
 * - 小奖池（<= 5,000）直接使用 Fisher-Yates 洗牌取前 count 项；
 * - 大奖池使用稀疏 Fisher-Yates 部分洗牌，时间与空间均为 O(count + excluded)，与全洗牌严格同分布。
 */
export function drawFromTicketRange(
  config: TicketRangeConfig,
  count: number,
  excludedNumbers: ReadonlySet<number>
): RaffleWinner[] {
  const info = getTicketRangeInfo(config);
  if (!info.valid || count <= 0) return [];

  const available = info.totalTickets - excludedNumbers.size;
  const drawCount = Math.min(count, Math.max(0, available));
  if (drawCount <= 0) return [];

  let pickedNumbers: number[];

  if (info.totalTickets <= 5000) {
    const remaining: number[] = [];
    for (let n = config.start; n <= config.end; n++) {
      if (!excludedNumbers.has(n)) remaining.push(n);
    }
    pickedNumbers = shuffle(remaining).slice(0, drawCount);
  } else {
    // 稀疏 Fisher-Yates 部分洗牌：跳过已被前序档位抽走的票号，保证严格均匀无放回
    const swapped = new Map<number, number>();
    let virtualLen = info.totalTickets;

    // 先将已抽出的票号逻辑交换到区间末尾
    const sortedExcluded = Array.from(excludedNumbers)
      .filter((n) => n >= config.start && n <= config.end)
      .sort((a, b) => a - b);

    const posOfValue = new Map<number, number>();
    for (const ex of sortedExcluded) {
      const idx = posOfValue.get(ex) ?? ex - config.start;
      const lastIdx = virtualLen - 1;
      const valAtLast = swapped.get(lastIdx) ?? config.start + lastIdx;
      swapped.set(idx, valAtLast);
      posOfValue.set(valAtLast, idx);
      swapped.delete(lastIdx);
      virtualLen -= 1;
    }

    pickedNumbers = [];
    for (let i = 0; i < drawCount; i++) {
      const j = i + randomInt(virtualLen - i);
      const valI = swapped.get(i) ?? config.start + i;
      const valJ = swapped.get(j) ?? config.start + j;
      swapped.set(j, valI);
      pickedNumbers.push(valJ);
    }
  }

  return pickedNumbers.map((num, idx) => {
    const code = formatTicketCode(num, config.prefix, config.padLength);
    return {
      rankInTier: idx + 1,
      label: code,
      ticketCode: code,
      ticketNumber: num,
    };
  });
}

/**
 * 从参与者名单中按票数无放回抽取 count 名中奖者：
 * - uniquePerson：每轮从剩余参与者的全部未中奖票号中均匀抽取 1 张，中奖后移出该参与者的全部票号（每人最多中奖一次）；
 * - perTicket：每张票号独立参与无放回抽签，同一参与者若持有多票可凭借不同票号再次中奖。
 */
export function drawFromParticipants(
  pool: ParsedEntriesPool,
  count: number,
  rule: EntryRule,
  excludedParticipantKeys: ReadonlySet<string>,
  excludedTicketNumbers: ReadonlySet<number>
): RaffleWinner[] {
  if (count <= 0 || pool.totalTickets <= 0) return [];

  const padWidth = Math.max(3, String(pool.totalTickets).length);
  const winners: RaffleWinner[] = [];

  if (rule === 'uniquePerson') {
    const remaining = pool.participants.filter((p) => !excludedParticipantKeys.has(p.key));
    const drawCount = Math.min(count, remaining.length);

    for (let step = 0; step < drawCount; step++) {
      let remainingTickets = 0;
      for (const p of remaining) remainingTickets += p.tickets;
      if (remainingTickets <= 0) break;

      let target = randomInt(remainingTickets);
      let chosenIdx = remaining.length - 1;
      let offsetInParticipant = 0;

      for (let i = 0; i < remaining.length; i++) {
        if (target < remaining[i].tickets) {
          chosenIdx = i;
          offsetInParticipant = target;
          break;
        }
        target -= remaining[i].tickets;
      }

      const chosen = remaining[chosenIdx];
      const ticketNumber = chosen.startTicket + offsetInParticipant;
      winners.push({
        rankInTier: step + 1,
        label: chosen.name,
        ticketCode: formatTicketCode(ticketNumber, '#', padWidth),
        participantKey: chosen.key,
        participantTickets: chosen.tickets,
        ticketNumber,
      });
      remaining.splice(chosenIdx, 1);
    }

    return winners;
  }

  // perTicket：按票号独立无放回抽取
  const availableTotal = pool.totalTickets - excludedTicketNumbers.size;
  const drawCount = Math.min(count, Math.max(0, availableTotal));
  if (drawCount <= 0) return [];

  const rangeConfig: TicketRangeConfig = {
    start: 1,
    end: pool.totalTickets,
    prefix: '#',
    padLength: padWidth,
  };
  const drawnTickets = drawFromTicketRange(rangeConfig, drawCount, excludedTicketNumbers);

  // 通过二分查找快速映射票号 -> 所属参与者
  const findParticipantByTicket = (ticketNum: number): ParsedParticipant => {
    let lo = 0;
    let hi = pool.participants.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (ticketNum <= pool.participants[mid].endTicket) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return pool.participants[lo];
  };

  return drawnTickets.map((item, idx) => {
    const owner = findParticipantByTicket(item.ticketNumber);
    return {
      rankInTier: idx + 1,
      label: owner.name,
      ticketCode: item.ticketCode,
      participantKey: owner.key,
      participantTickets: owner.tickets,
      ticketNumber: item.ticketNumber,
    };
  });
}

/** 格式化本地可读时间戳（用于开奖公示与导出） */
export function formatDrawTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
