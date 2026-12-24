import { randomInt } from '@/utils/random';

export type TeamCount = 4 | 8 | 12 | 14 | 16;
export type SeriesFormat = 1 | 3 | 5 | 7;
export type TemplateId = 'basketball' | 'football' | 'hockey' | 'esports';
export type RoundKey = 'firstRound' | 'quarterfinals' | 'semifinals' | 'finals';

export interface PlayoffTeam {
  id: string;
  seed: number;
  name: string;
  elo: number;
}

export interface GameOutcome {
  gameNumber: number;
  homeTeamId: string;
  winnerId: string;
  homeWinProb: number;
}

export interface SeriesMatch {
  id: string;
  roundIndex: number;
  matchIndex: number;
  teamA: PlayoffTeam | null;
  teamB: PlayoffTeam | null;
  isBye: boolean;
  winsA: number;
  winsB: number;
  winnerId: string | null;
  lockedWinnerId: string | null;
  games: GameOutcome[];
  seriesWinProbA: number;
}

export interface BracketRound {
  roundIndex: number;
  key: RoundKey;
  matches: SeriesMatch[];
}

export interface PlayoffState {
  teamCount: TeamCount;
  seriesFormat: SeriesFormat;
  homeAdvantage: number;
  teams: PlayoffTeam[];
  rounds: BracketRound[];
  champion: PlayoffTeam | null;
  runnerUp: PlayoffTeam | null;
  lockedWinners: Record<string, string>;
}

export interface MonteCarloTeamStat {
  team: PlayoffTeam;
  semifinalPct: number;
  finalPct: number;
  championPct: number;
  expectedWins: number;
}

export const TEAM_COUNTS: readonly TeamCount[] = [4, 8, 12, 14, 16];
export const SERIES_FORMATS: readonly SeriesFormat[] = [1, 3, 5, 7];
export const MIN_ELO = 1000;
export const MAX_ELO = 2200;
export const DEFAULT_HOME_ADVANTAGE = 35;

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

