import { createPrivateHash } from '@/utils/privateHash';
import { randomInt, shuffle } from '@/utils/random';

export type ShipMode =
  | 'portmanteau'
  | 'splice'
  | 'vowelBridge'
  | 'reverse'
  | 'bilingualRomantic';

export type ShipModeFilter = 'all' | ShipMode;

export type LengthFilter = 'all' | 'short' | 'medium' | 'long';

export type ReadabilityGrade = 'S' | 'A' | 'B' | 'C';

export interface ShipCandidate {
  id: string;
  baseName: string;
  mode: ShipMode;
  score: number;
  grade: ReadabilityGrade;
  length: number;
  sourceOrder: string[];
  vibeIndex: number;
}

export interface ShipShareConfig {
  names: string[];
  mode: ShipModeFilter;
  lengthFilter: LengthFilter;
  useAffixes: boolean;
  prefix: string;
  suffix: string;
  featured?: string;
}

export const MIN_NAMES = 2;
export const MAX_NAMES = 4;
export const MAX_NAME_LENGTH = 32;
export const MAX_AFFIX_LENGTH = 16;

export const SHIP_HASH_PREFIX = '#ship=';
const MAX_SHARE_PAYLOAD = 900;

export const shipNameShareHash = createPrivateHash(SHIP_HASH_PREFIX, 'shipNameShare');

const VOWEL_SET = new Set([
  'a', 'e', 'i', 'o', 'u', 'y',
  'á', 'à', 'â', 'ä', 'ã', 'å', 'ā', 'ă', 'ą',
  'é', 'è', 'ê', 'ë', 'ē', 'ě', 'ę',
  'í', 'ì', 'î', 'ï', 'ī', 'į',
  'ó', 'ò', 'ô', 'ö', 'õ', 'ø', 'ō', 'ő',
  'ú', 'ù', 'û', 'ü', 'ū', 'ű', 'ů',
  'ý', 'ÿ', 'æ', 'œ',
]);

const SMOOTH_BIGRAMS = new Set([
  'al', 'an', 'ar', 'el', 'en', 'er', 'ia', 'ie', 'il', 'in', 'io', 'ir', 'is',
  'la', 'le', 'li', 'lo', 'lu', 'ma', 'me', 'mi', 'mo', 'na', 'ne', 'ni', 'no',
  'ol', 'on', 'or', 'ra', 're', 'ri', 'ro', 'sa', 'se', 'si', 'so', 'ta', 'te',
  'ti', 'to', 'va', 've', 'vi', 'ch', 'sh', 'th', 'ph', 'ly', 'ry', 'ny', 'ka',
  'ki', 'ko', 'da', 'de', 'di', 'ca', 'ce', 'ci', 'co', 'ea', 'eo', 'au', 'ou',
]);

const HARSH_CLUSTERS = [
  'bk', 'bx', 'cf', 'cg', 'cj', 'cv', 'cx', 'dg', 'dk', 'dt', 'fb', 'fg', 'fj',
  'fk', 'fp', 'fv', 'fz', 'gb', 'gf', 'gj', 'gk', 'gp', 'gv', 'gz', 'jb', 'jc',
  'jd', 'jf', 'jg', 'jh', 'jk', 'jl', 'jm', 'jn', 'jp', 'jq', 'jr', 'js', 'jt',
  'jv', 'jw', 'jx', 'jz', 'kb', 'kc', 'kd', 'kf', 'kg', 'kj', 'kp', 'kq', 'kv',
  'kx', 'kz', 'pb', 'pd', 'pf', 'pg', 'pj', 'pk', 'pq', 'pv', 'px', 'pz', 'qb',
  'qc', 'qd', 'qf', 'qg', 'qh', 'qj', 'qk', 'ql', 'qm', 'qn', 'qp', 'qr', 'qs',
  'qt', 'qv', 'qw', 'qx', 'qz', 'vb', 'vc', 'vd', 'vf', 'vg', 'vh', 'vj', 'vk',
  'vm', 'vn', 'vp', 'vq', 'vt', 'vw', 'vx', 'vz', 'wx', 'wz', 'xb', 'xc', 'xd',
  'xf', 'xg', 'xj', 'xk', 'xm', 'xn', 'xq', 'xr', 'xv', 'xw', 'xz', 'zb', 'zc',
  'zd', 'zf', 'zg', 'zj', 'zk', 'zp', 'zq', 'zv', 'zx',
];

