import { randomInt, shuffle } from '@/utils/random';

export type SudokuSize = 4 | 6 | 9;
export type SudokuDifficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';
export type PrintLayout = '1-up' | '4-up';

export interface SudokuPuzzle {
  size: SudokuSize;
  boxRows: number;
  boxCols: number;
  difficulty: SudokuDifficulty;
  puzzle: number[];
  solution: number[];
  cluesCount: number;
  puzzleString: string;
  solutionString: string;
}

export interface PrintableLabels {
  sheetTitle: string;
  answerKeyTitle: string;
  difficultyLabel: string;
  puzzlePrefix: string;
  cluesLabel: string;
  footerText: string;
}

interface SizeMeta {
  boxRows: number;
  boxCols: number;
  cluesRange: Record<SudokuDifficulty, readonly [number, number]>;
}

export const SUDOKU_SIZE_META: Record<SudokuSize, SizeMeta> = {
  9: {
    boxRows: 3,
    boxCols: 3,
    cluesRange: {
      beginner: [46, 52],
      easy: [38, 44],
      medium: [32, 36],
      hard: [27, 31],
      expert: [22, 26],
    },
  },
  6: {
    boxRows: 2,
    boxCols: 3,
    cluesRange: {
      beginner: [22, 25],
      easy: [18, 21],
      medium: [15, 17],
      hard: [12, 14],
      expert: [10, 11],
    },
  },
  4: {
    boxRows: 2,
    boxCols: 2,
    cluesRange: {
      beginner: [10, 11],
      easy: [8, 9],
      medium: [7, 8],
      hard: [6, 7],
      expert: [4, 5],
    },
  },
};

function popcount(mask: number): number {
  let count = 0;
  let m = mask;
  while (m !== 0) {
    m &= m - 1;
    count++;
  }
  return count;
}

function getBoxIndex(
  row: number,
  col: number,
  size: SudokuSize,
  boxRows: number,
  boxCols: number
): number {
  const boxesPerRow = size / boxCols;
  return Math.floor(row / boxRows) * boxesPerRow + Math.floor(col / boxCols);
}

/**
 * Generate a complete valid Sudoku solution grid using bitmask MRV backtracking
 * and Web Crypto Fisher–Yates candidate shuffling.
 */
export function generateSolvedBoard(size: SudokuSize): number[] {
  const { boxRows, boxCols } = SUDOKU_SIZE_META[size];
  const total = size * size;
  const fullMask = (1 << size) - 1;
  const board = new Array<number>(total).fill(0);
  const rowMask = new Int32Array(size);
  const colMask = new Int32Array(size);
  const boxMask = new Int32Array(size);

  const digits = Array.from({ length: size }, (_, i) => i + 1);

  // For 9x9, pre-fill the 3 independent diagonal 3x3 boxes for instant sub-millisecond completion
  if (size === 9) {
    for (let box = 0; box < 3; box++) {
      const perm = shuffle(digits);
      let k = 0;
      const rStart = box * 3;
      const cStart = box * 3;
      for (let r = rStart; r < rStart + 3; r++) {
        for (let c = cStart; c < cStart + 3; c++) {
          const val = perm[k++];
          const bit = 1 << (val - 1);
          board[r * size + c] = val;
          rowMask[r] |= bit;
          colMask[c] |= bit;
          boxMask[box * 3 + box] |= bit;
        }
      }
    }
  }

  function backtrack(): boolean {
    let bestIdx = -1;
    let bestAvail = 0;
    let bestCount = size + 1;

    for (let idx = 0; idx < total; idx++) {
      if (board[idx] !== 0) continue;
      const r = Math.floor(idx / size);
      const c = idx % size;
      const b = getBoxIndex(r, c, size, boxRows, boxCols);
      const avail = fullMask & ~(rowMask[r] | colMask[c] | boxMask[b]);
      if (avail === 0) return false;
      const cnt = popcount(avail);
      if (cnt < bestCount) {
        bestCount = cnt;
        bestIdx = idx;
        bestAvail = avail;
        if (cnt === 1) break;
      }
    }

    if (bestIdx === -1) return true;

    const candidates: number[] = [];
    for (let d = 1; d <= size; d++) {
      if ((bestAvail & (1 << (d - 1))) !== 0) {
        candidates.push(d);
      }
    }
    const ordered = candidates.length > 1 ? shuffle(candidates) : candidates;

    const r = Math.floor(bestIdx / size);
    const c = bestIdx % size;
    const b = getBoxIndex(r, c, size, boxRows, boxCols);

    for (let i = 0; i < ordered.length; i++) {
      const d = ordered[i];
      const bit = 1 << (d - 1);
      board[bestIdx] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;

      if (backtrack()) return true;

      board[bestIdx] = 0;
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;
    }

    return false;
  }

  backtrack();
  return board;
}

