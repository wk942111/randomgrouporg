import { randomInt, shuffle } from '@/utils/random';

export type CreatureType =
  | 'humanoid'
  | 'undead'
  | 'construct'
  | 'aberration'
  | 'beast'
  | 'fiend'
  | 'dragon'
  | 'fey';

export type CreatureSize = 'tiny' | 'small' | 'medium' | 'large' | 'huge' | 'gargantuan';

export type CrTier = 'low' | 'mid' | 'high' | 'legendary';

export type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type SkillKey =
  | 'acrobatics'
  | 'arcana'
  | 'athletics'
  | 'deception'
  | 'insight'
  | 'intimidation'
  | 'investigation'
  | 'nature'
  | 'perception'
  | 'persuasion'
  | 'religion'
  | 'stealth'
  | 'survival';

export type ActionKind = 'melee' | 'ranged' | 'spell' | 'special';

export interface StatBlockAction {
  id: string;
  name: string;
  kind: ActionKind;
  attackAbility: AbilityKey;
  reachOrRange: string;
  damageDiceCount: number;
  damageDie: number;
  damageType: string;
  saveAbility?: AbilityKey;
  extraNote?: string;
}

export interface StatBlockTrait {
  name: string;
  description: string;
}

export interface LegendaryAction {
  name: string;
  cost: number;
  description: string;
}

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface GeneratedStatBlock {
  name: string;
  creatureType: CreatureType;
  size: CreatureSize;
  alignment: string;
  crTier: CrTier;
  crLabel: string;
  crNumeric: number;
  xp: number;
  proficiencyBonus: number;
  armorClass: number;
  armorNote: string;
  hitDiceCount: number;
  hitDieSides: number;
  speed: string;
  abilities: AbilityScores;
  savingThrows: AbilityKey[];
  skills: SkillKey[];
  damageResistances: string[];
  damageImmunities: string[];
  conditionImmunities: string[];
  senses: string[];
  languages: string[];
  traits: StatBlockTrait[];
  multiattackCount: number;
  actions: StatBlockAction[];
  legendaryActions: LegendaryAction[];
  spellcastingAbility?: AbilityKey;
}

export const CREATURE_TYPES: readonly CreatureType[] = [
  'humanoid',
  'undead',
  'construct',
  'aberration',
  'beast',
  'fiend',
  'dragon',
  'fey',
];

export const CREATURE_SIZES: readonly CreatureSize[] = [
  'tiny',
  'small',
  'medium',
  'large',
  'huge',
  'gargantuan',
];

export const CR_TIERS: readonly CrTier[] = ['low', 'mid', 'high', 'legendary'];

export const ABILITY_KEYS: readonly AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const SIZE_HIT_DIE: Record<CreatureSize, number> = {
  tiny: 4,
  small: 6,
  medium: 8,
  large: 10,
  huge: 12,
  gargantuan: 20,
};

export const SKILL_ABILITY_MAP: Record<SkillKey, AbilityKey> = {
  acrobatics: 'dex',
  arcana: 'int',
  athletics: 'str',
  deception: 'cha',
  insight: 'wis',
  intimidation: 'cha',
  investigation: 'int',
  nature: 'int',
  perception: 'wis',
  persuasion: 'cha',
  religion: 'int',
  stealth: 'dex',
  survival: 'wis',
};

interface CrProfile {
  label: string;
  numeric: number;
  xp: number;
  pb: number;
  acMin: number;
  acMax: number;
  hpMin: number;
  hpMax: number;
  damageDiceMin: number;
  damageDiceMax: number;
  multiattack: number;
}

