import { randomInt, shuffle } from '@/utils/random';

export const THEMES = ['modern', 'fantasy', 'scifi', 'fairytale', 'historical'] as const;
export type Theme = (typeof THEMES)[number];
export type ThemeFilter = 'any' | Theme;

/** 年龄段：values.age 中存的是这里的下标，前两项为未成年 */
export const AGES = ['child', 'teen', 'adult', 'elder'] as const;
const YOUNG_AGE_COUNT = 2;

/** 卡片字段，顺序即显示与导出顺序 */
export const FIELDS = [
  'name',
  'role',
  'age',
  'species',
  'place',
  'strengths',
  'flaw',
  'looks',
  'goal',
  'fear',
  'secret',
  'item',
  'prompt',
] as const;
export type Field = (typeof FIELDS)[number];

interface ThemeBank {
  /** 成年 / 年长角色的身份 */
  roles: string[];
  /** 儿童 / 青少年角色的身份 */
  youngRoles: string[];
  places: string[];
  items: string[];
  /** 仅奇幻、科幻、童话题材有 */
  species?: string[];
}

/** 词库（ui.bank）。各语言同一下标的含义一致，下方的冲突规则依赖这一点 */
export interface CharacterBank {
  names: { real: string[]; fantasy: string[] };
  themes: Record<Theme, ThemeBank>;
  strengths: string[];
  flaws: string[];
  looks: string[];
  goals: string[];
  fears: string[];
  secrets: string[];
  prompts: string[];
}

export interface Character {
  id: number;
  theme: Theme;
  /** 各字段在对应词库中的下标；优点和外貌有两个 */
  values: Partial<Record<Field, number[]>>;
  locks: Field[];
}

/** 取值依赖题材的字段：锁定其中任意一个时，重新生成会保留该卡片的题材 */
const THEME_FIELDS: Field[] = ['role', 'species', 'place', 'item'];

/** 优点下标 → 与之矛盾的缺点下标（如“耐心”与“急性子”） */
const TRAIT_CONFLICTS: Record<number, number[]> = {
  0: [4],
  1: [0],
  2: [12],
  5: [14],
  8: [0, 10, 11],
  9: [6],
  10: [10],
  12: [9],
  14: [13],
  15: [8],
  17: [19],
  18: [2],
  19: [1],
  20: [2, 5, 17],
  23: [7, 16],
};

/** 同组外貌不同时出现：0–5 发型，6–9 外衣，10–11 帽子 */
function lookGroup(index: number): string {
  if (index <= 5) return 'hair';
  if (index <= 9) return 'outfit';
  if (index <= 11) return 'hat';
  return `single-${index}`;
}

function range(start: number, end: number): number[] {
  return Array.from({ length: Math.max(0, end - start) }, (_, index) => start + index);
}

/** 字段对应的完整词库（名字 = 现实 + 奇幻，身份 = 成年 + 未成年） */
function fieldPool(field: Field, theme: Theme, bank: CharacterBank): string[] {
  const themeBank = bank.themes[theme];
  switch (field) {
    case 'name':
      return [...bank.names.real, ...bank.names.fantasy];
    case 'age':
      return [...AGES];
    case 'species':
      return themeBank.species ?? [];
    case 'role':
      return [...themeBank.roles, ...themeBank.youngRoles];
    case 'place':
      return themeBank.places;
    case 'item':
      return themeBank.items;
    case 'strengths':
      return bank.strengths;
    case 'flaw':
      return bank.flaws;
    case 'looks':
      return bank.looks;
    case 'goal':
      return bank.goals;
    case 'fear':
      return bank.fears;
    case 'secret':
      return bank.secrets;
    case 'prompt':
      return bank.prompts;
  }
}

const isYoungAge = (age: number) => age < YOUNG_AGE_COUNT;
const isYoungRole = (role: number, theme: Theme, bank: CharacterBank) =>
  role >= bank.themes[theme].roles.length;

/** 结合卡片上已有的其他字段，返回某字段所有合理的候选下标 */
function candidates(field: Field, character: Character, bank: CharacterBank): number[] {
  const { theme, values, locks } = character;
  const all = range(0, fieldPool(field, theme, bank).length);

  switch (field) {
    case 'name': {
      const realCount = bank.names.real.length;
      // 现代、历史用现实名字；奇幻、童话用奇幻名字；科幻两者都用
      if (theme === 'modern' || theme === 'historical') return all.slice(0, realCount);
      if (theme === 'fantasy' || theme === 'fairytale') return all.slice(realCount);
      return all;
    }
    case 'age': {
      const role = values.role?.[0];
      if (role === undefined || !locks.includes('role')) return all;
      return all.filter((age) => isYoungAge(age) === isYoungRole(role, theme, bank));
    }
    case 'role': {
      const age = values.age?.[0];
      if (age === undefined) return all;
      return all.filter((role) => isYoungAge(age) === isYoungRole(role, theme, bank));
    }
    case 'strengths': {
      const flaw = values.flaw?.[0];
      if (flaw === undefined) return all;
      return all.filter((strength) => !TRAIT_CONFLICTS[strength]?.includes(flaw));
    }
    case 'flaw': {
      const excluded = (values.strengths ?? []).flatMap((strength) => TRAIT_CONFLICTS[strength] ?? []);
      return all.filter((flaw) => !excluded.includes(flaw));
    }
    default:
      return all;
  }
}

