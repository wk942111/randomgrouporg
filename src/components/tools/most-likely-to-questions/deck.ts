import { csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';

/** 题目分类，对应文案 ui.questions.<分类>（顺序即页面显示顺序） */
export const CATEGORIES = ['funny', 'friends', 'work', 'school', 'travel'] as const;
export type Category = (typeof CATEGORIES)[number];

/** 筛选条件：全部或单个分类 */
export type Filter = 'all' | Category;

export type QuestionBank = Record<Category, string[]>;

export interface PromptItem {
  /** 唯一标识，格式为 "<分类>:<下标>"，用于去重和收藏 */
  key: string;
  category: Category;
  text: string;
}

export interface DrawResult {
  items: PromptItem[];
  /** 已抽过的题目 key（各分类共享，切换分类也不会重复） */
  used: Set<string>;
  /** 本次抽题时当前分类题库已用完并重新洗牌 */
  reshuffled: boolean;
}

export interface PlayerAward {
  /** 单次记票标识（用于精准撤销本轮投票） */
  roundId: string;
  promptKey: string;
  category: Category;
  text: string;
}

export interface PartyPlayer {
  id: string;
  name: string;
  awards: PlayerAward[];
}

/** 按筛选条件展开题库 */
export function buildPool(bank: QuestionBank, filter: Filter): PromptItem[] {
  const categories = filter === 'all' ? CATEGORIES : CATEGORIES.filter((item) => item === filter);
  return categories.flatMap((category) =>
    (bank[category] ?? []).map((text, index): PromptItem => ({
      key: `${category}:${index}`,
      category,
      text,
    }))
  );
}

/** 根据 key 查找题目，用于还原本地收藏列表 */
export function resolvePromptKey(bank: QuestionBank, key: string): PromptItem | null {
  const separator = key.indexOf(':');
  if (separator < 0) return null;
  const category = key.slice(0, separator) as Category;
  const index = Number(key.slice(separator + 1));
  if (!CATEGORIES.includes(category) || !Number.isInteger(index) || index < 0) return null;
  const text = bank[category]?.[index];
  if (!text) return null;
  return { key, category, text };
}

/**
 * 从未抽过的题目中随机抽取 count 道；剩余不足时先出完未抽题，
 * 再重新洗牌补足，并尽量避免与当前正在展示的题目重复。
 */
export function drawPrompts(
  pool: PromptItem[],
  used: ReadonlySet<string>,
  count: number,
  current: PromptItem[]
): DrawResult {
  if (pool.length === 0 || count <= 0) {
    return { items: [], used: new Set(Array.from(used)), reshuffled: false };
  }

  const fresh = shuffle(pool.filter(({ key }) => !used.has(key)));
  const nextUsed = new Set(Array.from(used));

  let items = fresh.slice(0, count);
  const reshuffled = items.length < count && pool.length > items.length;
  if (reshuffled) {
    const currentKeys = new Set(current.map(({ key }) => key));
    const seen = shuffle(pool.filter(({ key }) => used.has(key)));
    const refill = [
      ...seen.filter(({ key }) => !currentKeys.has(key)),
      ...seen.filter(({ key }) => currentKeys.has(key)),
    ];
    items = items.concat(refill.slice(0, count - items.length));
    pool.forEach(({ key }) => nextUsed.delete(key));
  }

  items.forEach(({ key }) => nextUsed.add(key));
  return { items, used: nextUsed, reshuffled };
}

/** 格式化为纯文本（单题直接输出文本，多题带编号） */
export function formatPromptsText(items: PromptItem[]): string {
  if (items.length === 1) return items[0].text;
  return items.map((item, index) => `${index + 1}. ${item.text}`).join('\n');
}

/** 格式化为 CSV */
export function formatPromptsCsv(
  items: PromptItem[],
  headers: { number: string; category: string; question: string },
  categoryLabel: (category: Category) => string
): string {
  const rows = [
    [headers.number, headers.category, headers.question].map(csvCell).join(','),
    ...items.map((item, index) =>
      [String(index + 1), categoryLabel(item.category), item.text].map(csvCell).join(',')
    ),
  ];
  return rows.join('\n');
}

/** 计算玩家得票最多的分类，用于授予专属趣味头衔（平票取最近一次赢得的分类） */
export function getPlayerTopCategory(player: PartyPlayer): Category | null {
  if (player.awards.length === 0) return null;
  const counts = new Map<Category, number>();
  for (const award of player.awards) {
    counts.set(award.category, (counts.get(award.category) ?? 0) + 1);
  }
  let topCategory: Category = player.awards[player.awards.length - 1].category;
  let topCount = -1;
  for (const award of player.awards) {
    const count = counts.get(award.category) ?? 0;
    if (count >= topCount) {
      topCount = count;
      topCategory = award.category;
    }
  }
  return topCategory;
}

/** 按得票数降序排列荣耀榜（平票保留添加顺序） */
export function sortLeaderboard(players: readonly PartyPlayer[]): PartyPlayer[] {
  return [...players].sort((a, b) => b.awards.length - a.awards.length);
}

/** 生成可一键复制的「今晚颁奖清单」纯文本 */
export function formatAwardsSummary(
  players: readonly PartyPlayer[],
  options: {
    heading: string;
    votesLabel: (count: number) => string;
    awardTitle: (category: Category) => string;
    noVotesYet: string;
  }
): string {
  const ranked = sortLeaderboard(players).filter((player) => player.awards.length > 0);
  if (ranked.length === 0) return `${options.heading}\n${options.noVotesYet}`;

  const lines: string[] = [options.heading, ''];
  ranked.forEach((player, index) => {
    const topCategory = getPlayerTopCategory(player);
    const titlePart = topCategory ? ` [${options.awardTitle(topCategory)}]` : '';
    lines.push(
      `${index + 1}. ${player.name}${titlePart} — ${options.votesLabel(player.awards.length)}`
    );
    player.awards.forEach((award) => {
      lines.push(`   • ${award.text}`);
    });
  });

  return lines.join('\n');
}

/** 安全读取本地收藏的题目 key 列表 */
export function readFavoriteKeys(storageKey: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

/** 安全写入本地收藏的题目 key 列表 */
export function writeFavoriteKeys(storageKey: string, keys: string[]): void {
  try {
    if (keys.length > 0) window.localStorage.setItem(storageKey, JSON.stringify(keys));
    else window.localStorage.removeItem(storageKey);
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}
