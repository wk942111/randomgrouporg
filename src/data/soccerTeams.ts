import { shuffle } from '@/utils/random';

export type SoccerLeagueKey =
  | 'premierLeague'
  | 'laLiga'
  | 'serieA'
  | 'bundesliga'
  | 'ligue1'
  | 'worldClubs'
  | 'nationalTeams';

export type SoccerTier = 5 | 4.5 | 4 | 3.5;

export type TierFilter = 'all' | 'tier5' | 'tier45Plus' | 'tier4Minus';

export interface SoccerTeam {
  id: string;
  name: string;
  abbr: string;
  league: SoccerLeagueKey;
  countryCode: string;
  tier: SoccerTier;
  primaryColor: string;
  secondaryColor: string;
}

export interface SoccerLeagueStat {
  key: SoccerLeagueKey;
  count: number;
  oddsFraction: string;
  oddsPercent: string;
  tierRange: string;
  isNational: boolean;
}

export const SOCCER_LEAGUE_KEYS: readonly SoccerLeagueKey[] = [
  'premierLeague',
  'laLiga',
  'serieA',
  'bundesliga',
  'ligue1',
  'worldClubs',
  'nationalTeams',
] as const;

export const CLUB_LEAGUE_KEYS: readonly SoccerLeagueKey[] = [
  'premierLeague',
  'laLiga',
  'serieA',
  'bundesliga',
  'ligue1',
  'worldClubs',
] as const;

