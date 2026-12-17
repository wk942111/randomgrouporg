import { randomInt } from '@/utils/random';

export type MazeAlgorithm = 'dfs' | 'prim' | 'kruskal' | 'wilson';

export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

export const MIN_MAZE_SIZE = 5;
export const MAX_MAZE_SIZE = 40;

export interface MazeData {
  rows: number;
  cols: number;
  algorithm: MazeAlgorithm;
  seed: string;
  cells: Uint8Array;
  start: number;
  end: number;
  solutionPath: number[];
  deadEnds: number;
  deadEndRatio: number;
}

export interface MazeExportOptions {
  showSolution?: boolean;
  cellSize?: number;
  padding?: number;
}

interface DirectionMeta {
  readonly bit: number;
  readonly opp: number;
  readonly dr: number;
  readonly dc: number;
}

const DIRS: readonly DirectionMeta[] = [
  { bit: DIR_N, opp: DIR_S, dr: -1, dc: 0 },
  { bit: DIR_E, opp: DIR_W, dr: 0, dc: 1 },
  { bit: DIR_S, opp: DIR_N, dr: 1, dc: 0 },
  { bit: DIR_W, opp: DIR_E, dr: 0, dc: -1 },
];

const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Generates an 8-character cryptographic seed using @/utils/random (Web Crypto). */
export function createRandomSeed(): string {
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += SEED_ALPHABET[randomInt(SEED_ALPHABET.length)];
  }
  return out;
}

/** Normalizes user-entered seed strings to a safe deterministic key. */
export function normalizeSeed(raw: string): string {
  return raw.trim().slice(0, 32);
}

/** Clamps grid dimensions to [5, 40]. */
export function clampMazeSize(value: number): number {
  if (!Number.isFinite(value)) return 15;
  return Math.max(MIN_MAZE_SIZE, Math.min(MAX_MAZE_SIZE, Math.round(value)));
}

/**
 * Deterministic 32-bit PRNG (FNV-1a seed hash + Mulberry32 + rejection sampling)
 * so any seed string reproduces the exact same perfect maze across browsers.
 */
function createSeededNextInt(seed: string): (max: number) => number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  let state = (hash >>> 0) || 0x9e3779b9;

  const nextUint32 = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };

  return (max: number): number => {
    if (max <= 1) return 0;
    const range = 0x100000000;
    const limit = range - (range % max);
    let value = nextUint32();
    while (value >= limit) {
      value = nextUint32();
    }
    return value % max;
  };
}

function carvePassage(cells: Uint8Array, u: number, v: number, bit: number, opp: number): void {
  cells[u] |= bit;
  cells[v] |= opp;
}

/** Iterative Recursive Backtracker (Depth-First Search) */
function carveDfs(
  cells: Uint8Array,
  cols: number,
  rows: number,
  nextInt: (max: number) => number
): void {
  const total = cols * rows;
  const visited = new Uint8Array(total);
  const stack: number[] = [];
  const startCell = nextInt(total);
  visited[startCell] = 1;
  stack.push(startCell);

  while (stack.length > 0) {
    const curr = stack[stack.length - 1];
    const r = Math.floor(curr / cols);
    const c = curr % cols;
    const candidates: Array<{ next: number; bit: number; opp: number }> = [];

    for (let i = 0; i < DIRS.length; i++) {
      const d = DIRS[i];
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const nextIdx = nr * cols + nc;
        if (visited[nextIdx] === 0) {
          candidates.push({ next: nextIdx, bit: d.bit, opp: d.opp });
        }
      }
    }

    if (candidates.length === 0) {
      stack.pop();
    } else {
      const pick = candidates[nextInt(candidates.length)];
      carvePassage(cells, curr, pick.next, pick.bit, pick.opp);
      visited[pick.next] = 1;
      stack.push(pick.next);
    }
  }
}

/** Randomized Prim's Minimum Spanning Tree Algorithm */
function carvePrim(
  cells: Uint8Array,
  cols: number,
  rows: number,
  nextInt: (max: number) => number
): void {
  const total = cols * rows;
  const inMaze = new Uint8Array(total);
  const frontier: Array<{ from: number; to: number; bit: number; opp: number }> = [];

  const addFrontier = (idx: number): void => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    for (let i = 0; i < DIRS.length; i++) {
      const d = DIRS[i];
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const nextIdx = nr * cols + nc;
        if (inMaze[nextIdx] === 0) {
          frontier.push({ from: idx, to: nextIdx, bit: d.bit, opp: d.opp });
        }
      }
    }
  };

  const seedCell = nextInt(total);
  inMaze[seedCell] = 1;
  addFrontier(seedCell);

  while (frontier.length > 0) {
    const pickIdx = nextInt(frontier.length);
    const edge = frontier[pickIdx];
    const last = frontier.pop();
    if (last && pickIdx < frontier.length) {
      frontier[pickIdx] = last;
    }

    if (inMaze[edge.to] === 1) continue;
    inMaze[edge.to] = 1;
    carvePassage(cells, edge.from, edge.to, edge.bit, edge.opp);
    addFrontier(edge.to);
  }
}

