import { randomInt } from '@/utils/random';
import { SAFE_NUMBERS, isClean } from './filter';
import { STYLES, type StyleBank, type StyleFilter, type WordBank } from './types';

export const BATCH_SIZE = 12;
export const MIN_LENGTH = 6;
export const MAX_LENGTH = 30;
export const DEFAULT_LENGTH = 15;

export type LetterCase = 'camel' | 'lower';
export type Separator = '' | '_' | '.' | '-';

export interface UsernameOptions {
  style: StyleFilter;
  /** parseKeyword 的结果，空数组表示没有关键词 */
  keyword: string[];
  maxLength: number;
  separator: Separator;
  letterCase: LetterCase;
  hasNumber: boolean;
}

type RandomInt = (max: number) => number;

interface Piece {
  /** 词槽名；没有时 text 是固定文字 */
  slot?: string;
  text: string;
  startsWord: boolean;
}

/** 不能靠去掉变音符号得到 ASCII 的拉丁字母 */
const LETTER_MAP: Record<string, string> = {
  ß: 'ss', æ: 'ae', Æ: 'Ae', œ: 'oe', Œ: 'Oe', ø: 'o', Ø: 'O', ł: 'l', Ł: 'L',
  đ: 'd', Đ: 'D', ð: 'd', Ð: 'D', þ: 'th', Þ: 'Th', ı: 'i',
};
const GERMAN_MAP: Record<string, string> = {
  ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue',
};

