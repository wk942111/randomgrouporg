import { randomInt, shuffle } from '@/utils/random';

export type FractionOp = 'add' | 'sub' | 'mul' | 'div';
export type DifficultyPreset = 'like' | 'unlike' | 'advanced';
export type ProblemCount = 5 | 10 | 15 | 20 | 30;

export const ALL_OPS: readonly FractionOp[] = ['add', 'sub', 'mul', 'div'] as const;
export const PROBLEM_COUNTS: readonly ProblemCount[] = [5, 10, 15, 20, 30] as const;
export const DEFAULT_PROBLEM_COUNT: ProblemCount = 10;

export const OP_SYMBOLS: Record<FractionOp, string> = {
  add: '+',
  sub: '−',
  mul: '×',
  div: '÷',
};

export interface FractionValue {
  num: number;
  den: number;
}

export interface MixedParts {
  sign: 1 | -1;
  whole: number;
  num: number;
  den: number;
}

export interface FractionProblem {
  id: number;
  op: FractionOp;
  left: FractionValue;
  right: FractionValue;
  leftAsMixed: boolean;
  rightAsMixed: boolean;
  rawResult: FractionValue;
  simplified: FractionValue;
  gcdUsed: number;
  commonDenominator?: number;
  leftScaledNum?: number;
  rightScaledNum?: number;
  mixedParts: MixedParts | null;
}

export interface GenerateFractionOptions {
  ops: readonly FractionOp[];
  difficulty: DifficultyPreset;
  nonNegativeSub: boolean;
  count: ProblemCount;
  startId?: number;
}

export interface QuizFractionInput {
  num: string;
  den: string;
}

export type GradeStatus = 'correct' | 'equivalent' | 'incorrect' | 'unanswered';

export interface GradeSummary {
  correct: number;
  incorrect: number;
  unanswered: number;
  total: number;
  accuracy: number;
  statuses: Record<number, GradeStatus>;
}

/** 欧几里得算法求最大公约数（始终返回非负整数） */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/** 求最小公倍数 */
export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

/** 将分数化简为最简形式（保证分母 > 0；若分子为 0 则返回 0/1） */
export function simplifyFraction(num: number, den: number): { simplified: FractionValue; divisor: number } {
  if (den === 0) {
    return { simplified: { num: 0, den: 1 }, divisor: 1 };
  }
  const sign = den < 0 ? -1 : 1;
  const normNum = num * sign;
  const normDen = Math.abs(den);
  if (normNum === 0) {
    return { simplified: { num: 0, den: 1 }, divisor: normDen };
  }
  const divisor = gcd(normNum, normDen);
  return {
    simplified: { num: normNum / divisor, den: normDen / divisor },
    divisor,
  };
}

/** 将假分数拆分为带分数部分；真分数或整数返回 null */
export function toMixedParts(frac: FractionValue): MixedParts | null {
  const absNum = Math.abs(frac.num);
  if (frac.den <= 1 || absNum <= frac.den) return null;
  const whole = Math.floor(absNum / frac.den);
  const rem = absNum % frac.den;
  if (rem === 0) return null;
  return {
    sign: frac.num < 0 ? -1 : 1,
    whole,
    num: rem,
    den: frac.den,
  };
}

/** 区间 [min, max] 内的加密安全随机整数 */
function randomRange(min: number, max: number): number {
  if (max <= min) return min;
  return min + randomInt(max - min + 1);
}

/** 比较分数大小：left > right 返回正数，相等返回 0，小于返回负数 */
function compareFractions(a: FractionValue, b: FractionValue): number {
  return a.num * b.den - b.num * a.den;
}

