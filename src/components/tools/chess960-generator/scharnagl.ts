/**
 * FIDE official Reinhard Scharnagl Chess960 (Fischer Random Chess)
 * bijective numbering (SP #0 – SP #959), X-FEN & Shredder-FEN generator,
 * and position validator.
 */

export type PieceCode = 'K' | 'Q' | 'R' | 'B' | 'N';

export const CHESS960_TOTAL = 960;
export const STANDARD_CHESS_SP = 518;
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export type ChessFile = (typeof FILES)[number];

/**
 * Canonical Scharnagl 5-square knight placement table C(5, 2) = 10.
 * Indices refer to the 5 remaining empty squares (0–4) after placing
 * the light-squared bishop, dark-squared bishop, and queen.
 */
const KNIGHT_TABLE: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
];

/** Standard Unicode chess glyphs for White (rank 1/2) and Black (rank 8/7) */
export const WHITE_PIECE_GLYPH: Record<PieceCode | 'P', string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
  P: '♙',
};

export const BLACK_PIECE_GLYPH: Record<PieceCode | 'P', string> = {
  K: '♚',
  Q: '♛',
  R: '♜',
  B: '♝',
  N: '♞',
  P: '♟',
};

export interface Chess960Position {
  /** Official Scharnagl starting position index (0–959) */
  id: number;
  /** White back-rank string (8 uppercase letters, e.g. RNBQKBNR) */
  backRank: string;
  /** Ordered White back-rank pieces from file a to file h */
  pieces: PieceCode[];
  /** Standard Chess960 X-FEN (uses KQkq for initial position) */
  xfen: string;
  /** Shredder-FEN (uses rook file letters for castling rights, e.g. HAha for #518) */
  shredderFen: string;
  /** Shredder castling rights string (kingside rook file + queenside rook file) */
  castlingShredder: string;
  kingFile: ChessFile;
  queensideRookFile: ChessFile;
  kingsideRookFile: ChessFile;
  lightBishopFile: ChessFile;
  darkBishopFile: ChessFile;
  queenFile: ChessFile;
  knightFiles: [ChessFile, ChessFile];
  /** True iff id === 518 (standard chess starting position RNBQKBNR) */
  isStandard: boolean;
}

/** Clamp any number into the valid Scharnagl SP range [0, 959] */
export function clampScharnaglId(value: number): number {
  if (!Number.isFinite(value)) return STANDARD_CHESS_SP;
  const int = Math.trunc(value);
  if (int < 0) return 0;
  if (int >= CHESS960_TOTAL) return CHESS960_TOTAL - 1;
  return int;
}

/**
 * Decode an official Scharnagl SP number (0–959) into White's 8-piece back rank.
 * Reference checkpoints:
 *   #0   -> BBQNNRKR
 *   #518 -> RNBQKBNR (classic standard chess)
 *   #959 -> RKRNNQBB
 */
export function decodeScharnagl(spNumber: number): PieceCode[] {
  if (!Number.isInteger(spNumber) || spNumber < 0 || spNumber >= CHESS960_TOTAL) {
    throw new RangeError(`Scharnagl SP number must be an integer in [0, 959], got ${spNumber}`);
  }

  const board: (PieceCode | null)[] = Array(8).fill(null);

  // 1. Light-squared bishop: files b(1), d(3), f(5), h(7)
  const bLight = spNumber % 4;
  let n = Math.floor(spNumber / 4);
  board[bLight * 2 + 1] = 'B';

  // 2. Dark-squared bishop: files a(0), c(2), e(4), g(6)
  const bDark = n % 4;
  n = Math.floor(n / 4);
  board[bDark * 2] = 'B';

  // 3. Queen on one of the 6 remaining empty squares
  const qIndex = n % 6;
  const knightCode = Math.floor(n / 6); // 0..9
  const emptyAfterBishops: number[] = [];
  for (let i = 0; i < 8; i++) {
    if (board[i] === null) emptyAfterBishops.push(i);
  }
  board[emptyAfterBishops[qIndex]] = 'Q';

  // 4. Two knights on 2 of the 5 remaining empty squares
  const emptyAfterQueen: number[] = [];
  for (let i = 0; i < 8; i++) {
    if (board[i] === null) emptyAfterQueen.push(i);
  }
  const [n1, n2] = KNIGHT_TABLE[knightCode];
  board[emptyAfterQueen[n1]] = 'N';
  board[emptyAfterQueen[n2]] = 'N';

  // 5. Remaining 3 empty squares uniquely take R, K, R (king strictly between rooks)
  const remaining: number[] = [];
  for (let i = 0; i < 8; i++) {
    if (board[i] === null) remaining.push(i);
  }
  board[remaining[0]] = 'R';
  board[remaining[1]] = 'K';
  board[remaining[2]] = 'R';

  return board as PieceCode[];
}

/**
 * Validate whether an 8-character string is a legal Chess960 back rank:
 * exact piece counts (1K, 1Q, 2R, 2B, 2N), opposite-colored bishops, and king between rooks.
 */
