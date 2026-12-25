import { randomInt } from '@/utils/random';

export type SlotKey = 'top' | 'bottom' | 'outerwear' | 'footwear' | 'accessories';

export type SeasonValue = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonFilter = 'all' | SeasonValue;

export type OccasionValue = 'work' | 'casual' | 'athleisure' | 'formal' | 'dateNight';
export type OccasionFilter = 'any' | OccasionValue;

export type StyleValue = 'minimalist' | 'streetwear' | 'vintage' | 'preppy' | 'techwear';
export type StyleFilter = 'any' | StyleValue;

export type ColorStrategy = 'neutralAccent' | 'monochrome' | 'complementary';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ColorFamily = 'neutral' | 'blue' | 'earth' | 'green' | 'warm' | 'berry';
export type ColorTone = 'light' | 'mid' | 'dark';

export interface ColorSwatch {
  id: string;
  hex: string;
  family: ColorFamily;
  tone: ColorTone;
  hue: number; // -1 for achromatic neutral
  isNeutral: boolean;
}

export interface GarmentTemplate {
  id: string;
  slot: SlotKey;
  seasons: readonly SeasonValue[];
  occasions: readonly OccasionValue[];
  styles: readonly StyleValue[];
  primaryStyle: StyleValue;
  colors: readonly string[];
}

export interface OutfitPiece {
  slot: SlotKey;
  itemId: string;
  colorId: string;
  hex: string;
  primaryStyle: StyleValue;
}

export type OutfitMap = Record<SlotKey, OutfitPiece>;
export type LockMap = Record<SlotKey, boolean>;

export interface OutfitFilters {
  season: SeasonFilter;
  occasion: OccasionFilter;
  style: StyleFilter;
  colorStrategy: ColorStrategy;
}

export interface HarmonySegment {
  role: 'base' | 'secondary' | 'accent';
  percent: number;
  colorId: string;
  hex: string;
  slots: SlotKey[];
}

export interface ColorHarmonySummary {
  ratingKey: 'balanced603010' | 'monochromeFlow' | 'contrastPop' | 'neutralClean';
  segments: HarmonySegment[];
  neutralCount: number;
  uniqueFamilies: number;
}

export interface CapsuleDayEntry {
  day: DayKey;
  outfit: OutfitMap;
  filters: OutfitFilters;
}

export const SLOT_KEYS: readonly SlotKey[] = [
  'top',
  'bottom',
  'outerwear',
  'footwear',
  'accessories',
];

export const SEASON_FILTERS: readonly SeasonFilter[] = [
  'all',
  'spring',
  'summer',
  'autumn',
  'winter',
];

export const OCCASION_FILTERS: readonly OccasionFilter[] = [
  'any',
  'work',
  'casual',
  'athleisure',
  'formal',
  'dateNight',
];

export const STYLE_FILTERS: readonly StyleFilter[] = [
  'any',
  'minimalist',
  'streetwear',
  'vintage',
  'preppy',
  'techwear',
];

export const COLOR_STRATEGIES: readonly ColorStrategy[] = [
  'neutralAccent',
  'monochrome',
  'complementary',
];

