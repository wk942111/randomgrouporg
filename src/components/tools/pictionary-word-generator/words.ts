import { shuffle } from '@/utils/random';

/** 难度档位，对应文案 ui.words.<level> */
export const LEVELS = ['easy', 'medium', 'hard', 'phrases'] as const;
export type Level = (typeof LEVELS)[number];
export type LevelFilter = 'all' | Level;
export const LEVEL_FILTERS: LevelFilter[] = ['all', ...LEVELS];

export type WordBank = Record<Level, string[]>;

export interface WordRef {
  level: Level;
  index: number;
}

export const refKey = ({ level, index }: WordRef): string => `${level}:${index}`;

export const levelsOf = (filter: LevelFilter): readonly Level[] =>
  filter === 'all' ? LEVELS : [filter];

export function buildPool(bank: WordBank, filter: LevelFilter): WordRef[] {
  return levelsOf(filter).flatMap((level) =>
    (bank[level] ?? []).map((_, index) => ({ level, index }))
  );
}

export interface Deal {
  words: WordRef[];
  /** 已发过的词（各难度共用一份，切换难度后也不会重复） */
  used: Set<string>;
  /** 本次发词时词库已用完并重新洗牌 */
  reshuffled: boolean;
}

/**
 * 从还没发过的词里随机发 count 个。剩余不足时先发完剩余的，
 * 再把这一组重新洗牌补足，并避开刚刚显示的词。
 */
export function dealWords(
  pool: WordRef[],
  used: ReadonlySet<string>,
  count: number,
  previous: WordRef[]
): Deal {
  const fresh = shuffle(pool.filter((ref) => !used.has(refKey(ref))));
  const nextUsed = new Set<string>();
  used.forEach((key) => nextUsed.add(key));

  let words = fresh.slice(0, count);
  const reshuffled = words.length < count;
  if (reshuffled) {
    const previousKeys = new Set(previous.map(refKey));
    const refill = shuffle(
      pool.filter((ref) => used.has(refKey(ref)) && !previousKeys.has(refKey(ref)))
    );
    words = words.concat(refill.slice(0, count - words.length));
    pool.forEach((ref) => nextUsed.delete(refKey(ref)));
  }
  words.forEach((ref) => nextUsed.add(refKey(ref)));
  return { words, used: nextUsed, reshuffled };
}

export interface WordSection {
  title: string;
  words: string[];
}

/** 复制与 TXT 下载：每组一个标题，每行一个词 */
export function sectionsToText(sections: WordSection[]): string {
  return sections.map(({ title, words }) => [title, ...words].join('\n')).join('\n\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 打印页：虚线边框的词卡，打印后可以剪开抽签 */
export function buildPrintHtml(sections: WordSection[], lang: string, dir: string): string {
  const body = sections
    .map(
      ({ title, words }) =>
        `<h1>${escapeHtml(title)}</h1><div class="grid">${words
          .map((word) => `<div class="card">${escapeHtml(word)}</div>`)
          .join('')}</div>`
    )
    .join('');

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(sections.map(({ title }) => title).join(' · '))}</title>
<style>
@page { margin: 12mm; }
* { box-sizing: border-box; }
body { margin: 0; padding: 12px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; }
h1 { font-size: 16px; margin: 0 0 8px; break-after: avoid; }
h1:not(:first-child) { break-before: page; margin-top: 16px; }
.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px dashed #6B7280; border-inline-start: 1px dashed #6B7280; }
.card { display: flex; align-items: center; justify-content: center; min-height: 15mm; padding: 4px 6px; border-bottom: 1px dashed #6B7280; border-inline-end: 1px dashed #6B7280; text-align: center; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; break-inside: avoid; }
</style>
</head>
<body>
${body}
<script>
window.addEventListener('load', function () {
  window.focus();
  window.print();
});
</script>
</body>
</html>`;
}
