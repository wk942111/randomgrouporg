import { shuffle } from '@/utils/random';

export type EuropeRegion = 'all' | 'northern' | 'western' | 'eastern' | 'southern';

export type LonLat = readonly [number, number];

export interface EuropeanCountry {
  /** ISO 3166-1 alpha-2 country code */
  code: string;
  /** One of 4 European geographic subregions */
  region: Exclude<EuropeRegion, 'all'>;
  /** Standard international English capital name */
  capital: string;
  /** Representative center longitude */
  lon: number;
  /** Representative center latitude */
  lat: number;
  /** Projected SVG X in 0..900 */
  cx: number;
  /** Projected SVG Y in 0..680 */
  cy: number;
  /** SVG path string (empty for microstates rendered via circular hotspot pins) */
  path: string;
  /** One of the 6 European sovereign microstates (AD, MC, LI, SM, MT, VA) */
  isMicrostate: boolean;
  /** Small territory or Balkan state that benefits from enlarged hotspot pins */
  isSmall: boolean;
  /** Balkan Peninsula country highlighted by the Balkan magnifier preset */
  isBalkan: boolean;
}

export interface EuropeViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const EUROPE_MAP_WIDTH = 900;
export const EUROPE_MAP_HEIGHT = 680;

const LON_MIN = -26;
const LON_SPAN = 72; // -26°W to +46°E
const LAT_MAX = 72.5;
const LAT_SPAN = 39; // 33.5°N to 72.5°N

/**
 * Dedicated Europe linear projection framed cleanly from Iceland (-26°W)
 * to European Russia & Anatolia (+46°E) and Malta/Cyprus (33.5°N) to North Cape (72.5°N).
 */
export function projectEuropeLonLat(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / LON_SPAN) * EUROPE_MAP_WIDTH;
  const y = ((LAT_MAX - lat) / LAT_SPAN) * EUROPE_MAP_HEIGHT;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function ringsToSvgPath(rings: readonly (readonly LonLat[])[]): string {
  return rings
    .map((ring) => {
      if (ring.length < 3) return '';
      const pts = ring.map(([lon, lat]) => projectEuropeLonLat(lon, lat));
      const [first, ...rest] = pts;
      return `M${first[0]},${first[1]}${rest.map(([x, y]) => `L${x},${y}`).join('')}Z`;
    })
    .filter(Boolean)
    .join(' ');
}

export const EUROPE_REGION_VIEWBOXES: Record<EuropeRegion, EuropeViewBox> = {
  all: { x: 0, y: 0, w: 900, h: 680 },
  northern: { x: 8, y: 12, w: 725, h: 392 },
  western: { x: 242, y: 278, w: 325, h: 272 },
  eastern: { x: 452, y: 52, w: 448, h: 495 },
  southern: { x: 188, y: 408, w: 708, h: 270 },
};

export const BALKANS_MAGNIFIER_BOX: EuropeViewBox = {
  x: 472,
  y: 422,
  w: 240,
  h: 215,
};

export const MICROSTATES_MAGNIFIER_BOX: EuropeViewBox = {
  x: 318,
  y: 402,
  w: 245,
  h: 252,
};

export const MICROSTATE_CODES = ['AD', 'MC', 'LI', 'SM', 'MT', 'VA'] as const;

interface RawEuropeanCountry {
  code: string;
  region: Exclude<EuropeRegion, 'all'>;
  capital: string;
  lon: number;
  lat: number;
  isMicrostate?: boolean;
  isSmall?: boolean;
  isBalkan?: boolean;
  rings?: readonly (readonly LonLat[])[];
}

