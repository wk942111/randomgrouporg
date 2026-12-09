export const MAX_FAVORITES = 30;
const STORAGE_KEY = 'powerGenerator.favorites';

/** 收藏保存的是当时显示的文本快照，切换语言后内容不变 */
export interface FavoritePower {
  name: string;
  /** 完整的多行文本，同时作为唯一标识 */
  text: string;
}

function isFavorite(value: unknown): value is FavoritePower {
  if (typeof value !== 'object' || value === null) return false;
  const { name, text } = value as Record<string, unknown>;
  return typeof name === 'string' && typeof text === 'string';
}

export function loadFavorites(): FavoritePower[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isFavorite).slice(0, MAX_FAVORITES) : [];
  } catch {
    return [];
  }
}

export function storeFavorites(favorites: FavoritePower[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // 隐私模式或存储已满时忽略，收藏仅在本次访问中有效
  }
}
