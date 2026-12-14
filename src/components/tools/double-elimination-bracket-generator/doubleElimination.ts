import { createPrivateHash } from '@/utils/privateHash';
import { parseLines, shuffle } from '@/utils/random';

export const MIN_ENTRANTS = 4;
export const MAX_ENTRANTS = 32;

export type SeedMode = 'random' | 'seeded';
export type BracketSection = 'winners' | 'losers' | 'finals';

export interface Entrant {
  index: number;
  name: string;
  seed: number;
}

export interface DoubleElimBracket {
  entrants: Entrant[];
  bracketSize: number;
  winnersRoundCount: number;
  losersRoundCount: number;
  /** 第一轮位置（长度为 2 的幂），值为 entrants 下标或 null（轮空） */
  slots: (number | null)[];
  seedMode: SeedMode;
}

export type Picks = Record<string, number>;

export interface MatchScore {
  top: string;
  bottom: string;
}

export type MatchScores = Record<string, MatchScore>;

export type SlotState =
  | { kind: 'entrant'; index: number }
  | { kind: 'bye' }
  | { kind: 'tbd'; sourceCode?: string };

export interface DoubleElimMatch {
  id: string;
  code: string;
  section: BracketSection;
  roundIndex: number;
  matchIndex: number;
  top: SlotState;
  bottom: SlotState;
  winner: number | null;
  loser: number | null;
  winnerSlot: SlotState;
  loserSlot: SlotState;
  isBye: boolean;
  isDoubleBye: boolean;
  isPlayable: boolean;
  isNotNeeded?: boolean;
}

export type StandingBadge =
  | 'champion'
  | 'runnerUp'
  | 'third'
  | 'winners'
  | 'losers'
  | 'eliminated';

export interface EntrantStanding {
  entrant: Entrant;
  wins: number;
  losses: number;
  status: StandingBadge;
  rankOrder: number;
}

export interface DoubleElimView {
  winnersRounds: DoubleElimMatch[][];
  losersRounds: DoubleElimMatch[][];
  grandFinal1: DoubleElimMatch;
  grandFinal2: DoubleElimMatch;
  bracketResetTriggered: boolean;
  champion: number | null;
  runnerUp: number | null;
  thirdPlace: number | null;
  byeCount: number;
  playableCount: number;
  completedCount: number;
  standings: EntrantStanding[];
}

export interface DoubleElimShareConfig {
  players: string[];
  title: string;
  seedMode: SeedMode;
}

/** 不小于 count 的最小 2 的幂（至少为 4） */
export function nextPowerOfTwo(count: number): number {
  let size = 4;
  while (size < count) size *= 2;
  return size;
}

/**
 * 标准锦标赛种子排位：返回第一轮从上到下各位置的种子号。
 * 8 队示例：[1, 8, 4, 5, 2, 7, 3, 6]，1 号与 2 号种子分处上下半区，高种子优先轮空。
 */
export function seedOrder(size: number): number[] {
  let order = [1, 2];
  while (order.length < size) {
    const total = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, total - seed]);
  }
  return order;
}

/** 根据名单与抽签方式生成双败淘汰赛结构 */
export function createDoubleElimBracket(
  names: readonly string[],
  seedMode: SeedMode
): DoubleElimBracket {
  const ordered = seedMode === 'random' ? shuffle(names) : [...names];
  const entrants: Entrant[] = ordered.map((name, index) => ({
    index,
    name,
    seed: index + 1,
  }));
  const size = nextPowerOfTwo(entrants.length);
  const winnersRoundCount = Math.log2(size);
  const losersRoundCount = 2 * (winnersRoundCount - 1);
  const slots = seedOrder(size).map((seed) => (seed <= entrants.length ? seed - 1 : null));

  return {
    entrants,
    bracketSize: size,
    winnersRoundCount,
    losersRoundCount,
    slots,
    seedMode,
  };
}

