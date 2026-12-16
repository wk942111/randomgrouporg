import { randomInt, shuffle } from '@/utils/random';

export type FlagContinent =
  | 'africa'
  | 'asia'
  | 'europe'
  | 'northAmerica'
  | 'southAmerica'
  | 'oceania';

export type FlagColor = 'red' | 'blue' | 'green' | 'yellow' | 'white' | 'black';

export type FlagPattern = 'tricolor' | 'cross' | 'starCrescent' | 'stripes' | 'emblem';

export type FlagMeaningKey =
  | 'courage'
  | 'peace'
  | 'nature'
  | 'skySea'
  | 'sunWealth'
  | 'heritage'
  | 'unity'
  | 'sovereignty';

export type EmblemKind =
  | 'maple'
  | 'cedar'
  | 'taegeuk'
  | 'chakra'
  | 'david'
  | 'shield'
  | 'eagle'
  | 'crown'
  | 'sunFace'
  | 'trident'
  | 'temple'
  | 'wheel'
  | 'cyprus'
  | 'sword'
  | 'lion'
  | 'bird'
  | 'wreath'
  | 'pentagram'
  | 'guls'
  | 'hat'
  | 'spears';

export type FlagOverlay =
  | {
      type: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: 'star';
      cx: number;
      cy: number;
      r: number;
      fill: string;
      points?: number;
      innerRatio?: number;
      rotation?: number;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: 'starRing';
      cx: number;
      cy: number;
      ringR: number;
      count: number;
      starR: number;
      fill: string;
      startAngle?: number;
      arcSpan?: number;
    }
  | {
      type: 'starGrid';
      x: number;
      y: number;
      w: number;
      h: number;
      rows: number;
      cols: number;
      starR: number;
      fill: string;
      staggered?: boolean;
    }
  | {
      type: 'crescent';
      cx: number;
      cy: number;
      r: number;
      cutDx: number;
      cutDy: number;
      cutR: number;
      fill: string;
    }
  | {
      type: 'diamond';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: 'polygon';
      points: string;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: 'cross';
      cx: number;
      cy: number;
      size: number;
      arm: number;
      fill: string;
    }
  | {
      type: 'rays';
      cx: number;
      cy: number;
      count: number;
      innerR: number;
      outerR: number;
      fill: string;
    }
  | {
      type: 'unionJack';
      x: number;
      y: number;
      w: number;
      h: number;
    }
  | {
      type: 'emblem';
      kind: EmblemKind;
      cx: number;
      cy: number;
      scale?: number;
      color: string;
      color2?: string;
    };

export type FlagBase =
  | { type: 'h'; bands: Array<[string, number?]> }
  | { type: 'v'; bands: Array<[string, number?]> }
  | { type: 'solid'; bg: string }
  | { type: 'quarter'; colors: [string, string, string, string] }
  | {
      type: 'nordic';
      bg: string;
      cross: string;
      fimbriation?: string;
    }
  | {
      type: 'cross';
      bg: string;
      cross: string;
      fimbriation?: string;
    }
  | {
      type: 'saltire';
      bg: string;
      saltire: string;
      fimbriation?: string;
      topBottom?: string;
      leftRight?: string;
    }
  | {
      type: 'diag';
      tl: string;
      br: string;
      reverse?: boolean;
      sash?: string;
      sashWidth?: number;
      border?: string;
      borderWidth?: number;
    }
  | {
      type: 'hoistSplit';
      hoist: string;
      hoistRatio: number;
      bands: Array<[string, number?]>;
    }
  | {
      type: 'serrated';
      hoist: string;
      fly: string;
      teeth: number;
      splitX: number;
      toothDepth: number;
    }
  | {
      type: 'pall';
      top: string;
      bottom: string;
      hoist: string;
      pall: string;
      hoistBorder?: string;
      pallBorder?: string;
    }
  | { type: 'unionJack' }
  | { type: 'seychelles' }
  | { type: 'nepal' };

export interface FlagDesign {
  base: FlagBase;
  hoistTriangle?: {
    color: string;
    tipX?: number;
    border?: string;
    borderWidth?: number;
  };
  canton?: {
    color: string;
    w: number;
    h: number;
    unionJack?: boolean;
  };
  overlays?: FlagOverlay[];
  isSquare?: boolean;
}

export interface WorldFlagRecord {
  code: string;
  name: string;
  capital: string;
  continent: FlagContinent;
  colors: FlagColor[];
  palette: string[];
  pattern: FlagPattern;
  ratio: string;
  meaningKeys: FlagMeaningKey[];
  design: FlagDesign;
}

export interface FlagFilterOptions {
  continent: FlagContinent | 'all';
  color: FlagColor | 'all';
  pattern: FlagPattern | 'all';
}

export interface QuizRound {
  target: WorldFlagRecord;
  options: WorldFlagRecord[];
}

// Standard vexillological colors
const R = '#CE1126';
const R2 = '#D52B1E';
const R3 = '#BF0A30';
const RD = '#8A1538';
const B = '#0038A8';
const B2 = '#0052B4';
const BN = '#00247D';
const BL = '#75AADB';
const BC = '#00ABC9';
const G = '#007A3D';
const G2 = '#009E49';
const GD = '#01411C';
const Y = '#FCD116';
const Y2 = '#FFCE00';
const O = '#FF8200';
const W = '#FFFFFF';
const K = '#111111';

function repeatBands(c1: string, c2: string, count: number): Array<[string, number]> {
  const out: Array<[string, number]> = [];
  for (let i = 0; i < count; i++) {
    out.push([i % 2 === 0 ? c1 : c2, 1]);
  }
  return out;
}

const f = (
  code: string,
  name: string,
  capital: string,
  continent: FlagContinent,
  colors: FlagColor[],
  palette: string[],
  pattern: FlagPattern,
  ratio: string,
  meaningKeys: FlagMeaningKey[],
  design: FlagDesign
): WorldFlagRecord => ({
  code,
  name,
  capital,
  continent,
  colors,
  palette,
  pattern,
  ratio,
  meaningKeys,
  design,
});

/**
 * Complete offline dataset of all 195 sovereign states (193 UN member states +
 * Vatican City and Palestine), grouped cleanly and backed by parametric SVG data.
 */
