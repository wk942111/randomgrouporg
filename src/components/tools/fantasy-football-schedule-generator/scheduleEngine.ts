import { shuffle } from '@/utils/random';
import { createPrivateHash } from '@/utils/privateHash';

export type TeamCount = 8 | 10 | 12 | 14 | 16;
export type DivisionCount = 1 | 2 | 3 | 4;
export type RegularWeeks = 13 | 14;
export type PlayoffTeams = 4 | 6 | 8;

export const TEAM_COUNT_OPTIONS: readonly TeamCount[] = [8, 10, 12, 14, 16];
export const REGULAR_WEEKS_OPTIONS: readonly RegularWeeks[] = [13, 14];
export const PLAYOFF_TEAMS_OPTIONS: readonly PlayoffTeams[] = [4, 6, 8];

export const fantasyScheduleHash = createPrivateHash('#ff=', '__rg_ff_schedule_hash');

export interface ScheduleConfig {
  teamCount: TeamCount;
  divisions: DivisionCount;
  regularWeeks: RegularWeeks;
  playoffTeams: PlayoffTeams;
  teamNames: string[];
}

export interface LeagueTeam {
  id: number;
  name: string;
  divisionIndex: number;
  seedOrder: number;
}

export interface Matchup {
  week: number;
  homeId: number;
  awayId: number;
  isDivisional: boolean;
}

export interface WeekSchedule {
  week: number;
  matchups: Matchup[];
}

export interface TeamBalanceRow {
  teamId: number;
  teamName: string;
  divisionIndex: number;
  homeGames: number;
  awayGames: number;
  divisionGames: number;
  nonDivisionGames: number;
  uniqueOpponents: number;
}

export interface BackToBackConflict {
  week: number;
  teamA: number;
  teamB: number;
}

export interface ScheduleDiagnostics {
  teamBalances: TeamBalanceRow[];
  headToHead: number[][];
  maxHomeAwayDiff: number;
  backToBackConflicts: BackToBackConflict[];
  totalDivisionalGames: number;
  totalNonDivisionalGames: number;
  minDivisionMeetings: number;
  maxDivisionMeetings: number;
}

export interface PlayoffMatchupSlot {
  labelKey: 'qf1' | 'qf2' | 'qf3' | 'qf4' | 'wc1' | 'wc2' | 'sf1' | 'sf2' | 'final' | 'third';
  topSeed: string;
  bottomSeed: string;
}

export interface PlayoffRound {
  roundKey: 'wildCard' | 'quarterfinals' | 'semifinals' | 'championship';
  week: number;
  byeSeeds: string[];
  matchups: PlayoffMatchupSlot[];
}

export interface GeneratedSchedule {
  teams: LeagueTeam[];
  divisions: DivisionCount;
  regularWeeks: RegularWeeks;
  playoffTeams: PlayoffTeams;
  weeks: WeekSchedule[];
  playoffs: PlayoffRound[];
  diagnostics: ScheduleDiagnostics;
}

/** 返回指定球队数量下合法的分区数量（1 表示无分区） */
export function getAllowedDivisions(teamCount: TeamCount): readonly DivisionCount[] {
  switch (teamCount) {
    case 8:
    case 10:
    case 14:
      return [1, 2];
    case 12:
      return [1, 2, 3, 4];
    case 16:
      return [1, 2, 4];
  }
}

/** 返回指定球队数量下合法的季后赛名额 */
export function getAllowedPlayoffTeams(teamCount: TeamCount): readonly PlayoffTeams[] {
  if (teamCount === 8) return [4, 6];
  return [4, 6, 8];
}

/** 返回给定队数推荐的默认季后赛名额 */
export function getRecommendedPlayoffTeams(teamCount: TeamCount): PlayoffTeams {
  if (teamCount === 8) return 4;
  if (teamCount === 16) return 8;
  return 6;
}

/** 规范化配置，保证分区数和季后赛名额合法 */
export function normalizeConfig(config: ScheduleConfig): ScheduleConfig {
  const allowedDivisions = getAllowedDivisions(config.teamCount);
  const divisions: DivisionCount = allowedDivisions.includes(config.divisions)
    ? config.divisions
    : allowedDivisions.includes(2)
      ? 2
      : 1;

  const allowedPlayoffs = getAllowedPlayoffTeams(config.teamCount);
  const playoffTeams: PlayoffTeams = allowedPlayoffs.includes(config.playoffTeams)
    ? config.playoffTeams
    : getRecommendedPlayoffTeams(config.teamCount);

  return {
    ...config,
    divisions,
    playoffTeams,
  };
}