const RAW_EUROPEAN_COUNTRIES: readonly RawEuropeanCountry[] = [
  // ===================== NORTHERN EUROPE (10) =====================
  {
    code: 'IS',
    region: 'northern',
    capital: 'Reykjavik',
    lon: -18.5,
    lat: 64.9,
    rings: [
      [
        [-24.2, 65.5],
        [-18.0, 66.4],
        [-13.6, 65.2],
        [-15.5, 63.6],
        [-22.5, 63.9],
      ],
    ],
  },
  {
    code: 'NO',
    region: 'northern',
    capital: 'Oslo',
    lon: 10.2,
    lat: 62.2,
    rings: [
      [
        [5.0, 61.5],
        [10.0, 64.5],
        [16.0, 68.5],
        [26.0, 71.0],
        [31.0, 70.0],
        [24.0, 68.5],
        [15.0, 65.5],
        [12.0, 61.0],
        [11.0, 59.0],
        [6.0, 58.2],
      ],
    ],
  },
  {
    code: 'SE',
    region: 'northern',
    capital: 'Stockholm',
    lon: 15.8,
    lat: 62.2,
    rings: [
      [
        [12.0, 61.0],
        [15.0, 65.5],
        [20.5, 68.8],
        [24.0, 65.8],
        [20.0, 63.0],
        [18.8, 59.3],
        [16.0, 56.2],
        [13.0, 55.4],
        [11.2, 58.8],
      ],
    ],
  },
  {
    code: 'FI',
    region: 'northern',
    capital: 'Helsinki',
    lon: 26.0,
    lat: 64.5,
    rings: [
      [
        [21.0, 68.8],
        [28.5, 70.0],
        [30.5, 64.0],
        [28.0, 60.5],
        [21.5, 60.4],
        [21.2, 63.5],
        [24.2, 65.8],
      ],
    ],
  },
  {
    code: 'DK',
    region: 'northern',
    capital: 'Copenhagen',
    lon: 9.8,
    lat: 56.0,
    isSmall: true,
    rings: [
      [
        [8.2, 55.0],
        [8.6, 57.1],
        [10.6, 57.7],
        [12.5, 55.8],
        [11.0, 54.8],
      ],
    ],
  },
  {
    code: 'GB',
    region: 'northern',
    capital: 'London',
    lon: -2.2,
    lat: 54.2,
    rings: [
      [
        [-5.8, 58.6],
        [-2.0, 57.7],
        [-1.0, 54.5],
        [1.7, 52.5],
        [1.4, 51.1],
        [-5.5, 50.1],
        [-4.5, 52.8],
        [-5.2, 55.5],
      ],
      // Northern Ireland
      [
        [-8.1, 54.7],
        [-6.1, 55.2],
        [-5.5, 54.4],
        [-7.5, 54.1],
      ],
    ],
  },
  {
    code: 'IE',
    region: 'northern',
    capital: 'Dublin',
    lon: -8.2,
    lat: 53.2,
    rings: [
      [
        [-10.2, 54.2],
        [-7.8, 54.5],
        [-6.0, 54.0],
        [-6.0, 52.3],
        [-9.8, 51.6],
      ],
    ],
  },
  {
    code: 'EE',
    region: 'northern',
    capital: 'Tallinn',
    lon: 25.4,
    lat: 58.7,
    isSmall: true,
    rings: [
      [
        [23.4, 59.3],
        [28.0, 59.4],
        [27.5, 57.6],
        [24.3, 57.9],
      ],
    ],
  },
  {
    code: 'LV',
    region: 'northern',
    capital: 'Riga',
    lon: 24.9,
    lat: 56.9,
    isSmall: true,
    rings: [
      [
        [21.0, 56.4],
        [24.3, 57.9],
        [28.0, 57.5],
        [27.8, 56.0],
        [21.2, 56.1],
      ],
    ],
  },
  {
    code: 'LT',
    region: 'northern',
    capital: 'Vilnius',
    lon: 23.9,
    lat: 55.3,
    isSmall: true,
    rings: [
      [
        [21.0, 56.1],
        [26.5, 55.9],
        [25.5, 54.1],
        [22.8, 54.4],
        [21.1, 55.4],
      ],
    ],
  },

  // ===================== WESTERN EUROPE (7 Standard + 2 Microstates = 9) =====================
  {
    code: 'FR',
    region: 'western',
    capital: 'Paris',
    lon: 2.4,
    lat: 46.6,
    rings: [
      [
        [-4.8, 48.4],
        [2.5, 51.0],
        [8.1, 49.0],
        [7.5, 47.5],
        [6.8, 45.8],
        [7.5, 43.8],
        [3.2, 42.4],
        [-1.8, 43.4],
        [-1.2, 46.0],
      ],
      // Corsica
      [
        [8.6, 42.9],
        [9.5, 42.7],
        [9.3, 41.4],
        [8.7, 41.8],
      ],
    ],
  },
  {
    code: 'DE',
    region: 'western',
    capital: 'Berlin',
    lon: 10.4,
    lat: 51.1,
    rings: [
      [
        [6.0, 51.0],
        [8.5, 54.8],
        [14.2, 53.9],
        [14.9, 51.1],
        [12.2, 50.2],
        [13.8, 48.6],
        [10.2, 47.3],
        [7.6, 47.6],
        [8.1, 49.0],
      ],
    ],
  },
  {
    code: 'NL',
    region: 'western',
    capital: 'Amsterdam',
    lon: 5.3,
    lat: 52.2,
    isSmall: true,
    rings: [
      [
        [3.5, 51.5],
        [4.8, 53.2],
        [7.1, 53.3],
        [6.0, 51.0],
      ],
    ],
  },
  {
    code: 'BE',
    region: 'western',
    capital: 'Brussels',
    lon: 4.5,
    lat: 50.6,
    isSmall: true,
    rings: [
      [
        [2.6, 51.1],
        [5.8, 51.4],
        [6.2, 50.2],
        [4.8, 49.6],
        [2.7, 50.5],
      ],
    ],
  },
  {
    code: 'LU',
    region: 'western',
    capital: 'Luxembourg',
    lon: 6.1,
    lat: 49.8,
    isSmall: true,
    rings: [
      [
        [5.75, 50.15],
        [6.45, 50.05],
        [6.35, 49.45],
        [5.8, 49.55],
      ],
    ],
  },
  {
    code: 'CH',
    region: 'western',
    capital: 'Bern',
    lon: 8.2,
    lat: 46.8,
    isSmall: true,
    rings: [
      [
        [6.0, 46.2],
        [7.6, 47.6],
        [10.4, 46.9],
        [9.0, 45.9],
      ],
    ],
  },
  {
    code: 'AT',
    region: 'western',
    capital: 'Vienna',
    lon: 14.3,
    lat: 47.6,
    rings: [
      [
        [9.6, 47.3],
        [13.8, 48.6],
        [16.9, 48.8],
        [16.9, 47.0],
        [13.8, 46.5],
        [10.5, 46.8],
      ],
    ],
  },
  {
    code: 'MC',
    region: 'western',
    capital: 'Monaco',
    lon: 7.42,
    lat: 43.73,
    isMicrostate: true,
    isSmall: true,
  },
  {
    code: 'LI',
    region: 'western',
    capital: 'Vaduz',
    lon: 9.55,
    lat: 47.17,
    isMicrostate: true,
    isSmall: true,
  },

  // ===================== EASTERN EUROPE (10) =====================
  {
    code: 'PL',
    region: 'eastern',
    capital: 'Warsaw',
    lon: 19.3,
    lat: 52.1,
    rings: [
      [
        [14.2, 53.9],
        [19.5, 54.4],
        [23.5, 54.3],
        [23.9, 51.3],
        [22.6, 49.1],
        [18.8, 49.5],
        [14.9, 51.1],
      ],
    ],
  },
  {
    code: 'CZ',
    region: 'eastern',
    capital: 'Prague',
    lon: 15.5,
    lat: 49.8,
    rings: [
      [
        [12.2, 50.2],
        [15.0, 51.0],
        [18.8, 49.6],
        [17.0, 48.7],
        [13.8, 48.6],
      ],
    ],
  },
  {
    code: 'SK',
    region: 'eastern',
    capital: 'Bratislava',
    lon: 19.5,
    lat: 48.7,
    isSmall: true,
    rings: [
      [
        [17.0, 48.2],
        [18.8, 49.5],
        [22.5, 49.1],
        [22.1, 48.4],
        [18.2, 47.8],
      ],
    ],
  },
  {
    code: 'HU',
    region: 'eastern',
    capital: 'Budapest',
    lon: 19.4,
    lat: 47.2,
    rings: [
      [
        [16.3, 47.8],
        [18.2, 47.8],
        [22.1, 48.4],
        [22.8, 48.0],
        [21.2, 46.2],
        [18.8, 45.8],
        [16.4, 46.7],
      ],
    ],
  },
  {
    code: 'RO',
    region: 'eastern',
    capital: 'Bucharest',
    lon: 24.9,
    lat: 45.9,
    isBalkan: true,
    rings: [
      [
        [20.4, 46.2],
        [23.5, 48.0],
        [26.6, 48.2],
        [28.2, 45.5],
        [29.6, 45.1],
        [28.5, 43.8],
        [22.7, 44.2],
      ],
    ],
  },
  {
    code: 'BG',
    region: 'eastern',
    capital: 'Sofia',
    lon: 25.3,
    lat: 42.7,
    isBalkan: true,
    rings: [
      [
        [22.5, 44.1],
        [28.5, 43.8],
        [28.0, 42.0],
        [26.2, 41.5],
        [22.6, 41.4],
      ],
    ],
  },
  {
    code: 'UA',
    region: 'eastern',
    capital: 'Kyiv',
    lon: 31.4,
    lat: 49.0,
    rings: [
      [
        [22.6, 49.1],
        [24.0, 51.6],
        [31.8, 52.1],
        [38.2, 49.7],
        [39.8, 48.0],
        [36.5, 45.4],
        [33.5, 44.5],
        [30.5, 46.4],
        [28.5, 45.4],
        [26.6, 48.2],
        [23.5, 48.0],
      ],
    ],
  },
  {
    code: 'BY',
    region: 'eastern',
    capital: 'Minsk',
    lon: 27.9,
    lat: 53.7,
    rings: [
      [
        [23.5, 54.0],
        [28.0, 56.0],
        [32.4, 53.5],
        [31.5, 52.0],
        [24.0, 51.6],
      ],
    ],
  },
  {
    code: 'MD',
    region: 'eastern',
    capital: 'Chișinău',
    lon: 28.6,
    lat: 47.2,
    isSmall: true,
    rings: [
      [
        [26.8, 48.3],
        [29.8, 47.5],
        [28.9, 45.8],
        [27.8, 46.8],
      ],
    ],
  },
  {
    code: 'RU',
    region: 'eastern',
    capital: 'Moscow',
    lon: 37.6,
    lat: 57.5,
    rings: [
      // European Russia framed cleanly inside the +46°E eastern map boundary
      [
        [28.0, 60.0],
        [31.0, 69.0],
        [41.0, 68.0],
        [46.0, 67.5],
        [46.0, 45.0],
        [40.0, 44.0],
        [38.0, 47.0],
        [39.8, 48.0],
        [38.2, 49.7],
        [32.4, 53.5],
        [28.0, 56.0],
      ],
      // Kaliningrad exclave
      [
        [19.8, 54.9],
        [22.6, 55.1],
        [22.7, 54.4],
        [19.9, 54.4],
      ],
    ],
  },

  // ===================== SOUTHERN EUROPE & BALKANS (13 Standard + 4 Microstates = 17) =====================
  {
    code: 'ES',
    region: 'southern',
    capital: 'Madrid',
    lon: -3.7,
    lat: 40.3,
    rings: [
      [
        [-9.2, 43.3],
        [-1.8, 43.4],
        [3.2, 42.4],
        [0.5, 39.5],
        [-2.0, 36.8],
        [-5.6, 36.0],
        [-7.4, 37.2],
        [-7.0, 41.8],
      ],
    ],
  },
  {
    code: 'PT',
    region: 'southern',
    capital: 'Lisbon',
    lon: -8.1,
    lat: 39.6,
    rings: [
      [
        [-8.9, 41.9],
        [-6.6, 41.8],
        [-7.4, 37.2],
        [-8.9, 37.0],
        [-9.5, 38.8],
      ],
    ],
  },
  {
    code: 'IT',
    region: 'southern',
    capital: 'Rome',
    lon: 12.6,
    lat: 42.6,
    rings: [
      [
        [6.8, 45.8],
        [12.3, 46.8],
        [13.8, 45.7],
        [12.5, 44.2],
        [16.0, 41.8],
        [18.4, 40.1],
        [16.2, 38.0],
        [15.4, 38.2],
        [13.5, 41.2],
        [10.3, 43.8],
        [7.6, 43.8],
      ],
      // Sicily
      [
        [12.5, 37.8],
        [15.6, 38.1],
        [15.1, 36.7],
        [12.6, 37.5],
      ],
      // Sardinia
      [
        [8.3, 41.1],
        [9.7, 40.9],
        [9.5, 39.0],
        [8.4, 39.1],
      ],
    ],
  },
  {
    code: 'GR',
    region: 'southern',
    capital: 'Athens',
    lon: 22.4,
    lat: 39.2,
    isBalkan: true,
    rings: [
      [
        [20.1, 39.7],
        [22.6, 41.4],
        [26.2, 41.5],
        [25.0, 40.2],
        [23.8, 38.0],
        [22.5, 36.6],
        [21.3, 37.8],
      ],
      // Crete
      [
        [23.5, 35.5],
        [26.2, 35.2],
        [25.9, 34.9],
        [23.6, 35.2],
      ],
    ],
  },
  {
    code: 'SI',
    region: 'southern',
    capital: 'Ljubljana',
    lon: 14.8,
    lat: 46.1,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [13.5, 46.4],
        [16.3, 46.8],
        [15.8, 45.6],
        [13.7, 45.6],
      ],
    ],
  },
  {
    code: 'HR',
    region: 'southern',
    capital: 'Zagreb',
    lon: 16.4,
    lat: 45.1,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [13.7, 45.5],
        [16.5, 46.4],
        [19.1, 45.5],
        [17.5, 43.0],
        [15.2, 44.1],
      ],
    ],
  },
  {
    code: 'BA',
    region: 'southern',
    capital: 'Sarajevo',
    lon: 17.7,
    lat: 44.1,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [15.9, 45.1],
        [19.2, 44.8],
        [18.8, 42.7],
        [17.4, 43.1],
      ],
    ],
  },
  {
    code: 'RS',
    region: 'southern',
    capital: 'Belgrade',
    lon: 20.8,
    lat: 44.1,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [19.0, 46.1],
        [21.4, 46.0],
        [22.8, 44.0],
        [22.4, 42.3],
        [20.2, 42.8],
        [19.2, 44.6],
      ],
    ],
  },
  {
    code: 'ME',
    region: 'southern',
    capital: 'Podgorica',
    lon: 19.3,
    lat: 42.7,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [18.5, 42.5],
        [19.9, 43.4],
        [20.2, 42.5],
        [19.3, 41.9],
      ],
    ],
  },
  {
    code: 'AL',
    region: 'southern',
    capital: 'Tirana',
    lon: 20.0,
    lat: 41.1,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [19.3, 42.1],
        [20.5, 42.2],
        [20.9, 40.6],
        [20.0, 39.7],
        [19.4, 40.8],
      ],
    ],
  },
  {
    code: 'MK',
    region: 'southern',
    capital: 'Skopje',
    lon: 21.7,
    lat: 41.6,
    isSmall: true,
    isBalkan: true,
    rings: [
      [
        [20.5, 42.1],
        [22.6, 42.2],
        [22.6, 41.1],
        [20.8, 41.0],
      ],
    ],
  },
  {
    code: 'TR',
    region: 'southern',
    capital: 'Ankara',
    lon: 35.2,
    lat: 39.0,
    rings: [
      [
        [26.2, 41.5],
        [29.0, 41.2],
        [36.0, 41.8],
        [41.5, 41.5],
        [44.5, 39.7],
        [44.0, 37.3],
        [36.5, 36.8],
        [32.5, 36.2],
        [27.0, 37.0],
        [26.2, 39.8],
      ],
    ],
  },
  {
    code: 'CY',
    region: 'southern',
    capital: 'Nicosia',
    lon: 33.3,
    lat: 35.1,
    isSmall: true,
    rings: [
      [
        [32.3, 35.1],
        [34.5, 35.6],
        [34.1, 35.0],
        [33.0, 34.6],
      ],
    ],
  },
  {
    code: 'AD',
    region: 'southern',
    capital: 'Andorra la Vella',
    lon: 1.52,
    lat: 42.51,
    isMicrostate: true,
    isSmall: true,
  },
  {
    code: 'SM',
    region: 'southern',
    capital: 'San Marino',
    lon: 12.46,
    lat: 43.94,
    isMicrostate: true,
    isSmall: true,
  },
  {
    code: 'MT',
    region: 'southern',
    capital: 'Valletta',
    lon: 14.44,
    lat: 35.9,
    isMicrostate: true,
    isSmall: true,
  },
  {
    code: 'VA',
    region: 'southern',
    capital: 'Vatican City',
    lon: 12.45,
    lat: 41.9,
    isMicrostate: true,
    isSmall: true,
  },
];

