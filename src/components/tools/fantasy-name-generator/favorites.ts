import {
  FANTASY_CATEGORIES,
  type FantasyCategory,
  type FantasyNameEntry,
  type ResolvedStyle,
} from './nameEngine';

const STORAGE_KEY = 'fantasy_name_generator_favorites';
export const MAX_FAVORITES = 100;

const VALID_CATEGORIES = new Set<string>(FANTASY_CATEGORIES);
const VALID_STYLES = new Set<string>(['masculine', 'feminine', 'neutral']);

function isFantasyNameEntry(value: unknown): value is FantasyNameEntry {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  const styleOk =
    item.style === null || (typeof item.style === 'string' && VALID_STYLES.has(item.style));
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.baseName === 'string' &&
    item.baseName.length > 0 &&
    typeof item.epithet === 'string' &&
    typeof item.category === 'string' &&
    VALID_CATEGORIES.has(item.category) &&
    styleOk
  );
}

/** 读取浏览器本地收藏的奇幻名称 */
export function loadFavorites(): FantasyNameEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isFantasyNameEntry)
      .map((item) => ({
        id: item.id,
        baseName: item.baseName,
        epithet: item.epithet,
        category: item.category as FantasyCategory,
        style: item.style as ResolvedStyle | null,
      }))
      .slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}

/** 将收藏写入浏览器本地存储，隐私模式或异常时静默忽略 */
export function storeFavorites(items: readonly FantasyNameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_FAVORITES)));
  } catch {
    // 浏览器禁用 localStorage 时仅保留本次会话状态
  }
}
