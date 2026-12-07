import { FOODS } from './foods';

const STORAGE_KEY = 'foodGenerator.excluded';

/** 读取“不想吃”的食物 id，忽略已不存在的 id */
export function loadExcluded(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return FOODS.filter((food) => saved.includes(food.id)).map((food) => food.id);
  } catch {
    return [];
  }
}

export function storeExcluded(ids: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // 隐私模式或存储已满时只在本次访问内有效
  }
}
