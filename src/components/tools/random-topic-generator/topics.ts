import { shuffle } from '@/utils/random';

/** 话题用途，对应文案 ui.topics.<用途>（顺序即页面显示顺序） */
export const USES = ['conversation', 'speech', 'debate', 'writing'] as const;
export type Use = (typeof USES)[number];

/** 难度：easy 适合小学，medium 适合初高中，hard 适合高中以上和成人 */
export const LEVELS = ['easy', 'medium', 'hard'] as const;
export type Level = (typeof LEVELS)[number];

export interface TopicEntry {
  topic: string;
  /** 提示点；辩题固定两条，依次为正方、反方论点 */
  tips: string[];
}

export type TopicBank = Record<Use, Record<Level, TopicEntry[]>>;

export interface Topic extends TopicEntry {
  /** 唯一标识，用于记录是否已经出过 */
  key: string;
  use: Use;
  level: Level;
}

/** 按用途和难度展开题库 */
export function buildPool(bank: TopicBank, use: Use | 'all', level: Level | 'all'): Topic[] {
  return USES.filter((item) => use === 'all' || item === use).flatMap((itemUse) =>
    LEVELS.filter((item) => level === 'all' || item === level).flatMap((itemLevel) =>
      bank[itemUse][itemLevel].map(
        (entry, index): Topic => ({
          ...entry,
          key: `${itemUse}:${itemLevel}:${index}`,
          use: itemUse,
          level: itemLevel,
        })
      )
    )
  );
}

export interface TopicDraw {
  topics: Topic[];
  /** 已出过的话题（各筛选条件共用，切换后也不会重复） */
  used: Set<string>;
  /** 本次抽取时话题已用完并重新洗牌 */
  reshuffled: boolean;
}

/**
 * 从没出过的话题里随机抽 count 条。剩余不足时先出完剩余的，
 * 再重新洗牌补足，并尽量避开正在显示的话题。
 */
export function drawTopics(
  pool: Topic[],
  used: ReadonlySet<string>,
  count: number,
  current: Topic[]
): TopicDraw {
  const nextUsed = new Set(Array.from(used));
  let topics = shuffle(pool.filter(({ key }) => !used.has(key))).slice(0, count);
  const reshuffled = topics.length < count;
  if (reshuffled) {
    const currentKeys = new Set(current.map(({ key }) => key));
    const seen = shuffle(pool.filter(({ key }) => used.has(key)));
    const refill = [
      ...seen.filter(({ key }) => !currentKeys.has(key)),
      ...seen.filter(({ key }) => currentKeys.has(key)),
    ];
    topics = topics.concat(refill.slice(0, count - topics.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }
  topics.forEach(({ key }) => nextUsed.add(key));
  return { topics, used: nextUsed, reshuffled };
}

/** 计时阶段：演讲为 准备 → 发言；辩论为 准备 → 正方 → 反方 */
export type Phase = 'prep' | 'speech' | 'pro' | 'con';

/** 某种用途的计时阶段；不需要计时的用途返回空数组，准备时间为 0 时跳过准备 */
export function getPhases(use: Use, prepSeconds: number): Phase[] {
  const speaking: Phase[] =
    use === 'speech' ? ['speech'] : use === 'debate' ? ['pro', 'con'] : [];
  return speaking.length > 0 && prepSeconds > 0 ? ['prep', ...speaking] : speaking;
}
