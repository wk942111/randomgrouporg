import { FULL_DECK, type Group, type TarotCard } from '../random-tarot-card-generator/deck';

export const ANSWERS = ['yes', 'no', 'maybe'] as const;
export type Answer = (typeof ANSWERS)[number];

/** 答案标签的颜色 */
export const ANSWER_CLASS: Record<Answer, string> = {
  yes: 'bg-green-50 text-green-800 border-green-200',
  no: 'bg-rose-50 text-rose-800 border-rose-200',
  maybe: 'bg-amber-50 text-amber-800 border-amber-200',
};

/** 正位答案，每个字符对应一张牌：y = 是，n = 否，m = 也许 */
const UPRIGHT: Record<Group, string> = {
  // 愚者 … 世界
  major: 'yymyymyyymymmnynnynyyy',
  // 王牌、二 … 十、侍从、骑士、王后、国王
  wands: 'ymyynymymnyyyy',
  cups: 'yyynnymnyyyyyy',
  swords: 'ymnmnmnnnnmmmm',
  pentacles: 'ymymnymyyyyyyy',
};

const FROM_CODE: Record<string, Answer> = { y: 'yes', n: 'no', m: 'maybe' };
const FLIPPED: Record<Answer, Answer> = { yes: 'no', no: 'yes', maybe: 'maybe' };

/** 正位用牌本身的答案；逆位时“是”“否”互换，“也许”不变 */
export function answerOf({ group, index }: TarotCard, reversed: boolean): Answer {
  const upright = FROM_CODE[UPRIGHT[group][index]];
  return reversed ? FLIPPED[upright] : upright;
}

/** 78 张牌正位时三种答案各有多少张 */
export function countUprightAnswers(): Record<Answer, number> {
  const counts = { yes: 0, no: 0, maybe: 0 };
  FULL_DECK.forEach((card) => {
    counts[answerOf(card, false)] += 1;
  });
  return counts;
}