interface RawPair {
  home: number;
  away: number;
  isDivisional: boolean;
}

interface OddBergerRound {
  pairs: Array<{ home: number; away: number }>;
  byeTeam: number;
}

/**
 * 标准 Berger 圆桌单循环算法（适用于偶数队）
 * 返回 N - 1 轮，每轮 N / 2 场，主客场严格交替。
 */
function generateEvenBergerRounds(ids: readonly number[]): Array<Array<{ home: number; away: number }>> {
  const n = ids.length;
  if (n < 2 || n % 2 !== 0) return [];

  const rounds: Array<Array<{ home: number; away: number }>> = [];
  const fixed = ids[0];
  const ring = ids.slice(1); // 长度 n - 1

  for (let r = 0; r < n - 1; r++) {
    const pairs: Array<{ home: number; away: number }> = [];
    const opp = ring[0];
    if (r % 2 === 0) {
      pairs.push({ home: fixed, away: opp });
    } else {
      pairs.push({ home: opp, away: fixed });
    }

    const half = n / 2;
    for (let i = 1; i < half; i++) {
      const a = ring[i];
      const b = ring[n - 1 - i];
      if ((r + i) % 2 === 0) {
        pairs.push({ home: a, away: b });
      } else {
        pairs.push({ home: b, away: a });
      }
    }

    rounds.push(pairs);
    // 顺时针旋转 ring
    const last = ring.pop();
    if (last !== undefined) {
      ring.unshift(last);
    }
  }

  return rounds;
}

/**
 * 奇数队 Berger 圆桌算法：加入虚拟 BYE (-1)，返回 M 轮，每轮恰好 1 队轮空。
 */
function generateOddBergerRounds(ids: readonly number[]): OddBergerRound[] {
  const m = ids.length;
  if (m < 3 || m % 2 === 0) return [];

  const withBye = [...ids, -1];
  const evenRounds = generateEvenBergerRounds(withBye);

  return evenRounds.map((pairs) => {
    let byeTeam = -1;
    const realPairs: Array<{ home: number; away: number }> = [];
    for (const pair of pairs) {
      if (pair.home === -1) {
        byeTeam = pair.away;
      } else if (pair.away === -1) {
        byeTeam = pair.home;
      } else {
        realPairs.push(pair);
      }
    }
    return { pairs: realPairs, byeTeam };
  });
}

function flipRound(round: readonly RawPair[]): RawPair[] {
  return round.map((pair) => ({
    home: pair.away,
    away: pair.home,
    isDivisional: pair.isDivisional,
  }));
}

function pairKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function hasBackToBackBetween(prev: readonly RawPair[], next: readonly RawPair[]): boolean {
  const prevSet = new Set(prev.map((p) => pairKey(p.home, p.away)));
  for (const p of next) {
    if (prevSet.has(pairKey(p.home, p.away))) return true;
  }
  return false;
}

/**
 * 确定性检查并修复任何相邻周重复交手（保证 0 Back-to-Back 冲突）。
 */
function eliminateBackToBack(rounds: RawPair[][]): RawPair[][] {
  const ordered = rounds.map((r) => [...r]);
  const count = ordered.length;
  for (let pass = 0; pass < count * 2; pass++) {
    let conflictIdx = -1;
    for (let i = 1; i < count; i++) {
      if (hasBackToBackBetween(ordered[i - 1], ordered[i])) {
        conflictIdx = i;
        break;
      }
    }
    if (conflictIdx === -1) break;

    let swapped = false;
    for (let j = 0; j < count; j++) {
      if (j === conflictIdx || j === conflictIdx - 1) continue;
      // 尝试将 conflictIdx 与 j 交换，验证交换后两个位置及其邻接均无冲突
      const tmp = ordered[conflictIdx];
      ordered[conflictIdx] = ordered[j];
      ordered[j] = tmp;

      const okAtI =
        (conflictIdx === 0 || !hasBackToBackBetween(ordered[conflictIdx - 1], ordered[conflictIdx])) &&
        (conflictIdx === count - 1 || !hasBackToBackBetween(ordered[conflictIdx], ordered[conflictIdx + 1]));
      const okAtJ =
        (j === 0 || !hasBackToBackBetween(ordered[j - 1], ordered[j])) &&
        (j === count - 1 || !hasBackToBackBetween(ordered[j], ordered[j + 1]));

      if (okAtI && okAtJ) {
        swapped = true;
        break;
      }
      // 还原
      ordered[j] = ordered[conflictIdx];
      ordered[conflictIdx] = tmp;
    }
    if (!swapped) break;
  }
  return ordered;
}

