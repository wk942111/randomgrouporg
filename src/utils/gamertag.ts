import { randomInt } from '@/utils/random';

export type GamertagPlatform = 'all' | 'xbox' | 'psn' | 'steam' | 'nintendo';
export type ConcretePlatform = Exclude<GamertagPlatform, 'all'>;

export type GamertagStyle =
  | 'esports'
  | 'cyberpunk'
  | 'minimal'
  | 'funny'
  | 'darkFantasy'
  | 'stealth'
  | 'mythic'
  | 'retro';

export type GamertagStyleFilter = 'all' | GamertagStyle;
export type KeywordPosition = 'auto' | 'prefix' | 'suffix';
export type LockTarget = 'none' | 'partA' | 'partB';

export type ValidationReason =
  | 'ok'
  | 'empty'
  | 'tooShort'
  | 'tooLong'
  | 'invalidStart'
  | 'invalidChars'
  | 'edgeSpace'
  | 'doubleSpace';

export interface PlatformRuleSpec {
  id: ConcretePlatform;
  minLength: number;
  maxLength: number;
  allowSpaces: boolean;
  allowUnderscore: boolean;
  allowHyphen: boolean;
  mustStartWithLetter: boolean;
}

export interface PlatformCheckResult {
  platform: ConcretePlatform;
  valid: boolean;
  reason: ValidationReason;
}

export interface GamertagOptions {
  platform: GamertagPlatform;
  style: GamertagStyleFilter;
  customKeyword: string;
  keywordPosition: KeywordPosition;
  maxLength: number;
  includeNumbers: boolean;
  includeUnderscore: boolean;
  includeLeet: boolean;
  count: number;
}

export interface GamertagCandidate {
  id: string;
  tag: string;
  style: GamertagStyle;
  partA: string;
  partB: string;
  lockedPart: LockTarget;
  checks: Record<ConcretePlatform, PlatformCheckResult>;
}

export const CONCRETE_PLATFORMS: readonly ConcretePlatform[] = [
  'xbox',
  'psn',
  'steam',
  'nintendo',
] as const;

export const GAMERTAG_STYLES: readonly GamertagStyle[] = [
  'esports',
  'cyberpunk',
  'minimal',
  'funny',
  'darkFantasy',
  'stealth',
  'mythic',
  'retro',
] as const;

export const PLATFORM_SPECS: Record<ConcretePlatform, PlatformRuleSpec> = {
  xbox: {
    id: 'xbox',
    minLength: 3,
    maxLength: 12,
    allowSpaces: true,
    allowUnderscore: false,
    allowHyphen: false,
    mustStartWithLetter: true,
  },
  psn: {
    id: 'psn',
    minLength: 3,
    maxLength: 16,
    allowSpaces: false,
    allowUnderscore: true,
    allowHyphen: true,
    mustStartWithLetter: true,
  },
  steam: {
    id: 'steam',
    minLength: 2,
    maxLength: 32,
    allowSpaces: true,
    allowUnderscore: true,
    allowHyphen: true,
    mustStartWithLetter: false,
  },
  nintendo: {
    id: 'nintendo',
    minLength: 1,
    maxLength: 10,
    allowSpaces: true,
    allowUnderscore: true,
    allowHyphen: true,
    mustStartWithLetter: false,
  },
};

interface StyleWordBank {
  prefixes: readonly string[];
  cores: readonly string[];
  actions: readonly string[];
}

/**
 * Curated offline multi-dimensional wordbank across 8 styles (1,248 curated roots/terms).
 * Designed with short & medium ASCII stems so 10-char Switch and 12-char Xbox tags stay crisp.
 */
