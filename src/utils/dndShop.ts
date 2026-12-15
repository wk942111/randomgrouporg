import { randomInt, shuffle } from '@/utils/random';

export type ShopType =
  | 'blacksmith'
  | 'alchemy'
  | 'magic'
  | 'tavern'
  | 'blackMarket'
  | 'leather'
  | 'scrolls'
  | 'general';

export type SettlementSize = 'village' | 'town' | 'city' | 'blackMarketHub';

export type ItemRarity = 'mundane' | 'common' | 'uncommon' | 'rare' | 'veryRare';

export type ItemCategory =
  | 'weapon'
  | 'armor'
  | 'shield'
  | 'ammunition'
  | 'potion'
  | 'reagent'
  | 'poison'
  | 'magicItem'
  | 'scroll'
  | 'focus'
  | 'gear'
  | 'tool'
  | 'clothing'
  | 'foodDrink'
  | 'lodging'
  | 'contraband';

export interface CatalogItem {
  id: string;
  name: string;
  shops: ShopType[];
  category: ItemCategory;
  rarity: ItemRarity;
  /** Base D&D 5e SRD price in copper pieces (1 GP = 100 CP, 1 SP = 10 CP) */
  baseCp: number;
  /** Weight in pounds (lb) */
  weightLb: number;
  /** Stock quantity range [min, max] */
  qtyRange: [number, number];
  /** Concise SRD mechanical tag (e.g. "1d8 slashing", "AC 14 + Dex", "2d4+2 HP") */
  srdTag?: string;
}

export interface SettlementConfig {
  id: SettlementSize;
  recommendedRange: [number, number];
  defaultStock: number;
  maxRarity: ItemRarity;
  varianceRange: [number, number];
  goldReserveRange: [number, number];
  goldCapGp: number;
  rarityWeights: Record<ItemRarity, number>;
}

export interface StockEntry {
  uid: string;
  item: CatalogItem;
  quantity: number;
  localVariance: number;
}

export interface ShopkeeperProfile {
  name: string;
  raceIndex: number;
  demeanorIndex: number;
  quirkIndex: number;
  goldReserveGp: number;
}

export interface GeneratedShop {
  shopType: ShopType;
  settlement: SettlementSize;
  shopName: string;
  shopkeeper: ShopkeeperProfile;
  rumorIndex: number;
  inventory: StockEntry[];
}

export interface FormattedPrice {
  totalCp: number;
  gp: number;
  sp: number;
  cp: number;
  formatted: string;
}

export const SHOP_TYPES: readonly ShopType[] = [
  'blacksmith',
  'alchemy',
  'magic',
  'tavern',
  'blackMarket',
  'leather',
  'scrolls',
  'general',
] as const;

export const SETTLEMENT_SIZES: readonly SettlementSize[] = [
  'village',
  'town',
  'city',
  'blackMarketHub',
] as const;

export const RARITY_ORDER: Record<ItemRarity, number> = {
  mundane: 0,
  common: 1,
  uncommon: 2,
  rare: 3,
  veryRare: 4,
};

export const MIN_STOCK_COUNT = 8;
export const MAX_STOCK_COUNT = 20;
export const MIN_PRICE_MULTIPLIER = 0.7;
export const MAX_PRICE_MULTIPLIER = 1.5;

export const PRICE_MULTIPLIER_PRESETS: readonly number[] = [0.7, 0.85, 1.0, 1.25, 1.5] as const;

export const SETTLEMENT_CONFIGS: Record<SettlementSize, SettlementConfig> = {
  village: {
    id: 'village',
    recommendedRange: [8, 10],
    defaultStock: 9,
    maxRarity: 'uncommon',
    varianceRange: [0.95, 1.15],
    goldReserveRange: [150, 500],
    goldCapGp: 500,
    rarityWeights: { mundane: 68, common: 26, uncommon: 6, rare: 0, veryRare: 0 },
  },
  town: {
    id: 'town',
    recommendedRange: [10, 14],
    defaultStock: 12,
    maxRarity: 'rare',
    varianceRange: [0.9, 1.1],
    goldReserveRange: [500, 2000],
    goldCapGp: 2000,
    rarityWeights: { mundane: 46, common: 30, uncommon: 18, rare: 6, veryRare: 0 },
  },
  city: {
    id: 'city',
    recommendedRange: [14, 20],
    defaultStock: 16,
    maxRarity: 'veryRare',
    varianceRange: [0.85, 1.2],
    goldReserveRange: [2500, 10000],
    goldCapGp: 10000,
    rarityWeights: { mundane: 28, common: 28, uncommon: 25, rare: 14, veryRare: 5 },
  },
  blackMarketHub: {
    id: 'blackMarketHub',
    recommendedRange: [8, 16],
    defaultStock: 12,
    maxRarity: 'veryRare',
    varianceRange: [0.75, 1.5],
    goldReserveRange: [1500, 15000],
    goldCapGp: 15000,
    rarityWeights: { mundane: 18, common: 22, uncommon: 28, rare: 22, veryRare: 10 },
  },
};

export const RACE_COUNT = 12;
export const DEMEANOR_COUNT = 8;
export const QUIRK_COUNT = 12;
export const RUMOR_COUNT = 12;

const SHOP_NAME_PARTS: Record<ShopType, { prefixes: readonly string[]; suffixes: readonly string[] }> = {
  blacksmith: {
    prefixes: ['Ember', 'Ironbound', 'Red', 'Hammerfall', 'Silver', 'Cinder', 'Oakhaven', 'Gilded', 'Blackstone', 'Forgefire'],
    suffixes: ['Anvil', 'Smithy', 'Armory', 'Hearth & Steel', 'Ironworks', 'Bladeworks', 'Bellows', 'Forge'],
  },
  alchemy: {
    prefixes: ['Copper', 'Verdant', 'Moonpetal', 'Amber', 'Distilled', 'Starlight', 'Brimstone', 'Saffron', 'Glass', 'Nightshade'],
    suffixes: ['Crucible', 'Apothecary', 'Alembic', 'Tinctures', 'Mortar & Pestle', 'Elixirs', 'Vial', 'Philters'],
  },
  magic: {
    prefixes: ['Astral', 'Whispering', 'Obsidian', 'Arcane', 'Luminous', 'Clockwork', 'Velvet', 'Prismatic', 'Eldritch', 'Runestone'],
    suffixes: ['Curios', 'Emporium', 'Oddities', 'Reliquary', 'Vault', 'Wonders', 'Bazaar', 'Cabinet'],
  },
  tavern: {
    prefixes: ['The Rusty', 'The Sleeping', 'The Gilded', 'The Wandering', 'The Copper', 'The Wayfarer’s', 'The Laughing', 'The Amber', 'The Broken', 'The Silver'],
    suffixes: ['Tankard', 'Griffin', 'Lantern', 'Stag', 'Barrel', 'Flagon', 'Hearth', 'Boar', 'Anchor', 'Minstrel'],
  },
  blackMarket: {
    prefixes: ['The Velvet', 'The Crooked', 'Shadowfen', 'Underbridge', 'The Quiet', 'Sable', 'Ratway', 'The False', 'Dusk', 'The Lockpick'],
    suffixes: ['Ledger', 'Exchange', 'Cellar', 'Fence', 'Den', 'Backroom', 'Syndicate', 'Consignment'],
  },
  leather: {
    prefixes: ['Staghide', 'Crimson', 'Thornstitch', 'Finegrain', 'Wayfarer', 'Gilded', 'Woven', 'Wolfpelt', 'Marrow', 'Saddleback'],
    suffixes: ['Tannery', 'Clothiers', 'Outfitter', 'Needle & Hide', 'Saddlery', 'Haberdashery', 'Draper', 'Leatherworks'],
  },
  scrolls: {
    prefixes: ['Inkwell', 'Vellum', 'Starquill', 'Aether', 'Ivory', 'Silverleaf', 'Archivist’s', 'Labyrinth', 'Quill & Wax', 'Runed'],
    suffixes: ['Scriptorium', 'Bookshop', 'Folio', 'Grimoires', 'Scrollworks', 'Bindery', 'Library', 'Athenaeum'],
  },
  general: {
    prefixes: ['Crossroads', 'Trailblazer', 'Coppercoin', 'Northgate', 'Caravan', 'Pioneers’', 'Riverbend', 'Sunstone', 'Stoutpack', 'Heartland'],
    suffixes: ['Provisions', 'Trading Post', 'Outpost', 'Supply Co.', 'Mercantile', 'Dry Goods', 'Depot', 'General Store'],
  },
};