/** Randomized Kruskal's Algorithm with Disjoint-Set Union (Path Compression + Union by Rank) */
function carveKruskal(
  cells: Uint8Array,
  cols: number,
  rows: number,
  nextInt: (max: number) => number
): void {
  const total = cols * rows;
  const parent = new Int32Array(total);
  const rank = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    parent[i] = i;
  }

  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== root) {
      root = parent[root];
    }
    let curr = x;
    while (parent[curr] !== root) {
      const next = parent[curr];
      parent[curr] = root;
      curr = next;
    }
    return root;
  };

  const edges: Array<{ u: number; v: number; bit: number; opp: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (c + 1 < cols) {
        edges.push({ u: idx, v: idx + 1, bit: DIR_E, opp: DIR_W });
      }
      if (r + 1 < rows) {
        edges.push({ u: idx, v: idx + cols, bit: DIR_S, opp: DIR_N });
      }
    }
  }

  for (let i = edges.length - 1; i > 0; i--) {
    const j = nextInt(i + 1);
    const tmp = edges[i];
    edges[i] = edges[j];
    edges[j] = tmp;
  }

  let merged = 0;
  for (let i = 0; i < edges.length && merged < total - 1; i++) {
    const edge = edges[i];
    const ru = find(edge.u);
    const rv = find(edge.v);
    if (ru !== rv) {
      if (rank[ru] < rank[rv]) {
        parent[ru] = rv;
      } else if (rank[ru] > rank[rv]) {
        parent[rv] = ru;
      } else {
        parent[rv] = ru;
        rank[ru]++;
      }
      carvePassage(cells, edge.u, edge.v, edge.bit, edge.opp);
      merged++;
    }
  }
}

/** Wilson's Loop-Erased Random Walk Algorithm (Uniform Spanning Tree) */
function carveWilson(
  cells: Uint8Array,
  cols: number,
  rows: number,
  nextInt: (max: number) => number
): void {
  const total = cols * rows;
  const inTree = new Uint8Array(total);
  const nextDir = new Int8Array(total);
  const root = nextInt(total);
  inTree[root] = 1;

  let remaining = total - 1;
  let scan = 0;

  while (remaining > 0) {
    while (scan < total && inTree[scan] === 1) {
      scan++;
    }
    if (scan >= total) break;

    let curr = scan;
    while (inTree[curr] === 0) {
      const r = Math.floor(curr / cols);
      const c = curr % cols;
      const validDirs: number[] = [];
      for (let dIdx = 0; dIdx < DIRS.length; dIdx++) {
        const d = DIRS[dIdx];
        const nr = r + d.dr;
        const nc = c + d.dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          validDirs.push(dIdx);
        }
      }
      const chosenDir = validDirs[nextInt(validDirs.length)];
      nextDir[curr] = chosenDir;
      const step = DIRS[chosenDir];
      curr = curr + step.dr * cols + step.dc;
    }

    curr = scan;
    while (inTree[curr] === 0) {
      inTree[curr] = 1;
      remaining--;
      const d = DIRS[nextDir[curr]];
      const nextIdx = curr + d.dr * cols + d.dc;
      carvePassage(cells, curr, nextIdx, d.bit, d.opp);
      curr = nextIdx;
    }
  }
}

/** Breadth-First Search shortest path from start to end (unique in a perfect maze). */
export function solveMazeBFS(
  cells: Uint8Array,
  cols: number,
  rows: number,
  start: number,
  end: number
): number[] {
  const total = cols * rows;
  const visited = new Uint8Array(total);
  const parent = new Int32Array(total);
  parent.fill(-1);
  const queue = new Int32Array(total);

  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  visited[start] = 1;

  while (head < tail) {
    const u = queue[head++];
    if (u === end) break;
    const mask = cells[u];

    if ((mask & DIR_N) !== 0) {
      const v = u - cols;
      if (visited[v] === 0) {
        visited[v] = 1;
        parent[v] = u;
        queue[tail++] = v;
      }
    }
    if ((mask & DIR_E) !== 0) {
      const v = u + 1;
      if (visited[v] === 0) {
        visited[v] = 1;
        parent[v] = u;
        queue[tail++] = v;
      }
    }
    if ((mask & DIR_S) !== 0) {
      const v = u + cols;
      if (visited[v] === 0) {
        visited[v] = 1;
        parent[v] = u;
        queue[tail++] = v;
      }
    }
    if ((mask & DIR_W) !== 0) {
      const v = u - 1;
      if (visited[v] === 0) {
        visited[v] = 1;
        parent[v] = u;
        queue[tail++] = v;
      }
    }
  }

  const path: number[] = [];
  let curr = end;
  while (curr !== -1) {
    path.push(curr);
    if (curr === start) break;
    curr = parent[curr];
  }
  path.reverse();
  return path[0] === start ? path : [start];
}

