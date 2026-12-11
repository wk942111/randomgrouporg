import { randomInt } from '@/utils/random';

export type PlayMode = 'vsComputer' | 'randomPick';
export type RandomSubMode = 'single' | 'duel';
export type RuleSet = 'classic' | 'extended';
export type MatchFormat = 'free' | 'bestOf3' | 'bestOf5';
export type RoundOutcome = 'win' | 'lose' | 'draw';

export const CLASSIC_MOVES = ['rock', 'paper', 'scissors'] as const;
export const EXTENDED_MOVES = ['rock', 'paper', 'scissors', 'lizard', 'spock'] as const;

export type ClassicMoveId = (typeof CLASSIC_MOVES)[number];
export type MoveId = (typeof EXTENDED_MOVES)[number];

export type RuleKey =
  | 'rock_scissors'
  | 'scissors_paper'
  | 'paper_rock'
  | 'rock_lizard'
  | 'lizard_spock'
  | 'spock_scissors'
  | 'scissors_lizard'
  | 'lizard_paper'
  | 'paper_spock'
  | 'spock_rock';

export interface MatchupRule {
  key: RuleKey;
  winner: MoveId;
  loser: MoveId;
  classic: boolean;
}

/**
 * 完整 10 条克制关系（其中前 3 条为经典 3 手势规则，全部 10 条构成 Rock-Paper-Scissors-Lizard-Spock）。
 * 严格满足反对称性：任两不同手势之间恰有且仅有一条胜负有向边，
 * 经典 3 手势每手势 1 胜 1 负 1 平，扩展 5 手势每手势 2 胜 2 负 1 平。
 */
export const ALL_MATCHUPS: readonly MatchupRule[] = [
  { key: 'rock_scissors', winner: 'rock', loser: 'scissors', classic: true },
  { key: 'scissors_paper', winner: 'scissors', loser: 'paper', classic: true },
  { key: 'paper_rock', winner: 'paper', loser: 'rock', classic: true },
  { key: 'rock_lizard', winner: 'rock', loser: 'lizard', classic: false },
  { key: 'lizard_spock', winner: 'lizard', loser: 'spock', classic: false },
  { key: 'spock_scissors', winner: 'spock', loser: 'scissors', classic: false },
  { key: 'scissors_lizard', winner: 'scissors', loser: 'lizard', classic: false },
  { key: 'lizard_paper', winner: 'lizard', loser: 'paper', classic: false },
  { key: 'paper_spock', winner: 'paper', loser: 'spock', classic: false },
  { key: 'spock_rock', winner: 'spock', loser: 'rock', classic: false },
];

export const CLASSIC_MATCHUPS: readonly MatchupRule[] = ALL_MATCHUPS.filter((rule) => rule.classic);

const MATCHUP_LOOKUP: Record<MoveId, Partial<Record<MoveId, MatchupRule>>> = {
  rock: {},
  paper: {},
  scissors: {},
  lizard: {},
  spock: {},
};

for (const rule of ALL_MATCHUPS) {
  MATCHUP_LOOKUP[rule.winner][rule.loser] = rule;
}

export interface RoundEvaluation {
  outcome: RoundOutcome;
  ruleKey: RuleKey | null;
  winnerMove: MoveId | null;
  loserMove: MoveId | null;
}

export function getMovesForRuleSet(ruleSet: RuleSet): readonly MoveId[] {
  return ruleSet === 'classic' ? CLASSIC_MOVES : EXTENDED_MOVES;
}

export function getBeatsForMove(move: MoveId, ruleSet: RuleSet): MoveId[] {
  const allowed = new Set(getMovesForRuleSet(ruleSet));
  return ALL_MATCHUPS.filter((rule) => rule.winner === move && allowed.has(rule.loser)).map(
    (rule) => rule.loser
  );
}

export function getLosesToForMove(move: MoveId, ruleSet: RuleSet): MoveId[] {
  const allowed = new Set(getMovesForRuleSet(ruleSet));
  return ALL_MATCHUPS.filter((rule) => rule.loser === move && allowed.has(rule.winner)).map(
    (rule) => rule.winner
  );
}

