import { SOURCE_IDS, type GeneratedName } from './types';

const STORAGE_KEY = 'random_name_generator_favorites';
export const MAX_FAVORITES = 200;

/** 收藏的唯一标识：来源 + 显示文本 */
export function favoriteKey(name: GeneratedName): string {
  return `${name.source}:${name.text}`;
}

function isGeneratedName(value: unknown): value is GeneratedName {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    SOURCE_IDS.some((id) => id === item.source) &&
    ['text', 'roman', 'given', 'surname'].every((key) => typeof item[key] === 'string') &&
    (item.gender === null || item.gender === 'female' || item.gender === 'male')
  );
}

export function readFavorites(): GeneratedName[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isGeneratedName).slice(0, MAX_FAVORITES) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: readonly GeneratedName[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // 隐私模式或空间不足时，收藏只在当前页面有效
  }
}
