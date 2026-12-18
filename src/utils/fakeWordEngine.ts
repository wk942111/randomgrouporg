import { randomInt, shuffle } from '@/utils/random';

export type PhonotacticPreset = 'english' | 'latin' | 'elvish' | 'scifi';
export type WordCase = 'lower' | 'title' | 'upper';
export type SyllableMode = 0 | 1 | 2 | 3 | 4;

export interface FakeWordOptions {
  preset: PhonotacticPreset;
  syllables: SyllableMode;
  minLength: number;
  maxLength: number;
  startsWith: string;
  endsWith: string;
  allowClusters: boolean;
  count: number;
  wordCase: WordCase;
}

export interface GeneratedFakeWord {
  id: string;
  word: string;
  rawWord: string;
  syllables: string[];
  dotted: string;
  syllableCount: number;
  length: number;
  preset: PhonotacticPreset;
  pattern: string;
}

export interface GenerationBatchResult {
  words: GeneratedFakeWord[];
  partial: boolean;
}

interface WeightedUnit {
  text: string;
  weight: number;
}

interface PresetGrammar {
  simpleOnsets: WeightedUnit[];
  clusterOnsets: WeightedUnit[];
  nuclei: WeightedUnit[];
  simpleCodas: WeightedUnit[];
  clusterCodas: WeightedUnit[];
  finalSuffixCodas: WeightedUnit[];
  initialVowelWeight: number;
  midCodaProb: number;
  finalCodaProb: number;
  clusterOnsetProb: number;
  clusterCodaProb: number;
  allowHardScifiClusters?: boolean;
}

