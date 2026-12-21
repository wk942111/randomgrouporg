import { createPrivateHash } from '@/utils/privateHash';
import { randomInt, shuffle } from '@/utils/random';

export type DecisionMode = 'equal' | 'weighted' | 'knockout';
export type GutFeedback = 'pending' | 'accepted' | 'eliminated';

export interface DecisionOption {
  id: string;
  label: string;
  pros: number;
  cons: number;
  customWeight: number | null;
  eliminated: boolean;
}

export interface WeightedShare {
  option: DecisionOption;
  weight: number;
  share: number;
}

export interface EqualPickResult {
  mode: 'equal';
  winner: DecisionOption;
  poolSize: number;
  share: number;
}

export interface WeightedPickResult {
  mode: 'weighted';
  winner: DecisionOption;
  weight: number;
  totalWeight: number;
  share: number;
}

export interface KnockoutMatch {
  id: string;
  round: number;
  matchIndex: number;
  left: DecisionOption;
  right: DecisionOption | null;
  winner: DecisionOption | null;
  decidedBy: 'manual' | 'coin' | 'bye' | null;
}

export interface KnockoutState {
  round: number;
  totalRounds: number;
  currentRoundMatches: KnockoutMatch[];
  activeMatchIndex: number;
  completedRounds: KnockoutMatch[][];
  champion: DecisionOption | null;
  totalSeedCount: number;
}

export interface DecisionSharePayload {
  mode: DecisionMode;
  withoutReplacement: boolean;
  options: Array<{
    label: string;
    pros: number;
    cons: number;
    customWeight: number | null;
  }>;
}

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 32;
export const MIN_PROS = 1;
export const MAX_PROS = 10;
export const MIN_CONS = 0;
export const MAX_CONS = 9;
export const MAX_CUSTOM_WEIGHT = 1000;

const HASH_PREFIX = '#decision=';
const MAX_PAYLOAD_LENGTH = 8000;

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

export const decisionShareHash = createPrivateHash(HASH_PREFIX, 'randomDecisionShare');

export function clampPros(value: number): number {
  if (!Number.isFinite(value)) return 5;
  return Math.min(MAX_PROS, Math.max(MIN_PROS, Math.round(value)));
}

export function clampCons(value: number): number {
  if (!Number.isFinite(value)) return 2;
  return Math.min(MAX_CONS, Math.max(MIN_CONS, Math.round(value)));
}

export function clampCustomWeight(value: number | null): number | null {
  if (value === null || !Number.isFinite(value) || value <= 0) return null;
  return Math.min(MAX_CUSTOM_WEIGHT, Math.max(0.1, Math.round(value * 100) / 100));
}

/** 根据 Pros/Cons 打分或自定义权重计算正数权重 */
export function computeOptionWeight(option: Pick<DecisionOption, 'pros' | 'cons' | 'customWeight'>): number {
  if (option.customWeight !== null && Number.isFinite(option.customWeight) && option.customWeight > 0) {
    return clampCustomWeight(option.customWeight) ?? 1;
  }
  return Math.max(1, clampPros(option.pros) - clampCons(option.cons) + 1);
}

/** 计算活跃候选方案的权重与精确中签占比 */
export function computeWeightedShares(options: readonly DecisionOption[]): {
  items: WeightedShare[];
  totalWeight: number;
} {
  const weights = options.map((option) => computeOptionWeight(option));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const items = options.map((option, index) => ({
    option,
    weight: weights[index],
    share: totalWeight > 0 ? weights[index] / totalWeight : 0,
  }));
  return { items, totalWeight };
}

/** 基于 Web Crypto randomInt 构造 53-bit 高精度 [0, 1) 均匀随机浮点值 */
function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** 等权快抽：基于 Web Crypto 拒绝采样的精确 1/N 均匀抽选 */
export function pickEqualOption(activeOptions: readonly DecisionOption[]): EqualPickResult | null {
  if (activeOptions.length === 0) return null;
  const index = randomInt(activeOptions.length);
  return {
    mode: 'equal',
    winner: activeOptions[index],
    poolSize: activeOptions.length,
    share: 1 / activeOptions.length,
  };
}

/** 加权抽签：构造累积分布前缀和数组并以 O(log n) 二分查找定位中签项 */
export function pickWeightedOption(activeOptions: readonly DecisionOption[]): WeightedPickResult | null {
  if (activeOptions.length === 0) return null;
  const { items, totalWeight } = computeWeightedShares(activeOptions);
  if (totalWeight <= 0) return null;

  const prefix = new Float64Array(items.length);
  let cumulative = 0;
  for (let i = 0; i < items.length; i++) {
    cumulative += items[i].weight;
    prefix[i] = cumulative;
  }

  const target = randomUnitFloat53() * cumulative;
  let lo = 0;
  let hi = items.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (target < prefix[mid]) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }

  const picked = items[lo];
  return {
    mode: 'weighted',
    winner: picked.option,
    weight: picked.weight,
    totalWeight,
    share: picked.share,
  };
}

function buildRoundMatches(entrants: readonly DecisionOption[], round: number): KnockoutMatch[] {
  const matches: KnockoutMatch[] = [];
  for (let i = 0; i < entrants.length; i += 2) {
    const left = entrants[i];
    const right = entrants[i + 1] ?? null;
    const matchIndex = i / 2;
    matches.push({
      id: `r${round}-m${matchIndex}`,
      round,
      matchIndex,
      left,
      right,
      winner: right === null ? left : null,
      decidedBy: right === null ? 'bye' : null,
    });
  }
  return matches;
}

