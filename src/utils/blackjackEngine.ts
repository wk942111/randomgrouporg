import { shuffle } from '@/utils/random';

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
export type DeckCount = 1 | 2 | 6 | 8;
export type DealerRule = 'S17' | 'H17';
export type BlackjackPayout = '3:2' | '6:5';
export type StrategyAction = 'hit' | 'stand' | 'double' | 'split';
export type SimStrategyMode = 'basic' | 'mimicDealer';
export type HandOutcome = 'blackjack' | 'win' | 'loss' | 'push' | 'bust';

export interface PlayingCard {
  id: string;
  rank: Rank;
  suit: Suit;
}

export interface TableRules {
  decks: DeckCount;
  dealerRule: DealerRule;
  payout: BlackjackPayout;
}

export interface HandEvaluation {
  total: number;
  isSoft: boolean;
  isBust: boolean;
  isBlackjack: boolean;
  isPair: boolean;
  pairValue: number | null;
}

export interface StrategyRecommendation {
  action: StrategyAction;
  idealAction: StrategyAction;
  category: 'pair' | 'soft' | 'hard';
  playerTotal: number;
  dealerUpValue: number;
}

export interface BustProbability {
  bustCount: number;
  totalCards: number;
  probabilityPct: number;
}

export interface TheoreticalEdgeBreakdown {
  houseEdgePct: number;
  baselinePct: number;
  deckDeltaPct: number;
  dealerRuleDeltaPct: number;
  payoutDeltaPct: number;
}

export interface SimulationStats {
  strategy: SimStrategyMode;
  handsPlayed: number;
  totalWagered: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
  playerBusts: number;
  dealerBusts: number;
  netCredits: number;
  winRatePct: number;
  pushRatePct: number;
  lossRatePct: number;
  bustRatePct: number;
  observedEdgePct: number;
  theoreticalEdgePct: number;
}

export interface ComparativeSimulationResult {
  handsPerStrategy: number;
  unitBet: number;
  rules: TableRules;
  basic: SimulationStats;
  mimicDealer: SimulationStats;
}

const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const RANKS: readonly Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function formatCardShort(card: PlayingCard): string {
  return `${card.rank}${SUIT_SYMBOLS[card.suit]}`;
}

export function getCardPointValue(rank: Rank): number {
  if (rank === 'A') return 11;
  if (rank === 'K' || rank === 'Q' || rank === 'J' || rank === '10') return 10;
  return Number(rank);
}

/** Build a 52 * N shoe shuffled via Web Crypto Fisher-Yates (shuffle from @/utils/random). */
export function createShoe(decks: DeckCount, shoeSerial = 1): PlayingCard[] {
  const unshuffled: PlayingCard[] = [];
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        unshuffled.push({
          id: `${shoeSerial}-${d}-${rank}-${suit}`,
          rank,
          suit,
        });
      }
    }
  }
  return shuffle(unshuffled);
}

/** Evaluate total points, soft status, bust, blackjack, and split-pair eligibility. */
export function evaluateHand(cards: readonly PlayingCard[], isSplitHand = false): HandEvaluation {
  let total = 0;
  let acesAsEleven = 0;

  for (const card of cards) {
    const val = getCardPointValue(card.rank);
    total += val;
    if (card.rank === 'A') {
      acesAsEleven += 1;
    }
  }

  while (total > 21 && acesAsEleven > 0) {
    total -= 10;
    acesAsEleven -= 1;
  }

  const isSoft = acesAsEleven > 0 && total <= 21;
  const isBust = total > 21;
  const isBlackjack = !isSplitHand && cards.length === 2 && total === 21;
  const isPair = cards.length === 2 && cards[0].rank === cards[1].rank;
  const pairValue = isPair ? getCardPointValue(cards[0].rank) : null;

  return {
    total,
    isSoft,
    isBust,
    isBlackjack,
    isPair,
    pairValue,
  };
}

/**
 * Exact multi-deck S17/H17 Basic Strategy decision matrix (DAS allowed).
 * Returns both the ideal action and the best legal action given canDouble / canSplit.
 */