export function isValidChess960BackRank(raw: string): boolean {
  const rank = raw.trim().toUpperCase();
  if (rank.length !== 8) return false;

  const counts: Record<string, number> = { K: 0, Q: 0, R: 0, B: 0, N: 0 };
  const bishopIndices: number[] = [];
  const rookIndices: number[] = [];
  let kingIndex = -1;

  for (let i = 0; i < 8; i++) {
    const ch = rank[i];
    if (!(ch in counts)) return false;
    counts[ch]++;
    if (ch === 'B') bishopIndices.push(i);
    if (ch === 'R') rookIndices.push(i);
    if (ch === 'K') kingIndex = i;
  }

  if (counts.K !== 1 || counts.Q !== 1 || counts.R !== 2 || counts.B !== 2 || counts.N !== 2) {
    return false;
  }
  // Opposite-colored bishops: one even index (dark square) and one odd index (light square)
  if ((bishopIndices[0] % 2) === (bishopIndices[1] % 2)) return false;
  // King must be strictly between the two rooks
  if (!(rookIndices[0] < kingIndex && kingIndex < rookIndices[1])) return false;

  return true;
}

/**
 * Encode a valid 8-letter Chess960 back rank back into its official Scharnagl SP number (0–959).
 * Returns null if the back rank violates Chess960 rules.
 */
export function encodeScharnagl(raw: string): number | null {
  const rank = raw.trim().toUpperCase();
  if (!isValidChess960BackRank(rank)) return null;

  let bLight = -1;
  let bDark = -1;
  for (let i = 0; i < 8; i++) {
    if (rank[i] === 'B') {
      if (i % 2 === 1) bLight = (i - 1) / 2;
      else bDark = i / 2;
    }
  }

  const withoutBishops: string[] = [];
  for (let i = 0; i < 8; i++) {
    if (rank[i] !== 'B') withoutBishops.push(rank[i]);
  }
  const qIndex = withoutBishops.indexOf('Q');

  const withoutBishopsAndQueen = withoutBishops.filter((ch) => ch !== 'Q');
  const knightPositions: number[] = [];
  for (let i = 0; i < withoutBishopsAndQueen.length; i++) {
    if (withoutBishopsAndQueen[i] === 'N') knightPositions.push(i);
  }
  const knightCode = KNIGHT_TABLE.findIndex(
    ([a, b]) => a === knightPositions[0] && b === knightPositions[1]
  );

  if (bLight < 0 || bDark < 0 || qIndex < 0 || knightCode < 0) return null;
  return bLight + 4 * (bDark + 4 * (qIndex + 6 * knightCode));
}

/** Build full Chess960 position metadata, X-FEN, and Shredder-FEN for an SP number (0–959). */
export function getChess960Position(spNumber: number): Chess960Position {
  const id = clampScharnaglId(spNumber);
  const pieces = decodeScharnagl(id);
  const backRank = pieces.join('');
  const blackBackRank = backRank.toLowerCase();

  let kingIdx = 0;
  const rookIdxs: number[] = [];
  let lightBishopIdx = 1;
  let darkBishopIdx = 0;
  let queenIdx = 0;
  const knightIdxs: number[] = [];

  for (let i = 0; i < 8; i++) {
    const p = pieces[i];
    if (p === 'K') kingIdx = i;
    else if (p === 'R') rookIdxs.push(i);
    else if (p === 'Q') queenIdx = i;
    else if (p === 'N') knightIdxs.push(i);
    else if (p === 'B') {
      if (i % 2 === 1) lightBishopIdx = i;
      else darkBishopIdx = i;
    }
  }

  const queensideRookFile = FILES[rookIdxs[0]];
  const kingsideRookFile = FILES[rookIdxs[1]];
  // Shredder-FEN castling order: White kingside rook, White queenside rook, Black kingside rook, Black queenside rook
  // e.g. for #518 (rooks on a and h): "HAha"
  const castlingShredder = `${kingsideRookFile.toUpperCase()}${queensideRookFile.toUpperCase()}${kingsideRookFile}${queensideRookFile}`;

  const placement = `${blackBackRank}/pppppppp/8/8/8/8/PPPPPPPP/${backRank}`;
  const xfen = `${placement} w KQkq - 0 1`;
  const shredderFen = `${placement} w ${castlingShredder} - 0 1`;

  return {
    id,
    backRank,
    pieces,
    xfen,
    shredderFen,
    castlingShredder,
    kingFile: FILES[kingIdx],
    queensideRookFile,
    kingsideRookFile,
    lightBishopFile: FILES[lightBishopIdx],
    darkBishopFile: FILES[darkBishopIdx],
    queenFile: FILES[queenIdx],
    knightFiles: [FILES[knightIdxs[0]], FILES[knightIdxs[1]]],
    isStandard: id === STANDARD_CHESS_SP,
  };
}
