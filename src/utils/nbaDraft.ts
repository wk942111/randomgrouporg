import { randomInt } from '@/utils/random';

export type PickProtection = 'none' | 'top4' | 'top10';

export interface LotterySeedOdds {
  seed: number;
  combinations: number;
  firstPickOdds: number;
  top4Odds: number;
  worstPick: number;
}

export interface NbaTeamConfig {
  seed: number;
  code: string;
  name: string;
  combinations: number;
  firstPickOdds: number;
  top4Odds: number;
  worstPick: number;
  protection: PickProtection;
  conveyTo: string;
}

export interface DraftPickResult {
  pick: number;
  originalSeed: number;
  code: string;
  teamName: string;
  delta: number;
  combinations: number;
  firstPickOdds: number;
  isLottery: boolean;
  isTop4Draw: boolean;
  protection: PickProtection;
  conveyTo: string;
  conveyed: boolean;
  ownerName: string;
}

export interface MonteCarloTeamStat {
  seed: number;
  code: string;
  teamName: string;
  combinations: number;
  officialFirstPct: number;
  officialTop4Pct: number;
  firstCount: number;
  top4Count: number;
  observedFirstPct: number;
  observedTop4Pct: number;
}

/**
 * Official 2019–present NBA Draft Lottery combination table:
 * C(14, 4) = 1,001 4-ball combinations minus 1 redrawn combination (11-12-13-14) = 1,000 active combinations.
 * Top-4 probabilities are computed analytically via exact without-replacement 4-pick enumeration.
 */
export const TOTAL_LOTTERY_COMBINATIONS = 1000;
export const LOTTERY_TEAM_COUNT = 14;
export const LOTTERY_DRAW_COUNT = 4;
export const TOTAL_FIRST_ROUND_PICKS = 30;

export const NBA_LOTTERY_ODDS: readonly LotterySeedOdds[] = [
  { seed: 1, combinations: 140, firstPickOdds: 14.0, top4Odds: 52.1, worstPick: 5 },
  { seed: 2, combinations: 140, firstPickOdds: 14.0, top4Odds: 52.1, worstPick: 6 },
  { seed: 3, combinations: 140, firstPickOdds: 14.0, top4Odds: 52.1, worstPick: 7 },
  { seed: 4, combinations: 125, firstPickOdds: 12.5, top4Odds: 48.1, worstPick: 8 },
  { seed: 5, combinations: 105, firstPickOdds: 10.5, top4Odds: 42.1, worstPick: 9 },
  { seed: 6, combinations: 90, firstPickOdds: 9.0, top4Odds: 37.2, worstPick: 10 },
  { seed: 7, combinations: 75, firstPickOdds: 7.5, top4Odds: 32.0, worstPick: 11 },
  { seed: 8, combinations: 60, firstPickOdds: 6.0, top4Odds: 26.3, worstPick: 12 },
  { seed: 9, combinations: 45, firstPickOdds: 4.5, top4Odds: 20.3, worstPick: 13 },
  { seed: 10, combinations: 30, firstPickOdds: 3.0, top4Odds: 13.9, worstPick: 14 },
  { seed: 11, combinations: 20, firstPickOdds: 2.0, top4Odds: 9.4, worstPick: 14 },
  { seed: 12, combinations: 15, firstPickOdds: 1.5, top4Odds: 7.1, worstPick: 14 },
  { seed: 13, combinations: 10, firstPickOdds: 1.0, top4Odds: 4.8, worstPick: 14 },
  { seed: 14, combinations: 5, firstPickOdds: 0.5, top4Odds: 2.4, worstPick: 14 },
] as const;

const DEFAULT_FRANCHISES: readonly { code: string; name: string }[] = [
  // Seeds 1–14: Lottery teams
  { code: 'WAS', name: 'Washington Wizards' },
  { code: 'UTA', name: 'Utah Jazz' },
  { code: 'CHA', name: 'Charlotte Hornets' },
  { code: 'NOP', name: 'New Orleans Pelicans' },
  { code: 'PHI', name: 'Philadelphia 76ers' },
  { code: 'BKN', name: 'Brooklyn Nets' },
  { code: 'TOR', name: 'Toronto Raptors' },
  { code: 'SAS', name: 'San Antonio Spurs' },
  { code: 'POR', name: 'Portland Trail Blazers' },
  { code: 'PHX', name: 'Phoenix Suns' },
  { code: 'DAL', name: 'Dallas Mavericks' },
  { code: 'CHI', name: 'Chicago Bulls' },
  { code: 'SAC', name: 'Sacramento Kings' },
  { code: 'ATL', name: 'Atlanta Hawks' },
  // Seeds 15–30: Non-lottery playoff teams
  { code: 'MIA', name: 'Miami Heat' },
  { code: 'ORL', name: 'Orlando Magic' },
  { code: 'DET', name: 'Detroit Pistons' },
  { code: 'MIL', name: 'Milwaukee Bucks' },
  { code: 'MEM', name: 'Memphis Grizzlies' },
  { code: 'MIN', name: 'Minnesota Timberwolves' },
  { code: 'GSW', name: 'Golden State Warriors' },
  { code: 'LAC', name: 'LA Clippers' },
  { code: 'IND', name: 'Indiana Pacers' },
  { code: 'DEN', name: 'Denver Nuggets' },
  { code: 'LAL', name: 'Los Angeles Lakers' },
  { code: 'NYK', name: 'New York Knicks' },
  { code: 'HOU', name: 'Houston Rockets' },
  { code: 'BOS', name: 'Boston Celtics' },
  { code: 'CLE', name: 'Cleveland Cavaliers' },
  { code: 'OKC', name: 'Oklahoma City Thunder' },
];

