import { randomInt, shuffle } from '@/utils/random';

export const SUITS = ['wands', 'cups', 'swords', 'pentacles'] as const;
export type Suit = (typeof SUITS)[number];

/** 牌组分组：大阿卡纳 + 四种花色 */
export const GROUPS = ['major', ...SUITS] as const;
export type Group = (typeof GROUPS)[number];

export interface TarotCard {
  group: Group;
  /** 组内序号：大阿卡纳 0–21（即牌的编号）；小阿卡纳 0=王牌，1–9=二到十，10–13=侍从、骑士、王后、国王 */
  index: number;
}

export interface DrawnCard {
  card: TarotCard;
  reversed: boolean;
}

/** 大阿卡纳 22 张，按通行的莱德-韦特体系编号（力量 8、正义 11）；每种花色 14 张 */
export const groupSize = (group: Group) => (group === 'major' ? 22 : 14);

export const cardsOf = (group: Group): TarotCard[] =>
  Array.from({ length: groupSize(group) }, (_, index) => ({ group, index }));

export const FULL_DECK: TarotCard[] = GROUPS.flatMap(cardsOf);

/** 从牌组中不重复地抽牌；允许逆位时，每张牌正位、逆位的机会各一半 */
export function drawCards(pool: TarotCard[], count: number, allowReversed: boolean): DrawnCard[] {
  return shuffle(pool)
    .slice(0, count)
    .map((card) => ({ card, reversed: allowReversed && randomInt(2) === 1 }));
}
