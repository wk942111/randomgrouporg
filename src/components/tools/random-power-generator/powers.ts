import { randomInt, shuffle } from '@/utils/random';

export const POWER_TYPES = [
  'elements',
  'body',
  'mind',
  'spacetime',
  'shape',
  'tech',
  'silly',
] as const;

export type PowerType = (typeof POWER_TYPES)[number];

/** 弱点分组：any 适合所有能力，active 只适合需要主动发动的能力，其余只适合对应类型 */
export const LIMIT_GROUPS = ['any', 'active', ...POWER_TYPES] as const;

export type LimitGroup = (typeof LIMIT_GROUPS)[number];

export interface PowerText {
  name: string;
  text: string;
}

export interface PowerBank {
  powers: Record<PowerType, PowerText[]>;
  limits: Record<LimitGroup, string[]>;
}

/** 词库中的位置。各语言的词库顺序一致 */
export interface Ref<T extends string> {
  group: T;
  index: number;
}

export type PowerRef = Ref<PowerType>;
export type LimitRef = Ref<LimitGroup>;

export interface DrawnPower {
  power: PowerRef;
  limit: LimitRef;
  /** 强度等级 1–5 */
  level: number;
  isLocked: boolean;
  /** 按名单分配时的名字 */
  player?: string;
}

export const MAX_LEVEL = 5;

/**
 * 一直生效、不需要主动发动的能力（在各类型词库中的下标）。
 * 「每次使用后……」这类弱点对它们说不通，抽弱点时跳过 active 组。
 */
const PASSIVE_POWERS: Partial<Record<PowerType, number[]>> = {
  body: [4, 7, 8, 9, 10, 11, 14, 15, 16, 17],
  mind: [2, 3, 6, 7, 9, 12, 13, 14],
  spacetime: [9, 17, 18],
  tech: [6, 13],
  silly: [0, 3, 6, 8, 9, 11, 12, 16, 19],
};

export function refKey({ group, index }: Ref<string>): string {
  return `${group}:${index}`;
}

function listRefs<T extends string>(groups: readonly T[], lists: Record<T, unknown[]>): Ref<T>[] {
  return groups.flatMap((group) => lists[group].map((_, index) => ({ group, index })));
}

/** 所选类型中还没被占用的能力 */
export function availablePowers(
  bank: PowerBank,
  types: readonly PowerType[],
  used: DrawnPower[]
): PowerRef[] {
  const usedKeys = new Set(used.map((card) => refKey(card.power)));
  return listRefs(types, bank.powers).filter((ref) => !usedKeys.has(refKey(ref)));
}

/** 抽一个与能力匹配的弱点：一定不同于 current，尽量不与 used 中的重复 */
export function drawLimit(
  bank: PowerBank,
  power: PowerRef,
  used: DrawnPower[],
  current?: LimitRef
): LimitRef {
  const isPassive = PASSIVE_POWERS[power.group]?.includes(power.index) ?? false;
  const groups: LimitGroup[] = isPassive ? ['any', power.group] : ['any', 'active', power.group];
  const usedKeys = new Set(used.map((card) => refKey(card.limit)));
  const refs = listRefs(groups, bank.limits).filter(
    (ref) => !current || refKey(ref) !== refKey(current)
  );
  const fresh = refs.filter((ref) => !usedKeys.has(refKey(ref)));
  const pool = fresh.length > 0 ? fresh : refs;
  return pool[randomInt(pool.length)];
}

/**
 * 抽 count 个互不相同的能力，避开 kept 中已有的，优先给出 seen 里没有的（连续点击时少重复）。
 * 调用前需确认可用数量足够。
 */
export function drawPowers(
  count: number,
  bank: PowerBank,
  types: readonly PowerType[],
  kept: DrawnPower[],
  seen: Set<string>
): DrawnPower[] {
  const pool = shuffle(availablePowers(bank, types, kept));
  const picked = [
    ...pool.filter((ref) => !seen.has(refKey(ref))),
    ...pool.filter((ref) => seen.has(refKey(ref))),
  ].slice(0, count);

  const drawn: DrawnPower[] = [];
  for (const power of picked) {
    drawn.push({
      power,
      limit: drawLimit(bank, power, [...kept, ...drawn]),
      level: randomInt(MAX_LEVEL) + 1,
      isLocked: false,
    });
  }
  return drawn;
}