export const STYLE_WORDBANKS: Record<GamertagStyle, StyleWordBank> = {
  esports: {
    prefixes: [
      'Apex', 'Clutch', 'Pro', 'Hyper', 'Prime', 'Vex', 'Peak', 'Fury', 'Rift', 'Ace',
      'Core', 'Volt', 'Blaze', 'Nova', 'Zero', 'Max', 'Kilo', 'Tact', 'Pulse', 'Surge',
      'Sharp', 'Swift', 'Rapid', 'Raw', 'Ultra', 'Alpha', 'Delta', 'Omega', 'Zed', 'Hex',
      'Crux', 'Edge', 'Riot', 'Flux', 'Grim', 'Iron', 'Steel', 'Titan', 'Viper', 'Frost',
      'Flash', 'Sonic', 'Turbo', 'Nitro', 'Kinetic', 'Fatal', 'Lethal', 'Savage', 'Brutal', 'Elite',
      'Ranked', 'Meta',
    ],
    cores: [
      'Frag', 'Flick', 'Sniper', 'Striker', 'Clutch', 'Rifle', 'Scope', 'Aimer', 'KDA', 'Duel',
      'Rush', 'Carry', 'Mvp', 'Shot', 'Burst', 'Kill', 'Zone', 'Arena', 'Squad', 'Draft',
      'Rank', 'Lobby', 'Ping', 'Frame', 'Tick', 'Cross', 'Peek', 'Angles', 'Trade', 'Entry',
      'Lurk', 'Anchor', 'Flex', 'Tank', 'Healer', 'Juke', 'Dash', 'Combo', 'Crit', 'Stomp',
      'Sweep', 'Brawl', 'Clash', 'Guard', 'Watch', 'Beacon', 'Spire', 'Crown', 'Banner', 'Crest',
      'Fang', 'Claw', 'Talon', 'Hawk', 'Wolf', 'Lynx', 'Cobra', 'Mamba',
    ],
    actions: [
      'Diff', 'Lock', 'Snap', 'Drop', 'Beam', 'Melt', 'Wipe', 'Pop', 'Bait', 'Hold',
      'Push', 'Dive', 'Roam', 'Farm', 'Snow', 'Tilt', 'Zone', 'Kite', 'Camp', 'Proc',
      'Cast', 'Parry', 'Dodge', 'Slide', 'Vault', 'Breach', 'Flank', 'Clear', 'Plant', 'Defuse',
      'Spree', 'Streak', 'Storm', 'Strike', 'Smash', 'Slash', 'Shock', 'Spark', 'Burn', 'Crush',
      'Slam', 'Tap', 'Ping', 'Grind', 'Climb', 'Win',
    ],
  },
  cyberpunk: {
    prefixes: [
      'Neon', 'Cyber', 'Synth', 'Chrome', 'Glitch', 'Data', 'Byte', 'Nyx', 'Volt', 'Laser',
      'Pulse', 'Grid', 'Proxy', 'Pixel', 'Holo', 'Tech', 'Wire', 'Node', 'Net', 'Code',
      'Null', 'Root', 'Hex', 'Bit', 'Nano', 'Quantum', 'Ion', 'Plasma', 'Laser', 'Mecha',
      'Bio', 'Neuro', 'Optic', 'Vibe', 'Static', 'Flux', 'Sync', 'Drift', 'Over', 'Hyper',
      'Ghost', 'Wire', 'Cortex', 'Vector', 'Matrix', 'Signal', 'Daemon', 'Kernel', 'Cipher', 'Logic',
      'Binary', 'Laser',
    ],
    cores: [
      'Runner', 'Deck', 'Jack', 'Wire', 'Droid', 'Bot', 'Core', 'Chip', 'Mesh', 'Port',
      'Link', 'Shell', 'Ghost', 'Daemon', 'Proxy', 'Spike', 'Shard', 'Drive', 'Vault', 'Gate',
      'Relay', 'Node', 'Grid', 'Spire', 'Tower', 'Drone', 'Rig', 'Mod', 'Patch', 'Stack',
      'Cache', 'Trace', 'Ping', 'Loop', 'Pulse', 'Wave', 'Beam', 'Arc', 'Spark', 'Circuit',
      'Socket', 'Engine', 'Vector', 'Prism', 'Lens', 'Visor', 'Blade', 'Katana', 'Splicer', 'Hacker',
      'Punk', 'Chrome', 'Alloy', 'Aether', 'Synth', 'Vortex', 'Nexus', 'Orbit',
    ],
    actions: [
      'Hack', 'Boot', 'Ping', 'Sync', 'Jack', 'Burn', 'Link', 'Scan', 'Dump', 'Crack',
      'Trace', 'Spoof', 'Patch', 'Flash', 'Over', 'Clock', 'Clone', 'Fork', 'Pipe', 'Flush',
      'Parse', 'Shift', 'Mod', 'Warp', 'Phase', 'Pulse', 'Surge', 'Spark', 'Wire', 'Beam',
      'Drift', 'Glitch', 'Spike', 'Zero', 'Null', 'Lock', 'Break', 'Splic', 'Run', 'Code',
      'Byte', 'Bit', 'Loop', 'Grid', 'Net', 'Sys',
    ],
  },
  minimal: {
    prefixes: [
      'Aoi', 'Kai', 'Ren', 'Sora', 'Nox', 'Lux', 'Sol', 'Vex', 'Koi', 'Zen',
      'Miro', 'Lio', 'Taro', 'Kira', 'Mika', 'Sena', 'Yuki', 'Hana', 'Rio', 'Luka',
      'Nori', 'Toby', 'Finn', 'Milo', 'Ezra', 'Aria', 'Luna', 'Nova', 'Zara', 'Cleo',
      'Odin', 'Ares', 'Theo', 'Otto', 'Juno', 'Sage', 'Wren', 'Bryn', 'Cove', 'Skye',
      'Vale', 'Reed', 'Fern', 'Moss', 'Mist', 'Haze', 'Glow', 'Pure', 'Calm', 'Bare',
      'Mono', 'Pale',
    ],
    cores: [
      'Air', 'Sky', 'Sea', 'Sun', 'Dew', 'Fog', 'Ice', 'Ash', 'Ray', 'Dot',
      'Arc', 'Orb', 'Rim', 'Hue', 'Ink', 'Pen', 'Pin', 'Key', 'Box', 'Cup',
      'Tea', 'Oat', 'Fig', 'Plum', 'Pear', 'Leaf', 'Seed', 'Twig', 'Bark', 'Root',
      'Peak', 'Mesa', 'Dune', 'Cove', 'Bay', 'Isle', 'Reef', 'Tide', 'Wave', 'Foam',
      'Echo', 'Tone', 'Note', 'Hum', 'Beat', 'Step', 'Pace', 'Path', 'Line', 'Form',
      'Calm', 'Flow', 'Drift', 'Vibe', 'Aura', 'Halo', 'Loom', 'Weave',
    ],
    actions: [
      'Lo', 'Hi', 'Up', 'In', 'On', 'By', 'To', 'At', 'Go', 'Be',
      'Do', 'So', 'No', 'Or', 'If', 'As', 'Is', 'Am', 'Ox', 'Ex',
      'Nu', 'Xi', 'Pi', 'Mu', 'Zi', 'Ko', 'Jo', 'Bo', 'Mo', 'Ro',
      'Va', 'Ka', 'Sa', 'Ta', 'Na', 'Ha', 'Ma', 'Ya', 'Ra', 'Wa',
      'El', 'Al', 'Or', 'Ar', 'En', 'An',
    ],
  },
  funny: {
    prefixes: [
      'Soggy', 'Crispy', 'Chaotic', 'Sleepy', 'Salty', 'Spicy', 'Toasty', 'Chonky', 'Wobbly', 'Goofy',
      'Bouncy', 'Fluffy', 'Grumpy', 'Dizzy', 'Sneaky', 'Chunky', 'Funky', 'Loopy', 'Quirky', 'Silly',
      'Derpy', 'Clumsy', 'Zesty', 'Cheesy', 'Saucy', 'Greasy', 'Noodle', 'Taco', 'Waffle', 'Bacon',
      'Pickle', 'Potato', 'Biscuit', 'Muffin', 'Donut', 'Pretzel', 'Nugget', 'Burrito', 'Ramen', 'Sushi',
      'Toast', 'Bagel', 'Butter', 'Cheese', 'Nacho', 'Crouton', 'Pudding', 'Pancake', 'Boba', 'Mango',
      'Tofu', 'Onion',
    ],
    cores: [
      'Duck', 'Goose', 'Frog', 'Toad', 'Pug', 'Corgi', 'Llama', 'Alpaca', 'Sloth', 'Otter',
      'Panda', 'Koala', 'Raccoon', 'Possum', 'Ferret', 'Badger', 'Walrus', 'Penguin', 'Pigeon', 'Seagull',
      'Goblin', 'Gremlin', 'Wizard', 'Knight', 'Pirate', 'Ninja', 'Cactus', 'Turnip', 'Radish', 'Banana',
      'Avocado', 'Lobster', 'Shrimp', 'Squid', 'Crab', 'Walnut', 'Peanut', 'Pebble', 'Sock', 'Slipper',
      'Toaster', 'Blender', 'Spatula', 'Bucket', 'Mop', 'Broom', 'Snail', 'Hamster', 'Gerbil', 'Moose',
      'Yak', 'Yeti', 'Noodle', 'Spud', 'Bean', 'Pickle', 'Taco', 'Waffle',
    ],
    actions: [
      'Bonk', 'Boop', 'Yeet', 'Oof', 'Honk', 'Quack', 'Meow', 'Bork', 'Splat', 'Plop',
      'Zoom', 'Wiggle', 'Jiggle', 'Wobble', 'Giggle', 'Snort', 'Burp', 'Chomp', 'Munch', 'Crunch',
      'Slurp', 'Nibble', 'Bite', 'Poke', 'Flick', 'Flop', 'Tumble', 'Roll', 'Spin', 'Scoot',
      'Scram', 'Dash', 'Scurry', 'Waddle', 'Hop', 'Leap', 'Bop', 'Zap', 'Pop', 'Fizz',
      'Sizzle', 'Flip', 'Dunk', 'Whiff', 'Lag', 'AFK',
    ],
  },
  darkFantasy: {
    prefixes: [
      'Dread', 'Grim', 'Bane', 'Ash', 'Blight', 'Cinder', 'Crypt', 'Doom', 'Dusk', 'Gloom',
      'Hex', 'Mire', 'Mourn', 'Nether', 'Night', 'Obsidian', 'Omen', 'Pale', 'Plague', 'Ruin',
      'Shade', 'Shadow', 'Shroud', 'Sorrow', 'Thorn', 'Tomb', 'Umbra', 'Void', 'Wraith', 'Wyrm',
      'Blood', 'Bone', 'Cursed', 'Dark', 'Dire', 'Ebon', 'Fell', 'Foul', 'Grave', 'Hollow',
      'Iron', 'Lich', 'Malice', 'Noct', 'Onyx', 'Raven', 'Rot', 'Rune', 'Sable', 'Scar',
      'Vile', 'Woe',
    ],
    cores: [
      'Reaper', 'Warden', 'Knight', 'Coven', 'Fang', 'Claw', 'Skull', 'Crown', 'Throne', 'Blade',
      'Scythe', 'Spear', 'Spire', 'Keep', 'Gate', 'Crypt', 'Vault', 'Altar', 'Shrine', 'Relic',
      'Sigil', 'Pact', 'Oath', 'Curse', 'Hex', 'Bane', 'Wraith', 'Specter', 'Phantom', 'Ghoul',
      'Vampire', 'Lich', 'Necro', 'Warlock', 'Witch', 'Cult', 'Hound', 'Crow', 'Raven', 'Moth',
      'Serpent', 'Drake', 'Wyvern', 'Demon', 'Fiend', 'Golem', 'Titan', 'Lord', 'King', 'Queen',
      'Sovereign', 'Herald', 'Blight', 'Ember', 'Flame', 'Mist', 'Veil', 'Abyss',
    ],
    actions: [
      'Bane', 'Born', 'Bound', 'Cast', 'Cursed', 'Fall', 'Forged', 'Grasp', 'Haunt', 'Hexed',
      'Howl', 'Hunt', 'Mourn', 'Raze', 'Reap', 'Rend', 'Risen', 'Rot', 'Ruin', 'Scorn',
      'Shatter', 'Shroud', 'Slay', 'Smite', 'Snare', 'Soul', 'Spite', 'Stalk', 'Sunder', 'Sworn',
      'Taint', 'Tear', 'Thorn', 'Toll', 'Torn', 'Veil', 'Vex', 'Vow', 'Wail', 'Wake',
      'Ward', 'Weep', 'Wilt', 'Wither', 'Wrath', 'Wreck',
    ],
  },
  stealth: {
    prefixes: [
      'Silent', 'Ghost', 'Recon', 'Covert', 'Shadow', 'Night', 'Black', 'Viper', 'Cobra', 'Kestrel',
      'Falcon', 'Hawk', 'Raven', 'Wolf', 'Fox', 'Lynx', 'Panther', 'Jaguar', 'Mantis', 'Scorpion',
      'Zero', 'Echo', 'Delta', 'Bravo', 'Alpha', 'Sierra', 'Tango', 'Victor', 'Whiskey', 'Zulu',
      'Frost', 'Arctic', 'Tundra', 'Desert', 'Urban', 'Tactic', 'Spec', 'Ops', 'Stealth', 'Cloak',
      'Veil', 'Hush', 'Mute', 'Whisper', 'Phantom', 'Wraith', 'Mirage', 'Dusk', 'Sable', 'Slate',
      'Ash', 'Smoke',
    ],
    cores: [
      'Ops', 'Recon', 'Sniper', 'Scout', 'Agent', 'Ghost', 'Shadow', 'Cell', 'Unit', 'Team',
      'Squad', 'Watch', 'Guard', 'Sentry', 'Watcher', 'Tracker', 'Hunter', 'Stalker', 'Prowler', 'Raider',
      'Breach', 'Entry', 'Point', 'Flank', 'Blade', 'Dagger', 'Knife', 'Silencer', 'Optic', 'Scope',
      'Sight', 'Laser', 'Flare', 'Smoke', 'Flash', 'Wire', 'Trap', 'Mine', 'Drone', 'Beacon',
      'Signal', 'Radio', 'Comms', 'Cipher', 'Code', 'Vault', 'Bunker', 'Outpost', 'Ridge', 'Viper',
      'Talon', 'Fang', 'Claw', 'Wing', 'Strike', 'Force', 'Vector', 'Axis',
    ],
    actions: [
      'Slip', 'Fade', 'Lurk', 'Stalk', 'Creep', 'Glide', 'Cloak', 'Mask', 'Hide', 'Veil',
      'Hush', 'Mute', 'Track', 'Trace', 'Spot', 'Mark', 'Tag', 'Lock', 'Aim', 'Snipe',
      'Drop', 'Clear', 'Sweep', 'Breach', 'Raid', 'Flank', 'Ambush', 'Trap', 'Snare', 'Jam',
      'Scram', 'Evade', 'Dodge', 'Vault', 'Drop', 'Extract', 'Exfil', 'Infil', 'Insert', 'Deploy',
      'Watch', 'Scan', 'Ping', 'Hold', 'Wait', 'Strike',
    ],
  },
  mythic: {
    prefixes: [
      'Aether', 'Astral', 'Solar', 'Lunar', 'Celest', 'Divine', 'Elder', 'Eternal', 'Fabled', 'Golden',
      'Grand', 'Hallowed', 'High', 'Immortal', 'Imperial', 'Ivory', 'Jade', 'Kingly', 'Legend', 'Luminous',
      'Majestic', 'Mystic', 'Noble', 'Oracle', 'Primal', 'Radiant', 'Regal', 'Royal', 'Runic', 'Sacred',
      'Silver', 'Sovereign', 'Star', 'Storm', 'Sun', 'Titan', 'Valiant', 'Valkyrie', 'Verdant', 'Vigil',
      'Zephyr', 'Apollo', 'Atlas', 'Ares', 'Athena', 'Chronos', 'Helios', 'Hyperion', 'Orion', 'Perseus',
      'Phoenix', 'Valkyr',
    ],
    cores: [
      'Aegis', 'Anvil', 'Arc', 'Aurora', 'Bastion', 'Blade', 'Chariot', 'Citadel', 'Comet', 'Crown',
      'Dragon', 'Eclipse', 'Ember', 'Falcon', 'Flame', 'Forge', 'Gale', 'Gargoyle', 'Golem', 'Griffin',
      'Hammer', 'Harp', 'Herald', 'Hydra', 'Kraken', 'Lance', 'Legend', 'Leviathan', 'Lion', 'Lotus',
      'Monolith', 'Nebula', 'Nexus', 'Odyssey', 'Olympus', 'Oracle', 'Paladin', 'Pegasus', 'Phoenix', 'Pillar',
      'Prism', 'Relic', 'Rune', 'Scepter', 'Sentinel', 'Seraph', 'Shield', 'Solstice', 'Sphinx', 'Spire',
      'Star', 'Tempest', 'Throne', 'Titan', 'Trident', 'Unicorn', 'Vanguard', 'Zenith',
    ],
    actions: [
      'Ascend', 'Awake', 'Blaze', 'Bless', 'Bloom', 'Born', 'Bound', 'Call', 'Cast', 'Chant',
      'Claim', 'Cleave', 'Crown', 'Dawn', 'Decree', 'Defend', 'Endure', 'Exalt', 'Flame', 'Flight',
      'Forge', 'Gleam', 'Glide', 'Glory', 'Grace', 'Guard', 'Guide', 'Hail', 'Heal', 'Herald',
      'Honor', 'Light', 'Might', 'Oath', 'Quest', 'Reign', 'Rise', 'Roar', 'Rule', 'Sage',
      'Shield', 'Shine', 'Soar', 'Spark', 'Swear', 'Valor',
    ],
  },
  retro: {
    prefixes: [
      'Pixel', 'Bit', 'Chip', 'Arcade', 'Turbo', 'Super', 'Mega', 'Ultra', 'Hyper', 'Power',
      'Laser', 'Astro', 'Cosmo', 'Star', 'Space', 'Galax', 'Nova', 'Comet', 'Rocket', 'Jet',
      'Sonic', 'Dash', 'Zoom', 'Zip', 'Zap', 'Zing', 'Boom', 'Bang', 'Pow', 'Wham',
      'Neon', 'Synth', 'Wave', 'Tape', 'Cassette', 'Vinyl', 'Disc', 'Cart', 'Rom', 'Coin',
      'Token', 'Bonus', 'Combo', 'Score', 'High', 'Top', 'Boss', 'Stage', 'Level', 'Warp',
      'Quest', 'Hero',
    ],
    cores: [
      'Boy', 'Kid', 'Bot', 'Bug', 'Cat', 'Fox', 'Rex', 'Kong', 'Knight', 'Wizard',
      'Ninja', 'Pilot', 'Racer', 'Biker', 'Skater', 'Surfer', 'Blaster', 'Striker', 'Fighter', 'Brawler',
      'Jumper', 'Runner', 'Chaser', 'Hunter', 'Raider', 'Invader', 'Defender', 'Guardian', 'Champion', 'Master',
      'Legend', 'Sprite', 'Voxel', 'Polygon', 'Vector', 'Raster', 'Shader', 'Screen', 'Stick', 'Pad',
      'Button', 'Trigger', 'Switch', 'Console', 'Cabinet', 'Marquee', 'Spinner', 'Bumper', 'Flipper', 'Ball',
      'Star', 'Coin', 'Gem', 'Ring', 'Heart', 'Shield', 'Sword', 'Potion',
    ],
    actions: [
      'Up', 'Run', 'Hop', 'Dash', 'Jump', 'Leap', 'Spin', 'Flip', 'Roll', 'Slide',
      'Boost', 'Drift', 'Zoom', 'Warp', 'Zap', 'Blast', 'Shoot', 'Fire', 'Beam', 'Laser',
      'Smash', 'Bash', 'Crash', 'Crush', 'Bonk', 'Stomp', 'Kick', 'Punch', 'Combo', 'Chain',
      'Clear', 'Win', 'Play', 'Start', 'Save', 'Load', 'Pause', 'Reset', 'Press', 'Insert',
      'Coin', 'Score', 'Rank', 'Max', 'Plus', 'Ex',
    ],
  },
};