/** 判定单局胜负（从 playerMove 视角返回 win / lose / draw） */
export function evaluateRound(playerMove: MoveId, opponentMove: MoveId): RoundEvaluation {
  if (playerMove === opponentMove) {
    return {
      outcome: 'draw',
      ruleKey: null,
      winnerMove: null,
      loserMove: null,
    };
  }

  const winRule = MATCHUP_LOOKUP[playerMove][opponentMove];
  if (winRule) {
    return {
      outcome: 'win',
      ruleKey: winRule.key,
      winnerMove: playerMove,
      loserMove: opponentMove,
    };
  }

  const loseRule = MATCHUP_LOOKUP[opponentMove][playerMove];
  if (loseRule) {
    return {
      outcome: 'lose',
      ruleKey: loseRule.key,
      winnerMove: opponentMove,
      loserMove: playerMove,
    };
  }

  return {
    outcome: 'draw',
    ruleKey: null,
    winnerMove: null,
    loserMove: null,
  };
}

/** 使用浏览器加密安全随机数等概率抽取一个手势（绝不预测或适应玩家历史） */
export function pickRandomMove(ruleSet: RuleSet): MoveId {
  const moves = getMovesForRuleSet(ruleSet);
  return moves[randomInt(moves.length)];
}

/** 返回赛制获胜所需胜局数（无限局返回 0） */
export function getMatchTargetWins(format: MatchFormat): number {
  if (format === 'bestOf3') return 2;
  if (format === 'bestOf5') return 3;
  return 0;
}

export interface ScoreboardStats {
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
}

export const EMPTY_SCOREBOARD: ScoreboardStats = {
  wins: 0,
  losses: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
};

export function applyRoundStats(
  stats: ScoreboardStats,
  outcome: RoundOutcome
): ScoreboardStats {
  if (outcome === 'win') {
    const currentStreak = stats.currentStreak + 1;
    return {
      wins: stats.wins + 1,
      losses: stats.losses,
      draws: stats.draws,
      currentStreak,
      bestStreak: Math.max(stats.bestStreak, currentStreak),
    };
  }

  if (outcome === 'lose') {
    return {
      wins: stats.wins,
      losses: stats.losses + 1,
      draws: stats.draws,
      currentStreak: 0,
      bestStreak: stats.bestStreak,
    };
  }

  return {
    wins: stats.wins,
    losses: stats.losses,
    draws: stats.draws + 1,
    currentStreak: 0,
    bestStreak: stats.bestStreak,
  };
}

export type MoveCounts = Record<MoveId, number>;

export const EMPTY_MOVE_COUNTS: MoveCounts = {
  rock: 0,
  paper: 0,
  scissors: 0,
  lizard: 0,
  spock: 0,
};

export interface SeriesState {
  playerWins: number;
  opponentWins: number;
  draws: number;
  winner: 'player' | 'opponent' | null;
}

export const EMPTY_SERIES: SeriesState = {
  playerWins: 0,
  opponentWins: 0,
  draws: 0,
  winner: null,
};

export function applySeriesRound(
  series: SeriesState,
  outcome: RoundOutcome,
  format: MatchFormat
): SeriesState {
  const target = getMatchTargetWins(format);
  const playerWins = series.playerWins + (outcome === 'win' ? 1 : 0);
  const opponentWins = series.opponentWins + (outcome === 'lose' ? 1 : 0);
  const draws = series.draws + (outcome === 'draw' ? 1 : 0);

  let winner: SeriesState['winner'] = null;
  if (target > 0) {
    if (playerWins >= target) winner = 'player';
    else if (opponentWins >= target) winner = 'opponent';
  }

  return { playerWins, opponentWins, draws, winner };
}

/** 键盘快捷键映射（数字键 1-5 与字母键 R/P/S/L/K） */
export const MOVE_SHORTCUTS: Record<MoveId, { digit: string; letter: string }> = {
  rock: { digit: '1', letter: 'R' },
  paper: { digit: '2', letter: 'P' },
  scissors: { digit: '3', letter: 'S' },
  lizard: { digit: '4', letter: 'L' },
  spock: { digit: '5', letter: 'K' },
};

export function resolveShortcutMove(key: string, ruleSet: RuleSet): MoveId | null {
  const upper = key.toUpperCase();
  const moves = getMovesForRuleSet(ruleSet);
  for (const move of moves) {
    const shortcut = MOVE_SHORTCUTS[move];
    if (upper === shortcut.digit || upper === shortcut.letter) {
      return move;
    }
  }
  return null;
}