export const PRESET_EXAMPLES: Record<PhonotacticPreset, string> = {
  english: 'bra·vok·en',
  latin: 've·lu·mis',
  elvish: 'ae·la·rien',
  scifi: 'kex·vo·ran',
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

/** 过滤常见英文敏感词/脏话词根，确保课堂闪卡与品牌脑暴输出安全 */
const BLOCKED_SUBSTRINGS: readonly string[] = [
  'fuck',
  'shit',
  'cunt',
  'bitch',
  'slut',
  'whore',
  'dick',
  'cock',
  'piss',
  'crap',
  'twat',
  'fag',
  'nigg',
  'kike',
  'chink',
  'spic',
  'rape',
  'porn',
  'nazi',
  'anus',
  'penis',
  'vagina',
  'boob',
  'tits',
  'ass',
  'hell',
  'damn',
  'cumm',
  'jizz',
  'suck',
  'prick',
  'wank',
  'bastard',
  'dildo',
  'orgy',
  'meth',
  'slut',
  'horny',
  'fetish',
];

const BLOCKED_EXACT: ReadonlySet<string> = new Set([
  'cum',
  'fuk',
  'fuc',
  'sht',
  'tit',
  'sex',
  'fap',
  'kok',
  'dik',
  'azz',
  'bich',
  'cunt',
  'ho',
  'hoe',
]);

/** 跨音节非法或拗口辅音组合黑名单 */
const ILLEGAL_BOUNDARY_PAIRS: ReadonlySet<string> = new Set([
  'pb', 'bp', 'kg', 'gk', 'td', 'dt', 'fv', 'vf', 'sz', 'zs',
  'qx', 'xq', 'jj', 'vv', 'ww', 'hh', 'kk', 'qq', 'xx', 'zz',
  'jq', 'qj', 'zx', 'xz', 'cj', 'jc', 'vw', 'wv', 'bk', 'kb',
  'gp', 'pg', 'gm', 'mg', 'fn', 'nf', 'pv', 'vp', 'bv', 'vb',
  'df', 'fd', 'gf', 'fg', 'pk', 'kp', 'cg', 'gc', 'cx', 'xc',
  'sx', 'xs', 'px', 'xp', 'bx', 'xb', 'dx', 'xd', 'gx', 'xg',
  'fx', 'xf', 'hx', 'xh', 'jx', 'xj', 'kx', 'xk', 'wx', 'xw',
  'bh', 'dh', 'fh', 'gh', 'jh', 'kh', 'mh', 'nh', 'qh', 'rh',
  'vh', 'xh', 'zh', 'bm', 'dn', 'fm', 'kn', 'pn', 'tn', 'vn',
  'wb', 'wc', 'wd', 'wf', 'wg', 'wj', 'wk', 'wl', 'wm', 'wn',
  'wp', 'wq', 'wr', 'ws', 'wt', 'wv', 'wx', 'wz', 'cw', 'fw',
  'gw', 'hw', 'jw', 'kw', 'mw', 'nw', 'pw', 'rw', 'vw', 'zw',
  'mq', 'nq', 'lq', 'rq', 'sq', 'tq', 'dq', 'pq', 'bq', 'fq',
  'gq', 'hq', 'kq', 'vq', 'wq', 'zq', 'qj', 'qk', 'ql', 'qm',
  'qn', 'qp', 'qr', 'qs', 'qt', 'qv', 'qw', 'qz', 'qb', 'qc',
  'qd', 'qf', 'qg', 'qh',
]);

const GRAMMARS: Record<PhonotacticPreset, PresetGrammar> = {
  english: {
    simpleOnsets: [
      { text: 'b', weight: 9 },
      { text: 'c', weight: 8 },
      { text: 'd', weight: 9 },
      { text: 'f', weight: 7 },
      { text: 'g', weight: 7 },
      { text: 'h', weight: 6 },
      { text: 'j', weight: 4 },
      { text: 'k', weight: 6 },
      { text: 'l', weight: 10 },
      { text: 'm', weight: 10 },
      { text: 'n', weight: 9 },
      { text: 'p', weight: 9 },
      { text: 'r', weight: 10 },
      { text: 's', weight: 11 },
      { text: 't', weight: 11 },
      { text: 'v', weight: 6 },
      { text: 'w', weight: 5 },
      { text: 'z', weight: 3 },
      { text: 'ch', weight: 5 },
      { text: 'sh', weight: 6 },
      { text: 'th', weight: 6 },
      { text: 'wh', weight: 3 },
    ],
    clusterOnsets: [
      { text: 'bl', weight: 8 },
      { text: 'br', weight: 10 },
      { text: 'cl', weight: 7 },
      { text: 'cr', weight: 8 },
      { text: 'dr', weight: 8 },
      { text: 'fl', weight: 8 },
      { text: 'fr', weight: 7 },
      { text: 'gl', weight: 6 },
      { text: 'gr', weight: 8 },
      { text: 'pl', weight: 8 },
      { text: 'pr', weight: 8 },
      { text: 'sk', weight: 6 },
      { text: 'sl', weight: 6 },
      { text: 'sm', weight: 5 },
      { text: 'sn', weight: 5 },
      { text: 'sp', weight: 7 },
      { text: 'st', weight: 9 },
      { text: 'sw', weight: 5 },
      { text: 'tr', weight: 9 },
      { text: 'str', weight: 4 },
      { text: 'spr', weight: 3 },
    ],
    nuclei: [
      { text: 'a', weight: 18 },
      { text: 'e', weight: 18 },
      { text: 'i', weight: 16 },
      { text: 'o', weight: 16 },
      { text: 'u', weight: 11 },
      { text: 'ai', weight: 4 },
      { text: 'ea', weight: 5 },
      { text: 'ee', weight: 4 },
      { text: 'oa', weight: 4 },
      { text: 'oo', weight: 4 },
      { text: 'ou', weight: 4 },
      { text: 'oi', weight: 2 },
    ],
    simpleCodas: [
      { text: 'n', weight: 14 },
      { text: 'r', weight: 12 },
      { text: 'l', weight: 11 },
      { text: 't', weight: 11 },
      { text: 's', weight: 10 },
      { text: 'd', weight: 8 },
      { text: 'm', weight: 8 },
      { text: 'k', weight: 7 },
      { text: 'p', weight: 7 },
      { text: 'g', weight: 5 },
      { text: 'b', weight: 4 },
      { text: 'v', weight: 4 },
      { text: 'f', weight: 4 },
    ],
    clusterCodas: [
      { text: 'nd', weight: 9 },
      { text: 'nt', weight: 9 },
      { text: 'st', weight: 9 },
      { text: 'ck', weight: 8 },
      { text: 'ng', weight: 8 },
      { text: 'mp', weight: 6 },
      { text: 'lt', weight: 6 },
      { text: 'ld', weight: 6 },
      { text: 'rn', weight: 6 },
      { text: 'rk', weight: 5 },
      { text: 'sh', weight: 5 },
      { text: 'ch', weight: 5 },
      { text: 'th', weight: 5 },
      { text: 'ft', weight: 4 },
      { text: 'sk', weight: 4 },
    ],
    finalSuffixCodas: [
      { text: 'n', weight: 14 },
      { text: 'r', weight: 12 },
      { text: 'l', weight: 10 },
      { text: 't', weight: 10 },
      { text: 'k', weight: 8 },
      { text: 'm', weight: 8 },
      { text: 'd', weight: 7 },
      { text: 'p', weight: 7 },
      { text: 's', weight: 7 },
    ],
    initialVowelWeight: 14,
    midCodaProb: 38,
    finalCodaProb: 76,
    clusterOnsetProb: 32,
    clusterCodaProb: 28,
  },
  latin: {
    simpleOnsets: [
      { text: 'c', weight: 11 },
      { text: 'v', weight: 10 },
      { text: 'm', weight: 10 },
      { text: 'l', weight: 10 },
      { text: 's', weight: 10 },
      { text: 't', weight: 10 },
      { text: 'p', weight: 9 },
      { text: 'r', weight: 10 },
      { text: 'd', weight: 8 },
      { text: 'n', weight: 9 },
      { text: 'f', weight: 6 },
      { text: 'g', weight: 6 },
      { text: 'b', weight: 5 },
      { text: 'qu', weight: 4 },
    ],
    clusterOnsets: [
      { text: 'pr', weight: 10 },
      { text: 'tr', weight: 10 },
      { text: 'cr', weight: 9 },
      { text: 'cl', weight: 8 },
      { text: 'pl', weight: 8 },
      { text: 'fl', weight: 7 },
      { text: 'fr', weight: 7 },
      { text: 'gr', weight: 7 },
      { text: 'br', weight: 6 },
      { text: 'sp', weight: 6 },
      { text: 'st', weight: 8 },
      { text: 'sc', weight: 6 },
    ],
    nuclei: [
      { text: 'a', weight: 20 },
      { text: 'e', weight: 19 },
      { text: 'i', weight: 19 },
      { text: 'o', weight: 16 },
      { text: 'u', weight: 14 },
      { text: 'ae', weight: 5 },
      { text: 'ia', weight: 6 },
      { text: 'io', weight: 5 },
      { text: 'eu', weight: 3 },
      { text: 'au', weight: 3 },
    ],
    simpleCodas: [
      { text: 's', weight: 14 },
      { text: 'm', weight: 12 },
      { text: 'n', weight: 12 },
      { text: 'r', weight: 12 },
      { text: 'l', weight: 11 },
      { text: 't', weight: 9 },
      { text: 'c', weight: 7 },
      { text: 'x', weight: 6 },
    ],
    clusterCodas: [
      { text: 'nt', weight: 10 },
      { text: 'ns', weight: 9 },
      { text: 'rt', weight: 8 },
      { text: 'rn', weight: 7 },
      { text: 'nd', weight: 7 },
      { text: 'ct', weight: 6 },
      { text: 'st', weight: 7 },
    ],
    finalSuffixCodas: [
      { text: 's', weight: 18 },
      { text: 'm', weight: 16 },
      { text: 'r', weight: 12 },
      { text: 'n', weight: 12 },
      { text: 'l', weight: 10 },
      { text: 'x', weight: 8 },
      { text: 'c', weight: 7 },
      { text: 't', weight: 6 },
    ],
    initialVowelWeight: 22,
    midCodaProb: 26,
    finalCodaProb: 74,
    clusterOnsetProb: 24,
    clusterCodaProb: 18,
  },
  elvish: {
    simpleOnsets: [
      { text: 'l', weight: 14 },
      { text: 'r', weight: 12 },
      { text: 'v', weight: 10 },
      { text: 's', weight: 10 },
      { text: 'n', weight: 12 },
      { text: 'm', weight: 10 },
      { text: 'f', weight: 8 },
      { text: 't', weight: 8 },
      { text: 'd', weight: 7 },
      { text: 'c', weight: 6 },
      { text: 'g', weight: 6 },
      { text: 'h', weight: 6 },
      { text: 'th', weight: 9 },
      { text: 'sh', weight: 6 },
      { text: 'y', weight: 4 },
    ],
    clusterOnsets: [
      { text: 'gl', weight: 10 },
      { text: 'fl', weight: 9 },
      { text: 'sl', weight: 8 },
      { text: 'gw', weight: 7 },
      { text: 'thl', weight: 4 },
      { text: 'vr', weight: 7 },
      { text: 'dr', weight: 6 },
      { text: 'cl', weight: 7 },
      { text: 'br', weight: 5 },
      { text: 'tr', weight: 6 },
    ],
    nuclei: [
      { text: 'a', weight: 18 },
      { text: 'e', weight: 18 },
      { text: 'i', weight: 17 },
      { text: 'o', weight: 11 },
      { text: 'u', weight: 8 },
      { text: 'ae', weight: 10 },
      { text: 'ai', weight: 8 },
      { text: 'ea', weight: 8 },
      { text: 'ei', weight: 7 },
      { text: 'ia', weight: 8 },
      { text: 'ie', weight: 7 },
      { text: 'ui', weight: 4 },
    ],
    simpleCodas: [
      { text: 'l', weight: 16 },
      { text: 'n', weight: 16 },
      { text: 'r', weight: 14 },
      { text: 's', weight: 11 },
      { text: 'm', weight: 9 },
      { text: 'th', weight: 8 },
      { text: 'v', weight: 5 },
    ],
    clusterCodas: [
      { text: 'nd', weight: 12 },
      { text: 'ld', weight: 10 },
      { text: 'rn', weight: 10 },
      { text: 'ln', weight: 8 },
      { text: 'nth', weight: 6 },
      { text: 'ls', weight: 7 },
      { text: 'rm', weight: 7 },
    ],
    finalSuffixCodas: [
      { text: 'n', weight: 18 },
      { text: 'l', weight: 18 },
      { text: 'r', weight: 14 },
      { text: 's', weight: 12 },
      { text: 'th', weight: 10 },
      { text: 'm', weight: 7 },
    ],
    initialVowelWeight: 32,
    midCodaProb: 22,
    finalCodaProb: 68,
    clusterOnsetProb: 20,
    clusterCodaProb: 22,
  },
  scifi: {
    simpleOnsets: [
      { text: 'k', weight: 13 },
      { text: 'x', weight: 10 },
      { text: 'z', weight: 11 },
      { text: 'v', weight: 11 },
      { text: 't', weight: 10 },
      { text: 'n', weight: 9 },
      { text: 'r', weight: 9 },
      { text: 's', weight: 9 },
      { text: 'd', weight: 8 },
      { text: 'p', weight: 7 },
      { text: 'j', weight: 7 },
      { text: 'q', weight: 4 },
      { text: 'm', weight: 6 },
      { text: 'l', weight: 6 },
    ],
    clusterOnsets: [
      { text: 'kr', weight: 11 },
      { text: 'zr', weight: 9 },
      { text: 'vr', weight: 10 },
      { text: 'tr', weight: 9 },
      { text: 'dr', weight: 8 },
      { text: 'sk', weight: 9 },
      { text: 'str', weight: 5 },
      { text: 'kl', weight: 7 },
      { text: 'pr', weight: 7 },
      { text: 'sp', weight: 6 },
      { text: 'st', weight: 7 },
    ],
    nuclei: [
      { text: 'a', weight: 18 },
      { text: 'e', weight: 16 },
      { text: 'i', weight: 17 },
      { text: 'o', weight: 17 },
      { text: 'u', weight: 12 },
      { text: 'y', weight: 8 },
      { text: 'ae', weight: 4 },
      { text: 'eo', weight: 4 },
      { text: 'io', weight: 5 },
      { text: 'ai', weight: 4 },
    ],
    simpleCodas: [
      { text: 'x', weight: 14 },
      { text: 'k', weight: 13 },
      { text: 'n', weight: 12 },
      { text: 'r', weight: 11 },
      { text: 'z', weight: 10 },
      { text: 't', weight: 10 },
      { text: 'v', weight: 8 },
      { text: 's', weight: 9 },
      { text: 'm', weight: 7 },
    ],
    clusterCodas: [
      { text: 'nt', weight: 10 },
      { text: 'rk', weight: 10 },
      { text: 'xt', weight: 9 },
      { text: 'st', weight: 9 },
      { text: 'nk', weight: 8 },
      { text: 'nd', weight: 7 },
      { text: 'lt', weight: 6 },
      { text: 'kt', weight: 6 },
    ],
    finalSuffixCodas: [
      { text: 'x', weight: 16 },
      { text: 'k', weight: 13 },
      { text: 'n', weight: 13 },
      { text: 'r', weight: 12 },
      { text: 'z', weight: 10 },
      { text: 't', weight: 10 },
      { text: 's', weight: 9 },
      { text: 'v', weight: 7 },
    ],
    initialVowelWeight: 18,
    midCodaProb: 32,
    finalCodaProb: 78,
    clusterOnsetProb: 30,
    clusterCodaProb: 26,
    allowHardScifiClusters: true,
  },
};

function pickWeighted(items: readonly WeightedUnit[]): string {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].weight;
  }
  let target = randomInt(total);
  for (let i = 0; i < items.length; i++) {
    target -= items[i].weight;
    if (target < 0) return items[i].text;
  }
  return items[items.length - 1].text;
}

