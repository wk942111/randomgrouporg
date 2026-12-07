export const MAX_FAVORITES = 50;
const STORAGE_KEY = 'teamNameGenerator.favorites';

/** 收藏只保存队名文本，切换语言后内容不变 */
export function loadFavorites(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    const names = parsed.filter((item): item is string => typeof item === 'string' && item !== '');
    return Array.from(new Set(names)).slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}

export function storeFavorites(favorites: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // 隐私模式或存储已满时忽略，收藏仅在本次访问中有效
  }
}