export const EUROPEAN_COUNTRIES: readonly EuropeanCountry[] = RAW_EUROPEAN_COUNTRIES.map(
  (raw) => {
    const [cx, cy] = projectEuropeLonLat(raw.lon, raw.lat);
    return {
      code: raw.code,
      region: raw.region,
      capital: raw.capital,
      lon: raw.lon,
      lat: raw.lat,
      cx,
      cy,
      path: raw.rings ? ringsToSvgPath(raw.rings) : '',
      isMicrostate: Boolean(raw.isMicrostate),
      isSmall: Boolean(raw.isSmall),
      isBalkan: Boolean(raw.isBalkan),
    };
  }
);

export const EUROPEAN_COUNTRY_MAP: Record<string, EuropeanCountry> = Object.fromEntries(
  EUROPEAN_COUNTRIES.map((country) => [country.code, country])
);

export function getFilteredEuropeanCountries(
  region: EuropeRegion,
  includeMicrostates: boolean
): EuropeanCountry[] {
  return EUROPEAN_COUNTRIES.filter((c) => {
    if (!includeMicrostates && c.isMicrostate) return false;
    return region === 'all' || c.region === region;
  });
}

export function getEuropeRegionCounts(
  includeMicrostates: boolean
): Record<EuropeRegion, number> {
  const pool = getFilteredEuropeanCountries('all', includeMicrostates);
  return {
    all: pool.length,
    northern: pool.filter((c) => c.region === 'northern').length,
    western: pool.filter((c) => c.region === 'western').length,
    eastern: pool.filter((c) => c.region === 'eastern').length,
    southern: pool.filter((c) => c.region === 'southern').length,
  };
}

