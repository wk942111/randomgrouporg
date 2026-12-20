import { createPrivateHash } from '@/utils/privateHash';
import { csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';

export type AxisMode = 'single' | 'perQuarter';
export type QuarterKey = 'q1' | 'q2' | 'q3' | 'q4';

export const QUARTER_KEYS: readonly QuarterKey[] = ['q1', 'q2', 'q3', 'q4'] as const;
export const DIGITS: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const GRID_SIZE = 10;
export const TOTAL_SQUARES = 100;

export interface AxisSet {
  top: number[];
  left: number[];
}

export type QuarterAxes = Record<QuarterKey, AxisSet>;

export interface QuarterScore {
  home: string;
  away: string;
}

export type QuarterScores = Record<QuarterKey, QuarterScore>;

export interface SquaresBoardState {
  homeTeam: string;
  awayTeam: string;
  mode: AxisMode;
  numbersDrawn: boolean;
  singleAxis: AxisSet;
  quarterAxes: QuarterAxes;
  cells: string[];
  scores: QuarterScores;
}

export interface WinningCellInfo {
  quarter: QuarterKey;
  row: number;
  col: number;
  index: number;
  homeDigit: number;
  awayDigit: number;
  owner: string;
}

export interface SquaresCsvLabels {
  homeTeam: string;
  awayTeam: string;
  quarterLabel: string;
  quarterNames: Record<QuarterKey, string>;
  unassigned: string;
  scoreSummaryHeading: string;
  winnerColumn: string;
  scoreColumn: string;
  digitsColumn: string;
}

const HASH_PREFIX = '#squares=';
const MAX_PAYLOAD_LENGTH = 12000;

export const squaresShareHash = createPrivateHash(HASH_PREFIX, 'footballSquaresShare');

export function createOrderedAxis(): AxisSet {
  return { top: [...DIGITS], left: [...DIGITS] };
}

export function createOrderedQuarterAxes(): QuarterAxes {
  return {
    q1: createOrderedAxis(),
    q2: createOrderedAxis(),
    q3: createOrderedAxis(),
    q4: createOrderedAxis(),
  };
}

export function createEmptyScores(): QuarterScores {
  return {
    q1: { home: '', away: '' },
    q2: { home: '', away: '' },
    q3: { home: '', away: '' },
    q4: { home: '', away: '' },
  };
}

export function createInitialBoardState(homeTeam: string, awayTeam: string): SquaresBoardState {
  return {
    homeTeam,
    awayTeam,
    mode: 'single',
    numbersDrawn: false,
    singleAxis: createOrderedAxis(),
    quarterAxes: createOrderedQuarterAxes(),
    cells: Array.from({ length: TOTAL_SQUARES }, () => ''),
    scores: createEmptyScores(),
  };
}

/** 对单个 0–9 横纵轴组合执行密码学安全无偏 Fisher-Yates 洗牌 */
export function shuffleAxisSet(): AxisSet {
  return {
    top: shuffle(DIGITS),
    left: shuffle(DIGITS),
  };
}

/** 对 Q1–Q4 四个独立节次分别执行无偏洗牌 */
export function shuffleAllQuarterAxes(): QuarterAxes {
  return {
    q1: shuffleAxisSet(),
    q2: shuffleAxisSet(),
    q3: shuffleAxisSet(),
    q4: shuffleAxisSet(),
  };
}

/** 将参与者列表公平均分并密码学随机分布到 100 个方格中 */
export function autoFillCells(participants: readonly string[]): string[] {
  const cleaned = participants.map((name) => name.trim()).filter((name) => name.length > 0);
  if (cleaned.length === 0) {
    return Array.from({ length: TOTAL_SQUARES }, () => '');
  }

  const capped = cleaned.slice(0, TOTAL_SQUARES);
  const baseCount = Math.floor(TOTAL_SQUARES / capped.length);
  const remainder = TOTAL_SQUARES % capped.length;
  const shuffledOrder = shuffle(capped);

  const pool: string[] = [];
  shuffledOrder.forEach((name, idx) => {
    const slots = baseCount + (idx < remainder ? 1 : 0);
    for (let i = 0; i < slots; i++) {
      pool.push(name);
    }
  });

  return shuffle(pool);
}

/** 解析非负整数得分并取末尾个位数字（0–9） */
export function parseScoreLastDigit(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d{1,3}$/.test(trimmed)) return null;
  return Number(trimmed) % 10;
}