const CR_PROFILES: Record<CrTier, readonly CrProfile[]> = {
  low: [
    { label: '1/4', numeric: 0.25, xp: 50, pb: 2, acMin: 12, acMax: 13, hpMin: 11, hpMax: 22, damageDiceMin: 1, damageDiceMax: 1, multiattack: 1 },
    { label: '1/2', numeric: 0.5, xp: 100, pb: 2, acMin: 12, acMax: 14, hpMin: 18, hpMax: 32, damageDiceMin: 1, damageDiceMax: 1, multiattack: 1 },
    { label: '1', numeric: 1, xp: 200, pb: 2, acMin: 13, acMax: 14, hpMin: 26, hpMax: 42, damageDiceMin: 1, damageDiceMax: 2, multiattack: 1 },
    { label: '2', numeric: 2, xp: 450, pb: 2, acMin: 13, acMax: 15, hpMin: 38, hpMax: 58, damageDiceMin: 1, damageDiceMax: 2, multiattack: 2 },
  ],
  mid: [
    { label: '3', numeric: 3, xp: 700, pb: 2, acMin: 14, acMax: 15, hpMin: 55, hpMax: 78, damageDiceMin: 2, damageDiceMax: 2, multiattack: 2 },
    { label: '4', numeric: 4, xp: 1100, pb: 2, acMin: 14, acMax: 16, hpMin: 70, hpMax: 95, damageDiceMin: 2, damageDiceMax: 3, multiattack: 2 },
    { label: '5', numeric: 5, xp: 1800, pb: 3, acMin: 15, acMax: 16, hpMin: 85, hpMax: 115, damageDiceMin: 2, damageDiceMax: 3, multiattack: 2 },
    { label: '6', numeric: 6, xp: 2300, pb: 3, acMin: 15, acMax: 17, hpMin: 100, hpMax: 130, damageDiceMin: 2, damageDiceMax: 3, multiattack: 2 },
    { label: '7', numeric: 7, xp: 2900, pb: 3, acMin: 15, acMax: 17, hpMin: 115, hpMax: 145, damageDiceMin: 2, damageDiceMax: 4, multiattack: 2 },
  ],
  high: [
    { label: '8', numeric: 8, xp: 3900, pb: 3, acMin: 16, acMax: 17, hpMin: 132, hpMax: 162, damageDiceMin: 3, damageDiceMax: 4, multiattack: 2 },
    { label: '9', numeric: 9, xp: 5000, pb: 4, acMin: 16, acMax: 18, hpMin: 148, hpMax: 180, damageDiceMin: 3, damageDiceMax: 4, multiattack: 2 },
    { label: '10', numeric: 10, xp: 5900, pb: 4, acMin: 17, acMax: 18, hpMin: 165, hpMax: 198, damageDiceMin: 3, damageDiceMax: 5, multiattack: 2 },
    { label: '12', numeric: 12, xp: 8400, pb: 4, acMin: 17, acMax: 19, hpMin: 190, hpMax: 225, damageDiceMin: 3, damageDiceMax: 5, multiattack: 3 },
    { label: '14', numeric: 14, xp: 11500, pb: 5, acMin: 18, acMax: 19, hpMin: 215, hpMax: 255, damageDiceMin: 4, damageDiceMax: 5, multiattack: 3 },
  ],
  legendary: [
    { label: '15', numeric: 15, xp: 13000, pb: 5, acMin: 18, acMax: 19, hpMin: 240, hpMax: 280, damageDiceMin: 4, damageDiceMax: 6, multiattack: 3 },
    { label: '17', numeric: 17, xp: 18000, pb: 6, acMin: 19, acMax: 20, hpMin: 275, hpMax: 325, damageDiceMin: 4, damageDiceMax: 6, multiattack: 3 },
    { label: '19', numeric: 19, xp: 22000, pb: 6, acMin: 19, acMax: 21, hpMin: 310, hpMax: 360, damageDiceMin: 5, damageDiceMax: 7, multiattack: 3 },
    { label: '20', numeric: 20, xp: 25000, pb: 6, acMin: 20, acMax: 21, hpMin: 340, hpMax: 395, damageDiceMin: 5, damageDiceMax: 8, multiattack: 3 },
  ],
};

interface CreatureTypeTemplate {
  prefixes: readonly string[];
  roles: readonly string[];
  alignments: readonly string[];
  armorNotes: readonly string[];
  speeds: readonly string[];
  primaryAbilities: readonly AbilityKey[];
  savePool: readonly AbilityKey[];
  skillPool: readonly SkillKey[];
  resistances: readonly string[];
  immunities: readonly string[];
  conditionImmunities: readonly string[];
  senses: readonly string[];
  languages: readonly string[];
  traits: readonly StatBlockTrait[];
  meleeWeapons: readonly { name: string; die: number; damageType: string; ability: AbilityKey; reach: string; extra?: string }[];
  rangedOrSpell: readonly { name: string; kind: ActionKind; die: number; damageType: string; ability: AbilityKey; range: string; saveAbility?: AbilityKey; extra?: string }[];
  spellAbility?: AbilityKey;
}

