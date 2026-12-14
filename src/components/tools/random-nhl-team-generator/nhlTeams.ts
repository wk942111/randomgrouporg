import { shuffle } from '@/utils/random';

export type NhlConference = 'Eastern' | 'Western';
export type NhlDivision = 'Atlantic' | 'Metropolitan' | 'Central' | 'Pacific';
export type NhlCountry = 'US' | 'CA';
export type NhlScopePreset = 'all' | 'eastern' | 'western' | 'us' | 'canada' | 'originalSix';
export type NhlMatchupRule = 'any' | 'crossConference' | 'sameDivision';

export interface NhlTeam {
  id: string;
  city: string;
  nickname: string;
  name: string;
  abbr: string;
  conference: NhlConference;
  division: NhlDivision;
  country: NhlCountry;
  founded: number;
  originalSix: boolean;
  primaryColor: string;
  secondaryColor: string;
}

export interface NhlMatchup {
  home: NhlTeam;
  away: NhlTeam;
  isCrossConference: boolean;
  isSameDivision: boolean;
}

export interface NhlDivisionStat {
  conference: NhlConference;
  division: NhlDivision;
  count: number;
  usCount: number;
  caCount: number;
  originalSixCount: number;
  oddsFraction: string;
  oddsPercent: string;
  teamsSummary: string;
}

type RawNhlRow = [
  city: string,
  nickname: string,
  abbr: string,
  conference: NhlConference,
  division: NhlDivision,
  country: NhlCountry,
  founded: number,
  originalSix: boolean,
  primaryColor: string,
  secondaryColor: string,
];

/**
 * 全部 32 支现役 NHL 球队数据集（含 2025 年 5 月正式定名的 Utah Mammoth）。
 * 仅包含客观公开信息与双色球衣配色代码，不含任何版权图片或商标文件。
 */
