/**
 * 工具注册表：所有工具页的唯一数据源。
 * 路由注册、sitemap、工具目录页、相关工具推荐、页脚链接都从这里生成。
 *
 * 新增工具的步骤：
 * 1. 在 TOOLS 中添加一项（id 与 src/messages/tools/*.json 中的 tools.<id> 对应）
 * 2. 新建 src/app/[locale]/<slug>/page.tsx
 * 3. 在 src/messages/tools/<locale>.json 中补充 tools.<id> 文案
 * 4. 运行 python3 scripts/sync-tool-names.py，把工具名和分类名同步到
 *    src/messages/<locale>.json 的 common.toolNames / common.toolCategories
 */

export type ToolCategory = 'grouping' | 'random' | 'classroom' | 'games';

export type ToolIconName = 'group' | 'pair';

export interface ToolConfig {
  /** 文案命名空间 key，对应 tools.<id> 与 common.toolNames.<id> */
  id: string;
  /** URL 路径（不含语言前缀和斜杠），首页工具为空字符串 */
  slug: string;
  category: ToolCategory;
  icon: ToolIconName;
  /** 相关工具 id，用于页面底部互链 */
  related: string[];
  /** 是否在顶部导航中直接显示工具名（建议不超过 3 个） */
  featured?: boolean;
}

/** 首页的随机分组工具，只用于目录页和相关推荐，不生成新路由 */
export const HOME_TOOL: ToolConfig = {
  id: 'groupGenerator',
  slug: '',
  category: 'grouping',
  icon: 'group',
  related: [],
  featured: true,
};

/** 独立工具页（不含首页） */
export const TOOLS: ToolConfig[] = [
  {
    id: 'pairGenerator',
    slug: 'random-pair-generator',
    category: 'grouping',
    icon: 'pair',
    related: ['groupGenerator'],
    featured: true,
  },
];

export const TOOL_CATEGORIES: ToolCategory[] = ['grouping', 'random', 'classroom', 'games'];

export const ALL_TOOLS: ToolConfig[] = [HOME_TOOL, ...TOOLS];

export const FEATURED_TOOLS: ToolConfig[] = ALL_TOOLS.filter((tool) => tool.featured);

/** 按分类分组，只返回有工具的分类 */
export function getToolsByCategory(): { category: ToolCategory; tools: ToolConfig[] }[] {
  return TOOL_CATEGORIES.map((category) => ({
    category,
    tools: ALL_TOOLS.filter((tool) => tool.category === category),
  })).filter((group) => group.tools.length > 0);
}

export function getToolById(id: string): ToolConfig | undefined {
  return ALL_TOOLS.find((tool) => tool.id === id);
}

export function getToolPath(tool: ToolConfig): string {
  return tool.slug ? `/${tool.slug}` : '/';
}

/** 相关工具：优先用配置的 related，不足时补同分类工具，始终包含首页工具 */
export function getRelatedTools(id: string, limit = 6): ToolConfig[] {
  const current = getToolById(id);
  if (!current) return [];

  const picked = new Map<string, ToolConfig>();
  const add = (tool: ToolConfig | undefined) => {
    if (tool && tool.id !== id && !picked.has(tool.id)) picked.set(tool.id, tool);
  };

  current.related.forEach((relatedId) => add(getToolById(relatedId)));
  add(HOME_TOOL);
  ALL_TOOLS.filter((tool) => tool.category === current.category).forEach(add);
  ALL_TOOLS.forEach(add);

  return Array.from(picked.values()).slice(0, limit);
}
