/** 随机物品类生成器（动物、物品等）的单条数据 */
export interface GeneratorItem<C extends string = string> {
  /** 稳定的英文键，名称在 tools.<toolId>.ui.items.<id> */
  id: string;
  emoji: string;
  /** 分类键，名称在 tools.<toolId>.ui.categories.<category> */
  category: C;
}
