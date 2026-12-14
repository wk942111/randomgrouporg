/**
 * Self-contained standard chess rules, SAN move parser, step-by-step replay engine,
 * and exact FEN/PGN generator. Runs 100% locally in the browser with zero dependencies.
 */

export type ChessSide = 'w' | 'b';
export type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export type PieceChar =
  | 'K'
  | 'Q'
  | 'R'
  | 'B'
  | 'N'
  | 'P'
  | 'k'
  | 'q'
  | 'r'
  | 'b'
  | 'n'
  | 'p';

export type BoardGrid = (PieceChar | null)[][];

export interface SquareCoord {
  row: number; // 0 = rank 8, 7 = rank 1
  col: number; // 0 = file a, 7 = file h
  square: string; // e.g. 'e4'
}

export interface ReplayStep {
  ply: number; // 0 = starting position, 1 = 1. White, 2 = 1... Black, etc.
  moveNumber: number; // 0 for start, then 1, 1, 2, 2, ...
  side: ChessSide | null; // side that played this move (null for ply 0)
  san: string; // SAN move played to reach this position ('' for ply 0)
  from: SquareCoord | null;
  to: SquareCoord | null;
  board: BoardGrid;
  fen: string;
  isCheck: boolean;
  captured: PieceChar | null;
}

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = [8, 7, 6, 5, 4, 3, 2, 1] as const;

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const PIECE_GLYPH: Record<PieceChar, string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
  P: '♙',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

interface CastlingRights {
  K: boolean;
  Q: boolean;
  k: boolean;
  q: boolean;
}

interface InternalState {
  board: BoardGrid;
  turn: ChessSide;
  castling: CastlingRights;
  epSquare: { row: number; col: number } | null;
  halfmove: number;
  fullmove: number;
}

export function isWhitePiece(piece: PieceChar | null): boolean {
  return piece !== null && piece === piece.toUpperCase();
}

export function pieceSide(piece: PieceChar): ChessSide {
  return piece === piece.toUpperCase() ? 'w' : 'b';
}

export function pieceType(piece: PieceChar): PieceType {
  return piece.toUpperCase() as PieceType;
}

export function toSquare(row: number, col: number): string {
  return `${FILES[col]}${8 - row}`;
}

export function fromSquare(square: string): { row: number; col: number } {
  const col = square.charCodeAt(0) - 97;
  const row = 8 - Number(square[1]);
  return { row, col };
}

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((r) => [...r]);
}

function createInitialState(): InternalState {
  const board: BoardGrid = [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
  ];
  return {
    board,
    turn: 'w',
    castling: { K: true, Q: true, k: true, q: true },
    epSquare: null,
    halfmove: 0,
    fullmove: 1,
  };
}

function boardToFen(state: InternalState): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    let line = '';
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          line += String(empty);
          empty = 0;
        }
        line += p;
      }
    }
    if (empty > 0) line += String(empty);
    rows.push(line);
  }

  let castlingStr = '';
  if (state.castling.K) castlingStr += 'K';
  if (state.castling.Q) castlingStr += 'Q';
  if (state.castling.k) castlingStr += 'k';
  if (state.castling.q) castlingStr += 'q';
  if (!castlingStr) castlingStr = '-';

  const epStr = state.epSquare ? toSquare(state.epSquare.row, state.epSquare.col) : '-';

  return `${rows.join('/')} ${state.turn} ${castlingStr} ${epStr} ${state.halfmove} ${state.fullmove}`;
}

function isSquareAttacked(board: BoardGrid, row: number, col: number, bySide: ChessSide): boolean {
  // 1. Pawn attacks
  const pawnChar: PieceChar = bySide === 'w' ? 'P' : 'p';
  const pawnRow = bySide === 'w' ? row + 1 : row - 1;
  if (inBounds(pawnRow, col - 1) && board[pawnRow][col - 1] === pawnChar) return true;
  if (inBounds(pawnRow, col + 1) && board[pawnRow][col + 1] === pawnChar) return true;

  // 2. Knight attacks
  const knightChar: PieceChar = bySide === 'w' ? 'N' : 'n';
  const knightDeltas = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];
  for (const [dr, dc] of knightDeltas) {
    const r = row + dr;
    const c = col + dc;
    if (inBounds(r, c) && board[r][c] === knightChar) return true;
  }

  // 3. Bishop / Queen diagonals
  const bishopChar: PieceChar = bySide === 'w' ? 'B' : 'b';
  const queenChar: PieceChar = bySide === 'w' ? 'Q' : 'q';
  const diagDirs = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === bishopChar || p === queenChar) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // 4. Rook / Queen orthogonals
  const rookChar: PieceChar = bySide === 'w' ? 'R' : 'r';
  const orthoDirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of orthoDirs) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === rookChar || p === queenChar) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // 5. King attacks
  const kingChar: PieceChar = bySide === 'w' ? 'K' : 'k';
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (inBounds(r, c) && board[r][c] === kingChar) return true;
    }
  }

  return false;
}

