import { createPrivateHash } from '@/utils/privateHash';
import { parseLines, shuffle } from '@/utils/random';

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 64;
export const MIN_ROUNDS = 1;
export const MAX_ROUNDS = 10;

export type ScoringSystem = 'chess' | 'soccer';
export type PairingMode = 'random' | 'seeded';
export type MatchOutcome = 'home' | 'draw' | 'away' | 'bye' | null;

export interface ScoringRule {
  win: number;
  draw: number;
  loss: number;
}

export const SCORING_RULES: Record<ScoringSystem, ScoringRule> = {
  chess: { win: 1, draw: 0.5, loss: 0 },
  soccer: { win: 3, draw: 1, loss: 0 },
};

export interface SwissPlayer {
  id: number;
  name: string;
  seed: number;
}

export interface SwissMatch {
  id: string;
  round: number;
  board: number;
  homeId: number;
  awayId: number | null;
  result: MatchOutcome;
}

export interface SwissRound {
  round: number;
  matches: SwissMatch[];
}

export interface SwissStanding {
  rank: number;
  playerId: number;
  name: string;
  seed: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  byes: number;
  points: number;
  buchholz: number;
  homeCount: number;
  awayCount: number;
  opponents: number[];
}

export interface SwissTournamentState {
  players: SwissPlayer[];
  totalRounds: number;
  scoring: ScoringSystem;
  pairingMode: PairingMode;
  rounds: SwissRound[];
}

export interface SwissShareConfig {
  players: string[];
  totalRounds: number;
  scoring: ScoringSystem;
  pairingMode: PairingMode;
}

/** 根据选手数按 ceil(log2(N)) 计算标准瑞士轮推荐轮次，并限制在 [1, 10] */
export function recommendedRounds(playerCount: number): number {
  if (playerCount <= 2) return MIN_ROUNDS;
  return Math.max(MIN_ROUNDS, Math.min(MAX_ROUNDS, Math.ceil(Math.log2(playerCount))));
}

/** 格式化积分为简洁数字字符串（如 2 或 2.5） */
export function formatPoints(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** 生成快速填充名单（如 Player 1 .. Player N） */
export function buildQuickPlayerList(
  count: number,
  formatName: (index: number) => string
): string {
  const safeCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, count));
  return Array.from({ length: safeCount }, (_, idx) => formatName(idx + 1)).join('\n');
}

/** 创建瑞士轮赛事并生成第 1 轮对阵 */
export function createTournament(
  names: readonly string[],
  totalRounds: number,
  scoring: ScoringSystem,
  pairingMode: PairingMode
): SwissTournamentState {
  const safeRounds = Math.max(MIN_ROUNDS, Math.min(MAX_ROUNDS, totalRounds));
  const players: SwissPlayer[] = names.map((name, idx) => ({
    id: idx,
    name,
    seed: idx + 1,
  }));

  const ordered = pairingMode === 'random' ? shuffle(players) : [...players];
  let byePlayer: SwissPlayer | null = null;
  let pool = ordered;

  if (ordered.length % 2 === 1) {
    byePlayer = ordered[ordered.length - 1];
    pool = ordered.slice(0, -1);
  }

  const matches: SwissMatch[] = [];
  if (pairingMode === 'seeded') {
    // 标准荷兰瑞士轮首轮对折配对：上半区第 i 名 vs 下半区第 i 名
    const half = pool.length / 2;
    for (let i = 0; i < half; i++) {
      const home = pool[i];
      const away = pool[half + i];
      matches.push({
        id: `r1-b${i + 1}`,
        round: 1,
        board: i + 1,
        homeId: home.id,
        awayId: away.id,
        result: null,
      });
    }
  } else {
    // 无偏随机洗牌后两两配对
    for (let i = 0; i < pool.length; i += 2) {
      const board = i / 2 + 1;
      matches.push({
        id: `r1-b${board}`,
        round: 1,
        board,
        homeId: pool[i].id,
        awayId: pool[i + 1].id,
        result: null,
      });
    }
  }

  if (byePlayer) {
    const board = matches.length + 1;
    matches.push({
      id: `r1-b${board}`,
      round: 1,
      board,
      homeId: byePlayer.id,
      awayId: null,
      result: 'bye',
    });
  }

  return {
    players,
    totalRounds: safeRounds,
    scoring,
    pairingMode,
    rounds: [{ round: 1, matches }],
  };
}

