import { randomInt, shuffle } from '@/utils/random';

export type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type RaceId =
  | 'human'
  | 'elf'
  | 'dwarf'
  | 'halfling'
  | 'dragonborn'
  | 'gnome'
  | 'halfElf'
  | 'halfOrc'
  | 'tiefling';

export type ClassId =
  | 'barbarian'
  | 'bard'
  | 'cleric'
  | 'druid'
  | 'fighter'
  | 'monk'
  | 'paladin'
  | 'ranger'
  | 'rogue'
  | 'sorcerer'
  | 'warlock'
  | 'wizard';

export type BackgroundId =
  | 'acolyte'
  | 'soldier'
  | 'sage'
  | 'criminal'
  | 'folkHero'
  | 'noble'
  | 'outlander'
  | 'artisan';

export type AlignmentId = 'lg' | 'ng' | 'cg' | 'ln' | 'tn' | 'cn' | 'le' | 'ne' | 'ce';

export type SkillId =
  | 'acrobatics'
  | 'animalHandling'
  | 'arcana'
  | 'athletics'
  | 'deception'
  | 'history'
  | 'insight'
  | 'intimidation'
  | 'investigation'
  | 'medicine'
  | 'nature'
  | 'perception'
  | 'performance'
  | 'persuasion'
  | 'religion'
  | 'sleightOfHand'
  | 'stealth'
  | 'survival';

export type StatMethod = 'roll4d6' | 'standardArray' | 'pointBuy';

export type ArmorBasisKey =
  | 'armorUnarmored'
  | 'armorBarbarian'
  | 'armorMonk'
  | 'armorLeather'
  | 'armorLeatherShield'
  | 'armorScale'
  | 'armorScaleShield'
  | 'armorChainMail';

export type AbilityScores = Record<AbilityKey, number>;

export interface AbilityRollBreakdown {
  dice: [number, number, number, number];
  droppedIndex: number;
  total: number;
}

export interface RaceDefinition {
  id: RaceId;
  bonuses: Partial<AbilityScores>;
  flexiblePlusOneCount?: number;
  speedFeet: number;
  size: 'medium' | 'small';
  darkvisionFeet: number;
}

export interface ClassDefinition {
  id: ClassId;
  hitDie: 6 | 8 | 10 | 12;
  priority: readonly [AbilityKey, AbilityKey, AbilityKey, AbilityKey, AbilityKey, AbilityKey];
  savingThrows: readonly [AbilityKey, AbilityKey];
  skillCount: number;
  skillPool: readonly SkillId[];
  armorBasis: ArmorBasisKey;
}

export interface BackgroundDefinition {
  id: BackgroundId;
  skills: readonly [SkillId, SkillId];
}

export interface GeneratedCharacter {
  name: string;
  race: RaceId;
  cls: ClassId;
  background: BackgroundId;
  alignment: AlignmentId;
  level: number;
  statMethod: StatMethod;
  baseScores: AbilityScores;
  rollDetails: Partial<Record<AbilityKey, AbilityRollBreakdown>>;
}

export interface ComputedCharacterStats {
  racialBonuses: AbilityScores;
  finalScores: AbilityScores;
  modifiers: AbilityScores;
  proficiencyBonus: number;
  maxHp: number;
  armorClass: number;
  armorBasis: ArmorBasisKey;
  initiative: number;
  passivePerception: number;
  savingThrows: Record<AbilityKey, { total: number; proficient: boolean }>;
  proficientSkills: SkillId[];
  skillBonuses: Record<SkillId, { total: number; ability: AbilityKey; proficient: boolean }>;
  speedFeet: number;
  size: 'medium' | 'small';
  darkvisionFeet: number;
  hitDie: 6 | 8 | 10 | 12;
}

export const ABILITY_KEYS: readonly AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const STANDARD_ARRAY: readonly number[] = [15, 14, 13, 12, 10, 8];

export const POINT_BUY_BUDGET = 27;
export const POINT_BUY_MIN = 8;
export const POINT_BUY_MAX = 15;

export const POINT_BUY_COST: Readonly<Record<number, number>> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};