function countDeadEnds(cells: Uint8Array): number {
  let count = 0;
  for (let i = 0; i < cells.length; i++) {
    const m = cells[i];
    if (m === DIR_N || m === DIR_E || m === DIR_S || m === DIR_W) {
      count++;
    }
  }
  return count;
}

/** Generates a perfect spanning-tree maze with guaranteed unique start-to-end path. */
export function generateMaze(
  rawCols: number,
  rawRows: number,
  algorithm: MazeAlgorithm,
  rawSeed?: string
): MazeData {
  const cols = clampMazeSize(rawCols);
  const rows = clampMazeSize(rawRows);
  const normalized = normalizeSeed(rawSeed ?? '');
  const seed = normalized.length > 0 ? normalized : createRandomSeed();
  const nextInt = createSeededNextInt(`${algorithm}:${cols}x${rows}:${seed}`);
  const cells = new Uint8Array(cols * rows);

  switch (algorithm) {
    case 'dfs':
      carveDfs(cells, cols, rows, nextInt);
      break;
    case 'prim':
      carvePrim(cells, cols, rows, nextInt);
      break;
    case 'kruskal':
      carveKruskal(cells, cols, rows, nextInt);
      break;
    case 'wilson':
      carveWilson(cells, cols, rows, nextInt);
      break;
  }

  const start = 0;
  const end = cols * rows - 1;
  const solutionPath = solveMazeBFS(cells, cols, rows, start, end);
  const deadEnds = countDeadEnds(cells);
  const deadEndRatio = Math.round((deadEnds / (cols * rows)) * 1000) / 10;

  return {
    rows,
    cols,
    algorithm,
    seed,
    cells,
    start,
    end,
    solutionPath,
    deadEnds,
    deadEndRatio,
  };
}

/** Builds a compact SVG path string for all outer and internal walls (with start/exit openings). */
export function buildWallPathData(maze: MazeData, cellSize: number, padding: number): string {
  const { cols, rows, cells } = maze;
  const segs: string[] = [];

  // Top outer wall (leave cell 0 open as entrance)
  if (cols > 1) {
    segs.push(`M${padding + cellSize},${padding}H${padding + cols * cellSize}`);
  }
  // Bottom outer wall (leave last cell open as exit)
  if (cols > 1) {
    const bottomY = padding + rows * cellSize;
    segs.push(`M${padding},${bottomY}H${padding + (cols - 1) * cellSize}`);
  }
  // Left & Right outer walls
  const rightX = padding + cols * cellSize;
  const bottomY = padding + rows * cellSize;
  segs.push(`M${padding},${padding}V${bottomY}`);
  segs.push(`M${rightX},${padding}V${bottomY}`);

  // Internal horizontal walls (merged runs for crisp compact SVG)
  for (let r = 0; r < rows - 1; r++) {
    const y = padding + (r + 1) * cellSize;
    let c = 0;
    while (c < cols) {
      if ((cells[r * cols + c] & DIR_S) === 0) {
        const startC = c;
        while (c < cols && (cells[r * cols + c] & DIR_S) === 0) {
          c++;
        }
        segs.push(`M${padding + startC * cellSize},${y}H${padding + c * cellSize}`);
      } else {
        c++;
      }
    }
  }

  // Internal vertical walls (merged runs)
  for (let c = 0; c < cols - 1; c++) {
    const x = padding + (c + 1) * cellSize;
    let r = 0;
    while (r < rows) {
      if ((cells[r * cols + c] & DIR_E) === 0) {
        const startR = r;
        while (r < rows && (cells[r * cols + c] & DIR_E) === 0) {
          r++;
        }
        segs.push(`M${x},${padding + startR * cellSize}V${padding + r * cellSize}`);
      } else {
        r++;
      }
    }
  }

  return segs.join('');
}

