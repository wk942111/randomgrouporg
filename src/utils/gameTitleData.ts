import { randomInt, shuffle } from '@/utils/random';

export type GameGenre =
  | 'rpg'
  | 'roguelike'
  | 'cozy'
  | 'scifi'
  | 'horror'
  | 'puzzle'
  | 'action'
  | 'strategy'
  | 'arcade'
  | 'tabletop';

export type GenreFilter = GameGenre | 'all';

export type GenreMoodKey =
  | 'epic'
  | 'gritty'
  | 'warm'
  | 'cosmic'
  | 'eerie'
  | 'clever'
  | 'kinetic'
  | 'tactical'
  | 'neon'
  | 'mythic';

export type SubtitleMode = 'off' | 'mixed' | 'always';
export type SequelMode = 'none' | 'roman' | 'numeric' | 'edition';
export type KeywordPlacement = 'auto' | 'prefix' | 'core' | 'subtitle';
export type LengthTier = 'compact' | 'balanced' | 'extended';

export interface SlotLocks {
  prefix: string | null;
  core: string | null;
  subtitle: string | null;
}

export interface GeneratedGameTitle {
  id: string;
  genre: GameGenre;
  moodKey: GenreMoodKey;
  prefixSlot: string;
  coreSlot: string;
  subtitleSlot: string;
  sequelTag: string;
  mainTitle: string;
  fullTitle: string;
  charLength: number;
  lengthTier: LengthTier;
}

export interface GenerateGameTitleOptions {
  genre: GenreFilter;
  count: number;
  keyword: string;
  keywordPlacement: KeywordPlacement;
  subtitleMode: SubtitleMode;
  sequelMode: SequelMode;
  locks: SlotLocks;
}

interface TitlePattern {
  id: string;
  format: (prefix: string, core: string, suffix: string) => string;
}

interface GenreLexicon {
  id: GameGenre;
  moodKey: GenreMoodKey;
  prefixes: readonly string[];
  cores: readonly string[];
  suffixes: readonly string[];
  subtitles: readonly string[];
  patterns: readonly TitlePattern[];
}

export const ALL_GAME_GENRES: readonly GameGenre[] = [
  'rpg',
  'roguelike',
  'cozy',
  'scifi',
  'horror',
  'puzzle',
  'action',
  'strategy',
  'arcade',
  'tabletop',
] as const;

const ROMAN_SEQUELS = ['II', 'III', 'IV', 'V', 'VI', 'IX', 'X'] as const;
const NUMERIC_SEQUELS = ['2', '3', '4', '0', '99', '2099'] as const;
const EDITION_SEQUELS = ['Zero', 'Origins', 'Redux', 'Chronicles', 'Gaiden', 'Awakened'] as const;

const KEYWORD_SUBTITLE_TEMPLATES: readonly ((kw: string) => string)[] = [
  (kw) => `Echoes of ${kw}`,
  (kw) => `The ${kw} Protocol`,
  (kw) => `Shards of ${kw}`,
  (kw) => `${kw} Unbound`,
  (kw) => `Tales of ${kw}`,
  (kw) => `Rise of ${kw}`,
  (kw) => `Beyond ${kw}`,
  (kw) => `The ${kw} Horizon`,
];