/** 合法的 27 点购属性组合（均按降序排列，严格消耗 27 点） */
const POINT_BUY_SPREADS: readonly (readonly number[])[] = [
  [15, 15, 15, 8, 8, 8],
  [15, 15, 14, 10, 8, 8],
  [15, 14, 14, 10, 10, 8],
  [15, 14, 13, 12, 10, 8],
  [14, 14, 14, 12, 10, 8],
  [15, 13, 13, 12, 10, 10],
  [15, 13, 13, 12, 12, 8],
  [14, 14, 13, 12, 11, 9],
  [14, 13, 13, 13, 12, 9],
];

export const RACES: readonly RaceDefinition[] = [
  {
    id: 'human',
    bonuses: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 },
    speedFeet: 30,
    size: 'medium',
    darkvisionFeet: 0,
  },
  {
    id: 'elf',
    bonuses: { dex: 2, int: 1 },
    speedFeet: 30,
    size: 'medium',
    darkvisionFeet: 60,
  },
  {
    id: 'dwarf',
    bonuses: { con: 2, wis: 1 },
    speedFeet: 25,
    size: 'medium',
    darkvisionFeet: 60,
  },
  {
    id: 'halfling',
    bonuses: { dex: 2, cha: 1 },
    speedFeet: 25,
    size: 'small',
    darkvisionFeet: 0,
  },
  {
    id: 'dragonborn',
    bonuses: { str: 2, cha: 1 },
    speedFeet: 30,
    size: 'medium',
    darkvisionFeet: 0,
  },
  {
    id: 'gnome',
    bonuses: { int: 2, con: 1 },
    speedFeet: 25,
    size: 'small',
    darkvisionFeet: 60,
  },
  {
    id: 'halfElf',
    bonuses: { cha: 2 },
    flexiblePlusOneCount: 2,
    speedFeet: 30,
    size: 'medium',
    darkvisionFeet: 60,
  },
  {
    id: 'halfOrc',
    bonuses: { str: 2, con: 1 },
    speedFeet: 30,
    size: 'medium',
    darkvisionFeet: 60,
  },
  {
    id: 'tiefling',
    bonuses: { cha: 2, int: 1 },
    speedFeet: 30,
    size: 'medium',
    darkvisionFeet: 60,
  },
];

export const CLASSES: readonly ClassDefinition[] = [
  {
    id: 'barbarian',
    hitDie: 12,
    priority: ['str', 'con', 'dex', 'wis', 'cha', 'int'],
    savingThrows: ['str', 'con'],
    skillCount: 2,
    skillPool: ['athletics', 'perception', 'survival', 'intimidation', 'nature', 'animalHandling'],
    armorBasis: 'armorBarbarian',
  },
  {
    id: 'bard',
    hitDie: 8,
    priority: ['cha', 'dex', 'con', 'wis', 'int', 'str'],
    savingThrows: ['dex', 'cha'],
    skillCount: 3,
    skillPool: ['performance', 'persuasion', 'deception', 'insight', 'perception', 'acrobatics'],
    armorBasis: 'armorLeather',
  },
  {
    id: 'cleric',
    hitDie: 8,
    priority: ['wis', 'con', 'str', 'dex', 'cha', 'int'],
    savingThrows: ['wis', 'cha'],
    skillCount: 2,
    skillPool: ['insight', 'religion', 'medicine', 'persuasion', 'history'],
    armorBasis: 'armorScaleShield',
  },
  {
    id: 'druid',
    hitDie: 8,
    priority: ['wis', 'con', 'dex', 'int', 'cha', 'str'],
    savingThrows: ['int', 'wis'],
    skillCount: 2,
    skillPool: ['nature', 'survival', 'perception', 'insight', 'medicine', 'animalHandling'],
    armorBasis: 'armorLeatherShield',
  },
  {
    id: 'fighter',
    hitDie: 10,
    priority: ['str', 'con', 'dex', 'wis', 'cha', 'int'],
    savingThrows: ['str', 'con'],
    skillCount: 2,
    skillPool: ['athletics', 'intimidation', 'perception', 'survival', 'acrobatics', 'insight'],
    armorBasis: 'armorChainMail',
  },
  {
    id: 'monk',
    hitDie: 8,
    priority: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
    savingThrows: ['str', 'dex'],
    skillCount: 2,
    skillPool: ['acrobatics', 'stealth', 'insight', 'athletics', 'religion', 'history'],
    armorBasis: 'armorMonk',
  },
  {
    id: 'paladin',
    hitDie: 10,
    priority: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
    savingThrows: ['wis', 'cha'],
    skillCount: 2,
    skillPool: ['athletics', 'persuasion', 'intimidation', 'insight', 'religion', 'medicine'],
    armorBasis: 'armorChainMail',
  },
  {
    id: 'ranger',
    hitDie: 10,
    priority: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
    savingThrows: ['str', 'dex'],
    skillCount: 3,
    skillPool: ['perception', 'stealth', 'survival', 'nature', 'athletics', 'investigation'],
    armorBasis: 'armorScale',
  },
  {
    id: 'rogue',
    hitDie: 8,
    priority: ['dex', 'con', 'int', 'cha', 'wis', 'str'],
    savingThrows: ['dex', 'int'],
    skillCount: 4,
    skillPool: ['stealth', 'sleightOfHand', 'perception', 'acrobatics', 'deception', 'investigation'],
    armorBasis: 'armorLeather',
  },
  {
    id: 'sorcerer',
    hitDie: 6,
    priority: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    savingThrows: ['con', 'cha'],
    skillCount: 2,
    skillPool: ['arcana', 'persuasion', 'deception', 'intimidation', 'insight', 'religion'],
    armorBasis: 'armorUnarmored',
  },
  {
    id: 'warlock',
    hitDie: 8,
    priority: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    savingThrows: ['wis', 'cha'],
    skillCount: 2,
    skillPool: ['arcana', 'deception', 'intimidation', 'investigation', 'history', 'religion'],
    armorBasis: 'armorLeather',
  },
  {
    id: 'wizard',
    hitDie: 6,
    priority: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
    savingThrows: ['int', 'wis'],
    skillCount: 2,
    skillPool: ['arcana', 'investigation', 'history', 'insight', 'religion', 'medicine'],
    armorBasis: 'armorUnarmored',
  },
];