/** 获取指定节次当前生效的横纵轴坐标 */
export function getActiveAxis(state: SquaresBoardState, quarter: QuarterKey): AxisSet {
  return state.mode === 'single' ? state.singleAxis : state.quarterAxes[quarter];
}

/** 根据已输入的各节比分计算全部中奖幸运格 */
export function findQuarterWinners(state: SquaresBoardState): WinningCellInfo[] {
  if (!state.numbersDrawn) return [];

  const winners: WinningCellInfo[] = [];
  for (const quarter of QUARTER_KEYS) {
    const homeDigit = parseScoreLastDigit(state.scores[quarter].home);
    const awayDigit = parseScoreLastDigit(state.scores[quarter].away);
    if (homeDigit === null || awayDigit === null) continue;

    const axis = getActiveAxis(state, quarter);
    const col = axis.top.indexOf(homeDigit);
    const row = axis.left.indexOf(awayDigit);
    if (col === -1 || row === -1) continue;

    const index = row * GRID_SIZE + col;
    winners.push({
      quarter,
      row,
      col,
      index,
      homeDigit,
      awayDigit,
      owner: state.cells[index] ?? '',
    });
  }
  return winners;
}

/** 构造可供电子表格软件直接打开的 UTF-8 CSV 内容 */
export function buildSquaresCsv(
  state: SquaresBoardState,
  activeQuarter: QuarterKey,
  labels: SquaresCsvLabels
): string {
  const lines: string[] = [];
  const axis = getActiveAxis(state, activeQuarter);
  const topHeaders = state.numbersDrawn
    ? axis.top.map((digit) => String(digit))
    : Array.from({ length: GRID_SIZE }, () => '?');
  const leftHeaders = state.numbersDrawn
    ? axis.left.map((digit) => String(digit))
    : Array.from({ length: GRID_SIZE }, () => '?');

  const cornerLabel =
    state.mode === 'single'
      ? `${labels.awayTeam} \\ ${labels.homeTeam}`
      : `${labels.awayTeam} \\ ${labels.homeTeam} (${labels.quarterNames[activeQuarter]})`;

  lines.push([cornerLabel, ...topHeaders].map(csvCell).join(','));

  for (let row = 0; row < GRID_SIZE; row++) {
    const rowCells: string[] = [leftHeaders[row]];
    for (let col = 0; col < GRID_SIZE; col++) {
      const value = state.cells[row * GRID_SIZE + col]?.trim() ?? '';
      rowCells.push(value || labels.unassigned);
    }
    lines.push(rowCells.map(csvCell).join(','));
  }

  if (state.mode === 'perQuarter' && state.numbersDrawn) {
    lines.push('');
    lines.push([labels.quarterLabel, labels.homeTeam, labels.awayTeam].map(csvCell).join(','));
    for (const quarter of QUARTER_KEYS) {
      const qAxis = state.quarterAxes[quarter];
      lines.push(
        [
          labels.quarterNames[quarter],
          qAxis.top.join(' '),
          qAxis.left.join(' '),
        ]
          .map(csvCell)
          .join(',')
      );
    }
  }

  const winners = findQuarterWinners(state);
  if (winners.length > 0) {
    lines.push('');
    lines.push(
      [labels.scoreSummaryHeading, labels.scoreColumn, labels.digitsColumn, labels.winnerColumn]
        .map(csvCell)
        .join(',')
    );
    for (const item of winners) {
      const score = state.scores[item.quarter];
      lines.push(
        [
          labels.quarterNames[item.quarter],
          `${score.home}-${score.away}`,
          `${item.homeDigit} / ${item.awayDigit}`,
          item.owner.trim() || labels.unassigned,
        ]
          .map(csvCell)
          .join(',')
      );
    }
  }

  return lines.join('\n');
}