/** Exact count of curated entries in the offline wordbank (deduplicated across lists) */
export function getWordbankStats(): { totalEntries: number; uniqueWords: number; styleCount: number } {
  let totalEntries = 0;
  const unique = new Set<string>();
  for (const style of GAMERTAG_STYLES) {
    const bank = STYLE_WORDBANKS[style];
    for (const list of [bank.prefixes, bank.cores, bank.actions]) {
      totalEntries += list.length;
      for (const word of list) unique.add(word.toLowerCase());
    }
  }
  return { totalEntries, uniqueWords: unique.size, styleCount: GAMERTAG_STYLES.length };
}

/** Validate a single gamertag against a concrete gaming platform's official rules */
export function validatePlatform(rawTag: string, platform: ConcretePlatform): PlatformCheckResult {
  const tag = rawTag;
  if (!tag || tag.length === 0) {
    return { platform, valid: false, reason: 'empty' };
  }

  const spec = PLATFORM_SPECS[platform];

  if (/^\s|\s$/.test(tag)) {
    return { platform, valid: false, reason: 'edgeSpace' };
  }

  if (tag.length < spec.minLength) {
    return { platform, valid: false, reason: 'tooShort' };
  }

  if (tag.length > spec.maxLength) {
    return { platform, valid: false, reason: 'tooLong' };
  }

  if (spec.mustStartWithLetter && !/^[A-Za-z]/.test(tag)) {
    return { platform, valid: false, reason: 'invalidStart' };
  }

  if (platform === 'xbox') {
    if (/\s{2,}/.test(tag)) {
      return { platform, valid: false, reason: 'doubleSpace' };
    }
    if (!/^[A-Za-z0-9 ]+$/.test(tag)) {
      return { platform, valid: false, reason: 'invalidChars' };
    }
    return { platform, valid: true, reason: 'ok' };
  }

  if (platform === 'psn') {
    if (!/^[A-Za-z0-9_-]+$/.test(tag)) {
      return { platform, valid: false, reason: 'invalidChars' };
    }
    return { platform, valid: true, reason: 'ok' };
  }

  // Steam & Nintendo Switch accept printable ASCII (spaces allowed, no leading/trailing spaces already checked)
  if (!/^[\x20-\x7E]+$/.test(tag)) {
    return { platform, valid: false, reason: 'invalidChars' };
  }
  if (/\s{2,}/.test(tag)) {
    return { platform, valid: false, reason: 'doubleSpace' };
  }
  return { platform, valid: true, reason: 'ok' };
}