const VOWEL_BRIDGES = ['a', 'e', 'i', 'o', 'ia', 'eo', 'el', 'ar'] as const;

const ROMANTIC_SUFFIXES = ['elle', 'ia', 'ette', 'ora', 'ino', 'ara', 'yn', 'is'] as const;

const ROMANTIC_CONNECTORS = ['♡', '×', '·', ''] as const;

const CJK_ROMANTIC_TAILS = ['恋', '糖', '星', '月', '韵', '语'] as const;

const LATIN_LETTER_RE = /[A-Za-zÀ-ÖØ-öø-ÿĀ-ž]/;
const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;

export function cleanNameInput(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

function getChars(text: string): string[] {
  return Array.from(text);
}

function isVowelChar(ch: string): boolean {
  return VOWEL_SET.has(ch.toLowerCase());
}

function isLatinWord(text: string): boolean {
  const chars = getChars(text).filter((c) => /\S/.test(c));
  if (chars.length === 0) return false;
  const latinCount = chars.filter((c) => LATIN_LETTER_RE.test(c)).length;
  return latinCount >= chars.length * 0.5;
}

function isCjkWord(text: string): boolean {
  return CJK_RE.test(text);
}

function stripSpacesForBlend(name: string): string {
  return name.replace(/[\s\-_'"’]+/g, '');
}

function capitalizeSmart(word: string): string {
  if (!word) return '';
  const chars = getChars(word);
  if (!LATIN_LETTER_RE.test(chars[0])) return word;
  return chars[0].toUpperCase() + chars.slice(1).join('').toLowerCase();
}

/**
 * 启发式音节核（Vowel-Nucleus）切分器：
 * 对拉丁字母词按元音核边界切分为音节块；对非拉丁词（中日韩/阿语/泰语等）按字符块切分。
 */
export function splitSyllables(rawName: string): string[] {
  const compact = stripSpacesForBlend(rawName);
  const chars = getChars(compact);
  if (chars.length <= 2) return compact ? [compact] : [];

  if (!isLatinWord(compact)) {
    if (chars.length <= 4) return chars;
    const chunks: string[] = [];
    for (let i = 0; i < chars.length; i += 2) {
      chunks.push(chars.slice(i, i + 2).join(''));
    }
    return chunks;
  }

  const lower = chars.map((c) => c.toLowerCase());
  const nuclei: Array<{ start: number; end: number }> = [];
  let i = 0;
  while (i < lower.length) {
    if (isVowelChar(lower[i])) {
      const start = i;
      while (i + 1 < lower.length && isVowelChar(lower[i + 1])) {
        i += 1;
      }
      nuclei.push({ start, end: i });
    }
    i += 1;
  }

  if (nuclei.length <= 1) {
    const mid = Math.max(1, Math.ceil(chars.length / 2));
    return [chars.slice(0, mid).join(''), chars.slice(mid).join('')].filter(Boolean);
  }

  const cuts: number[] = [0];
  for (let nIdx = 0; nIdx < nuclei.length - 1; nIdx++) {
    const curEnd = nuclei[nIdx].end;
    const nextStart = nuclei[nIdx + 1].start;
    const gap = nextStart - curEnd - 1;
    if (gap <= 0) {
      cuts.push(nextStart);
    } else if (gap === 1) {
      cuts.push(nextStart - 1);
    } else {
      cuts.push(curEnd + 1 + Math.floor(gap / 2));
    }
  }
  cuts.push(chars.length);

  const syllables: string[] = [];
  for (let c = 0; c < cuts.length - 1; c++) {
    const part = chars.slice(cuts[c], cuts[c + 1]).join('');
    if (part) syllables.push(part);
  }
  return syllables.length > 0 ? syllables : [compact];
}

function dedupeSeam(left: string, right: string): string {
  if (!left) return right;
  if (!right) return left;
  const lChars = getChars(left);
  const rChars = getChars(right);
  const maxOverlap = Math.min(3, lChars.length - 1, rChars.length - 1);

  for (let k = maxOverlap; k >= 1; k--) {
    const tail = lChars.slice(-k).join('').toLowerCase();
    const head = rChars.slice(0, k).join('').toLowerCase();
    if (tail === head) {
      return lChars.join('') + rChars.slice(k).join('');
    }
  }
  return left + right;
}

function applyPhoneticSwap(text: string): string {
  const lower = text.toLowerCase();
  const swaps: Array<[RegExp, string]> = [
    [/ph/g, 'f'],
    [/ck/g, 'k'],
    [/c(?=[aou])/g, 'k'],
    [/s(?=[aeiou])/g, 'z'],
    [/y$/g, 'ie'],
    [/i(?=[aeiou])/g, 'y'],
  ];
  for (const [pattern, repl] of swaps) {
    if (pattern.test(lower)) {
      return capitalizeSmart(lower.replace(pattern, repl));
    }
  }
  return capitalizeSmart(lower);
}

function generatePortmanteauPair(a: string, b: string): string[] {
  const results: string[] = [];
  const sylA = splitSyllables(a);
  const sylB = splitSyllables(b);

  // 1. Classic syllable-boundary fusion
  if (sylA.length >= 1 && sylB.length >= 1) {
    results.push(dedupeSeam(sylA[0], sylB.slice(Math.max(0, sylB.length - 1)).join('')));
    if (sylB.length >= 2) {
      results.push(dedupeSeam(sylA[0], sylB.slice(1).join('')));
    }
    if (sylA.length >= 2) {
      results.push(dedupeSeam(sylA.slice(0, sylA.length - 1).join(''), sylB[sylB.length - 1]));
      results.push(dedupeSeam(sylA.slice(0, 2).join(''), sylB[sylB.length - 1]));
    }
  }

  // 2. Shared internal pivot overlap (e.g., "Percy" + "Annabeth" -> "Percabeth" / shared vowel/letter)
  const aChars = getChars(stripSpacesForBlend(a));
  const bChars = getChars(stripSpacesForBlend(b));
  const aLower = aChars.map((c) => c.toLowerCase());
  const bLower = bChars.map((c) => c.toLowerCase());

  for (let i = Math.max(1, Math.floor(aChars.length * 0.35)); i < aChars.length; i++) {
    for (let j = 0; j < Math.min(bChars.length - 1, Math.ceil(bChars.length * 0.65)); j++) {
      if (aLower[i] === bLower[j]) {
        const merged = aChars.slice(0, i).join('') + bChars.slice(j).join('');
        if (getChars(merged).length >= 3) {
          results.push(merged);
        }
      }
    }
  }

  return results.map(capitalizeSmart);
}

function generateSplicePair(a: string, b: string): string[] {
  const cleanA = stripSpacesForBlend(a);
  const cleanB = stripSpacesForBlend(b);
  const aChars = getChars(cleanA);
  const bChars = getChars(cleanB);
  const out: string[] = [];

  const aCuts = Array.from(
    new Set([
      Math.max(1, Math.floor(aChars.length * 0.4)),
      Math.max(1, Math.ceil(aChars.length * 0.5)),
      Math.max(1, Math.ceil(aChars.length * 0.65)),
    ])
  );
  const bCuts = Array.from(
    new Set([
      Math.min(bChars.length - 1, Math.floor(bChars.length * 0.35)),
      Math.min(bChars.length - 1, Math.floor(bChars.length * 0.5)),
      Math.min(bChars.length - 1, Math.ceil(bChars.length * 0.6)),
    ])
  );

  for (const ac of aCuts) {
    for (const bc of bCuts) {
      const left = aChars.slice(0, ac).join('');
      const right = bChars.slice(Math.max(0, bc)).join('');
      if (left && right) {
        out.push(capitalizeSmart(dedupeSeam(left, right)));
      }
    }
  }
  return out;
}

function generateVowelBridgePair(a: string, b: string, deterministic = false): string[] {
  const cleanA = stripSpacesForBlend(a);
  const cleanB = stripSpacesForBlend(b);
  const sylA = splitSyllables(cleanA);
  const sylB = splitSyllables(cleanB);
  const out: string[] = [];

  const headA = sylA[0] || cleanA;
  const tailB = sylB[sylB.length - 1] || cleanB;
  const headChars = getChars(headA);
  const tailChars = getChars(tailB);

  if (isLatinWord(cleanA) && isLatinWord(cleanB)) {
    const trimmedHead =
      headChars.length > 2 && isVowelChar(headChars[headChars.length - 1])
        ? headChars.slice(0, -1).join('')
        : headA;
    const trimmedTail =
      tailChars.length > 2 && isVowelChar(tailChars[0])
        ? tailChars.slice(1).join('')
        : tailB;

    const pickedBridges = deterministic
      ? VOWEL_BRIDGES.slice(0, 4)
      : shuffle(VOWEL_BRIDGES).slice(0, 4);
    for (const bridge of pickedBridges) {
      out.push(capitalizeSmart(dedupeSeam(trimmedHead + bridge, trimmedTail)));
    }

    // Consonant-cluster smoothing on raw splice
    const rawHead = getChars(cleanA).slice(0, Math.max(2, Math.ceil(getChars(cleanA).length * 0.5))).join('');
    const rawTail = getChars(cleanB).slice(Math.floor(getChars(cleanB).length * 0.45)).join('');
    const lastH = getChars(rawHead).slice(-1)[0] ?? '';
    const firstT = getChars(rawTail)[0] ?? '';
    if (!isVowelChar(lastH) && !isVowelChar(firstT)) {
      const glue = VOWEL_BRIDGES[deterministic ? 0 : randomInt(4)];
      out.push(capitalizeSmart(rawHead + glue + rawTail));
    } else if (isVowelChar(lastH) && isVowelChar(firstT)) {
      out.push(capitalizeSmart(rawHead + getChars(rawTail).slice(1).join('')));
    }
  } else {
    // Non-Latin bridge: combine lead + soft cadence character + tail
    const aChars = getChars(cleanA);
    const bChars = getChars(cleanB);
    const head = aChars.slice(0, Math.max(1, Math.ceil(aChars.length / 2))).join('');
    const tail = bChars.slice(Math.floor(bChars.length / 2)).join('');
    out.push(head + tail);
    out.push(bChars[0] + aChars[aChars.length - 1] + tail);
    if (isCjkWord(cleanA) || isCjkWord(cleanB)) {
      out.push(`${aChars[0]}之${bChars[bChars.length - 1]}`);
      out.push(`${aChars[0]}与${bChars[0]}`);
    }
  }

  return out;
}

function generateReversePair(a: string, b: string): string[] {
  const out: string[] = [];
  const revPortmanteau = generatePortmanteauPair(b, a);
  const revSplice = generateSplicePair(b, a);

  for (const cand of [...revPortmanteau.slice(0, 3), ...revSplice.slice(0, 2)]) {
    out.push(cand);
    if (isLatinWord(cand)) {
      const swapped = applyPhoneticSwap(cand);
      if (swapped.toLowerCase() !== cand.toLowerCase()) {
        out.push(swapped);
      }
    }
  }

  // Mirrored tail/head echo
  const aChars = getChars(stripSpacesForBlend(a));
  const bChars = getChars(stripSpacesForBlend(b));
  if (aChars.length >= 2 && bChars.length >= 2) {
    const mirror = bChars.slice(-Math.min(3, bChars.length)).reverse().join('') +
      aChars.slice(0, Math.min(3, aChars.length)).join('');
    out.push(capitalizeSmart(mirror));
  }

  return out;
}

function generateRomanticPair(a: string, b: string, deterministic = false): string[] {
  const cleanA = stripSpacesForBlend(a);
  const cleanB = stripSpacesForBlend(b);
  const sylA = splitSyllables(cleanA);
  const sylB = splitSyllables(cleanB);
  const out: string[] = [];

  const aCore = sylA[0] || cleanA;
  const bCore = sylB[0] || cleanB;
  const bTail = sylB[sylB.length - 1] || cleanB;

  if (isLatinWord(cleanA) && isLatinWord(cleanB)) {
    const base = dedupeSeam(aCore, bTail);
    const stemChars = getChars(base);
    const trimmedStem =
      stemChars.length > 4 && isVowelChar(stemChars[stemChars.length - 1])
        ? stemChars.slice(0, -1).join('')
        : base;

    const pickedSuffixes = deterministic
      ? ROMANTIC_SUFFIXES.slice(0, 3)
      : shuffle(ROMANTIC_SUFFIXES).slice(0, 3);
    for (const suf of pickedSuffixes) {
      out.push(capitalizeSmart(dedupeSeam(trimmedStem, suf)));
    }
    const conn = ROMANTIC_CONNECTORS[deterministic ? 0 : randomInt(ROMANTIC_CONNECTORS.length)];
    if (conn) {
      out.push(`${capitalizeSmart(aCore)}${conn}${capitalizeSmart(bCore)}`);
    } else {
      out.push(capitalizeSmart(`${aCore}la${bTail}`));
    }
  } else {
    const aChars = getChars(cleanA);
    const bChars = getChars(cleanB);
    const core = aChars[0] + bChars[bChars.length - 1];
    out.push(`${aChars[0]}♡${bChars[0]}`);
    out.push(`${aChars[0]}×${bChars[bChars.length - 1]}`);
    if (isCjkWord(cleanA) || isCjkWord(cleanB)) {
      const tail = CJK_ROMANTIC_TAILS[deterministic ? 0 : randomInt(CJK_ROMANTIC_TAILS.length)];
      out.push(`${core}${tail}`);
      const altTail =
        CJK_ROMANTIC_TAILS[deterministic ? 1 : randomInt(CJK_ROMANTIC_TAILS.length)];
      out.push(`${bChars[0]}${aChars[aChars.length - 1]}${altTail}`);
    } else {
      out.push(`${capitalizeSmart(aCore)}·${capitalizeSmart(bTail)}`);
    }
  }

  return out;
}

function generateMultiNameCandidates(
  names: string[],
  mode: ShipMode,
  deterministic = false
): string[] {
  const cleaned = names.map(stripSpacesForBlend).filter(Boolean);
  if (cleaned.length < 3) return [];

  const syls = cleaned.map(splitSyllables);
  const out: string[] = [];

  if (mode === 'portmanteau') {
    const lead = syls[0][0] || cleaned[0];
    const mids = syls.slice(1, -1).map((s) => s[0] || '');
    const tail = syls[syls.length - 1][syls[syls.length - 1].length - 1] || cleaned[cleaned.length - 1];
    out.push(capitalizeSmart([lead, ...mids, tail].reduce((acc, part) => dedupeSeam(acc, part), '')));

    const altMids = syls.slice(1, -1).map((s) => getChars(s[0] || '').slice(0, 2).join(''));
    out.push(capitalizeSmart([lead, ...altMids, tail].reduce((acc, part) => dedupeSeam(acc, part), '')));
  } else if (mode === 'splice') {
    const parts = cleaned.map((name, idx) => {
      const ch = getChars(name);
      if (idx === 0) return ch.slice(0, Math.min(3, Math.max(2, Math.ceil(ch.length * 0.45)))).join('');
      if (idx === cleaned.length - 1) return ch.slice(-Math.min(3, Math.max(2, Math.ceil(ch.length * 0.45)))).join('');
      return ch.slice(0, Math.min(2, ch.length)).join('');
    });
    out.push(capitalizeSmart(parts.reduce((acc, p) => dedupeSeam(acc, p), '')));

    const compactParts = cleaned.map((name) => getChars(name).slice(0, 2).join(''));
    out.push(capitalizeSmart(compactParts.join('')));
  } else if (mode === 'vowelBridge') {
    const bridge = VOWEL_BRIDGES[deterministic ? 0 : randomInt(4)];
    const parts = syls.map((s, idx) => {
      const raw = idx === syls.length - 1 ? s[s.length - 1] : s[0];
      return getChars(raw || '').slice(0, 2).join('');
    });
    const combined = parts.reduce((acc, p, idx) => {
      if (idx === 0) return p;
      const last = getChars(acc).slice(-1)[0] ?? '';
      const first = getChars(p)[0] ?? '';
      if (isLatinWord(acc) && isLatinWord(p) && !isVowelChar(last) && !isVowelChar(first)) {
        return acc + bridge + p;
      }
      return dedupeSeam(acc, p);
    }, '');
    out.push(capitalizeSmart(combined));
  } else if (mode === 'reverse') {
    const rev = [...cleaned].reverse();
    const revSyls = rev.map(splitSyllables);
    const merged = revSyls
      .map((s, idx) => {
        if (idx === 0) return s[0] || '';
        if (idx === revSyls.length - 1) return s[s.length - 1] || '';
        return getChars(s[0] || '').slice(0, 2).join('');
      })
      .reduce((acc, part) => dedupeSeam(acc, part), '');
    out.push(capitalizeSmart(merged));
    if (isLatinWord(merged)) {
      out.push(applyPhoneticSwap(merged));
    }
  } else {
    // bilingualRomantic
    const cores = cleaned.map((name) => getChars(name).slice(0, 2).join(''));
    const suffix = ROMANTIC_SUFFIXES[deterministic ? 0 : randomInt(ROMANTIC_SUFFIXES.length)];
    if (cleaned.every(isLatinWord)) {
      out.push(capitalizeSmart(dedupeSeam(cores.join(''), suffix)));
      out.push(cores.map(capitalizeSmart).join('♡'));
    } else {
      const firstChars = cleaned.map((n) => getChars(n)[0] || '');
      out.push(firstChars.join('×'));
      out.push(firstChars.join(''));
    }
  }

  return out;
}

/**
 * 元辅音交替 + Bigram 音素顺滑度可读性评分模型（0–100）。
 * 100% 确定性启发式规则，不依赖外部模型或网络请求。
 */
export function scoreReadability(candidate: string, sourceNames: readonly string[]): {
  score: number;
  grade: ReadabilityGrade;
} {
  const clean = candidate.replace(/[♡×·\s\-_]/g, '');
  const chars = getChars(clean);
  const len = chars.length;
  if (len === 0) return { score: 0, grade: 'C' };

  let score = 62;

  if (isLatinWord(clean)) {
    const lower = chars.map((c) => c.toLowerCase()).filter((c) => LATIN_LETTER_RE.test(c));
    const n = lower.length;
    if (n === 0) return { score: 50, grade: 'C' };

    let vowels = 0;
    let transitions = 0;
    let maxConsRun = 0;
    let maxVowelRun = 0;
    let curCons = 0;
    let curVowel = 0;
    let smoothHits = 0;
    let harshHits = 0;

    for (let i = 0; i < n; i++) {
      const v = isVowelChar(lower[i]);
      if (v) {
        vowels += 1;
        curVowel += 1;
        curCons = 0;
        if (curVowel > maxVowelRun) maxVowelRun = curVowel;
      } else {
        curCons += 1;
        curVowel = 0;
        if (curCons > maxConsRun) maxConsRun = curCons;
      }
      if (i > 0) {
        if (isVowelChar(lower[i - 1]) !== v) transitions += 1;
        const bg = lower[i - 1] + lower[i];
        if (SMOOTH_BIGRAMS.has(bg)) smoothHits += 1;
        if (HARSH_CLUSTERS.includes(bg)) harshHits += 1;
      }
    }

    const vowelRatio = vowels / n;
    if (vowelRatio >= 0.34 && vowelRatio <= 0.56) {
      score += 14;
    } else if (vowelRatio >= 0.25 && vowelRatio <= 0.65) {
      score += 6;
    } else {
      score -= 14;
    }

    const alternationRatio = n > 1 ? transitions / (n - 1) : 0;
    score += Math.round(alternationRatio * 14);

    if (maxConsRun >= 4) score -= 18;
    else if (maxConsRun === 3) score -= 7;

    if (maxVowelRun >= 4) score -= 14;
    else if (maxVowelRun === 3) score -= 5;

    const bigramCount = Math.max(1, n - 1);
    score += Math.min(12, Math.round((smoothHits / bigramCount) * 16));
    score -= harshHits * 9;

    // Length sweet spot (5–10 chars for Latin ship names)
    if (len >= 5 && len <= 10) score += 8;
    else if (len >= 4 && len <= 12) score += 3;
    else if (len < 4 || len > 15) score -= 10;
  } else {
    // Non-Latin scripts (CJK / Arabic / Thai etc.)
    if (len >= 2 && len <= 5) score += 20;
    else if (len <= 8) score += 10;
    else score -= 8;

    // Diversity of characters (avoid accidental exact repetition like "明明")
    const uniqueCount = new Set(chars).size;
    if (uniqueCount === len) score += 8;
    else if (uniqueCount <= 1) score -= 20;
  }

  // Source recognition bonus: reward candidates that preserve fragments from multiple source names
  const candLower = clean.toLowerCase();
  let matchedSources = 0;
  for (const src of sourceNames) {
    const sClean = stripSpacesForBlend(src).toLowerCase();
    const sChars = getChars(sClean);
    const probe = sChars.slice(0, Math.min(2, sChars.length)).join('');
    const tailProbe = sChars.slice(-Math.min(2, sChars.length)).join('');
    if ((probe && candLower.includes(probe)) || (tailProbe && candLower.includes(tailProbe))) {
      matchedSources += 1;
    }
  }
  if (matchedSources >= sourceNames.length) {
    score += 8;
  } else if (matchedSources >= 2) {
    score += 4;
  }

  // Penalize exact copy of any single input name
  const isExactInput = sourceNames.some(
    (s) => stripSpacesForBlend(s).toLowerCase() === candLower
  );
  if (isExactInput) {
    score -= 30;
  }

  const bounded = Math.max(20, Math.min(99, Math.round(score)));
  const grade: ReadabilityGrade =
    bounded >= 84 ? 'S' : bounded >= 70 ? 'A' : bounded >= 56 ? 'B' : 'C';

  return { score: bounded, grade };
}

export function matchesLengthFilter(name: string, filter: LengthFilter): boolean {
  const len = getChars(name).length;
  if (filter === 'all') return true;
  if (filter === 'short') return len <= 6;
  if (filter === 'medium') return len >= 7 && len <= 10;
  return len >= 11;
}

export function applyAffixes(
  baseName: string,
  useAffixes: boolean,
  prefix: string,
  suffix: string
): string {
  if (!useAffixes) return baseName;
  const p = prefix.slice(0, MAX_AFFIX_LENGTH);
  const s = suffix.slice(0, MAX_AFFIX_LENGTH);
  return `${p}${baseName}${s}`;
}

const ALL_MODES: readonly ShipMode[] = [
  'portmanteau',
  'splice',
  'vowelBridge',
  'reverse',
  'bilingualRomantic',
];

/**
 * 依据 2–4 个输入姓名生成去重、按可读性分级排序的组合名候选列表。
 * 使用 Web Crypto 拒绝采样（shuffle / randomInt）对同分候选进行无偏微调。
 */
export function generateShipNames(
  rawNames: readonly string[],
  modeFilter: ShipModeFilter,
  vibeCount: number,
  deterministic = false
): ShipCandidate[] {
  const names = rawNames.map(cleanNameInput).filter((n) => n.length > 0).slice(0, MAX_NAMES);
  if (names.length < MIN_NAMES) return [];

  const modesToRun: readonly ShipMode[] = modeFilter === 'all' ? ALL_MODES : [modeFilter];
  const seen = new Map<string, ShipCandidate>();
  const lowerInputs = new Set(names.map((n) => stripSpacesForBlend(n).toLowerCase()));

  const addCandidate = (raw: string, mode: ShipMode, order: string[]) => {
    const trimmed = raw.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || getChars(trimmed).length < 2) return;
    if (lowerInputs.has(stripSpacesForBlend(trimmed).toLowerCase())) return;
    if (seen.has(key)) return;

    const { score, grade } = scoreReadability(trimmed, names);
    seen.set(key, {
      id: `${mode}-${key}`,
      baseName: trimmed,
      mode,
      score,
      grade,
      length: getChars(trimmed).length,
      sourceOrder: order,
      vibeIndex:
        vibeCount > 0 ? (deterministic ? seen.size % vibeCount : randomInt(vibeCount)) : 0,
    });
  };

  for (const mode of modesToRun) {
    // 1. Multi-name direct blends when 3 or 4 names are provided
    if (names.length >= 3) {
      const multiRaw = generateMultiNameCandidates(names, mode, deterministic);
      for (const cand of multiRaw) {
        addCandidate(cand, mode, names);
      }
      // Also generate a shuffled permutation for 3-4 names
      const perm = deterministic ? [...names].reverse() : shuffle(names);
      for (const cand of generateMultiNameCandidates(perm, mode, deterministic)) {
        addCandidate(cand, mode, perm);
      }
    }

    // 2. Pairwise blends (forward and reverse for 2 names; anchor pairs for 3-4 names)
    const pairs: Array<[string, string]> = [];
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        pairs.push([names[i], names[j]]);
        if (names.length === 2) {
          pairs.push([names[j], names[i]]);
        }
      }
    }

    for (const [first, second] of pairs) {
      let generated: string[] = [];
      if (mode === 'portmanteau') {
        generated = generatePortmanteauPair(first, second);
      } else if (mode === 'splice') {
        generated = generateSplicePair(first, second);
      } else if (mode === 'vowelBridge') {
        generated = generateVowelBridgePair(first, second, deterministic);
      } else if (mode === 'reverse') {
        generated = generateReversePair(first, second);
      } else {
        generated = generateRomanticPair(first, second, deterministic);
      }
      for (const cand of generated) {
        addCandidate(cand, mode, [first, second]);
      }
    }
  }

  // Unbiased jitter within equal score buckets via Web Crypto shuffle (or deterministic tie-break for SSR hydration)
  const ordered = deterministic ? Array.from(seen.values()) : shuffle(Array.from(seen.values()));
  ordered.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (!deterministic) return 0;
    return a.baseName < b.baseName ? -1 : a.baseName > b.baseName ? 1 : 0;
  });

  const limit = modeFilter === 'all' ? 30 : 18;
  return ordered.slice(0, limit);
}