const CREATURE_TEMPLATES: Record<CreatureType, CreatureTypeTemplate> = {
  humanoid: {
    prefixes: ['Ironveil', 'Ashford', 'Duskwatch', 'Redmark', 'Silverhelm', 'Thornwall', 'Oakhaven', 'Galeborn'],
    roles: ['Vanguard Captain', 'Guild Enforcer', 'Battle Magus', 'Shadow Scout', 'Relic Warden', 'Siege Tactician'],
    alignments: ['Lawful Neutral', 'Neutral', 'Chaotic Neutral', 'Lawful Evil', 'Neutral Good'],
    armorNotes: ['half plate', 'studded leather', 'chain shirt', 'breastplate', 'scale mail'],
    speeds: ['30 ft.', '35 ft.', '30 ft., climb 20 ft.'],
    primaryAbilities: ['str', 'dex', 'con'],
    savePool: ['str', 'dex', 'con', 'wis'],
    skillPool: ['athletics', 'perception', 'stealth', 'intimidation', 'insight', 'persuasion'],
    resistances: ['nonmagical bludgeoning (shield stance)'],
    immunities: [],
    conditionImmunities: [],
    senses: ['Darkvision 60 ft.'],
    languages: ['Common', 'Dwarvish', 'Elvish', 'Undercommon'],
    traits: [
      { name: 'Tactical Discipline', description: 'Has advantage on an attack roll against a creature if at least one ally is within 5 feet of the target and not incapacitated.' },
      { name: 'Parry Stance', description: 'Once per round, adds its proficiency bonus to AC against one melee attack that would hit it while wielding a melee weapon.' },
      { name: 'Brave Resolve', description: 'Has advantage on saving throws against being frightened.' },
      { name: 'Second Wind', description: 'Once per encounter as a bonus action, regains hit points equal to 1d10 plus its proficiency bonus.' },
    ],
    meleeWeapons: [
      { name: 'Longsword', die: 8, damageType: 'slashing', ability: 'str', reach: 'reach 5 ft.' },
      { name: 'Halberd', die: 10, damageType: 'slashing', ability: 'str', reach: 'reach 10 ft.' },
      { name: 'Rapier', die: 8, damageType: 'piercing', ability: 'dex', reach: 'reach 5 ft.' },
      { name: 'Warhammer', die: 8, damageType: 'bludgeoning', ability: 'str', reach: 'reach 5 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Heavy Crossbow', kind: 'ranged', die: 10, damageType: 'piercing', ability: 'dex', range: 'range 100/400 ft.' },
      { name: 'Longbow', kind: 'ranged', die: 8, damageType: 'piercing', ability: 'dex', range: 'range 150/600 ft.' },
      { name: 'Arcane Bolt', kind: 'spell', die: 10, damageType: 'force', ability: 'int', range: 'range 120 ft.' },
    ],
    spellAbility: 'int',
  },
  undead: {
    prefixes: ['Gravebound', 'Hollow', 'Blighted', 'Ossuary', 'Ashen', 'Cryptborn', 'Pale', 'Dread'],
    roles: ['Revenant', 'Bone Sentinel', 'Wraith Knight', 'Tomb Weaver', 'Cinder Ghoul', 'Dread Prelate'],
    alignments: ['Neutral Evil', 'Lawful Evil', 'Chaotic Evil'],
    armorNotes: ['rusted plate', 'natural armor', 'tattered mail', 'bone carapace'],
    speeds: ['30 ft.', '20 ft., hover 30 ft.', '30 ft., fly 40 ft. (hover)'],
    primaryAbilities: ['con', 'str', 'wis'],
    savePool: ['con', 'wis', 'cha'],
    skillPool: ['stealth', 'perception', 'intimidation', 'religion', 'arcana'],
    resistances: ['necrotic', 'cold'],
    immunities: ['poison'],
    conditionImmunities: ['poisoned', 'exhaustion'],
    senses: ['Darkvision 60 ft.', 'Darkvision 120 ft.'],
    languages: ['Common (understands in life)', 'Abyssal'],
    traits: [
      { name: 'Undead Fortitude', description: 'If damage reduces the creature to 0 hit points, it makes a Constitution saving throw (DC 5 + damage taken) unless the damage is radiant or from a critical hit. On a success, it drops to 1 hit point instead.' },
      { name: 'Turn Resistance', description: 'Has advantage on saving throws against any effect that turns undead.' },
      { name: 'Sunlight Sensitivity', description: 'While in bright sunlight, has disadvantage on attack rolls and Wisdom (Perception) checks that rely on sight.' },
      { name: 'Incorporeal Step', description: 'Can move through other creatures and solid objects as difficult terrain, taking force damage if it ends its turn inside an object.' },
    ],
    meleeWeapons: [
      { name: 'Graveblade', die: 8, damageType: 'slashing', ability: 'str', reach: 'reach 5 ft.', extra: 'plus 1d6 necrotic damage' },
      { name: 'Rotting Claw', die: 6, damageType: 'slashing', ability: 'str', reach: 'reach 5 ft.', extra: 'target must succeed on a CON save or lose 10 ft. speed until its next turn' },
      { name: 'Spectral Scythe', die: 10, damageType: 'necrotic', ability: 'dex', reach: 'reach 10 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Necrotic Ray', kind: 'spell', die: 8, damageType: 'necrotic', ability: 'wis', range: 'range 90 ft.', extra: 'target cannot regain hit points until the start of the creature’s next turn' },
      { name: 'Chill Grasp', kind: 'special', die: 8, damageType: 'cold', ability: 'cha', range: '30-ft. cone', saveAbility: 'con' },
    ],
    spellAbility: 'wis',
  },
  construct: {
    prefixes: ['Clockwork', 'Obsidian', 'Runeforged', 'Brass', 'Aegis', 'Basalt', 'Ironclad', 'Gilded'],
    roles: ['Automaton', 'Vault Guardian', 'Rune Golem', 'Arcane Warden', 'Siege Colossus', 'Sentinel Frame'],
    alignments: ['Unaligned', 'Lawful Neutral'],
    armorNotes: ['natural armor (plated frame)', 'runic stonework', 'reinforced iron hull'],
    speeds: ['30 ft.', '25 ft.', '30 ft., fly 30 ft. (hover)'],
    primaryAbilities: ['str', 'con', 'int'],
    savePool: ['str', 'con', 'wis'],
    skillPool: ['athletics', 'perception', 'investigation', 'arcana'],
    resistances: ['fire', 'lightning'],
    immunities: ['poison', 'psychic'],
    conditionImmunities: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'],
    senses: ['Darkvision 60 ft.', 'Blindsight 30 ft.'],
    languages: ['understands creator’s languages (cannot speak)'],
    traits: [
      { name: 'Immutable Form', description: 'Immune to any spell or effect that would alter its physical form.' },
      { name: 'Magic Resistance', description: 'Has advantage on saving throws against spells and other magical effects.' },
      { name: 'Siege Frame', description: 'Deals double damage to objects and structures.' },
      { name: 'Constructed Resilience', description: 'Does not require air, food, drink, or sleep.' },
    ],
    meleeWeapons: [
      { name: 'Piston Slam', die: 10, damageType: 'bludgeoning', ability: 'str', reach: 'reach 5 ft.' },
      { name: 'Runeblade Arm', die: 8, damageType: 'slashing', ability: 'str', reach: 'reach 10 ft.' },
      { name: 'Crushing Fist', die: 12, damageType: 'bludgeoning', ability: 'str', reach: 'reach 5 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Arcane Beam', kind: 'spell', die: 8, damageType: 'force', ability: 'int', range: 'range 90 ft.' },
      { name: 'Overload Pulse', kind: 'special', die: 8, damageType: 'lightning', ability: 'con', range: '15-ft. radius', saveAbility: 'dex' },
    ],
    spellAbility: 'int',
  },
  aberration: {
    prefixes: ['Voidborn', 'Astral', 'Rift', 'Starspawn', 'Whispering', 'Abyssal', 'Shifting', 'Null'],
    roles: ['Mind Weaver', 'Rift Stalker', 'Gaze Horror', 'Tentacle Lurker', 'Entropy Herald', 'Dream Eater'],
    alignments: ['Chaotic Evil', 'Neutral Evil', 'Chaotic Neutral'],
    armorNotes: ['natural armor (chitinous hide)', 'warped carapace', 'psychic barrier'],
    speeds: ['30 ft., fly 30 ft. (hover)', '30 ft., climb 30 ft.', '20 ft., swim 40 ft.'],
    primaryAbilities: ['int', 'wis', 'con'],
    savePool: ['int', 'wis', 'cha'],
    skillPool: ['arcana', 'perception', 'stealth', 'insight', 'deception'],
    resistances: ['psychic', 'acid'],
    immunities: [],
    conditionImmunities: ['charmed', 'frightened'],
    senses: ['Darkvision 120 ft.', 'Truesight 60 ft.'],
    languages: ['Deep Speech', 'Telepathy 120 ft.'],
    traits: [
      { name: 'Telepathic Static', description: 'Creatures within 30 feet have disadvantage on concentration saving throws caused by psychic damage from this creature.' },
      { name: 'Amorphous Form', description: 'Can move through a space as narrow as 1 inch wide without squeezing.' },
      { name: 'Magic Resistance', description: 'Has advantage on saving throws against spells and other magical effects.' },
      { name: 'Alien Mind', description: 'Immune to any effect that senses emotions or reads thoughts.' },
    ],
    meleeWeapons: [
      { name: 'Barbed Tentacle', die: 8, damageType: 'bludgeoning', ability: 'str', reach: 'reach 10 ft.', extra: 'target is grappled on a hit' },
      { name: 'Phase Talons', die: 8, damageType: 'psychic', ability: 'dex', reach: 'reach 5 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Psychic Lance', kind: 'spell', die: 10, damageType: 'psychic', ability: 'int', range: 'range 120 ft.' },
      { name: 'Mind Fracture', kind: 'special', die: 8, damageType: 'psychic', ability: 'int', range: '30-ft. cone', saveAbility: 'wis' },
    ],
    spellAbility: 'int',
  },
  beast: {
    prefixes: ['Dire', 'Frostfang', 'Cinderback', 'Razorclaw', 'Stormhide', 'Ironjaw', 'Shadowpelt', 'Crag'],
    roles: ['Alpha Stalker', 'Sabretooth', 'Spire Roc', 'Mire Snapper', 'Thunder Stag', 'Cave Ravager'],
    alignments: ['Unaligned'],
    armorNotes: ['natural armor (thick hide)', 'armored scales', 'dense fur'],
    speeds: ['40 ft.', '50 ft.', '30 ft., climb 30 ft.', '30 ft., swim 40 ft.'],
    primaryAbilities: ['str', 'dex', 'con'],
    savePool: ['str', 'dex', 'con'],
    skillPool: ['perception', 'stealth', 'athletics', 'survival'],
    resistances: ['cold'],
    immunities: [],
    conditionImmunities: [],
    senses: ['Darkvision 60 ft.', 'Blindsight 30 ft.'],
    languages: ['—'],
    traits: [
      { name: 'Pack Tactics', description: 'Has advantage on an attack roll against a creature if at least one of the beast’s allies is within 5 feet of the creature and not incapacitated.' },
      { name: 'Keen Senses', description: 'Has advantage on Wisdom (Perception) checks that rely on hearing or smell.' },
      { name: 'Pounce', description: 'If the beast moves at least 20 feet straight toward a target and hits with a claw attack, the target must succeed on a Strength saving throw or be knocked prone.' },
      { name: 'Charge', description: 'If the beast moves at least 20 feet straight toward a target before hitting with a gore or slam attack, it deals an extra die of damage.' },
    ],
    meleeWeapons: [
      { name: 'Crushing Bite', die: 10, damageType: 'piercing', ability: 'str', reach: 'reach 5 ft.' },
      { name: 'Rending Claws', die: 8, damageType: 'slashing', ability: 'dex', reach: 'reach 5 ft.' },
      { name: 'Sweeping Tail', die: 8, damageType: 'bludgeoning', ability: 'str', reach: 'reach 10 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Spine Volley', kind: 'ranged', die: 6, damageType: 'piercing', ability: 'dex', range: 'range 40/120 ft.' },
      { name: 'Primal Roar', kind: 'special', die: 6, damageType: 'thunder', ability: 'con', range: '20-ft. radius', saveAbility: 'wis' },
    ],
  },
  fiend: {
    prefixes: ['Brimstone', 'Hellforged', 'Cinder', 'Abyssal', 'Malice', 'Ashbound', 'Infernal', 'Sulfur'],
    roles: ['Chainwarden', 'Flame Ravager', 'Dread Arbiter', 'Soul Harvester', 'Pit Executioner', 'Ruin Weaver'],
    alignments: ['Lawful Evil', 'Chaotic Evil', 'Neutral Evil'],
    armorNotes: ['natural armor (infernal hide)', 'hellfire plate', 'obsidian scales'],
    speeds: ['30 ft., fly 50 ft.', '40 ft.', '30 ft., fly 60 ft.'],
    primaryAbilities: ['str', 'con', 'cha'],
    savePool: ['dex', 'con', 'wis', 'cha'],
    skillPool: ['intimidation', 'deception', 'perception', 'insight', 'arcana'],
    resistances: ['cold', 'lightning'],
    immunities: ['fire', 'poison'],
    conditionImmunities: ['poisoned'],
    senses: ['Darkvision 120 ft.'],
    languages: ['Infernal', 'Abyssal', 'Telepathy 60 ft.'],
    traits: [
      { name: 'Devil’s Sight', description: 'Magical darkness does not impede the creature’s darkvision.' },
      { name: 'Magic Resistance', description: 'Has advantage on saving throws against spells and other magical effects.' },
      { name: 'Hellish Weapons', description: 'The fiend’s weapon attacks are magical and deal an extra 1d6 fire damage on a hit.' },
      { name: 'Aura of Dread', description: 'Hostile creatures starting their turn within 10 feet have disadvantage on saving throws against being frightened.' },
    ],
    meleeWeapons: [
      { name: 'Hellfire Glaive', die: 10, damageType: 'slashing', ability: 'str', reach: 'reach 10 ft.', extra: 'plus 1d6 fire damage' },
      { name: 'Barbed Trident', die: 8, damageType: 'piercing', ability: 'str', reach: 'reach 5 ft.' },
      { name: 'Searing Claws', die: 8, damageType: 'slashing', ability: 'dex', reach: 'reach 5 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Hurl Flame', kind: 'spell', die: 10, damageType: 'fire', ability: 'cha', range: 'range 120 ft.' },
      { name: 'Brimstone Burst', kind: 'special', die: 8, damageType: 'fire', ability: 'cha', range: '20-ft. sphere', saveAbility: 'dex' },
    ],
    spellAbility: 'cha',
  },
  dragon: {
    prefixes: ['Embercrest', 'Stormscale', 'Glacierwing', 'Sablefang', 'Sunspire', 'Tempest', 'Pyre', 'Cinder'],
    roles: ['Wyrmling', 'Drake', 'Sky Tyrant', 'Scale Sovereign', 'Vault Wyrm', 'Apex Dragon'],
    alignments: ['Chaotic Evil', 'Lawful Evil', 'Lawful Good', 'Chaotic Good', 'Neutral'],
    armorNotes: ['natural armor (dragon scales)'],
    speeds: ['40 ft., fly 80 ft.', '30 ft., fly 60 ft., swim 40 ft.', '40 ft., climb 40 ft., fly 80 ft.'],
    primaryAbilities: ['str', 'con', 'cha'],
    savePool: ['dex', 'con', 'wis', 'cha'],
    skillPool: ['perception', 'stealth', 'intimidation', 'arcana', 'athletics'],
    resistances: ['slashing (scaled hide)'],
    immunities: ['fire', 'lightning', 'cold'],
    conditionImmunities: ['frightened'],
    senses: ['Blindsight 30 ft.', 'Darkvision 120 ft.'],
    languages: ['Common', 'Draconic'],
    traits: [
      { name: 'Legendary Resistance', description: 'If the dragon fails a saving throw, it can choose to succeed instead (up to 1/day at high CR or 3/day at legendary CR).' },
      { name: 'Amphibious & Aerial Grace', description: 'Maintains full maneuverability while flying and suffers no penalty from high-altitude winds.' },
      { name: 'Frightful Presence', description: 'Creatures of the dragon’s choice within 60 feet must succeed on a Wisdom saving throw or become frightened for 1 minute.' },
    ],
    meleeWeapons: [
      { name: 'Bite', die: 10, damageType: 'piercing', ability: 'str', reach: 'reach 10 ft.', extra: 'plus 1d6 elemental damage' },
      { name: 'Claw', die: 6, damageType: 'slashing', ability: 'str', reach: 'reach 5 ft.' },
      { name: 'Tail', die: 8, damageType: 'bludgeoning', ability: 'str', reach: 'reach 15 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Elemental Breath (Recharge 5–6)', kind: 'special', die: 8, damageType: 'fire', ability: 'con', range: '30-ft. cone', saveAbility: 'dex' },
      { name: 'Wing Buffet', kind: 'special', die: 6, damageType: 'bludgeoning', ability: 'str', range: '15-ft. radius', saveAbility: 'dex' },
    ],
    spellAbility: 'cha',
  },
  fey: {
    prefixes: ['Briar', 'Moonlit', 'Glimmer', 'Sylvan', 'Thorn', 'Starlight', 'Mistveil', 'Autumn'],
    roles: ['Court Duelist', 'Glade Trickster', 'Archfey Envoy', 'Lantern Sprite', 'Bramble Knight', 'Illusionist'],
    alignments: ['Chaotic Neutral', 'Chaotic Good', 'Neutral', 'Chaotic Evil'],
    armorNotes: ['glamour weave', 'barkskin', 'natural armor'],
    speeds: ['30 ft., fly 40 ft.', '35 ft.', '30 ft., teleport 30 ft. (bonus)'],
    primaryAbilities: ['dex', 'cha', 'wis'],
    savePool: ['dex', 'wis', 'cha'],
    skillPool: ['stealth', 'deception', 'persuasion', 'perception', 'acrobatics', 'nature'],
    resistances: ['psychic', 'cold'],
    immunities: [],
    conditionImmunities: ['charmed'],
    senses: ['Darkvision 60 ft.', 'Truesight 30 ft.'],
    languages: ['Common', 'Sylvan', 'Elvish'],
    traits: [
      { name: 'Fey Ancestry', description: 'Has advantage on saving throws against being charmed, and magic cannot put the creature to sleep.' },
      { name: 'Misty Step', description: 'As a bonus action, teleports up to 30 feet to an unoccupied space it can see.' },
      { name: 'Magic Resistance', description: 'Has advantage on saving throws against spells and other magical effects.' },
      { name: 'Woodland Stride', description: 'Moving through nonmagical difficult terrain composed of plants costs no extra movement.' },
    ],
    meleeWeapons: [
      { name: 'Thornblade', die: 8, damageType: 'piercing', ability: 'dex', reach: 'reach 5 ft.', extra: 'plus 1d4 psychic damage' },
      { name: 'Moonlit Rapier', die: 8, damageType: 'piercing', ability: 'dex', reach: 'reach 5 ft.' },
    ],
    rangedOrSpell: [
      { name: 'Starlight Bolt', kind: 'spell', die: 8, damageType: 'radiant', ability: 'cha', range: 'range 120 ft.' },
      { name: 'Beguiling Glare', kind: 'special', die: 6, damageType: 'psychic', ability: 'cha', range: '60-ft. sight', saveAbility: 'wis' },
    ],
    spellAbility: 'cha',
  },
};

