/**
 * NFL / NBA / MLB 现役球队数据（2026 赛季）。
 * 只包含文字信息和一个用于小色块的主色，不包含任何队徽或商标图片。
 * 队名、城市、缩写在所有语言中保持英文；联盟 / 分区名称由界面文案翻译。
 */

export type League = 'nfl' | 'nba' | 'mlb';

export interface SportsTeam {
  id: string;
  /** 所在地，如 “Kansas City”；Athletics 没有城市前缀，为空字符串 */
  city: string;
  name: string;
  abbr: string;
  /** NFL: AFC/NFC；NBA: East/West；MLB: AL/NL */
  conference: string;
  division: string;
  /** 色块背景色 */
  color: string;
}

export interface LeagueData {
  conferences: string[];
  divisions: string[];
  teams: SportsTeam[];
}

type Row = [city: string, name: string, abbr: string, conference: string, division: string, color: string];

function build(rows: Row[]): SportsTeam[] {
  return rows.map(([city, name, abbr, conference, division, color]) => ({
    id: abbr.toLowerCase(),
    city,
    name,
    abbr,
    conference,
    division,
    color,
  }));
}

const NFL_TEAMS = build([
  ['Buffalo', 'Bills', 'BUF', 'AFC', 'East', '#00338D'],
  ['Miami', 'Dolphins', 'MIA', 'AFC', 'East', '#008E97'],
  ['New England', 'Patriots', 'NE', 'AFC', 'East', '#002244'],
  ['New York', 'Jets', 'NYJ', 'AFC', 'East', '#125740'],
  ['Baltimore', 'Ravens', 'BAL', 'AFC', 'North', '#241773'],
  ['Cincinnati', 'Bengals', 'CIN', 'AFC', 'North', '#FB4F14'],
  ['Cleveland', 'Browns', 'CLE', 'AFC', 'North', '#311D00'],
  ['Pittsburgh', 'Steelers', 'PIT', 'AFC', 'North', '#FFB612'],
  ['Houston', 'Texans', 'HOU', 'AFC', 'South', '#03202F'],
  ['Indianapolis', 'Colts', 'IND', 'AFC', 'South', '#002C5F'],
  ['Jacksonville', 'Jaguars', 'JAX', 'AFC', 'South', '#006778'],
  ['Tennessee', 'Titans', 'TEN', 'AFC', 'South', '#4B92DB'],
  ['Denver', 'Broncos', 'DEN', 'AFC', 'West', '#FB4F14'],
  ['Kansas City', 'Chiefs', 'KC', 'AFC', 'West', '#E31837'],
  ['Las Vegas', 'Raiders', 'LV', 'AFC', 'West', '#000000'],
  ['Los Angeles', 'Chargers', 'LAC', 'AFC', 'West', '#0080C6'],
  ['Dallas', 'Cowboys', 'DAL', 'NFC', 'East', '#003594'],
  ['New York', 'Giants', 'NYG', 'NFC', 'East', '#0B2265'],
  ['Philadelphia', 'Eagles', 'PHI', 'NFC', 'East', '#004C54'],
  ['Washington', 'Commanders', 'WAS', 'NFC', 'East', '#5A1414'],
  ['Chicago', 'Bears', 'CHI', 'NFC', 'North', '#0B162A'],
  ['Detroit', 'Lions', 'DET', 'NFC', 'North', '#0076B6'],
  ['Green Bay', 'Packers', 'GB', 'NFC', 'North', '#203731'],
  ['Minnesota', 'Vikings', 'MIN', 'NFC', 'North', '#4F2683'],
  ['Atlanta', 'Falcons', 'ATL', 'NFC', 'South', '#A71930'],
  ['Carolina', 'Panthers', 'CAR', 'NFC', 'South', '#0085CA'],
  ['New Orleans', 'Saints', 'NO', 'NFC', 'South', '#D3BC8D'],
  ['Tampa Bay', 'Buccaneers', 'TB', 'NFC', 'South', '#D50A0A'],
  ['Arizona', 'Cardinals', 'ARI', 'NFC', 'West', '#97233F'],
  ['Los Angeles', 'Rams', 'LAR', 'NFC', 'West', '#003594'],
  ['San Francisco', '49ers', 'SF', 'NFC', 'West', '#AA0000'],
  ['Seattle', 'Seahawks', 'SEA', 'NFC', 'West', '#002244'],
]);

