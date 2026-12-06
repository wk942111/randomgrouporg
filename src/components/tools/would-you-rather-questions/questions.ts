/** 二选一问题的分类（顺序即页面上的显示顺序） */
export const CATEGORIES = ['kids', 'funny', 'deep', 'icebreaker'] as const;

export type Category = (typeof CATEGORIES)[number];

/** 分类筛选：全部或单个分类 */
export type CategoryFilter = 'all' | Category;

/** 一道题的两个选项（来自文案 ui.questions.<分类>） */
export interface Question {
  a: string;
  b: string;
}

/** 牌堆中的一张牌：题目所在分类和在该分类数组中的下标 */
export interface QuestionRef {
  category: Category;
  index: number;
}

export type QuestionBank = Record<Category, Question[]>;

/** 把题库按筛选条件展开成题目引用列表（未洗牌，顺序固定） */
export function buildPool(bank: QuestionBank, filter: CategoryFilter): QuestionRef[] {
  const categories = filter === 'all' ? CATEGORIES : [filter];
  return categories.flatMap((category) =>
    (bank[category] ?? []).map((_, index) => ({ category, index }))
  );
}

export function isSameRef(left: QuestionRef | undefined, right: QuestionRef | undefined): boolean {
  return !!left && !!right && left.category === right.category && left.index === right.index;
}

// 匹配第一个字母或数字（Unicode 属性转义，用构造函数避免 ES2017 编译目标下的正则语法检查）
const FIRST_LETTER = new RegExp('[\\p{L}\\p{N}]', 'u');

/** 首字母大写（跳过开头的「¿」「¡」等标点；中日韩等无大小写的文字不受影响） */
export function capitalizeFirst(text: string, locale: string): string {
  const index = text.search(FIRST_LETTER);
  if (index < 0) return text;
  const letter = text.charAt(index);
  let upper: string;
  try {
    upper = letter.toLocaleUpperCase(locale);
  } catch {
    upper = letter.toUpperCase();
  }
  return text.slice(0, index) + upper + text.slice(index + 1);
}
