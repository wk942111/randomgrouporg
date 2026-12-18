export type PictureCategory =
  | 'animals'
  | 'objects'
  | 'buildings'
  | 'food'
  | 'nature'
  | 'transport';

export type PictureComplexity = 'simple' | 'medium' | 'detailed';

export type SvgPrimitive =
  | {
      t: 'c';
      cx: number;
      cy: number;
      r: number;
      f?: string;
      s?: string;
      sw?: number;
      op?: number;
    }
  | {
      t: 'e';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      f?: string;
      s?: string;
      sw?: number;
      rot?: string;
      op?: number;
    }
  | {
      t: 'r';
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      f?: string;
      s?: string;
      sw?: number;
      rot?: string;
      op?: number;
    }
  | {
      t: 'pg';
      pts: string;
      f?: string;
      s?: string;
      sw?: number;
      op?: number;
    }
  | {
      t: 'pl';
      pts: string;
      s: string;
      sw?: number;
      f?: string;
    }
  | {
      t: 'p';
      d: string;
      f?: string;
      s?: string;
      sw?: number;
      op?: number;
    }
  | {
      t: 'l';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      s: string;
      sw?: number;
      op?: number;
    };

export interface PictureCard {
  id: string;
  label: string;
  category: PictureCategory;
  complexity: PictureComplexity;
  bg: string;
  accent: string;
  shapes: readonly SvgPrimitive[];
}

export const PICTURE_CATEGORIES: readonly PictureCategory[] = [
  'animals',
  'objects',
  'buildings',
  'food',
  'nature',
  'transport',
];

export const PICTURE_COMPLEXITIES: readonly PictureComplexity[] = [
  'simple',
  'medium',
  'detailed',
];

const c = (
  cx: number,
  cy: number,
  r: number,
  f = 'none',
  s?: string,
  sw?: number,
  op?: number
): SvgPrimitive => ({ t: 'c', cx, cy, r, f, s, sw, op });

const e = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  f = 'none',
  s?: string,
  sw?: number,
  rot?: string,
  op?: number
): SvgPrimitive => ({ t: 'e', cx, cy, rx, ry, f, s, sw, rot, op });

const r = (
  x: number,
  y: number,
  w: number,
  h: number,
  f = 'none',
  rx?: number,
  s?: string,
  sw?: number,
  rot?: string,
  op?: number
): SvgPrimitive => ({ t: 'r', x, y, w, h, rx, f, s, sw, rot, op });

const pg = (
  pts: string,
  f = 'none',
  s?: string,
  sw?: number,
  op?: number
): SvgPrimitive => ({ t: 'pg', pts, f, s, sw, op });

const pl = (pts: string, s: string, sw = 3, f = 'none'): SvgPrimitive => ({
  t: 'pl',
  pts,
  s,
  sw,
  f,
});

const p = (
  d: string,
  f = 'none',
  s?: string,
  sw?: number,
  op?: number
): SvgPrimitive => ({ t: 'p', d, f, s, sw, op });

const l = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  s: string,
  sw = 3,
  op?: number
): SvgPrimitive => ({ t: 'l', x1, y1, x2, y2, s, sw, op });

