import { createPrivateHash } from '@/utils/privateHash';
import { randomInt } from '@/utils/random';

export type LeaguePresetId = 'nba' | 'nhl' | 'mlb' | 'custom';

export interface LotteryTeam {
  id: string;
  name: string;
  /** 1-based pre-lottery seed (1 = worst record / highest priority) */
  seed: number;
  /** Number of ping-pong combinations or positive integer weight */
  balls: number;
}

export interface LeaguePresetMeta {
  id: LeaguePresetId;
  teamCount: number;
  drawCount: number;
  maxJump: number | null;
  balls: readonly number[];
}

export interface DraftPickResult {
  pick: number;
  teamId: string;
  teamName: string;
  seed: number;
  balls: number;
  /** Base pre-lottery share of total balls (0..100) */
  baseOddsPct: number;
  /** seed - pick (>0 moved up, <0 moved down, 0 unchanged) */
  delta: number;
  wonLottery: boolean;
  lotteryDrawRound: number | null;
  jumpClamped: boolean;
  retainedTopSlot: boolean;
  /** 4 sorted ping-pong ball numbers (1–14) for lottery-drawn picks */
  pingPongBalls: number[] | null;
}

export interface MonteCarloTeamRow {
  teamId: string;
  teamName: string;
  seed: number;
  balls: number;
  baseOddsPct: number;
  pick1Pct: number;
  top3Pct: number;
  top4Pct: number;
  /** Empirical % landing at their worst observed / floor slot or lower */
  floorPct: number;
  worstPick: number;
  avgPick: number;
}

export interface MonteCarloSummary {
  trials: number;
  elapsedMs: number;
  rows: MonteCarloTeamRow[];
}

export interface DraftLotteryShareConfig {
  preset: LeaguePresetId;
  drawCount: number;
  maxJump: number | null;
  teams: Array<{ name: string; balls: number }>;
}

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 30;
export const MAX_BALLS_PER_TEAM = 100000;
export const MONTE_CARLO_TRIALS = 10000;

export const LEAGUE_PRESETS: Record<LeaguePresetId, LeaguePresetMeta> = {
  nba: {
    id: 'nba',
    teamCount: 14,
    drawCount: 4,
    maxJump: null,
    // Official NBA 14-team combinations (sum = 1,000; bottom 3 each 14.0%)
    balls: [140, 140, 140, 125, 105, 90, 75, 60, 45, 30, 20, 15, 10, 5],
  },
  nhl: {
    id: 'nhl',
    teamCount: 16,
    drawCount: 2,
    maxJump: 10,
    // Official NHL 16-team odds (sum = 1,000; max jump 10 spots)
    balls: [185, 135, 115, 95, 85, 75, 65, 60, 50, 35, 30, 25, 20, 15, 5, 5],
  },
  mlb: {
    id: 'mlb',
    teamCount: 18,
    drawCount: 6,
    maxJump: null,
    // Official MLB 18-team odds (sum = 1,000; bottom 3 each 16.5%, top 6 drawn)
    balls: [165, 165, 165, 132, 100, 75, 55, 39, 27, 18, 14, 11, 9, 8, 6, 5, 4, 2],
  },
  custom: {
    id: 'custom',
    teamCount: 10,
    drawCount: 4,
    maxJump: null,
    balls: [200, 170, 140, 120, 100, 85, 70, 55, 40, 20],
  },
};

export function createPresetTeams(
  preset: LeaguePresetId,
  formatName: (seed: number) => string
): LotteryTeam[] {
  const meta = LEAGUE_PRESETS[preset];
  return meta.balls.map((balls, idx) => {
    const seed = idx + 1;
    return {
      id: `${preset}-${seed}`,
      name: formatName(seed),
      seed,
      balls,
    };
  });
}

export function getTotalBalls(teams: readonly LotteryTeam[]): number {
  let sum = 0;
  for (let i = 0; i < teams.length; i++) {
    sum += Math.max(0, Math.floor(teams[i].balls));
  }
  return sum;
}

/**
 * Fast buffered Web Crypto integer sampler in [0, max) with rejection sampling
 * to avoid modulo bias while running 10,000 Monte Carlo trials in milliseconds.
 */
class BufferedCryptoRng {
  private readonly buf = new Uint32Array(4096);
  private offset = 4096;
  private readonly hasCrypto: boolean;

  constructor() {
    this.hasCrypto =
      typeof globalThis !== 'undefined' &&
      typeof globalThis.crypto !== 'undefined' &&
      typeof globalThis.crypto.getRandomValues === 'function';
  }

