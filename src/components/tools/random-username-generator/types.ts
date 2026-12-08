export const STYLES = [
  'cool',
  'cute',
  'funny',
  'gaming',
  'aesthetic',
  'professional',
] as const;
export type Style = (typeof STYLES)[number];

export type StyleFilter = 'any' | Style;
export const STYLE_FILTERS: StyleFilter[] = ['any', ...STYLES];

/**
 * 一种风格的词槽与拼接模式。
 * 模式写法：空格分隔单词（大驼峰和分隔符都按单词处理），`~` 把两段粘成一个单词，{x} 引用词槽。
 * 词槽里的值也可以是含空格的短语，如 "Send Snacks"。
 */
export interface StyleBank {
  slots: Record<string, string[]>;
  /** 没有关键词时使用 */
  patterns: string[];
  /** 有关键词时使用：{k} 为关键词；职业风格还有 {kn}，只在输入两个以上单词（名 + 姓）时可用 */
  keywordPatterns: string[];
}

/** 所有词都是 ASCII 字母；已人工检查，跨词拼接的问题由 filter.ts 处理 */
export type WordBank = Record<Style, StyleBank>;

/** 把逗号分隔的词表转成数组 */
export const words = (list: string): string[] => list.split(',').map((word) => word.trim());
