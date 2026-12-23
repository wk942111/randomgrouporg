import { randomInt, shuffle } from '@/utils/random';

export type Confederation = 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';

export interface WorldCupTeam {
  id: string;
  code: string;
  name: string;
  confed: Confederation;
  pot: 1 | 2 | 3 | 4;
  elo: number;
}

export interface GroupMatch {
  id: string;
  groupIndex: number;
  matchday: 1 | 2 | 3;
  homeId: string;
  awayId: string;
  homeGoals: number;
  awayGoals: number;
  edited?: boolean;
}

export interface GroupStanding {
  team: WorldCupTeam;
  groupIndex: number;
  groupLetter: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  position: 1 | 2 | 3 | 4;
  qualified: boolean;
  qualifiedViaThird?: boolean;
}

export interface GroupData {
  index: number;
  letter: string;
  teams: WorldCupTeam[];
  matches: GroupMatch[];
  standings: GroupStanding[];
}

export type KnockoutRoundKey = 'r32' | 'r16' | 'qf' | 'sf' | 'thirdPlace' | 'final';

export interface KnockoutMatch {
  id: string;
  round: KnockoutRoundKey;
  slotIndex: number;
  label: string;
  homeId: string;
  awayId: string;
  homeGoals: number;
  awayGoals: number;
  extraTime: boolean;
  penHome?: number;
  penAway?: number;
  winnerId: string;
  loserId: string;
  edited?: boolean;
}

export interface TournamentState {
  groups: GroupData[];
  thirdPlaceTable: GroupStanding[];
  knockout: Record<KnockoutRoundKey, KnockoutMatch[]>;
  championId: string;
  runnerUpId: string;
  thirdPlaceId: string;
  drawValid: boolean;
}

export interface MonteCarloRow {
  team: WorldCupTeam;
  r32Pct: number;
  qfPct: number;
  sfPct: number;
  finalPct: number;
  titlePct: number;
  avgPoints: number;
}

export const GROUP_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] as const;

export const CONFEDERATIONS: Confederation[] = [
  'UEFA',
  'CONMEBOL',
  'CONCACAF',
  'CAF',
  'AFC',
  'OFC',
];

/**
 * 48 支国际足球代表队四档配置（16 UEFA / 9 CAF / 8 AFC / 7 CONMEBOL / 6 CONCACAF / 2 OFC）。
 * 通用国际杯赛分档模拟数据，不含第三方商业商标。
 */
