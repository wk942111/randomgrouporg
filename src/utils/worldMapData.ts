import type { Continent } from '@/utils/countries';
import { randomInt, shuffle } from '@/utils/random';

export type MapRegion = 'world' | Continent;

export type LonLat = readonly [number, number];

export interface WorldMapCountry {
  /** ISO 3166-1 alpha-2 code (matches src/utils/countries.ts 195 UN sovereign states) */
  code: string;
  continent: Continent;
  /** Representative capital or geographic center [lon, lat] */
  lon: number;
  lat: number;
  /** Projected SVG center X in 0..1000 */
  cx: number;
  /** Projected SVG center Y in 0..500 */
  cy: number;
  /** SVG path string (empty for microstates rendered purely via interactive marker) */
  path: string;
  /** Small or island nation that benefits from an interactive clickable marker circle */
  isSmall: boolean;
  /** Featured major nation for quick-drill / high-recognition reference */
  featured?: boolean;
}

export interface RegionViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 500;

/**
 * Equirectangular projection centered at 11°E (split at 169°W) so Russia's Far East
 * and Polynesia (Samoa, Tonga, Fiji, Tuvalu, Kiribati) stay intact without wrapping.
 */
export function projectLonLat(lon: number, lat: number): [number, number] {
  const wrappedLon = lon < -169 ? lon + 360 : lon;
  const clampedLat = Math.max(-58, Math.min(84, lat));
  const x = ((wrappedLon + 169) / 360) * MAP_WIDTH;
  const y = ((84 - clampedLat) / 142) * MAP_HEIGHT;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function ringsToSvgPath(rings: readonly (readonly LonLat[])[]): string {
  return rings
    .map((ring) => {
      if (ring.length < 3) return '';
      const pts = ring.map(([lon, lat]) => projectLonLat(lon, lat));
      const [first, ...rest] = pts;
      return `M${first[0]},${first[1]}${rest.map(([x, y]) => `L${x},${y}`).join('')}Z`;
    })
    .filter(Boolean)
    .join(' ');
}

export const REGION_VIEWBOXES: Record<MapRegion, RegionViewBox> = {
  world: { x: 0, y: 0, w: 1000, h: 500 },
  africa: { x: 372, y: 145, w: 300, h: 295 },
  asia: { x: 525, y: 68, w: 405, h: 285 },
  europe: { x: 392, y: 26, w: 285, h: 175 },
  northAmerica: { x: 5, y: 16, w: 390, h: 265 },
  southAmerica: { x: 185, y: 230, w: 255, h: 268 },
  oceania: { x: 755, y: 248, w: 245, h: 242 },
};

/** Non-sovereign decorative landmasses (e.g. Greenland) rendered neutrally for visual context */
export const DECORATIVE_LAND_PATHS: readonly string[] = [
  // Greenland
  ringsToSvgPath([
    [
      [-73, 78],
      [-55, 82],
      [-28, 83],
      [-12, 81],
      [-18, 74],
      [-22, 68],
      [-36, 65],
      [-43, 60],
      [-50, 62],
      [-54, 68],
      [-60, 74],
      [-73, 78],
    ],
  ]),
];

interface RawCountryDef {
  code: string;
  continent: Continent;
  lon: number;
  lat: number;
  isSmall?: boolean;
  featured?: boolean;
  rings?: readonly (readonly LonLat[])[];
}

const RAW_COUNTRIES: readonly RawCountryDef[] = [
  // ===================== NORTH AMERICA (23) =====================
  {
    code: 'CA',
    continent: 'northAmerica',
    lon: -104,
    lat: 57,
    featured: true,
    rings: [
      [
        [-141, 69],
        [-130, 70],
        [-115, 69],
        [-95, 68],
        [-84, 63],
        [-78, 62],
        [-64, 60],
        [-55, 52],
        [-59, 46],
        [-67, 45],
        [-75, 45],
        [-82, 42],
        [-89, 48],
        [-95, 49],
        [-123, 49],
        [-130, 54],
        [-136, 59],
        [-141, 60],
      ],
      [
        [-92, 74],
        [-76, 73],
        [-64, 66],
        [-74, 64],
        [-84, 69],
      ],
    ],
  },
  {
    code: 'US',
    continent: 'northAmerica',
    lon: -98,
    lat: 39,
    featured: true,
    rings: [
      [
        [-124.5, 48.5],
        [-123, 49],
        [-95, 49],
        [-89, 48],
        [-83, 46],
        [-82, 42],
        [-75, 45],
        [-67, 45],
        [-70, 41.5],
        [-75, 38],
        [-76, 35],
        [-81, 31],
        [-80, 25.5],
        [-82.5, 27],
        [-84, 30],
        [-90, 29],
        [-97, 26],
        [-100, 29],
        [-105, 31.5],
        [-111, 31.3],
        [-117, 32.5],
        [-121, 35],
        [-124.2, 40],
        [-124.5, 48.5],
      ],
      // Alaska
      [
        [-167, 65],
        [-163, 70],
        [-156, 71.3],
        [-141, 69.5],
        [-141, 60],
        [-148, 60],
        [-154, 57],
        [-162, 55],
        [-166, 60],
      ],
    ],
  },
  {
    code: 'MX',
    continent: 'northAmerica',
    lon: -102,
    lat: 23,
    featured: true,
    rings: [
      [
        [-117, 32.5],
        [-111, 31.3],
        [-105, 31.5],
        [-100, 29],
        [-97, 26],
        [-97.5, 22],
        [-95, 18.5],
        [-90.5, 21.3],
        [-87, 21.4],
        [-88.3, 18.2],
        [-91, 17.5],
        [-92.2, 14.6],
        [-96, 15.8],
        [-102, 18],
        [-105.5, 20.5],
        [-109, 25],
        [-114, 31],
        [-112, 24],
        [-110, 23],
        [-115, 28],
      ],
    ],
  },
  {
    code: 'GT',
    continent: 'northAmerica',
    lon: -90.3,
    lat: 15.5,
    isSmall: true,
    rings: [
      [
        [-92.2, 14.6],
        [-91, 17.5],
        [-89.1, 17.8],
        [-88.9, 15.9],
        [-89.3, 14.4],
        [-90.2, 13.8],
      ],
    ],
  },
  {
    code: 'BZ',
    continent: 'northAmerica',
    lon: -88.7,
    lat: 17.2,
    isSmall: true,
    rings: [
      [
        [-89.1, 17.8],
        [-88.3, 18.2],
        [-88.2, 16.2],
        [-88.9, 15.9],
      ],
    ],
  },
  {
    code: 'SV',
    continent: 'northAmerica',
    lon: -88.9,
    lat: 13.7,
    isSmall: true,
    rings: [
      [
        [-90.1, 13.9],
        [-89.2, 14.4],
        [-87.8, 13.8],
        [-87.9, 13.2],
        [-89.8, 13.5],
      ],
    ],
  },
  {
    code: 'HN',
    continent: 'northAmerica',
    lon: -86.5,
    lat: 14.8,
    isSmall: true,
    rings: [
      [
        [-89.2, 14.4],
        [-88.2, 15.9],
        [-83.2, 15.0],
        [-85.0, 14.0],
        [-87.6, 13.3],
      ],
    ],
  },
  {
    code: 'NI',
    continent: 'northAmerica',
    lon: -85.2,
    lat: 12.8,
    isSmall: true,
    rings: [
      [
        [-87.5, 13.1],
        [-85.0, 14.0],
        [-83.2, 15.0],
        [-83.7, 11.0],
        [-85.7, 11.1],
      ],
    ],
  },
  {
    code: 'CR',
    continent: 'northAmerica',
    lon: -84.0,
    lat: 9.9,
    isSmall: true,
    rings: [
      [
        [-85.7, 11.1],
        [-83.7, 11.0],
        [-82.7, 9.5],
        [-83.0, 8.2],
        [-84.8, 9.5],
      ],
    ],
  },
  {
    code: 'PA',
    continent: 'northAmerica',
    lon: -80.2,
    lat: 8.6,
    isSmall: true,
    rings: [
      [
        [-82.8, 9.5],
        [-80.0, 9.4],
        [-77.4, 8.6],
        [-77.8, 7.3],
        [-80.8, 7.5],
        [-82.9, 8.2],
      ],
    ],
  },
  {
    code: 'CU',
    continent: 'northAmerica',
    lon: -79.0,
    lat: 21.8,
    featured: true,
    rings: [
      [
        [-84.9, 21.9],
        [-82.5, 23.1],
        [-78.0, 22.4],
        [-74.2, 20.3],
        [-75.5, 19.8],
        [-79.8, 21.6],
        [-83.5, 22.0],
      ],
    ],
  },
  {
    code: 'JM',
    continent: 'northAmerica',
    lon: -77.3,
    lat: 18.1,
    isSmall: true,
    rings: [
      [
        [-78.3, 18.2],
        [-76.2, 18.0],
        [-76.5, 17.8],
        [-78.2, 17.9],
      ],
    ],
  },
  {
    code: 'HT',
    continent: 'northAmerica',
    lon: -72.8,
    lat: 19.0,
    isSmall: true,
    rings: [
      [
        [-74.4, 18.5],
        [-72.8, 19.9],
        [-71.7, 19.7],
        [-71.8, 18.1],
        [-73.8, 18.2],
      ],
    ],
  },
  {
    code: 'DO',
    continent: 'northAmerica',
    lon: -70.2,
    lat: 18.9,
    isSmall: true,
    rings: [
      [
        [-71.7, 19.7],
        [-69.2, 19.3],
        [-68.4, 18.4],
        [-71.4, 17.6],
        [-71.8, 18.1],
      ],
    ],
  },
  {
    code: 'BS',
    continent: 'northAmerica',
    lon: -77.4,
    lat: 24.8,
    isSmall: true,
    rings: [
      [
        [-78.6, 26.6],
        [-77.0, 26.3],
        [-75.2, 23.8],
        [-76.5, 23.5],
        [-78.4, 25.2],
      ],
    ],
  },
  { code: 'BB', continent: 'northAmerica', lon: -59.5, lat: 13.2, isSmall: true },
  { code: 'TT', continent: 'northAmerica', lon: -61.2, lat: 10.5, isSmall: true },
  { code: 'AG', continent: 'northAmerica', lon: -61.8, lat: 17.1, isSmall: true },
  { code: 'DM', continent: 'northAmerica', lon: -61.4, lat: 15.4, isSmall: true },
  { code: 'GD', continent: 'northAmerica', lon: -61.7, lat: 12.1, isSmall: true },
  { code: 'KN', continent: 'northAmerica', lon: -62.7, lat: 17.3, isSmall: true },
  { code: 'LC', continent: 'northAmerica', lon: -61.0, lat: 13.9, isSmall: true },
  { code: 'VC', continent: 'northAmerica', lon: -61.2, lat: 13.2, isSmall: true },

  // ===================== SOUTH AMERICA (12) =====================
  {
    code: 'BR',
    continent: 'southAmerica',
    lon: -52,
    lat: -11,
    featured: true,
    rings: [
      [
        [-70, 2],
        [-60, 5],
        [-51, 4],
        [-49, 0],
        [-42, -3],
        [-35, -6],
        [-35, -10],
        [-39, -15],
        [-41, -22],
        [-48, -26],
        [-53, -33.5],
        [-58, -30],
        [-54.5, -25.5],
        [-58, -22],
        [-58, -17],
        [-65, -12],
        [-73.5, -7.5],
        [-70, -4],
      ],
    ],
  },
  {
    code: 'AR',
    continent: 'southAmerica',
    lon: -64,
    lat: -35,
    featured: true,
    rings: [
      [
        [-66, -22],
        [-62, -22],
        [-58, -25.5],
        [-54, -26],
        [-58, -30],
        [-58, -35],
        [-57, -38],
        [-63, -40],
        [-65, -45],
        [-68, -52],
        [-66, -55],
        [-69, -55],
        [-72, -50],
        [-71.5, -42],
        [-70, -33],
        [-68.5, -27],
      ],
    ],
  },
  {
    code: 'CL',
    continent: 'southAmerica',
    lon: -71,
    lat: -33,
    featured: true,
    rings: [
      [
        [-70.3, -18.3],
        [-68.8, -18.5],
        [-68.5, -27],
        [-70, -33],
        [-71.5, -42],
        [-72, -50],
        [-69, -55],
        [-72, -55],
        [-75, -48],
        [-73.5, -39],
        [-71.8, -30],
        [-70.7, -23],
      ],
    ],
  },
  {
    code: 'PE',
    continent: 'southAmerica',
    lon: -75,
    lat: -10,
    featured: true,
    rings: [
      [
        [-81.3, -4.5],
        [-75.5, -0.5],
        [-70, -4],
        [-73.5, -7.5],
        [-69, -12.5],
        [-69.5, -17.5],
        [-71, -18],
        [-76, -14],
        [-79, -9],
      ],
    ],
  },
  {
    code: 'CO',
    continent: 'southAmerica',
    lon: -73.5,
    lat: 4,
    featured: true,
    rings: [
      [
        [-77.8, 8.6],
        [-75.5, 11],
        [-71.5, 12.2],
        [-73, 9],
        [-70, 7],
        [-67, 2],
        [-70, -4],
        [-75.5, -0.5],
        [-78.8, 1.5],
        [-77.5, 5.5],
      ],
    ],
  },
  {
    code: 'VE',
    continent: 'southAmerica',
    lon: -66,
    lat: 7.5,
    rings: [
      [
        [-71.5, 12.2],
        [-68, 11.5],
        [-62, 10.5],
        [-60, 8.5],
        [-61, 5],
        [-65, 2],
        [-67, 2],
        [-70, 7],
        [-73, 9],
      ],
    ],
  },
  {
    code: 'EC',
    continent: 'southAmerica',
    lon: -78.3,
    lat: -1.5,
    rings: [
      [
        [-80.2, 1.0],
        [-78.8, 1.5],
        [-75.5, -0.5],
        [-77.5, -3.5],
        [-80.4, -4.5],
        [-81, -2.2],
      ],
    ],
  },
  {
    code: 'BO',
    continent: 'southAmerica',
    lon: -64.5,
    lat: -16.8,
    rings: [
      [
        [-69.5, -10],
        [-65, -10.5],
        [-60, -14],
        [-58, -17],
        [-58, -20.5],
        [-62.5, -22.2],
        [-67.5, -22.5],
        [-69.5, -17.5],
        [-69, -12.5],
      ],
    ],
  },
  {
    code: 'PY',
    continent: 'southAmerica',
    lon: -58,
    lat: -23.3,
    rings: [
      [
        [-62.3, -22.2],
        [-58, -20.5],
        [-56.5, -22],
        [-54.5, -25.5],
        [-57.8, -27.2],
        [-60, -24.5],
      ],
    ],
  },
  {
    code: 'UY',
    continent: 'southAmerica',
    lon: -56,
    lat: -32.8,
    rings: [
      [
        [-58, -30.2],
        [-53.4, -33.7],
        [-55, -34.9],
        [-58.4, -34.4],
      ],
    ],
  },
  {
    code: 'GY',
    continent: 'southAmerica',
    lon: -58.9,
    lat: 4.8,
    rings: [
      [
        [-60, 8.5],
        [-57.2, 6.0],
        [-56.5, 2.0],
        [-59.5, 1.5],
        [-61, 5],
      ],
    ],
  },
  {
    code: 'SR',
    continent: 'southAmerica',
    lon: -55.8,
    lat: 4.0,
    rings: [
      [
        [-57.2, 6.0],
        [-54.0, 5.8],
        [-54.2, 2.2],
        [-56.5, 2.0],
      ],
    ],
  },

  // ===================== EUROPE (46) =====================
  {
    code: 'RU',
    continent: 'europe',
    lon: 95,
    lat: 62,
    featured: true,
    rings: [
      [
        [28, 60],
        [31, 69],
        [41, 68],
        [52, 68],
        [68, 73],
        [85, 74],
        [105, 77],
        [128, 73],
        [152, 71],
        [178, 67],
        [176, 61],
        [163, 55],
        [156, 51],
        [141, 54],
        [135, 44],
        [131, 43],
        [124, 53],
        [116, 50],
        [98, 50],
        [87, 49],
        [78, 54],
        [62, 54],
        [50, 51],
        [47, 45],
        [40, 44],
        [38, 47],
        [33, 52],
        [28, 56],
      ],
    ],
  },
  {
    code: 'GB',
    continent: 'europe',
    lon: -2.5,
    lat: 54.2,
    featured: true,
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
    ],
  },
  {
    code: 'IE',
    continent: 'europe',
    lon: -8.2,
    lat: 53.3,
    rings: [
      [
        [-10.2, 54.2],
        [-6.2, 55.2],
        [-6.0, 52.3],
        [-9.8, 51.6],
      ],
    ],
  },
  {
    code: 'IS',
    continent: 'europe',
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
    continent: 'europe',
    lon: 10.5,
    lat: 62.5,
    featured: true,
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
    continent: 'europe',
    lon: 15.8,
    lat: 62.2,
    featured: true,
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
    continent: 'europe',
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
    continent: 'europe',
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
    code: 'FR',
    continent: 'europe',
    lon: 2.4,
    lat: 46.6,
    featured: true,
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
    ],
  },
  {
    code: 'ES',
    continent: 'europe',
    lon: -3.7,
    lat: 40.3,
    featured: true,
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
    continent: 'europe',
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
    code: 'DE',
    continent: 'europe',
    lon: 10.4,
    lat: 51.1,
    featured: true,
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
    continent: 'europe',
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
    continent: 'europe',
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
  { code: 'LU', continent: 'europe', lon: 6.1, lat: 49.8, isSmall: true },
  {
    code: 'CH',
    continent: 'europe',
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
    continent: 'europe',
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
    code: 'IT',
    continent: 'europe',
    lon: 12.6,
    lat: 42.6,
    featured: true,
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
      [
        [12.5, 37.8],
        [15.6, 38.1],
        [15.1, 36.7],
        [12.6, 37.5],
      ],
      [
        [8.3, 41.1],
        [9.7, 40.9],
        [9.5, 39.0],
        [8.4, 39.1],
      ],
    ],
  },
  {
    code: 'PL',
    continent: 'europe',
    lon: 19.3,
    lat: 52.1,
    featured: true,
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
    continent: 'europe',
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
    continent: 'europe',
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
    continent: 'europe',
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
    continent: 'europe',
    lon: 24.9,
    lat: 45.9,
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
    continent: 'europe',
    lon: 25.3,
    lat: 42.7,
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
    code: 'GR',
    continent: 'europe',
    lon: 22.4,
    lat: 39.2,
    featured: true,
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
    ],
  },
  {
    code: 'UA',
    continent: 'europe',
    lon: 31.4,
    lat: 49.0,
    featured: true,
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
    continent: 'europe',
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
    code: 'EE',
    continent: 'europe',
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
    continent: 'europe',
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
    continent: 'europe',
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
  {
    code: 'MD',
    continent: 'europe',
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
    code: 'SI',
    continent: 'europe',
    lon: 14.8,
    lat: 46.1,
    isSmall: true,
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
    continent: 'europe',
    lon: 16.4,
    lat: 45.1,
    isSmall: true,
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
    continent: 'europe',
    lon: 17.7,
    lat: 44.1,
    isSmall: true,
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
    continent: 'europe',
    lon: 20.8,
    lat: 44.1,
    isSmall: true,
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
    continent: 'europe',
    lon: 19.3,
    lat: 42.7,
    isSmall: true,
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
    continent: 'europe',
    lon: 20.0,
    lat: 41.1,
    isSmall: true,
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
    continent: 'europe',
    lon: 21.7,
    lat: 41.6,
    isSmall: true,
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
    continent: 'europe',
    lon: 35.2,
    lat: 39.0,
    featured: true,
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
  { code: 'CY', continent: 'europe', lon: 33.3, lat: 35.1, isSmall: true },
  { code: 'MT', continent: 'europe', lon: 14.4, lat: 35.9, isSmall: true },
  { code: 'AD', continent: 'europe', lon: 1.5, lat: 42.5, isSmall: true },
  { code: 'MC', continent: 'europe', lon: 7.4, lat: 43.7, isSmall: true },
  { code: 'LI', continent: 'europe', lon: 9.5, lat: 47.2, isSmall: true },
  { code: 'SM', continent: 'europe', lon: 12.4, lat: 43.9, isSmall: true },
  { code: 'VA', continent: 'europe', lon: 12.45, lat: 41.9, isSmall: true },

  // ===================== AFRICA (54) =====================
  {
    code: 'MA',
    continent: 'africa',
    lon: -6.5,
    lat: 31.8,
    featured: true,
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
    continent: 'africa',
    lon: 2.6,
    lat: 28.0,
    featured: true,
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
    continent: 'africa',
    lon: 9.5,
    lat: 34.0,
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
    continent: 'africa',
    lon: 17.3,
    lat: 27.0,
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
    continent: 'africa',
    lon: 30.0,
    lat: 26.8,
    featured: true,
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
    code: 'MR',
    continent: 'africa',
    lon: -10.5,
    lat: 20.2,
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
    continent: 'africa',
    lon: -3.5,
    lat: 17.5,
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
    continent: 'africa',
    lon: 9.4,
    lat: 17.4,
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
    code: 'TD',
    continent: 'africa',
    lon: 18.7,
    lat: 15.4,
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
    code: 'SD',
    continent: 'africa',
    lon: 30.2,
    lat: 16.0,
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
  {
    code: 'SS',
    continent: 'africa',
    lon: 30.2,
    lat: 7.2,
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
    continent: 'africa',
    lon: 38.8,
    lat: 15.4,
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
  { code: 'DJ', continent: 'africa', lon: 42.6, lat: 11.6, isSmall: true },
  {
    code: 'ET',
    continent: 'africa',
    lon: 39.6,
    lat: 9.0,
    featured: true,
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
    continent: 'africa',
    lon: 46.2,
    lat: 6.0,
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
    code: 'SN',
    continent: 'africa',
    lon: -14.5,
    lat: 14.5,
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
  { code: 'GM', continent: 'africa', lon: -15.4, lat: 13.4, isSmall: true },
  { code: 'GW', continent: 'africa', lon: -15.1, lat: 11.9, isSmall: true },
  {
    code: 'GN',
    continent: 'africa',
    lon: -10.9,
    lat: 10.4,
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
    continent: 'africa',
    lon: -11.8,
    lat: 8.5,
    isSmall: true,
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
    continent: 'africa',
    lon: -9.4,
    lat: 6.4,
    isSmall: true,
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
    continent: 'africa',
    lon: -5.5,
    lat: 7.6,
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
    continent: 'africa',
    lon: -1.6,
    lat: 12.3,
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
    continent: 'africa',
    lon: -1.2,
    lat: 7.9,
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
    continent: 'africa',
    lon: 1.0,
    lat: 8.5,
    isSmall: true,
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
    continent: 'africa',
    lon: 2.3,
    lat: 9.5,
    isSmall: true,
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
    continent: 'africa',
    lon: 8.0,
    lat: 9.2,
    featured: true,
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
    code: 'CM',
    continent: 'africa',
    lon: 12.7,
    lat: 5.7,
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
    continent: 'africa',
    lon: 20.5,
    lat: 6.6,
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
  { code: 'GQ', continent: 'africa', lon: 10.3, lat: 1.6, isSmall: true },
  {
    code: 'GA',
    continent: 'africa',
    lon: 11.8,
    lat: -0.7,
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
    continent: 'africa',
    lon: 15.2,
    lat: -0.8,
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
    continent: 'africa',
    lon: 23.6,
    lat: -3.0,
    featured: true,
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
    code: 'UG',
    continent: 'africa',
    lon: 32.4,
    lat: 1.3,
    rings: [
      [
        [30.8, 3.6],
        [34.8, 4.1],
        [34.0, -1.0],
        [29.6, -1.3],
      ],
    ],
  },
  { code: 'RW', continent: 'africa', lon: 29.9, lat: -2.0, isSmall: true },
  { code: 'BI', continent: 'africa', lon: 29.9, lat: -3.4, isSmall: true },
  {
    code: 'KE',
    continent: 'africa',
    lon: 37.9,
    lat: 0.4,
    featured: true,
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
    code: 'TZ',
    continent: 'africa',
    lon: 34.8,
    lat: -6.3,
    featured: true,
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
    code: 'AO',
    continent: 'africa',
    lon: 17.5,
    lat: -12.2,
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
    code: 'ZM',
    continent: 'africa',
    lon: 27.8,
    lat: -13.4,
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
    continent: 'africa',
    lon: 34.2,
    lat: -13.5,
    isSmall: true,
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
    continent: 'africa',
    lon: 35.5,
    lat: -18.5,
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
    continent: 'africa',
    lon: 29.8,
    lat: -19.0,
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
    code: 'BW',
    continent: 'africa',
    lon: 24.3,
    lat: -22.3,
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
    code: 'NA',
    continent: 'africa',
    lon: 17.2,
    lat: -22.5,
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
    code: 'ZA',
    continent: 'africa',
    lon: 24.5,
    lat: -29.2,
    featured: true,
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
  { code: 'LS', continent: 'africa', lon: 28.2, lat: -29.6, isSmall: true },
  { code: 'SZ', continent: 'africa', lon: 31.5, lat: -26.5, isSmall: true },
  {
    code: 'MG',
    continent: 'africa',
    lon: 46.7,
    lat: -19.0,
    featured: true,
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
  { code: 'CV', continent: 'africa', lon: -23.6, lat: 15.1, isSmall: true },
  { code: 'ST', continent: 'africa', lon: 6.6, lat: 0.3, isSmall: true },
  { code: 'KM', continent: 'africa', lon: 43.3, lat: -11.7, isSmall: true },
  { code: 'MU', continent: 'africa', lon: 57.5, lat: -20.2, isSmall: true },
  { code: 'SC', continent: 'africa', lon: 55.5, lat: -4.7, isSmall: true },

  // ===================== ASIA (46) =====================
  {
    code: 'KZ',
    continent: 'asia',
    lon: 67.0,
    lat: 48.0,
    featured: true,
    rings: [
      [
        [47.0, 46.5],
        [50.5, 51.0],
        [62.0, 54.0],
        [78.0, 54.0],
        [87.0, 49.0],
        [81.0, 43.0],
        [70.0, 41.2],
        [56.0, 45.0],
        [52.5, 41.5],
        [50.5, 44.5],
      ],
    ],
  },
  {
    code: 'UZ',
    continent: 'asia',
    lon: 63.8,
    lat: 41.5,
    rings: [
      [
        [56.0, 45.0],
        [66.0, 42.5],
        [71.5, 40.8],
        [67.5, 37.3],
        [60.5, 40.5],
        [56.0, 41.5],
      ],
    ],
  },
  {
    code: 'TM',
    continent: 'asia',
    lon: 59.0,
    lat: 39.0,
    rings: [
      [
        [52.8, 41.5],
        [60.5, 40.5],
        [66.5, 37.5],
        [61.3, 35.5],
        [54.0, 37.5],
      ],
    ],
  },
  {
    code: 'KG',
    continent: 'asia',
    lon: 74.5,
    lat: 41.5,
    rings: [
      [
        [70.0, 40.2],
        [75.5, 42.9],
        [80.0, 42.2],
        [74.0, 39.5],
      ],
    ],
  },
  {
    code: 'TJ',
    continent: 'asia',
    lon: 71.2,
    lat: 38.8,
    isSmall: true,
    rings: [
      [
        [67.5, 39.5],
        [74.5, 39.5],
        [74.8, 37.2],
        [68.0, 37.0],
      ],
    ],
  },
  {
    code: 'GE',
    continent: 'asia',
    lon: 43.4,
    lat: 42.2,
    isSmall: true,
    rings: [
      [
        [40.0, 43.4],
        [46.5, 41.9],
        [45.5, 41.1],
        [41.5, 41.5],
      ],
    ],
  },
  {
    code: 'AM',
    continent: 'asia',
    lon: 44.8,
    lat: 40.2,
    isSmall: true,
    rings: [
      [
        [43.5, 41.1],
        [45.8, 41.0],
        [46.5, 39.0],
        [44.5, 39.7],
      ],
    ],
  },
  {
    code: 'AZ',
    continent: 'asia',
    lon: 47.6,
    lat: 40.4,
    isSmall: true,
    rings: [
      [
        [45.8, 41.8],
        [49.8, 40.5],
        [48.8, 38.5],
        [46.5, 39.0],
      ],
    ],
  },
  {
    code: 'SY',
    continent: 'asia',
    lon: 38.6,
    lat: 35.0,
    rings: [
      [
        [35.8, 35.8],
        [42.2, 37.2],
        [41.0, 34.0],
        [38.8, 33.4],
        [35.7, 32.7],
      ],
    ],
  },
  { code: 'LB', continent: 'asia', lon: 35.8, lat: 33.9, isSmall: true },
  { code: 'IL', continent: 'asia', lon: 34.9, lat: 31.4, isSmall: true },
  { code: 'PS', continent: 'asia', lon: 35.25, lat: 31.95, isSmall: true },
  {
    code: 'JO',
    continent: 'asia',
    lon: 36.8,
    lat: 31.2,
    rings: [
      [
        [35.5, 32.7],
        [38.8, 33.4],
        [39.0, 32.0],
        [36.5, 29.2],
        [35.0, 29.5],
      ],
    ],
  },
  {
    code: 'IQ',
    continent: 'asia',
    lon: 43.7,
    lat: 33.2,
    rings: [
      [
        [38.8, 33.4],
        [42.2, 37.2],
        [45.5, 35.5],
        [48.5, 30.0],
        [46.5, 29.1],
        [40.0, 31.5],
      ],
    ],
  },
  {
    code: 'IR',
    continent: 'asia',
    lon: 53.7,
    lat: 32.4,
    featured: true,
    rings: [
      [
        [44.5, 39.7],
        [48.8, 38.5],
        [54.0, 37.5],
        [61.3, 35.5],
        [63.2, 27.0],
        [61.5, 25.1],
        [56.5, 27.0],
        [50.0, 30.0],
        [45.5, 35.5],
      ],
    ],
  },
  {
    code: 'SA',
    continent: 'asia',
    lon: 44.5,
    lat: 24.0,
    featured: true,
    rings: [
      [
        [34.8, 29.5],
        [39.0, 32.0],
        [46.5, 29.1],
        [50.0, 26.5],
        [51.5, 24.2],
        [55.5, 22.0],
        [52.0, 19.0],
        [43.0, 16.5],
        [39.0, 21.5],
      ],
    ],
  },
  { code: 'KW', continent: 'asia', lon: 47.6, lat: 29.3, isSmall: true },
  { code: 'BH', continent: 'asia', lon: 50.55, lat: 26.05, isSmall: true },
  { code: 'QA', continent: 'asia', lon: 51.2, lat: 25.3, isSmall: true },
  {
    code: 'AE',
    continent: 'asia',
    lon: 54.3,
    lat: 24.1,
    isSmall: true,
    rings: [
      [
        [51.6, 24.2],
        [56.3, 25.9],
        [55.8, 22.8],
        [52.5, 23.0],
      ],
    ],
  },
  {
    code: 'OM',
    continent: 'asia',
    lon: 56.5,
    lat: 21.0,
    rings: [
      [
        [55.8, 24.2],
        [59.8, 22.5],
        [57.5, 19.0],
        [53.0, 16.7],
        [52.0, 19.0],
        [55.5, 22.0],
      ],
    ],
  },
  {
    code: 'YE',
    continent: 'asia',
    lon: 47.6,
    lat: 15.6,
    rings: [
      [
        [43.0, 16.5],
        [52.0, 19.0],
        [53.0, 16.7],
        [45.0, 12.7],
        [43.4, 12.7],
      ],
    ],
  },
  {
    code: 'AF',
    continent: 'asia',
    lon: 66.0,
    lat: 33.9,
    rings: [
      [
        [61.3, 35.5],
        [66.5, 37.5],
        [74.5, 37.2],
        [71.0, 34.0],
        [66.5, 29.8],
        [61.0, 29.8],
      ],
    ],
  },
  {
    code: 'PK',
    continent: 'asia',
    lon: 69.3,
    lat: 30.0,
    featured: true,
    rings: [
      [
        [61.5, 25.1],
        [61.0, 29.8],
        [66.5, 29.8],
        [71.0, 34.0],
        [75.0, 36.5],
        [74.5, 31.5],
        [70.8, 27.0],
        [67.5, 24.0],
      ],
    ],
  },
  {
    code: 'IN',
    continent: 'asia',
    lon: 79.0,
    lat: 22.0,
    featured: true,
    rings: [
      [
        [74.5, 35.5],
        [78.5, 34.5],
        [80.2, 30.2],
        [88.2, 27.2],
        [96.5, 28.0],
        [93.0, 22.0],
        [89.0, 22.0],
        [86.5, 20.0],
        [80.2, 13.0],
        [77.5, 8.1],
        [74.0, 15.0],
        [68.5, 23.0],
        [70.8, 27.0],
        [74.5, 31.5],
      ],
    ],
  },
  {
    code: 'NP',
    continent: 'asia',
    lon: 84.1,
    lat: 28.3,
    isSmall: true,
    rings: [
      [
        [80.2, 30.2],
        [88.1, 27.6],
        [87.8, 26.5],
        [80.5, 28.8],
      ],
    ],
  },
  { code: 'BT', continent: 'asia', lon: 90.4, lat: 27.4, isSmall: true },
  {
    code: 'BD',
    continent: 'asia',
    lon: 90.3,
    lat: 23.8,
    rings: [
      [
        [88.3, 26.2],
        [92.3, 25.0],
        [92.3, 21.0],
        [89.0, 22.0],
      ],
    ],
  },
  {
    code: 'LK',
    continent: 'asia',
    lon: 80.7,
    lat: 7.8,
    isSmall: true,
    rings: [
      [
        [80.0, 9.8],
        [81.8, 7.6],
        [80.5, 6.0],
        [79.8, 7.8],
      ],
    ],
  },
  { code: 'MV', continent: 'asia', lon: 73.5, lat: 4.2, isSmall: true },
  {
    code: 'CN',
    continent: 'asia',
    lon: 103.5,
    lat: 35.8,
    featured: true,
    rings: [
      [
        [75.0, 39.5],
        [81.0, 43.0],
        [87.0, 49.0],
        [96.0, 43.5],
        [111.0, 43.5],
        [119.5, 49.5],
        [124.0, 53.0],
        [134.5, 48.0],
        [130.5, 42.5],
        [124.0, 40.0],
        [121.5, 38.8],
        [122.0, 31.2],
        [119.5, 24.5],
        [110.5, 20.2],
        [106.5, 22.0],
        [98.0, 21.5],
        [96.5, 28.0],
        [88.2, 27.5],
        [78.5, 34.5],
      ],
    ],
  },
  {
    code: 'MN',
    continent: 'asia',
    lon: 103.8,
    lat: 46.8,
    rings: [
      [
        [88.0, 49.0],
        [98.0, 50.5],
        [116.0, 50.0],
        [119.5, 47.0],
        [111.0, 43.5],
        [96.0, 43.5],
      ],
    ],
  },
  {
    code: 'KP',
    continent: 'asia',
    lon: 127.0,
    lat: 40.0,
    rings: [
      [
        [124.3, 40.0],
        [130.5, 42.5],
        [128.4, 38.6],
        [125.0, 38.0],
      ],
    ],
  },
  {
    code: 'KR',
    continent: 'asia',
    lon: 127.8,
    lat: 36.4,
    featured: true,
    rings: [
      [
        [125.5, 38.0],
        [128.5, 38.5],
        [129.4, 35.1],
        [126.4, 34.7],
      ],
    ],
  },
  {
    code: 'JP',
    continent: 'asia',
    lon: 138.3,
    lat: 36.2,
    featured: true,
    rings: [
      [
        [140.0, 43.5],
        [145.5, 44.0],
        [144.0, 42.0],
        [140.5, 41.5],
      ],
      [
        [140.5, 41.0],
        [141.8, 38.0],
        [140.2, 35.2],
        [135.5, 33.8],
        [131.0, 34.0],
        [130.2, 31.5],
        [132.0, 34.8],
        [137.0, 37.0],
      ],
    ],
  },
  {
    code: 'MM',
    continent: 'asia',
    lon: 96.5,
    lat: 21.0,
    rings: [
      [
        [92.5, 22.0],
        [97.5, 28.0],
        [100.5, 21.0],
        [98.5, 16.5],
        [98.6, 10.0],
        [97.5, 15.8],
        [94.2, 16.5],
      ],
    ],
  },
  {
    code: 'TH',
    continent: 'asia',
    lon: 101.0,
    lat: 15.5,
    featured: true,
    rings: [
      [
        [98.0, 20.0],
        [104.8, 17.5],
        [105.5, 14.3],
        [102.5, 12.2],
        [100.2, 13.5],
        [101.8, 6.2],
        [98.6, 8.0],
        [98.5, 16.5],
      ],
    ],
  },
  {
    code: 'LA',
    continent: 'asia',
    lon: 103.5,
    lat: 19.2,
    rings: [
      [
        [100.5, 21.0],
        [104.5, 20.5],
        [107.5, 14.5],
        [105.5, 14.3],
        [104.5, 17.5],
        [100.8, 18.0],
      ],
    ],
  },
  {
    code: 'KH',
    continent: 'asia',
    lon: 104.9,
    lat: 12.6,
    rings: [
      [
        [102.5, 14.2],
        [107.4, 14.4],
        [106.2, 10.7],
        [103.0, 10.8],
      ],
    ],
  },
  {
    code: 'VN',
    continent: 'asia',
    lon: 106.5,
    lat: 16.5,
    featured: true,
    rings: [
      [
        [102.5, 22.5],
        [108.0, 21.5],
        [105.8, 19.0],
        [109.3, 13.0],
        [105.0, 8.6],
        [106.2, 10.7],
        [107.5, 14.5],
        [104.5, 20.5],
      ],
    ],
  },
  {
    code: 'MY',
    continent: 'asia',
    lon: 102.2,
    lat: 4.0,
    rings: [
      [
        [100.0, 6.5],
        [102.0, 6.2],
        [104.2, 1.4],
        [101.2, 2.8],
      ],
      [
        [110.0, 1.5],
        [115.0, 4.8],
        [118.8, 6.5],
        [118.5, 4.3],
        [114.5, 2.0],
      ],
    ],
  },
  { code: 'SG', continent: 'asia', lon: 103.85, lat: 1.35, isSmall: true },
  { code: 'BN', continent: 'asia', lon: 114.7, lat: 4.5, isSmall: true },
  {
    code: 'ID',
    continent: 'asia',
    lon: 114.0,
    lat: -2.0,
    featured: true,
    rings: [
      // Sumatra
      [
        [95.3, 5.5],
        [100.0, 3.0],
        [105.8, -5.8],
        [103.5, -5.5],
        [97.5, 1.5],
      ],
      // Java
      [
        [105.5, -6.2],
        [114.4, -7.8],
        [114.0, -8.6],
        [106.0, -7.2],
      ],
      // Kalimantan (Borneo south)
      [
        [109.0, 1.0],
        [114.5, 2.0],
        [118.5, 4.0],
        [117.5, -3.5],
        [110.5, -3.2],
      ],
      // Sulawesi
      [
        [119.0, 0.8],
        [125.0, 1.5],
        [122.5, -5.0],
        [119.3, -5.2],
      ],
      // Papua
      [
        [131.0, -1.0],
        [141.0, -2.6],
        [141.0, -9.0],
        [135.5, -5.0],
      ],
    ],
  },
  { code: 'TL', continent: 'asia', lon: 125.7, lat: -8.8, isSmall: true },
  {
    code: 'PH',
    continent: 'asia',
    lon: 122.0,
    lat: 12.5,
    featured: true,
    rings: [
      [
        [120.0, 18.5],
        [122.5, 18.2],
        [124.0, 13.0],
        [120.2, 13.8],
      ],
      [
        [122.2, 9.0],
        [126.4, 9.6],
        [125.8, 5.8],
        [122.0, 6.8],
      ],
    ],
  },

  // ===================== OCEANIA (14) =====================
  {
    code: 'AU',
    continent: 'oceania',
    lon: 134.0,
    lat: -25.0,
    featured: true,
    rings: [
      [
        [114.0, -22.0],
        [122.0, -17.5],
        [130.5, -12.0],
        [136.5, -12.5],
        [142.5, -11.0],
        [146.5, -19.0],
        [153.5, -28.0],
        [150.0, -37.5],
        [141.0, -38.2],
        [135.0, -34.0],
        [125.0, -33.0],
        [115.0, -34.2],
        [113.5, -26.0],
      ],
      [
        [144.8, -40.8],
        [148.2, -41.0],
        [147.0, -43.5],
        [145.3, -42.8],
      ],
    ],
  },
  {
    code: 'NZ',
    continent: 'oceania',
    lon: 172.5,
    lat: -41.5,
    featured: true,
    rings: [
      [
        [173.0, -34.5],
        [178.4, -37.8],
        [175.3, -41.4],
        [173.8, -39.2],
      ],
      [
        [172.5, -40.8],
        [174.1, -41.5],
        [168.5, -46.5],
        [166.5, -45.8],
      ],
    ],
  },
  {
    code: 'PG',
    continent: 'oceania',
    lon: 145.0,
    lat: -6.3,
    rings: [
      [
        [141.0, -2.6],
        [147.0, -5.5],
        [150.5, -10.3],
        [143.0, -8.8],
        [141.0, -9.0],
      ],
    ],
  },
  { code: 'SB', continent: 'oceania', lon: 160.2, lat: -9.4, isSmall: true },
  { code: 'VU', continent: 'oceania', lon: 167.8, lat: -16.0, isSmall: true },
  { code: 'FJ', continent: 'oceania', lon: 178.0, lat: -17.8, isSmall: true },
  { code: 'PW', continent: 'oceania', lon: 134.5, lat: 7.5, isSmall: true },
  { code: 'FM', continent: 'oceania', lon: 150.5, lat: 6.9, isSmall: true },
  { code: 'MH', continent: 'oceania', lon: 171.2, lat: 7.1, isSmall: true },
  { code: 'NR', continent: 'oceania', lon: 166.9, lat: -0.5, isSmall: true },
  { code: 'KI', continent: 'oceania', lon: 173.0, lat: 1.4, isSmall: true },
  { code: 'TV', continent: 'oceania', lon: 179.2, lat: -8.5, isSmall: true },
  { code: 'TO', continent: 'oceania', lon: -175.2, lat: -21.2, isSmall: true },
  { code: 'WS', continent: 'oceania', lon: -172.1, lat: -13.8, isSmall: true },
];

export const WORLD_MAP_COUNTRIES: readonly WorldMapCountry[] = RAW_COUNTRIES.map((raw) => {
  const [cx, cy] = projectLonLat(raw.lon, raw.lat);
  return {
    code: raw.code,
    continent: raw.continent,
    lon: raw.lon,
    lat: raw.lat,
    cx,
    cy,
    path: raw.rings ? ringsToSvgPath(raw.rings) : '',
    isSmall: Boolean(raw.isSmall || !raw.rings),
    featured: raw.featured,
  };
});

export const WORLD_COUNTRY_MAP: Record<string, WorldMapCountry> = Object.fromEntries(
  WORLD_MAP_COUNTRIES.map((c) => [c.code, c])
);

export const REGION_COUNTS: Record<MapRegion, number> = {
  world: WORLD_MAP_COUNTRIES.length,
  africa: WORLD_MAP_COUNTRIES.filter((c) => c.continent === 'africa').length,
  asia: WORLD_MAP_COUNTRIES.filter((c) => c.continent === 'asia').length,
  europe: WORLD_MAP_COUNTRIES.filter((c) => c.continent === 'europe').length,
  northAmerica: WORLD_MAP_COUNTRIES.filter((c) => c.continent === 'northAmerica').length,
  southAmerica: WORLD_MAP_COUNTRIES.filter((c) => c.continent === 'southAmerica').length,
  oceania: WORLD_MAP_COUNTRIES.filter((c) => c.continent === 'oceania').length,
};

export function getCountriesForRegion(region: MapRegion): WorldMapCountry[] {
  if (region === 'world') return [...WORLD_MAP_COUNTRIES];
  return WORLD_MAP_COUNTRIES.filter((c) => c.continent === region);
}

/**
 * Build a cryptographically fair Fisher-Yates without-replacement question queue.
 * If count <= 0 or count >= pool.length, returns the full shuffled region pool.
 */
export function buildQuizQueue(region: MapRegion, maxCount?: number): WorldMapCountry[] {
  const pool = getCountriesForRegion(region);
  const shuffled = shuffle(pool);
  if (typeof maxCount === 'number' && maxCount > 0 && maxCount < shuffled.length) {
    return shuffled.slice(0, maxCount);
  }
  return shuffled;
}

/**
 * Build 4 multiple-choice options for Identify Highlighted mode (1 correct + 3 distractors
 * preferably from the same continent for authentic difficulty).
 */
export function buildIdentifyOptions(
  target: WorldMapCountry,
  regionPool: readonly WorldMapCountry[]
): WorldMapCountry[] {
  const sameContinent = WORLD_MAP_COUNTRIES.filter(
    (c) => c.continent === target.continent && c.code !== target.code
  );
  const poolOther = regionPool.filter((c) => c.code !== target.code);
  const source = sameContinent.length >= 3 ? sameContinent : poolOther;
  const shuffled = shuffle(source);
  const distractors = shuffled.slice(0, 3);
  const combined = [target, ...distractors];
  // Fisher-Yates shuffle options
  for (let i = combined.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}