export const DAY_KEYS: readonly DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const COLOR_SWATCHES: Record<string, ColorSwatch> = {
  ivory: { id: 'ivory', hex: '#F4F1EA', family: 'neutral', tone: 'light', hue: -1, isNeutral: true },
  charcoal: { id: 'charcoal', hex: '#23272E', family: 'neutral', tone: 'dark', hue: -1, isNeutral: true },
  slate: { id: 'slate', hex: '#64707D', family: 'neutral', tone: 'mid', hue: -1, isNeutral: true },
  oatmeal: { id: 'oatmeal', hex: '#D8CCB8', family: 'neutral', tone: 'light', hue: 36, isNeutral: true },
  navy: { id: 'navy', hex: '#1F3452', family: 'blue', tone: 'dark', hue: 215, isNeutral: false },
  denim: { id: 'denim', hex: '#4C6E9B', family: 'blue', tone: 'mid', hue: 214, isNeutral: false },
  mistBlue: { id: 'mistBlue', hex: '#8FAAC4', family: 'blue', tone: 'light', hue: 210, isNeutral: false },
  cobalt: { id: 'cobalt', hex: '#2B57B8', family: 'blue', tone: 'mid', hue: 222, isNeutral: false },
  camel: { id: 'camel', hex: '#B98E5C', family: 'earth', tone: 'mid', hue: 32, isNeutral: false },
  espresso: { id: 'espresso', hex: '#4B362A', family: 'earth', tone: 'dark', hue: 22, isNeutral: false },
  sand: { id: 'sand', hex: '#DFC9A6', family: 'earth', tone: 'light', hue: 38, isNeutral: false },
  olive: { id: 'olive', hex: '#56694C', family: 'green', tone: 'dark', hue: 100, isNeutral: false },
  sage: { id: 'sage', hex: '#94AD9A', family: 'green', tone: 'light', hue: 135, isNeutral: false },
  terracotta: { id: 'terracotta', hex: '#B55B43', family: 'warm', tone: 'mid', hue: 13, isNeutral: false },
  ochre: { id: 'ochre', hex: '#D6A445', family: 'warm', tone: 'light', hue: 39, isNeutral: false },
  burgundy: { id: 'burgundy', hex: '#78293A', family: 'berry', tone: 'dark', hue: 347, isNeutral: false },
};

const ALL_SEASONS: readonly SeasonValue[] = ['spring', 'summer', 'autumn', 'winter'];
const COOL_SEASONS: readonly SeasonValue[] = ['spring', 'autumn', 'winter'];
const WARM_SEASONS: readonly SeasonValue[] = ['spring', 'summer', 'autumn'];
const COLD_SEASONS: readonly SeasonValue[] = ['autumn', 'winter'];