export const WORLD_CUP_TEAMS: readonly WorldCupTeam[] = [
  // Pot 1 (12 teams: 7 UEFA, 2 CONMEBOL, 3 CONCACAF)
  { id: 'arg', code: 'ARG', name: 'Argentina', confed: 'CONMEBOL', pot: 1, elo: 2120 },
  { id: 'esp', code: 'ESP', name: 'Spain', confed: 'UEFA', pot: 1, elo: 2110 },
  { id: 'fra', code: 'FRA', name: 'France', confed: 'UEFA', pot: 1, elo: 2085 },
  { id: 'eng', code: 'ENG', name: 'England', confed: 'UEFA', pot: 1, elo: 2035 },
  { id: 'bra', code: 'BRA', name: 'Brazil', confed: 'CONMEBOL', pot: 1, elo: 2020 },
  { id: 'por', code: 'POR', name: 'Portugal', confed: 'UEFA', pot: 1, elo: 2005 },
  { id: 'ned', code: 'NED', name: 'Netherlands', confed: 'UEFA', pot: 1, elo: 1995 },
  { id: 'ger', code: 'GER', name: 'Germany', confed: 'UEFA', pot: 1, elo: 1985 },
  { id: 'bel', code: 'BEL', name: 'Belgium', confed: 'UEFA', pot: 1, elo: 1935 },
  { id: 'usa', code: 'USA', name: 'United States', confed: 'CONCACAF', pot: 1, elo: 1815 },
  { id: 'mex', code: 'MEX', name: 'Mexico', confed: 'CONCACAF', pot: 1, elo: 1805 },
  { id: 'can', code: 'CAN', name: 'Canada', confed: 'CONCACAF', pot: 1, elo: 1785 },

  // Pot 2 (12 teams: 4 UEFA, 2 CONMEBOL, 4 AFC, 2 CAF)
  { id: 'col', code: 'COL', name: 'Colombia', confed: 'CONMEBOL', pot: 2, elo: 1975 },
  { id: 'uru', code: 'URU', name: 'Uruguay', confed: 'CONMEBOL', pot: 2, elo: 1960 },
  { id: 'cro', code: 'CRO', name: 'Croatia', confed: 'UEFA', pot: 2, elo: 1945 },
  { id: 'ita', code: 'ITA', name: 'Italy', confed: 'UEFA', pot: 2, elo: 1930 },
  { id: 'sui', code: 'SUI', name: 'Switzerland', confed: 'UEFA', pot: 2, elo: 1915 },
  { id: 'den', code: 'DEN', name: 'Denmark', confed: 'UEFA', pot: 2, elo: 1895 },
  { id: 'jpn', code: 'JPN', name: 'Japan', confed: 'AFC', pot: 2, elo: 1890 },
  { id: 'mar', code: 'MAR', name: 'Morocco', confed: 'CAF', pot: 2, elo: 1880 },
  { id: 'sen', code: 'SEN', name: 'Senegal', confed: 'CAF', pot: 2, elo: 1860 },
  { id: 'kor', code: 'KOR', name: 'South Korea', confed: 'AFC', pot: 2, elo: 1840 },
  { id: 'irn', code: 'IRN', name: 'Iran', confed: 'AFC', pot: 2, elo: 1835 },
  { id: 'aus', code: 'AUS', name: 'Australia', confed: 'AFC', pot: 2, elo: 1800 },

  // Pot 3 (12 teams: 5 UEFA, 2 CONMEBOL, 4 CAF, 1 AFC)
  { id: 'aut', code: 'AUT', name: 'Austria', confed: 'UEFA', pot: 3, elo: 1895 },
  { id: 'ecu', code: 'ECU', name: 'Ecuador', confed: 'CONMEBOL', pot: 3, elo: 1885 },
  { id: 'tur', code: 'TUR', name: 'Turkey', confed: 'UEFA', pot: 3, elo: 1865 },
  { id: 'ukr', code: 'UKR', name: 'Ukraine', confed: 'UEFA', pot: 3, elo: 1850 },
  { id: 'srb', code: 'SRB', name: 'Serbia', confed: 'UEFA', pot: 3, elo: 1830 },
  { id: 'nor', code: 'NOR', name: 'Norway', confed: 'UEFA', pot: 3, elo: 1825 },
  { id: 'egy', code: 'EGY', name: 'Egypt', confed: 'CAF', pot: 3, elo: 1810 },
  { id: 'nga', code: 'NGA', name: 'Nigeria', confed: 'CAF', pot: 3, elo: 1805 },
  { id: 'civ', code: 'CIV', name: 'Ivory Coast', confed: 'CAF', pot: 3, elo: 1795 },
  { id: 'alg', code: 'ALG', name: 'Algeria', confed: 'CAF', pot: 3, elo: 1780 },
  { id: 'par', code: 'PAR', name: 'Paraguay', confed: 'CONMEBOL', pot: 3, elo: 1775 },
  { id: 'ksa', code: 'KSA', name: 'Saudi Arabia', confed: 'AFC', pot: 3, elo: 1745 },

  // Pot 4 (12 teams: 1 CONMEBOL, 3 CAF, 3 AFC, 3 CONCACAF, 2 OFC)
  { id: 'chi', code: 'CHI', name: 'Chile', confed: 'CONMEBOL', pot: 4, elo: 1760 },
  { id: 'cmr', code: 'CMR', name: 'Cameroon', confed: 'CAF', pot: 4, elo: 1755 },
  { id: 'tun', code: 'TUN', name: 'Tunisia', confed: 'CAF', pot: 4, elo: 1745 },
  { id: 'pan', code: 'PAN', name: 'Panama', confed: 'CONCACAF', pot: 4, elo: 1735 },
  { id: 'gha', code: 'GHA', name: 'Ghana', confed: 'CAF', pot: 4, elo: 1730 },
  { id: 'qat', code: 'QAT', name: 'Qatar', confed: 'AFC', pot: 4, elo: 1720 },
  { id: 'uzb', code: 'UZB', name: 'Uzbekistan', confed: 'AFC', pot: 4, elo: 1715 },
  { id: 'crc', code: 'CRC', name: 'Costa Rica', confed: 'CONCACAF', pot: 4, elo: 1710 },
  { id: 'irq', code: 'IRQ', name: 'Iraq', confed: 'AFC', pot: 4, elo: 1705 },
  { id: 'jam', code: 'JAM', name: 'Jamaica', confed: 'CONCACAF', pot: 4, elo: 1690 },
  { id: 'nzl', code: 'NZL', name: 'New Zealand', confed: 'OFC', pot: 4, elo: 1650 },
  { id: 'fij', code: 'FIJ', name: 'Fiji', confed: 'OFC', pot: 4, elo: 1465 },
];

export const TEAM_BY_ID: Readonly<Record<string, WorldCupTeam>> = Object.fromEntries(
  WORLD_CUP_TEAMS.map((team) => [team.id, team])
);

const POW2_32 = 0x100000000;

/** 使用 @/utils/random 生成 [0, 1) 安全均匀随机值 */
function randomUnit(): number {
  return randomInt(POW2_32) / POW2_32;
}

/** Elo 胜率期望（经典 400 分尺度） */
export function eloWinExpectancy(eloA: number, eloB: number): number {
  return 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
}

/** Elo 加权期望进球率 λ */
export function expectedGoalsPair(eloHome: number, eloAway: number): [number, number] {
  const diff = eloHome - eloAway;
  const clamp = (v: number) => Math.max(0.25, Math.min(4.2, v));
  const lambdaHome = clamp(1.32 * Math.exp(diff / 650));
  const lambdaAway = clamp(1.32 * Math.exp(-diff / 650));
  return [lambdaHome, lambdaAway];
}