  private nextUint32(): number {
    if (this.offset >= this.buf.length) {
      globalThis.crypto.getRandomValues(this.buf);
      this.offset = 0;
    }
    const v = this.buf[this.offset];
    this.offset += 1;
    return v;
  }

  nextInt(max: number): number {
    if (max <= 1) return 0;
    if (!this.hasCrypto) return randomInt(max);
    const range = 0x100000000;
    const limit = range - (range % max);
    let value = this.nextUint32();
    while (value >= limit) {
      value = this.nextUint32();
    }
    return value % max;
  }
}

/** Draw 4 unique sorted ping-pong ball numbers from 1..14 using secure RNG */
function drawPingPongCombo(rng: BufferedCryptoRng): number[] {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const picked: number[] = [];
  for (let i = 0; i < 4; i++) {
    const idx = rng.nextInt(pool.length);
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }
  picked.sort((a, b) => a - b);
  return picked;
}

function findNextOpenSlot(assigned: ReadonlyArray<number>, startIdx: number): number {
  for (let i = startIdx; i < assigned.length; i++) {
    if (assigned[i] === -1) return i;
  }
  for (let i = 0; i < startIdx; i++) {
    if (assigned[i] === -1) return i;
  }
  return -1;
}

/**
 * Core single-lottery simulation engine:
 * - Discrete weighted sampling without replacement over positive-weight teams
 * - Optional conditional jump-cap validator (e.g. NHL max 10-spot jump rule)
 * - Remaining picks assigned in ascending seed order
 */
function executeSingleTrial(
  ballsArr: readonly number[],
  drawCount: number,
  maxJump: number | null,
  rng: BufferedCryptoRng,
  slotToTeamIdx: Int32Array,
  teamWonRound: Int8Array,
  teamClamped: Uint8Array,
  teamRetained: Uint8Array
): void {
  const n = ballsArr.length;
  const effectiveDraws = Math.max(0, Math.min(drawCount, n));

  slotToTeamIdx.fill(-1);
  teamWonRound.fill(0);
  teamClamped.fill(0);
  teamRetained.fill(0);

  // Track which team indices are still unassigned
  const assignedTeam = new Uint8Array(n);
  let remainingTotalBalls = 0;
  for (let i = 0; i < n; i++) {
    remainingTotalBalls += ballsArr[i];
  }

  for (let d = 1; d <= effectiveDraws; d++) {
    // Highest (lowest index) open pick slot
    let targetSlot = -1;
    for (let s = 0; s < n; s++) {
      if (slotToTeamIdx[s] === -1) {
        targetSlot = s;
        break;
      }
    }
    if (targetSlot === -1) break;

    let winnerIdx = -1;
    if (remainingTotalBalls > 0) {
      let target = rng.nextInt(remainingTotalBalls);
      for (let i = 0; i < n; i++) {
        if (assignedTeam[i] === 1 || ballsArr[i] <= 0) continue;
        if (target < ballsArr[i]) {
          winnerIdx = i;
          break;
        }
        target -= ballsArr[i];
      }
    } else {
      // Fallback: uniform among remaining unassigned teams if all remaining weights are 0
      const openTeams: number[] = [];
      for (let i = 0; i < n; i++) {
        if (assignedTeam[i] === 0) openTeams.push(i);
      }
      if (openTeams.length > 0) {
        winnerIdx = openTeams[rng.nextInt(openTeams.length)];
      }
    }

    if (winnerIdx === -1) break;

    const jumpDistance = winnerIdx - targetSlot;
    if (maxJump !== null && jumpDistance > maxJump) {
      // Winner jumps up by at most maxJump spots; highest remaining seed retains targetSlot
      const clampedStart = Math.max(targetSlot + 1, winnerIdx - maxJump);
      const clampedSlot = findNextOpenSlot(
        Array.from(slotToTeamIdx),
        Math.min(clampedStart, n - 1)
      );
      if (clampedSlot !== -1) {
        slotToTeamIdx[clampedSlot] = winnerIdx;
        assignedTeam[winnerIdx] = 1;
        remainingTotalBalls -= ballsArr[winnerIdx];
        teamWonRound[winnerIdx] = d;
        teamClamped[winnerIdx] = 1;
      }

      // Highest-seeded remaining team inherits targetSlot
      for (let i = 0; i < n; i++) {
        if (assignedTeam[i] === 0) {
          slotToTeamIdx[targetSlot] = i;
          assignedTeam[i] = 1;
          remainingTotalBalls -= ballsArr[i];
          teamRetained[i] = 1;
          break;
        }
      }
    } else {
      slotToTeamIdx[targetSlot] = winnerIdx;
      assignedTeam[winnerIdx] = 1;
      remainingTotalBalls -= ballsArr[winnerIdx];
      teamWonRound[winnerIdx] = d;
    }
  }

  // Assign remaining teams in original seed order to remaining open slots
  let nextTeam = 0;
  for (let s = 0; s < n; s++) {
    if (slotToTeamIdx[s] !== -1) continue;
    while (nextTeam < n && assignedTeam[nextTeam] === 1) {
      nextTeam += 1;
    }
    if (nextTeam < n) {
      slotToTeamIdx[s] = nextTeam;
      assignedTeam[nextTeam] = 1;
      nextTeam += 1;
    }
  }
}

