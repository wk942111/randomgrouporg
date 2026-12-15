import { randomInt, shuffle } from '@/utils/random';

export type DifficultyTier = 'easy' | 'medium' | 'hard' | 'deadly';
export type EffectiveDifficulty = 'trivial' | DifficultyTier;

export type EncounterBiome =
  | 'any'
  | 'dungeon'
  | 'forest'
  | 'swamp'
  | 'mountain'
  | 'arctic'
  | 'urban'
  | 'desert'
  | 'underdark'
  | 'coastal';

export type EncounterStyle = 'balanced' | 'boss' | 'bossMinions' | 'horde';

export type MonsterType =
  | 'aberration'
  | 'beast'
  | 'celestial'
  | 'construct'
  | 'dragon'
  | 'elemental'
  | 'fey'
  | 'fiend'
  | 'giant'
  | 'humanoid'
  | 'monstrosity'
  | 'ooze'
  | 'plant'
  | 'undead';

export type MonsterSize = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan';
export type MonsterRole = 'brute' | 'skirmisher' | 'artillery' | 'controller' | 'leader' | 'solo';

export interface SrdMonster {
  id: string;
  name: string;
  cr: string;
  crNumeric: number;
  xp: number;
  ac: number;
  hp: number;
  type: MonsterType;
  size: MonsterSize;
  role: MonsterRole;
  biomes: Exclude<EncounterBiome, 'any'>[];
}

export interface EncounterSlot {
  slotId: string;
  monster: SrdMonster;
  count: number;
  locked: boolean;
}

export interface PartyThresholds {
  easy: number;
  medium: number;
  hard: number;
  deadly: number;
  daily: number;
}

export interface EncounterMetrics {
  totalMonsters: number;
  baseXp: number;
  multiplier: number;
  adjustedXp: number;
  xpPerPlayer: number;
  difficulty: EffectiveDifficulty;
  dailyBudgetPercent: number;
}

export interface EncounterNarrative {
  situationIndex: number;
  hazardIndex: number;
  tacticIndex: number;
  nonCombatIndex: number;
  lootIndex: number;
  estimatedGold: number;
}

export interface GeneratedEncounter {
  slots: EncounterSlot[];
  metrics: EncounterMetrics;
  narrative: EncounterNarrative;
  usedFallbackBiome: boolean;
}

export const MIN_PARTY_SIZE = 1;
export const MAX_PARTY_SIZE = 8;
export const MIN_PARTY_LEVEL = 1;
export const MAX_PARTY_LEVEL = 20;

export const DIFFICULTY_TIERS: readonly DifficultyTier[] = ['easy', 'medium', 'hard', 'deadly'];

export const ENCOUNTER_BIOMES: readonly EncounterBiome[] = [
  'any',
  'dungeon',
  'forest',
  'swamp',
  'mountain',
  'arctic',
  'urban',
  'desert',
  'underdark',
  'coastal',
];

export const ENCOUNTER_STYLES: readonly EncounterStyle[] = [
  'balanced',
  'boss',
  'bossMinions',
  'horde',
];

export const SITUATION_COUNT = 8;
export const HAZARD_COUNT = 6;
export const TACTIC_COUNT = 8;
export const NON_COMBAT_COUNT = 6;
export const LOOT_COUNT = 6;

/** Official D&D 5e SRD XP thresholds per character level (levels 1–20). */
export const LEVEL_XP_THRESHOLDS: Record<number, PartyThresholds> = {
  1: { easy: 25, medium: 50, hard: 75, deadly: 100, daily: 300 },
  2: { easy: 50, medium: 100, hard: 150, deadly: 200, daily: 600 },
  3: { easy: 75, medium: 150, hard: 225, deadly: 400, daily: 1200 },
  4: { easy: 125, medium: 250, hard: 375, deadly: 500, daily: 1700 },
  5: { easy: 250, medium: 500, hard: 750, deadly: 1100, daily: 3500 },
  6: { easy: 300, medium: 600, hard: 900, deadly: 1400, daily: 4000 },
  7: { easy: 350, medium: 750, hard: 1100, deadly: 1700, daily: 5000 },
  8: { easy: 450, medium: 900, hard: 1400, deadly: 2100, daily: 6000 },
  9: { easy: 550, medium: 1100, hard: 1600, deadly: 2400, daily: 7500 },
  10: { easy: 600, medium: 1200, hard: 1900, deadly: 2800, daily: 9000 },
  11: { easy: 800, medium: 1600, hard: 2400, deadly: 3600, daily: 10500 },
  12: { easy: 1000, medium: 2000, hard: 3000, deadly: 4500, daily: 11500 },
  13: { easy: 1100, medium: 2200, hard: 3400, deadly: 5100, daily: 13500 },
  14: { easy: 1250, medium: 2500, hard: 3800, deadly: 5700, daily: 15000 },
  15: { easy: 1400, medium: 2800, hard: 4300, deadly: 6400, daily: 18000 },
  16: { easy: 1600, medium: 3200, hard: 4800, deadly: 7200, daily: 20000 },
  17: { easy: 2000, medium: 3900, hard: 5900, deadly: 8800, daily: 25000 },
  18: { easy: 2100, medium: 4200, hard: 6300, deadly: 9500, daily: 27000 },
  19: { easy: 2400, medium: 4900, hard: 7300, deadly: 10900, daily: 30000 },
  20: { easy: 2800, medium: 5700, hard: 8500, deadly: 12700, daily: 40000 },
};

/** Official D&D 5e multiplier ladder (index shifted -1 for 6+ players, +1 for 1–2 players). */
const MULTIPLIER_LADDER = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5] as const;