function isVowelChar(ch: string): boolean {
  return VOWELS.has(ch);
}

export function sanitizeAffix(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 4);
}

function isCleanFromProfanity(rawWord: string): boolean {
  if (BLOCKED_EXACT.has(rawWord)) return false;
  for (let i = 0; i < BLOCKED_SUBSTRINGS.length; i++) {
    if (rawWord.includes(BLOCKED_SUBSTRINGS[i])) return false;
  }
  return true;
}

function hasValidPhonotactics(
  syllables: string[],
  allowClusters: boolean,
  startsWith: string,
  endsWith: string,
  allowHardScifi?: boolean
): boolean {
  const full = syllables.join('');
  if (full.length < 2) return false;

  // 禁止连续 3 个相同字母
  if (/(.)\1\1/.test(full)) return false;

  // 禁止 3 个及以上连续元音
  if (/[aeiouy]{3,}/.test(full)) return false;

  // 禁止孤立 q（除非后面紧跟 u，或在科幻风格中允许）
  if (!allowHardScifi && /q(?!u)/.test(full)) return false;

  // 检查跨音节边界过渡
  for (let i = 0; i < syllables.length - 1; i++) {
    const left = syllables[i];
    const right = syllables[i + 1];
    if (!left || !right) return false;
    const lastChar = left[left.length - 1];
    const nextChar = right[0];
    const pair = lastChar + nextChar;

    // 不允许跨音节连续相同字符形成生硬双写（除 l, n, r, s, t 外）
    if (lastChar === nextChar && !'lnrst'.includes(lastChar)) {
      return false;
    }

    if (ILLEGAL_BOUNDARY_PAIRS.has(pair)) {
      if (!(allowHardScifi && (pair === 'kt' || pair === 'tk'))) {
        return false;
      }
    }

    // 禁用辅音丛时，禁止跨音节辅音相撞（保证清晰 CV·CV·CVC 结构）
    if (!allowClusters && !isVowelChar(lastChar) && !isVowelChar(nextChar)) {
      return false;
    }
  }

  // 检查全局最大连续辅音长度（忽略用户强制首尾缀自带的辅音丛）
  const innerStart = startsWith.length;
  const innerEnd = Math.max(innerStart, full.length - endsWith.length);
  let consonantRun = 0;
  for (let i = 0; i < full.length; i++) {
    if (!isVowelChar(full[i])) {
      consonantRun++;
      const inGeneratedRegion = i >= innerStart && i < innerEnd;
      if (consonantRun >= 4) return false;
      if (!allowClusters && inGeneratedRegion && consonantRun >= 2) {
        // 允许单音节中的基础二合字母（ch/sh/th/wh/qu）仅当未超过 2 且属于单声母，否则拒绝
        const prev = i > 0 ? full[i - 1] + full[i] : '';
        if (prev !== 'ch' && prev !== 'sh' && prev !== 'th' && prev !== 'wh' && prev !== 'qu') {
          return false;
        }
      }
    } else {
      consonantRun = 0;
    }
  }

  // 每个音节必须至少包含 1 个元音，确保真实可读
  for (let i = 0; i < syllables.length; i++) {
    if (!/[aeiouy]/.test(syllables[i])) return false;
  }

  return isCleanFromProfanity(full);
}

