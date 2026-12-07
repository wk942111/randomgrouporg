import { shuffle } from './random';

export const MAX_ITEMS = 5000;
export const MIN_ITEMS = 2;

export interface RandomizeOptions {
  /** 去掉重复项（忽略大小写，保留第一次出现的写法） */
  dedupe: boolean;
  /** 打乱后只取前 N 项；null 表示全部保留 */
  limit: number | null;
}

export interface RandomizeResult {
  items: string[];
  /** 去重后参与打乱的总数 */
  total: number;
  /** 被去掉的重复项数量 */
  removed: number;
}

export type RandomizeError = 'notEnough' | 'tooMany';

/** 逗号、分号，以及中文、日文、阿拉伯文的对应标点 */
const DELIMITER = /[,;，；、،؛]/;

export function hasDelimiter(text: string): boolean {
  return DELIMITER.test(text);
}

/**
 * 把用逗号/分号分隔的内容拆成每行一项。
 * 完整包在双引号里的字段（如 "Smith, Jane"）按 CSV 规则保持为一项。
 */
export function splitToLines(text: string): string {
  const items: string[] = [];
  text.split(/\r?\n/).forEach((line) => {
    let rest = line;
    while (rest.trim().length > 0) {
      const quoted = rest.match(/^\s*"((?:[^"]|"")*)"\s*(?:[,;，；、،؛]|$)/);
      if (quoted) {
        items.push(quoted[1].replace(/""/g, '"').trim());
        rest = rest.slice(quoted[0].length);
        continue;
      }
      const end = rest.search(DELIMITER);
      items.push((end === -1 ? rest : rest.slice(0, end)).trim());
      rest = end === -1 ? '' : rest.slice(end + 1);
    }
  });
  return items.filter((item) => item.length > 0).join('\n');
}

export function dedupeItems(items: readonly string[]): string[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.normalize('NFC').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** 打乱列表；数量不符合要求时返回错误类型 */
export function randomizeList(
  items: readonly string[],
  { dedupe, limit }: RandomizeOptions
): RandomizeResult | RandomizeError {
  const source = dedupe ? dedupeItems(items) : items;
  if (source.length < MIN_ITEMS) return 'notEnough';
  if (source.length > MAX_ITEMS) return 'tooMany';

  const shuffled = shuffle(source);
  return {
    items: limit === null ? shuffled : shuffled.slice(0, Math.max(1, limit)),
    total: source.length,
    removed: items.length - source.length,
  };
}