export const GENRE_LEXICONS: Record<GameGenre, GenreLexicon> = {
  rpg: {
    id: 'rpg',
    moodKey: 'epic',
    prefixes: [
      'Ashen', 'Shattered', 'Gilded', 'Eldritch', 'Crimson', 'Oathbound',
      'Sunken', 'Astral', 'Forsaken', 'Silver', 'Runic', 'Twilight',
      'Obsidian', 'Solstice', 'Verdant', 'Eternal', 'Iron', 'Sovereign',
    ],
    cores: [
      'Crown', 'Throne', 'Covenant', 'Relic', 'Citadel', 'Oath',
      'Blade', 'Valkyrie', 'Bastion', 'Sovereign', 'Chalice', 'Grimoire',
      'Aegis', 'Tempest', 'Rift', 'Dominion', 'Wyrm', 'Sanctuary',
    ],
    suffixes: [
      'Realms', 'Chronicle', 'Saga', 'Covenant', 'Keep', 'Spire',
      'Expanse', 'Vale', 'Oath', 'Legacy', 'Odyssey', 'Vanguard',
    ],
    subtitles: [
      'Echoes of the First Flame', 'Heirs of the Sunken Crown', 'Songs of Iron and Ash',
      'The Shattered Covenant', 'Shadows of the Old Realm', 'Dawn of the Runeblade',
      'Tides of the Pale Moon', 'Chronicles of the Rift', 'Ashes of the Astral Throne',
      'Blood of the Ancient Spire', 'The Last Oathbreaker', 'Whispers of the Elder Vale',
    ],
    patterns: [
      { id: 'rpg-1', format: (p, c) => `${p} ${c}` },
      { id: 'rpg-2', format: (p, c) => `The ${p} ${c}` },
      { id: 'rpg-3', format: (p, c, s) => `${c} of the ${p} ${s}` },
      { id: 'rpg-4', format: (p, c, s) => `${p} ${c} ${s}` },
      { id: 'rpg-5', format: (p, c) => `Oath of ${p} ${c}` },
    ],
  },
  roguelike: {
    id: 'roguelike',
    moodKey: 'gritty',
    prefixes: [
      'Hollow', 'Cursed', 'Crypt', 'Dead', 'Blight', 'Rogue',
      'Dread', 'Grim', 'Spire', 'Rift', 'Bone', 'Hex',
      'Pyre', 'Cinder', 'Feral', 'Abyssal', 'Wicked', 'Vexed',
    ],
    cores: [
      'Spire', 'Crypt', 'Cells', 'Relic', 'Vault', 'Loop',
      'Blade', 'Dice', 'Hound', 'Dungeon', 'Delver', 'Labyrinth',
      'Deck', 'Shard', 'Maw', 'Run', 'Gauntlet', 'Torch',
    ],
    suffixes: [
      'Descent', 'Breach', 'Crawl', 'Cycle', 'Depths', 'Ruin',
      'Pit', 'Trial', 'Drift', 'Gate', 'Fall', 'Ward',
    ],
    subtitles: [
      'One More Descent', 'Curse of the Endless Loop', 'Deck of Ruin',
      'No Torch Left Behind', 'Blight Below the Vault', 'Blood and Dice',
      'The Infinite Delve', 'Shards of the Abyss', 'Enter the Maw',
      'Cycle of Cinder', 'Relics of the Fallen', 'Trial of the Hollow',
    ],
    patterns: [
      { id: 'rogue-1', format: (p, c) => `${p} ${c}` },
      { id: 'rogue-2', format: (p, c) => `${p}${c}` },
      { id: 'rogue-3', format: (p, c, s) => `${p} ${c}: ${s}` },
      { id: 'rogue-4', format: (p, c) => `Into the ${p} ${c}` },
      { id: 'rogue-5', format: (p, c, s) => `${c} of ${p} ${s}` },
    ],
  },
  cozy: {
    id: 'cozy',
    moodKey: 'warm',
    prefixes: [
      'Sunny', 'Clover', 'Honey', 'Pebble', 'Misty', 'Willow',
      'Acorn', 'Bramble', 'Maple', 'Teacup', 'Lantern', 'Mossy',
      'Breezy', 'Starlight', 'Meadow', 'Cinnamon', 'Pocket', 'Dandelion',
    ],
    cores: [
      'Valley', 'Bakery', 'Harbor', 'Cottage', 'Orchard', 'Grove',
      'Teahouse', 'Island', 'Post', 'Garden', 'Bookshop', 'Hollow',
      'Haven', 'Station', 'Pond', 'Farm', 'Nook', 'Caravan',
    ],
    suffixes: [
      'Tales', 'Days', 'Crossing', 'Blossom', 'Cove', 'Trail',
      'Season', 'Square', 'Bay', 'Friends', 'Journal', 'Hearth',
    ],
    subtitles: [
      'A Tiny Coastal Life', 'Letters from the Meadow', 'Seasons by the Hearth',
      'Stories of the Sunlit Grove', 'A Pocket Island Retreat', 'Warm Tea and Rainy Days',
      'The Little Lantern Shop', 'Harvest by Starlight', 'Postcards from Clover Bay',
      'Whiskers and Wildflowers', 'Notes from a Quiet Town', 'Neighbors of the Orchard',
    ],
    patterns: [
      { id: 'cozy-1', format: (p, c) => `${p} ${c}` },
      { id: 'cozy-2', format: (p, c, s) => `${p} ${c} ${s}` },
      { id: 'cozy-3', format: (p, c) => `Little ${p} ${c}` },
      { id: 'cozy-4', format: (p, c, s) => `${s} of ${p} ${c}` },
      { id: 'cozy-5', format: (p, c) => `My ${p} ${c}` },
    ],
  },
  scifi: {
    id: 'scifi',
    moodKey: 'cosmic',
    prefixes: [
      'Orbital', 'Quantum', 'Hyper', 'Solar', 'Nebula', 'Void',
      'Aether', 'Cryo', 'Helios', 'Vector', 'Nova', 'Stellar',
      'Zero-G', 'Cinder', 'Exo', 'Pulsar', 'Vanguard', 'Synth',
    ],
    cores: [
      'Drift', 'Horizon', 'Protocol', 'Sector', 'Colony', 'Relay',
      'Singularity', 'Armada', 'Station', 'Beacon', 'Vortex', 'Matrix',
      'Frontier', 'Genesis', 'Pulse', 'Core', 'Nomad', 'Odyssey',
    ],
    suffixes: [
      'Prime', 'Nine', 'Directive', 'Expanse', 'Array', 'Orbit',
      'Division', 'Drift', 'Axis', 'Vector', 'System', 'Outpost',
    ],
    subtitles: [
      'Beyond the Outer Relay', 'The Quiet Singularity', 'Last Signal from Sector Nine',
      'Echoes of Deep Orbit', 'Protocol of the Void', 'Colony at the Edge of Light',
      'The Exo-Frontier Initiative', 'Starlight Over Cryo Bay', 'Drifters of the Helix',
      'Directive Zero-G', 'Remnants of Helios', 'Shadows in the Dyson Ring',
    ],
    patterns: [
      { id: 'scifi-1', format: (p, c) => `${p} ${c}` },
      { id: 'scifi-2', format: (p, c, s) => `${p} ${c}: ${s}` },
      { id: 'scifi-3', format: (p, c) => `Project ${p} ${c}` },
      { id: 'scifi-4', format: (p, c, s) => `${c} ${s} — ${p}` },
      { id: 'scifi-5', format: (p, c) => `Beyond ${p} ${c}` },
    ],
  },
  horror: {
    id: 'horror',
    moodKey: 'eerie',
    prefixes: [
      'Silent', 'Pale', 'Hollow', 'Dead', 'Black', 'Weeping',
      'Bitter', 'Still', 'Rotting', 'Cold', 'Nameless', 'Drowned',
      'Whispering', 'Ashen', 'Severed', 'Gloom', 'Bleak', 'Sunken',
    ],
    cores: [
      'Ward', 'Signal', 'Manor', 'Static', 'Corridor', 'Marrow',
      'Fog', 'Shrine', 'Morgue', 'Lighthouse', 'Lullaby', 'Basement',
      'Mirror', 'Frequency', 'Chapel', 'Archive', 'Tide', 'Vigil',
    ],
    suffixes: [
      'Tape', 'Room', 'Floor', 'House', 'Watch', 'Night',
      'Shore', 'Station', 'Threshold', 'Bell', 'Witness', 'Hush',
    ],
    subtitles: [
      'Do Not Answer the Static', 'The Seventh Corridor', 'No One Left the Ward',
      'Tapes from the Drowned House', 'Before the Lantern Fails', 'A Study in Cold Fog',
      'The Whispering Archive', 'Last Shift at the Lighthouse', 'Beneath the Still Floor',
      'Keep the Door Bolted', 'Voices in the Frequency', 'Night of the Hollow Bell',
    ],
    patterns: [
      { id: 'horror-1', format: (p, c) => `${p} ${c}` },
      { id: 'horror-2', format: (p, c) => `The ${p} ${c}` },
      { id: 'horror-3', format: (p, c, s) => `Beneath the ${p} ${c}` },
      { id: 'horror-4', format: (p, c, s) => `${p} ${c} ${s}` },
      { id: 'horror-5', format: (p, c) => `Stay Out of ${p} ${c}` },
    ],
  },
  puzzle: {
    id: 'puzzle',
    moodKey: 'clever',
    prefixes: [
      'Clockwork', 'Prism', 'Folded', 'Mirror', 'Cipher', 'Glass',
      'Shifting', 'Paper', 'Tangled', 'Hidden', 'Echo', 'Tessera',
      'Loom', 'Pendulum', 'Monochrome', 'Quantum', 'Spiral', 'Origami',
    ],
    cores: [
      'Labyrinth', 'Circuit', 'Box', 'Theorem', 'Vault', 'Garden',
      'Clock', 'Grid', 'Knot', 'Room', 'Mechanism', 'Bridge',
      'Tower', 'Lattice', 'Key', 'Archive', 'Mosaic', 'Paradox',
    ],
    suffixes: [
      'Logic', 'Craft', 'Shift', 'Loop', 'Fold', 'Glyph',
      'Code', 'Path', 'Lock', 'Link', 'Wave', 'Frame',
    ],
    subtitles: [
      'The Architecture of Echoes', 'Seven Rooms of Glass', 'A Tactile Logic Mystery',
      'Shadows Between the Gears', 'Unfold the Silent Grid', 'The Clockmaker’s Paradox',
      'Notes on Impossible Doors', 'Threads of the Cipher', 'Reflections in Brass',
      'Every Switch Changes Time', 'The Hidden Symmetry', 'Geometry of Quiet Rooms',
    ],
    patterns: [
      { id: 'puzzle-1', format: (p, c) => `${p} ${c}` },
      { id: 'puzzle-2', format: (p, c) => `${p}${c}` },
      { id: 'puzzle-3', format: (p, c) => `The ${p} ${c}` },
      { id: 'puzzle-4', format: (p, c, s) => `${p} ${c}: ${s}` },
      { id: 'puzzle-5', format: (p, c) => `Unfold ${p} ${c}` },
    ],
  },
  action: {
    id: 'action',
    moodKey: 'kinetic',
    prefixes: [
      'Shadow', 'Crimson', 'Steel', 'Phantom', 'Thunder', 'Razor',
      'Blazing', 'Iron', 'Scarlet', 'Tempest', 'Viper', 'Cyber',
      'Cobalt', 'Fury', 'Rogue', 'Volt', 'Strike', 'Night',
    ],
    cores: [
      'Blade', 'Runner', 'Vanguard', 'Fist', 'Strider', 'Fang',
      'Slash', 'Breaker', 'Ronin', 'Dash', 'Reaper', 'Edge',
      'Valkyrie', 'Drifter', 'Claw', 'Hunter', 'Catalyst', 'Kestrel',
    ],
    suffixes: [
      'Rush', 'Zero', 'Force', 'Burst', 'Strike', 'Overdrive',
      'Pulse', 'Fury', 'Blitz', 'Ascent', 'Clash', 'Drive',
    ],
    subtitles: [
      'Blade of the Neon Rain', 'Steel and Velocity', 'Rise of the Iron Strider',
      'Zero Frames to Spare', 'Break the Skyline', 'Blood on the Rooftops',
      'Revenge of the Red Ronin', 'Overdrive Protocol', 'The Lightning Ascent',
      'Shatter the Spire', 'Shadows Over Sector Seven', 'Strike First, Never Fall',
    ],
    patterns: [
      { id: 'action-1', format: (p, c) => `${p} ${c}` },
      { id: 'action-2', format: (p, c, s) => `${p} ${c} ${s}` },
      { id: 'action-3', format: (p, c) => `${p}${c}` },
      { id: 'action-4', format: (p, c) => `Strike of the ${p} ${c}` },
      { id: 'action-5', format: (p, c, s) => `${p} ${s}: ${c}` },
    ],
  },
  strategy: {
    id: 'strategy',
    moodKey: 'tactical',
    prefixes: [
      'Iron', 'Imperial', 'Sovereign', 'Grand', 'Crown', 'Frontline',
      'Aegis', 'Bastion', 'Dominion', 'Hex', 'Banner', 'Vanguard',
      'Obsidian', 'Gilded', 'Northern', 'Valiant', 'Marshal', 'Tactical',
    ],
    cores: [
      'Empire', 'Command', 'Legion', 'Citadel', 'Frontier', 'Conquest',
      'Dynasty', 'Tactics', 'Armada', 'Council', 'Siege', 'Throne',
      'Campaign', 'Republic', 'Order', 'Hex', 'Dominion', 'Coalition',
    ],
    suffixes: [
      'Command', 'Doctrine', 'Line', 'Conflict', 'Treaty', 'Age',
      'Warfare', 'Banner', 'Realm', 'March', 'Crown', 'Pact',
    ],
    subtitles: [
      'The Art of Iron Diplomacy', 'Age of Shifting Borders', 'Crowns of the Northern Reach',
      'Doctrine of the Hex', 'Fall of the Gilded Senate', 'Siege of the Twin Rivers',
      'A Grand Campaign of Steel', 'Generals of the Ashen Coast', 'The Frontier Compact',
      'Empires Built on Sand', 'Tactics of the Crimson Banner', 'The Long Winter March',
    ],
    patterns: [
      { id: 'strat-1', format: (p, c) => `${p} ${c}` },
      { id: 'strat-2', format: (p, c, s) => `${p} ${c}: ${s}` },
      { id: 'strat-3', format: (p, c, s) => `${s} of the ${p} ${c}` },
      { id: 'strat-4', format: (p, c) => `Age of ${p} ${c}` },
      { id: 'strat-5', format: (p, c) => `Command: ${p} ${c}` },
    ],
  },
  arcade: {
    id: 'arcade',
    moodKey: 'neon',
    prefixes: [
      'Turbo', 'Neon', 'Hyper', 'Super', 'Mega', 'Pixel',
      'Laser', 'Astro', 'Nitro', 'Ultra', 'Retro', 'Synth',
      'Sonic', 'Disco', 'Cosmic', 'Flash', 'Volt', 'Star',
    ],
    cores: [
      'Drift', 'Blaster', 'Racer', 'Breaker', 'Dash', 'Striker',
      'Pinball', 'Blitz', 'Brawler', 'Wave', 'Panic', 'Bounce',
      'Runner', 'Arcade', 'Circuit', 'Jam', 'Comet', 'Fever',
    ],
    suffixes: [
      'DX', 'EX', 'Turbo', 'Max', '88', '99',
      'Rush', 'Mania', 'Plus', 'Ultra', 'Pop', 'Clash',
    ],
    subtitles: [
      'Insert Coin to Survive', 'Midnight Highway Championship', 'Maximum Combo Edition',
      'Laser Beats and High Scores', 'Full Throttle Neon Drift', 'Quarter-Munching Mayhem',
      'Turbo Starlight Grand Prix', 'Smash Every Brick in Sight', 'Endless Combo Frenzy',
      'Retro Wave Hyper League', 'One Credit Clear Challenge', 'Speed of Light Showdown',
    ],
    patterns: [
      { id: 'arcade-1', format: (p, c) => `${p} ${c}` },
      { id: 'arcade-2', format: (p, c, s) => `${p} ${c} ${s}` },
      { id: 'arcade-3', format: (p, c) => `${p} ${c}!` },
      { id: 'arcade-4', format: (p, c) => `${p}${c}` },
      { id: 'arcade-5', format: (p, c, s) => `Super ${p} ${c} ${s}` },
    ],
  },
  tabletop: {
    id: 'tabletop',
    moodKey: 'mythic',
    prefixes: [
      'Mirthful', 'Grim', 'Dagger', 'Lantern', 'Wyrm', 'Fabled',
      'Tome', 'Candle', 'Guild', 'Wandering', 'Wayfarer', 'Thorn',
      'Moonlit', 'Bramble', 'Runestone', 'Hearth', 'Bardic', 'Starlit',
    ],
    cores: [
      'Compendium', 'Grimoire', 'Expedition', 'Tavern', 'Dice', 'Guild',
      'Fables', 'Almanac', 'Delve', 'Quest', 'Coven', 'Chronicles',
      'Caravan', 'Keep', 'Fellowship', 'Bestiary', 'Atlas', 'Vanguard',
    ],
    suffixes: [
      'Tales', 'Campaign', 'Handbook', 'Ventures', 'Lore', 'Path',
      'Roll', 'Guild', 'Saga', 'Chapter', 'Realm', 'Edition',
    ],
    subtitles: [
      'A Tabletop Roleplaying Saga', 'Tales Around the Candlelight', 'The Wayfarer’s Field Guide',
      'Roll for Ruin and Glory', 'Stories of Dice and Steel', 'A Collaborative Hex Crawl',
      'Songs of the Guildhouse', 'Adventures Beyond the Map Edge', 'The Moonlit Campaign Setting',
      'Myths of the Sunken Road', 'Covenants, Blades, and Dice', 'Chronicles of the Wandering Party',
    ],
    patterns: [
      { id: 'tt-1', format: (p, c) => `${p} ${c}` },
      { id: 'tt-2', format: (p, c, s) => `${p} ${c}: ${s}` },
      { id: 'tt-3', format: (p, c) => `Tales of the ${p} ${c}` },
      { id: 'tt-4', format: (p, c, s) => `${c} of ${p} ${s}` },
      { id: 'tt-5', format: (p, c) => `The ${p} ${c} Handbook` },
    ],
  },
};

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

