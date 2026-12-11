import {
  ATMOSPHERE_IDS,
  BREATHABILITY_IDS,
  PLANET_TYPES,
  RING_STYLES,
  STAR_CLASSES,
  type PlanetProfile,
} from './planetEngine';

const STORAGE_KEY = 'randomgroup:planetGenerator:favorites:v1';
export const MAX_FAVORITES = 30;

export interface FavoritePlanet {
  key: string;
  planet: PlanetProfile;
  markdown: string;
}

function isValidPlanet(value: unknown): value is PlanetProfile {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<PlanetProfile>;
  return (
    typeof item.name === 'string' &&
    item.name.length > 0 &&
    typeof item.gravityG === 'number' &&
    typeof item.moons === 'number' &&
    typeof item.landmarkIndex === 'number' &&
    typeof item.ecologyIndex === 'number' &&
    typeof item.hookIndex === 'number' &&
    PLANET_TYPES.includes(item.type as PlanetProfile['type']) &&
    STAR_CLASSES.includes(item.star as PlanetProfile['star']) &&
    ATMOSPHERE_IDS.includes(item.atmosphere as PlanetProfile['atmosphere']) &&
    BREATHABILITY_IDS.includes(item.breathability as PlanetProfile['breathability']) &&
    RING_STYLES.includes(item.ring as PlanetProfile['ring']) &&
    Boolean(item.visual && typeof item.visual.paletteIndex === 'number')
  );
}

/** 从浏览器 localStorage 读取收藏星球（受 try/catch 保护） */
export function loadFavorites(): FavoritePlanet[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is FavoritePlanet =>
          Boolean(entry) &&
          typeof entry.key === 'string' &&
          typeof entry.markdown === 'string' &&
          isValidPlanet(entry.planet)
      )
      .slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}

/** 将收藏星球保存到 localStorage（受 try/catch 保护） */
export function storeFavorites(items: readonly FavoritePlanet[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_FAVORITES)));
  } catch {
    // 隐私模式或存储配额已满时静默降级
  }
}

export function planetFavoriteKey(planet: PlanetProfile): string {
  return [
    planet.name,
    planet.type,
    planet.star,
    planet.gravityG.toFixed(2),
    planet.atmosphere,
    planet.moons,
    planet.ring,
    planet.landmarkIndex,
    planet.ecologyIndex,
    planet.hookIndex,
  ].join('|');
}
