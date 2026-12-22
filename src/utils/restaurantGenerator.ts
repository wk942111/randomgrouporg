import { createPrivateHash } from '@/utils/privateHash';
import { parseLines, randomInt, shuffle } from '@/utils/random';

export type CuisineId =
  | 'chinese'
  | 'japanese'
  | 'italian'
  | 'mexican'
  | 'thai'
  | 'american'
  | 'mediterranean'
  | 'vegetarian'
  | 'korean'
  | 'indian'
  | 'french'
  | 'bbq'
  | 'burgers'
  | 'seafood'
  | 'vietnamese'
  | 'brunch';

export type BudgetTier = '$' | '$$' | '$$$';

export type DiningStyle = 'dineIn' | 'takeout' | 'fastCasual' | 'groupDining';

export type DietaryTag =
  | 'glutenFree'
  | 'vegan'
  | 'vegetarian'
  | 'halalFriendly'
  | 'lowFat';

export type DecisionMode = 'wheel' | 'bracket' | 'veto';
export type PoolSource = 'all' | 'builtin' | 'custom';

export interface RestaurantSpot {
  id: string;
  /** Built-in translation key under ui.spots.<spotKey>, or null for custom spots */
  spotKey: string | null;
  /** Custom user-entered name (only used when spotKey is null) */
  customName?: string;
  cuisine: CuisineId;
  budget: BudgetTier;
  styles: DiningStyle[];
  dietary: DietaryTag[];
  isCustom?: boolean;
}

export interface RestaurantFilters {
  cuisines: CuisineId[];
  budgets: BudgetTier[];
  styles: DiningStyle[];
  dietary: DietaryTag[];
}

export interface CustomSpotInput {
  id: string;
  name: string;
  cuisine: CuisineId;
  budget: BudgetTier;
  styles: DiningStyle[];
  dietary: DietaryTag[];
}

export interface RestaurantSharePayload {
  mode: DecisionMode;
  source: PoolSource;
  excludeHistory: boolean;
  filters: RestaurantFilters;
  customSpots: CustomSpotInput[];
}

export interface BracketState {
  round: number;
  matchIndex: number;
  currentRound: RestaurantSpot[];
  nextRound: RestaurantSpot[];
  champion: RestaurantSpot | null;
}

export interface VetoState {
  candidates: RestaurantSpot[];
  vetoedIds: string[];
  winner: RestaurantSpot | null;
}

export const ALL_CUISINES: readonly CuisineId[] = [
  'chinese',
  'japanese',
  'italian',
  'mexican',
  'thai',
  'american',
  'mediterranean',
  'vegetarian',
  'korean',
  'indian',
  'french',
  'bbq',
  'burgers',
  'seafood',
  'vietnamese',
  'brunch',
] as const;

export const ALL_BUDGETS: readonly BudgetTier[] = ['$', '$$', '$$$'] as const;

export const ALL_STYLES: readonly DiningStyle[] = [
  'dineIn',
  'takeout',
  'fastCasual',
  'groupDining',
] as const;

export const ALL_DIETARY: readonly DietaryTag[] = [
  'glutenFree',
  'vegan',
  'vegetarian',
  'halalFriendly',
  'lowFat',
] as const;

