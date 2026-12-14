import { shuffle } from '@/utils/random';

export const POKER_SUITS = ['spades', 'hearts', 'diamonds', 'clubs'] as const;
export const POKER_RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'] as const;

export type PokerSuit = (typeof POKER_SUITS)[number];
export type PokerRank = (typeof POKER_RANKS)[number];

export type PokerVariant = 'holdem' | 'fiveCardDraw' | 'omaha';

export type HandCategory =
  | 'royalFlush'
  | 'straightFlush'
  | 'fourOfAKind'
  | 'fullHouse'
  | 'flush'
  | 'straight'
  | 'threeOfAKind'
  | 'twoPair'
  | 'onePair'
  | 'highCard';

export interface PokerCard {
  id: string;
  rank: PokerRank;
  suit: PokerSuit;
  /** Numeric rank: 2..14 (A = 14) */
  value: number;
}

export interface HandEvaluation {
  category: HandCategory;
  /** 9 = Royal Flush ... 0 = High Card */
  categoryRank: number;
  /** Lexicographically comparable tie-breaker vector starting with categoryRank */
  scoreVector: number[];
  /** Best 5 cards ordered canonically (primary meld first, kickers descending; wheel ordered 5-4-3-2-A) */
  bestFive: PokerCard[];
  /** Set-friendly list of card IDs forming the best 5 cards */
  bestFiveIds: string[];
  /** Key ranks describing the hand (e.g. [14] for A-high straight, [13, 10] for Kings full of Tens) */
  detailRanks: PokerRank[];
}

export interface PlayerDeal {
  seatIndex: number;
  holeCards: PokerCard[];
}

export interface PokerTableDeal {
  id: string;
  variant: PokerVariant;
  players: PlayerDeal[];
  /** Always 5 pre-dealt community cards for Hold'em/Omaha; empty for 5-Card Draw */
  board: PokerCard[];
  /** How many community cards are currently revealed (0, 3, 4, or 5; 0 for 5-Card Draw) */
  revealedBoardCount: number;
  /** Remaining undealt card count in the 52-card deck */
  remainingDeckCount: number;
}

export interface EvaluatedPlayer {
  seatIndex: number;
  holeCards: PokerCard[];
  evaluation: HandEvaluation | null;
  isWinner: boolean;
}

export const SUIT_SYMBOL: Record<PokerSuit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const RANK_TO_VALUE: Record<PokerRank, number> = {
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
};

export const VALUE_TO_RANK: Record<number, PokerRank> = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
};

export const VARIANT_LIMITS: Record<
  PokerVariant,
  { minPlayers: number; maxPlayers: number; defaultPlayers: number; holeCount: number; boardCount: number }
> = {
  holdem: { minPlayers: 1, maxPlayers: 9, defaultPlayers: 4, holeCount: 2, boardCount: 5 },
  fiveCardDraw: { minPlayers: 1, maxPlayers: 6, defaultPlayers: 4, holeCount: 5, boardCount: 0 },
  omaha: { minPlayers: 1, maxPlayers: 9, defaultPlayers: 4, holeCount: 4, boardCount: 5 },
};

export interface HandRankProbabilitySpec {
  category: HandCategory;
  rankNumber: number;
  combinations: string;
  probability: string;
  odds: string;
  example: string;
}

/**
 * Exact combinatorial breakdown for all 10 standard 5-card poker hands from a single 52-card deck.
 * Total combinations: C(52, 5) = 2,598,960.
 */
export const HAND_PROBABILITY_SPECS: readonly HandRankProbabilitySpec[] = [
  {
    category: 'royalFlush',
    rankNumber: 1,
    combinations: '4',
    probability: '0.000154%',
    odds: '1 : 649,739',
    example: 'A♠ K♠ Q♠ J♠ 10♠',
  },
  {
    category: 'straightFlush',
    rankNumber: 2,
    combinations: '36',
    probability: '0.001385%',
    odds: '1 : 72,192',
    example: '9♥ 8♥ 7♥ 6♥ 5♥',
  },
  {
    category: 'fourOfAKind',
    rankNumber: 3,
    combinations: '624',
    probability: '0.02401%',
    odds: '1 : 4,164',
    example: 'Q♠ Q♥ Q♦ Q♣ A♦',
  },
  {
    category: 'fullHouse',
    rankNumber: 4,
    combinations: '3,744',
    probability: '0.1441%',
    odds: '1 : 693',
    example: 'K♠ K♥ K♦ 9♣ 9♠',
  },
  {
    category: 'flush',
    rankNumber: 5,
    combinations: '5,108',
    probability: '0.1965%',
    odds: '1 : 508',
    example: 'A♦ J♦ 8♦ 5♦ 2♦',
  },
  {
    category: 'straight',
    rankNumber: 6,
    combinations: '10,200',
    probability: '0.3925%',
    odds: '1 : 254',
    example: '10♣ 9♦ 8♥ 7♠ 6♣',
  },
  {
    category: 'threeOfAKind',
    rankNumber: 7,
    combinations: '54,912',
    probability: '2.1128%',
    odds: '1 : 46.3',
    example: '7♠ 7♥ 7♦ A♣ J♠',
  },
  {
    category: 'twoPair',
    rankNumber: 8,
    combinations: '123,552',
    probability: '4.7539%',
    odds: '1 : 20.0',
    example: 'J♠ J♦ 4♥ 4♣ A♠',
  },
  {
    category: 'onePair',
    rankNumber: 9,
    combinations: '1,098,240',
    probability: '42.2569%',
    odds: '1 : 1.37',
    example: '10♠ 10♥ K♦ 8♣ 3♠',
  },
  {
    category: 'highCard',
    rankNumber: 10,
    combinations: '1,302,540',
    probability: '50.1177%',
    odds: '1 : 0.995',
    example: 'A♣ Q♦ 9♠ 6♥ 2♣',
  },
];