export function simulateDraftLottery(
  teams: readonly LotteryTeam[],
  drawCount: number,
  maxJump: number | null
): DraftPickResult[] {
  const n = teams.length;
  if (n === 0) return [];

  const ballsArr = teams.map((t) => Math.max(0, Math.floor(t.balls)));
  const totalBalls = ballsArr.reduce((acc, v) => acc + v, 0);
  const rng = new BufferedCryptoRng();

  const slotToTeamIdx = new Int32Array(n);
  const teamWonRound = new Int8Array(n);
  const teamClamped = new Uint8Array(n);
  const teamRetained = new Uint8Array(n);

  executeSingleTrial(
    ballsArr,
    drawCount,
    maxJump,
    rng,
    slotToTeamIdx,
    teamWonRound,
    teamClamped,
    teamRetained
  );

  const results: DraftPickResult[] = [];
  for (let s = 0; s < n; s++) {
    const teamIdx = slotToTeamIdx[s];
    const team = teams[teamIdx];
    const pick = s + 1;
    const wonRound = teamWonRound[teamIdx];
    const wonLottery = wonRound > 0;
    results.push({
      pick,
      teamId: team.id,
      teamName: team.name,
      seed: team.seed,
      balls: ballsArr[teamIdx],
      baseOddsPct: totalBalls > 0 ? (ballsArr[teamIdx] / totalBalls) * 100 : 100 / n,
      delta: team.seed - pick,
      wonLottery,
      lotteryDrawRound: wonLottery ? wonRound : null,
      jumpClamped: teamClamped[teamIdx] === 1,
      retainedTopSlot: teamRetained[teamIdx] === 1,
      pingPongBalls: wonLottery ? drawPingPongCombo(rng) : null,
    });
  }

  return results;
}

export function runMonteCarloSimulation(
  teams: readonly LotteryTeam[],
  drawCount: number,
  maxJump: number | null,
  trials = MONTE_CARLO_TRIALS
): MonteCarloSummary {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const n = teams.length;
  if (n === 0) {
    return { trials, elapsedMs: 0, rows: [] };
  }

  const ballsArr = teams.map((t) => Math.max(0, Math.floor(t.balls)));
  const totalBalls = ballsArr.reduce((acc, v) => acc + v, 0);
  const rng = new BufferedCryptoRng();

  const slotToTeamIdx = new Int32Array(n);
  const teamWonRound = new Int8Array(n);
  const teamClamped = new Uint8Array(n);
  const teamRetained = new Uint8Array(n);

  const pick1Counts = new Uint32Array(n);
  const top3Counts = new Uint32Array(n);
  const top4Counts = new Uint32Array(n);
  const worstPickSeen = new Uint16Array(n);
  const pickSums = new Float64Array(n);
  // Count occurrences at each team's theoretical floor (min(n, seed + drawCount))
  // We store full matrix (n <= 30 -> max 900 ints) so floorPct matches exact worst observed pick
  const pickMatrix = new Uint32Array(n * n);

  const top3Cutoff = Math.min(3, n);
  const top4Cutoff = Math.min(4, n);

  for (let t = 0; t < trials; t++) {
    executeSingleTrial(
      ballsArr,
      drawCount,
      maxJump,
      rng,
      slotToTeamIdx,
      teamWonRound,
      teamClamped,
      teamRetained
    );

    for (let s = 0; s < n; s++) {
      const teamIdx = slotToTeamIdx[s];
      const pick = s + 1;
      if (pick === 1) pick1Counts[teamIdx] += 1;
      if (pick <= top3Cutoff) top3Counts[teamIdx] += 1;
      if (pick <= top4Cutoff) top4Counts[teamIdx] += 1;
      if (pick > worstPickSeen[teamIdx]) worstPickSeen[teamIdx] = pick;
      pickSums[teamIdx] += pick;
      pickMatrix[teamIdx * n + s] += 1;
    }
  }

  const rows: MonteCarloTeamRow[] = teams.map((team, idx) => {
    const worst = worstPickSeen[idx] || team.seed;
    const floorCount = pickMatrix[idx * n + (worst - 1)];
    return {
      teamId: team.id,
      teamName: team.name,
      seed: team.seed,
      balls: ballsArr[idx],
      baseOddsPct: totalBalls > 0 ? (ballsArr[idx] / totalBalls) * 100 : 100 / n,
      pick1Pct: (pick1Counts[idx] / trials) * 100,
      top3Pct: (top3Counts[idx] / trials) * 100,
      top4Pct: (top4Counts[idx] / trials) * 100,
      floorPct: (floorCount / trials) * 100,
      worstPick: worst,
      avgPick: pickSums[idx] / trials,
    };
  });

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    trials,
    elapsedMs: Math.max(1, Math.round(end - start)),
    rows,
  };
}