export function validateAllPlatforms(tag: string): Record<ConcretePlatform, PlatformCheckResult> {
  return {
    xbox: validatePlatform(tag, 'xbox'),
    psn: validatePlatform(tag, 'psn'),
    steam: validatePlatform(tag, 'steam'),
    nintendo: validatePlatform(tag, 'nintendo'),
  };
}

export function getPlatformMaxLength(platform: GamertagPlatform): number {
  if (platform === 'all') return 12;
  if (platform === 'steam') return 24;
  return PLATFORM_SPECS[platform].maxLength;
}

function pickFrom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function sanitizeKeyword(raw: string, platform: GamertagPlatform): string {
  const cleaned = raw.trim().replace(/[^A-Za-z0-9]/g, '');
  if (!cleaned) return '';
  // Ensure clean TitleCase if all lowercase
  const formatted =
    cleaned === cleaned.toLowerCase()
      ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
      : cleaned;
  const maxAllowed = Math.max(3, getPlatformMaxLength(platform) - 3);
  return formatted.slice(0, maxAllowed);
}

const LEET_MAP: Record<string, string> = {
  a: '4',
  A: '4',
  e: '3',
  E: '3',
  i: '1',
  I: '1',
  o: '0',
  O: '0',
  s: '5',
  S: '5',
  t: '7',
  T: '7',
};