/** 精确逆累计分布泊松抽样（每次仅需 1 次安全随机调用） */
function samplePoisson(lambda: number): number {
  const u = randomUnit();
  let p = Math.exp(-lambda);
  let cdf = p;
  let k = 0;
  while (u > cdf && k < 14) {
    k += 1;
    p = (p * lambda) / k;
    cdf += p;
  }
  return k;
}

/** 检查大洲回避约束：每组最多 2 支 UEFA、最多 1 支其余各大洲球队 */
export function canAddTeamToGroup(group: readonly WorldCupTeam[], team: WorldCupTeam): boolean {
  let count = 0;
  for (let i = 0; i < group.length; i++) {
    if (group[i].confed === team.confed) {
      count += 1;
    }
  }
  return team.confed === 'UEFA' ? count < 2 : count === 0;
}

/** 校验全部 12 组是否严格满足 48 队分档与大洲回避约束 */
export function validateGroupDraw(groups: readonly (readonly WorldCupTeam[])[]): boolean {
  if (groups.length !== 12) return false;
  const seen = new Set<string>();
  for (const group of groups) {
    if (group.length !== 4) return false;
    const pots = new Set<number>();
    const confedCount: Partial<Record<Confederation, number>> = {};
    for (const team of group) {
      if (seen.has(team.id)) return false;
      seen.add(team.id);
      pots.add(team.pot);
      confedCount[team.confed] = (confedCount[team.confed] ?? 0) + 1;
      const limit = team.confed === 'UEFA' ? 2 : 1;
      if ((confedCount[team.confed] ?? 0) > limit) return false;
    }
    if (pots.size !== 4) return false;
  }
  return seen.size === 48;
}

/** 回溯求解某一档 12 队到 12 组的合法大洲回避配对（支持随机打乱或确定性首解） */
function assignPotWithBacktracking(
  groups: WorldCupTeam[][],
  potTeams: readonly WorldCupTeam[],
  randomize: boolean
): boolean {
  const teams = randomize ? shuffle(potTeams) : [...potTeams];
  const usedGroup = new Array<boolean>(12).fill(false);
  const assignment = new Array<number>(12).fill(-1);

  // 为每个团队生成候选组顺序
  const baseOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const candidateOrders = teams.map(() => (randomize ? shuffle(baseOrder) : [...baseOrder]));

  const solve = (assignedCount: number): boolean => {
    if (assignedCount === 12) return true;

    // 最小剩余值（MRV）启发式：优先分配合法可选组最少的球队，极速剪枝
    let bestTeamIdx = -1;
    let bestOptions: number[] = [];

    for (let i = 0; i < 12; i++) {
      if (assignment[i] !== -1) continue;
      const options: number[] = [];
      for (const g of candidateOrders[i]) {
        if (!usedGroup[g] && canAddTeamToGroup(groups[g], teams[i])) {
          options.push(g);
        }
      }
      if (options.length === 0) return false;
      if (bestTeamIdx === -1 || options.length < bestOptions.length) {
        bestTeamIdx = i;
        bestOptions = options;
        if (options.length === 1) break;
      }
    }

    for (const g of bestOptions) {
      assignment[bestTeamIdx] = g;
      usedGroup[g] = true;
      if (solve(assignedCount + 1)) return true;
      assignment[bestTeamIdx] = -1;
      usedGroup[g] = false;
    }
    return false;
  };

  if (!solve(0)) return false;

  for (let i = 0; i < 12; i++) {
    groups[assignment[i]].push(teams[i]);
  }
  return true;
}

/**
 * 执行 48 队 12 组大洲回避分档抽签。
 * @param randomize 为 false 时生成确定性初始分组（供 SSR 零水合误差首屏展示）
 */
export function drawWorldCupGroups(randomize = true): WorldCupTeam[][] {
  const pot1 = WORLD_CUP_TEAMS.filter((t) => t.pot === 1);
  const pot2 = WORLD_CUP_TEAMS.filter((t) => t.pot === 2);
  const pot3 = WORLD_CUP_TEAMS.filter((t) => t.pot === 3);
  const pot4 = WORLD_CUP_TEAMS.filter((t) => t.pot === 4);

  const maxAttempts = randomize ? 40 : 1;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const p1 = randomize ? shuffle(pot1) : [...pot1];
    const groups: WorldCupTeam[][] = p1.map((team) => [team]);

    if (
      assignPotWithBacktracking(groups, pot2, randomize) &&
      assignPotWithBacktracking(groups, pot3, randomize) &&
      assignPotWithBacktracking(groups, pot4, randomize) &&
      validateGroupDraw(groups)
    ) {
      return groups;
    }
  }

  // 兜底：若极端随机路径回退超限，用确定性回溯保证必然返回 100% 合法分组
  const fallbackGroups: WorldCupTeam[][] = pot1.map((team) => [team]);
  assignPotWithBacktracking(fallbackGroups, pot2, false);
  assignPotWithBacktracking(fallbackGroups, pot3, false);
  assignPotWithBacktracking(fallbackGroups, pot4, false);
  return fallbackGroups;
}

