/** 美国人口普查局（U.S. Census Bureau）四大区域 */
export const REGIONS = ['northeast', 'midwest', 'south', 'west'] as const;
export type Region = (typeof REGIONS)[number];

export interface UsState {
  /** 邮政缩写，同时是文案 ui.states 的键 */
  code: string;
  /** 英文名，非英语界面里作为对照显示 */
  english: string;
  region: Region;
  /** 加入联邦的年份；最早的 13 州为批准宪法的年份。华盛顿特区不是州，为 null */
  year: number | null;
  /** 加入联邦的次序（1–50）；华盛顿特区为 null */
  order: number | null;
  /** 英文别名 */
  nickname: string;
  /** 图块地图中的位置（从 0 开始） */
  row: number;
  col: number;
}

/** 文案文件 ui.states.<缩写> 的结构；华盛顿特区没有首府和最大城市 */
export interface StateText {
  name: string;
  nickname: string;
  capital?: string;
  largestCity?: string;
}
export type StateTexts = Record<string, StateText>;

export const DC_CODE = 'DC';
export const MAP_COLUMNS = 11;

type Row = [string, string, Region, number | null, number | null, string, number, number];

// 缩写、英文名、区域、加入年份、次序、英文别名、地图行、地图列
const ROWS: Row[] = [
  ['AL', 'Alabama', 'south', 1819, 22, 'Yellowhammer State', 6, 6],
  ['AK', 'Alaska', 'west', 1959, 49, 'The Last Frontier', 0, 0],
  ['AZ', 'Arizona', 'west', 1912, 48, 'Grand Canyon State', 5, 1],
  ['AR', 'Arkansas', 'south', 1836, 25, 'Natural State', 5, 4],
  ['CA', 'California', 'west', 1850, 31, 'Golden State', 4, 0],
  ['CO', 'Colorado', 'west', 1876, 38, 'Centennial State', 4, 2],
  ['CT', 'Connecticut', 'northeast', 1788, 5, 'Constitution State', 3, 9],
  ['DE', 'Delaware', 'south', 1787, 1, 'First State', 4, 9],
  ['FL', 'Florida', 'south', 1845, 27, 'Sunshine State', 7, 8],
  ['GA', 'Georgia', 'south', 1788, 4, 'Peach State', 6, 7],
  ['HI', 'Hawaii', 'west', 1959, 50, 'Aloha State', 7, 0],
  ['ID', 'Idaho', 'west', 1890, 43, 'Gem State', 2, 1],
  ['IL', 'Illinois', 'midwest', 1818, 21, 'Prairie State', 2, 5],
  ['IN', 'Indiana', 'midwest', 1816, 19, 'Hoosier State', 3, 5],
  ['IA', 'Iowa', 'midwest', 1846, 29, 'Hawkeye State', 3, 4],
  ['KS', 'Kansas', 'midwest', 1861, 34, 'Sunflower State', 5, 3],
  ['KY', 'Kentucky', 'south', 1792, 15, 'Bluegrass State', 4, 5],
  ['LA', 'Louisiana', 'south', 1812, 18, 'Pelican State', 6, 4],
  ['ME', 'Maine', 'northeast', 1820, 23, 'Pine Tree State', 0, 10],
  ['MD', 'Maryland', 'south', 1788, 7, 'Old Line State', 4, 8],
  ['MA', 'Massachusetts', 'northeast', 1788, 6, 'Bay State', 2, 9],
  ['MI', 'Michigan', 'midwest', 1837, 26, 'Great Lakes State', 2, 6],
  ['MN', 'Minnesota', 'midwest', 1858, 32, 'North Star State', 2, 4],
  ['MS', 'Mississippi', 'south', 1817, 20, 'Magnolia State', 6, 5],
  ['MO', 'Missouri', 'midwest', 1821, 24, 'Show Me State', 4, 4],
  ['MT', 'Montana', 'west', 1889, 41, 'Treasure State', 2, 2],
  ['NE', 'Nebraska', 'midwest', 1867, 37, 'Cornhusker State', 4, 3],
  ['NV', 'Nevada', 'west', 1864, 36, 'Silver State', 3, 1],
  ['NH', 'New Hampshire', 'northeast', 1788, 9, 'Granite State', 1, 10],
  ['NJ', 'New Jersey', 'northeast', 1787, 3, 'Garden State', 3, 8],
  ['NM', 'New Mexico', 'west', 1912, 47, 'Land of Enchantment', 5, 2],
  ['NY', 'New York', 'northeast', 1788, 11, 'Empire State', 2, 8],
  ['NC', 'North Carolina', 'south', 1789, 12, 'Tar Heel State', 5, 6],
  ['ND', 'North Dakota', 'midwest', 1889, 39, 'Peace Garden State', 2, 3],
  ['OH', 'Ohio', 'midwest', 1803, 17, 'Buckeye State', 3, 6],
  ['OK', 'Oklahoma', 'south', 1907, 46, 'Sooner State', 6, 3],
  ['OR', 'Oregon', 'west', 1859, 33, 'Beaver State', 3, 0],
  ['PA', 'Pennsylvania', 'northeast', 1787, 2, 'Keystone State', 3, 7],
  ['RI', 'Rhode Island', 'northeast', 1790, 13, 'Ocean State', 3, 10],
  ['SC', 'South Carolina', 'south', 1788, 8, 'Palmetto State', 5, 7],
  ['SD', 'South Dakota', 'midwest', 1889, 40, 'Mount Rushmore State', 3, 3],
  ['TN', 'Tennessee', 'south', 1796, 16, 'Volunteer State', 5, 5],
  ['TX', 'Texas', 'south', 1845, 28, 'Lone Star State', 7, 3],
  ['UT', 'Utah', 'west', 1896, 45, 'Beehive State', 4, 1],
  ['VT', 'Vermont', 'northeast', 1791, 14, 'Green Mountain State', 1, 9],
  ['VA', 'Virginia', 'south', 1788, 10, 'Old Dominion', 4, 7],
  ['WA', 'Washington', 'west', 1889, 42, 'Evergreen State', 2, 0],
  ['WV', 'West Virginia', 'south', 1863, 35, 'Mountain State', 4, 6],
  ['WI', 'Wisconsin', 'midwest', 1848, 30, 'Badger State', 1, 5],
  ['WY', 'Wyoming', 'west', 1890, 44, 'Equality State', 3, 2],
  [DC_CODE, 'Washington, D.C.', 'south', null, null, 'The District', 5, 8],
];

