import { randomInt, shuffle } from '@/utils/random';

/** 现成题目的难度，对应文案 ui.ideas.<level> */
export const LEVELS = ['easy', 'medium', 'challenging'] as const;
export type Level = (typeof LEVELS)[number];
export type LevelFilter = 'all' | Level;
export const LEVEL_FILTERS: LevelFilter[] = ['all', ...LEVELS];
export type IdeaBank = Record<Level, string[]>;

/** 混搭的组成部分，对应文案 ui.mix.<part> */
export const PARTS = ['subject', 'action', 'place', 'twist'] as const;
export type Part = (typeof PARTS)[number];
export type MixBank = Record<Part, string[]>;
/** 每个部分当前抽到的条目 */
export type Mix = Record<Part, ItemRef>;

export interface ItemRef {
  group: Level | Part;
  index: number;
}

export const CHALLENGE_DAYS = 30;

export const refKey = ({ group, index }: ItemRef): string => `${group}:${index}`;

const refsOf = (group: ItemRef['group'], items: string[]): ItemRef[] =>
  items.map((_, index) => ({ group, index }));

export const buildIdeaPool = (bank: IdeaBank, filter: LevelFilter): ItemRef[] =>
  (filter === 'all' ? LEVELS : [filter]).flatMap((level) => refsOf(level, bank[level]));

export interface Draw {
  item: ItemRef;
  /** 已抽过的条目（所有难度和混搭部分共用一份，键不会冲突） */
  used: Set<string>;
  /** 本次抽取前这一组已用完并重新洗牌 */
  reshuffled: boolean;
}

/** 从还没抽过的条目里随机抽一个；用完后重新洗牌，并避开刚刚显示的条目 */
export function drawItem(pool: ItemRef[], used: ReadonlySet<string>, current?: ItemRef): Draw {
  const nextUsed = new Set(used);
  let candidates = pool.filter((ref) => !used.has(refKey(ref)));
  const reshuffled = candidates.length === 0;
  if (reshuffled) {
    pool.forEach((ref) => nextUsed.delete(refKey(ref)));
    const currentKey = current && refKey(current);
    candidates = pool.filter((ref) => refKey(ref) !== currentKey);
  }
  const item = candidates[randomInt(candidates.length)];
  nextUsed.add(refKey(item));
  return { item, used: nextUsed, reshuffled };
}

/** 重新抽取混搭中的指定部分，其余保持不变；首次调用时传入全部部分 */
export function drawMix(
  bank: MixBank,
  used: ReadonlySet<string>,
  current: Mix | null,
  parts: readonly Part[]
): { mix: Mix; used: Set<string> } {
  const mix = { ...current } as Mix;
  let nextUsed = new Set(used);
  parts.forEach((part) => {
    const draw = drawItem(refsOf(part, bank[part]), nextUsed, current?.[part]);
    mix[part] = draw.item;
    nextUsed = draw.used;
  });
  return { mix, used: nextUsed };
}

/** 30 天挑战：从所选难度里取 30 条不重复的题目 */
export function createChallenge(bank: IdeaBank, filter: LevelFilter): string[] {
  const ideas = (filter === 'all' ? LEVELS : [filter]).flatMap((level) => bank[level]);
  return shuffle(ideas).slice(0, CHALLENGE_DAYS);
}

/** 带编号的纯文本清单 */
export const toNumberedText = (items: string[]): string =>
  items.map((item, index) => `${index + 1}. ${item}`).join('\n');

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 打印页：一页 A4，每天一行，带可以打勾的方框 */
export function buildPrintHtml(title: string, items: string[], lang: string, dir: string): string {
  const rows = items
    .map(
      (item, index) =>
        `<tr><td class="day">${index + 1}</td><td dir="auto">${escapeHtml(item)}</td><td class="check"><span></span></td></tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
@page { margin: 12mm; }
* { box-sizing: border-box; }
body { margin: 0; padding: 8px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; }
h1 { font-size: 18px; margin: 0 0 8px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
tr { break-inside: avoid; }
td { border-bottom: 1px solid #D1D5DB; padding: 4.5px 6px; text-align: start; overflow-wrap: anywhere; }
.day { width: 32px; font-weight: 700; }
.check { width: 32px; text-align: end; }
.check span { display: inline-block; width: 14px; height: 14px; border: 1.5px solid #6B7280; border-radius: 3px; vertical-align: middle; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<table><tbody>${rows}</tbody></table>
<script>
window.addEventListener('load', function () {
  window.focus();
  window.print();
});
</script>
</body>
</html>`;
}