/** 更新某一场对阵结果，返回新的不可变状态 */
export function setMatchResult(
  state: SwissTournamentState,
  roundNumber: number,
  matchId: string,
  result: MatchOutcome
): SwissTournamentState {
  return {
    ...state,
    rounds: state.rounds.map((r) => {
      if (r.round !== roundNumber) return r;
      return {
        ...r,
        matches: r.matches.map((m) => {
          if (m.id !== matchId || m.awayId === null) return m;
          return { ...m, result: m.result === result ? null : result };
        }),
      };
    }),
  };
}

/** 实时计算积分榜（积分、胜平负、轮空与 Buchholz 对手分） */
export function computeStandings(state: SwissTournamentState): SwissStanding[] {
  const rule = SCORING_RULES[state.scoring];
  const map = new Map<number, SwissStanding>();

  for (const player of state.players) {
    map.set(player.id, {
      rank: player.seed,
      playerId: player.id,
      name: player.name,
      seed: player.seed,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      byes: 0,
      points: 0,
      buchholz: 0,
      homeCount: 0,
      awayCount: 0,
      opponents: [],
    });
  }

  for (const round of state.rounds) {
    for (const match of round.matches) {
      const home = map.get(match.homeId);
      if (!home) continue;

      if (match.awayId === null) {
        home.played += 1;
        home.wins += 1;
        home.byes += 1;
        home.points = Math.round((home.points + rule.win) * 10) / 10;
        continue;
      }

      const away = map.get(match.awayId);
      if (!away) continue;

      home.homeCount += 1;
      away.awayCount += 1;

      if (match.result !== null) {
        home.opponents.push(away.playerId);
        away.opponents.push(home.playerId);
      }

      if (match.result === 'home') {
        home.played += 1;
        away.played += 1;
        home.wins += 1;
        away.losses += 1;
        home.points = Math.round((home.points + rule.win) * 10) / 10;
        away.points = Math.round((away.points + rule.loss) * 10) / 10;
      } else if (match.result === 'away') {
        home.played += 1;
        away.played += 1;
        away.wins += 1;
        home.losses += 1;
        away.points = Math.round((away.points + rule.win) * 10) / 10;
        home.points = Math.round((home.points + rule.loss) * 10) / 10;
      } else if (match.result === 'draw') {
        home.played += 1;
        away.played += 1;
        home.draws += 1;
        away.draws += 1;
        home.points = Math.round((home.points + rule.draw) * 10) / 10;
        away.points = Math.round((away.points + rule.draw) * 10) / 10;
      }
    }
  }

  // 计算 Buchholz 对手分：累加所有实际交手对手的当前总积分
  map.forEach((entry) => {
    let sum = 0;
    for (const oppId of entry.opponents) {
      const opp = map.get(oppId);
      if (opp) sum += opp.points;
    }
    entry.buchholz = Math.round(sum * 10) / 10;
  });

  const sorted = Array.from(map.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.buchholz !== a.buchholz) return b.buchholz - a.buchholz;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (a.byes !== b.byes) return a.byes - b.byes;
    return a.seed - b.seed;
  });

  return sorted.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

export function isRoundComplete(round: SwissRound): boolean {
  return round.matches.every((m) => m.result !== null);
}

export function countCompletedMatches(round: SwissRound): { completed: number; total: number } {
  const total = round.matches.length;
  const completed = round.matches.filter((m) => m.result !== null).length;
  return { completed, total };
}