/** 50 个州 + 华盛顿特区（排在最后） */
export const PLACES: UsState[] = ROWS.map(
  ([code, english, region, year, order, nickname, row, col]) => ({
    code,
    english,
    region,
    year,
    order,
    nickname,
    row,
    col,
  })
);

/** 50 个州，不含华盛顿特区 */
export const STATES = PLACES.filter((place) => place.code !== DC_CODE);

/** 地图按从上到下、从左到右排列，让 DOM 顺序与视觉顺序一致 */
export const MAP_TILES = [...PLACES].sort((a, b) => a.row - b.row || a.col - b.col);

/** 每个区域的州数（不含华盛顿特区） */
export const REGION_COUNTS = Object.fromEntries(
  REGIONS.map((region) => [region, STATES.filter((state) => state.region === region).length])
) as Record<Region, number>;

/** 方向键导航：返回该方向上最近的方格，没有则返回 null */
export function neighborTile(from: UsState, dx: number, dy: number): UsState | null {
  const candidates = MAP_TILES.filter((tile) =>
    dx !== 0 ? tile.row === from.row && (tile.col - from.col) * dx > 0 : (tile.row - from.row) * dy > 0
  );
  if (candidates.length === 0) return null;
  // 上下移动时优先最近的一行，再取列最接近的
  const distance = (tile: UsState) =>
    Math.abs(tile.row - from.row) * MAP_COLUMNS + Math.abs(tile.col - from.col);
  return candidates.reduce((best, tile) => (distance(tile) < distance(best) ? tile : best));
}
