import { randomInt, shuffle } from '@/utils/random';
import { createPrivateHash } from '@/utils/privateHash';
import { csvCell } from '@/utils/download';

export type CaseMode = 'upper' | 'lower' | 'preserve';
export type WordBankId = 'animals' | 'science' | 'seasons' | 'school' | 'food';

export interface ScrambleOptions {
  keepFirstLetter: boolean;
  caseMode: CaseMode;
  shuffleOrder: boolean;
}

export interface ScrambleItem {
  id: string;
  original: string;
  scrambled: string;
  hint: string;
  charCount: number;
}

export interface SharedScramblePayload {
  words: string[];
  keepFirstLetter: boolean;
  caseMode: CaseMode;
  title?: string;
}

export const MAX_WORDS = 60;
export const SCRAMBLE_HASH_PREFIX = '#scramble=';
export const wordScrambleShareHash = createPrivateHash(SCRAMBLE_HASH_PREFIX, 'wordScrambleShare');

export const WORD_BANK_IDS: readonly WordBankId[] = [
  'school',
  'animals',
  'science',
  'seasons',
  'food',
];

export const WORD_BANKS: Record<WordBankId, readonly string[]> = {
  school: [
    'notebook',
    'backpack',
    'classroom',
    'library',
    'pencil',
    'teacher',
    'homework',
    'compass',
    'science',
    'alphabet',
    'history',
    'reading',
  ],
  animals: [
    'elephant',
    'dolphin',
    'penguin',
    'giraffe',
    'cheetah',
    'kangaroo',
    'octopus',
    'squirrel',
    'butterfly',
    'flamingo',
    'hedgehog',
    'tortoise',
  ],
  science: [
    'gravity',
    'molecule',
    'eclipse',
    'volcano',
    'magnet',
    'oxygen',
    'nucleus',
    'planet',
    'crystal',
    'energy',
    'prism',
    'fossils',
  ],
  seasons: [
    'autumn',
    'blossom',
    'snowflake',
    'sunshine',
    'harvest',
    'rainbow',
    'lantern',
    'winter',
    'solstice',
    'breeze',
    'thunder',
    'meadow',
  ],
  food: [
    'avocado',
    'pancake',
    'pretzel',
    'cinnamon',
    'blueberry',
    'broccoli',
    'noodles',
    'pineapple',
    'sandwich',
    'cupcake',
    'spinach',
    'popcorn',
  ],
};

/** 确定性初始题单（用于 SSR 首屏渲染，避免客户端水合前调用随机数） */
export const DEFAULT_INITIAL_WORDS: readonly string[] = [
  'notebook',
  'backpack',
  'classroom',
  'library',
  'pencil',
  'teacher',
  'homework',
  'compass',
  'science',
  'alphabet',
];

export const DEFAULT_INITIAL_ITEMS: readonly ScrambleItem[] = [
  { id: 'w-0', original: 'notebook', scrambled: 'KOBOONTE', hint: 'N _ _ _ _ _ _ _', charCount: 8 },
  { id: 'w-1', original: 'backpack', scrambled: 'KCPABAKC', hint: 'B _ _ _ _ _ _ _', charCount: 8 },
  { id: 'w-2', original: 'classroom', scrambled: 'MOSROSLCA', hint: 'C _ _ _ _ _ _ _ _', charCount: 9 },
  { id: 'w-3', original: 'library', scrambled: 'YARBLIR', hint: 'L _ _ _ _ _ _', charCount: 7 },
  { id: 'w-4', original: 'pencil', scrambled: 'CINEPL', hint: 'P _ _ _ _ _', charCount: 6 },
  { id: 'w-5', original: 'teacher', scrambled: 'HERCAET', hint: 'T _ _ _ _ _ _', charCount: 7 },
  { id: 'w-6', original: 'homework', scrambled: 'KROMHEWO', hint: 'H _ _ _ _ _ _ _', charCount: 8 },
  { id: 'w-7', original: 'compass', scrambled: 'SSOPACM', hint: 'C _ _ _ _ _ _', charCount: 7 },
  { id: 'w-8', original: 'science', scrambled: 'ECINCSE', hint: 'S _ _ _ _ _ _', charCount: 7 },
  { id: 'w-9', original: 'alphabet', scrambled: 'BHTLAPEA', hint: 'A _ _ _ _ _ _ _', charCount: 8 },
];

