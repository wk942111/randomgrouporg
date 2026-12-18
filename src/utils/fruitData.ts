import { shuffle } from '@/utils/random';

export type FruitCategory =
  | 'berry'
  | 'drupe'
  | 'citrus'
  | 'pome'
  | 'melon'
  | 'tropicalAggregate';

export type FruitClimate = 'tropical' | 'temperate' | 'subtropical';

export type FruitFlavor =
  | 'sweetTart'
  | 'refreshing'
  | 'richCreamy'
  | 'honeySweet'
  | 'mildAstringent';

export type FruitColor = 'red' | 'orange' | 'yellow' | 'green' | 'purple' | 'white';

export type FruitSeason = 'spring' | 'summer' | 'autumn' | 'winter' | 'yearRound';

export type ComboRole = 'base' | 'hero' | 'accent';

export interface FruitProfile {
  id: string;
  name: string;
  scientificName: string;
  emoji: string;
  color: FruitColor;
  fleshHex: string;
  flavor: FruitFlavor;
  category: FruitCategory;
  climate: FruitClimate;
  season: FruitSeason;
  comboRole: ComboRole;
}

export interface FruitFilter {
  category: FruitCategory | 'all';
  climate: FruitClimate | 'all';
  flavor: FruitFlavor | 'all';
  color: FruitColor | 'all';
}

export interface SmoothieComboSlot {
  role: ComboRole;
  fruit: FruitProfile;
}

export const FRUIT_CATEGORIES: readonly FruitCategory[] = [
  'berry',
  'drupe',
  'citrus',
  'pome',
  'melon',
  'tropicalAggregate',
] as const;

export const FRUIT_CLIMATES: readonly FruitClimate[] = [
  'tropical',
  'subtropical',
  'temperate',
] as const;

export const FRUIT_FLAVORS: readonly FruitFlavor[] = [
  'sweetTart',
  'refreshing',
  'richCreamy',
  'honeySweet',
  'mildAstringent',
] as const;

export const FRUIT_COLORS: readonly FruitColor[] = [
  'red',
  'orange',
  'yellow',
  'green',
  'purple',
  'white',
] as const;

export const COLOR_SWATCH_HEX: Record<FruitColor, string> = {
  red: '#E11D48',
  orange: '#F97316',
  yellow: '#EAB308',
  green: '#16A34A',
  purple: '#7C3AED',
  white: '#D6D3D1',
};