interface SerializedBoardPayload {
  v: 1;
  h: string;
  a: string;
  m: 0 | 1;
  d: 0 | 1;
  st: number[];
  sl: number[];
  qt?: number[][];
  ql?: number[][];
  c: string[];
  s: [string, string][];
}

function isDigitPermutation(value: unknown): value is number[] {
  if (!Array.isArray(value) || value.length !== GRID_SIZE) return false;
  const seen = new Set<number>();
  for (const item of value) {
    if (typeof item !== 'number' || !Number.isInteger(item) || item < 0 || item > 9) {
      return false;
    }
    seen.add(item);
  }
  return seen.size === GRID_SIZE;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

function sanitizeScore(value: unknown): string {
  if (typeof value !== 'string') return '';
  const digits = value.replace(/\D/g, '').slice(0, 3);
  return digits;
}

/** 将当前方格状态编码为私密 URL Hash 载荷 */
export function encodeSquaresShareToken(state: SquaresBoardState): string | null {
  const payload: SerializedBoardPayload = {
    v: 1,
    h: state.homeTeam.trim().slice(0, 40),
    a: state.awayTeam.trim().slice(0, 40),
    m: state.mode === 'perQuarter' ? 1 : 0,
    d: state.numbersDrawn ? 1 : 0,
    st: state.singleAxis.top,
    sl: state.singleAxis.left,
    c: state.cells.slice(0, TOTAL_SQUARES).map((cell) => cell.trim().slice(0, 32)),
    s: QUARTER_KEYS.map((q) => [
      sanitizeScore(state.scores[q].home),
      sanitizeScore(state.scores[q].away),
    ]),
  };

  if (state.mode === 'perQuarter') {
    payload.qt = QUARTER_KEYS.map((q) => state.quarterAxes[q].top);
    payload.ql = QUARTER_KEYS.map((q) => state.quarterAxes[q].left);
  }

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  if (bytes.length > MAX_PAYLOAD_LENGTH) return null;

  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (encoded.length > MAX_PAYLOAD_LENGTH) return null;
  return `${encoded.length.toString(36)}.${encoded}`;
}

/** 解码私密 URL Hash 载荷并严格校验数据结构 */
export function decodeSquaresShareToken(token: string): SquaresBoardState | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;

  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as Partial<SerializedBoardPayload>;

    if (parsed.v !== 1) return null;
    if (!isDigitPermutation(parsed.st) || !isDigitPermutation(parsed.sl)) return null;
    if (!Array.isArray(parsed.c) || parsed.c.length !== TOTAL_SQUARES) return null;

    const quarterAxes = createOrderedQuarterAxes();
    if (
      Array.isArray(parsed.qt) &&
      Array.isArray(parsed.ql) &&
      parsed.qt.length === 4 &&
      parsed.ql.length === 4 &&
      parsed.qt.every(isDigitPermutation) &&
      parsed.ql.every(isDigitPermutation)
    ) {
      QUARTER_KEYS.forEach((q, idx) => {
        quarterAxes[q] = { top: [...parsed.qt![idx]], left: [...parsed.ql![idx]] };
      });
    }

    const scores = createEmptyScores();
    if (Array.isArray(parsed.s) && parsed.s.length === 4) {
      QUARTER_KEYS.forEach((q, idx) => {
        const pair = parsed.s![idx];
        if (Array.isArray(pair) && pair.length >= 2) {
          scores[q] = {
            home: sanitizeScore(pair[0]),
            away: sanitizeScore(pair[1]),
          };
        }
      });
    }

    return {
      homeTeam: sanitizeText(parsed.h, 40),
      awayTeam: sanitizeText(parsed.a, 40),
      mode: parsed.m === 1 ? 'perQuarter' : 'single',
      numbersDrawn: parsed.d === 1,
      singleAxis: { top: [...parsed.st], left: [...parsed.sl] },
      quarterAxes,
      cells: parsed.c.map((entry) => sanitizeText(entry, 32)),
      scores,
    };
  } catch {
    return null;
  }
}

/** 构造完整隐私分享链接（仅包含路径和 #squares= 片段） */
export function buildSquaresShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