export function getBasicStrategyRecommendation(
  playerCards: readonly PlayingCard[],
  dealerUpcard: PlayingCard,
  rules: TableRules,
  options: { canDouble: boolean; canSplit: boolean },
): StrategyRecommendation {
  const evalResult = evaluateHand(playerCards);
  const up = getCardPointValue(dealerUpcard.rank); // 2..10, 11 for Ace
  const isH17 = rules.dealerRule === 'H17';

  // 1. Pair splitting matrix
  if (evalResult.isPair && options.canSplit && evalResult.pairValue !== null) {
    const pv = evalResult.pairValue;
    let shouldSplit = false;

    if (pv === 11 || pv === 8) {
      shouldSplit = true;
    } else if (pv === 9) {
      shouldSplit = (up >= 2 && up <= 6) || up === 8 || up === 9;
    } else if (pv === 7) {
      shouldSplit = up >= 2 && up <= 7;
    } else if (pv === 6) {
      shouldSplit = up >= 2 && up <= 6;
    } else if (pv === 4) {
      shouldSplit = up === 5 || up === 6;
    } else if (pv === 3 || pv === 2) {
      shouldSplit = up >= 2 && up <= 7;
    }

    if (shouldSplit) {
      return {
        action: 'split',
        idealAction: 'split',
        category: 'pair',
        playerTotal: evalResult.total,
        dealerUpValue: up,
      };
    }
  }

  // 2. Soft hand matrix (Ace counted as 11)
  if (evalResult.isSoft && evalResult.total <= 21) {
    const t = evalResult.total;
    let ideal: StrategyAction = 'hit';
    let fallback: StrategyAction = 'hit';

    if (t >= 20) {
      ideal = 'stand';
      fallback = 'stand';
    } else if (t === 19) {
      if (isH17 && up === 6) {
        ideal = 'double';
        fallback = 'stand';
      } else {
        ideal = 'stand';
        fallback = 'stand';
      }
    } else if (t === 18) {
      if ((isH17 && up >= 2 && up <= 6) || (!isH17 && up >= 3 && up <= 6)) {
        ideal = 'double';
        fallback = 'stand';
      } else if (up === 2 || up === 7 || up === 8) {
        ideal = 'stand';
        fallback = 'stand';
      } else {
        ideal = 'hit';
        fallback = 'hit';
      }
    } else if (t === 17) {
      ideal = up >= 3 && up <= 6 ? 'double' : 'hit';
      fallback = 'hit';
    } else if (t === 16 || t === 15) {
      ideal = up >= 4 && up <= 6 ? 'double' : 'hit';
      fallback = 'hit';
    } else if (t === 14 || t === 13) {
      ideal = up === 5 || up === 6 ? 'double' : 'hit';
      fallback = 'hit';
    } else {
      ideal = 'hit';
      fallback = 'hit';
    }

    const action = ideal === 'double' && !options.canDouble ? fallback : ideal;
    return {
      action,
      idealAction: ideal,
      category: 'soft',
      playerTotal: t,
      dealerUpValue: up,
    };
  }

  // 3. Hard hand matrix
  const t = evalResult.total;
  let ideal: StrategyAction = 'hit';
  const fallback: StrategyAction = 'hit';

  if (t >= 17) {
    ideal = 'stand';
  } else if (t >= 13 && t <= 16) {
    ideal = up >= 2 && up <= 6 ? 'stand' : 'hit';
  } else if (t === 12) {
    ideal = up >= 4 && up <= 6 ? 'stand' : 'hit';
  } else if (t === 11) {
    if (isH17 || rules.decks <= 2) {
      ideal = 'double';
    } else {
      ideal = up === 11 ? 'hit' : 'double';
    }
  } else if (t === 10) {
    ideal = up >= 2 && up <= 9 ? 'double' : 'hit';
  } else if (t === 9) {
    ideal = up >= 3 && up <= 6 ? 'double' : 'hit';
  } else {
    ideal = 'hit';
  }

  const action = ideal === 'double' && !options.canDouble ? fallback : ideal;
  return {
    action,
    idealAction: ideal,
    category: 'hard',
    playerTotal: t,
    dealerUpValue: up,
  };
}

/**
 * Compute exact conditional probability of busting on the next Hit given all unseen cards.
 * Passing unseenPool = [...remainingShoe, dealerHiddenHoleCard] avoids leaking hole-card info.
 */
export function calculateHitBustProbability(
  playerCards: readonly PlayingCard[],
  unseenPool: readonly PlayingCard[],
): BustProbability {
  const current = evaluateHand(playerCards);
  if (current.isBust) {
    return { bustCount: unseenPool.length, totalCards: unseenPool.length, probabilityPct: 100 };
  }

  // Fallback to single fresh 52-card distribution only if unseenPool is empty
  const pool = unseenPool.length > 0 ? unseenPool : createShoe(1, 0);
  let bustCount = 0;
  for (const candidate of pool) {
    const nextEval = evaluateHand([...playerCards, candidate]);
    if (nextEval.isBust) {
      bustCount += 1;
    }
  }

  const probabilityPct = pool.length > 0 ? (bustCount / pool.length) * 100 : 0;
  return {
    bustCount,
    totalCards: pool.length,
    probabilityPct,
  };
}