/**
 * 胜者组落败者跌入败者组大轮（dropdown round）的交叉映射，
 * 避免刚在胜者组首轮交手过的队伍立刻在败者组提前重逢。
 */
function mapDropdownIndex(winnersRound: number, matchIdx: number, count: number): number {
  if (count <= 1) return 0;
  if (winnersRound % 2 === 1) {
    // 奇数跌入轮（W2 -> L2, W4 -> L6）：全序翻转
    return count - 1 - matchIdx;
  }
  // 偶数跌入轮（W3 -> L4）：上下半区互换
  const half = Math.floor(count / 2);
  return (matchIdx + half) % count;
}

/** 解析单场比赛的胜负流转（含单轮空自动晋级与双轮空传播） */
function resolveMatch(
  id: string,
  code: string,
  section: BracketSection,
  roundIndex: number,
  matchIndex: number,
  top: SlotState,
  bottom: SlotState,
  picks: Picks,
  options?: { locked?: boolean; notNeeded?: boolean }
): DoubleElimMatch {
  const isDoubleBye = top.kind === 'bye' && bottom.kind === 'bye';
  const isBye = top.kind === 'bye' || bottom.kind === 'bye';
  const isNotNeeded = Boolean(options?.notNeeded);
  const isPlayable =
    !options?.locked && !isNotNeeded && top.kind === 'entrant' && bottom.kind === 'entrant';

  let winner: number | null = null;
  let loser: number | null = null;
  let winnerSlot: SlotState = { kind: 'tbd', sourceCode: `W(${code})` };
  let loserSlot: SlotState = { kind: 'tbd', sourceCode: `L(${code})` };

  if (isDoubleBye) {
    winnerSlot = { kind: 'bye' };
    loserSlot = { kind: 'bye' };
  } else if (top.kind === 'entrant' && bottom.kind === 'bye') {
    winner = top.index;
    winnerSlot = { kind: 'entrant', index: top.index };
    loserSlot = { kind: 'bye' };
  } else if (bottom.kind === 'entrant' && top.kind === 'bye') {
    winner = bottom.index;
    winnerSlot = { kind: 'entrant', index: bottom.index };
    loserSlot = { kind: 'bye' };
  } else if (isPlayable && top.kind === 'entrant' && bottom.kind === 'entrant') {
    const picked = picks[id];
    if (picked === top.index) {
      winner = top.index;
      loser = bottom.index;
      winnerSlot = { kind: 'entrant', index: top.index };
      loserSlot = { kind: 'entrant', index: bottom.index };
    } else if (picked === bottom.index) {
      winner = bottom.index;
      loser = top.index;
      winnerSlot = { kind: 'entrant', index: bottom.index };
      loserSlot = { kind: 'entrant', index: top.index };
    }
  }

  return {
    id,
    code,
    section,
    roundIndex,
    matchIndex,
    top,
    bottom,
    winner,
    loser,
    winnerSlot,
    loserSlot,
    isBye,
    isDoubleBye,
    isPlayable,
    isNotNeeded,
  };
}

