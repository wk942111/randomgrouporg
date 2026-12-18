export type ZodiacMode = 'western' | 'chinese';

export type WesternElement = 'fire' | 'earth' | 'air' | 'water';
export type WesternModality = 'cardinal' | 'fixed' | 'mutable';
export type ChineseElement = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type Polarity = 'yang' | 'yin';

export type WesternSignId =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export type ChineseSignId =
  | 'rat'
  | 'ox'
  | 'tiger'
  | 'rabbit'
  | 'dragon'
  | 'snake'
  | 'horse'
  | 'goat'
  | 'monkey'
  | 'rooster'
  | 'dog'
  | 'pig';

export type ZodiacSignId = WesternSignId | ChineseSignId;

export interface WesternSignMeta {
  id: WesternSignId;
  symbol: string;
  element: WesternElement;
  modality: WesternModality;
  color: string;
  accentBg: string;
  accentText: string;
}

export interface ChineseSignMeta {
  id: ChineseSignId;
  symbol: string;
  branch: string;
  element: ChineseElement;
  polarity: Polarity;
  years: string;
  color: string;
  accentBg: string;
  accentText: string;
}

export const WESTERN_SIGNS: readonly WesternSignMeta[] = [
  {
    id: 'aries',
    symbol: '♈\uFE0E',
    element: 'fire',
    modality: 'cardinal',
    color: '#DC2626',
    accentBg: 'bg-red-50 border-red-200',
    accentText: 'text-red-700',
  },
  {
    id: 'taurus',
    symbol: '♉\uFE0E',
    element: 'earth',
    modality: 'fixed',
    color: '#059669',
    accentBg: 'bg-emerald-50 border-emerald-200',
    accentText: 'text-emerald-700',
  },
  {
    id: 'gemini',
    symbol: '♊\uFE0E',
    element: 'air',
    modality: 'mutable',
    color: '#0284C7',
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
  },
  {
    id: 'cancer',
    symbol: '♋\uFE0E',
    element: 'water',
    modality: 'cardinal',
    color: '#7C3AED',
    accentBg: 'bg-violet-50 border-violet-200',
    accentText: 'text-violet-700',
  },
  {
    id: 'leo',
    symbol: '♌\uFE0E',
    element: 'fire',
    modality: 'fixed',
    color: '#EA580C',
    accentBg: 'bg-orange-50 border-orange-200',
    accentText: 'text-orange-700',
  },
  {
    id: 'virgo',
    symbol: '♍\uFE0E',
    element: 'earth',
    modality: 'mutable',
    color: '#16A34A',
    accentBg: 'bg-green-50 border-green-200',
    accentText: 'text-green-700',
  },
  {
    id: 'libra',
    symbol: '♎\uFE0E',
    element: 'air',
    modality: 'cardinal',
    color: '#2563EB',
    accentBg: 'bg-blue-50 border-blue-200',
    accentText: 'text-blue-700',
  },
  {
    id: 'scorpio',
    symbol: '♏\uFE0E',
    element: 'water',
    modality: 'fixed',
    color: '#6D28D9',
    accentBg: 'bg-purple-50 border-purple-200',
    accentText: 'text-purple-700',
  },
  {
    id: 'sagittarius',
    symbol: '♐\uFE0E',
    element: 'fire',
    modality: 'mutable',
    color: '#E11D48',
    accentBg: 'bg-rose-50 border-rose-200',
    accentText: 'text-rose-700',
  },
  {
    id: 'capricorn',
    symbol: '♑\uFE0E',
    element: 'earth',
    modality: 'cardinal',
    color: '#0D9488',
    accentBg: 'bg-teal-50 border-teal-200',
    accentText: 'text-teal-700',
  },
  {
    id: 'aquarius',
    symbol: '♒\uFE0E',
    element: 'air',
    modality: 'fixed',
    color: '#4F46E5',
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
  },
  {
    id: 'pisces',
    symbol: '♓\uFE0E',
    element: 'water',
    modality: 'mutable',
    color: '#0891B2',
    accentBg: 'bg-cyan-50 border-cyan-200',
    accentText: 'text-cyan-700',
  },
] as const;