export const BACKGROUNDS: readonly BackgroundDefinition[] = [
  { id: 'acolyte', skills: ['insight', 'religion'] },
  { id: 'soldier', skills: ['athletics', 'intimidation'] },
  { id: 'sage', skills: ['arcana', 'history'] },
  { id: 'criminal', skills: ['deception', 'stealth'] },
  { id: 'folkHero', skills: ['animalHandling', 'survival'] },
  { id: 'noble', skills: ['history', 'persuasion'] },
  { id: 'outlander', skills: ['athletics', 'survival'] },
  { id: 'artisan', skills: ['insight', 'persuasion'] },
];

export const ALIGNMENTS: readonly AlignmentId[] = [
  'lg',
  'ng',
  'cg',
  'ln',
  'tn',
  'cn',
  'le',
  'ne',
  'ce',
];

export const SKILL_ABILITY_MAP: Readonly<Record<SkillId, AbilityKey>> = {
  acrobatics: 'dex',
  animalHandling: 'wis',
  arcana: 'int',
  athletics: 'str',
  deception: 'cha',
  history: 'int',
  insight: 'wis',
  intimidation: 'cha',
  investigation: 'int',
  medicine: 'wis',
  nature: 'int',
  perception: 'wis',
  performance: 'cha',
  persuasion: 'cha',
  religion: 'int',
  sleightOfHand: 'dex',
  stealth: 'dex',
  survival: 'wis',
};