/** 126 global common and rare fruit botanical profiles (100% offline dataset) */
export const FRUITS: readonly FruitProfile[] = [
  // ── Berry (24) ──────────────────────────────────────────────────────────
  { id: 'strawberry', name: 'Strawberry', scientificName: 'Fragaria × ananassa', emoji: '🍓', color: 'red', fleshHex: '#F43F5E', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'spring', comboRole: 'hero' },
  { id: 'blueberry', name: 'Blueberry', scientificName: 'Vaccinium corymbosum', emoji: '🫐', color: 'purple', fleshHex: '#4F46E5', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'raspberry', name: 'Raspberry', scientificName: 'Rubus idaeus', emoji: '🍓', color: 'red', fleshHex: '#E11D48', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'blackberry', name: 'Blackberry', scientificName: 'Rubus fruticosus', emoji: '🫐', color: 'purple', fleshHex: '#4C1D95', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'cranberry', name: 'Cranberry', scientificName: 'Vaccinium macrocarpon', emoji: '🍒', color: 'red', fleshHex: '#BE123C', flavor: 'mildAstringent', category: 'berry', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'gooseberry', name: 'Gooseberry', scientificName: 'Ribes uva-crispa', emoji: '🍏', color: 'green', fleshHex: '#84CC16', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'red-currant', name: 'Red Currant', scientificName: 'Ribes rubrum', emoji: '🍒', color: 'red', fleshHex: '#DC2626', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'black-currant', name: 'Black Currant', scientificName: 'Ribes nigrum', emoji: '🫐', color: 'purple', fleshHex: '#581C87', flavor: 'mildAstringent', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'elderberry', name: 'Elderberry', scientificName: 'Sambucus nigra', emoji: '🫐', color: 'purple', fleshHex: '#3B0764', flavor: 'mildAstringent', category: 'berry', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'mulberry', name: 'Mulberry', scientificName: 'Morus nigra', emoji: '🫐', color: 'purple', fleshHex: '#6D28D9', flavor: 'honeySweet', category: 'berry', climate: 'subtropical', season: 'spring', comboRole: 'hero' },
  { id: 'bilberry', name: 'Bilberry', scientificName: 'Vaccinium myrtillus', emoji: '🫐', color: 'purple', fleshHex: '#4338CA', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'cloudberry', name: 'Cloudberry', scientificName: 'Rubus chamaemorus', emoji: '🟠', color: 'orange', fleshHex: '#F59E0B', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'lingonberry', name: 'Lingonberry', scientificName: 'Vaccinium vitis-idaea', emoji: '🍒', color: 'red', fleshHex: '#B91C1C', flavor: 'mildAstringent', category: 'berry', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'acai-berry', name: 'Acai Berry', scientificName: 'Euterpe oleracea', emoji: '🫐', color: 'purple', fleshHex: '#4C1D95', flavor: 'richCreamy', category: 'berry', climate: 'tropical', season: 'yearRound', comboRole: 'base' },
  { id: 'goji-berry', name: 'Goji Berry', scientificName: 'Lycium barbarum', emoji: '🍒', color: 'red', fleshHex: '#EA580C', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'boysenberry', name: 'Boysenberry', scientificName: 'Rubus ursinus × idaeus', emoji: '🫐', color: 'purple', fleshHex: '#6B21A8', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'loganberry', name: 'Loganberry', scientificName: 'Rubus × loganobaccus', emoji: '🍓', color: 'red', fleshHex: '#9F1239', flavor: 'sweetTart', category: 'berry', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'red-grape', name: 'Red Grape', scientificName: 'Vitis vinifera', emoji: '🍇', color: 'purple', fleshHex: '#9333EA', flavor: 'honeySweet', category: 'berry', climate: 'temperate', season: 'autumn', comboRole: 'hero' },
  { id: 'green-grape', name: 'Green Grape', scientificName: 'Vitis vinifera', emoji: '🍇', color: 'green', fleshHex: '#A3E635', flavor: 'refreshing', category: 'berry', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'kiwifruit', name: 'Kiwifruit', scientificName: 'Actinidia deliciosa', emoji: '🥝', color: 'green', fleshHex: '#65A30D', flavor: 'sweetTart', category: 'berry', climate: 'subtropical', season: 'autumn', comboRole: 'hero' },
  { id: 'golden-kiwi', name: 'Golden Kiwi', scientificName: 'Actinidia chinensis', emoji: '🥝', color: 'yellow', fleshHex: '#FACC15', flavor: 'honeySweet', category: 'berry', climate: 'subtropical', season: 'autumn', comboRole: 'hero' },
  { id: 'passion-fruit', name: 'Passion Fruit', scientificName: 'Passiflora edulis', emoji: '🟣', color: 'purple', fleshHex: '#F59E0B', flavor: 'sweetTart', category: 'berry', climate: 'tropical', season: 'summer', comboRole: 'accent' },
  { id: 'banana', name: 'Banana', scientificName: 'Musa acuminata', emoji: '🍌', color: 'yellow', fleshHex: '#FEF08A', flavor: 'richCreamy', category: 'berry', climate: 'tropical', season: 'yearRound', comboRole: 'base' },
  { id: 'guava', name: 'Guava', scientificName: 'Psidium guajava', emoji: '🍐', color: 'green', fleshHex: '#FDA4AF', flavor: 'honeySweet', category: 'berry', climate: 'tropical', season: 'winter', comboRole: 'hero' },

  // ── Drupe (22) ──────────────────────────────────────────────────────────
  { id: 'peach', name: 'Peach', scientificName: 'Prunus persica', emoji: '🍑', color: 'orange', fleshHex: '#FDBA74', flavor: 'honeySweet', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'white-peach', name: 'White Peach', scientificName: 'Prunus persica', emoji: '🍑', color: 'white', fleshHex: '#FEE2E2', flavor: 'honeySweet', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'donut-peach', name: 'Donut Peach', scientificName: 'Prunus persica var. platycarpa', emoji: '🍑', color: 'yellow', fleshHex: '#FDE68A', flavor: 'honeySweet', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'nectarine', name: 'Nectarine', scientificName: 'Prunus persica var. nucipersica', emoji: '🍑', color: 'orange', fleshHex: '#FB923C', flavor: 'sweetTart', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'plum', name: 'Plum', scientificName: 'Prunus domestica', emoji: '🟣', color: 'purple', fleshHex: '#F59E0B', flavor: 'sweetTart', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'mirabelle-plum', name: 'Mirabelle Plum', scientificName: 'Prunus domestica subsp. syriaca', emoji: '🟡', color: 'yellow', fleshHex: '#FDE047', flavor: 'honeySweet', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'damson-plum', name: 'Damson Plum', scientificName: 'Prunus domestica subsp. insititia', emoji: '🟣', color: 'purple', fleshHex: '#7E22CE', flavor: 'mildAstringent', category: 'drupe', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'apricot', name: 'Apricot', scientificName: 'Prunus armeniaca', emoji: '🍑', color: 'orange', fleshHex: '#F97316', flavor: 'sweetTart', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'sweet-cherry', name: 'Sweet Cherry', scientificName: 'Prunus avium', emoji: '🍒', color: 'red', fleshHex: '#B91C1C', flavor: 'honeySweet', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'sour-cherry', name: 'Sour Cherry', scientificName: 'Prunus cerasus', emoji: '🍒', color: 'red', fleshHex: '#DC2626', flavor: 'sweetTart', category: 'drupe', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'mango', name: 'Mango', scientificName: 'Mangifera indica', emoji: '🥭', color: 'orange', fleshHex: '#F59E0B', flavor: 'richCreamy', category: 'drupe', climate: 'tropical', season: 'summer', comboRole: 'base' },
  { id: 'coconut', name: 'Coconut', scientificName: 'Cocos nucifera', emoji: '🥥', color: 'white', fleshHex: '#F5F5F4', flavor: 'richCreamy', category: 'drupe', climate: 'tropical', season: 'yearRound', comboRole: 'base' },
  { id: 'olive', name: 'Olive', scientificName: 'Olea europaea', emoji: '🫒', color: 'green', fleshHex: '#65A30D', flavor: 'mildAstringent', category: 'drupe', climate: 'subtropical', season: 'autumn', comboRole: 'accent' },
  { id: 'date', name: 'Medjool Date', scientificName: 'Phoenix dactylifera', emoji: '🤎', color: 'orange', fleshHex: '#92400E', flavor: 'honeySweet', category: 'drupe', climate: 'subtropical', season: 'autumn', comboRole: 'base' },
  { id: 'lychee', name: 'Lychee', scientificName: 'Litchi chinensis', emoji: '🔴', color: 'white', fleshHex: '#FAF5FF', flavor: 'refreshing', category: 'drupe', climate: 'subtropical', season: 'summer', comboRole: 'hero' },
  { id: 'longan', name: 'Longan', scientificName: 'Dimocarpus longan', emoji: '🟤', color: 'white', fleshHex: '#F3F4F6', flavor: 'honeySweet', category: 'drupe', climate: 'subtropical', season: 'summer', comboRole: 'hero' },
  { id: 'rambutan', name: 'Rambutan', scientificName: 'Nephelium lappaceum', emoji: '🔴', color: 'red', fleshHex: '#F8FAFC', flavor: 'refreshing', category: 'drupe', climate: 'tropical', season: 'summer', comboRole: 'hero' },
  { id: 'jujube', name: 'Jujube', scientificName: 'Ziziphus jujuba', emoji: '🍎', color: 'red', fleshHex: '#FEF3C7', flavor: 'honeySweet', category: 'drupe', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'loquat', name: 'Loquat', scientificName: 'Eriobotrya japonica', emoji: '🟠', color: 'orange', fleshHex: '#FBBF24', flavor: 'sweetTart', category: 'drupe', climate: 'subtropical', season: 'spring', comboRole: 'hero' },
  { id: 'acerola-cherry', name: 'Acerola Cherry', scientificName: 'Malpighia emarginata', emoji: '🍒', color: 'red', fleshHex: '#EF4444', flavor: 'sweetTart', category: 'drupe', climate: 'tropical', season: 'summer', comboRole: 'accent' },
  { id: 'avocado', name: 'Avocado', scientificName: 'Persea americana', emoji: '🥑', color: 'green', fleshHex: '#BEF264', flavor: 'richCreamy', category: 'drupe', climate: 'subtropical', season: 'yearRound', comboRole: 'base' },
  { id: 'sloe-berry', name: 'Sloe Berry', scientificName: 'Prunus spinosa', emoji: '🫐', color: 'purple', fleshHex: '#312E81', flavor: 'mildAstringent', category: 'drupe', climate: 'temperate', season: 'autumn', comboRole: 'accent' },

  // ── Citrus (20) ─────────────────────────────────────────────────────────
  { id: 'sweet-orange', name: 'Sweet Orange', scientificName: 'Citrus × sinensis', emoji: '🍊', color: 'orange', fleshHex: '#FB923C', flavor: 'sweetTart', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'base' },
  { id: 'blood-orange', name: 'Blood Orange', scientificName: 'Citrus × sinensis', emoji: '🍊', color: 'red', fleshHex: '#BE123C', flavor: 'sweetTart', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'hero' },
  { id: 'navel-orange', name: 'Navel Orange', scientificName: 'Citrus × sinensis', emoji: '🍊', color: 'orange', fleshHex: '#F97316', flavor: 'honeySweet', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'base' },
  { id: 'lemon', name: 'Lemon', scientificName: 'Citrus × limon', emoji: '🍋', color: 'yellow', fleshHex: '#FDE047', flavor: 'sweetTart', category: 'citrus', climate: 'subtropical', season: 'yearRound', comboRole: 'accent' },
  { id: 'meyer-lemon', name: 'Meyer Lemon', scientificName: 'Citrus × meyeri', emoji: '🍋', color: 'yellow', fleshHex: '#FACC15', flavor: 'sweetTart', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'accent' },
  { id: 'lime', name: 'Persian Lime', scientificName: 'Citrus × latifolia', emoji: '🍈', color: 'green', fleshHex: '#A3E635', flavor: 'refreshing', category: 'citrus', climate: 'tropical', season: 'yearRound', comboRole: 'accent' },
  { id: 'key-lime', name: 'Key Lime', scientificName: 'Citrus × aurantiifolia', emoji: '🍈', color: 'green', fleshHex: '#BEF264', flavor: 'sweetTart', category: 'citrus', climate: 'tropical', season: 'summer', comboRole: 'accent' },
  { id: 'grapefruit', name: 'Ruby Grapefruit', scientificName: 'Citrus × paradisi', emoji: '🍊', color: 'red', fleshHex: '#FB7185', flavor: 'mildAstringent', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'hero' },
  { id: 'pomelo', name: 'Pomelo', scientificName: 'Citrus maxima', emoji: '🍋', color: 'yellow', fleshHex: '#FEF08A', flavor: 'refreshing', category: 'citrus', climate: 'tropical', season: 'autumn', comboRole: 'hero' },
  { id: 'mandarin', name: 'Mandarin', scientificName: 'Citrus reticulata', emoji: '🍊', color: 'orange', fleshHex: '#FB923C', flavor: 'honeySweet', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'hero' },
  { id: 'tangerine', name: 'Tangerine', scientificName: 'Citrus tangerina', emoji: '🍊', color: 'orange', fleshHex: '#EA580C', flavor: 'honeySweet', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'hero' },
  { id: 'clementine', name: 'Clementine', scientificName: 'Citrus × clementina', emoji: '🍊', color: 'orange', fleshHex: '#F97316', flavor: 'honeySweet', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'base' },
  { id: 'satsuma', name: 'Satsuma', scientificName: 'Citrus unshiu', emoji: '🍊', color: 'orange', fleshHex: '#FB923C', flavor: 'refreshing', category: 'citrus', climate: 'subtropical', season: 'autumn', comboRole: 'base' },
  { id: 'yuzu', name: 'Yuzu', scientificName: 'Citrus junos', emoji: '🍋', color: 'yellow', fleshHex: '#FDE047', flavor: 'sweetTart', category: 'citrus', climate: 'temperate', season: 'winter', comboRole: 'accent' },
  { id: 'kumquat', name: 'Kumquat', scientificName: 'Citrus japonica', emoji: '🍊', color: 'orange', fleshHex: '#F59E0B', flavor: 'sweetTart', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'accent' },
  { id: 'calamansi', name: 'Calamansi', scientificName: 'Citrus × microcarpa', emoji: '🍈', color: 'green', fleshHex: '#FB923C', flavor: 'sweetTart', category: 'citrus', climate: 'tropical', season: 'yearRound', comboRole: 'accent' },
  { id: 'bergamot', name: 'Bergamot', scientificName: 'Citrus bergamia', emoji: '🍋', color: 'yellow', fleshHex: '#D9F99D', flavor: 'mildAstringent', category: 'citrus', climate: 'subtropical', season: 'winter', comboRole: 'accent' },
  { id: 'buddhas-hand', name: "Buddha's Hand", scientificName: 'Citrus medica var. sarcodactylis', emoji: '🍋', color: 'yellow', fleshHex: '#FEF9C3', flavor: 'mildAstringent', category: 'citrus', climate: 'subtropical', season: 'autumn', comboRole: 'accent' },
  { id: 'sudachi', name: 'Sudachi', scientificName: 'Citrus sudachi', emoji: '🍈', color: 'green', fleshHex: '#84CC16', flavor: 'refreshing', category: 'citrus', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'finger-lime', name: 'Finger Lime', scientificName: 'Citrus australasica', emoji: '🍈', color: 'green', fleshHex: '#A3E635', flavor: 'refreshing', category: 'citrus', climate: 'subtropical', season: 'autumn', comboRole: 'accent' },

  // ── Pome (18) ───────────────────────────────────────────────────────────
  { id: 'fuji-apple', name: 'Fuji Apple', scientificName: 'Malus domestica', emoji: '🍎', color: 'red', fleshHex: '#FEF3C7', flavor: 'honeySweet', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'granny-smith-apple', name: 'Granny Smith Apple', scientificName: 'Malus domestica', emoji: '🍏', color: 'green', fleshHex: '#ECFCCB', flavor: 'sweetTart', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'honeycrisp-apple', name: 'Honeycrisp Apple', scientificName: 'Malus domestica', emoji: '🍎', color: 'red', fleshHex: '#FEF9C3', flavor: 'refreshing', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'gala-apple', name: 'Gala Apple', scientificName: 'Malus domestica', emoji: '🍎', color: 'red', fleshHex: '#FEF3C7', flavor: 'honeySweet', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'golden-delicious-apple', name: 'Golden Delicious Apple', scientificName: 'Malus domestica', emoji: '🍏', color: 'yellow', fleshHex: '#FEF08A', flavor: 'honeySweet', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'bartlett-pear', name: 'Bartlett Pear', scientificName: 'Pyrus communis', emoji: '🍐', color: 'yellow', fleshHex: '#FEF9C3', flavor: 'honeySweet', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'bosc-pear', name: 'Bosc Pear', scientificName: 'Pyrus communis', emoji: '🍐', color: 'orange', fleshHex: '#FDE68A', flavor: 'honeySweet', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'hero' },
  { id: 'asian-pear', name: 'Asian Pear', scientificName: 'Pyrus pyrifolia', emoji: '🍐', color: 'yellow', fleshHex: '#FAFAF9', flavor: 'refreshing', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },
  { id: 'red-anjou-pear', name: 'Red Anjou Pear', scientificName: 'Pyrus communis', emoji: '🍐', color: 'red', fleshHex: '#FEF9C3', flavor: 'refreshing', category: 'pome', climate: 'temperate', season: 'winter', comboRole: 'hero' },
  { id: 'quince', name: 'Quince', scientificName: 'Cydonia oblonga', emoji: '🍐', color: 'yellow', fleshHex: '#FDE047', flavor: 'mildAstringent', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'medlar', name: 'Medlar', scientificName: 'Mespilus germanica', emoji: '🟤', color: 'orange', fleshHex: '#B45309', flavor: 'richCreamy', category: 'pome', climate: 'temperate', season: 'winter', comboRole: 'accent' },
  { id: 'crabapple', name: 'Crabapple', scientificName: 'Malus sylvestris', emoji: '🍎', color: 'red', fleshHex: '#FCA5A5', flavor: 'mildAstringent', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'hawthorn-berry', name: 'Hawthorn Berry', scientificName: 'Crataegus pinnatifida', emoji: '🍒', color: 'red', fleshHex: '#F87171', flavor: 'sweetTart', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'rowan-berry', name: 'Rowan Berry', scientificName: 'Sorbus aucuparia', emoji: '🟠', color: 'orange', fleshHex: '#EA580C', flavor: 'mildAstringent', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'serviceberry', name: 'Serviceberry', scientificName: 'Amelanchier alnifolia', emoji: '🫐', color: 'purple', fleshHex: '#6D28D9', flavor: 'honeySweet', category: 'pome', climate: 'temperate', season: 'summer', comboRole: 'accent' },
  { id: 'chokeberry', name: 'Chokeberry (Aronia)', scientificName: 'Aronia melanocarpa', emoji: '🫐', color: 'purple', fleshHex: '#3B0764', flavor: 'mildAstringent', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'rose-hip', name: 'Rose Hip', scientificName: 'Rosa canina', emoji: '🍒', color: 'red', fleshHex: '#DC2626', flavor: 'sweetTart', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'accent' },
  { id: 'white-pear', name: 'Ya Pear (White Pear)', scientificName: 'Pyrus × bretschneideri', emoji: '🍐', color: 'white', fleshHex: '#F5F5F4', flavor: 'refreshing', category: 'pome', climate: 'temperate', season: 'autumn', comboRole: 'base' },

  // ── Melon (18) ──────────────────────────────────────────────────────────
  { id: 'watermelon', name: 'Watermelon', scientificName: 'Citrullus lanatus', emoji: '🍉', color: 'red', fleshHex: '#F43F5E', flavor: 'refreshing', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'yellow-watermelon', name: 'Yellow Watermelon', scientificName: 'Citrullus lanatus', emoji: '🍉', color: 'yellow', fleshHex: '#FACC15', flavor: 'honeySweet', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'cantaloupe', name: 'Cantaloupe', scientificName: 'Cucumis melo var. cantalupensis', emoji: '🍈', color: 'orange', fleshHex: '#FB923C', flavor: 'honeySweet', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'honeydew-melon', name: 'Honeydew Melon', scientificName: 'Cucumis melo Inodorus', emoji: '🍈', color: 'green', fleshHex: '#BBF7D0', flavor: 'refreshing', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'galia-melon', name: 'Galia Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'green', fleshHex: '#D9F99D', flavor: 'honeySweet', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'canary-melon', name: 'Canary Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'yellow', fleshHex: '#FEF9C3', flavor: 'refreshing', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'crenshaw-melon', name: 'Crenshaw Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'orange', fleshHex: '#FDBA74', flavor: 'honeySweet', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'hero' },
  { id: 'casaba-melon', name: 'Casaba Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'white', fleshHex: '#F5F5F4', flavor: 'refreshing', category: 'melon', climate: 'subtropical', season: 'autumn', comboRole: 'base' },
  { id: 'charentais-melon', name: 'Charentais Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'orange', fleshHex: '#F97316', flavor: 'honeySweet', category: 'melon', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'hami-melon', name: 'Hami Melon', scientificName: 'Cucumis melo var. saccharinus', emoji: '🍈', color: 'orange', fleshHex: '#FDBA74', flavor: 'honeySweet', category: 'melon', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'horned-melon', name: 'Horned Melon (Kiwano)', scientificName: 'Cucumis metuliferus', emoji: '🍈', color: 'green', fleshHex: '#84CC16', flavor: 'refreshing', category: 'melon', climate: 'tropical', season: 'autumn', comboRole: 'accent' },
  { id: 'winter-melon', name: 'Winter Melon', scientificName: 'Benincasa hispida', emoji: '🍈', color: 'white', fleshHex: '#F3F4F6', flavor: 'refreshing', category: 'melon', climate: 'tropical', season: 'autumn', comboRole: 'base' },
  { id: 'korean-melon', name: 'Korean Melon (Chamoe)', scientificName: 'Cucumis melo var. makuwa', emoji: '🍈', color: 'yellow', fleshHex: '#FEFCE8', flavor: 'refreshing', category: 'melon', climate: 'temperate', season: 'summer', comboRole: 'hero' },
  { id: 'santa-claus-melon', name: 'Santa Claus Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'green', fleshHex: '#ECFCCB', flavor: 'honeySweet', category: 'melon', climate: 'subtropical', season: 'winter', comboRole: 'base' },
  { id: 'sugar-kiss-melon', name: 'Sugar Kiss Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'orange', fleshHex: '#FB923C', flavor: 'honeySweet', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'hero' },
  { id: 'persian-melon', name: 'Persian Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'orange', fleshHex: '#FDBA74', flavor: 'refreshing', category: 'melon', climate: 'subtropical', season: 'summer', comboRole: 'base' },
  { id: 'pepino-melon', name: 'Pepino Melon', scientificName: 'Solanum muricatum', emoji: '🍈', color: 'yellow', fleshHex: '#FDE68A', flavor: 'refreshing', category: 'melon', climate: 'subtropical', season: 'autumn', comboRole: 'hero' },
  { id: 'yubari-melon', name: 'Yubari King Melon', scientificName: 'Cucumis melo', emoji: '🍈', color: 'orange', fleshHex: '#F97316', flavor: 'richCreamy', category: 'melon', climate: 'temperate', season: 'summer', comboRole: 'hero' },

  // ── Tropical Aggregate & Exotic Tropical (24) ───────────────────────────
  { id: 'pineapple', name: 'Pineapple', scientificName: 'Ananas comosus', emoji: '🍍', color: 'yellow', fleshHex: '#FACC15', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'tropical', season: 'yearRound', comboRole: 'hero' },
  { id: 'dragon-fruit-white', name: 'White Dragon Fruit (Pitaya)', scientificName: 'Selenicereus undatus', emoji: '🐉', color: 'white', fleshHex: '#F8FAFC', flavor: 'refreshing', category: 'tropicalAggregate', climate: 'tropical', season: 'summer', comboRole: 'base' },
  { id: 'dragon-fruit-red', name: 'Red Dragon Fruit', scientificName: 'Selenicereus costaricensis', emoji: '🐉', color: 'purple', fleshHex: '#DB2777', flavor: 'refreshing', category: 'tropicalAggregate', climate: 'tropical', season: 'summer', comboRole: 'hero' },
  { id: 'durian', name: 'Durian', scientificName: 'Durio zibethinus', emoji: '🟡', color: 'yellow', fleshHex: '#FDE047', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'tropical', season: 'summer', comboRole: 'base' },
  { id: 'jackfruit', name: 'Jackfruit', scientificName: 'Artocarpus heterophyllus', emoji: '🟡', color: 'yellow', fleshHex: '#FBBF24', flavor: 'honeySweet', category: 'tropicalAggregate', climate: 'tropical', season: 'summer', comboRole: 'hero' },
  { id: 'soursop', name: 'Soursop (Guanabana)', scientificName: 'Annona muricata', emoji: '🍈', color: 'white', fleshHex: '#F5F5F4', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'tropical', season: 'yearRound', comboRole: 'base' },
  { id: 'cherimoya', name: 'Cherimoya', scientificName: 'Annona cherimola', emoji: '🍏', color: 'white', fleshHex: '#FAFAF9', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'subtropical', season: 'winter', comboRole: 'base' },
  { id: 'sugar-apple', name: 'Sugar Apple (Sweetsop)', scientificName: 'Annona squamosa', emoji: '🍏', color: 'white', fleshHex: '#F8FAFC', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'tropical', season: 'autumn', comboRole: 'base' },
  { id: 'mangosteen', name: 'Mangosteen', scientificName: 'Garcinia mangostana', emoji: '🟣', color: 'purple', fleshHex: '#FAFAF9', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'tropical', season: 'summer', comboRole: 'hero' },
  { id: 'starfruit', name: 'Starfruit (Carambola)', scientificName: 'Averrhoa carambola', emoji: '⭐', color: 'yellow', fleshHex: '#FDE047', flavor: 'refreshing', category: 'tropicalAggregate', climate: 'tropical', season: 'autumn', comboRole: 'accent' },
  { id: 'papaya', name: 'Papaya', scientificName: 'Carica papaya', emoji: '🥭', color: 'orange', fleshHex: '#FB923C', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'tropical', season: 'yearRound', comboRole: 'base' },
  { id: 'fig', name: 'Black Mission Fig', scientificName: 'Ficus carica', emoji: '🟣', color: 'purple', fleshHex: '#BE123C', flavor: 'honeySweet', category: 'tropicalAggregate', climate: 'subtropical', season: 'autumn', comboRole: 'hero' },
  { id: 'pomegranate', name: 'Pomegranate', scientificName: 'Punica granatum', emoji: '🍎', color: 'red', fleshHex: '#BE123C', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'subtropical', season: 'autumn', comboRole: 'accent' },
  { id: 'breadfruit', name: 'Breadfruit', scientificName: 'Artocarpus altilis', emoji: '🍈', color: 'white', fleshHex: '#FEF3C7', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'tropical', season: 'summer', comboRole: 'base' },
  { id: 'salak', name: 'Salak (Snake Fruit)', scientificName: 'Salacca zalacca', emoji: '🟤', color: 'white', fleshHex: '#FEF9C3', flavor: 'mildAstringent', category: 'tropicalAggregate', climate: 'tropical', season: 'yearRound', comboRole: 'accent' },
  { id: 'sapodilla', name: 'Sapodilla', scientificName: 'Manilkara zapota', emoji: '🟤', color: 'orange', fleshHex: '#D97706', flavor: 'honeySweet', category: 'tropicalAggregate', climate: 'tropical', season: 'winter', comboRole: 'base' },
  { id: 'star-apple', name: 'Star Apple (Caimito)', scientificName: 'Chrysophyllum cainito', emoji: '🟣', color: 'purple', fleshHex: '#E9D5FF', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'tropical', season: 'spring', comboRole: 'hero' },
  { id: 'tamarind', name: 'Tamarind', scientificName: 'Tamarindus indica', emoji: '🟤', color: 'orange', fleshHex: '#92400E', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'tropical', season: 'spring', comboRole: 'accent' },
  { id: 'jabuticaba', name: 'Jabuticaba', scientificName: 'Plinia cauliflora', emoji: '🫐', color: 'purple', fleshHex: '#F3E8FF', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'tropical', season: 'spring', comboRole: 'accent' },
  { id: 'feijoa', name: 'Feijoa (Pineapple Guava)', scientificName: 'Feijoa sellowiana', emoji: '🍏', color: 'green', fleshHex: '#FEF9C3', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'subtropical', season: 'autumn', comboRole: 'hero' },
  { id: 'persimmon', name: 'Persimmon (Fuyu)', scientificName: 'Diospyros kaki', emoji: '🍊', color: 'orange', fleshHex: '#F97316', flavor: 'honeySweet', category: 'tropicalAggregate', climate: 'subtropical', season: 'autumn', comboRole: 'hero' },
  { id: 'langsat', name: 'Langsat (Duku)', scientificName: 'Lansium domesticum', emoji: '🟡', color: 'white', fleshHex: '#F5F5F4', flavor: 'sweetTart', category: 'tropicalAggregate', climate: 'tropical', season: 'autumn', comboRole: 'hero' },
  { id: 'miracle-fruit', name: 'Miracle Fruit', scientificName: 'Synsepalum dulcificum', emoji: '🍒', color: 'red', fleshHex: '#EF4444', flavor: 'mildAstringent', category: 'tropicalAggregate', climate: 'tropical', season: 'yearRound', comboRole: 'accent' },
  { id: 'custard-apple', name: 'Custard Apple', scientificName: 'Annona reticulata', emoji: '🍏', color: 'white', fleshHex: '#FEFCE8', flavor: 'richCreamy', category: 'tropicalAggregate', climate: 'tropical', season: 'winter', comboRole: 'base' },
];

export function filterFruits(filter: FruitFilter): FruitProfile[] {
  return FRUITS.filter((fruit) => {
    if (filter.category !== 'all' && fruit.category !== filter.category) return false;
    if (filter.climate !== 'all' && fruit.climate !== filter.climate) return false;
    if (filter.flavor !== 'all' && fruit.flavor !== filter.flavor) return false;
    if (filter.color !== 'all' && fruit.color !== filter.color) return false;
    return true;
  });
}

/** Draw k unique fruits without replacement using Fisher-Yates shuffle over Web Crypto */
export function drawUniqueFruits(pool: readonly FruitProfile[], count: number): FruitProfile[] {
  if (pool.length === 0 || count <= 0) return [];
  const capped = Math.min(count, pool.length);
  return shuffle(pool).slice(0, capped);
}

/**
 * Draw a 3-part smoothie / dessert blind-box combo (Base + Hero + Accent).
 * Prefers matching role from the filtered pool; gracefully fills any missing role
 * with another unique fruit from the remaining filtered pool.
 */
export function drawSmoothieCombo(pool: readonly FruitProfile[]): SmoothieComboSlot[] {
  if (pool.length === 0) return [];
  const roles: ComboRole[] = ['base', 'hero', 'accent'];
  const usedIds = new Set<string>();
  const picked: (SmoothieComboSlot | null)[] = roles.map(() => null);

  roles.forEach((role, idx) => {
    const candidates = pool.filter((f) => f.comboRole === role && !usedIds.has(f.id));
    if (candidates.length > 0) {
      const chosen = shuffle(candidates)[0];
      usedIds.add(chosen.id);
      picked[idx] = { role, fruit: chosen };
    }
  });

  const remaining = shuffle(pool.filter((f) => !usedIds.has(f.id)));
  let cursor = 0;
  for (let i = 0; i < roles.length; i++) {
    if (!picked[i] && cursor < remaining.length) {
      picked[i] = { role: roles[i], fruit: remaining[cursor] };
      cursor += 1;
    }
  }

  return picked.filter((slot): slot is SmoothieComboSlot => slot !== null);
}
