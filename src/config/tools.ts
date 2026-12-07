/**
 * 工具注册表：所有工具页的唯一数据源。
 * 路由注册、sitemap、工具目录页、相关工具推荐、页脚链接都从这里生成。
 *
 * 新增工具的步骤（详见 docs/新增工具开发规范.md）：
 * 1. 在 TOOLS 中添加一项，并在 ToolIcon 中准备图标
 * 2. 新建 src/app/[locale]/<slug>/page.tsx 与 src/components/tools/<slug>/ 组件
 * 3. 新建 src/messages/tools/<id>/<locale>.json（17 种语言），内容合并到 tools.<id>
 * 4. 运行 python3 scripts/sync-tool-names.py，把工具名和分类名同步到
 *    src/messages/<locale>.json 的 common.toolNames / toolCategories / toolCategoriesNav
 * 5. 新增分类时，同时在 src/messages/tools/*.json 的 toolsIndex.categories 与
 *    toolsIndex.categoriesNav（顶部导航短名称）中补充
 */

export type ToolCategory = 'grouping' | 'random' | 'classroom' | 'games';

export type ToolIconName =
  | 'group'
  | 'pair'
  | 'team'
  | 'number'
  | 'letter'
  | 'globe'
  | 'paw'
  | 'cube'
  | 'timer'
  | 'seat'
  | 'ball'
  | 'wheel'
  | 'coin'
  | 'dice'
  | 'palette'
  | 'bracket'
  | 'pick'
  | 'split'
  | 'chat'
  | 'gift'
  | 'spin'
  | 'cards'
  | 'mask'
  | 'pencil'
  | 'idCard'
  | 'film'
  | 'character'
  | 'calendar'
  | 'shuffle';

export interface ToolConfig {
  /** 文案命名空间 key，对应 tools.<id> 与 common.toolNames.<id> */
  id: string;
  /** URL 路径（不含语言前缀和斜杠），首页工具为空字符串 */
  slug: string;
  category: ToolCategory;
  icon: ToolIconName;
  /** 相关工具 id，用于页面底部互链 */
  related: string[];
}

/** 首页的随机分组工具，只用于目录页和相关推荐，不生成新路由 */
export const HOME_TOOL: ToolConfig = {
  id: 'groupGenerator',
  slug: '',
  category: 'grouping',
  icon: 'group',
  related: [
    'teamGenerator',
    'pairGenerator',
    'namePicker',
    'seatingChart',
    'secretSanta',
    'classroomTimer',
    'numberGenerator',
  ],
};