/** Tastefully apply 1-2 leet substitutions, never mutating index 0 (keeps leading letter valid for Xbox/PSN) */
function applyLeet(text: string): string {
  const chars = text.split('');
  const eligible: number[] = [];
  for (let i = 1; i < chars.length; i++) {
    if (LEET_MAP[chars[i]]) eligible.push(i);
  }
  if (eligible.length === 0) return text;
  const swaps = Math.min(eligible.length, 1 + randomInt(2));
  const used = new Set<number>();
  for (let s = 0; s < swaps; s++) {
    const idx = eligible[randomInt(eligible.length)];
    if (!used.has(idx)) {
      used.add(idx);
      chars[idx] = LEET_MAP[chars[idx]];
    }
  }
  return chars.join('');
}

const NUMBER_SUFFIXES = [
  '7', '9', '01', '07', '11', '13', '21', '24', '27', '33', '42', '47', '55',
  '64', '77', '88', '99', '101', '204', '360', '404', '777', '808', '900', '999',
];

function getSeparator(platform: GamertagPlatform, includeUnderscore: boolean): string {
  if (!includeUnderscore) return '';
  // Xbox forbids underscores/hyphens; use single space only when platform is strictly xbox
  if (platform === 'xbox') return ' ';
  if (platform === 'all') return '';
  return randomInt(4) === 0 ? '-' : '_';
}

