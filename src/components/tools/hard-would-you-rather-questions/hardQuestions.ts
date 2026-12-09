import { shuffle } from '@/utils/random';

/** 题目分类（顺序即页面上的显示顺序），对应文案 ui.questions.<分类> */
export const CATEGORIES = ['life', 'powers', 'money', 'people', 'future'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;
export const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];

export type Choice = 'a' | 'b';

/** 一道题：两个选项，以及选完之后才显示的专属追问 */
export interface Question {
  a: string;
  b: string;
  twist: string;
}

export type QuestionBank = Record<Category, Question[]>;

export interface QuestionRef {
  category: Category;
  index: number;
}

/** 一道答过的题：看追问之前的选择，和最后的选择 */
export interface Answer {
  ref: QuestionRef;
  first: Choice;
  final: Choice;
}

export const hasChanged = (answer: Answer): boolean => answer.first !== answer.final;

export const refKey = ({ category, index }: QuestionRef): string => `${category}:${index}`;

/** 按分类展开成题目引用列表（未洗牌，顺序固定） */
export function buildPool(bank: QuestionBank, filter: CategoryFilter): QuestionRef[] {
  const categories = filter === 'all' ? CATEGORIES : [filter];
  return categories.flatMap((category) => bank[category].map((_, index) => ({ category, index })));
}

export interface DrawResult {
  ref: QuestionRef;
  /** 更新后的「已出现」题目 */
  seen: string[];
  /** 这一范围的题已全部出现过，重新开始 */
  isRestarted: boolean;
}

/** 从范围内抽一道没出现过的题，避开上一题；全部出现过后重新开始 */
export function drawQuestion(
  pool: QuestionRef[],
  seen: string[],
  previous?: QuestionRef
): DrawResult {
  const candidates = pool.filter((ref) => !previous || refKey(ref) !== refKey(previous));
  const unseen = candidates.filter((ref) => !seen.includes(refKey(ref)));
  const isRestarted = unseen.length === 0;
  const [ref] = shuffle(isRestarted ? candidates : unseen);

  const poolKeys = pool.map(refKey);
  const kept = isRestarted ? seen.filter((key) => !poolKeys.includes(key)) : seen;
  return { ref, seen: [...kept, refKey(ref)], isRestarted };
}