/** 从候选中随机取出字段所需的数量；外貌不取同组的两项 */
function takeRandom(field: Field, pool: number[]): number[] | null {
  const count = field === 'strengths' || field === 'looks' ? 2 : 1;
  const picked: number[] = [];
  for (const index of shuffle(pool)) {
    if (field === 'looks' && picked.some((other) => lookGroup(other) === lookGroup(index))) continue;
    picked.push(index);
    if (picked.length === count) return picked;
  }
  return null;
}

/** 为字段随机取值：尽量避开当前值和同批其他卡片的值，词条不够时逐步放宽 */
function pickValue(
  field: Field,
  character: Character,
  bank: CharacterBank,
  current: number[],
  siblings: Character[]
): number[] {
  const pool = candidates(field, character, bank);
  const usedBySiblings =
    field === 'age'
      ? []
      : siblings
          .filter((other) => !THEME_FIELDS.includes(field) || other.theme === character.theme)
          .flatMap((other) => other.values[field] ?? []);

  const withoutCurrent = pool.filter((index) => !current.includes(index));
  return (
    takeRandom(field, withoutCurrent.filter((index) => !usedBySiblings.includes(index))) ??
    takeRandom(field, withoutCurrent) ??
    takeRandom(field, pool) ??
    current
  );
}

/** 填充顺序：年龄先于身份，其余按显示顺序 */
const FILL_ORDER: Field[] = ['age', ...FIELDS.filter((field) => field !== 'age')];

/** 生成一张卡片；传入 previous 时保留其中锁定的字段 */
export function createCharacter(
  id: number,
  filter: ThemeFilter,
  bank: CharacterBank,
  previous?: Character,
  siblings: Character[] = []
): Character {
  const locks = previous?.locks ?? [];
  const keepTheme = previous !== undefined && locks.some((field) => THEME_FIELDS.includes(field));
  const theme = keepTheme
    ? previous.theme
    : filter === 'any'
      ? THEMES[randomInt(THEMES.length)]
      : filter;

  const character: Character = { id, theme, values: {}, locks };
  locks.forEach((field) => {
    character.values[field] = previous?.values[field];
  });

  FILL_ORDER.forEach((field) => {
    if (locks.includes(field) || fieldPool(field, theme, bank).length === 0) return;
    // 整张重新生成时年龄段完全随机；其余字段避开旧值（题材变化后旧下标已无意义）
    const isComparable =
      field !== 'age' && (!THEME_FIELDS.includes(field) || previous?.theme === theme);
    const current = isComparable ? (previous?.values[field] ?? []) : [];
    character.values[field] = pickValue(field, character, bank, current, siblings);
  });
  return character;
}

/** 按数量生成一批卡片；数量减少时优先保留有锁定字段的卡片 */
export function createBatch(
  count: number,
  filter: ThemeFilter,
  bank: CharacterBank,
  previous: Character[],
  nextId: () => number
): Character[] {
  const ordered =
    previous.length > count
      ? [
          ...previous.filter((character) => character.locks.length > 0),
          ...previous.filter((character) => character.locks.length === 0),
        ].slice(0, count)
      : previous;

  // 其他卡片上锁定的内容也算“已使用”，避免新卡片与之重复
  const lockedOnly = (character: Character): Character => ({
    ...character,
    values: Object.fromEntries(character.locks.map((field) => [field, character.values[field]])),
  });

  const result: Character[] = [];
  for (let index = 0; index < count; index++) {
    const base = ordered[index];
    const siblings = [...result, ...ordered.slice(index + 1).map(lockedOnly)];
    result.push(createCharacter(base?.id ?? nextId(), filter, bank, base, siblings));
  }
  return result;
}

/** 只更换一个字段；更换年龄段后若身份不再合适，一并更换身份 */
export function rerollField(
  character: Character,
  field: Field,
  bank: CharacterBank,
  siblings: Character[]
): Character {
  const next: Character = { ...character, values: { ...character.values } };
  next.values[field] = pickValue(field, next, bank, character.values[field] ?? [], siblings);

  const age = next.values.age?.[0];
  const role = next.values.role?.[0];
  if (
    field === 'age' &&
    age !== undefined &&
    role !== undefined &&
    isYoungAge(age) !== isYoungRole(role, next.theme, bank)
  ) {
    next.values.role = pickValue('role', next, bank, [], siblings);
  }
  return next;
}

/** 字段对应的文本；年龄段返回 AGES 中的键名，由组件翻译 */
export function fieldTexts(character: Character, field: Field, bank: CharacterBank): string[] {
  const pool = fieldPool(field, character.theme, bank);
  return (character.values[field] ?? []).map((index) => pool[index]).filter(Boolean);
}