/** 模拟单场常规 90 分钟比分 */
export function simulateGroupMatchScore(
  home: WorldCupTeam,
  away: WorldCupTeam,
  randomize: boolean
): [number, number] {
  const [lHome, lAway] = expectedGoalsPair(home.elo, away.elo);
  if (!randomize) {
    // 确定性初始比分：贴近期望进球且避免全场 0-0 / 1-1 单调
    const hg = Math.max(0, Math.round(lHome));
    const ag = Math.max(0, Math.round(lAway));
    if (hg === ag && Math.abs(home.elo - away.elo) >= 85) {
      return home.elo > away.elo ? [hg + 1, ag] : [hg, ag + 1];
    }
    return [hg, ag];
  }
  return [samplePoisson(lHome), samplePoisson(lAway)];
}

/** 为 12 个小组生成全部 72 场小组赛 */
export function simulateAllGroupMatches(
  groups: readonly (readonly WorldCupTeam[])[],
  randomize: boolean
): GroupMatch[][] {
  const schedule: readonly [number, number, 1 | 2 | 3][] = [
    [0, 1, 1],
    [2, 3, 1],
    [0, 2, 2],
    [1, 3, 2],
    [0, 3, 3],
    [1, 2, 3],
  ];

  return groups.map((groupTeams, groupIndex) =>
    schedule.map(([hIdx, aIdx, matchday], mIdx) => {
      const home = groupTeams[hIdx];
      const away = groupTeams[aIdx];
      const [homeGoals, awayGoals] = simulateGroupMatchScore(home, away, randomize);
      return {
        id: `g-${groupIndex}-${mIdx}`,
        groupIndex,
        matchday,
        homeId: home.id,
        awayId: away.id,
        homeGoals,
        awayGoals,
      };
    })
  );
}

/** 计算单组积分榜（按积分 -> 净胜球 -> 进球数 -> 直接交锋 -> Elo 排序） */
export function computeGroupStandings(
  groupIndex: number,
  teams: readonly WorldCupTeam[],
  matches: readonly GroupMatch[]
): GroupStanding[] {
  const letter = GROUP_LETTERS[groupIndex];
  const stats = new Map<string, GroupStanding>();

  for (const team of teams) {
    stats.set(team.id, {
      team,
      groupIndex,
      groupLetter: letter,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      points: 0,
      position: 1,
      qualified: false,
    });
  }

  for (const m of matches) {
    const home = stats.get(m.homeId);
    const away = stats.get(m.awayId);
    if (!home || !away) continue;
    home.played += 1;
    away.played += 1;
    home.gf += m.homeGoals;
    home.ga += m.awayGoals;
    away.gf += m.awayGoals;
    away.ga += m.homeGoals;
    if (m.homeGoals > m.awayGoals) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
    } else if (m.homeGoals < m.awayGoals) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }
  }

  const list = Array.from(stats.values()).map((row) => ({
    ...row,
    gd: row.gf - row.ga,
  }));

  const headToHeadDiff = (idA: string, idB: string): number => {
    const match = matches.find(
      (m) => (m.homeId === idA && m.awayId === idB) || (m.homeId === idB && m.awayId === idA)
    );
    if (!match) return 0;
    if (match.homeId === idA) return match.homeGoals - match.awayGoals;
    return match.awayGoals - match.homeGoals;
  };

  list.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    const h2h = headToHeadDiff(a.team.id, b.team.id);
    if (h2h !== 0) return -h2h;
    if (b.team.elo !== a.team.elo) return b.team.elo - a.team.elo;
    return a.team.code.localeCompare(b.team.code);
  });

  return list.map((row, idx) => ({
    ...row,
    position: (idx + 1) as 1 | 2 | 3 | 4,
    qualified: idx < 2,
  }));
}

/** 对 12 支小组第三名进行排序并标记前 8 支晋级球队 */
export function rankBestThirdPlaces(allStandings: readonly (readonly GroupStanding[])[]): GroupStanding[] {
  const thirds = allStandings.map((st) => st[2]);
  const sorted = [...thirds].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    if (b.won !== a.won) return b.won - a.won;
    if (b.team.elo !== a.team.elo) return b.team.elo - a.team.elo;
    return a.groupIndex - b.groupIndex;
  });

  return sorted.map((row, idx) => ({
    ...row,
    qualified: idx < 8,
    qualifiedViaThird: idx < 8,
  }));
}