function buildOnset(grammar: PresetGrammar, allowClusters: boolean, isFirst: boolean): string {
  if (isFirst && randomInt(100) < grammar.initialVowelWeight) {
    return '';
  }
  if (allowClusters && randomInt(100) < grammar.clusterOnsetProb) {
    return pickWeighted(grammar.clusterOnsets);
  }
  const simple = pickWeighted(grammar.simpleOnsets);
  if (!allowClusters && simple.length > 1) {
    // 关闭辅音丛时只用纯单字母声母（除常见二合音外，为了极致干净全部回退单字母）
    const singleOnly = grammar.simpleOnsets.filter((u) => u.text.length === 1);
    return singleOnly.length > 0 ? pickWeighted(singleOnly) : simple[0];
  }
  return simple;
}

function buildCoda(
  grammar: PresetGrammar,
  allowClusters: boolean,
  isFinal: boolean
): string {
  const prob = isFinal ? grammar.finalCodaProb : grammar.midCodaProb;
  if (randomInt(100) >= prob) return '';
  if (allowClusters && randomInt(100) < grammar.clusterCodaProb) {
    return pickWeighted(grammar.clusterCodas);
  }
  const pool = isFinal ? grammar.finalSuffixCodas : grammar.simpleCodas;
  const picked = pickWeighted(pool);
  if (!allowClusters && picked.length > 1) {
    const singleOnly = pool.filter((u) => u.text.length === 1);
    return singleOnly.length > 0 ? pickWeighted(singleOnly) : picked[0];
  }
  return picked;
}

