import { rollDie } from '../dice-roller/diceUtils';

/** 一个公式里的骰子总数上限 */
export const MAX_TOTAL_DICE = 100;
export const MIN_SIDES = 2;
export const MAX_SIDES = 1000;
export const MAX_FORMULA_MODIFIER = 999;

/** kh/kl：保留最高/最低 n 颗；dh/dl：去掉最高/最低 n 颗 */
export type KeepOp = 'kh' | 'kl' | 'dh' | 'dl';

export interface DiceTerm {
  sign: 1 | -1;
  count: number;
  sides: number;
  keep: { op: KeepOp; n: number } | null;
}

export interface Formula {
  dice: DiceTerm[];
  /** 公式中所有常数之和 */
  modifier: number;
}

export type FormulaError =
  | { code: 'unexpected'; text: string }
  | { code: 'incomplete' }
  | { code: 'noDice' }
  | { code: 'diceCount' }
  | { code: 'sides' }
  | { code: 'keep'; text: string; count: number }
  | { code: 'modifier' };

export type ParseResult = { ok: true; formula: Formula } | { ok: false; error: FormulaError };

export interface RolledGroup {
  term: DiceTerm;
  rolls: number[];
  /** 与 rolls 一一对应，false 表示被去掉、不计入总数 */
  kept: boolean[];
  /** 保留的骰子之和（不含正负号） */
  subtotal: number;
}

export interface FormulaRoll {
  formula: Formula;
  groups: RolledGroup[];
  total: number;
}

export const EMPTY_FORMULA: Formula = { dice: [], modifier: 0 };

// 骰子字母：d（通用）、W（德语）、K（波兰语、匈牙利语）、T（瑞典语）
const DICE_PATTERN = /(\d*)\s*[dwkt]\s*(%|\d+)(?:\s*(kh|kl|dh|dl|k)\s*(\d*))?\s*/iy;
const NUMBER_PATTERN = /(\d+)\s*/y;
// 允许 “1d20 + -1” 这样带符号的修正值
const OPERATOR_PATTERN = /([+-])\s*([+-]?)\s*/y;

/** 统一全角字符、各种减号、阿拉伯文与泰文数字 */
function normalizeInput(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[−‐-―]/g, '-')
    .replace(/٪/g, '%')
    .replace(/[٠-٩۰-۹๐-๙]/g, (char) => String(char.charCodeAt(0) & 0xf))
    .trim();
}

/** 解析骰子公式，如 2d6+1d8+3、4d6kh3、2d20kl1、d%、W20、2k6 */
export function parseFormula(input: string): ParseResult {
  const text = normalizeInput(input);
  const fail = (error: FormulaError): ParseResult => ({ ok: false, error });
  if (!text) return fail({ code: 'noDice' });

  let position = 0;
  const read = (pattern: RegExp) => {
    pattern.lastIndex = position;
    const match = pattern.exec(text);
    if (match) position = pattern.lastIndex;
    return match;
  };
  const unexpected = () => {
    const rest = text.slice(position);
    return fail({ code: 'unexpected', text: (rest.split(/[+\-\s]/)[0] || rest[0]).slice(0, 12) });
  };

  const dice: DiceTerm[] = [];
  let modifier = 0;
  let totalDice = 0;

  while (position < text.length) {
    const isFirst = position === 0;
    const operator = read(OPERATOR_PATTERN);
    if (!operator && !isFirst) return unexpected();
    if (position >= text.length) return fail({ code: 'incomplete' });
    const isNegative = (operator?.[1] === '-') !== (operator?.[2] === '-');
    const sign = isNegative ? -1 : 1;

    const diceMatch = read(DICE_PATTERN);
    if (diceMatch) {
      const count = diceMatch[1] === '' ? 1 : Number(diceMatch[1]);
      const sides = diceMatch[2] === '%' ? 100 : Number(diceMatch[2]);
      totalDice += count;
      if (count < 1 || totalDice > MAX_TOTAL_DICE) return fail({ code: 'diceCount' });
      if (sides < MIN_SIDES || sides > MAX_SIDES) return fail({ code: 'sides' });

      let keep: DiceTerm['keep'] = null;
      if (diceMatch[3]) {
        const rawOp = diceMatch[3].toLowerCase();
        const op = (rawOp === 'k' ? 'kh' : rawOp) as KeepOp;
        const n = diceMatch[4] ? Number(diceMatch[4]) : 1;
        // 保留时最多全部保留，去掉时至少留下一颗
        const maxN = op === 'kh' || op === 'kl' ? count : count - 1;
        if (n < 1 || n > maxN) return fail({ code: 'keep', text: `${op}${n}`.slice(0, 12), count });
        keep = { op, n };
      }
      dice.push({ sign, count, sides, keep });
      continue;
    }

    // 还没输完的骰子，如 “2d”
    if (/^\d*\s*[dwkt]$/i.test(text.slice(position))) return fail({ code: 'incomplete' });

    const numberMatch = read(NUMBER_PATTERN);
    if (numberMatch) {
      modifier += sign * Number(numberMatch[1]);
      continue;
    }
    return unexpected();
  }

  if (dice.length === 0) return fail({ code: 'noDice' });
  if (Math.abs(modifier) > MAX_FORMULA_MODIFIER) return fail({ code: 'modifier' });
  return { ok: true, formula: { dice, modifier } };
}