/** 模拟点球大战 */
function simulatePenalties(
  home: WorldCupTeam,
  away: WorldCupTeam,
  randomize: boolean
): [number, number] {
  if (!randomize) {
    return home.elo >= away.elo ? [5, 4] : [4, 5];
  }
  const edge = Math.max(-0.04, Math.min(0.04, (home.elo - away.elo) / 4000));
  const pHome = 0.76 + edge;
  const pAway = 0.76 - edge;
  let sHome = 0;
  let sAway = 0;

  for (let kick = 0; kick < 5; kick++) {
    if (randomUnit() < pHome) sHome += 1;
    const remHome = 4 - kick;
    const remAway = 5 - kick;
    if (sHome > sAway + remAway || sAway > sHome + remHome) break;

    if (randomUnit() < pAway) sAway += 1;
    const remAfter = 4 - kick;
    if (sHome > sAway + remAfter || sAway > sHome + remAfter) break;
  }

  let guard = 0;
  while (sHome === sAway && guard < 20) {
    guard += 1;
    const hGoal = randomUnit() < pHome ? 1 : 0;
    const aGoal = randomUnit() < pAway ? 1 : 0;
    sHome += hGoal;
    sAway += aGoal;
  }
  if (sHome === sAway) {
    if (randomInt(2) === 0) sHome += 1;
    else sAway += 1;
  }
  return [sHome, sAway];
}

/** 模拟单场淘汰赛（含加时与点球） */
export function simulateKnockoutMatch(
  id: string,
  round: KnockoutRoundKey,
  slotIndex: number,
  label: string,
  homeId: string,
  awayId: string,
  randomize: boolean
): KnockoutMatch {
  const home = TEAM_BY_ID[homeId];
  const away = TEAM_BY_ID[awayId];
  const [lHome, lAway] = expectedGoalsPair(home.elo, away.elo);

  let homeGoals: number;
  let awayGoals: number;
  let extraTime = false;
  let penHome: number | undefined;
  let penAway: number | undefined;

  if (!randomize) {
    homeGoals = Math.max(0, Math.round(lHome));
    awayGoals = Math.max(0, Math.round(lAway));
    if (homeGoals === awayGoals) {
      extraTime = true;
      if (Math.abs(home.elo - away.elo) >= 70) {
        if (home.elo > away.elo) homeGoals += 1;
        else awayGoals += 1;
      } else {
        [penHome, penAway] = simulatePenalties(home, away, false);
      }
    }
  } else {
    homeGoals = samplePoisson(lHome);
    awayGoals = samplePoisson(lAway);
    if (homeGoals === awayGoals) {
      extraTime = true;
      homeGoals += samplePoisson(lHome / 3);
      awayGoals += samplePoisson(lAway / 3);
      if (homeGoals === awayGoals) {
        [penHome, penAway] = simulatePenalties(home, away, true);
      }
    }
  }

  const homeWins =
    homeGoals > awayGoals ||
    (homeGoals === awayGoals && (penHome ?? 0) > (penAway ?? 0));

  return {
    id,
    round,
    slotIndex,
    label,
    homeId,
    awayId,
    homeGoals,
    awayGoals,
    extraTime,
    penHome,
    penAway,
    winnerId: homeWins ? homeId : awayId,
    loserId: homeWins ? awayId : homeId,
  };
}

/**
 * 为 8 支面对第三名的小组头名匹配 8 支晋级第三名，确保 32 强不出现同组重逢。
 */
function pairWinnersWithThirds(
  winnerGroupIndices: readonly number[],
  qualifyingThirds: readonly GroupStanding[]
): GroupStanding[] {
  const used = new Array<boolean>(8).fill(false);
  const result = new Array<GroupStanding>(8);

  const backtrack = (slot: number): boolean => {
    if (slot === 8) return true;
    const forbiddenGroup = winnerGroupIndices[slot];
    for (let i = 0; i < 8; i++) {
      if (used[i]) continue;
      if (qualifyingThirds[i].groupIndex === forbiddenGroup) continue;
      used[i] = true;
      result[slot] = qualifyingThirds[i];
      if (backtrack(slot + 1)) return true;
      used[i] = false;
    }
    return false;
  };

  if (backtrack(0)) return result;
  return [...qualifyingThirds];
}