export const BUILTIN_RESTAURANTS: readonly RestaurantSpot[] = [
  {
    id: 'builtin_chineseNoodle',
    spotKey: 'chineseNoodle',
    cuisine: 'chinese',
    budget: '$',
    styles: ['fastCasual', 'takeout', 'dineIn'],
    dietary: ['vegetarian', 'vegan', 'lowFat'],
  },
  {
    id: 'builtin_chineseHotpot',
    spotKey: 'chineseHotpot',
    cuisine: 'chinese',
    budget: '$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['glutenFree', 'halalFriendly'],
  },
  {
    id: 'builtin_japaneseRamen',
    spotKey: 'japaneseRamen',
    cuisine: 'japanese',
    budget: '$',
    styles: ['fastCasual', 'takeout', 'dineIn'],
    dietary: ['vegetarian'],
  },
  {
    id: 'builtin_japaneseSushi',
    spotKey: 'japaneseSushi',
    cuisine: 'japanese',
    budget: '$$$',
    styles: ['dineIn', 'groupDining', 'takeout'],
    dietary: ['glutenFree', 'lowFat'],
  },
  {
    id: 'builtin_italianPizza',
    spotKey: 'italianPizza',
    cuisine: 'italian',
    budget: '$',
    styles: ['fastCasual', 'takeout', 'groupDining'],
    dietary: ['vegetarian', 'vegan'],
  },
  {
    id: 'builtin_italianTrattoria',
    spotKey: 'italianTrattoria',
    cuisine: 'italian',
    budget: '$$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['vegetarian', 'glutenFree'],
  },
  {
    id: 'builtin_mexicanTaqueria',
    spotKey: 'mexicanTaqueria',
    cuisine: 'mexican',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['glutenFree', 'vegan', 'vegetarian', 'halalFriendly'],
  },
  {
    id: 'builtin_mexicanCantina',
    spotKey: 'mexicanCantina',
    cuisine: 'mexican',
    budget: '$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['glutenFree', 'vegetarian'],
  },
  {
    id: 'builtin_thaiStreet',
    spotKey: 'thaiStreet',
    cuisine: 'thai',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['glutenFree', 'vegan', 'vegetarian', 'lowFat'],
  },
  {
    id: 'builtin_thaiKitchen',
    spotKey: 'thaiKitchen',
    cuisine: 'thai',
    budget: '$$',
    styles: ['dineIn', 'groupDining', 'takeout'],
    dietary: ['glutenFree', 'vegetarian'],
  },
  {
    id: 'builtin_americanDiner',
    spotKey: 'americanDiner',
    cuisine: 'american',
    budget: '$',
    styles: ['dineIn', 'fastCasual', 'takeout'],
    dietary: ['vegetarian'],
  },
  {
    id: 'builtin_americanSteakhouse',
    spotKey: 'americanSteakhouse',
    cuisine: 'american',
    budget: '$$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['glutenFree', 'lowFat'],
  },
  {
    id: 'builtin_mediterraneanFalafel',
    spotKey: 'mediterraneanFalafel',
    cuisine: 'mediterranean',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['vegan', 'vegetarian', 'halalFriendly', 'lowFat'],
  },
  {
    id: 'builtin_mediterraneanGrill',
    spotKey: 'mediterraneanGrill',
    cuisine: 'mediterranean',
    budget: '$$',
    styles: ['dineIn', 'groupDining', 'takeout'],
    dietary: ['glutenFree', 'halalFriendly', 'lowFat'],
  },
  {
    id: 'builtin_veggieBowl',
    spotKey: 'veggieBowl',
    cuisine: 'vegetarian',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['vegan', 'vegetarian', 'glutenFree', 'lowFat', 'halalFriendly'],
  },
  {
    id: 'builtin_veggieBistro',
    spotKey: 'veggieBistro',
    cuisine: 'vegetarian',
    budget: '$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['vegan', 'vegetarian', 'glutenFree'],
  },
  {
    id: 'builtin_koreanBibimbap',
    spotKey: 'koreanBibimbap',
    cuisine: 'korean',
    budget: '$',
    styles: ['fastCasual', 'takeout', 'dineIn'],
    dietary: ['glutenFree', 'vegetarian', 'lowFat'],
  },
  {
    id: 'builtin_koreanBbq',
    spotKey: 'koreanBbq',
    cuisine: 'korean',
    budget: '$$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['glutenFree', 'halalFriendly'],
  },
  {
    id: 'builtin_indianCurry',
    spotKey: 'indianCurry',
    cuisine: 'indian',
    budget: '$$',
    styles: ['dineIn', 'takeout', 'groupDining'],
    dietary: ['vegetarian', 'vegan', 'glutenFree', 'halalFriendly'],
  },
  {
    id: 'builtin_indianTandoori',
    spotKey: 'indianTandoori',
    cuisine: 'indian',
    budget: '$$',
    styles: ['dineIn', 'groupDining', 'takeout'],
    dietary: ['glutenFree', 'halalFriendly', 'lowFat'],
  },
  {
    id: 'builtin_frenchCreperie',
    spotKey: 'frenchCreperie',
    cuisine: 'french',
    budget: '$$',
    styles: ['dineIn', 'fastCasual'],
    dietary: ['vegetarian', 'glutenFree'],
  },
  {
    id: 'builtin_frenchBistro',
    spotKey: 'frenchBistro',
    cuisine: 'french',
    budget: '$$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['glutenFree', 'lowFat'],
  },
  {
    id: 'builtin_bbqSmokehouse',
    spotKey: 'bbqSmokehouse',
    cuisine: 'bbq',
    budget: '$$',
    styles: ['dineIn', 'takeout', 'groupDining'],
    dietary: ['glutenFree'],
  },
  {
    id: 'builtin_bbqSkewer',
    spotKey: 'bbqSkewer',
    cuisine: 'bbq',
    budget: '$',
    styles: ['fastCasual', 'takeout', 'groupDining'],
    dietary: ['glutenFree', 'halalFriendly'],
  },
  {
    id: 'builtin_burgerJoint',
    spotKey: 'burgerJoint',
    cuisine: 'burgers',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['vegetarian'],
  },
  {
    id: 'builtin_craftBurger',
    spotKey: 'craftBurger',
    cuisine: 'burgers',
    budget: '$$',
    styles: ['dineIn', 'takeout', 'groupDining'],
    dietary: ['vegetarian', 'glutenFree', 'halalFriendly'],
  },
  {
    id: 'builtin_seafoodPoke',
    spotKey: 'seafoodPoke',
    cuisine: 'seafood',
    budget: '$$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['glutenFree', 'lowFat'],
  },
  {
    id: 'builtin_seafoodOyster',
    spotKey: 'seafoodOyster',
    cuisine: 'seafood',
    budget: '$$$',
    styles: ['dineIn', 'groupDining'],
    dietary: ['glutenFree', 'lowFat'],
  },
  {
    id: 'builtin_vietPho',
    spotKey: 'vietPho',
    cuisine: 'vietnamese',
    budget: '$',
    styles: ['fastCasual', 'takeout', 'dineIn'],
    dietary: ['glutenFree', 'lowFat', 'halalFriendly'],
  },
  {
    id: 'builtin_vietBanhMi',
    spotKey: 'vietBanhMi',
    cuisine: 'vietnamese',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['vegan', 'vegetarian', 'lowFat'],
  },
  {
    id: 'builtin_brunchCafe',
    spotKey: 'brunchCafe',
    cuisine: 'brunch',
    budget: '$$',
    styles: ['dineIn', 'groupDining', 'fastCasual'],
    dietary: ['vegetarian', 'vegan', 'glutenFree'],
  },
  {
    id: 'builtin_brunchBakery',
    spotKey: 'brunchBakery',
    cuisine: 'brunch',
    budget: '$',
    styles: ['fastCasual', 'takeout'],
    dietary: ['vegetarian'],
  },
];