const RAW_NHL_TEAMS: readonly RawNhlRow[] = [
  // Eastern Conference — Atlantic Division (8 teams: 5 US, 3 CA; 4 Original Six)
  ['Boston', 'Bruins', 'BOS', 'Eastern', 'Atlantic', 'US', 1924, true, '#FFB81C', '#000000'],
  ['Buffalo', 'Sabres', 'BUF', 'Eastern', 'Atlantic', 'US', 1970, false, '#003087', '#FFB81C'],
  ['Detroit', 'Red Wings', 'DET', 'Eastern', 'Atlantic', 'US', 1926, true, '#CE1126', '#FFFFFF'],
  ['Florida', 'Panthers', 'FLA', 'Eastern', 'Atlantic', 'US', 1993, false, '#C8102E', '#041E42'],
  ['Montreal', 'Canadiens', 'MTL', 'Eastern', 'Atlantic', 'CA', 1909, true, '#AF1E2D', '#192168'],
  ['Ottawa', 'Senators', 'OTT', 'Eastern', 'Atlantic', 'CA', 1992, false, '#C52032', '#C2912C'],
  ['Tampa Bay', 'Lightning', 'TBL', 'Eastern', 'Atlantic', 'US', 1992, false, '#002868', '#FFFFFF'],
  ['Toronto', 'Maple Leafs', 'TOR', 'Eastern', 'Atlantic', 'CA', 1917, true, '#00205B', '#FFFFFF'],

  // Eastern Conference — Metropolitan Division (8 teams: 8 US, 0 CA; 1 Original Six)
  ['Carolina', 'Hurricanes', 'CAR', 'Eastern', 'Metropolitan', 'US', 1972, false, '#CC0000', '#000000'],
  ['Columbus', 'Blue Jackets', 'CBJ', 'Eastern', 'Metropolitan', 'US', 2000, false, '#002654', '#CE1126'],
  ['New Jersey', 'Devils', 'NJD', 'Eastern', 'Metropolitan', 'US', 1974, false, '#CE1126', '#000000'],
  ['New York', 'Islanders', 'NYI', 'Eastern', 'Metropolitan', 'US', 1972, false, '#00539B', '#F47D30'],
  ['New York', 'Rangers', 'NYR', 'Eastern', 'Metropolitan', 'US', 1926, true, '#0038A8', '#CE1126'],
  ['Philadelphia', 'Flyers', 'PHI', 'Eastern', 'Metropolitan', 'US', 1967, false, '#F74902', '#000000'],
  ['Pittsburgh', 'Penguins', 'PIT', 'Eastern', 'Metropolitan', 'US', 1967, false, '#000000', '#FCB514'],
  ['Washington', 'Capitals', 'WSH', 'Eastern', 'Metropolitan', 'US', 1974, false, '#041E42', '#C8102E'],

  // Western Conference — Central Division (8 teams: 7 US, 1 CA; 1 Original Six)
  ['Chicago', 'Blackhawks', 'CHI', 'Western', 'Central', 'US', 1926, true, '#CF0A2C', '#000000'],
  ['Colorado', 'Avalanche', 'COL', 'Western', 'Central', 'US', 1972, false, '#6F263D', '#236192'],
  ['Dallas', 'Stars', 'DAL', 'Western', 'Central', 'US', 1967, false, '#006847', '#8F8F8C'],
  ['Minnesota', 'Wild', 'MIN', 'Western', 'Central', 'US', 2000, false, '#154734', '#A6192E'],
  ['Nashville', 'Predators', 'NSH', 'Western', 'Central', 'US', 1998, false, '#FFB81C', '#041E42'],
  ['St. Louis', 'Blues', 'STL', 'Western', 'Central', 'US', 1967, false, '#002F87', '#FCB514'],
  ['Utah', 'Mammoth', 'UTA', 'Western', 'Central', 'US', 2024, false, '#09090B', '#6CACE4'],
  ['Winnipeg', 'Jets', 'WPG', 'Western', 'Central', 'CA', 1999, false, '#041E42', '#004C97'],

  // Western Conference — Pacific Division (8 teams: 5 US, 3 CA; 0 Original Six)
  ['Anaheim', 'Ducks', 'ANA', 'Western', 'Pacific', 'US', 1993, false, '#F47A38', '#000000'],
  ['Calgary', 'Flames', 'CGY', 'Western', 'Pacific', 'CA', 1972, false, '#D2001C', '#FAAF19'],
  ['Edmonton', 'Oilers', 'EDM', 'Western', 'Pacific', 'CA', 1972, false, '#041E42', '#FF4C00'],
  ['Los Angeles', 'Kings', 'LAK', 'Western', 'Pacific', 'US', 1967, false, '#111111', '#A2AAAD'],
  ['San Jose', 'Sharks', 'SJS', 'Western', 'Pacific', 'US', 1991, false, '#006D75', '#EA7200'],
  ['Seattle', 'Kraken', 'SEA', 'Western', 'Pacific', 'US', 2021, false, '#001628', '#99D9D9'],
  ['Vancouver', 'Canucks', 'VAN', 'Western', 'Pacific', 'CA', 1970, false, '#00205B', '#00843D'],
  ['Vegas', 'Golden Knights', 'VGK', 'Western', 'Pacific', 'US', 2017, false, '#B4975A', '#333F42'],
];

export const NHL_TEAMS: readonly NhlTeam[] = RAW_NHL_TEAMS.map(
  ([city, nickname, abbr, conference, division, country, founded, originalSix, primaryColor, secondaryColor]) => ({
    id: abbr.toLowerCase(),
    city,
    nickname,
    name: `${city} ${nickname}`,
    abbr,
    conference,
    division,
    country,
    founded,
    originalSix,
    primaryColor,
    secondaryColor,
  })
);

export const NHL_CONFERENCES: readonly NhlConference[] = ['Eastern', 'Western'] as const;
export const NHL_DIVISIONS: readonly NhlDivision[] = [
  'Atlantic',
  'Metropolitan',
  'Central',
  'Pacific',
] as const;

export const TOTAL_NHL_TEAMS = NHL_TEAMS.length; // 32
export const TOTAL_EASTERN_TEAMS = NHL_TEAMS.filter((t) => t.conference === 'Eastern').length; // 16
export const TOTAL_WESTERN_TEAMS = NHL_TEAMS.filter((t) => t.conference === 'Western').length; // 16
export const TOTAL_US_TEAMS = NHL_TEAMS.filter((t) => t.country === 'US').length; // 25
export const TOTAL_CANADA_TEAMS = NHL_TEAMS.filter((t) => t.country === 'CA').length; // 7
export const TOTAL_ORIGINAL_SIX = NHL_TEAMS.filter((t) => t.originalSix).length; // 6