/** Curated D&D 5e SRD 5.1 monster catalog spanning CR 1/8 through CR 24 across 9 biomes. */
export const SRD_MONSTERS: readonly SrdMonster[] = [
  // CR 1/8 (25 XP)
  { id: 'bandit', name: 'Bandit', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 12, hp: 11, type: 'humanoid', size: 'Medium', role: 'skirmisher', biomes: ['forest', 'urban', 'desert', 'coastal', 'mountain'] },
  { id: 'kobold', name: 'Kobold', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 12, hp: 5, type: 'humanoid', size: 'Small', role: 'skirmisher', biomes: ['dungeon', 'mountain', 'underdark', 'arctic', 'forest'] },
  { id: 'giant-rat', name: 'Giant Rat', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 12, hp: 7, type: 'beast', size: 'Small', role: 'skirmisher', biomes: ['dungeon', 'urban', 'swamp', 'underdark'] },
  { id: 'stirge', name: 'Stirge', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 14, hp: 2, type: 'beast', size: 'Tiny', role: 'skirmisher', biomes: ['dungeon', 'swamp', 'forest', 'underdark', 'desert'] },
  { id: 'cultist', name: 'Cultist', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 12, hp: 9, type: 'humanoid', size: 'Medium', role: 'skirmisher', biomes: ['dungeon', 'urban', 'desert', 'coastal'] },
  { id: 'giant-crab', name: 'Giant Crab', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 15, hp: 13, type: 'beast', size: 'Medium', role: 'brute', biomes: ['coastal', 'swamp'] },
  { id: 'blood-hawk', name: 'Blood Hawk', cr: '1/8', crNumeric: 0.125, xp: 25, ac: 12, hp: 7, type: 'beast', size: 'Small', role: 'skirmisher', biomes: ['mountain', 'arctic', 'coastal', 'forest', 'desert'] },

  // CR 1/4 (50 XP)
  { id: 'goblin', name: 'Goblin', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 15, hp: 7, type: 'humanoid', size: 'Small', role: 'skirmisher', biomes: ['dungeon', 'forest', 'mountain', 'underdark'] },
  { id: 'skeleton', name: 'Skeleton', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 13, hp: 13, type: 'undead', size: 'Medium', role: 'artillery', biomes: ['dungeon', 'urban', 'desert', 'underdark', 'swamp'] },
  { id: 'zombie', name: 'Zombie', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 8, hp: 22, type: 'undead', size: 'Medium', role: 'brute', biomes: ['dungeon', 'swamp', 'urban', 'underdark'] },
  { id: 'wolf', name: 'Wolf', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 13, hp: 11, type: 'beast', size: 'Medium', role: 'skirmisher', biomes: ['forest', 'mountain', 'arctic'] },
  { id: 'giant-wolf-spider', name: 'Giant Wolf Spider', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 13, hp: 11, type: 'beast', size: 'Medium', role: 'skirmisher', biomes: ['forest', 'desert', 'underdark', 'swamp', 'coastal'] },
  { id: 'giant-poisonous-snake', name: 'Giant Poisonous Snake', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 14, hp: 11, type: 'beast', size: 'Medium', role: 'skirmisher', biomes: ['swamp', 'desert', 'forest', 'coastal'] },
  { id: 'acolyte', name: 'Acolyte', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 10, hp: 9, type: 'humanoid', size: 'Medium', role: 'controller', biomes: ['urban', 'dungeon', 'coastal'] },
  { id: 'drow', name: 'Drow', cr: '1/4', crNumeric: 0.25, xp: 50, ac: 15, hp: 13, type: 'humanoid', size: 'Medium', role: 'artillery', biomes: ['underdark', 'dungeon'] },

  // CR 1/2 (100 XP)
  { id: 'orc', name: 'Orc', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 13, hp: 15, type: 'humanoid', size: 'Medium', role: 'brute', biomes: ['mountain', 'forest', 'arctic', 'underdark', 'dungeon'] },
  { id: 'hobgoblin', name: 'Hobgoblin', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 18, hp: 11, type: 'humanoid', size: 'Medium', role: 'leader', biomes: ['dungeon', 'forest', 'mountain', 'desert'] },
  { id: 'lizardfolk', name: 'Lizardfolk', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 15, hp: 22, type: 'humanoid', size: 'Medium', role: 'brute', biomes: ['swamp', 'coastal', 'forest'] },
  { id: 'gnoll', name: 'Gnoll', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 15, hp: 22, type: 'humanoid', size: 'Medium', role: 'skirmisher', biomes: ['desert', 'forest', 'mountain'] },
  { id: 'thug', name: 'Thug', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 11, hp: 32, type: 'humanoid', size: 'Medium', role: 'brute', biomes: ['urban', 'coastal', 'dungeon'] },
  { id: 'shadow', name: 'Shadow', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 12, hp: 16, type: 'undead', size: 'Medium', role: 'skirmisher', biomes: ['dungeon', 'underdark', 'swamp', 'urban'] },
  { id: 'ice-mephit', name: 'Ice Mephit', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 11, hp: 21, type: 'elemental', size: 'Small', role: 'controller', biomes: ['arctic', 'mountain'] },
  { id: 'sahuagin', name: 'Sahuagin', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 12, hp: 22, type: 'humanoid', size: 'Medium', role: 'brute', biomes: ['coastal'] },
  { id: 'scout', name: 'Scout', cr: '1/2', crNumeric: 0.5, xp: 100, ac: 13, hp: 16, type: 'humanoid', size: 'Medium', role: 'artillery', biomes: ['forest', 'mountain', 'arctic', 'desert', 'coastal'] },

  // CR 1 (200 XP)
  { id: 'bugbear', name: 'Bugbear', cr: '1', crNumeric: 1, xp: 200, ac: 16, hp: 27, type: 'humanoid', size: 'Medium', role: 'brute', biomes: ['dungeon', 'forest', 'mountain', 'underdark'] },
  { id: 'dire-wolf', name: 'Dire Wolf', cr: '1', crNumeric: 1, xp: 200, ac: 14, hp: 37, type: 'beast', size: 'Large', role: 'skirmisher', biomes: ['forest', 'arctic', 'mountain'] },
  { id: 'ghoul', name: 'Ghoul', cr: '1', crNumeric: 1, xp: 200, ac: 12, hp: 22, type: 'undead', size: 'Medium', role: 'controller', biomes: ['dungeon', 'swamp', 'urban', 'underdark'] },
  { id: 'giant-spider', name: 'Giant Spider', cr: '1', crNumeric: 1, xp: 200, ac: 14, hp: 26, type: 'beast', size: 'Large', role: 'controller', biomes: ['dungeon', 'forest', 'underdark', 'swamp'] },
  { id: 'harpy', name: 'Harpy', cr: '1', crNumeric: 1, xp: 200, ac: 11, hp: 38, type: 'monstrosity', size: 'Medium', role: 'controller', biomes: ['coastal', 'mountain', 'forest'] },
  { id: 'specter', name: 'Specter', cr: '1', crNumeric: 1, xp: 200, ac: 12, hp: 22, type: 'undead', size: 'Medium', role: 'skirmisher', biomes: ['dungeon', 'urban', 'underdark', 'swamp'] },
  { id: 'spy', name: 'Spy', cr: '1', crNumeric: 1, xp: 200, ac: 12, hp: 27, type: 'humanoid', size: 'Medium', role: 'skirmisher', biomes: ['urban', 'coastal', 'desert'] },
  { id: 'animated-armor', name: 'Animated Armor', cr: '1', crNumeric: 1, xp: 200, ac: 18, hp: 33, type: 'construct', size: 'Medium', role: 'brute', biomes: ['dungeon', 'urban'] },
  { id: 'brown-bear', name: 'Brown Bear', cr: '1', crNumeric: 1, xp: 200, ac: 11, hp: 34, type: 'beast', size: 'Large', role: 'brute', biomes: ['forest', 'arctic', 'mountain'] },
  { id: 'giant-hyena', name: 'Giant Hyena', cr: '1', crNumeric: 1, xp: 200, ac: 12, hp: 45, type: 'beast', size: 'Large', role: 'brute', biomes: ['desert', 'forest'] },

  // CR 2 (450 XP)
  { id: 'ogre', name: 'Ogre', cr: '2', crNumeric: 2, xp: 450, ac: 11, hp: 59, type: 'giant', size: 'Large', role: 'brute', biomes: ['mountain', 'forest', 'swamp', 'arctic', 'dungeon', 'underdark'] },
  { id: 'gargoyle', name: 'Gargoyle', cr: '2', crNumeric: 2, xp: 450, ac: 15, hp: 52, type: 'elemental', size: 'Medium', role: 'brute', biomes: ['dungeon', 'urban', 'mountain', 'underdark'] },
  { id: 'bandit-captain', name: 'Bandit Captain', cr: '2', crNumeric: 2, xp: 450, ac: 15, hp: 65, type: 'humanoid', size: 'Medium', role: 'leader', biomes: ['urban', 'coastal', 'forest', 'desert'] },
  { id: 'cult-fanatic', name: 'Cult Fanatic', cr: '2', crNumeric: 2, xp: 450, ac: 13, hp: 33, type: 'humanoid', size: 'Medium', role: 'controller', biomes: ['dungeon', 'urban', 'desert'] },
  { id: 'gelatinous-cube', name: 'Gelatinous Cube', cr: '2', crNumeric: 2, xp: 450, ac: 6, hp: 84, type: 'ooze', size: 'Large', role: 'controller', biomes: ['dungeon', 'underdark'] },
  { id: 'mimic', name: 'Mimic', cr: '2', crNumeric: 2, xp: 450, ac: 12, hp: 58, type: 'monstrosity', size: 'Medium', role: 'controller', biomes: ['dungeon', 'urban', 'underdark'] },
  { id: 'ghast', name: 'Ghast', cr: '2', crNumeric: 2, xp: 450, ac: 13, hp: 36, type: 'undead', size: 'Medium', role: 'leader', biomes: ['dungeon', 'swamp', 'underdark'] },
  { id: 'will-o-wisp', name: "Will-o'-Wisp", cr: '2', crNumeric: 2, xp: 450, ac: 19, hp: 22, type: 'undead', size: 'Tiny', role: 'controller', biomes: ['swamp', 'forest', 'underdark'] },
  { id: 'polar-bear', name: 'Polar Bear', cr: '2', crNumeric: 2, xp: 450, ac: 12, hp: 42, type: 'beast', size: 'Large', role: 'brute', biomes: ['arctic', 'coastal'] },
  { id: 'merrow', name: 'Merrow', cr: '2', crNumeric: 2, xp: 450, ac: 13, hp: 45, type: 'monstrosity', size: 'Large', role: 'brute', biomes: ['coastal', 'swamp'] },
  { id: 'giant-constrictor-snake', name: 'Giant Constrictor Snake', cr: '2', crNumeric: 2, xp: 450, ac: 12, hp: 60, type: 'beast', size: 'Huge', role: 'controller', biomes: ['swamp', 'desert', 'forest'] },

  // CR 3 (700 XP)
  { id: 'owlbear', name: 'Owlbear', cr: '3', crNumeric: 3, xp: 700, ac: 13, hp: 59, type: 'monstrosity', size: 'Large', role: 'brute', biomes: ['forest', 'mountain'] },
  { id: 'manticore', name: 'Manticore', cr: '3', crNumeric: 3, xp: 700, ac: 14, hp: 68, type: 'monstrosity', size: 'Large', role: 'artillery', biomes: ['mountain', 'desert', 'coastal', 'arctic'] },
  { id: 'basilisk', name: 'Basilisk', cr: '3', crNumeric: 3, xp: 700, ac: 15, hp: 52, type: 'monstrosity', size: 'Medium', role: 'controller', biomes: ['mountain', 'underdark', 'desert', 'dungeon'] },
  { id: 'wight', name: 'Wight', cr: '3', crNumeric: 3, xp: 700, ac: 14, hp: 45, type: 'undead', size: 'Medium', role: 'leader', biomes: ['dungeon', 'swamp', 'urban', 'arctic'] },
  { id: 'mummy', name: 'Mummy', cr: '3', crNumeric: 3, xp: 700, ac: 11, hp: 58, type: 'undead', size: 'Medium', role: 'brute', biomes: ['desert', 'dungeon'] },
  { id: 'veteran', name: 'Veteran', cr: '3', crNumeric: 3, xp: 700, ac: 17, hp: 58, type: 'humanoid', size: 'Medium', role: 'leader', biomes: ['urban', 'coastal', 'forest', 'mountain'] },
  { id: 'winter-wolf', name: 'Winter Wolf', cr: '3', crNumeric: 3, xp: 700, ac: 13, hp: 75, type: 'monstrosity', size: 'Large', role: 'skirmisher', biomes: ['arctic', 'mountain'] },
  { id: 'green-hag', name: 'Green Hag', cr: '3', crNumeric: 3, xp: 700, ac: 17, hp: 82, type: 'fey', size: 'Medium', role: 'controller', biomes: ['swamp', 'forest'] },
  { id: 'doppelganger', name: 'Doppelganger', cr: '3', crNumeric: 3, xp: 700, ac: 14, hp: 52, type: 'monstrosity', size: 'Medium', role: 'skirmisher', biomes: ['urban', 'dungeon', 'underdark'] },
  { id: 'giant-scorpion', name: 'Giant Scorpion', cr: '3', crNumeric: 3, xp: 700, ac: 15, hp: 52, type: 'beast', size: 'Large', role: 'brute', biomes: ['desert', 'underdark'] },

  // CR 4 (1,100 XP)
  { id: 'ettin', name: 'Ettin', cr: '4', crNumeric: 4, xp: 1100, ac: 12, hp: 85, type: 'giant', size: 'Large', role: 'brute', biomes: ['mountain', 'underdark', 'arctic'] },
  { id: 'ghost', name: 'Ghost', cr: '4', crNumeric: 4, xp: 1100, ac: 11, hp: 45, type: 'undead', size: 'Medium', role: 'controller', biomes: ['dungeon', 'urban', 'swamp', 'coastal'] },
  { id: 'lamia', name: 'Lamia', cr: '4', crNumeric: 4, xp: 1100, ac: 13, hp: 97, type: 'monstrosity', size: 'Large', role: 'controller', biomes: ['desert', 'dungeon'] },
  { id: 'chuul', name: 'Chuul', cr: '4', crNumeric: 4, xp: 1100, ac: 16, hp: 93, type: 'aberration', size: 'Large', role: 'brute', biomes: ['underdark', 'coastal', 'swamp'] },
  { id: 'black-pudding', name: 'Black Pudding', cr: '4', crNumeric: 4, xp: 1100, ac: 7, hp: 85, type: 'ooze', size: 'Large', role: 'brute', biomes: ['dungeon', 'underdark', 'swamp'] },
  { id: 'wereboar', name: 'Wereboar', cr: '4', crNumeric: 4, xp: 1100, ac: 10, hp: 78, type: 'humanoid', size: 'Medium', role: 'brute', biomes: ['forest', 'urban'] },

  // CR 5 (1,800 XP)
  { id: 'troll', name: 'Troll', cr: '5', crNumeric: 5, xp: 1800, ac: 15, hp: 84, type: 'giant', size: 'Large', role: 'brute', biomes: ['swamp', 'mountain', 'arctic', 'underdark', 'forest'] },
  { id: 'hill-giant', name: 'Hill Giant', cr: '5', crNumeric: 5, xp: 1800, ac: 13, hp: 105, type: 'giant', size: 'Huge', role: 'brute', biomes: ['mountain', 'forest', 'desert'] },
  { id: 'earth-elemental', name: 'Earth Elemental', cr: '5', crNumeric: 5, xp: 1800, ac: 17, hp: 126, type: 'elemental', size: 'Large', role: 'brute', biomes: ['dungeon', 'mountain', 'underdark', 'desert'] },
  { id: 'water-elemental', name: 'Water Elemental', cr: '5', crNumeric: 5, xp: 1800, ac: 14, hp: 114, type: 'elemental', size: 'Large', role: 'controller', biomes: ['coastal', 'swamp', 'dungeon'] },
  { id: 'gladiator', name: 'Gladiator', cr: '5', crNumeric: 5, xp: 1800, ac: 16, hp: 112, type: 'humanoid', size: 'Medium', role: 'leader', biomes: ['urban', 'desert', 'coastal'] },
  { id: 'wraith', name: 'Wraith', cr: '5', crNumeric: 5, xp: 1800, ac: 13, hp: 67, type: 'undead', size: 'Medium', role: 'controller', biomes: ['dungeon', 'underdark', 'swamp', 'urban'] },
  { id: 'shambling-mound', name: 'Shambling Mound', cr: '5', crNumeric: 5, xp: 1800, ac: 15, hp: 136, type: 'plant', size: 'Large', role: 'brute', biomes: ['swamp', 'forest'] },
  { id: 'bulette', name: 'Bulette', cr: '5', crNumeric: 5, xp: 1800, ac: 17, hp: 94, type: 'monstrosity', size: 'Large', role: 'brute', biomes: ['mountain', 'desert', 'arctic'] },
  { id: 'roper', name: 'Roper', cr: '5', crNumeric: 5, xp: 1800, ac: 20, hp: 93, type: 'monstrosity', size: 'Large', role: 'controller', biomes: ['underdark', 'dungeon'] },

  // CR 6 (2,300 XP)
  { id: 'chimera', name: 'Chimera', cr: '6', crNumeric: 6, xp: 2300, ac: 14, hp: 114, type: 'monstrosity', size: 'Large', role: 'solo', biomes: ['mountain', 'desert', 'underdark'] },
  { id: 'drider', name: 'Drider', cr: '6', crNumeric: 6, xp: 2300, ac: 19, hp: 123, type: 'monstrosity', size: 'Large', role: 'artillery', biomes: ['underdark', 'dungeon'] },
  { id: 'mage', name: 'Mage', cr: '6', crNumeric: 6, xp: 2300, ac: 12, hp: 40, type: 'humanoid', size: 'Medium', role: 'artillery', biomes: ['urban', 'dungeon', 'coastal'] },
  { id: 'wyvern', name: 'Wyvern', cr: '6', crNumeric: 6, xp: 2300, ac: 13, hp: 110, type: 'dragon', size: 'Large', role: 'skirmisher', biomes: ['mountain', 'coastal', 'desert'] },
  { id: 'mammoth', name: 'Mammoth', cr: '6', crNumeric: 6, xp: 2300, ac: 13, hp: 126, type: 'beast', size: 'Huge', role: 'brute', biomes: ['arctic', 'mountain'] },
  { id: 'medusa', name: 'Medusa', cr: '6', crNumeric: 6, xp: 2300, ac: 15, hp: 127, type: 'monstrosity', size: 'Medium', role: 'controller', biomes: ['dungeon', 'desert', 'swamp', 'urban'] },

  // CR 7 (2,900 XP)
  { id: 'stone-giant', name: 'Stone Giant', cr: '7', crNumeric: 7, xp: 2900, ac: 17, hp: 126, type: 'giant', size: 'Huge', role: 'brute', biomes: ['mountain', 'underdark', 'dungeon'] },
  { id: 'young-black-dragon', name: 'Young Black Dragon', cr: '7', crNumeric: 7, xp: 2900, ac: 18, hp: 127, type: 'dragon', size: 'Large', role: 'solo', biomes: ['swamp', 'coastal'] },
  { id: 'shield-guardian', name: 'Shield Guardian', cr: '7', crNumeric: 7, xp: 2900, ac: 17, hp: 142, type: 'construct', size: 'Large', role: 'brute', biomes: ['dungeon', 'urban'] },
  { id: 'oni', name: 'Oni', cr: '7', crNumeric: 7, xp: 2900, ac: 16, hp: 110, type: 'giant', size: 'Large', role: 'controller', biomes: ['forest', 'urban', 'arctic'] },

  // CR 8 (3,900 XP)
  { id: 'frost-giant', name: 'Frost Giant', cr: '8', crNumeric: 8, xp: 3900, ac: 15, hp: 138, type: 'giant', size: 'Huge', role: 'brute', biomes: ['arctic', 'mountain', 'coastal'] },
  { id: 'hydra', name: 'Hydra', cr: '8', crNumeric: 8, xp: 3900, ac: 15, hp: 172, type: 'monstrosity', size: 'Huge', role: 'solo', biomes: ['swamp', 'coastal', 'underdark'] },
  { id: 'assassin', name: 'Assassin', cr: '8', crNumeric: 8, xp: 3900, ac: 15, hp: 78, type: 'humanoid', size: 'Medium', role: 'skirmisher', biomes: ['urban', 'dungeon', 'desert'] },
  { id: 'young-green-dragon', name: 'Young Green Dragon', cr: '8', crNumeric: 8, xp: 3900, ac: 18, hp: 136, type: 'dragon', size: 'Large', role: 'solo', biomes: ['forest', 'swamp'] },
  { id: 'cloaker', name: 'Cloaker', cr: '8', crNumeric: 8, xp: 3900, ac: 14, hp: 78, type: 'aberration', size: 'Large', role: 'controller', biomes: ['underdark', 'dungeon'] },

  // CR 9 (5,000 XP)
  { id: 'fire-giant', name: 'Fire Giant', cr: '9', crNumeric: 9, xp: 5000, ac: 18, hp: 162, type: 'giant', size: 'Huge', role: 'brute', biomes: ['mountain', 'underdark', 'desert'] },
  { id: 'treant', name: 'Treant', cr: '9', crNumeric: 9, xp: 5000, ac: 16, hp: 138, type: 'plant', size: 'Huge', role: 'brute', biomes: ['forest', 'swamp'] },
  { id: 'young-blue-dragon', name: 'Young Blue Dragon', cr: '9', crNumeric: 9, xp: 5000, ac: 18, hp: 152, type: 'dragon', size: 'Large', role: 'solo', biomes: ['desert', 'coastal'] },
  { id: 'bone-devil', name: 'Bone Devil', cr: '9', crNumeric: 9, xp: 5000, ac: 19, hp: 142, type: 'fiend', size: 'Large', role: 'controller', biomes: ['dungeon', 'urban', 'underdark'] },

  // CR 10 (5,900 XP)
  { id: 'aboleth', name: 'Aboleth', cr: '10', crNumeric: 10, xp: 5900, ac: 17, hp: 135, type: 'aberration', size: 'Large', role: 'solo', biomes: ['underdark', 'coastal', 'swamp'] },
  { id: 'young-red-dragon', name: 'Young Red Dragon', cr: '10', crNumeric: 10, xp: 5900, ac: 18, hp: 178, type: 'dragon', size: 'Large', role: 'solo', biomes: ['mountain', 'dungeon', 'desert'] },
  { id: 'stone-golem', name: 'Stone Golem', cr: '10', crNumeric: 10, xp: 5900, ac: 17, hp: 178, type: 'construct', size: 'Large', role: 'brute', biomes: ['dungeon', 'urban', 'desert'] },

  // CR 11 (7,200 XP)
  { id: 'remorhaz', name: 'Remorhaz', cr: '11', crNumeric: 11, xp: 7200, ac: 17, hp: 195, type: 'monstrosity', size: 'Huge', role: 'solo', biomes: ['arctic', 'mountain'] },
  { id: 'roc', name: 'Roc', cr: '11', crNumeric: 11, xp: 7200, ac: 15, hp: 248, type: 'monstrosity', size: 'Gargantuan', role: 'solo', biomes: ['mountain', 'coastal', 'desert', 'arctic'] },
  { id: 'efreeti', name: 'Efreeti', cr: '11', crNumeric: 11, xp: 7200, ac: 17, hp: 200, type: 'elemental', size: 'Large', role: 'leader', biomes: ['desert', 'dungeon'] },
  { id: 'behir', name: 'Behir', cr: '11', crNumeric: 11, xp: 7200, ac: 17, hp: 168, type: 'monstrosity', size: 'Huge', role: 'solo', biomes: ['underdark', 'mountain', 'dungeon'] },

  // CR 12 (8,400 XP)
  { id: 'archmage', name: 'Archmage', cr: '12', crNumeric: 12, xp: 8400, ac: 12, hp: 99, type: 'humanoid', size: 'Medium', role: 'artillery', biomes: ['urban', 'dungeon', 'forest', 'coastal'] },
  { id: 'erinyes', name: 'Erinyes', cr: '12', crNumeric: 12, xp: 8400, ac: 18, hp: 153, type: 'fiend', size: 'Medium', role: 'skirmisher', biomes: ['dungeon', 'urban', 'underdark'] },

  // CR 13 (10,000 XP)
  { id: 'vampire', name: 'Vampire', cr: '13', crNumeric: 13, xp: 10000, ac: 16, hp: 144, type: 'undead', size: 'Medium', role: 'solo', biomes: ['urban', 'dungeon', 'forest', 'swamp'] },
  { id: 'storm-giant', name: 'Storm Giant', cr: '13', crNumeric: 13, xp: 10000, ac: 16, hp: 230, type: 'giant', size: 'Huge', role: 'solo', biomes: ['coastal', 'mountain', 'arctic'] },
  { id: 'adult-white-dragon', name: 'Adult White Dragon', cr: '13', crNumeric: 13, xp: 10000, ac: 18, hp: 200, type: 'dragon', size: 'Huge', role: 'solo', biomes: ['arctic', 'mountain'] },

  // CR 14 (11,500 XP)
  { id: 'adult-black-dragon', name: 'Adult Black Dragon', cr: '14', crNumeric: 14, xp: 11500, ac: 19, hp: 195, type: 'dragon', size: 'Huge', role: 'solo', biomes: ['swamp', 'coastal'] },
  { id: 'ice-devil', name: 'Ice Devil', cr: '14', crNumeric: 14, xp: 11500, ac: 18, hp: 180, type: 'fiend', size: 'Large', role: 'controller', biomes: ['arctic', 'dungeon', 'underdark'] },

  // CR 15 (13,000 XP)
  { id: 'adult-green-dragon', name: 'Adult Green Dragon', cr: '15', crNumeric: 15, xp: 13000, ac: 19, hp: 207, type: 'dragon', size: 'Huge', role: 'solo', biomes: ['forest', 'swamp'] },
  { id: 'purple-worm', name: 'Purple Worm', cr: '15', crNumeric: 15, xp: 13000, ac: 18, hp: 247, type: 'monstrosity', size: 'Gargantuan', role: 'solo', biomes: ['underdark', 'desert', 'mountain'] },
  { id: 'mummy-lord', name: 'Mummy Lord', cr: '15', crNumeric: 15, xp: 13000, ac: 17, hp: 97, type: 'undead', size: 'Medium', role: 'solo', biomes: ['desert', 'dungeon'] },

  // CR 16 (15,000 XP)
  { id: 'adult-blue-dragon', name: 'Adult Blue Dragon', cr: '16', crNumeric: 16, xp: 15000, ac: 19, hp: 225, type: 'dragon', size: 'Huge', role: 'solo', biomes: ['desert', 'coastal'] },
  { id: 'iron-golem', name: 'Iron Golem', cr: '16', crNumeric: 16, xp: 15000, ac: 20, hp: 210, type: 'construct', size: 'Large', role: 'brute', biomes: ['dungeon', 'urban'] },
  { id: 'marilith', name: 'Marilith', cr: '16', crNumeric: 16, xp: 15000, ac: 18, hp: 189, type: 'fiend', size: 'Large', role: 'leader', biomes: ['dungeon', 'underdark', 'urban'] },

  // CR 17 (18,000 XP)
  { id: 'adult-red-dragon', name: 'Adult Red Dragon', cr: '17', crNumeric: 17, xp: 18000, ac: 19, hp: 256, type: 'dragon', size: 'Huge', role: 'solo', biomes: ['mountain', 'dungeon'] },
  { id: 'dragon-turtle', name: 'Dragon Turtle', cr: '17', crNumeric: 17, xp: 18000, ac: 20, hp: 341, type: 'dragon', size: 'Gargantuan', role: 'solo', biomes: ['coastal'] },
  { id: 'androsphinx', name: 'Androsphinx', cr: '17', crNumeric: 17, xp: 18000, ac: 17, hp: 199, type: 'monstrosity', size: 'Large', role: 'solo', biomes: ['desert', 'dungeon'] },

  // CR 19–24 (Epic Tier 4)
  { id: 'balor', name: 'Balor', cr: '19', crNumeric: 19, xp: 22000, ac: 19, hp: 262, type: 'fiend', size: 'Huge', role: 'solo', biomes: ['underdark', 'dungeon', 'mountain'] },
  { id: 'pit-fiend', name: 'Pit Fiend', cr: '20', crNumeric: 20, xp: 25000, ac: 19, hp: 300, type: 'fiend', size: 'Large', role: 'solo', biomes: ['dungeon', 'urban', 'desert'] },
  { id: 'ancient-white-dragon', name: 'Ancient White Dragon', cr: '20', crNumeric: 20, xp: 25000, ac: 20, hp: 333, type: 'dragon', size: 'Gargantuan', role: 'solo', biomes: ['arctic', 'mountain'] },
  { id: 'lich', name: 'Lich', cr: '21', crNumeric: 21, xp: 33000, ac: 17, hp: 135, type: 'undead', size: 'Medium', role: 'solo', biomes: ['dungeon', 'urban', 'underdark', 'swamp'] },
  { id: 'ancient-black-dragon', name: 'Ancient Black Dragon', cr: '21', crNumeric: 21, xp: 33000, ac: 22, hp: 367, type: 'dragon', size: 'Gargantuan', role: 'solo', biomes: ['swamp', 'coastal'] },
  { id: 'ancient-green-dragon', name: 'Ancient Green Dragon', cr: '22', crNumeric: 22, xp: 41000, ac: 21, hp: 385, type: 'dragon', size: 'Gargantuan', role: 'solo', biomes: ['forest', 'swamp'] },
  { id: 'kraken', name: 'Kraken', cr: '23', crNumeric: 23, xp: 50000, ac: 18, hp: 472, type: 'monstrosity', size: 'Gargantuan', role: 'solo', biomes: ['coastal', 'underdark'] },
  { id: 'ancient-red-dragon', name: 'Ancient Red Dragon', cr: '24', crNumeric: 24, xp: 62000, ac: 22, hp: 546, type: 'dragon', size: 'Gargantuan', role: 'solo', biomes: ['mountain', 'desert', 'dungeon'] },
];