const RACE_NAMES: Readonly<Record<RaceId, { first: readonly string[]; last: readonly string[] }>> = {
  human: {
    first: ['Rowan', 'Elena', 'Garrick', 'Mira', 'Alden', 'Seraphina', 'Bram', 'Talia'],
    last: ['Ashford', 'Blackwood', 'Crestfall', 'Hawthorne', 'Mercer', 'Vane', 'Wilder'],
  },
  elf: {
    first: ['Aelar', 'Lia', 'Theren', 'Sariel', 'Varis', 'Naivara', 'Quarion', 'Althaea'],
    last: ['Amastacia', 'Galanodel', 'Holimion', 'Moonwhisper', 'Siannodel', 'Xiloscient'],
  },
  dwarf: {
    first: ['Borin', 'Helga', 'Thorin', 'Dagnal', 'Rurik', 'Vistra', 'Tordek', 'Kathra'],
    last: ['Balderk', 'Battlehammer', 'Frostbeard', 'Ironfist', 'Loderr', 'Torunn'],
  },
  halfling: {
    first: ['Milo', 'Bree', 'Cade', 'Lidda', 'Roscoe', 'Seraphina', 'Corrin', 'Verna'],
    last: ['Brushgather', 'Goodbarrel', 'Greenbottle', 'High-hill', 'Tealeaf', 'Thorngage'],
  },
  dragonborn: {
    first: ['Balasar', 'Akra', 'Bharash', 'Farideh', 'Kriv', 'Mishann', 'Rhogar', 'Sora'],
    last: ['Clethtinthiallor', 'Daardendrian', 'Kerrhylon', 'Norixius', 'Turnuroth', 'Verthisathurgiesh'],
  },
  gnome: {
    first: ['Alston', 'Bimpnottin', 'Fonkin', 'Nissa', 'Sindri', 'Tana', 'Zook', 'Ellywick'],
    last: ['Beren', 'Daergel', 'Folkor', 'Garrick', 'Nackle', 'Scheppen', 'Timbers'],
  },
  halfElf: {
    first: ['Kaelen', 'Lyra', 'Dorian', 'Sylvara', 'Lucian', 'Elowen', 'Caelum', 'Valeria'],
    last: ['Dawnstrider', 'Larkspur', 'Silverleaf', 'Stormwind', 'Thornfield', 'Vale'],
  },
  halfOrc: {
    first: ['Dench', 'Baggi', 'Feng', 'Emen', 'Holg', 'Shautha', 'Thokk', 'Vola'],
    last: ['Ashfang', 'Cragborn', 'Ironjaw', 'Redtusk', 'Stonefist', 'Thunderbrow'],
  },
  tiefling: {
    first: ['Kairon', 'Akta', 'Damakos', 'Kallista', 'Mordai', 'Orianna', 'Therai', 'Rieta'],
    last: ['Creed', 'Despair', 'Ember', 'Reverence', 'Temerity', 'Valor'],
  },
};

export function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

export function getRaceDef(id: RaceId): RaceDefinition {
  return RACES.find((r) => r.id === id) ?? RACES[0];
}

export function getClassDef(id: ClassId): ClassDefinition {
  return CLASSES.find((c) => c.id === id) ?? CLASSES[0];
}

export function getBackgroundDef(id: BackgroundId): BackgroundDefinition {
  return BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
}

export function generateCharacterName(race: RaceId): string {
  const pool = RACE_NAMES[race];
  return `${pickOne(pool.first)} ${pickOne(pool.last)}`;
}

export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatSigned(value: number): string {
  return value >= 0 ? `+${value}` : `${value}`;
}

export function proficiencyBonusForLevel(level: number): number {
  const clamped = Math.min(20, Math.max(1, Math.floor(level)));
  return Math.floor((clamped - 1) / 4) + 2;
}

export function getPointBuySpent(scores: AbilityScores): number {
  return ABILITY_KEYS.reduce((sum, key) => {
    const score = Math.min(POINT_BUY_MAX, Math.max(POINT_BUY_MIN, scores[key]));
    return sum + (POINT_BUY_COST[score] ?? 0);
  }, 0);
}

/** 单次 4d6 弃最低（纯 Web Crypto 无偏骰） */
export function roll4d6DropLowest(): AbilityRollBreakdown {
  const dice: [number, number, number, number] = [
    randomInt(6) + 1,
    randomInt(6) + 1,
    randomInt(6) + 1,
    randomInt(6) + 1,
  ];
  let droppedIndex = 0;
  for (let i = 1; i < 4; i++) {
    if (dice[i] < dice[droppedIndex]) {
      droppedIndex = i;
    }
  }
  const total = dice[0] + dice[1] + dice[2] + dice[3] - dice[droppedIndex];
  return { dice, droppedIndex, total };
}