function isKingInCheck(board: BoardGrid, side: ChessSide): boolean {
  const kingChar: PieceChar = side === 'w' ? 'K' : 'k';
  const enemy: ChessSide = side === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === kingChar) {
        return isSquareAttacked(board, r, c, enemy);
      }
    }
  }
  return false;
}

function canPieceReach(
  board: BoardGrid,
  type: PieceType,
  side: ChessSide,
  fromR: number,
  fromC: number,
  toR: number,
  toC: number,
  isCapture: boolean,
  epSquare: { row: number; col: number } | null
): boolean {
  const dr = toR - fromR;
  const dc = toC - fromC;

  if (type === 'P') {
    const dir = side === 'w' ? -1 : 1;
    const startRow = side === 'w' ? 6 : 1;
    if (isCapture) {
      if (dr !== dir || Math.abs(dc) !== 1) return false;
      const target = board[toR][toC];
      if (target && pieceSide(target) !== side) return true;
      if (!target && epSquare && epSquare.row === toR && epSquare.col === toC) return true;
      return false;
    }
    if (dc !== 0) return false;
    if (board[toR][toC] !== null) return false;
    if (dr === dir) return true;
    if (dr === 2 * dir && fromR === startRow && board[fromR + dir][fromC] === null) return true;
    return false;
  }

  const target = board[toR][toC];
  if (isCapture) {
    if (!target || pieceSide(target) === side) return false;
  } else {
    if (target !== null) return false;
  }

  if (type === 'N') {
    return (Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2);
  }

  if (type === 'K') {
    return Math.abs(dr) <= 1 && Math.abs(dc) <= 1 && (dr !== 0 || dc !== 0);
  }

  const isDiag = Math.abs(dr) === Math.abs(dc) && dr !== 0;
  const isOrtho = (dr === 0 || dc === 0) && (dr !== 0 || dc !== 0);

  if (type === 'B' && !isDiag) return false;
  if (type === 'R' && !isOrtho) return false;
  if (type === 'Q' && !isDiag && !isOrtho) return false;

  const stepR = Math.sign(dr);
  const stepC = Math.sign(dc);
  let r = fromR + stepR;
  let c = fromC + stepC;
  while (r !== toR || c !== toC) {
    if (board[r][c] !== null) return false;
    r += stepR;
    c += stepC;
  }
  return true;
}

function updateCastlingForSquare(castling: CastlingRights, row: number, col: number): void {
  if (row === 7 && col === 0) castling.Q = false;
  if (row === 7 && col === 7) castling.K = false;
  if (row === 7 && col === 4) {
    castling.K = false;
    castling.Q = false;
  }
  if (row === 0 && col === 0) castling.q = false;
  if (row === 0 && col === 7) castling.k = false;
  if (row === 0 && col === 4) {
    castling.k = false;
    castling.q = false;
  }
}