/** 生成两两淘汰赛签表：采用 Fisher-Yates 洗牌随机排阵 */
export function createKnockoutBracket(activeOptions: readonly DecisionOption[]): KnockoutState | null {
  if (activeOptions.length < MIN_OPTIONS) return null;
  const seeded = shuffle(activeOptions);
  const firstRound = buildRoundMatches(seeded, 1);
  const totalRounds = Math.ceil(Math.log2(seeded.length));
  const nextActive = firstRound.findIndex((m) => m.winner === null);

  return {
    round: 1,
    totalRounds,
    currentRoundMatches: firstRound,
    activeMatchIndex: nextActive === -1 ? 0 : nextActive,
    completedRounds: [],
    champion: null,
    totalSeedCount: seeded.length,
  };
}

/** 推进淘汰赛当前对阵，支持手动投票或抛硬币裁决 */
export function resolveKnockoutMatch(
  state: KnockoutState,
  side: 'left' | 'right',
  decidedBy: 'manual' | 'coin'
): KnockoutState {
  if (state.champion) return state;
  const current = state.currentRoundMatches[state.activeMatchIndex];
  if (!current || current.winner !== null || !current.right) return state;

  const winner = side === 'left' ? current.left : current.right;
  const updatedMatches = state.currentRoundMatches.map((match, idx) =>
    idx === state.activeMatchIndex ? { ...match, winner, decidedBy } : match
  );

  const nextUnresolved = updatedMatches.findIndex((match) => match.winner === null);
  if (nextUnresolved !== -1) {
    return {
      ...state,
      currentRoundMatches: updatedMatches,
      activeMatchIndex: nextUnresolved,
    };
  }

  const winners = updatedMatches
    .map((match) => match.winner)
    .filter((item): item is DecisionOption => item !== null);
  const completedRounds = [...state.completedRounds, updatedMatches];

  if (winners.length <= 1) {
    return {
      ...state,
      currentRoundMatches: updatedMatches,
      completedRounds,
      champion: winners[0] ?? null,
    };
  }

  const nextRound = state.round + 1;
  const nextMatches = buildRoundMatches(winners, nextRound);
  const nextActive = nextMatches.findIndex((match) => match.winner === null);

  return {
    ...state,
    round: nextRound,
    currentRoundMatches: nextMatches,
    activeMatchIndex: nextActive === -1 ? 0 : nextActive,
    completedRounds,
    champion: null,
  };
}

/** 淘汰赛单场抛硬币裁决（基于 Web Crypto randomInt） */
export function flipKnockoutCoin(): 'left' | 'right' {
  return randomInt(2) === 0 ? 'left' : 'right';
}

/** 编码隐私分享链接片段（仅保存在 URL # 中，不经过服务端） */
export function encodeDecisionShare(payload: DecisionSharePayload): string | null {
  const validOptions = payload.options
    .map((item) => ({
      label: item.label.trim().slice(0, 120),
      pros: clampPros(item.pros),
      cons: clampCons(item.cons),
      customWeight: clampCustomWeight(item.customWeight),
    }))
    .filter((item) => item.label.length > 0)
    .slice(0, MAX_OPTIONS);

  if (validOptions.length < MIN_OPTIONS) return null;

  const compact = {
    m: payload.mode,
    nr: payload.withoutReplacement ? 1 : 0,
    o: validOptions.map((item) =>
      item.customWeight !== null
        ? [item.label, item.pros, item.cons, item.customWeight]
        : [item.label, item.pros, item.cons]
    ),
  };

  try {
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    if (bytes.length > MAX_PAYLOAD_LENGTH) return null;
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (encoded.length > MAX_PAYLOAD_LENGTH) return null;
    return `${encoded.length.toString(36)}.${encoded}`;
  } catch {
    return null;
  }
}

/** 解码隐私分享片段并严格校验字段 */
export function decodeDecisionShare(token: string): DecisionSharePayload | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as {
      m?: unknown;
      nr?: unknown;
      o?: unknown;
    };

    const mode: DecisionMode =
      parsed.m === 'weighted' || parsed.m === 'knockout' || parsed.m === 'equal'
        ? parsed.m
        : 'equal';
    const withoutReplacement = parsed.nr === 1;

    if (!Array.isArray(parsed.o)) return null;
    const options: DecisionSharePayload['options'] = [];
    for (const entry of parsed.o) {
      if (!Array.isArray(entry) || typeof entry[0] !== 'string') continue;
      const cleanLabel = entry[0]
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .trim()
        .slice(0, 120);
      if (!cleanLabel) continue;
      options.push({
        label: cleanLabel,
        pros: clampPros(typeof entry[1] === 'number' ? entry[1] : 5),
        cons: clampCons(typeof entry[2] === 'number' ? entry[2] : 2),
        customWeight: clampCustomWeight(typeof entry[3] === 'number' ? entry[3] : null),
      });
      if (options.length >= MAX_OPTIONS) break;
    }

    if (options.length < MIN_OPTIONS) return null;
    return { mode, withoutReplacement, options };
  } catch {
    return null;
  }
}

export function buildDecisionShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