export function createCard(rank: PokerRank, suit: PokerSuit): PokerCard {
  return {
    id: `${rank}-${suit}`,
    rank,
    suit,
    value: RANK_TO_VALUE[rank],
  };
}

export function buildStandardDeck(): PokerCard[] {
  const deck: PokerCard[] = [];
  for (const suit of POKER_SUITS) {
    for (const rank of POKER_RANKS) {
      deck.push(createCard(rank, suit));
    }
  }
  return deck;
}

export function formatCardShort(card: PokerCard): string {
  return `${card.rank}${SUIT_SYMBOL[card.suit]}`;
}

export function formatCardsShort(cards: readonly PokerCard[]): string {
  return cards.map(formatCardShort).join(' ');
}

export function compareScoreVectors(a: readonly number[], b: readonly number[]): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function compareEvaluations(a: HandEvaluation, b: HandEvaluation): number {
  return compareScoreVectors(a.scoreVector, b.scoreVector);
}

/**
 * Evaluate an exact 5-card poker hand across all 10 official categories,
 * including Ace-low wheel straights (A-2-3-4-5) and full tie-breaker kickers.
 */
export function evaluateFiveCards(cards: readonly PokerCard[]): HandEvaluation {
  if (cards.length !== 5) {
    throw new Error(`evaluateFiveCards requires exactly 5 cards, received ${cards.length}`);
  }

  const sortedDesc = [...cards].sort((a, b) => b.value - a.value);
  const isFlush = sortedDesc.every((c) => c.suit === sortedDesc[0].suit);

  // Count occurrences per rank value
  const valueCounts = new Map<number, PokerCard[]>();
  for (const card of sortedDesc) {
    const list = valueCounts.get(card.value);
    if (list) list.push(card);
    else valueCounts.set(card.value, [card]);
  }

  // Group entries ordered by (count DESC, value DESC)
  const groups = Array.from(valueCounts.entries()).sort((a, b) => {
    if (b[1].length !== a[1].length) return b[1].length - a[1].length;
    return b[0] - a[0];
  });

  // Check straight (5 distinct ranks)
  let straightHigh = 0;
  let straightOrdered: PokerCard[] | null = null;
  if (groups.length === 5) {
    const values = sortedDesc.map((c) => c.value);
    if (values[0] - values[4] === 4) {
      straightHigh = values[0];
      straightOrdered = sortedDesc;
    } else if (
      values[0] === 14 &&
      values[1] === 5 &&
      values[2] === 4 &&
      values[3] === 3 &&
      values[4] === 2
    ) {
      // Wheel straight: 5-4-3-2-A (5-high)
      straightHigh = 5;
      straightOrdered = [sortedDesc[1], sortedDesc[2], sortedDesc[3], sortedDesc[4], sortedDesc[0]];
    }
  }

  // 1. Royal Flush & 2. Straight Flush
  if (isFlush && straightHigh > 0 && straightOrdered) {
    if (straightHigh === 14) {
      return {
        category: 'royalFlush',
        categoryRank: 9,
        scoreVector: [9, 14],
        bestFive: straightOrdered,
        bestFiveIds: straightOrdered.map((c) => c.id),
        detailRanks: ['A'],
      };
    }
    return {
      category: 'straightFlush',
      categoryRank: 8,
      scoreVector: [8, straightHigh],
      bestFive: straightOrdered,
      bestFiveIds: straightOrdered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[straightHigh]],
    };
  }

  // 3. Four of a Kind
  if (groups[0][1].length === 4) {
    const quadVal = groups[0][0];
    const kickerVal = groups[1][0];
    const ordered = [...groups[0][1], ...groups[1][1]];
    return {
      category: 'fourOfAKind',
      categoryRank: 7,
      scoreVector: [7, quadVal, kickerVal],
      bestFive: ordered,
      bestFiveIds: ordered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[quadVal], VALUE_TO_RANK[kickerVal]],
    };
  }

  // 4. Full House
  if (groups[0][1].length === 3 && groups[1][1].length === 2) {
    const tripsVal = groups[0][0];
    const pairVal = groups[1][0];
    const ordered = [...groups[0][1], ...groups[1][1]];
    return {
      category: 'fullHouse',
      categoryRank: 6,
      scoreVector: [6, tripsVal, pairVal],
      bestFive: ordered,
      bestFiveIds: ordered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[tripsVal], VALUE_TO_RANK[pairVal]],
    };
  }

  // 5. Flush
  if (isFlush) {
    const values = sortedDesc.map((c) => c.value);
    return {
      category: 'flush',
      categoryRank: 5,
      scoreVector: [5, ...values],
      bestFive: sortedDesc,
      bestFiveIds: sortedDesc.map((c) => c.id),
      detailRanks: [sortedDesc[0].rank],
    };
  }

  // 6. Straight
  if (straightHigh > 0 && straightOrdered) {
    return {
      category: 'straight',
      categoryRank: 4,
      scoreVector: [4, straightHigh],
      bestFive: straightOrdered,
      bestFiveIds: straightOrdered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[straightHigh]],
    };
  }

  // 7. Three of a Kind
  if (groups[0][1].length === 3) {
    const tripsVal = groups[0][0];
    const kicker1 = groups[1][0];
    const kicker2 = groups[2][0];
    const ordered = [...groups[0][1], ...groups[1][1], ...groups[2][1]];
    return {
      category: 'threeOfAKind',
      categoryRank: 3,
      scoreVector: [3, tripsVal, kicker1, kicker2],
      bestFive: ordered,
      bestFiveIds: ordered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[tripsVal]],
    };
  }

  // 8. Two Pair
  if (groups[0][1].length === 2 && groups[1][1].length === 2) {
    const highPair = groups[0][0];
    const lowPair = groups[1][0];
    const kicker = groups[2][0];
    const ordered = [...groups[0][1], ...groups[1][1], ...groups[2][1]];
    return {
      category: 'twoPair',
      categoryRank: 2,
      scoreVector: [2, highPair, lowPair, kicker],
      bestFive: ordered,
      bestFiveIds: ordered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[highPair], VALUE_TO_RANK[lowPair]],
    };
  }

  // 9. One Pair
  if (groups[0][1].length === 2) {
    const pairVal = groups[0][0];
    const kickers = groups.slice(1).map((g) => g[0]);
    const ordered = [...groups[0][1], ...groups[1][1], ...groups[2][1], ...groups[3][1]];
    return {
      category: 'onePair',
      categoryRank: 1,
      scoreVector: [1, pairVal, ...kickers],
      bestFive: ordered,
      bestFiveIds: ordered.map((c) => c.id),
      detailRanks: [VALUE_TO_RANK[pairVal]],
    };
  }

  // 10. High Card
  const values = sortedDesc.map((c) => c.value);
  return {
    category: 'highCard',
    categoryRank: 0,
    scoreVector: [0, ...values],
    bestFive: sortedDesc,
    bestFiveIds: sortedDesc.map((c) => c.id),
    detailRanks: [sortedDesc[0].rank],
  };
}