/** 根据当前赛果映射推导出完整胜者组、败者组、总决赛（含重置加赛）与淘汰状态 */
export function buildDoubleElimView(
  bracket: DoubleElimBracket,
  picks: Picks
): DoubleElimView {
  const winnersRounds: DoubleElimMatch[][] = [];
  let wbSeq = 0;

  // 1. 构建胜者组（Winners Bracket）
  for (let wr = 0; wr < bracket.winnersRoundCount; wr++) {
    const matchCount = bracket.bracketSize / 2 ** (wr + 1);
    const roundMatches: DoubleElimMatch[] = [];

    for (let m = 0; m < matchCount; m++) {
      wbSeq += 1;
      const id = `W${wr + 1}-${m + 1}`;
      const code = `W${wbSeq}`;
      let top: SlotState;
      let bottom: SlotState;

      if (wr === 0) {
        const a = bracket.slots[m * 2];
        const b = bracket.slots[m * 2 + 1];
        top = a === null ? { kind: 'bye' } : { kind: 'entrant', index: a };
        bottom = b === null ? { kind: 'bye' } : { kind: 'entrant', index: b };
      } else {
        const prevTop = winnersRounds[wr - 1][m * 2];
        const prevBottom = winnersRounds[wr - 1][m * 2 + 1];
        top = prevTop.winnerSlot;
        bottom = prevBottom.winnerSlot;
      }

      roundMatches.push(resolveMatch(id, code, 'winners', wr, m, top, bottom, picks));
    }
    winnersRounds.push(roundMatches);
  }

  // 2. 构建败者组（Losers Bracket），共 2*(k-1) 轮
  const losersRounds: DoubleElimMatch[][] = [];
  let lbSeq = 0;

  for (let lr = 0; lr < bracket.losersRoundCount; lr++) {
    const roundMatches: DoubleElimMatch[] = [];

    if (lr === 0) {
      // L1：胜者组第 1 轮两两败者交手
      const matchCount = bracket.bracketSize / 4;
      for (let m = 0; m < matchCount; m++) {
        lbSeq += 1;
        const id = `L1-${m + 1}`;
        const code = `L${lbSeq}`;
        const wTop = winnersRounds[0][m * 2];
        const wBottom = winnersRounds[0][m * 2 + 1];
        roundMatches.push(
          resolveMatch(id, code, 'losers', lr, m, wTop.loserSlot, wBottom.loserSlot, picks)
        );
      }
    } else if (lr % 2 === 1) {
      // 奇数下标（L2, L4, L6, L8）：跌入轮，胜者组 wr 轮败者 vs 败者组上一轮胜者
      const wr = (lr + 1) / 2;
      const prevLb = losersRounds[lr - 1];
      const wbSourceRound = winnersRounds[wr];
      const matchCount = prevLb.length;

      for (let m = 0; m < matchCount; m++) {
        lbSeq += 1;
        const id = `L${lr + 1}-${m + 1}`;
        const code = `L${lbSeq}`;
        const dropIdx = mapDropdownIndex(wr, m, matchCount);
        const top = wbSourceRound[dropIdx].loserSlot;
        const bottom = prevLb[m].winnerSlot;
        roundMatches.push(resolveMatch(id, code, 'losers', lr, m, top, bottom, picks));
      }
    } else {
      // 偶数下标（L3, L5, L7）：败者组内部压缩轮
      const prevLb = losersRounds[lr - 1];
      const matchCount = prevLb.length / 2;
      for (let m = 0; m < matchCount; m++) {
        lbSeq += 1;
        const id = `L${lr + 1}-${m + 1}`;
        const code = `L${lbSeq}`;
        const top = prevLb[m * 2].winnerSlot;
        const bottom = prevLb[m * 2 + 1].winnerSlot;
        roundMatches.push(resolveMatch(id, code, 'losers', lr, m, top, bottom, picks));
      }
    }

    losersRounds.push(roundMatches);
  }

  // 3. 构建总决赛（Grand Finals）与败者组冠军重置加赛（Bracket Reset）
  const wbFinal = winnersRounds[winnersRounds.length - 1][0];
  const lbFinal = losersRounds[losersRounds.length - 1][0];

  const grandFinal1 = resolveMatch(
    'GF-1',
    'GF1',
    'finals',
    0,
    0,
    wbFinal.winnerSlot,
    lbFinal.winnerSlot,
    picks
  );

  const wbChampIdx = wbFinal.winner;
  const lbChampIdx = lbFinal.winner;
  const gf1WonByWinnersChamp =
    grandFinal1.winner !== null && wbChampIdx !== null && grandFinal1.winner === wbChampIdx;
  const bracketResetTriggered =
    grandFinal1.winner !== null && lbChampIdx !== null && grandFinal1.winner === lbChampIdx;

  const gf2Top: SlotState =
    bracketResetTriggered && wbChampIdx !== null
      ? { kind: 'entrant', index: wbChampIdx }
      : { kind: 'tbd', sourceCode: 'GF1' };
  const gf2Bottom: SlotState =
    bracketResetTriggered && lbChampIdx !== null
      ? { kind: 'entrant', index: lbChampIdx }
      : { kind: 'tbd', sourceCode: 'GF1' };

  const grandFinal2 = resolveMatch(
    'GF-2',
    'GF2',
    'finals',
    1,
    0,
    gf2Top,
    gf2Bottom,
    picks,
    {
      locked: !bracketResetTriggered,
      notNeeded: gf1WonByWinnersChamp,
    }
  );

  let champion: number | null = null;
  let runnerUp: number | null = null;

  if (gf1WonByWinnersChamp) {
    champion = grandFinal1.winner;
    runnerUp = grandFinal1.loser;
  } else if (bracketResetTriggered && grandFinal2.winner !== null) {
    champion = grandFinal2.winner;
    runnerUp = grandFinal2.loser;
  }

  const thirdPlace = lbFinal.loser;

  // 4. 统计实际场次、完成进度与实时状态表
  const allMatches: DoubleElimMatch[] = [
    ...winnersRounds.flat(),
    ...losersRounds.flat(),
    grandFinal1,
    ...(bracketResetTriggered ? [grandFinal2] : []),
  ];

  // 非轮空且非双轮空场次才计入总场次（精确等于 2N-2 或重置后 2N-1）
  const realMatches = allMatches.filter((m) => !m.isBye && !m.isDoubleBye && !m.isNotNeeded);
  const playableCount = realMatches.length;
  const completedCount = realMatches.filter((m) => m.winner !== null).length;
  const byeCount = bracket.slots.filter((s) => s === null).length;

  const wins = new Array<number>(bracket.entrants.length).fill(0);
  const losses = new Array<number>(bracket.entrants.length).fill(0);

  for (const m of realMatches) {
    if (m.winner !== null) wins[m.winner] += 1;
    if (m.loser !== null) losses[m.loser] += 1;
  }

  const standings: EntrantStanding[] = bracket.entrants.map((entrant) => {
    const w = wins[entrant.index];
    const l = losses[entrant.index];
    let status: StandingBadge = 'winners';
    let rankOrder = 4;

    if (champion === entrant.index) {
      status = 'champion';
      rankOrder = 1;
    } else if (runnerUp === entrant.index) {
      status = 'runnerUp';
      rankOrder = 2;
    } else if (thirdPlace === entrant.index) {
      status = 'third';
      rankOrder = 3;
    } else if (l >= 2) {
      status = 'eliminated';
      rankOrder = 6;
    } else if (l === 1) {
      status = 'losers';
      rankOrder = 5;
    } else {
      status = 'winners';
      rankOrder = 4;
    }

    return { entrant, wins: w, losses: l, status, rankOrder };
  });

  standings.sort((a, b) => {
    if (a.rankOrder !== b.rankOrder) return a.rankOrder - b.rankOrder;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (a.losses !== b.losses) return a.losses - b.losses;
    return a.entrant.seed - b.entrant.seed;
  });

  return {
    winnersRounds,
    losersRounds,
    grandFinal1,
    grandFinal2,
    bracketResetTriggered,
    champion,
    runnerUp,
    thirdPlace,
    byeCount,
    playableCount,
    completedCount,
    standings,
  };
}