const NBA_TEAMS = build([
  ['Boston', 'Celtics', 'BOS', 'East', 'Atlantic', '#007A33'],
  ['Brooklyn', 'Nets', 'BKN', 'East', 'Atlantic', '#000000'],
  ['New York', 'Knicks', 'NYK', 'East', 'Atlantic', '#006BB6'],
  ['Philadelphia', '76ers', 'PHI', 'East', 'Atlantic', '#006BB6'],
  ['Toronto', 'Raptors', 'TOR', 'East', 'Atlantic', '#CE1141'],
  ['Chicago', 'Bulls', 'CHI', 'East', 'Central', '#CE1141'],
  ['Cleveland', 'Cavaliers', 'CLE', 'East', 'Central', '#860038'],
  ['Detroit', 'Pistons', 'DET', 'East', 'Central', '#C8102E'],
  ['Indiana', 'Pacers', 'IND', 'East', 'Central', '#002D62'],
  ['Milwaukee', 'Bucks', 'MIL', 'East', 'Central', '#00471B'],
  ['Atlanta', 'Hawks', 'ATL', 'East', 'Southeast', '#E03A3E'],
  ['Charlotte', 'Hornets', 'CHA', 'East', 'Southeast', '#1D1160'],
  ['Miami', 'Heat', 'MIA', 'East', 'Southeast', '#98002E'],
  ['Orlando', 'Magic', 'ORL', 'East', 'Southeast', '#0077C0'],
  ['Washington', 'Wizards', 'WAS', 'East', 'Southeast', '#002B5C'],
  ['Denver', 'Nuggets', 'DEN', 'West', 'Northwest', '#0E2240'],
  ['Minnesota', 'Timberwolves', 'MIN', 'West', 'Northwest', '#0C2340'],
  ['Oklahoma City', 'Thunder', 'OKC', 'West', 'Northwest', '#007AC1'],
  ['Portland', 'Trail Blazers', 'POR', 'West', 'Northwest', '#E03A3E'],
  ['Utah', 'Jazz', 'UTA', 'West', 'Northwest', '#002B5C'],
  ['Golden State', 'Warriors', 'GSW', 'West', 'Pacific', '#1D428A'],
  ['LA', 'Clippers', 'LAC', 'West', 'Pacific', '#C8102E'],
  ['Los Angeles', 'Lakers', 'LAL', 'West', 'Pacific', '#552583'],
  ['Phoenix', 'Suns', 'PHX', 'West', 'Pacific', '#1D1160'],
  ['Sacramento', 'Kings', 'SAC', 'West', 'Pacific', '#5A2D81'],
  ['Dallas', 'Mavericks', 'DAL', 'West', 'Southwest', '#00538C'],
  ['Houston', 'Rockets', 'HOU', 'West', 'Southwest', '#CE1141'],
  ['Memphis', 'Grizzlies', 'MEM', 'West', 'Southwest', '#5D76A9'],
  ['New Orleans', 'Pelicans', 'NOP', 'West', 'Southwest', '#0C2340'],
  ['San Antonio', 'Spurs', 'SAS', 'West', 'Southwest', '#000000'],
]);

