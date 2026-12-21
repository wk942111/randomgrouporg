import { randomInt } from '@/utils/random';

export type CrTier = 'cr0_4' | 'cr5_10' | 'cr11_16' | 'cr17_plus';
export type LootMode = 'individual' | 'hoard';
export type MagicRarity = 'common' | 'uncommon' | 'rare' | 'veryRare' | 'legendary';
export type MagicTableId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export interface Coins {
  cp: number;
  sp: number;
  ep: number;
  gp: number;
  pp: number;
}

export interface ValuableBatch {
  kind: 'gem' | 'art';
  unitValueGp: number;
  count: number;
  totalValueGp: number;
  diceFormula: string;
  items: string[];
}

export interface RolledMagicItem {
  name: string;
  rarity: MagicRarity;
  table: MagicTableId;
  d100Roll: number;
}

export interface RollLogEntry {
  step: string;
  formula: string;
  result: string;
}

export interface PartySplit {
  partySize: number;
  totalValueGp: number;
  eachGp: number;
  remainderGp: number;
  remainderCp: number;
}

export interface LootResult {
  mode: LootMode;
  crTier: CrTier;
  monsterCount: number;
  coins: Coins;
  coinValueGp: number;
  valuablesValueGp: number;
  totalValueGp: number;
  valuables: ValuableBatch[];
  magicItems: RolledMagicItem[];
  partySplit: PartySplit;
  rollLog: RollLogEntry[];
}

export interface GenerateLootOptions {
  mode: LootMode;
  crTier: CrTier;
  monsterCount: number;
  partySize: number;
}

interface DiceSpec {
  count: number;
  sides: number;
  multiplier?: number;
}

interface WeightedRange<T> {
  min: number;
  max: number;
  value: T;
}

interface MagicItemEntry {
  name: string;
  rarity: MagicRarity;
}

interface HoardOutcome {
  valuable?: {
    kind: 'gem' | 'art';
    unitValueGp: number;
    dice: DiceSpec;
  };
  magicRolls?: Array<{
    table: MagicTableId;
    dice: DiceSpec;
  }>;
}

/** 模拟投掷 count 个 sides 面骰，乘以 multiplier */
function rollDice(spec: DiceSpec): { total: number; formula: string } {
  let sum = 0;
  for (let i = 0; i < spec.count; i++) {
    sum += randomInt(spec.sides) + 1;
  }
  const mult = spec.multiplier ?? 1;
  const total = sum * mult;
  const base = `${spec.count}d${spec.sides}`;
  const formula = mult > 1 ? `${base} × ${mult}` : base;
  return { total, formula };
}

function rollD100(): number {
  return randomInt(100) + 1;
}

function pickFromRange<T>(roll: number, table: readonly WeightedRange<T>[]): T {
  for (const row of table) {
    if (roll >= row.min && roll <= row.max) return row.value;
  }
  return table[table.length - 1].value;
}

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

/** 标准 5e 币种换算为铜币（1 PP = 10 GP, 1 GP = 2 EP = 10 SP = 100 CP） */
export function coinsToCopper(coins: Coins): number {
  return (
    coins.cp +
    coins.sp * 10 +
    coins.ep * 50 +
    coins.gp * 100 +
    coins.pp * 1000
  );
}