/** 按 Unicode 码点安全切分字符串 */
export function splitCodePoints(text: string): string[] {
  return Array.from(text);
}

/** 统计非空白 Unicode 码点数量 */
export function countLetters(word: string): number {
  return splitCodePoints(word).filter((ch) => !/\s/.test(ch)).length;
}

/** 解析用户输入的词表（支持换行、逗号、分号分隔，去重并限制上限） */
export function parseWordList(
  input: string,
  maxWords = MAX_WORDS,
): { words: string[]; truncated: boolean } {
  const rawTokens = input
    .split(/[\r\n,，;；]+/)
    .map((item) => item.trim().replace(/\s+/g, ' '))
    .filter((item) => item.length > 0);

  const seen = new Set<string>();
  const unique: string[] = [];

  for (const token of rawTokens) {
    const key = token.toLocaleLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(token);
    }
  }

  if (unique.length > maxWords) {
    return { words: unique.slice(0, maxWords), truncated: true };
  }
  return { words: unique, truncated: false };
}

/** 按选定大小写模式格式化展示文本 */
export function applyCase(text: string, caseMode: CaseMode): string {
  if (caseMode === 'upper') return text.toLocaleUpperCase();
  if (caseMode === 'lower') return text.toLocaleLowerCase();
  return text;
}

/** 生成首字母提示（保留首字符，其余非空格字符以占位横线替代） */
export function buildFirstLetterHint(word: string, caseMode: CaseMode): string {
  const formatted = applyCase(word, caseMode);
  const tokens = formatted.split(' ');
  return tokens
    .map((token) => {
      const chars = splitCodePoints(token);
      if (chars.length === 0) return '';
      if (chars.length === 1) return chars[0];
      return [chars[0], ...chars.slice(1).map(() => '_')].join(' ');
    })
    .join('   ');
}

/** 判断字符数组中是否包含至少 2 种不同字符（忽略大小写） */
function hasAtLeastTwoDistinctChars(chars: readonly string[]): boolean {
  if (chars.length < 2) return false;
  const first = chars[0].toLocaleLowerCase();
  for (let i = 1; i < chars.length; i++) {
    if (chars[i].toLocaleLowerCase() !== first) return true;
  }
  return false;
}

/** 对单个词元执行 Fisher-Yates 洗牌 + 拒绝原词重抽，保证非不动点错排输出 */
function scrambleSingleToken(token: string, keepFirstLetter: boolean): string {
  const chars = splitCodePoints(token);
  if (chars.length < 2) return token;

  const lockFirst = keepFirstLetter && chars.length > 2;
  const prefix = lockFirst ? [chars[0]] : [];
  const pool = lockFirst ? chars.slice(1) : chars;

  if (!hasAtLeastTwoDistinctChars(pool)) {
    return token;
  }

  const originalLower = pool.join('').toLocaleLowerCase();

  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = shuffle(pool);
    if (candidate.join('').toLocaleLowerCase() !== originalLower) {
      return [...prefix, ...candidate].join('');
    }
  }

  // 极端小概率 24 次均命中原序时的确定性非原词兜底：找到与首字符不同的位置执行交换
  const fallback = [...pool];
  const diffIndices: number[] = [];
  for (let i = 1; i < fallback.length; i++) {
    if (fallback[i].toLocaleLowerCase() !== fallback[0].toLocaleLowerCase()) {
      diffIndices.push(i);
    }
  }
  const swapIdx = diffIndices[randomInt(diffIndices.length)] ?? 1;
  [fallback[0], fallback[swapIdx]] = [fallback[swapIdx], fallback[0]];
  return [...prefix, ...fallback].join('');
}