/**
 * 主客场均衡微调：不改变对手和周次，仅在需要时翻转个别场次的主客场，
 * 使全联盟每队 |home - away| 尽量 <= 1。
 */
function balanceHomeAway(rounds: RawPair[][], teamCount: number): RawPair[][] {
  const result = rounds.map((r) => r.map((p) => ({ ...p })));
  const homeCount = new Array<number>(teamCount).fill(0);
  const awayCount = new Array<number>(teamCount).fill(0);

  for (const r of result) {
    for (const p of r) {
      homeCount[p.home]++;
      awayCount[p.away]++;
    }
  }

  for (let iter = 0; iter < teamCount * 8; iter++) {
    let improved = false;
    for (const r of result) {
      for (const p of r) {
        const diffBefore =
          Math.abs(homeCount[p.home] - awayCount[p.home]) +
          Math.abs(homeCount[p.away] - awayCount[p.away]);
        const diffAfter =
          Math.abs(homeCount[p.home] - 1 - (awayCount[p.home] + 1)) +
          Math.abs(homeCount[p.away] + 1 - (awayCount[p.away] - 1));
        if (diffAfter < diffBefore) {
          homeCount[p.home]--;
          awayCount[p.home]++;
          homeCount[p.away]++;
          awayCount[p.away]--;
          const prevHome = p.home;
          p.home = p.away;
          p.away = prevHome;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }

  return result;
}

/** 构建两组等长队列之间的全部循环移位跨区轮次 */
function buildCrossShiftRounds(divA: readonly number[], divB: readonly number[], shifts: readonly number[]): RawPair[][] {
  const m = divA.length;
  return shifts.map((shift, roundIdx) => {
    const pairs: RawPair[] = [];
    for (let i = 0; i < m; i++) {
      const a = divA[i];
      const b = divB[(i + shift) % m];
      if ((i + roundIdx) % 2 === 0) {
        pairs.push({ home: a, away: b, isDivisional: false });
      } else {
        pairs.push({ home: b, away: a, isDivisional: false });
      }
    }
    return pairs;
  });
}

/** 构造常规赛对阵表（按分区结构选择精确组合调度策略） */
function buildRegularSeasonRounds(
  divisionGroups: number[][],
  regularWeeks: RegularWeeks,
  randomize: boolean
): RawPair[][] {
  const divCount = divisionGroups.length as DivisionCount;
  const maybeShuffle = <T,>(arr: T[]): T[] => (randomize ? shuffle(arr) : [...arr]);

  // 1. 无分区：纯 Berger 单/双循环
  if (divCount === 1) {
    const allIds = divisionGroups[0];
    const base: RawPair[][] = generateEvenBergerRounds(allIds).map((pairs) =>
      pairs.map((p) => ({ ...p, isDivisional: false }))
    );
    const cycle1 = maybeShuffle(base);
    if (regularWeeks <= cycle1.length) {
      return cycle1.slice(0, regularWeeks);
    }
    const remainder = regularWeeks - cycle1.length;
    const cycle2 = cycle1.slice(0, remainder).map(flipRound);
    return eliminateBackToBack([...cycle1, ...cycle2]);
  }

  // 2. 双分区：偶数每区（2x4, 2x6, 2x8）或奇数每区（2x5, 2x7）
  if (divCount === 2) {
    const [divA, divB] = divisionGroups;
    const m = divA.length;

    if (m % 2 === 0) {
      const bergerA = generateEvenBergerRounds(divA);
      const bergerB = generateEvenBergerRounds(divB);
      const divCycle1: RawPair[][] = maybeShuffle(
        bergerA.map((pairsA, idx) => [
          ...pairsA.map((p) => ({ ...p, isDivisional: true })),
          ...bergerB[idx].map((p) => ({ ...p, isDivisional: true })),
        ])
      );
      const divCycle2: RawPair[][] = divCycle1.map(flipRound);

      const allShifts = maybeShuffle(Array.from({ length: m }, (_, i) => i));
      const crossCycle1 = buildCrossShiftRounds(divA, divB, allShifts);

      if (m === 4) {
        // 8 队 2x4：同区 3 周 + 跨区 4 周 + 跨区反向 3–4 周 + 同区 3 周
        const extraCrossNeeded = regularWeeks - 10; // 3 或 4
        const crossCycle2 = crossCycle1.slice(0, extraCrossNeeded).map(flipRound);
        return eliminateBackToBack([...divCycle1, ...crossCycle1, ...crossCycle2, ...divCycle2]);
      }

      if (m === 6) {
        // 12 队 2x6：同区 5 周 + 跨区 3–4 周 + 同区 5 周（同区完整双杀）
        const crossNeeded = regularWeeks - 10; // 3 或 4
        return eliminateBackToBack([...divCycle1, ...crossCycle1.slice(0, crossNeeded), ...divCycle2]);
      }

      // 16 队 2x8：同区 7 周 + 跨区 3–4 周 + 同区二番战 3 周
      const crossNeeded = regularWeeks - 10; // 3 或 4
      return eliminateBackToBack([
        ...divCycle1,
        ...crossCycle1.slice(0, crossNeeded),
        ...divCycle2.slice(0, 3),
      ]);
    }

    // 奇数每区（10 队 2x5，14 队 2x7）：每轮两区各 1 队轮空并直接交手
    const oddA = generateOddBergerRounds(divA);
    const oddB = generateOddBergerRounds(divB);

    const buildOddDivCycle = (bOffset: number, flipDiv: boolean): { rounds: RawPair[][]; usedCross: Set<string> } => {
      const usedCross = new Set<string>();
      const rounds: RawPair[][] = [];
      for (let r = 0; r < m; r++) {
        const ra = oddA[r];
        const rb = oddB[(r + bOffset) % m];
        const aPairs = ra.pairs.map((p) =>
          flipDiv
            ? { home: p.away, away: p.home, isDivisional: true }
            : { home: p.home, away: p.away, isDivisional: true }
        );
        const bPairs = rb.pairs.map((p) =>
          flipDiv
            ? { home: p.away, away: p.home, isDivisional: true }
            : { home: p.home, away: p.away, isDivisional: true }
        );
        const crossPair: RawPair =
          (r + bOffset) % 2 === 0
            ? { home: ra.byeTeam, away: rb.byeTeam, isDivisional: false }
            : { home: rb.byeTeam, away: ra.byeTeam, isDivisional: false };
        usedCross.add(pairKey(ra.byeTeam, rb.byeTeam));
        rounds.push([...aPairs, ...bPairs, crossPair]);
      }
      return { rounds, usedCross };
    };

    const cycle1Data = buildOddDivCycle(0, false);
    const cycle2Data = buildOddDivCycle(1, true);
    const cycle1 = maybeShuffle(cycle1Data.rounds);
    const cycle2 = maybeShuffle(cycle2Data.rounds);

    if (m === 7) {
      // 14 队 2x7：7 + 7 = 14 周（13 周取前 6 周收官）
      const secondPart = regularWeeks === 14 ? cycle2 : cycle2.slice(0, 6);
      return eliminateBackToBack([...cycle1, ...secondPart]);
    }

    // 10 队 2x5：5 周(含同区+1跨区) + 3–4 周纯跨区 + 5 周(同区二番战+1跨区)
    const usedCross = new Set<string>([...cycle1Data.usedCross, ...cycle2Data.usedCross]);
    // 构造无重叠跨区移位轮次：找出与 usedCross 交集最小的移位
    const candidateShifts = Array.from({ length: m }, (_, shift) => {
      let overlap = 0;
      for (let i = 0; i < m; i++) {
        if (usedCross.has(pairKey(divA[i], divB[(i + shift) % m]))) overlap++;
      }
      return { shift, overlap };
    });
    candidateShifts.sort((a, b) => a.overlap - b.overlap);
    const crossNeeded = regularWeeks - 10; // 3 或 4
    const chosenShifts = maybeShuffle(candidateShifts.slice(0, crossNeeded).map((c) => c.shift));
    const crossRounds = buildCrossShiftRounds(divA, divB, chosenShifts);

    return eliminateBackToBack([...cycle1, ...crossRounds, ...cycle2]);
  }

  // 3. 三分区（12 队 = 3x4）：八面体 4 因子分解 = 6 周同区双杀 + 7–8 周跨区全覆盖
  if (divCount === 3) {
    const [divA, divB, divC] = divisionGroups;
    const bergerA = generateEvenBergerRounds(divA);
    const bergerB = generateEvenBergerRounds(divB);
    const bergerC = generateEvenBergerRounds(divC);

    const divCycle1: RawPair[][] = maybeShuffle(
      bergerA.map((pa, idx) => [
        ...pa.map((p) => ({ ...p, isDivisional: true })),
        ...bergerB[idx].map((p) => ({ ...p, isDivisional: true })),
        ...bergerC[idx].map((p) => ({ ...p, isDivisional: true })),
      ])
    );
    const divCycle2 = divCycle1.map(flipRound);

    // 将每个 4 队分区拆成 2 个 2 队小组，应用 K_{2,2,2} 的 4 组边不相交完美匹配（8 周完整跨区）
    const A1: [number, number] = [divA[0], divA[1]];
    const A2: [number, number] = [divA[2], divA[3]];
    const B1: [number, number] = [divB[0], divB[1]];
    const B2: [number, number] = [divB[2], divB[3]];
    const C1: [number, number] = [divC[0], divC[1]];
    const C2: [number, number] = [divC[2], divC[3]];

    const pairMatchings: Array<Array<[[number, number], [number, number]]>> = [
      [[A1, B1], [A2, C1], [B2, C2]],
      [[A1, B2], [A2, C2], [B1, C1]],
      [[A1, C1], [A2, B2], [B1, C2]],
      [[A1, C2], [A2, B1], [B2, C1]],
    ];

    const crossRounds: RawPair[][] = [];
    pairMatchings.forEach((matching, mIdx) => {
      const round1: RawPair[] = [];
      const round2: RawPair[] = [];
      matching.forEach(([g1, g2], pIdx) => {
        const flip1 = (mIdx + pIdx) % 2 === 1;
        round1.push(
          flip1
            ? { home: g2[0], away: g1[0], isDivisional: false }
            : { home: g1[0], away: g2[0], isDivisional: false }
        );
        round1.push(
          flip1
            ? { home: g1[1], away: g2[1], isDivisional: false }
            : { home: g2[1], away: g1[1], isDivisional: false }
        );

        round2.push(
          flip1
            ? { home: g1[0], away: g2[1], isDivisional: false }
            : { home: g2[1], away: g1[0], isDivisional: false }
        );
        round2.push(
          flip1
            ? { home: g2[0], away: g1[1], isDivisional: false }
            : { home: g1[1], away: g2[0], isDivisional: false }
        );
      });
      crossRounds.push(round1, round2);
    });

    const orderedCross = maybeShuffle(crossRounds).slice(0, regularWeeks - 6);
    return eliminateBackToBack([...divCycle1, ...orderedCross, ...divCycle2]);
  }

  // 4. 四分区（16 队 = 4x4 或 12 队 = 4x3）
  const [divA, divB, divC, divD] = divisionGroups;
  const m = divA.length;

  if (m === 4) {
    // 16 队 4x4：同区 3 周 + 跨区 7–8 周（均衡覆盖其余 3 区）+ 同区 3 周
    const bA = generateEvenBergerRounds(divA);
    const bB = generateEvenBergerRounds(divB);
    const bC = generateEvenBergerRounds(divC);
    const bD = generateEvenBergerRounds(divD);

    const divCycle1: RawPair[][] = maybeShuffle(
      bA.map((pa, idx) => [
        ...pa.map((p) => ({ ...p, isDivisional: true })),
        ...bB[idx].map((p) => ({ ...p, isDivisional: true })),
        ...bC[idx].map((p) => ({ ...p, isDivisional: true })),
        ...bD[idx].map((p) => ({ ...p, isDivisional: true })),
      ])
    );
    const divCycle2 = divCycle1.map(flipRound);

    const crossAB = buildCrossShiftRounds(divA, divB, [0, 1, 2, 3]);
    const crossCD = buildCrossShiftRounds(divC, divD, [0, 1, 2, 3]);
    const crossAC = buildCrossShiftRounds(divA, divC, [0, 1, 2, 3]);
    const crossBD = buildCrossShiftRounds(divB, divD, [0, 1, 2, 3]);
    const crossAD = buildCrossShiftRounds(divA, divD, [0, 1, 2, 3]);
    const crossBC = buildCrossShiftRounds(divB, divC, [0, 1, 2, 3]);

    const block1 = crossAB.map((r, i) => [...r, ...crossCD[i]]);
    const block2 = crossAC.map((r, i) => [...r, ...crossBD[i]]);
    const block3 = crossAD.map((r, i) => [...r, ...crossBC[i]]);

    // 从 3 组分区对决中均衡抽取 7 或 8 周（3 + 3 + 2 或 3 + 2 + 2）
    const crossPool: RawPair[][] =
      regularWeeks === 14
        ? [...block1.slice(0, 3), ...block2.slice(0, 3), ...block3.slice(0, 2)]
        : [...block1.slice(0, 3), ...block2.slice(0, 2), ...block3.slice(0, 2)];

    return eliminateBackToBack([...divCycle1, ...maybeShuffle(crossPool), ...divCycle2]);
  }

  // 12 队 4x3（每区 3 队奇数）：6 周同区双杀(附 2 场跨区) + 7–8 周纯跨区
  const oddA = generateOddBergerRounds(divA);
  const oddB = generateOddBergerRounds(divB);
  const oddC = generateOddBergerRounds(divC);
  const oddD = generateOddBergerRounds(divD);

  // 第 1 组 3 周：轮空队打 AB & CD (对应 shift=0)
  const divCycle1Raw: RawPair[][] = [];
  for (let r = 0; r < 3; r++) {
    divCycle1Raw.push([
      ...oddA[r].pairs.map((p) => ({ ...p, isDivisional: true })),
      ...oddB[r].pairs.map((p) => ({ ...p, isDivisional: true })),
      ...oddC[r].pairs.map((p) => ({ ...p, isDivisional: true })),
      ...oddD[r].pairs.map((p) => ({ ...p, isDivisional: true })),
      { home: oddA[r].byeTeam, away: oddB[r].byeTeam, isDivisional: false },
      { home: oddC[r].byeTeam, away: oddD[r].byeTeam, isDivisional: false },
    ]);
  }

  // 第 2 组 3 周：同区反向主客场，轮空队打 AC & BD
  const divCycle2Raw: RawPair[][] = [];
  for (let r = 0; r < 3; r++) {
    divCycle2Raw.push([
      ...oddA[r].pairs.map((p) => ({ home: p.away, away: p.home, isDivisional: true })),
      ...oddB[r].pairs.map((p) => ({ home: p.away, away: p.home, isDivisional: true })),
      ...oddC[r].pairs.map((p) => ({ home: p.away, away: p.home, isDivisional: true })),
      ...oddD[r].pairs.map((p) => ({ home: p.away, away: p.home, isDivisional: true })),
      { home: oddC[r].byeTeam, away: oddA[r].byeTeam, isDivisional: false },
      { home: oddD[r].byeTeam, away: oddB[r].byeTeam, isDivisional: false },
    ]);
  }

  // 对 3 队分区按 bye 顺序重排，使 shift=0 精确等于前面已打过的轮空配对，从而 shift=1,2 零重复
  const byeOrderA = oddA.map((x) => x.byeTeam);
  const byeOrderB = oddB.map((x) => x.byeTeam);
  const byeOrderC = oddC.map((x) => x.byeTeam);
  const byeOrderD = oddD.map((x) => x.byeTeam);

  const remAB = buildCrossShiftRounds(byeOrderA, byeOrderB, [1, 2]);
  const remCD = buildCrossShiftRounds(byeOrderC, byeOrderD, [1, 2]);
  const remAC = buildCrossShiftRounds(byeOrderA, byeOrderC, [1, 2]);
  const remBD = buildCrossShiftRounds(byeOrderB, byeOrderD, [1, 2]);
  const allAD = buildCrossShiftRounds(byeOrderA, byeOrderD, [0, 1, 2]);
  const allBC = buildCrossShiftRounds(byeOrderB, byeOrderC, [0, 1, 2]);

  const pureCross: RawPair[][] = [
    ...remAB.map((r, i) => [...r, ...remCD[i]]),
    ...remAC.map((r, i) => [...r, ...remBD[i]]),
    ...allAD.map((r, i) => [...r, ...allBC[i]]),
  ]; // 正好 7 周，覆盖全部剩余跨区对手各 1 次

  if (regularWeeks === 14) {
    // 第 14 周补充 1 周反向主客场的 AD & BC 强强对话
    pureCross.push(flipRound([...allAD[0], ...allBC[0]]));
  }

  return eliminateBackToBack([
    ...maybeShuffle(divCycle1Raw),
    ...maybeShuffle(pureCross),
    ...maybeShuffle(divCycle2Raw),
  ]);
}

/** 构造季后赛对阵顺位框架（Weeks 15–17 或 14–16） */
function buildPlayoffBracket(regularWeeks: RegularWeeks, playoffTeams: PlayoffTeams): PlayoffRound[] {
  const startWeek = regularWeeks + 1;

  if (playoffTeams === 4) {
    return [
      {
        roundKey: 'semifinals',
        week: startWeek,
        byeSeeds: [],
        matchups: [
          { labelKey: 'sf1', topSeed: '#1', bottomSeed: '#4' },
          { labelKey: 'sf2', topSeed: '#2', bottomSeed: '#3' },
        ],
      },
      {
        roundKey: 'championship',
        week: startWeek + 1,
        byeSeeds: [],
        matchups: [
          { labelKey: 'final', topSeed: 'W(SF1)', bottomSeed: 'W(SF2)' },
          { labelKey: 'third', topSeed: 'L(SF1)', bottomSeed: 'L(SF2)' },
        ],
      },
    ];
  }

  if (playoffTeams === 6) {
    return [
      {
        roundKey: 'wildCard',
        week: startWeek,
        byeSeeds: ['#1', '#2'],
        matchups: [
          { labelKey: 'wc1', topSeed: '#3', bottomSeed: '#6' },
          { labelKey: 'wc2', topSeed: '#4', bottomSeed: '#5' },
        ],
      },
      {
        roundKey: 'semifinals',
        week: startWeek + 1,
        byeSeeds: [],
        matchups: [
          { labelKey: 'sf1', topSeed: '#1', bottomSeed: 'W(WC2)' },
          { labelKey: 'sf2', topSeed: '#2', bottomSeed: 'W(WC1)' },
        ],
      },
      {
        roundKey: 'championship',
        week: startWeek + 2,
        byeSeeds: [],
        matchups: [
          { labelKey: 'final', topSeed: 'W(SF1)', bottomSeed: 'W(SF2)' },
          { labelKey: 'third', topSeed: 'L(SF1)', bottomSeed: 'L(SF2)' },
        ],
      },
    ];
  }

  return [
    {
      roundKey: 'quarterfinals',
      week: startWeek,
      byeSeeds: [],
      matchups: [
        { labelKey: 'qf1', topSeed: '#1', bottomSeed: '#8' },
        { labelKey: 'qf2', topSeed: '#4', bottomSeed: '#5' },
        { labelKey: 'qf3', topSeed: '#2', bottomSeed: '#7' },
        { labelKey: 'qf4', topSeed: '#3', bottomSeed: '#6' },
      ],
    },
    {
      roundKey: 'semifinals',
      week: startWeek + 1,
      byeSeeds: [],
      matchups: [
        { labelKey: 'sf1', topSeed: 'W(QF1)', bottomSeed: 'W(QF2)' },
        { labelKey: 'sf2', topSeed: 'W(QF3)', bottomSeed: 'W(QF4)' },
      ],
    },
    {
      roundKey: 'championship',
      week: startWeek + 2,
      byeSeeds: [],
      matchups: [
        { labelKey: 'final', topSeed: 'W(SF1)', bottomSeed: 'W(SF2)' },
        { labelKey: 'third', topSeed: 'L(SF1)', bottomSeed: 'L(SF2)' },
      ],
    },
  ];
}

/** 计算赛程均衡度诊断指标：主客场分布、H2H 交手矩阵与连战冲突检测 */
function computeDiagnostics(teams: readonly LeagueTeam[], weeks: readonly WeekSchedule[]): ScheduleDiagnostics {
  const n = teams.length;
  const headToHead: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const homeGames = new Array<number>(n).fill(0);
  const awayGames = new Array<number>(n).fill(0);
  const divisionGames = new Array<number>(n).fill(0);
  const nonDivisionGames = new Array<number>(n).fill(0);

  let totalDivisionalGames = 0;
  let totalNonDivisionalGames = 0;
  const backToBackConflicts: BackToBackConflict[] = [];

  for (let wIdx = 0; wIdx < weeks.length; wIdx++) {
    const current = weeks[wIdx];
    const prevPairs =
      wIdx > 0
        ? new Set(weeks[wIdx - 1].matchups.map((m) => pairKey(m.homeId, m.awayId)))
        : null;

    for (const m of current.matchups) {
      homeGames[m.homeId]++;
      awayGames[m.awayId]++;
      headToHead[m.homeId][m.awayId]++;
      headToHead[m.awayId][m.homeId]++;

      if (m.isDivisional) {
        divisionGames[m.homeId]++;
        divisionGames[m.awayId]++;
        totalDivisionalGames++;
      } else {
        nonDivisionGames[m.homeId]++;
        nonDivisionGames[m.awayId]++;
        totalNonDivisionalGames++;
      }

      if (prevPairs?.has(pairKey(m.homeId, m.awayId))) {
        backToBackConflicts.push({
          week: current.week,
          teamA: m.homeId,
          teamB: m.awayId,
        });
      }
    }
  }

  let maxHomeAwayDiff = 0;
  const teamBalances: TeamBalanceRow[] = teams.map((team) => {
    const diff = Math.abs(homeGames[team.id] - awayGames[team.id]);
    if (diff > maxHomeAwayDiff) maxHomeAwayDiff = diff;
    let uniqueOpponents = 0;
    for (let j = 0; j < n; j++) {
      if (j !== team.id && headToHead[team.id][j] > 0) uniqueOpponents++;
    }
    return {
      teamId: team.id,
      teamName: team.name,
      divisionIndex: team.divisionIndex,
      homeGames: homeGames[team.id],
      awayGames: awayGames[team.id],
      divisionGames: divisionGames[team.id],
      nonDivisionGames: nonDivisionGames[team.id],
      uniqueOpponents,
    };
  });

  let minDivisionMeetings = Number.POSITIVE_INFINITY;
  let maxDivisionMeetings = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (teams[i].divisionIndex === teams[j].divisionIndex) {
        const count = headToHead[i][j];
        if (count < minDivisionMeetings) minDivisionMeetings = count;
        if (count > maxDivisionMeetings) maxDivisionMeetings = count;
      }
    }
  }
  if (!Number.isFinite(minDivisionMeetings)) minDivisionMeetings = 0;

  return {
    teamBalances,
    headToHead,
    maxHomeAwayDiff,
    backToBackConflicts,
    totalDivisionalGames,
    totalNonDivisionalGames,
    minDivisionMeetings,
    maxDivisionMeetings,
  };
}

/**
 * 主入口：生成完整常规赛赛程 + 季后赛框架 + 均衡度诊断。
 * randomize = false 用于首屏确定性渲染，避免 SSR Hydration Mismatch。
 */
export function generateSchedule(
  rawConfig: ScheduleConfig,
  options: { randomize: boolean }
): GeneratedSchedule {
  const config = normalizeConfig(rawConfig);
  const { teamCount, divisions, regularWeeks, playoffTeams } = config;

  // 准备球队名称列表
  const cleanNames = Array.from({ length: teamCount }, (_, i) => {
    const custom = config.teamNames[i]?.trim();
    return custom && custom.length > 0 ? custom : `Team ${i + 1}`;
  });

  // 如启用随机化，使用 Web Crypto Fisher-Yates 无偏打乱球队初始排位
  const orderedNames = options.randomize ? shuffle(cleanNames) : cleanNames;
  const teamsPerDivision = teamCount / divisions;

  const teams: LeagueTeam[] = orderedNames.map((name, idx) => ({
    id: idx,
    name,
    divisionIndex: Math.floor(idx / teamsPerDivision),
    seedOrder: idx + 1,
  }));

  const divisionGroups: number[][] = Array.from({ length: divisions }, (_, d) =>
    teams.filter((t) => t.divisionIndex === d).map((t) => t.id)
  );

  const rawRounds = buildRegularSeasonRounds(divisionGroups, regularWeeks, options.randomize);
  const balancedRounds = balanceHomeAway(rawRounds, teamCount);

  const weeks: WeekSchedule[] = balancedRounds.map((pairs, idx) => ({
    week: idx + 1,
    matchups: pairs.map((p) => ({
      week: idx + 1,
      homeId: p.home,
      awayId: p.away,
      isDivisional: p.isDivisional,
    })),
  }));

  const playoffs = buildPlayoffBracket(regularWeeks, playoffTeams);
  const diagnostics = computeDiagnostics(teams, weeks);

  return {
    teams,
    divisions,
    regularWeeks,
    playoffTeams,
    weeks,
    playoffs,
    diagnostics,
  };
}

/** 将配置编码为 URL-safe Base64 片段用于私密分享 */
export function encodeShareConfig(config: ScheduleConfig): string {
  try {
    const payload = JSON.stringify({
      n: config.teamCount,
      d: config.divisions,
      w: config.regularWeeks,
      p: config.playoffTeams,
      t: config.teamNames.slice(0, config.teamCount),
    });
    const bytes = new TextEncoder().encode(payload);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

/** 从私密 Hash 片段解码分享配置 */
export function decodeShareConfig(token: string): ScheduleConfig | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as {
      n?: unknown;
      d?: unknown;
      w?: unknown;
      p?: unknown;
      t?: unknown;
    };

    const teamCount = TEAM_COUNT_OPTIONS.includes(parsed.n as TeamCount)
      ? (parsed.n as TeamCount)
      : 12;
    const divisions = ([1, 2, 3, 4] as const).includes(parsed.d as DivisionCount)
      ? (parsed.d as DivisionCount)
      : 2;
    const regularWeeks = REGULAR_WEEKS_OPTIONS.includes(parsed.w as RegularWeeks)
      ? (parsed.w as RegularWeeks)
      : 14;
    const playoffTeams = PLAYOFF_TEAMS_OPTIONS.includes(parsed.p as PlayoffTeams)
      ? (parsed.p as PlayoffTeams)
      : getRecommendedPlayoffTeams(teamCount);
    const teamNames = Array.isArray(parsed.t)
      ? parsed.t.filter((x): x is string => typeof x === 'string').slice(0, teamCount)
      : [];

    return normalizeConfig({
      teamCount,
      divisions,
      regularWeeks,
      playoffTeams,
      teamNames,
    });
  } catch {
    return null;
  }
}
