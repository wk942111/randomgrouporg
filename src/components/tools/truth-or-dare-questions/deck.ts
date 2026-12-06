import { shuffle } from '@/utils/random';

/** 题目分类（顺序即界面显示顺序） */
export const CATEGORIES = ['kids', 'teens', 'party'] as const;
export type Category = (typeof CATEGORIES)[number];

export type QuestionType = 'truth' | 'dare';

/** 一副洗好的“牌”：order 是题目下标的随机排列，pos 是下一张的位置 */
export interface Deck {
  order: number[];
  pos: number;
}

function createOrder(size: number, avoidFirst?: number): number[] {
  const order = shuffle(Array.from({ length: size }, (_, index) => index));
  // 重洗后避免第一张与上一轮最后一张相同
  if (avoidFirst !== undefined && size > 1 && order[0] === avoidFirst) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

/**
 * 从牌堆抽一张：不重复直到用完，用完后自动重洗。
 * reshuffled 表示这次抽牌前牌堆刚被重洗（用于提示用户）。
 */
export function drawFromDeck(
  deck: Deck | undefined,
  size: number
): { deck: Deck; index: number; reshuffled: boolean } {
  let current = deck;
  let reshuffled = false;

  if (!current || current.order.length !== size) {
    current = { order: createOrder(size), pos: 0 };
  } else if (current.pos >= size) {
    current = { order: createOrder(size, current.order[size - 1]), pos: 0 };
    reshuffled = true;
  }

  const index = current.order[current.pos];
  return { deck: { order: current.order, pos: current.pos + 1 }, index, reshuffled };
}

/** 牌堆中剩余未抽的数量 */
export function remainingInDeck(deck: Deck | undefined, size: number): number {
  if (!deck || deck.order.length !== size) return size;
  return Math.max(0, size - deck.pos);
}
