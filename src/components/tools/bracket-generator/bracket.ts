import { shuffle } from '@/utils/random';

export const MIN_ENTRANTS = 2;
export const MAX_ENTRANTS = 64;

export type SeedMode = 'random' | 'seeded';

/** 参赛者（seed 从 1 开始，1 号为最高种子） */
export interface Entrant {
  name: string;
  seed: number;
}

/** 生成后的对阵表：第一轮各位置上的参赛者，null 表示轮空 */
export interface Bracket {
  entrants: Entrant[];
  /** 第一轮位置（长度为 2 的幂），值为 entrants 下标或 null（轮空） */
  slots: (number | null)[];
  /** 总轮数 */
  roundCount: number;
}

/** 胜者记录：键为 `${round}-${match}`，值为胜者在 entrants 中的下标 */
export type Picks = Record<string, number>;

export type SlotState =
  | { kind: 'entrant'; index: number }
  | { kind: 'bye' }
  | { kind: 'tbd' };

export interface MatchView {
  round: number;
  match: number;
  top: SlotState;
  bottom: SlotState;
  /** 胜者下标；轮空时自动晋级 */
  winner: number | null;
  isBye: boolean;
  /** 两边都已确定、可以点击选择胜者 */
  isPlayable: boolean;
}

export const matchKey = (round: number, match: number) => `${round}-${match}`;

/** 不小于 n 的最小 2 的幂（至少为 2） */
export function bracketSize(count: number): number {
  let size = 2;
  while (size < count) size *= 2;
  return size;
}

/**
 * 标准种子排位：返回第一轮从上到下各位置的种子号。
 * 例如 8 人：[1, 8, 4, 5, 2, 7, 3, 6]，1 号种子对 8 号，1、2 号种子只可能在决赛相遇。
 */
export function seedOrder(size: number): number[] {
  let order = [1, 2];
  while (order.length < size) {
    const total = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, total - seed]);
  }
  return order;
}

/** 按种子方式生成对阵表；人数不足 2 的幂时由高种子获得轮空 */
export function createBracket(names: string[], mode: SeedMode): Bracket {
  const ordered = mode === 'random' ? shuffle(names) : [...names];
  const entrants = ordered.map((name, index) => ({ name, seed: index + 1 }));
  const size = bracketSize(entrants.length);
  const slots = seedOrder(size).map((seed) => (seed <= entrants.length ? seed - 1 : null));
  return { entrants, slots, roundCount: Math.log2(size) };
}

/** 根据第一轮位置和已选胜者，推导所有轮次的对阵与胜者 */
export function buildRounds(bracket: Bracket, picks: Picks): MatchView[][] {
  const rounds: MatchView[][] = [];
  let previousWinners: (number | null)[] = [];

  for (let round = 0; round < bracket.roundCount; round++) {
    const matchCount = bracket.slots.length / 2 ** (round + 1);
    const matches: MatchView[] = [];

    for (let match = 0; match < matchCount; match++) {
      let top: SlotState;
      let bottom: SlotState;
      if (round === 0) {
        const a = bracket.slots[match * 2];
        const b = bracket.slots[match * 2 + 1];
        top = a === null ? { kind: 'bye' } : { kind: 'entrant', index: a };
        bottom = b === null ? { kind: 'bye' } : { kind: 'entrant', index: b };
      } else {
        const a = previousWinners[match * 2];
        const b = previousWinners[match * 2 + 1];
        top = a === null ? { kind: 'tbd' } : { kind: 'entrant', index: a };
        bottom = b === null ? { kind: 'tbd' } : { kind: 'entrant', index: b };
      }

      const isBye = top.kind === 'bye' || bottom.kind === 'bye';
      const isPlayable = top.kind === 'entrant' && bottom.kind === 'entrant';
      let winner: number | null = null;
      if (isBye) {
        // 轮空的比赛自动晋级
        if (top.kind === 'entrant') winner = top.index;
        else if (bottom.kind === 'entrant') winner = bottom.index;
      } else if (top.kind === 'entrant' && bottom.kind === 'entrant') {
        const pick = picks[matchKey(round, match)];
        if (pick === top.index || pick === bottom.index) winner = pick;
      }

      matches.push({ round, match, top, bottom, winner, isBye, isPlayable });
    }

    rounds.push(matches);
    previousWinners = matches.map((item) => item.winner);
  }

  return rounds;
}

