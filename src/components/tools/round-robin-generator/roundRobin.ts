import { shuffle } from '@/utils/random';

export const MIN_TEAMS = 3;
export const MAX_TEAMS = 24;
export const DEFAULT_QUICK_COUNT = 8;

export const WIN_POINTS = 3;
export const DRAW_POINTS = 1;
export const LOSS_POINTS = 0;

export type RoundRobinFormat = 'single' | 'double';
export type SeedMode = 'random' | 'ordered';

export interface TeamEntry {
  index: number;
  name: string;
}

export interface Match {
  id: string;
  round: number;
  leg: 1 | 2;
  matchNumber: number;
  home: number;
  away: number;
}

export interface Round {
  round: number;
  leg: 1 | 2;
  matches: Match[];
  /** 奇数队伍时本轮轮空的队伍下标，偶数队伍为 null */
  byeTeam: number | null;
}

export interface Schedule {
  teams: TeamEntry[];
  format: RoundRobinFormat;
  rounds: Round[];
  totalMatches: number;
  hasBye: boolean;
}

export interface MatchScore {
  home: string;
  away: string;
}

export type ScoresMap = Record<string, MatchScore>;

export interface StandingRow {
  teamIndex: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface TeamFixture {
  round: number;
  leg: 1 | 2;
  match: Match | null;
  isHome: boolean;
  opponent: number | null;
  isBye: boolean;
}

export interface RoundRobinMathRow {
  teams: number;
  matchesPerRound: number;
  singleRounds: number;
  singleMatches: number;
  doubleRounds: number;
  doubleMatches: number;
  hasBye: boolean;
}

/** 计算给定队伍数 N 的精确循环赛数学参数 */
export function getRoundRobinMath(teams: number): RoundRobinMathRow {
  const hasBye = teams % 2 === 1;
  const singleRounds = hasBye ? teams : teams - 1;
  const singleMatches = (teams * (teams - 1)) / 2;
  return {
    teams,
    matchesPerRound: Math.floor(teams / 2),
    singleRounds,
    singleMatches,
    doubleRounds: singleRounds * 2,
    doubleMatches: singleMatches * 2,
    hasBye,
  };
}

/**
 * 使用经典 Berger 圆桌算法（FIDE Circle Method）生成单循环或双循环赛程：
 * - 每两支队伍在单循环中恰好交手 1 次（双循环 2 次且主客场互换）
 * - 每轮每支队伍至多出场 1 次；奇数队伍时每轮 1 队轮空，整轮周期内每队恰好轮空 1 次
 * - 主客场分布严格均衡（奇数队主客场完全相等且无连主/连客，偶数队主客差不超过 1 且打破最小化）
 */
export function createSchedule(
  names: string[],
  format: RoundRobinFormat,
  seedMode: SeedMode
): Schedule {
  if (names.length < MIN_TEAMS || names.length > MAX_TEAMS) {
    throw new RangeError(`Team count must be between ${MIN_TEAMS} and ${MAX_TEAMS}.`);
  }

  const orderedNames = seedMode === 'random' ? shuffle(names) : [...names];
  const teams: TeamEntry[] = orderedNames.map((name, index) => ({ index, name }));
  const n = teams.length;
  const isOdd = n % 2 === 1;
  const size = isOdd ? n + 1 : n;
  const singleRoundCount = size - 1;
  const half = size / 2;

  // 固定枢轴：偶数队固定最后一支队伍，奇数队固定为轮空占位（null）
  const fixed: number | null = isOdd ? null : n - 1;
  const ring: number[] = Array.from({ length: singleRoundCount }, (_, index) => index);

  const firstLegRounds: Round[] = [];

  for (let r = 0; r < singleRoundCount; r += 1) {
    // Berger 步长旋转：gcd(half, 2 * half - 1) === 1，保证每个元素恰好经过 0 号位一次
    const offset = (r * half) % singleRoundCount;
    const rotated = (position: number): number => ring[(offset + position) % singleRoundCount];

    const matches: Match[] = [];
    let byeTeam: number | null = null;
    let matchNumber = 1;

    const topTeam = rotated(0);
    if (fixed === null) {
      byeTeam = topTeam;
    } else {
      const home = r % 2 === 0 ? topTeam : fixed;
      const away = r % 2 === 0 ? fixed : topTeam;
      matches.push({
        id: `r${r + 1}-m${matchNumber}`,
        round: r + 1,
        leg: 1,
        matchNumber,
        home,
        away,
      });
      matchNumber += 1;
    }

    for (let k = 1; k < half; k += 1) {
      const home = rotated(k);
      const away = rotated(singleRoundCount - k);
      matches.push({
        id: `r${r + 1}-m${matchNumber}`,
        round: r + 1,
        leg: 1,
        matchNumber,
        home,
        away,
      });
      matchNumber += 1;
    }

    firstLegRounds.push({
      round: r + 1,
      leg: 1,
      matches,
      byeTeam,
    });
  }

  const rounds: Round[] =
    format === 'double'
      ? [
          ...firstLegRounds,
          ...firstLegRounds.map((leg1) => {
            const roundNumber = leg1.round + singleRoundCount;
            return {
              round: roundNumber,
              leg: 2 as const,
              byeTeam: leg1.byeTeam,
              matches: leg1.matches.map((match) => ({
                id: `r${roundNumber}-m${match.matchNumber}`,
                round: roundNumber,
                leg: 2 as const,
                matchNumber: match.matchNumber,
                home: match.away,
                away: match.home,
              })),
            };
          }),
        ]
      : firstLegRounds;

  const singleMatches = (n * (n - 1)) / 2;
  return {
    teams,
    format,
    rounds,
    totalMatches: format === 'double' ? singleMatches * 2 : singleMatches,
    hasBye: isOdd,
  };
}

/** 解析非负整数比分；无效或空值返回 null */
export function parseScore(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{1,4}$/.test(trimmed)) return null;
  return Number.parseInt(trimmed, 10);
}