/** Build a fresh default 30-team NBA configuration. */
export function createDefaultTeams(): NbaTeamConfig[] {
  return DEFAULT_FRANCHISES.map((team, index) => {
    const seed = index + 1;
    const odds = index < LOTTERY_TEAM_COUNT ? NBA_LOTTERY_ODDS[index] : null;
    return {
      seed,
      code: team.code,
      name: team.name,
      combinations: odds ? odds.combinations : 0,
      firstPickOdds: odds ? odds.firstPickOdds : 0,
      top4Odds: odds ? odds.top4Odds : 0,
      worstPick: odds ? odds.worstPick : seed,
      protection: 'none',
      conveyTo: '',
    };
  });
}

/** Build a sample configuration showcasing Top-4 Protected, Top-10 Protected, and Unprotected trade clauses. */
export function createSampleProtectedTeams(): NbaTeamConfig[] {
  const teams = createDefaultTeams();
  // Seed 5: Top-4 Protected -> Oklahoma City Thunder
  teams[4] = { ...teams[4], protection: 'top4', conveyTo: 'Oklahoma City Thunder' };
  // Seed 9: Top-10 Protected -> San Antonio Spurs
  teams[8] = { ...teams[8], protection: 'top10', conveyTo: 'San Antonio Spurs' };
  // Seed 10: Unprotected -> Houston Rockets
  teams[9] = { ...teams[9], protection: 'none', conveyTo: 'Houston Rockets' };
  // Seed 12: Top-4 Protected -> Utah Jazz
  teams[11] = { ...teams[11], protection: 'top4', conveyTo: 'Utah Jazz' };
  return teams;
}

/** Resolve pick ownership based on protection threshold and pick number. */
export function evaluatePickOwnership(
  team: NbaTeamConfig,
  pick: number,
  fallbackRecipient: string,
): { conveyed: boolean; ownerName: string } {
  const recipient = team.conveyTo.trim() || fallbackRecipient;
  if (team.protection === 'top4') {
    if (pick <= 4) {
      return { conveyed: false, ownerName: team.name };
    }
    return { conveyed: true, ownerName: recipient };
  }
  if (team.protection === 'top10') {
    if (pick <= 10) {
      return { conveyed: false, ownerName: team.name };
    }
    return { conveyed: true, ownerName: recipient };
  }
  if (team.conveyTo.trim().length > 0) {
    return { conveyed: true, ownerName: team.conveyTo.trim() };
  }
  return { conveyed: false, ownerName: team.name };
}

/** Deterministic pre-lottery order (seeds 1–30, zero randomness) for SSR-safe initial render. */
export function buildPreLotteryOrder(
  teams: readonly NbaTeamConfig[],
  fallbackRecipient: string,
): DraftPickResult[] {
  return teams.map((team, idx) => {
    const pick = idx + 1;
    const ownership = evaluatePickOwnership(team, pick, fallbackRecipient);
    return {
      pick,
      originalSeed: team.seed,
      code: team.code,
      teamName: team.name,
      delta: 0,
      combinations: team.combinations,
      firstPickOdds: team.firstPickOdds,
      isLottery: pick <= LOTTERY_TEAM_COUNT,
      isTop4Draw: false,
      protection: team.protection,
      conveyTo: team.conveyTo,
      conveyed: ownership.conveyed,
      ownerName: ownership.ownerName,
    };
  });
}

/**
 * Draw 4 distinct lottery winners without replacement using a prefix-sum combination table
 * and cryptographically secure rejection sampling via `@/utils/random` (Web Crypto).
 */
export function drawTopFourIndices(weights: readonly number[]): number[] {
  const pool = weights.map((weight, idx) => ({ idx, weight }));
  let remainingTotal = 0;
  for (let i = 0; i < pool.length; i++) {
    remainingTotal += pool[i].weight;
  }

  const winners: number[] = [];
  const drawCount = Math.min(LOTTERY_DRAW_COUNT, pool.length);

  for (let draw = 0; draw < drawCount; draw++) {
    if (remainingTotal <= 0) break;
    const ticket = randomInt(remainingTotal);
    let prefix = 0;
    let pickedPos = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      prefix += pool[i].weight;
      if (ticket < prefix) {
        pickedPos = i;
        break;
      }
    }
    const [winner] = pool.splice(pickedPos, 1);
    winners.push(winner.idx);
    remainingTotal -= winner.weight;
  }

  return winners;
}