export const WORLD_FLAGS: readonly WorldFlagRecord[] = [
  // ==================== AFRICA (54) ====================
  f('DZ', 'Algeria', 'Algiers', 'africa', ['green', 'white', 'red'], [G, W, R], 'starCrescent', '2:3', ['nature', 'peace', 'courage'], {
    base: { type: 'v', bands: [[G], [W]] },
    overlays: [
      { type: 'crescent', cx: 150, cy: 100, r: 44, cutDx: 11, cutDy: 0, cutR: 35, fill: R },
      { type: 'star', cx: 168, cy: 100, r: 15, fill: R, rotation: -18 },
    ],
  }),
  f('AO', 'Angola', 'Luanda', 'africa', ['red', 'black', 'yellow'], [R, K, Y], 'emblem', '2:3', ['courage', 'heritage', 'sunWealth'], {
    base: { type: 'h', bands: [[R], [K]] },
    overlays: [
      { type: 'emblem', kind: 'wheel', cx: 150, cy: 100, scale: 1.05, color: Y },
      { type: 'star', cx: 150, cy: 96, r: 12, fill: Y },
    ],
  }),
  f('BJ', 'Benin', 'Porto-Novo', 'africa', ['green', 'yellow', 'red'], [G2, Y, R], 'tricolor', '2:3', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'hoistSplit', hoist: G2, hoistRatio: 0.4, bands: [[Y], [R]] },
  }),
  f('BW', 'Botswana', 'Gaborone', 'africa', ['blue', 'black', 'white'], [BL, K, W], 'stripes', '2:3', ['skySea', 'unity', 'peace'], {
    base: { type: 'h', bands: [[BL, 9], [W, 1], [K, 4], [W, 1], [BL, 9]] },
  }),
  f('BF', 'Burkina Faso', 'Ouagadougou', 'africa', ['red', 'green', 'yellow'], [R2, G2, Y], 'starCrescent', '2:3', ['courage', 'nature', 'sunWealth'], {
    base: { type: 'h', bands: [[R2], [G2]] },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 28, fill: Y }],
  }),
  f('BI', 'Burundi', 'Gitega', 'africa', ['red', 'green', 'white'], [R, G2, W], 'cross', '3:5', ['courage', 'nature', 'peace'], {
    base: { type: 'saltire', bg: W, saltire: W, topBottom: R, leftRight: G2 },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 44, fill: W },
      { type: 'star', cx: 150, cy: 78, r: 10, fill: R, points: 6, stroke: G2, strokeWidth: 1.5 },
      { type: 'star', cx: 132, cy: 112, r: 10, fill: R, points: 6, stroke: G2, strokeWidth: 1.5 },
      { type: 'star', cx: 168, cy: 112, r: 10, fill: R, points: 6, stroke: G2, strokeWidth: 1.5 },
    ],
  }),
  f('CV', 'Cabo Verde', 'Praia', 'africa', ['blue', 'white', 'red', 'yellow'], [B2, W, R, Y], 'starCrescent', '10:17', ['skySea', 'peace', 'unity'], {
    base: { type: 'h', bands: [[B2, 6], [W, 1], [R, 1], [W, 1], [B2, 3]] },
    overlays: [{ type: 'starRing', cx: 112, cy: 125, ringR: 46, count: 10, starR: 6.5, fill: Y }],
  }),
  f('CM', 'Cameroon', 'Yaoundé', 'africa', ['green', 'red', 'yellow'], [G, R, Y], 'tricolor', '2:3', ['nature', 'unity', 'sunWealth'], {
    base: { type: 'v', bands: [[G], [R], [Y]] },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 22, fill: Y }],
  }),
  f('CF', 'Central African Republic', 'Bangui', 'africa', ['blue', 'white', 'green', 'yellow', 'red'], [B, W, G2, Y, R], 'stripes', '2:3', ['unity', 'peace', 'nature'], {
    base: { type: 'h', bands: [[B], [W], [G2], [Y]] },
    overlays: [
      { type: 'rect', x: 125, y: 0, w: 50, h: 200, fill: R },
      { type: 'star', cx: 48, cy: 25, r: 15, fill: Y },
    ],
  }),
  f('TD', 'Chad', 'N’Djamena', 'africa', ['blue', 'yellow', 'red'], [BN, Y, R], 'tricolor', '2:3', ['skySea', 'sunWealth', 'courage'], {
    base: { type: 'v', bands: [[BN], [Y], [R]] },
  }),
  f('KM', 'Comoros', 'Moroni', 'africa', ['yellow', 'white', 'red', 'blue', 'green'], [Y, W, R, B2, G2], 'starCrescent', '3:5', ['unity', 'nature', 'peace'], {
    base: { type: 'h', bands: [[Y], [W], [R], [B2]] },
    hoistTriangle: { color: G2, tipX: 145 },
    overlays: [
      { type: 'crescent', cx: 48, cy: 100, r: 30, cutDx: 10, cutDy: 0, cutR: 26, fill: W },
      { type: 'star', cx: 68, cy: 76, r: 6, fill: W },
      { type: 'star', cx: 68, cy: 92, r: 6, fill: W },
      { type: 'star', cx: 68, cy: 108, r: 6, fill: W },
      { type: 'star', cx: 68, cy: 124, r: 6, fill: W },
    ],
  }),
  f('CG', 'Republic of the Congo', 'Brazzaville', 'africa', ['green', 'yellow', 'red'], [G2, Y, R], 'tricolor', '2:3', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'diag', tl: G2, br: R, reverse: true, sash: Y, sashWidth: 66 },
  }),
  f('CD', 'Democratic Republic of the Congo', 'Kinshasa', 'africa', ['blue', 'yellow', 'red'], [BC, Y, R], 'starCrescent', '3:4', ['peace', 'sunWealth', 'courage'], {
    base: { type: 'diag', tl: BC, br: BC, reverse: true, sash: R, sashWidth: 38, border: Y, borderWidth: 10 },
    overlays: [{ type: 'star', cx: 52, cy: 48, r: 28, fill: Y }],
  }),
  f('CI', 'Côte d’Ivoire', 'Yamoussoukro', 'africa', ['yellow', 'white', 'green'], [O, W, G2], 'tricolor', '2:3', ['sunWealth', 'peace', 'nature'], {
    base: { type: 'v', bands: [[O], [W], [G2]] },
  }),
  f('DJ', 'Djibouti', 'Djibouti', 'africa', ['blue', 'green', 'white', 'red'], [BL, G2, W, R], 'starCrescent', '2:3', ['skySea', 'nature', 'peace'], {
    base: { type: 'h', bands: [[BL], [G2]] },
    hoistTriangle: { color: W, tipX: 138 },
    overlays: [{ type: 'star', cx: 52, cy: 100, r: 22, fill: R }],
  }),
  f('EG', 'Egypt', 'Cairo', 'africa', ['red', 'white', 'black', 'yellow'], [R, W, K, Y], 'tricolor', '2:3', ['courage', 'peace', 'heritage'], {
    base: { type: 'h', bands: [[R], [W], [K]] },
    overlays: [{ type: 'emblem', kind: 'eagle', cx: 150, cy: 100, scale: 0.72, color: '#C09300' }],
  }),
  f('GQ', 'Equatorial Guinea', 'Malabo', 'africa', ['green', 'white', 'red', 'blue'], [G2, W, R, B2], 'emblem', '2:3', ['nature', 'peace', 'skySea'], {
    base: { type: 'h', bands: [[G2], [W], [R]] },
    hoistTriangle: { color: B2, tipX: 82 },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 158, cy: 100, scale: 0.65, color: G2, color2: Y }],
  }),
  f('ER', 'Eritrea', 'Asmara', 'africa', ['green', 'red', 'blue', 'yellow'], [G2, R, B2, Y], 'emblem', '1:2', ['nature', 'courage', 'skySea'], {
    base: { type: 'h', bands: [[G2], [B2]] },
    hoistTriangle: { color: R, tipX: 300 },
    overlays: [{ type: 'emblem', kind: 'wreath', cx: 74, cy: 100, scale: 0.9, color: Y }],
  }),
  f('SZ', 'Eswatini', 'Mbabane', 'africa', ['blue', 'yellow', 'red', 'black', 'white'], [B2, Y, R, K, W], 'emblem', '2:3', ['peace', 'sunWealth', 'heritage'], {
    base: { type: 'h', bands: [[B2, 3], [Y, 1], [R, 8], [Y, 1], [B2, 3]] },
    overlays: [{ type: 'emblem', kind: 'spears', cx: 150, cy: 100, scale: 1.0, color: K, color2: W }],
  }),
  f('ET', 'Ethiopia', 'Addis Ababa', 'africa', ['green', 'yellow', 'red', 'blue'], [G2, Y, R, B2], 'starCrescent', '1:2', ['nature', 'sunWealth', 'unity'], {
    base: { type: 'h', bands: [[G2], [Y], [R]] },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 42, fill: B2 },
      { type: 'emblem', kind: 'pentagram', cx: 150, cy: 100, scale: 0.9, color: Y },
    ],
  }),
  f('GA', 'Gabon', 'Libreville', 'africa', ['green', 'yellow', 'blue'], [G2, Y, B2], 'tricolor', '3:4', ['nature', 'sunWealth', 'skySea'], {
    base: { type: 'h', bands: [[G2], [Y], [B2]] },
  }),
  f('GM', 'Gambia', 'Banjul', 'africa', ['red', 'blue', 'green', 'white'], [R, B, G, W], 'stripes', '2:3', ['sunWealth', 'skySea', 'nature'], {
    base: { type: 'h', bands: [[R, 6], [W, 1], [B, 4], [W, 1], [G, 6]] },
  }),
  f('GH', 'Ghana', 'Accra', 'africa', ['red', 'yellow', 'green', 'black'], [R, Y, G, K], 'tricolor', '2:3', ['courage', 'sunWealth', 'nature'], {
    base: { type: 'h', bands: [[R], [Y], [G]] },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 24, fill: K }],
  }),
  f('GN', 'Guinea', 'Conakry', 'africa', ['red', 'yellow', 'green'], [R, Y, G2], 'tricolor', '2:3', ['courage', 'sunWealth', 'nature'], {
    base: { type: 'v', bands: [[R], [Y], [G2]] },
  }),
  f('GW', 'Guinea-Bissau', 'Bissau', 'africa', ['red', 'yellow', 'green', 'black'], [R, Y, G2, K], 'starCrescent', '1:2', ['courage', 'sunWealth', 'nature'], {
    base: { type: 'hoistSplit', hoist: R, hoistRatio: 0.34, bands: [[Y], [G2]] },
    overlays: [{ type: 'star', cx: 51, cy: 100, r: 24, fill: K }],
  }),
  f('KE', 'Kenya', 'Nairobi', 'africa', ['black', 'red', 'green', 'white'], [K, R, G, W], 'emblem', '2:3', ['heritage', 'courage', 'nature'], {
    base: { type: 'h', bands: [[K, 6], [W, 1], [R, 6], [W, 1], [G, 6]] },
    overlays: [{ type: 'emblem', kind: 'spears', cx: 150, cy: 100, scale: 1.0, color: R, color2: W }],
  }),
  f('LS', 'Lesotho', 'Maseru', 'africa', ['blue', 'white', 'green', 'black'], [B2, W, G2, K], 'tricolor', '2:3', ['skySea', 'peace', 'nature'], {
    base: { type: 'h', bands: [[B2, 3], [W, 4], [G2, 3]] },
    overlays: [{ type: 'emblem', kind: 'hat', cx: 150, cy: 100, scale: 0.9, color: K }],
  }),
  f('LR', 'Liberia', 'Monrovia', 'africa', ['red', 'white', 'blue'], [R3, W, B], 'stripes', '10:19', ['courage', 'peace', 'sovereignty'], {
    base: { type: 'h', bands: repeatBands(R3, W, 11) },
    canton: { color: B, w: 91, h: 91 },
    overlays: [{ type: 'star', cx: 45.5, cy: 45.5, r: 24, fill: W }],
  }),
  f('LY', 'Libya', 'Tripoli', 'africa', ['red', 'black', 'green', 'white'], [R, K, G2, W], 'starCrescent', '1:2', ['courage', 'heritage', 'nature'], {
    base: { type: 'h', bands: [[R, 1], [K, 2], [G2, 1]] },
    overlays: [
      { type: 'crescent', cx: 146, cy: 100, r: 24, cutDx: 6, cutDy: 0, cutR: 20, fill: W },
      { type: 'star', cx: 168, cy: 100, r: 10, fill: W, rotation: -18 },
    ],
  }),
  f('MG', 'Madagascar', 'Antananarivo', 'africa', ['white', 'red', 'green'], [W, R2, G], 'tricolor', '2:3', ['sovereignty', 'courage', 'nature'], {
    base: { type: 'hoistSplit', hoist: W, hoistRatio: 0.34, bands: [[R2], [G]] },
  }),
  f('MW', 'Malawi', 'Lilongwe', 'africa', ['black', 'red', 'green'], [K, R, G], 'tricolor', '2:3', ['heritage', 'courage', 'nature'], {
    base: { type: 'h', bands: [[K], [R], [G]] },
    overlays: [
      { type: 'rays', cx: 150, cy: 66, count: 16, innerR: 22, outerR: 40, fill: R },
      { type: 'circle', cx: 150, cy: 66, r: 24, fill: R },
      { type: 'rect', x: 100, y: 67, w: 100, h: 46, fill: R },
    ],
  }),
  f('ML', 'Mali', 'Bamako', 'africa', ['green', 'yellow', 'red'], [G2, Y, R], 'tricolor', '2:3', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'v', bands: [[G2], [Y], [R]] },
  }),
  f('MR', 'Mauritania', 'Nouakchott', 'africa', ['green', 'yellow', 'red'], [G, Y, R], 'starCrescent', '2:3', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'h', bands: [[R, 2], [G, 6], [R, 2]] },
    overlays: [
      { type: 'crescent', cx: 150, cy: 96, r: 38, cutDx: 0, cutDy: -12, cutR: 35, fill: Y },
      { type: 'star', cx: 150, cy: 86, r: 14, fill: Y },
    ],
  }),
  f('MU', 'Mauritius', 'Port Louis', 'africa', ['red', 'blue', 'yellow', 'green'], [R, B, Y, G2], 'stripes', '2:3', ['courage', 'skySea', 'nature'], {
    base: { type: 'h', bands: [[R], [B], [Y], [G2]] },
  }),
  f('MA', 'Morocco', 'Rabat', 'africa', ['red', 'green'], [R, G], 'starCrescent', '2:3', ['courage', 'nature', 'heritage'], {
    base: { type: 'solid', bg: R },
    overlays: [{ type: 'emblem', kind: 'pentagram', cx: 150, cy: 100, scale: 1.25, color: G }],
  }),
  f('MZ', 'Mozambique', 'Maputo', 'africa', ['green', 'black', 'yellow', 'white', 'red'], [G, K, Y, W, R], 'emblem', '2:3', ['nature', 'heritage', 'sunWealth'], {
    base: { type: 'h', bands: [[G, 6], [W, 1], [K, 6], [W, 1], [Y, 6]] },
    hoistTriangle: { color: R, tipX: 132 },
    overlays: [
      { type: 'star', cx: 46, cy: 100, r: 24, fill: Y },
      { type: 'emblem', kind: 'shield', cx: 46, cy: 100, scale: 0.48, color: K, color2: W },
    ],
  }),
  f('NA', 'Namibia', 'Windhoek', 'africa', ['blue', 'red', 'green', 'white', 'yellow'], [B, R, G, W, Y], 'stripes', '2:3', ['skySea', 'courage', 'nature'], {
    base: { type: 'diag', tl: B, br: G, reverse: true, sash: R, sashWidth: 44, border: W, borderWidth: 10 },
    overlays: [
      { type: 'rays', cx: 56, cy: 48, count: 12, innerR: 15, outerR: 26, fill: Y },
      { type: 'circle', cx: 56, cy: 48, r: 14, fill: Y, stroke: B, strokeWidth: 2 },
    ],
  }),
  f('NE', 'Niger', 'Niamey', 'africa', ['yellow', 'white', 'green'], [O, W, G2], 'tricolor', '6:7', ['sunWealth', 'peace', 'nature'], {
    base: { type: 'h', bands: [[O], [W], [G2]] },
    overlays: [{ type: 'circle', cx: 150, cy: 100, r: 24, fill: O }],
  }),
  f('NG', 'Nigeria', 'Abuja', 'africa', ['green', 'white'], [G, W], 'tricolor', '1:2', ['nature', 'peace'], {
    base: { type: 'v', bands: [[G], [W], [G]] },
  }),
  f('RW', 'Rwanda', 'Kigali', 'africa', ['blue', 'yellow', 'green'], [BC, Y, G2], 'tricolor', '2:3', ['peace', 'sunWealth', 'nature'], {
    base: { type: 'h', bands: [[BC, 2], [Y, 1], [G2, 1]] },
    overlays: [
      { type: 'rays', cx: 246, cy: 44, count: 24, innerR: 12, outerR: 26, fill: Y },
      { type: 'circle', cx: 246, cy: 44, r: 10, fill: Y, stroke: BC, strokeWidth: 2 },
    ],
  }),
  f('ST', 'São Tomé and Príncipe', 'São Tomé', 'africa', ['green', 'yellow', 'red', 'black'], [G2, Y, R, K], 'starCrescent', '1:2', ['nature', 'sunWealth', 'unity'], {
    base: { type: 'h', bands: [[G2, 2], [Y, 3], [G2, 2]] },
    hoistTriangle: { color: R, tipX: 98 },
    overlays: [
      { type: 'star', cx: 152, cy: 100, r: 18, fill: K },
      { type: 'star', cx: 224, cy: 100, r: 18, fill: K },
    ],
  }),
  f('SN', 'Senegal', 'Dakar', 'africa', ['green', 'yellow', 'red'], [G2, Y, R], 'tricolor', '2:3', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'v', bands: [[G2], [Y], [R]] },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 24, fill: G2 }],
  }),
  f('SC', 'Seychelles', 'Victoria', 'africa', ['blue', 'yellow', 'red', 'white', 'green'], [B2, Y, R, W, G], 'stripes', '1:2', ['skySea', 'sunWealth', 'nature'], {
    base: { type: 'seychelles' },
  }),
  f('SL', 'Sierra Leone', 'Freetown', 'africa', ['green', 'white', 'blue'], [G2, W, B2], 'tricolor', '2:3', ['nature', 'peace', 'skySea'], {
    base: { type: 'h', bands: [[G2], [W], [B2]] },
  }),
  f('SO', 'Somalia', 'Mogadishu', 'africa', ['blue', 'white'], [BL, W], 'starCrescent', '2:3', ['skySea', 'unity', 'peace'], {
    base: { type: 'solid', bg: BL },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 42, fill: W }],
  }),
  f('ZA', 'South Africa', 'Pretoria', 'africa', ['red', 'blue', 'green', 'yellow', 'black', 'white'], [R2, B, G, Y, K, W], 'stripes', '2:3', ['unity', 'nature', 'heritage'], {
    base: { type: 'pall', top: R2, bottom: B, hoist: K, pall: G, hoistBorder: Y, pallBorder: W },
  }),
  f('SS', 'South Sudan', 'Juba', 'africa', ['black', 'red', 'green', 'blue', 'yellow', 'white'], [K, R, G, B2, Y, W], 'starCrescent', '1:2', ['heritage', 'courage', 'nature'], {
    base: { type: 'h', bands: [[K, 6], [W, 1], [R, 6], [W, 1], [G, 6]] },
    hoistTriangle: { color: B2, tipX: 132 },
    overlays: [{ type: 'star', cx: 48, cy: 100, r: 24, fill: Y, rotation: -18 }],
  }),
  f('SD', 'Sudan', 'Khartoum', 'africa', ['red', 'white', 'black', 'green'], [R, W, K, G], 'tricolor', '1:2', ['courage', 'peace', 'nature'], {
    base: { type: 'h', bands: [[R], [W], [K]] },
    hoistTriangle: { color: G, tipX: 112 },
  }),
  f('TZ', 'Tanzania', 'Dodoma', 'africa', ['green', 'yellow', 'black', 'blue'], [G2, Y, K, BC], 'stripes', '2:3', ['nature', 'sunWealth', 'skySea'], {
    base: { type: 'diag', tl: G2, br: BC, reverse: true, sash: K, sashWidth: 44, border: Y, borderWidth: 10 },
  }),
  f('TG', 'Togo', 'Lomé', 'africa', ['green', 'yellow', 'red', 'white'], [G, Y, R, W], 'stripes', '1:1.618', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'h', bands: [[G], [Y], [G], [Y], [G]] },
    canton: { color: R, w: 120, h: 120 },
    overlays: [{ type: 'star', cx: 60, cy: 60, r: 34, fill: W }],
  }),
  f('TN', 'Tunisia', 'Tunis', 'africa', ['red', 'white'], [R, W], 'starCrescent', '2:3', ['courage', 'peace', 'heritage'], {
    base: { type: 'solid', bg: R },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 50, fill: W },
      { type: 'crescent', cx: 152, cy: 100, r: 34, cutDx: 8, cutDy: 0, cutR: 28, fill: R },
      { type: 'star', cx: 164, cy: 100, r: 15, fill: R, rotation: -18 },
    ],
  }),
  f('UG', 'Uganda', 'Kampala', 'africa', ['black', 'yellow', 'red', 'white'], [K, Y, R, W], 'stripes', '2:3', ['heritage', 'sunWealth', 'courage'], {
    base: { type: 'h', bands: [[K], [Y], [R], [K], [Y], [R]] },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 32, fill: W },
      { type: 'emblem', kind: 'bird', cx: 150, cy: 100, scale: 0.72, color: K, color2: R },
    ],
  }),
  f('ZM', 'Zambia', 'Lusaka', 'africa', ['green', 'red', 'black', 'yellow'], [G, R, K, O], 'emblem', '2:3', ['nature', 'courage', 'sunWealth'], {
    base: { type: 'solid', bg: G },
    overlays: [
      { type: 'rect', x: 204, y: 74, w: 32, h: 126, fill: R },
      { type: 'rect', x: 236, y: 74, w: 32, h: 126, fill: K },
      { type: 'rect', x: 268, y: 74, w: 32, h: 126, fill: O },
      { type: 'emblem', kind: 'eagle', cx: 252, cy: 42, scale: 0.65, color: O },
    ],
  }),
  f('ZW', 'Zimbabwe', 'Harare', 'africa', ['green', 'yellow', 'red', 'black', 'white'], [G2, Y, R, K, W], 'stripes', '1:2', ['nature', 'sunWealth', 'heritage'], {
    base: { type: 'h', bands: [[G2], [Y], [R], [K], [R], [Y], [G2]] },
    hoistTriangle: { color: W, tipX: 112, border: K, borderWidth: 6 },
    overlays: [
      { type: 'star', cx: 42, cy: 100, r: 24, fill: R },
      { type: 'emblem', kind: 'bird', cx: 42, cy: 100, scale: 0.55, color: Y },
    ],
  }),

  // ==================== ASIA (48) ====================
  f('AF', 'Afghanistan', 'Kabul', 'asia', ['black', 'red', 'green', 'white'], [K, R, G, W], 'tricolor', '2:3', ['heritage', 'courage', 'nature'], {
    base: { type: 'v', bands: [[K], [R], [G]] },
    overlays: [{ type: 'emblem', kind: 'wreath', cx: 150, cy: 100, scale: 0.85, color: W }],
  }),
  f('AM', 'Armenia', 'Yerevan', 'asia', ['red', 'blue', 'yellow'], [R, B, O], 'tricolor', '1:2', ['courage', 'skySea', 'sunWealth'], {
    base: { type: 'h', bands: [[R], [B], [O]] },
  }),
  f('AZ', 'Azerbaijan', 'Baku', 'asia', ['blue', 'red', 'green', 'white'], [BC, R, G2, W], 'starCrescent', '1:2', ['skySea', 'courage', 'nature'], {
    base: { type: 'h', bands: [[BC], [R], [G2]] },
    overlays: [
      { type: 'crescent', cx: 146, cy: 100, r: 24, cutDx: 6, cutDy: 0, cutR: 20, fill: W },
      { type: 'star', cx: 168, cy: 100, r: 12, fill: W, points: 8, innerRatio: 0.45 },
    ],
  }),
  f('BH', 'Bahrain', 'Manama', 'asia', ['white', 'red'], [W, R], 'stripes', '3:5', ['peace', 'heritage'], {
    base: { type: 'serrated', hoist: W, fly: R, teeth: 5, splitX: 78, toothDepth: 34 },
  }),
  f('BD', 'Bangladesh', 'Dhaka', 'asia', ['green', 'red'], [G, R2], 'emblem', '3:5', ['nature', 'courage'], {
    base: { type: 'solid', bg: G },
    overlays: [{ type: 'circle', cx: 135, cy: 100, r: 52, fill: R2 }],
  }),
  f('BT', 'Bhutan', 'Thimphu', 'asia', ['yellow', 'red', 'white'], [Y, O, W], 'emblem', '2:3', ['sovereignty', 'heritage', 'peace'], {
    base: { type: 'diag', tl: Y, br: O, reverse: true },
    overlays: [{ type: 'emblem', kind: 'lion', cx: 150, cy: 100, scale: 1.15, color: W, color2: '#E5E7EB' }],
  }),
  f('BN', 'Brunei', 'Bandar Seri Begawan', 'asia', ['yellow', 'white', 'black', 'red'], [Y, W, K, R], 'emblem', '1:2', ['sovereignty', 'peace', 'heritage'], {
    base: { type: 'diag', tl: Y, br: Y, sash: K, sashWidth: 34, border: W, borderWidth: 16 },
    overlays: [{ type: 'emblem', kind: 'crown', cx: 150, cy: 100, scale: 0.9, color: R }],
  }),
  f('KH', 'Cambodia', 'Phnom Penh', 'asia', ['blue', 'red', 'white'], [B, R, W], 'emblem', '2:3', ['sovereignty', 'courage', 'heritage'], {
    base: { type: 'h', bands: [[B, 1], [R, 2], [B, 1]] },
    overlays: [{ type: 'emblem', kind: 'temple', cx: 150, cy: 102, scale: 1.15, color: W, color2: '#D1D5DB' }],
  }),
  f('CN', 'China', 'Beijing', 'asia', ['red', 'yellow'], [R2, Y], 'starCrescent', '2:3', ['courage', 'unity', 'sunWealth'], {
    base: { type: 'solid', bg: R2 },
    overlays: [
      { type: 'star', cx: 52, cy: 52, r: 26, fill: Y },
      { type: 'star', cx: 96, cy: 24, r: 9, fill: Y, rotation: 22 },
      { type: 'star', cx: 112, cy: 44, r: 9, fill: Y, rotation: 45 },
      { type: 'star', cx: 112, cy: 70, r: 9, fill: Y, rotation: 0 },
      { type: 'star', cx: 96, cy: 90, r: 9, fill: Y, rotation: 22 },
    ],
  }),
  f('CY', 'Cyprus', 'Nicosia', 'asia', ['white', 'yellow', 'green'], [W, '#D57800', G], 'emblem', '2:3', ['peace', 'heritage', 'nature'], {
    base: { type: 'solid', bg: W },
    overlays: [{ type: 'emblem', kind: 'cyprus', cx: 150, cy: 96, scale: 1.15, color: '#D57800', color2: G }],
  }),
  f('GE', 'Georgia', 'Tbilisi', 'asia', ['white', 'red'], [W, R2], 'cross', '2:3', ['peace', 'courage', 'heritage'], {
    base: { type: 'cross', bg: W, cross: R2 },
    overlays: [
      { type: 'cross', cx: 68, cy: 44, size: 32, arm: 10, fill: R2 },
      { type: 'cross', cx: 232, cy: 44, size: 32, arm: 10, fill: R2 },
      { type: 'cross', cx: 68, cy: 156, size: 32, arm: 10, fill: R2 },
      { type: 'cross', cx: 232, cy: 156, size: 32, arm: 10, fill: R2 },
    ],
  }),
  f('IN', 'India', 'New Delhi', 'asia', ['yellow', 'white', 'green', 'blue'], [O, W, G, BN], 'tricolor', '2:3', ['courage', 'peace', 'nature'], {
    base: { type: 'h', bands: [[O], [W], [G]] },
    overlays: [{ type: 'emblem', kind: 'chakra', cx: 150, cy: 100, scale: 0.95, color: BN }],
  }),
  f('ID', 'Indonesia', 'Jakarta', 'asia', ['red', 'white'], [R, W], 'stripes', '2:3', ['courage', 'peace'], {
    base: { type: 'h', bands: [[R], [W]] },
  }),
  f('IR', 'Iran', 'Tehran', 'asia', ['green', 'white', 'red'], [G2, W, R], 'tricolor', '4:7', ['nature', 'peace', 'courage'], {
    base: { type: 'h', bands: [[G2], [W], [R]] },
    overlays: [{ type: 'emblem', kind: 'crown', cx: 150, cy: 100, scale: 0.72, color: R }],
  }),
  f('IQ', 'Iraq', 'Baghdad', 'asia', ['red', 'white', 'black', 'green'], [R, W, K, G], 'tricolor', '2:3', ['courage', 'peace', 'heritage'], {
    base: { type: 'h', bands: [[R], [W], [K]] },
    overlays: [{ type: 'emblem', kind: 'sword', cx: 150, cy: 100, scale: 0.8, color: G }],
  }),
  f('IL', 'Israel', 'Jerusalem', 'asia', ['white', 'blue'], [W, B2], 'starCrescent', '8:11', ['peace', 'heritage', 'skySea'], {
    base: { type: 'h', bands: [[W, 3], [B2, 5], [W, 16], [B2, 5], [W, 3]] },
    overlays: [{ type: 'emblem', kind: 'david', cx: 150, cy: 100, scale: 1.0, color: B2 }],
  }),
  f('JP', 'Japan', 'Tokyo', 'asia', ['white', 'red'], [W, '#BC002D'], 'emblem', '2:3', ['peace', 'sunWealth'], {
    base: { type: 'solid', bg: W },
    overlays: [{ type: 'circle', cx: 150, cy: 100, r: 54, fill: '#BC002D' }],
  }),
  f('JO', 'Jordan', 'Amman', 'asia', ['black', 'white', 'green', 'red'], [K, W, G, R], 'starCrescent', '1:2', ['heritage', 'peace', 'unity'], {
    base: { type: 'h', bands: [[K], [W], [G]] },
    hoistTriangle: { color: R, tipX: 132 },
    overlays: [{ type: 'star', cx: 46, cy: 100, r: 16, fill: W, points: 7, innerRatio: 0.45 }],
  }),
  f('KZ', 'Kazakhstan', 'Astana', 'asia', ['blue', 'yellow'], [BC, Y], 'emblem', '1:2', ['skySea', 'sunWealth', 'sovereignty'], {
    base: { type: 'solid', bg: BC },
    overlays: [
      { type: 'rect', x: 18, y: 14, w: 14, h: 172, fill: Y },
      { type: 'rays', cx: 158, cy: 88, count: 16, innerR: 22, outerR: 38, fill: Y },
      { type: 'circle', cx: 158, cy: 88, r: 20, fill: Y },
      { type: 'emblem', kind: 'eagle', cx: 158, cy: 144, scale: 0.9, color: Y },
    ],
  }),
  f('KW', 'Kuwait', 'Kuwait City', 'asia', ['green', 'white', 'red', 'black'], [G, W, R, K], 'tricolor', '1:2', ['nature', 'peace', 'courage'], {
    base: { type: 'h', bands: [[G], [W], [R]] },
    overlays: [{ type: 'polygon', points: '0,0 76,66 76,134 0,200', fill: K }],
  }),
  f('KG', 'Kyrgyzstan', 'Bishkek', 'asia', ['red', 'yellow'], [R2, Y], 'emblem', '3:5', ['courage', 'sunWealth', 'heritage'], {
    base: { type: 'solid', bg: R2 },
    overlays: [
      { type: 'rays', cx: 150, cy: 100, count: 20, innerR: 34, outerR: 54, fill: Y },
      { type: 'circle', cx: 150, cy: 100, r: 32, fill: Y },
      { type: 'emblem', kind: 'wheel', cx: 150, cy: 100, scale: 0.82, color: R2 },
    ],
  }),
  f('LA', 'Laos', 'Vientiane', 'asia', ['red', 'blue', 'white'], [R, B, W], 'stripes', '2:3', ['courage', 'skySea', 'peace'], {
    base: { type: 'h', bands: [[R, 1], [B, 2], [R, 1]] },
    overlays: [{ type: 'circle', cx: 150, cy: 100, r: 36, fill: W }],
  }),
  f('LB', 'Lebanon', 'Beirut', 'asia', ['red', 'white', 'green'], [R2, W, G2], 'emblem', '2:3', ['courage', 'peace', 'nature'], {
    base: { type: 'h', bands: [[R2, 1], [W, 2], [R2, 1]] },
    overlays: [{ type: 'emblem', kind: 'cedar', cx: 150, cy: 100, scale: 1.05, color: G2 }],
  }),
  f('MY', 'Malaysia', 'Kuala Lumpur', 'asia', ['red', 'white', 'blue', 'yellow'], [R, W, BN, Y], 'starCrescent', '1:2', ['unity', 'courage', 'sovereignty'], {
    base: { type: 'h', bands: repeatBands(R, W, 14) },
    canton: { color: BN, w: 140, h: 114 },
    overlays: [
      { type: 'crescent', cx: 56, cy: 57, r: 34, cutDx: 10, cutDy: 0, cutR: 29, fill: Y },
      { type: 'star', cx: 92, cy: 57, r: 22, fill: Y, points: 14, innerRatio: 0.45 },
    ],
  }),
  f('MV', 'Maldives', 'Malé', 'asia', ['red', 'green', 'white'], [R, G, W], 'starCrescent', '2:3', ['courage', 'nature', 'peace'], {
    base: { type: 'solid', bg: R },
    overlays: [
      { type: 'rect', x: 46, y: 40, w: 208, h: 120, fill: G },
      { type: 'crescent', cx: 156, cy: 100, r: 36, cutDx: 12, cutDy: 0, cutR: 32, fill: W },
    ],
  }),
  f('MN', 'Mongolia', 'Ulaanbaatar', 'asia', ['red', 'blue', 'yellow'], [R, B2, Y], 'tricolor', '1:2', ['courage', 'skySea', 'heritage'], {
    base: { type: 'v', bands: [[R], [B2], [R]] },
    overlays: [{ type: 'emblem', kind: 'crown', cx: 50, cy: 100, scale: 1.0, color: Y }],
  }),
  f('MM', 'Myanmar', 'Naypyidaw', 'asia', ['yellow', 'green', 'red', 'white'], [Y, G2, R2, W], 'tricolor', '2:3', ['unity', 'nature', 'courage'], {
    base: { type: 'h', bands: [[Y], [G2], [R2]] },
    overlays: [{ type: 'star', cx: 150, cy: 102, r: 54, fill: W }],
  }),
  f('NP', 'Nepal', 'Kathmandu', 'asia', ['red', 'blue', 'white'], ['#DC143C', BN, W], 'starCrescent', '1.219:1', ['courage', 'peace', 'heritage'], {
    base: { type: 'nepal' },
  }),
  f('KP', 'North Korea', 'Pyongyang', 'asia', ['blue', 'red', 'white'], [B2, R2, W], 'starCrescent', '1:2', ['peace', 'courage', 'sovereignty'], {
    base: { type: 'h', bands: [[B2, 6], [W, 1], [R2, 22], [W, 1], [B2, 6]] },
    overlays: [
      { type: 'circle', cx: 96, cy: 100, r: 36, fill: W },
      { type: 'star', cx: 96, cy: 100, r: 32, fill: R2 },
    ],
  }),
  f('OM', 'Oman', 'Muscat', 'asia', ['red', 'white', 'green'], [R2, W, G], 'emblem', '1:2', ['heritage', 'peace', 'nature'], {
    base: { type: 'hoistSplit', hoist: R2, hoistRatio: 0.28, bands: [[W], [R2], [G]] },
    overlays: [{ type: 'emblem', kind: 'sword', cx: 42, cy: 40, scale: 0.65, color: W }],
  }),
  f('PK', 'Pakistan', 'Islamabad', 'asia', ['green', 'white'], [GD, W], 'starCrescent', '2:3', ['nature', 'peace', 'heritage'], {
    base: { type: 'v', bands: [[W, 1], [GD, 3]] },
    overlays: [
      { type: 'crescent', cx: 184, cy: 102, r: 44, cutDx: 14, cutDy: -10, cutR: 40, fill: W },
      { type: 'star', cx: 206, cy: 82, r: 16, fill: W, rotation: 16 },
    ],
  }),
  f('PS', 'Palestine', 'Jerusalem / Ramallah', 'asia', ['black', 'white', 'green', 'red'], [K, W, G, R], 'tricolor', '1:2', ['heritage', 'peace', 'nature'], {
    base: { type: 'h', bands: [[K], [W], [G]] },
    hoistTriangle: { color: R, tipX: 112 },
  }),
  f('PH', 'Philippines', 'Manila', 'asia', ['blue', 'red', 'white', 'yellow'], [B, R, W, Y], 'starCrescent', '1:2', ['peace', 'courage', 'unity'], {
    base: { type: 'h', bands: [[B], [R]] },
    hoistTriangle: { color: W, tipX: 132 },
    overlays: [
      { type: 'rays', cx: 50, cy: 100, count: 8, innerR: 15, outerR: 28, fill: Y },
      { type: 'circle', cx: 50, cy: 100, r: 14, fill: Y },
      { type: 'star', cx: 20, cy: 28, r: 9, fill: Y },
      { type: 'star', cx: 20, cy: 172, r: 9, fill: Y },
      { type: 'star', cx: 106, cy: 100, r: 9, fill: Y },
    ],
  }),
  f('QA', 'Qatar', 'Doha', 'asia', ['white', 'red'], [W, RD], 'stripes', '11:28', ['peace', 'heritage'], {
    base: { type: 'serrated', hoist: W, fly: RD, teeth: 9, splitX: 78, toothDepth: 26 },
  }),
  f('SA', 'Saudi Arabia', 'Riyadh', 'asia', ['green', 'white'], [G, W], 'emblem', '2:3', ['nature', 'peace', 'sovereignty'], {
    base: { type: 'solid', bg: G },
    overlays: [{ type: 'emblem', kind: 'sword', cx: 150, cy: 102, scale: 1.25, color: W }],
  }),
  f('SG', 'Singapore', 'Singapore', 'asia', ['red', 'white'], [R2, W], 'starCrescent', '2:3', ['unity', 'peace'], {
    base: { type: 'h', bands: [[R2], [W]] },
    overlays: [
      { type: 'crescent', cx: 64, cy: 50, r: 30, cutDx: 10, cutDy: 0, cutR: 27, fill: W },
      { type: 'starRing', cx: 88, cy: 50, ringR: 18, count: 5, starR: 6, fill: W, startAngle: -90 },
    ],
  }),
  f('KR', 'South Korea', 'Seoul', 'asia', ['white', 'red', 'blue', 'black'], [W, R, B, K], 'emblem', '2:3', ['peace', 'unity', 'heritage'], {
    base: { type: 'solid', bg: W },
    overlays: [{ type: 'emblem', kind: 'taegeuk', cx: 150, cy: 100, scale: 1.0, color: R, color2: B }],
  }),
  f('LK', 'Sri Lanka', 'Sri Jayawardenepura Kotte', 'asia', ['yellow', 'red', 'green'], [Y, RD, G, O], 'emblem', '1:2', ['heritage', 'courage', 'unity'], {
    base: { type: 'solid', bg: Y },
    overlays: [
      { type: 'rect', x: 14, y: 14, w: 34, h: 172, fill: G },
      { type: 'rect', x: 48, y: 14, w: 34, h: 172, fill: O },
      { type: 'rect', x: 96, y: 14, w: 190, h: 172, fill: RD },
      { type: 'emblem', kind: 'lion', cx: 191, cy: 100, scale: 1.0, color: Y },
    ],
  }),
  f('SY', 'Syria', 'Damascus', 'asia', ['green', 'white', 'black', 'red'], [G, W, K, R], 'starCrescent', '2:3', ['nature', 'peace', 'heritage'], {
    base: { type: 'h', bands: [[G], [W], [K]] },
    overlays: [
      { type: 'star', cx: 92, cy: 100, r: 17, fill: R },
      { type: 'star', cx: 150, cy: 100, r: 17, fill: R },
      { type: 'star', cx: 208, cy: 100, r: 17, fill: R },
    ],
  }),
  f('TJ', 'Tajikistan', 'Dushanbe', 'asia', ['red', 'white', 'green', 'yellow'], [R, W, G, Y], 'tricolor', '1:2', ['courage', 'peace', 'nature'], {
    base: { type: 'h', bands: [[R, 2], [W, 3], [G, 2]] },
    overlays: [
      { type: 'emblem', kind: 'crown', cx: 150, cy: 108, scale: 0.65, color: Y },
      { type: 'starRing', cx: 150, cy: 112, ringR: 34, count: 7, starR: 4.5, fill: Y, startAngle: -155, arcSpan: 130 },
    ],
  }),
  f('TH', 'Thailand', 'Bangkok', 'asia', ['red', 'white', 'blue'], [R, W, BN], 'stripes', '2:3', ['courage', 'peace', 'sovereignty'], {
    base: { type: 'h', bands: [[R, 1], [W, 1], [BN, 2], [W, 1], [R, 1]] },
  }),
  f('TL', 'Timor-Leste', 'Dili', 'asia', ['red', 'yellow', 'black', 'white'], [R2, Y, K, W], 'starCrescent', '1:2', ['courage', 'heritage', 'peace'], {
    base: { type: 'solid', bg: R2 },
    hoistTriangle: { color: Y, tipX: 150 },
    overlays: [
      { type: 'polygon', points: '0,0 100,100 0,200', fill: K },
      { type: 'star', cx: 36, cy: 100, r: 24, fill: W, rotation: -35 },
    ],
  }),
  f('TR', 'Turkey', 'Ankara', 'asia', ['red', 'white'], [R2, W], 'starCrescent', '2:3', ['courage', 'sovereignty', 'heritage'], {
    base: { type: 'solid', bg: R2 },
    overlays: [
      { type: 'crescent', cx: 122, cy: 100, r: 44, cutDx: 12, cutDy: 0, cutR: 36, fill: W },
      { type: 'star', cx: 184, cy: 100, r: 22, fill: W, rotation: -18 },
    ],
  }),
  f('TM', 'Turkmenistan', 'Ashgabat', 'asia', ['green', 'red', 'white', 'yellow'], [G2, R, W, Y], 'starCrescent', '2:3', ['nature', 'heritage', 'peace'], {
    base: { type: 'solid', bg: G2 },
    overlays: [
      { type: 'rect', x: 38, y: 0, w: 38, h: 200, fill: R },
      { type: 'emblem', kind: 'guls', cx: 57, cy: 100, scale: 1.0, color: Y, color2: W },
      { type: 'crescent', cx: 130, cy: 54, r: 24, cutDx: -8, cutDy: -6, cutR: 21, fill: W },
      { type: 'star', cx: 92, cy: 40, r: 6, fill: W },
      { type: 'star', cx: 106, cy: 32, r: 6, fill: W },
      { type: 'star', cx: 106, cy: 50, r: 6, fill: W },
      { type: 'star', cx: 92, cy: 62, r: 6, fill: W },
      { type: 'star', cx: 112, cy: 68, r: 6, fill: W },
    ],
  }),
  f('AE', 'United Arab Emirates', 'Abu Dhabi', 'asia', ['red', 'green', 'white', 'black'], [R, G, W, K], 'tricolor', '1:2', ['courage', 'nature', 'peace'], {
    base: { type: 'hoistSplit', hoist: R, hoistRatio: 0.25, bands: [[G], [W], [K]] },
  }),
  f('UZ', 'Uzbekistan', 'Tashkent', 'asia', ['blue', 'white', 'green', 'red'], [BC, W, G2, R], 'starCrescent', '1:2', ['skySea', 'peace', 'nature'], {
    base: { type: 'h', bands: [[BC, 12], [R, 1], [W, 12], [R, 1], [G2, 12]] },
    overlays: [
      { type: 'crescent', cx: 42, cy: 31, r: 18, cutDx: 6, cutDy: 0, cutR: 15, fill: W },
      { type: 'starGrid', x: 66, y: 12, w: 68, h: 38, rows: 3, cols: 4, starR: 4.5, fill: W },
    ],
  }),
  f('VN', 'Vietnam', 'Hanoi', 'asia', ['red', 'yellow'], [R2, Y], 'starCrescent', '2:3', ['courage', 'unity', 'sunWealth'], {
    base: { type: 'solid', bg: R2 },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 52, fill: Y }],
  }),
  f('YE', 'Yemen', 'Sana’a', 'asia', ['red', 'white', 'black'], [R, W, K], 'tricolor', '2:3', ['courage', 'peace', 'heritage'], {
    base: { type: 'h', bands: [[R], [W], [K]] },
  }),

  // ==================== EUROPE (44) ====================
  f('AL', 'Albania', 'Tirana', 'europe', ['red', 'black'], [R2, K], 'emblem', '5:7', ['courage', 'sovereignty', 'heritage'], {
    base: { type: 'solid', bg: R2 },
    overlays: [{ type: 'emblem', kind: 'eagle', cx: 150, cy: 100, scale: 1.2, color: K }],
  }),
  f('AD', 'Andorra', 'Andorra la Vella', 'europe', ['blue', 'yellow', 'red'], [B, Y, R], 'tricolor', '7:10', ['sovereignty', 'heritage', 'unity'], {
    base: { type: 'v', bands: [[B, 32], [Y, 36], [R, 32]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 150, cy: 100, scale: 0.9, color: R, color2: Y }],
  }),
  f('AT', 'Austria', 'Vienna', 'europe', ['red', 'white'], [R2, W], 'tricolor', '2:3', ['courage', 'peace'], {
    base: { type: 'h', bands: [[R2], [W], [R2]] },
  }),
  f('BY', 'Belarus', 'Minsk', 'europe', ['red', 'green', 'white'], [R2, G2, W], 'stripes', '1:2', ['heritage', 'nature', 'peace'], {
    base: { type: 'hoistSplit', hoist: W, hoistRatio: 0.14, bands: [[R2, 2], [G2, 1]] },
    overlays: [{ type: 'emblem', kind: 'guls', cx: 21, cy: 100, scale: 0.95, color: R2, color2: W }],
  }),
  f('BE', 'Belgium', 'Brussels', 'europe', ['black', 'yellow', 'red'], [K, Y2, R2], 'tricolor', '13:15', ['heritage', 'sunWealth', 'courage'], {
    base: { type: 'v', bands: [[K], [Y2], [R2]] },
  }),
  f('BA', 'Bosnia and Herzegovina', 'Sarajevo', 'europe', ['blue', 'yellow', 'white'], [BN, Y, W], 'starCrescent', '1:2', ['unity', 'peace', 'skySea'], {
    base: { type: 'solid', bg: BN },
    overlays: [
      { type: 'polygon', points: '76,0 242,0 242,200', fill: Y },
      { type: 'star', cx: 64, cy: 16, r: 9, fill: W },
      { type: 'star', cx: 88, cy: 46, r: 9, fill: W },
      { type: 'star', cx: 112, cy: 76, r: 9, fill: W },
      { type: 'star', cx: 136, cy: 106, r: 9, fill: W },
      { type: 'star', cx: 160, cy: 136, r: 9, fill: W },
      { type: 'star', cx: 184, cy: 166, r: 9, fill: W },
      { type: 'star', cx: 208, cy: 192, r: 9, fill: W },
    ],
  }),
  f('BG', 'Bulgaria', 'Sofia', 'europe', ['white', 'green', 'red'], [W, G2, R2], 'tricolor', '3:5', ['peace', 'nature', 'courage'], {
    base: { type: 'h', bands: [[W], [G2], [R2]] },
  }),
  f('HR', 'Croatia', 'Zagreb', 'europe', ['red', 'white', 'blue'], [R2, W, B], 'tricolor', '1:2', ['heritage', 'peace', 'sovereignty'], {
    base: { type: 'h', bands: [[R2], [W], [B]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 150, cy: 96, scale: 0.9, color: R2, color2: W }],
  }),
  f('CZ', 'Czechia', 'Prague', 'europe', ['white', 'red', 'blue'], [W, R2, B], 'tricolor', '2:3', ['peace', 'courage', 'heritage'], {
    base: { type: 'h', bands: [[W], [R2]] },
    hoistTriangle: { color: B, tipX: 150 },
  }),
  f('DK', 'Denmark', 'Copenhagen', 'europe', ['red', 'white'], [R, W], 'cross', '28:37', ['heritage', 'peace'], {
    base: { type: 'nordic', bg: R, cross: W },
  }),
  f('EE', 'Estonia', 'Tallinn', 'europe', ['blue', 'black', 'white'], [B2, K, W], 'tricolor', '7:11', ['skySea', 'heritage', 'peace'], {
    base: { type: 'h', bands: [[B2], [K], [W]] },
  }),
  f('FI', 'Finland', 'Helsinki', 'europe', ['white', 'blue'], [W, B], 'cross', '11:18', ['peace', 'skySea'], {
    base: { type: 'nordic', bg: W, cross: B },
  }),
  f('FR', 'France', 'Paris', 'europe', ['blue', 'white', 'red'], [BN, W, R2], 'tricolor', '2:3', ['unity', 'peace', 'courage'], {
    base: { type: 'v', bands: [[BN], [W], [R2]] },
  }),
  f('DE', 'Germany', 'Berlin', 'europe', ['black', 'red', 'yellow'], [K, R2, Y2], 'tricolor', '3:5', ['unity', 'sovereignty', 'heritage'], {
    base: { type: 'h', bands: [[K], [R2], [Y2]] },
  }),
  f('GR', 'Greece', 'Athens', 'europe', ['blue', 'white'], [B2, W], 'cross', '2:3', ['skySea', 'peace', 'sovereignty'], {
    base: { type: 'h', bands: repeatBands(B2, W, 9) },
    canton: { color: B2, w: 111, h: 111 },
    overlays: [
      { type: 'rect', x: 44, y: 0, w: 23, h: 111, fill: W },
      { type: 'rect', x: 0, y: 44, w: 111, h: 23, fill: W },
    ],
  }),
  f('HU', 'Hungary', 'Budapest', 'europe', ['red', 'white', 'green'], [R, W, G], 'tricolor', '1:2', ['courage', 'peace', 'nature'], {
    base: { type: 'h', bands: [[R], [W], [G]] },
  }),
  f('IS', 'Iceland', 'Reykjavík', 'europe', ['blue', 'white', 'red'], [B2, W, R2], 'cross', '18:25', ['skySea', 'peace', 'courage'], {
    base: { type: 'nordic', bg: B2, cross: R2, fimbriation: W },
  }),
  f('IE', 'Ireland', 'Dublin', 'europe', ['green', 'white', 'yellow'], [G2, W, O], 'tricolor', '1:2', ['nature', 'peace', 'heritage'], {
    base: { type: 'v', bands: [[G2], [W], [O]] },
  }),
  f('IT', 'Italy', 'Rome', 'europe', ['green', 'white', 'red'], [G2, W, R2], 'tricolor', '2:3', ['nature', 'peace', 'courage'], {
    base: { type: 'v', bands: [[G2], [W], [R2]] },
  }),
  f('LV', 'Latvia', 'Riga', 'europe', ['red', 'white'], [RD, W], 'stripes', '1:2', ['heritage', 'peace'], {
    base: { type: 'h', bands: [[RD, 2], [W, 1], [RD, 2]] },
  }),
  f('LI', 'Liechtenstein', 'Vaduz', 'europe', ['blue', 'red', 'yellow'], [B, R, Y], 'emblem', '3:5', ['skySea', 'sovereignty', 'heritage'], {
    base: { type: 'h', bands: [[B], [R]] },
    overlays: [{ type: 'emblem', kind: 'crown', cx: 60, cy: 52, scale: 0.72, color: Y }],
  }),
  f('LT', 'Lithuania', 'Vilnius', 'europe', ['yellow', 'green', 'red'], [Y, G, R], 'tricolor', '3:5', ['sunWealth', 'nature', 'courage'], {
    base: { type: 'h', bands: [[Y], [G], [R]] },
  }),
  f('LU', 'Luxembourg', 'Luxembourg', 'europe', ['red', 'white', 'blue'], [R2, W, BC], 'tricolor', '3:5', ['courage', 'peace', 'skySea'], {
    base: { type: 'h', bands: [[R2], [W], [BC]] },
  }),
  f('MT', 'Malta', 'Valletta', 'europe', ['white', 'red'], [W, R2], 'cross', '2:3', ['peace', 'courage', 'heritage'], {
    base: { type: 'v', bands: [[W], [R2]] },
    overlays: [{ type: 'cross', cx: 40, cy: 36, size: 30, arm: 10, fill: '#9CA3AF' }],
  }),
  f('MD', 'Moldova', 'Chișinău', 'europe', ['blue', 'yellow', 'red'], [B2, Y, R], 'tricolor', '1:2', ['skySea', 'sunWealth', 'heritage'], {
    base: { type: 'v', bands: [[B2], [Y], [R]] },
    overlays: [{ type: 'emblem', kind: 'eagle', cx: 150, cy: 100, scale: 0.8, color: '#854D0E' }],
  }),
  f('MC', 'Monaco', 'Monaco', 'europe', ['red', 'white'], [R, W], 'stripes', '4:5', ['heritage', 'peace'], {
    base: { type: 'h', bands: [[R], [W]] },
  }),
  f('ME', 'Montenegro', 'Podgorica', 'europe', ['red', 'yellow'], [R, Y], 'emblem', '1:2', ['courage', 'sovereignty', 'heritage'], {
    base: { type: 'solid', bg: Y },
    overlays: [
      { type: 'rect', x: 12, y: 12, w: 276, h: 176, fill: R },
      { type: 'emblem', kind: 'eagle', cx: 150, cy: 100, scale: 1.05, color: Y },
    ],
  }),
  f('NL', 'Netherlands', 'Amsterdam', 'europe', ['red', 'white', 'blue'], [R, W, B], 'tricolor', '2:3', ['courage', 'peace', 'skySea'], {
    base: { type: 'h', bands: [[R], [W], [B]] },
  }),
  f('MK', 'North Macedonia', 'Skopje', 'europe', ['red', 'yellow'], [R2, Y], 'emblem', '1:2', ['courage', 'sunWealth', 'sovereignty'], {
    base: { type: 'solid', bg: R2 },
    overlays: [
      { type: 'rays', cx: 150, cy: 100, count: 8, innerR: 26, outerR: 185, fill: Y },
      { type: 'circle', cx: 150, cy: 100, r: 30, fill: Y, stroke: R2, strokeWidth: 7 },
    ],
  }),
  f('NO', 'Norway', 'Oslo', 'europe', ['red', 'white', 'blue'], [R, W, BN], 'cross', '8:11', ['courage', 'peace', 'skySea'], {
    base: { type: 'nordic', bg: R, cross: BN, fimbriation: W },
  }),
  f('PL', 'Poland', 'Warsaw', 'europe', ['white', 'red'], [W, R2], 'stripes', '5:8', ['peace', 'courage'], {
    base: { type: 'h', bands: [[W], [R2]] },
  }),
  f('PT', 'Portugal', 'Lisbon', 'europe', ['green', 'red', 'yellow'], [G, R2, Y], 'emblem', '2:3', ['nature', 'courage', 'heritage'], {
    base: { type: 'v', bands: [[G, 2], [R2, 3]] },
    overlays: [
      { type: 'circle', cx: 120, cy: 100, r: 34, fill: Y },
      { type: 'emblem', kind: 'shield', cx: 120, cy: 100, scale: 0.72, color: R2, color2: W },
    ],
  }),
  f('RO', 'Romania', 'Bucharest', 'europe', ['blue', 'yellow', 'red'], [B, Y, R], 'tricolor', '2:3', ['skySea', 'sunWealth', 'courage'], {
    base: { type: 'v', bands: [[B], [Y], [R]] },
  }),
  f('RU', 'Russia', 'Moscow', 'europe', ['white', 'blue', 'red'], [W, B2, R2], 'tricolor', '2:3', ['peace', 'skySea', 'courage'], {
    base: { type: 'h', bands: [[W], [B2], [R2]] },
  }),
  f('SM', 'San Marino', 'San Marino', 'europe', ['white', 'blue'], [W, BL], 'emblem', '3:4', ['peace', 'sovereignty', 'heritage'], {
    base: { type: 'h', bands: [[W], [BL]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 150, cy: 100, scale: 0.85, color: G, color2: Y }],
  }),
  f('RS', 'Serbia', 'Belgrade', 'europe', ['red', 'blue', 'white'], [R, B, W], 'tricolor', '2:3', ['courage', 'skySea', 'heritage'], {
    base: { type: 'h', bands: [[R], [B], [W]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 108, cy: 100, scale: 0.9, color: R, color2: W }],
  }),
  f('SK', 'Slovakia', 'Bratislava', 'europe', ['white', 'blue', 'red'], [W, B2, R2], 'tricolor', '2:3', ['peace', 'skySea', 'heritage'], {
    base: { type: 'h', bands: [[W], [B2], [R2]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 104, cy: 100, scale: 0.85, color: R2, color2: W }],
  }),
  f('SI', 'Slovenia', 'Ljubljana', 'europe', ['white', 'blue', 'red'], [W, B2, R2], 'tricolor', '1:2', ['peace', 'skySea', 'heritage'], {
    base: { type: 'h', bands: [[W], [B2], [R2]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 80, cy: 66, scale: 0.62, color: B2, color2: W }],
  }),
  f('ES', 'Spain', 'Madrid', 'europe', ['red', 'yellow'], [R, Y], 'emblem', '2:3', ['courage', 'sunWealth', 'heritage'], {
    base: { type: 'h', bands: [[R, 1], [Y, 2], [R, 1]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 105, cy: 100, scale: 0.9, color: R, color2: Y }],
  }),
  f('SE', 'Sweden', 'Stockholm', 'europe', ['blue', 'yellow'], [B2, Y2], 'cross', '5:8', ['skySea', 'sunWealth'], {
    base: { type: 'nordic', bg: B2, cross: Y2 },
  }),
  f('CH', 'Switzerland', 'Bern', 'europe', ['red', 'white'], [R2, W], 'cross', '1:1', ['courage', 'peace'], {
    base: { type: 'solid', bg: R2 },
    overlays: [{ type: 'cross', cx: 100, cy: 100, size: 120, arm: 38, fill: W }],
    isSquare: true,
  }),
  f('UA', 'Ukraine', 'Kyiv', 'europe', ['blue', 'yellow'], [B2, Y2], 'stripes', '2:3', ['skySea', 'sunWealth'], {
    base: { type: 'h', bands: [[B2], [Y2]] },
  }),
  f('GB', 'United Kingdom', 'London', 'europe', ['blue', 'white', 'red'], [BN, W, R], 'cross', '1:2', ['unity', 'heritage', 'sovereignty'], {
    base: { type: 'unionJack' },
  }),
  f('VA', 'Vatican City', 'Vatican City', 'europe', ['yellow', 'white'], [Y2, W], 'emblem', '1:1', ['sovereignty', 'peace', 'heritage'], {
    base: { type: 'v', bands: [[Y2], [W]] },
    overlays: [{ type: 'emblem', kind: 'crown', cx: 150, cy: 100, scale: 0.95, color: Y2, color2: '#9CA3AF' }],
    isSquare: true,
  }),

  // ==================== NORTH AMERICA (23) ====================
  f('AG', 'Antigua and Barbuda', 'St. John’s', 'northAmerica', ['red', 'black', 'blue', 'white', 'yellow'], [R, K, B2, W, Y], 'emblem', '2:3', ['courage', 'skySea', 'sunWealth'], {
    base: { type: 'h', bands: [[K, 4], [B2, 3], [W, 3]] },
    overlays: [
      { type: 'rays', cx: 150, cy: 80, count: 14, innerR: 18, outerR: 46, fill: Y },
      { type: 'circle', cx: 150, cy: 80, r: 22, fill: Y },
      { type: 'rect', x: 70, y: 80, w: 160, h: 60, fill: B2 },
      { type: 'rect', x: 70, y: 140, w: 160, h: 60, fill: W },
      { type: 'polygon', points: '0,0 150,200 0,200', fill: R },
      { type: 'polygon', points: '300,0 150,200 300,200', fill: R },
    ],
  }),
  f('BS', 'Bahamas', 'Nassau', 'northAmerica', ['blue', 'yellow', 'black'], [BC, Y, K], 'tricolor', '1:2', ['skySea', 'sunWealth', 'unity'], {
    base: { type: 'h', bands: [[BC], [Y], [BC]] },
    hoistTriangle: { color: K, tipX: 128 },
  }),
  f('BB', 'Barbados', 'Bridgetown', 'northAmerica', ['blue', 'yellow', 'black'], [BN, Y, K], 'tricolor', '2:3', ['skySea', 'sunWealth', 'sovereignty'], {
    base: { type: 'v', bands: [[BN], [Y], [BN]] },
    overlays: [{ type: 'emblem', kind: 'trident', cx: 150, cy: 100, scale: 1.0, color: K }],
  }),
  f('BZ', 'Belize', 'Belmopan', 'northAmerica', ['blue', 'red', 'white'], [B, R, W], 'emblem', '3:5', ['unity', 'heritage', 'nature'], {
    base: { type: 'h', bands: [[R, 1], [B, 8], [R, 1]] },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 52, fill: W },
      { type: 'emblem', kind: 'wreath', cx: 150, cy: 100, scale: 0.95, color: G2 },
      { type: 'emblem', kind: 'shield', cx: 150, cy: 100, scale: 0.52, color: B2, color2: Y },
    ],
  }),
  f('CA', 'Canada', 'Ottawa', 'northAmerica', ['red', 'white'], [R2, W], 'emblem', '1:2', ['peace', 'nature', 'heritage'], {
    base: { type: 'v', bands: [[R2, 1], [W, 2], [R2, 1]] },
    overlays: [{ type: 'emblem', kind: 'maple', cx: 150, cy: 102, scale: 1.15, color: R2 }],
  }),
  f('CR', 'Costa Rica', 'San José', 'northAmerica', ['blue', 'white', 'red'], [B, W, R], 'stripes', '3:5', ['skySea', 'peace', 'courage'], {
    base: { type: 'h', bands: [[B, 1], [W, 1], [R, 2], [W, 1], [B, 1]] },
  }),
  f('CU', 'Cuba', 'Havana', 'northAmerica', ['blue', 'white', 'red'], [B2, W, R], 'stripes', '1:2', ['skySea', 'peace', 'sovereignty'], {
    base: { type: 'h', bands: [[B2], [W], [B2], [W], [B2]] },
    hoistTriangle: { color: R, tipX: 138 },
    overlays: [{ type: 'star', cx: 48, cy: 100, r: 24, fill: W }],
  }),
  f('DM', 'Dominica', 'Roseau', 'northAmerica', ['green', 'yellow', 'black', 'white', 'red'], [G, Y, K, W, R], 'cross', '1:2', ['nature', 'sunWealth', 'unity'], {
    base: { type: 'cross', bg: G, cross: K, fimbriation: Y },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 44, fill: R },
      { type: 'starRing', cx: 150, cy: 100, ringR: 34, count: 10, starR: 4.5, fill: G2 },
      { type: 'emblem', kind: 'bird', cx: 150, cy: 100, scale: 0.65, color: '#7C3AED', color2: G2 },
    ],
  }),
  f('DO', 'Dominican Republic', 'Santo Domingo', 'northAmerica', ['blue', 'red', 'white'], [B, R, W], 'cross', '2:3', ['sovereignty', 'courage', 'peace'], {
    base: { type: 'quarter', colors: [B, R, R, B] },
    overlays: [
      { type: 'rect', x: 130, y: 0, w: 40, h: 200, fill: W },
      { type: 'rect', x: 0, y: 80, w: 300, h: 40, fill: W },
      { type: 'emblem', kind: 'shield', cx: 150, cy: 100, scale: 0.55, color: B, color2: R },
    ],
  }),
  f('SV', 'El Salvador', 'San Salvador', 'northAmerica', ['blue', 'white'], [B2, W], 'tricolor', '189:335', ['skySea', 'peace'], {
    base: { type: 'h', bands: [[B2], [W], [B2]] },
    overlays: [{ type: 'emblem', kind: 'wreath', cx: 150, cy: 100, scale: 0.65, color: Y }],
  }),
  f('GD', 'Grenada', 'St. George’s', 'northAmerica', ['red', 'yellow', 'green'], [R, Y, G], 'starCrescent', '3:5', ['courage', 'sunWealth', 'nature'], {
    base: { type: 'solid', bg: R },
    overlays: [
      { type: 'polygon', points: '24,20 276,20 150,100', fill: Y },
      { type: 'polygon', points: '24,180 276,180 150,100', fill: Y },
      { type: 'polygon', points: '24,20 24,180 150,100', fill: G },
      { type: 'polygon', points: '276,20 276,180 150,100', fill: G },
      { type: 'circle', cx: 150, cy: 100, r: 24, fill: R },
      { type: 'star', cx: 150, cy: 100, r: 18, fill: Y },
      { type: 'star', cx: 74, cy: 10, r: 6.5, fill: Y },
      { type: 'star', cx: 150, cy: 10, r: 6.5, fill: Y },
      { type: 'star', cx: 226, cy: 10, r: 6.5, fill: Y },
      { type: 'star', cx: 74, cy: 190, r: 6.5, fill: Y },
      { type: 'star', cx: 150, cy: 190, r: 6.5, fill: Y },
      { type: 'star', cx: 226, cy: 190, r: 6.5, fill: Y },
    ],
  }),
  f('GT', 'Guatemala', 'Guatemala City', 'northAmerica', ['blue', 'white'], [BL, W], 'tricolor', '5:8', ['skySea', 'peace', 'heritage'], {
    base: { type: 'v', bands: [[BL], [W], [BL]] },
    overlays: [{ type: 'emblem', kind: 'wreath', cx: 150, cy: 100, scale: 0.72, color: G2 }],
  }),
  f('HT', 'Haiti', 'Port-au-Prince', 'northAmerica', ['blue', 'red', 'white'], [B, R, W], 'emblem', '3:5', ['unity', 'courage', 'sovereignty'], {
    base: { type: 'h', bands: [[B], [R]] },
    overlays: [
      { type: 'rect', x: 118, y: 74, w: 64, h: 52, fill: W },
      { type: 'emblem', kind: 'shield', cx: 150, cy: 100, scale: 0.62, color: G2, color2: Y },
    ],
  }),
  f('HN', 'Honduras', 'Tegucigalpa', 'northAmerica', ['blue', 'white'], [BC, W], 'starCrescent', '1:2', ['skySea', 'peace', 'unity'], {
    base: { type: 'h', bands: [[BC], [W], [BC]] },
    overlays: [
      { type: 'star', cx: 150, cy: 100, r: 10, fill: BC },
      { type: 'star', cx: 112, cy: 84, r: 10, fill: BC },
      { type: 'star', cx: 188, cy: 84, r: 10, fill: BC },
      { type: 'star', cx: 112, cy: 116, r: 10, fill: BC },
      { type: 'star', cx: 188, cy: 116, r: 10, fill: BC },
    ],
  }),
  f('JM', 'Jamaica', 'Kingston', 'northAmerica', ['green', 'yellow', 'black'], [G2, Y, K], 'cross', '1:2', ['nature', 'sunWealth', 'heritage'], {
    base: { type: 'saltire', bg: G2, saltire: Y, topBottom: G2, leftRight: K },
  }),
  f('MX', 'Mexico', 'Mexico City', 'northAmerica', ['green', 'white', 'red'], [G, W, R], 'tricolor', '4:7', ['nature', 'peace', 'heritage'], {
    base: { type: 'v', bands: [[G], [W], [R]] },
    overlays: [{ type: 'emblem', kind: 'eagle', cx: 150, cy: 100, scale: 0.78, color: '#78350F' }],
  }),
  f('NI', 'Nicaragua', 'Managua', 'northAmerica', ['blue', 'white'], [B2, W], 'tricolor', '3:5', ['skySea', 'peace'], {
    base: { type: 'h', bands: [[B2], [W], [B2]] },
    overlays: [{ type: 'polygon', points: '150,74 176,120 124,120', fill: Y, stroke: B2, strokeWidth: 2 }],
  }),
  f('PA', 'Panama', 'Panama City', 'northAmerica', ['white', 'red', 'blue'], [W, R, B2], 'starCrescent', '2:3', ['peace', 'courage', 'unity'], {
    base: { type: 'quarter', colors: [W, R, B2, W] },
    overlays: [
      { type: 'star', cx: 75, cy: 50, r: 24, fill: B2 },
      { type: 'star', cx: 225, cy: 150, r: 24, fill: R },
    ],
  }),
  f('KN', 'Saint Kitts and Nevis', 'Basseterre', 'northAmerica', ['green', 'red', 'black', 'yellow', 'white'], [G2, R, K, Y, W], 'starCrescent', '2:3', ['nature', 'courage', 'unity'], {
    base: { type: 'diag', tl: G2, br: R, reverse: true, sash: K, sashWidth: 46, border: Y, borderWidth: 10 },
    overlays: [
      { type: 'star', cx: 104, cy: 130, r: 18, fill: W },
      { type: 'star', cx: 196, cy: 70, r: 18, fill: W },
    ],
  }),
  f('LC', 'Saint Lucia', 'Castries', 'northAmerica', ['blue', 'yellow', 'black', 'white'], [BL, Y, K, W], 'emblem', '1:2', ['skySea', 'sunWealth', 'heritage'], {
    base: { type: 'solid', bg: BL },
    overlays: [
      { type: 'polygon', points: '150,24 224,176 76,176', fill: W },
      { type: 'polygon', points: '150,42 214,176 86,176', fill: K },
      { type: 'polygon', points: '150,104 224,176 76,176', fill: Y },
    ],
  }),
  f('VC', 'Saint Vincent and the Grenadines', 'Kingstown', 'northAmerica', ['blue', 'yellow', 'green'], [B2, Y, G2], 'tricolor', '2:3', ['skySea', 'sunWealth', 'nature'], {
    base: { type: 'v', bands: [[B2, 1], [Y, 2], [G2, 1]] },
    overlays: [
      { type: 'diamond', cx: 128, cy: 92, rx: 14, ry: 24, fill: G2 },
      { type: 'diamond', cx: 172, cy: 92, rx: 14, ry: 24, fill: G2 },
      { type: 'diamond', cx: 150, cy: 126, rx: 14, ry: 24, fill: G2 },
    ],
  }),
  f('TT', 'Trinidad and Tobago', 'Port of Spain', 'northAmerica', ['red', 'black', 'white'], [R, K, W], 'stripes', '3:5', ['courage', 'unity', 'peace'], {
    base: { type: 'diag', tl: R, br: R, sash: K, sashWidth: 44, border: W, borderWidth: 9 },
  }),
  f('US', 'United States', 'Washington, D.C.', 'northAmerica', ['red', 'white', 'blue'], [R3, W, BN], 'stripes', '10:19', ['courage', 'peace', 'unity'], {
    base: { type: 'h', bands: repeatBands(R3, W, 13) },
    canton: { color: BN, w: 124, h: 108 },
    overlays: [{ type: 'starGrid', x: 8, y: 8, w: 108, h: 92, rows: 5, cols: 6, starR: 4.5, fill: W, staggered: true }],
  }),

  // ==================== SOUTH AMERICA (12) ====================
  f('AR', 'Argentina', 'Buenos Aires', 'southAmerica', ['blue', 'white', 'yellow'], [BL, W, Y], 'tricolor', '5:8', ['skySea', 'peace', 'sunWealth'], {
    base: { type: 'h', bands: [[BL], [W], [BL]] },
    overlays: [
      { type: 'rays', cx: 150, cy: 100, count: 16, innerR: 13, outerR: 25, fill: Y },
      { type: 'circle', cx: 150, cy: 100, r: 12, fill: Y, stroke: '#B45309', strokeWidth: 1.5 },
    ],
  }),
  f('BO', 'Bolivia', 'Sucre / La Paz', 'southAmerica', ['red', 'yellow', 'green'], [R2, Y, G], 'tricolor', '15:22', ['courage', 'sunWealth', 'nature'], {
    base: { type: 'h', bands: [[R2], [Y], [G]] },
  }),
  f('BR', 'Brazil', 'Brasília', 'southAmerica', ['green', 'yellow', 'blue', 'white'], [G2, Y, BN, W], 'emblem', '7:10', ['nature', 'sunWealth', 'skySea'], {
    base: { type: 'solid', bg: G2 },
    overlays: [
      { type: 'diamond', cx: 150, cy: 100, rx: 112, ry: 74, fill: Y },
      { type: 'circle', cx: 150, cy: 100, r: 44, fill: BN },
      { type: 'polygon', points: '108,88 193,106 191,116 106,98', fill: W },
      { type: 'star', cx: 156, cy: 84, r: 4, fill: W },
      { type: 'star', cx: 132, cy: 112, r: 4, fill: W },
      { type: 'star', cx: 150, cy: 120, r: 4, fill: W },
      { type: 'star', cx: 168, cy: 116, r: 4, fill: W },
    ],
  }),
  f('CL', 'Chile', 'Santiago', 'southAmerica', ['white', 'red', 'blue'], [W, R2, B], 'starCrescent', '2:3', ['peace', 'courage', 'skySea'], {
    base: { type: 'h', bands: [[W], [R2]] },
    canton: { color: B, w: 100, h: 100 },
    overlays: [{ type: 'star', cx: 50, cy: 50, r: 24, fill: W }],
  }),
  f('CO', 'Colombia', 'Bogotá', 'southAmerica', ['yellow', 'blue', 'red'], [Y, B, R], 'tricolor', '2:3', ['sunWealth', 'skySea', 'courage'], {
    base: { type: 'h', bands: [[Y, 2], [B, 1], [R, 1]] },
  }),
  f('EC', 'Ecuador', 'Quito', 'southAmerica', ['yellow', 'blue', 'red'], [Y, B, R], 'tricolor', '2:3', ['sunWealth', 'skySea', 'heritage'], {
    base: { type: 'h', bands: [[Y, 2], [B, 1], [R, 1]] },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 150, cy: 100, scale: 0.85, color: '#78350F', color2: Y }],
  }),
  f('GY', 'Guyana', 'Georgetown', 'southAmerica', ['green', 'yellow', 'red', 'black', 'white'], [G2, Y, R, K, W], 'stripes', '3:5', ['nature', 'sunWealth', 'courage'], {
    base: { type: 'solid', bg: G2 },
    overlays: [
      { type: 'polygon', points: '0,0 300,100 0,200', fill: W },
      { type: 'polygon', points: '0,12 272,100 0,188', fill: Y },
      { type: 'polygon', points: '0,0 148,100 0,200', fill: K },
      { type: 'polygon', points: '0,14 130,100 0,186', fill: R },
    ],
  }),
  f('PY', 'Paraguay', 'Asunción', 'southAmerica', ['red', 'white', 'blue'], [R2, W, B], 'tricolor', '11:20', ['courage', 'peace', 'sovereignty'], {
    base: { type: 'h', bands: [[R2], [W], [B]] },
    overlays: [
      { type: 'circle', cx: 150, cy: 100, r: 20, fill: W, stroke: G2, strokeWidth: 3 },
      { type: 'star', cx: 150, cy: 100, r: 10, fill: Y },
    ],
  }),
  f('PE', 'Peru', 'Lima', 'southAmerica', ['red', 'white'], [R2, W], 'tricolor', '2:3', ['courage', 'peace'], {
    base: { type: 'v', bands: [[R2], [W], [R2]] },
  }),
  f('SR', 'Suriname', 'Paramaribo', 'southAmerica', ['green', 'white', 'red', 'yellow'], [G, W, R, Y], 'starCrescent', '2:3', ['nature', 'peace', 'unity'], {
    base: { type: 'h', bands: [[G, 2], [W, 1], [R, 4], [W, 1], [G, 2]] },
    overlays: [{ type: 'star', cx: 150, cy: 100, r: 30, fill: Y }],
  }),
  f('UY', 'Uruguay', 'Montevideo', 'southAmerica', ['white', 'blue', 'yellow'], [W, B2, Y], 'stripes', '2:3', ['peace', 'skySea', 'sunWealth'], {
    base: { type: 'h', bands: repeatBands(W, B2, 9) },
    canton: { color: W, w: 111, h: 111 },
    overlays: [
      { type: 'rays', cx: 55.5, cy: 55.5, count: 16, innerR: 15, outerR: 32, fill: Y },
      { type: 'circle', cx: 55.5, cy: 55.5, r: 14, fill: Y, stroke: '#B45309', strokeWidth: 1.5 },
    ],
  }),
  f('VE', 'Venezuela', 'Caracas', 'southAmerica', ['yellow', 'blue', 'red', 'white'], [Y, B, R, W], 'tricolor', '2:3', ['sunWealth', 'skySea', 'unity'], {
    base: { type: 'h', bands: [[Y], [B], [R]] },
    overlays: [{ type: 'starRing', cx: 150, cy: 122, ringR: 46, count: 8, starR: 6, fill: W, startAngle: -158, arcSpan: 136 }],
  }),

  // ==================== OCEANIA (14) ====================
  f('AU', 'Australia', 'Canberra', 'oceania', ['blue', 'red', 'white'], [BN, R, W], 'starCrescent', '1:2', ['skySea', 'heritage', 'unity'], {
    base: { type: 'solid', bg: BN },
    canton: { color: BN, w: 150, h: 100, unionJack: true },
    overlays: [
      { type: 'star', cx: 75, cy: 150, r: 22, fill: W, points: 7, innerRatio: 0.45 },
      { type: 'star', cx: 225, cy: 40, r: 10, fill: W, points: 7, innerRatio: 0.45 },
      { type: 'star', cx: 194, cy: 86, r: 10, fill: W, points: 7, innerRatio: 0.45 },
      { type: 'star', cx: 256, cy: 76, r: 10, fill: W, points: 7, innerRatio: 0.45 },
      { type: 'star', cx: 240, cy: 110, r: 6, fill: W },
      { type: 'star', cx: 225, cy: 162, r: 10, fill: W, points: 7, innerRatio: 0.45 },
    ],
  }),
  f('FJ', 'Fiji', 'Suva', 'oceania', ['blue', 'red', 'white'], [BL, R, W], 'emblem', '1:2', ['skySea', 'heritage', 'nature'], {
    base: { type: 'solid', bg: BL },
    canton: { color: BN, w: 150, h: 100, unionJack: true },
    overlays: [{ type: 'emblem', kind: 'shield', cx: 226, cy: 108, scale: 1.0, color: R, color2: W }],
  }),
  f('KI', 'Kiribati', 'Tarawa', 'oceania', ['red', 'yellow', 'blue', 'white'], [R, Y, B2, W], 'emblem', '1:2', ['sunWealth', 'skySea', 'nature'], {
    base: { type: 'h', bands: [[R, 5], [W, 1], [B2, 1], [W, 1], [B2, 1], [W, 1], [B2, 1]] },
    overlays: [
      { type: 'rays', cx: 150, cy: 96, count: 16, innerR: 20, outerR: 38, fill: Y },
      { type: 'circle', cx: 150, cy: 96, r: 22, fill: Y },
      { type: 'rect', x: 100, y: 96, w: 100, h: 16, fill: W },
      { type: 'emblem', kind: 'bird', cx: 150, cy: 36, scale: 0.85, color: Y },
    ],
  }),
  f('MH', 'Marshall Islands', 'Majuro', 'oceania', ['blue', 'yellow', 'white'], [B, O, W], 'starCrescent', '10:19', ['skySea', 'courage', 'peace'], {
    base: { type: 'solid', bg: B },
    overlays: [
      { type: 'polygon', points: '0,192 300,14 300,64 0,196', fill: O },
      { type: 'polygon', points: '0,196 300,64 300,114 0,200', fill: W },
      { type: 'rays', cx: 66, cy: 66, count: 24, innerR: 14, outerR: 36, fill: W },
      { type: 'circle', cx: 66, cy: 66, r: 12, fill: W },
    ],
  }),
  f('FM', 'Micronesia', 'Palikir', 'oceania', ['blue', 'white'], [BL, W], 'starCrescent', '10:19', ['skySea', 'unity', 'peace'], {
    base: { type: 'solid', bg: BL },
    overlays: [
      { type: 'star', cx: 150, cy: 42, r: 16, fill: W },
      { type: 'star', cx: 150, cy: 158, r: 16, fill: W, rotation: 180 },
      { type: 'star', cx: 92, cy: 100, r: 16, fill: W, rotation: -90 },
      { type: 'star', cx: 208, cy: 100, r: 16, fill: W, rotation: 90 },
    ],
  }),
  f('NR', 'Nauru', 'Yaren', 'oceania', ['blue', 'yellow', 'white'], [BN, Y, W], 'starCrescent', '1:2', ['skySea', 'sunWealth', 'unity'], {
    base: { type: 'h', bands: [[BN, 11], [Y, 2], [BN, 11]] },
    overlays: [{ type: 'star', cx: 76, cy: 148, r: 24, fill: W, points: 12, innerRatio: 0.45 }],
  }),
  f('NZ', 'New Zealand', 'Wellington', 'oceania', ['blue', 'red', 'white'], [BN, R, W], 'starCrescent', '1:2', ['skySea', 'heritage', 'sovereignty'], {
    base: { type: 'solid', bg: BN },
    canton: { color: BN, w: 150, h: 100, unionJack: true },
    overlays: [
      { type: 'star', cx: 225, cy: 42, r: 12, fill: R, stroke: W, strokeWidth: 2 },
      { type: 'star', cx: 194, cy: 86, r: 11, fill: R, stroke: W, strokeWidth: 2 },
      { type: 'star', cx: 256, cy: 78, r: 10, fill: R, stroke: W, strokeWidth: 2 },
      { type: 'star', cx: 225, cy: 154, r: 13, fill: R, stroke: W, strokeWidth: 2 },
    ],
  }),
  f('PW', 'Palau', 'Ngerulmud', 'oceania', ['blue', 'yellow'], [BC, Y], 'emblem', '5:8', ['skySea', 'peace', 'unity'], {
    base: { type: 'solid', bg: BC },
    overlays: [{ type: 'circle', cx: 132, cy: 100, r: 52, fill: Y }],
  }),
  f('PG', 'Papua New Guinea', 'Port Moresby', 'oceania', ['red', 'black', 'yellow', 'white'], [R, K, Y, W], 'emblem', '3:4', ['heritage', 'sunWealth', 'unity'], {
    base: { type: 'diag', tl: K, br: R },
    overlays: [
      { type: 'emblem', kind: 'bird', cx: 214, cy: 62, scale: 1.05, color: Y },
      { type: 'star', cx: 75, cy: 100, r: 9, fill: W },
      { type: 'star', cx: 52, cy: 132, r: 9, fill: W },
      { type: 'star', cx: 98, cy: 126, r: 9, fill: W },
      { type: 'star', cx: 88, cy: 148, r: 5, fill: W },
      { type: 'star', cx: 75, cy: 172, r: 9, fill: W },
    ],
  }),
  f('WS', 'Samoa', 'Apia', 'oceania', ['red', 'blue', 'white'], [R, BN, W], 'starCrescent', '1:2', ['courage', 'skySea', 'peace'], {
    base: { type: 'solid', bg: R },
    canton: { color: BN, w: 150, h: 100 },
    overlays: [
      { type: 'star', cx: 75, cy: 22, r: 8, fill: W },
      { type: 'star', cx: 48, cy: 48, r: 8, fill: W },
      { type: 'star', cx: 102, cy: 44, r: 8, fill: W },
      { type: 'star', cx: 88, cy: 62, r: 5, fill: W },
      { type: 'star', cx: 75, cy: 80, r: 9, fill: W },
    ],
  }),
  f('SB', 'Solomon Islands', 'Honiara', 'oceania', ['blue', 'green', 'yellow', 'white'], [B2, G, Y, W], 'starCrescent', '1:2', ['skySea', 'nature', 'sunWealth'], {
    base: { type: 'diag', tl: B2, br: G, reverse: true, sash: Y, sashWidth: 20 },
    overlays: [
      { type: 'star', cx: 34, cy: 26, r: 10, fill: W },
      { type: 'star', cx: 84, cy: 26, r: 10, fill: W },
      { type: 'star', cx: 59, cy: 50, r: 10, fill: W },
      { type: 'star', cx: 34, cy: 74, r: 10, fill: W },
      { type: 'star', cx: 84, cy: 74, r: 10, fill: W },
    ],
  }),
  f('TO', 'Tonga', 'Nukuʻalofa', 'oceania', ['red', 'white'], [R, W], 'cross', '1:2', ['courage', 'peace'], {
    base: { type: 'solid', bg: R },
    canton: { color: W, w: 126, h: 100 },
    overlays: [{ type: 'cross', cx: 63, cy: 50, size: 60, arm: 20, fill: R }],
  }),
  f('TV', 'Tuvalu', 'Funafuti', 'oceania', ['blue', 'yellow', 'red', 'white'], [BL, Y, R, W], 'starCrescent', '1:2', ['skySea', 'unity', 'heritage'], {
    base: { type: 'solid', bg: BL },
    canton: { color: BN, w: 150, h: 100, unionJack: true },
    overlays: [
      { type: 'star', cx: 166, cy: 170, r: 8, fill: Y },
      { type: 'star', cx: 196, cy: 162, r: 8, fill: Y },
      { type: 'star', cx: 222, cy: 146, r: 8, fill: Y },
      { type: 'star', cx: 210, cy: 118, r: 8, fill: Y },
      { type: 'star', cx: 244, cy: 120, r: 8, fill: Y },
      { type: 'star', cx: 244, cy: 84, r: 8, fill: Y },
      { type: 'star', cx: 268, cy: 96, r: 8, fill: Y },
      { type: 'star', cx: 268, cy: 62, r: 8, fill: Y },
      { type: 'star', cx: 274, cy: 34, r: 8, fill: Y },
    ],
  }),
  f('VU', 'Vanuatu', 'Port Vila', 'oceania', ['red', 'green', 'black', 'yellow'], [R, G, K, Y], 'emblem', '3:5', ['courage', 'nature', 'unity'], {
    base: { type: 'pall', top: R, bottom: G, hoist: K, pall: K, pallBorder: Y },
    overlays: [{ type: 'emblem', kind: 'wreath', cx: 44, cy: 100, scale: 0.62, color: Y }],
  }),
];