const NPC_FIRST_NAMES: readonly string[] = [
  'Bramwell', 'Seraphina', 'Thorek', 'Lirael', 'Garrick', 'Nyx', 'Orin', 'Mirella',
  'Kaelen', 'Vespera', 'Durnan', 'Tamsin', 'Fendrel', 'Zara', 'Corvus', 'Hilda',
  'Balthazar', 'Pippin', 'Soren', 'Yelena', 'Rurik', 'Caelum', 'Nadia', 'Varek',
];

const NPC_LAST_NAMES: readonly string[] = [
  'Ironfoot', 'Thornwood', 'Copperkettle', 'Vane', 'Ashford', 'Brightquill', 'Duskwalker', 'Flintlock',
  'Goldweaver', 'Hearthstone', 'Kestrel', 'Mireborn', 'Nightbreeze', 'Oakhart', 'Quickfinger', 'Ravencrest',
  'Silvervein', 'Tallow', 'Underbough', 'Wickham', 'Blackburn', 'Coldwater', 'Mossback', 'Starling',
];

/**
 * D&D 5e SRD-inspired offline item catalog covering all 8 shop types and 5 rarity tiers.
 * Prices are stored in copper pieces (1 GP = 100 CP, 1 SP = 10 CP).
 */
export const ITEM_CATALOG: readonly CatalogItem[] = [
  // ======================== BLACKSMITH & ARMORY ========================
  { id: 'dagger', name: 'Dagger', shops: ['blacksmith', 'blackMarket', 'general'], category: 'weapon', rarity: 'mundane', baseCp: 200, weightLb: 1, qtyRange: [2, 8], srdTag: '1d4 piercing · Finesse' },
  { id: 'shortsword', name: 'Shortsword', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 1000, weightLb: 2, qtyRange: [1, 5], srdTag: '1d6 piercing · Light' },
  { id: 'longsword', name: 'Longsword', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 1500, weightLb: 3, qtyRange: [1, 4], srdTag: '1d8/1d10 slashing' },
  { id: 'battleaxe', name: 'Battleaxe', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 1000, weightLb: 4, qtyRange: [1, 4], srdTag: '1d8/1d10 slashing' },
  { id: 'warhammer', name: 'Warhammer', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 1500, weightLb: 2, qtyRange: [1, 4], srdTag: '1d8/1d10 bludgeoning' },
  { id: 'rapier', name: 'Rapier', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 2500, weightLb: 2, qtyRange: [1, 3], srdTag: '1d8 piercing · Finesse' },
  { id: 'greatsword', name: 'Greatsword', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 5000, weightLb: 6, qtyRange: [1, 2], srdTag: '2d6 slashing · Heavy' },
  { id: 'halberd', name: 'Halberd', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 2000, weightLb: 6, qtyRange: [1, 3], srdTag: '1d10 slashing · Reach' },
  { id: 'javelin', name: 'Javelin', shops: ['blacksmith', 'general'], category: 'weapon', rarity: 'mundane', baseCp: 50, weightLb: 2, qtyRange: [4, 12], srdTag: '1d6 piercing · Thrown' },
  { id: 'handaxe', name: 'Handaxe', shops: ['blacksmith', 'general'], category: 'weapon', rarity: 'mundane', baseCp: 500, weightLb: 2, qtyRange: [2, 6], srdTag: '1d6 slashing · Light' },
  { id: 'heavy-crossbow', name: 'Heavy Crossbow', shops: ['blacksmith'], category: 'weapon', rarity: 'mundane', baseCp: 5000, weightLb: 18, qtyRange: [1, 2], srdTag: '1d10 piercing · 100/400 ft' },
  { id: 'steel-shield', name: 'Steel Shield', shops: ['blacksmith'], category: 'shield', rarity: 'mundane', baseCp: 1000, weightLb: 6, qtyRange: [1, 5], srdTag: '+2 AC' },
  { id: 'chain-shirt', name: 'Chain Shirt', shops: ['blacksmith'], category: 'armor', rarity: 'mundane', baseCp: 5000, weightLb: 20, qtyRange: [1, 3], srdTag: 'AC 13 + Dex (max 2)' },
  { id: 'chain-mail', name: 'Chain Mail', shops: ['blacksmith'], category: 'armor', rarity: 'mundane', baseCp: 7500, weightLb: 55, qtyRange: [1, 2], srdTag: 'AC 16 · Str 13' },
  { id: 'breastplate', name: 'Breastplate', shops: ['blacksmith'], category: 'armor', rarity: 'common', baseCp: 40000, weightLb: 20, qtyRange: [1, 2], srdTag: 'AC 14 + Dex (max 2)' },
  { id: 'half-plate', name: 'Half Plate Armor', shops: ['blacksmith'], category: 'armor', rarity: 'common', baseCp: 75000, weightLb: 40, qtyRange: [1, 2], srdTag: 'AC 15 + Dex (max 2)' },
  { id: 'plate-armor', name: 'Full Plate Armor', shops: ['blacksmith'], category: 'armor', rarity: 'uncommon', baseCp: 150000, weightLb: 65, qtyRange: [1, 1], srdTag: 'AC 18 · Str 15' },
  { id: 'silvered-longsword', name: 'Silvered Longsword', shops: ['blacksmith', 'magic'], category: 'weapon', rarity: 'common', baseCp: 11500, weightLb: 3, qtyRange: [1, 2], srdTag: 'Silvered · 1d8/1d10' },
  { id: 'silvered-arrows', name: 'Silvered Arrows (10)', shops: ['blacksmith', 'general'], category: 'ammunition', rarity: 'common', baseCp: 10050, weightLb: 0.5, qtyRange: [1, 3], srdTag: 'Bypasses silver resist' },
  { id: 'smiths-tools', name: "Smith's Tools", shops: ['blacksmith', 'general'], category: 'tool', rarity: 'mundane', baseCp: 2000, weightLb: 8, qtyRange: [1, 3], srdTag: 'Artisan kit' },
  { id: 'weapon-plus-1', name: 'Weapon +1 (Longsword)', shops: ['blacksmith', 'magic'], category: 'weapon', rarity: 'uncommon', baseCp: 50000, weightLb: 3, qtyRange: [1, 1], srdTag: '+1 attack & damage' },
  { id: 'adamantine-chain', name: 'Adamantine Chain Mail', shops: ['blacksmith'], category: 'armor', rarity: 'uncommon', baseCp: 50000, weightLb: 55, qtyRange: [1, 1], srdTag: 'Crits become normal hits' },
  { id: 'mithral-shirt', name: 'Mithral Chain Shirt', shops: ['blacksmith', 'magic'], category: 'armor', rarity: 'uncommon', baseCp: 45000, weightLb: 10, qtyRange: [1, 1], srdTag: 'No stealth disadvantage' },
  { id: 'shield-plus-1', name: 'Shield +1', shops: ['blacksmith', 'magic'], category: 'shield', rarity: 'uncommon', baseCp: 48000, weightLb: 6, qtyRange: [1, 1], srdTag: '+3 AC total' },
  { id: 'flame-tongue', name: 'Flame Tongue Greatsword', shops: ['blacksmith', 'magic'], category: 'weapon', rarity: 'rare', baseCp: 350000, weightLb: 6, qtyRange: [1, 1], srdTag: '+2d6 fire · Attunement' },
  { id: 'armor-plus-1', name: 'Breastplate +1', shops: ['blacksmith'], category: 'armor', rarity: 'rare', baseCp: 280000, weightLb: 20, qtyRange: [1, 1], srdTag: 'AC 15 + Dex (max 2)' },
  { id: 'weapon-plus-2', name: 'Warhammer +2', shops: ['blacksmith'], category: 'weapon', rarity: 'rare', baseCp: 320000, weightLb: 2, qtyRange: [1, 1], srdTag: '+2 attack & damage' },
  { id: 'frost-brand', name: 'Frost Brand Longsword', shops: ['blacksmith', 'magic'], category: 'weapon', rarity: 'veryRare', baseCp: 1200000, weightLb: 3, qtyRange: [1, 1], srdTag: '+1d6 cold · Fire resist' },
  { id: 'dwarven-plate', name: 'Dwarven Plate', shops: ['blacksmith'], category: 'armor', rarity: 'veryRare', baseCp: 1600000, weightLb: 65, qtyRange: [1, 1], srdTag: 'AC 20 · Forced-move resist' },

  // ======================== ALCHEMY & APOTHECARY ========================
  { id: 'healing-potion', name: 'Potion of Healing', shops: ['alchemy', 'general', 'magic'], category: 'potion', rarity: 'common', baseCp: 5000, weightLb: 0.5, qtyRange: [2, 8], srdTag: '2d4 + 2 HP' },
  { id: 'antitoxin', name: 'Antitoxin (Vial)', shops: ['alchemy', 'general'], category: 'potion', rarity: 'mundane', baseCp: 5000, weightLb: 0.1, qtyRange: [2, 6], srdTag: 'Adv. vs poison (1 hr)' },
  { id: 'alchemists-fire', name: "Alchemist's Fire (Flask)", shops: ['alchemy', 'blackMarket'], category: 'reagent', rarity: 'mundane', baseCp: 5000, weightLb: 1, qtyRange: [1, 5], srdTag: '1d4 fire/turn' },
  { id: 'acid-vial', name: 'Acid (Vial)', shops: ['alchemy', 'blackMarket'], category: 'reagent', rarity: 'mundane', baseCp: 2500, weightLb: 1, qtyRange: [2, 6], srdTag: '2d6 acid · 20 ft' },
  { id: 'holy-water', name: 'Holy Water (Flask)', shops: ['alchemy', 'scrolls'], category: 'reagent', rarity: 'mundane', baseCp: 2500, weightLb: 1, qtyRange: [2, 6], srdTag: '2d6 radiant vs undead' },
  { id: 'healers-kit', name: "Healer's Kit", shops: ['alchemy', 'general'], category: 'gear', rarity: 'mundane', baseCp: 500, weightLb: 3, qtyRange: [2, 6], srdTag: '10 uses · Stabilize' },
  { id: 'herbalism-kit', name: 'Herbalism Kit', shops: ['alchemy', 'general'], category: 'tool', rarity: 'mundane', baseCp: 500, weightLb: 3, qtyRange: [1, 4], srdTag: 'Brew antitoxins & potions' },
  { id: 'alchemists-supplies', name: "Alchemist's Supplies", shops: ['alchemy'], category: 'tool', rarity: 'mundane', baseCp: 5000, weightLb: 8, qtyRange: [1, 3], srdTag: 'Glassware & reagents' },
  { id: 'glass-vials', name: 'Stoppered Glass Vials (5)', shops: ['alchemy'], category: 'reagent', rarity: 'mundane', baseCp: 500, weightLb: 0.5, qtyRange: [3, 10], srdTag: '4 oz capacity each' },
  { id: 'perfume-vial', name: 'Spiced Rosewater Perfume', shops: ['alchemy', 'leather'], category: 'reagent', rarity: 'mundane', baseCp: 500, weightLb: 0.2, qtyRange: [2, 6], srdTag: 'Aromatic distillate' },
  { id: 'oil-flask', name: 'Refined Lamp Oil (Flask)', shops: ['alchemy', 'general'], category: 'reagent', rarity: 'mundane', baseCp: 10, weightLb: 1, qtyRange: [4, 12], srdTag: '6 hr burn · 5 fire dmg' },
  { id: 'potion-climbing', name: 'Potion of Climbing', shops: ['alchemy'], category: 'potion', rarity: 'common', baseCp: 7500, weightLb: 0.5, qtyRange: [1, 4], srdTag: 'Climb speed (1 hr)' },
  { id: 'potion-greater-healing', name: 'Potion of Greater Healing', shops: ['alchemy', 'magic'], category: 'potion', rarity: 'uncommon', baseCp: 15000, weightLb: 0.5, qtyRange: [1, 4], srdTag: '4d4 + 4 HP' },
  { id: 'potion-water-breathing', name: 'Potion of Water Breathing', shops: ['alchemy'], category: 'potion', rarity: 'uncommon', baseCp: 18000, weightLb: 0.5, qtyRange: [1, 3], srdTag: 'Breathe underwater (1 hr)' },
  { id: 'potion-fire-breath', name: 'Potion of Fire Breath', shops: ['alchemy'], category: 'potion', rarity: 'uncommon', baseCp: 20000, weightLb: 0.5, qtyRange: [1, 2], srdTag: '4d6 fire cone (3 uses)' },
  { id: 'potion-resistance', name: 'Potion of Fire Resistance', shops: ['alchemy'], category: 'potion', rarity: 'uncommon', baseCp: 25000, weightLb: 0.5, qtyRange: [1, 2], srdTag: 'Damage resist (1 hr)' },
  { id: 'oil-slipperiness', name: 'Oil of Slipperiness', shops: ['alchemy', 'blackMarket'], category: 'potion', rarity: 'uncommon', baseCp: 22000, weightLb: 0.5, qtyRange: [1, 2], srdTag: 'Freedom of Movement' },
  { id: 'potion-giant-strength', name: 'Potion of Hill Giant Strength', shops: ['alchemy'], category: 'potion', rarity: 'uncommon', baseCp: 30000, weightLb: 0.5, qtyRange: [1, 2], srdTag: 'STR becomes 21 (1 hr)' },
  { id: 'potion-superior-healing', name: 'Potion of Superior Healing', shops: ['alchemy', 'magic'], category: 'potion', rarity: 'rare', baseCp: 50000, weightLb: 0.5, qtyRange: [1, 2], srdTag: '8d4 + 8 HP' },
  { id: 'potion-gaseous-form', name: 'Potion of Gaseous Form', shops: ['alchemy'], category: 'potion', rarity: 'rare', baseCp: 65000, weightLb: 0.5, qtyRange: [1, 1], srdTag: 'Cloud form (1 hr)' },
  { id: 'potion-heroism', name: 'Potion of Heroism', shops: ['alchemy'], category: 'potion', rarity: 'rare', baseCp: 75000, weightLb: 0.5, qtyRange: [1, 1], srdTag: '10 temp HP + Bless' },
  { id: 'potion-invisibility', name: 'Potion of Invisibility', shops: ['alchemy', 'blackMarket'], category: 'potion', rarity: 'veryRare', baseCp: 180000, weightLb: 0.5, qtyRange: [1, 1], srdTag: 'Invisible up to 1 hr' },
  { id: 'potion-supreme-healing', name: 'Potion of Supreme Healing', shops: ['alchemy'], category: 'potion', rarity: 'veryRare', baseCp: 150000, weightLb: 0.5, qtyRange: [1, 1], srdTag: '10d4 + 20 HP' },
  { id: 'oil-sharpness', name: 'Oil of Sharpness', shops: ['alchemy', 'blacksmith'], category: 'potion', rarity: 'veryRare', baseCp: 220000, weightLb: 0.5, qtyRange: [1, 1], srdTag: '+3 weapon bonus (1 hr)' },

  // ======================== MAGIC & ARCANE CURIOS ========================
  { id: 'arcane-crystal', name: 'Arcane Focus (Crystal)', shops: ['magic', 'scrolls'], category: 'focus', rarity: 'mundane', baseCp: 1000, weightLb: 1, qtyRange: [2, 6], srdTag: 'Spellcasting focus' },
  { id: 'arcane-orb', name: 'Arcane Focus (Orb)', shops: ['magic', 'scrolls'], category: 'focus', rarity: 'mundane', baseCp: 2000, weightLb: 3, qtyRange: [1, 4], srdTag: 'Spellcasting focus' },
  { id: 'arcane-wand', name: 'Arcane Focus (Yew Wand)', shops: ['magic', 'scrolls'], category: 'focus', rarity: 'mundane', baseCp: 1000, weightLb: 1, qtyRange: [2, 5], srdTag: 'Spellcasting focus' },
  { id: 'component-pouch', name: 'Component Pouch', shops: ['magic', 'scrolls', 'leather'], category: 'focus', rarity: 'mundane', baseCp: 2500, weightLb: 2, qtyRange: [2, 5], srdTag: 'Holds material components' },
  { id: 'silver-pearl', name: 'Identify Pearl (100 GP)', shops: ['magic', 'scrolls'], category: 'reagent', rarity: 'common', baseCp: 10000, weightLb: 0.1, qtyRange: [1, 4], srdTag: 'Component for Identify' },
  { id: 'diamond-dust', name: 'Revivify Diamond (300 GP)', shops: ['magic', 'alchemy'], category: 'reagent', rarity: 'uncommon', baseCp: 30000, weightLb: 0.1, qtyRange: [1, 3], srdTag: 'Spell component' },
  { id: 'driftglobe', name: 'Driftglobe', shops: ['magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 25000, weightLb: 1, qtyRange: [1, 2], srdTag: 'Light / Daylight orb' },
  { id: 'bag-of-holding', name: 'Bag of Holding', shops: ['magic', 'blackMarket'], category: 'magicItem', rarity: 'uncommon', baseCp: 40000, weightLb: 15, qtyRange: [1, 2], srdTag: '500 lb extradimensional' },
  { id: 'goggles-of-night', name: 'Goggles of Night', shops: ['magic', 'blackMarket'], category: 'magicItem', rarity: 'uncommon', baseCp: 35000, weightLb: 0.5, qtyRange: [1, 2], srdTag: 'Darkvision 60 ft' },
  { id: 'cloak-of-protection', name: 'Cloak of Protection', shops: ['magic', 'leather'], category: 'magicItem', rarity: 'uncommon', baseCp: 50000, weightLb: 1, qtyRange: [1, 1], srdTag: '+1 AC & saving throws' },
  { id: 'boots-of-elvenkind', name: 'Boots of Elvenkind', shops: ['magic', 'leather'], category: 'magicItem', rarity: 'uncommon', baseCp: 38000, weightLb: 1, qtyRange: [1, 1], srdTag: 'Silent footsteps' },
  { id: 'wand-magic-missiles', name: 'Wand of Magic Missiles', shops: ['magic', 'scrolls'], category: 'magicItem', rarity: 'uncommon', baseCp: 45000, weightLb: 1, qtyRange: [1, 1], srdTag: '7 charges · Auto-hit' },
  { id: 'sending-stones', name: 'Sending Stones (Pair)', shops: ['magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 32000, weightLb: 0.5, qtyRange: [1, 2], srdTag: '1/day Sending spell' },
  { id: 'immovable-rod', name: 'Immovable Rod', shops: ['magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 42000, weightLb: 2, qtyRange: [1, 1], srdTag: 'Holds 8,000 lb in air' },
  { id: 'eversmoking-bottle', name: 'Eversmoking Bottle', shops: ['magic', 'blackMarket'], category: 'magicItem', rarity: 'uncommon', baseCp: 28000, weightLb: 1, qtyRange: [1, 1], srdTag: '60 ft dense smoke cloud' },
  { id: 'ring-spell-storing', name: 'Ring of Spell Storing', shops: ['magic'], category: 'magicItem', rarity: 'rare', baseCp: 320000, weightLb: 0.1, qtyRange: [1, 1], srdTag: 'Stores up to 5 levels' },
  { id: 'amulet-of-health', name: 'Amulet of Health', shops: ['magic'], category: 'magicItem', rarity: 'rare', baseCp: 300000, weightLb: 0.5, qtyRange: [1, 1], srdTag: 'CON becomes 19' },
  { id: 'wand-of-fireballs', name: 'Wand of Fireballs', shops: ['magic', 'scrolls'], category: 'magicItem', rarity: 'rare', baseCp: 380000, weightLb: 1, qtyRange: [1, 1], srdTag: '7 charges · 8d6 fire' },
  { id: 'boots-of-speed', name: 'Boots of Speed', shops: ['magic', 'leather'], category: 'magicItem', rarity: 'rare', baseCp: 340000, weightLb: 1, qtyRange: [1, 1], srdTag: 'Double walking speed' },
  { id: 'portable-hole', name: 'Portable Hole', shops: ['magic', 'blackMarket'], category: 'magicItem', rarity: 'rare', baseCp: 420000, weightLb: 0.5, qtyRange: [1, 1], srdTag: '6 ft × 10 ft pocket space' },
  { id: 'carpet-of-flying', name: 'Carpet of Flying (3×5 ft)', shops: ['magic'], category: 'magicItem', rarity: 'veryRare', baseCp: 1400000, weightLb: 8, qtyRange: [1, 1], srdTag: 'Fly 80 ft · 200 lb load' },
  { id: 'staff-of-power', name: 'Staff of Power', shops: ['magic'], category: 'magicItem', rarity: 'veryRare', baseCp: 2200000, weightLb: 4, qtyRange: [1, 1], srdTag: '20 charges · +2 AC/saves' },
  { id: 'cloak-of-arachnida', name: 'Cloak of Arachnida', shops: ['magic', 'blackMarket'], category: 'magicItem', rarity: 'veryRare', baseCp: 1500000, weightLb: 1, qtyRange: [1, 1], srdTag: 'Spider Climb + poison resist' },

  // ======================== TAVERN & INN ========================
  { id: 'ale-mug', name: 'House Ale (Mug)', shops: ['tavern'], category: 'foodDrink', rarity: 'mundane', baseCp: 4, weightLb: 1, qtyRange: [10, 30], srdTag: 'Warm local brew' },
  { id: 'ale-gallon', name: 'Spiced Ale (Gallon)', shops: ['tavern'], category: 'foodDrink', rarity: 'mundane', baseCp: 20, weightLb: 8, qtyRange: [4, 12], srdTag: 'Cask-drawn' },
  { id: 'common-wine', name: 'Common Table Wine (Pitcher)', shops: ['tavern'], category: 'foodDrink', rarity: 'mundane', baseCp: 20, weightLb: 4, qtyRange: [5, 15], srdTag: 'Dry orchard vintage' },
  { id: 'fine-wine', name: 'Cellar Fine Wine (Bottle)', shops: ['tavern', 'blackMarket'], category: 'foodDrink', rarity: 'common', baseCp: 1000, weightLb: 1.5, qtyRange: [2, 8], srdTag: 'Aged estate vintage' },
  { id: 'dwarven-stout', name: 'Ironbeard Dwarven Stout (Pint)', shops: ['tavern'], category: 'foodDrink', rarity: 'common', baseCp: 50, weightLb: 1, qtyRange: [4, 12], srdTag: 'High-proof dark malt' },
  { id: 'elven-mead', name: 'Starblossom Honey Mead (Flask)', shops: ['tavern'], category: 'foodDrink', rarity: 'common', baseCp: 200, weightLb: 1, qtyRange: [2, 8], srdTag: 'Sweet floral reserve' },
  { id: 'hearth-stew', name: 'Traveler’s Venison Stew', shops: ['tavern'], category: 'foodDrink', rarity: 'mundane', baseCp: 30, weightLb: 1, qtyRange: [6, 20], srdTag: 'Modest hot meal' },
  { id: 'roast-pheasant', name: 'Herb-Roasted Pheasant Platter', shops: ['tavern'], category: 'foodDrink', rarity: 'common', baseCp: 80, weightLb: 2, qtyRange: [3, 10], srdTag: 'Wealthy feast course' },
  { id: 'cheese-wheel', name: 'Smoked Goat Cheese (Hunk)', shops: ['tavern', 'general'], category: 'foodDrink', rarity: 'mundane', baseCp: 10, weightLb: 1, qtyRange: [5, 15], srdTag: 'Keeps 7 days' },
  { id: 'bread-loaf', name: 'Crusty Rye Loaf', shops: ['tavern', 'general'], category: 'foodDrink', rarity: 'mundane', baseCp: 2, weightLb: 1, qtyRange: [6, 20], srdTag: 'Baked daily' },
  { id: 'trail-rations-tavern', name: 'Packed Trail Rations (1 day)', shops: ['tavern', 'general'], category: 'foodDrink', rarity: 'mundane', baseCp: 50, weightLb: 2, qtyRange: [6, 20], srdTag: 'Jerky, hardtack & nuts' },
  { id: 'common-room-bed', name: 'Common Room Bunk (1 Night)', shops: ['tavern'], category: 'lodging', rarity: 'mundane', baseCp: 10, weightLb: 0, qtyRange: [4, 12], srdTag: 'Shared hearth floor' },
  { id: 'modest-room', name: 'Private Modest Room (1 Night)', shops: ['tavern'], category: 'lodging', rarity: 'mundane', baseCp: 50, weightLb: 0, qtyRange: [2, 6], srdTag: 'Locking door & washbasin' },
  { id: 'comfortable-suite', name: 'Comfortable Suite (1 Night)', shops: ['tavern'], category: 'lodging', rarity: 'common', baseCp: 80, weightLb: 0, qtyRange: [1, 4], srdTag: 'Featherbed & breakfast' },
  { id: 'aristocratic-suite', name: 'Aristocratic Chamber (1 Night)', shops: ['tavern'], category: 'lodging', rarity: 'uncommon', baseCp: 400, weightLb: 0, qtyRange: [1, 2], srdTag: 'Private balcony & bath' },
  { id: 'stabling-feed', name: 'Stabling & Horse Feed (1 Day)', shops: ['tavern', 'general'], category: 'lodging', rarity: 'mundane', baseCp: 50, weightLb: 0, qtyRange: [3, 10], srdTag: 'Oats & groomed stall' },
  { id: 'hot-bath', name: 'Cedar Hot Bath & Laundry', shops: ['tavern'], category: 'lodging', rarity: 'mundane', baseCp: 20, weightLb: 0, qtyRange: [2, 8], srdTag: 'Scented steam tub' },
  { id: 'dice-set', name: 'Bone Gaming Dice Set', shops: ['tavern', 'general'], category: 'gear', rarity: 'mundane', baseCp: 10, weightLb: 0.1, qtyRange: [2, 6], srdTag: 'Gaming set' },
  { id: 'dragonchess', name: 'Carved Dragonchess Board', shops: ['tavern', 'magic'], category: 'gear', rarity: 'common', baseCp: 100, weightLb: 0.5, qtyRange: [1, 3], srdTag: 'Gaming set' },
  { id: 'firebelly-brandy', name: 'Dragonfire Reserve Brandy', shops: ['tavern'], category: 'foodDrink', rarity: 'uncommon', baseCp: 5000, weightLb: 1.5, qtyRange: [1, 2], srdTag: 'Warmth vs cold (2 hr)' },
  { id: 'heroes-cider', name: 'Feywild Moonberry Cider', shops: ['tavern'], category: 'foodDrink', rarity: 'rare', baseCp: 25000, weightLb: 1, qtyRange: [1, 2], srdTag: 'Clears 1 exhaustion' },

  // ======================== BLACK MARKET & SMUGGLER ========================
  { id: 'thieves-tools', name: "Thieves' Tools", shops: ['blackMarket', 'general'], category: 'tool', rarity: 'mundane', baseCp: 2500, weightLb: 1, qtyRange: [1, 4], srdTag: 'Lockpicks & mirror' },
  { id: 'forgery-kit', name: 'Forgery Kit', shops: ['blackMarket', 'scrolls'], category: 'tool', rarity: 'mundane', baseCp: 1500, weightLb: 5, qtyRange: [1, 3], srdTag: 'Wax seals & counterfeit inks' },
  { id: 'disguise-kit', name: 'Disguise Kit', shops: ['blackMarket', 'leather'], category: 'tool', rarity: 'mundane', baseCp: 2500, weightLb: 3, qtyRange: [1, 3], srdTag: 'Cosmetics & props' },
  { id: 'poisoners-kit', name: "Poisoner's Kit", shops: ['blackMarket', 'alchemy'], category: 'tool', rarity: 'common', baseCp: 5000, weightLb: 2, qtyRange: [1, 3], srdTag: 'Extract & brew venoms' },
  { id: 'basic-poison', name: 'Basic Poison (Vial)', shops: ['blackMarket', 'alchemy'], category: 'poison', rarity: 'common', baseCp: 10000, weightLb: 0.1, qtyRange: [1, 4], srdTag: 'DC 10 CON · 1d4 poison' },
  { id: 'caltrops', name: 'Caltrops (Bag of 20)', shops: ['blackMarket', 'general'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 2, qtyRange: [2, 8], srdTag: '5 ft square hazard' },
  { id: 'smoke-bomb', name: 'Alchemical Smoke Pellet', shops: ['blackMarket', 'alchemy'], category: 'contraband', rarity: 'common', baseCp: 3500, weightLb: 0.5, qtyRange: [2, 6], srdTag: '15 ft obscured radius' },
  { id: 'forged-papers', name: 'Forged Guild Transit Papers', shops: ['blackMarket'], category: 'contraband', rarity: 'common', baseCp: 7500, weightLb: 0.1, qtyRange: [1, 3], srdTag: 'DC 15 Investigation' },
  { id: 'loaded-dice', name: 'Weighted Ivory Dice', shops: ['blackMarket'], category: 'contraband', rarity: 'common', baseCp: 1500, weightLb: 0.1, qtyRange: [1, 4], srdTag: 'Sleight of Hand prop' },
  { id: 'serpent-venom', name: 'Serpent Venom (Dose)', shops: ['blackMarket'], category: 'poison', rarity: 'uncommon', baseCp: 20000, weightLb: 0.1, qtyRange: [1, 3], srdTag: 'DC 11 CON · 3d6 poison' },
  { id: 'truth-serum', name: 'Truth Serum (Vial)', shops: ['blackMarket', 'alchemy'], category: 'poison', rarity: 'uncommon', baseCp: 15000, weightLb: 0.1, qtyRange: [1, 2], srdTag: 'DC 11 CON · Cannot lie' },
  { id: 'drow-poison', name: 'Drow Sleep Poison', shops: ['blackMarket'], category: 'poison', rarity: 'uncommon', baseCp: 20000, weightLb: 0.1, qtyRange: [1, 2], srdTag: 'DC 13 CON · Unconscious' },
  { id: 'smuggler-cloak', name: 'Reversible Watchman Cloak', shops: ['blackMarket', 'leather'], category: 'contraband', rarity: 'common', baseCp: 2500, weightLb: 2, qtyRange: [1, 3], srdTag: 'Conceals city crest' },
  { id: 'gloves-thievery', name: 'Gloves of Thievery', shops: ['blackMarket', 'magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 55000, weightLb: 0.2, qtyRange: [1, 1], srdTag: '+5 Sleight & Lockpick' },
  { id: 'hat-of-disguise', name: 'Hat of Disguise', shops: ['blackMarket', 'magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 48000, weightLb: 0.5, qtyRange: [1, 1], srdTag: 'At-will Disguise Self' },
  { id: 'slippers-spider-climb', name: 'Slippers of Spider Climbing', shops: ['blackMarket', 'magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 52000, weightLb: 0.5, qtyRange: [1, 1], srdTag: 'Walk on walls & ceilings' },
  { id: 'dagger-of-venom', name: 'Dagger of Venom', shops: ['blackMarket', 'blacksmith'], category: 'weapon', rarity: 'rare', baseCp: 280000, weightLb: 1, qtyRange: [1, 1], srdTag: '+1 · 2d10 poison/day' },
  { id: 'purple-worm-poison', name: 'Purple Worm Poison', shops: ['blackMarket'], category: 'poison', rarity: 'rare', baseCp: 200000, weightLb: 0.1, qtyRange: [1, 1], srdTag: 'DC 19 CON · 12d6 poison' },
  { id: 'ring-of-evasion', name: 'Ring of Evasion', shops: ['blackMarket', 'magic'], category: 'magicItem', rarity: 'rare', baseCp: 350000, weightLb: 0.1, qtyRange: [1, 1], srdTag: '3 charges · Auto DEX save' },
  { id: 'cloak-of-the-bat', name: 'Cloak of the Bat', shops: ['blackMarket'], category: 'magicItem', rarity: 'rare', baseCp: 400000, weightLb: 1, qtyRange: [1, 1], srdTag: 'Adv. Stealth · Dim flight' },
  { id: 'manual-quickness', name: 'Stolen Ciphered Vault Map', shops: ['blackMarket'], category: 'contraband', rarity: 'veryRare', baseCp: 950000, weightLb: 0.2, qtyRange: [1, 1], srdTag: 'Plot hook · High bounty' },

  // ======================== LEATHERWORKER & TAILOR ========================
  { id: 'leather-armor', name: 'Leather Armor', shops: ['leather', 'blacksmith'], category: 'armor', rarity: 'mundane', baseCp: 1000, weightLb: 10, qtyRange: [2, 6], srdTag: 'AC 11 + Dex' },
  { id: 'studded-leather', name: 'Studded Leather Armor', shops: ['leather', 'blacksmith'], category: 'armor', rarity: 'mundane', baseCp: 4500, weightLb: 13, qtyRange: [1, 4], srdTag: 'AC 12 + Dex' },
  { id: 'hide-armor', name: 'Hide Armor', shops: ['leather'], category: 'armor', rarity: 'mundane', baseCp: 1000, weightLb: 12, qtyRange: [2, 5], srdTag: 'AC 12 + Dex (max 2)' },
  { id: 'padded-doublet', name: 'Quilted Gambeson', shops: ['leather'], category: 'armor', rarity: 'mundane', baseCp: 500, weightLb: 8, qtyRange: [2, 6], srdTag: 'AC 11 + Dex' },
  { id: 'travelers-clothes', name: "Traveler's Clothes", shops: ['leather', 'general'], category: 'clothing', rarity: 'mundane', baseCp: 200, weightLb: 4, qtyRange: [3, 10], srdTag: 'Sturdy boots & cloak' },
  { id: 'fine-clothes', name: 'Silk Courtier Attire', shops: ['leather'], category: 'clothing', rarity: 'common', baseCp: 1500, weightLb: 6, qtyRange: [1, 4], srdTag: 'Noble gala quality' },
  { id: 'winter-cloak', name: 'Fur-Lined Winter Cloak', shops: ['leather', 'general'], category: 'clothing', rarity: 'mundane', baseCp: 1000, weightLb: 5, qtyRange: [2, 6], srdTag: 'Cold-weather insulation' },
  { id: 'leather-backpack', name: 'Reinforced Leather Backpack', shops: ['leather', 'general'], category: 'gear', rarity: 'mundane', baseCp: 200, weightLb: 5, qtyRange: [3, 8], srdTag: 'Holds 30 lb / 1 cu ft' },
  { id: 'belt-pouch', name: 'Tooled Belt Pouch', shops: ['leather', 'general'], category: 'gear', rarity: 'mundane', baseCp: 50, weightLb: 1, qtyRange: [4, 12], srdTag: 'Holds 6 lb / 300 coins' },
  { id: 'quiver', name: 'Hardened Leather Quiver', shops: ['leather', 'blacksmith'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 1, qtyRange: [3, 8], srdTag: 'Holds 20 arrows' },
  { id: 'riding-saddle', name: 'Riding Saddle & Bridle', shops: ['leather'], category: 'gear', rarity: 'mundane', baseCp: 1000, weightLb: 25, qtyRange: [1, 4], srdTag: 'Standard mount tack' },
  { id: 'saddlebags', name: 'Waterproof Saddlebags', shops: ['leather', 'general'], category: 'gear', rarity: 'mundane', baseCp: 400, weightLb: 8, qtyRange: [2, 5], srdTag: 'Extra pack storage' },
  { id: 'leatherworkers-tools', name: "Leatherworker's Tools", shops: ['leather'], category: 'tool', rarity: 'mundane', baseCp: 500, weightLb: 5, qtyRange: [1, 3], srdTag: 'Awls, punches & mallet' },
  { id: 'weavers-tools', name: "Weaver's Tools", shops: ['leather'], category: 'tool', rarity: 'mundane', baseCp: 100, weightLb: 5, qtyRange: [1, 3], srdTag: 'Thread & needles' },
  { id: 'whip', name: 'Braided Bullwhip', shops: ['leather'], category: 'weapon', rarity: 'mundane', baseCp: 200, weightLb: 3, qtyRange: [1, 4], srdTag: '1d4 slashing · Reach' },
  { id: 'sling', name: 'Oiled Leather Sling', shops: ['leather', 'general'], category: 'weapon', rarity: 'mundane', baseCp: 10, weightLb: 0.2, qtyRange: [3, 8], srdTag: '1d4 bludgeoning' },
  { id: 'cloak-billowing', name: 'Cloak of Many Fashions', shops: ['leather', 'magic'], category: 'clothing', rarity: 'common', baseCp: 8000, weightLb: 1, qtyRange: [1, 2], srdTag: 'Bonus action style shift' },
  { id: 'cloak-elvenkind', name: 'Cloak of Elvenkind', shops: ['leather', 'magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 45000, weightLb: 1, qtyRange: [1, 1], srdTag: 'Adv. Stealth checks' },
  { id: 'boots-striding', name: 'Boots of Striding & Springing', shops: ['leather'], category: 'magicItem', rarity: 'uncommon', baseCp: 40000, weightLb: 1, qtyRange: [1, 1], srdTag: '3× jump · 30 ft min speed' },
  { id: 'glamoured-studded', name: 'Glamoured Studded Leather', shops: ['leather', 'magic'], category: 'armor', rarity: 'rare', baseCp: 290000, weightLb: 13, qtyRange: [1, 1], srdTag: 'AC 13 + Dex · Illusion' },
  { id: 'cloak-displacement', name: 'Cloak of Displacement', shops: ['leather', 'magic'], category: 'magicItem', rarity: 'rare', baseCp: 420000, weightLb: 1, qtyRange: [1, 1], srdTag: 'Disadv. on attacks vs you' },
  { id: 'dragon-scale-vest', name: 'Dragon Scale Mantle', shops: ['leather'], category: 'armor', rarity: 'veryRare', baseCp: 1350000, weightLb: 25, qtyRange: [1, 1], srdTag: '+1 AC · Elemental resist' },

  // ======================== SCRIBE & SPELL SCROLLS ========================
  { id: 'parchment-bundle', name: 'Fine Parchment (10 Sheets)', shops: ['scrolls', 'general'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 0.2, qtyRange: [4, 12], srdTag: 'Archival calfskin' },
  { id: 'calligraphy-ink', name: 'Lampblack Ink (1 oz Bottle)', shops: ['scrolls'], category: 'reagent', rarity: 'mundane', baseCp: 1000, weightLb: 0.2, qtyRange: [2, 8], srdTag: 'Spellbook grade' },
  { id: 'spellbook-blank', name: 'Blank Leather Spellbook', shops: ['scrolls', 'magic'], category: 'focus', rarity: 'mundane', baseCp: 5000, weightLb: 3, qtyRange: [1, 4], srdTag: '100 vellum pages' },
  { id: 'scroll-case', name: 'Watertight Map & Scroll Case', shops: ['scrolls', 'general'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 1, qtyRange: [3, 8], srdTag: 'Holds 10 rolled sheets' },
  { id: 'calligraphers-supplies', name: "Calligrapher's Supplies", shops: ['scrolls'], category: 'tool', rarity: 'mundane', baseCp: 1000, weightLb: 5, qtyRange: [1, 3], srdTag: 'Quills, inks & knives' },
  { id: 'cartographers-tools', name: "Cartographer's Tools", shops: ['scrolls', 'general'], category: 'tool', rarity: 'mundane', baseCp: 1500, weightLb: 6, qtyRange: [1, 3], srdTag: 'Compasses & calipers' },
  { id: 'sealing-wax', name: 'Crimson Sealing Wax (Stick)', shops: ['scrolls'], category: 'gear', rarity: 'mundane', baseCp: 50, weightLb: 0.2, qtyRange: [4, 12], srdTag: 'Tamper-evident seal' },
  { id: 'local-atlas', name: 'Regional Trade Road Atlas', shops: ['scrolls'], category: 'gear', rarity: 'common', baseCp: 2500, weightLb: 2, qtyRange: [1, 3], srdTag: 'Annotated realm map' },
  { id: 'scroll-cantrip', name: 'Spell Scroll: Mage Hand (Cantrip)', shops: ['scrolls'], category: 'scroll', rarity: 'common', baseCp: 2500, weightLb: 0.1, qtyRange: [2, 5], srdTag: 'Cantrip · Single use' },
  { id: 'scroll-identify', name: 'Spell Scroll: Identify (1st)', shops: ['scrolls', 'magic'], category: 'scroll', rarity: 'common', baseCp: 6000, weightLb: 0.1, qtyRange: [1, 4], srdTag: '1st level · Ritual' },
  { id: 'scroll-shield', name: 'Spell Scroll: Shield (1st)', shops: ['scrolls'], category: 'scroll', rarity: 'common', baseCp: 6500, weightLb: 0.1, qtyRange: [1, 4], srdTag: '1st level · +5 AC reaction' },
  { id: 'scroll-cure-wounds', name: 'Spell Scroll: Cure Wounds (1st)', shops: ['scrolls', 'alchemy'], category: 'scroll', rarity: 'common', baseCp: 6000, weightLb: 0.1, qtyRange: [1, 4], srdTag: '1st level · 1d8 + mod HP' },
  { id: 'scroll-misty-step', name: 'Spell Scroll: Misty Step (2nd)', shops: ['scrolls', 'magic'], category: 'scroll', rarity: 'uncommon', baseCp: 18000, weightLb: 0.1, qtyRange: [1, 3], srdTag: '2nd level · 30 ft teleport' },
  { id: 'scroll-invisibility', name: 'Spell Scroll: Invisibility (2nd)', shops: ['scrolls', 'blackMarket'], category: 'scroll', rarity: 'uncommon', baseCp: 20000, weightLb: 0.1, qtyRange: [1, 2], srdTag: '2nd level · 1 hr conc.' },
  { id: 'scroll-pass-without-trace', name: 'Spell Scroll: Pass without Trace (2nd)', shops: ['scrolls'], category: 'scroll', rarity: 'uncommon', baseCp: 22000, weightLb: 0.1, qtyRange: [1, 2], srdTag: '2nd level · +10 Stealth' },
  { id: 'scroll-fireball', name: 'Spell Scroll: Fireball (3rd)', shops: ['scrolls', 'magic'], category: 'scroll', rarity: 'uncommon', baseCp: 32000, weightLb: 0.1, qtyRange: [1, 2], srdTag: '3rd level · 8d6 fire' },
  { id: 'scroll-revivify', name: 'Spell Scroll: Revivify (3rd)', shops: ['scrolls'], category: 'scroll', rarity: 'uncommon', baseCp: 45000, weightLb: 0.1, qtyRange: [1, 2], srdTag: '3rd level · Restores life' },
  { id: 'scroll-dispel-magic', name: 'Spell Scroll: Dispel Magic (3rd)', shops: ['scrolls'], category: 'scroll', rarity: 'uncommon', baseCp: 30000, weightLb: 0.1, qtyRange: [1, 2], srdTag: '3rd level · Ends spells' },
  { id: 'scroll-dimension-door', name: 'Spell Scroll: Dimension Door (4th)', shops: ['scrolls'], category: 'scroll', rarity: 'rare', baseCp: 120000, weightLb: 0.1, qtyRange: [1, 1], srdTag: '4th level · 500 ft blink' },
  { id: 'scroll-greater-restoration', name: 'Spell Scroll: Greater Restoration (5th)', shops: ['scrolls'], category: 'scroll', rarity: 'rare', baseCp: 180000, weightLb: 0.1, qtyRange: [1, 1], srdTag: '5th level · Ends curses' },
  { id: 'scroll-teleport', name: 'Spell Scroll: Teleport (7th)', shops: ['scrolls', 'magic'], category: 'scroll', rarity: 'veryRare', baseCp: 1200000, weightLb: 0.1, qtyRange: [1, 1], srdTag: '7th level · Instant travel' },
  { id: 'scroll-plane-shift', name: 'Spell Scroll: Plane Shift (7th)', shops: ['scrolls'], category: 'scroll', rarity: 'veryRare', baseCp: 1400000, weightLb: 0.1, qtyRange: [1, 1], srdTag: '7th level · Planar transit' },

  // ======================== ADVENTURING GENERAL STORE ========================
  { id: 'hempen-rope', name: 'Hempen Rope (50 ft)', shops: ['general'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 10, qtyRange: [3, 10], srdTag: '2 HP · DC 17 to burst' },
  { id: 'silk-rope', name: 'Silk Rope (50 ft)', shops: ['general', 'leather'], category: 'gear', rarity: 'common', baseCp: 1000, weightLb: 5, qtyRange: [2, 6], srdTag: 'Half weight · 50 ft' },
  { id: 'torches-pack', name: 'Pitch Torches (Bundle of 5)', shops: ['general'], category: 'gear', rarity: 'mundane', baseCp: 5, weightLb: 5, qtyRange: [4, 15], srdTag: '20/40 ft light · 1 hr' },
  { id: 'hooded-lantern', name: 'Hooded Brass Lantern', shops: ['general'], category: 'gear', rarity: 'mundane', baseCp: 500, weightLb: 2, qtyRange: [2, 6], srdTag: '30/60 ft light · 6 hr' },
  { id: 'tinderbox', name: 'Flint & Steel Tinderbox', shops: ['general'], category: 'gear', rarity: 'mundane', baseCp: 50, weightLb: 1, qtyRange: [4, 12], srdTag: 'Lights torch in 1 action' },
  { id: 'bedroll', name: 'Canvas Bedroll', shops: ['general', 'leather'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 7, qtyRange: [3, 10], srdTag: 'Camp sleeping roll' },
  { id: 'two-person-tent', name: 'Two-Person Canvas Tent', shops: ['general'], category: 'gear', rarity: 'mundane', baseCp: 200, weightLb: 20, qtyRange: [2, 6], srdTag: 'Weatherproof shelter' },
  { id: 'crowbar', name: 'Forged Iron Crowbar', shops: ['general', 'blacksmith'], category: 'gear', rarity: 'mundane', baseCp: 200, weightLb: 5, qtyRange: [2, 6], srdTag: 'Adv. STR pry checks' },
  { id: 'grappling-hook', name: 'Grappling Hook', shops: ['general', 'blacksmith'], category: 'gear', rarity: 'mundane', baseCp: 200, weightLb: 4, qtyRange: [2, 6], srdTag: 'Climbing anchor' },
  { id: 'pitons-10', name: 'Iron Pitons (Set of 10)', shops: ['general', 'blacksmith'], category: 'gear', rarity: 'mundane', baseCp: 50, weightLb: 2.5, qtyRange: [3, 10], srdTag: 'Wall spikes' },
  { id: 'waterskin', name: 'Waterskin (4 Pints)', shops: ['general', 'leather'], category: 'gear', rarity: 'mundane', baseCp: 20, weightLb: 5, qtyRange: [4, 12], srdTag: '1 day hydration' },
  { id: 'mess-kit', name: 'Tin Mess Kit', shops: ['general'], category: 'gear', rarity: 'mundane', baseCp: 20, weightLb: 1, qtyRange: [3, 10], srdTag: 'Pan, cup & cutlery' },
  { id: 'arrows-20', name: 'Arrows (Quiver of 20)', shops: ['general', 'blacksmith'], category: 'ammunition', rarity: 'mundane', baseCp: 100, weightLb: 1, qtyRange: [4, 12], srdTag: 'Standard bow ammo' },
  { id: 'crossbow-bolts-20', name: 'Crossbow Bolts (Case of 20)', shops: ['general', 'blacksmith'], category: 'ammunition', rarity: 'mundane', baseCp: 100, weightLb: 1.5, qtyRange: [4, 12], srdTag: 'Standard bolt ammo' },
  { id: 'ball-bearings', name: 'Ball Bearings (Bag of 1,000)', shops: ['general', 'blackMarket'], category: 'gear', rarity: 'mundane', baseCp: 100, weightLb: 2, qtyRange: [2, 6], srdTag: '10 ft · DC 10 DEX prone' },
  { id: 'climbers-kit', name: "Climber's Kit", shops: ['general'], category: 'gear', rarity: 'common', baseCp: 2500, weightLb: 12, qtyRange: [1, 4], srdTag: 'Prevents >25 ft falls' },
  { id: 'spyglass', name: 'Brass Spyglass', shops: ['general', 'magic'], category: 'gear', rarity: 'uncommon', baseCp: 100000, weightLb: 1, qtyRange: [1, 2], srdTag: '2× optical magnification' },
  { id: 'magnifying-glass', name: 'Jeweler’s Magnifying Glass', shops: ['general', 'scrolls'], category: 'gear', rarity: 'common', baseCp: 10000, weightLb: 0.2, qtyRange: [1, 3], srdTag: 'Adv. inspect tiny clues' },
  { id: 'rope-of-climbing', name: 'Rope of Climbing (60 ft)', shops: ['general', 'magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 45000, weightLb: 3, qtyRange: [1, 1], srdTag: 'Command-animated rope' },
  { id: 'decanter-endless-water', name: 'Decanter of Endless Water', shops: ['general', 'magic'], category: 'magicItem', rarity: 'uncommon', baseCp: 50000, weightLb: 2, qtyRange: [1, 1], srdTag: 'Stream, fountain or geyser' },
  { id: 'folding-boat', name: 'Folding Boat', shops: ['general'], category: 'magicItem', rarity: 'rare', baseCp: 320000, weightLb: 4, qtyRange: [1, 1], srdTag: 'Box to 24 ft keelboat' },
  { id: 'instant-fortress', name: 'Daern’s Instant Fortress', shops: ['general', 'magic'], category: 'magicItem', rarity: 'rare', baseCp: 480000, weightLb: 1, qtyRange: [1, 1], srdTag: '20×20×30 ft adamantine tower' },
];

function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function randomBetweenInt(min: number, max: number): number {
  if (max <= min) return min;
  return min + randomInt(max - min + 1);
}

/** Sample a local variance multiplier in [min, max] at 0.01 precision using Web Crypto */
function sampleLocalVariance(range: [number, number]): number {
  const minPct = Math.round(range[0] * 100);
  const maxPct = Math.round(range[1] * 100);
  return randomBetweenInt(minPct, maxPct) / 100;
}

/** Pick an index from weighted candidates using Web Crypto integer CDF */
function weightedPickIndex(weights: readonly number[]): number {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total <= 0) return randomInt(weights.length);
  const roll = randomInt(total);
  let cumulative = 0;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (roll < cumulative) return i;
  }
  return weights.length - 1;
}

/** Generate an authentic fantasy shop name for the chosen shop type */
export function generateShopName(shopType: ShopType): string {
  const pool = SHOP_NAME_PARTS[shopType];
  const prefix = pickOne(pool.prefixes);
  const suffix = pickOne(pool.suffixes);
  return `${prefix} ${suffix}`;
}

/** Generate a shopkeeper profile with settlement-bounded gold reserve */
export function generateShopkeeper(settlement: SettlementSize): ShopkeeperProfile {
  const cfg = SETTLEMENT_CONFIGS[settlement];
  const [minGold, maxGold] = cfg.goldReserveRange;
  const step = maxGold >= 5000 ? 100 : maxGold >= 1500 ? 50 : 25;
  const minSteps = Math.ceil(minGold / step);
  const maxSteps = Math.floor(maxGold / step);
  const goldReserveGp = randomBetweenInt(minSteps, maxSteps) * step;

  return {
    name: `${pickOne(NPC_FIRST_NAMES)} ${pickOne(NPC_LAST_NAMES)}`,
    raceIndex: randomInt(RACE_COUNT),
    demeanorIndex: randomInt(DEMEANOR_COUNT),
    quirkIndex: randomInt(QUIRK_COUNT),
    goldReserveGp,
  };
}

/** Build the eligible item pool for a shop type & settlement max rarity */
function getEligiblePool(shopType: ShopType, settlement: SettlementSize, excludeIds: Set<string>): CatalogItem[] {
  const maxRank = RARITY_ORDER[SETTLEMENT_CONFIGS[settlement].maxRarity];
  const primaryPool = ITEM_CATALOG.filter(
    (item) =>
      !excludeIds.has(item.id) &&
      item.shops.includes(shopType) &&
      RARITY_ORDER[item.rarity] <= maxRank,
  );
  if (primaryPool.length >= MAX_STOCK_COUNT) return primaryPool;

  // Supplement with general adventuring goods if a narrow settlement/shop needs extra unique slots
  const primaryIds = new Set(primaryPool.map((i) => i.id));
  const fallbackPool = ITEM_CATALOG.filter(
    (item) =>
      !excludeIds.has(item.id) &&
      !primaryIds.has(item.id) &&
      item.shops.includes('general') &&
      RARITY_ORDER[item.rarity] <= maxRank,
  );
  return [...primaryPool, ...fallbackPool];
}

function makeStockEntry(item: CatalogItem, settlement: SettlementSize, salt: number): StockEntry {
  const cfg = SETTLEMENT_CONFIGS[settlement];
  const quantity = randomBetweenInt(item.qtyRange[0], item.qtyRange[1]);
  const localVariance = sampleLocalVariance(cfg.varianceRange);
  return {
    uid: `${item.id}-${salt}-${randomInt(100000)}`,
    item,
    quantity,
    localVariance,
  };
}

/** Generate a weighted, duplicate-free stock list of `count` (8–20) items */
export function generateInventory(
  shopType: ShopType,
  settlement: SettlementSize,
  count: number,
): StockEntry[] {
  const clampedCount = Math.max(MIN_STOCK_COUNT, Math.min(MAX_STOCK_COUNT, Math.round(count)));
  const cfg = SETTLEMENT_CONFIGS[settlement];
  const pool = getEligiblePool(shopType, settlement, new Set());
  const remaining = [...pool];
  const picked: StockEntry[] = [];

  while (picked.length < clampedCount && remaining.length > 0) {
    const weights = remaining.map((item) => {
      const rarityW = cfg.rarityWeights[item.rarity] || 1;
      const nativeBoost = item.shops.includes(shopType) ? 4 : 1;
      return rarityW * nativeBoost;
    });
    const idx = weightedPickIndex(weights);
    const [chosen] = remaining.splice(idx, 1);
    picked.push(makeStockEntry(chosen, settlement, picked.length));
  }

  // Sort gently: higher-rarity highlights near the bottom or grouped cleanly by rarity then name
  const raritySorted = shuffle(picked).sort((a, b) => {
    const diff = RARITY_ORDER[b.item.rarity] - RARITY_ORDER[a.item.rarity];
    if (diff !== 0) return diff;
    return a.item.name.localeCompare(b.item.name);
  });
  return raritySorted;
}

/** Reroll a single inventory slot with a fresh item not currently on the shelf */
export function rollReplacementItem(
  shopType: ShopType,
  settlement: SettlementSize,
  currentInventory: readonly StockEntry[],
  replaceUid: string,
): StockEntry | null {
  const excludeIds = new Set(currentInventory.map((entry) => entry.item.id));
  const pool = getEligiblePool(shopType, settlement, excludeIds);
  if (pool.length === 0) return null;

  const cfg = SETTLEMENT_CONFIGS[settlement];
  const weights = pool.map((item) => {
    const rarityW = cfg.rarityWeights[item.rarity] || 1;
    const nativeBoost = item.shops.includes(shopType) ? 4 : 1;
    return rarityW * nativeBoost;
  });
  const chosen = pool[weightedPickIndex(weights)];
  return makeStockEntry(chosen, settlement, randomInt(100000));
}

/** Generate a full D&D 5e shop dossier */
export function generateShop(
  shopType: ShopType,
  settlement: SettlementSize,
  itemCount: number,
): GeneratedShop {
  return {
    shopType,
    settlement,
    shopName: generateShopName(shopType),
    shopkeeper: generateShopkeeper(settlement),
    rumorIndex: randomInt(RUMOR_COUNT),
    inventory: generateInventory(shopType, settlement, itemCount),
  };
}

/** Calculate live GP/SP/CP price after applying local item variance and DM multiplier */
export function calculateItemPrice(
  baseCp: number,
  localVariance: number,
  priceMultiplier: number,
): FormattedPrice {
  const rawCp = Math.max(1, Math.round(baseCp * localVariance * priceMultiplier));

  // For high-value items (>= 50 GP), round cleanly to whole GP like tabletop merchants do
  if (rawCp >= 5000) {
    const gp = Math.round(rawCp / 100);
    return {
      totalCp: gp * 100,
      gp,
      sp: 0,
      cp: 0,
      formatted: `${gp.toLocaleString('en-US')} GP`,
    };
  }

  // For mid-tier items (1 GP to < 50 GP), express in GP + SP (rounding copper to nearest SP when >= 5 GP)
  if (rawCp >= 100) {
    const normalizedCp = rawCp >= 500 ? Math.round(rawCp / 10) * 10 : rawCp;
    const gp = Math.floor(normalizedCp / 100);
    const sp = Math.floor((normalizedCp % 100) / 10);
    const cp = normalizedCp % 10;
    const parts: string[] = [];
    if (gp > 0) parts.push(`${gp} GP`);
    if (sp > 0) parts.push(`${sp} SP`);
    if (cp > 0 && gp < 5) parts.push(`${cp} CP`);
    return {
      totalCp: normalizedCp,
      gp,
      sp,
      cp,
      formatted: parts.join(' '),
    };
  }

  // Silver and copper items (< 1 GP)
  const sp = Math.floor(rawCp / 10);
  const cp = rawCp % 10;
  const parts: string[] = [];
  if (sp > 0) parts.push(`${sp} SP`);
  if (cp > 0 || parts.length === 0) parts.push(`${cp} CP`);
  return {
    totalCp: rawCp,
    gp: 0,
    sp,
    cp,
    formatted: parts.join(' '),
  };
}

/** Format total copper value cleanly in GP for summary metrics */
export function formatTotalGoldValue(totalCp: number): string {
  const gp = Math.round(totalCp / 100);
  return `${gp.toLocaleString('en-US')} GP`;
}

/** Format weight in lb cleanly */
export function formatWeightLb(weightLb: number): string {
  if (weightLb <= 0) return '—';
  const rounded = Math.round(weightLb * 10) / 10;
  return `${rounded} lb`;
}