/** 独立工具页（不含首页） */
export const TOOLS: ToolConfig[] = [
  {
    id: 'pairGenerator',
    slug: 'random-pair-generator',
    category: 'grouping',
    icon: 'pair',
    related: ['groupGenerator', 'teamGenerator', 'seatingChart'],
  },
  {
    id: 'teamGenerator',
    slug: 'random-team-generator',
    category: 'grouping',
    icon: 'team',
    related: ['groupGenerator', 'pairGenerator', 'bracketGenerator'],
  },
  {
    id: 'bracketGenerator',
    slug: 'bracket-generator',
    category: 'grouping',
    icon: 'bracket',
    related: ['teamGenerator', 'pairGenerator', 'nflTeamGenerator'],
  },
  {
    id: 'secretSanta',
    slug: 'secret-santa-generator',
    category: 'grouping',
    icon: 'gift',
    related: ['namePicker', 'pairGenerator', 'groupGenerator'],
  },
  {
    id: 'numberGenerator',
    slug: 'random-number-generator',
    category: 'random',
    icon: 'number',
    related: ['letterGenerator', 'dateGenerator', 'teamGenerator', 'classroomTimer'],
  },
  {
    id: 'letterGenerator',
    slug: 'random-letter-generator',
    category: 'random',
    icon: 'letter',
    related: ['numberGenerator', 'objectGenerator', 'animalGenerator'],
  },
  {
    id: 'countryGenerator',
    slug: 'random-country-generator',
    category: 'random',
    icon: 'globe',
    related: ['animalGenerator', 'objectGenerator', 'letterGenerator'],
  },
  {
    id: 'animalGenerator',
    slug: 'random-animal-generator',
    category: 'random',
    icon: 'paw',
    related: ['objectGenerator', 'characterGenerator', 'countryGenerator', 'letterGenerator'],
  },
  {
    id: 'objectGenerator',
    slug: 'random-object-generator',
    category: 'random',
    icon: 'cube',
    related: ['animalGenerator', 'pictionaryWords', 'letterGenerator', 'countryGenerator'],
  },
  {
    id: 'colorGenerator',
    slug: 'random-color-generator',
    category: 'random',
    icon: 'palette',
    related: ['letterGenerator', 'numberGenerator', 'objectGenerator'],
  },
  {
    id: 'nameGenerator',
    slug: 'random-name-generator',
    category: 'random',
    icon: 'idCard',
    related: ['characterGenerator', 'namePicker', 'letterGenerator'],
  },
  {
    id: 'movieGenerator',
    slug: 'random-movie-generator',
    category: 'random',
    icon: 'film',
    related: ['characterGenerator', 'spinWheel', 'charadesGenerator'],
  },
  {
    id: 'characterGenerator',
    slug: 'random-character-generator',
    category: 'random',
    icon: 'character',
    related: ['nameGenerator', 'animalGenerator', 'diceRoller'],
  },
  {
    id: 'dateGenerator',
    slug: 'random-date-generator',
    category: 'random',
    icon: 'calendar',
    related: ['numberGenerator', 'nameGenerator', 'listRandomizer'],
  },
  {
    id: 'listRandomizer',
    slug: 'list-randomizer',
    category: 'random',
    icon: 'shuffle',
    related: ['namePicker', 'groupGenerator', 'spinWheel'],
  },
  {
    id: 'nflTeamGenerator',
    slug: 'random-nfl-team-generator',
    category: 'random',
    icon: 'ball',
    related: ['nbaTeamGenerator', 'mlbTeamGenerator', 'teamGenerator'],
  },
  {
    id: 'nbaTeamGenerator',
    slug: 'random-nba-team-generator',
    category: 'random',
    icon: 'ball',
    related: ['nflTeamGenerator', 'mlbTeamGenerator', 'teamGenerator'],
  },
  {
    id: 'mlbTeamGenerator',
    slug: 'random-mlb-team-generator',
    category: 'random',
    icon: 'ball',
    related: ['nflTeamGenerator', 'nbaTeamGenerator', 'teamGenerator'],
  },
  {
    id: 'namePicker',
    slug: 'random-name-picker',
    category: 'classroom',
    icon: 'pick',
    related: ['groupGenerator', 'spinWheel', 'listRandomizer', 'seatingChart', 'classroomTimer'],
  },
  {
    id: 'classroomTimer',
    slug: 'classroom-timer',
    category: 'classroom',
    icon: 'timer',
    related: ['namePicker', 'seatingChart', 'groupGenerator'],
  },
  {
    id: 'seatingChart',
    slug: 'seating-chart-generator',
    category: 'classroom',
    icon: 'seat',
    related: ['groupGenerator', 'pairGenerator', 'classroomTimer'],
  },
  {
    id: 'spinWheel',
    slug: 'spin-the-wheel',
    category: 'games',
    icon: 'spin',
    related: ['yesNoWheel', 'namePicker', 'listRandomizer'],
  },
  {
    id: 'yesNoWheel',
    slug: 'yes-or-no-wheel',
    category: 'games',
    icon: 'wheel',
    related: ['spinWheel', 'coinFlip', 'diceRoller', 'namePicker'],
  },
  {
    id: 'coinFlip',
    slug: 'flip-a-coin',
    category: 'games',
    icon: 'coin',
    related: ['yesNoWheel', 'diceRoller', 'cardGenerator', 'numberGenerator'],
  },
  {
    id: 'diceRoller',
    slug: 'dice-roller',
    category: 'games',
    icon: 'dice',
    related: ['coinFlip', 'cardGenerator', 'numberGenerator', 'yesNoWheel'],
  },
  {
    id: 'cardGenerator',
    slug: 'random-card-generator',
    category: 'games',
    icon: 'cards',
    related: ['diceRoller', 'coinFlip', 'numberGenerator'],
  },
  {
    id: 'wouldYouRather',
    slug: 'would-you-rather-questions',
    category: 'games',
    icon: 'split',
    related: ['truthOrDare', 'charadesGenerator', 'yesNoWheel', 'namePicker'],
  },
  {
    id: 'truthOrDare',
    slug: 'truth-or-dare-questions',
    category: 'games',
    icon: 'chat',
    related: ['wouldYouRather', 'charadesGenerator', 'pictionaryWords', 'namePicker'],
  },
  {
    id: 'charadesGenerator',
    slug: 'charades-generator',
    category: 'games',
    icon: 'mask',
    related: ['pictionaryWords', 'truthOrDare', 'teamGenerator'],
  },
  {
    id: 'pictionaryWords',
    slug: 'pictionary-word-generator',
    category: 'games',
    icon: 'pencil',
    related: ['charadesGenerator', 'objectGenerator', 'teamGenerator'],
  },
];

/**
 * 随机数生成器的预设范围页，如 /random-number-generator/1-100。
 * 只出现在随机数页面的快捷入口和 sitemap 中，不进导航。
 */
export const NUMBER_PRESETS: { min: number; max: number }[] = [
  { min: 1, max: 3 },
  { min: 1, max: 4 },
  { min: 1, max: 6 },
  { min: 1, max: 10 },
  { min: 1, max: 100 },
];

export function getNumberPresetPath(preset: { min: number; max: number }): string {
  return `/random-number-generator/${preset.min}-${preset.max}`;
}

/** 除工具页外，其他需要注册路由和写入 sitemap 的子页面 */
export const EXTRA_TOOL_PATHS: string[] = NUMBER_PRESETS.map(getNumberPresetPath);

export const TOOL_CATEGORIES: ToolCategory[] = ['grouping', 'random', 'classroom', 'games'];

export const ALL_TOOLS: ToolConfig[] = [HOME_TOOL, ...TOOLS];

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
