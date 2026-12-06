import { randomInt, shuffle } from './random';

export type TeamNaming = 'numbers' | 'letters' | 'colors' | 'custom';

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 50;

/** 队伍颜色：key 对应文案 ui.colors.<key>，hex 用于色点 */
export const TEAM_COLORS = [
  { key: 'red', hex: '#EF4444' },
  { key: 'blue', hex: '#3B82F6' },
  { key: 'green', hex: '#22C55E' },
  { key: 'yellow', hex: '#EAB308' },
  { key: 'orange', hex: '#F97316' },
  { key: 'purple', hex: '#A855F7' },
  { key: 'pink', hex: '#EC4899' },
  { key: 'teal', hex: '#14B8A6' },
  { key: 'brown', hex: '#92400E' },
  { key: 'gray', hex: '#6B7280' },
  { key: 'navy', hex: '#1E3A8A' },
  { key: 'lime', hex: '#84CC16' },
] as const;

export type TeamColorKey = (typeof TEAM_COLORS)[number]['key'];

export interface Team {
  /** 队员；若 hasCaptain 为 true，第一个人是队长 */
  members: string[];
  hasCaptain: boolean;
}

/**
 * 随机分队：先洗牌，再按尽量均匀的人数切分（各队人数最多相差 1）。
 * 多出来的名额随机分给某几队，而不是总给前几队。
 */
export function generateTeams(names: string[], teamCount: number, pickCaptain: boolean): Team[] {
  const shuffled = shuffle(names);
  const base = Math.floor(shuffled.length / teamCount);
  const extra = shuffled.length % teamCount;
  const sizes = shuffle(
    Array.from({ length: teamCount }, (_, index) => base + (index < extra ? 1 : 0))
  );

  const teams: Team[] = [];
  let cursor = 0;
  sizes.forEach((size) => {
    const members = shuffled.slice(cursor, cursor + size);
    cursor += size;
    const hasCaptain = pickCaptain && members.length > 0;
    if (hasCaptain) {
      const [captain] = members.splice(randomInt(members.length), 1);
      members.unshift(captain);
    }
    teams.push({ members, hasCaptain });
  });
  return teams;
}

/** 0 → A，25 → Z，26 → AA …… */
export function teamLetter(index: number): string {
  let result = '';
  let n = index;
  do {
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return result;
}

export function teamColor(index: number) {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}