function buildNucleus(grammar: PresetGrammar, allowClusters: boolean): string {
  if (!allowClusters) {
    const singleVowels = grammar.nuclei.filter((u) => u.text.length === 1);
    if (singleVowels.length > 0 && randomInt(100) < 82) {
      return pickWeighted(singleVowels);
    }
  }
  return pickWeighted(grammar.nuclei);
}

/** 根据可选固定首尾缀生成 1 个候选伪词音节数组 */
function sampleCandidate(
  grammar: PresetGrammar,
  syllableCount: number,
  allowClusters: boolean,
  startsWith: string,
  endsWith: string
): string[] {
  const syllables: string[] = [];

  for (let i = 0; i < syllableCount; i++) {
    const isFirst = i === 0;
    const isFinal = i === syllableCount - 1;
    let syl = '';

    if (isFirst && startsWith) {
      const hasVowel = /[aeiouy]/.test(startsWith);
      if (hasVowel) {
        // 前缀已含元音（例如 "bra", "al", "ko"）：若结尾是元音，可选补韵尾；若是辅音，可直接作完整首音节
        const endsWithVowel = isVowelChar(startsWith[startsWith.length - 1]);
        const coda =
          endsWithVowel && !(isFinal && endsWith)
            ? buildCoda(grammar, allowClusters, isFinal)
            : '';
        syl = startsWith + coda;
      } else {
        // 纯辅音前缀（例如 "br", "k", "st"）作为首声母
        const nuc = buildNucleus(grammar, allowClusters);
        const coda = isFinal && endsWith ? '' : buildCoda(grammar, allowClusters, isFinal);
        syl = startsWith + nuc + coda;
      }
    } else if (isFinal && endsWith) {
      const hasVowel = /[aeiouy]/.test(endsWith);
      const startsWithVowel = isVowelChar(endsWith[0]);
      if (hasVowel && startsWithVowel) {
        // 例如 "en", "ix", "us", "a"：前置平滑声母 + 该结尾
        const onset = buildOnset(grammar, allowClusters, isFirst);
        syl = onset + endsWith;
      } else if (hasVowel && !startsWithVowel) {
        // 例如 "tor", "ven", "la"：直接作为尾音节
        syl = endsWith;
      } else {
        // 纯辅音结尾（例如 "k", "n", "st", "x"）：正常声母 + 韵腹 + 该固定韵尾
        const onset = buildOnset(grammar, allowClusters, isFirst);
        const nuc = buildNucleus(grammar, allowClusters);
        syl = onset + nuc + endsWith;
      }
    } else {
      const onset = buildOnset(grammar, allowClusters, isFirst);
      const nuc = buildNucleus(grammar, allowClusters);
      const coda = buildCoda(grammar, allowClusters, isFinal);
      syl = onset + nuc + coda;
    }

    // 单音节且同时设置了 startsWith 与 endsWith 的特殊拼接
    if (syllableCount === 1 && startsWith && endsWith) {
      const combinedAlready = syl.startsWith(startsWith) && syl.endsWith(endsWith);
      if (!combinedAlready) {
        const sHasVowel = /[aeiouy]/.test(startsWith);
        const eHasVowel = /[aeiouy]/.test(endsWith);
        if (!sHasVowel && !eHasVowel) {
          syl = startsWith + buildNucleus(grammar, allowClusters) + endsWith;
        } else if (!sHasVowel && eHasVowel && isVowelChar(endsWith[0])) {
          syl = startsWith + endsWith;
        } else if (sHasVowel && !eHasVowel) {
          syl = startsWith + endsWith;
        } else {
          syl = startsWith + buildNucleus(grammar, allowClusters) + endsWith;
        }
      }
    }

    syllables.push(syl);
  }

  return syllables;
}