/**
 * Dual-solution detector using bitmask MRV backtracking.
 * Stops immediately once `limit` (default 2) solutions are found, or if node budget is exceeded.
 */
export function countSolutions(
  boardInput: readonly number[],
  size: SudokuSize,
  limit = 2,
  maxNodes = 10000
): { count: number; aborted: boolean } {
  const { boxRows, boxCols } = SUDOKU_SIZE_META[size];
  const total = size * size;
  const fullMask = (1 << size) - 1;
  const board = boardInput.slice();
  const rowMask = new Int32Array(size);
  const colMask = new Int32Array(size);
  const boxMask = new Int32Array(size);

  for (let idx = 0; idx < total; idx++) {
    const val = board[idx];
    if (val === 0) continue;
    const r = Math.floor(idx / size);
    const c = idx % size;
    const b = getBoxIndex(r, c, size, boxRows, boxCols);
    const bit = 1 << (val - 1);
    if ((rowMask[r] & bit) !== 0 || (colMask[c] & bit) !== 0 || (boxMask[b] & bit) !== 0) {
      return { count: 0, aborted: false };
    }
    rowMask[r] |= bit;
    colMask[c] |= bit;
    boxMask[b] |= bit;
  }

  let solutions = 0;
  let nodes = 0;
  let aborted = false;

  function dfs(): void {
    if (solutions >= limit || aborted) return;
    nodes++;
    if (nodes > maxNodes) {
      aborted = true;
      return;
    }

    let bestIdx = -1;
    let bestAvail = 0;
    let bestCount = size + 1;

    for (let idx = 0; idx < total; idx++) {
      if (board[idx] !== 0) continue;
      const r = Math.floor(idx / size);
      const c = idx % size;
      const b = getBoxIndex(r, c, size, boxRows, boxCols);
      const avail = fullMask & ~(rowMask[r] | colMask[c] | boxMask[b]);
      if (avail === 0) return;
      const cnt = popcount(avail);
      if (cnt < bestCount) {
        bestCount = cnt;
        bestIdx = idx;
        bestAvail = avail;
        if (cnt === 1) break;
      }
    }

    if (bestIdx === -1) {
      solutions++;
      return;
    }

    const r = Math.floor(bestIdx / size);
    const c = bestIdx % size;
    const b = getBoxIndex(r, c, size, boxRows, boxCols);

    let m = bestAvail;
    while (m !== 0 && solutions < limit && !aborted) {
      const bit = m & -m;
      m ^= bit;
      const d = Math.clz32(bit) ^ 31; // 0-based digit index
      board[bestIdx] = d + 1;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;

      dfs();

      board[bestIdx] = 0;
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;
    }
  }

  dfs();
  return { count: solutions, aborted };
}

export function boardToString(board: readonly number[]): string {
  return board.map((v) => String(v)).join('');
}

/**
 * Generate a mathematically unique-solution Sudoku puzzle for 9x9, 6x6, or 4x4.
 * Uses 180-degree symmetric cell-pair digging followed by single-cell refinement
 * with strict bounded node/iteration caps to keep generation within milliseconds.
 */