function applySanMove(state: InternalState, rawSan: string): {
  nextState: InternalState;
  from: SquareCoord;
  to: SquareCoord;
  isCheck: boolean;
  captured: PieceChar | null;
} {
  const side = state.turn;
  const enemy: ChessSide = side === 'w' ? 'b' : 'w';
  const cleanSan = rawSan.trim().replace(/[+#!?]+$/g, '');
  const expectsCheck = rawSan.includes('+') || rawSan.includes('#');

  // Castling
  if (cleanSan === 'O-O' || cleanSan === '0-0' || cleanSan === 'O-O-O' || cleanSan === '0-0-0') {
    const isKingside = cleanSan === 'O-O' || cleanSan === '0-0';
    const row = side === 'w' ? 7 : 0;
    const rightAllowed =
      side === 'w'
        ? isKingside
          ? state.castling.K
          : state.castling.Q
        : isKingside
          ? state.castling.k
          : state.castling.q;

    if (!rightAllowed) {
      throw new Error(`Illegal castling "${rawSan}": castling right not available`);
    }

    const emptyCols = isKingside ? [5, 6] : [1, 2, 3];
    for (const c of emptyCols) {
      if (state.board[row][c] !== null) {
        throw new Error(`Illegal castling "${rawSan}": path square ${toSquare(row, c)} is occupied`);
      }
    }

    const checkCols = isKingside ? [4, 5, 6] : [4, 3, 2];
    for (const c of checkCols) {
      if (isSquareAttacked(state.board, row, c, enemy)) {
        throw new Error(`Illegal castling "${rawSan}": king square ${toSquare(row, c)} is attacked`);
      }
    }

    const nextBoard = cloneBoard(state.board);
    const kingChar: PieceChar = side === 'w' ? 'K' : 'k';
    const rookChar: PieceChar = side === 'w' ? 'R' : 'r';
    const kingToCol = isKingside ? 6 : 2;
    const rookFromCol = isKingside ? 7 : 0;
    const rookToCol = isKingside ? 5 : 3;

    if (nextBoard[row][4] !== kingChar || nextBoard[row][rookFromCol] !== rookChar) {
      throw new Error(`Illegal castling "${rawSan}": king or rook not on starting square`);
    }

    nextBoard[row][4] = null;
    nextBoard[row][rookFromCol] = null;
    nextBoard[row][kingToCol] = kingChar;
    nextBoard[row][rookToCol] = rookChar;

    const nextCastling: CastlingRights = { ...state.castling };
    if (side === 'w') {
      nextCastling.K = false;
      nextCastling.Q = false;
    } else {
      nextCastling.k = false;
      nextCastling.q = false;
    }

    const isCheck = isKingInCheck(nextBoard, enemy);
    if (expectsCheck && !isCheck) {
      throw new Error(`SAN "${rawSan}" marks check, but opponent king is not in check`);
    }

    return {
      nextState: {
        board: nextBoard,
        turn: enemy,
        castling: nextCastling,
        epSquare: null,
        halfmove: state.halfmove + 1,
        fullmove: side === 'b' ? state.fullmove + 1 : state.fullmove,
      },
      from: { row, col: 4, square: toSquare(row, 4) },
      to: { row, col: kingToCol, square: toSquare(row, kingToCol) },
      isCheck,
      captured: null,
    };
  }

  // Standard SAN move
  const match = /^([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([QRBN]))?$/.exec(cleanSan);
  if (!match) {
    throw new Error(`Unparseable SAN move: "${rawSan}"`);
  }

  const pieceLetter: PieceType = (match[1] as PieceType | undefined) ?? 'P';
  const disambigFile = match[2] ? match[2].charCodeAt(0) - 97 : null;
  const disambigRank = match[3] ? 8 - Number(match[3]) : null;
  const isCapture = Boolean(match[4]);
  const dest = fromSquare(match[5]);
  const promotion = match[6] as PieceType | undefined;

  const expectedChar: PieceChar = (side === 'w' ? pieceLetter : pieceLetter.toLowerCase()) as PieceChar;

  interface CandidateMove {
    fromR: number;
    fromC: number;
    nextBoard: BoardGrid;
    captured: PieceChar | null;
  }

  const candidates: CandidateMove[] = [];

  for (let r = 0; r < 8; r++) {
    if (disambigRank !== null && r !== disambigRank) continue;
    for (let c = 0; c < 8; c++) {
      if (disambigFile !== null && c !== disambigFile) continue;
      if (state.board[r][c] !== expectedChar) continue;

      if (
        !canPieceReach(
          state.board,
          pieceLetter,
          side,
          r,
          c,
          dest.row,
          dest.col,
          isCapture,
          state.epSquare
        )
      ) {
        continue;
      }

      const nextBoard = cloneBoard(state.board);
      let captured: PieceChar | null = nextBoard[dest.row][dest.col];

      // En passant capture
      if (
        pieceLetter === 'P' &&
        isCapture &&
        captured === null &&
        state.epSquare &&
        state.epSquare.row === dest.row &&
        state.epSquare.col === dest.col
      ) {
        captured = nextBoard[r][dest.col];
        nextBoard[r][dest.col] = null;
      }

      nextBoard[r][c] = null;
      if (promotion) {
        nextBoard[dest.row][dest.col] = (
          side === 'w' ? promotion : promotion.toLowerCase()
        ) as PieceChar;
      } else {
        nextBoard[dest.row][dest.col] = expectedChar;
      }

      if (!isKingInCheck(nextBoard, side)) {
        candidates.push({ fromR: r, fromC: c, nextBoard, captured });
      }
    }
  }

  if (candidates.length === 0) {
    throw new Error(`No legal move found for SAN "${rawSan}" at move ${state.fullmove} (${side})`);
  }
  if (candidates.length > 1) {
    throw new Error(`Ambiguous SAN "${rawSan}" at move ${state.fullmove} (${candidates.length} candidates)`);
  }

  const chosen = candidates[0];
  const nextCastling: CastlingRights = { ...state.castling };
  updateCastlingForSquare(nextCastling, chosen.fromR, chosen.fromC);
  updateCastlingForSquare(nextCastling, dest.row, dest.col);

  const nextEp =
    pieceLetter === 'P' && Math.abs(dest.row - chosen.fromR) === 2
      ? { row: (dest.row + chosen.fromR) / 2, col: chosen.fromC }
      : null;

  const isCheck = isKingInCheck(chosen.nextBoard, enemy);
  if (expectsCheck && !isCheck) {
    throw new Error(`SAN "${rawSan}" marks check, but opponent king is not in check`);
  }

  return {
    nextState: {
      board: chosen.nextBoard,
      turn: enemy,
      castling: nextCastling,
      epSquare: nextEp,
      halfmove: pieceLetter === 'P' || isCapture ? 0 : state.halfmove + 1,
      fullmove: side === 'b' ? state.fullmove + 1 : state.fullmove,
    },
    from: { row: chosen.fromR, col: chosen.fromC, square: toSquare(chosen.fromR, chosen.fromC) },
    to: { row: dest.row, col: dest.col, square: toSquare(dest.row, dest.col) },
    isCheck,
    captured: chosen.captured,
  };
}

/**
 * Replay an array of SAN half-moves from the standard chess starting position.
 * Returns ply 0 (initial position) plus one ReplayStep per half-move, each with exact FEN.
 */
export function replaySanMoves(moves: readonly string[]): ReplayStep[] {
  let state = createInitialState();
  const steps: ReplayStep[] = [
    {
      ply: 0,
      moveNumber: 0,
      side: null,
      san: '',
      from: null,
      to: null,
      board: cloneBoard(state.board),
      fen: boardToFen(state),
      isCheck: false,
      captured: null,
    },
  ];

  for (let i = 0; i < moves.length; i++) {
    const san = moves[i];
    const side = state.turn;
    const moveNumber = state.fullmove;
    const applied = applySanMove(state, san);
    state = applied.nextState;

    steps.push({
      ply: i + 1,
      moveNumber,
      side,
      san,
      from: applied.from,
      to: applied.to,
      board: cloneBoard(state.board),
      fen: boardToFen(state),
      isCheck: applied.isCheck,
      captured: applied.captured,
    });
  }

  return steps;
}

/** Format an array of SAN half-moves into standard numbered SAN text (e.g. "1. e4 c5 2. Nf3 d6") */
export function formatSanSequence(moves: readonly string[]): string {
  const parts: string[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    const moveNum = Math.floor(i / 2) + 1;
    const whiteMove = moves[i];
    const blackMove = moves[i + 1];
    parts.push(blackMove ? `${moveNum}. ${whiteMove} ${blackMove}` : `${moveNum}. ${whiteMove}`);
  }
  return parts.join(' ');
}

/** Build a clean, Lichess/Chess.com-ready PGN string for an opening */
export function buildOpeningPgn(eco: string, name: string, moves: readonly string[]): string {
  const sanLine = formatSanSequence(moves);
  return [
    '[Event "Random Chess Opening Practice"]',
    '[Site "randomgroup.org"]',
    '[White "?"]',
    '[Black "?"]',
    '[Result "*"]',
    `[ECO "${eco}"]`,
    `[Opening "${name}"]`,
    '',
    `${sanLine} *`,
  ].join('\n');
}