export const EMPTY_FILTERS: RestaurantFilters = {
  cuisines: [],
  budgets: [],
  styles: [],
  dietary: [],
};

export const MAX_CUSTOM_SPOTS = 40;
export const MAX_WHEEL_SLICES = 12;

const HASH_PREFIX = '#restaurant=';
const MAX_PAYLOAD_LENGTH = 8000;

export const restaurantShareHash = createPrivateHash(HASH_PREFIX, 'randomRestaurantShare');

export function customInputToSpot(input: CustomSpotInput): RestaurantSpot {
  return {
    id: input.id,
    spotKey: null,
    customName: input.name,
    cuisine: input.cuisine,
    budget: input.budget,
    styles: input.styles.length > 0 ? input.styles : ['dineIn', 'takeout'],
    dietary: input.dietary,
    isCustom: true,
  };
}

/** 结合候选来源、多维交集筛选与历史去重计算当前有效候选池 */
export function buildFilteredPool(params: {
  source: PoolSource;
  customSpots: readonly CustomSpotInput[];
  filters: RestaurantFilters;
  excludeHistory: boolean;
  historyIds: readonly string[];
}): {
  matchedBeforeHistory: RestaurantSpot[];
  activePool: RestaurantSpot[];
} {
  const customAsSpots = params.customSpots.map(customInputToSpot);
  const rawPool: RestaurantSpot[] =
    params.source === 'custom'
      ? customAsSpots
      : params.source === 'builtin'
        ? [...BUILTIN_RESTAURANTS]
        : [...customAsSpots, ...BUILTIN_RESTAURANTS];

  const { cuisines, budgets, styles, dietary } = params.filters;

  const matchedBeforeHistory = rawPool.filter((spot) => {
    if (cuisines.length > 0 && !cuisines.includes(spot.cuisine)) return false;
    if (budgets.length > 0 && !budgets.includes(spot.budget)) return false;
    if (styles.length > 0 && !styles.some((s) => spot.styles.includes(s))) return false;
    if (dietary.length > 0 && !dietary.every((d) => spot.dietary.includes(d))) return false;
    return true;
  });

  if (!params.excludeHistory || params.historyIds.length === 0) {
    return { matchedBeforeHistory, activePool: matchedBeforeHistory };
  }

  const historySet = new Set(params.historyIds);
  const activePool = matchedBeforeHistory.filter((spot) => !historySet.has(spot.id));
  return { matchedBeforeHistory, activePool };
}