export function generateSudokuPuzzle(
  size: SudokuSize,
  difficulty: SudokuDifficulty
): SudokuPuzzle {
  const meta = SUDOKU_SIZE_META[size];
  const [minClues, maxClues] = meta.cluesRange[difficulty];
  const targetClues = minClues + randomInt(maxClues - minClues + 1);
  const total = size * size;

  const solution = generateSolvedBoard(size);
  const puzzle = solution.slice();
  let cluesCount = total;

  // Build 180-degree symmetric pairs
  const pairs: Array<[number, number]> = [];
  const half = Math.floor(total / 2);
  for (let i = 0; i < half; i++) {
    pairs.push([i, total - 1 - i]);
  }
  if (total % 2 === 1) {
    pairs.push([half, half]);
  }

  const shuffledPairs = shuffle(pairs);
  let attempts = 0;
  const maxAttempts = size === 9 ? 110 : 60;
  const solverNodeBudget = size === 9 ? 8000 : 4000;

  // Phase 1: symmetric pair digging
  for (let i = 0; i < shuffledPairs.length; i++) {
    if (cluesCount <= targetClues || attempts >= maxAttempts) break;
    const [a, b] = shuffledPairs[i];
    const removeCount = a === b ? 1 : 2;
    if (cluesCount - removeCount < minClues) continue;

    const prevA = puzzle[a];
    const prevB = puzzle[b];
    if (prevA === 0) continue;

    puzzle[a] = 0;
    puzzle[b] = 0;
    attempts++;

    const check = countSolutions(puzzle, size, 2, solverNodeBudget);
    if (!check.aborted && check.count === 1) {
      cluesCount -= removeCount;
    } else {
      puzzle[a] = prevA;
      puzzle[b] = prevB;
    }
  }

  // Phase 2: single-cell refinement if still above maxClues (especially for hard/expert)
  if (cluesCount > maxClues && attempts < maxAttempts + 45) {
    const filledIndices: number[] = [];
    for (let i = 0; i < total; i++) {
      if (puzzle[i] !== 0) filledIndices.push(i);
    }
    const shuffledCells = shuffle(filledIndices);
    let refineAttempts = 0;
    const maxRefine = size === 9 ? 55 : 24;

    for (let i = 0; i < shuffledCells.length; i++) {
      if (cluesCount <= targetClues || refineAttempts >= maxRefine) break;
      const idx = shuffledCells[i];
      const prev = puzzle[idx];
      puzzle[idx] = 0;
      refineAttempts++;

      const check = countSolutions(puzzle, size, 2, solverNodeBudget);
      if (!check.aborted && check.count === 1) {
        cluesCount -= 1;
      } else {
        puzzle[idx] = prev;
      }
    }
  }

  return {
    size,
    boxRows: meta.boxRows,
    boxCols: meta.boxCols,
    difficulty,
    puzzle,
    solution,
    cluesCount,
    puzzleString: boardToString(puzzle),
    solutionString: boardToString(solution),
  };
}

/**
 * Find all cell indices that have a row, column, or box duplicate conflict.
 */
export function findBoardConflicts(board: readonly number[], size: SudokuSize): Set<number> {
  const { boxRows, boxCols } = SUDOKU_SIZE_META[size];
  const conflicts = new Set<number>();

  // Rows
  for (let r = 0; r < size; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < size; c++) {
      const idx = r * size + c;
      const v = board[idx];
      if (v === 0) continue;
      const arr = seen.get(v) ?? [];
      arr.push(idx);
      seen.set(v, arr);
    }
    seen.forEach((indices) => {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i));
    });
  }

  // Columns
  for (let c = 0; c < size; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < size; r++) {
      const idx = r * size + c;
      const v = board[idx];
      if (v === 0) continue;
      const arr = seen.get(v) ?? [];
      arr.push(idx);
      seen.set(v, arr);
    }
    seen.forEach((indices) => {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i));
    });
  }

  // Boxes
  const boxesPerRow = size / boxCols;
  for (let b = 0; b < size; b++) {
    const seen = new Map<number, number[]>();
    const br = Math.floor(b / boxesPerRow) * boxRows;
    const bc = (b % boxesPerRow) * boxCols;
    for (let dr = 0; dr < boxRows; dr++) {
      for (let dc = 0; dc < boxCols; dc++) {
        const idx = (br + dr) * size + (bc + dc);
        const v = board[idx];
        if (v === 0) continue;
        const arr = seen.get(v) ?? [];
        arr.push(idx);
        seen.set(v, arr);
      }
    }
    seen.forEach((indices) => {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i));
    });
  }

  return conflicts;
}

/**
 * Get peer cell indices (same row, column, or box) for a given cell index.
 */