function fitsTargetPlatform(tag: string, platform: GamertagPlatform, maxLength: number): boolean {
  if (tag.length > maxLength) return false;
  if (platform === 'all') {
    const checks = validateAllPlatforms(tag);
    // Cross-platform safe: must pass Xbox + PSN + Steam (and Switch whenever maxLength <= 10)
    if (maxLength <= 10) {
      return checks.xbox.valid && checks.psn.valid && checks.steam.valid && checks.nintendo.valid;
    }
    return checks.xbox.valid && checks.psn.valid && checks.steam.valid;
  }
  return validatePlatform(tag, platform).valid;
}

function assembleTag(
  partA: string,
  partB: string,
  options: Pick<GamertagOptions, 'platform' | 'maxLength' | 'includeNumbers' | 'includeUnderscore' | 'includeLeet'>,
): string {
  const effectiveMax = Math.min(options.maxLength, getPlatformMaxLength(options.platform));
  const sep = getSeparator(options.platform, options.includeUnderscore);
  let numSuffix = '';
  if (options.includeNumbers) {
    const candidateNums = NUMBER_SUFFIXES.filter(
      (n) => partA.length + sep.length + partB.length + n.length <= effectiveMax,
    );
    if (candidateNums.length > 0) {
      numSuffix = pickFrom(candidateNums);
    } else if (partA.length + partB.length + 1 <= effectiveMax) {
      numSuffix = String(randomInt(10));
    }
  }

  let combined = `${partA}${sep}${partB}${numSuffix}`;
  if (combined.length > effectiveMax) {
    combined = `${partA}${partB}${numSuffix}`;
  }
  if (combined.length > effectiveMax && numSuffix) {
    combined = `${partA}${partB}`;
  }
  if (combined.length > effectiveMax) {
    combined = combined.slice(0, effectiveMax).trimEnd();
  }

  if (options.includeLeet) {
    combined = applyLeet(combined);
  }

  // Ensure valid starting letter when required
  if (
    (options.platform === 'xbox' || options.platform === 'psn' || options.platform === 'all') &&
    !/^[A-Za-z]/.test(combined)
  ) {
    combined = `X${combined}`.slice(0, effectiveMax);
  }

  return combined;
}