/** 根据小组积分榜与 8 支最佳第三名构建并模拟完整 32 强淘汰赛树 */
export function buildKnockoutBracket(
  groups: readonly GroupData[],
  thirdPlaceTable: readonly GroupStanding[],
  randomize: boolean
): {
  knockout: Record<KnockoutRoundKey, KnockoutMatch[]>;
  championId: string;
  runnerUpId: string;
  thirdPlaceId: string;
} {
  const w = (idx: number) => groups[idx].standings[0].team.id;
  const r = (idx: number) => groups[idx].standings[1].team.id;
  const top8Thirds = thirdPlaceTable.slice(0, 8);

  // 8 支迎战第三名的小组第一：A(0), B(1), D(3), E(4), G(6), I(8), K(10), L(11)
  const winnerSlotsForThird = [0, 1, 3, 4, 6, 8, 10, 11];
  const matchedThirds = pairWinnersWithThirds(winnerSlotsForThird, top8Thirds);

  const r32Pairs: [string, string, string][] = [
    ['1A vs 3rd', w(0), matchedThirds[0].team.id],
    ['2A vs 2B', r(0), r(1)],
    ['1C vs 2F', w(2), r(5)],
    ['1E vs 3rd', w(4), matchedThirds[3].team.id],
    ['1B vs 3rd', w(1), matchedThirds[1].team.id],
    ['1F vs 2C', w(5), r(2)],
    ['2D vs 2G', r(3), r(6)],
    ['1D vs 3rd', w(3), matchedThirds[2].team.id],
    ['1G vs 3rd', w(6), matchedThirds[4].team.id],
    ['1H vs 2J', w(7), r(9)],
    ['2E vs 2I', r(4), r(8)],
    ['1I vs 3rd', w(8), matchedThirds[5].team.id],
    ['1J vs 2H', w(9), r(7)],
    ['1K vs 3rd', w(10), matchedThirds[6].team.id],
    ['2K vs 2L', r(10), r(11)],
    ['1L vs 3rd', w(11), matchedThirds[7].team.id],
  ];

  const r32 = r32Pairs.map(([label, homeId, awayId], idx) =>
    simulateKnockoutMatch(`r32-${idx}`, 'r32', idx, label, homeId, awayId, randomize)
  );

  const r16 = Array.from({ length: 8 }, (_, idx) =>
    simulateKnockoutMatch(
      `r16-${idx}`,
      'r16',
      idx,
      `R16 #${idx + 1}`,
      r32[idx * 2].winnerId,
      r32[idx * 2 + 1].winnerId,
      randomize
    )
  );

  const qf = Array.from({ length: 4 }, (_, idx) =>
    simulateKnockoutMatch(
      `qf-${idx}`,
      'qf',
      idx,
      `QF #${idx + 1}`,
      r16[idx * 2].winnerId,
      r16[idx * 2 + 1].winnerId,
      randomize
    )
  );

  const sf = Array.from({ length: 2 }, (_, idx) =>
    simulateKnockoutMatch(
      `sf-${idx}`,
      'sf',
      idx,
      `SF #${idx + 1}`,
      qf[idx * 2].winnerId,
      qf[idx * 2 + 1].winnerId,
      randomize
    )
  );

  const thirdPlace = [
    simulateKnockoutMatch(
      'third-0',
      'thirdPlace',
      0,
      '3rd Place',
      sf[0].loserId,
      sf[1].loserId,
      randomize
    ),
  ];

  const final = [
    simulateKnockoutMatch('final-0', 'final', 0, 'Final', sf[0].winnerId, sf[1].winnerId, randomize),
  ];

  return {
    knockout: { r32, r16, qf, sf, thirdPlace, final },
    championId: final[0].winnerId,
    runnerUpId: final[0].loserId,
    thirdPlaceId: thirdPlace[0].winnerId,
  };
}

/** 基于已有分组与小组赛结果装配完整赛事状态 */
export function assembleTournament(
  rawGroups: readonly (readonly WorldCupTeam[])[],
  groupMatches: readonly (readonly GroupMatch[])[],
  randomizeKnockout: boolean
): TournamentState {
  const initialStandings = rawGroups.map((teams, idx) =>
    computeGroupStandings(idx, teams, groupMatches[idx])
  );
  const thirdPlaceTable = rankBestThirdPlaces(initialStandings);
  const qualifyingThirdIds = new Set(thirdPlaceTable.slice(0, 8).map((row) => row.team.id));

  const groups: GroupData[] = rawGroups.map((teams, idx) => ({
    index: idx,
    letter: GROUP_LETTERS[idx],
    teams: [...teams],
    matches: groupMatches[idx].map((m) => ({ ...m })),
    standings: initialStandings[idx].map((row) => ({
      ...row,
      qualified: row.position <= 2 || qualifyingThirdIds.has(row.team.id),
      qualifiedViaThird: row.position === 3 && qualifyingThirdIds.has(row.team.id),
    })),
  }));

  const { knockout, championId, runnerUpId, thirdPlaceId } = buildKnockoutBracket(
    groups,
    thirdPlaceTable,
    randomizeKnockout
  );

  return {
    groups,
    thirdPlaceTable,
    knockout,
    championId,
    runnerUpId,
    thirdPlaceId,
    drawValid: validateGroupDraw(rawGroups),
  };
}

/** 生成完整赛事（randomize=false 供 SSR 确定性首屏；randomize=true 走 Web Crypto 真随机） */
export function createTournament(randomize = true): TournamentState {
  const rawGroups = drawWorldCupGroups(randomize);
  const groupMatches = simulateAllGroupMatches(rawGroups, randomize);
  return assembleTournament(rawGroups, groupMatches, randomize);
}

/** 保留当前 12 组分组，仅重新模拟全部 104 场比赛 */
export function resimulateMatchesOnly(current: TournamentState): TournamentState {
  const rawGroups = current.groups.map((g) => g.teams);
  const groupMatches = simulateAllGroupMatches(rawGroups, true);
  return assembleTournament(rawGroups, groupMatches, true);
}

