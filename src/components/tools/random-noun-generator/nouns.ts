import { shuffle } from '@/utils/random';

/** 名词的语义类型（顺序即页面上的显示顺序） */
export const NOUN_TYPES = ['people', 'places', 'things', 'nature', 'food', 'ideas'] as const;

export type NounType = (typeof NOUN_TYPES)[number];

/**
 * 词库（来自文案 ui.nouns.<类型>），每项为「单数|语法标记|复数」，后两段可省略。
 * 例如德语 "Arzt|m|Ärzte"、中文 "雨伞|把"、没有固定量词的 "默契"。
 */
export type NounBank = Record<NounType, string[]>;

/**
 * 语法标记的显示规则（来自文案 ui.grammar），各语言自行定义：
 * 性别语言每个性别一条，冠词写在 before；有量词的语言只有一条 id 为 "*" 的通配规则，
 * 文本里的 * 会替换成该词的量词，按语序放在词前（before）或词后（after）。
 */
export interface GrammarRule {
  id: string;
  label: string;
  before?: string;
  after?: string;
}

export interface Noun {
  text: string;
  type: NounType;
  /** 性别、可数性或量词，用于筛选；没有则不参与筛选 */
  label?: string;
  /** 单独显示的语法标签；量词已经写在词组里，不再重复显示 */
  tag?: string;
  before: string;
  after: string;
  plural?: string;
}

export interface ResultNoun extends Noun {
  locked: boolean;
  /** 练习模式下是否已显示答案 */
  revealed: boolean;
}

export type NounForm = 'singular' | 'plural';

/** 语法信息的显示方式：显示 / 练习（先隐藏）/ 只看词 */
export type GrammarMode = 'show' | 'quiz' | 'plain';

const WILDCARD = '*';

/** 词前词后的空位，练习模式里代替冠词或量词 */
export const BLANK = '___';

export function parseNouns(bank: NounBank, rules: readonly GrammarRule[]): Noun[] {
  const ruleById = new Map(rules.map((rule) => [rule.id, rule]));
  const wildcard = ruleById.get(WILDCARD);

  return NOUN_TYPES.flatMap((type) =>
    bank[type].map((entry) => {
      const [text, key, plural] = entry.split('|');
      const rule = key ? (ruleById.get(key) ?? wildcard) : undefined;
      const fill = (value = '') => value.replace(WILDCARD, key);
      return {
        text,
        type,
        label: rule && fill(rule.label),
        tag: rule && rule !== wildcard ? rule.label : undefined,
        before: fill(rule?.before),
        after: fill(rule?.after),
        plural: plural || undefined,
      };
    })
  );
}

/** 练习模式里有没有可猜的内容（冠词、性别、量词或复数） */
export function isQuizzable(noun: Noun): boolean {
  return Boolean(noun.label || noun.plural);
}

/** 复数视图只用有复数的词，练习模式只用有内容可猜的词 */
export function fitsView(noun: Noun, form: NounForm, mode: GrammarMode): boolean {
  return (form === 'singular' || Boolean(noun.plural)) && (mode !== 'quiz' || isQuizzable(noun));
}

/** 带冠词或量词的单数，如 "der Arzt"、"一把雨伞" */
export function withGrammar(noun: Noun): string {
  return `${noun.before}${noun.text}${noun.after}`;
}

/** 把冠词或量词换成空位；没有冠词的语言（如英语、波兰语）在词后留一个空位 */
export function withBlanks(noun: Noun): string {
  if (noun.before) return `${BLANK} ${noun.text}`;
  if (noun.after) return `${noun.text} ${BLANK}`;
  return noun.tag ? `${noun.text} (${BLANK})` : noun.text;
}

/** 结果卡片上的主要文字 */
export function mainText(noun: Noun, form: NounForm, mode: GrammarMode): string {
  if (form === 'plural') return noun.plural ?? noun.text;
  return mode === 'show' ? withGrammar(noun) : noun.text;
}

/**
 * 生成一组不重复的名词：锁定的保留（尽量留在原位置），其余位置从候选词中随机补齐。
 * 候选词不够时返回的数量会少于 count；锁定的多于 count 时全部保留。
 */
export function generateNouns(
  pool: readonly Noun[],
  count: number,
  current: readonly ResultNoun[]
): ResultNoun[] {
  const locked = current.filter((noun) => noun.locked);
  const size = Math.max(count, locked.length);
  const slots = new Array<ResultNoun | undefined>(size).fill(undefined);
  const moved: ResultNoun[] = [];
  current.forEach((noun, index) => {
    if (!noun.locked) return;
    if (index < size) slots[index] = noun;
    else moved.push(noun);
  });

  const lockedTexts = new Set(locked.map((noun) => noun.text));
  const fresh = shuffle(pool.filter((noun) => !lockedTexts.has(noun.text)));
  const filler = [...moved, ...fresh.map((noun) => ({ ...noun, locked: false, revealed: false }))];
  let next = 0;
  return slots
    .map((slot) => slot ?? filler[next++])
    .filter((noun): noun is ResultNoun => noun !== undefined);
}