export function encodeShipShareToken(config: ShipShareConfig): string | null {
  const cleaned = config.names.map(cleanNameInput).filter(Boolean).slice(0, MAX_NAMES);
  if (cleaned.length < MIN_NAMES) return null;

  const payloadObj: Record<string, unknown> = {
    n: cleaned,
    m: config.mode,
    l: config.lengthFilter,
  };
  if (config.useAffixes && (config.prefix || config.suffix)) {
    payloadObj.a = 1;
    if (config.prefix) payloadObj.p = config.prefix.slice(0, MAX_AFFIX_LENGTH);
    if (config.suffix) payloadObj.s = config.suffix.slice(0, MAX_AFFIX_LENGTH);
  }
  if (config.featured) {
    payloadObj.f = config.featured.slice(0, MAX_NAME_LENGTH * 2);
  }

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

export function decodeShipShareToken(token: string): ShipShareConfig | null {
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
      n?: unknown;
      m?: unknown;
      l?: unknown;
      a?: unknown;
      p?: unknown;
      s?: unknown;
      f?: unknown;
    };

    if (!Array.isArray(parsed.n)) return null;
    const names = parsed.n
      .filter((x): x is string => typeof x === 'string')
      .map(cleanNameInput)
      .filter(Boolean)
      .slice(0, MAX_NAMES);
    if (names.length < MIN_NAMES) return null;

    const validModes: ShipModeFilter[] = [
      'all',
      'portmanteau',
      'splice',
      'vowelBridge',
      'reverse',
      'bilingualRomantic',
    ];
    const mode: ShipModeFilter = validModes.includes(parsed.m as ShipModeFilter)
      ? (parsed.m as ShipModeFilter)
      : 'all';

    const validLengths: LengthFilter[] = ['all', 'short', 'medium', 'long'];
    const lengthFilter: LengthFilter = validLengths.includes(parsed.l as LengthFilter)
      ? (parsed.l as LengthFilter)
      : 'all';

    return {
      names,
      mode,
      lengthFilter,
      useAffixes: parsed.a === 1,
      prefix: typeof parsed.p === 'string' ? parsed.p.slice(0, MAX_AFFIX_LENGTH) : '',
      suffix: typeof parsed.s === 'string' ? parsed.s.slice(0, MAX_AFFIX_LENGTH) : '',
      featured: typeof parsed.f === 'string' ? parsed.f.slice(0, MAX_NAME_LENGTH * 2) : undefined,
    };
  } catch {
    return null;
  }
}

export function buildShipShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${SHIP_HASH_PREFIX}${token}`;
}