/** 120 张 100% 离线高清内联矢量 SVG 图卡库（6 大主题 × 20 张） */
export const PICTURE_CARDS: readonly PictureCard[] = [
  // ===================== 1. ANIMALS (20) =====================
  {
    id: 'cat',
    label: 'Cat',
    category: 'animals',
    complexity: 'simple',
    bg: '#FEF3C7',
    accent: '#F59E0B',
    shapes: [
      pg('30,52 38,24 54,44', '#F97316'),
      pg('90,52 82,24 66,44', '#F97316'),
      pg('35,48 40,31 49,44', '#FDBA74'),
      pg('85,48 80,31 71,44', '#FDBA74'),
      c(60, 68, 30, '#FB923C'),
      e(60, 76, 16, 12, '#FED7AA'),
      c(48, 64, 4, '#1E293B'),
      c(72, 64, 4, '#1E293B'),
      pg('56,72 64,72 60,77', '#F43F5E'),
      p('M53,81 Q60,86 67,81', 'none', '#7C2D12', 2.5),
      l(26, 72, 42, 74, '#7C2D12', 2),
      l(26, 80, 42, 79, '#7C2D12', 2),
      l(78, 74, 94, 72, '#7C2D12', 2),
      l(78, 79, 94, 80, '#7C2D12', 2),
    ],
  },
  {
    id: 'dog',
    label: 'Dog',
    category: 'animals',
    complexity: 'simple',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      e(28, 62, 12, 24, '#92400E', undefined, undefined, 'rotate(14 28 62)'),
      e(92, 62, 12, 24, '#92400E', undefined, undefined, 'rotate(-14 92 62)'),
      c(60, 64, 30, '#D97706'),
      e(60, 74, 18, 14, '#FEF3C7'),
      c(48, 58, 4.2, '#1E293B'),
      c(72, 58, 4.2, '#1E293B'),
      e(60, 69, 7, 5, '#1E293B'),
      p('M52,79 Q60,86 68,79', 'none', '#451A03', 2.5),
      r(56, 82, 8, 9, '#FB7185', 4),
    ],
  },
  {
    id: 'fox',
    label: 'Fox',
    category: 'animals',
    complexity: 'medium',
    bg: '#FEF2F2',
    accent: '#EF4444',
    shapes: [
      pg('26,48 34,20 52,40', '#EA580C'),
      pg('94,48 86,20 68,40', '#EA580C'),
      pg('32,44 37,28 47,40', '#1E293B'),
      pg('88,44 83,28 73,40', '#1E293B'),
      pg('24,64 60,36 96,64 60,96', '#F97316'),
      pg('24,64 46,66 60,96', '#FFF7ED'),
      pg('96,64 74,66 60,96', '#FFF7ED'),
      c(47, 62, 3.8, '#1E293B'),
      c(73, 62, 3.8, '#1E293B'),
      c(60, 91, 5.5, '#1E293B'),
    ],
  },
  {
    id: 'owl',
    label: 'Owl',
    category: 'animals',
    complexity: 'detailed',
    bg: '#EDE9FE',
    accent: '#7C3AED',
    shapes: [
      e(60, 66, 32, 36, '#6D28D9'),
      pg('32,38 36,20 50,34', '#5B21B6'),
      pg('88,38 84,20 70,34', '#5B21B6'),
      e(60, 76, 20, 22, '#DDD6FE'),
      c(47, 52, 12, '#FFFFFF'),
      c(73, 52, 12, '#FFFFFF'),
      c(47, 52, 6, '#F59E0B'),
      c(73, 52, 6, '#F59E0B'),
      c(47, 52, 3, '#1E293B'),
      c(73, 52, 3, '#1E293B'),
      pg('55,61 65,61 60,70', '#F59E0B'),
      p('M48,78 Q53,83 58,78 M62,78 Q67,83 72,78 M54,87 Q60,92 66,87', 'none', '#7C3AED', 2.5),
      l(48, 100, 44, 107, '#F59E0B', 3),
      l(52, 100, 52, 107, '#F59E0B', 3),
      l(72, 100, 76, 107, '#F59E0B', 3),
      l(68, 100, 68, 107, '#F59E0B', 3),
    ],
  },
  {
    id: 'whale',
    label: 'Whale',
    category: 'animals',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      p('M52,36 Q48,20 38,24 M56,36 Q60,20 70,24', 'none', '#38BDF8', 3),
      p('M22,68 C22,42 52,38 74,48 C84,53 90,62 96,60 C98,50 105,46 108,52 C104,59 102,65 106,72 C98,74 91,70 86,74 C76,84 32,86 22,68 Z', '#0284C7'),
      p('M24,72 C36,84 68,84 80,74 L48,72 Z', '#BAE6FD'),
      c(38, 60, 3.8, '#0F172A'),
      c(37, 59, 1.3, '#FFFFFF'),
      p('M14,92 Q28,86 42,92 T70,92 T98,92', 'none', '#0EA5E9', 3),
    ],
  },
  {
    id: 'penguin',
    label: 'Penguin',
    category: 'animals',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0369A1',
    shapes: [
      e(60, 64, 28, 36, '#1E293B'),
      e(28, 66, 9, 20, '#0F172A', undefined, undefined, 'rotate(18 28 66)'),
      e(92, 66, 9, 20, '#0F172A', undefined, undefined, 'rotate(-18 92 66)'),
      e(60, 72, 19, 25, '#FFFFFF'),
      c(50, 46, 7, '#FFFFFF'),
      c(70, 46, 7, '#FFFFFF'),
      c(50, 46, 3.2, '#0F172A'),
      c(70, 46, 3.2, '#0F172A'),
      pg('53,52 67,52 60,61', '#F97316'),
      e(48, 99, 10, 5, '#F97316'),
      e(72, 99, 10, 5, '#F97316'),
    ],
  },
  {
    id: 'butterfly',
    label: 'Butterfly',
    category: 'animals',
    complexity: 'detailed',
    bg: '#FCE7F3',
    accent: '#EC4899',
    shapes: [
      e(38, 48, 22, 18, '#EC4899', undefined, undefined, 'rotate(-20 38 48)'),
      e(82, 48, 22, 18, '#EC4899', undefined, undefined, 'rotate(20 82 48)'),
      e(42, 76, 16, 14, '#F472B6', undefined, undefined, 'rotate(20 42 76)'),
      e(78, 76, 16, 14, '#F472B6', undefined, undefined, 'rotate(-20 78 76)'),
      c(34, 46, 7, '#FDE047'),
      c(86, 46, 7, '#FDE047'),
      c(42, 77, 5, '#FBCFE8'),
      c(78, 77, 5, '#FBCFE8'),
      r(56, 38, 8, 52, '#3B0764', 4),
      p('M58,38 Q50,24 44,24 M62,38 Q70,24 76,24', 'none', '#3B0764', 2.5),
      c(44, 24, 2.5, '#3B0764'),
      c(76, 24, 2.5, '#3B0764'),
    ],
  },
  {
    id: 'turtle',
    label: 'Turtle',
    category: 'animals',
    complexity: 'medium',
    bg: '#DCFCE7',
    accent: '#16A34A',
    shapes: [
      c(92, 64, 12, '#4ADE80'),
      c(96, 61, 2.5, '#14532D'),
      e(40, 84, 9, 6, '#4ADE80'),
      e(72, 84, 9, 6, '#4ADE80'),
      pg('22,72 30,68 30,76', '#4ADE80'),
      p('M26,74 C26,42 84,42 84,74 Z', '#15803D'),
      pg('46,52 64,52 72,64 64,74 46,74 38,64', '#22C55E', '#14532D', 2),
      r(24, 72, 62, 7, '#86EFAC', 3.5),
    ],
  },
  {
    id: 'rabbit',
    label: 'Rabbit',
    category: 'animals',
    complexity: 'simple',
    bg: '#F3E8FF',
    accent: '#A855F7',
    shapes: [
      e(46, 32, 9, 24, '#FFFFFF', '#CBD5E1', 2),
      e(74, 32, 9, 24, '#FFFFFF', '#CBD5E1', 2),
      e(46, 34, 4.5, 16, '#FBCFE8'),
      e(74, 34, 4.5, 16, '#FBCFE8'),
      c(60, 72, 28, '#FFFFFF', '#CBD5E1', 2),
      c(49, 68, 3.8, '#1E293B'),
      c(71, 68, 3.8, '#1E293B'),
      c(41, 76, 5, '#FBCFE8', undefined, undefined, 0.8),
      c(79, 76, 5, '#FBCFE8', undefined, undefined, 0.8),
      pg('56,75 64,75 60,80', '#F472B6'),
      p('M53,84 Q60,89 67,84', 'none', '#64748B', 2.5),
    ],
  },
  {
    id: 'elephant',
    label: 'Elephant',
    category: 'animals',
    complexity: 'detailed',
    bg: '#E2E8F0',
    accent: '#475569',
    shapes: [
      c(28, 56, 20, '#94A3B8'),
      c(92, 56, 20, '#94A3B8'),
      c(28, 58, 12, '#CBD5E1'),
      c(92, 58, 12, '#CBD5E1'),
      c(60, 58, 26, '#64748B'),
      p('M54,68 L66,68 L68,94 C68,100 76,100 76,94 L76,90', 'none', '#64748B', 11),
      p('M44,74 Q38,84 48,86', 'none', '#F8FAFC', 4),
      p('M76,74 Q82,84 72,86', 'none', '#F8FAFC', 4),
      c(49, 54, 3.6, '#0F172A'),
      c(71, 54, 3.6, '#0F172A'),
    ],
  },
  {
    id: 'octopus',
    label: 'Octopus',
    category: 'animals',
    complexity: 'detailed',
    bg: '#EDE9FE',
    accent: '#8B5CF6',
    shapes: [
      p('M34,70 Q24,86 20,96 M46,74 Q42,92 36,100 M56,76 Q56,94 54,102 M66,76 Q68,94 72,102 M76,74 Q82,92 88,100 M86,70 Q96,86 100,96', 'none', '#8B5CF6', 7),
      c(60, 52, 26, '#A78BFA'),
      c(50, 54, 6, '#FFFFFF'),
      c(70, 54, 6, '#FFFFFF'),
      c(50, 54, 3, '#1E293B'),
      c(70, 54, 3, '#1E293B'),
      p('M53,64 Q60,70 67,64', 'none', '#4C1D95', 2.5),
      c(44, 36, 4, '#C4B5FD'),
      c(75, 39, 3, '#C4B5FD'),
    ],
  },
  {
    id: 'bee',
    label: 'Bee',
    category: 'animals',
    complexity: 'medium',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      e(50, 40, 14, 10, '#E0F2FE', '#38BDF8', 2, 'rotate(-20 50 40)'),
      e(70, 40, 14, 10, '#E0F2FE', '#38BDF8', 2, 'rotate(20 70 40)'),
      e(60, 66, 28, 20, '#FACC15'),
      r(46, 48, 8, 36, '#1E293B'),
      r(62, 47, 8, 38, '#1E293B'),
      pg('86,61 98,66 86,71', '#1E293B'),
      c(39, 62, 3.2, '#1E293B'),
      p('M34,54 Q28,44 24,46 M40,50 Q36,40 32,41', 'none', '#1E293B', 2.5),
    ],
  },
  {
    id: 'flamingo',
    label: 'Flamingo',
    category: 'animals',
    complexity: 'detailed',
    bg: '#FCE7F3',
    accent: '#DB2777',
    shapes: [
      l(58, 72, 58, 102, '#EC4899', 3.5),
      pl('64,72 76,84 62,88', '#EC4899', 3.5),
      e(62, 64, 22, 14, '#F472B6'),
      p('M44,62 C36,52 40,28 52,26 C60,25 60,34 55,36', 'none', '#F472B6', 8),
      c(52, 28, 8, '#F472B6'),
      pg('44,28 34,34 45,35', '#1E293B'),
      c(51, 27, 2, '#1E293B'),
      e(66, 64, 13, 8, '#EC4899'),
    ],
  },
  {
    id: 'hedgehog',
    label: 'Hedgehog',
    category: 'animals',
    complexity: 'medium',
    bg: '#FEF3C7',
    accent: '#B45309',
    shapes: [
      pg('26,76 20,56 34,54 36,36 52,44 62,28 72,44 86,38 86,56 96,76', '#78350F'),
      p('M32,76 C32,48 82,48 92,76 Z', '#92400E'),
      p('M66,76 C66,56 94,60 100,74 C94,80 76,82 66,76 Z', '#FDE68A'),
      c(82, 68, 3, '#1E293B'),
      c(100, 73, 4, '#1E293B'),
      e(46, 80, 6, 4, '#78350F'),
      e(72, 80, 6, 4, '#78350F'),
    ],
  },
  {
    id: 'frog',
    label: 'Frog',
    category: 'animals',
    complexity: 'simple',
    bg: '#DCFCE7',
    accent: '#22C55E',
    shapes: [
      c(40, 44, 13, '#22C55E'),
      c(80, 44, 13, '#22C55E'),
      c(40, 44, 8, '#FFFFFF'),
      c(80, 44, 8, '#FFFFFF'),
      c(40, 44, 4, '#0F172A'),
      c(80, 44, 4, '#0F172A'),
      e(60, 70, 34, 24, '#22C55E'),
      e(60, 78, 22, 12, '#BBF7D0'),
      p('M40,70 Q60,82 80,70', 'none', '#14532D', 3),
      c(35, 72, 4.5, '#F472B6', undefined, undefined, 0.7),
      c(85, 72, 4.5, '#F472B6', undefined, undefined, 0.7),
    ],
  },
  {
    id: 'lion',
    label: 'Lion',
    category: 'animals',
    complexity: 'detailed',
    bg: '#FEF3C7',
    accent: '#D97706',
    shapes: [
      c(60, 62, 36, '#B45309'),
      c(36, 38, 10, '#D97706'),
      c(84, 38, 10, '#D97706'),
      c(60, 62, 24, '#FBBF24'),
      e(60, 70, 14, 10, '#FEF3C7'),
      c(50, 58, 3.6, '#1E293B'),
      c(70, 58, 3.6, '#1E293B'),
      pg('55,66 65,66 60,72', '#78350F'),
      p('M53,76 Q60,81 67,76', 'none', '#78350F', 2.5),
    ],
  },
  {
    id: 'panda',
    label: 'Panda',
    category: 'animals',
    complexity: 'simple',
    bg: '#F1F5F9',
    accent: '#334155',
    shapes: [
      c(34, 36, 12, '#1E293B'),
      c(86, 36, 12, '#1E293B'),
      c(60, 64, 30, '#FFFFFF', '#CBD5E1', 2),
      e(46, 62, 9, 11, '#1E293B', undefined, undefined, 'rotate(-16 46 62)'),
      e(74, 62, 9, 11, '#1E293B', undefined, undefined, 'rotate(16 74 62)'),
      c(47, 61, 3, '#FFFFFF'),
      c(73, 61, 3, '#FFFFFF'),
      e(60, 73, 6, 4.2, '#1E293B'),
      p('M53,80 Q60,85 67,80', 'none', '#1E293B', 2.5),
    ],
  },
  {
    id: 'snail',
    label: 'Snail',
    category: 'animals',
    complexity: 'simple',
    bg: '#ECFCCB',
    accent: '#65A30D',
    shapes: [
      r(24, 74, 68, 14, '#84CC16', 7),
      c(88, 72, 11, '#84CC16'),
      l(86, 63, 82, 50, '#4D7C0F', 2.5),
      l(93, 63, 98, 50, '#4D7C0F', 2.5),
      c(82, 48, 3.5, '#1E293B'),
      c(98, 48, 3.5, '#1E293B'),
      c(54, 60, 22, '#D97706'),
      c(54, 60, 14, 'none', '#FEF3C7', 3),
      c(54, 60, 6, 'none', '#FEF3C7', 3),
    ],
  },
  {
    id: 'dolphin',
    label: 'Dolphin',
    category: 'animals',
    complexity: 'medium',
    bg: '#CFFAFE',
    accent: '#0891B2',
    shapes: [
      p('M24,78 C32,36 74,30 94,54 C100,56 106,58 104,63 C96,65 90,64 84,68 C72,62 50,66 36,84 C32,92 22,94 18,88 C22,84 22,82 24,78 Z', '#06B6D4'),
      pg('56,42 64,26 70,44', '#0891B2'),
      c(84, 54, 3, '#0F172A'),
      p('M18,96 Q36,90 54,96 T90,96 T108,96', 'none', '#0284C7', 3),
    ],
  },
  {
    id: 'peacock',
    label: 'Peacock',
    category: 'animals',
    complexity: 'detailed',
    bg: '#CCFBF1',
    accent: '#0D9488',
    shapes: [
      c(60, 62, 38, '#10B981'),
      c(34, 48, 7, '#F59E0B'),
      c(34, 48, 3.5, '#1D4ED8'),
      c(48, 34, 7, '#F59E0B'),
      c(48, 34, 3.5, '#1D4ED8'),
      c(72, 34, 7, '#F59E0B'),
      c(72, 34, 3.5, '#1D4ED8'),
      c(86, 48, 7, '#F59E0B'),
      c(86, 48, 3.5, '#1D4ED8'),
      e(60, 78, 14, 20, '#0284C7'),
      c(60, 54, 10, '#0369A1'),
      pg('56,56 64,56 60,64', '#F59E0B'),
      c(56, 52, 2.2, '#FFFFFF'),
      c(64, 52, 2.2, '#FFFFFF'),
    ],
  },

  // ===================== 2. OBJECTS (20) =====================
  {
    id: 'key',
    label: 'Key',
    category: 'objects',
    complexity: 'simple',
    bg: '#FEF3C7',
    accent: '#D97706',
    shapes: [
      c(38, 60, 18, '#F59E0B'),
      c(38, 60, 8, '#FEF3C7'),
      r(52, 55, 48, 10, '#F59E0B', 4),
      r(76, 65, 8, 14, '#D97706', 2),
      r(90, 65, 8, 18, '#D97706', 2),
    ],
  },
  {
    id: 'umbrella',
    label: 'Umbrella',
    category: 'objects',
    complexity: 'simple',
    bg: '#DBEAFE',
    accent: '#2563EB',
    shapes: [
      p('M20,62 C20,30 100,30 100,62 Z', '#EF4444'),
      p('M40,62 C44,36 76,36 80,62 Z', '#F87171'),
      l(60, 26, 60, 92, '#334155', 4),
      p('M60,92 C60,102 48,102 48,93', 'none', '#334155', 4),
    ],
  },
  {
    id: 'compass',
    label: 'Compass',
    category: 'objects',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      c(60, 62, 36, '#334155'),
      c(60, 62, 29, '#F8FAFC'),
      r(54, 18, 12, 10, '#64748B', 3),
      pg('60,38 68,62 60,58 52,62', '#EF4444'),
      pg('60,86 68,62 60,66 52,62', '#0284C7'),
      c(60, 62, 4.5, '#1E293B'),
    ],
  },
  {
    id: 'lantern',
    label: 'Lantern',
    category: 'objects',
    complexity: 'medium',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      p('M44,30 C44,18 76,18 76,30', 'none', '#475569', 3.5),
      r(38, 30, 44, 10, '#334155', 4),
      r(40, 40, 40, 46, '#FEF08A', 6, '#334155', 3),
      e(60, 64, 9, 14, '#F97316'),
      e(60, 68, 4.5, 8, '#FEF9C3'),
      r(34, 86, 52, 12, '#334155', 4),
    ],
  },
  {
    id: 'telescope',
    label: 'Telescope',
    category: 'objects',
    complexity: 'detailed',
    bg: '#E0E7FF',
    accent: '#4F46E5',
    shapes: [
      l(58, 60, 40, 100, '#475569', 4.5),
      l(58, 60, 58, 102, '#475569', 4.5),
      l(58, 60, 76, 100, '#475569', 4.5),
      r(28, 40, 66, 16, '#4F46E5', 4, undefined, undefined, 'rotate(-22 60 50)'),
      r(84, 30, 14, 22, '#F59E0B', 3, undefined, undefined, 'rotate(-22 90 40)'),
      r(22, 56, 14, 10, '#312E81', 3, undefined, undefined, 'rotate(-22 28 62)'),
      c(58, 60, 6, '#1E293B'),
    ],
  },
  {
    id: 'hourglass',
    label: 'Hourglass',
    category: 'objects',
    complexity: 'medium',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      r(30, 20, 60, 9, '#92400E', 4),
      r(30, 91, 60, 9, '#92400E', 4),
      pg('38,29 82,29 60,60 82,91 38,91 60,60', '#E0F2FE', '#64748B', 2.5),
      pg('46,42 74,42 60,58', '#F59E0B'),
      pg('44,89 76,89 60,72', '#F59E0B'),
      l(60, 58, 60, 74, '#F59E0B', 2.5),
    ],
  },
  {
    id: 'backpack',
    label: 'Backpack',
    category: 'objects',
    complexity: 'detailed',
    bg: '#DCFCE7',
    accent: '#15803D',
    shapes: [
      p('M46,28 C46,16 74,16 74,28', 'none', '#166534', 5),
      r(28, 28, 64, 72, '#16A34A', 18),
      r(38, 58, 44, 32, '#22C55E', 10),
      l(42, 66, 78, 66, '#FACC15', 3.5),
      r(55, 62, 10, 8, '#FACC15', 2),
      r(44, 42, 32, 6, '#166534', 3),
    ],
  },
  {
    id: 'camera',
    label: 'Camera',
    category: 'objects',
    complexity: 'medium',
    bg: '#F1F5F9',
    accent: '#334155',
    shapes: [
      pg('42,36 48,26 72,26 78,36', '#475569'),
      r(20, 36, 80, 56, '#334155', 10),
      r(28, 30, 12, 6, '#EF4444', 2),
      c(60, 64, 19, '#94A3B8'),
      c(60, 64, 13, '#0F172A'),
      c(55, 59, 4, '#38BDF8'),
      c(85, 48, 4, '#FACC15'),
    ],
  },
  {
    id: 'guitar',
    label: 'Guitar',
    category: 'objects',
    complexity: 'detailed',
    bg: '#FEF3C7',
    accent: '#B45309',
    shapes: [
      r(55, 18, 10, 44, '#78350F', 3),
      r(52, 14, 16, 12, '#451A03', 3),
      c(60, 64, 16, '#D97706'),
      c(60, 84, 22, '#D97706'),
      c(60, 72, 7.5, '#451A03'),
      r(50, 88, 20, 5, '#451A03', 2),
      l(58, 24, 58, 88, '#FEF3C7', 1.4),
      l(62, 24, 62, 88, '#FEF3C7', 1.4),
    ],
  },
  {
    id: 'crown',
    label: 'Crown',
    category: 'objects',
    complexity: 'simple',
    bg: '#FEF9C3',
    accent: '#EAB308',
    shapes: [
      pg('22,84 22,42 42,60 60,30 78,60 98,42 98,84', '#FACC15'),
      r(22, 80, 76, 12, '#EAB308', 4),
      c(22, 38, 5, '#EF4444'),
      c(60, 26, 6, '#3B82F6'),
      c(98, 38, 5, '#10B981'),
      c(60, 86, 4, '#EF4444'),
    ],
  },
  {
    id: 'teapot',
    label: 'Teapot',
    category: 'objects',
    complexity: 'medium',
    bg: '#CCFBF1',
    accent: '#0D9488',
    shapes: [
      p('M84,56 C100,54 100,78 82,78', 'none', '#0F766E', 6),
      p('M34,68 C22,64 18,52 24,46', 'none', '#0F766E', 6),
      e(60, 70, 28, 22, '#14B8A6'),
      r(44, 44, 32, 8, '#0D9488', 4),
      c(60, 40, 5, '#0F766E'),
      p('M40,70 Q60,78 80,70', 'none', '#99F6E4', 3),
    ],
  },
  {
    id: 'book',
    label: 'Book',
    category: 'objects',
    complexity: 'simple',
    bg: '#DBEAFE',
    accent: '#1D4ED8',
    shapes: [
      r(28, 22, 64, 76, '#2563EB', 6),
      r(28, 22, 12, 76, '#1E40AF', 4),
      r(46, 36, 36, 12, '#DBEAFE', 3),
      l(46, 58, 80, 58, '#93C5FD', 3),
      l(46, 68, 74, 68, '#93C5FD', 3),
      pg('68,98 68,82 78,82 78,98 73,93', '#EF4444'),
    ],
  },
  {
    id: 'clock',
    label: 'Alarm Clock',
    category: 'objects',
    complexity: 'medium',
    bg: '#FEE2E2',
    accent: '#DC2626',
    shapes: [
      c(34, 34, 12, '#EF4444'),
      c(86, 34, 12, '#EF4444'),
      l(38, 90, 30, 102, '#475569', 5),
      l(82, 90, 90, 102, '#475569', 5),
      c(60, 64, 32, '#EF4444'),
      c(60, 64, 25, '#FFFFFF'),
      l(60, 64, 60, 47, '#1E293B', 3.5),
      l(60, 64, 74, 64, '#DC2626', 3),
      c(60, 64, 3.5, '#1E293B'),
    ],
  },
  {
    id: 'magnet',
    label: 'Magnet',
    category: 'objects',
    complexity: 'simple',
    bg: '#FEE2E2',
    accent: '#EF4444',
    shapes: [
      p('M34,30 L34,64 C34,84 86,84 86,64 L86,30', 'none', '#EF4444', 16),
      r(26, 26, 16, 14, '#CBD5E1', 2),
      r(78, 26, 16, 14, '#CBD5E1', 2),
      l(52, 22, 60, 30, '#FACC15', 3),
      l(68, 22, 60, 30, '#FACC15', 3),
    ],
  },
  {
    id: 'anchor',
    label: 'Anchor',
    category: 'objects',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0369A1',
    shapes: [
      c(60, 28, 9, 'none', '#1E3A8A', 5),
      l(60, 37, 60, 94, '#1E3A8A', 6),
      l(40, 48, 80, 48, '#1E3A8A', 5),
      p('M28,74 C30,96 90,96 92,74', 'none', '#1E3A8A', 6),
      pg('22,76 30,66 36,78', '#1E3A8A'),
      pg('98,76 90,66 84,78', '#1E3A8A'),
    ],
  },
  {
    id: 'trophy',
    label: 'Trophy',
    category: 'objects',
    complexity: 'detailed',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      p('M34,34 C20,34 20,58 38,58', 'none', '#EAB308', 5),
      p('M86,34 C100,34 100,58 82,58', 'none', '#EAB308', 5),
      p('M34,26 L86,26 L80,58 C78,70 42,70 40,58 Z', '#FACC15'),
      r(54, 68, 12, 16, '#EAB308'),
      r(38, 84, 44, 10, '#78350F', 3),
      pg('60,36 63,44 71,44 65,49 67,57 60,52 53,57 55,49 49,44 57,44', '#FEF9C3'),
    ],
  },
  {
    id: 'megaphone',
    label: 'Megaphone',
    category: 'objects',
    complexity: 'simple',
    bg: '#FFE4E6',
    accent: '#E11D48',
    shapes: [
      r(36, 66, 10, 24, '#334155', 4, undefined, undefined, 'rotate(12 41 78)'),
      pg('26,52 84,30 84,82 26,64', '#F43F5E'),
      r(22, 50, 12, 16, '#334155', 3),
      e(84, 56, 7, 26, '#FDA4AF', '#BE123C', 2.5),
      l(96, 44, 104, 40, '#F59E0B', 3),
      l(98, 56, 106, 56, '#F59E0B', 3),
      l(96, 68, 104, 72, '#F59E0B', 3),
    ],
  },
  {
    id: 'scissors',
    label: 'Scissors',
    category: 'objects',
    complexity: 'simple',
    bg: '#F3E8FF',
    accent: '#9333EA',
    shapes: [
      l(42, 74, 92, 34, '#64748B', 6),
      l(42, 46, 92, 86, '#94A3B8', 6),
      c(34, 44, 12, 'none', '#9333EA', 5),
      c(34, 76, 12, 'none', '#9333EA', 5),
      c(62, 60, 4, '#1E293B'),
    ],
  },
  {
    id: 'quill',
    label: 'Feather Quill',
    category: 'objects',
    complexity: 'detailed',
    bg: '#E0E7FF',
    accent: '#4338CA',
    shapes: [
      r(24, 74, 28, 24, '#1E293B', 5),
      r(30, 66, 16, 10, '#475569', 2),
      p('M42,72 C50,42 74,22 98,20 C94,46 76,66 46,74 Z', '#6366F1'),
      l(38, 78, 92, 24, '#EEF2FF', 3),
      l(64, 44, 72, 32, '#E0E7FF', 2),
      l(74, 54, 86, 46, '#E0E7FF', 2),
    ],
  },
  {
    id: 'magic-wand',
    label: 'Magic Wand',
    category: 'objects',
    complexity: 'medium',
    bg: '#FAE8FF',
    accent: '#C026D3',
    shapes: [
      l(24, 96, 72, 48, '#4C1D95', 8),
      l(24, 96, 36, 84, '#F5F3FF', 8),
      pg('76,22 81,35 95,35 84,44 88,57 76,49 64,57 68,44 57,35 71,35', '#FACC15', '#D97706', 2),
      c(42, 34, 4, '#E879F9'),
      c(96, 66, 3.5, '#38BDF8'),
      c(34, 62, 3, '#FACC15'),
    ],
  },

  // ===================== 3. BUILDINGS (20) =====================
  {
    id: 'lighthouse',
    label: 'Lighthouse',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#DBEAFE',
    accent: '#2563EB',
    shapes: [
      pg('70,34 108,24 108,44', '#FDE047', undefined, undefined, 0.7),
      pg('46,96 52,42 68,42 74,96', '#FFFFFF'),
      pg('49,64 71,64 72,76 48,76', '#EF4444'),
      pg('51,48 69,48 70,56 50,56', '#EF4444'),
      r(50, 30, 20, 12, '#FEF08A', 2, '#1E293B', 2),
      pg('46,30 60,18 74,30', '#DC2626'),
      r(32, 94, 56, 10, '#64748B', 4),
    ],
  },
  {
    id: 'castle',
    label: 'Castle',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#EDE9FE',
    accent: '#6D28D9',
    shapes: [
      r(24, 48, 22, 50, '#94A3B8', 2),
      r(74, 48, 22, 50, '#94A3B8', 2),
      r(42, 56, 36, 42, '#CBD5E1', 2),
      pg('22,48 35,28 48,48', '#4F46E5'),
      pg('72,48 85,28 98,48', '#4F46E5'),
      r(44, 48, 8, 10, '#CBD5E1'),
      r(56, 48, 8, 10, '#CBD5E1'),
      r(68, 48, 8, 10, '#CBD5E1'),
      p('M51,98 L51,78 C51,70 69,70 69,78 L69,98 Z', '#78350F'),
      r(32, 60, 6, 10, '#1E293B', 3),
      r(82, 60, 6, 10, '#1E293B', 3),
    ],
  },
  {
    id: 'windmill',
    label: 'Windmill',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#ECFCCB',
    accent: '#65A30D',
    shapes: [
      pg('42,98 48,46 72,46 78,98', '#D97706'),
      pg('46,46 60,30 74,46', '#92400E'),
      r(54, 78, 12, 20, '#451A03', 5),
      l(60, 48, 26, 24, '#78350F', 4),
      l(60, 48, 94, 72, '#78350F', 4),
      l(60, 48, 84, 18, '#78350F', 4),
      l(60, 48, 36, 78, '#78350F', 4),
      c(60, 48, 5, '#FEF3C7', '#78350F', 2),
    ],
  },
  {
    id: 'igloo',
    label: 'Igloo',
    category: 'buildings',
    complexity: 'simple',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      p('M20,88 C20,38 100,38 100,88 Z', '#F8FAFC', '#94A3B8', 2.5),
      l(26, 68, 94, 68, '#CBD5E1', 2),
      l(36, 52, 84, 52, '#CBD5E1', 2),
      p('M46,88 L46,72 C46,62 74,62 74,72 L74,88 Z', '#0284C7'),
      r(14, 88, 92, 8, '#BAE6FD', 4),
    ],
  },
  {
    id: 'pagoda',
    label: 'Pagoda',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#FEE2E2',
    accent: '#DC2626',
    shapes: [
      l(60, 16, 60, 28, '#D97706', 3.5),
      pg('36,42 60,26 84,42', '#DC2626'),
      r(44, 42, 32, 16, '#FEF2F2', 2),
      pg('28,68 60,52 92,68', '#DC2626'),
      r(38, 68, 44, 24, '#FEF2F2', 2),
      r(54, 76, 12, 16, '#7F1D1D', 2),
      r(24, 92, 72, 7, '#475569', 3),
    ],
  },
  {
    id: 'treehouse',
    label: 'Treehouse',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#DCFCE7',
    accent: '#16A34A',
    shapes: [
      r(52, 66, 16, 36, '#78350F'),
      c(38, 46, 20, '#22C55E'),
      c(82, 46, 20, '#22C55E'),
      c(60, 32, 22, '#16A34A'),
      r(42, 44, 36, 26, '#D97706', 2),
      pg('38,44 60,28 82,44', '#92400E'),
      r(54, 52, 12, 10, '#FEF08A', 2),
      l(68, 70, 68, 100, '#B45309', 2.5),
      l(76, 70, 76, 100, '#B45309', 2.5),
      l(68, 78, 76, 78, '#B45309', 2),
      l(68, 88, 76, 88, '#B45309', 2),
    ],
  },
  {
    id: 'barn',
    label: 'Barn',
    category: 'buildings',
    complexity: 'medium',
    bg: '#FEE2E2',
    accent: '#B91C1C',
    shapes: [
      pg('24,96 24,56 36,34 60,24 84,34 96,56 96,96', '#DC2626'),
      pl('22,56 36,34 60,24 84,34 98,56', '#FFFFFF', 4),
      r(44, 62, 32, 34, '#991B1B', 2, '#FFFFFF', 2.5),
      l(44, 62, 76, 96, '#FFFFFF', 2.5),
      l(76, 62, 44, 96, '#FFFFFF', 2.5),
      r(52, 38, 16, 14, '#FEF08A', 2),
    ],
  },
  {
    id: 'skyscraper',
    label: 'Skyscraper',
    category: 'buildings',
    complexity: 'medium',
    bg: '#E2E8F0',
    accent: '#475569',
    shapes: [
      l(60, 14, 60, 28, '#334155', 3),
      r(38, 28, 44, 72, '#334155', 3),
      r(46, 36, 10, 10, '#38BDF8', 1),
      r(64, 36, 10, 10, '#38BDF8', 1),
      r(46, 52, 10, 10, '#FDE047', 1),
      r(64, 52, 10, 10, '#38BDF8', 1),
      r(46, 68, 10, 10, '#38BDF8', 1),
      r(64, 68, 10, 10, '#FDE047', 1),
      r(54, 84, 12, 16, '#0F172A', 2),
    ],
  },
  {
    id: 'tent',
    label: 'Camping Tent',
    category: 'buildings',
    complexity: 'simple',
    bg: '#FEF3C7',
    accent: '#D97706',
    shapes: [
      pg('18,92 60,28 102,92', '#F97316'),
      pg('46,92 60,54 74,92', '#7C2D12'),
      l(60, 22, 60, 28, '#78350F', 3),
      pg('60,22 72,26 60,30', '#EF4444'),
      r(14, 92, 92, 6, '#22C55E', 3),
    ],
  },
  {
    id: 'bridge',
    label: 'Suspension Bridge',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#DBEAFE',
    accent: '#DC2626',
    shapes: [
      r(32, 32, 8, 56, '#DC2626', 2),
      r(80, 32, 8, 56, '#DC2626', 2),
      p('M14,68 Q26,64 36,36 Q60,72 84,36 Q94,64 106,68', 'none', '#EF4444', 3.5),
      l(48, 54, 48, 72, '#EF4444', 2),
      l(60, 62, 60, 72, '#EF4444', 2),
      l(72, 54, 72, 72, '#EF4444', 2),
      r(14, 72, 92, 8, '#334155', 2),
      p('M14,92 Q36,86 60,92 T106,92', 'none', '#0284C7', 4),
    ],
  },
  {
    id: 'cabin',
    label: 'Log Cabin',
    category: 'buildings',
    complexity: 'medium',
    bg: '#FFEDD5',
    accent: '#9A3412',
    shapes: [
      r(74, 26, 10, 22, '#64748B', 2),
      c(82, 20, 5, '#CBD5E1'),
      r(28, 54, 64, 42, '#92400E', 2),
      l(28, 66, 92, 66, '#78350F', 2),
      l(28, 78, 92, 78, '#78350F', 2),
      pg('20,56 60,26 100,56', '#B45309'),
      r(40, 70, 14, 26, '#451A03', 2),
      r(64, 66, 16, 14, '#FEF08A', 2, '#451A03', 2),
    ],
  },
  {
    id: 'pyramid',
    label: 'Pyramid',
    category: 'buildings',
    complexity: 'simple',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      c(88, 30, 11, '#F97316'),
      pg('18,92 60,28 102,92', '#EAB308'),
      pg('60,28 102,92 72,92', '#CA8A04'),
      l(40, 60, 80, 60, '#A16207', 2, 0.5),
      l(30, 76, 90, 76, '#A16207', 2, 0.5),
      r(12, 92, 96, 8, '#FDE047', 4),
    ],
  },
  {
    id: 'observatory',
    label: 'Observatory',
    category: 'buildings',
    complexity: 'medium',
    bg: '#E0E7FF',
    accent: '#4338CA',
    shapes: [
      p('M28,66 C28,32 92,32 92,66 Z', '#E2E8F0', '#475569', 2.5),
      r(58, 32, 12, 34, '#1E293B', 3, undefined, undefined, 'rotate(14 64 49)'),
      l(68, 42, 86, 24, '#4F46E5', 7),
      r(24, 66, 72, 30, '#94A3B8', 4),
      r(52, 76, 16, 20, '#334155', 3),
    ],
  },
  {
    id: 'greenhouse',
    label: 'Greenhouse',
    category: 'buildings',
    complexity: 'medium',
    bg: '#DCFCE7',
    accent: '#15803D',
    shapes: [
      pg('22,52 60,24 98,52 98,94 22,94', '#E0F2FE', '#0D9488', 3),
      l(44, 38, 44, 94, '#0D9488', 2),
      l(76, 38, 76, 94, '#0D9488', 2),
      l(22, 66, 98, 66, '#0D9488', 2),
      c(36, 82, 8, '#22C55E'),
      c(60, 78, 10, '#16A34A'),
      c(84, 82, 8, '#22C55E'),
    ],
  },
  {
    id: 'clock-tower',
    label: 'Clock Tower',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#FEF3C7',
    accent: '#B45309',
    shapes: [
      pg('42,42 60,16 78,42', '#1E3A8A'),
      r(40, 42, 40, 56, '#D97706', 2),
      c(60, 62, 13, '#FFFFFF', '#78350F', 2.5),
      l(60, 62, 60, 53, '#1E293B', 2.5),
      l(60, 62, 68, 62, '#1E293B', 2.5),
      r(54, 82, 12, 16, '#78350F', 4),
    ],
  },
  {
    id: 'dome-palace',
    label: 'Dome Palace',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#CCFBF1',
    accent: '#0F766E',
    shapes: [
      r(24, 48, 10, 48, '#0D9488', 2),
      r(86, 48, 10, 48, '#0D9488', 2),
      c(29, 44, 6, '#F59E0B'),
      c(91, 44, 6, '#F59E0B'),
      p('M38,60 C38,30 82,30 82,60 Z', '#14B8A6'),
      l(60, 22, 60, 34, '#F59E0B', 3),
      r(36, 60, 48, 36, '#F0FDFA', 2, '#0D9488', 2),
      p('M52,96 L52,78 C52,72 68,72 68,78 L68,96 Z', '#0F766E'),
    ],
  },
  {
    id: 'cottage',
    label: 'Cottage',
    category: 'buildings',
    complexity: 'simple',
    bg: '#FCE7F3',
    accent: '#DB2777',
    shapes: [
      r(30, 54, 60, 42, '#FFF1F2', 3, '#F43F5E', 2),
      pg('22,56 60,26 98,56', '#F43F5E'),
      r(52, 70, 16, 26, '#9F1239', 4),
      c(38, 70, 6, '#BAE6FD', '#F43F5E', 2),
      c(82, 70, 6, '#BAE6FD', '#F43F5E', 2),
    ],
  },
  {
    id: 'ferris-wheel',
    label: 'Ferris Wheel',
    category: 'buildings',
    complexity: 'detailed',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      l(60, 54, 38, 100, '#475569', 4.5),
      l(60, 54, 82, 100, '#475569', 4.5),
      c(60, 54, 30, 'none', '#0284C7', 3.5),
      l(30, 54, 90, 54, '#38BDF8', 2),
      l(60, 24, 60, 84, '#38BDF8', 2),
      l(39, 33, 81, 75, '#38BDF8', 2),
      l(81, 33, 39, 75, '#38BDF8', 2),
      c(60, 24, 5, '#EF4444'),
      c(90, 54, 5, '#F59E0B'),
      c(60, 84, 5, '#10B981'),
      c(30, 54, 5, '#8B5CF6'),
      c(60, 54, 5, '#1E293B'),
    ],
  },
  {
    id: 'archway',
    label: 'Stone Arch',
    category: 'buildings',
    complexity: 'simple',
    bg: '#F1F5F9',
    accent: '#64748B',
    shapes: [
      r(24, 30, 72, 66, '#CBD5E1', 4),
      r(20, 26, 80, 10, '#94A3B8', 3),
      p('M44,96 L44,64 C44,50 76,50 76,64 L76,96 Z', '#F1F5F9'),
      r(28, 42, 12, 12, '#94A3B8', 2),
      r(80, 42, 12, 12, '#94A3B8', 2),
    ],
  },
  {
    id: 'water-tower',
    label: 'Water Tower',
    category: 'buildings',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0369A1',
    shapes: [
      l(42, 66, 34, 100, '#475569', 4),
      l(78, 66, 86, 100, '#475569', 4),
      l(60, 66, 60, 100, '#475569', 3.5),
      l(38, 82, 82, 82, '#64748B', 2.5),
      r(36, 36, 48, 30, '#38BDF8', 4, '#0369A1', 2.5),
      pg('32,36 60,20 88,36', '#0284C7'),
      l(36, 48, 84, 48, '#0369A1', 2),
    ],
  },

  // ===================== 4. FOOD (20) =====================
  {
    id: 'pizza',
    label: 'Pizza Slice',
    category: 'food',
    complexity: 'simple',
    bg: '#FEF3C7',
    accent: '#EA580C',
    shapes: [
      pg('26,34 94,34 60,98', '#FACC15'),
      r(24, 26, 72, 12, '#D97706', 6),
      c(50, 48, 6, '#EF4444'),
      c(70, 52, 6, '#EF4444'),
      c(60, 72, 6, '#EF4444'),
      c(60, 44, 3, '#22C55E'),
      c(54, 62, 3, '#22C55E'),
    ],
  },
  {
    id: 'cupcake',
    label: 'Cupcake',
    category: 'food',
    complexity: 'medium',
    bg: '#FCE7F3',
    accent: '#EC4899',
    shapes: [
      pg('34,64 86,64 78,96 42,96', '#F59E0B'),
      l(48, 64, 50, 96, '#D97706', 2),
      l(60, 64, 60, 96, '#D97706', 2),
      l(72, 64, 70, 96, '#D97706', 2),
      c(42, 56, 14, '#F472B6'),
      c(78, 56, 14, '#F472B6'),
      c(60, 48, 18, '#F472B6'),
      c(60, 28, 7, '#EF4444'),
      l(60, 21, 66, 15, '#16A34A', 2.5),
    ],
  },
  {
    id: 'watermelon',
    label: 'Watermelon',
    category: 'food',
    complexity: 'simple',
    bg: '#DCFCE7',
    accent: '#16A34A',
    shapes: [
      p('M20,44 C20,98 100,98 100,44 Z', '#16A34A'),
      p('M26,44 C26,90 94,90 94,44 Z', '#FFFFFF'),
      p('M30,44 C30,85 90,85 90,44 Z', '#F43F5E'),
      c(46, 56, 3, '#1E293B'),
      c(60, 66, 3, '#1E293B'),
      c(74, 56, 3, '#1E293B'),
      c(53, 72, 2.5, '#1E293B'),
      c(67, 72, 2.5, '#1E293B'),
    ],
  },
  {
    id: 'croissant',
    label: 'Croissant',
    category: 'food',
    complexity: 'medium',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      p('M22,74 C24,42 52,36 60,36 C68,36 96,42 98,74 C88,82 76,78 72,68 C66,72 54,72 48,68 C44,78 32,82 22,74 Z', '#F59E0B'),
      p('M46,39 Q48,54 46,68 M74,39 Q72,54 74,68', 'none', '#B45309', 3),
      p('M34,48 Q38,60 32,74 M86,48 Q82,60 88,74', 'none', '#B45309', 3),
    ],
  },
  {
    id: 'sushi',
    label: 'Sushi Roll',
    category: 'food',
    complexity: 'medium',
    bg: '#F1F5F9',
    accent: '#0F172A',
    shapes: [
      e(60, 74, 34, 16, '#1E293B'),
      r(26, 48, 68, 26, '#1E293B'),
      e(60, 48, 34, 16, '#FFFFFF', '#1E293B', 3),
      e(60, 48, 16, 8, '#FB7185'),
      c(52, 48, 4, '#22C55E'),
      c(68, 48, 3.5, '#FACC15'),
    ],
  },
  {
    id: 'burger',
    label: 'Burger',
    category: 'food',
    complexity: 'detailed',
    bg: '#FEF3C7',
    accent: '#D97706',
    shapes: [
      p('M24,52 C24,26 96,26 96,52 Z', '#F59E0B'),
      c(44, 38, 2.2, '#FEF9C3'),
      c(60, 34, 2.2, '#FEF9C3'),
      c(76, 40, 2.2, '#FEF9C3'),
      r(20, 52, 80, 8, '#22C55E', 4),
      pg('24,60 96,60 84,70 72,62 60,72 48,62 36,70', '#FACC15'),
      r(22, 66, 76, 12, '#78350F', 6),
      r(24, 78, 72, 14, '#F59E0B', 7),
    ],
  },
  {
    id: 'pineapple',
    label: 'Pineapple',
    category: 'food',
    complexity: 'detailed',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      pg('60,42 44,18 56,34 60,14 64,34 76,18', '#16A34A'),
      e(60, 70, 24, 28, '#FACC15'),
      l(42, 56, 78, 84, '#CA8A04', 2),
      l(48, 46, 82, 72, '#CA8A04', 2),
      l(78, 56, 42, 84, '#CA8A04', 2),
      l(72, 46, 38, 72, '#CA8A04', 2),
    ],
  },
  {
    id: 'donut',
    label: 'Donut',
    category: 'food',
    complexity: 'simple',
    bg: '#FCE7F3',
    accent: '#DB2777',
    shapes: [
      c(60, 60, 34, '#D97706'),
      c(60, 60, 30, '#F472B6'),
      c(60, 60, 12, '#FCE7F3'),
      l(42, 42, 48, 46, '#FEF08A', 3.5),
      l(74, 42, 80, 48, '#38BDF8', 3.5),
      l(40, 74, 48, 78, '#4ADE80', 3.5),
      l(76, 72, 82, 66, '#FFFFFF', 3.5),
    ],
  },
  {
    id: 'ramen',
    label: 'Ramen Bowl',
    category: 'food',
    complexity: 'detailed',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      l(66, 20, 96, 44, '#78350F', 3.5),
      l(74, 16, 100, 38, '#78350F', 3.5),
      e(44, 52, 10, 8, '#FFFFFF', '#E2E8F0', 1.5),
      c(44, 52, 4.5, '#F59E0B'),
      c(70, 50, 9, '#F43F5E'),
      c(70, 50, 4, '#FFFFFF'),
      p('M22,56 C22,94 98,94 98,56 Z', '#DC2626'),
      r(44, 88, 32, 8, '#991B1B', 3),
      p('M34,68 Q60,76 86,68', 'none', '#FDE047', 3),
    ],
  },
  {
    id: 'ice-cream',
    label: 'Ice Cream Cone',
    category: 'food',
    complexity: 'simple',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      pg('42,56 78,56 60,100', '#D97706'),
      l(49, 68, 71, 68, '#B45309', 2),
      l(53, 80, 67, 80, '#B45309', 2),
      c(48, 48, 14, '#F472B6'),
      c(72, 48, 14, '#38BDF8'),
      c(60, 34, 15, '#FEF08A'),
      c(60, 19, 4.5, '#EF4444'),
    ],
  },
  {
    id: 'avocado',
    label: 'Avocado',
    category: 'food',
    complexity: 'simple',
    bg: '#ECFCCB',
    accent: '#65A30D',
    shapes: [
      p('M60,20 C76,20 88,48 88,68 C88,88 76,98 60,98 C44,98 32,88 32,68 C32,48 44,20 60,20 Z', '#166534'),
      p('M60,26 C72,26 82,50 82,68 C82,84 72,92 60,92 C48,92 38,84 38,68 C38,50 48,26 60,26 Z', '#BEF264'),
      c(60, 72, 13, '#92400E'),
      c(56, 68, 3.5, '#B45309'),
    ],
  },
  {
    id: 'strawberry',
    label: 'Strawberry',
    category: 'food',
    complexity: 'medium',
    bg: '#FFE4E6',
    accent: '#E11D48',
    shapes: [
      p('M60,98 C34,84 26,56 36,40 C44,30 76,30 84,40 C94,56 86,84 60,98 Z', '#F43F5E'),
      pg('42,36 52,22 60,34 68,22 78,36 60,42', '#16A34A'),
      c(48, 54, 2.2, '#FEF08A'),
      c(60, 52, 2.2, '#FEF08A'),
      c(72, 54, 2.2, '#FEF08A'),
      c(52, 70, 2.2, '#FEF08A'),
      c(68, 70, 2.2, '#FEF08A'),
      c(60, 82, 2.2, '#FEF08A'),
    ],
  },
  {
    id: 'cheese',
    label: 'Cheese Wedge',
    category: 'food',
    complexity: 'simple',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      pg('22,74 72,30 98,52 98,84 22,84', '#FACC15'),
      pg('22,74 98,52 98,84 22,84', '#EAB308'),
      c(46, 72, 6, '#CA8A04'),
      c(74, 70, 8, '#CA8A04'),
      c(62, 54, 5, '#EAB308'),
    ],
  },
  {
    id: 'pretzel',
    label: 'Pretzel',
    category: 'food',
    complexity: 'medium',
    bg: '#FFEDD5',
    accent: '#C2410C',
    shapes: [
      p('M34,82 C20,70 22,36 44,34 C56,34 62,48 60,60 C58,72 44,86 34,82 Z', 'none', '#B45309', 9),
      p('M86,82 C100,70 98,36 76,34 C64,34 58,48 60,60 C62,72 76,86 86,82 Z', 'none', '#B45309', 9),
      c(42, 42, 2.2, '#FFFFFF'),
      c(78, 42, 2.2, '#FFFFFF'),
      c(60, 62, 2.2, '#FFFFFF'),
      c(38, 76, 2.2, '#FFFFFF'),
      c(82, 76, 2.2, '#FFFFFF'),
    ],
  },
  {
    id: 'taco',
    label: 'Taco',
    category: 'food',
    complexity: 'detailed',
    bg: '#FEF3C7',
    accent: '#D97706',
    shapes: [
      c(42, 52, 10, '#22C55E'),
      c(60, 48, 12, '#16A34A'),
      c(78, 52, 10, '#22C55E'),
      c(50, 52, 6, '#EF4444'),
      c(70, 52, 6, '#EF4444'),
      p('M20,82 C20,42 100,42 100,82 Z', '#FBBF24', '#D97706', 2.5),
      c(42, 68, 2.5, '#B45309'),
      c(62, 64, 2.5, '#B45309'),
      c(78, 72, 2.5, '#B45309'),
    ],
  },
  {
    id: 'lemon',
    label: 'Lemon',
    category: 'food',
    complexity: 'simple',
    bg: '#FEF9C3',
    accent: '#EAB308',
    shapes: [
      e(60, 64, 34, 24, '#FDE047', '#CA8A04', 2),
      c(24, 64, 5, '#FDE047'),
      c(96, 64, 5, '#FDE047'),
      e(74, 34, 14, 7, '#22C55E', undefined, undefined, 'rotate(-26 74 34)'),
      p('M44,54 Q60,48 76,54', 'none', '#FEF9C3', 3),
    ],
  },
  {
    id: 'pancakes',
    label: 'Pancake Stack',
    category: 'food',
    complexity: 'medium',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      e(60, 92, 42, 9, '#CBD5E1'),
      e(60, 82, 34, 10, '#D97706'),
      e(60, 70, 34, 10, '#F59E0B'),
      e(60, 58, 34, 10, '#FBBF24'),
      p('M36,56 Q60,64 84,56 Q80,74 74,70 Q68,78 60,66 Q50,74 44,64 Z', '#92400E'),
      r(52, 44, 16, 10, '#FEF08A', 3),
    ],
  },
  {
    id: 'coffee-mug',
    label: 'Coffee Mug',
    category: 'food',
    complexity: 'simple',
    bg: '#FEF3C7',
    accent: '#92400E',
    shapes: [
      p('M44,32 Q40,22 46,16 M60,30 Q56,20 62,14 M74,32 Q70,22 76,16', 'none', '#94A3B8', 3),
      p('M82,52 C98,52 98,78 82,78', 'none', '#0EA5E9', 7),
      r(30, 42, 54, 50, '#0284C7', 10),
      e(57, 46, 22, 6, '#78350F'),
    ],
  },
  {
    id: 'carrot',
    label: 'Carrot',
    category: 'food',
    complexity: 'simple',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      pg('60,34 46,16 56,28 60,12 64,28 74,16', '#22C55E'),
      pg('40,34 80,34 60,102', '#F97316'),
      l(48, 52, 62, 52, '#C2410C', 2.5),
      l(56, 68, 70, 68, '#C2410C', 2.5),
      l(52, 82, 62, 82, '#C2410C', 2.5),
    ],
  },
  {
    id: 'cherries',
    label: 'Cherries',
    category: 'food',
    complexity: 'medium',
    bg: '#FFE4E6',
    accent: '#BE123C',
    shapes: [
      p('M42,72 Q52,42 62,24 Q74,42 80,72', 'none', '#15803D', 3.5),
      e(76, 30, 13, 6, '#22C55E', undefined, undefined, 'rotate(-16 76 30)'),
      c(40, 80, 16, '#DC2626'),
      c(78, 80, 16, '#DC2626'),
      c(35, 74, 4, '#FDA4AF'),
      c(73, 74, 4, '#FDA4AF'),
    ],
  },

  // ===================== 5. NATURE (20) =====================
  {
    id: 'volcano',
    label: 'Volcano',
    category: 'nature',
    complexity: 'detailed',
    bg: '#FEE2E2',
    accent: '#DC2626',
    shapes: [
      c(52, 24, 11, '#CBD5E1'),
      c(66, 20, 13, '#94A3B8'),
      c(78, 28, 9, '#CBD5E1'),
      pg('16,96 48,40 72,40 104,96', '#57534E'),
      pg('48,40 72,40 76,56 66,50 60,64 52,50 44,58', '#EF4444'),
      c(56, 32, 4, '#FACC15'),
      c(68, 30, 3.5, '#F97316'),
    ],
  },
  {
    id: 'rainbow',
    label: 'Rainbow',
    category: 'nature',
    complexity: 'simple',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      p('M20,82 A40,40 0 0 1 100,82', 'none', '#EF4444', 7),
      p('M27,82 A33,33 0 0 1 93,82', 'none', '#F59E0B', 7),
      p('M34,82 A26,26 0 0 1 86,82', 'none', '#22C55E', 7),
      p('M41,82 A19,19 0 0 1 79,82', 'none', '#3B82F6', 7),
      c(24, 84, 11, '#FFFFFF'),
      c(34, 86, 9, '#FFFFFF'),
      c(96, 84, 11, '#FFFFFF'),
      c(86, 86, 9, '#FFFFFF'),
    ],
  },
  {
    id: 'cactus',
    label: 'Cactus',
    category: 'nature',
    complexity: 'medium',
    bg: '#FEF9C3',
    accent: '#16A34A',
    shapes: [
      r(51, 24, 18, 68, '#16A34A', 9),
      p('M52,64 L34,64 C30,64 30,44 30,44', 'none', '#16A34A', 12),
      p('M68,54 L86,54 C90,54 90,36 90,36', 'none', '#16A34A', 12),
      c(60, 22, 6, '#F43F5E'),
      r(36, 88, 48, 12, '#D97706', 4),
    ],
  },
  {
    id: 'pine-tree',
    label: 'Pine Tree',
    category: 'nature',
    complexity: 'simple',
    bg: '#DCFCE7',
    accent: '#15803D',
    shapes: [
      r(52, 78, 16, 22, '#78350F', 2),
      pg('24,80 60,42 96,80', '#15803D'),
      pg('30,62 60,28 90,62', '#16A34A'),
      pg('38,44 60,18 82,44', '#22C55E'),
    ],
  },
  {
    id: 'crescent-moon',
    label: 'Crescent Moon',
    category: 'nature',
    complexity: 'simple',
    bg: '#E0E7FF',
    accent: '#4F46E5',
    shapes: [
      c(58, 60, 32, '#FACC15'),
      c(72, 52, 26, '#E0E7FF'),
      pg('82,30 85,37 92,37 86,41 88,48 82,44 76,48 78,41 72,37 79,37', '#F59E0B'),
      c(32, 34, 3.5, '#6366F1'),
      c(88, 72, 3, '#6366F1'),
    ],
  },
  {
    id: 'sunburst',
    label: 'Sun',
    category: 'nature',
    complexity: 'simple',
    bg: '#FEF9C3',
    accent: '#F59E0B',
    shapes: [
      l(60, 14, 60, 26, '#F59E0B', 5),
      l(60, 94, 60, 106, '#F59E0B', 5),
      l(14, 60, 26, 60, '#F59E0B', 5),
      l(94, 60, 106, 60, '#F59E0B', 5),
      l(28, 28, 36, 36, '#F59E0B', 5),
      l(84, 84, 92, 92, '#F59E0B', 5),
      l(92, 28, 84, 36, '#F59E0B', 5),
      l(36, 84, 28, 92, '#F59E0B', 5),
      c(60, 60, 24, '#FACC15'),
    ],
  },
  {
    id: 'mountain',
    label: 'Mountain Peak',
    category: 'nature',
    complexity: 'medium',
    bg: '#DBEAFE',
    accent: '#1D4ED8',
    shapes: [
      c(88, 30, 10, '#FDE047'),
      pg('14,94 46,38 78,94', '#475569'),
      pg('46,94 76,46 106,94', '#64748B'),
      pg('35,58 46,38 57,58 50,53 46,59 42,53', '#FFFFFF'),
      pg('67,60 76,46 85,60 79,56 76,61 73,56', '#FFFFFF'),
    ],
  },
  {
    id: 'snowflake',
    label: 'Snowflake',
    category: 'nature',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      l(60, 18, 60, 102, '#0284C7', 4.5),
      l(24, 39, 96, 81, '#0284C7', 4.5),
      l(96, 39, 24, 81, '#0284C7', 4.5),
      pl('52,28 60,36 68,28', '#38BDF8', 3.5),
      pl('52,92 60,84 68,92', '#38BDF8', 3.5),
      c(60, 60, 9, '#BAE6FD', '#0284C7', 3),
    ],
  },
  {
    id: 'mushroom',
    label: 'Mushroom',
    category: 'nature',
    complexity: 'simple',
    bg: '#FEE2E2',
    accent: '#DC2626',
    shapes: [
      r(48, 60, 24, 34, '#FEF3C7', 8),
      p('M22,64 C22,26 98,26 98,64 Z', '#EF4444'),
      c(44, 46, 6, '#FFFFFF'),
      c(64, 38, 7, '#FFFFFF'),
      c(78, 52, 5, '#FFFFFF'),
    ],
  },
  {
    id: 'palm-island',
    label: 'Palm Island',
    category: 'nature',
    complexity: 'detailed',
    bg: '#CFFAFE',
    accent: '#0891B2',
    shapes: [
      p('M24,90 C28,74 92,74 96,90 Z', '#FACC15'),
      p('M56,82 Q52,58 62,40', 'none', '#92400E', 7),
      p('M62,40 Q42,30 30,44', 'none', '#16A34A', 6),
      p('M62,40 Q46,20 34,26', 'none', '#22C55E', 6),
      p('M62,40 Q82,30 92,46', 'none', '#16A34A', 6),
      p('M62,40 Q78,20 88,28', 'none', '#22C55E', 6),
      p('M14,94 Q38,88 60,94 T106,94', 'none', '#0284C7', 4),
    ],
  },
  {
    id: 'sunflower',
    label: 'Sunflower',
    category: 'nature',
    complexity: 'detailed',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      l(60, 62, 60, 102, '#16A34A', 5),
      e(46, 86, 12, 6, '#22C55E', undefined, undefined, 'rotate(-25 46 86)'),
      c(60, 26, 9, '#FACC15'),
      c(60, 70, 9, '#FACC15'),
      c(38, 48, 9, '#FACC15'),
      c(82, 48, 9, '#FACC15'),
      c(44, 32, 9, '#FBBF24'),
      c(76, 32, 9, '#FBBF24'),
      c(44, 64, 9, '#FBBF24'),
      c(76, 64, 9, '#FBBF24'),
      c(60, 48, 16, '#78350F'),
    ],
  },
  {
    id: 'thundercloud',
    label: 'Thundercloud',
    category: 'nature',
    complexity: 'medium',
    bg: '#E2E8F0',
    accent: '#475569',
    shapes: [
      c(40, 52, 16, '#64748B'),
      c(60, 44, 20, '#64748B'),
      c(80, 52, 15, '#64748B'),
      r(38, 52, 44, 16, '#64748B'),
      pg('62,64 48,84 58,84 52,102 74,78 63,78', '#FACC15'),
    ],
  },
  {
    id: 'waterfall',
    label: 'Waterfall',
    category: 'nature',
    complexity: 'detailed',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      r(18, 30, 30, 66, '#64748B', 4),
      r(74, 42, 28, 54, '#64748B', 4),
      r(44, 34, 32, 58, '#38BDF8', 4),
      l(54, 42, 54, 82, '#E0F2FE', 3),
      l(66, 46, 66, 86, '#E0F2FE', 3),
      e(60, 94, 42, 8, '#0284C7'),
      c(46, 90, 6, '#FFFFFF'),
      c(74, 90, 6, '#FFFFFF'),
    ],
  },
  {
    id: 'maple-leaf',
    label: 'Maple Leaf',
    category: 'nature',
    complexity: 'medium',
    bg: '#FFEDD5',
    accent: '#EA580C',
    shapes: [
      pg('60,18 68,38 88,34 78,52 94,62 72,72 74,82 60,76 46,82 48,72 26,62 42,52 32,34 52,38', '#EA580C'),
      l(60, 42, 60, 98, '#9A3412', 3.5),
      l(60, 62, 42, 52, '#9A3412', 2),
      l(60, 62, 78, 52, '#9A3412', 2),
    ],
  },
  {
    id: 'coral',
    label: 'Coral Reef',
    category: 'nature',
    complexity: 'detailed',
    bg: '#CCFBF1',
    accent: '#0D9488',
    shapes: [
      p('M60,94 L60,44 M60,68 Q40,60 36,36 M60,64 Q80,58 84,34 M42,52 L28,44 M78,48 L92,40', 'none', '#FB7185', 8),
      r(22, 90, 76, 10, '#FACC15', 5),
      c(34, 24, 4, '#38BDF8'),
      c(88, 22, 3, '#38BDF8'),
    ],
  },
  {
    id: 'shooting-star',
    label: 'Shooting Star',
    category: 'nature',
    complexity: 'simple',
    bg: '#E0E7FF',
    accent: '#4F46E5',
    shapes: [
      l(20, 88, 58, 54, '#38BDF8', 5),
      l(28, 96, 64, 62, '#818CF8', 4),
      l(18, 76, 52, 48, '#FDE047', 3.5),
      pg('76,22 81,36 96,36 84,45 89,60 76,51 63,60 68,45 56,36 71,36', '#FACC15'),
    ],
  },
  {
    id: 'acorn',
    label: 'Acorn',
    category: 'nature',
    complexity: 'simple',
    bg: '#FEF3C7',
    accent: '#B45309',
    shapes: [
      l(60, 22, 60, 34, '#78350F', 5),
      p('M34,50 C34,82 50,96 60,98 C70,96 86,82 86,50 Z', '#D97706'),
      p('M28,54 C28,32 92,32 92,54 Z', '#78350F'),
      l(36, 48, 84, 48, '#92400E', 2),
    ],
  },
  {
    id: 'lotus',
    label: 'Lotus Flower',
    category: 'nature',
    complexity: 'detailed',
    bg: '#FCE7F3',
    accent: '#DB2777',
    shapes: [
      e(60, 86, 38, 9, '#16A34A'),
      e(38, 66, 18, 10, '#F472B6', undefined, undefined, 'rotate(-30 38 66)'),
      e(82, 66, 18, 10, '#F472B6', undefined, undefined, 'rotate(30 82 66)'),
      e(48, 58, 12, 22, '#EC4899', undefined, undefined, 'rotate(-16 48 58)'),
      e(72, 58, 12, 22, '#EC4899', undefined, undefined, 'rotate(16 72 58)'),
      e(60, 54, 13, 26, '#FBCFE8'),
      c(60, 74, 5, '#FACC15'),
    ],
  },
  {
    id: 'crystal',
    label: 'Crystal Gem',
    category: 'nature',
    complexity: 'medium',
    bg: '#EDE9FE',
    accent: '#7C3AED',
    shapes: [
      pg('36,34 84,34 98,54 60,96 22,54', '#8B5CF6'),
      pg('36,34 84,34 72,54 48,54', '#C4B5FD'),
      pg('48,54 72,54 60,96', '#7C3AED'),
      l(22, 54, 98, 54, '#DDD6FE', 2),
    ],
  },
  {
    id: 'ocean-wave',
    label: 'Ocean Wave',
    category: 'nature',
    complexity: 'medium',
    bg: '#CFFAFE',
    accent: '#0284C7',
    shapes: [
      p('M18,86 C22,42 64,26 84,44 C94,54 84,68 72,62 C64,58 70,48 76,50 C60,44 48,62 56,74 C70,84 90,74 102,86 Z', '#0284C7'),
      p('M20,92 Q40,84 60,92 T100,92', 'none', '#0369A1', 4),
      c(82, 38, 4, '#FFFFFF'),
      c(92, 46, 3, '#FFFFFF'),
    ],
  },

  // ===================== 6. TRANSPORT (20) =====================
  {
    id: 'rocket',
    label: 'Rocket',
    category: 'transport',
    complexity: 'detailed',
    bg: '#E0E7FF',
    accent: '#4F46E5',
    shapes: [
      pg('48,86 60,106 72,86', '#F97316'),
      pg('53,86 60,99 67,86', '#FACC15'),
      pg('44,64 28,84 44,82', '#EF4444'),
      pg('76,64 92,84 76,82', '#EF4444'),
      p('M60,18 C76,34 78,60 74,86 L46,86 C42,60 44,34 60,18 Z', '#F8FAFC', '#334155', 2),
      pg('51,32 60,18 69,32', '#EF4444'),
      c(60, 52, 9, '#38BDF8', '#1E3A8A', 2.5),
    ],
  },
  {
    id: 'hot-air-balloon',
    label: 'Hot Air Balloon',
    category: 'transport',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      l(50, 74, 52, 86, '#78350F', 2),
      l(70, 74, 68, 86, '#78350F', 2),
      r(48, 86, 24, 14, '#B45309', 3),
      p('M60,18 C84,18 90,46 72,74 L48,74 C30,46 36,18 60,18 Z', '#EF4444'),
      p('M60,18 C70,18 72,46 66,74 L54,74 C48,46 50,18 60,18 Z', '#FACC15'),
      r(46, 72, 28, 5, '#1D4ED8', 2),
    ],
  },
  {
    id: 'sailboat',
    label: 'Sailboat',
    category: 'transport',
    complexity: 'simple',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      l(58, 22, 58, 76, '#475569', 3.5),
      pg('58,24 28,70 58,70', '#F43F5E'),
      pg('61,32 90,70 61,70', '#FFFFFF'),
      pg('24,74 96,74 84,90 36,90', '#1E3A8A'),
      p('M16,94 Q38,88 60,94 T104,94', 'none', '#0EA5E9', 3.5),
    ],
  },
  {
    id: 'steam-train',
    label: 'Steam Train',
    category: 'transport',
    complexity: 'detailed',
    bg: '#FEE2E2',
    accent: '#DC2626',
    shapes: [
      c(34, 24, 7, '#CBD5E1'),
      c(46, 18, 9, '#E2E8F0'),
      r(30, 34, 10, 22, '#334155', 2),
      r(24, 52, 46, 26, '#DC2626', 4),
      r(64, 38, 30, 40, '#B91C1C', 3),
      r(70, 44, 18, 14, '#BAE6FD', 2),
      pg('14,78 24,66 24,78', '#334155'),
      c(36, 84, 10, '#1E293B'),
      c(36, 84, 4, '#FACC15'),
      c(60, 84, 10, '#1E293B'),
      c(60, 84, 4, '#FACC15'),
      c(84, 84, 10, '#1E293B'),
      c(84, 84, 4, '#FACC15'),
    ],
  },
  {
    id: 'bicycle',
    label: 'Bicycle',
    category: 'transport',
    complexity: 'medium',
    bg: '#DCFCE7',
    accent: '#16A34A',
    shapes: [
      c(32, 76, 18, 'none', '#1E293B', 4.5),
      c(88, 76, 18, 'none', '#1E293B', 4.5),
      pl('32,76 54,48 80,48 58,76 32,76', '#16A34A', 3.5),
      l(80, 48, 88, 76, '#16A34A', 3.5),
      l(54, 48, 50, 40, '#334155', 3.5),
      l(44, 40, 58, 40, '#1E293B', 4),
      pl('80,48 76,38 86,38', '#334155', 3.5),
    ],
  },
  {
    id: 'submarine',
    label: 'Submarine',
    category: 'transport',
    complexity: 'medium',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      pl('60,42 60,24 72,24', '#475569', 4),
      r(48, 38, 24, 16, '#EAB308', 4),
      e(60, 68, 38, 18, '#FACC15'),
      pg('14,60 24,68 14,76', '#D97706'),
      c(46, 68, 6, '#38BDF8', '#1E3A8A', 2.5),
      c(62, 68, 6, '#38BDF8', '#1E3A8A', 2.5),
      c(78, 68, 6, '#38BDF8', '#1E3A8A', 2.5),
    ],
  },
  {
    id: 'airplane',
    label: 'Airplane',
    category: 'transport',
    complexity: 'simple',
    bg: '#DBEAFE',
    accent: '#2563EB',
    shapes: [
      pg('56,56 38,24 50,24 70,56', '#3B82F6'),
      pg('56,64 38,96 50,96 70,64', '#3B82F6'),
      pg('22,56 16,42 26,42 32,56', '#1D4ED8'),
      e(60, 60, 38, 10, '#F8FAFC', '#1E40AF', 2),
      c(78, 59, 4, '#38BDF8'),
    ],
  },
  {
    id: 'tractor',
    label: 'Tractor',
    category: 'transport',
    complexity: 'detailed',
    bg: '#DCFCE7',
    accent: '#15803D',
    shapes: [
      r(30, 34, 6, 18, '#334155', 2),
      r(24, 50, 38, 24, '#16A34A', 4),
      r(58, 34, 30, 40, '#15803D', 4),
      r(64, 40, 18, 16, '#BAE6FD', 2),
      c(34, 80, 11, '#1E293B'),
      c(34, 80, 5, '#FACC15'),
      c(74, 76, 18, '#1E293B'),
      c(74, 76, 8, '#FACC15'),
    ],
  },
  {
    id: 'scooter',
    label: 'Scooter',
    category: 'transport',
    complexity: 'simple',
    bg: '#FCE7F3',
    accent: '#DB2777',
    shapes: [
      c(32, 82, 11, '#1E293B'),
      c(86, 82, 11, '#1E293B'),
      r(32, 74, 52, 8, '#EC4899', 4),
      l(78, 76, 70, 34, '#EC4899', 5),
      l(62, 34, 78, 34, '#1E293B', 5),
    ],
  },
  {
    id: 'helicopter',
    label: 'Helicopter',
    category: 'transport',
    complexity: 'detailed',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      l(26, 26, 94, 26, '#334155', 4.5),
      l(60, 26, 60, 42, '#334155', 4),
      r(18, 52, 32, 8, '#0284C7', 3),
      c(20, 56, 7, 'none', '#334155', 3),
      e(66, 58, 26, 18, '#0EA5E9'),
      p('M66,42 C82,42 90,52 90,60 L66,60 Z', '#BAE6FD'),
      l(46, 82, 88, 82, '#334155', 4),
      l(56, 74, 56, 82, '#334155', 3.5),
      l(76, 74, 76, 82, '#334155', 3.5),
    ],
  },
  {
    id: 'school-bus',
    label: 'School Bus',
    category: 'transport',
    complexity: 'medium',
    bg: '#FEF9C3',
    accent: '#CA8A04',
    shapes: [
      r(18, 38, 84, 42, '#FACC15', 8),
      r(26, 46, 16, 14, '#BAE6FD', 2),
      r(48, 46, 16, 14, '#BAE6FD', 2),
      r(70, 46, 24, 14, '#BAE6FD', 2),
      r(18, 66, 84, 4, '#1E293B'),
      c(36, 82, 10, '#1E293B'),
      c(36, 82, 4, '#CBD5E1'),
      c(82, 82, 10, '#1E293B'),
      c(82, 82, 4, '#CBD5E1'),
    ],
  },
  {
    id: 'skateboard',
    label: 'Skateboard',
    category: 'transport',
    complexity: 'simple',
    bg: '#EDE9FE',
    accent: '#7C3AED',
    shapes: [
      p('M18,54 Q26,64 38,64 L82,64 Q94,64 102,54', 'none', '#7C3AED', 9),
      c(38, 76, 8, '#F97316'),
      c(82, 76, 8, '#F97316'),
      c(38, 76, 3, '#FFFFFF'),
      c(82, 76, 3, '#FFFFFF'),
    ],
  },
  {
    id: 'kayak',
    label: 'Kayak',
    category: 'transport',
    complexity: 'simple',
    bg: '#CCFBF1',
    accent: '#0D9488',
    shapes: [
      p('M16,66 Q60,92 104,66 Q60,54 16,66 Z', '#F97316'),
      e(60, 64, 16, 6, '#1E293B'),
      l(32, 34, 88, 88, '#334155', 3.5),
      e(28, 30, 10, 5, '#FACC15', undefined, undefined, 'rotate(45 28 30)'),
      e(92, 92, 10, 5, '#FACC15', undefined, undefined, 'rotate(45 92 92)'),
    ],
  },
  {
    id: 'ambulance',
    label: 'Ambulance',
    category: 'transport',
    complexity: 'medium',
    bg: '#FEE2E2',
    accent: '#DC2626',
    shapes: [
      r(54, 30, 12, 8, '#EF4444', 3),
      r(18, 38, 60, 42, '#FFFFFF', 5, '#CBD5E1', 2),
      pg('76,46 96,46 102,64 102,80 76,80', '#FFFFFF', '#CBD5E1', 2),
      r(80, 52, 14, 12, '#BAE6FD', 2),
      r(44, 48, 8, 22, '#EF4444', 1),
      r(37, 55, 22, 8, '#EF4444', 1),
      c(36, 82, 10, '#1E293B'),
      c(86, 82, 10, '#1E293B'),
    ],
  },
  {
    id: 'cable-car',
    label: 'Cable Car',
    category: 'transport',
    complexity: 'medium',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      l(14, 34, 106, 22, '#334155', 3.5),
      l(60, 28, 60, 48, '#475569', 4),
      r(32, 48, 56, 42, '#EF4444', 8),
      r(40, 56, 16, 16, '#BAE6FD', 3),
      r(64, 56, 16, 16, '#BAE6FD', 3),
      r(32, 76, 56, 6, '#FACC15'),
    ],
  },
  {
    id: 'cruise-ship',
    label: 'Cruise Ship',
    category: 'transport',
    complexity: 'detailed',
    bg: '#DBEAFE',
    accent: '#1D4ED8',
    shapes: [
      r(42, 26, 12, 18, '#EF4444', 2),
      r(62, 26, 12, 18, '#EF4444', 2),
      r(32, 42, 56, 16, '#FFFFFF', 3, '#94A3B8', 1.5),
      r(24, 56, 72, 14, '#F8FAFC', 3, '#94A3B8', 1.5),
      pg('16,68 104,68 92,88 28,88', '#1E3A8A'),
      c(40, 63, 2.5, '#38BDF8'),
      c(54, 63, 2.5, '#38BDF8'),
      c(68, 63, 2.5, '#38BDF8'),
      c(82, 63, 2.5, '#38BDF8'),
      p('M14,92 Q36,86 60,92 T106,92', 'none', '#0EA5E9', 4),
    ],
  },
  {
    id: 'paraglider',
    label: 'Paraglider',
    category: 'transport',
    complexity: 'simple',
    bg: '#E0F2FE',
    accent: '#0284C7',
    shapes: [
      p('M20,46 C26,18 94,18 100,46 C80,38 40,38 20,46 Z', '#F97316'),
      p('M42,41 C48,22 72,22 78,41 Z', '#FACC15'),
      l(26, 44, 56, 82, '#64748B', 2),
      l(48, 40, 58, 82, '#64748B', 2),
      l(72, 40, 62, 82, '#64748B', 2),
      l(94, 44, 64, 82, '#64748B', 2),
      c(60, 78, 5, '#1E293B'),
      r(55, 84, 10, 12, '#0284C7', 3),
    ],
  },
  {
    id: 'cargo-truck',
    label: 'Cargo Truck',
    category: 'transport',
    complexity: 'medium',
    bg: '#F1F5F9',
    accent: '#334155',
    shapes: [
      r(16, 36, 56, 42, '#0EA5E9', 4),
      pg('74,48 94,48 102,64 102,78 74,78', '#F97316'),
      r(79, 53, 14, 12, '#BAE6FD', 2),
      c(34, 82, 10, '#1E293B'),
      c(34, 82, 4, '#CBD5E1'),
      c(88, 82, 10, '#1E293B'),
      c(88, 82, 4, '#CBD5E1'),
    ],
  },
  {
    id: 'vintage-car',
    label: 'Vintage Car',
    category: 'transport',
    complexity: 'medium',
    bg: '#FFE4E6',
    accent: '#E11D48',
    shapes: [
      p('M34,58 C38,38 82,38 86,58 Z', '#F43F5E'),
      p('M42,56 C45,44 75,44 78,56 Z', '#BAE6FD'),
      r(18, 56, 84, 24, '#E11D48', 10),
      c(96, 66, 4, '#FEF08A'),
      c(36, 82, 11, '#1E293B'),
      c(36, 82, 5, '#F8FAFC'),
      c(84, 82, 11, '#1E293B'),
      c(84, 82, 5, '#F8FAFC'),
    ],
  },
  {
    id: 'space-rover',
    label: 'Space Rover',
    category: 'transport',
    complexity: 'detailed',
    bg: '#EDE9FE',
    accent: '#6D28D9',
    shapes: [
      l(78, 50, 78, 28, '#475569', 4),
      r(68, 22, 22, 10, '#38BDF8', 3),
      r(28, 48, 58, 22, '#E2E8F0', 5, '#475569', 2),
      r(34, 54, 20, 10, '#6366F1', 2),
      l(32, 70, 28, 84, '#475569', 3.5),
      l(60, 70, 60, 84, '#475569', 3.5),
      l(82, 70, 88, 84, '#475569', 3.5),
      c(28, 86, 9, '#1E293B'),
      c(60, 86, 9, '#1E293B'),
      c(88, 86, 9, '#1E293B'),
    ],
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function primitiveToSvgString(shape: SvgPrimitive): string {
  const opAttr =
    'op' in shape && shape.op !== undefined ? ` opacity="${shape.op}"` : '';
  const rotAttr =
    'rot' in shape && shape.rot ? ` transform="${escapeXml(shape.rot)}"` : '';
  const fillAttr = ` fill="${escapeXml(('f' in shape ? shape.f : undefined) ?? 'none')}"`;
  const strokeAttr = shape.s
    ? ` stroke="${escapeXml(shape.s)}" stroke-width="${shape.sw ?? 2.5}" stroke-linecap="round" stroke-linejoin="round"`
    : '';

  switch (shape.t) {
    case 'c':
      return `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}"${fillAttr}${strokeAttr}${opAttr}/>`;
    case 'e':
      return `<ellipse cx="${shape.cx}" cy="${shape.cy}" rx="${shape.rx}" ry="${shape.ry}"${fillAttr}${strokeAttr}${rotAttr}${opAttr}/>`;
    case 'r': {
      const rxAttr = shape.rx !== undefined ? ` rx="${shape.rx}"` : '';
      return `<rect x="${shape.x}" y="${shape.y}" width="${shape.w}" height="${shape.h}"${rxAttr}${fillAttr}${strokeAttr}${rotAttr}${opAttr}/>`;
    }
    case 'pg':
      return `<polygon points="${escapeXml(shape.pts)}"${fillAttr}${strokeAttr}${opAttr}/>`;
    case 'pl':
      return `<polyline points="${escapeXml(shape.pts)}"${fillAttr}${strokeAttr}/>`;
    case 'p':
      return `<path d="${escapeXml(shape.d)}"${fillAttr}${strokeAttr}${opAttr}/>`;
    case 'l':
      return `<line x1="${shape.x1}" y1="${shape.y1}" x2="${shape.x2}" y2="${shape.y2}"${strokeAttr}${opAttr}/>`;
  }
}

/** 将单张或多张图卡拼装为独立 SVG 字符串，用于纯前端离线 Canvas 转 PNG 导出 */
export function buildCollageSvgString(
  cards: readonly PictureCard[],
  options: { showLabels: boolean; title?: string }
): string {
  const count = cards.length;
  const cols = count === 1 ? 1 : count === 3 ? 3 : count <= 4 ? 2 : 3;
  const rows = Math.ceil(count / cols);

  const cardW = count === 1 ? 360 : 240;
  const cardH = options.showLabels ? (count === 1 ? 410 : 284) : count === 1 ? 360 : 240;
  const pad = 28;
  const gap = 20;
  const footerH = 34;

  const width = pad * 2 + cols * cardW + (cols - 1) * gap;
  const height = pad * 2 + rows * cardH + (rows - 1) * gap + footerH;

  const cardNodes = cards.map((card, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = pad + col * (cardW + gap);
    const y = pad + row * (cardH + gap);
    const artSize = count === 1 ? 280 : 186;
    const artX = x + (cardW - artSize) / 2;
    const artY = y + (count === 1 ? 36 : 22);
    const innerShapes = card.shapes.map(primitiveToSvgString).join('');

    const labelNode = options.showLabels
      ? `<text x="${x + cardW / 2}" y="${y + cardH - (count === 1 ? 26 : 18)}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="${count === 1 ? 22 : 16}" font-weight="700" fill="#0F172A">${escapeXml(card.label)}</text>`
      : '';

    return [
      `<rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="20" fill="${escapeXml(card.bg)}" stroke="#E2E8F0" stroke-width="2"/>`,
      `<svg x="${artX}" y="${artY}" width="${artSize}" height="${artSize}" viewBox="0 0 120 120">${innerShapes}</svg>`,
      labelNode,
    ].join('');
  });

  const footerText = escapeXml(options.title || 'randomgroup.org · Random Picture Generator');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="#FFFFFF"/>`,
    ...cardNodes,
    `<text x="${width / 2}" y="${height - 14}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="#64748B">${footerText}</text>`,
    `</svg>`,
  ].join('');
}

/** 纯前端离线将当前拼图 SVG 通过 Canvas 渲染并导出 PNG（零网络请求） */
export async function exportPictureCardsPng(
  cards: readonly PictureCard[],
  options: { showLabels: boolean; filename: string; footerText?: string }
): Promise<boolean> {
  if (cards.length === 0 || typeof document === 'undefined') return false;

  const svgMarkup = buildCollageSvgString(cards, {
    showLabels: options.showLabels,
    title: options.footerText,
  });

  const widthMatch = svgMarkup.match(/width="(\d+)"/);
  const heightMatch = svgMarkup.match(/height="(\d+)"/);
  const width = widthMatch ? Number(widthMatch[1]) : 600;
  const height = heightMatch ? Number(heightMatch[1]) : 600;

  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('SVG load failed'));
      image.src = blobUrl;
    });

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!pngBlob) return false;

    const pngUrl = URL.createObjectURL(pngBlob);
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = options.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(pngUrl);
    return true;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}