/** 获取一场比赛的完整有效比分（主客均已填合法非负整数） */
export function getResolvedScore(
  score: MatchScore | undefined
): { home: number; away: number } | null {
  const home = parseScore(score?.home);
  const away = parseScore(score?.away);
  if (home === null || away === null) return null;
  return { home, away };
}

/** 统计已完整录入比分的场次 */
export function countScoredMatches(schedule: Schedule, scores: ScoresMap): number {
  let count = 0;
  for (const round of schedule.rounds) {
    for (const match of round.matches) {
      if (getResolvedScore(scores[match.id]) !== null) {
        count += 1;
      }
    }
  }
  return count;
}

/** 根据已录入比分实时计算积分榜（胜 3 分、平 1 分、负 0 分） */
export function computeStandings(schedule: Schedule, scores: ScoresMap): StandingRow[] {
  const rows: StandingRow[] = schedule.teams.map((team) => ({
    teamIndex: team.index,
    name: team.name,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  }));

  for (const round of schedule.rounds) {
    for (const match of round.matches) {
      const resolved = getResolvedScore(scores[match.id]);
      if (!resolved) continue;

      const homeRow = rows[match.home];
      const awayRow = rows[match.away];
      if (!homeRow || !awayRow) continue;

      homeRow.played += 1;
      awayRow.played += 1;
      homeRow.goalsFor += resolved.home;
      homeRow.goalsAgainst += resolved.away;
      awayRow.goalsFor += resolved.away;
      awayRow.goalsAgainst += resolved.home;

      if (resolved.home > resolved.away) {
        homeRow.won += 1;
        homeRow.points += WIN_POINTS;
        awayRow.lost += 1;
        awayRow.points += LOSS_POINTS;
      } else if (resolved.home < resolved.away) {
        awayRow.won += 1;
        awayRow.points += WIN_POINTS;
        homeRow.lost += 1;
        homeRow.points += LOSS_POINTS;
      } else {
        homeRow.drawn += 1;
        awayRow.drawn += 1;
        homeRow.points += DRAW_POINTS;
        awayRow.points += DRAW_POINTS;
      }
    }
  }

  for (const row of rows) {
    row.goalDifference = row.goalsFor - row.goalsAgainst;
  }

  return rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    if (b.won !== a.won) return b.won - a.won;
    return a.teamIndex - b.teamIndex;
  });
}

/** 获取指定单支队伍在全部轮次中的赛程列表 */
export function getTeamFixtures(schedule: Schedule, teamIndex: number): TeamFixture[] {
  return schedule.rounds.map((round) => {
    if (round.byeTeam === teamIndex) {
      return {
        round: round.round,
        leg: round.leg,
        match: null,
        isHome: false,
        opponent: null,
        isBye: true,
      };
    }

    const match =
      round.matches.find((item) => item.home === teamIndex || item.away === teamIndex) ?? null;

    if (!match) {
      return {
        round: round.round,
        leg: round.leg,
        match: null,
        isHome: false,
        opponent: null,
        isBye: true,
      };
    }

    const isHome = match.home === teamIndex;
    return {
      round: round.round,
      leg: round.leg,
      match,
      isHome,
      opponent: isHome ? match.away : match.home,
      isBye: false,
    };
  });
}

/** 按人数生成 Team 1..N 名单文本 */
export function buildQuickTeamList(count: number, formatTeamName: (number: number) => string): string {
  const safeCount = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, Math.round(count)));
  return Array.from({ length: safeCount }, (_, index) => formatTeamName(index + 1)).join('\n');
}