export function getCellPeers(index: number, size: SudokuSize): Set<number> {
  const { boxRows, boxCols } = SUDOKU_SIZE_META[size];
  const r = Math.floor(index / size);
  const c = index % size;
  const peers = new Set<number>();

  for (let i = 0; i < size; i++) {
    peers.add(r * size + i);
    peers.add(i * size + c);
  }

  const br = Math.floor(r / boxRows) * boxRows;
  const bc = Math.floor(c / boxCols) * boxCols;
  for (let dr = 0; dr < boxRows; dr++) {
    for (let dc = 0; dc < boxCols; dc++) {
      peers.add((br + dr) * size + (bc + dc));
    }
  }
  peers.delete(index);
  return peers;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function drawGridSvg(
  grid: readonly number[],
  given: readonly number[],
  size: SudokuSize,
  x: number,
  y: number,
  gridPx: number,
  showSolutionStyle: boolean
): string {
  const { boxRows, boxCols } = SUDOKU_SIZE_META[size];
  const cell = gridPx / size;
  const parts: string[] = [];

  parts.push(
    `<rect x="${x}" y="${y}" width="${gridPx}" height="${gridPx}" fill="#ffffff" stroke="#111827" stroke-width="3" />`
  );

  // Subtle shading for given clues on answer sheet
  if (showSolutionStyle) {
    for (let i = 0; i < grid.length; i++) {
      if (given[i] !== 0) {
        const r = Math.floor(i / size);
        const c = i % size;
        parts.push(
          `<rect x="${x + c * cell}" y="${y + r * cell}" width="${cell}" height="${cell}" fill="#f3f4f6" />`
        );
      }
    }
  }

  // Inner grid lines
  for (let i = 1; i < size; i++) {
    const isMajorCol = i % boxCols === 0;
    const isMajorRow = i % boxRows === 0;
    const vx = x + i * cell;
    const hy = y + i * cell;

    parts.push(
      `<line x1="${vx}" y1="${y}" x2="${vx}" y2="${y + gridPx}" stroke="${isMajorCol ? '#111827' : '#cbd5e1'}" stroke-width="${isMajorCol ? 2.4 : 1}" />`
    );
    parts.push(
      `<line x1="${x}" y1="${hy}" x2="${x + gridPx}" y2="${hy}" stroke="${isMajorRow ? '#111827' : '#cbd5e1'}" stroke-width="${isMajorRow ? 2.4 : 1}" />`
    );
  }

  // Re-stroke outer border crisp
  parts.push(
    `<rect x="${x}" y="${y}" width="${gridPx}" height="${gridPx}" fill="none" stroke="#111827" stroke-width="3" />`
  );

  // Digits
  const fontSize = Math.round(cell * 0.56);
  for (let i = 0; i < grid.length; i++) {
    const v = grid[i];
    if (v === 0) continue;
    const r = Math.floor(i / size);
    const c = i % size;
    const cx = x + c * cell + cell / 2;
    const cy = y + r * cell + cell / 2 + fontSize * 0.35;
    const isGiven = given[i] !== 0;
    const fill = showSolutionStyle && !isGiven ? '#1d4ed8' : '#111827';
    const weight = isGiven ? '700' : '600';
    parts.push(
      `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="${weight}" fill="${fill}">${v}</text>`
    );
  }

  return parts.join('\n');
}

/**
 * Render an A4-proportioned printable SVG sheet (1-up or 4-up, with optional Page 2 Answer Key).
 * Pure local string generation with zero external requests.
 */
export function renderPrintableSudokuSvg(
  puzzles: readonly SudokuPuzzle[],
  layout: PrintLayout,
  includeAnswers: boolean,
  labels: PrintableLabels
): string {
  const pageW = 794;
  const pageH = 1123;
  const totalH = includeAnswers ? pageH * 2 : pageH;
  const activePuzzles = layout === '4-up' ? puzzles.slice(0, 4) : puzzles.slice(0, 1);
  const parts: string[] = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pageW}" height="${totalH}" viewBox="0 0 ${pageW} ${totalH}">`
  );
  parts.push(`<rect x="0" y="0" width="${pageW}" height="${totalH}" fill="#ffffff" />`);

  const renderPage = (offsetY: number, isAnswerPage: boolean) => {
    const title = isAnswerPage ? labels.answerKeyTitle : labels.sheetTitle;
    const first = activePuzzles[0];
    const subtitle = `${first.size}×${first.size} · ${labels.difficultyLabel}`;

    parts.push(
      `<text x="${pageW / 2}" y="${offsetY + 66}" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="26" font-weight="700" fill="#0f172a">${escapeXml(title)}</text>`
    );
    parts.push(
      `<text x="${pageW / 2}" y="${offsetY + 96}" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="14" font-weight="500" fill="#475569">${escapeXml(subtitle)}</text>`
    );

    if (layout === '1-up') {
      const p = activePuzzles[0];
      const gridPx = 612;
      const gx = (pageW - gridPx) / 2;
      const gy = offsetY + 150;
      parts.push(
        `<text x="${gx}" y="${gy - 14}" text-anchor="start" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#334155">${escapeXml(`${labels.puzzlePrefix} #1`)}</text>`
      );
      parts.push(
        `<text x="${gx + gridPx}" y="${gy - 14}" text-anchor="end" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="#64748b">${escapeXml(`${labels.cluesLabel}: ${p.cluesCount}/${p.size * p.size}`)}</text>`
      );
      parts.push(
        drawGridSvg(
          isAnswerPage ? p.solution : p.puzzle,
          p.puzzle,
          p.size,
          gx,
          gy,
          gridPx,
          isAnswerPage
        )
      );
    } else {
      const gridPx = 312;
      const gapX = 54;
      const gapY = 76;
      const startX = (pageW - (gridPx * 2 + gapX)) / 2;
      const startY = offsetY + 148;

      activePuzzles.forEach((p, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const gx = startX + col * (gridPx + gapX);
        const gy = startY + row * (gridPx + gapY);

        parts.push(
          `<text x="${gx}" y="${gy - 10}" text-anchor="start" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" fill="#334155">${escapeXml(`${labels.puzzlePrefix} #${idx + 1}`)}</text>`
        );
        parts.push(
          `<text x="${gx + gridPx}" y="${gy - 10}" text-anchor="end" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="11" font-weight="500" fill="#64748b">${escapeXml(`${labels.cluesLabel}: ${p.cluesCount}`)}</text>`
        );
        parts.push(
          drawGridSvg(
            isAnswerPage ? p.solution : p.puzzle,
            p.puzzle,
            p.size,
            gx,
            gy,
            gridPx,
            isAnswerPage
          )
        );
      });
    }

    parts.push(
      `<text x="${pageW / 2}" y="${offsetY + pageH - 36}" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="11" fill="#94a3b8">${escapeXml(labels.footerText)}</text>`
    );
  };

  renderPage(0, false);
  if (includeAnswers) {
    parts.push(
      `<line x1="24" y1="${pageH}" x2="${pageW - 24}" y2="${pageH}" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="8 6" />`
    );
    renderPage(pageH, true);
  }

  parts.push('</svg>');
  return parts.join('\n');
}