/** 删除已经失效的胜者记录（例如改选了前一轮的胜者），保证后续结果被清除 */
export function prunePicks(bracket: Bracket, picks: Picks): Picks {
  // buildRounds 按轮次顺序推导：某轮的记录失效后，下一轮该场比赛不再可比，记录也会一并被删除
  const next: Picks = {};
  buildRounds(bracket, picks).forEach((matches) =>
    matches.forEach((item) => {
      if (item.isPlayable && item.winner !== null) next[matchKey(item.round, item.match)] = item.winner;
    })
  );
  return next;
}

/** 选择或取消某场比赛的胜者，并清除受影响的后续结果 */
export function togglePick(bracket: Bracket, picks: Picks, round: number, match: number, index: number): Picks {
  const key = matchKey(round, match);
  const next: Picks = { ...picks };
  if (next[key] === index) delete next[key];
  else next[key] = index;
  return prunePicks(bracket, next);
}

export function getChampion(rounds: MatchView[][]): number | null {
  const final = rounds[rounds.length - 1]?.[0];
  return final ? final.winner : null;
}

export function countByes(bracket: Bracket): number {
  return bracket.slots.filter((slot) => slot === null).length;
}

/** 轮次名称类型：决赛、半决赛、四分之一决赛，其余为第 N 轮 */
export type RoundName =
  | { key: 'final' }
  | { key: 'semifinal' }
  | { key: 'quarterfinal' }
  | { key: 'round'; number: number };