/** Run a full 30-pick NBA first-round draft simulation (picks 1–4 drawn, 5–14 seeded, 15–30 playoff order). */
export function simulateNbaDraft(
  teams: readonly NbaTeamConfig[],
  fallbackRecipient: string,
): DraftPickResult[] {
  const lotterySlice = teams.slice(0, LOTTERY_TEAM_COUNT);
  const nonLotterySlice = teams.slice(LOTTERY_TEAM_COUNT, TOTAL_FIRST_ROUND_PICKS);
  const weights = lotterySlice.map((t) => t.combinations);

  const top4Indices = drawTopFourIndices(weights);
  const top4Set = new Set(top4Indices);

  const orderedLottery: { team: NbaTeamConfig; isTop4Draw: boolean }[] = [];
  for (const idx of top4Indices) {
    orderedLottery.push({ team: lotterySlice[idx], isTop4Draw: true });
  }
  for (let i = 0; i < lotterySlice.length; i++) {
    if (!top4Set.has(i)) {
      orderedLottery.push({ team: lotterySlice[i], isTop4Draw: false });
    }
  }

  const results: DraftPickResult[] = [];
  for (let i = 0; i < orderedLottery.length; i++) {
    const pick = i + 1;
    const { team, isTop4Draw } = orderedLottery[i];
    const ownership = evaluatePickOwnership(team, pick, fallbackRecipient);
    results.push({
      pick,
      originalSeed: team.seed,
      code: team.code,
      teamName: team.name,
      delta: team.seed - pick,
      combinations: team.combinations,
      firstPickOdds: team.firstPickOdds,
      isLottery: true,
      isTop4Draw,
      protection: team.protection,
      conveyTo: team.conveyTo,
      conveyed: ownership.conveyed,
      ownerName: ownership.ownerName,
    });
  }

  for (let i = 0; i < nonLotterySlice.length; i++) {
    const pick = LOTTERY_TEAM_COUNT + i + 1;
    const team = nonLotterySlice[i];
    const ownership = evaluatePickOwnership(team, pick, fallbackRecipient);
    results.push({
      pick,
      originalSeed: team.seed,
      code: team.code,
      teamName: team.name,
      delta: 0,
      combinations: 0,
      firstPickOdds: 0,
      isLottery: false,
      isTop4Draw: false,
      protection: team.protection,
      conveyTo: team.conveyTo,
      conveyed: ownership.conveyed,
      ownerName: ownership.ownerName,
    });
  }

  return results;
}

/**
 * Run N independent Monte Carlo lottery trials (default 1,000) and optionally merge into prior counts.
 * Uses integer prefix-sum without-replacement sampling powered by Web Crypto (`randomInt`).
 */
export function runMonteCarloLottery(
  teams: readonly NbaTeamConfig[],
  runs = 1000,
  previous?: readonly MonteCarloTeamStat[] | null,
  previousRuns = 0,
): { stats: MonteCarloTeamStat[]; totalRuns: number } {
  const lotterySlice = teams.slice(0, LOTTERY_TEAM_COUNT);
  const weights = lotterySlice.map((t) => t.combinations);
  const firstCounts = new Uint32Array(LOTTERY_TEAM_COUNT);
  const top4Counts = new Uint32Array(LOTTERY_TEAM_COUNT);

  if (previous && previous.length === LOTTERY_TEAM_COUNT) {
    for (let i = 0; i < LOTTERY_TEAM_COUNT; i++) {
      firstCounts[i] = previous[i].firstCount;
      top4Counts[i] = previous[i].top4Count;
    }
  }

  for (let r = 0; r < runs; r++) {
    const top4 = drawTopFourIndices(weights);
    if (top4.length > 0) {
      firstCounts[top4[0]] += 1;
    }
    for (let k = 0; k < top4.length; k++) {
      top4Counts[top4[k]] += 1;
    }
  }

  const totalRuns = previousRuns + runs;
  const stats: MonteCarloTeamStat[] = lotterySlice.map((team, idx) => ({
    seed: team.seed,
    code: team.code,
    teamName: team.name,
    combinations: team.combinations,
    officialFirstPct: team.firstPickOdds,
    officialTop4Pct: team.top4Odds,
    firstCount: firstCounts[idx],
    top4Count: top4Counts[idx],
    observedFirstPct: totalRuns > 0 ? (firstCounts[idx] / totalRuns) * 100 : 0,
    observedTop4Pct: totalRuns > 0 ? (top4Counts[idx] / totalRuns) * 100 : 0,
  }));

  return { stats, totalRuns };
}
