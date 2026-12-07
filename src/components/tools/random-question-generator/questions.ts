import { randomInt, shuffle } from '@/utils/random';

/** 题库分类，对应文案 ui.questions.<分类>（顺序即页面显示顺序） */
export const CATEGORIES = ['icebreakers', 'funny', 'deep', 'classroom', 'work', 'family'] as const;
export type Category = (typeof CATEGORIES)[number];

/** 筛选：全部、单个分类，或只用自己添加的问题 */
export type Filter = 'all' | Category | 'custom';

export type QuestionBank = Record<Category, string[]>;

export interface Question {
  /** 唯一标识，用于记录是否已经出过 */
  key: string;
  category: Category | 'custom';
  text: string;
}

/** 按筛选条件展开题目；自己添加的问题会混入任何分类 */
export function buildPool(bank: QuestionBank, filter: Filter, custom: string[]): Question[] {
  const categories = filter === 'all' ? CATEGORIES : CATEGORIES.filter((item) => item === filter);
  const own = Array.from(new Set(custom)).map(
    (text): Question => ({ key: `custom:${text}`, category: 'custom', text })
  );
  return categories
    .flatMap((category) =>
      bank[category].map((text, index): Question => ({ key: `${category}:${index}`, category, text }))
    )
    .concat(own);
}

export interface QuestionDraw {
  questions: Question[];
  /** 已出过的题（各分类共用，切换分类后也不会重复） */
  used: Set<string>;
  /** 本次抽题时题目已用完并重新洗牌 */
  reshuffled: boolean;
}

/**
 * 从没出过的题里随机抽 count 道。剩余不足时先出完剩余的，
 * 再重新洗牌补足，并尽量避开正在显示的题。
 */
export function drawQuestions(
  pool: Question[],
  used: ReadonlySet<string>,
  count: number,
  current: Question[]
): QuestionDraw {
  const fresh = shuffle(pool.filter(({ key }) => !used.has(key)));
  const nextUsed = new Set(Array.from(used));

  let questions = fresh.slice(0, count);
  const reshuffled = questions.length < count && pool.length > questions.length;
  if (reshuffled) {
    const currentKeys = new Set(current.map(({ key }) => key));
    const seen = shuffle(pool.filter(({ key }) => used.has(key)));
    const refill = [
      ...seen.filter(({ key }) => !currentKeys.has(key)),
      ...seen.filter(({ key }) => currentKeys.has(key)),
    ];
    questions = questions.concat(refill.slice(0, count - questions.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }
  questions.forEach(({ key }) => nextUsed.add(key));
  return { questions, used: nextUsed, reshuffled };
}

/** 名单中本轮还没被点到的人（允许重名，按出现次数扣减） */
export function peopleLeft(names: string[], answered: string[]): string[] {
  const done = [...answered];
  return names.filter((name) => {
    const index = done.indexOf(name);
    if (index < 0) return true;
    done.splice(index, 1);
    return false;
  });
}

/** 随机点 count 个人：所有人轮完一遍才开始下一轮，且换轮时不会连续点到同一个人 */
export function drawPeople(
  names: string[],
  answered: string[],
  count: number,
  previous?: string
): { people: string[]; answered: string[] } {
  if (names.length === 0) return { people: [], answered: [] };
  let queue = shuffle(peopleLeft(names, answered));
  let done = answered;
  let last = previous;
  const people: string[] = [];

  while (people.length < count) {
    if (queue.length === 0) {
      queue = shuffle(names);
      done = [];
      if (queue.length > 1 && queue[0] === last) {
        const swapIndex = 1 + randomInt(queue.length - 1);
        [queue[0], queue[swapIndex]] = [queue[swapIndex], queue[0]];
      }
    }
    last = queue[0];
    queue = queue.slice(1);
    done = [...done, last];
    people.push(last);
  }
  return { people, answered: done };
}

export interface PrintSection {
  title: string;
  lines: string[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 打印页：带编号的问题清单 */
export function buildPrintHtml(sections: PrintSection[], lang: string, dir: string): string {
  const body = sections
    .map(
      ({ title, lines }) =>
        `<h1>${escapeHtml(title)}</h1><ol>${lines
          .map((line) => `<li dir="auto">${escapeHtml(line)}</li>`)
          .join('')}</ol>`
    )
    .join('');

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(sections[0]?.title ?? '')}</title>
<style>
@page { margin: 15mm; }
body { margin: 0; padding: 12px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; }
h1 { font-size: 20px; margin: 0 0 12px; break-after: avoid; }
h1:not(:first-child) { margin-top: 28px; }
ol { margin: 0; padding-inline-start: 2.2em; }
li { margin-bottom: 10px; font-size: 15px; line-height: 1.45; overflow-wrap: anywhere; break-inside: avoid; }
</style>
</head>
<body>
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