export function roundName(round: number, roundCount: number): RoundName {
  const fromEnd = roundCount - 1 - round;
  if (fromEnd === 0) return { key: 'final' };
  if (fromEnd === 1) return { key: 'semifinal' };
  if (fromEnd === 2) return { key: 'quarterfinal' };
  return { key: 'round', number: round + 1 };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface PrintOptions {
  bracket: Bracket;
  rounds: MatchView[][];
  title: string;
  roundLabels: string[];
  championLabel: string;
  byeLabel: string;
  tbdLabel: string;
  showSeeds: boolean;
  lang: string;
  dir: string;
}

/** 生成只包含对阵图的打印页面（在新窗口中打开并自动打印） */
export function buildPrintHtml({
  bracket,
  rounds,
  title,
  roundLabels,
  championLabel,
  byeLabel,
  tbdLabel,
  showSeeds,
  lang,
  dir,
}: PrintOptions): string {
  const cellHeight = 52;
  const areaHeight = (bracket.slots.length / 2) * cellHeight;
  const champion = getChampion(rounds);

  const slotHtml = (slot: SlotState, isWinner: boolean, isLoser: boolean) => {
    if (slot.kind === 'bye') return `<div class="slot muted">${escapeHtml(byeLabel)}</div>`;
    if (slot.kind === 'tbd') return `<div class="slot muted">${escapeHtml(tbdLabel)}</div>`;
    const entrant = bracket.entrants[slot.index];
    const seed = showSeeds ? `<span class="seed">${entrant.seed}</span>` : '';
    const cls = isWinner ? ' win' : isLoser ? ' lose' : '';
    return `<div class="slot${cls}">${seed}<span class="name">${escapeHtml(entrant.name)}</span></div>`;
  };

  const matchHtml = (item: MatchView) => {
    const topWin = item.winner !== null && item.top.kind === 'entrant' && item.top.index === item.winner;
    const bottomWin =
      item.winner !== null && item.bottom.kind === 'entrant' && item.bottom.index === item.winner;
    const decided = item.winner !== null && !item.isBye;
    return `<div class="match">${slotHtml(item.top, topWin, decided && !topWin)}${slotHtml(
      item.bottom,
      bottomWin,
      decided && !bottomWin
    )}</div>`;
  };

  const columns = rounds
    .map((matches, round) => {
      const isLast = round === rounds.length - 1;
      const groups: MatchView[][] = [];
      for (let i = 0; i < matches.length; i += isLast ? 1 : 2) {
        groups.push(isLast ? [matches[i]] : [matches[i], matches[i + 1]]);
      }
      const groupHtml = groups
        .map(
          (group) =>
            `<div class="group">${group
              .map((item) => `<div class="cell">${round > 0 ? '<i class="in"></i>' : ''}${matchHtml(item)}</div>`)
              .join('')}${isLast ? '<i class="out"></i>' : '<i class="bracket"></i>'}</div>`
        )
        .join('');
      return `<div class="round"><div class="head">${escapeHtml(roundLabels[round] ?? '')}</div><div class="area">${groupHtml}</div></div>`;
    })
    .join('');

  const championName = champion !== null ? escapeHtml(bracket.entrants[champion].name) : '&nbsp;';
  const championColumn = `<div class="round"><div class="head">${escapeHtml(
    championLabel
  )}</div><div class="area"><div class="group"><div class="cell"><i class="in"></i><div class="champ">${championName}</div></div></div></div></div>`;

  const heading = title ? `<h1>${escapeHtml(title)}</h1>` : '';

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title || championLabel)}</title>
<style>
@page { size: landscape; margin: 10mm; }
* { box-sizing: border-box; }
body { margin: 0; padding: 12px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; }
h1 { font-size: 20px; margin: 0 0 12px; text-align: center; }
.bracket-root { display: inline-flex; gap: 20px; }
.round { width: 150px; display: flex; flex-direction: column; }
.head { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; text-align: center; height: 18px; margin-bottom: 6px; color: #374151; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.area { height: ${areaHeight}px; display: flex; flex-direction: column; }
.group { position: relative; flex: 1; display: flex; flex-direction: column; }
.cell { position: relative; flex: 1; display: flex; align-items: center; }
.match { width: 100%; border: 1.5px solid #374151; border-radius: 4px; overflow: hidden; }
.slot { display: flex; align-items: center; gap: 4px; height: 20px; padding: 0 5px; font-size: 11px; white-space: nowrap; overflow: hidden; }
.slot + .slot { border-top: 1px solid #9CA3AF; }
.slot .name { overflow: hidden; text-overflow: ellipsis; }
.seed { font-size: 9px; color: #6B7280; min-width: 12px; }
.muted { color: #9CA3AF; font-style: italic; }
.win { font-weight: 700; background: #E5E7EB; }
.lose { color: #9CA3AF; text-decoration: line-through; }
.bracket { position: absolute; inset-inline-end: -10px; top: 25%; bottom: 25%; width: 10px; border: 1.5px solid #6B7280; border-inline-start: none; }
.out { position: absolute; inset-inline-end: -10px; top: 50%; width: 10px; border-top: 1.5px solid #6B7280; }
.in { position: absolute; inset-inline-start: -10px; top: 50%; width: 10px; border-top: 1.5px solid #6B7280; }
.champ { width: 100%; border: 2px solid #111827; border-radius: 4px; padding: 6px; text-align: center; font-weight: 700; font-size: 13px; overflow-wrap: anywhere; min-height: 32px; }
</style>
</head>
<body>
${heading}
<div class="bracket-root" id="bracket">${columns}${championColumn}</div>
<script>
window.addEventListener('load', function () {
  // 尽量缩放到一页（横向 A4 / Letter 的可打印区域约 1000×680 px），最多缩小到 50%
  var el = document.getElementById('bracket');
  var heading = document.querySelector('h1');
  var extra = heading ? heading.offsetHeight + 12 : 0;
  var scale = Math.min(1, 1000 / el.scrollWidth, (680 - extra) / el.scrollHeight);
  if (scale < 1) document.body.style.zoom = String(Math.max(0.5, scale));
  window.focus();
  window.print();
});
</script>
</body>
</html>`;
}