export function clampPartySize(size: number): number {
  return Math.min(MAX_PARTY_SIZE, Math.max(MIN_PARTY_SIZE, Math.round(size)));
}

export function clampPartyLevel(level: number): number {
  return Math.min(MAX_PARTY_LEVEL, Math.max(MIN_PARTY_LEVEL, Math.round(level)));
}

/** Sum individual character XP thresholds across all party members (supports mixed levels). */
export function calculatePartyThresholds(memberLevels: readonly number[]): PartyThresholds {
  const result: PartyThresholds = { easy: 0, medium: 0, hard: 0, deadly: 0, daily: 0 };
  for (const rawLevel of memberLevels) {
    const level = clampPartyLevel(rawLevel);
    const t = LEVEL_XP_THRESHOLDS[level];
    result.easy += t.easy;
    result.medium += t.medium;
    result.hard += t.hard;
    result.deadly += t.deadly;
    result.daily += t.daily;
  }
  return result;
}

/** Official D&D 5e monster count multiplier with small/large party size step adjustments. */
export function getEncounterMultiplier(monsterCount: number, partySize: number): number {
  if (monsterCount <= 0) return 1;

  let baseIdx: number;
  if (monsterCount === 1) baseIdx = 1; // 1.0x
  else if (monsterCount === 2) baseIdx = 2; // 1.5x
  else if (monsterCount <= 6) baseIdx = 3; // 2.0x
  else if (monsterCount <= 10) baseIdx = 4; // 2.5x
  else if (monsterCount <= 14) baseIdx = 5; // 3.0x
  else baseIdx = 6; // 4.0x

  const clampedParty = clampPartySize(partySize);
  let adjustedIdx = baseIdx;
  if (clampedParty < 3) {
    adjustedIdx = Math.min(MULTIPLIER_LADDER.length - 1, baseIdx + 1);
  } else if (clampedParty >= 6) {
    adjustedIdx = Math.max(0, baseIdx - 1);
  }
  return MULTIPLIER_LADDER[adjustedIdx];
}

