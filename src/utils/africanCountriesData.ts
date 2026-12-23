import { shuffle } from '@/utils/random';

export type AfricaSubregion = 'north' | 'west' | 'central' | 'east' | 'southern';
export type AfricaScope = 'all' | AfricaSubregion;
export type LonLat = readonly [number, number];

export interface AfricaCountry {
  /** ISO 3166-1 alpha-2 code (all 54 UN sovereign African states) */
  code: string;
  subregion: AfricaSubregion;
  /** Official capital city */
  capital: string;
  /** Representative geographic coordinate [lon, lat] */
  lon: number;
  lat: number;
  /** Projected SVG center X in 0..AFRICA_MAP_WIDTH */
  cx: number;
  /** Projected SVG center Y in 0..AFRICA_MAP_HEIGHT */
  cy: number;
  /** SVG polygon path string (empty for tiny archipelagos rendered via bubble hotspot) */
  path: string;
  /** Small mainland or island state that receives an enlarged clickable bubble hotspot */
  isSmall: boolean;
  /** True for the 6 African island sovereign states */
  isIsland: boolean;
  /** Neighboring African ISO codes (bordering states for mainland, closest reference states for islands) */
  neighbors: readonly string[];
}

export interface AfricaViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const AFRICA_MAP_WIDTH = 760;
export const AFRICA_MAP_HEIGHT = 680;

const MIN_LON = -27;
const MAX_LON = 61;
const MIN_LAT = -38;
const MAX_LAT = 40;

/**
 * Dedicated equirectangular projection tuned specifically for Africa (-27°E..61°E, -38°N..40°N)
 * including all 6 Atlantic and Indian Ocean island nations (CV, ST, MG, KM, MU, SC).
 */
