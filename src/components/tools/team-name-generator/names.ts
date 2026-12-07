import { randomInt, shuffle } from '@/utils/random';

export const STYLES = ['funny', 'cool', 'sports', 'work', 'trivia', 'classroom'] as const;
export type Style = (typeof STYLES)[number];

/** any：现成队名与组合混合；combo：只用“修饰词 + 名词”组合 */
export type StyleFilter = 'any' | Style | 'combo';
export const STYLE_FILTERS: StyleFilter[] = ['any', ...STYLES, 'combo'];

/** 文案文件 ui 下的词库 */
export interface NameBank {
  names: Record<Style, string[]>;
  combo: {
    /** 含 {a} 和 {b}，词序由各语言决定 */
    pattern: string;
    /** 含 {word} 和 {b}，把关键词与名词拼在一起 */
    wordPattern: string;
    a: string[];
    b: string[];
  };
  /** 含 {word} 的关键词模板 */
  templates: string[];
}

export interface NameRequest {
  style: StyleFilter;
  /** 已去掉首尾空格；非空时所有名字都围绕关键词生成，忽略风格 */
  keyword: string;
}

// 用函数作为替换值，避免关键词里的 $ 被当成特殊符号
const fill = (pattern: string, slot: string, value: string) =>
  pattern.replace(`{${slot}}`, () => value);

/** 修饰词和名词各自洗牌后一一配对，同一批组合里不会重复用词 */
function createCombos({ pattern, a, b }: NameBank['combo']): string[] {
  const nouns = shuffle(b);
  return shuffle(a)
    .slice(0, nouns.length)
    .map((modifier, index) => fill(fill(pattern, 'a', modifier), 'b', nouns[index]));
}

/** 随机交错合并两个列表，让两类名字在前排各占约一半 */
function interleave(first: string[], second: string[]): string[] {
  const queues = [[...first], [...second]];
  const result: string[] = [];
  while (queues[0].length > 0 && queues[1].length > 0) {
    result.push(queues[randomInt(2)].shift() as string);
  }
  return [...result, ...queues[0], ...queues[1]];
}

function createCandidates({ style, keyword }: NameRequest, bank: NameBank): string[] {
  if (keyword) {
    return interleave(
      shuffle(bank.templates).map((template) => fill(template, 'word', keyword)),
      shuffle(bank.combo.b).map((noun) =>
        fill(fill(bank.combo.wordPattern, 'b', noun), 'word', keyword)
      )
    );
  }
  if (style === 'combo') return createCombos(bank.combo);
  if (style === 'any') {
    return interleave(
      shuffle(STYLES.flatMap((item) => bank.names[item])),
      createCombos(bank.combo)
    );
  }
  return shuffle(bank.names[style]);
}

/**
 * 抽取 count 个互不重复的队名。
 * exclude 中的名字不会出现；seen 中的名字（最近显示过）排在最后，没有新名字时才会再次使用。
 */
export function drawNames(
  count: number,
  request: NameRequest,
  bank: NameBank,
  seen: ReadonlySet<string>,
  exclude: readonly string[] = []
): string[] {
  const excluded = new Set(exclude);
  const candidates = Array.from(new Set(createCandidates(request, bank))).filter(
    (name) => !excluded.has(name)
  );
  return [
    ...candidates.filter((name) => !seen.has(name)),
    ...candidates.filter((name) => seen.has(name)),
  ].slice(0, count);
}