/** 清理因修改上游胜负而失效的下游赛果 */
export function prunePicks(bracket: DoubleElimBracket, picks: Picks): Picks {
  const view = buildDoubleElimView(bracket, picks);
  const valid: Picks = {};
  const matches = [
    ...view.winnersRounds.flat(),
    ...view.losersRounds.flat(),
    view.grandFinal1,
    view.grandFinal2,
  ];
  for (const m of matches) {
    if (m.isPlayable && m.winner !== null) {
      valid[m.id] = m.winner;
    }
  }
  return valid;
}

/** 点击选择或取消某场胜者，并级联清理失效的下游对阵结果 */
export function toggleMatchWinner(
  bracket: DoubleElimBracket,
  picks: Picks,
  matchId: string,
  entrantIndex: number
): Picks {
  const next: Picks = { ...picks };
  if (next[matchId] === entrantIndex) {
    delete next[matchId];
  } else {
    next[matchId] = entrantIndex;
  }
  return prunePicks(bracket, next);
}

/** 生成 4 / 8 / 16 队一键填充名单 */
export function buildPresetTeamList(
  count: number,
  formatTeam: (index: number) => string
): string {
  const safe = Math.max(MIN_ENTRANTS, Math.min(MAX_ENTRANTS, count));
  return Array.from({ length: safe }, (_, i) => formatTeam(i + 1)).join('\n');
}