/** 把用户输入清洗成只含 A–Z、a–z、0–9 的单词列表（德语的 ä 按习惯写成 ae） */
export function parseKeyword(input: string, locale: string): string[] {
  const map = locale === 'de' ? { ...LETTER_MAP, ...GERMAN_MAP } : LETTER_MAP;
  return Array.from(input.normalize('NFC'), (letter) => map[letter] ?? letter)
    .join('')
    // NFKD 会把全角字母数字转成半角，并把变音符号拆开
    .normalize('NFKD')
    .replace(/[̀-ͯ'’]/g, '')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

export const isKeywordAllowed = (keyword: readonly string[]): boolean =>
  keyword.length === 0 || isClean(keyword);

function parsePattern(pattern: string): Piece[] {
  return pattern.split(' ').flatMap((word) =>
    word.split('~').map((text, index) => ({
      slot: /^\{(\w+)\}$/.exec(text)?.[1],
      text,
      startsWord: index === 0,
    }))
  );
}

/** 关键词对应的词槽：职业风格下，“名 + 姓”可以缩写 */
function getKeywordSlots(keyword: string[], isProfessional: boolean): Record<string, string[]> {
  if (keyword.length === 0) return {};
  const full = keyword.join(' ');
  if (!isProfessional || keyword.length === 1) return { k: [full] };
  const first = keyword[0];
  const last = keyword[keyword.length - 1];
  const short = [full, `${first} ${last[0]}`, `${first[0]} ${last}`];
  return { k: [...short, first], kn: [...short, `${last} ${first}`] };
}

/** 占用的字符数：短语内部的空格会换成分隔符 */
const getCost = (value: string, separatorLength: number): number => {
  const parts = value.split(' ');
  return parts.join('').length + (parts.length - 1) * separatorLength;
};

interface Plan {
  pieces: Piece[];
  /** 每一段可以填的内容 */
  choices: string[][];
  costs: number[];
  /** 每一段都取最短内容之后，还能多用的字符数 */
  slack: number;
}

/** 预先算出一个模式在长度限制内是否可用；不可用返回 null */
function createPlan(
  pattern: string,
  slots: Record<string, string[]>,
  { maxLength, separator, hasNumber }: UsernameOptions
): Plan | null {
  const pieces = parsePattern(pattern);
  const choices = pieces.map((piece) => (piece.slot ? slots[piece.slot] ?? [] : [piece.text]));
  if (choices.some((choice) => choice.length === 0)) return null;
  const costs = choices.map((choice) =>
    Math.min(...choice.map((value) => getCost(value, separator.length)))
  );
  const wordCount = pieces.filter((piece) => piece.startsWord).length;
  const used = costs.reduce((sum, cost) => sum + cost, 0) + (wordCount - 1) * separator.length;
  const slack = maxLength - (hasNumber ? 1 : 0) - used;
  return slack < 0 ? null : { pieces, choices, costs, slack };
}

/** 选了分隔符时，只有一个单词、用不上分隔符的模式不用 */
const isUsable = (plan: Plan | null, separator: Separator): plan is Plan =>
  plan !== null &&
  (separator === '' ||
    plan.pieces.filter((piece) => piece.startsWord).length > 1 ||
    plan.choices.some((choice) => choice.some((value) => value.includes(' '))));

/** 逐段随机填词，始终不超过长度限制；填写顺序随机，避免总是最后一个词偏短 */
function fillPlan(plan: Plan, options: UsernameOptions, usedWords: ReadonlySet<string>, random: RandomInt) {
  const values: string[] = [];
  const order = plan.pieces.map((_, index) => index);
  let slack = plan.slack;
  while (order.length > 0) {
    const [index] = order.splice(random(order.length), 1);
    const limit = plan.costs[index] + slack;
    const fitting = plan.choices[index].filter(
      (value) => getCost(value, options.separator.length) <= limit
    );
    const fresh = fitting.filter((value) => !usedWords.has(value) && !values.includes(value));
    const pool = fresh.length > 0 ? fresh : fitting;
    values[index] = pool[random(pool.length)];
    slack -= getCost(values[index], options.separator.length) - plan.costs[index];
  }
  return values;
}

/** 词槽之间互相包含（Moon + Moonlit，或关键词与词库重复）时读起来别扭 */
function hasRepeatedWord(values: string[], pieces: Piece[]): boolean {
  const filled = values
    .filter((_, index) => pieces[index].slot)
    .map((value) => value.replace(/ /g, '').toLowerCase())
    .filter((value) => value.length >= 3);
  return filled.some((value, i) => filled.some((other, j) => i !== j && value.includes(other)));
}

/** 把填好的词按大小写、分隔符拼成用户名；不合格返回 null */
function assemble(
  values: string[],
  pieces: Piece[],
  options: UsernameOptions,
  random: RandomInt
): string | null {
  if (hasRepeatedWord(values, pieces)) return null;
  const parts = values.flatMap((value, index) =>
    value.split(' ').map((text, i) => ({ text, startsWord: i > 0 || pieces[index].startsWord }))
  );
  const merged: string[] = [];
  parts.forEach(({ text, startsWord }) => {
    if (startsWord) merged.push(text);
    else merged[merged.length - 1] += text;
  });
  if (options.separator && merged.length < 2) return null;

  let name = merged
    .map((word) =>
      options.letterCase === 'lower' ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1)
    )
    .join(options.separator);
  const texts = parts.map((part) => part.text);

  if (options.hasNumber) {
    // 末尾已经是数字时不再追加，避免拼出新的数字组合
    if (/\d$/.test(name)) return null;
    const numbers = SAFE_NUMBERS.filter((number) => name.length + number.length <= options.maxLength);
    if (numbers.length === 0) return null;
    const number = numbers[random(numbers.length)];
    name += number;
    texts.push(number);
  }

  if (name.length > options.maxLength || /([a-z])\1\1/i.test(texts.join(''))) return null;
  // 没有加任何东西、与关键词完全相同的结果没有意义（“名 + 姓”除外）
  if (options.keyword.length === 1 && name.toLowerCase() === options.keyword[0].toLowerCase()) {
    return null;
  }
  return isClean(texts) ? name : null;
}

/** 某个词库在某种风格下，符合当前设置的全部模式 */
function getPlans(bank: StyleBank, options: UsernameOptions, isProfessional: boolean): Plan[] {
  const slots = { ...bank.slots, ...getKeywordSlots(options.keyword, isProfessional) };
  const patterns = options.keyword.length > 0 ? bank.keywordPatterns : bank.patterns;
  return patterns
    .map((pattern) => createPlan(pattern, slots, options))
    .filter((plan): plan is Plan => isUsable(plan, options.separator));
}

const MAX_ATTEMPTS = 1200;
/** 连续失败这么多次后允许重复用词，避免剩下的新词恰好都拼不出合格结果 */
const MAX_FRESH_FAILURES = 20;
const NO_WORDS: ReadonlySet<string> = new Set();

/**
 * 生成最多 count 个互不重复的用户名，条件过严时可能不足。
 * banks 为参与混合的词库；seen 中的名字（最近显示过）只在没有新名字时才会再次使用。
 */
export function generateUsernames(
  options: UsernameOptions,
  banks: readonly WordBank[],
  seen: ReadonlySet<string> = NO_WORDS,
  count = BATCH_SIZE,
  random: RandomInt = randomInt
): string[] {
  // 按“风格 → 词库”分组，轮流取用，保证混合均匀
  const groups = (options.style === 'any' ? STYLES : [options.style])
    .map((style) =>
      banks
        .map((bank) => getPlans(bank[style], options, style === 'professional'))
        .filter((plans) => plans.length > 0)
    )
    .filter((sources) => sources.length > 0);
  if (groups.length === 0) return [];

  const names: string[] = [];
  const taken = new Set<string>();
  const usedWords = new Set<string>();
  const usage = new Map<Plan, number>();
  const offset = random(groups.length);
  let failures = 0;

  for (const allowSeen of seen.size > 0 ? [false, true] : [true]) {
    for (let attempt = 0; attempt < MAX_ATTEMPTS && names.length < count; attempt++) {
      // 成功与否都轮到下一种风格，某种风格填不出来时不会卡住
      const sources = groups[(offset + attempt) % groups.length];
      const plans = sources[random(sources.length)];
      // 优先用这一批里出现次数最少的模式，让结果的结构有变化
      const fewest = Math.min(...plans.map((plan) => usage.get(plan) ?? 0));
      const candidates = plans.filter((plan) => (usage.get(plan) ?? 0) === fewest);
      const plan = candidates[random(candidates.length)];
      usage.set(plan, fewest + 1);

      const avoided = failures > MAX_FRESH_FAILURES ? NO_WORDS : usedWords;
      const values = fillPlan(plan, options, avoided, random);
      const name = assemble(values, plan.pieces, options, random);
      const key = name?.toLowerCase();
      if (!name || !key || taken.has(key) || (!allowSeen && seen.has(name))) {
        failures += 1;
        continue;
      }

      failures = 0;
      taken.add(key);
      names.push(name);
      values.forEach((value, index) => {
        if (plan.pieces[index].slot) usedWords.add(value);
      });
    }
  }
  return names;
}