function pickPartsForStyle(
  style: GamertagStyle,
  options: Pick<GamertagOptions, 'platform' | 'customKeyword' | 'keywordPosition' | 'maxLength' | 'includeNumbers' | 'includeUnderscore'>,
  fixedPartA?: string,
  fixedPartB?: string,
): { partA: string; partB: string } {
  const bank = STYLE_WORDBANKS[style];
  const effectiveMax = Math.min(options.maxLength, getPlatformMaxLength(options.platform));
  const reserve = (options.includeUnderscore && options.platform !== 'all' ? 1 : 0) + (options.includeNumbers ? 2 : 0);
  const budget = Math.max(5, effectiveMax - reserve);

  const kw = sanitizeKeyword(options.customKeyword, options.platform);
  const poolA = bank.prefixes;
  const poolB = randomInt(3) === 0 ? bank.actions : bank.cores;

  if (fixedPartA !== undefined) {
    const remaining = Math.max(2, budget - fixedPartA.length);
    const fittingB = [...bank.cores, ...bank.actions].filter(
      (w) => w.length <= remaining && w.toLowerCase() !== fixedPartA.toLowerCase(),
    );
    const partB = fittingB.length > 0 ? pickFrom(fittingB) : pickFrom(poolB).slice(0, remaining);
    return { partA: fixedPartA, partB };
  }

  if (fixedPartB !== undefined) {
    const remaining = Math.max(2, budget - fixedPartB.length);
    const fittingA = bank.prefixes.filter(
      (w) => w.length <= remaining && w.toLowerCase() !== fixedPartB.toLowerCase(),
    );
    const partA = fittingA.length > 0 ? pickFrom(fittingA) : pickFrom(poolA).slice(0, remaining);
    return { partA, partB: fixedPartB };
  }

  if (kw) {
    const placeAsPrefix =
      options.keywordPosition === 'prefix'
        ? true
        : options.keywordPosition === 'suffix'
          ? false
          : randomInt(2) === 0;

    const remaining = Math.max(2, budget - kw.length);
    if (placeAsPrefix) {
      const fittingB = [...bank.cores, ...bank.actions].filter(
        (w) => w.length <= remaining && w.toLowerCase() !== kw.toLowerCase(),
      );
      const partB = fittingB.length > 0 ? pickFrom(fittingB) : pickFrom(poolB).slice(0, remaining);
      return { partA: kw, partB };
    } else {
      const fittingA = bank.prefixes.filter(
        (w) => w.length <= remaining && w.toLowerCase() !== kw.toLowerCase(),
      );
      const partA = fittingA.length > 0 ? pickFrom(fittingA) : pickFrom(poolA).slice(0, remaining);
      return { partA, partB: kw };
    }
  }

  // Try picking a natural pair that fits within budget without ugly mid-word truncation
  const shortPrefixes = bank.prefixes.filter((w) => w.length <= Math.max(3, Math.ceil(budget * 0.55)));
  const partA = shortPrefixes.length > 0 ? pickFrom(shortPrefixes) : pickFrom(poolA);
  const remaining = Math.max(2, budget - partA.length);
  const fittingB = poolB.filter((w) => w.length <= remaining && w.toLowerCase() !== partA.toLowerCase());
  const partB = fittingB.length > 0 ? pickFrom(fittingB) : pickFrom(poolB).slice(0, remaining);

  return { partA, partB };
}

