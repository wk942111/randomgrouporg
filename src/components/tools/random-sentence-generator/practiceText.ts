import { shuffle } from '@/utils/random';
import { TILE_WORDS } from './tileWords';

/** 用输入法组合输入的语言：组合期间的内容不参与判断 */
const IME_LOCALES = ['zh', 'zh-Hant', 'ja', 'ko'];
/** 词与词之间没有空格的语言：重排练习要靠 Intl.Segmenter 切词，打字速度只按字符算 */
const UNSPACED_LOCALES = ['zh', 'zh-Hant', 'ja', 'th'];
/** 字母相连书写的语言：着色时以整词为单位，避免把连写拆开 */
const CURSIVE_LOCALES = ['ar'];
/** 重排练习最多的词块数，更长的句子把相邻的词并成短语 */
const MAX_TILES = 12;

export const usesIme = (locale: string) => IME_LOCALES.includes(locale);
/** 韩语有空格，但打字速度习惯按字符算 */
export const usesWordsPerMinute = (locale: string) =>
  !IME_LOCALES.includes(locale) && !UNSPACED_LOCALES.includes(locale);

function createSegmenter(locale: string, granularity: 'grapheme' | 'word'): Intl.Segmenter | null {
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return null;
  try {
    return new Intl.Segmenter(locale, { granularity });
  } catch {
    return null;
  }
}

// ---------- 打字练习 ----------

/** 按用户看到的“字”拆分：泰语元音、声调和越南语声调都与所属字母算作一个 */
export function splitGraphemes(text: string, locale: string): string[] {
  const normalized = text.normalize('NFC');
  const segmenter = createSegmenter(locale, 'grapheme');
  if (segmenter) return Array.from(segmenter.segment(normalized), ({ segment }) => segment);
  // 旧浏览器：基字符 + 后面的组合符号（泰语 ำ 不是组合符号，单独列出）
  return normalized.match(new RegExp('\\P{M}[\\p{M}\\u0E33]*', 'gu')) ?? [];
}

/** 输入法或键盘不同造成的写法差异不算错：弯引号、长短横、全角标点、不换行空格、阿拉伯语音符 */
const EQUIVALENTS: Record<string, string> = {
  '‘': "'",
  '’': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  '，': ',',
  '。': '.',
  '！': '!',
  '？': '?',
  '：': ':',
  '；': ';',
  ' ': ' ',
  ' ': ' ',
  '　': ' ',
};

function toComparable(grapheme: string): string {
  const plain = grapheme.replace(/[ً-ْـ]/g, '') || grapheme;
  return EQUIVALENTS[plain] ?? plain;
}

/** 去掉声调和附加符号，只留基本字母 */
function toBase(grapheme: string): string {
  return grapheme.normalize('NFD').replace(/[̀-ͯ]/g, '').replace('đ', 'd').replace('Đ', 'D');
}

/** correct 正确；wrong 错误；pending 这个字还没输完，先不判；todo 还没输到 */
export type CharStatus = 'correct' | 'wrong' | 'pending' | 'todo';

export interface TypingCheck {
  /** 与原句逐字对应 */
  statuses: CharStatus[];
  /** 已输入的字数（可能超过原句） */
  typedLength: number;
  isExact: boolean;
}

/** 逐字对照原句与输入。isComposing 为 true 时最后一个字（如欧洲语言的重音死键）先不判错 */
export function checkTyping(
  target: string[],
  typed: string,
  locale: string,
  isComposing: boolean
): TypingCheck {
  const input = splitGraphemes(typed, locale);
  const last = input.length - 1;

  // 越南语常在打完整个音节后才补声调，所以正在输入的音节只要基本字母对就先不判错
  let openFrom = last;
  if (locale === 'vi') {
    openFrom = input.length;
    while (openFrom > 0 && /[a-z]/i.test(toBase(input[openFrom - 1]))) openFrom--;
  }

  const statuses = target.map((expected, index): CharStatus => {
    if (index > last) return 'todo';
    const actual = input[index];
    if (toComparable(actual) === toComparable(expected)) return 'correct';
    if (index === last) {
      // 字母或辅音已输入，元音、声调还没输入
      if (isComposing || expected.normalize('NFD').startsWith(actual.normalize('NFD'))) {
        return 'pending';
      }
    }
    if (locale === 'vi' && index >= openFrom && toBase(actual) === toBase(expected)) {
      return 'pending';
    }
    return 'wrong';
  });

  return {
    statuses,
    typedLength: input.length,
    isExact: input.length === target.length && statuses.every((status) => status === 'correct'),
  };
}

export interface TextRun {
  text: string;
  status: CharStatus | 'current';
}

