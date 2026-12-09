import type { QuestionType } from '../truth-or-dare-questions/deck';

/** 场景（顺序即页面上的显示顺序），对应文案 ui.truths.<场景>、ui.dares.<场景> */
export const SCENES = ['dateNight', 'newLove', 'longTerm', 'longDistance'] as const;
export type Scene = (typeof SCENES)[number];

export type PromptBank = Record<Scene, string[]>;

/** 两位玩家的编号 */
export type Player = 0 | 1;

/** 一局的回合数，每回合两人各一次 */
export const ROUND_OPTIONS = [5, 10] as const;
export type Rounds = (typeof ROUND_OPTIONS)[number];

/** 每人每局可以跳过的次数（换题不限次数） */
export const MAX_SKIPS = 3;

export interface Prompt {
  scene: Scene;
  type: QuestionType;
  index: number;
}

/** 已结束的一次：完成得一颗心，跳过没有 */
export interface Turn {
  player: Player;
  type: QuestionType;
  isDone: boolean;
}

// ---------- 约会清单里的大冒险，以「场景:序号」保存，换语言后仍然有效 ----------

export const dareKey = (scene: Scene, index: number): string => `${scene}:${index}`;

/** 按保存的键取出大冒险文字，键无效时返回 undefined */
export function dareText(dares: PromptBank, key: string): string | undefined {
  const [scene, index] = key.split(':');
  return SCENES.includes(scene as Scene) ? dares[scene as Scene][Number(index)] : undefined;
}

// ---------- 本机保存（昵称与约会清单） ----------

const STORAGE_KEY = 'truthOrDareCouples';

export const NAME_MAX_LENGTH = 20;

export interface SavedData {
  names: [string, string];
  dateList: string[];
}

const toName = (value: unknown): string =>
  typeof value === 'string' ? value.slice(0, NAME_MAX_LENGTH) : '';

export function loadSaved(): SavedData {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SavedData>;
    const names = Array.isArray(data.names) ? data.names : [];
    const dateList = Array.isArray(data.dateList) ? data.dateList : [];
    return {
      names: [toName(names[0]), toName(names[1])],
      dateList: Array.from(new Set(dateList.filter((key) => typeof key === 'string'))),
    };
  } catch {
    return { names: ['', ''], dateList: [] };
  }
}

export function saveData(data: SavedData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 存储不可用时忽略，本次访问内仍然有效
  }
}