export const GARMENT_CATALOG: readonly GarmentTemplate[] = [
  // TOPS (10)
  {
    id: 'oxfordShirt',
    slot: 'top',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight', 'casual'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'preppy',
    colors: ['ivory', 'mistBlue', 'navy', 'oatmeal'],
  },
  {
    id: 'heavyweightTee',
    slot: 'top',
    seasons: WARM_SEASONS,
    occasions: ['casual', 'athleisure'],
    styles: ['minimalist', 'streetwear'],
    primaryStyle: 'streetwear',
    colors: ['ivory', 'charcoal', 'slate', 'olive', 'terracotta'],
  },
  {
    id: 'merinoTurtleneck',
    slot: 'top',
    seasons: COLD_SEASONS,
    occasions: ['work', 'formal', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['charcoal', 'oatmeal', 'espresso', 'burgundy', 'navy'],
  },
  {
    id: 'linenCampShirt',
    slot: 'top',
    seasons: ['spring', 'summer'],
    occasions: ['casual', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'vintage',
    colors: ['ivory', 'sand', 'sage', 'mistBlue', 'terracotta'],
  },
  {
    id: 'cableKnitSweater',
    slot: 'top',
    seasons: COLD_SEASONS,
    occasions: ['casual', 'work', 'dateNight'],
    styles: ['preppy', 'vintage'],
    primaryStyle: 'preppy',
    colors: ['oatmeal', 'navy', 'olive', 'burgundy', 'camel'],
  },
  {
    id: 'silkBlouse',
    slot: 'top',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['ivory', 'burgundy', 'navy', 'sand', 'slate'],
  },
  {
    id: 'boxyHoodie',
    slot: 'top',
    seasons: COOL_SEASONS,
    occasions: ['casual', 'athleisure'],
    styles: ['streetwear', 'techwear'],
    primaryStyle: 'streetwear',
    colors: ['charcoal', 'slate', 'olive', 'cobalt', 'oatmeal'],
  },
  {
    id: 'techMockNeck',
    slot: 'top',
    seasons: ALL_SEASONS,
    occasions: ['athleisure', 'casual'],
    styles: ['techwear', 'minimalist'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'slate', 'navy', 'olive', 'cobalt'],
  },
  {
    id: 'stripedBretonTop',
    slot: 'top',
    seasons: WARM_SEASONS,
    occasions: ['casual', 'work'],
    styles: ['preppy', 'vintage'],
    primaryStyle: 'vintage',
    colors: ['navy', 'ivory', 'denim', 'terracotta'],
  },
  {
    id: 'ribbedTank',
    slot: 'top',
    seasons: ['spring', 'summer'],
    occasions: ['casual', 'athleisure', 'dateNight'],
    styles: ['minimalist', 'streetwear'],
    primaryStyle: 'minimalist',
    colors: ['ivory', 'charcoal', 'sage', 'ochre', 'espresso'],
  },

  // BOTTOMS / DRESSES (10)
  {
    id: 'pleatedTrousers',
    slot: 'bottom',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['charcoal', 'navy', 'oatmeal', 'espresso', 'slate'],
  },
  {
    id: 'straightSelvedgeJeans',
    slot: 'bottom',
    seasons: ALL_SEASONS,
    occasions: ['casual', 'dateNight'],
    styles: ['vintage', 'streetwear', 'preppy'],
    primaryStyle: 'vintage',
    colors: ['denim', 'navy', 'charcoal', 'ivory'],
  },
  {
    id: 'tailoredChinos',
    slot: 'bottom',
    seasons: ALL_SEASONS,
    occasions: ['work', 'casual'],
    styles: ['preppy', 'minimalist'],
    primaryStyle: 'preppy',
    colors: ['oatmeal', 'sand', 'navy', 'olive', 'camel'],
  },
  {
    id: 'cargoParachutePants',
    slot: 'bottom',
    seasons: ALL_SEASONS,
    occasions: ['casual', 'athleisure'],
    styles: ['streetwear', 'techwear'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'olive', 'slate', 'sand'],
  },
  {
    id: 'satinMidiDress',
    slot: 'bottom',
    seasons: WARM_SEASONS,
    occasions: ['formal', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['burgundy', 'navy', 'espresso', 'sage', 'ivory'],
  },
  {
    id: 'techJoggerPants',
    slot: 'bottom',
    seasons: ALL_SEASONS,
    occasions: ['athleisure', 'casual'],
    styles: ['techwear', 'streetwear'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'slate', 'navy', 'olive'],
  },
  {
    id: 'corduroyWidePants',
    slot: 'bottom',
    seasons: COLD_SEASONS,
    occasions: ['casual', 'work', 'dateNight'],
    styles: ['vintage', 'preppy'],
    primaryStyle: 'vintage',
    colors: ['espresso', 'camel', 'olive', 'burgundy', 'oatmeal'],
  },
  {
    id: 'linenTailoredShorts',
    slot: 'bottom',
    seasons: ['summer', 'spring'],
    occasions: ['casual', 'athleisure'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['sand', 'oatmeal', 'navy', 'olive', 'ivory'],
  },
  {
    id: 'wrapMidiSkirt',
    slot: 'bottom',
    seasons: WARM_SEASONS,
    occasions: ['work', 'dateNight', 'casual'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'vintage',
    colors: ['camel', 'terracotta', 'navy', 'ivory', 'sage'],
  },
  {
    id: 'woolSuitTrousers',
    slot: 'bottom',
    seasons: COOL_SEASONS,
    occasions: ['formal', 'work'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['charcoal', 'navy', 'slate', 'espresso'],
  },

  // OUTERWEAR (10)
  {
    id: 'structuredBlazer',
    slot: 'outerwear',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['navy', 'charcoal', 'oatmeal', 'camel', 'espresso'],
  },
  {
    id: 'classicTrenchCoat',
    slot: 'outerwear',
    seasons: ['spring', 'autumn'],
    occasions: ['work', 'casual', 'dateNight', 'formal'],
    styles: ['minimalist', 'preppy', 'vintage'],
    primaryStyle: 'preppy',
    colors: ['camel', 'sand', 'olive', 'navy'],
  },
  {
    id: 'woolOvercoat',
    slot: 'outerwear',
    seasons: ['winter', 'autumn'],
    occasions: ['formal', 'work', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['charcoal', 'camel', 'espresso', 'navy', 'burgundy'],
  },
  {
    id: 'shellTechnicalJacket',
    slot: 'outerwear',
    seasons: COOL_SEASONS,
    occasions: ['athleisure', 'casual'],
    styles: ['techwear', 'streetwear'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'slate', 'olive', 'cobalt'],
  },
  {
    id: 'denimTruckerJacket',
    slot: 'outerwear',
    seasons: ['spring', 'autumn', 'summer'],
    occasions: ['casual', 'dateNight'],
    styles: ['vintage', 'streetwear'],
    primaryStyle: 'vintage',
    colors: ['denim', 'navy', 'ivory', 'charcoal'],
  },
  {
    id: 'overshirtShacket',
    slot: 'outerwear',
    seasons: ['spring', 'autumn', 'summer'],
    occasions: ['casual', 'work'],
    styles: ['minimalist', 'streetwear', 'vintage'],
    primaryStyle: 'streetwear',
    colors: ['olive', 'sand', 'slate', 'terracotta', 'navy'],
  },
  {
    id: 'croppedBomber',
    slot: 'outerwear',
    seasons: COOL_SEASONS,
    occasions: ['casual', 'athleisure', 'dateNight'],
    styles: ['streetwear', 'techwear'],
    primaryStyle: 'streetwear',
    colors: ['olive', 'charcoal', 'navy', 'burgundy'],
  },
  {
    id: 'quiltedPuffer',
    slot: 'outerwear',
    seasons: ['winter'],
    occasions: ['casual', 'athleisure'],
    styles: ['streetwear', 'techwear'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'slate', 'olive', 'cobalt', 'espresso'],
  },
  {
    id: 'knitCardigan',
    slot: 'outerwear',
    seasons: WARM_SEASONS,
    occasions: ['work', 'casual', 'dateNight'],
    styles: ['preppy', 'vintage', 'minimalist'],
    primaryStyle: 'preppy',
    colors: ['oatmeal', 'sage', 'navy', 'camel', 'ivory'],
  },
  {
    id: 'linenOvershirt',
    slot: 'outerwear',
    seasons: ['summer', 'spring'],
    occasions: ['casual', 'dateNight', 'work'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['ivory', 'sand', 'mistBlue', 'sage', 'oatmeal'],
  },

  // FOOTWEAR (10)
  {
    id: 'pennyLoafers',
    slot: 'footwear',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight', 'casual'],
    styles: ['preppy', 'minimalist', 'vintage'],
    primaryStyle: 'preppy',
    colors: ['espresso', 'charcoal', 'burgundy', 'camel'],
  },
  {
    id: 'minimalLeatherSneakers',
    slot: 'footwear',
    seasons: ALL_SEASONS,
    occasions: ['casual', 'work', 'athleisure'],
    styles: ['minimalist', 'streetwear', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['ivory', 'charcoal', 'oatmeal', 'slate'],
  },
  {
    id: 'chelseaBoots',
    slot: 'footwear',
    seasons: COOL_SEASONS,
    occasions: ['work', 'dateNight', 'formal', 'casual'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['charcoal', 'espresso', 'camel'],
  },
  {
    id: 'retroRunners',
    slot: 'footwear',
    seasons: ALL_SEASONS,
    occasions: ['athleisure', 'casual'],
    styles: ['streetwear', 'vintage'],
    primaryStyle: 'streetwear',
    colors: ['slate', 'oatmeal', 'navy', 'sage', 'terracotta'],
  },
  {
    id: 'trailTechSneakers',
    slot: 'footwear',
    seasons: ALL_SEASONS,
    occasions: ['athleisure', 'casual'],
    styles: ['techwear', 'streetwear'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'olive', 'slate', 'cobalt'],
  },
  {
    id: 'oxfordDerbies',
    slot: 'footwear',
    seasons: ALL_SEASONS,
    occasions: ['formal', 'work', 'dateNight'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'preppy',
    colors: ['charcoal', 'espresso', 'burgundy'],
  },
  {
    id: 'suedeDesertBoots',
    slot: 'footwear',
    seasons: COOL_SEASONS,
    occasions: ['casual', 'dateNight', 'work'],
    styles: ['vintage', 'preppy'],
    primaryStyle: 'vintage',
    colors: ['sand', 'camel', 'espresso', 'olive'],
  },
  {
    id: 'leatherSandals',
    slot: 'footwear',
    seasons: ['summer', 'spring'],
    occasions: ['casual', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['espresso', 'camel', 'charcoal', 'sand'],
  },
  {
    id: 'chunkySoleBoots',
    slot: 'footwear',
    seasons: COLD_SEASONS,
    occasions: ['casual', 'dateNight'],
    styles: ['streetwear', 'techwear'],
    primaryStyle: 'streetwear',
    colors: ['charcoal', 'espresso', 'olive'],
  },
  {
    id: 'slingbackFlats',
    slot: 'footwear',
    seasons: WARM_SEASONS,
    occasions: ['work', 'formal', 'dateNight'],
    styles: ['minimalist', 'vintage', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['charcoal', 'burgundy', 'ivory', 'camel'],
  },

  // ACCESSORIES (10)
  {
    id: 'leatherCrossbody',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['casual', 'work', 'dateNight'],
    styles: ['minimalist', 'vintage'],
    primaryStyle: 'minimalist',
    colors: ['espresso', 'charcoal', 'camel', 'burgundy', 'terracotta'],
  },
  {
    id: 'minimalAnalogWatch',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight', 'casual'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['slate', 'charcoal', 'navy', 'camel'],
  },
  {
    id: 'silkNeckScarf',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'dateNight', 'casual'],
    styles: ['vintage', 'preppy', 'minimalist'],
    primaryStyle: 'vintage',
    colors: ['burgundy', 'ochre', 'cobalt', 'terracotta', 'sage'],
  },
  {
    id: 'structuredTote',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['work', 'casual'],
    styles: ['minimalist', 'preppy'],
    primaryStyle: 'minimalist',
    colors: ['oatmeal', 'espresso', 'navy', 'olive', 'camel'],
  },
  {
    id: 'techSlingPack',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['athleisure', 'casual'],
    styles: ['techwear', 'streetwear'],
    primaryStyle: 'techwear',
    colors: ['charcoal', 'slate', 'olive', 'cobalt'],
  },
  {
    id: 'acetateSunglasses',
    slot: 'accessories',
    seasons: WARM_SEASONS,
    occasions: ['casual', 'dateNight', 'athleisure'],
    styles: ['minimalist', 'vintage', 'streetwear'],
    primaryStyle: 'vintage',
    colors: ['espresso', 'charcoal', 'camel', 'ochre'],
  },
  {
    id: 'cashmereScarf',
    slot: 'accessories',
    seasons: COLD_SEASONS,
    occasions: ['work', 'casual', 'formal', 'dateNight'],
    styles: ['minimalist', 'preppy', 'vintage'],
    primaryStyle: 'preppy',
    colors: ['camel', 'burgundy', 'oatmeal', 'navy', 'terracotta'],
  },
  {
    id: 'baseballCap',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['casual', 'athleisure'],
    styles: ['streetwear', 'preppy', 'techwear'],
    primaryStyle: 'streetwear',
    colors: ['navy', 'olive', 'charcoal', 'terracotta', 'cobalt'],
  },
  {
    id: 'ribbedBeanie',
    slot: 'accessories',
    seasons: COLD_SEASONS,
    occasions: ['casual', 'athleisure'],
    styles: ['streetwear', 'vintage', 'techwear'],
    primaryStyle: 'streetwear',
    colors: ['charcoal', 'ochre', 'olive', 'burgundy', 'oatmeal'],
  },
  {
    id: 'wovenLeatherBelt',
    slot: 'accessories',
    seasons: ALL_SEASONS,
    occasions: ['work', 'formal', 'casual', 'dateNight'],
    styles: ['preppy', 'minimalist', 'vintage'],
    primaryStyle: 'preppy',
    colors: ['espresso', 'camel', 'charcoal', 'burgundy'],
  },
];

/** 首屏确定性默认穿搭：不调用任何随机函数，确保 SSR 与 CSR 水合 100% 一致 */
export const DEFAULT_FILTERS: OutfitFilters = {
  season: 'all',
  occasion: 'work',
  style: 'minimalist',
  colorStrategy: 'neutralAccent',
};

export const DEFAULT_LOCKS: LockMap = {
  top: false,
  bottom: false,
  outerwear: false,
  footwear: false,
  accessories: false,
};

export const DEFAULT_OUTFIT: OutfitMap = {
  top: {
    slot: 'top',
    itemId: 'oxfordShirt',
    colorId: 'ivory',
    hex: COLOR_SWATCHES.ivory.hex,
    primaryStyle: 'preppy',
  },
  bottom: {
    slot: 'bottom',
    itemId: 'pleatedTrousers',
    colorId: 'charcoal',
    hex: COLOR_SWATCHES.charcoal.hex,
    primaryStyle: 'minimalist',
  },
  outerwear: {
    slot: 'outerwear',
    itemId: 'structuredBlazer',
    colorId: 'navy',
    hex: COLOR_SWATCHES.navy.hex,
    primaryStyle: 'minimalist',
  },
  footwear: {
    slot: 'footwear',
    itemId: 'pennyLoafers',
    colorId: 'espresso',
    hex: COLOR_SWATCHES.espresso.hex,
    primaryStyle: 'preppy',
  },
  accessories: {
    slot: 'accessories',
    itemId: 'silkNeckScarf',
    colorId: 'terracotta',
    hex: COLOR_SWATCHES.terracotta.hex,
    primaryStyle: 'vintage',
  },
};

function circularHueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function pickWeighted<T>(entries: readonly { item: T; weight: number }[]): T {
  let total = 0;
  for (const e of entries) {
    total += Math.max(1, e.weight);
  }
  const target = randomInt(total);
  let acc = 0;
  for (const e of entries) {
    acc += Math.max(1, e.weight);
    if (target < acc) return e.item;
  }
  return entries[entries.length - 1].item;
}

function getCandidates(slot: SlotKey, filters: OutfitFilters): GarmentTemplate[] {
  const bySlot = GARMENT_CATALOG.filter((g) => g.slot === slot);

  const matchSeason = (g: GarmentTemplate) =>
    filters.season === 'all' || g.seasons.includes(filters.season);
  const matchOccasion = (g: GarmentTemplate) =>
    filters.occasion === 'any' || g.occasions.includes(filters.occasion);
  const matchStyle = (g: GarmentTemplate) =>
    filters.style === 'any' || g.styles.includes(filters.style);

  // 逐级回退，保证任意筛选组合都有合理单品
  const strict = bySlot.filter((g) => matchSeason(g) && matchOccasion(g) && matchStyle(g));
  if (strict.length > 0) return strict;

  const noStyle = bySlot.filter((g) => matchSeason(g) && matchOccasion(g));
  if (noStyle.length > 0) return noStyle;

  const onlyOccasion = bySlot.filter((g) => matchOccasion(g));
  if (onlyOccasion.length > 0) return onlyOccasion;

  const onlySeason = bySlot.filter((g) => matchSeason(g));
  if (onlySeason.length > 0) return onlySeason;

  return bySlot;
}

function chooseColorForSlot(
  template: GarmentTemplate,
  slot: SlotKey,
  strategy: ColorStrategy,
  anchorFamily: ColorFamily,
  anchorHue: number,
  chosenSwatches: ColorSwatch[],
  avoidColorId?: string
): ColorSwatch {
  const available = template.colors
    .map((id) => COLOR_SWATCHES[id])
    .filter((s): s is ColorSwatch => Boolean(s));

  const chosenTones = new Set(chosenSwatches.map((s) => s.tone));
  const chosenNeutrals = chosenSwatches.filter((s) => s.isNeutral).length;
  const chosenNonNeutrals = chosenSwatches.filter((s) => !s.isNeutral);

  const weighted = available.map((swatch) => {
    let weight = 10;

    if (avoidColorId && swatch.id === avoidColorId && available.length > 1) {
      weight = Math.max(2, weight - 6);
    }

    if (strategy === 'neutralAccent') {
      if (slot === 'accessories') {
        // 配饰优先承担 10% 点缀色
        weight += swatch.isNeutral ? 4 : 30;
      } else if (slot === 'bottom' || slot === 'footwear') {
        // 下装与鞋履倾向于稳重中性打底
        weight += swatch.isNeutral ? 28 : swatch.family === anchorFamily ? 12 : 4;
      } else {
        // 上装与外套平衡中性与主色
        if (chosenNeutrals < 2) {
          weight += swatch.isNeutral ? 22 : 10;
        } else if (chosenNonNeutrals.length === 0) {
          weight += swatch.isNeutral ? 8 : 26;
        } else {
          weight += swatch.isNeutral ? 20 : swatch.family === anchorFamily ? 14 : 4;
        }
      }
    } else if (strategy === 'monochrome') {
      if (swatch.family === anchorFamily) {
        weight += chosenTones.has(swatch.tone) ? 20 : 38;
      } else if (swatch.isNeutral) {
        weight += 14;
      } else {
        weight += 2;
      }
    } else {
      // complementary: 鼓励 1 组互补/高对比色 + 中性色平衡
      if (slot === 'bottom' || slot === 'footwear') {
        weight += swatch.isNeutral ? 24 : 10;
      } else if (!swatch.isNeutral && anchorHue >= 0 && swatch.hue >= 0) {
        const dist = circularHueDistance(anchorHue, swatch.hue);
        if (dist >= 120 && dist <= 210) {
          weight += 36;
        } else if (dist <= 35) {
          weight += 16;
        } else {
          weight += 6;
        }
      } else if (!swatch.isNeutral) {
        weight += 22;
      } else {
        weight += 10;
      }
    }

    return { item: swatch, weight };
  });

  return pickWeighted(weighted);
}

/** 根据多维筛选条件、色彩策略与单槽位锁，使用 Web Crypto 生成完整 5 层穿搭 */
export function generateOutfit(
  filters: OutfitFilters,
  current: OutfitMap,
  locks: LockMap,
  singleSlotOnly?: SlotKey
): OutfitMap {
  const next: OutfitMap = { ...current };
  const targetSlots: SlotKey[] = singleSlotOnly
    ? [singleSlotOnly]
    : (['bottom', 'top', 'outerwear', 'footwear', 'accessories'] as SlotKey[]).filter(
        (slot) => !locks[slot]
      );

  if (targetSlots.length === 0) {
    return next;
  }

  // 收集已锁定或未重随槽位的色卡，作为色彩协调锚点
  const fixedSlots = SLOT_KEYS.filter((slot) => !targetSlots.includes(slot));
  const fixedSwatches = fixedSlots
    .map((slot) => COLOR_SWATCHES[current[slot].colorId])
    .filter((s): s is ColorSwatch => Boolean(s));

  const nonNeutralFixed = fixedSwatches.find((s) => !s.isNeutral);
  const families: ColorFamily[] = ['blue', 'earth', 'green', 'warm', 'berry', 'neutral'];
  const anchorFamily: ColorFamily = nonNeutralFixed
    ? nonNeutralFixed.family
    : filters.colorStrategy === 'monochrome'
      ? families[randomInt(families.length)]
      : families[randomInt(families.length - 1)];

  const familyRefSwatch = Object.values(COLOR_SWATCHES).find(
    (s) => s.family === anchorFamily && s.hue >= 0
  );
  const anchorHue = nonNeutralFixed
    ? nonNeutralFixed.hue
    : familyRefSwatch
      ? familyRefSwatch.hue
      : 215;

  const chosenSwatches: ColorSwatch[] = [...fixedSwatches];

  for (const slot of targetSlots) {
    const candidates = getCandidates(slot, filters);
    const currentPiece = current[slot];
    const weightedTemplates = candidates.map((tpl) => {
      // 尽量减少连续两次抽到完全一样的单品
      const repeatPenalty = tpl.id === currentPiece.itemId && candidates.length > 1 ? 3 : 12;
      const styleBoost = filters.style !== 'any' && tpl.primaryStyle === filters.style ? 6 : 0;
      return { item: tpl, weight: repeatPenalty + styleBoost };
    });

    const chosenTemplate = pickWeighted(weightedTemplates);
    const chosenColor = chooseColorForSlot(
      chosenTemplate,
      slot,
      filters.colorStrategy,
      anchorFamily,
      anchorHue,
      chosenSwatches,
      singleSlotOnly ? currentPiece.colorId : undefined
    );

    chosenSwatches.push(chosenColor);
    next[slot] = {
      slot,
      itemId: chosenTemplate.id,
      colorId: chosenColor.id,
      hex: chosenColor.hex,
      primaryStyle: chosenTemplate.primaryStyle,
    };
  }

  return next;
}

/** 实时解析当前 5 层穿搭的 60-30-10 色彩比例与和谐度 */
export function analyzeColorHarmony(
  outfit: OutfitMap,
  strategy: ColorStrategy
): ColorHarmonySummary {
  // 各槽位视觉面积权重（合计 100%）
  const slotArea: Record<SlotKey, number> = {
    bottom: 30,
    outerwear: 28,
    top: 22,
    footwear: 12,
    accessories: 8,
  };

  // 按 colorId 聚合并排序
  const buckets = new Map<
    string,
    { colorId: string; hex: string; isNeutral: boolean; family: ColorFamily; area: number; slots: SlotKey[] }
  >();

  let neutralCount = 0;
  const familySet = new Set<ColorFamily>();

  for (const slot of SLOT_KEYS) {
    const piece = outfit[slot];
    const swatch = COLOR_SWATCHES[piece.colorId] ?? COLOR_SWATCHES.charcoal;
    if (swatch.isNeutral) neutralCount += 1;
    familySet.add(swatch.family);

    const existing = buckets.get(swatch.id);
    if (existing) {
      existing.area += slotArea[slot];
      existing.slots.push(slot);
    } else {
      buckets.set(swatch.id, {
        colorId: swatch.id,
        hex: swatch.hex,
        isNeutral: swatch.isNeutral,
        family: swatch.family,
        area: slotArea[slot],
        slots: [slot],
      });
    }
  }

  // 将所有色块归入 3 层角色：Base（打底主面积）、Secondary（次主色）、Accent（点缀色）
  const sorted = Array.from(buckets.values()).sort((a, b) => {
    if (a.isNeutral !== b.isNeutral) return a.isNeutral ? -1 : 1;
    return b.area - a.area;
  });

  const baseGroup = sorted[0];
  const rest = sorted.slice(1);
  const accentGroup = rest.length > 0 ? rest[rest.length - 1] : baseGroup;
  const midGroups = rest.slice(0, Math.max(0, rest.length - 1));

  const baseSlots = [...baseGroup.slots];
  let basePct = baseGroup.area;
  const midSlots: SlotKey[] = [];
  let midPct = 0;
  let midColorId = baseGroup.colorId;
  let midHex = baseGroup.hex;

  if (midGroups.length > 0) {
    midColorId = midGroups[0].colorId;
    midHex = midGroups[0].hex;
    for (const m of midGroups) {
      if (m.isNeutral && basePct < 55) {
        basePct += m.area;
        baseSlots.push(...m.slots);
      } else {
        midPct += m.area;
        midSlots.push(...m.slots);
      }
    }
  }

  let accentPct = rest.length > 0 ? accentGroup.area : 0;
  const accentSlots = rest.length > 0 ? [...accentGroup.slots] : [];

  // 若 midPct 为 0 且有 2 种以上颜色，拆分保证 3 段条清晰可读
  if (midPct === 0 && accentPct > 10) {
    midPct = Math.round(accentPct * 0.65);
    accentPct = 100 - basePct - midPct;
    midColorId = accentGroup.colorId;
    midHex = accentGroup.hex;
  }

  const segments: HarmonySegment[] = [
    {
      role: 'base',
      percent: basePct,
      colorId: baseGroup.colorId,
      hex: baseGroup.hex,
      slots: baseSlots,
    },
  ];

  if (midPct > 0) {
    segments.push({
      role: 'secondary',
      percent: midPct,
      colorId: midColorId,
      hex: midHex,
      slots: midSlots.length > 0 ? midSlots : accentSlots,
    });
  }

  if (accentPct > 0) {
    segments.push({
      role: 'accent',
      percent: accentPct,
      colorId: accentGroup.colorId,
      hex: accentGroup.hex,
      slots: accentSlots,
    });
  }

  let ratingKey: ColorHarmonySummary['ratingKey'] = 'balanced603010';
  if (neutralCount === 5) {
    ratingKey = 'neutralClean';
  } else if (strategy === 'monochrome' || familySet.size <= 2) {
    ratingKey = 'monochromeFlow';
  } else if (strategy === 'complementary') {
    ratingKey = 'contrastPop';
  }

  return {
    ratingKey,
    segments,
    neutralCount,
    uniqueFamilies: familySet.size,
  };
}
