/** 神秘圣诞老人抽签：纯逻辑（配对算法、揭晓链接编码） */
import { createPrivateHash } from '@/utils/privateHash';
import { shuffle } from '@/utils/random';

export interface ExclusionRule {
  id: number;
  /** 送礼人 */
  from: string;
  /** 不能抽到的人 */
  to: string;
  /** 双向：to 也不能抽到 from */
  both: boolean;
}

export interface Assignment {
  giver: string;
  receiver: string;
}

export type DrawResult =
  | { ok: true; assignments: Assignment[] }
  | { ok: false; reason: 'noOptions'; name: string }
  | { ok: false; reason: 'noGiver'; name: string }
  | { ok: false; reason: 'impossible' };

/** 去掉首尾空格并按不区分大小写去重，保留第一次出现的写法；返回去重后的名单和被合并的重复名 */
export function dedupeNames(names: readonly string[]): { unique: string[]; duplicates: string[] } {
  const seen = new Set<string>();
  const unique: string[] = [];
  const duplicates: string[] = [];
  names.forEach((name) => {
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) {
      if (!duplicates.includes(name)) duplicates.push(name);
      return;
    }
    seen.add(key);
    unique.push(name);
  });
  return { unique, duplicates };
}

/** 把排除规则展开为 “giver>receiver” 形式的禁止集合（只保留名单里存在的名字） */
function buildForbidden(names: readonly string[], rules: readonly ExclusionRule[]): Set<string> {
  const index = new Map(names.map((name, i) => [name, i]));
  const forbidden = new Set<string>();
  rules.forEach((rule) => {
    const from = index.get(rule.from);
    const to = index.get(rule.to);
    if (from === undefined || to === undefined || from === to) return;
    forbidden.add(`${from}>${to}`);
    if (rule.both) forbidden.add(`${to}>${from}`);
  });
  return forbidden;
}

/** 规则中引用了当前名单里不存在的名字 */
export function isRuleActive(rule: ExclusionRule, names: readonly string[]): boolean {
  return names.includes(rule.from) && names.includes(rule.to);
}

const SHUFFLE_ATTEMPTS = 2000;

/**
 * 生成满足约束的配对：没人抽到自己，且满足所有排除规则。
 * 1. 先做若干次 “整体洗牌 + 校验”（拒绝采样，所有合法结果等概率）；
 * 2. 仍未成功时，用随机顺序的增广路算法（Kuhn）求完美匹配，
 *    它要么给出一个合法结果，要么证明无解。
 */
export function drawSecretSanta(names: readonly string[], rules: readonly ExclusionRule[]): DrawResult {
  const n = names.length;
  const forbidden = buildForbidden(names, rules);
  const allowed = (giver: number, receiver: number) =>
    giver !== receiver && !forbidden.has(`${giver}>${receiver}`);

  // 先找明显无解的情况，给出具体名字
  for (let giver = 0; giver < n; giver++) {
    let hasOption = false;
    for (let receiver = 0; receiver < n && !hasOption; receiver++) hasOption = allowed(giver, receiver);
    if (!hasOption) return { ok: false, reason: 'noOptions', name: names[giver] };
  }
  for (let receiver = 0; receiver < n; receiver++) {
    let hasGiver = false;
    for (let giver = 0; giver < n && !hasGiver; giver++) hasGiver = allowed(giver, receiver);
    if (!hasGiver) return { ok: false, reason: 'noGiver', name: names[receiver] };
  }

  const indices = Array.from({ length: n }, (_, i) => i);
  const toResult = (receiverOf: number[]): DrawResult => ({
    ok: true,
    assignments: receiverOf.map((receiver, giver) => ({ giver: names[giver], receiver: names[receiver] })),
  });

  for (let attempt = 0; attempt < SHUFFLE_ATTEMPTS; attempt++) {
    const receiverOf = shuffle(indices);
    if (receiverOf.every((receiver, giver) => allowed(giver, receiver))) return toResult(receiverOf);
  }

  // 随机化的二分图完美匹配
  const giverOfReceiver = new Array<number>(n).fill(-1);
  const options = indices.map((giver) => shuffle(indices.filter((receiver) => allowed(giver, receiver))));
  const tryAssign = (giver: number, visited: boolean[]): boolean => {
    for (const receiver of options[giver]) {
      if (visited[receiver]) continue;
      visited[receiver] = true;
      if (giverOfReceiver[receiver] === -1 || tryAssign(giverOfReceiver[receiver], visited)) {
        giverOfReceiver[receiver] = giver;
        return true;
      }
    }
    return false;
  };
  for (const giver of shuffle(indices)) {
    if (!tryAssign(giver, new Array<boolean>(n).fill(false))) return { ok: false, reason: 'impossible' };
  }
  const receiverOf = new Array<number>(n);
  giverOfReceiver.forEach((giver, receiver) => {
    receiverOf[giver] = receiver;
  });
  return toResult(receiverOf);
}

/** 揭晓链接里携带的信息（字段名缩短以减少链接长度） */
export interface RevealPayload {
  /** 送礼人 */
  g: string;
  /** 收礼人 */
  r: string;
  /** 预算 */
  b?: string;
  /** 交换日期 YYYY-MM-DD */
  d?: string;
  /** 备注 */
  n?: string;
}

export const REVEAL_HASH_PREFIX = '#reveal=';

/** 揭晓信息不能被统计脚本上报，打开链接后立即从地址栏取走 */
export const revealHash = createPrivateHash(REVEAL_HASH_PREFIX, 'secretSantaReveal');

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** 编码为 URL hash 中使用的 base64url 字符串（只是编码，不是加密） */
export function encodeReveal(payload: RevealPayload): string {
  const compact: RevealPayload = { g: payload.g, r: payload.r };
  if (payload.b) compact.b = payload.b;
  if (payload.d) compact.d = payload.d;
  if (payload.n) compact.n = payload.n;
  return toBase64Url(JSON.stringify(compact));
}

/** 解析 hash 中的揭晓信息；格式不对时返回 null */
export function decodeReveal(encoded: string): RevealPayload | null {
  try {
    const data: unknown = JSON.parse(fromBase64Url(encoded));
    if (typeof data !== 'object' || data === null) return null;
    const record = data as Record<string, unknown>;
    const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value : undefined);
    const giver = text(record.g);
    const receiver = text(record.r);
    if (!giver || !receiver) return null;
    return { g: giver, r: receiver, b: text(record.b), d: text(record.d), n: text(record.n) };
  } catch {
    return null;
  }
}

/** 把 YYYY-MM-DD 按当地格式显示；格式不对时原样返回 */
export function formatExchangeDate(value: string, locale: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date);
  } catch {
    return value;
  }
}