/** 单项骰子记法，如 4d6kh3（不含正负号） */
export function formatTerm({ count, sides, keep }: DiceTerm): string {
  return `${count}d${sides}${keep ? `${keep.op}${keep.n}` : ''}`;
}

/** 把带正负号的各项拼成 “a + b - c” */
function joinSigned(parts: { sign: 1 | -1; text: string }[]): string {
  return parts
    .map(({ sign, text }, index) => {
      if (index === 0) return sign < 0 ? `-${text}` : text;
      return `${sign < 0 ? '-' : '+'} ${text}`;
    })
    .join(' ');
}

function modifierPart(modifier: number): { sign: 1 | -1; text: string }[] {
  return modifier === 0 ? [] : [{ sign: modifier < 0 ? -1 : 1, text: String(Math.abs(modifier)) }];
}

/** 公式的规范写法，如 2d6 + 1d8 + 3 */
export function formatFormula({ dice, modifier }: Formula): string {
  return joinSigned([
    ...dice.map((term) => ({ sign: term.sign, text: formatTerm(term) })),
    ...modifierPart(modifier),
  ]);
}

/** 明细，如 2d6 [3, 4] + 1d8 [5] + 3；被去掉的骰子放在括号里 */
export function formatBreakdown({ groups, formula }: FormulaRoll): string {
  return joinSigned([
    ...groups.map(({ term, rolls, kept }) => ({
      sign: term.sign,
      text: `${formatTerm(term)} [${rolls.map((value, i) => (kept[i] ? value : `(${value})`)).join(', ')}]`,
    })),
    ...modifierPart(formula.modifier),
  ]);
}

/** 换算成“保留最高还是最低、保留几颗” */
function keepInfo({ count, keep }: DiceTerm): { highest: boolean; keptCount: number } {
  if (!keep) return { highest: true, keptCount: count };
  const keptCount = keep.op === 'kh' || keep.op === 'kl' ? keep.n : count - keep.n;
  return { highest: keep.op === 'kh' || keep.op === 'dl', keptCount };
}

function rollTerm(term: DiceTerm): RolledGroup {
  const rolls = Array.from({ length: term.count }, () => rollDie(term.sides));
  const { highest, keptCount } = keepInfo(term);
  const order = rolls.map((_, index) => index);
  order.sort((a, b) => (highest ? rolls[b] - rolls[a] : rolls[a] - rolls[b]));
  const keptIndexes = new Set(order.slice(0, keptCount));
  const kept = rolls.map((_, index) => keptIndexes.has(index));
  const subtotal = rolls.reduce((sum, value, index) => (kept[index] ? sum + value : sum), 0);
  return { term, rolls, kept, subtotal };
}