/** 根据难度预设生成一对合法的左右分数操作数 */
function generateOperandPair(
  op: FractionOp,
  difficulty: DifficultyPreset,
  nonNegativeSub: boolean
): {
  left: FractionValue;
  right: FractionValue;
  leftAsMixed: boolean;
  rightAsMixed: boolean;
} {
  let left: FractionValue;
  let right: FractionValue;
  let leftAsMixed = false;
  let rightAsMixed = false;

  if (difficulty === 'like') {
    // 同分母基础：分母 2–10，真分数
    const den = randomRange(2, 10);
    const n1 = randomRange(1, den - 1);
    const n2 = randomRange(1, den - 1);
    left = { num: n1, den };
    right = { num: n2, den };
  } else if (difficulty === 'unlike') {
    // 异分母进阶：分母 2–12 且两分母不同，真分数
    const d1 = randomRange(2, 12);
    let d2 = randomRange(2, 12);
    if (d2 === d1) {
      d2 = d1 === 12 ? 2 : d1 + 1;
    }
    const n1 = randomRange(1, d1 - 1);
    const n2 = randomRange(1, d2 - 1);
    left = { num: n1, den: d1 };
    right = { num: n2, den: d2 };
  } else {
    // 高阶含假分数 / 带分数：分母 2–16，至少一个操作数为假分数/带分数
    const d1 = randomRange(2, 16);
    const d2 = randomRange(2, 16);
    const firstImproper = randomInt(3) !== 0; // 2/3 概率左边假分数
    const secondImproper = !firstImproper || randomInt(2) === 0;

    const buildAdvancedOperand = (den: number, makeImproper: boolean): { frac: FractionValue; asMixed: boolean } => {
      if (!makeImproper) {
        return { frac: { num: randomRange(1, den - 1), den }, asMixed: false };
      }
      const whole = randomRange(1, 3);
      const rem = randomRange(1, den - 1);
      return {
        frac: { num: whole * den + rem, den },
        asMixed: randomInt(2) === 0,
      };
    };

    const op1 = buildAdvancedOperand(d1, firstImproper);
    const op2 = buildAdvancedOperand(d2, secondImproper);
    left = op1.frac;
    right = op2.frac;
    leftAsMixed = op1.asMixed;
    rightAsMixed = op2.asMixed;
  }

  // 减法非负保护：若 left < right 则交换；若完全相等且分母允许，微调避免过多 0 结果
  if (op === 'sub' && nonNegativeSub) {
    if (compareFractions(left, right) < 0) {
      const tmp = left;
      left = right;
      right = tmp;
      const tmpMix = leftAsMixed;
      leftAsMixed = rightAsMixed;
      rightAsMixed = tmpMix;
    } else if (compareFractions(left, right) === 0 && left.den > 2) {
      if (left.num + 1 < left.den || difficulty === 'advanced') {
        left = { num: left.num + 1, den: left.den };
      } else if (right.num > 1) {
        right = { num: right.num - 1, den: right.den };
      }
    }
  }

  return { left, right, leftAsMixed, rightAsMixed };
}

/** 计算分数四则运算的未化简中间结果与最终化简结果 */
function buildProblem(
  id: number,
  op: FractionOp,
  left: FractionValue,
  right: FractionValue,
  leftAsMixed: boolean,
  rightAsMixed: boolean
): FractionProblem {
  let rawResult: FractionValue;
  let commonDenominator: number | undefined;
  let leftScaledNum: number | undefined;
  let rightScaledNum: number | undefined;

  if (op === 'add' || op === 'sub') {
    commonDenominator = lcm(left.den, right.den);
    leftScaledNum = left.num * (commonDenominator / left.den);
    rightScaledNum = right.num * (commonDenominator / right.den);
    const combinedNum = op === 'add' ? leftScaledNum + rightScaledNum : leftScaledNum - rightScaledNum;
    rawResult = { num: combinedNum, den: commonDenominator };
  } else if (op === 'mul') {
    rawResult = { num: left.num * right.num, den: left.den * right.den };
  } else {
    // 除法：乘以右操作数的倒数
    rawResult = { num: left.num * right.den, den: left.den * right.num };
  }

  const { simplified, divisor } = simplifyFraction(rawResult.num, rawResult.den);
  const mixedParts = toMixedParts(simplified);

  return {
    id,
    op,
    left,
    right,
    leftAsMixed,
    rightAsMixed,
    rawResult,
    simplified,
    gcdUsed: divisor,
    commonDenominator,
    leftScaledNum,
    rightScaledNum,
    mixedParts,
  };
}