/**
 * Standard mathematical house-edge benchmarks for Basic Strategy (DAS allowed, no surrender).
 * Baseline: 6-deck, S17, 3:2 Blackjack payout (~0.46% house edge).
 */
export function getTheoreticalHouseEdge(rules: TableRules): TheoreticalEdgeBreakdown {
  const baselinePct = 0.46;
  const deckDeltaMap: Record<DeckCount, number> = {
    1: -0.43,
    2: -0.19,
    6: 0,
    8: 0.02,
  };

  const deckDeltaPct = deckDeltaMap[rules.decks];
  const dealerRuleDeltaPct = rules.dealerRule === 'H17' ? 0.22 : 0;
  const payoutDeltaPct = rules.payout === '6:5' ? 1.39 : 0;
  const houseEdgePct = Number((baselinePct + deckDeltaPct + dealerRuleDeltaPct + payoutDeltaPct).toFixed(2));

  return {
    houseEdgePct,
    baselinePct,
    deckDeltaPct,
    dealerRuleDeltaPct,
    payoutDeltaPct,
  };
}

export function shouldDealerHit(cards: readonly PlayingCard[], dealerRule: DealerRule): boolean {
  const evalResult = evaluateHand(cards);
  if (evalResult.total < 17) return true;
  if (evalResult.total === 17 && evalResult.isSoft && dealerRule === 'H17') return true;
  return false;
}

export function settleHandOutcome(
  playerCards: readonly PlayingCard[],
  dealerCards: readonly PlayingCard[],
  bet: number,
  payout: BlackjackPayout,
  isSplitHand: boolean,
): { outcome: HandOutcome; netDelta: number } {
  const playerEval = evaluateHand(playerCards, isSplitHand);
  const dealerEval = evaluateHand(dealerCards, false);

  if (playerEval.isBust) {
    return { outcome: 'bust', netDelta: -bet };
  }

  if (playerEval.isBlackjack && !dealerEval.isBlackjack) {
    const multiplier = payout === '3:2' ? 1.5 : 1.2;
    return { outcome: 'blackjack', netDelta: Math.round(bet * multiplier) };
  }

  if (dealerEval.isBlackjack && !playerEval.isBlackjack) {
    return { outcome: 'loss', netDelta: -bet };
  }

  if (playerEval.isBlackjack && dealerEval.isBlackjack) {
    return { outcome: 'push', netDelta: 0 };
  }

  if (dealerEval.isBust) {
    return { outcome: 'win', netDelta: bet };
  }

  if (playerEval.total > dealerEval.total) {
    return { outcome: 'win', netDelta: bet };
  }

  if (playerEval.total < dealerEval.total) {
    return { outcome: 'loss', netDelta: -bet };
  }

  return { outcome: 'push', netDelta: 0 };
}

