import { GENRES, type Genre } from './prompts';

const STORAGE_KEY = 'writing_prompt_generator_favorites';
export const MAX_FAVORITES = 50;

export type FavoriteTag = Genre | 'mix';

export interface SavedPrompt {
  /** 唯一标识（用于去重） */
  id: string;
  tag: FavoriteTag;
  text: string;
}

const VALID_TAGS = new Set<string>([...GENRES, 'mix']);

function isSavedPrompt(value: unknown): value is SavedPrompt {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.tag === 'string' &&
    VALID_TAGS.has(item.tag) &&
    typeof item.text === 'string' &&
    item.text.length > 0
  );
}

/** 从浏览器本地读取收藏的写作提示 */
export function loadFavorites(): SavedPrompt[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedPrompt).slice(0, MAX_FAVORITES) : [];
  } catch {
    return [];
  }
}

/** 保存收藏到浏览器本地，隐私模式或配额满时静默忽略 */
export function storeFavorites(items: readonly SavedPrompt[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_FAVORITES)));
  } catch {
    // 浏览器限制本地存储时仅在当前会话有效
  }
}