/** 批量生成去重随机分数练习题 */
export function generateFractionBatch(options: GenerateFractionOptions): FractionProblem[] {
  const activeOps: FractionOp[] = options.ops.length > 0 ? [...options.ops] : ['add'];
  const startId = options.startId ?? 1;
  const problems: FractionProblem[] = [];
  const seenKeys = new Set<string>();

  // 当选择多种运算时，先按轮次均衡分配运算再洗牌，避免随机偏移集中在单一运算
  const opPlan: FractionOp[] = [];
  for (let i = 0; i < options.count; i++) {
    opPlan.push(activeOps[i % activeOps.length]);
  }
  const shuffledOps = shuffle(opPlan);

  for (let i = 0; i < options.count; i++) {
    const op = shuffledOps[i];
    let chosen: ReturnType<typeof generateOperandPair> | null = null;

    for (let attempt = 0; attempt < 24; attempt++) {
      const candidate = generateOperandPair(op, options.difficulty, options.nonNegativeSub);
      const key = `${op}:${candidate.left.num}/${candidate.left.den}:${candidate.right.num}/${candidate.right.den}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        chosen = candidate;
        break;
      }
      chosen = candidate;
    }

    if (chosen) {
      problems.push(
        buildProblem(
          startId + i,
          op,
          chosen.left,
          chosen.right,
          chosen.leftAsMixed,
          chosen.rightAsMixed
        )
      );
    }
  }

  return problems;
}

/** 将分数格式化为纯文本（如 "3/4"、"1 3/4"、"2" 或 "0"） */
export function formatFractionText(frac: FractionValue, asMixed = false): string {
  if (frac.num === 0) return '0';
  if (frac.den === 1) return String(frac.num);
  if (asMixed) {
    const mixed = toMixedParts(frac);
    if (mixed) {
      const signStr = mixed.sign < 0 ? '-' : '';
      return `${signStr}${mixed.whole} ${mixed.num}/${mixed.den}`;
    }
  }
  return `${frac.num}/${frac.den}`;
}

/** 格式化题目纯文本（如 "2/3 + 1/4 = ?"） */
export function formatProblemPrompt(problem: FractionProblem): string {
  const leftStr = formatFractionText(problem.left, problem.leftAsMixed);
  const rightStr = formatFractionText(problem.right, problem.rightAsMixed);
  return `${leftStr} ${OP_SYMBOLS[problem.op]} ${rightStr} = ?`;
}

/** 格式化最终答案纯文本（如 "7/4 = 1 3/4" 或 "5/6"） */
export function formatAnswerText(problem: FractionProblem, autoSimplify: boolean): string {
  if (!autoSimplify) {
    return `${problem.rawResult.num}/${problem.rawResult.den}`;
  }
  const base = formatFractionText(problem.simplified, false);
  if (problem.mixedParts) {
    const mixed = formatFractionText(problem.simplified, true);
    return `${base} = ${mixed}`;
  }
  return base;
}

/** 解析用户输入的分子和分母字符串，支持空分母代表整数（den=1）以及分子内直接输入 "a/b" */
export function parseUserFraction(input: QuizFractionInput | undefined): FractionValue | null {
  if (!input) return null;
  const rawNum = input.num.trim();
  const rawDen = input.den.trim();
  if (!rawNum && !rawDen) return null;

  // 若用户在分子框内直接输入了 "3/4" 且分母框为空，自动兼容拆分
  if (!rawDen && rawNum.includes('/')) {
    const parts = rawNum.split('/');
    if (parts.length !== 2) return null;
    const n = Number(parts[0].trim());
    const d = Number(parts[1].trim());
    if (!Number.isInteger(n) || !Number.isInteger(d) || d <= 0) return null;
    return { num: n, den: d };
  }

  if (!rawNum) return null;
  const n = Number(rawNum);
  if (!Number.isInteger(n)) return null;

  if (!rawDen) {
    return { num: n, den: 1 };
  }
  const d = Number(rawDen);
  if (!Number.isInteger(d) || d <= 0) return null;
  return { num: n, den: d };
}

/** 在线答题批量判分（自动判别等价分数与最简分数） */
export function gradeFractionBatch(
  problems: readonly FractionProblem[],
  answers: Record<number, QuizFractionInput>
): GradeSummary {
  const statuses: Record<number, GradeStatus> = {};
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  for (const p of problems) {
    const input = answers[p.id];
    const hasAnyInput = Boolean(input && (input.num.trim() !== '' || input.den.trim() !== ''));
    if (!hasAnyInput) {
      statuses[p.id] = 'unanswered';
      unanswered += 1;
      continue;
    }

    const parsed = parseUserFraction(input);
    if (!parsed) {
      statuses[p.id] = 'incorrect';
      incorrect += 1;
      continue;
    }

    // 交叉相乘精确判断数学等价性：parsed.num / parsed.den === p.simplified.num / p.simplified.den
    const isEquivalent = parsed.num * p.simplified.den === p.simplified.num * parsed.den;
    if (!isEquivalent) {
      statuses[p.id] = 'incorrect';
      incorrect += 1;
      continue;
    }

    const isLowestTerms =
      parsed.num === 0
        ? parsed.den === 1
        : gcd(parsed.num, parsed.den) === 1;

    statuses[p.id] = isLowestTerms ? 'correct' : 'equivalent';
    correct += 1;
  }

  const total = problems.length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    correct,
    incorrect,
    unanswered,
    total,
    accuracy,
    statuses,
  };
}