/** Generate all k-element combinations from items */
function combinations<T>(items: readonly T[], k: number): T[][] {
  const result: T[][] = [];
  const chosen: T[] = [];

  function backtrack(start: number) {
    if (chosen.length === k) {
      result.push([...chosen]);
      return;
    }
    for (let i = start; i <= items.length - (k - chosen.length); i++) {
      chosen.push(items[i]);
      backtrack(i + 1);
      chosen.pop();
    }
  }

  if (k >= 0 && k <= items.length) {
    backtrack(0);
  }
  return result;
}

/**
 * Evaluate the best 5-card hand for Texas Hold'em or 5-Card Draw
 * from any pool of 5 to 7 cards (returns null when fewer than 5 cards are available, e.g. pre-flop).
 */
export function evaluateHoldemOrDraw(holeCards: readonly PokerCard[], visibleBoard: readonly PokerCard[]): HandEvaluation | null {
  const pool = [...holeCards, ...visibleBoard];
  if (pool.length < 5) return null;
  if (pool.length === 5) return evaluateFiveCards(pool);

  const combos = combinations(pool, 5);
  let best: HandEvaluation | null = null;
  for (const five of combos) {
    const ev = evaluateFiveCards(five);
    if (!best || compareEvaluations(ev, best) > 0) {
      best = ev;
    }
  }
  return best;
}

/**
 * Evaluate the best 5-card hand under strict Omaha rules:
 * MUST use EXACTLY 2 cards from the 4 hole cards AND EXACTLY 3 cards from the community board.
 * Returns null when fewer than 3 community cards are visible (pre-flop).
 */
