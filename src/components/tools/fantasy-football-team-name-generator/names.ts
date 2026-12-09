import { shuffle } from '@/utils/random';

export const STYLES = ['funny', 'puns', 'fierce', 'classic', 'underdog', 'manager'] as const;
export type Style = (typeof STYLES)[number];

export type StyleFilter = 'any' | Style;
export const STYLE_FILTERS: StyleFilter[] = ['any', ...STYLES];

/** 关键词类型决定使用哪组模板：人名，或城市／联盟名 */
export type KeywordKind = 'person' | 'place';
export const KEYWORD_KINDS: KeywordKind[] = ['person', 'place'];

/** 文案文件 ui 下的词库 */
export interface NameBank {
  names: Record<Style, string[]>;
  /** 含 {word} 的关键词模板 */
  templates: Record<KeywordKind, string[]>;
}

export interface NameRequest {
  style: StyleFilter;
  /** 已去掉首尾空格；非空时按模板生成包含它的队名，忽略风格 */
  keyword: string;
  keywordKind: KeywordKind;
  /** 最大字符数（含空格），null 表示不限 */
  maxLength: number | null;
}

export interface DrawResult {
  names: string[];
  /** 符合条件的队名不够，用其他风格的现成队名补足 */
  isFilled: boolean;
}

/** 按字符（而不是 UTF-16 编码单元）计算长度，包含空格 */
export const countCharacters = (name: string) => Array.from(name).length;

function getMatches({ style, keyword, keywordKind }: NameRequest, bank: NameBank): string[] {
  if (keyword) {
    // 用函数作为替换值，避免关键词里的 $ 被当成特殊符号
    return bank.templates[keywordKind].map((template) => template.replace('{word}', () => keyword));
  }
  return style === 'any' ? STYLES.flatMap((item) => bank.names[item]) : bank.names[style];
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
): DrawResult {
  const { maxLength } = request;
  const used = new Set(exclude);

  const pick = (pool: string[], amount: number): string[] => {
    const available = shuffle(
      pool.filter(
        (name) => !used.has(name) && (maxLength === null || countCharacters(name) <= maxLength)
      )
    );
    const picked = [
      ...available.filter((name) => !seen.has(name)),
      ...available.filter((name) => seen.has(name)),
    ].slice(0, amount);
    picked.forEach((name) => used.add(name));
    return picked;
  };

  const matched = pick(getMatches(request, bank), count);
  const extra = pick(
    STYLES.flatMap((item) => bank.names[item]),
    count - matched.length
  );
  return { names: [...matched, ...extra], isFilled: extra.length > 0 };
}