function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function randomRange(min: number, max: number): number {
  if (max <= min) return min;
  return min + randomInt(max - min + 1);
}

/** 5e SRD 属性调整值公式：floor((score - 10) / 2) */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** 格式化带正负号的加值（如 +3 / -1 / +0） */
export function formatSigned(value: number): string {
  return value >= 0 ? `+${value}` : `${value}`;
}

/** 计算生命骰平均血量与标准公式 */
export function computeHitPoints(
  hitDiceCount: number,
  hitDieSides: number,
  conScore: number
): { average: number; formula: string } {
  const conMod = abilityModifier(conScore);
  const bonus = hitDiceCount * conMod;
  const avgPerDie = (hitDieSides + 1) / 2;
  const average = Math.max(1, Math.floor(hitDiceCount * avgPerDie + bonus));
  const formula =
    bonus === 0
      ? `${hitDiceCount}d${hitDieSides}`
      : bonus > 0
        ? `${hitDiceCount}d${hitDieSides} + ${bonus}`
        : `${hitDiceCount}d${hitDieSides} - ${Math.abs(bonus)}`;
  return { average, formula };
}

/** 计算武器或法术攻击的命中加值与平均伤害 */
export function computeActionNumbers(
  action: StatBlockAction,
  abilities: AbilityScores,
  proficiencyBonus: number
): {
  toHit: number;
  saveDc: number;
  avgDamage: number;
  damageFormula: string;
} {
  const mod = abilityModifier(abilities[action.attackAbility]);
  const toHit = mod + proficiencyBonus;
  const saveDc = 8 + proficiencyBonus + mod;
  const avgPerDie = (action.damageDie + 1) / 2;
  const includeMod = action.kind === 'melee' || action.kind === 'ranged';
  const flatBonus = includeMod ? mod : 0;
  const avgDamage = Math.max(1, Math.floor(action.damageDiceCount * avgPerDie + flatBonus));
  const damageFormula =
    flatBonus === 0
      ? `${action.damageDiceCount}d${action.damageDie}`
      : flatBonus > 0
        ? `${action.damageDiceCount}d${action.damageDie} + ${flatBonus}`
        : `${action.damageDiceCount}d${action.damageDie} - ${Math.abs(flatBonus)}`;
  return { toHit, saveDc, avgDamage, damageFormula };
}