export function evaluateOmaha(holeCards: readonly PokerCard[], visibleBoard: readonly PokerCard[]): HandEvaluation | null {
  if (holeCards.length < 2 || visibleBoard.length < 3) return null;

  const holePairs = combinations(holeCards, 2);
  const boardTriples = combinations(visibleBoard, 3);

  let best: HandEvaluation | null = null;
  for (const hp of holePairs) {
    for (const bt of boardTriples) {
      const ev = evaluateFiveCards([...hp, ...bt]);
      if (!best || compareEvaluations(ev, best) > 0) {
        best = ev;
      }
    }
  }
  return best;
}

export function evaluatePlayerForVariant(
  variant: PokerVariant,
  holeCards: readonly PokerCard[],
  visibleBoard: readonly PokerCard[]
): HandEvaluation | null {
  if (variant === 'omaha') return evaluateOmaha(holeCards, visibleBoard);
  if (variant === 'fiveCardDraw') return evaluateHoldemOrDraw(holeCards, []);
  return evaluateHoldemOrDraw(holeCards, visibleBoard);
}

/**
 * Deal a fresh single-deck (52-card) poker table using Web Crypto Fisher–Yates shuffle.
 * Zero duplicate cards guaranteed.
 */
export function dealPokerTable(
  variant: PokerVariant,
  playerCount: number,
  revealFullBoard: boolean
): PokerTableDeal {
  const limits = VARIANT_LIMITS[variant];
  const clampedPlayers = Math.min(limits.maxPlayers, Math.max(limits.minPlayers, playerCount));
  const shuffledDeck = shuffle(buildStandardDeck());

  let cursor = 0;
  const players: PlayerDeal[] = [];
  for (let seatIndex = 0; seatIndex < clampedPlayers; seatIndex++) {
    const holeCards = shuffledDeck.slice(cursor, cursor + limits.holeCount);
    cursor += limits.holeCount;
    players.push({ seatIndex, holeCards });
  }

  const board = limits.boardCount > 0 ? shuffledDeck.slice(cursor, cursor + limits.boardCount) : [];
  cursor += limits.boardCount;

  const revealedBoardCount =
    limits.boardCount === 0 ? 0 : revealFullBoard ? limits.boardCount : 0;

  return {
    id: `${Date.now()}-${shuffledDeck[0].id}-${shuffledDeck[1].id}`,
    variant,
    players,
    board,
    revealedBoardCount,
    remainingDeckCount: shuffledDeck.length - cursor,
  };
}

/**
 * Evaluate every player on the table against the currently revealed board cards
 * and flag winner(s) (supporting exact ties / split pots).
 */
export function evaluateTable(deal: PokerTableDeal): {
  players: EvaluatedPlayer[];
  winnerSeatIndices: number[];
  winningCardIds: Set<string>;
} {
  const visibleBoard = deal.board.slice(0, deal.revealedBoardCount);
  const evaluated = deal.players.map((p) => ({
    seatIndex: p.seatIndex,
    holeCards: p.holeCards,
    evaluation: evaluatePlayerForVariant(deal.variant, p.holeCards, visibleBoard),
  }));

  let bestEval: HandEvaluation | null = null;
  for (const item of evaluated) {
    if (!item.evaluation) continue;
    if (!bestEval || compareEvaluations(item.evaluation, bestEval) > 0) {
      bestEval = item.evaluation;
    }
  }

  const winnerSeatIndices: number[] = [];
  const winningCardIds = new Set<string>();

  const players: EvaluatedPlayer[] = evaluated.map((item) => {
    const isWinner = Boolean(
      bestEval && item.evaluation && compareEvaluations(item.evaluation, bestEval) === 0
    );
    if (isWinner && item.evaluation) {
      winnerSeatIndices.push(item.seatIndex);
      for (const id of item.evaluation.bestFiveIds) {
        winningCardIds.add(id);
      }
    }
    return {
      ...item,
      isWinner,
    };
  });

  return { players, winnerSeatIndices, winningCardIds };
}

/** Helper for quick pre-flop pocket shorthand in Hold'em (e.g. "AA", "AKs", "QJo") */
export function getHoldemPocketCode(holeCards: readonly PokerCard[]): string {
  if (holeCards.length !== 2) return '';
  const [high, low] =
    holeCards[0].value >= holeCards[1].value
      ? [holeCards[0], holeCards[1]]
      : [holeCards[1], holeCards[0]];
  const h = high.rank === '10' ? 'T' : high.rank;
  const l = low.rank === '10' ? 'T' : low.rank;
  if (high.value === low.value) return `${h}${l}`;
  return `${h}${l}${high.suit === low.suit ? 's' : 'o'}`;
}