/** 手动微调某场小组赛比分后重算积分榜、最佳第三与 32 强淘汰赛 */
export function updateGroupMatchScore(
  current: TournamentState,
  groupIndex: number,
  matchId: string,
  homeGoals: number,
  awayGoals: number
): TournamentState {
  const clampedHome = Math.max(0, Math.min(15, homeGoals));
  const clampedAway = Math.max(0, Math.min(15, awayGoals));

  const rawGroups = current.groups.map((g) => g.teams);
  const updatedMatches = current.groups.map((g, idx) =>
    idx !== groupIndex
      ? g.matches
      : g.matches.map((m) =>
          m.id === matchId
            ? { ...m, homeGoals: clampedHome, awayGoals: clampedAway, edited: true }
            : m
        )
  );

  return assembleTournament(rawGroups, updatedMatches, false);
}

/** 手动微调某场淘汰赛比分（或平局点球胜者）并级联推进后续轮次 */
export function updateKnockoutMatchScore(
  current: TournamentState,
  round: KnockoutRoundKey,
  matchId: string,
  homeGoals: number,
  awayGoals: number,
  preferHomePen?: boolean
): TournamentState {
  const clampedHome = Math.max(0, Math.min(15, homeGoals));
  const clampedAway = Math.max(0, Math.min(15, awayGoals));

  const knockout: Record<KnockoutRoundKey, KnockoutMatch[]> = {
    r32: current.knockout.r32.map((m) => ({ ...m })),
    r16: current.knockout.r16.map((m) => ({ ...m })),
    qf: current.knockout.qf.map((m) => ({ ...m })),
    sf: current.knockout.sf.map((m) => ({ ...m })),
    thirdPlace: current.knockout.thirdPlace.map((m) => ({ ...m })),
    final: current.knockout.final.map((m) => ({ ...m })),
  };

  const applyScore = (match: KnockoutMatch): KnockoutMatch => {
    let penHome: number | undefined;
    let penAway: number | undefined;
    let extraTime = false;
    let winnerId: string;
    let loserId: string;

    if (clampedHome > clampedAway) {
      winnerId = match.homeId;
      loserId = match.awayId;
    } else if (clampedAway > clampedHome) {
      winnerId = match.awayId;
      loserId = match.homeId;
    } else {
      extraTime = true;
      const homeWins =
        preferHomePen !== undefined
          ? preferHomePen
          : match.penHome !== undefined && match.penAway !== undefined
            ? match.penHome >= match.penAway
            : TEAM_BY_ID[match.homeId].elo >= TEAM_BY_ID[match.awayId].elo;
      penHome = homeWins ? 5 : 4;
      penAway = homeWins ? 4 : 5;
      winnerId = homeWins ? match.homeId : match.awayId;
      loserId = homeWins ? match.awayId : match.homeId;
    }

    return {
      ...match,
      homeGoals: clampedHome,
      awayGoals: clampedAway,
      extraTime,
      penHome,
      penAway,
      winnerId,
      loserId,
      edited: true,
    };
  };

  knockout[round] = knockout[round].map((m) => (m.id === matchId ? applyScore(m) : m));

  // 级联刷新下游轮次对阵（仅当对阵双方发生变化时重算该场）
  const syncNextRound = (
    prevRound: KnockoutMatch[],
    nextKey: KnockoutRoundKey,
    useLoser = false
  ) => {
    const nextList = knockout[nextKey];
    for (let i = 0; i < nextList.length; i++) {
      const m = nextList[i];
      const expectedHome = useLoser ? prevRound[i * 2].loserId : prevRound[i * 2].winnerId;
      const expectedAway = useLoser ? prevRound[i * 2 + 1].loserId : prevRound[i * 2 + 1].winnerId;
      if (m.homeId !== expectedHome || m.awayId !== expectedAway) {
        nextList[i] = simulateKnockoutMatch(
          m.id,
          nextKey,
          m.slotIndex,
          m.label,
          expectedHome,
          expectedAway,
          false
        );
      }
    }
  };

  if (round === 'r32') {
    syncNextRound(knockout.r32, 'r16');
    syncNextRound(knockout.r16, 'qf');
    syncNextRound(knockout.qf, 'sf');
    syncNextRound(knockout.sf, 'thirdPlace', true);
    syncNextRound(knockout.sf, 'final');
  } else if (round === 'r16') {
    syncNextRound(knockout.r16, 'qf');
    syncNextRound(knockout.qf, 'sf');
    syncNextRound(knockout.sf, 'thirdPlace', true);
    syncNextRound(knockout.sf, 'final');
  } else if (round === 'qf') {
    syncNextRound(knockout.qf, 'sf');
    syncNextRound(knockout.sf, 'thirdPlace', true);
    syncNextRound(knockout.sf, 'final');
  } else if (round === 'sf') {
    syncNextRound(knockout.sf, 'thirdPlace', true);
    syncNextRound(knockout.sf, 'final');
  }

  return {
    ...current,
    knockout,
    championId: knockout.final[0].winnerId,
    runnerUpId: knockout.final[0].loserId,
    thirdPlaceId: knockout.thirdPlace[0].winnerId,
  };
}