/** 从活跃候选池中无偏抽取 1 项 */
export function pickUniformRestaurant(pool: readonly RestaurantSpot[]): RestaurantSpot | null {
  if (pool.length === 0) return null;
  return pool[randomInt(pool.length)];
}

/** 构造用于转盘展示的候选扇区（超过上限时使用 Fisher-Yates 无偏抽样） */
export function buildWheelCandidates(
  pool: readonly RestaurantSpot[],
  maxSlices = MAX_WHEEL_SLICES
): RestaurantSpot[] {
  if (pool.length <= maxSlices) return [...pool];
  return shuffle(pool).slice(0, maxSlices);
}

/** 初始化两两 PK 锦标赛（支持 2–8 支候选队伍，不足偶数时自动轮空晋级） */
export function createBracketDuel(pool: readonly RestaurantSpot[], maxEntrants = 8): BracketState | null {
  if (pool.length < 2) return null;
  const count = Math.min(pool.length, maxEntrants);
  const entrants = shuffle(pool).slice(0, count);
  return {
    round: 1,
    matchIndex: 0,
    currentRound: entrants,
    nextRound: [],
    champion: null,
  };
}

/** 获取当前两两对决的两名候选餐厅 */
export function getCurrentMatchup(
  state: BracketState
): [RestaurantSpot, RestaurantSpot] | null {
  if (state.champion) return null;
  const left = state.currentRound[state.matchIndex * 2];
  const right = state.currentRound[state.matchIndex * 2 + 1];
  if (!left || !right) return null;
  return [left, right];
}

/** 推进锦标赛对决（含单数队伍自动轮空处理） */
export function advanceBracketDuel(state: BracketState, winner: RestaurantSpot): BracketState {
  if (state.champion) return state;
  const updatedNext = [...state.nextRound, winner];
  const nextMatchIndex = state.matchIndex + 1;
  const pairStart = nextMatchIndex * 2;

  if (pairStart + 1 < state.currentRound.length) {
    return {
      ...state,
      matchIndex: nextMatchIndex,
      nextRound: updatedNext,
    };
  }

  // 如果本轮末尾余下 1 支队伍，自动轮空晋级下一轮
  const carried =
    pairStart < state.currentRound.length
      ? [...updatedNext, state.currentRound[pairStart]]
      : updatedNext;

  if (carried.length === 1) {
    return {
      round: state.round,
      matchIndex: 0,
      currentRound: carried,
      nextRound: [],
      champion: carried[0],
    };
  }

  return {
    round: state.round + 1,
    matchIndex: 0,
    currentRound: carried,
    nextRound: [],
    champion: null,
  };
}

/** 初始化 5-2-1 多人投票否决权流程 */
export function createVetoSession(pool: readonly RestaurantSpot[]): VetoState | null {
  if (pool.length === 0) return null;
  const count = Math.min(5, pool.length);
  const candidates = shuffle(pool).slice(0, count);
  return {
    candidates,
    vetoedIds: [],
    winner: candidates.length === 1 ? candidates[0] : null,
  };
}

/** 在 5-2-1 流程中执行否决或取消否决 */
export function toggleVetoCandidate(state: VetoState, spotId: string): VetoState {
  if (state.winner) return state;
  const isVetoed = state.vetoedIds.includes(spotId);
  if (isVetoed) {
    return {
      ...state,
      vetoedIds: state.vetoedIds.filter((id) => id !== spotId),
    };
  }
  const remaining = state.candidates.length - state.vetoedIds.length;
  if (remaining <= 2) return state;
  return {
    ...state,
    vetoedIds: [...state.vetoedIds, spotId],
  };
}