/** 将用户输入的自定义关键词规整为适合标题拼接的首字母大写格式 */
export function normalizeKeyword(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

export function classifyLengthTier(charLength: number): LengthTier {
  if (charLength <= 20) return 'compact';
  if (charLength <= 38) return 'balanced';
  return 'extended';
}

function pickSequelTag(mode: SequelMode): string {
  if (mode === 'roman') return pickRandom(ROMAN_SEQUELS);
  if (mode === 'numeric') return pickRandom(NUMERIC_SEQUELS);
  if (mode === 'edition') return pickRandom(EDITION_SEQUELS);
  return '';
}

function buildSubtitle(
  lexicon: GenreLexicon,
  mode: SubtitleMode,
  lockedSubtitle: string | null,
  keyword: string,
  embedKeywordInSubtitle: boolean
): string {
  if (lockedSubtitle) {
    return lockedSubtitle;
  }
  if (mode === 'off' && !embedKeywordInSubtitle) {
    return '';
  }
  const shouldInclude =
    embedKeywordInSubtitle || mode === 'always' || (mode === 'mixed' && randomInt(2) === 1);
  if (!shouldInclude) return '';

  if (embedKeywordInSubtitle && keyword) {
    const template = pickRandom(KEYWORD_SUBTITLE_TEMPLATES);
    return template(keyword);
  }
  return pickRandom(lexicon.subtitles);
}

function buildCandidate(
  genre: GameGenre,
  options: GenerateGameTitleOptions,
  index: number
): GeneratedGameTitle {
  const lexicon = GENRE_LEXICONS[genre];
  const kw = normalizeKeyword(options.keyword);

  const lockedPrefix = options.locks.prefix?.trim() || null;
  const lockedCore = options.locks.core?.trim() || null;
  const lockedSubtitle = options.locks.subtitle?.trim() || null;

  let keywordTarget: 'none' | 'prefix' | 'core' | 'subtitle' = 'none';
  if (kw) {
    if (options.keywordPlacement === 'prefix' && !lockedPrefix) {
      keywordTarget = 'prefix';
    } else if (options.keywordPlacement === 'core' && !lockedCore) {
      keywordTarget = 'core';
    } else if (options.keywordPlacement === 'subtitle' && !lockedSubtitle) {
      keywordTarget = 'subtitle';
    } else if (options.keywordPlacement === 'auto') {
      const available: ('prefix' | 'core' | 'subtitle')[] = [];
      if (!lockedPrefix) available.push('prefix');
      if (!lockedCore) available.push('core');
      if (!lockedSubtitle && options.subtitleMode !== 'off') available.push('subtitle');
      if (available.length > 0) {
        keywordTarget = pickRandom(available);
      }
    }
  }

  const prefixSlot = lockedPrefix
    ? lockedPrefix
    : keywordTarget === 'prefix'
      ? kw
      : pickRandom(lexicon.prefixes);

  let coreSlot = lockedCore
    ? lockedCore
    : keywordTarget === 'core'
      ? kw
      : pickRandom(lexicon.cores);

  // 避免未锁定时前缀与核心词完全重名
  if (!lockedCore && !lockedPrefix && coreSlot.toLowerCase() === prefixSlot.toLowerCase()) {
    const altCores = lexicon.cores.filter((c) => c.toLowerCase() !== prefixSlot.toLowerCase());
    if (altCores.length > 0) {
      coreSlot = pickRandom(altCores);
    }
  }

  const suffix = pickRandom(lexicon.suffixes);
  const pattern = pickRandom(lexicon.patterns);
  const baseMain = pattern.format(prefixSlot, coreSlot, suffix).replace(/\s+/g, ' ').trim();

  const sequelTag = pickSequelTag(options.sequelMode);
  const mainTitle = sequelTag ? `${baseMain} ${sequelTag}` : baseMain;

  const subtitleSlot = buildSubtitle(
    lexicon,
    options.subtitleMode,
    lockedSubtitle,
    kw,
    keywordTarget === 'subtitle'
  );

  // 若主标题本身已带冒号且同时有副标题，改用破折号避免双冒号冲突
  let fullTitle = mainTitle;
  if (subtitleSlot) {
    fullTitle = mainTitle.includes(':') ? `${mainTitle} — ${subtitleSlot}` : `${mainTitle}: ${subtitleSlot}`;
  }

  const charLength = fullTitle.length;
  return {
    id: `${genre}-${Date.now()}-${index}-${randomInt(1_000_000)}`,
    genre,
    moodKey: lexicon.moodKey,
    prefixSlot,
    coreSlot,
    subtitleSlot,
    sequelTag,
    mainTitle,
    fullTitle,
    charLength,
    lengthTier: classifyLengthTier(charLength),
  };
}

/** 生成 12–24 个去重候选游戏标题，基于 Web Crypto 无偏采样 */
export function generateGameTitleBatch(options: GenerateGameTitleOptions): GeneratedGameTitle[] {
  const safeCount = Math.min(24, Math.max(12, Math.round(options.count)));
  const results: GeneratedGameTitle[] = [];
  const seen = new Set<string>();

  const genreQueue: GameGenre[] =
    options.genre === 'all'
      ? [...shuffle(ALL_GAME_GENRES), ...shuffle(ALL_GAME_GENRES), ...shuffle(ALL_GAME_GENRES)]
      : Array.from({ length: safeCount * 3 }, () => options.genre as GameGenre);

  let attempts = 0;
  const maxAttempts = safeCount * 14;
  let queueIdx = 0;

  while (results.length < safeCount && attempts < maxAttempts) {
    attempts += 1;
    const targetGenre =
      options.genre === 'all'
        ? genreQueue[queueIdx % genreQueue.length]
        : (options.genre as GameGenre);
    queueIdx += 1;

    const candidate = buildCandidate(targetGenre, options, results.length);
    const dedupKey = candidate.fullTitle.toLowerCase();
    if (!seen.has(dedupKey)) {
      seen.add(dedupKey);
      results.push(candidate);
    }
  }

  return results;
}

/** 针对单张候选卡片重摇未锁定词槽 */
export function rerollSingleGameTitle(
  current: GeneratedGameTitle,
  options: GenerateGameTitleOptions
): GeneratedGameTitle {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const next = buildCandidate(current.genre, options, attempt);
    if (next.fullTitle.toLowerCase() !== current.fullTitle.toLowerCase()) {
      return next;
    }
  }
  return buildCandidate(current.genre, options, 99);
}
