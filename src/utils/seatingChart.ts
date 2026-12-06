import { shuffle } from './random';
import { csvCell } from './download';

/** 一个座位：学生名字，或 null 表示空座 */
export type Seat = string | null;

/** 空座位置：front = 先坐满前排，空座留在最后；spread = 空座随机分布 */
export type FillMode = 'front' | 'spread';

export const MIN_SIZE = 1;
export const MAX_SIZE = 15;

/**
 * 随机排座位。返回按行优先排列的一维数组（长度 rows * cols），
 * 第 0 行是最靠近讲台的一排。
 */
export function assignSeats(names: string[], rows: number, cols: number, fill: FillMode): Seat[] {
  const total = rows * cols;
  const shuffled = shuffle(names).slice(0, total);
  const empty: Seat[] = Array.from({ length: total - shuffled.length }, () => null);
  const seats: Seat[] = [...shuffled, ...empty];
  return fill === 'spread' ? shuffle(seats) : seats;
}

/** 交换两个座位，返回新数组 */
export function swapSeats(seats: Seat[], a: number, b: number): Seat[] {
  const next = [...seats];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

/** 把一维座位数组切成二维（每行一个数组） */
export function toRows(seats: Seat[], cols: number): Seat[][] {
  const rows: Seat[][] = [];
  for (let i = 0; i < seats.length; i += cols) rows.push(seats.slice(i, i + cols));
  return rows;
}

/** CSV：每行座位一行，空座为空单元格 */
export function seatsToCsv(seats: Seat[], cols: number, header: string[]): string {
  const lines = header.map(csvCell);
  toRows(seats, cols).forEach((row) => {
    lines.push(row.map((seat) => csvCell(seat ?? '')).join(','));
  });
  return lines.join('\n');
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface PrintOptions {
  seats: Seat[];
  cols: number;
  title: string;
  frontLabel: string;
  lang: string;
  dir: string;
}

/** 生成只包含座位表的打印页面 HTML（内联样式，无外部资源） */
export function buildPrintHtml({ seats, cols, title, frontLabel, lang, dir }: PrintOptions): string {
  const rows = toRows(seats, cols);
  const orientation = cols > rows.length ? 'landscape' : 'portrait';
  const body = rows
    .map(
      (row) =>
        `<tr>${row
          .map((seat) =>
            seat ? `<td>${escapeHtml(seat)}</td>` : '<td class="empty"></td>'
          )
          .join('')}</tr>`
    )
    .join('');
  const heading = title ? `<h1>${escapeHtml(title)}</h1>` : '';

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title || frontLabel)}</title>
<style>
@page { size: ${orientation}; margin: 12mm; }
* { box-sizing: border-box; }
body { margin: 0; padding: 16px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; }
h1 { font-size: 20px; margin: 0 0 12px; text-align: center; }
.front { border: 2px solid #111827; border-radius: 6px; padding: 8px; text-align: center; font-weight: 600; font-size: 14px; margin-bottom: 14px; }
table { width: 100%; border-collapse: separate; border-spacing: 6px; table-layout: fixed; }
td { border: 1.5px solid #374151; border-radius: 6px; height: 56px; padding: 4px; text-align: center; vertical-align: middle; font-size: 13px; overflow-wrap: anywhere; }
td.empty { border-style: dashed; border-color: #9CA3AF; }
</style>
</head>
<body>
${heading}
<div class="front">${escapeHtml(frontLabel)}</div>
<table><tbody>${body}</tbody></table>
<script>window.addEventListener('load', function () { window.focus(); window.print(); });</script>
</body>
</html>`;
}