export const CHINESE_SIGNS: readonly ChineseSignMeta[] = [
  {
    id: 'rat',
    symbol: '🐀',
    branch: '子',
    element: 'water',
    polarity: 'yang',
    years: '1984, 1996, 2008, 2020',
    color: '#2563EB',
    accentBg: 'bg-blue-50 border-blue-200',
    accentText: 'text-blue-700',
  },
  {
    id: 'ox',
    symbol: '🐂',
    branch: '丑',
    element: 'earth',
    polarity: 'yin',
    years: '1985, 1997, 2009, 2021',
    color: '#D97706',
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
  },
  {
    id: 'tiger',
    symbol: '🐅',
    branch: '寅',
    element: 'wood',
    polarity: 'yang',
    years: '1986, 1998, 2010, 2022',
    color: '#059669',
    accentBg: 'bg-emerald-50 border-emerald-200',
    accentText: 'text-emerald-700',
  },
  {
    id: 'rabbit',
    symbol: '🐇',
    branch: '卯',
    element: 'wood',
    polarity: 'yin',
    years: '1987, 1999, 2011, 2023',
    color: '#10B981',
    accentBg: 'bg-green-50 border-green-200',
    accentText: 'text-green-700',
  },
  {
    id: 'dragon',
    symbol: '🐉',
    branch: '辰',
    element: 'earth',
    polarity: 'yang',
    years: '1988, 2000, 2012, 2024',
    color: '#B45309',
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-800',
  },
  {
    id: 'snake',
    symbol: '🐍',
    branch: '巳',
    element: 'fire',
    polarity: 'yin',
    years: '1989, 2001, 2013, 2025',
    color: '#DC2626',
    accentBg: 'bg-red-50 border-red-200',
    accentText: 'text-red-700',
  },
  {
    id: 'horse',
    symbol: '🐎',
    branch: '午',
    element: 'fire',
    polarity: 'yang',
    years: '1990, 2002, 2014, 2026',
    color: '#EA580C',
    accentBg: 'bg-orange-50 border-orange-200',
    accentText: 'text-orange-700',
  },
  {
    id: 'goat',
    symbol: '🐐',
    branch: '未',
    element: 'earth',
    polarity: 'yin',
    years: '1991, 2003, 2015, 2027',
    color: '#CA8A04',
    accentBg: 'bg-yellow-50 border-yellow-200',
    accentText: 'text-yellow-800',
  },
  {
    id: 'monkey',
    symbol: '🐒',
    branch: '申',
    element: 'metal',
    polarity: 'yang',
    years: '1992, 2004, 2016, 2028',
    color: '#6366F1',
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
  },
  {
    id: 'rooster',
    symbol: '🐓',
    branch: '酉',
    element: 'metal',
    polarity: 'yin',
    years: '1993, 2005, 2017, 2029',
    color: '#4F46E5',
    accentBg: 'bg-violet-50 border-violet-200',
    accentText: 'text-violet-700',
  },
  {
    id: 'dog',
    symbol: '🐕',
    branch: '戌',
    element: 'earth',
    polarity: 'yang',
    years: '1994, 2006, 2018, 2030',
    color: '#92400E',
    accentBg: 'bg-orange-50 border-orange-200',
    accentText: 'text-orange-800',
  },
  {
    id: 'pig',
    symbol: '🐖',
    branch: '亥',
    element: 'water',
    polarity: 'yin',
    years: '1995, 2007, 2019, 2031',
    color: '#0284C7',
    accentBg: 'bg-sky-50 border-sky-200',
    accentText: 'text-sky-700',
  },
] as const;

export const WESTERN_ELEMENT_BADGE: Record<WesternElement, string> = {
  fire: 'bg-red-50 text-red-700 border-red-200',
  earth: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  air: 'bg-sky-50 text-sky-700 border-sky-200',
  water: 'bg-violet-50 text-violet-700 border-violet-200',
};

export const CHINESE_ELEMENT_BADGE: Record<ChineseElement, string> = {
  wood: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  fire: 'bg-red-50 text-red-700 border-red-200',
  earth: 'bg-amber-50 text-amber-800 border-amber-200',
  metal: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  water: 'bg-sky-50 text-sky-700 border-sky-200',
};

export type PairSynergyKey = 'same' | 'complementary' | 'dynamic';

export function getPairSynergy(
  mode: ZodiacMode,
  firstElement: string,
  secondElement: string
): PairSynergyKey {
  if (firstElement === secondElement) return 'same';
  if (mode === 'western') {
    const pair = [firstElement, secondElement].sort().join('+');
    if (pair === 'air+fire' || pair === 'earth+water') return 'complementary';
    return 'dynamic';
  }
  const generatingPairs = new Set([
    'fire+wood',
    'earth+fire',
    'earth+metal',
    'metal+water',
    'water+wood',
  ]);
  const pair = [firstElement, secondElement].sort().join('+');
  return generatingPairs.has(pair) ? 'complementary' : 'dynamic';
}