/** 将铜币精确格式化为 GP（最多两位小数） */
export function formatGp(gp: number): string {
  if (Number.isInteger(gp)) return gp.toLocaleString('en-US');
  return gp.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** 按小队人数（1–10）重新计算精确均分方案（含余数） */
export function computePartySplit(totalValueGp: number, partySize: number): PartySplit {
  const safeParty = Math.max(1, Math.min(10, Math.round(partySize)));
  const totalCp = Math.round(totalValueGp * 100);
  const eachCp = Math.floor(totalCp / safeParty);
  const remainderCp = totalCp % safeParty;
  return {
    partySize: safeParty,
    totalValueGp: totalCp / 100,
    eachGp: eachCp / 100,
    remainderGp: remainderCp / 100,
    remainderCp,
  };
}

const GEMS_BY_VALUE: Record<number, readonly string[]> = {
  10: [
    'Azurite',
    'Banded Agate',
    'Blue Quartz',
    'Eye Agate',
    'Hematite',
    'Lapis Lazuli',
    'Malachite',
    'Moss Agate',
    'Obsidian',
    'Rhodochrosite',
    'Tiger Eye',
    'Turquoise',
  ],
  50: [
    'Bloodstone',
    'Carnelian',
    'Chalcedony',
    'Chrysoprase',
    'Citrine',
    'Jasper',
    'Moonstone',
    'Onyx',
    'Quartz',
    'Sardonyx',
    'Star Rose Quartz',
    'Zircon',
  ],
  100: [
    'Amber',
    'Amethyst',
    'Chrysoberyl',
    'Coral',
    'Garnet',
    'Jade',
    'Jet',
    'Pearl',
    'Spinel',
    'Tourmaline',
  ],
  500: [
    'Alexandrite',
    'Aquamarine',
    'Black Pearl',
    'Blue Spinel',
    'Peridot',
    'Topaz',
  ],
  1000: [
    'Black Opal',
    'Blue Sapphire',
    'Emerald',
    'Fire Opal',
    'Opal',
    'Star Ruby',
    'Star Sapphire',
    'Yellow Sapphire',
  ],
  5000: [
    'Black Sapphire',
    'Diamond',
    'Jacinth',
    'Ruby',
  ],
};

const ART_BY_VALUE: Record<number, readonly string[]> = {
  25: [
    'Silver ewer',
    'Carved bone statuette',
    'Small gold bracelet',
    'Cloth-of-gold vestments',
    'Black velvet mask stitched with silver thread',
    'Copper chalice with silver filigree',
    'Pair of engraved bone dice',
    'Small mirror set in a painted wooden frame',
    'Embroidered silk handkerchief',
    'Gold locket with a painted portrait inside',
  ],
  250: [
    'Gold ring set with bloodstones',
    'Carved ivory statuette',
    'Large gold bracelet',
    'Silver necklace with a gemstone pendant',
    'Bronze crown',
    'Silk robe with gold embroidery',
    'Large well-made tapestry',
    'Brass mug with jade inlay',
    'Box of turquoise animal figurines',
    'Gold bird cage with electrum filigree',
  ],
  750: [
    'Silver chalice set with moonstones',
    'Silver-plated steel longsword with jet set in hilt',
    'Carved harp of exotic wood with ivory inlay and zircon gems',
    'Small gold idol',
    'Gold dragon comb set with red garnets as eyes',
    'Bottle stopper cork embossed with gold leaf and set with amethysts',
    'Ceremonial electrum dagger with a black pearl in the pommel',
    'Silver and gold brooch',
    'Obsidian statuette with gold fittings and inlay',
    'Painted gold war mask',
  ],
  2500: [
    'Fine gold chain set with a fire opal',
    'Old masterpiece painting',
    'Embroidered silk and velvet mantle set with numerous moonstones',
    'Platinum bracelet set with a sapphire',
    'Embroidered glove set with jewel chips',
    'Jeweled anklet',
    'Gold music box',
    'Gold circlet set with four aquamarines',
    'Eye patch with a mock eye set in blue sapphire and moonstone',
    'A necklace string of small pink pearls',
  ],
  7500: [
    'Jeweled gold crown',
    'Jeweled platinum ring',
    'Small gold statuette set with rubies',
    'Gold cup set with emeralds',
    'Gold jewelry box with platinum filigree',
    'Painted gold child’s sarcophagus',
    'Jade game board with solid gold playing pieces',
    'Bejeweled ivory drinking horn with gold filigree',
  ],
};

/** D&D 5e SRD 5.1 魔法物品表 A–I（含官方稀有度） */
const MAGIC_ITEM_TABLES: Record<MagicTableId, readonly WeightedRange<MagicItemEntry>[]> = {
  A: [
    { min: 1, max: 50, value: { name: 'Potion of Healing', rarity: 'common' } },
    { min: 51, max: 60, value: { name: 'Spell Scroll (Cantrip)', rarity: 'common' } },
    { min: 61, max: 70, value: { name: 'Potion of Climbing', rarity: 'common' } },
    { min: 71, max: 90, value: { name: 'Spell Scroll (1st Level)', rarity: 'common' } },
    { min: 91, max: 94, value: { name: 'Spell Scroll (2nd Level)', rarity: 'uncommon' } },
    { min: 95, max: 98, value: { name: 'Potion of Greater Healing', rarity: 'uncommon' } },
    { min: 99, max: 99, value: { name: 'Bag of Holding', rarity: 'uncommon' } },
    { min: 100, max: 100, value: { name: 'Driftglobe', rarity: 'uncommon' } },
  ],
  B: [
    { min: 1, max: 15, value: { name: 'Potion of Greater Healing', rarity: 'uncommon' } },
    { min: 16, max: 22, value: { name: 'Potion of Fire Breath', rarity: 'uncommon' } },
    { min: 23, max: 29, value: { name: 'Potion of Resistance', rarity: 'uncommon' } },
    { min: 30, max: 34, value: { name: 'Ammunition, +1', rarity: 'uncommon' } },
    { min: 35, max: 39, value: { name: 'Potion of Animal Friendship', rarity: 'uncommon' } },
    { min: 40, max: 44, value: { name: 'Potion of Hill Giant Strength', rarity: 'uncommon' } },
    { min: 45, max: 49, value: { name: 'Potion of Growth', rarity: 'uncommon' } },
    { min: 50, max: 54, value: { name: 'Potion of Water Breathing', rarity: 'uncommon' } },
    { min: 55, max: 59, value: { name: 'Spell Scroll (2nd Level)', rarity: 'uncommon' } },
    { min: 60, max: 64, value: { name: 'Spell Scroll (3rd Level)', rarity: 'uncommon' } },
    { min: 65, max: 67, value: { name: 'Bag of Holding', rarity: 'uncommon' } },
    { min: 68, max: 70, value: { name: 'Restorative Ointment', rarity: 'uncommon' } },
    { min: 71, max: 73, value: { name: 'Oil of Slipperiness', rarity: 'uncommon' } },
    { min: 74, max: 75, value: { name: 'Dust of Disappearance', rarity: 'uncommon' } },
    { min: 76, max: 77, value: { name: 'Dust of Dryness', rarity: 'uncommon' } },
    { min: 78, max: 79, value: { name: 'Dust of Sneezing and Choking', rarity: 'uncommon' } },
    { min: 80, max: 81, value: { name: 'Elemental Gem', rarity: 'uncommon' } },
    { min: 82, max: 83, value: { name: 'Philter of Love', rarity: 'uncommon' } },
    { min: 84, max: 85, value: { name: 'Alchemy Jug', rarity: 'uncommon' } },
    { min: 86, max: 87, value: { name: 'Cap of Water Breathing', rarity: 'uncommon' } },
    { min: 88, max: 89, value: { name: 'Cloak of the Manta Ray', rarity: 'uncommon' } },
    { min: 90, max: 91, value: { name: 'Goggles of Night', rarity: 'uncommon' } },
    { min: 92, max: 93, value: { name: 'Immovable Rod', rarity: 'uncommon' } },
    { min: 94, max: 95, value: { name: 'Lantern of Revealing', rarity: 'uncommon' } },
    { min: 96, max: 97, value: { name: 'Mithral Armor', rarity: 'uncommon' } },
    { min: 98, max: 99, value: { name: 'Rope of Climbing', rarity: 'uncommon' } },
    { min: 100, max: 100, value: { name: 'Wand of Magic Detection', rarity: 'uncommon' } },
  ],
  C: [
    { min: 1, max: 15, value: { name: 'Potion of Superior Healing', rarity: 'rare' } },
    { min: 16, max: 22, value: { name: 'Spell Scroll (4th Level)', rarity: 'rare' } },
    { min: 23, max: 27, value: { name: 'Ammunition, +2', rarity: 'rare' } },
    { min: 28, max: 32, value: { name: 'Potion of Clairvoyance', rarity: 'rare' } },
    { min: 33, max: 37, value: { name: 'Potion of Diminution', rarity: 'rare' } },
    { min: 38, max: 42, value: { name: 'Potion of Gaseous Form', rarity: 'rare' } },
    { min: 43, max: 47, value: { name: 'Potion of Frost Giant Strength', rarity: 'rare' } },
    { min: 48, max: 52, value: { name: 'Potion of Stone Giant Strength', rarity: 'rare' } },
    { min: 53, max: 57, value: { name: 'Potion of Heroism', rarity: 'rare' } },
    { min: 58, max: 62, value: { name: 'Potion of Invulnerability', rarity: 'rare' } },
    { min: 63, max: 67, value: { name: 'Potion of Mind Reading', rarity: 'rare' } },
    { min: 68, max: 72, value: { name: 'Spell Scroll (5th Level)', rarity: 'rare' } },
    { min: 73, max: 75, value: { name: 'Elixir of Health', rarity: 'rare' } },
    { min: 76, max: 78, value: { name: 'Oil of Etherealness', rarity: 'rare' } },
    { min: 79, max: 81, value: { name: 'Potion of Fire Giant Strength', rarity: 'rare' } },
    { min: 82, max: 84, value: { name: 'Efficient Quiver', rarity: 'uncommon' } },
    { min: 85, max: 87, value: { name: 'Scroll of Protection', rarity: 'rare' } },
    { min: 88, max: 89, value: { name: 'Bag of Beans', rarity: 'rare' } },
    { min: 90, max: 91, value: { name: 'Bead of Force', rarity: 'rare' } },
    { min: 92, max: 93, value: { name: 'Chime of Opening', rarity: 'rare' } },
    { min: 94, max: 95, value: { name: 'Decanter of Endless Water', rarity: 'uncommon' } },
    { min: 96, max: 97, value: { name: 'Folding Boat', rarity: 'rare' } },
    { min: 98, max: 99, value: { name: 'Handy Haversack', rarity: 'rare' } },
    { min: 100, max: 100, value: { name: 'Necklace of Fireballs', rarity: 'rare' } },
  ],
  D: [
    { min: 1, max: 20, value: { name: 'Potion of Supreme Healing', rarity: 'veryRare' } },
    { min: 21, max: 30, value: { name: 'Potion of Invisibility', rarity: 'veryRare' } },
    { min: 31, max: 40, value: { name: 'Potion of Speed', rarity: 'veryRare' } },
    { min: 41, max: 50, value: { name: 'Spell Scroll (6th Level)', rarity: 'veryRare' } },
    { min: 51, max: 57, value: { name: 'Spell Scroll (7th Level)', rarity: 'veryRare' } },
    { min: 58, max: 62, value: { name: 'Ammunition, +3', rarity: 'veryRare' } },
    { min: 63, max: 67, value: { name: 'Oil of Sharpness', rarity: 'veryRare' } },
    { min: 68, max: 72, value: { name: 'Potion of Flying', rarity: 'veryRare' } },
    { min: 73, max: 77, value: { name: 'Potion of Cloud Giant Strength', rarity: 'veryRare' } },
    { min: 78, max: 82, value: { name: 'Potion of Longevity', rarity: 'veryRare' } },
    { min: 83, max: 87, value: { name: 'Potion of Vitality', rarity: 'veryRare' } },
    { min: 88, max: 92, value: { name: 'Spell Scroll (8th Level)', rarity: 'veryRare' } },
    { min: 93, max: 95, value: { name: 'Horseshoes of a Zephyr', rarity: 'veryRare' } },
    { min: 96, max: 98, value: { name: 'Marvelous Pigments', rarity: 'veryRare' } },
    { min: 99, max: 99, value: { name: 'Bag of Devouring', rarity: 'veryRare' } },
    { min: 100, max: 100, value: { name: 'Portable Hole', rarity: 'rare' } },
  ],
  E: [
    { min: 1, max: 30, value: { name: 'Spell Scroll (8th Level)', rarity: 'veryRare' } },
    { min: 31, max: 55, value: { name: 'Potion of Storm Giant Strength', rarity: 'legendary' } },
    { min: 56, max: 70, value: { name: 'Potion of Supreme Healing', rarity: 'veryRare' } },
    { min: 71, max: 85, value: { name: 'Spell Scroll (9th Level)', rarity: 'legendary' } },
    { min: 86, max: 93, value: { name: 'Universal Solvent', rarity: 'legendary' } },
    { min: 94, max: 98, value: { name: 'Arrow of Slaying', rarity: 'veryRare' } },
    { min: 99, max: 100, value: { name: 'Sovereign Glue', rarity: 'legendary' } },
  ],
  F: [
    { min: 1, max: 15, value: { name: 'Weapon, +1', rarity: 'uncommon' } },
    { min: 16, max: 18, value: { name: 'Shield, +1', rarity: 'uncommon' } },
    { min: 19, max: 21, value: { name: 'Amulet of Proof against Detection and Location', rarity: 'uncommon' } },
    { min: 22, max: 24, value: { name: 'Boots of Elvenkind', rarity: 'uncommon' } },
    { min: 25, max: 27, value: { name: 'Boots of Striding and Springing', rarity: 'uncommon' } },
    { min: 28, max: 30, value: { name: 'Bracers of Archery', rarity: 'uncommon' } },
    { min: 31, max: 33, value: { name: 'Brooch of Shielding', rarity: 'uncommon' } },
    { min: 34, max: 36, value: { name: 'Broom of Flying', rarity: 'uncommon' } },
    { min: 37, max: 39, value: { name: 'Cloak of Elvenkind', rarity: 'uncommon' } },
    { min: 40, max: 42, value: { name: 'Cloak of Protection', rarity: 'uncommon' } },
    { min: 43, max: 45, value: { name: 'Gauntlets of Ogre Power', rarity: 'uncommon' } },
    { min: 46, max: 48, value: { name: 'Hat of Disguise', rarity: 'uncommon' } },
    { min: 49, max: 51, value: { name: 'Javelin of Lightning', rarity: 'uncommon' } },
    { min: 52, max: 54, value: { name: 'Pearl of Power', rarity: 'uncommon' } },
    { min: 55, max: 57, value: { name: 'Rod of the Pact Keeper, +1', rarity: 'uncommon' } },
    { min: 58, max: 60, value: { name: 'Slippers of Spider Climbing', rarity: 'uncommon' } },
    { min: 61, max: 63, value: { name: 'Staff of the Adder', rarity: 'uncommon' } },
    { min: 64, max: 66, value: { name: 'Staff of the Python', rarity: 'uncommon' } },
    { min: 67, max: 69, value: { name: 'Sword of Vengeance', rarity: 'uncommon' } },
    { min: 70, max: 72, value: { name: 'Trident of Fish Command', rarity: 'uncommon' } },
    { min: 73, max: 75, value: { name: 'Wand of Magic Missiles', rarity: 'uncommon' } },
    { min: 76, max: 78, value: { name: 'Wand of the War Mage, +1', rarity: 'uncommon' } },
    { min: 79, max: 81, value: { name: 'Wand of Web', rarity: 'uncommon' } },
    { min: 82, max: 84, value: { name: 'Adamantine Armor (Chain Mail)', rarity: 'uncommon' } },
    { min: 85, max: 87, value: { name: 'Boots of the Winterlands', rarity: 'uncommon' } },
    { min: 88, max: 90, value: { name: 'Circlet of Blasting', rarity: 'uncommon' } },
    { min: 91, max: 93, value: { name: 'Deck of Illusions', rarity: 'uncommon' } },
    { min: 94, max: 96, value: { name: 'Eyes of the Eagle', rarity: 'uncommon' } },
    { min: 97, max: 98, value: { name: 'Gloves of Missile Snaring', rarity: 'uncommon' } },
    { min: 99, max: 100, value: { name: 'Winged Boots', rarity: 'uncommon' } },
  ],
  G: [
    { min: 1, max: 11, value: { name: 'Weapon, +2', rarity: 'rare' } },
    { min: 12, max: 14, value: { name: 'Figurine of Wondrous Power (Onyx Dog)', rarity: 'rare' } },
    { min: 15, max: 18, value: { name: 'Amulet of Health', rarity: 'rare' } },
    { min: 19, max: 22, value: { name: 'Armor of Vulnerability', rarity: 'rare' } },
    { min: 23, max: 26, value: { name: 'Belt of Dwarvenkind', rarity: 'rare' } },
    { min: 27, max: 30, value: { name: 'Belt of Hill Giant Strength', rarity: 'rare' } },
    { min: 31, max: 34, value: { name: 'Boots of Levitation', rarity: 'rare' } },
    { min: 35, max: 38, value: { name: 'Boots of Speed', rarity: 'rare' } },
    { min: 39, max: 42, value: { name: 'Bracers of Defense', rarity: 'rare' } },
    { min: 43, max: 46, value: { name: 'Cape of the Mountebank', rarity: 'rare' } },
    { min: 47, max: 50, value: { name: 'Cloak of Displacement', rarity: 'rare' } },
    { min: 51, max: 54, value: { name: 'Cloak of the Bat', rarity: 'rare' } },
    { min: 55, max: 58, value: { name: 'Cube of Force', rarity: 'rare' } },
    { min: 59, max: 62, value: { name: 'Dagger of Venom', rarity: 'rare' } },
    { min: 63, max: 66, value: { name: 'Flame Tongue', rarity: 'rare' } },
    { min: 67, max: 70, value: { name: 'Gem of Seeing', rarity: 'rare' } },
    { min: 71, max: 74, value: { name: 'Mace of Disruption', rarity: 'rare' } },
    { min: 75, max: 78, value: { name: 'Mantle of Spell Resistance', rarity: 'rare' } },
    { min: 79, max: 82, value: { name: 'Ring of Evasion', rarity: 'rare' } },
    { min: 83, max: 86, value: { name: 'Ring of Protection', rarity: 'rare' } },
    { min: 87, max: 90, value: { name: 'Ring of Spell Storing', rarity: 'rare' } },
    { min: 91, max: 94, value: { name: 'Shield, +2', rarity: 'rare' } },
    { min: 95, max: 97, value: { name: 'Sun Blade', rarity: 'rare' } },
    { min: 98, max: 100, value: { name: 'Wand of Fireballs', rarity: 'rare' } },
  ],
  H: [
    { min: 1, max: 10, value: { name: 'Weapon, +3', rarity: 'veryRare' } },
    { min: 11, max: 14, value: { name: 'Amulet of the Planes', rarity: 'veryRare' } },
    { min: 15, max: 18, value: { name: 'Carpet of Flying', rarity: 'veryRare' } },
    { min: 19, max: 22, value: { name: 'Crystal Ball', rarity: 'veryRare' } },
    { min: 23, max: 26, value: { name: 'Ring of Regeneration', rarity: 'veryRare' } },
    { min: 27, max: 30, value: { name: 'Ring of Shooting Stars', rarity: 'veryRare' } },
    { min: 31, max: 34, value: { name: 'Ring of Telekinesis', rarity: 'veryRare' } },
    { min: 35, max: 38, value: { name: 'Robe of Scintillating Colors', rarity: 'veryRare' } },
    { min: 39, max: 42, value: { name: 'Robe of Stars', rarity: 'veryRare' } },
    { min: 43, max: 46, value: { name: 'Rod of Absorption', rarity: 'veryRare' } },
    { min: 47, max: 50, value: { name: 'Rod of Alertness', rarity: 'veryRare' } },
    { min: 51, max: 54, value: { name: 'Rod of Security', rarity: 'veryRare' } },
    { min: 55, max: 58, value: { name: 'Scimitar of Speed', rarity: 'veryRare' } },
    { min: 59, max: 62, value: { name: 'Shield, +3', rarity: 'veryRare' } },
    { min: 63, max: 66, value: { name: 'Staff of Fire', rarity: 'veryRare' } },
    { min: 67, max: 70, value: { name: 'Staff of Frost', rarity: 'veryRare' } },
    { min: 71, max: 74, value: { name: 'Staff of Power', rarity: 'veryRare' } },
    { min: 75, max: 78, value: { name: 'Staff of Striking', rarity: 'veryRare' } },
    { min: 79, max: 82, value: { name: 'Staff of Thunder and Lightning', rarity: 'veryRare' } },
    { min: 83, max: 86, value: { name: 'Sword of Sharpness', rarity: 'veryRare' } },
    { min: 87, max: 90, value: { name: 'Wand of Polymorph', rarity: 'veryRare' } },
    { min: 91, max: 94, value: { name: 'Cloak of Arachnida', rarity: 'veryRare' } },
    { min: 95, max: 97, value: { name: 'Dancing Sword', rarity: 'veryRare' } },
    { min: 98, max: 100, value: { name: 'Frost Brand', rarity: 'veryRare' } },
  ],
  I: [
    { min: 1, max: 6, value: { name: 'Defender', rarity: 'legendary' } },
    { min: 7, max: 12, value: { name: 'Hammer of Thunderbolts', rarity: 'legendary' } },
    { min: 13, max: 18, value: { name: 'Luck Blade', rarity: 'legendary' } },
    { min: 19, max: 24, value: { name: 'Sword of Answering', rarity: 'legendary' } },
    { min: 25, max: 30, value: { name: 'Holy Avenger', rarity: 'legendary' } },
    { min: 31, max: 36, value: { name: 'Ring of Djinni Summoning', rarity: 'legendary' } },
    { min: 37, max: 42, value: { name: 'Ring of Invisibility', rarity: 'legendary' } },
    { min: 43, max: 48, value: { name: 'Ring of Spell Turning', rarity: 'legendary' } },
    { min: 49, max: 54, value: { name: 'Rod of Lordly Might', rarity: 'legendary' } },
    { min: 55, max: 60, value: { name: 'Staff of the Magi', rarity: 'legendary' } },
    { min: 61, max: 66, value: { name: 'Vorpal Sword', rarity: 'legendary' } },
    { min: 67, max: 72, value: { name: 'Belt of Storm Giant Strength', rarity: 'legendary' } },
    { min: 73, max: 78, value: { name: 'Cloak of Invisibility', rarity: 'legendary' } },
    { min: 79, max: 84, value: { name: 'Deck of Many Things', rarity: 'legendary' } },
    { min: 85, max: 90, value: { name: 'Ring of Three Wishes', rarity: 'legendary' } },
    { min: 91, max: 95, value: { name: 'Robe of the Archmagi', rarity: 'legendary' } },
    { min: 96, max: 100, value: { name: 'Sphere of Annihilation', rarity: 'legendary' } },
  ],
};

type CoinRollSpec = Partial<Record<keyof Coins, DiceSpec>>;

const INDIVIDUAL_TABLES: Record<CrTier, readonly WeightedRange<CoinRollSpec>[]> = {
  cr0_4: [
    { min: 1, max: 30, value: { cp: { count: 5, sides: 6 } } },
    { min: 31, max: 60, value: { sp: { count: 4, sides: 6 } } },
    { min: 61, max: 70, value: { ep: { count: 3, sides: 6 } } },
    { min: 71, max: 95, value: { gp: { count: 3, sides: 6 } } },
    { min: 96, max: 100, value: { pp: { count: 1, sides: 6 } } },
  ],
  cr5_10: [
    { min: 1, max: 30, value: { cp: { count: 4, sides: 6, multiplier: 100 }, ep: { count: 1, sides: 6, multiplier: 10 } } },
    { min: 31, max: 60, value: { sp: { count: 6, sides: 6, multiplier: 10 }, gp: { count: 2, sides: 6, multiplier: 10 } } },
    { min: 61, max: 70, value: { ep: { count: 3, sides: 6, multiplier: 10 }, gp: { count: 2, sides: 6, multiplier: 10 } } },
    { min: 71, max: 95, value: { gp: { count: 4, sides: 6, multiplier: 10 } } },
    { min: 96, max: 100, value: { gp: { count: 2, sides: 6, multiplier: 10 }, pp: { count: 3, sides: 6 } } },
  ],
  cr11_16: [
    { min: 1, max: 20, value: { sp: { count: 4, sides: 6, multiplier: 100 }, gp: { count: 1, sides: 6, multiplier: 100 } } },
    { min: 21, max: 35, value: { ep: { count: 1, sides: 6, multiplier: 100 }, gp: { count: 1, sides: 6, multiplier: 100 } } },
    { min: 36, max: 75, value: { gp: { count: 2, sides: 6, multiplier: 100 }, pp: { count: 1, sides: 6, multiplier: 10 } } },
    { min: 76, max: 100, value: { gp: { count: 2, sides: 6, multiplier: 100 }, pp: { count: 2, sides: 6, multiplier: 10 } } },
  ],
  cr17_plus: [
    { min: 1, max: 15, value: { ep: { count: 2, sides: 6, multiplier: 1000 }, gp: { count: 8, sides: 6, multiplier: 100 } } },
    { min: 16, max: 55, value: { gp: { count: 1, sides: 6, multiplier: 1000 }, pp: { count: 1, sides: 6, multiplier: 100 } } },
    { min: 56, max: 100, value: { gp: { count: 1, sides: 6, multiplier: 1000 }, pp: { count: 2, sides: 6, multiplier: 100 } } },
  ],
};

const HOARD_BASE_COINS: Record<CrTier, CoinRollSpec> = {
  cr0_4: {
    cp: { count: 6, sides: 6, multiplier: 100 },
    sp: { count: 3, sides: 6, multiplier: 100 },
    gp: { count: 2, sides: 6, multiplier: 10 },
  },
  cr5_10: {
    cp: { count: 2, sides: 6, multiplier: 100 },
    sp: { count: 2, sides: 6, multiplier: 1000 },
    gp: { count: 6, sides: 6, multiplier: 100 },
    pp: { count: 3, sides: 6, multiplier: 10 },
  },
  cr11_16: {
    gp: { count: 4, sides: 6, multiplier: 1000 },
    pp: { count: 5, sides: 6, multiplier: 100 },
  },
  cr17_plus: {
    gp: { count: 12, sides: 6, multiplier: 1000 },
    pp: { count: 8, sides: 6, multiplier: 1000 },
  },
};

const HOARD_TABLES: Record<CrTier, readonly WeightedRange<HoardOutcome>[]> = {
  cr0_4: [
    { min: 1, max: 6, value: {} },
    { min: 7, max: 16, value: { valuable: { kind: 'gem', unitValueGp: 10, dice: { count: 2, sides: 6 } } } },
    { min: 17, max: 26, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } } } },
    { min: 27, max: 36, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 2, sides: 6 } } } },
    { min: 37, max: 44, value: { valuable: { kind: 'gem', unitValueGp: 10, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 45, max: 52, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 53, max: 60, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 61, max: 65, value: { valuable: { kind: 'gem', unitValueGp: 10, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 66, max: 70, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 71, max: 75, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 76, max: 78, value: { valuable: { kind: 'gem', unitValueGp: 10, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 79, max: 80, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 81, max: 85, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 86, max: 92, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 4 } }] } },
    { min: 93, max: 97, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 4 } }] } },
    { min: 98, max: 99, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 1 } }] } },
    { min: 100, max: 100, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 2, sides: 6 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 1 } }] } },
  ],
  cr5_10: [
    { min: 1, max: 4, value: {} },
    { min: 5, max: 10, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } } } },
    { min: 11, max: 16, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 3, sides: 6 } } } },
    { min: 17, max: 22, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } } } },
    { min: 23, max: 28, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } } } },
    { min: 29, max: 32, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 33, max: 36, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 37, max: 40, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 41, max: 44, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 6 } }] } },
    { min: 45, max: 49, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 50, max: 54, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 55, max: 59, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 60, max: 63, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'B', dice: { count: 1, sides: 4 } }] } },
    { min: 64, max: 66, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 67, max: 69, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 70, max: 72, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 73, max: 74, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 4 } }] } },
    { min: 75, max: 76, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 1 } }] } },
    { min: 77, max: 78, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 1 } }] } },
    { min: 79, max: 79, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 1 } }] } },
    { min: 80, max: 80, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 1 } }] } },
    { min: 81, max: 84, value: { valuable: { kind: 'art', unitValueGp: 25, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 4 } }] } },
    { min: 85, max: 88, value: { valuable: { kind: 'gem', unitValueGp: 50, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 4 } }] } },
    { min: 89, max: 91, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 4 } }] } },
    { min: 92, max: 94, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 4 } }] } },
    { min: 95, max: 96, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 97, max: 98, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 99, max: 99, value: { valuable: { kind: 'gem', unitValueGp: 100, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'H', dice: { count: 1, sides: 1 } }] } },
    { min: 100, max: 100, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'H', dice: { count: 1, sides: 1 } }] } },
  ],
  cr11_16: [
    { min: 1, max: 3, value: {} },
    { min: 4, max: 6, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } } } },
    { min: 7, max: 9, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } } } },
    { min: 10, max: 12, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } } } },
    { min: 13, max: 15, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } } } },
    { min: 16, max: 19, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 4 } }, { table: 'B', dice: { count: 1, sides: 6 } }] } },
    { min: 20, max: 23, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 4 } }, { table: 'B', dice: { count: 1, sides: 6 } }] } },
    { min: 24, max: 26, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 4 } }, { table: 'B', dice: { count: 1, sides: 6 } }] } },
    { min: 27, max: 29, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'A', dice: { count: 1, sides: 4 } }, { table: 'B', dice: { count: 1, sides: 6 } }] } },
    { min: 30, max: 35, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 6 } }] } },
    { min: 36, max: 40, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 6 } }] } },
    { min: 41, max: 45, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 6 } }] } },
    { min: 46, max: 50, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 6 } }] } },
    { min: 51, max: 54, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 4 } }] } },
    { min: 55, max: 58, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 4 } }] } },
    { min: 59, max: 62, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 4 } }] } },
    { min: 63, max: 66, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 4 } }] } },
    { min: 67, max: 68, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 1 } }] } },
    { min: 69, max: 70, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 1 } }] } },
    { min: 71, max: 72, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 1 } }] } },
    { min: 73, max: 74, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 1 } }] } },
    { min: 75, max: 76, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 1 } }, { table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 77, max: 78, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 1 } }, { table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 79, max: 80, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 1 } }, { table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 81, max: 82, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'F', dice: { count: 1, sides: 1 } }, { table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 83, max: 85, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'H', dice: { count: 1, sides: 4 } }] } },
    { min: 86, max: 88, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'H', dice: { count: 1, sides: 4 } }] } },
    { min: 89, max: 90, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'H', dice: { count: 1, sides: 4 } }] } },
    { min: 91, max: 92, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'H', dice: { count: 1, sides: 4 } }] } },
    { min: 93, max: 94, value: { valuable: { kind: 'art', unitValueGp: 250, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 1 } }] } },
    { min: 95, max: 96, value: { valuable: { kind: 'art', unitValueGp: 750, dice: { count: 2, sides: 4 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 1 } }] } },
    { min: 97, max: 98, value: { valuable: { kind: 'gem', unitValueGp: 500, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 1 } }] } },
    { min: 99, max: 100, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 1 } }] } },
  ],
  cr17_plus: [
    { min: 1, max: 2, value: {} },
    { min: 3, max: 5, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } } } },
    { min: 6, max: 8, value: { valuable: { kind: 'art', unitValueGp: 2500, dice: { count: 1, sides: 10 } } } },
    { min: 9, max: 11, value: { valuable: { kind: 'art', unitValueGp: 7500, dice: { count: 1, sides: 4 } } } },
    { min: 12, max: 14, value: { valuable: { kind: 'gem', unitValueGp: 5000, dice: { count: 1, sides: 8 } } } },
    { min: 15, max: 22, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 8 } }] } },
    { min: 23, max: 30, value: { valuable: { kind: 'art', unitValueGp: 2500, dice: { count: 1, sides: 10 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 8 } }] } },
    { min: 31, max: 38, value: { valuable: { kind: 'art', unitValueGp: 7500, dice: { count: 1, sides: 4 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 8 } }] } },
    { min: 39, max: 46, value: { valuable: { kind: 'gem', unitValueGp: 5000, dice: { count: 1, sides: 8 } }, magicRolls: [{ table: 'C', dice: { count: 1, sides: 8 } }] } },
    { min: 47, max: 52, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 6 } }] } },
    { min: 53, max: 58, value: { valuable: { kind: 'art', unitValueGp: 2500, dice: { count: 1, sides: 10 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 6 } }] } },
    { min: 59, max: 63, value: { valuable: { kind: 'art', unitValueGp: 7500, dice: { count: 1, sides: 4 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 6 } }] } },
    { min: 64, max: 68, value: { valuable: { kind: 'gem', unitValueGp: 5000, dice: { count: 1, sides: 8 } }, magicRolls: [{ table: 'D', dice: { count: 1, sides: 6 } }] } },
    { min: 69, max: 69, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 6 } }] } },
    { min: 70, max: 70, value: { valuable: { kind: 'art', unitValueGp: 2500, dice: { count: 1, sides: 10 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 6 } }] } },
    { min: 71, max: 71, value: { valuable: { kind: 'art', unitValueGp: 7500, dice: { count: 1, sides: 4 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 6 } }] } },
    { min: 72, max: 72, value: { valuable: { kind: 'gem', unitValueGp: 5000, dice: { count: 1, sides: 8 } }, magicRolls: [{ table: 'E', dice: { count: 1, sides: 6 } }] } },
    { min: 73, max: 74, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 75, max: 76, value: { valuable: { kind: 'art', unitValueGp: 2500, dice: { count: 1, sides: 10 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 77, max: 78, value: { valuable: { kind: 'art', unitValueGp: 7500, dice: { count: 1, sides: 4 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 79, max: 80, value: { valuable: { kind: 'gem', unitValueGp: 5000, dice: { count: 1, sides: 8 } }, magicRolls: [{ table: 'G', dice: { count: 1, sides: 4 } }] } },
    { min: 81, max: 85, value: { valuable: { kind: 'gem', unitValueGp: 1000, dice: { count: 3, sides: 6 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 4 } }] } },
    { min: 86, max: 90, value: { valuable: { kind: 'art', unitValueGp: 2500, dice: { count: 1, sides: 10 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 4 } }] } },
    { min: 91, max: 95, value: { valuable: { kind: 'art', unitValueGp: 7500, dice: { count: 1, sides: 4 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 4 } }] } },
    { min: 96, max: 100, value: { valuable: { kind: 'gem', unitValueGp: 5000, dice: { count: 1, sides: 8 } }, magicRolls: [{ table: 'I', dice: { count: 1, sides: 4 } }] } },
  ],
};

function applyCoinSpec(
  spec: CoinRollSpec,
  coins: Coins,
  rollLog: RollLogEntry[],
  prefix: string,
): void {
  const keys: Array<keyof Coins> = ['cp', 'sp', 'ep', 'gp', 'pp'];
  for (const key of keys) {
    const dice = spec[key];
    if (!dice) continue;
    const rolled = rollDice(dice);
    coins[key] += rolled.total;
    rollLog.push({
      step: prefix,
      formula: `${rolled.formula} ${key.toUpperCase()}`,
      result: `${rolled.total.toLocaleString('en-US')} ${key.toUpperCase()}`,
    });
  }
}

/** 按 D&D 5e SRD 规则生成单怪掉落或 Boss 宝库战利品 */
export function generateDndLoot(options: GenerateLootOptions): LootResult {
  const safeMonsters =
    options.mode === 'individual' ? Math.max(1, Math.min(20, Math.round(options.monsterCount))) : 1;
  const safeParty = Math.max(1, Math.min(10, Math.round(options.partySize)));

  const coins: Coins = { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };
  const valuables: ValuableBatch[] = [];
  const magicItems: RolledMagicItem[] = [];
  const rollLog: RollLogEntry[] = [];

  if (options.mode === 'individual') {
    const table = INDIVIDUAL_TABLES[options.crTier];
    for (let i = 1; i <= safeMonsters; i++) {
      const d100 = rollD100();
      const spec = pickFromRange(d100, table);
      rollLog.push({
        step: `#${i}`,
        formula: 'd100',
        result: `${d100}`,
      });
      applyCoinSpec(spec, coins, rollLog, `#${i}`);
    }
  } else {
    const baseSpec = HOARD_BASE_COINS[options.crTier];
    applyCoinSpec(baseSpec, coins, rollLog, 'Hoard Coins');

    const hoardD100 = rollD100();
    const outcome = pickFromRange(hoardD100, HOARD_TABLES[options.crTier]);
    rollLog.push({
      step: 'Hoard Table',
      formula: 'd100',
      result: `${hoardD100}`,
    });

    if (outcome.valuable) {
      const { kind, unitValueGp, dice } = outcome.valuable;
      const rolled = rollDice(dice);
      const pool = kind === 'gem' ? GEMS_BY_VALUE[unitValueGp] : ART_BY_VALUE[unitValueGp];
      const items: string[] = [];
      for (let i = 0; i < rolled.total; i++) {
        items.push(pickRandom(pool));
      }
      valuables.push({
        kind,
        unitValueGp,
        count: rolled.total,
        totalValueGp: rolled.total * unitValueGp,
        diceFormula: rolled.formula,
        items,
      });
      rollLog.push({
        step: kind === 'gem' ? `${unitValueGp} GP Gems` : `${unitValueGp} GP Art`,
        formula: rolled.formula,
        result: `${rolled.total} × ${unitValueGp.toLocaleString('en-US')} GP`,
      });
    }

    if (outcome.magicRolls) {
      for (const magicRoll of outcome.magicRolls) {
        const countRoll =
          magicRoll.dice.sides === 1
            ? { total: magicRoll.dice.count, formula: `${magicRoll.dice.count}` }
            : rollDice(magicRoll.dice);

        rollLog.push({
          step: `Magic Table ${magicRoll.table}`,
          formula: countRoll.formula,
          result: `${countRoll.total}`,
        });

        const table = MAGIC_ITEM_TABLES[magicRoll.table];
        for (let i = 0; i < countRoll.total; i++) {
          const itemD100 = rollD100();
          const picked = pickFromRange(itemD100, table);
          magicItems.push({
            name: picked.name,
            rarity: picked.rarity,
            table: magicRoll.table,
            d100Roll: itemD100,
          });
          rollLog.push({
            step: `Table ${magicRoll.table} #${i + 1}`,
            formula: 'd100',
            result: `${itemD100} → ${picked.name}`,
          });
        }
      }
    }
  }

  const coinValueGp = coinsToCopper(coins) / 100;
  const valuablesValueGp = valuables.reduce((sum, batch) => sum + batch.totalValueGp, 0);
  const totalValueGp = Math.round((coinValueGp + valuablesValueGp) * 100) / 100;
  const partySplit = computePartySplit(totalValueGp, safeParty);

  return {
    mode: options.mode,
    crTier: options.crTier,
    monsterCount: safeMonsters,
    coins,
    coinValueGp,
    valuablesValueGp,
    totalValueGp,
    valuables,
    magicItems,
    partySplit,
    rollLog,
  };
}

export interface ReportLabels {
  title: string;
  modeLabel: string;
  crLabel: string;
  monstersLabel?: string;
  coinsHeading: string;
  coinValueLabel: string;
  valuablesHeading: string;
  gemsLabel: string;
  artLabel: string;
  magicHeading: string;
  noneLabel: string;
  partyHeading: string;
  partySummary: string;
  totalValueLabel: string;
  rarityLabels: Record<MagicRarity, string>;
}

/** 格式化跑团战利品战报（Markdown 或纯文本） */
export function formatLootReport(
  result: LootResult,
  labels: ReportLabels,
  format: 'markdown' | 'text',
): string {
  const isMd = format === 'markdown';
  const lines: string[] = [];

  lines.push(isMd ? `# ${labels.title}` : labels.title);
  const metaParts = [labels.modeLabel, labels.crLabel];
  if (result.mode === 'individual' && labels.monstersLabel) {
    metaParts.push(labels.monstersLabel);
  }
  lines.push(isMd ? `> ${metaParts.join(' · ')}` : metaParts.join(' | '));
  lines.push('');

  lines.push(isMd ? `## ${labels.coinsHeading}` : `${labels.coinsHeading}:`);
  const rawCoinEntries: Array<[string, number]> = [
    ['PP', result.coins.pp],
    ['GP', result.coins.gp],
    ['EP', result.coins.ep],
    ['SP', result.coins.sp],
    ['CP', result.coins.cp],
  ];
  const coinEntries = rawCoinEntries.filter(([, amount]) => amount > 0);

  if (coinEntries.length === 0) {
    lines.push(isMd ? `- ${labels.noneLabel}` : `  - ${labels.noneLabel}`);
  } else {
    const coinText = coinEntries
      .map(([unit, amount]) => `${amount.toLocaleString('en-US')} ${unit}`)
      .join(', ');
    lines.push(isMd ? `- ${coinText}` : `  ${coinText}`);
  }
  lines.push(
    isMd
      ? `- **${labels.coinValueLabel}:** ${formatGp(result.coinValueGp)} GP`
      : `  ${labels.coinValueLabel}: ${formatGp(result.coinValueGp)} GP`,
  );

  if (result.mode === 'hoard') {
    lines.push('');
    lines.push(isMd ? `## ${labels.valuablesHeading}` : `${labels.valuablesHeading}:`);
    if (result.valuables.length === 0) {
      lines.push(isMd ? `- ${labels.noneLabel}` : `  - ${labels.noneLabel}`);
    } else {
      for (const batch of result.valuables) {
        const kindLabel = batch.kind === 'gem' ? labels.gemsLabel : labels.artLabel;
        lines.push(
          isMd
            ? `- **${batch.count} × ${formatGp(batch.unitValueGp)} GP ${kindLabel}** (${formatGp(batch.totalValueGp)} GP): ${batch.items.join(', ')}`
            : `  - ${batch.count} x ${formatGp(batch.unitValueGp)} GP ${kindLabel} (${formatGp(batch.totalValueGp)} GP): ${batch.items.join(', ')}`,
        );
      }
    }

    lines.push('');
    lines.push(isMd ? `## ${labels.magicHeading}` : `${labels.magicHeading}:`);
    if (result.magicItems.length === 0) {
      lines.push(isMd ? `- ${labels.noneLabel}` : `  - ${labels.noneLabel}`);
    } else {
      for (const item of result.magicItems) {
        const rarityText = labels.rarityLabels[item.rarity];
        lines.push(
          isMd
            ? `- **${item.name}** (${rarityText} · Table ${item.table}, d100=${item.d100Roll})`
            : `  - ${item.name} [${rarityText} | Table ${item.table}, d100=${item.d100Roll}]`,
        );
      }
    }
  }

  lines.push('');
  lines.push(isMd ? `## ${labels.partyHeading}` : `${labels.partyHeading}:`);
  lines.push(
    isMd
      ? `- **${labels.totalValueLabel}:** ${formatGp(result.totalValueGp)} GP`
      : `  ${labels.totalValueLabel}: ${formatGp(result.totalValueGp)} GP`,
  );
  lines.push(isMd ? `- ${labels.partySummary}` : `  ${labels.partySummary}`);

  return lines.join('\n');
}
