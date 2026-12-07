import { randomInt, shuffle } from '@/utils/random';

/** 题目分类（顺序即页面上的显示顺序），对应文案 ui.questions.<分类> */
export const CATEGORIES = ['animals', 'food', 'superpowers', 'school', 'silly'] as const;
export type Category = (typeof CATEGORIES)[number];
export type CategoryFilter = 'all' | Category;
export const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];

/** younger 约 4–7 岁，older 约 8–12 岁 */
export const AGES = ['younger', 'older'] as const;
export type Age = (typeof AGES)[number];
export type AgeFilter = 'all' | Age;
export const AGE_FILTERS: AgeFilter[] = ['all', ...AGES];

/**
 * 年龄标注（各语言共用）：每个分类的题目按年龄排列，前 N 道适合 younger，其余适合 older。
 * 调整题目顺序或增删题目时，17 种语言的题库要同步修改。
 */
const YOUNGER_COUNT: Record<Category, number> = {
  animals: 12,
  food: 12,
  superpowers: 12,
  school: 12,
  silly: 12,
};

export interface Question {
  a: string;
  b: string;
}

export type QuestionBank = Record<Category, Question[]>;

export interface QuestionRef {
  category: Category;
  index: number;
}

export const ageOf = ({ category, index }: QuestionRef): Age =>
  index < YOUNGER_COUNT[category] ? 'younger' : 'older';

/** 按分类和年龄展开成题目引用列表（未洗牌，顺序固定） */
export function buildPool(
  bank: QuestionBank,
  category: CategoryFilter,
  age: AgeFilter
): QuestionRef[] {
  const categories = category === 'all' ? CATEGORIES : [category];
  return categories
    .flatMap((item) => bank[item].map((_, index) => ({ category: item, index })))
    .filter((ref) => age === 'all' || ageOf(ref) === age);
}

/** 洗牌；若新牌堆第一题就是刚显示的题，把它换到后面，避免连续重复 */
export function shuffleDeck(pool: QuestionRef[], previous?: QuestionRef): QuestionRef[] {
  const deck = shuffle(pool);
  if (
    previous &&
    deck.length > 1 &&
    deck[0].category === previous.category &&
    deck[0].index === previous.index
  ) {
    const swapIndex = 1 + randomInt(deck.length - 1);
    [deck[0], deck[swapIndex]] = [deck[swapIndex], deck[0]];
  }
  return deck;
}

/** 把选项填进「{a} 或 {b}」句式前的处理：德语、波兰语的选项 A 以从句结尾时，连词前要补逗号 */
export function toSentenceArgs({ a, b }: Question, locale: string): { a: string; b: string } {
  const endsWithClause = (locale === 'de' || locale === 'pl') && a.includes(',');
  return { a: endsWithClause ? `${a},` : a, b };
}

export interface PrintSection {
  title: string;
  questions: Question[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 打印页：每题一行，两个选项前各有一个可以打勾的方框 */
export function buildPrintHtml(
  title: string,
  prompt: string,
  sections: PrintSection[],
  lang: string,
  dir: string
): string {
  const option = (text: string) =>
    `<span class="option"><span class="box"></span><span>${escapeHtml(text)}</span></span>`;
  const body = sections
    .map(
      (section) =>
        `<h2>${escapeHtml(section.title)}</h2><ol>${section.questions
          .map(({ a, b }) => `<li><div class="row">${option(a)}${option(b)}</div></li>`)
          .join('')}</ol>`
    )
    .join('');

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
@page { margin: 14mm; }
* { box-sizing: border-box; }
body { margin: 0; padding: 12px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; font-size: 14px; line-height: 1.4; }
h1 { font-size: 20px; margin: 0; }
p { margin: 4px 0 0; font-size: 16px; }
h2 { font-size: 16px; margin: 18px 0 4px; break-after: avoid; }
ol { margin: 0; padding-inline-start: 28px; }
li { padding: 6px 0; border-bottom: 1px solid #E5E7EB; break-inside: avoid; }
.row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.option { display: flex; gap: 8px; overflow-wrap: anywhere; }
.box { flex: none; width: 14px; height: 14px; margin-top: 3px; border: 1.5px solid #374151; border-radius: 3px; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(prompt)}</p>
${body}
<script>
window.addEventListener('load', function () {
  window.focus();
  window.print();
});
</script>
</body>
</html>`;
}
