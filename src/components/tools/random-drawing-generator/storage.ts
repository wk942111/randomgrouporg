export const MAX_FAVORITES = 50;

const FAVORITES_KEY = 'drawingGenerator.favorites';
const CHALLENGE_KEY = 'drawingGenerator.challenge';

/** 保存的都是生成时的文本，切换语言或题库更新后内容不变 */
function loadTexts(key: string, max: number): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string').slice(0, max);
  } catch {
    return [];
  }
}

function storeTexts(key: string, texts: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(texts));
  } catch {
    // 隐私模式或存储已满时忽略，内容仅在本次访问中有效
  }
}

export const loadFavorites = () => loadTexts(FAVORITES_KEY, MAX_FAVORITES);
export const storeFavorites = (texts: string[]) => storeTexts(FAVORITES_KEY, texts);
export const loadChallenge = (days: number) => loadTexts(CHALLENGE_KEY, days);
export const storeChallenge = (texts: string[]) => storeTexts(CHALLENGE_KEY, texts);