export function classifyDifficulty(
  adjustedXp: number,
  thresholds: PartyThresholds,
): EffectiveDifficulty {
  if (adjustedXp < thresholds.easy) return 'trivial';
  if (adjustedXp < thresholds.medium) return 'easy';
  if (adjustedXp < thresholds.hard) return 'medium';
  if (adjustedXp < thresholds.deadly) return 'hard';
  return 'deadly';
}

export function calculateEncounterMetrics(
  slots: readonly EncounterSlot[],
  memberLevels: readonly number[],
): EncounterMetrics {
  const partySize = Math.max(1, memberLevels.length);
  const thresholds = calculatePartyThresholds(memberLevels);
  const totalMonsters = slots.reduce((sum, s) => sum + s.count, 0);
  const baseXp = slots.reduce((sum, s) => sum + s.monster.xp * s.count, 0);
  const multiplier = getEncounterMultiplier(totalMonsters, partySize);
  const adjustedXp = Math.round(baseXp * multiplier);
  const xpPerPlayer = Math.round(baseXp / partySize);
  const difficulty = classifyDifficulty(adjustedXp, thresholds);
  const dailyBudgetPercent =
    thresholds.daily > 0 ? Math.round((adjustedXp / thresholds.daily) * 100) : 0;

  return {
    totalMonsters,
    baseXp,
    multiplier,
    adjustedXp,
    xpPerPlayer,
    difficulty,
    dailyBudgetPercent,
  };
}

