import { SOURCE_IDS } from '../random-name-generator/types';
import type { Surname } from './surnameLogic';

const STORAGE_KEY = 'random_last_name_generator_favorites';
export const MAX_FAVORITES = 200;

function isSurname(value: unknown): value is Surname {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    SOURCE_IDS.some((id) => id === item.source) &&
    ['text', 'alt', 'roman'].every((key) => typeof item[key] === 'string')
  );
}

export function readFavorites(): Surname[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isSurname).slice(0, MAX_FAVORITES) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: readonly Surname[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // 隐私模式或空间不足时，收藏只在当前页面有效
  }
}