const MLB_TEAMS = build([
  ['Baltimore', 'Orioles', 'BAL', 'AL', 'East', '#DF4601'],
  ['Boston', 'Red Sox', 'BOS', 'AL', 'East', '#BD3039'],
  ['New York', 'Yankees', 'NYY', 'AL', 'East', '#0C2340'],
  ['Tampa Bay', 'Rays', 'TB', 'AL', 'East', '#092C5C'],
  ['Toronto', 'Blue Jays', 'TOR', 'AL', 'East', '#134A8E'],
  ['Chicago', 'White Sox', 'CWS', 'AL', 'Central', '#27251F'],
  ['Cleveland', 'Guardians', 'CLE', 'AL', 'Central', '#00385D'],
  ['Detroit', 'Tigers', 'DET', 'AL', 'Central', '#0C2340'],
  ['Kansas City', 'Royals', 'KC', 'AL', 'Central', '#004687'],
  ['Minnesota', 'Twins', 'MIN', 'AL', 'Central', '#002B5C'],
  ['', 'Athletics', 'ATH', 'AL', 'West', '#003831'],
  ['Houston', 'Astros', 'HOU', 'AL', 'West', '#002D62'],
  ['Los Angeles', 'Angels', 'LAA', 'AL', 'West', '#BA0021'],
  ['Seattle', 'Mariners', 'SEA', 'AL', 'West', '#0C2C56'],
  ['Texas', 'Rangers', 'TEX', 'AL', 'West', '#003278'],
  ['Atlanta', 'Braves', 'ATL', 'NL', 'East', '#CE1141'],
  ['Miami', 'Marlins', 'MIA', 'NL', 'East', '#00A3E0'],
  ['New York', 'Mets', 'NYM', 'NL', 'East', '#002D72'],
  ['Philadelphia', 'Phillies', 'PHI', 'NL', 'East', '#E81828'],
  ['Washington', 'Nationals', 'WSH', 'NL', 'East', '#AB0003'],
  ['Chicago', 'Cubs', 'CHC', 'NL', 'Central', '#0E3386'],
  ['Cincinnati', 'Reds', 'CIN', 'NL', 'Central', '#C6011F'],
  ['Milwaukee', 'Brewers', 'MIL', 'NL', 'Central', '#12284B'],
  ['Pittsburgh', 'Pirates', 'PIT', 'NL', 'Central', '#FDB827'],
  ['St. Louis', 'Cardinals', 'STL', 'NL', 'Central', '#C41E3A'],
  ['Arizona', 'Diamondbacks', 'ARI', 'NL', 'West', '#A71930'],
  ['Colorado', 'Rockies', 'COL', 'NL', 'West', '#333366'],
  ['Los Angeles', 'Dodgers', 'LAD', 'NL', 'West', '#005A9C'],
  ['San Diego', 'Padres', 'SD', 'NL', 'West', '#2F241D'],
  ['San Francisco', 'Giants', 'SF', 'NL', 'West', '#FD5A1E'],
]);

export const LEAGUES: Record<League, LeagueData> = {
  nfl: {
    conferences: ['AFC', 'NFC'],
    divisions: ['East', 'North', 'South', 'West'],
    teams: NFL_TEAMS,
  },
  nba: {
    conferences: ['East', 'West'],
    divisions: ['Atlantic', 'Central', 'Southeast', 'Northwest', 'Pacific', 'Southwest'],
    teams: NBA_TEAMS,
  },
  mlb: {
    conferences: ['AL', 'NL'],
    divisions: ['East', 'Central', 'West'],
    teams: MLB_TEAMS,
  },
};

/** 完整队名，如 “Kansas City Chiefs”；Athletics 只显示 “Athletics” */
export function teamFullName(team: SportsTeam): string {
  return team.city ? `${team.city} ${team.name}` : team.name;
}

/** 根据背景色亮度选择黑色或白色文字 */
export function badgeTextColor(hex: string): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#111827' : '#FFFFFF';
}

/** 按联盟（会议）和分区筛选；空数组表示不限 */
export function filterTeams(
  teams: readonly SportsTeam[],
  conferences: readonly string[],
  divisions: readonly string[]
): SportsTeam[] {
  return teams.filter(
    (team) =>
      (conferences.length === 0 || conferences.includes(team.conference)) &&
      (divisions.length === 0 || divisions.includes(team.division))
  );
}