function getTargetBudgetRange(
  thresholds: PartyThresholds,
  difficulty: DifficultyTier,
): { min: number; ideal: number; max: number } {
  switch (difficulty) {
    case 'easy':
      return {
        min: Math.round(thresholds.easy * 0.8),
        ideal: Math.round((thresholds.easy + thresholds.medium) * 0.48),
        max: Math.max(thresholds.easy + 25, thresholds.medium - 1),
      };
    case 'medium':
      return {
        min: Math.round(thresholds.medium * 0.92),
        ideal: Math.round((thresholds.medium + thresholds.hard) * 0.48),
        max: Math.max(thresholds.medium + 25, thresholds.hard - 1),
      };
    case 'hard':
      return {
        min: Math.round(thresholds.hard * 0.92),
        ideal: Math.round((thresholds.hard + thresholds.deadly) * 0.48),
        max: Math.max(thresholds.hard + 25, thresholds.deadly - 1),
      };
    case 'deadly':
      return {
        min: thresholds.deadly,
        ideal: Math.round(thresholds.deadly * 1.18),
        max: Math.round(thresholds.deadly * 1.55),
      };
  }
}

export function getMonstersForBiome(biome: EncounterBiome): SrdMonster[] {
  if (biome === 'any') return [...SRD_MONSTERS];
  return SRD_MONSTERS.filter((m) => m.biomes.includes(biome));
}

