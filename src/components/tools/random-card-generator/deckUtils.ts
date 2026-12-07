import { randomInt, shuffle } from '@/utils/random';

export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'] as const;
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const JOKERS = ['red', 'black'] as const;

export type Suit = (typeof SUITS)[number];
export type Rank = (typeof RANKS)[number];
export type JokerColor = (typeof JOKERS)[number];

/** deck 表示来自第几副牌（从 0 开始），多副牌时用来区分相同牌面 */
export type Card =
  | { kind: 'suit'; suit: Suit; rank: Rank; deck: number }
  | { kind: 'joker'; color: JokerColor; deck: number };

export interface DeckSettings {
  /** 副数 */
  decks: number;
  /** 是否加入大小王（每副 2 张） */
  jokers: boolean;
  /** 保留的花色，至少一种 */
  suits: Suit[];
}

export const MIN_DECKS = 1;
export const MAX_DECKS = 8;
export const MAX_DRAW = 52;

/** 按设置生成未洗的完整牌堆 */
export function buildDeck({ decks, jokers, suits }: DeckSettings): Card[] {
  const cards: Card[] = [];
  for (let deck = 0; deck < decks; deck++) {
    for (const suit of SUITS) {
      if (!suits.includes(suit)) continue;
      for (const rank of RANKS) cards.push({ kind: 'suit', suit, rank, deck });
    }
    if (jokers) {
      for (const color of JOKERS) cards.push({ kind: 'joker', color, deck });
    }
  }
  return cards;
}

/** 完整牌堆的张数 */
export function deckSize({ decks, jokers, suits }: DeckSettings): number {
  return decks * (suits.length * RANKS.length + (jokers ? JOKERS.length : 0));
}

export function createPile(settings: DeckSettings): Card[] {
  return shuffle(buildDeck(settings));
}

/** 不放回：从洗好的牌堆顶部依次发牌，返回抽到的牌和剩余牌堆 */
export function dealCards(pile: readonly Card[], count: number): { cards: Card[]; rest: Card[] } {
  return { cards: pile.slice(0, count), rest: pile.slice(count) };
}

/** 放回：每一张都从完整牌堆中独立抽取，可能重复 */
export function drawWithReplacement(deck: readonly Card[], count: number): Card[] {
  return Array.from({ length: count }, () => deck[randomInt(deck.length)]);
}
