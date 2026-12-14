import { parseLines, shuffle } from '@/utils/random';

export type PresetKey = 'baseball9' | 'starters5' | 'speaking' | 'custom';

export interface LineupSlot {
  /** 1-based position within its section (1..starterCount for starters, 1..benchCount for bench) */
  position: number;
  name: string;
  locked: boolean;
  section: 'starter' | 'bench';
}

export interface LineupResult {
  starters: LineupSlot[];
  bench: LineupSlot[];
  generatedAt: string;
  preset: PresetKey;
  totalCount: number;
  lockedCount: number;
}

export interface LineupHistoryRecord extends LineupResult {
  id: string;
}

export const MAX_ROSTER_SIZE = 200;
export const MAX_HISTORY_RECORDS = 10;

export function parseRoster(text: string): string[] {
  return parseLines(text).slice(0, MAX_ROSTER_SIZE);
}

/**
 * Normalize locked position map against the current roster and active lineup size.
 * Supports duplicate names accurately by tracking available counts in the roster.
 */
export function sanitizeLocks(
  lockedByPosition: Record<number, string>,
  roster: readonly string[],
  activeCount: number
): Record<number, string> {
  if (activeCount <= 0 || roster.length === 0) return {};

  const available = new Map<string, number>();
  for (const name of roster) {
    available.set(name, (available.get(name) ?? 0) + 1);
  }

  const cleaned: Record<number, string> = {};
  const positions = Object.keys(lockedByPosition)
    .map((k) => Number(k))
    .filter((p) => Number.isInteger(p) && p >= 1 && p <= activeCount)
    .sort((a, b) => a - b);

  for (const pos of positions) {
    const name = lockedByPosition[pos];
    if (!name) continue;
    const count = available.get(name) ?? 0;
    if (count > 0) {
      cleaned[pos] = name;
      available.set(name, count - 1);
    }
  }

  return cleaned;
}

export interface GenerateLineupOptions {
  preset: PresetKey;
  splitBench: boolean;
  starterCount: number;
  lockedByPosition: Record<number, string>;
  timestamp?: string;
}

/**
 * Generate an unbiased random lineup using Web Crypto Fisher–Yates shuffling.
 * Locked starter slots stay pinned; all remaining participants are shuffled uniformly
 * across unlocked starter positions and bench spots.
 */
export function generateLineup(
  roster: readonly string[],
  options: GenerateLineupOptions
): LineupResult {
  const totalCount = roster.length;
  const activeCount =
    totalCount === 0
      ? 0
      : options.splitBench
        ? Math.min(Math.max(1, Math.trunc(options.starterCount)), totalCount)
        : totalCount;

  const validLocks = sanitizeLocks(options.lockedByPosition, roster, activeCount);

  // Count how many copies of each name are consumed by locked slots
  const lockedUsage = new Map<string, number>();
  for (const name of Object.values(validLocks)) {
    lockedUsage.set(name, (lockedUsage.get(name) ?? 0) + 1);
  }

  const remaining: string[] = [];
  for (const name of roster) {
    const used = lockedUsage.get(name) ?? 0;
    if (used > 0) {
      lockedUsage.set(name, used - 1);
    } else {
      remaining.push(name);
    }
  }

  const shuffled = shuffle(remaining);
  let cursor = 0;

  const starters: LineupSlot[] = [];
  for (let pos = 1; pos <= activeCount; pos += 1) {
    const lockedName = validLocks[pos];
    if (lockedName !== undefined) {
      starters.push({
        position: pos,
        name: lockedName,
        locked: true,
        section: 'starter',
      });
    } else if (cursor < shuffled.length) {
      starters.push({
        position: pos,
        name: shuffled[cursor],
        locked: false,
        section: 'starter',
      });
      cursor += 1;
    }
  }

  const bench: LineupSlot[] = [];
  let benchPos = 1;
  while (cursor < shuffled.length) {
    bench.push({
      position: benchPos,
      name: shuffled[cursor],
      locked: false,
      section: 'bench',
    });
    cursor += 1;
    benchPos += 1;
  }

  return {
    starters,
    bench,
    generatedAt: options.timestamp ?? formatLineupTimestamp(new Date()),
    preset: options.preset,
    totalCount,
    lockedCount: Object.keys(validLocks).length,
  };
}

export function formatLineupTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