export function projectAfricaLonLat(lon: number, lat: number): [number, number] {
  const x = ((lon - MIN_LON) / (MAX_LON - MIN_LON)) * AFRICA_MAP_WIDTH;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * AFRICA_MAP_HEIGHT;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function ringsToSvgPath(rings: readonly (readonly LonLat[])[]): string {
  return rings
    .map((ring) => {
      if (ring.length < 3) return '';
      const pts = ring.map(([lon, lat]) => projectAfricaLonLat(lon, lat));
      const [first, ...rest] = pts;
      return `M${first[0]},${first[1]}${rest.map(([x, y]) => `L${x},${y}`).join('')}Z`;
    })
    .filter(Boolean)
    .join(' ');
}

export const AFRICA_SUBREGIONS: readonly AfricaSubregion[] = [
  'north',
  'west',
  'central',
  'east',
  'southern',
];

export const AFRICA_SCOPES: readonly AfricaScope[] = [
  'all',
  'north',
  'west',
  'central',
  'east',
  'southern',
];

export const AFRICA_VIEWBOXES: Record<AfricaScope, AfricaViewBox> = {
  all: { x: 0, y: 0, w: 760, h: 680 },
  north: { x: 105, y: 0, w: 475, h: 360 },
  west: { x: 5, y: 82, w: 405, h: 335 },
  central: { x: 205, y: 148, w: 410, h: 370 },
  east: { x: 315, y: 145, w: 445, h: 465 },
  southern: { x: 278, y: 432, w: 290, h: 248 },
};

interface RawAfricaCountry {
  code: string;
  subregion: AfricaSubregion;
  capital: string;
  lon: number;
  lat: number;
  isSmall?: boolean;
  isIsland?: boolean;
  neighbors: readonly string[];
  rings?: readonly (readonly LonLat[])[];
}

const RAW_AFRICA_COUNTRIES: readonly RawAfricaCountry[] = [
  // ===================== NORTH AFRICA (6) =====================
  {
    code: 'MA',
    subregion: 'north',
    capital: 'Rabat',
    lon: -6.5,
    lat: 31.8,
    neighbors: ['DZ'],
    rings: [
      [
        [-5.8, 35.8],
        [-2.0, 35.1],
        [-1.5, 32.0],
        [-8.6, 27.6],
        [-13.0, 27.6],
        [-9.8, 30.5],
        [-7.6, 33.6],
      ],
    ],
  },
  {
    code: 'DZ',
    subregion: 'north',
    capital: 'Algiers',
    lon: 2.6,
    lat: 28.0,
    neighbors: ['MA', 'TN', 'LY', 'NE', 'ML', 'MR'],
    rings: [
      [
        [-2.0, 35.1],
        [3.0, 36.8],
        [8.6, 36.9],
        [9.5, 30.2],
        [11.9, 23.5],
        [5.8, 19.2],
        [-4.8, 25.0],
        [-8.6, 27.6],
        [-1.5, 32.0],
      ],
    ],
  },
  {
    code: 'TN',
    subregion: 'north',
    capital: 'Tunis',
    lon: 9.5,
    lat: 34.0,
    neighbors: ['DZ', 'LY'],
    rings: [
      [
        [8.6, 36.9],
        [11.1, 37.0],
        [11.5, 33.2],
        [9.5, 30.2],
        [8.0, 33.5],
      ],
    ],
  },
  {
    code: 'LY',
    subregion: 'north',
    capital: 'Tripoli',
    lon: 17.3,
    lat: 27.0,
    neighbors: ['TN', 'DZ', 'NE', 'TD', 'SD', 'EG'],
    rings: [
      [
        [11.5, 33.2],
        [15.2, 32.4],
        [20.0, 32.8],
        [25.0, 31.6],
        [25.0, 20.0],
        [24.0, 19.5],
        [15.0, 23.0],
        [11.9, 23.5],
        [9.5, 30.2],
      ],
    ],
  },
  {
    code: 'EG',
    subregion: 'north',
    capital: 'Cairo',
    lon: 30.0,
    lat: 26.8,
    neighbors: ['LY', 'SD'],
    rings: [
      [
        [25.0, 31.6],
        [31.5, 31.4],
        [34.2, 31.2],
        [34.8, 29.5],
        [33.8, 27.8],
        [36.8, 22.0],
        [25.0, 22.0],
      ],
    ],
  },
  {
    code: 'SD',
    subregion: 'north',
    capital: 'Khartoum',
    lon: 30.2,
    lat: 16.0,
    neighbors: ['EG', 'LY', 'TD', 'CF', 'SS', 'ET', 'ER'],
    rings: [
      [
        [25.0, 22.0],
        [36.8, 22.0],
        [38.5, 18.0],
        [36.0, 14.0],
        [34.0, 9.6],
        [27.5, 9.6],
        [23.2, 11.0],
        [24.0, 19.5],
      ],
    ],
  },

  // ===================== WEST AFRICA (16) =====================
  {
    code: 'MR',
    subregion: 'west',
    capital: 'Nouakchott',
    lon: -10.5,
    lat: 20.2,
    neighbors: ['DZ', 'ML', 'SN'],
    rings: [
      [
        [-16.5, 20.8],
        [-12.0, 26.0],
        [-4.8, 25.0],
        [-5.5, 15.5],
        [-12.2, 14.8],
        [-16.2, 16.5],
      ],
    ],
  },
  {
    code: 'ML',
    subregion: 'west',
    capital: 'Bamako',
    lon: -3.5,
    lat: 17.5,
    neighbors: ['DZ', 'NE', 'BF', 'CI', 'GN', 'SN', 'MR'],
    rings: [
      [
        [-4.8, 25.0],
        [4.2, 19.5],
        [4.2, 15.0],
        [-0.2, 15.0],
        [-5.5, 10.5],
        [-11.8, 12.5],
        [-11.8, 15.0],
        [-5.5, 15.5],
      ],
    ],
  },
  {
    code: 'NE',
    subregion: 'west',
    capital: 'Niamey',
    lon: 9.4,
    lat: 17.4,
    neighbors: ['DZ', 'LY', 'TD', 'NG', 'BJ', 'BF', 'ML'],
    rings: [
      [
        [4.2, 19.5],
        [11.9, 23.5],
        [15.6, 20.5],
        [14.0, 13.5],
        [3.6, 11.8],
        [0.2, 14.8],
        [4.2, 15.0],
      ],
    ],
  },
  {
    code: 'SN',
    subregion: 'west',
    capital: 'Dakar',
    lon: -14.5,
    lat: 14.6,
    neighbors: ['MR', 'ML', 'GN', 'GW', 'GM'],
    rings: [
      [
        [-16.4, 16.4],
        [-12.2, 14.8],
        [-11.5, 12.5],
        [-16.7, 12.4],
        [-17.4, 14.7],
      ],
    ],
  },
  {
    code: 'GM',
    subregion: 'west',
    capital: 'Banjul',
    lon: -15.4,
    lat: 13.45,
    isSmall: true,
    neighbors: ['SN'],
    rings: [
      [
        [-16.7, 13.6],
        [-13.8, 13.6],
        [-13.8, 13.2],
        [-16.7, 13.2],
      ],
    ],
  },
  {
    code: 'GW',
    subregion: 'west',
    capital: 'Bissau',
    lon: -15.1,
    lat: 11.9,
    isSmall: true,
    neighbors: ['SN', 'GN'],
    rings: [
      [
        [-16.6, 12.4],
        [-13.7, 12.5],
        [-13.8, 11.3],
        [-15.7, 11.2],
      ],
    ],
  },
  {
    code: 'GN',
    subregion: 'west',
    capital: 'Conakry',
    lon: -10.9,
    lat: 10.4,
    neighbors: ['GW', 'SN', 'ML', 'CI', 'LR', 'SL'],
    rings: [
      [
        [-15.0, 12.4],
        [-11.5, 12.5],
        [-8.0, 10.8],
        [-8.2, 7.6],
        [-10.6, 8.8],
        [-13.7, 9.5],
      ],
    ],
  },
  {
    code: 'SL',
    subregion: 'west',
    capital: 'Freetown',
    lon: -11.8,
    lat: 8.5,
    isSmall: true,
    neighbors: ['GN', 'LR'],
    rings: [
      [
        [-13.3, 9.0],
        [-10.7, 9.9],
        [-10.4, 8.2],
        [-11.5, 6.9],
        [-13.2, 8.2],
      ],
    ],
  },
  {
    code: 'LR',
    subregion: 'west',
    capital: 'Monrovia',
    lon: -9.4,
    lat: 6.4,
    isSmall: true,
    neighbors: ['SL', 'GN', 'CI'],
    rings: [
      [
        [-11.5, 6.9],
        [-8.5, 8.2],
        [-7.5, 4.5],
        [-10.8, 6.3],
      ],
    ],
  },
  {
    code: 'CI',
    subregion: 'west',
    capital: 'Yamoussoukro',
    lon: -5.5,
    lat: 7.6,
    neighbors: ['LR', 'GN', 'ML', 'BF', 'GH'],
    rings: [
      [
        [-8.3, 10.2],
        [-2.8, 9.8],
        [-3.0, 5.1],
        [-7.5, 4.5],
      ],
    ],
  },
  {
    code: 'BF',
    subregion: 'west',
    capital: 'Ouagadougou',
    lon: -1.6,
    lat: 12.3,
    neighbors: ['ML', 'NE', 'BJ', 'TG', 'GH', 'CI'],
    rings: [
      [
        [-5.4, 10.5],
        [-0.2, 15.0],
        [2.3, 11.9],
        [0.0, 10.9],
        [-3.0, 9.8],
      ],
    ],
  },
  {
    code: 'GH',
    subregion: 'west',
    capital: 'Accra',
    lon: -1.2,
    lat: 7.9,
    neighbors: ['CI', 'BF', 'TG'],
    rings: [
      [
        [-3.0, 11.0],
        [0.2, 11.0],
        [1.1, 6.1],
        [-2.8, 5.0],
      ],
    ],
  },
  {
    code: 'TG',
    subregion: 'west',
    capital: 'Lomé',
    lon: 1.0,
    lat: 8.5,
    isSmall: true,
    neighbors: ['GH', 'BF', 'BJ'],
    rings: [
      [
        [0.2, 11.0],
        [1.6, 10.8],
        [1.7, 6.2],
        [0.9, 6.1],
      ],
    ],
  },
  {
    code: 'BJ',
    subregion: 'west',
    capital: 'Porto-Novo',
    lon: 2.3,
    lat: 9.5,
    isSmall: true,
    neighbors: ['TG', 'BF', 'NE', 'NG'],
    rings: [
      [
        [1.6, 11.5],
        [3.6, 11.8],
        [2.8, 6.4],
        [1.7, 6.2],
      ],
    ],
  },
  {
    code: 'NG',
    subregion: 'west',
    capital: 'Abuja',
    lon: 8.0,
    lat: 9.2,
    neighbors: ['BJ', 'NE', 'TD', 'CM'],
    rings: [
      [
        [3.6, 11.8],
        [14.0, 13.5],
        [14.4, 11.5],
        [11.5, 6.8],
        [8.5, 4.5],
        [5.5, 4.4],
        [2.8, 6.4],
      ],
    ],
  },
  {
    code: 'CV',
    subregion: 'west',
    capital: 'Praia',
    lon: -23.6,
    lat: 15.1,
    isSmall: true,
    isIsland: true,
    neighbors: ['SN', 'MR'],
  },

  // ===================== CENTRAL AFRICA (9) =====================
  {
    code: 'TD',
    subregion: 'central',
    capital: "N'Djamena",
    lon: 18.7,
    lat: 15.4,
    neighbors: ['LY', 'SD', 'CF', 'CM', 'NG', 'NE'],
    rings: [
      [
        [15.6, 20.5],
        [24.0, 19.5],
        [22.8, 11.0],
        [19.5, 8.5],
        [15.5, 7.6],
        [14.0, 13.5],
      ],
    ],
  },
  {
    code: 'CM',
    subregion: 'central',
    capital: 'Yaoundé',
    lon: 12.7,
    lat: 5.7,
    neighbors: ['NG', 'TD', 'CF', 'CG', 'GA', 'GQ'],
    rings: [
      [
        [14.4, 12.8],
        [15.5, 7.6],
        [16.1, 2.2],
        [9.8, 2.2],
        [8.8, 4.5],
        [11.5, 6.8],
      ],
    ],
  },
  {
    code: 'CF',
    subregion: 'central',
    capital: 'Bangui',
    lon: 20.5,
    lat: 6.6,
    neighbors: ['TD', 'SD', 'SS', 'CD', 'CG', 'CM'],
    rings: [
      [
        [15.5, 7.6],
        [22.8, 11.0],
        [27.2, 5.2],
        [22.5, 4.2],
        [18.5, 3.8],
        [16.0, 2.4],
      ],
    ],
  },
  {
    code: 'GQ',
    subregion: 'central',
    capital: 'Malabo',
    lon: 10.3,
    lat: 1.6,
    isSmall: true,
    neighbors: ['CM', 'GA'],
    rings: [
      [
        [9.4, 2.2],
        [11.3, 2.2],
        [11.3, 1.0],
        [9.4, 1.0],
      ],
    ],
  },
  {
    code: 'GA',
    subregion: 'central',
    capital: 'Libreville',
    lon: 11.8,
    lat: -0.7,
    neighbors: ['GQ', 'CM', 'CG'],
    rings: [
      [
        [9.5, 2.2],
        [14.4, 2.2],
        [14.4, -2.2],
        [11.0, -3.9],
        [8.8, -0.8],
      ],
    ],
  },
  {
    code: 'CG',
    subregion: 'central',
    capital: 'Brazzaville',
    lon: 15.2,
    lat: -0.8,
    neighbors: ['GA', 'CM', 'CF', 'CD', 'AO'],
    rings: [
      [
        [14.4, 2.2],
        [18.5, 3.8],
        [15.8, -4.3],
        [11.8, -4.8],
        [14.4, -2.2],
      ],
    ],
  },
  {
    code: 'CD',
    subregion: 'central',
    capital: 'Kinshasa',
    lon: 23.6,
    lat: -3.0,
    neighbors: ['CG', 'CF', 'SS', 'UG', 'RW', 'BI', 'TZ', 'ZM', 'AO'],
    rings: [
      [
        [18.5, 3.8],
        [27.2, 5.2],
        [31.0, 3.2],
        [29.6, -1.5],
        [30.5, -8.3],
        [29.5, -13.0],
        [24.0, -11.0],
        [22.0, -7.5],
        [12.3, -5.8],
        [15.8, -4.3],
      ],
    ],
  },
  {
    code: 'AO',
    subregion: 'central',
    capital: 'Luanda',
    lon: 17.5,
    lat: -12.2,
    neighbors: ['CG', 'CD', 'ZM', 'NA'],
    rings: [
      [
        [12.3, -5.8],
        [22.0, -7.5],
        [24.0, -11.0],
        [23.4, -17.8],
        [11.8, -17.2],
        [13.2, -12.0],
      ],
    ],
  },
  {
    code: 'ST',
    subregion: 'central',
    capital: 'São Tomé',
    lon: 6.6,
    lat: 0.3,
    isSmall: true,
    isIsland: true,
    neighbors: ['GA', 'GQ', 'CM'],
  },

  // ===================== EAST AFRICA (18) =====================
  {
    code: 'SS',
    subregion: 'east',
    capital: 'Juba',
    lon: 30.2,
    lat: 7.2,
    neighbors: ['SD', 'ET', 'KE', 'UG', 'CD', 'CF'],
    rings: [
      [
        [24.2, 9.5],
        [33.8, 9.6],
        [35.8, 4.6],
        [30.5, 3.6],
        [27.2, 5.2],
      ],
    ],
  },
  {
    code: 'ER',
    subregion: 'east',
    capital: 'Asmara',
    lon: 38.8,
    lat: 15.4,
    neighbors: ['SD', 'ET', 'DJ'],
    rings: [
      [
        [36.5, 17.8],
        [38.5, 18.0],
        [43.1, 12.7],
        [40.0, 14.5],
        [36.6, 14.3],
      ],
    ],
  },
  {
    code: 'DJ',
    subregion: 'east',
    capital: 'Djibouti',
    lon: 42.6,
    lat: 11.6,
    isSmall: true,
    neighbors: ['ER', 'ET', 'SO'],
    rings: [
      [
        [41.8, 12.4],
        [43.3, 12.4],
        [43.2, 10.9],
        [41.8, 11.0],
      ],
    ],
  },
  {
    code: 'ET',
    subregion: 'east',
    capital: 'Addis Ababa',
    lon: 39.6,
    lat: 9.0,
    neighbors: ['ER', 'DJ', 'SO', 'KE', 'SS', 'SD'],
    rings: [
      [
        [36.6, 14.3],
        [40.0, 14.5],
        [42.5, 11.0],
        [47.8, 8.0],
        [42.0, 4.2],
        [35.8, 4.6],
        [33.8, 9.6],
      ],
    ],
  },
  {
    code: 'SO',
    subregion: 'east',
    capital: 'Mogadishu',
    lon: 46.2,
    lat: 6.0,
    neighbors: ['DJ', 'ET', 'KE'],
    rings: [
      [
        [43.1, 11.5],
        [51.3, 11.9],
        [49.0, 6.0],
        [41.6, -1.6],
        [41.0, 4.0],
        [47.8, 8.0],
      ],
    ],
  },
  {
    code: 'KE',
    subregion: 'east',
    capital: 'Nairobi',
    lon: 37.9,
    lat: 0.4,
    neighbors: ['SS', 'ET', 'SO', 'TZ', 'UG'],
    rings: [
      [
        [34.8, 4.6],
        [41.0, 4.0],
        [41.6, -1.6],
        [39.2, -4.6],
        [34.0, -1.0],
      ],
    ],
  },
  {
    code: 'UG',
    subregion: 'east',
    capital: 'Kampala',
    lon: 32.4,
    lat: 1.3,
    neighbors: ['SS', 'KE', 'TZ', 'RW', 'CD'],
    rings: [
      [
        [30.8, 3.6],
        [34.8, 4.1],
        [34.0, -1.0],
        [29.6, -1.3],
      ],
    ],
  },
  {
    code: 'RW',
    subregion: 'east',
    capital: 'Kigali',
    lon: 29.9,
    lat: -1.9,
    isSmall: true,
    neighbors: ['UG', 'TZ', 'BI', 'CD'],
    rings: [
      [
        [29.0, -1.2],
        [30.8, -1.2],
        [30.8, -2.7],
        [29.0, -2.7],
      ],
    ],
  },
  {
    code: 'BI',
    subregion: 'east',
    capital: 'Gitega',
    lon: 29.9,
    lat: -3.4,
    isSmall: true,
    neighbors: ['RW', 'TZ', 'CD'],
    rings: [
      [
        [29.1, -2.7],
        [30.7, -2.7],
        [30.6, -4.4],
        [29.1, -4.3],
      ],
    ],
  },
  {
    code: 'TZ',
    subregion: 'east',
    capital: 'Dodoma',
    lon: 34.8,
    lat: -6.3,
    neighbors: ['KE', 'UG', 'RW', 'BI', 'CD', 'ZM', 'MW', 'MZ'],
    rings: [
      [
        [30.5, -1.1],
        [34.0, -1.0],
        [39.2, -4.6],
        [40.4, -10.5],
        [35.0, -11.6],
        [32.8, -9.4],
        [30.5, -8.3],
      ],
    ],
  },
  {
    code: 'ZM',
    subregion: 'east',
    capital: 'Lusaka',
    lon: 27.8,
    lat: -13.4,
    neighbors: ['CD', 'TZ', 'MW', 'MZ', 'ZW', 'BW', 'NA', 'AO'],
    rings: [
      [
        [22.0, -11.0],
        [30.5, -8.3],
        [33.4, -9.6],
        [32.9, -14.0],
        [30.2, -15.6],
        [25.2, -17.8],
        [22.0, -16.5],
      ],
    ],
  },
  {
    code: 'MW',
    subregion: 'east',
    capital: 'Lilongwe',
    lon: 34.2,
    lat: -13.5,
    isSmall: true,
    neighbors: ['TZ', 'MZ', 'ZM'],
    rings: [
      [
        [33.4, -9.6],
        [34.8, -11.6],
        [35.8, -15.8],
        [34.8, -17.1],
        [33.0, -14.0],
      ],
    ],
  },
  {
    code: 'MZ',
    subregion: 'east',
    capital: 'Maputo',
    lon: 35.5,
    lat: -18.5,
    neighbors: ['TZ', 'MW', 'ZM', 'ZW', 'ZA', 'SZ'],
    rings: [
      [
        [35.0, -11.6],
        [40.4, -10.5],
        [40.6, -15.2],
        [35.4, -20.2],
        [35.5, -24.0],
        [32.8, -26.8],
        [31.9, -22.5],
        [33.0, -17.0],
        [30.4, -15.6],
      ],
    ],
  },
  {
    code: 'ZW',
    subregion: 'east',
    capital: 'Harare',
    lon: 29.8,
    lat: -19.0,
    neighbors: ['ZM', 'MZ', 'ZA', 'BW'],
    rings: [
      [
        [25.2, -17.8],
        [30.4, -15.6],
        [33.0, -17.0],
        [32.5, -21.5],
        [29.5, -22.2],
        [27.6, -20.6],
      ],
    ],
  },
  {
    code: 'MG',
    subregion: 'east',
    capital: 'Antananarivo',
    lon: 46.7,
    lat: -19.0,
    isIsland: true,
    neighbors: ['MZ', 'KM'],
    rings: [
      [
        [49.3, -12.0],
        [50.4, -15.5],
        [47.0, -25.1],
        [43.8, -25.0],
        [44.4, -18.0],
      ],
    ],
  },
  {
    code: 'KM',
    subregion: 'east',
    capital: 'Moroni',
    lon: 43.3,
    lat: -11.7,
    isSmall: true,
    isIsland: true,
    neighbors: ['MG', 'MZ', 'TZ'],
  },
  {
    code: 'MU',
    subregion: 'east',
    capital: 'Port Louis',
    lon: 57.5,
    lat: -20.2,
    isSmall: true,
    isIsland: true,
    neighbors: ['MG', 'SC'],
  },
  {
    code: 'SC',
    subregion: 'east',
    capital: 'Victoria',
    lon: 55.5,
    lat: -4.7,
    isSmall: true,
    isIsland: true,
    neighbors: ['SO', 'KE', 'TZ', 'MG'],
  },

  // ===================== SOUTHERN AFRICA (5) =====================
  {
    code: 'NA',
    subregion: 'southern',
    capital: 'Windhoek',
    lon: 17.2,
    lat: -22.5,
    neighbors: ['AO', 'ZM', 'BW', 'ZA'],
    rings: [
      [
        [11.8, -17.2],
        [25.0, -17.8],
        [20.0, -18.0],
        [20.0, -28.6],
        [16.4, -28.6],
        [14.5, -23.0],
      ],
    ],
  },
  {
    code: 'BW',
    subregion: 'southern',
    capital: 'Gaborone',
    lon: 24.3,
    lat: -22.3,
    neighbors: ['NA', 'ZM', 'ZW', 'ZA'],
    rings: [
      [
        [20.0, -18.0],
        [25.2, -17.8],
        [29.2, -22.2],
        [25.5, -25.8],
        [20.6, -26.8],
        [20.0, -24.5],
      ],
    ],
  },
  {
    code: 'ZA',
    subregion: 'southern',
    capital: 'Pretoria',
    lon: 24.5,
    lat: -29.2,
    neighbors: ['NA', 'BW', 'ZW', 'MZ', 'SZ', 'LS'],
    rings: [
      [
        [16.4, -28.6],
        [20.6, -26.8],
        [29.5, -22.2],
        [32.8, -26.8],
        [31.0, -30.0],
        [26.0, -33.8],
        [18.4, -34.4],
        [17.5, -31.0],
      ],
    ],
  },
  {
    code: 'LS',
    subregion: 'southern',
    capital: 'Maseru',
    lon: 28.2,
    lat: -29.6,
    isSmall: true,
    neighbors: ['ZA'],
    rings: [
      [
        [27.2, -28.7],
        [29.3, -28.8],
        [29.1, -30.5],
        [27.3, -30.4],
      ],
    ],
  },
  {
    code: 'SZ',
    subregion: 'southern',
    capital: 'Mbabane',
    lon: 31.5,
    lat: -26.5,
    isSmall: true,
    neighbors: ['ZA', 'MZ'],
    rings: [
      [
        [30.9, -25.8],
        [32.1, -25.9],
        [32.0, -27.2],
        [30.9, -27.2],
      ],
    ],
  },
];

export const AFRICAN_COUNTRIES: readonly AfricaCountry[] = RAW_AFRICA_COUNTRIES.map((item) => {
  const [cx, cy] = projectAfricaLonLat(item.lon, item.lat);
  return {
    code: item.code,
    subregion: item.subregion,
    capital: item.capital,
    lon: item.lon,
    lat: item.lat,
    cx,
    cy,
    path: item.rings ? ringsToSvgPath(item.rings) : '',
    isSmall: Boolean(item.isSmall),
    isIsland: Boolean(item.isIsland),
    neighbors: item.neighbors,
  };
});

export const AFRICAN_COUNTRY_MAP: Record<string, AfricaCountry> = Object.fromEntries(
  AFRICAN_COUNTRIES.map((c) => [c.code, c])
);

export const SUBREGION_COUNTS: Record<AfricaScope, number> = {
  all: AFRICAN_COUNTRIES.length,
  north: AFRICAN_COUNTRIES.filter((c) => c.subregion === 'north').length,
  west: AFRICAN_COUNTRIES.filter((c) => c.subregion === 'west').length,
  central: AFRICAN_COUNTRIES.filter((c) => c.subregion === 'central').length,
  east: AFRICAN_COUNTRIES.filter((c) => c.subregion === 'east').length,
  southern: AFRICAN_COUNTRIES.filter((c) => c.subregion === 'southern').length,
};

export function matchesAfricaScope(country: AfricaCountry, scope: AfricaScope): boolean {
  return scope === 'all' || country.subregion === scope;
}

/**
 * Builds a cryptographically shuffled without-replacement queue of African countries
 * for the selected scope using Web Crypto Fisher-Yates.
 */
export function buildAfricanQuizQueue(scope: AfricaScope, maxCount: number): AfricaCountry[] {
  const pool = AFRICAN_COUNTRIES.filter((c) => matchesAfricaScope(c, scope));
  const shuffled = shuffle(pool);
  if (maxCount <= 0 || maxCount >= shuffled.length) {
    return shuffled;
  }
  return shuffled.slice(0, maxCount);
}

/**
 * Builds 4 multiple-choice options (target + 3 distractors), prioritizing same-subregion
 * or neighboring countries to sharpen regional discrimination.
 */
export function buildChoiceOptions(
  target: AfricaCountry,
  scope: AfricaScope
): AfricaCountry[] {
  const sameScopePool = AFRICAN_COUNTRIES.filter(
    (c) => c.code !== target.code && matchesAfricaScope(c, scope)
  );
  const sameSubregionPool = AFRICAN_COUNTRIES.filter(
    (c) => c.code !== target.code && c.subregion === target.subregion
  );
  const fallbackPool = AFRICAN_COUNTRIES.filter((c) => c.code !== target.code);

  const primaryPool =
    sameSubregionPool.length >= 3
      ? sameSubregionPool
      : sameScopePool.length >= 3
        ? sameScopePool
        : fallbackPool;

  const distractors = shuffle(primaryPool).slice(0, 3);
  return shuffle([target, ...distractors]);
}

/** Formats elapsed seconds as MM:SS for LTR timer display */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