function createSlotId(monsterId: string): string {
  return `${monsterId}-${randomInt(1_000_000)}`;
}

function estimateGoldForParty(memberLevels: readonly number[], difficulty: DifficultyTier): number {
  const avgLevel =
    memberLevels.reduce((sum, lvl) => sum + clampPartyLevel(lvl), 0) /
    Math.max(1, memberLevels.length);
  const diffMult =
    difficulty === 'easy' ? 0.65 : difficulty === 'medium' ? 1 : difficulty === 'hard' ? 1.45 : 2.1;

  let baseGold: number;
  if (avgLevel <= 4) {
    baseGold = (15 + randomInt(35)) * memberLevels.length;
  } else if (avgLevel <= 10) {
    baseGold = (85 + randomInt(140)) * memberLevels.length;
  } else if (avgLevel <= 16) {
    baseGold = (350 + randomInt(550)) * memberLevels.length;
  } else {
    baseGold = (1200 + randomInt(1800)) * memberLevels.length;
  }

  return Math.max(10, Math.round((baseGold * diffMult) / 5) * 5);
}

export function rollNarrative(
  memberLevels: readonly number[],
  difficulty: DifficultyTier,
): EncounterNarrative {
  return {
    situationIndex: randomInt(SITUATION_COUNT),
    hazardIndex: randomInt(HAZARD_COUNT),
    tacticIndex: randomInt(TACTIC_COUNT),
    nonCombatIndex: randomInt(NON_COMBAT_COUNT),
    lootIndex: randomInt(LOOT_COUNT),
    estimatedGold: estimateGoldForParty(memberLevels, difficulty),
  };
}

interface CandidatePack {
  slots: EncounterSlot[];
  score: number;
}