export function computeSyllablePattern(syllables: readonly string[]): string {
  return syllables
    .map((syl) =>
      syl
        .toLowerCase()
        .split('')
        .map((ch) => (isVowelChar(ch) ? 'V' : 'C'))
        .join('')
    )
    .join('·');
}

export function formatWordCase(
  rawSyllables: readonly string[],
  wordCase: WordCase
): { word: string; syllables: string[]; dotted: string } {
  if (wordCase === 'upper') {
    const syllables = rawSyllables.map((s) => s.toUpperCase());
    return {
      word: syllables.join(''),
      syllables,
      dotted: syllables.join('·'),
    };
  }
  if (wordCase === 'title') {
    const syllables = rawSyllables.map((s, idx) =>
      idx === 0 && s.length > 0 ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s.toLowerCase()
    );
    return {
      word: syllables.join(''),
      syllables,
      dotted: syllables.join('·'),
    };
  }
  const syllables = rawSyllables.map((s) => s.toLowerCase());
  return {
    word: syllables.join(''),
    syllables,
    dotted: syllables.join('·'),
  };
}

export function generateFakeWords(options: FakeWordOptions): GenerationBatchResult {
  const grammar = GRAMMARS[options.preset];
  const targetCount = Math.min(50, Math.max(1, Math.floor(options.count)));
  const minLen = Math.min(18, Math.max(2, Math.floor(options.minLength)));
  const maxLen = Math.min(18, Math.max(minLen, Math.floor(options.maxLength)));
  const startsWith = sanitizeAffix(options.startsWith);
  const endsWith = sanitizeAffix(options.endsWith);

  const seen = new Set<string>();
  const words: GeneratedFakeWord[] = [];
  const maxAttempts = Math.max(800, targetCount * 140);

  for (let attempt = 0; attempt < maxAttempts && words.length < targetCount; attempt++) {
    const syllableCount =
      options.syllables === 0 ? randomInt(4) + 1 : options.syllables;

    const rawSyllables = sampleCandidate(
      grammar,
      syllableCount,
      options.allowClusters,
      startsWith,
      endsWith
    );
    const rawWord = rawSyllables.join('');

    if (rawWord.length < minLen || rawWord.length > maxLen) continue;
    if (startsWith && !rawWord.startsWith(startsWith)) continue;
    if (endsWith && !rawWord.endsWith(endsWith)) continue;
    if (seen.has(rawWord)) continue;

    if (
      !hasValidPhonotactics(
        rawSyllables,
        options.allowClusters,
        startsWith,
        endsWith,
        grammar.allowHardScifiClusters
      )
    ) {
      continue;
    }

    seen.add(rawWord);
    const formatted = formatWordCase(rawSyllables, options.wordCase);
    words.push({
      id: `${options.preset}-${rawWord}-${words.length}`,
      word: formatted.word,
      rawWord,
      syllables: formatted.syllables,
      dotted: formatted.dotted,
      syllableCount: rawSyllables.length,
      length: rawWord.length,
      preset: options.preset,
      pattern: computeSyllablePattern(rawSyllables),
    });
  }

  return {
    words: shuffle(words),
    partial: words.length < targetCount,
  };
}