/** 胜者组轮次语义标签类型 */
export type WinnersRoundLabel =
  | { key: 'wbFinals' }
  | { key: 'wbSemis' }
  | { key: 'wbQuarters' }
  | { key: 'wbRound'; number: number };

export function getWinnersRoundLabel(roundIndex: number, roundCount: number): WinnersRoundLabel {
  const fromEnd = roundCount - 1 - roundIndex;
  if (fromEnd === 0) return { key: 'wbFinals' };
  if (fromEnd === 1) return { key: 'wbSemis' };
  if (fromEnd === 2 && roundCount >= 4) return { key: 'wbQuarters' };
  return { key: 'wbRound', number: roundIndex + 1 };
}

/** 败者组轮次语义标签类型 */
export type LosersRoundLabel =
  | { key: 'lbFinals' }
  | { key: 'lbSemis' }
  | { key: 'lbRound'; number: number };

export function getLosersRoundLabel(roundIndex: number, roundCount: number): LosersRoundLabel {
  const fromEnd = roundCount - 1 - roundIndex;
  if (fromEnd === 0) return { key: 'lbFinals' };
  if (fromEnd === 1 && roundCount >= 4) return { key: 'lbSemis' };
  return { key: 'lbRound', number: roundIndex + 1 };
}

/** ----------------------------------------------------------------
 * 隐私哈希分享工具（基于 @/utils/privateHash，不向统计上报队伍名单）
 * ---------------------------------------------------------------- */
const DE_HASH_PREFIX = '#debracket=';
const MAX_SHARE_PAYLOAD = 6000;

export const doubleElimShareHash = createPrivateHash(DE_HASH_PREFIX, 'doubleElimBracketShare');

export function encodeDoubleElimShareToken(config: DoubleElimShareConfig): string | null {
  const cleaned = config.players.map((p) => p.trim()).filter(Boolean);
  if (cleaned.length < MIN_ENTRANTS || cleaned.length > MAX_ENTRANTS) return null;
  const payload = {
    p: cleaned,
    t: config.title.trim().slice(0, 80),
    m: config.seedMode,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  if (bytes.length > MAX_SHARE_PAYLOAD) return null;
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (encoded.length > MAX_SHARE_PAYLOAD) return null;
  return `${encoded.length.toString(36)}.${encoded}`;
}

export function decodeDoubleElimShareToken(token: string): DoubleElimShareConfig | null {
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
    const parsed = JSON.parse(decoded) as { p?: unknown; t?: unknown; m?: unknown };

    if (!Array.isArray(parsed.p)) return null;
    const players = parseLines(
      parsed.p
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.replace(/[\u0000-\u001F\u007F]/g, ' '))
        .join('\n')
    );
    if (players.length < MIN_ENTRANTS || players.length > MAX_ENTRANTS) return null;

    const title = typeof parsed.t === 'string' ? parsed.t.trim().slice(0, 80) : '';
    const seedMode: SeedMode = parsed.m === 'seeded' ? 'seeded' : 'random';

    return { players, title, seedMode };
  } catch {
    return null;
  }
}

export function buildDoubleElimShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${DE_HASH_PREFIX}${token}`;
}
