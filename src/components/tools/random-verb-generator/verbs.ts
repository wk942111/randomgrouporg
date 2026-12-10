import { randomInt, shuffle } from '@/utils/random';

/** 动词的语义类别（顺序即页面上的显示顺序） */
export const VERB_CATEGORIES = [
  'physical',
  'communication',
  'mental',
  'creative',
  'daily',
  'movement',
] as const;

export type VerbCategory = (typeof VERB_CATEGORIES)[number];

/** 规则性：r = 规则动词，i = 不规则动词 */
export type VerbRegularity = 'r' | 'i';

/**
 * 词库（来自文案 ui.verbs.<类别>），每项为「原形|r或i|过去式|过去分词」，后三段可省略。
 * 例如英语 "throw|i|threw|thrown"、"sprint|r|sprinted|sprinted"；中文直接写 "奔跑"。
 */
export type VerbBank = Record<VerbCategory, string[]>;

export interface Verb {
  text: string;
  category: VerbCategory;
  regularity?: VerbRegularity;
  past?: string;
  pastParticiple?: string;
}

export interface ResultVerb extends Verb {
  locked: boolean;
  /** 练习模式下是否已展开动词变化答案 */
  revealed: boolean;
}

/** 形态信息的显示方式：显示 / 练习（隐藏答案）/ 只看动词 */
export type VerbFormsMode = 'show' | 'quiz' | 'plain';

/** 练习模式下的空位占位符 */
export const BLANK = '___';

/** 解析词库条目 */
export function parseVerbs(bank: VerbBank): Verb[] {
  return VERB_CATEGORIES.flatMap((category) =>
    (bank[category] ?? []).map((entry) => {
      const [text, regularity, past, pastParticiple] = entry.split('|');
      return {
        text,
        category,
        regularity: regularity === 'r' || regularity === 'i' ? regularity : undefined,
        past: past || undefined,
        pastParticiple: pastParticiple || undefined,
      };
    })
  );
}

/** 该动词是否包含可供展示或练习的时态变化 */
export function hasVerbForms(verb: Verb): boolean {
  return Boolean(verb.past && verb.pastParticiple);
}

/** 将过去式与过去分词格式化为可读文本，如 "threw · thrown" */
export function formatVerbForms(verb: Verb): string | null {
  if (!verb.past || !verb.pastParticiple) return null;
  return `${verb.past} · ${verb.pastParticiple}`;
}

/**
 * 生成一组动词：锁定的词保留（尽量留在原位置），其余位置从候选词中随机补齐。
 * uniqueOnly 为 true 时保证结果不重复（候选不足时返回实际数量）；
 * uniqueOnly 为 false 时允许重复抽取，凑满请求数量。
 */
export function generateVerbs(
  pool: readonly Verb[],
  count: number,
  current: readonly ResultVerb[],
  uniqueOnly = true
): ResultVerb[] {
  const locked = current.filter((item) => item.locked);
  const size = Math.max(count, locked.length);
  const slots = new Array<ResultVerb | undefined>(size).fill(undefined);
  const moved: ResultVerb[] = [];

  current.forEach((item, index) => {
    if (!item.locked) return;
    if (index < size) slots[index] = item;
    else moved.push(item);
  });

  if (uniqueOnly) {
    const lockedTexts = new Set(locked.map((item) => item.text));
    const fresh = shuffle(pool.filter((item) => !lockedTexts.has(item.text)));
    const filler = [
      ...moved,
      ...fresh.map((item) => ({ ...item, locked: false, revealed: false })),
    ];
    let next = 0;
    return slots
      .map((slot) => slot ?? filler[next++])
      .filter((item): item is ResultVerb => item !== undefined);
  }

  let movedIndex = 0;
  return slots
    .map((slot) => {
      if (slot) return slot;
      if (movedIndex < moved.length) return moved[movedIndex++];
      if (pool.length === 0) return undefined;
      const picked = pool[randomInt(pool.length)];
      return { ...picked, locked: false, revealed: false };
    })
    .filter((item): item is ResultVerb => item !== undefined);
}