/** 把逐字结果合并成连续的同色片段，减少标签并保持文字正常连写、断行 */
export function toRuns(target: string[], statuses: CharStatus[], locale: string): TextRun[] {
  let units: TextRun[] = target.map((text, index) => ({ text, status: statuses[index] }));

  if (CURSIVE_LOCALES.includes(locale)) {
    const words: { text: string; statuses: CharStatus[] }[] = [];
    target.forEach((text, index) => {
      const previous = words[words.length - 1];
      if (previous && text !== ' ' && previous.text !== ' ') {
        previous.text += text;
        previous.statuses.push(statuses[index]);
      } else {
        words.push({ text, statuses: [statuses[index]] });
      }
    });
    units = words.map(({ text, statuses: parts }) => {
      if (parts.includes('wrong')) return { text, status: 'wrong' };
      if (parts.every((status) => status === 'correct')) return { text, status: 'correct' };
      return { text, status: parts[0] === 'todo' ? 'todo' : 'pending' };
    });
  }

  // 标出接下来要输入的位置
  const next = units.findIndex(({ status }) => status === 'todo');
  if (next >= 0 && units[next - 1]?.status !== 'pending') {
    units[next] = { ...units[next], status: 'current' };
  }

  return units.reduce<TextRun[]>((runs, unit) => {
    const previous = runs[runs.length - 1];
    if (previous && previous.status === unit.status) previous.text += unit.text;
    else runs.push({ ...unit });
    return runs;
  }, []);
}

// ---------- 重排练习 ----------

/** 助词、方位词跟在前一个词后面 */
const CHINESE_PARTICLES = /^[的了着著过過地得们們吗嗎呢吧啊上里裡]$/;
const HIRAGANA_ONLY = /^[\u3040-\u309fー]+$/;
/** 词块结尾是标点或空格，说明后面另起一个停顿 */
const CLAUSE_END = /[\s、,，。.;；:：،؛]$/;

/** 按词表把文字切成若干段，词表里的词单独成段，长词优先 */
function splitByWords(text: string, locale: string): { text: string; isListed: boolean }[] {
  const words = (TILE_WORDS[locale] ?? '').split(' ').sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${words.join('|')})`);
  // 用带捕获组的 split：奇数位置是词表里的词
  return text
    .split(pattern)
    .map((part, index) => ({ text: part, isListed: index % 2 === 1 }))
    .filter((part) => part.text !== '');
}

/** 切分没有空格的语言：词表里的词保持完整，其余部分用 Intl.Segmenter 切 */
function segmentUnspaced(text: string, locale: string, segmenter: Intl.Segmenter): string[] {
  const tokens: string[] = [];
  /** 标点和助词跟在前一个词后面；助词不跨过标点 */
  const append = (word: string, isWord: boolean, isSuffix: boolean) => {
    const last = tokens.length - 1;
    const attaches = last >= 0 && (!isWord || (isSuffix && !CLAUSE_END.test(tokens[last])));
    if (attaches) tokens[last] += word;
    else tokens.push(word);
  };

  splitByWords(text, locale).forEach((part) => {
    if (part.isListed) {
      append(part.text, true, false);
      return;
    }
    Array.from(segmenter.segment(part.text)).forEach(({ segment, isWordLike }) => {
      const isSuffix =
        (locale.startsWith('zh') && CHINESE_PARTICLES.test(segment)) ||
        (locale === 'ja' && HIRAGANA_ONLY.test(segment));
      append(segment, isWordLike === true, isSuffix);
    });
  });
  return tokens;
}

/** 词块过多时，反复合并最短的一对相邻词块，尽量不跨过标点 */
function mergeTiles(tokens: string[], joiner: string): string[] {
  const tiles = [...tokens];
  while (tiles.length > MAX_TILES) {
    const cost = (index: number) =>
      tiles[index].length + tiles[index + 1].length + (CLAUSE_END.test(tiles[index]) ? 1000 : 0);
    let best = 0;
    for (let index = 1; index < tiles.length - 1; index++) {
      if (cost(index) < cost(best)) best = index;
    }
    tiles.splice(best, 2, tiles[best] + joiner + tiles[best + 1]);
  }
  return tiles;
}

/** 切成按原顺序排列的词块；当前浏览器无法切词时返回 null */
export function splitTiles(text: string, locale: string): string[] | null {
  if (UNSPACED_LOCALES.includes(locale)) {
    const segmenter = createSegmenter(locale, 'word');
    if (!segmenter) return null;
    // 泰语用空格表示停顿，合并完再去掉
    return mergeTiles(segmentUnspaced(text, locale, segmenter), '').map((tile) => tile.trim());
  }
  return mergeTiles(text.trim().split(/\s+/), ' ');
}

/** 打乱词块的顺序，返回原位置编号；保证打乱后与原句不同 */
export function shuffleTiles(tiles: string[]): number[] {
  const order = tiles.map((_, index) => index);
  if (new Set(tiles).size < 2) return order;
  let shuffled = shuffle(order);
  while (shuffled.every((id, position) => tiles[id] === tiles[position])) shuffled = shuffle(order);
  return shuffled;
}