/** 对完整词或短语（多词时逐词打乱）执行错排打乱 */
export function scrambleWord(word: string, keepFirstLetter: boolean, caseMode: CaseMode): string {
  const parts = word.split(' ');
  const scrambledParts = parts.map((part) => scrambleSingleToken(part, keepFirstLetter));
  return applyCase(scrambledParts.join(' '), caseMode);
}

/** 批量生成打乱词单 */
export function generateScrambleList(
  words: readonly string[],
  options: ScrambleOptions,
): ScrambleItem[] {
  const ordered = options.shuffleOrder ? shuffle(words) : [...words];
  return ordered.map((word, idx) => ({
    id: `w-${idx}-${word.length}`,
    original: word,
    scrambled: scrambleWord(word, options.keepFirstLetter, options.caseMode),
    hint: buildFirstLetterHint(word, options.caseMode),
    charCount: countLetters(word),
  }));
}

/** 规范化比对用户拼写答案（忽略首尾空格、多余内部空格与大小写） */
export function isAnswerCorrect(guess: string, original: string): boolean {
  const normGuess = guess.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  const normOrig = original.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  return normGuess.length > 0 && normGuess === normOrig;
}

/** 格式化秒数为 MM:SS */
export function formatElapsedTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** 将 UTF-8 字符串编码为 URL 安全的 Base64URL */
function encodeUtf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** 将 URL 安全的 Base64URL 解码回 UTF-8 字符串 */
function decodeBase64UrlToUtf8(token: string): string {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/** 编码分享题单至 privateHash 令牌 */
export function encodeSharePayload(payload: SharedScramblePayload): string | null {
  try {
    const compact = {
      w: payload.words.slice(0, MAX_WORDS),
      k: payload.keepFirstLetter ? 1 : 0,
      c: payload.caseMode,
      ...(payload.title?.trim() ? { t: payload.title.trim().slice(0, 80) } : {}),
    };
    return encodeUtf8ToBase64Url(JSON.stringify(compact));
  } catch {
    return null;
  }
}

/** 解码 privateHash 令牌为题单配置 */
export function decodeSharePayload(token: string): SharedScramblePayload | null {
  try {
    if (!token || token.length > 16000) return null;
    const raw = JSON.parse(decodeBase64UrlToUtf8(token)) as Record<string, unknown>;
    if (!Array.isArray(raw.w)) return null;
    const words = raw.w
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, MAX_WORDS);
    if (words.length === 0) return null;

    const caseMode: CaseMode =
      raw.c === 'upper' || raw.c === 'lower' || raw.c === 'preserve' ? raw.c : 'upper';
    const title = typeof raw.t === 'string' ? raw.t.trim().slice(0, 80) : undefined;

    return {
      words,
      keepFirstLetter: raw.k === 1,
      caseMode,
      title,
    };
  } catch {
    return null;
  }
}

/** 构建纯文本作业卷（可选附带答案页） */
export function buildWorksheetText(
  items: readonly ScrambleItem[],
  options: {
    title: string;
    answerKeyHeading: string;
    includeAnswers: boolean;
  },
): string {
  const lines: string[] = [];
  if (options.title.trim()) {
    lines.push(options.title.trim());
    lines.push('');
  }
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.scrambled}   ____________________`);
  });

  if (options.includeAnswers) {
    lines.push('');
    lines.push(`--- ${options.answerKeyHeading} ---`);
    items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.original}`);
    });
  }
  return lines.join('\n');
}

/** 构建 CSV 导出内容 */
export function buildWorksheetCsv(
  items: readonly ScrambleItem[],
  headers: { index: string; scrambled: string; answer: string; hint: string; letters: string },
): string {
  const rows = [
    [headers.index, headers.scrambled, headers.answer, headers.hint, headers.letters]
      .map(csvCell)
      .join(','),
    ...items.map((item, idx) =>
      [String(idx + 1), item.scrambled, item.original, item.hint, String(item.charCount)]
        .map(csvCell)
        .join(','),
    ),
  ];
  return rows.join('\n');
}
