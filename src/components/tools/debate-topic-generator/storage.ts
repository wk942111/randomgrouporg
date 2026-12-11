const STORAGE_KEY = 'debate_topic_generator_favorites_v1';
export const MAX_FAVORITES = 60;

/** 从浏览器 localStorage 读取收藏的辩题 ID 列表 */
export function loadFavoriteIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const value of parsed) {
      if (typeof value === 'string' && value.length > 0 && !seen.has(value)) {
        seen.add(value);
        result.push(value);
        if (result.length >= MAX_FAVORITES) break;
      }
    }
    return result;
  } catch {
    return [];
  }
}

/** 将收藏的辩题 ID 列表写入 localStorage，隐私模式或配额受限时静默忽略 */
export function storeFavoriteIds(ids: readonly string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_FAVORITES)));
  } catch {
    // 浏览器限制本地存储时仅在当前会话保持
  }
}