export function rollFormula(formula: Formula): FormulaRoll {
  const groups = formula.dice.map(rollTerm);
  const total = groups.reduce((sum, group) => sum + group.term.sign * group.subtotal, formula.modifier);
  return { formula, groups, total };
}

/** 单项骰子的期望值（精确计算，支持保留/去掉） */
function termAverage(term: DiceTerm): number {
  const { count, sides } = term;
  const { highest, keptCount } = keepInfo(term);
  const full = (count * (sides + 1)) / 2;
  if (keptCount === count) return full;

  // 最高 k 颗之和的期望 = Σ_v E[min(k, 点数 ≥ v 的骰子数)]，骰子数服从二项分布
  const topCount = highest ? keptCount : count - keptCount;
  let top = 0;
  for (let value = 1; value <= sides; value++) {
    const p = (sides - value + 1) / sides;
    if (p === 1) {
      top += topCount;
      continue;
    }
    let probability = Math.pow(1 - p, count);
    for (let hits = 0; hits <= count; hits++) {
      top += Math.min(topCount, hits) * probability;
      probability *= ((count - hits) / (hits + 1)) * (p / (1 - p));
    }
  }
  return highest ? top : full - top;
}

export interface FormulaStats {
  min: number;
  max: number;
  average: number;
}

/** 公式可能的最小值、最大值和平均值 */
export function formulaStats({ dice, modifier }: Formula): FormulaStats {
  return dice.reduce<FormulaStats>(
    (stats, term) => {
      const low = keepInfo(term).keptCount;
      const high = low * term.sides;
      return {
        min: stats.min + (term.sign > 0 ? low : -high),
        max: stats.max + (term.sign > 0 ? high : -low),
        average: stats.average + term.sign * termAverage(term),
      };
    },
    { min: modifier, max: modifier, average: modifier }
  );
}

export function totalDice({ dice }: Formula): number {
  return dice.reduce((sum, term) => sum + term.count, 0);
}

/** 暴击：骰子数翻倍，修正值不变 */
export function doubleDice({ dice, modifier }: Formula): Formula {
  return {
    modifier,
    dice: dice.map((term) => ({
      ...term,
      count: term.count * 2,
      keep: term.keep && { ...term.keep, n: term.keep.n * 2 },
    })),
  };
}

const isPoolTerm = (term: DiceTerm, sides: number) => term.sign > 0 && term.sides === sides;

/** 骰池按钮上显示的数量 */
export function poolCount({ dice }: Formula, sides: number): number {
  return dice.reduce((sum, term) => (isPoolTerm(term, sides) ? sum + term.count : sum), 0);
}

export function addDie(formula: Formula, sides: number): Formula {
  const index = formula.dice.findIndex((term) => isPoolTerm(term, sides) && !term.keep);
  if (index === -1) {
    return { ...formula, dice: [...formula.dice, { sign: 1, count: 1, sides, keep: null }] };
  }
  return {
    ...formula,
    dice: formula.dice.map((term, i) => (i === index ? { ...term, count: term.count + 1 } : term)),
  };
}

/** 减一颗骰子；只剩带保留/去掉规则的骰子时，整项一起移除 */
export function removeDie(formula: Formula, sides: number): Formula {
  const plainIndex = formula.dice.findIndex((term) => isPoolTerm(term, sides) && !term.keep);
  const index =
    plainIndex !== -1 ? plainIndex : formula.dice.findIndex((term) => isPoolTerm(term, sides));
  return {
    ...formula,
    dice: formula.dice.flatMap((term, i) => {
      if (i !== index) return [term];
      return term.keep || term.count === 1 ? [] : [{ ...term, count: term.count - 1 }];
    }),
  };
}