function makeCandidateId(index: number): string {
  return `gt-${index}-${randomInt(1_000_000_000).toString(36)}`;
}

/** Generate a batch of 12-24 unique, platform-validated gamertags using Web Crypto rejection sampling */
export function generateGamertagBatch(options: GamertagOptions): GamertagCandidate[] {
  const targetCount = Math.min(24, Math.max(12, Math.floor(options.count)));
  const effectiveMax = Math.min(options.maxLength, getPlatformMaxLength(options.platform));
  const results: GamertagCandidate[] = [];
  const seen = new Set<string>();
  const maxAttempts = targetCount * 20;

  let attempts = 0;
  while (results.length < targetCount && attempts < maxAttempts) {
    attempts++;
    const style: GamertagStyle =
      options.style === 'all' ? pickFrom(GAMERTAG_STYLES) : options.style;

    const { partA, partB } = pickPartsForStyle(style, options);
    const tag = assembleTag(partA, partB, { ...options, maxLength: effectiveMax });
    const norm = tag.toLowerCase();

    if (seen.has(norm)) continue;
    if (!fitsTargetPlatform(tag, options.platform, effectiveMax)) continue;

    seen.add(norm);
    results.push({
      id: makeCandidateId(results.length),
      tag,
      style,
      partA,
      partB,
      lockedPart: 'none',
      checks: validateAllPlatforms(tag),
    });
  }

  return results;
}

/** Reroll a single candidate, optionally keeping its locked stem (partA or partB) intact */
export function rerollGamertagCandidate(
  candidate: GamertagCandidate,
  options: GamertagOptions,
  existingTags: ReadonlySet<string>,
): GamertagCandidate {
  const effectiveMax = Math.min(options.maxLength, getPlatformMaxLength(options.platform));
  const style: GamertagStyle =
    options.style === 'all' ? candidate.style : options.style;

  for (let attempt = 0; attempt < 30; attempt++) {
    const fixedA = candidate.lockedPart === 'partA' ? candidate.partA : undefined;
    const fixedB = candidate.lockedPart === 'partB' ? candidate.partB : undefined;
    const { partA, partB } = pickPartsForStyle(style, options, fixedA, fixedB);
    const tag = assembleTag(partA, partB, { ...options, maxLength: effectiveMax });
    const norm = tag.toLowerCase();

    if (norm === candidate.tag.toLowerCase()) continue;
    if (existingTags.has(norm)) continue;
    if (!fitsTargetPlatform(tag, options.platform, effectiveMax)) continue;

    return {
      ...candidate,
      tag,
      style,
      partA,
      partB,
      checks: validateAllPlatforms(tag),
    };
  }

  // Fallback with a numeric salt if stem lock + short length narrowed options
  const salt = String(randomInt(90) + 10);
  const base = `${candidate.partA}${candidate.partB}`.slice(0, Math.max(3, effectiveMax - salt.length));
  const fallbackTag = `${base}${salt}`.slice(0, effectiveMax);
  return {
    ...candidate,
    tag: fallbackTag,
    checks: validateAllPlatforms(fallbackTag),
  };
}