/** Deterministic initial list for SSR hydration safety (shuffled inside useEffect on mount). */
export function getDeterministicInitialQueue(
  region: EuropeRegion,
  includeMicrostates: boolean
): EuropeanCountry[] {
  return getFilteredEuropeanCountries(region, includeMicrostates);
}

/** Build a without-replacement shuffled queue using Web Crypto Fisher-Yates. */
export function buildEuropeanQuizQueue(
  region: EuropeRegion,
  includeMicrostates: boolean
): EuropeanCountry[] {
  return shuffle(getFilteredEuropeanCountries(region, includeMicrostates));
}

/** Build 4 distinct capital options (1 target + 3 distractors preferring same subregion). */
export function buildCapitalOptions(
  target: EuropeanCountry,
  activePool: readonly EuropeanCountry[]
): EuropeanCountry[] {
  const sameRegion = activePool.filter(
    (c) => c.code !== target.code && c.region === target.region
  );
  const otherRegion = EUROPEAN_COUNTRIES.filter(
    (c) => c.code !== target.code && c.region !== target.region
  );
  const orderedDistractors = [...shuffle(sameRegion), ...shuffle(otherRegion)];
  const picked: EuropeanCountry[] = [target];
  const seenCapitals = new Set<string>([target.capital]);

  for (const candidate of orderedDistractors) {
    if (picked.length >= 4) break;
    if (seenCapitals.has(candidate.capital)) continue;
    seenCapitals.add(candidate.capital);
    picked.push(candidate);
  }
  return shuffle(picked);
}