/** Run N-hand Monte Carlo simulation with Web Crypto Fisher-Yates shoe reshuffling at 75% penetration. */
export function runMonteCarloSimulation(
  rules: TableRules,
  strategy: SimStrategyMode,
  handsCount = 1000,
  unitBet = 10,
): SimulationStats {
  const cutThreshold = Math.max(15, Math.floor(rules.decks * 52 * 0.25));
  let shoeSerial = 1;
  let shoe = createShoe(rules.decks, shoeSerial);

  const draw = (): PlayingCard => {
    if (shoe.length === 0) {
      shoeSerial += 1;
      shoe = createShoe(rules.decks, shoeSerial);
    }
    return shoe.pop() as PlayingCard;
  };

  let totalWagered = 0;
  let wins = 0;
  let losses = 0;
  let pushes = 0;
  let blackjacks = 0;
  let playerBusts = 0;
  let dealerBusts = 0;
  let netCredits = 0;
  let resolvedHands = 0;

  for (let round = 0; round < handsCount; round++) {
    if (shoe.length < cutThreshold) {
      shoeSerial += 1;
      shoe = createShoe(rules.decks, shoeSerial);
    }

    const p1 = draw();
    const d1 = draw();
    const p2 = draw();
    const d2 = draw();

    const dealerCards: PlayingCard[] = [d1, d2];
    const initialPlayerEval = evaluateHand([p1, p2], false);
    const initialDealerEval = evaluateHand(dealerCards, false);

    // Natural blackjack check
    if (initialPlayerEval.isBlackjack || initialDealerEval.isBlackjack) {
      totalWagered += unitBet;
      resolvedHands += 1;
      const { outcome, netDelta } = settleHandOutcome([p1, p2], dealerCards, unitBet, rules.payout, false);
      netCredits += netDelta;
      if (outcome === 'blackjack') {
        wins += 1;
        blackjacks += 1;
      } else if (outcome === 'push') {
        pushes += 1;
      } else {
        losses += 1;
      }
      continue;
    }

    // Play out hand(s)
    const activeHands: { cards: PlayingCard[]; bet: number; isSplit: boolean }[] = [
      { cards: [p1, p2], bet: unitBet, isSplit: false },
    ];

    // Check split once for basic strategy
    if (strategy === 'basic' && p1.rank === p2.rank) {
      const rec = getBasicStrategyRecommendation([p1, p2], d1, rules, { canDouble: true, canSplit: true });
      if (rec.action === 'split') {
        activeHands.splice(
          0,
          1,
          { cards: [p1, draw()], bet: unitBet, isSplit: true },
          { cards: [p2, draw()], bet: unitBet, isSplit: true },
        );
      }
    }

    let anyLiveHand = false;

    for (const hand of activeHands) {
      // Split aces receive one card only under standard rules
      if (hand.isSplit && hand.cards[0].rank === 'A') {
        anyLiveHand = true;
        continue;
      }

      let safety = 0;
      while (safety < 12) {
        safety += 1;
        const evalNow = evaluateHand(hand.cards, hand.isSplit);
        if (evalNow.isBust || evalNow.total === 21) break;

        if (strategy === 'mimicDealer') {
          if (shouldDealerHit(hand.cards, rules.dealerRule)) {
            hand.cards.push(draw());
          } else {
            break;
          }
        } else {
          const canDouble = hand.cards.length === 2;
          const rec = getBasicStrategyRecommendation(hand.cards, d1, rules, {
            canDouble,
            canSplit: false,
          });

          if (rec.action === 'stand') {
            break;
          } else if (rec.action === 'double' && canDouble) {
            hand.bet *= 2;
            hand.cards.push(draw());
            break;
          } else {
            hand.cards.push(draw());
          }
        }
      }

      if (!evaluateHand(hand.cards, hand.isSplit).isBust) {
        anyLiveHand = true;
      }
    }

    // Dealer plays only if at least one player hand is not busted
    if (anyLiveHand) {
      let dSafety = 0;
      while (dSafety < 12 && shouldDealerHit(dealerCards, rules.dealerRule)) {
        dSafety += 1;
        dealerCards.push(draw());
      }
    }

    const dealerFinalEval = evaluateHand(dealerCards, false);
    if (anyLiveHand && dealerFinalEval.isBust) {
      dealerBusts += 1;
    }

    for (const hand of activeHands) {
      totalWagered += hand.bet;
      resolvedHands += 1;
      const { outcome, netDelta } = settleHandOutcome(
        hand.cards,
        dealerCards,
        hand.bet,
        rules.payout,
        hand.isSplit,
      );
      netCredits += netDelta;

      if (outcome === 'bust') {
        playerBusts += 1;
        losses += 1;
      } else if (outcome === 'win' || outcome === 'blackjack') {
        wins += 1;
        if (outcome === 'blackjack') blackjacks += 1;
      } else if (outcome === 'push') {
        pushes += 1;
      } else {
        losses += 1;
      }
    }
  }

  const denom = Math.max(1, resolvedHands);
  const theoreticalEdgePct =
    strategy === 'basic'
      ? getTheoreticalHouseEdge(rules).houseEdgePct
      : Number((5.48 + (rules.payout === '6:5' ? 1.39 : 0)).toFixed(2));

  const observedEdgePct = totalWagered > 0 ? Number(((-netCredits / totalWagered) * 100).toFixed(2)) : 0;

  return {
    strategy,
    handsPlayed: resolvedHands,
    totalWagered,
    wins,
    losses,
    pushes,
    blackjacks,
    playerBusts,
    dealerBusts,
    netCredits,
    winRatePct: Number(((wins / denom) * 100).toFixed(1)),
    pushRatePct: Number(((pushes / denom) * 100).toFixed(1)),
    lossRatePct: Number(((losses / denom) * 100).toFixed(1)),
    bustRatePct: Number(((playerBusts / denom) * 100).toFixed(1)),
    observedEdgePct,
    theoreticalEdgePct,
  };
}

export function runComparativeMonteCarlo(
  rules: TableRules,
  handsPerStrategy = 1000,
  unitBet = 10,
): ComparativeSimulationResult {
  return {
    handsPerStrategy,
    unitBet,
    rules,
    basic: runMonteCarloSimulation(rules, 'basic', handsPerStrategy, unitBet),
    mimicDealer: runMonteCarloSimulation(rules, 'mimicDealer', handsPerStrategy, unitBet),
  };
}