/** Converts an ordered array of cell indices into SVG polyline points string. */
export function buildPolylinePoints(
  indices: readonly number[],
  cols: number,
  cellSize: number,
  padding: number
): string {
  const half = cellSize / 2;
  return indices
    .map((idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      return `${padding + c * cellSize + half},${padding + r * cellSize + half}`;
    })
    .join(' ');
}

/** Builds a clean standalone SVG document for download. */
export function buildMazeSvgString(maze: MazeData, options: MazeExportOptions = {}): string {
  const cellSize = options.cellSize ?? 24;
  const padding = options.padding ?? 16;
  const showSolution = options.showSolution ?? false;
  const width = maze.cols * cellSize + padding * 2;
  const height = maze.rows * cellSize + padding * 2;
  const wallStroke = Math.max(2, Math.round(cellSize * 0.11 * 10) / 10);
  const wallPath = buildWallPathData(maze, cellSize, padding);

  const startX = padding + cellSize * 0.5;
  const startY = padding + cellSize * 0.5;
  const endX = padding + (maze.cols - 0.5) * cellSize;
  const endY = padding + (maze.rows - 0.5) * cellSize;
  const markerR = Math.max(4, cellSize * 0.28);

  const solutionMarkup = showSolution
    ? `<polyline points="${buildPolylinePoints(
        maze.solutionPath,
        maze.cols,
        cellSize,
        padding
      )}" fill="none" stroke="#ef4444" stroke-width="${Math.max(
        2,
        cellSize * 0.22
      )}" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />`
    : '';

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
    `<rect width="${width}" height="${height}" fill="#ffffff" />`,
    solutionMarkup,
    `<circle cx="${startX}" cy="${startY}" r="${markerR}" fill="#10b981" />`,
    `<circle cx="${endX}" cy="${endY}" r="${markerR}" fill="#f59e0b" />`,
    `<path d="${wallPath}" fill="none" stroke="#0f172a" stroke-width="${wallStroke}" stroke-linecap="square" stroke-linejoin="miter" />`,
    `</svg>`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Draws a crisp high-DPI maze directly to an HTMLCanvasElement for PNG export. */
export function drawMazeToCanvas(
  canvas: HTMLCanvasElement,
  maze: MazeData,
  options: MazeExportOptions = {}
): void {
  const scale = 2;
  const cellSize = options.cellSize ?? 28;
  const padding = options.padding ?? 20;
  const showSolution = options.showSolution ?? false;
  const width = maze.cols * cellSize + padding * 2;
  const height = maze.rows * cellSize + padding * 2;

  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (showSolution && maze.solutionPath.length > 1) {
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.88)';
    ctx.lineWidth = Math.max(2.5, cellSize * 0.22);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    maze.solutionPath.forEach((idx, i) => {
      const r = Math.floor(idx / maze.cols);
      const c = idx % maze.cols;
      const x = padding + (c + 0.5) * cellSize;
      const y = padding + (r + 0.5) * cellSize;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // Start & end markers
  const markerR = Math.max(4, cellSize * 0.28);
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(padding + cellSize * 0.5, padding + cellSize * 0.5, markerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(
    padding + (maze.cols - 0.5) * cellSize,
    padding + (maze.rows - 0.5) * cellSize,
    markerR,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Walls
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(2, cellSize * 0.11);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();

  const rightX = padding + maze.cols * cellSize;
  const bottomY = padding + maze.rows * cellSize;

  // Outer borders with start/end openings
  if (maze.cols > 1) {
    ctx.moveTo(padding + cellSize, padding);
    ctx.lineTo(rightX, padding);
    ctx.moveTo(padding, bottomY);
    ctx.lineTo(padding + (maze.cols - 1) * cellSize, bottomY);
  }
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, bottomY);
  ctx.moveTo(rightX, padding);
  ctx.lineTo(rightX, bottomY);

  // Internal walls
  for (let r = 0; r < maze.rows; r++) {
    for (let c = 0; c < maze.cols; c++) {
      const idx = r * maze.cols + c;
      const mask = maze.cells[idx];
      const x = padding + c * cellSize;
      const y = padding + r * cellSize;

      if (r < maze.rows - 1 && (mask & DIR_S) === 0) {
        ctx.moveTo(x, y + cellSize);
        ctx.lineTo(x + cellSize, y + cellSize);
      }
      if (c < maze.cols - 1 && (mask & DIR_E) === 0) {
        ctx.moveTo(x + cellSize, y);
        ctx.lineTo(x + cellSize, y + cellSize);
      }
    }
  }
  ctx.stroke();
}
