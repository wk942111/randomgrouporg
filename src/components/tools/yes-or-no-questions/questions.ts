import { randomInt } from '@/utils/random';

/** 题库分类，对应文案 ui.questions.<分类>（顺序即页面显示顺序） */
export const CATEGORIES = ['fun', 'friends', 'kids', 'classroom', 'work', 'deep'] as const;
export type Category = (typeof CATEGORIES)[number];
export type Filter = 'all' | Category;

export type QuestionBank = Record<Category, string[]>;

export interface Question {
  /** 唯一标识，用于记录是否已经出过 */
  key: string;
  category: Category;
  text: string;
}

export type Answer = 'yes' | 'no';
export type Tally = Record<Answer, number>;

/** 一道题的记录：回答模式是 1:0 或 0:1，投票模式是举手人数，猜一猜模式另有 guess */
export interface Entry {
  question: Question;
  tally: Tally;
  guess?: Answer;
}

export function buildPool(bank: QuestionBank, filter: Filter): Question[] {
  return CATEGORIES.filter((category) => filter === 'all' || category === filter).flatMap(
    (category) =>
      bank[category].map((text, index): Question => ({ key: `${category}:${index}`, category, text }))
  );
}

export interface QuestionDraw {
  question: Question;
  /** 已出过的题（各分类共用，切换分类后也不会重复） */
  used: Set<string>;
  /** 本次抽题时题目已用完并重新开始 */
  reshuffled: boolean;
}

/**
 * 从没出过的题里随机抽一道；全部出过才重新开始，
 * 重新开始时尽量避开本轮已出现的题（recent，最后一项是刚才那题）。
 */
export function drawQuestion(
  pool: Question[],
  used: ReadonlySet<string>,
  recent: string[]
): QuestionDraw {
  const nextUsed = new Set(Array.from(used));
  let candidates = pool.filter(({ key }) => !used.has(key));
  const reshuffled = candidates.length === 0;
  if (reshuffled) {
    pool.forEach(({ key }) => nextUsed.delete(key));
    candidates = pool.filter(({ key }) => !recent.includes(key));
    if (candidates.length === 0) {
      candidates = pool.filter(({ key }) => key !== recent[recent.length - 1]);
    }
  }
  const question = candidates[randomInt(candidates.length)];
  nextUsed.add(question.key);
  return { question, used: nextUsed, reshuffled };
}

/** “是”所占的百分比（整数），没有票时为 0 */
export function yesPercent({ yes, no }: Tally): number {
  const total = yes + no;
  return total === 0 ? 0 : Math.round((yes / total) * 100);
}

/** 回答和猜一猜模式下，这道题的实际答案 */
export function answerOf({ tally }: Entry): Answer {
  return tally.yes > 0 ? 'yes' : 'no';
}