/** 按职业主属性优先级分配 6 维基础属性 */
export function generateBaseScoresForClass(
  method: StatMethod,
  cls: ClassId
): { baseScores: AbilityScores; rollDetails: Partial<Record<AbilityKey, AbilityRollBreakdown>> } {
  const priority = getClassDef(cls).priority;

  if (method === 'standardArray') {
    const baseScores = {} as AbilityScores;
    priority.forEach((ability, index) => {
      baseScores[ability] = STANDARD_ARRAY[index];
    });
    return { baseScores, rollDetails: {} };
  }

  if (method === 'pointBuy') {
    const spread = pickOne(POINT_BUY_SPREADS);
    const baseScores = {} as AbilityScores;
    priority.forEach((ability, index) => {
      baseScores[ability] = spread[index];
    });
    return { baseScores, rollDetails: {} };
  }

  // 4d6 drop lowest × 6，按降序自动分配给职业优先属性
  const rolls: AbilityRollBreakdown[] = Array.from({ length: 6 }, () => roll4d6DropLowest());
  rolls.sort((a, b) => b.total - a.total);
  const baseScores = {} as AbilityScores;
  const rollDetails: Partial<Record<AbilityKey, AbilityRollBreakdown>> = {};
  priority.forEach((ability, index) => {
    baseScores[ability] = rolls[index].total;
    rollDetails[ability] = rolls[index];
  });
  return { baseScores, rollDetails };
}

/** 将已有的 6 维基础属性按新职业优先级重新智能映射（用于切换职业且未锁属性时） */
export function reassignScoresToClass(
  baseScores: AbilityScores,
  rollDetails: Partial<Record<AbilityKey, AbilityRollBreakdown>>,
  cls: ClassId
): { baseScores: AbilityScores; rollDetails: Partial<Record<AbilityKey, AbilityRollBreakdown>> } {
  const entries = ABILITY_KEYS.map((key) => ({
    score: baseScores[key],
    detail: rollDetails[key],
  })).sort((a, b) => b.score - a.score);

  const priority = getClassDef(cls).priority;
  const nextScores = {} as AbilityScores;
  const nextDetails: Partial<Record<AbilityKey, AbilityRollBreakdown>> = {};
  priority.forEach((ability, index) => {
    nextScores[ability] = entries[index].score;
    if (entries[index].detail) {
      nextDetails[ability] = entries[index].detail;
    }
  });
  return { baseScores: nextScores, rollDetails: nextDetails };
}

export function computeRacialBonuses(raceId: RaceId, clsId: ClassId): AbilityScores {
  const race = getRaceDef(raceId);
  const result: AbilityScores = {
    str: race.bonuses.str ?? 0,
    dex: race.bonuses.dex ?? 0,
    con: race.bonuses.con ?? 0,
    int: race.bonuses.int ?? 0,
    wis: race.bonuses.wis ?? 0,
    cha: race.bonuses.cha ?? 0,
  };

  // Half-Elf：除固定 +2 CHA 外，将 2 个 +1 智能分配给该职业优先级最高的非 CHA 属性
  if (race.flexiblePlusOneCount) {
    const priority = getClassDef(clsId).priority;
    let remaining = race.flexiblePlusOneCount;
    for (const ability of priority) {
      if (remaining <= 0) break;
      if (result[ability] === 0) {
        result[ability] += 1;
        remaining -= 1;
      }
    }
  }
  return result;
}

export function computeArmorClass(
  armorBasis: ArmorBasisKey,
  modifiers: AbilityScores
): number {
  switch (armorBasis) {
    case 'armorBarbarian':
      return 10 + modifiers.dex + modifiers.con;
    case 'armorMonk':
      return 10 + modifiers.dex + modifiers.wis;
    case 'armorLeather':
      return 11 + modifiers.dex;
    case 'armorLeatherShield':
      return 11 + modifiers.dex + 2;
    case 'armorScale':
      return 14 + Math.min(modifiers.dex, 2);
    case 'armorScaleShield':
      return 14 + Math.min(modifiers.dex, 2) + 2;
    case 'armorChainMail':
      return 16;
    case 'armorUnarmored':
    default:
      return 10 + modifiers.dex;
  }
}

export function computeMaxHp(hitDie: 6 | 8 | 10 | 12, conMod: number, level: number): number {
  const clampedLevel = Math.min(20, Math.max(1, Math.floor(level)));
  const levelOneHp = Math.max(1, hitDie + conMod);
  if (clampedLevel === 1) return levelOneHp;
  const avgPerLevel = hitDie / 2 + 1;
  const gainPerLevel = Math.max(1, avgPerLevel + conMod);
  return levelOneHp + (clampedLevel - 1) * gainPerLevel;
}