function evaluateCandidate(
  slots: EncounterSlot[],
  memberLevels: readonly number[],
  thresholds: PartyThresholds,
  targetDifficulty: DifficultyTier,
  range: { min: number; ideal: number; max: number },
  style: EncounterStyle,
): number {
  const metrics = calculateEncounterMetrics(slots, memberLevels);
  const diffExactBonus = metrics.difficulty === targetDifficulty ? 0 : 120;
  const distFromIdeal = Math.abs(metrics.adjustedXp - range.ideal) / Math.max(1, range.ideal);
  const outOfRangePenalty =
    metrics.adjustedXp < range.min
      ? ((range.min - metrics.adjustedXp) / Math.max(1, range.min)) * 80
      : metrics.adjustedXp > range.max
        ? ((metrics.adjustedXp - range.max) / Math.max(1, range.max)) * 80
        : 0;

  // Mild preference for target style monster count
  let stylePenalty = 0;
  if (style === 'boss' && metrics.totalMonsters !== 1) stylePenalty = 40;
  if (style === 'bossMinions' && (slots.length < 2 || metrics.totalMonsters < 3)) stylePenalty = 35;
  if (style === 'horde' && metrics.totalMonsters < 5) stylePenalty = 30;
  if (style === 'balanced' && (metrics.totalMonsters < 2 || metrics.totalMonsters > 8)) {
    stylePenalty = 15;
  }

  return diffExactBonus + distFromIdeal * 50 + outOfRangePenalty + stylePenalty;
}

function buildCandidatesFromPool(
  pool: readonly SrdMonster[],
  lockedSlots: readonly EncounterSlot[],
  memberLevels: readonly number[],
  difficulty: DifficultyTier,
  style: EncounterStyle,
): CandidatePack | null {
  if (pool.length === 0) return null;

  const partySize = Math.max(1, memberLevels.length);
  const thresholds = calculatePartyThresholds(memberLevels);
  const range = getTargetBudgetRange(thresholds, difficulty);

  const lockedIds = new Set(lockedSlots.map((s) => s.monster.id));
  const available = pool.filter((m) => !lockedIds.has(m.id));
  if (available.length === 0) {
    if (lockedSlots.length === 0) return null;
    const score = evaluateCandidate([...lockedSlots], memberLevels, thresholds, difficulty, range, style);
    return { slots: [...lockedSlots], score };
  }

  const lockedCount = lockedSlots.reduce((sum, s) => sum + s.count, 0);
  const lockedBaseXp = lockedSlots.reduce((sum, s) => sum + s.monster.xp * s.count, 0);

  // If locked slots already meet or exceed target max budget, keep locked slots as-is.
  if (lockedCount > 0) {
    const lockedAdjusted = lockedBaseXp * getEncounterMultiplier(lockedCount, partySize);
    if (lockedAdjusted >= range.ideal * 0.92) {
      const score = evaluateCandidate([...lockedSlots], memberLevels, thresholds, difficulty, range, style);
      return { slots: [...lockedSlots], score };
    }
  }

  const candidates: CandidatePack[] = [];
  const shuffled = shuffle(available);

  // Style 1: Solo Boss (or single extra monster when locked slots exist)
  if (style === 'boss' && lockedSlots.length === 0) {
    const singleMult = getEncounterMultiplier(1, partySize);
    const viable = shuffled.filter(
      (m) => m.xp * singleMult >= range.min * 0.6 && m.xp * singleMult <= range.max * 1.35,
    );
    const source = viable.length > 0 ? viable : shuffled;
    for (const m of source.slice(0, 20)) {
      const slots: EncounterSlot[] = [
        { slotId: createSlotId(m.id), monster: m, count: 1, locked: false },
      ];
      candidates.push({
        slots,
        score: evaluateCandidate(slots, memberLevels, thresholds, difficulty, range, style),
      });
    }
  }

  // Style 2: Boss + Minions
  if (style === 'bossMinions' && lockedSlots.length === 0) {
    const leaders = shuffled.filter((m) => m.xp * 2 <= range.max * 1.1 && m.xp >= range.min * 0.12);
    for (let attempt = 0; attempt < 45 && leaders.length > 0; attempt++) {
      const boss = leaders[randomInt(leaders.length)];
      const minionCandidates = available.filter(
        (m) => m.id !== boss.id && m.xp <= boss.xp * 0.65 && m.xp >= boss.xp * 0.04,
      );
      if (minionCandidates.length === 0) continue;
      const minion = minionCandidates[randomInt(minionCandidates.length)];

      // Find best minion count in 2..8
      let bestCount = 2;
      let bestErr = Number.POSITIVE_INFINITY;
      for (let cnt = 2; cnt <= 8; cnt++) {
        const adj = (boss.xp + minion.xp * cnt) * getEncounterMultiplier(1 + cnt, partySize);
        const err = Math.abs(adj - range.ideal);
        if (err < bestErr) {
          bestErr = err;
          bestCount = cnt;
        }
      }
      const slots: EncounterSlot[] = [
        { slotId: createSlotId(boss.id), monster: boss, count: 1, locked: false },
        { slotId: createSlotId(minion.id), monster: minion, count: bestCount, locked: false },
      ];
      candidates.push({
        slots,
        score: evaluateCandidate(slots, memberLevels, thresholds, difficulty, range, style),
      });
    }
  }

  // Style 3: Horde (5–12 low-CR creatures across 1–2 types)
  if (style === 'horde') {
    const swarmMonsters = available.filter(
      (m) => m.xp * getEncounterMultiplier(5, partySize) <= range.max * 1.15,
    );
    for (let attempt = 0; attempt < 45 && swarmMonsters.length > 0; attempt++) {
      const primary = swarmMonsters[randomInt(swarmMonsters.length)];
      const secondaryPool = swarmMonsters.filter(
        (m) => m.id !== primary.id && m.xp <= primary.xp * 2 && m.xp >= primary.xp * 0.4,
      );
      const useTwo = secondaryPool.length > 0 && randomInt(2) === 0;
      const secondary = useTwo ? secondaryPool[randomInt(secondaryPool.length)] : null;

      let bestSlots: EncounterSlot[] | null = null;
      let bestScore = Number.POSITIVE_INFINITY;

      for (let total = Math.max(5, lockedCount + 1); total <= 12; total++) {
        const addCount = total - lockedCount;
        if (addCount <= 0) continue;
        const added: EncounterSlot[] = [];
        if (secondary && addCount >= 3) {
          const c1 = Math.max(1, Math.floor(addCount * 0.6));
          const c2 = addCount - c1;
          added.push({ slotId: createSlotId(primary.id), monster: primary, count: c1, locked: false });
          added.push({ slotId: createSlotId(secondary.id), monster: secondary, count: c2, locked: false });
        } else {
          added.push({ slotId: createSlotId(primary.id), monster: primary, count: addCount, locked: false });
        }
        const combined = [...lockedSlots, ...added];
        const score = evaluateCandidate(combined, memberLevels, thresholds, difficulty, range, style);
        if (score < bestScore) {
          bestScore = score;
          bestSlots = combined;
        }
      }
      if (bestSlots) {
        candidates.push({ slots: bestSlots, score: bestScore });
      }
    }
  }

  // General & Balanced sampler (also acts as fallback for any style or locked-slot refill)
  const reasonablePool = available.filter((m) => m.xp <= range.max * 1.15);
  const workingPool = reasonablePool.length > 0 ? reasonablePool : available;

  for (let attempt = 0; attempt < 75; attempt++) {
    const added: EncounterSlot[] = [];
    const usedIds = new Set(lockedIds);
    const maxTypes = style === 'boss' ? 1 : 1 + randomInt(3); // 1–3 distinct types

    for (let t = 0; t < maxTypes; t++) {
      const currentTotalCount = lockedCount + added.reduce((s, x) => s + x.count, 0);
      const currentBaseXp = lockedBaseXp + added.reduce((s, x) => s + x.monster.xp * x.count, 0);
      const currentAdj = currentBaseXp * getEncounterMultiplier(Math.max(1, currentTotalCount), partySize);
      if (added.length > 0 && currentAdj >= range.ideal * 0.9) break;

      const nextCountHint = Math.max(1, currentTotalCount + 1);
      const multHint = getEncounterMultiplier(nextCountHint, partySize);
      const remainingBase = Math.max(25, Math.floor((range.max - currentAdj) / multHint));

      const fitting = workingPool.filter(
        (m) => !usedIds.has(m.id) && m.xp <= remainingBase * 1.15,
      );
      if (fitting.length === 0) break;

      // Bias slightly toward creatures meaningful for the budget rather than 25 XP rats at level 15
      const minSensibleXp = Math.max(25, Math.floor(range.ideal / 28));
      const meaningful = fitting.filter((m) => m.xp >= minSensibleXp);
      const pickPool = meaningful.length > 0 ? meaningful : fitting;
      const picked = pickPool[randomInt(pickPool.length)];
      usedIds.add(picked.id);

      const maxQty = style === 'boss' ? 1 : Math.min(8, Math.max(1, Math.floor(remainingBase / picked.xp)));
      let bestQty = 1;
      let bestDist = Number.POSITIVE_INFINITY;
      for (let q = 1; q <= maxQty; q++) {
        const nextTotal = currentTotalCount + q;
        const nextBase = currentBaseXp + picked.xp * q;
        const nextAdj = nextBase * getEncounterMultiplier(nextTotal, partySize);
        const dist = Math.abs(nextAdj - range.ideal);
        if (dist < bestDist) {
          bestDist = dist;
          bestQty = q;
        }
      }

      // Introduce controlled variety when choosing multi-type packs
      const chosenQty =
        t < maxTypes - 1 && bestQty > 1 ? 1 + randomInt(Math.max(1, Math.ceil(bestQty * 0.75))) : bestQty;

      added.push({
        slotId: createSlotId(picked.id),
        monster: picked,
        count: Math.max(1, chosenQty),
        locked: false,
      });
    }

    if (added.length > 0) {
      const combined = [...lockedSlots, ...added];
      candidates.push({
        slots: combined,
        score: evaluateCandidate(combined, memberLevels, thresholds, difficulty, range, style),
      });
    }
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => a.score - b.score);
  // Pick uniformly among top near-tied candidates so repeated clicks stay fresh
  const topScore = candidates[0].score;
  const topBucket = candidates.filter((c) => c.score <= topScore + 4).slice(0, 6);
  return topBucket[randomInt(topBucket.length)];
}