/** 计算被动察觉 */
export function computePassivePerception(
  abilities: AbilityScores,
  skills: readonly SkillKey[],
  proficiencyBonus: number
): number {
  const wisMod = abilityModifier(abilities.wis);
  const prof = skills.includes('perception') ? proficiencyBonus : 0;
  return 10 + wisMod + prof;
}

/** 按类型、体型、CR 档位生成完整的 5e SRD 战斗属性面板 */
export function generateStatBlock(
  creatureType: CreatureType,
  size: CreatureSize,
  crTier: CrTier
): GeneratedStatBlock {
  const template = CREATURE_TEMPLATES[creatureType];
  const profile = pickOne(CR_PROFILES[crTier]);

  const tierAbilityBoost =
    crTier === 'low' ? 0 : crTier === 'mid' ? 2 : crTier === 'high' ? 4 : 6;
  const sizeStrBonus =
    size === 'tiny' ? -3 : size === 'small' ? -1 : size === 'large' ? 2 : size === 'huge' ? 4 : size === 'gargantuan' ? 6 : 0;
  const sizeDexBonus =
    size === 'tiny' ? 3 : size === 'small' ? 1 : size === 'huge' ? -2 : size === 'gargantuan' ? -3 : 0;

  const baseScores: AbilityScores = {
    str: 10,
    dex: 10,
    con: 11,
    int: 9,
    wis: 10,
    cha: 9,
  };

  for (const key of ABILITY_KEYS) {
    const isPrimary = template.primaryAbilities.includes(key);
    const low = isPrimary ? 13 + tierAbilityBoost : 8 + Math.floor(tierAbilityBoost / 2);
    const high = isPrimary ? 17 + tierAbilityBoost : 13 + Math.floor(tierAbilityBoost / 2);
    let score = randomRange(low, high);
    if (key === 'str') score += sizeStrBonus;
    if (key === 'dex') score += sizeDexBonus;
    if (creatureType === 'beast' && key === 'int') score = randomRange(2, 5);
    baseScores[key] = Math.max(3, Math.min(30, score));
  }

  const hitDieSides = SIZE_HIT_DIE[size];
  const conMod = abilityModifier(baseScores.con);
  const targetHp = randomRange(profile.hpMin, profile.hpMax);
  const avgPerDieWithCon = Math.max(1.5, (hitDieSides + 1) / 2 + conMod);
  const hitDiceCount = Math.max(1, Math.min(40, Math.round(targetHp / avgPerDieWithCon)));

  const armorClass = randomRange(profile.acMin, profile.acMax);
  const armorNote = pickOne(template.armorNotes);
  const speed = pickOne(template.speeds);
  const alignment = pickOne(template.alignments);

  const saveCount = crTier === 'low' ? 2 : crTier === 'legendary' ? 4 : 3;
  const savingThrows = shuffle(template.savePool).slice(0, Math.min(saveCount, template.savePool.length));

  const skillCount = crTier === 'low' ? 2 : 3;
  const skills = shuffle(template.skillPool).slice(0, Math.min(skillCount, template.skillPool.length));

  const traitCount = crTier === 'low' ? 1 : crTier === 'mid' ? 2 : 3;
  const traits = shuffle(template.traits).slice(0, Math.min(traitCount, template.traits.length));

  const meleePick = pickOne(template.meleeWeapons);
  const rangedPick = pickOne(template.rangedOrSpell);
  const meleeDice = randomRange(profile.damageDiceMin, profile.damageDiceMax);
  const specialDice =
    rangedPick.kind === 'special'
      ? Math.max(2, randomRange(profile.damageDiceMin + 1, profile.damageDiceMax + 2))
      : randomRange(profile.damageDiceMin, profile.damageDiceMax);

  const actions: StatBlockAction[] = [
    {
      id: 'primary-melee',
      name: meleePick.name,
      kind: 'melee',
      attackAbility: meleePick.ability,
      reachOrRange: meleePick.reach,
      damageDiceCount: meleeDice,
      damageDie: meleePick.die,
      damageType: meleePick.damageType,
      extraNote: meleePick.extra,
    },
    {
      id: 'secondary-action',
      name: rangedPick.name,
      kind: rangedPick.kind,
      attackAbility: rangedPick.ability,
      reachOrRange: rangedPick.range,
      damageDiceCount: specialDice,
      damageDie: rangedPick.die,
      damageType: rangedPick.damageType,
      saveAbility: rangedPick.saveAbility,
      extraNote: rangedPick.extra,
    },
  ];

  const legendaryActions: LegendaryAction[] =
    crTier === 'legendary'
      ? [
          {
            name: 'Detect',
            cost: 1,
            description: 'The creature makes a Wisdom (Perception) check to locate hidden threats.',
          },
          {
            name: 'Tactical Strike',
            cost: 1,
            description: `The creature moves up to half its speed without provoking opportunity attacks and makes one ${meleePick.name} attack.`,
          },
          {
            name: 'Overwhelming Surge',
            cost: 2,
            description: `The creature unleashes ${rangedPick.name} or forces creatures within 15 feet to make a DC ${8 + profile.pb + abilityModifier(baseScores[template.primaryAbilities[0]])} saving throw or be pushed 10 feet.`,
          },
        ]
      : [];

  const damageResistances =
    crTier === 'low' ? template.resistances.slice(0, 1) : [...template.resistances];
  const damageImmunities =
    creatureType === 'dragon'
      ? [pickOne(template.immunities)]
      : [...template.immunities];
  const senses = [pickOne(template.senses)];
  const languages =
    template.languages.length > 2
      ? shuffle(template.languages).slice(0, 2)
      : [...template.languages];

  return {
    name: `${pickOne(template.prefixes)} ${pickOne(template.roles)}`,
    creatureType,
    size,
    alignment,
    crTier,
    crLabel: profile.label,
    crNumeric: profile.numeric,
    xp: profile.xp,
    proficiencyBonus: profile.pb,
    armorClass,
    armorNote,
    hitDiceCount,
    hitDieSides,
    speed,
    abilities: baseScores,
    savingThrows,
    skills,
    damageResistances,
    damageImmunities,
    conditionImmunities: [...template.conditionImmunities],
    senses,
    languages,
    traits,
    multiattackCount: profile.multiattack,
    actions,
    legendaryActions,
    spellcastingAbility: template.spellAbility,
  };
}