function drawGridCanvas(
  ctx: CanvasRenderingContext2D,
  grid: readonly number[],
  given: readonly number[],
  size: SudokuSize,
  x: number,
  y: number,
  gridPx: number,
  showSolutionStyle: boolean
): void {
  const { boxRows, boxCols } = SUDOKU_SIZE_META[size];
  const cell = gridPx / size;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, gridPx, gridPx);

  if (showSolutionStyle) {
    ctx.fillStyle = '#f3f4f6';
    for (let i = 0; i < grid.length; i++) {
      if (given[i] !== 0) {
        const r = Math.floor(i / size);
        const c = i % size;
        ctx.fillRect(x + c * cell, y + r * cell, cell, cell);
      }
    }
  }

  // Thin lines first, then thick box lines
  for (let pass = 0; pass < 2; pass++) {
    const drawMajor = pass === 1;
    ctx.strokeStyle = drawMajor ? '#111827' : '#cbd5e1';
    ctx.lineWidth = drawMajor ? 3.5 : 1.4;
    ctx.beginPath();
    for (let i = 1; i < size; i++) {
      const isMajorCol = i % boxCols === 0;
      if (isMajorCol === drawMajor) {
        const vx = x + i * cell;
        ctx.moveTo(vx, y);
        ctx.lineTo(vx, y + gridPx);
      }
      const isMajorRow = i % boxRows === 0;
      if (isMajorRow === drawMajor) {
        const hy = y + i * cell;
        ctx.moveTo(x, hy);
        ctx.lineTo(x + gridPx, hy);
      }
    }
    ctx.stroke();
  }

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4.5;
  ctx.strokeRect(x, y, gridPx, gridPx);

  const fontSize = Math.round(cell * 0.56);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < grid.length; i++) {
    const v = grid[i];
    if (v === 0) continue;
    const r = Math.floor(i / size);
    const c = i % size;
    const isGiven = given[i] !== 0;
    ctx.fillStyle = showSolutionStyle && !isGiven ? '#1d4ed8' : '#111827';
    ctx.font = `${isGiven ? 700 : 600} ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
    ctx.fillText(String(v), x + c * cell + cell / 2, y + r * cell + cell / 2 + 1);
  }
}

/**
 * Render a crisp 150-DPI A4 PNG data URL directly on an offscreen HTMLCanvasElement.
 * Zero network calls, instant browser-local download.
 */
export function renderPrintableSudokuPngDataUrl(
  puzzles: readonly SudokuPuzzle[],
  layout: PrintLayout,
  includeAnswers: boolean,
  labels: PrintableLabels
): string | null {
  if (typeof document === 'undefined') return null;

  const pageW = 1240;
  const pageH = 1754;
  const totalH = includeAnswers ? pageH * 2 : pageH;
  const activePuzzles = layout === '4-up' ? puzzles.slice(0, 4) : puzzles.slice(0, 1);

  const canvas = document.createElement('canvas');
  canvas.width = pageW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, pageW, totalH);

  const renderPage = (offsetY: number, isAnswerPage: boolean) => {
    const title = isAnswerPage ? labels.answerKeyTitle : labels.sheetTitle;
    const first = activePuzzles[0];
    const subtitle = `${first.size}×${first.size} · ${labels.difficultyLabel}`;

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 40px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(title, pageW / 2, offsetY + 104);

    ctx.fillStyle = '#475569';
    ctx.font = '500 22px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, pageW / 2, offsetY + 148);

    if (layout === '1-up') {
      const p = activePuzzles[0];
      const gridPx = 954;
      const gx = (pageW - gridPx) / 2;
      const gy = offsetY + 236;

      ctx.font = '600 20px ui-sans-serif, system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'left';
      ctx.fillText(`${labels.puzzlePrefix} #1`, gx, gy - 20);

      ctx.font = '500 20px ui-sans-serif, system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.fillText(`${labels.cluesLabel}: ${p.cluesCount}/${p.size * p.size}`, gx + gridPx, gy - 20);

      drawGridCanvas(
        ctx,
        isAnswerPage ? p.solution : p.puzzle,
        p.puzzle,
        p.size,
        gx,
        gy,
        gridPx,
        isAnswerPage
      );
    } else {
      const gridPx = 486;
      const gapX = 84;
      const gapY = 120;
      const startX = (pageW - (gridPx * 2 + gapX)) / 2;
      const startY = offsetY + 230;

      activePuzzles.forEach((p, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const gx = startX + col * (gridPx + gapX);
        const gy = startY + row * (gridPx + gapY);

        ctx.font = '600 19px ui-sans-serif, system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#334155';
        ctx.textAlign = 'left';
        ctx.fillText(`${labels.puzzlePrefix} #${idx + 1}`, gx, gy - 16);

        ctx.font = '500 18px ui-sans-serif, system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'right';
        ctx.fillText(`${labels.cluesLabel}: ${p.cluesCount}`, gx + gridPx, gy - 16);

        drawGridCanvas(
          ctx,
          isAnswerPage ? p.solution : p.puzzle,
          p.puzzle,
          p.size,
          gx,
          gy,
          gridPx,
          isAnswerPage
        );
      });
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 17px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(labels.footerText, pageW / 2, offsetY + pageH - 54);
  };

  renderPage(0, false);
  if (includeAnswers) {
    ctx.save();
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, pageH);
    ctx.lineTo(pageW - 36, pageH);
    ctx.stroke();
    ctx.restore();
    renderPage(pageH, true);
  }

  return canvas.toDataURL('image/png');
}