/** 53-bit uniform float in [0, 1) powered by Web Crypto via randomInt */
function randomUnitFloat(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** Standard seeded first-round matchups for power-of-two bracket trees */
const SEED_PAIRS: Record<4 | 8 | 16, ReadonlyArray<readonly [number, number]>> = {
  4: [
    [1, 4],
    [2, 3],
  ],
  8: [
    [1, 8],
    [4, 5],
    [2, 7],
    [3, 6],
  ],
  16: [
    [1, 16],
    [8, 9],
    [4, 13],
    [5, 12],
    [2, 15],
    [7, 10],
    [3, 14],
    [6, 11],
  ],
};

/** Home-court pattern relative to higher seed (true = higher seed hosts) */
const HOME_PATTERNS: Record<SeriesFormat, readonly boolean[]> = {
  1: [true],
  3: [true, false, true],
  5: [true, true, false, false, true],
  7: [true, true, false, false, true, false, true],
};

interface TemplateEntry {
  name: string;
  elo: number;
}

const TEMPLATES: Record<TemplateId, readonly TemplateEntry[]> = {
  basketball: [
    { name: 'Boston Clovers', elo: 1755 },
    { name: 'Oklahoma Storm', elo: 1735 },
    { name: 'Denver Peaks', elo: 1715 },
    { name: 'New York Skyline', elo: 1695 },
    { name: 'Cleveland Knights', elo: 1675 },
    { name: 'Minnesota North', elo: 1660 },
    { name: 'Dallas Mustangs', elo: 1645 },
    { name: 'Milwaukee Stags', elo: 1630 },
    { name: 'Los Angeles Royals', elo: 1615 },
    { name: 'Golden Bay Bridges', elo: 1600 },
    { name: 'Indiana Racers', elo: 1585 },
    { name: 'Phoenix Solar', elo: 1570 },
    { name: 'Orlando Comets', elo: 1550 },
    { name: 'Miami Tropics', elo: 1535 },
    { name: 'Houston Orbits', elo: 1515 },
    { name: 'Sacramento Crowns', elo: 1495 },
  ],
  football: [
    { name: 'Kansas City Monarchs', elo: 1760 },
    { name: 'Detroit Pride', elo: 1735 },
    { name: 'Baltimore Crows', elo: 1720 },
    { name: 'Buffalo Frost', elo: 1705 },
    { name: 'Philadelphia Falcons', elo: 1685 },
    { name: 'San Francisco Gold', elo: 1665 },
    { name: 'Green Bay Tundra', elo: 1645 },
    { name: 'Houston Longhorns', elo: 1625 },
    { name: 'Minnesota Fjords', elo: 1610 },
    { name: 'Pittsburgh Foundry', elo: 1595 },
    { name: 'Los Angeles Quake', elo: 1580 },
    { name: 'Tampa Bay Corsairs', elo: 1565 },
    { name: 'Cincinnati Stripes', elo: 1545 },
    { name: 'Seattle Cascades', elo: 1530 },
    { name: 'Miami Reef', elo: 1510 },
    { name: 'Dallas Lone Stars', elo: 1490 },
  ],
  hockey: [
    { name: 'Florida Lynx', elo: 1745 },
    { name: 'Edmonton North', elo: 1725 },
    { name: 'Dallas Ice', elo: 1710 },
    { name: 'Carolina Gale', elo: 1695 },
    { name: 'New York Blades', elo: 1675 },
    { name: 'Colorado Glaciers', elo: 1660 },
    { name: 'Winnipeg Wings', elo: 1645 },
    { name: 'Vancouver Orcas', elo: 1625 },
    { name: 'Boston Bears', elo: 1610 },
    { name: 'Toronto Maples', elo: 1595 },
    { name: 'Vegas Aces', elo: 1580 },
    { name: 'Tampa Bay Bolts', elo: 1565 },
    { name: 'Los Angeles Frost', elo: 1545 },
    { name: 'Nashville Strings', elo: 1530 },
    { name: 'Washington Summit', elo: 1510 },
    { name: 'New York Isles', elo: 1490 },
  ],
  esports: [
    { name: 'Seoul Titans', elo: 1780 },
    { name: 'Shanghai Phoenix', elo: 1750 },
    { name: 'Busan Nova', elo: 1720 },
    { name: 'Berlin Vanguard', elo: 1690 },
    { name: 'Los Angeles Pulse', elo: 1665 },
    { name: 'Tokyo Ronin', elo: 1640 },
    { name: 'Paris Eclipse', elo: 1620 },
    { name: 'Taipei Horizon', elo: 1600 },
    { name: 'Stockholm Frost', elo: 1580 },
    { name: 'London Crown', elo: 1560 },
    { name: 'Sao Paulo Flare', elo: 1540 },
    { name: 'Warsaw Apex', elo: 1520 },
    { name: 'Toronto Spark', elo: 1500 },
    { name: 'Sydney Wave', elo: 1480 },
    { name: 'Singapore Prism', elo: 1460 },
    { name: 'Madrid Zenith', elo: 1440 },
  ],
};

export const TEMPLATE_DEFAULT_FORMAT: Record<TemplateId, { teamCount: TeamCount; format: SeriesFormat; homeAdvantage: number }> = {
  basketball: { teamCount: 16, format: 7, homeAdvantage: 40 },
  football: { teamCount: 14, format: 1, homeAdvantage: 35 },
  hockey: { teamCount: 16, format: 7, homeAdvantage: 30 },
  esports: { teamCount: 8, format: 5, homeAdvantage: 0 },
};

export function createTeamsFromTemplate(template: TemplateId, count: TeamCount): PlayoffTeam[] {
  const source = TEMPLATES[template];
  return source.slice(0, count).map((entry, idx) => ({
    id: `t-${idx + 1}`,
    seed: idx + 1,
    name: entry.name,
    elo: entry.elo,
  }));
}

export function resizeTeams(
  currentTeams: readonly PlayoffTeam[],
  newCount: TeamCount,
  fallbackTemplate: TemplateId = 'basketball'
): PlayoffTeam[] {
  const fallback = TEMPLATES[fallbackTemplate];
  const next: PlayoffTeam[] = [];
  for (let i = 0; i < newCount; i++) {
    const existing = currentTeams[i];
    if (existing) {
      next.push({ ...existing, id: `t-${i + 1}`, seed: i + 1 });
    } else {
      const fb = fallback[i] ?? { name: `Team ${i + 1}`, elo: Math.max(1350, 1680 - i * 18) };
      next.push({ id: `t-${i + 1}`, seed: i + 1, name: fb.name, elo: fb.elo });
    }
  }
  return next;
}

export function clampElo(value: number): number {
  if (!Number.isFinite(value)) return 1500;
  return Math.max(MIN_ELO, Math.min(MAX_ELO, Math.round(value)));
}

/** Logistic Elo single-game win probability for teamA given signed home bonus */
export function singleGameWinProb(eloA: number, eloB: number, signedHomeBonusForA: number): number {
  const diff = eloA + signedHomeBonusForA - eloB;
  return 1 / (1 + Math.pow(10, -diff / 400));
}

/**
 * Exact analytical probability that teamA wins a best-of-N series against teamB,
 * accounting for alternating home-court games (higher seed hosts game 1).
 */
export function computeSeriesWinProb(
  teamA: PlayoffTeam,
  teamB: PlayoffTeam,
  seriesFormat: SeriesFormat,
  homeAdvantage: number
): number {
  const winsNeeded = Math.floor(seriesFormat / 2) + 1;
  const pattern = HOME_PATTERNS[seriesFormat];
  const aIsHigherSeed = teamA.seed <= teamB.seed;

  const gameProbs: number[] = pattern.map((higherSeedHosts) => {
    const aHosts = aIsHigherSeed ? higherSeedHosts : !higherSeedHosts;
    const bonus = aHosts ? homeAdvantage : -homeAdvantage;
    return singleGameWinProb(teamA.elo, teamB.elo, bonus);
  });

  // DP: dp[wA][wB] = probability of reaching state (wA, wB)
  const dp: number[][] = Array.from({ length: winsNeeded + 1 }, () =>
    new Array<number>(winsNeeded + 1).fill(0)
  );
  dp[0][0] = 1;

  let probA = 0;
  for (let wA = 0; wA < winsNeeded; wA++) {
    for (let wB = 0; wB < winsNeeded; wB++) {
      const pState = dp[wA][wB];
      if (pState === 0) continue;
      const gIdx = wA + wB;
      const pWinA = gameProbs[gIdx] ?? 0.5;
      if (wA + 1 === winsNeeded) {
        probA += pState * pWinA;
      } else {
        dp[wA + 1][wB] += pState * pWinA;
      }
      if (wB + 1 < winsNeeded) {
        dp[wA][wB + 1] += pState * (1 - pWinA);
      }
    }
  }
  return probA;
}

function simulateSeries(
  teamA: PlayoffTeam,
  teamB: PlayoffTeam,
  seriesFormat: SeriesFormat,
  homeAdvantage: number,
  forcedWinnerId: string | null
): { winsA: number; winsB: number; winnerId: string; games: GameOutcome[] } {
  const winsNeeded = Math.floor(seriesFormat / 2) + 1;
  const pattern = HOME_PATTERNS[seriesFormat];
  const aIsHigherSeed = teamA.seed <= teamB.seed;

  const runOnce = (): { winsA: number; winsB: number; winnerId: string; games: GameOutcome[] } => {
    let winsA = 0;
    let winsB = 0;
    const games: GameOutcome[] = [];
    for (let g = 0; g < seriesFormat && winsA < winsNeeded && winsB < winsNeeded; g++) {
      const higherSeedHosts = pattern[g];
      const aHosts = aIsHigherSeed ? higherSeedHosts : !higherSeedHosts;
      const pA = singleGameWinProb(teamA.elo, teamB.elo, aHosts ? homeAdvantage : -homeAdvantage);
      const aWins = randomUnitFloat() < pA;
      if (aWins) winsA++;
      else winsB++;
      games.push({
        gameNumber: g + 1,
        homeTeamId: aHosts ? teamA.id : teamB.id,
        winnerId: aWins ? teamA.id : teamB.id,
        homeWinProb: aHosts ? pA : 1 - pA,
      });
    }
    return {
      winsA,
      winsB,
      winnerId: winsA >= winsNeeded ? teamA.id : teamB.id,
      games,
    };
  };

  if (!forcedWinnerId) {
    return runOnce();
  }

  // Try conditional sampling up to 24 times for realistic score distribution
  for (let attempt = 0; attempt < 24; attempt++) {
    const sample = runOnce();
    if (sample.winnerId === forcedWinnerId) return sample;
  }

  // Deterministic fallback respecting forcedWinnerId if Elo gap is extreme
  const loserWins = winsNeeded > 1 ? randomInt(winsNeeded) : 0;
  const forcedIsA = forcedWinnerId === teamA.id;
  const winsA = forcedIsA ? winsNeeded : loserWins;
  const winsB = forcedIsA ? loserWins : winsNeeded;
  const games: GameOutcome[] = [];
  const totalGames = winsA + winsB;
  let remWinner = winsNeeded;
  let remLoser = loserWins;
  for (let g = 0; g < totalGames; g++) {
    const higherSeedHosts = pattern[g];
    const aHosts = aIsHigherSeed ? higherSeedHosts : !higherSeedHosts;
    const pA = singleGameWinProb(teamA.elo, teamB.elo, aHosts ? homeAdvantage : -homeAdvantage);
    // Final game must go to forced winner
    let forcedWinsThisGame: boolean;
    if (g === totalGames - 1) {
      forcedWinsThisGame = true;
    } else if (remWinner === 1) {
      forcedWinsThisGame = false;
    } else if (remLoser === 0) {
      forcedWinsThisGame = true;
    } else {
      forcedWinsThisGame = randomInt(remWinner + remLoser - 1) < remWinner - 1;
    }
    if (forcedWinsThisGame) remWinner--;
    else remLoser--;
    const winnerId = forcedWinsThisGame
      ? forcedWinnerId
      : forcedIsA
        ? teamB.id
        : teamA.id;
    games.push({
      gameNumber: g + 1,
      homeTeamId: aHosts ? teamA.id : teamB.id,
      winnerId,
      homeWinProb: aHosts ? pA : 1 - pA,
    });
  }
  return { winsA, winsB, winnerId: forcedWinnerId, games };
}

function getRoundKeys(bracketSize: 4 | 8 | 16): RoundKey[] {
  if (bracketSize === 4) return ['semifinals', 'finals'];
  if (bracketSize === 8) return ['quarterfinals', 'semifinals', 'finals'];
  return ['firstRound', 'quarterfinals', 'semifinals', 'finals'];
}

function simulateSeriesDeterministic(
  teamA: PlayoffTeam,
  teamB: PlayoffTeam,
  seriesFormat: SeriesFormat,
  homeAdvantage: number,
  forcedWinnerId: string | null,
  seriesWinProbA: number
): { winsA: number; winsB: number; winnerId: string; games: GameOutcome[] } {
  const winsNeeded = Math.floor(seriesFormat / 2) + 1;
  const pattern = HOME_PATTERNS[seriesFormat];
  const aIsHigherSeed = teamA.seed <= teamB.seed;
  const winnerIsA = forcedWinnerId
    ? forcedWinnerId === teamA.id
    : seriesWinProbA >= 0.5;
  const winnerId = winnerIsA ? teamA.id : teamB.id;
  const winProb = winnerIsA ? seriesWinProbA : 1 - seriesWinProbA;
  const loserWins =
    winsNeeded > 1
      ? Math.max(0, Math.min(winsNeeded - 1, Math.round((1 - winProb) * seriesFormat)))
      : 0;
  const winsA = winnerIsA ? winsNeeded : loserWins;
  const winsB = winnerIsA ? loserWins : winsNeeded;
  const totalGames = winsA + winsB;
  const games: GameOutcome[] = [];
  let remWinner = winsNeeded;
  let remLoser = loserWins;
  for (let g = 0; g < totalGames; g++) {
    const higherSeedHosts = pattern[g];
    const aHosts = aIsHigherSeed ? higherSeedHosts : !higherSeedHosts;
    const pA = singleGameWinProb(teamA.elo, teamB.elo, aHosts ? homeAdvantage : -homeAdvantage);
    let winnerTakesGame: boolean;
    if (g === totalGames - 1) {
      winnerTakesGame = true;
    } else if (remWinner === 1) {
      winnerTakesGame = false;
    } else if (remLoser === 0) {
      winnerTakesGame = true;
    } else {
      winnerTakesGame = g % 2 === 0;
    }
    if (winnerTakesGame) remWinner--;
    else remLoser--;
    games.push({
      gameNumber: g + 1,
      homeTeamId: aHosts ? teamA.id : teamB.id,
      winnerId: winnerTakesGame ? winnerId : winnerIsA ? teamB.id : teamA.id,
      homeWinProb: aHosts ? pA : 1 - pA,
    });
  }
  return { winsA, winsB, winnerId, games };
}

export function simulatePlayoffBracket(
  teams: readonly PlayoffTeam[],
  teamCount: TeamCount,
  seriesFormat: SeriesFormat,
  homeAdvantage: number,
  lockedWinners: Record<string, string> = {},
  previousRounds?: readonly BracketRound[],
  preserveBeforeRound?: number,
  changedMatchId?: string,
  deterministic = false
): PlayoffState {
  const activeTeams = teams.slice(0, teamCount).map((t, idx) => ({
    ...t,
    seed: idx + 1,
    elo: clampElo(t.elo),
  }));
  const teamBySeed = new Map<number, PlayoffTeam>();
  for (const t of activeTeams) teamBySeed.set(t.seed, t);

  const bracketSize: 4 | 8 | 16 = teamCount <= 4 ? 4 : teamCount <= 8 ? 8 : 16;
  const roundKeys = getRoundKeys(bracketSize);
  const firstPairs = SEED_PAIRS[bracketSize];

  const validLocks: Record<string, string> = {};
  const rounds: BracketRound[] = [];

  // Build Round 0
  let currentEntrants: Array<PlayoffTeam | null> = [];
  for (const [seedA, seedB] of firstPairs) {
    currentEntrants.push(teamBySeed.get(seedA) ?? null);
    currentEntrants.push(teamBySeed.get(seedB) ?? null);
  }

  for (let r = 0; r < roundKeys.length; r++) {
    const matches: SeriesMatch[] = [];
    const nextEntrants: Array<PlayoffTeam | null> = [];
    const matchCount = currentEntrants.length / 2;

    for (let m = 0; m < matchCount; m++) {
      const id = `r${r}-m${m}`;
      const rawA = currentEntrants[m * 2];
      const rawB = currentEntrants[m * 2 + 1];

      // Order higher seed (smaller seed number) on top as teamA when both exist
      let teamA = rawA;
      let teamB = rawB;
      if (teamA && teamB && teamB.seed < teamA.seed) {
        teamA = rawB;
        teamB = rawA;
      } else if (!teamA && teamB) {
        teamA = teamB;
        teamB = null;
      }

      if (teamA && !teamB) {
        // Automatic Bye for higher seed
        matches.push({
          id,
          roundIndex: r,
          matchIndex: m,
          teamA,
          teamB: null,
          isBye: true,
          winsA: 0,
          winsB: 0,
          winnerId: teamA.id,
          lockedWinnerId: null,
          games: [],
          seriesWinProbA: 1,
        });
        nextEntrants.push(teamA);
        continue;
      }

      if (!teamA || !teamB) {
        matches.push({
          id,
          roundIndex: r,
          matchIndex: m,
          teamA,
          teamB,
          isBye: false,
          winsA: 0,
          winsB: 0,
          winnerId: null,
          lockedWinnerId: null,
          games: [],
          seriesWinProbA: 0.5,
        });
        nextEntrants.push(null);
        continue;
      }

      const rawLock = lockedWinners[id] ?? null;
      const lockedWinnerId =
        rawLock === teamA.id || rawLock === teamB.id ? rawLock : null;
      if (lockedWinnerId) {
        validLocks[id] = lockedWinnerId;
      }

      const seriesWinProbA = computeSeriesWinProb(teamA, teamB, seriesFormat, homeAdvantage);

      // Preserve untouched matches from previous rounds or sibling matches in the same round
      const prevMatch = previousRounds?.[r]?.matches[m];
      const canPreserve =
        prevMatch &&
        preserveBeforeRound !== undefined &&
        (r < preserveBeforeRound || (r === preserveBeforeRound && id !== changedMatchId)) &&
        prevMatch.teamA?.id === teamA.id &&
        prevMatch.teamB?.id === teamB.id &&
        prevMatch.lockedWinnerId === lockedWinnerId;

      if (canPreserve) {
        const preserved: SeriesMatch = {
          ...prevMatch,
          teamA,
          teamB,
          seriesWinProbA,
        };
        matches.push(preserved);
        nextEntrants.push(preserved.winnerId === teamA.id ? teamA : teamB);
        continue;
      }

      const sim = deterministic
        ? simulateSeriesDeterministic(
            teamA,
            teamB,
            seriesFormat,
            homeAdvantage,
            lockedWinnerId,
            seriesWinProbA
          )
        : simulateSeries(teamA, teamB, seriesFormat, homeAdvantage, lockedWinnerId);
      matches.push({
        id,
        roundIndex: r,
        matchIndex: m,
        teamA,
        teamB,
        isBye: false,
        winsA: sim.winsA,
        winsB: sim.winsB,
        winnerId: sim.winnerId,
        lockedWinnerId,
        games: sim.games,
        seriesWinProbA,
      });
      nextEntrants.push(sim.winnerId === teamA.id ? teamA : teamB);
    }

    rounds.push({
      roundIndex: r,
      key: roundKeys[r],
      matches,
    });
    currentEntrants = nextEntrants;
  }

  const finalMatch = rounds[rounds.length - 1]?.matches[0];
  let champion: PlayoffTeam | null = null;
  let runnerUp: PlayoffTeam | null = null;
  if (finalMatch && finalMatch.teamA && finalMatch.teamB && finalMatch.winnerId) {
    champion = finalMatch.winnerId === finalMatch.teamA.id ? finalMatch.teamA : finalMatch.teamB;
    runnerUp = finalMatch.winnerId === finalMatch.teamA.id ? finalMatch.teamB : finalMatch.teamA;
  }

  return {
    teamCount,
    seriesFormat,
    homeAdvantage,
    teams: activeTeams,
    rounds,
    champion,
    runnerUp,
    lockedWinners: validLocks,
  };
}

/** Fast 1,000-run Monte Carlo playoff simulator powered by Web Crypto */
export function runPlayoffMonteCarlo(
  teams: readonly PlayoffTeam[],
  teamCount: TeamCount,
  seriesFormat: SeriesFormat,
  homeAdvantage: number,
  iterations = 1000
): MonteCarloTeamStat[] {
  const activeTeams = teams.slice(0, teamCount).map((t, idx) => ({
    ...t,
    seed: idx + 1,
    elo: clampElo(t.elo),
  }));
  const bracketSize: 4 | 8 | 16 = teamCount <= 4 ? 4 : teamCount <= 8 ? 8 : 16;
  const firstPairs = SEED_PAIRS[bracketSize];
  const totalRounds = bracketSize === 4 ? 2 : bracketSize === 8 ? 3 : 4;
  const sfRoundIdx = totalRounds - 2;
  const finalRoundIdx = totalRounds - 1;

  const teamIndex = new Map<string, number>();
  activeTeams.forEach((t, idx) => teamIndex.set(t.id, idx));

  const teamBySeed = new Map<number, PlayoffTeam>();
  for (const t of activeTeams) teamBySeed.set(t.seed, t);

  // Precompute exact series win probability matrix for all pairs (O(N^2), N <= 16)
  const n = activeTeams.length;
  const pairWinProb: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0.5));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const p = computeSeriesWinProb(activeTeams[i], activeTeams[j], seriesFormat, homeAdvantage);
      pairWinProb[i][j] = p;
      pairWinProb[j][i] = 1 - p;
    }
  }

  const sfCounts = new Int32Array(n);
  const finalCounts = new Int32Array(n);
  const champCounts = new Int32Array(n);
  const seriesWins = new Int32Array(n);

  const initialSlots: number[] = [];
  for (const [sA, sB] of firstPairs) {
    const tA = teamBySeed.get(sA);
    const tB = teamBySeed.get(sB);
    initialSlots.push(tA ? (teamIndex.get(tA.id) ?? -1) : -1);
    initialSlots.push(tB ? (teamIndex.get(tB.id) ?? -1) : -1);
  }

  for (let iter = 0; iter < iterations; iter++) {
    let slots = initialSlots;
    for (let r = 0; r < totalRounds; r++) {
      const nextSlots: number[] = [];
      for (let m = 0; m < slots.length; m += 2) {
        const idxA = slots[m];
        const idxB = slots[m + 1];
        if (r === sfRoundIdx) {
          if (idxA >= 0) sfCounts[idxA]++;
          if (idxB >= 0) sfCounts[idxB]++;
        }
        if (r === finalRoundIdx) {
          if (idxA >= 0) finalCounts[idxA]++;
          if (idxB >= 0) finalCounts[idxB]++;
        }

        let winnerIdx = -1;
        if (idxA >= 0 && idxB < 0) {
          winnerIdx = idxA;
        } else if (idxB >= 0 && idxA < 0) {
          winnerIdx = idxB;
        } else if (idxA >= 0 && idxB >= 0) {
          const aWins = randomUnitFloat() < pairWinProb[idxA][idxB];
          winnerIdx = aWins ? idxA : idxB;
          seriesWins[winnerIdx]++;
        }
        nextSlots.push(winnerIdx);
      }
      slots = nextSlots;
    }
    const champIdx = slots[0];
    if (champIdx >= 0) {
      champCounts[champIdx]++;
    }
  }

  const stats: MonteCarloTeamStat[] = activeTeams.map((team, idx) => ({
    team,
    semifinalPct: (sfCounts[idx] / iterations) * 100,
    finalPct: (finalCounts[idx] / iterations) * 100,
    championPct: (champCounts[idx] / iterations) * 100,
    expectedWins: seriesWins[idx] / iterations,
  }));

  stats.sort((a, b) => {
    if (b.championPct !== a.championPct) return b.championPct - a.championPct;
    if (b.finalPct !== a.finalPct) return b.finalPct - a.finalPct;
    if (b.semifinalPct !== a.semifinalPct) return b.semifinalPct - a.semifinalPct;
    return a.team.seed - b.team.seed;
  });

  return stats;
}