/** ----------------------------------------------------------------
 * 隐私 Hash 分享工具（通过 @/utils/privateHash 安全读写，严禁直接写 location.hash）
 * ---------------------------------------------------------------- */
const LOTTERY_HASH_PREFIX = '#lottery=';
const MAX_SHARE_PAYLOAD = 6000;

export const draftLotteryShareHash = createPrivateHash(
  LOTTERY_HASH_PREFIX,
  'draftLotteryShare'
);

export function encodeLotteryShareToken(config: DraftLotteryShareConfig): string | null {
  const cleanedTeams = config.teams
    .map((t) => ({
      name: t.name.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 60),
      balls: Math.max(0, Math.min(MAX_BALLS_PER_TEAM, Math.floor(t.balls))),
    }))
    .filter((t) => t.name.length > 0);

  if (cleanedTeams.length < MIN_TEAMS || cleanedTeams.length > MAX_TEAMS) return null;

  const payload = {
    p: config.preset,
    d: Math.max(1, Math.min(cleanedTeams.length, Math.floor(config.drawCount))),
    j: config.maxJump !== null ? Math.max(1, Math.min(cleanedTeams.length, Math.floor(config.maxJump))) : null,
    t: cleanedTeams.map((x) => [x.name, x.balls] as [string, number]),
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  if (bytes.length > MAX_SHARE_PAYLOAD) return null;

  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (encoded.length > MAX_SHARE_PAYLOAD) return null;
  return `${encoded.length.toString(36)}.${encoded}`;
}

export function decodeLotteryShareToken(token: string): DraftLotteryShareConfig | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(
    token.slice(0, MAX_SHARE_PAYLOAD + 64)
  );
  if (!match) return null;

  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_SHARE_PAYLOAD || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed = JSON.parse(decoded) as {
      p?: unknown;
      d?: unknown;
      j?: unknown;
      t?: unknown;
    };

    if (!Array.isArray(parsed.t)) return null;
    const teams: Array<{ name: string; balls: number }> = [];
    for (const item of parsed.t) {
      if (!Array.isArray(item) || item.length < 2) continue;
      const rawName = typeof item[0] === 'string' ? item[0] : '';
      const rawBalls = typeof item[1] === 'number' && Number.isFinite(item[1]) ? item[1] : 0;
      const name = rawName.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 60);
      if (!name) continue;
      teams.push({
        name,
        balls: Math.max(0, Math.min(MAX_BALLS_PER_TEAM, Math.floor(rawBalls))),
      });
    }

    if (teams.length < MIN_TEAMS || teams.length > MAX_TEAMS) return null;

    const preset: LeaguePresetId =
      parsed.p === 'nba' || parsed.p === 'nhl' || parsed.p === 'mlb' || parsed.p === 'custom'
        ? parsed.p
        : 'custom';
    const drawCount =
      typeof parsed.d === 'number' && Number.isFinite(parsed.d)
        ? Math.max(1, Math.min(teams.length, Math.floor(parsed.d)))
        : Math.min(4, teams.length);
    const maxJump =
      typeof parsed.j === 'number' && Number.isFinite(parsed.j) && parsed.j > 0
        ? Math.max(1, Math.min(teams.length, Math.floor(parsed.j)))
        : null;

    return { preset, drawCount, maxJump, teams };
  } catch {
    return null;
  }
}

export function buildLotteryShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${LOTTERY_HASH_PREFIX}${token}`;
}