export const NHL_DIVISION_STATS: readonly NhlDivisionStat[] = NHL_DIVISIONS.map((division) => {
  const teams = NHL_TEAMS.filter((t) => t.division === division);
  const count = teams.length;
  return {
    conference: teams[0].conference,
    division,
    count,
    usCount: teams.filter((t) => t.country === 'US').length,
    caCount: teams.filter((t) => t.country === 'CA').length,
    originalSixCount: teams.filter((t) => t.originalSix).length,
    oddsFraction: `1/${count}`,
    oddsPercent: `${(100 / count).toFixed(2)}%`,
    teamsSummary: teams.map((t) => `${t.name} (${t.abbr})`).join(', '),
  };
});

/** 根据主色亮度选择深色或白色徽章文字，保证可读对比度 */
export function crestTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#111827' : '#FFFFFF';
}

/** 按快捷范围预设与分区多选筛选 NHL 球队；分区为空数组表示不限分区 */
export function filterNhlTeams(
  scope: NhlScopePreset,
  selectedDivisions: readonly NhlDivision[]
): NhlTeam[] {
  return NHL_TEAMS.filter((team) => {
    if (scope === 'eastern' && team.conference !== 'Eastern') return false;
    if (scope === 'western' && team.conference !== 'Western') return false;
    if (scope === 'us' && team.country !== 'US') return false;
    if (scope === 'canada' && team.country !== 'CA') return false;
    if (scope === 'originalSix' && !team.originalSix) return false;
    if (selectedDivisions.length > 0 && !selectedDivisions.includes(team.division)) return false;
    return true;
  });
}

/** 计算给定候选池与对阵规则下最多可同时生成的无重复对阵数 */
export function countMaxNhlMatchups(
  teams: readonly NhlTeam[],
  rule: NhlMatchupRule
): number {
  if (rule === 'crossConference') {
    const east = teams.filter((t) => t.conference === 'Eastern').length;
    const west = teams.filter((t) => t.conference === 'Western').length;
    return Math.min(east, west);
  }
  if (rule === 'sameDivision') {
    let total = 0;
    for (const div of NHL_DIVISIONS) {
      const n = teams.filter((t) => t.division === div).length;
      total += Math.floor(n / 2);
    }
    return total;
  }
  return Math.floor(teams.length / 2);
}

/**
 * 基于 Web Crypto Fisher–Yates 洗牌无放回抽取 NHL 对阵，
 * 严禁同一支球队自己打自己，也绝不在单次抽取中重复出场。
 */
export function drawNhlMatchups(
  teams: readonly NhlTeam[],
  count: number,
  rule: NhlMatchupRule
): NhlMatchup[] {
  if (count <= 0 || teams.length < 2) return [];

  if (rule === 'crossConference') {
    const east = shuffle(teams.filter((t) => t.conference === 'Eastern'));
    const west = shuffle(teams.filter((t) => t.conference === 'Western'));
    const maxPairs = Math.min(count, east.length, west.length);
    const pairs: NhlMatchup[] = [];
    for (let i = 0; i < maxPairs; i += 1) {
      pairs.push({
        home: east[i],
        away: west[i],
        isCrossConference: true,
        isSameDivision: false,
      });
    }
    return pairs;
  }

  if (rule === 'sameDivision') {
    const candidatePairs: NhlMatchup[] = [];
    for (const div of NHL_DIVISIONS) {
      const divTeams = shuffle(teams.filter((t) => t.division === div));
      for (let i = 0; i + 1 < divTeams.length; i += 2) {
        candidatePairs.push({
          home: divTeams[i],
          away: divTeams[i + 1],
          isCrossConference: false,
          isSameDivision: true,
        });
      }
    }
    return shuffle(candidatePairs).slice(0, count);
  }

  const shuffled = shuffle(teams);
  const maxPairs = Math.min(count, Math.floor(shuffled.length / 2));
  const pairs: NhlMatchup[] = [];
  for (let i = 0; i < maxPairs; i += 1) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    pairs.push({
      home,
      away,
      isCrossConference: home.conference !== away.conference,
      isSameDivision: home.division === away.division,
    });
  }
  return pairs;
}