export const SOCCER_TEAMS: readonly SoccerTeam[] = [
  // Premier League (20)
  { id: 'epl-mci', name: 'Manchester City', abbr: 'MCI', league: 'premierLeague', countryCode: 'GB', tier: 5, primaryColor: '#6CABDD', secondaryColor: '#1C2C5B' },
  { id: 'epl-ars', name: 'Arsenal', abbr: 'ARS', league: 'premierLeague', countryCode: 'GB', tier: 5, primaryColor: '#EF0107', secondaryColor: '#FFFFFF' },
  { id: 'epl-liv', name: 'Liverpool', abbr: 'LIV', league: 'premierLeague', countryCode: 'GB', tier: 5, primaryColor: '#C8102E', secondaryColor: '#F6EB61' },
  { id: 'epl-che', name: 'Chelsea', abbr: 'CHE', league: 'premierLeague', countryCode: 'GB', tier: 5, primaryColor: '#034694', secondaryColor: '#FFFFFF' },
  { id: 'epl-tot', name: 'Tottenham Hotspur', abbr: 'TOT', league: 'premierLeague', countryCode: 'GB', tier: 4.5, primaryColor: '#132257', secondaryColor: '#FFFFFF' },
  { id: 'epl-mun', name: 'Manchester United', abbr: 'MUN', league: 'premierLeague', countryCode: 'GB', tier: 4.5, primaryColor: '#DA291C', secondaryColor: '#FBE122' },
  { id: 'epl-new', name: 'Newcastle United', abbr: 'NEW', league: 'premierLeague', countryCode: 'GB', tier: 4.5, primaryColor: '#241F20', secondaryColor: '#FFFFFF' },
  { id: 'epl-avl', name: 'Aston Villa', abbr: 'AVL', league: 'premierLeague', countryCode: 'GB', tier: 4.5, primaryColor: '#670E36', secondaryColor: '#95BFE5' },
  { id: 'epl-bha', name: 'Brighton & Hove Albion', abbr: 'BHA', league: 'premierLeague', countryCode: 'GB', tier: 4.5, primaryColor: '#0057B8', secondaryColor: '#FFCD00' },
  { id: 'epl-whu', name: 'West Ham United', abbr: 'WHU', league: 'premierLeague', countryCode: 'GB', tier: 4.5, primaryColor: '#7A263A', secondaryColor: '#1BB1E7' },
  { id: 'epl-cry', name: 'Crystal Palace', abbr: 'CRY', league: 'premierLeague', countryCode: 'GB', tier: 4, primaryColor: '#1B458F', secondaryColor: '#C4122E' },
  { id: 'epl-ful', name: 'Fulham', abbr: 'FUL', league: 'premierLeague', countryCode: 'GB', tier: 4, primaryColor: '#111111', secondaryColor: '#FFFFFF' },
  { id: 'epl-bre', name: 'Brentford', abbr: 'BRE', league: 'premierLeague', countryCode: 'GB', tier: 4, primaryColor: '#E30613', secondaryColor: '#FFFFFF' },
  { id: 'epl-wol', name: 'Wolverhampton Wanderers', abbr: 'WOL', league: 'premierLeague', countryCode: 'GB', tier: 4, primaryColor: '#FDB913', secondaryColor: '#231F20' },
  { id: 'epl-bou', name: 'AFC Bournemouth', abbr: 'BOU', league: 'premierLeague', countryCode: 'GB', tier: 4, primaryColor: '#DA291C', secondaryColor: '#111111' },
  { id: 'epl-nfo', name: 'Nottingham Forest', abbr: 'NFO', league: 'premierLeague', countryCode: 'GB', tier: 4, primaryColor: '#DD0000', secondaryColor: '#FFFFFF' },
  { id: 'epl-eve', name: 'Everton', abbr: 'EVE', league: 'premierLeague', countryCode: 'GB', tier: 3.5, primaryColor: '#003399', secondaryColor: '#FFFFFF' },
  { id: 'epl-lei', name: 'Leicester City', abbr: 'LEI', league: 'premierLeague', countryCode: 'GB', tier: 3.5, primaryColor: '#003090', secondaryColor: '#FDBE11' },
  { id: 'epl-ips', name: 'Ipswich Town', abbr: 'IPS', league: 'premierLeague', countryCode: 'GB', tier: 3.5, primaryColor: '#0033A0', secondaryColor: '#FFFFFF' },
  { id: 'epl-sou', name: 'Southampton', abbr: 'SOU', league: 'premierLeague', countryCode: 'GB', tier: 3.5, primaryColor: '#D71920', secondaryColor: '#FFFFFF' },

  // La Liga (20)
  { id: 'lal-rma', name: 'Real Madrid', abbr: 'RMA', league: 'laLiga', countryCode: 'ES', tier: 5, primaryColor: '#1E293B', secondaryColor: '#FEBE10' },
  { id: 'lal-bar', name: 'FC Barcelona', abbr: 'BAR', league: 'laLiga', countryCode: 'ES', tier: 5, primaryColor: '#A50044', secondaryColor: '#004D98' },
  { id: 'lal-atm', name: 'Atlético Madrid', abbr: 'ATM', league: 'laLiga', countryCode: 'ES', tier: 5, primaryColor: '#CB3524', secondaryColor: '#272E61' },
  { id: 'lal-ath', name: 'Athletic Club', abbr: 'ATH', league: 'laLiga', countryCode: 'ES', tier: 4.5, primaryColor: '#EE2523', secondaryColor: '#FFFFFF' },
  { id: 'lal-rso', name: 'Real Sociedad', abbr: 'RSO', league: 'laLiga', countryCode: 'ES', tier: 4.5, primaryColor: '#0067B1', secondaryColor: '#FFFFFF' },
  { id: 'lal-vil', name: 'Villarreal CF', abbr: 'VIL', league: 'laLiga', countryCode: 'ES', tier: 4.5, primaryColor: '#FFE667', secondaryColor: '#005187' },
  { id: 'lal-bet', name: 'Real Betis', abbr: 'BET', league: 'laLiga', countryCode: 'ES', tier: 4.5, primaryColor: '#00954C', secondaryColor: '#FFFFFF' },
  { id: 'lal-gir', name: 'Girona FC', abbr: 'GIR', league: 'laLiga', countryCode: 'ES', tier: 4.5, primaryColor: '#CD2534', secondaryColor: '#FFFFFF' },
  { id: 'lal-sev', name: 'Sevilla FC', abbr: 'SEV', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#D40026', secondaryColor: '#FFFFFF' },
  { id: 'lal-val', name: 'Valencia CF', abbr: 'VAL', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#EE7500', secondaryColor: '#111111' },
  { id: 'lal-cel', name: 'Celta Vigo', abbr: 'CEL', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#8AC3EE', secondaryColor: '#C8102E' },
  { id: 'lal-osa', name: 'CA Osasuna', abbr: 'OSA', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#D91A21', secondaryColor: '#0A346F' },
  { id: 'lal-mal', name: 'RCD Mallorca', abbr: 'MLL', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#E20613', secondaryColor: '#111111' },
  { id: 'lal-get', name: 'Getafe CF', abbr: 'GET', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#005999', secondaryColor: '#FFFFFF' },
  { id: 'lal-ray', name: 'Rayo Vallecano', abbr: 'RAY', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#E51B24', secondaryColor: '#FFFFFF' },
  { id: 'lal-ala', name: 'Deportivo Alavés', abbr: 'ALA', league: 'laLiga', countryCode: 'ES', tier: 4, primaryColor: '#0057B8', secondaryColor: '#FFFFFF' },
  { id: 'lal-lpa', name: 'UD Las Palmas', abbr: 'LPA', league: 'laLiga', countryCode: 'ES', tier: 3.5, primaryColor: '#FFE400', secondaryColor: '#005BA9' },
  { id: 'lal-esp', name: 'RCD Espanyol', abbr: 'ESP', league: 'laLiga', countryCode: 'ES', tier: 3.5, primaryColor: '#007FC8', secondaryColor: '#FFFFFF' },
  { id: 'lal-leg', name: 'CD Leganés', abbr: 'LEG', league: 'laLiga', countryCode: 'ES', tier: 3.5, primaryColor: '#00529F', secondaryColor: '#FFFFFF' },
  { id: 'lal-vll', name: 'Real Valladolid', abbr: 'VLL', league: 'laLiga', countryCode: 'ES', tier: 3.5, primaryColor: '#5B2C86', secondaryColor: '#FFFFFF' },

  // Serie A (20)
  { id: 'sea-int', name: 'Inter Milan', abbr: 'INT', league: 'serieA', countryCode: 'IT', tier: 5, primaryColor: '#010E80', secondaryColor: '#000000' },
  { id: 'sea-acm', name: 'AC Milan', abbr: 'ACM', league: 'serieA', countryCode: 'IT', tier: 5, primaryColor: '#FB090B', secondaryColor: '#000000' },
  { id: 'sea-juv', name: 'Juventus', abbr: 'JUV', league: 'serieA', countryCode: 'IT', tier: 5, primaryColor: '#111111', secondaryColor: '#FFFFFF' },
  { id: 'sea-nap', name: 'Napoli', abbr: 'NAP', league: 'serieA', countryCode: 'IT', tier: 4.5, primaryColor: '#008FD7', secondaryColor: '#FFFFFF' },
  { id: 'sea-ata', name: 'Atalanta', abbr: 'ATA', league: 'serieA', countryCode: 'IT', tier: 4.5, primaryColor: '#1E71B8', secondaryColor: '#000000' },
  { id: 'sea-rom', name: 'AS Roma', abbr: 'ROM', league: 'serieA', countryCode: 'IT', tier: 4.5, primaryColor: '#8E1F2F', secondaryColor: '#F0BC42' },
  { id: 'sea-laz', name: 'SS Lazio', abbr: 'LAZ', league: 'serieA', countryCode: 'IT', tier: 4.5, primaryColor: '#87D8F7', secondaryColor: '#FFFFFF' },
  { id: 'sea-fio', name: 'Fiorentina', abbr: 'FIO', league: 'serieA', countryCode: 'IT', tier: 4.5, primaryColor: '#482E92', secondaryColor: '#FFFFFF' },
  { id: 'sea-bol', name: 'Bologna FC', abbr: 'BOL', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#1A2F48', secondaryColor: '#A21C26' },
  { id: 'sea-tor', name: 'Torino FC', abbr: 'TOR', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#8A1E03', secondaryColor: '#FFFFFF' },
  { id: 'sea-udi', name: 'Udinese', abbr: 'UDI', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#1F2937', secondaryColor: '#FFFFFF' },
  { id: 'sea-gen', name: 'Genoa CFC', abbr: 'GEN', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#A41E22', secondaryColor: '#0B2241' },
  { id: 'sea-mon', name: 'AC Monza', abbr: 'MON', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#E30613', secondaryColor: '#FFFFFF' },
  { id: 'sea-cag', name: 'Cagliari', abbr: 'CAG', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#A50021', secondaryColor: '#002350' },
  { id: 'sea-ver', name: 'Hellas Verona', abbr: 'VER', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#00338D', secondaryColor: '#FFCC00' },
  { id: 'sea-par', name: 'Parma Calcio', abbr: 'PAR', league: 'serieA', countryCode: 'IT', tier: 4, primaryColor: '#FFDD00', secondaryColor: '#003399' },
  { id: 'sea-emp', name: 'Empoli FC', abbr: 'EMP', league: 'serieA', countryCode: 'IT', tier: 3.5, primaryColor: '#00579C', secondaryColor: '#FFFFFF' },
  { id: 'sea-lec', name: 'US Lecce', abbr: 'LEC', league: 'serieA', countryCode: 'IT', tier: 3.5, primaryColor: '#FFE600', secondaryColor: '#D61F26' },
  { id: 'sea-com', name: 'Como 1907', abbr: 'COM', league: 'serieA', countryCode: 'IT', tier: 3.5, primaryColor: '#005CA9', secondaryColor: '#FFFFFF' },
  { id: 'sea-ven', name: 'Venezia FC', abbr: 'VEN', league: 'serieA', countryCode: 'IT', tier: 3.5, primaryColor: '#006B4E', secondaryColor: '#F36F21' },

  // Bundesliga (18)
  { id: 'bun-bay', name: 'Bayern Munich', abbr: 'FCB', league: 'bundesliga', countryCode: 'DE', tier: 5, primaryColor: '#DC052D', secondaryColor: '#FFFFFF' },
  { id: 'bun-lev', name: 'Bayer Leverkusen', abbr: 'B04', league: 'bundesliga', countryCode: 'DE', tier: 5, primaryColor: '#E32221', secondaryColor: '#000000' },
  { id: 'bun-bvb', name: 'Borussia Dortmund', abbr: 'BVB', league: 'bundesliga', countryCode: 'DE', tier: 4.5, primaryColor: '#FDE100', secondaryColor: '#000000' },
  { id: 'bun-rbl', name: 'RB Leipzig', abbr: 'RBL', league: 'bundesliga', countryCode: 'DE', tier: 4.5, primaryColor: '#DD0741', secondaryColor: '#FFFFFF' },
  { id: 'bun-vfb', name: 'VfB Stuttgart', abbr: 'VFB', league: 'bundesliga', countryCode: 'DE', tier: 4.5, primaryColor: '#E32219', secondaryColor: '#FFFFFF' },
  { id: 'bun-sge', name: 'Eintracht Frankfurt', abbr: 'SGE', league: 'bundesliga', countryCode: 'DE', tier: 4.5, primaryColor: '#E1000F', secondaryColor: '#000000' },
  { id: 'bun-scf', name: 'SC Freiburg', abbr: 'SCF', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#D9001B', secondaryColor: '#000000' },
  { id: 'bun-wob', name: 'VfL Wolfsburg', abbr: 'WOB', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#65B32E', secondaryColor: '#FFFFFF' },
  { id: 'bun-bmg', name: 'Borussia Mönchengladbach', abbr: 'BMG', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#111111', secondaryColor: '#009A44' },
  { id: 'bun-tsg', name: 'TSG Hoffenheim', abbr: 'TSG', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#1961B5', secondaryColor: '#FFFFFF' },
  { id: 'bun-svw', name: 'Werder Bremen', abbr: 'SVW', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#1D9053', secondaryColor: '#FFFFFF' },
  { id: 'bun-fcu', name: 'Union Berlin', abbr: 'FCU', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#EB1923', secondaryColor: '#FFFFFF' },
  { id: 'bun-m05', name: 'Mainz 05', abbr: 'M05', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#C3141E', secondaryColor: '#FFFFFF' },
  { id: 'bun-fca', name: 'FC Augsburg', abbr: 'FCA', league: 'bundesliga', countryCode: 'DE', tier: 4, primaryColor: '#BA3733', secondaryColor: '#006B3F' },
  { id: 'bun-hdh', name: '1. FC Heidenheim', abbr: 'HDH', league: 'bundesliga', countryCode: 'DE', tier: 3.5, primaryColor: '#E30613', secondaryColor: '#003D8F' },
  { id: 'bun-boc', name: 'VfL Bochum', abbr: 'BOC', league: 'bundesliga', countryCode: 'DE', tier: 3.5, primaryColor: '#005CA9', secondaryColor: '#FFFFFF' },
  { id: 'bun-stp', name: 'FC St. Pauli', abbr: 'STP', league: 'bundesliga', countryCode: 'DE', tier: 3.5, primaryColor: '#624839', secondaryColor: '#FFFFFF' },
  { id: 'bun-kie', name: 'Holstein Kiel', abbr: 'KIE', league: 'bundesliga', countryCode: 'DE', tier: 3.5, primaryColor: '#0055A4', secondaryColor: '#E30613' },

  // Ligue 1 (18)
  { id: 'lg1-psg', name: 'Paris Saint-Germain', abbr: 'PSG', league: 'ligue1', countryCode: 'FR', tier: 5, primaryColor: '#004170', secondaryColor: '#DA291C' },
  { id: 'lg1-asm', name: 'AS Monaco', abbr: 'ASM', league: 'ligue1', countryCode: 'FR', tier: 4.5, primaryColor: '#E51B22', secondaryColor: '#FFFFFF' },
  { id: 'lg1-om', name: 'Olympique de Marseille', abbr: 'OM', league: 'ligue1', countryCode: 'FR', tier: 4.5, primaryColor: '#2FAEE0', secondaryColor: '#FFFFFF' },
  { id: 'lg1-los', name: 'LOSC Lille', abbr: 'LOS', league: 'ligue1', countryCode: 'FR', tier: 4.5, primaryColor: '#E01E13', secondaryColor: '#1B2A4A' },
  { id: 'lg1-ol', name: 'Olympique Lyonnais', abbr: 'OL', league: 'ligue1', countryCode: 'FR', tier: 4.5, primaryColor: '#0046A0', secondaryColor: '#DA291C' },
  { id: 'lg1-nic', name: 'OGC Nice', abbr: 'OGC', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#CC0000', secondaryColor: '#000000' },
  { id: 'lg1-rcl', name: 'RC Lens', abbr: 'RCL', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#EC1C24', secondaryColor: '#FFE400' },
  { id: 'lg1-ren', name: 'Stade Rennais', abbr: 'SRFC', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#E11B22', secondaryColor: '#000000' },
  { id: 'lg1-sb29', name: 'Stade Brestois', abbr: 'SB29', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#E2001A', secondaryColor: '#FFFFFF' },
  { id: 'lg1-rcs', name: 'RC Strasbourg', abbr: 'RCS', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#009FE3', secondaryColor: '#FFFFFF' },
  { id: 'lg1-sdr', name: 'Stade de Reims', abbr: 'SDR', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#D71920', secondaryColor: '#FFFFFF' },
  { id: 'lg1-tfc', name: 'Toulouse FC', abbr: 'TFC', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#5B2C86', secondaryColor: '#FFFFFF' },
  { id: 'lg1-fcn', name: 'FC Nantes', abbr: 'FCN', league: 'ligue1', countryCode: 'FR', tier: 4, primaryColor: '#FFDD00', secondaryColor: '#008B45' },
  { id: 'lg1-mhs', name: 'Montpellier HSC', abbr: 'MHSC', league: 'ligue1', countryCode: 'FR', tier: 3.5, primaryColor: '#002D62', secondaryColor: '#F36F21' },
  { id: 'lg1-hac', name: 'Le Havre AC', abbr: 'HAC', league: 'ligue1', countryCode: 'FR', tier: 3.5, primaryColor: '#002B5C', secondaryColor: '#75B2DD' },
  { id: 'lg1-aja', name: 'AJ Auxerre', abbr: 'AJA', league: 'ligue1', countryCode: 'FR', tier: 3.5, primaryColor: '#0055A4', secondaryColor: '#FFFFFF' },
  { id: 'lg1-ass', name: 'AS Saint-Étienne', abbr: 'ASSE', league: 'ligue1', countryCode: 'FR', tier: 3.5, primaryColor: '#008B45', secondaryColor: '#FFFFFF' },
  { id: 'lg1-sco', name: 'Angers SCO', abbr: 'SCO', league: 'ligue1', countryCode: 'FR', tier: 3.5, primaryColor: '#111111', secondaryColor: '#FFFFFF' },

  // International Clubs (12)
  { id: 'wld-slb', name: 'SL Benfica', abbr: 'SLB', league: 'worldClubs', countryCode: 'PT', tier: 4.5, primaryColor: '#E83030', secondaryColor: '#FFFFFF' },
  { id: 'wld-fcp', name: 'FC Porto', abbr: 'FCP', league: 'worldClubs', countryCode: 'PT', tier: 4.5, primaryColor: '#00428C', secondaryColor: '#FFFFFF' },
  { id: 'wld-scp', name: 'Sporting CP', abbr: 'SCP', league: 'worldClubs', countryCode: 'PT', tier: 4.5, primaryColor: '#008057', secondaryColor: '#FFFFFF' },
  { id: 'wld-psv', name: 'PSV Eindhoven', abbr: 'PSV', league: 'worldClubs', countryCode: 'NL', tier: 4.5, primaryColor: '#ED1C24', secondaryColor: '#FFFFFF' },
  { id: 'wld-hil', name: 'Al Hilal', abbr: 'HIL', league: 'worldClubs', countryCode: 'SA', tier: 4.5, primaryColor: '#003DA5', secondaryColor: '#FFFFFF' },
  { id: 'wld-aja', name: 'AFC Ajax', abbr: 'AJX', league: 'worldClubs', countryCode: 'NL', tier: 4, primaryColor: '#D2122E', secondaryColor: '#FFFFFF' },
  { id: 'wld-fla', name: 'CR Flamengo', abbr: 'FLA', league: 'worldClubs', countryCode: 'BR', tier: 4, primaryColor: '#C52613', secondaryColor: '#000000' },
  { id: 'wld-riv', name: 'River Plate', abbr: 'RIV', league: 'worldClubs', countryCode: 'AR', tier: 4, primaryColor: '#D50032', secondaryColor: '#FFFFFF' },
  { id: 'wld-mia', name: 'Inter Miami CF', abbr: 'MIA', league: 'worldClubs', countryCode: 'US', tier: 4, primaryColor: '#F7B5CD', secondaryColor: '#231F20' },
  { id: 'wld-gal', name: 'Galatasaray', abbr: 'GAL', league: 'worldClubs', countryCode: 'TR', tier: 4, primaryColor: '#A90432', secondaryColor: '#FDB912' },
  { id: 'wld-lag', name: 'LA Galaxy', abbr: 'LAG', league: 'worldClubs', countryCode: 'US', tier: 3.5, primaryColor: '#00245D', secondaryColor: '#FFD200' },
  { id: 'wld-vis', name: 'Vissel Kobe', abbr: 'VIS', league: 'worldClubs', countryCode: 'JP', tier: 3.5, primaryColor: '#9E0B22', secondaryColor: '#FFFFFF' },

  // FIFA National Teams (32)
  { id: 'nat-arg', name: 'Argentina', abbr: 'ARG', league: 'nationalTeams', countryCode: 'AR', tier: 5, primaryColor: '#75AADB', secondaryColor: '#FFFFFF' },
  { id: 'nat-fra', name: 'France', abbr: 'FRA', league: 'nationalTeams', countryCode: 'FR', tier: 5, primaryColor: '#002395', secondaryColor: '#ED2939' },
  { id: 'nat-esp', name: 'Spain', abbr: 'ESP', league: 'nationalTeams', countryCode: 'ES', tier: 5, primaryColor: '#AA151B', secondaryColor: '#F1BF00' },
  { id: 'nat-eng', name: 'England', abbr: 'ENG', league: 'nationalTeams', countryCode: 'GB', tier: 5, primaryColor: '#1E3A8A', secondaryColor: '#CF081F' },
  { id: 'nat-bra', name: 'Brazil', abbr: 'BRA', league: 'nationalTeams', countryCode: 'BR', tier: 5, primaryColor: '#FFDF00', secondaryColor: '#009C3B' },
  { id: 'nat-por', name: 'Portugal', abbr: 'POR', league: 'nationalTeams', countryCode: 'PT', tier: 5, primaryColor: '#006600', secondaryColor: '#FF0000' },
  { id: 'nat-ger', name: 'Germany', abbr: 'GER', league: 'nationalTeams', countryCode: 'DE', tier: 5, primaryColor: '#111111', secondaryColor: '#DD0000' },
  { id: 'nat-ned', name: 'Netherlands', abbr: 'NED', league: 'nationalTeams', countryCode: 'NL', tier: 4.5, primaryColor: '#FF6600', secondaryColor: '#FFFFFF' },
  { id: 'nat-ita', name: 'Italy', abbr: 'ITA', league: 'nationalTeams', countryCode: 'IT', tier: 4.5, primaryColor: '#0066CC', secondaryColor: '#FFFFFF' },
  { id: 'nat-bel', name: 'Belgium', abbr: 'BEL', league: 'nationalTeams', countryCode: 'BE', tier: 4.5, primaryColor: '#E30613', secondaryColor: '#FFD700' },
  { id: 'nat-cro', name: 'Croatia', abbr: 'CRO', league: 'nationalTeams', countryCode: 'HR', tier: 4.5, primaryColor: '#E30613', secondaryColor: '#FFFFFF' },
  { id: 'nat-uru', name: 'Uruguay', abbr: 'URU', league: 'nationalTeams', countryCode: 'UY', tier: 4.5, primaryColor: '#5CBFEB', secondaryColor: '#111111' },
  { id: 'nat-col', name: 'Colombia', abbr: 'COL', league: 'nationalTeams', countryCode: 'CO', tier: 4.5, primaryColor: '#FCD116', secondaryColor: '#003893' },
  { id: 'nat-mar', name: 'Morocco', abbr: 'MAR', league: 'nationalTeams', countryCode: 'MA', tier: 4.5, primaryColor: '#C1272D', secondaryColor: '#006233' },
  { id: 'nat-sui', name: 'Switzerland', abbr: 'SUI', league: 'nationalTeams', countryCode: 'CH', tier: 4.5, primaryColor: '#DA291C', secondaryColor: '#FFFFFF' },
  { id: 'nat-den', name: 'Denmark', abbr: 'DEN', league: 'nationalTeams', countryCode: 'DK', tier: 4.5, primaryColor: '#C60C30', secondaryColor: '#FFFFFF' },
  { id: 'nat-usa', name: 'United States', abbr: 'USA', league: 'nationalTeams', countryCode: 'US', tier: 4, primaryColor: '#002868', secondaryColor: '#BF0A30' },
  { id: 'nat-mex', name: 'Mexico', abbr: 'MEX', league: 'nationalTeams', countryCode: 'MX', tier: 4, primaryColor: '#006847', secondaryColor: '#CE1126' },
  { id: 'nat-jpn', name: 'Japan', abbr: 'JPN', league: 'nationalTeams', countryCode: 'JP', tier: 4, primaryColor: '#002395', secondaryColor: '#FFFFFF' },
  { id: 'nat-kor', name: 'South Korea', abbr: 'KOR', league: 'nationalTeams', countryCode: 'KR', tier: 4, primaryColor: '#CD2E3A', secondaryColor: '#0047A0' },
  { id: 'nat-sen', name: 'Senegal', abbr: 'SEN', league: 'nationalTeams', countryCode: 'SN', tier: 4, primaryColor: '#00853F', secondaryColor: '#FDEF42' },
  { id: 'nat-nga', name: 'Nigeria', abbr: 'NGA', league: 'nationalTeams', countryCode: 'NG', tier: 4, primaryColor: '#008751', secondaryColor: '#FFFFFF' },
  { id: 'nat-pol', name: 'Poland', abbr: 'POL', league: 'nationalTeams', countryCode: 'PL', tier: 4, primaryColor: '#DC143C', secondaryColor: '#FFFFFF' },
  { id: 'nat-swe', name: 'Sweden', abbr: 'SWE', league: 'nationalTeams', countryCode: 'SE', tier: 4, primaryColor: '#006AA7', secondaryColor: '#FECC00' },
  { id: 'nat-aut', name: 'Austria', abbr: 'AUT', league: 'nationalTeams', countryCode: 'AT', tier: 4, primaryColor: '#ED2939', secondaryColor: '#FFFFFF' },
  { id: 'nat-ecu', name: 'Ecuador', abbr: 'ECU', league: 'nationalTeams', countryCode: 'EC', tier: 4, primaryColor: '#FFD100', secondaryColor: '#0033A0' },
  { id: 'nat-aus', name: 'Australia', abbr: 'AUS', league: 'nationalTeams', countryCode: 'AU', tier: 3.5, primaryColor: '#FFCD00', secondaryColor: '#00843D' },
  { id: 'nat-can', name: 'Canada', abbr: 'CAN', league: 'nationalTeams', countryCode: 'CA', tier: 3.5, primaryColor: '#D80621', secondaryColor: '#FFFFFF' },
  { id: 'nat-egy', name: 'Egypt', abbr: 'EGY', league: 'nationalTeams', countryCode: 'EG', tier: 3.5, primaryColor: '#CE1126', secondaryColor: '#111111' },
  { id: 'nat-civ', name: 'Ivory Coast', abbr: 'CIV', league: 'nationalTeams', countryCode: 'CI', tier: 3.5, primaryColor: '#F77F00', secondaryColor: '#009E60' },
  { id: 'nat-chi', name: 'Chile', abbr: 'CHI', league: 'nationalTeams', countryCode: 'CL', tier: 3.5, primaryColor: '#D52B1E', secondaryColor: '#0039A6' },
  { id: 'nat-gha', name: 'Ghana', abbr: 'GHA', league: 'nationalTeams', countryCode: 'GH', tier: 3.5, primaryColor: '#CE1126', secondaryColor: '#FCD116' },
] as const;

export const TOTAL_SOCCER_TEAMS = SOCCER_TEAMS.length;
export const TOTAL_CLUB_TEAMS = SOCCER_TEAMS.filter((t) => t.league !== 'nationalTeams').length;
export const TOTAL_NATIONAL_TEAMS = SOCCER_TEAMS.filter((t) => t.league === 'nationalTeams').length;

export const SOCCER_LEAGUE_STATS: readonly SoccerLeagueStat[] = SOCCER_LEAGUE_KEYS.map((key) => {
  const members = SOCCER_TEAMS.filter((team) => team.league === key);
  const count = members.length;
  const tiers = members.map((team) => team.tier);
  const minTier = Math.min(...tiers);
  const maxTier = Math.max(...tiers);
  return {
    key,
    count,
    oddsFraction: `1/${count}`,
    oddsPercent: `${((100 / count)).toFixed(2)}%`,
    tierRange: `${minTier}★–${maxTier}★`,
    isNational: key === 'nationalTeams',
  };
});

export function formatTierStars(tier: SoccerTier): string {
  return `${tier}★`;
}

export function matchesTierFilter(tier: SoccerTier, filter: TierFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'tier5') return tier === 5;
  if (filter === 'tier45Plus') return tier >= 4.5;
  return tier <= 4;
}

export function filterSoccerTeams(
  selectedLeagues: readonly SoccerLeagueKey[],
  tierFilter: TierFilter
): SoccerTeam[] {
  return SOCCER_TEAMS.filter((team) => {
    const leagueMatch = selectedLeagues.length === 0 || selectedLeagues.includes(team.league);
    return leagueMatch && matchesTierFilter(team.tier, tierFilter);
  });
}

export function countMaxSameTierMatchups(pool: readonly SoccerTeam[]): number {
  const counts = new Map<SoccerTier, number>();
  for (const team of pool) {
    counts.set(team.tier, (counts.get(team.tier) ?? 0) + 1);
  }
  let pairs = 0;
  counts.forEach((n) => {
    pairs += Math.floor(n / 2);
  });
  return pairs;
}

export interface SoccerMatchup {
  home: SoccerTeam;
  away: SoccerTeam;
  sameTier: boolean;
}

/**
 * Draw 1–4 1v1 matchups without replacement using Web Crypto Fisher–Yates shuffle.
 * When `sameTierOnly` is true, each pair is drawn strictly within identical star tiers.
 */
export function drawSoccerMatchups(
  pool: readonly SoccerTeam[],
  pairCount: number,
  sameTierOnly: boolean
): SoccerMatchup[] {
  if (pairCount <= 0) return [];

  if (!sameTierOnly) {
    const picked = shuffle(pool).slice(0, pairCount * 2);
    const matchups: SoccerMatchup[] = [];
    for (let i = 0; i + 1 < picked.length; i += 2) {
      matchups.push({
        home: picked[i],
        away: picked[i + 1],
        sameTier: picked[i].tier === picked[i + 1].tier,
      });
    }
    return matchups;
  }

  const byTier = new Map<SoccerTier, SoccerTeam[]>();
  for (const team of pool) {
    const bucket = byTier.get(team.tier);
    if (bucket) bucket.push(team);
    else byTier.set(team.tier, [team]);
  }

  const candidatePairs: SoccerMatchup[] = [];
  byTier.forEach((bucket) => {
    const shuffled = shuffle(bucket);
    for (let i = 0; i + 1 < shuffled.length; i += 2) {
      candidatePairs.push({
        home: shuffled[i],
        away: shuffled[i + 1],
        sameTier: true,
      });
    }
  });

  return shuffle(candidatePairs).slice(0, pairCount);
}

/** Compute readable ink color (#111827 or #FFFFFF) for a given hex background. */
export function shieldTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#111827' : '#FFFFFF';
}
