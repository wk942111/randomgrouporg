import { parseLines, shuffle } from '@/utils/random';

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 20;

export type GameTheme = 'mafia' | 'werewolf';

export type RoleKey =
  | 'villain'
  | 'investigator'
  | 'healer'
  | 'protector'
  | 'wildcard'
  | 'villager';

export type RoleFaction = 'evil' | 'good' | 'neutral';

export type RoleCounts = Record<RoleKey, number>;

export interface RoleAssignment {
  index: number;
  player: string;
  role: RoleKey;
  faction: RoleFaction;
}

export interface BalanceTableRow {
  players: number;
  evil: number;
  special: number;
  villagers: number;
  evilPercent: string;
  highlight?: boolean;
}

export const ROLE_KEYS: readonly RoleKey[] = [
  'villain',
  'investigator',
  'healer',
  'protector',
  'wildcard',
  'villager',
];

/** 6–16 人标准平衡配比表（每行反派 + 神职 + 平民严格等于总人数） */
export const BALANCE_TABLE_ROWS: readonly BalanceTableRow[] = [
  { players: 6, evil: 2, special: 2, villagers: 2, evilPercent: '33.3%' },
  { players: 8, evil: 2, special: 3, villagers: 3, evilPercent: '25.0%' },
  { players: 10, evil: 3, special: 3, villagers: 4, evilPercent: '30.0%' },
  { players: 12, evil: 4, special: 4, villagers: 4, evilPercent: '33.3%', highlight: true },
  { players: 14, evil: 4, special: 4, villagers: 6, evilPercent: '28.6%' },
  { players: 16, evil: 5, special: 4, villagers: 7, evilPercent: '31.3%' },
];

/** 根据主题返回角色所属阵营 */
export function getRoleFaction(role: RoleKey, theme: GameTheme): RoleFaction {
  if (role === 'villain') return 'evil';
  if (role === 'wildcard' && theme === 'mafia') return 'neutral';
  return 'good';
}

/**
 * 按玩家总数（5–20 人）返回经典平衡配比：
 * 坏人阵营保持在约 1/4–1/3，神职按人数梯度解锁，平民补齐差额确保总角色数 === 总人数。
 */
export function getRecommendedRoleCounts(playerCount: number): RoleCounts {
  const n = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(playerCount)));

  let villain = 1;
  if (n >= 19) villain = 6;
  else if (n >= 16) villain = 5;
  else if (n >= 12) villain = 4;
  else if (n >= 9) villain = 3;
  else if (n >= 6) villain = 2;

  const investigator = 1;
  const healer = 1;
  const protector = n >= 8 ? 1 : 0;
  const wildcard = n >= 11 ? 1 : 0;
  const villager = Math.max(0, n - villain - investigator - healer - protector - wildcard);

  return {
    villain,
    investigator,
    healer,
    protector,
    wildcard,
    villager,
  };
}

export function getTotalRoleCount(counts: RoleCounts): number {
  return ROLE_KEYS.reduce((sum, key) => sum + Math.max(0, counts[key]), 0);
}

export function parsePlayerNames(text: string): string[] {
  return parseLines(text);
}

export function buildDefaultPlayerNames(count: number, labelTemplate: (index: number) => string): string[] {
  const n = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(count)));
  return Array.from({ length: n }, (_, idx) => labelTemplate(idx + 1));
}

/**
 * 使用 Web Crypto Fisher–Yates 洗牌对角色池进行无偏全排列，
 * 保证每位玩家拿到任一角色的边缘概率严格等于 count(role) / N。
 */
export function dealMafiaRoles(
  players: readonly string[],
  counts: RoleCounts,
  theme: GameTheme,
): RoleAssignment[] {
  const deck: RoleKey[] = [];
  for (const key of ROLE_KEYS) {
    const qty = Math.max(0, Math.floor(counts[key]));
    for (let i = 0; i < qty; i++) {
      deck.push(key);
    }
  }

  if (deck.length !== players.length) {
    throw new Error('Role count mismatch');
  }

  const shuffledDeck = shuffle(deck);
  return players.map((player, index) => {
    const role = shuffledDeck[index];
    return {
      index: index + 1,
      player,
      role,
      faction: getRoleFaction(role, theme),
    };
  });
}