/** 导出标准 Markdown 格式（兼容 Obsidian / Homebrewery / VTT 笔记） */
export function formatStatBlockMarkdown(block: GeneratedStatBlock): string {
  const hp = computeHitPoints(block.hitDiceCount, block.hitDieSides, block.abilities.con);
  const passivePerception = computePassivePerception(
    block.abilities,
    block.skills,
    block.proficiencyBonus
  );

  const lines: string[] = [
    `> ## ${block.name}`,
    `> *${block.size.charAt(0).toUpperCase() + block.size.slice(1)} ${block.creatureType}, ${block.alignment}*`,
    '> ___',
    `> - **Armor Class** ${block.armorClass} (${block.armorNote})`,
    `> - **Hit Points** ${hp.average} (${hp.formula})`,
    `> - **Speed** ${block.speed}`,
    '> ___',
    '> | STR | DEX | CON | INT | WIS | CHA |',
    '> |:---:|:---:|:---:|:---:|:---:|:---:|',
    `> | ${ABILITY_KEYS.map((k) => `${block.abilities[k]} (${formatSigned(abilityModifier(block.abilities[k]))})`).join(' | ')} |`,
    '> ___',
  ];

  if (block.savingThrows.length > 0) {
    const saves = block.savingThrows
      .map((k) => `${k.toUpperCase()} ${formatSigned(abilityModifier(block.abilities[k]) + block.proficiencyBonus)}`)
      .join(', ');
    lines.push(`> - **Saving Throws** ${saves}`);
  }
  if (block.skills.length > 0) {
    const skillsStr = block.skills
      .map((sk) => {
        const ab = SKILL_ABILITY_MAP[sk];
        const total = abilityModifier(block.abilities[ab]) + block.proficiencyBonus;
        return `${sk.charAt(0).toUpperCase() + sk.slice(1)} ${formatSigned(total)}`;
      })
      .join(', ');
    lines.push(`> - **Skills** ${skillsStr}`);
  }
  if (block.damageResistances.length > 0) {
    lines.push(`> - **Damage Resistances** ${block.damageResistances.join(', ')}`);
  }
  if (block.damageImmunities.length > 0) {
    lines.push(`> - **Damage Immunities** ${block.damageImmunities.join(', ')}`);
  }
  if (block.conditionImmunities.length > 0) {
    lines.push(`> - **Condition Immunities** ${block.conditionImmunities.join(', ')}`);
  }

  lines.push(`> - **Senses** ${[...block.senses, `passive Perception ${passivePerception}`].join(', ')}`);
  lines.push(`> - **Languages** ${block.languages.join(', ')}`);
  lines.push(`> - **Challenge** ${block.crLabel} (${block.xp.toLocaleString('en-US')} XP) · **Proficiency Bonus** ${formatSigned(block.proficiencyBonus)}`);
  lines.push('> ___');

  for (const trait of block.traits) {
    lines.push(`> ***${trait.name}.*** ${trait.description}`);
  }

  lines.push('> ### Actions');
  if (block.multiattackCount > 1) {
    lines.push(`> ***Multiattack.*** The creature makes ${block.multiattackCount} attacks.`);
  }
  for (const action of block.actions) {
    const calc = computeActionNumbers(action, block.abilities, block.proficiencyBonus);
    if (action.kind === 'special' && action.saveAbility) {
      lines.push(
        `> ***${action.name}.*** Each creature in a ${action.reachOrRange} must make a DC ${calc.saveDc} ${action.saveAbility.toUpperCase()} saving throw, taking ${calc.avgDamage} (${calc.damageFormula}) ${action.damageType} damage on a failed save, or half as much on a successful one.`
      );
    } else {
      const attackLabel =
        action.kind === 'melee'
          ? 'Melee Weapon Attack'
          : action.kind === 'ranged'
            ? 'Ranged Weapon Attack'
            : 'Ranged Spell Attack';
      const extra = action.extraNote ? `, ${action.extraNote}` : '';
      lines.push(
        `> ***${action.name}.*** *${attackLabel}:* ${formatSigned(calc.toHit)} to hit, ${action.reachOrRange}, one target. *Hit:* ${calc.avgDamage} (${calc.damageFormula}) ${action.damageType} damage${extra}.`
      );
    }
  }

  if (block.legendaryActions.length > 0) {
    lines.push('> ### Legendary Actions');
    lines.push('> The creature can take 3 legendary actions, choosing from the options below. Only one legendary action option can be used at a time and only at the end of another creature’s turn.');
    for (const leg of block.legendaryActions) {
      const costText = leg.cost > 1 ? ` (Costs ${leg.cost} Actions)` : '';
      lines.push(`> - **${leg.name}${costText}.** ${leg.description}`);
    }
  }

  return lines.join('\n');
}