/** 统计两人历史交手次数 */
function buildRematchCounts(rounds: readonly SwissRound[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const round of rounds) {
    for (const m of round.matches) {
      if (m.awayId === null) continue;
      const key = m.homeId < m.awayId ? `${m.homeId}-${m.awayId}` : `${m.awayId}-${m.homeId}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

function getRematchCount(counts: Map<string, number>, a: number, b: number): number {
  const key = a < b ? `${a}-${b}` : `${b}-${a}`;
  return counts.get(key) ?? 0;
}

/**
 * 瑞士轮下一轮自动配对：
 * 1. 若人数为奇数，优先让尚未轮空且当前排名最低的选手轮空；
 * 2. 其余选手按积分分档（高分对高分、同分档内优先荷兰对折配对），
 *    使用回溯搜索优先寻找零重复交手的完美匹配；
 * 3. 若轮次超过可不重对阵上限，回退到最小重复交手 + 最小分差的贪心配对；
 * 4. 平衡先后手（主客场）次数，并按双方总分高低排列台次。
 */
export function generateNextRound(state: SwissTournamentState): SwissTournamentState {
  if (state.rounds.length >= state.totalRounds) return state;

  const standings = computeStandings(state);
  const rematchCounts = buildRematchCounts(state.rounds);
  const nextRoundNumber = state.rounds.length + 1;

  let byePlayer: SwissStanding | null = null;
  let pool = [...standings];

  if (pool.length % 2 === 1) {
    const minByes = Math.min(...pool.map((p) => p.byes));
    // 从积分榜底部向上查找轮空次数最少的选手
    for (let i = pool.length - 1; i >= 0; i--) {
      if (pool[i].byes === minByes) {
        byePlayer = pool[i];
        pool.splice(i, 1);
        break;
      }
    }
  }

  const n = pool.length;
  const used = new Array<boolean>(n).fill(false);
  const chosenPairs: [number, number][] = [];
  let steps = 0;
  const MAX_STEPS = 25000;

  const findRematchFreePairing = (): boolean => {
    steps += 1;
    if (steps > MAX_STEPS) return false;

    const first = used.indexOf(false);
    if (first === -1) return true;

    used[first] = true;
    const p = pool[first];

    // 统计同分档剩余未配对选手，计算荷兰对折理想位置
    const sameBracketUnused: number[] = [];
    for (let j = first + 1; j < n; j++) {
      if (!used[j] && pool[j].points === p.points) {
        sameBracketUnused.push(j);
      }
    }
    const idealSamePos = Math.floor(sameBracketUnused.length / 2);

    const candidates: number[] = [];
    for (let j = first + 1; j < n; j++) {
      if (!used[j] && getRematchCount(rematchCounts, p.playerId, pool[j].playerId) === 0) {
        candidates.push(j);
      }
    }

    candidates.sort((a, b) => {
      const diffA = Math.abs(p.points - pool[a].points);
      const diffB = Math.abs(p.points - pool[b].points);
      if (diffA !== diffB) return diffA - diffB;

      if (diffA === 0) {
        const posA = sameBracketUnused.indexOf(a);
        const posB = sameBracketUnused.indexOf(b);
        const dA = Math.abs(posA - idealSamePos);
        const dB = Math.abs(posB - idealSamePos);
        if (dA !== dB) return dA - dB;
      }
      return a - b;
    });

    for (const j of candidates) {
      used[j] = true;
      chosenPairs.push([first, j]);
      if (findRematchFreePairing()) return true;
      chosenPairs.pop();
      used[j] = false;
      if (steps > MAX_STEPS) break;
    }

    used[first] = false;
    return false;
  };

  let pairs: [SwissStanding, SwissStanding][];
  if (findRematchFreePairing()) {
    pairs = chosenPairs.map(([i, j]) => [pool[i], pool[j]]);
  } else {
    // 轮次过多无法避免重复交手时的最小代价兜底配对
    const fallbackUsed = new Array<boolean>(n).fill(false);
    pairs = [];
    for (let i = 0; i < n; i++) {
      if (fallbackUsed[i]) continue;
      fallbackUsed[i] = true;
      let bestJ = -1;
      let bestCost = Number.POSITIVE_INFINITY;
      for (let j = i + 1; j < n; j++) {
        if (fallbackUsed[j]) continue;
        const rematches = getRematchCount(rematchCounts, pool[i].playerId, pool[j].playerId);
        const scoreDiff = Math.abs(pool[i].points - pool[j].points);
        const cost = rematches * 10000 + scoreDiff * 100 + (j - i);
        if (cost < bestCost) {
          bestCost = cost;
          bestJ = j;
        }
      }
      if (bestJ !== -1) {
        fallbackUsed[bestJ] = true;
        pairs.push([pool[i], pool[bestJ]]);
      }
    }
  }

  // 按对阵双方高分与总分排序台次，并平衡主客（先后手）次数
  pairs.sort((a, b) => {
    const maxA = Math.max(a[0].points, a[1].points);
    const maxB = Math.max(b[0].points, b[1].points);
    if (maxB !== maxA) return maxB - maxA;
    const sumA = a[0].points + a[1].points;
    const sumB = b[0].points + b[1].points;
    if (sumB !== sumA) return sumB - sumA;
    return Math.min(a[0].rank, a[1].rank) - Math.min(b[0].rank, b[1].rank);
  });

  const matches: SwissMatch[] = pairs.map(([pA, pB], idx) => {
    const balanceA = pA.homeCount - pA.awayCount;
    const balanceB = pB.homeCount - pB.awayCount;
    const [home, away] = balanceA <= balanceB ? [pA, pB] : [pB, pA];
    const board = idx + 1;
    return {
      id: `r${nextRoundNumber}-b${board}`,
      round: nextRoundNumber,
      board,
      homeId: home.playerId,
      awayId: away.playerId,
      result: null,
    };
  });

  if (byePlayer) {
    const board = matches.length + 1;
    matches.push({
      id: `r${nextRoundNumber}-b${board}`,
      round: nextRoundNumber,
      board,
      homeId: byePlayer.playerId,
      awayId: null,
      result: 'bye',
    });
  }

  return {
    ...state,
    rounds: [...state.rounds, { round: nextRoundNumber, matches }],
  };
}

/** ----------------------------------------------------------------
 * 隐私哈希分享工具（仅在客户端通过 @/utils/privateHash 读写，不向统计上报名单）
 * ---------------------------------------------------------------- */
const SWISS_HASH_PREFIX = '#swiss=';
const MAX_SHARE_PAYLOAD = 8000;

export const swissShareHash = createPrivateHash(SWISS_HASH_PREFIX, 'swissTournamentShare');

export function encodeSwissShareToken(config: SwissShareConfig): string | null {
  const cleaned = config.players.map((p) => p.trim()).filter(Boolean);
  if (cleaned.length < MIN_PLAYERS || cleaned.length > MAX_PLAYERS) return null;
  const payloadObj = {
    p: cleaned,
    r: Math.max(MIN_ROUNDS, Math.min(MAX_ROUNDS, config.totalRounds)),
    s: config.scoring,
    m: config.pairingMode,
  };
  const json = JSON.stringify(payloadObj);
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

export function decodeSwissShareToken(token: string): SwissShareConfig | null {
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
      r?: unknown;
      s?: unknown;
      m?: unknown;
    };

    if (!Array.isArray(parsed.p)) return null;
    const players = parseLines(
      parsed.p
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.replace(/[\u0000-\u001F\u007F]/g, ' '))
        .join('\n')
    );
    if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) return null;

    const totalRounds =
      typeof parsed.r === 'number' && Number.isFinite(parsed.r)
        ? Math.max(MIN_ROUNDS, Math.min(MAX_ROUNDS, Math.round(parsed.r)))
        : recommendedRounds(players.length);
    const scoring: ScoringSystem = parsed.s === 'soccer' ? 'soccer' : 'chess';
    const pairingMode: PairingMode = parsed.m === 'seeded' ? 'seeded' : 'random';

    return { players, totalRounds, scoring, pairingMode };
  } catch {
    return null;
  }
}

export function buildSwissShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${SWISS_HASH_PREFIX}${token}`;
}
