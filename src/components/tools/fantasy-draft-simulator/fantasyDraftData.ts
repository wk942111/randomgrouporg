import { randomInt } from '@/utils/random';

export type Position = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF';
export type DraftFormat = 'snake' | '3rr' | 'linear';
export type AiStyle = 'balanced' | 'zeroRb' | 'scarcity';
export type TeamCountOption = 8 | 10 | 12 | 14;
export type RoundCountOption = 6 | 8 | 10 | 12;
export type TimerOption = 0 | 30 | 60;

export interface DraftPlayer {
  id: string;
  name: string;
  position: Position;
  clubCode: string;
  byeWeek: number;
  adp: number;
  projectedPoints: number;
  tier: number;
}

export interface DraftSlot {
  overall: number;
  round: number;
  pickInRound: number;
  teamIndex: number; // 0-based
}

export interface DraftPick {
  overall: number;
  round: number;
  pickInRound: number;
  teamIndex: number;
  player: DraftPlayer;
  autoPicked: boolean;
}

export interface TeamGradeSummary {
  teamIndex: number;
  isUser: boolean;
  totalProjected: number;
  starterProjected: number;
  adpValueDelta: number;
  grade: string;
  score: number;
  counts: Record<Position, number>;
}

export const TEAM_COUNT_OPTIONS: readonly TeamCountOption[] = [8, 10, 12, 14];
export const ROUND_COUNT_OPTIONS: readonly RoundCountOption[] = [6, 8, 10, 12];
export const TIMER_OPTIONS: readonly TimerOption[] = [0, 30, 60];
export const ALL_POSITIONS: readonly Position[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'];

interface FictionalClub {
  code: string;
  name: string;
  byeWeek: number;
}

const FICTIONAL_CLUBS: readonly FictionalClub[] = [
  { code: 'MTR', name: 'Metro Ironhawks', byeWeek: 5 },
  { code: 'BAY', name: 'Bayfront Pelicans', byeWeek: 5 },
  { code: 'SUM', name: 'Summit Timberwolves', byeWeek: 5 },
  { code: 'VAL', name: 'Valley Mustangs', byeWeek: 6 },
  { code: 'HRB', name: 'Harbor Mariners', byeWeek: 6 },
  { code: 'RVR', name: 'Riverdale Otters', byeWeek: 6 },
  { code: 'CYN', name: 'Canyon Scorpions', byeWeek: 7 },
  { code: 'NRT', name: 'Northstar Huskies', byeWeek: 7 },
  { code: 'CST', name: 'Coastline Sharks', byeWeek: 7 },
  { code: 'PRR', name: 'Prairie Bisons', byeWeek: 8 },
  { code: 'FRG', name: 'Forge Anvils', byeWeek: 8 },
  { code: 'GLC', name: 'Glacier Grizzlies', byeWeek: 8 },
  { code: 'DSR', name: 'Desert Roadrunners', byeWeek: 9 },
  { code: 'PKW', name: 'Parkway Falcons', byeWeek: 9 },
  { code: 'CRN', name: 'Crown Monarchs', byeWeek: 9 },
  { code: 'LKS', name: 'Lakeside Loons', byeWeek: 10 },
  { code: 'RDG', name: 'Ridgeline Condors', byeWeek: 10 },
  { code: 'STL', name: 'Steelport Titans', byeWeek: 10 },
  { code: 'SND', name: 'Sundown Coyotes', byeWeek: 10 },
  { code: 'PRT', name: 'Portside Clippers', byeWeek: 11 },
  { code: 'HLN', name: 'Highland Stags', byeWeek: 11 },
  { code: 'BRG', name: 'Bridgewater Herons', byeWeek: 11 },
  { code: 'MDP', name: 'Midplains Badgers', byeWeek: 11 },
  { code: 'SLV', name: 'Silverton Lynxes', byeWeek: 12 },
  { code: 'OBS', name: 'Obsidian Ravens', byeWeek: 12 },
  { code: 'CRD', name: 'Crestview Eagles', byeWeek: 12 },
  { code: 'WND', name: 'Windward Kestrels', byeWeek: 13 },
  { code: 'FLM', name: 'Flamecrest Phoenix', byeWeek: 13 },
  { code: 'TRB', name: 'Timberline Elks', byeWeek: 13 },
  { code: 'CLF', name: 'Cliffside Ospreys', byeWeek: 14 },
  { code: 'VLT', name: 'Volt City Sparks', byeWeek: 14 },
  { code: 'GTD', name: 'Gatehouse Knights', byeWeek: 14 },
];

const FIRST_NAMES: readonly string[] = [
  'Marcus', 'Devon', 'Caleb', 'Trey', 'Jordan', 'Malik', 'Nolan', 'Darius',
  'Jalen', 'Carter', 'Xavier', 'Owen', 'Desmond', 'Landon', 'Micah', 'Tanner',
  'Trevor', 'Isaiah', 'Garrett', 'Damon', 'Cole', 'Kieran', 'Ronan', 'Andre',
  'Grant', 'Bryce', 'Cedric', 'Logan', 'Sterling', 'Quentin', 'Kendall', 'Blake',
  'Elias', 'Corbin', 'Avery', 'Miles', 'Gavin', 'Hector', 'Julian', 'Reese',
  'Weston', 'Dante', 'Kyler', 'Tobias', 'Shawn', 'Dominic', 'Peyton', 'Roman',
  'Lucas', 'Nathan', 'Adrian', 'Victor', 'Eli', 'Spencer', 'Griffin', 'Callum',
  'Tyson', 'Braxton', 'Camden', 'Rory', 'Jonah', 'Preston', 'Keegan', 'Samson',
];

const LAST_NAMES: readonly string[] = [
  'Vance', 'Mercer', 'Holloway', 'Thornton', 'Prescott', 'Callahan', 'Kessler', 'Whitaker',
  'Delgado', 'Sutton', 'Redmond', 'Langford', 'Bramwell', 'Hargrove', 'Calloway', 'McAllister',
  'Galloway', 'Fenwick', 'Pendleton', 'Sinclair', 'Donovan', 'Matthews', 'Kowalski', 'Ramirez',
  'Bauer', 'Carver', 'Lockhart', 'Shepherd', 'Pritchard', 'Vaughn', 'Ellington', 'Hensley',
  'Aldridge', 'Beauchamp', 'Carrington', 'Drummond', 'Fairchild', 'Gallagher', 'Halstead', 'Ingram',
  'Jarvis', 'Kincaid', 'Lombardi', 'Montoya', 'Navarro', 'Olsen', 'Palumbo', 'Quintero',
  'Rutherford', 'Stafford', 'Taggart', 'Underwood', 'Valdez', 'Wakefield', 'Yates', 'Zimmer',
];

/**
 * 192-slot fantasy position blueprint mimicking realistic Half-PPR mock draft ADP distribution:
 * 24 QB, 52 RB, 60 WR, 24 TE, 16 K, 16 DEF = 192 players (covers 14 teams x 12 rounds = 168 picks + 24 buffer).
 */
const POSITION_BLUEPRINT: readonly Position[] = [
  // Picks 1-12 (Round 1)
  'RB', 'WR', 'WR', 'RB', 'WR', 'RB', 'WR', 'RB', 'WR', 'RB', 'WR', 'TE',
  // Picks 13-24 (Round 2)
  'WR', 'RB', 'WR', 'RB', 'WR', 'QB', 'RB', 'WR', 'TE', 'RB', 'QB', 'WR',
  // Picks 25-36 (Round 3)
  'RB', 'WR', 'QB', 'RB', 'WR', 'TE', 'RB', 'WR', 'QB', 'WR', 'RB', 'WR',
  // Picks 37-48 (Round 4)
  'RB', 'WR', 'TE', 'RB', 'WR', 'QB', 'RB', 'WR', 'RB', 'WR', 'TE', 'RB',
  // Picks 49-60 (Round 5)
  'WR', 'QB', 'RB', 'WR', 'RB', 'WR', 'TE', 'RB', 'WR', 'QB', 'RB', 'WR',
  // Picks 61-72 (Round 6)
  'RB', 'WR', 'TE', 'RB', 'WR', 'QB', 'RB', 'WR', 'RB', 'WR', 'TE', 'WR',
  // Picks 73-84 (Round 7)
  'RB', 'WR', 'QB', 'RB', 'WR', 'TE', 'RB', 'WR', 'RB', 'QB', 'WR', 'RB',
  // Picks 85-96 (Round 8)
  'WR', 'TE', 'RB', 'WR', 'QB', 'RB', 'WR', 'RB', 'TE', 'WR', 'RB', 'WR',
  // Picks 97-108 (Round 9)
  'QB', 'RB', 'WR', 'RB', 'TE', 'WR', 'DEF', 'RB', 'WR', 'QB', 'RB', 'WR',
  // Picks 109-120 (Round 10)
  'TE', 'DEF', 'RB', 'WR', 'K', 'QB', 'RB', 'WR', 'DEF', 'TE', 'RB', 'WR',
  // Picks 121-132 (Round 11)
  'K', 'QB', 'RB', 'WR', 'DEF', 'TE', 'RB', 'WR', 'K', 'QB', 'RB', 'WR',
  // Picks 133-144 (Round 12)
  'DEF', 'TE', 'RB', 'WR', 'K', 'DEF', 'QB', 'RB', 'WR', 'TE', 'K', 'DEF',
  // Picks 145-156 (Round 13 depth)
  'RB', 'WR', 'QB', 'K', 'DEF', 'TE', 'RB', 'WR', 'K', 'DEF', 'QB', 'RB',
  // Picks 157-168 (Round 14 depth)
  'WR', 'TE', 'K', 'DEF', 'QB', 'RB', 'WR', 'K', 'DEF', 'TE', 'RB', 'WR',
  // Picks 169-180 (Round 15 depth)
  'QB', 'K', 'DEF', 'TE', 'RB', 'WR', 'K', 'DEF', 'QB', 'RB', 'WR', 'K',
  // Picks 181-192 (Round 16 depth)
  'DEF', 'TE', 'QB', 'K', 'DEF', 'WR', 'K', 'DEF', 'QB', 'K', 'DEF', 'K',
];

const POSITION_PROJECTION_CURVE: Record<Position, { top: number; floor: number }> = {
  QB: { top: 362, floor: 205 },
  RB: { top: 312, floor: 92 },
  WR: { top: 304, floor: 88 },
  TE: { top: 236, floor: 74 },
  K: { top: 156, floor: 118 },
  DEF: { top: 152, floor: 102 },
};

function buildPlayerPool(): DraftPlayer[] {
  const positionTotals: Record<Position, number> = {
    QB: 0,
    RB: 0,
    WR: 0,
    TE: 0,
    K: 0,
    DEF: 0,
  };
  for (const pos of POSITION_BLUEPRINT) {
    positionTotals[pos] += 1;
  }

  const seenRank: Record<Position, number> = {
    QB: 0,
    RB: 0,
    WR: 0,
    TE: 0,
    K: 0,
    DEF: 0,
  };

  const players: DraftPlayer[] = [];

  for (let idx = 0; idx < POSITION_BLUEPRINT.length; idx++) {
    const position = POSITION_BLUEPRINT[idx];
    const posIndex = seenRank[position];
    seenRank[position] += 1;

    const club = FICTIONAL_CLUBS[(idx * 7 + posIndex * 3) % FICTIONAL_CLUBS.length];
    const totalInPos = Math.max(1, positionTotals[position] - 1);
    const decay = Math.pow(posIndex / totalInPos, 0.78);
    const curve = POSITION_PROJECTION_CURVE[position];
    const rawPts = curve.top - (curve.top - curve.floor) * decay;
    const projectedPoints = Math.round(rawPts * 10) / 10;

    // Slight realistic decimal ADP offset
    const adp = Math.round((idx + 1 + ((idx * 13) % 9) * 0.08) * 10) / 10;
    const tier = Math.min(8, Math.floor(idx / 24) + 1);

    let name: string;
    if (position === 'DEF') {
      const defClub = FICTIONAL_CLUBS[(posIndex * 2) % FICTIONAL_CLUBS.length];
      name = `${defClub.name} DEF`;
      players.push({
        id: `p-${idx + 1}`,
        name,
        position,
        clubCode: defClub.code,
        byeWeek: defClub.byeWeek,
        adp,
        projectedPoints,
        tier,
      });
      continue;
    }

    const first = FIRST_NAMES[(idx * 5 + posIndex * 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(idx * 11 + posIndex * 7) % LAST_NAMES.length];
    name = `${first} ${last}`;

    players.push({
      id: `p-${idx + 1}`,
      name,
      position,
      clubCode: club.code,
      byeWeek: club.byeWeek,
      adp,
      projectedPoints,
      tier,
    });
  }

  return players;
}

export const DRAFT_PLAYER_POOL: readonly DraftPlayer[] = buildPlayerPool();

/** Generate full pick order for Snake, 3RR (Third Round Reversal), or Linear formats */
export function buildDraftOrder(
  teamCount: number,
  rounds: number,
  format: DraftFormat,
): DraftSlot[] {
  const slots: DraftSlot[] = [];
  let overall = 1;

  for (let round = 1; round <= rounds; round++) {
    let ascending = true;
    if (format === 'snake') {
      ascending = round % 2 === 1;
    } else if (format === '3rr') {
      // Round 1: 1 -> N, Round 2: N -> 1, Round 3: N -> 1 (reversal), Round 4: 1 -> N, Round 5: N -> 1...
      if (round === 1) {
        ascending = true;
      } else if (round === 2) {
        ascending = false;
      } else {
        ascending = round % 2 === 0;
      }
    } else {
      ascending = true;
    }

    for (let i = 0; i < teamCount; i++) {
      const teamIndex = ascending ? i : teamCount - 1 - i;
      slots.push({
        overall,
        round,
        pickInRound: i + 1,
        teamIndex,
      });
      overall += 1;
    }
  }

  return slots;
}

/** Generate zero-mean controlled noise in [-maxAbs, +maxAbs] using Web Crypto randomInt */
function cryptoPerturbation(maxAbs: number): number {
  const scale = 1000;
  const u1 = randomInt(scale + 1) / scale;
  const u2 = randomInt(scale + 1) / scale;
  // Triangular distribution centered at 0 for realistic ADP variance
  return (u1 - u2) * maxAbs;
}

const POSITIONAL_SCARCITY_BASE: Record<Position, number> = {
  RB: 1.08,
  WR: 1.04,
  TE: 1.03,
  QB: 0.98,
  K: 0.72,
  DEF: 0.75,
};

function computeNeedMultiplier(
  position: Position,
  counts: Record<Position, number>,
  round: number,
  totalRounds: number,
  style: AiStyle,
): number {
  const c = counts[position];
  const remainingRounds = totalRounds - round;

  if (position === 'K' || position === 'DEF') {
    if (c >= 1) return 0.08; // Avoid drafting 2nd K/DEF
    if (round < totalRounds - 2) return 0.14; // Wait until final 2-3 rounds
    if (remainingRounds <= 1) return 1.85; // Fill starter late
    return 1.25;
  }

  if (position === 'QB') {
    if (c === 0) {
      if (round <= 2) return style === 'balanced' ? 0.92 : 0.96;
      if (round >= Math.max(4, totalRounds - 3)) return 1.55;
      return 1.12;
    }
    if (c === 1) return round >= totalRounds - 2 ? 0.55 : 0.25;
    return 0.12;
  }

  if (position === 'TE') {
    if (c === 0) {
      if (style === 'scarcity' && round <= 3) return 1.24;
      if (style === 'zeroRb' && round <= 4) return 1.18;
      if (round >= Math.max(5, totalRounds - 2)) return 1.48;
      return 1.08;
    }
    if (c === 1) return round >= totalRounds - 2 ? 0.52 : 0.28;
    return 0.14;
  }

  if (position === 'RB') {
    let mult = 1.0;
    if (c === 0) mult = 1.24;
    else if (c === 1) mult = 1.14;
    else if (c === 2) mult = 0.96;
    else if (c === 3) mult = 0.78;
    else mult = 0.52;

    if (style === 'zeroRb') {
      if (round <= 3) mult *= 0.68;
      else if (round <= 7) mult *= 1.26;
    } else if (style === 'scarcity') {
      if (round <= 3) mult *= 1.18;
    }
    return mult;
  }

  // WR
  let mult = 1.0;
  if (c === 0) mult = 1.22;
  else if (c === 1) mult = 1.14;
  else if (c === 2) mult = 1.02;
  else if (c === 3) mult = 0.84;
  else mult = 0.56;

  if (style === 'zeroRb') {
    if (round <= 3) mult *= 1.22;
    else if (round >= 5 && counts.RB < 2) mult *= 0.82;
  } else if (style === 'scarcity') {
    if (round <= 2) mult *= 0.96;
  }
  return mult;
}

/** AI pick selector combining ADP value, positional scarcity, roster need, and CSPRNG noise */
export function selectAiPick(
  availablePlayers: readonly DraftPlayer[],
  teamPicks: readonly DraftPick[],
  slot: DraftSlot,
  aiStyle: AiStyle,
  totalRounds: number,
): DraftPlayer {
  const counts: Record<Position, number> = {
    QB: 0,
    RB: 0,
    WR: 0,
    TE: 0,
    K: 0,
    DEF: 0,
  };
  for (const p of teamPicks) {
    counts[p.player.position] += 1;
  }

  // Evaluate top 28 candidates by ADP plus best available at each position so late-round K/DEF are always considered
  const candidateMap = new Map<string, DraftPlayer>();
  for (let i = 0; i < Math.min(28, availablePlayers.length); i++) {
    candidateMap.set(availablePlayers[i].id, availablePlayers[i]);
  }
  for (const pos of ALL_POSITIONS) {
    const topPos = availablePlayers.find((p) => p.position === pos);
    if (topPos) candidateMap.set(topPos.id, topPos);
  }

  let bestPlayer = availablePlayers[0];
  let bestScore = -Infinity;

  candidateMap.forEach((player) => {
    // Higher base value for lower ADP relative to current overall pick
    const adpDelta = slot.overall - player.adp;
    const baseAdpScore = Math.max(12, 110 + adpDelta * 3.8 - player.adp * 0.45);
    const scarcity = POSITIONAL_SCARCITY_BASE[player.position];
    const need = computeNeedMultiplier(player.position, counts, slot.round, totalRounds, aiStyle);
    const noise = cryptoPerturbation(slot.round <= 2 ? 9 : 15);

    const totalScore = baseAdpScore * scarcity * need + noise;
    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestPlayer = player;
    }
  });

  return bestPlayer;
}

/** Evaluate team roster grade, projected starting lineup points, position counts, and ADP value */
export function evaluateTeamGrade(
  teamIndex: number,
  isUser: boolean,
  picks: readonly DraftPick[],
  totalRounds: number,
): TeamGradeSummary {
  const counts: Record<Position, number> = {
    QB: 0,
    RB: 0,
    WR: 0,
    TE: 0,
    K: 0,
    DEF: 0,
  };

  let totalProjected = 0;
  let adpDeltaSum = 0;

  const byPos: Record<Position, DraftPlayer[]> = {
    QB: [],
    RB: [],
    WR: [],
    TE: [],
    K: [],
    DEF: [],
  };

  for (const pick of picks) {
    const pl = pick.player;
    counts[pl.position] += 1;
    byPos[pl.position].push(pl);
    totalProjected += pl.projectedPoints;
    adpDeltaSum += pick.overall - pl.adp;
  }

  for (const pos of ALL_POSITIONS) {
    byPos[pos].sort((a, b) => b.projectedPoints - a.projectedPoints);
  }

  // Standard fantasy lineup: 1 QB, 2 RB, 2 WR, 1 TE, 1 FLEX (best remaining RB/WR/TE), 1 K, 1 DEF
  let starterProjected = 0;
  let filledCoreSlots = 0;

  const takeTop = (pos: Position, count: number): DraftPlayer[] => {
    const taken = byPos[pos].slice(0, count);
    for (const pl of taken) {
      starterProjected += pl.projectedPoints;
      filledCoreSlots += 1;
    }
    return taken;
  };

  takeTop('QB', 1);
  takeTop('RB', 2);
  takeTop('WR', 2);
  takeTop('TE', 1);

  const flexCandidates = [
    ...byPos.RB.slice(2),
    ...byPos.WR.slice(2),
    ...byPos.TE.slice(1),
  ].sort((a, b) => b.projectedPoints - a.projectedPoints);

  if (flexCandidates.length > 0) {
    starterProjected += flexCandidates[0].projectedPoints;
    filledCoreSlots += 1;
  }

  if (totalRounds >= 8) {
    takeTop('K', 1);
    takeTop('DEF', 1);
  }

  const expectedCoreSlots = totalRounds >= 8 ? 9 : Math.min(7, totalRounds);
  const coverageRatio = expectedCoreSlots > 0 ? filledCoreSlots / expectedCoreSlots : 1;
  const avgAdpDelta = picks.length > 0 ? adpDeltaSum / picks.length : 0;

  // Balance bonus/penalty
  let balanceScore = coverageRatio * 34;
  if (counts.RB >= 2 && counts.WR >= 2) balanceScore += 6;
  if (counts.QB >= 1 && counts.TE >= 1) balanceScore += 4;
  if (counts.QB > 2 || counts.TE > 2 || counts.K > 1 || counts.DEF > 1) balanceScore -= 5;

  // Projected points normalized to round count
  const avgProjPerPick = picks.length > 0 ? totalProjected / picks.length : 0;
  const projScore = Math.min(46, Math.max(18, (avgProjPerPick / 235) * 42));
  const valueScore = Math.min(18, Math.max(0, 9 + avgAdpDelta * 0.75));

  const finalScore = Math.round(Math.min(100, Math.max(55, balanceScore + projScore + valueScore)));

  let grade = 'C';
  if (finalScore >= 94) grade = 'A+';
  else if (finalScore >= 90) grade = 'A';
  else if (finalScore >= 86) grade = 'A-';
  else if (finalScore >= 82) grade = 'B+';
  else if (finalScore >= 78) grade = 'B';
  else if (finalScore >= 74) grade = 'B-';
  else if (finalScore >= 69) grade = 'C+';

  return {
    teamIndex,
    isUser,
    totalProjected: Math.round(totalProjected * 10) / 10,
    starterProjected: Math.round(starterProjected * 10) / 10,
    adpValueDelta: Math.round(avgAdpDelta * 10) / 10,
    grade,
    score: finalScore,
    counts,
  };
}