export function computeCharacterStats(character: GeneratedCharacter): ComputedCharacterStats {
  const raceDef = getRaceDef(character.race);
  const classDef = getClassDef(character.cls);
  const bgDef = getBackgroundDef(character.background);

  const racialBonuses = computeRacialBonuses(character.race, character.cls);
  const finalScores = {} as AbilityScores;
  const modifiers = {} as AbilityScores;

  for (const key of ABILITY_KEYS) {
    finalScores[key] = character.baseScores[key] + racialBonuses[key];
    modifiers[key] = abilityModifier(finalScores[key]);
  }

  const proficiencyBonus = proficiencyBonusForLevel(character.level);
  const maxHp = computeMaxHp(classDef.hitDie, modifiers.con, character.level);
  const armorClass = computeArmorClass(classDef.armorBasis, modifiers);
  const initiative = modifiers.dex;

  const savingThrows = {} as Record<AbilityKey, { total: number; proficient: boolean }>;
  for (const key of ABILITY_KEYS) {
    const proficient = classDef.savingThrows.includes(key);
    savingThrows[key] = {
      total: modifiers[key] + (proficient ? proficiencyBonus : 0),
      proficient,
    };
  }

  // 合并背景熟练技能 + 职业推荐熟练技能（自动去重并按技能池顺补齐）
  const proficientSkills: SkillId[] = [...bgDef.skills];
  let addedFromClass = 0;
  for (const skill of classDef.skillPool) {
    if (addedFromClass >= classDef.skillCount) break;
    if (!proficientSkills.includes(skill)) {
      proficientSkills.push(skill);
      addedFromClass += 1;
    }
  }

  const skillBonuses = {} as Record<
    SkillId,
    { total: number; ability: AbilityKey; proficient: boolean }
  >;
  (Object.keys(SKILL_ABILITY_MAP) as SkillId[]).forEach((skill) => {
    const ability = SKILL_ABILITY_MAP[skill];
    const proficient = proficientSkills.includes(skill);
    skillBonuses[skill] = {
      total: modifiers[ability] + (proficient ? proficiencyBonus : 0),
      ability,
      proficient,
    };
  });

  const passivePerception = 10 + skillBonuses.perception.total;

  return {
    racialBonuses,
    finalScores,
    modifiers,
    proficiencyBonus,
    maxHp,
    armorClass,
    armorBasis: classDef.armorBasis,
    initiative,
    passivePerception,
    savingThrows,
    proficientSkills,
    skillBonuses,
    speedFeet: raceDef.speedFeet,
    size: raceDef.size,
    darkvisionFeet: raceDef.darkvisionFeet,
    hitDie: classDef.hitDie,
  };
}

export function createInitialCharacter(): GeneratedCharacter {
  const race = pickOne(RACES).id;
  const cls = pickOne(CLASSES).id;
  const background = pickOne(BACKGROUNDS).id;
  const alignment = pickOne(ALIGNMENTS);
  const statMethod: StatMethod = 'roll4d6';
  const { baseScores, rollDetails } = generateBaseScoresForClass(statMethod, cls);

  return {
    name: generateCharacterName(race),
    race,
    cls,
    background,
    alignment,
    level: 1,
    statMethod,
    baseScores,
    rollDetails,
  };
}

export function createDeterministicPreviewCharacter(): GeneratedCharacter {
  // 服务端首屏渲染用确定性 SRD 示例（避免 SSR/CSR hydration mismatch）
  const cls: ClassId = 'fighter';
  const { baseScores } = generateBaseScoresForClass('standardArray', cls);
  return {
    name: 'Rowan Hawthorne',
    race: 'human',
    cls,
    background: 'soldier',
    alignment: 'ng',
    level: 1,
    statMethod: 'standardArray',
    baseScores,
    rollDetails: {},
  };
}

export function pickRandomIdExcluding<T extends string>(pool: readonly T[], current: T): T {
  if (pool.length <= 1) return current;
  const shuffled = shuffle(pool);
  return shuffled[0] === current ? shuffled[1] : shuffled[0];
}