/** 批量解析多行自定义餐厅名称 */
export function parseCustomSpotLines(
  rawText: string,
  defaultCuisine: CuisineId,
  defaultBudget: BudgetTier
): CustomSpotInput[] {
  const lines = parseLines(rawText);
  return lines.slice(0, MAX_CUSTOM_SPOTS).map((line, idx) => ({
    id: `custom_${Date.now().toString(36)}_${idx}_${randomInt(99999).toString(36)}`,
    name: line.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 80),
    cuisine: defaultCuisine,
    budget: defaultBudget,
    styles: ['dineIn', 'takeout'],
    dietary: [],
  }));
}

function isCuisine(v: unknown): v is CuisineId {
  return typeof v === 'string' && (ALL_CUISINES as readonly string[]).includes(v);
}

function isBudget(v: unknown): v is BudgetTier {
  return typeof v === 'string' && (ALL_BUDGETS as readonly string[]).includes(v);
}

function isStyle(v: unknown): v is DiningStyle {
  return typeof v === 'string' && (ALL_STYLES as readonly string[]).includes(v);
}

function isDietary(v: unknown): v is DietaryTag {
  return typeof v === 'string' && (ALL_DIETARY as readonly string[]).includes(v);
}

/** 将自定义餐厅列表与筛选条件编码为隐私 Hash Token */
export function encodeRestaurantShare(payload: RestaurantSharePayload): string | null {
  const compact = {
    m: payload.mode,
    s: payload.source,
    ex: payload.excludeHistory ? 1 : 0,
    f: {
      c: payload.filters.cuisines,
      b: payload.filters.budgets,
      st: payload.filters.styles,
      d: payload.filters.dietary,
    },
    l: payload.customSpots.slice(0, MAX_CUSTOM_SPOTS).map((spot) => [
      spot.name.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 80),
      spot.cuisine,
      spot.budget,
      spot.styles,
      spot.dietary,
    ]),
  };

  try {
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    if (bytes.length > MAX_PAYLOAD_LENGTH) return null;
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (encoded.length > MAX_PAYLOAD_LENGTH) return null;
    return `${encoded.length.toString(36)}.${encoded}`;
  } catch {
    return null;
  }
}

/** 从隐私 Hash Token 安全解码餐单与筛选配置 */
export function decodeRestaurantShare(token: string): RestaurantSharePayload | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as {
      m?: unknown;
      s?: unknown;
      ex?: unknown;
      f?: { c?: unknown; b?: unknown; st?: unknown; d?: unknown };
      l?: unknown;
    };

    const mode: DecisionMode =
      parsed.m === 'wheel' || parsed.m === 'bracket' || parsed.m === 'veto' ? parsed.m : 'wheel';
    const source: PoolSource =
      parsed.s === 'all' || parsed.s === 'builtin' || parsed.s === 'custom' ? parsed.s : 'all';
    const excludeHistory = parsed.ex === 1;

    const filters: RestaurantFilters = {
      cuisines: Array.isArray(parsed.f?.c) ? parsed.f.c.filter(isCuisine) : [],
      budgets: Array.isArray(parsed.f?.b) ? parsed.f.b.filter(isBudget) : [],
      styles: Array.isArray(parsed.f?.st) ? parsed.f.st.filter(isStyle) : [],
      dietary: Array.isArray(parsed.f?.d) ? parsed.f.d.filter(isDietary) : [],
    };

    const customSpots: CustomSpotInput[] = [];
    if (Array.isArray(parsed.l)) {
      parsed.l.forEach((entry, idx) => {
        if (!Array.isArray(entry) || typeof entry[0] !== 'string') return;
        const cleanName = entry[0].replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 80);
        if (!cleanName) return;
        const cuisine: CuisineId = isCuisine(entry[1]) ? entry[1] : 'american';
        const budget: BudgetTier = isBudget(entry[2]) ? entry[2] : '$$';
        const styles: DiningStyle[] = Array.isArray(entry[3])
          ? entry[3].filter(isStyle)
          : ['dineIn', 'takeout'];
        const dietary: DietaryTag[] = Array.isArray(entry[4]) ? entry[4].filter(isDietary) : [];
        customSpots.push({
          id: `shared_${idx}_${cleanName.slice(0, 12)}`,
          name: cleanName,
          cuisine,
          budget,
          styles: styles.length > 0 ? styles : ['dineIn', 'takeout'],
          dietary,
        });
      });
    }

    return {
      mode,
      source,
      excludeHistory,
      filters,
      customSpots: customSpots.slice(0, MAX_CUSTOM_SPOTS),
    };
  } catch {
    return null;
  }
}

export function buildRestaurantShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