/**
 * 1,000 次蒙特卡洛夺冠与晋级概率模拟。
 * @param fixedGroups 传入当前 12 组时按固定分组模拟；传 null 时每轮重抽大洲回避分组
 */
export function runMonteCarloSimulation(
  fixedGroups: readonly (readonly WorldCupTeam[])[] | null,
  runs = 1000
): MonteCarloRow[] {
  const counts = new Map<
    string,
    { r32: number; qf: number; sf: number; final: number; title: number; totalPts: number }
  >();

  for (const team of WORLD_CUP_TEAMS) {
    counts.set(team.id, { r32: 0, qf: 0, sf: 0, final: 0, title: 0, totalPts: 0 });
  }

  for (let run = 0; run < runs; run++) {
    const rawGroups = fixedGroups ?? drawWorldCupGroups(true);
    const matches = simulateAllGroupMatches(rawGroups, true);
    const standings = rawGroups.map((teams, idx) => computeGroupStandings(idx, teams, matches[idx]));
    const thirds = rankBestThirdPlaces(standings);
    const top8Thirds = thirds.slice(0, 8);

    // 累加积分
    for (let g = 0; g < 12; g++) {
      for (let pos = 0; pos < 4; pos++) {
        const row = standings[g][pos];
        const bucket = counts.get(row.team.id);
        if (bucket) bucket.totalPts += row.points;
      }
    }

    const w = (idx: number) => standings[idx][0].team.id;
    const r = (idx: number) => standings[idx][1].team.id;
    const winnerSlotsForThird = [0, 1, 3, 4, 6, 8, 10, 11];
    const matchedThirds = pairWinnersWithThirds(winnerSlotsForThird, top8Thirds);

    const r32Teams: [string, string][] = [
      [w(0), matchedThirds[0].team.id],
      [r(0), r(1)],
      [w(2), r(5)],
      [w(4), matchedThirds[3].team.id],
      [w(1), matchedThirds[1].team.id],
      [w(5), r(2)],
      [r(3), r(6)],
      [w(3), matchedThirds[2].team.id],
      [w(6), matchedThirds[4].team.id],
      [w(7), r(9)],
      [r(4), r(8)],
      [w(8), matchedThirds[5].team.id],
      [w(9), r(7)],
      [w(10), matchedThirds[6].team.id],
      [r(10), r(11)],
      [w(11), matchedThirds[7].team.id],
    ];

    const fastWinner = (idA: string, idB: string): string => {
      const a = TEAM_BY_ID[idA];
      const b = TEAM_BY_ID[idB];
      const [la, lb] = expectedGoalsPair(a.elo, b.elo);
      let ga = samplePoisson(la);
      let gb = samplePoisson(lb);
      if (ga === gb) {
        ga += samplePoisson(la / 3);
        gb += samplePoisson(lb / 3);
      }
      if (ga !== gb) return ga > gb ? idA : idB;
      const [pa, pb] = simulatePenalties(a, b, true);
      return pa > pb ? idA : idB;
    };

    const r16Teams: string[] = [];
    for (let i = 0; i < 16; i++) {
      const [a, b] = r32Teams[i];
      counts.get(a)!.r32 += 1;
      counts.get(b)!.r32 += 1;
      r16Teams.push(fastWinner(a, b));
    }

    const qfTeams: string[] = [];
    for (let i = 0; i < 8; i++) {
      const winner = fastWinner(r16Teams[i * 2], r16Teams[i * 2 + 1]);
      counts.get(winner)!.qf += 1;
      qfTeams.push(winner);
    }

    const sfTeams: string[] = [];
    for (let i = 0; i < 4; i++) {
      const winner = fastWinner(qfTeams[i * 2], qfTeams[i * 2 + 1]);
      counts.get(winner)!.sf += 1;
      sfTeams.push(winner);
    }

    const finalTeams: string[] = [];
    for (let i = 0; i < 2; i++) {
      const winner = fastWinner(sfTeams[i * 2], sfTeams[i * 2 + 1]);
      counts.get(winner)!.final += 1;
      finalTeams.push(winner);
    }

    const champ = fastWinner(finalTeams[0], finalTeams[1]);
    counts.get(champ)!.title += 1;
  }

  const rows: MonteCarloRow[] = WORLD_CUP_TEAMS.map((team) => {
    const c = counts.get(team.id)!;
    return {
      team,
      r32Pct: (c.r32 / runs) * 100,
      qfPct: (c.qf / runs) * 100,
      sfPct: (c.sf / runs) * 100,
      finalPct: (c.final / runs) * 100,
      titlePct: (c.title / runs) * 100,
      avgPoints: c.totalPts / runs,
    };
  });

  rows.sort((a, b) => {
    if (b.titlePct !== a.titlePct) return b.titlePct - a.titlePct;
    if (b.finalPct !== a.finalPct) return b.finalPct - a.finalPct;
    if (b.r32Pct !== a.r32Pct) return b.r32Pct - a.r32Pct;
    return b.team.elo - a.team.elo;
  });

  return rows;
}
