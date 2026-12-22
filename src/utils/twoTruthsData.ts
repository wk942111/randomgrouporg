import { createPrivateHash } from '@/utils/privateHash';
import { shuffle } from '@/utils/random';

export type TwoTruthsScenario = 'work' | 'school' | 'friends' | 'family';

export const TWO_TRUTHS_SCENARIOS: readonly TwoTruthsScenario[] = [
  'work',
  'school',
  'friends',
  'family',
] as const;

export type PromptCardKey = 'c1' | 'c2' | 'c3' | 'c4' | 'c5';

export const PROMPT_CARD_KEYS: readonly PromptCardKey[] = [
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
] as const;

export const TIMER_PRESETS = [30, 60, 90, 120] as const;

export type TimerPreset = (typeof TIMER_PRESETS)[number];

export interface PromptDeckMeta {
  key: PromptCardKey;
  scenario: TwoTruthsScenario;
  themeTag: 'milestone' | 'habit' | 'travel' | 'skill' | 'story';
}

/** 4 scenarios × 5 curated prompt slots for without-replacement icebreaker draws */
export const SCENARIO_PROMPT_DECKS: Record<TwoTruthsScenario, readonly PromptDeckMeta[]> = {
  work: [
    { key: 'c1', scenario: 'work', themeTag: 'milestone' },
    { key: 'c2', scenario: 'work', themeTag: 'skill' },
    { key: 'c3', scenario: 'work', themeTag: 'travel' },
    { key: 'c4', scenario: 'work', themeTag: 'habit' },
    { key: 'c5', scenario: 'work', themeTag: 'story' },
  ],
  school: [
    { key: 'c1', scenario: 'school', themeTag: 'skill' },
    { key: 'c2', scenario: 'school', themeTag: 'story' },
    { key: 'c3', scenario: 'school', themeTag: 'milestone' },
    { key: 'c4', scenario: 'school', themeTag: 'habit' },
    { key: 'c5', scenario: 'school', themeTag: 'travel' },
  ],
  friends: [
    { key: 'c1', scenario: 'friends', themeTag: 'travel' },
    { key: 'c2', scenario: 'friends', themeTag: 'story' },
    { key: 'c3', scenario: 'friends', themeTag: 'skill' },
    { key: 'c4', scenario: 'friends', themeTag: 'habit' },
    { key: 'c5', scenario: 'friends', themeTag: 'milestone' },
  ],
  family: [
    { key: 'c1', scenario: 'family', themeTag: 'story' },
    { key: 'c2', scenario: 'family', themeTag: 'habit' },
    { key: 'c3', scenario: 'family', themeTag: 'travel' },
    { key: 'c4', scenario: 'family', themeTag: 'skill' },
    { key: 'c5', scenario: 'family', themeTag: 'milestone' },
  ],
};

export interface RoundInput {
  author: string;
  truth1: string;
  truth2: string;
  lie: string;
}

export interface ShuffledRound {
  author: string;
  statements: [string, string, string];
  lieIndex: 0 | 1 | 2;
}

/** Draw a fresh without-replacement order of card keys using Web Crypto Fisher–Yates */
export function createShuffledDeckOrder(excludeFirst?: PromptCardKey): PromptCardKey[] {
  const order = shuffle(PROMPT_CARD_KEYS);
  if (excludeFirst && order.length > 1 && order[0] === excludeFirst) {
    const swapIdx = order.length - 1;
    [order[0], order[swapIdx]] = [order[swapIdx], order[0]];
  }
  return order;
}

/**
 * Permute 2 truths and 1 lie uniformly over all 3! = 6 permutations
 * using rejection-sampled Web Crypto Fisher–Yates via `@/utils/random`.
 */
export function createShuffledRound(input: RoundInput): ShuffledRound | null {
  const truth1 = input.truth1.trim();
  const truth2 = input.truth2.trim();
  const lie = input.lie.trim();
  if (!truth1 || !truth2 || !lie) return null;

  const tagged = shuffle([
    { text: truth1, isLie: false },
    { text: truth2, isLie: false },
    { text: lie, isLie: true },
  ]);

  const liePos = tagged.findIndex((item) => item.isLie);
  const lieIndex: 0 | 1 | 2 = liePos === 1 ? 1 : liePos === 2 ? 2 : 0;

  return {
    author: input.author.trim().slice(0, 60),
    statements: [tagged[0].text, tagged[1].text, tagged[2].text],
    lieIndex,
  };
}

/** Re-shuffle an existing round uniformly over all 3! = 6 permutations */
export function reshuffleRound(round: ShuffledRound): ShuffledRound {
  const tagged = shuffle([
    { text: round.statements[0], isLie: round.lieIndex === 0 },
    { text: round.statements[1], isLie: round.lieIndex === 1 },
    { text: round.statements[2], isLie: round.lieIndex === 2 },
  ]);
  const liePos = tagged.findIndex((item) => item.isLie);
  const lieIndex: 0 | 1 | 2 = liePos === 1 ? 1 : liePos === 2 ? 2 : 0;
  return {
    author: round.author,
    statements: [tagged[0].text, tagged[1].text, tagged[2].text],
    lieIndex,
  };
}

/** Private share hash: #ttal=<base36 length>.<base64url UTF-8 JSON payload> */
const HASH_PREFIX = '#ttal=';
const MAX_PAYLOAD_LENGTH = 3000;

export const twoTruthsHash = createPrivateHash(HASH_PREFIX, 'twoTruthsChallenge');

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

/** Encode a shuffled round into a compact URL-safe token for private hash sharing */
export function encodeRoundToken(round: ShuffledRound): string | null {
  const payloadObj = {
    a: sanitizeText(round.author, 60),
    s: round.statements.map((line) => sanitizeText(line, 240)),
    l: round.lieIndex,
  };
  if (payloadObj.s.some((line) => !line)) return null;

  const json = JSON.stringify(payloadObj);
  const bytes = new TextEncoder().encode(json);
  if (bytes.length > MAX_PAYLOAD_LENGTH) return null;

  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (encoded.length > MAX_PAYLOAD_LENGTH) return null;
  return `${encoded.length.toString(36)}.${encoded}`;
}

/** Decode a private hash token back into a ShuffledRound; returns null if malformed */
export function decodeRoundToken(token: string): ShuffledRound | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(
    token.slice(0, MAX_PAYLOAD_LENGTH + 64)
  );
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed = JSON.parse(json) as { a?: unknown; s?: unknown; l?: unknown };

    if (!Array.isArray(parsed.s) || parsed.s.length !== 3) return null;
    const s0 = sanitizeText(parsed.s[0], 240);
    const s1 = sanitizeText(parsed.s[1], 240);
    const s2 = sanitizeText(parsed.s[2], 240);
    if (!s0 || !s1 || !s2) return null;

    if (parsed.l !== 0 && parsed.l !== 1 && parsed.l !== 2) return null;

    return {
      author: sanitizeText(parsed.a, 60),
      statements: [s0, s1, s2],
      lieIndex: parsed.l,
    };
  } catch {
    return null;
  }
}

/** Build a shareable URL carrying the challenge only in the client-side hash fragment */
export function buildChallengeUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}

/** Format seconds into mm:ss for LTR display */
export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