/** Deterministic initial showcase flags for SSR-safe first paint (no randomness on mount). */
export const INITIAL_SHOWCASE_CODES: readonly string[] = ['JP', 'BR', 'NO', 'CH', 'KE', 'CA'];

export function getInitialShowcaseFlags(count: number): WorldFlagRecord[] {
  const byCode = new Map(WORLD_FLAGS.map((item) => [item.code, item]));
  const picked = INITIAL_SHOWCASE_CODES.map((code) => byCode.get(code)).filter(
    (item): item is WorldFlagRecord => Boolean(item)
  );
  return picked.slice(0, Math.max(1, Math.min(count, picked.length)));
}

export function filterFlags(filters: FlagFilterOptions): WorldFlagRecord[] {
  return WORLD_FLAGS.filter((flag) => {
    if (filters.continent !== 'all' && flag.continent !== filters.continent) return false;
    if (filters.color !== 'all' && !flag.colors.includes(filters.color)) return false;
    if (filters.pattern !== 'all' && flag.pattern !== filters.pattern) return false;
    return true;
  });
}

/**
 * Draws up to `count` unique flags from the filtered pool using cryptographically
 * secure Fisher-Yates shuffling (`@/utils/random`).
 */
export function drawRandomFlags(pool: readonly WorldFlagRecord[], count: number): WorldFlagRecord[] {
  if (pool.length === 0) return [];
  const clamped = Math.max(1, Math.min(count, pool.length));
  return shuffle(pool).slice(0, clamped);
}

/**
 * Generates a 4-choice flag quiz round. Draws the target from `pool` (avoiding the
 * immediately previous code when possible) and selects 3 unique distractors.
 */
export function createQuizRound(
  pool: readonly WorldFlagRecord[],
  excludeCode?: string
): QuizRound | null {
  const effectivePool = pool.length >= 4 ? pool : WORLD_FLAGS;
  const candidates =
    excludeCode && effectivePool.length > 1
      ? effectivePool.filter((item) => item.code !== excludeCode)
      : effectivePool;

  const target = candidates[randomInt(candidates.length)];
  if (!target) return null;

  const distractorPool = effectivePool.filter((item) => item.code !== target.code);
  const distractors = shuffle(distractorPool).slice(0, 3);
  const options = shuffle([target, ...distractors]);

  return { target, options };
}
