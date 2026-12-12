import { randomInt, shuffle } from '@/utils/random';

export type SecondRange = '10' | '12';
export type ProblemStyle = 'standard' | 'missing' | 'mixed';
export type MissingSlot = 'none' | 'left' | 'right';
export type TablePresetId = 'all' | 'starter' | 'intermediate' | 'challenge';

export interface MultiplicationProblem {
  id: number;
  a: number;
  b: number;
  product: number;
  missing: MissingSlot;
  answer: number;
}

export interface GenerateMultiplicationOptions {
  tables: readonly number[];
  secondMax: 10 | 12;
  count: number;
  style: ProblemStyle;
  avoidDuplicates: boolean;
  startId?: number;
}

export type GradeStatus = 'correct' | 'incorrect' | 'unanswered';

export interface MultiplicationGradeSummary {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  statuses: Record<number, GradeStatus>;
}

export const ALL_TABLES: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const TABLE_PRESETS: Record<TablePresetId, readonly number[]> = {
  all: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  starter: [1, 2, 3, 4, 5],
  intermediate: [6, 7, 8, 9],
  challenge: [10, 11, 12],
};

export const MIN_PROBLEM_COUNT = 10;
export const MAX_PROBLEM_COUNT = 50;
export const DEFAULT_PROBLEM_COUNT = 20;

/** 规范化已选乘法表（去重、限制在 1–12 并升序排列），为空时回退至入门 2–9 */
export function normalizeTables(tables: readonly number[]): number[] {
  const unique = Array.from(
    new Set(tables.filter((n) => Number.isInteger(n) && n >= 1 && n <= 12))
  ).sort((x, y) => x - y);
  return unique.length > 0 ? unique : [2, 3, 4, 5, 6, 7, 8, 9];
}

/** 构造所有有序乘数对 (a, b) 题池 */
export function buildFactorPool(
  tables: readonly number[],
  secondMax: 10 | 12
): Array<{ a: number; b: number }> {
  const safeTables = normalizeTables(tables);
  const pool: Array<{ a: number; b: number }> = [];
  for (const a of safeTables) {
    for (let b = 1; b <= secondMax; b += 1) {
      pool.push({ a, b });
    }
  }
  return pool;
}

/** 根据题型决定缺失项位置 */
function pickMissingSlot(style: ProblemStyle): MissingSlot {
  if (style === 'standard') return 'none';
  if (style === 'missing') return randomInt(2) === 0 ? 'right' : 'left';
  // mixed: 50% 标准乘法，50% 逆向填空（左右各半）
  if (randomInt(2) === 0) return 'none';
  return randomInt(2) === 0 ? 'right' : 'left';
}

/**
 * 基于 Web Crypto（randomInt / shuffle）生成乘法练习题批次：
 * - 开启 avoidDuplicates 时使用 Fisher-Yates 无偏洗牌遍历题池；
 *   当题量 <= 题池大小时严格零重复；当题量 > 题池大小时按轮次重新洗牌并尽量避免相邻重复。
 * - 关闭 avoidDuplicates 时每题独立均匀有放回采样。
 */
export function generateMultiplicationBatch(
  options: GenerateMultiplicationOptions
): MultiplicationProblem[] {
  const count = Math.min(MAX_PROBLEM_COUNT, Math.max(MIN_PROBLEM_COUNT, Math.round(options.count)));
  const pool = buildFactorPool(options.tables, options.secondMax);
  const selectedPairs: Array<{ a: number; b: number }> = [];

  if (options.avoidDuplicates) {
    while (selectedPairs.length < count) {
      const round = shuffle(pool);
      // 跨轮衔接时尽量避免最后一题与新一轮首题完全一致
      if (
        selectedPairs.length > 0 &&
        round.length > 1 &&
        round[0].a === selectedPairs[selectedPairs.length - 1].a &&
        round[0].b === selectedPairs[selectedPairs.length - 1].b
      ) {
        const swapIdx = 1 + randomInt(round.length - 1);
        [round[0], round[swapIdx]] = [round[swapIdx], round[0]];
      }
      for (const pair of round) {
        selectedPairs.push(pair);
        if (selectedPairs.length >= count) break;
      }
    }
  } else {
    for (let i = 0; i < count; i += 1) {
      selectedPairs.push(pool[randomInt(pool.length)]);
    }
  }

  let nextId = options.startId ?? 1;
  return selectedPairs.map(({ a, b }) => {
    const product = a * b;
    const missing = pickMissingSlot(options.style);
    const answer = missing === 'none' ? product : missing === 'right' ? b : a;
    const id = nextId;
    nextId += 1;
    return { id, a, b, product, missing, answer };
  });
}

/** 格式化未作答题目纯文本（如 7 × 8 = ___ 或 7 × ___ = 56） */
export function formatProblemPrompt(problem: MultiplicationProblem): string {
  if (problem.missing === 'left') return `___ × ${problem.b} = ${problem.product}`;
  if (problem.missing === 'right') return `${problem.a} × ___ = ${problem.product}`;
  return `${problem.a} × ${problem.b} = ___`;
}

/** 格式化完整解答算式（如 7 × 8 = 56） */
export function formatProblemSolution(problem: MultiplicationProblem): string {
  return `${problem.a} × ${problem.b} = ${problem.product}`;
}

/** 规范化全角数字、阿拉伯-印地数字与波斯数字为 ASCII 数字并解析非负整数 */
export function parseStudentInteger(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[٠-٩]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x0660 + 48))
    .replace(/[۰-۹]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x06f0 + 48));

  if (!normalized || !/^\d+$/.test(normalized)) return null;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/** 批改整套乘法练习题并返回精确得分与逐题状态 */
export function gradeMultiplicationBatch(
  problems: readonly MultiplicationProblem[],
  userAnswers: Readonly<Record<number, string>>
): MultiplicationGradeSummary {
  const statuses: Record<number, GradeStatus> = {};
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  for (const problem of problems) {
    const raw = userAnswers[problem.id] ?? '';
    if (!raw.trim()) {
      statuses[problem.id] = 'unanswered';
      unanswered += 1;
      continue;
    }
    const parsed = parseStudentInteger(raw);
    if (parsed !== null && parsed === problem.answer) {
      statuses[problem.id] = 'correct';
      correct += 1;
    } else {
      statuses[problem.id] = 'incorrect';
      incorrect += 1;
    }
  }

  const total = problems.length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    incorrect,
    unanswered,
    accuracy,
    statuses,
  };
}

/** 判断当前已选表集合是否与某个预设完全一致 */
export function detectActivePreset(tables: readonly number[]): TablePresetId | null {
  const sorted = normalizeTables(tables);
  for (const presetId of ['all', 'starter', 'intermediate', 'challenge'] as const) {
    const preset = TABLE_PRESETS[presetId];
    if (preset.length === sorted.length && preset.every((val, idx) => val === sorted[idx])) {
      return presetId;
    }
  }
  return null;
}
