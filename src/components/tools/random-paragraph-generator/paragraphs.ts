import { shuffle } from '@/utils/random';

/** 4 大段落题材分类（对应文案 ui.paragraphs.<category>） */
export const CATEGORIES = ['narrative', 'everyday', 'science', 'reflective'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;

/** 段落篇幅等级 */
export const LENGTHS = ['short', 'medium', 'long'] as const;
export type ParagraphLength = (typeof LENGTHS)[number];
export type LengthFilter = 'any' | ParagraphLength;

/** 输出格式 */
export const OUTPUT_FORMATS = ['plain', 'html', 'markdown'] as const;
export type OutputFormat = (typeof OUTPUT_FORMATS)[number];

export interface RawParagraphEntry {
  length: ParagraphLength;
  text: string;
}

export type ParagraphBank = Record<Category, RawParagraphEntry[]>;

export interface ParagraphItem {
  key: string;
  category: Category;
  length: ParagraphLength;
  text: string;
}

/** 按题材与篇幅展开符合条件的段落池 */
export function buildParagraphPool(
  bank: ParagraphBank,
  categoryFilter: CategoryFilter,
  lengthFilter: LengthFilter
): ParagraphItem[] {
  const categories =
    categoryFilter === 'all' ? CATEGORIES : CATEGORIES.filter((item) => item === categoryFilter);

  return categories.flatMap((category) =>
    (bank[category] ?? [])
      .map(
        (entry, index): ParagraphItem => ({
          key: `${category}:${index}`,
          category,
          length: entry.length,
          text: entry.text,
        })
      )
      .filter((item) => lengthFilter === 'any' || item.length === lengthFilter)
  );
}

export interface ParagraphDraw {
  paragraphs: ParagraphItem[];
  used: Set<string>;
  reshuffled: boolean;
}

/**
 * 从未抽过的段落里随机抽 count 段，不重复抽样且保留 kept。
 * 若筛选池中总可用数少于 count，则返回池中全部不重复段落。
 * 若剩余未抽段数不足但池中还有已抽过的段落，则先出完剩余部分，再重新洗牌补足（尽量避开当前展示的段落）。
 */
export function drawParagraphs(
  pool: readonly ParagraphItem[],
  used: ReadonlySet<string>,
  count: number,
  kept: readonly ParagraphItem[],
  current: readonly ParagraphItem[]
): ParagraphDraw {
  const keptKeys = new Set(kept.map(({ key }) => key));
  const available = pool.filter(({ key }) => !keptKeys.has(key));
  const nextUsed = new Set(Array.from(used));

  if (count <= 0 || available.length === 0) {
    kept.forEach(({ key }) => nextUsed.add(key));
    return { paragraphs: [], used: nextUsed, reshuffled: false };
  }

  const target = Math.min(count, available.length);
  let paragraphs = shuffle(available.filter(({ key }) => !used.has(key))).slice(0, target);
  const reshuffled = paragraphs.length < target && available.length > paragraphs.length;

  if (reshuffled) {
    const currentKeys = new Set(current.map(({ key }) => key));
    const seen = shuffle(available.filter(({ key }) => used.has(key)));
    const refill = [
      ...seen.filter(({ key }) => !currentKeys.has(key)),
      ...seen.filter(({ key }) => currentKeys.has(key)),
    ];
    paragraphs = paragraphs.concat(refill.slice(0, target - paragraphs.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }

  [...kept, ...paragraphs].forEach(({ key }) => nextUsed.add(key));
  return { paragraphs, used: nextUsed, reshuffled };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeMarkdownInline(text: string): string {
  return text.replace(/([\\`*_{}[\]()#+!|])/g, (char) => {
    // 保留普通正文标点 ! 和 ()，仅转义可能触发 Markdown 语法的字符
    if (char === '!' || char === '(' || char === ')') return char;
    return `\\${char}`;
  });
}

/** 格式化单段文本 */
export function formatSingleParagraph(text: string, format: OutputFormat): string {
  if (format === 'html') return `<p>${escapeHtml(text)}</p>`;
  if (format === 'markdown') return escapeMarkdownInline(text);
  return text;
}

/** 按当前输出格式将多段拼接为可复制/导出的字符串 */
export function formatParagraphs(
  items: readonly Pick<ParagraphItem, 'text'>[],
  format: OutputFormat
): string {
  if (items.length === 0) return '';
  if (format === 'html') {
    return items.map(({ text }) => formatSingleParagraph(text, 'html')).join('\n');
  }
  if (format === 'markdown') {
    return items.map(({ text }) => formatSingleParagraph(text, 'markdown')).join('\n\n');
  }
  return items.map(({ text }) => text).join('\n\n');
}