/** 导出结构化 JSON（带联算后的 HP、调整值、技能与动作命中） */
export function formatStatBlockJson(block: GeneratedStatBlock): string {
  const hp = computeHitPoints(block.hitDiceCount, block.hitDieSides, block.abilities.con);
  const passivePerception = computePassivePerception(
    block.abilities,
    block.skills,
    block.proficiencyBonus
  );

  const payload = {
    name: block.name,
    size: block.size,
    type: block.creatureType,
    alignment: block.alignment,
    challengeRating: block.crLabel,
    xp: block.xp,
    proficiencyBonus: block.proficiencyBonus,
    armorClass: { value: block.armorClass, note: block.armorNote },
    hitPoints: {
      average: hp.average,
      formula: hp.formula,
      hitDiceCount: block.hitDiceCount,
      hitDieSides: block.hitDieSides,
    },
    speed: block.speed,
    abilities: Object.fromEntries(
      ABILITY_KEYS.map((k) => [
        k.toUpperCase(),
        { score: block.abilities[k], modifier: abilityModifier(block.abilities[k]) },
      ])
    ),
    savingThrows: Object.fromEntries(
      block.savingThrows.map((k) => [
        k.toUpperCase(),
        abilityModifier(block.abilities[k]) + block.proficiencyBonus,
      ])
    ),
    skills: Object.fromEntries(
      block.skills.map((sk) => [
        sk,
        abilityModifier(block.abilities[SKILL_ABILITY_MAP[sk]]) + block.proficiencyBonus,
      ])
    ),
    damageResistances: block.damageResistances,
    damageImmunities: block.damageImmunities,
    conditionImmunities: block.conditionImmunities,
    senses: [...block.senses, `passive Perception ${passivePerception}`],
    languages: block.languages,
    traits: block.traits,
    multiattackCount: block.multiattackCount,
    actions: block.actions.map((action) => {
      const calc = computeActionNumbers(action, block.abilities, block.proficiencyBonus);
      return {
        name: action.name,
        kind: action.kind,
        reachOrRange: action.reachOrRange,
        toHit: action.kind === 'special' ? undefined : calc.toHit,
        saveDc: action.saveAbility ? calc.saveDc : undefined,
        saveAbility: action.saveAbility?.toUpperCase(),
        averageDamage: calc.avgDamage,
        damageFormula: calc.damageFormula,
        damageType: action.damageType,
        extraNote: action.extraNote,
      };
    }),
    legendaryActions: block.legendaryActions,
  };

  return JSON.stringify(payload, null, 2);
}