export function generateEncounter(options: {
  memberLevels: readonly number[];
  difficulty: DifficultyTier;
  biome: EncounterBiome;
  style: EncounterStyle;
  lockedSlots?: readonly EncounterSlot[];
}): GeneratedEncounter {
  const { memberLevels, difficulty, biome, style, lockedSlots = [] } = options;
  const biomePool = getMonstersForBiome(biome);
  let usedFallbackBiome = false;

  let winner = buildCandidatesFromPool(biomePool, lockedSlots, memberLevels, difficulty, style);

  // If the chosen biome lacks monsters for this level tier (e.g., CR 20+ in a sparse biome), blend full SRD catalog
  if (!winner || winner.score > 110) {
    const fullWinner = buildCandidatesFromPool(SRD_MONSTERS, lockedSlots, memberLevels, difficulty, style);
    if (fullWinner && (!winner || fullWinner.score + 20 < winner.score)) {
      winner = fullWinner;
      usedFallbackBiome = biome !== 'any';
    }
  }

  const finalSlots = winner
    ? winner.slots
    : lockedSlots.length > 0
      ? [...lockedSlots]
      : [{ slotId: createSlotId(SRD_MONSTERS[0].id), monster: SRD_MONSTERS[0], count: 1, locked: false }];

  // Sort slots cleanly by XP descending (bosses first)
  finalSlots.sort((a, b) => b.monster.xp - a.monster.xp || b.count - a.count);

  const metrics = calculateEncounterMetrics(finalSlots, memberLevels);
  const narrative = rollNarrative(memberLevels, difficulty);

  return {
    slots: finalSlots,
    metrics,
    narrative,
    usedFallbackBiome,
  };
}

/**
 * Rebalance a single monster slot with a different SRD creature while preserving
 * the encounter's target difficulty budget as closely as possible.
 */
export function rebalanceSingleSlot(options: {
  slots: readonly EncounterSlot[];
  slotId: string;
  memberLevels: readonly number[];
  difficulty: DifficultyTier;
  biome: EncounterBiome;
}): EncounterSlot[] {
  const { slots, slotId, memberLevels, difficulty, biome } = options;
  const targetIndex = slots.findIndex((s) => s.slotId === slotId);
  if (targetIndex === -1) return [...slots];

  const currentSlot = slots[targetIndex];
  const otherSlots = slots.filter((s) => s.slotId !== slotId);
  const otherIds = new Set(otherSlots.map((s) => s.monster.id));
  otherIds.add(currentSlot.monster.id);

  const thresholds = calculatePartyThresholds(memberLevels);
  const range = getTargetBudgetRange(thresholds, difficulty);

  const biomeCandidates = getMonstersForBiome(biome).filter((m) => !otherIds.has(m.id));
  const pool =
    biomeCandidates.length >= 3
      ? biomeCandidates
      : SRD_MONSTERS.filter((m) => !otherIds.has(m.id));

  if (pool.length === 0) return [...slots];

  const scored: { slot: EncounterSlot; score: number }[] = [];
  for (const monster of pool) {
    for (let count = 1; count <= 8; count++) {
      const candidateSlot: EncounterSlot = {
        slotId: createSlotId(monster.id),
        monster,
        count,
        locked: false,
      };
      const nextSlots = [...slots];
      nextSlots[targetIndex] = candidateSlot;
      const metrics = calculateEncounterMetrics(nextSlots, memberLevels);
      const diffPenalty = metrics.difficulty === difficulty ? 0 : 100;
      const dist = Math.abs(metrics.adjustedXp - range.ideal) / Math.max(1, range.ideal);
      // Prefer similar creature scale unless rebalancing needs shift
      const xpRatio = Math.abs(Math.log2((monster.xp * count) / Math.max(25, currentSlot.monster.xp * currentSlot.count)));
      scored.push({ slot: candidateSlot, score: diffPenalty + dist * 60 + xpRatio * 4 });
    }
  }

  scored.sort((a, b) => a.score - b.score);
  const bestScore = scored[0].score;
  const topChoices = scored.filter((item) => item.score <= bestScore + 8).slice(0, 8);
  const chosen = topChoices[randomInt(topChoices.length)];

  const updated = [...slots];
  updated[targetIndex] = chosen.slot;
  return updated;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}
