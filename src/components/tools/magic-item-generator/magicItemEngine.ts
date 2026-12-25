import { randomInt } from '@/utils/random';

export type RarityId = 'common' | 'uncommon' | 'rare' | 'veryRare' | 'legendary' | 'artifact';
export type RarityFilter = 'any' | RarityId;

export type SlotId = 'weapon' | 'armor' | 'ring' | 'staffWand' | 'potion' | 'wondrous';
export type SlotFilter = 'any' | SlotId;

export type ElementId =
  | 'fire'
  | 'frost'
  | 'lightning'
  | 'arcane'
  | 'shadow'
  | 'radiant'
  | 'nature';
export type ElementFilter = 'any' | ElementId;

export type LockableField = 'appearance' | 'enchantments' | 'quirk' | 'originLore' | 'curse';
export type FieldLocks = Record<LockableField, boolean>;

export interface GeneratedMagicItem {
  id: string;
  name: string;
  rarity: RarityId;
  slot: SlotId;
  element: ElementId;
  baseItem: string;
  appearance: string;
  powerBadge: string;
  passiveEffect: string;
  activeEffect: string;
  attunement: string;
  charges: string;
  quirk: string;
  curse: string | null;
  originLore: string;
}

export interface ForgeOptions {
  rarity: RarityFilter;
  slot: SlotFilter;
  element: ElementFilter;
  includeCurse: boolean;
}

export interface ExportLabels {
  rarityLabels: Record<RarityId, string>;
  slotLabels: Record<SlotId, string>;
  elementLabels: Record<ElementId, string>;
  appearance: string;
  passive: string;
  active: string;
  attunement: string;
  charges: string;
  quirk: string;
  curse: string;
  originLore: string;
  documentTitle: string;
}

export const ALL_RARITIES: readonly RarityId[] = [
  'common',
  'uncommon',
  'rare',
  'veryRare',
  'legendary',
  'artifact',
] as const;

export const ALL_SLOTS: readonly SlotId[] = [
  'weapon',
  'armor',
  'ring',
  'staffWand',
  'potion',
  'wondrous',
] as const;

export const ALL_ELEMENTS: readonly ElementId[] = [
  'fire',
  'frost',
  'lightning',
  'arcane',
  'shadow',
  'radiant',
  'nature',
] as const;

export const EMPTY_LOCKS: FieldLocks = {
  appearance: false,
  enchantments: false,
  quirk: false,
  originLore: false,
  curse: false,
};

/** 确定性首屏示例卡片，确保 SSR 与客户端水合零差异 */
export const DEFAULT_SAMPLE_ITEM: GeneratedMagicItem = {
  id: 'sample-emberveil-longsword',
  name: 'Emberveil Sunsteel Longsword',
  rarity: 'rare',
  slot: 'weapon',
  element: 'fire',
  baseItem: 'Longsword',
  appearance:
    'Forged from quenched sunsteel inlaid with copper filigree, its fuller glows with faint coal-orange runes whenever drawn in dim light.',
  powerBadge: '+2 · DC 15',
  passiveEffect:
    'Weapon attacks gain a +2 bonus to attack and damage rolls, add 1d6 fire damage on hit, and shed bright warm light in a 15-foot radius while unsheathed.',
  activeEffect:
    'As an action, spend 1 charge to sweep a 20-foot arc of cinders; creatures in the cone must make a DC 15 Dexterity save or take 3d6 fire damage (half on success).',
  attunement: 'Requires attunement by a martial or arcane wielder',
  charges: '5 charges · Regains 1d4+1 at dawn',
  quirk:
    'Crackles softly like a hearth fire whenever the bearer tells a deliberate lie, and leaves harmless warm soot marks on parchment.',
  curse: null,
  originLore:
    'Tempered in the collapsed volcanic foundry of Khaz-Velor to guard a border beacon, the blade vanished during a winter truce three centuries ago.',
};

interface TaggedEntry {
  text: string;
  slots?: readonly SlotId[];
  excludeSlots?: readonly SlotId[];
  elements?: readonly ElementId[];
  excludeElements?: readonly ElementId[];
  minTier?: number;
  maxTier?: number;
  tags?: readonly string[];
  conflictsWith?: readonly string[];
}

const RARITY_TIER_INDEX: Record<RarityId, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  veryRare: 3,
  legendary: 4,
  artifact: 5,
};

const ELEMENT_PREFIXES: Record<ElementId, readonly string[]> = {
  fire: [
    'Emberveil',
    'Cinderwake',
    'Ashforge',
    'Pyrebound',
    'Sunscorch',
    'Kindled',
    'Hearthflame',
    'Smoldering',
  ],
  frost: [
    'Rimebound',
    'Glacierheart',
    'Hoarfrost',
    'Winterglass',
    'Permafrost',
    'Snowdrift',
    'Frostbite',
    'Chillwind',
  ],
  lightning: [
    'Stormcall',
    'Voltspire',
    'Thundervein',
    'Tempest-Forged',
    'Sparkwoven',
    'Galebolt',
    'Fulminant',
    'Skycrack',
  ],
  arcane: [
    'Aetherwoven',
    'Runebound',
    'Starweaver',
    'Astral',
    'Spellwright',
    'Chrono-Etched',
    'Leyline',
    'Eldritch',
  ],
  shadow: [
    'Duskveil',
    'Nightwhisper',
    'Umbral',
    'Hollowshade',
    'Gloomspun',
    'Eclipse',
    'Veilwalker',
    'Onyx-Touched',
  ],
  radiant: [
    'Dawnbringer',
    'Solstice',
    'Halcyon',
    'Sunlit',
    'Sanctified',
    'Aureole',
    'Daybreak',
    'Luminous',
  ],
  nature: [
    'Briarheart',
    'Verdant',
    'Thornwoven',
    'Wildroot',
    'Mossbound',
    'Grovekeeper',
    'Amberbark',
    'Sylvan',
  ],
};

const RARITY_EPITHETS: Record<RarityId, readonly string[]> = {
  common: ['of the Apprentice', 'of Minor Spark', 'of the Wayfarer', 'of Quiet Craft'],
  uncommon: ['of the Vanguard', 'of Keen Focus', 'of the Outrider', 'of Steady Resolve'],
  rare: ['of the Archon', 'of Resounding Might', 'of the Riftwalker', 'of Broken Chains'],
  veryRare: ['of the Sovereign', 'of Cataclysmic Echo', 'of the High Citadel', 'of Astral Wrath'],
  legendary: ['of the First Dawn', 'of the Fallen Empire', 'of Eternal Dominion', 'of World-Sunder'],
  artifact: ['of the Undying Throne', 'of the Shattered Firmament', 'of Primordial Genesis', 'of the Final Seal'],
};

const BASE_ITEMS: Record<SlotId, readonly string[]> = {
  weapon: [
    'Longsword',
    'Warhammer',
    'Recurve Bow',
    'Glaive',
    'Twin Dagger',
    'Battleaxe',
    'Rapier',
    'Spear',
  ],
  armor: [
    'Breastplate',
    'Scale Hauberk',
    'Tower Shield',
    'Spellguard Cloak',
    'Vanguard Helm',
    'Runed Bracers',
    'Chain Shirt',
    'Ironwood Buckler',
  ],
  ring: [
    'Signet Ring',
    'Coiled Band',
    'Split-Gem Ring',
    'Filigree Circlet Ring',
    'Engraved Loop',
    'Twinned Ring',
  ],
  staffWand: [
    'Quarterstaff',
    'Focus Wand',
    'Channeling Rod',
    'Scepter',
    'Crooked Stave',
    'Prism Baton',
  ],
  potion: [
    'Elixir',
    'Draught',
    'Tonic',
    'Phial',
    'Distillate',
    'Alchemical Vial',
  ],
  wondrous: [
    'Wayfinder Lantern',
    'Astrolabe Compass',
    'Traveler Boots',
    'Warded Amulet',
    'Hourglass',
    'Brass Spyglass',
    'Carved Mask',
    'Satchel',
  ],
};

const MATERIALS_BY_SLOT: Record<SlotId, readonly string[]> = {
  weapon: [
    'folded meteoric steel with brass wire around the grip',
    'quenched sunsteel inlaid with copper geometric runes',
    'darkened mithral alloy etched with fine channeling grooves',
    'carved obsidian-edged bronze set into a dragonbone haft',
    'hammered cold-iron tempered with alchemical salt lines',
  ],
  armor: [
    'articulated silvered steel plates lined with crimson wool',
    'interlocking dragon-scale links riveted over oiled leather',
    'lacquered ironwood strips bound with gilded bronze clasps',
    'heavy woven spidersilk stitched with conductive platinum thread',
    'matte blackened mail stamped with tiny protective wards',
  ],
  ring: [
    'hand-beaten electrum holding a faceted uncut crystal',
    'braided rose-gold and dark iron strands with an inner inscription',
    'carved smoky quartz ringed by miniature silver claws',
    'seamless hammered platinum that stays cool against the skin',
    'patinated bronze cast in the shape of a coiled serpent',
  ],
  staffWand: [
    'lightning-split ash wood crowned by a suspended prism shard',
    'petrified cedar inlaid with spiralling mother-of-pearl channels',
    'hollow fluted brass capped with a rotating astrolabe cage',
    'polished bone wrapped in dyed leather and silver ferrules',
    'twisted glass-veined birch that hums softly when swung',
  ],
  potion: [
    'a thick hexagonal glass phial sealed with stamped beeswax',
    'a pear-shaped smoked bottle stoppered with cork and copper wire',
    'a faceted crystal ampoule swirling with suspended metallic motes',
    'a squat ceramic flask wrapped in braided hemp twine',
    'a slender tear-drop vial whose liquid shifts hue when tilted',
  ],
  wondrous: [
    'aged brass and bevelled glass joined by tiny interlocking gears',
    'supple cured wyvern-hide embossed with faded cartographer marks',
    'carved soapstone framed in silver filigree and silk tassels',
    'burnished cedar inlaid with tiny luminous enamel constellations',
    'beaten copper chased with overlapping wave and feather motifs',
  ],
};

const ELEMENT_VISUAL_AURAS: Record<ElementId, readonly string[]> = {
  fire: [
    'Faint coal-orange sparks drift across its surface whenever combat tension rises.',
    'Its etched seams radiate comforting hearth warmth and shimmer like heat haze.',
    'Thin curls of fragrant woodsmoke rise briefly whenever its magic activates.',
  ],
  frost: [
    'Delicate fern-like rime crystals bloom along the edges in humid air.',
    'A pale blue mist pools beneath it and chills nearby metal to the touch.',
    'Tiny translucent snowflakes spin silently inside its inlaid gems.',
  ],
  lightning: [
    'Hairline blue arcs snap harmlessly between its ridges during storms.',
    'Its surface carries a faint ozone tang and raises static on loose threads.',
    'Silver veins pulse with rapid staccato flashes whenever held aloft.',
  ],
  arcane: [
    'Geometric violet sigils orbit an inch above its frame in slow rotation.',
    'A soft chime resonates from within when spellwork is cast within 30 feet.',
    'Iridescent starlight reflects across the surface regardless of room lighting.',
  ],
  shadow: [
    'Nearby lantern light bends slightly inward, darkening its immediate silhouette.',
    'Wisps of ink-black vapor trail behind quick movements before dissolving.',
    'Its polished facets reflect a room a half-second slower than reality.',
  ],
  radiant: [
    'Warm golden motes gather around it like sunlit dust in a cathedral nave.',
    'Its edges glint cleanly even in pitch darkness without breaking stealth unless commanded.',
    'A clear harmonic hum rings softly whenever undead or fiends approach.',
  ],
  nature: [
    'Tiny silver-green moss tendrils creep along the trim and smell of fresh rain.',
    'Polished amber inlays trap miniature golden leaves that sway without wind.',
    'Bark-like grain patterns shift subtly with the passing of local seasons.',
  ],
};

interface RarityScaling {
  bonus: string;
  dc: number;
  dice: string;
  potionDice: string;
  charges: readonly string[];
  attunementPool: readonly string[];
}

const RARITY_SCALING: Record<RarityId, RarityScaling> = {
  common: {
    bonus: 'Utility',
    dc: 11,
    dice: '1d4',
    potionDice: '1d4+1',
    charges: ['Passive · No charges required', '1 charge · Regains at dawn', '2 charges · Regains 1 at dawn'],
    attunementPool: ['No attunement required', 'No attunement required (takes 10 minutes to bond)'],
  },
  uncommon: {
    bonus: '+1',
    dc: 13,
    dice: '1d6',
    potionDice: '2d4+2',
    charges: ['3 charges · Regains 1d3 at dawn', '3 charges · Regains all after a long rest', 'Passive · 1/day trigger'],
    attunementPool: [
      'No attunement required',
      'Requires attunement',
      'Requires attunement by a spellcaster or martial adept',
    ],
  },
  rare: {
    bonus: '+2',
    dc: 15,
    dice: '2d6',
    potionDice: '4d4+4',
    charges: ['5 charges · Regains 1d4+1 at dawn', '6 charges · Regains 1d4+2 at dusk', '3 charges · Regains all at dawn'],
    attunementPool: [
      'Requires attunement',
      'Requires attunement by a martial or arcane wielder',
      'Requires attunement during a quiet hour of focus',
    ],
  },
  veryRare: {
    bonus: '+2',
    dc: 17,
    dice: '4d6',
    potionDice: '6d4+6',
    charges: ['7 charges · Regains 1d6+1 at dawn', '8 charges · Regains 1d6+2 at midnight', '6 charges · Regains 1d4+2 at dawn'],
    attunementPool: [
      'Requires attunement',
      'Requires attunement by a creature of level 10+ or sworn oath',
      'Requires attunement (occupies 1 attunement slot)',
    ],
  },
  legendary: {
    bonus: '+3',
    dc: 18,
    dice: '6d6',
    potionDice: '8d4+8',
    charges: ['10 charges · Regains 1d8+2 at dawn', '9 charges · Regains 2d4+1 at dawn', '12 charges · Regains 2d6 at dawn'],
    attunementPool: [
      'Requires attunement by a hero of renown',
      'Requires attunement (must succeed a DC 15 willpower test on first bond)',
      'Requires attunement',
    ],
  },
  artifact: {
    bonus: '+3/+4',
    dc: 20,
    dice: '8d8',
    potionDice: '10d6+10',
    charges: ['15 charges · Regains 2d6+3 at dawn', 'Unlimited minor use · 3 mythic charges/day', '12 charges · Regains full power under a celestial alignment'],
    attunementPool: [
      'Requires mythic attunement (24-hour vigil or sworn pact)',
      'Requires attunement by a chosen champion (cannot be dismissed lightly)',
    ],
  },
};

const ELEMENT_DAMAGE_WORD: Record<ElementId, string> = {
  fire: 'fire',
  frost: 'cold',
  lightning: 'lightning',
  arcane: 'force',
  shadow: 'necrotic',
  radiant: 'radiant',
  nature: 'poison or slashing thorn',
};

const ELEMENT_RESIST_FLAVOR: Record<ElementId, string> = {
  fire: 'heat, smoke inhalation, and flame hazards',
  frost: 'sub-zero winds, ice footing, and frostbite',
  lightning: 'storm squalls, shock hazards, and metallic arcs',
  arcane: 'stray force blasts, scrying pings, and magical traps',
  shadow: 'blinding gloom, necrotic chill, and fear effects',
  radiant: 'blinding glare, life-draining auras, and undead dread',
  nature: 'entangling undergrowth, venoms, and harsh weather',
};

interface EnchantmentPair {
  passive: string;
  active: string;
  tags: readonly string[];
}

function buildEnchantmentPool(
  rarity: RarityId,
  slot: SlotId,
  element: ElementId,
): readonly EnchantmentPair[] {
  const s = RARITY_SCALING[rarity];
  const dmg = ELEMENT_DAMAGE_WORD[element];
  const resist = ELEMENT_RESIST_FLAVOR[element];
  const tier = RARITY_TIER_INDEX[rarity];

  if (slot === 'potion') {
    return [
      {
        passive: `Drinking this concoction grants immediate resistance to ${dmg} damage and immunity to minor ${resist} for ${tier >= 3 ? '1 hour' : '10 minutes'}.`,
        active: `Upon consumption, restore ${s.potionDice} hit points or unleash a 15-foot ${dmg} pulse forcing a DC ${s.dc} Constitution save (${s.dice} ${dmg} damage on failure).`,
        tags: ['consumable', 'ward', element],
      },
      {
        passive: `For ${tier >= 3 ? '1 hour' : '10 minutes'} after drinking, your weapon strikes or cantrips carry +${Math.max(1, Math.min(4, tier))} extra ${dmg} damage and shed dim elemental light.`,
        active: `Once during the duration, exhale or channel a concentrated burst dealing ${s.dice} ${dmg} damage in a 20-foot line (DC ${s.dc} Dexterity save for half).`,
        tags: ['consumable', 'offense', element],
      },
      {
        passive: `Infuses your reflexes with ${element} vitality: gain +${tier >= 3 ? 15 : 10} feet of movement speed and advantage on saves against ${resist} for ${tier >= 4 ? '1 hour' : '10 minutes'}.`,
        active: `As a bonus action while active, blink or surge 20 feet without provoking opportunity attacks, leaving behind a brief ${dmg} trail (DC ${s.dc} save or ${s.dice} damage).`,
        tags: ['consumable', 'mobility', element],
      },
    ];
  }

  if (slot === 'weapon') {
    const attackPrefix =
      tier === 0
        ? 'Counts as magical for overcoming resistances and ignites harmless elemental sparks on command'
        : `Grants a ${s.bonus} bonus to attack and damage rolls and adds ${tier >= 4 ? '2d6' : tier >= 2 ? '1d6' : '1d4'} ${dmg} damage on hit`;
    return [
      {
        passive: `${attackPrefix}, while keeping the wielder steady against ${resist}.`,
        active: `Spend 1 charge as an action to sweep a 20-foot cone of ${element} energy; targets must make a DC ${s.dc} Dexterity save or suffer ${s.dice} ${dmg} damage (half on success).`,
        tags: ['martial', 'cone', element],
      },
      {
        passive: `${attackPrefix}; critical hits mark the target with crackling ${element} residue until the end of your next turn.`,
        active: `Spend 1 charge on a hit to detonate the mark for an extra ${s.dice} ${dmg} damage and force a DC ${s.dc} Strength save or push the foe 10 feet.`,
        tags: ['martial', 'burst', element],
      },
      {
        passive: `${attackPrefix}, and returns to your hand at the end of your turn if thrown or disarmed within 30 feet.`,
        active: `Spend 2 charges to hurl a phantom projection up to 60 feet in a straight line, forcing a DC ${s.dc} Dexterity save against ${s.dice} ${dmg} damage.`,
        tags: ['martial', 'thrown', element],
      },
    ];
  }

  if (slot === 'armor') {
    const acText =
      tier === 0
        ? 'Never rusts, self-cleans after battle, and cushions mundane scrapes'
        : `Grants ${s.bonus} to Armor Class and dampens incoming ${dmg} hazards`;
    return [
      {
        passive: `${acText}; the wearer has advantage on environmental checks against ${resist}.`,
        active: `As a reaction when hit in melee, spend 1 charge to lash back with ${s.dice} ${dmg} damage (DC ${s.dc} Constitution save for half).`,
        tags: ['defense', 'retaliation', element],
      },
      {
        passive: `${acText}, and reduces falling or forced-movement impact by ${tier >= 3 ? '20' : '10'} feet while standing your ground.`,
        active: `Spend 1 charge as a bonus action to project a 10-foot ${element} bulwark for 1 minute, granting nearby allies +${tier >= 4 ? 2 : 1} AC against ranged attacks.`,
        tags: ['defense', 'aura', element],
      },
      {
        passive: `${acText} without imposing stealth penalties when its runes are dimmed.`,
        active: `Spend 2 charges when reduced below half health to gain temporary shielding equal to ${s.dice} + ${tier * 2} and shed a blinding flash (DC ${s.dc} save).`,
        tags: ['defense', 'ward', element],
      },
    ];
  }

  if (slot === 'ring') {
    return [
      {
        passive: `Tunes the wearer's instincts to ${element} currents: ${tier === 0 ? 'sense nearby elemental sources within 30 feet' : `gain ${s.bonus} to saving throws against ${dmg} effects and ${resist}`}.`,
        active: `Spend 1 charge as a reaction to deflect an incoming spell or projectile, reducing damage by ${s.dice} and redirecting a spark (DC ${s.dc}).`,
        tags: ['jewelry', 'reaction', element],
      },
      {
        passive: `Subtle ${element} resonance grants ${tier === 0 ? 'a quiet chime warning when traps lie within 10 feet' : `${s.bonus} to spell attack rolls or initiative checks`} while worn.`,
        active: `Spend 1 charge as a bonus action to step 25 feet through a brief ${element} shimmer, leaving an afterimage that forces a DC ${s.dc} save (${s.dice} ${dmg} damage if struck).`,
        tags: ['jewelry', 'blink', element],
      },
      {
        passive: `Allows silent telepathic nudges up to 30 feet and shields the wearer's hands from ${resist}.`,
        active: `Spend 2 charges to weave a 15-foot dome of ${element} calm for 1 minute; hostile creatures entering must pass a DC ${s.dc} Wisdom save or lose 10 feet of speed.`,
        tags: ['jewelry', 'control', element],
      },
    ];
  }

  if (slot === 'staffWand') {
    return [
      {
        passive: `Functions as an arcane focus; ${tier === 0 ? 'cantrips cast through it take on vivid cosmetic elemental trails' : `adds ${s.bonus} to spell attack rolls and increases elemental spell save DC by ${tier >= 4 ? 2 : 1}`}.`,
        active: `Spend 1 charge to fire an arcing bolt up to 90 feet dealing ${s.dice} ${dmg} damage on a failed DC ${s.dc} Dexterity save (half on success).`,
        tags: ['focus', 'blast', element],
      },
      {
        passive: `Stores ambient ${element} mana, letting the wielder cast one themed utility trick at will and resist ${resist}.`,
        active: `Spend 2 charges to conjure a 20-foot hazard zone of swirling ${element} energy for 1 minute; creatures starting there make a DC ${s.dc} save or take ${s.dice} ${dmg} damage.`,
        tags: ['focus', 'zone', element],
      },
      {
        passive: `Amplifies ritual speed by half and ${tier === 0 ? 'illuminates invisible ink within 15 feet' : `grants ${s.bonus} on concentration checks to maintain ${element}-aligned spells`}.`,
        active: `Spend 1–3 charges to empower your next spell with ${s.dice} extra ${dmg} damage and knock a single target prone on a failed DC ${s.dc} Strength save.`,
        tags: ['focus', 'empower', element],
      },
    ];
  }

  // wondrous
  return [
    {
      passive: `Acts as an exploration talisman attuned to ${element} pathways: ${tier === 0 ? 'always points toward the nearest safe shelter or water source' : `grants ${s.bonus} to Perception and Survival checks and steadies the party against ${resist}`}.`,
      active: `Spend 1 charge to project a 30-foot pulse of ${element} clarity for 10 minutes, revealing hidden doors, illusions, or ambushes (DC ${s.dc} resist for magical disguises).`,
      tags: ['wondrous', 'exploration', element],
    },
    {
      passive: `Wraps the bearer in a faint ${element} mantle, granting ${tier === 0 ? 'clean dry travel gear in any weather' : `advantage on initiative rolls and ${s.bonus} to one chosen ability check type per dawn`}.`,
      active: `Spend 1 charge to unleash a protective burst in a 15-foot radius, shielding allies for ${s.dice} temporary hit points and pushing enemies back on a failed DC ${s.dc} save.`,
      tags: ['wondrous', 'support', element],
    },
    {
      passive: `Remembers up to three spoken passwords or landmarks and hums softly whenever ${element} magic operates within 60 feet.`,
      active: `Spend 2 charges to summon an ephemeral ${element} construct for 10 minutes that aids tasks, scouts ahead, or detonates for ${s.dice} ${dmg} damage (DC ${s.dc}).`,
      tags: ['wondrous', 'summon', element],
    },
  ];
}

const QUIRK_POOL: readonly TaggedEntry[] = [
  {
    text: 'Hums a low lullaby whenever the party camps near running water, stopping instantly if danger approaches.',
    excludeSlots: ['potion'],
    tags: ['audio'],
  },
  {
    text: 'Leaves harmless glowing motes on the bearer’s fingertips for a minute after every activation.',
    tags: ['visual'],
  },
  {
    text: 'Refuses to stay completely still on a table, slowly pivoting until it points toward the nearest unexplored doorway.',
    excludeSlots: ['armor'],
    tags: ['compass'],
  },
  {
    text: 'Smells faintly of roasted chestnuts, rain-soaked pine, or sharp ozone depending on the bearer’s mood.',
    tags: ['scent'],
  },
  {
    text: 'Warmly vibrates like a purring cat when praised aloud, yet feels stubbornly heavy if insulted.',
    excludeSlots: ['potion'],
    tags: ['personality'],
  },
  {
    text: 'Causes nearby candle flames to lean politely toward the bearer during tense negotiations.',
    excludeElements: ['frost'],
    tags: ['flame'],
  },
  {
    text: 'Chills any drink held within arm’s reach to crisp cellar temperature within seconds.',
    excludeElements: ['fire'],
    tags: ['chill'],
  },
  {
    text: 'Etches a tiny tally mark in temporary frost or soot each time the bearer rolls a critical success.',
    excludeSlots: ['potion'],
    tags: ['tally'],
  },
  {
    text: 'Tastes unexpectedly like spiced honey and mountain air, lingering as a faint chime when the drinker speaks.',
    slots: ['potion'],
    tags: ['taste'],
  },
  {
    text: 'Swirls backward against gravity whenever swirled counterclockwise, forming miniature constellation shapes.',
    slots: ['potion'],
    tags: ['swirl'],
  },
  {
    text: 'Subtly polishes nearby coins and buckles in the same pack overnight, leaving them mirror-bright by dawn.',
    excludeSlots: ['potion'],
    tags: ['tidy'],
  },
  {
    text: 'Whispers a single archaic proverb in an unknown tongue whenever the bearer enters a ruin or library.',
    excludeSlots: ['potion'],
    tags: ['whisper'],
  },
];

const CURSE_POOL: readonly TaggedEntry[] = [
  {
    text: 'Jealous Bond: While attuned, the bearer feels reluctant to use mundane alternatives and suffers -1 on attacks or checks made with rival gear until the curse is lifted.',
    excludeSlots: ['potion'],
    tags: ['jealous'],
  },
  {
    text: 'Hungry Echo: Whenever the final charge is spent, the item drains one Hit Die or 1d6 stamina from the bearer to keep its core alight.',
    excludeSlots: ['potion'],
    tags: ['drain'],
  },
  {
    text: 'Beacon of Reckoning: Each time its active power triggers, a phantom flare marks the bearer for 10 minutes, giving nearby predators or rival collectors a faint trail to follow.',
    tags: ['beacon'],
  },
  {
    text: 'Elemental Backlash: Rolling a natural 1 while channeling this item deals 1d6 backlash damage of its element to the user and briefly singes or frosts their cloak.',
    tags: ['backlash'],
  },
  {
    text: 'Price of Hubris: The bearer must speak a bold boast before activating its strongest effect; refusing imposes disadvantage on the next social persuasion check.',
    excludeSlots: ['potion'],
    tags: ['hubris'],
  },
  {
    text: 'Lingering Aftertaste: For 24 hours after drinking, normal rations taste like ash and any healing received from non-magical bandages is halved.',
    slots: ['potion'],
    tags: ['aftertaste'],
  },
  {
    text: 'Restless Memory: On a long rest, the bearer dreams vividly of the creator’s final defeat; waking without a DC 13 Wisdom save delays morning spell preparation by 10 minutes.',
    excludeSlots: ['potion'],
    tags: ['dreams'],
  },
  {
    text: 'Tithe of Coin: Once per week, a single gold coin from the bearer’s pouch mysteriously melts into decorative filigree along the item’s trim.',
    excludeSlots: ['potion'],
    tags: ['tithe'],
  },
  {
    text: 'Unsettled Shadow: The bearer’s shadow lags a step behind in torchlight, making beasts uneasy and imposing disadvantage on animal-handling checks.',
    excludeElements: ['radiant'],
    tags: ['shadow-curse'],
  },
];

const ORIGIN_LORE_POOL: readonly TaggedEntry[] = [
  {
    text: 'Commissioned by the Guild of Brass Cartographers to chart the Shattered Strait, it was recovered from a sunken signal tower decades later.',
    tags: ['maritime'],
  },
  {
    text: 'Tempered in the collapsed volcanic foundry of Khaz-Velor for a border sentinel who vanished during a three-day eclipse.',
    excludeElements: ['frost'],
    tags: ['foundry'],
  },
  {
    text: 'Crafted by a reclusive glacier observatory whose scholars traded it to a caravan captain in exchange for dry firewood and star charts.',
    excludeElements: ['fire'],
    tags: ['glacier'],
  },
  {
    text: 'Won in a high-stakes dice wager beneath the Lantern Market of Oakhaven, passing through four rival adventuring companies without staying long.',
    tags: ['tavern'],
  },
  {
    text: 'Sealed inside a dry-stone cairn along an ancient pilgrim road with a faded copper tag reading: "Use wisely when the horizon darkens."',
    tags: ['pilgrim'],
  },
  {
    text: 'Distilled during a rare comet alignment by an apprentice who accidentally swapped two reagent ledgers—and produced a masterpiece no master could replicate.',
    slots: ['potion', 'wondrous'],
    tags: ['alchemy'],
  },
  {
    text: 'Forged as a diplomatic treaty gift between a highland citadel and a river principality, only to be hidden in a clockmaker’s cellar when war resumed.',
    excludeSlots: ['potion'],
    tags: ['treaty'],
  },
  {
    text: 'Salvaged from the Vault of Silent Bells after an earthquake cracked open a sealed reliquary older than the current kingdom’s coinage.',
    tags: ['vault'],
  },
  {
    text: 'Woven beneath the oldest ironwood canopy in the Whispering March to honor a ranger who brokered peace with restless elemental spirits.',
    elements: ['nature', 'radiant', 'arcane'],
    tags: ['forest'],
  },
  {
    text: 'Smuggled out of the Obsidian Spire inside a false-bottomed apothecary chest just hours before the tower vanished into astral mist.',
    tags: ['spire'],
  },
];

function pickFrom<T>(list: readonly T[], excludeValue?: T): T {
  if (list.length <= 1) return list[0];
  if (excludeValue !== undefined) {
    const filtered = list.filter((item) => item !== excludeValue);
    if (filtered.length > 0) {
      return filtered[randomInt(filtered.length)];
    }
  }
  return list[randomInt(list.length)];
}

function pickCompatibleEntry(
  pool: readonly TaggedEntry[],
  ctx: {
    slot: SlotId;
    element: ElementId;
    rarity: RarityId;
    activeTags: Set<string>;
    excludeText?: string;
  },
): TaggedEntry {
  const tier = RARITY_TIER_INDEX[ctx.rarity];
  const matches = pool.filter((entry) => {
    if (entry.slots && !entry.slots.includes(ctx.slot)) return false;
    if (entry.excludeSlots && entry.excludeSlots.includes(ctx.slot)) return false;
    if (entry.elements && !entry.elements.includes(ctx.element)) return false;
    if (entry.excludeElements && entry.excludeElements.includes(ctx.element)) return false;
    if (entry.minTier !== undefined && tier < entry.minTier) return false;
    if (entry.maxTier !== undefined && tier > entry.maxTier) return false;
    if (entry.conflictsWith && entry.conflictsWith.some((t) => ctx.activeTags.has(t))) return false;
    return true;
  });

  const candidates = matches.length > 0 ? matches : pool;
  const nonRepeating = ctx.excludeText
    ? candidates.filter((e) => e.text !== ctx.excludeText)
    : candidates;
  const finalPool = nonRepeating.length > 0 ? nonRepeating : candidates;
  const chosen = finalPool[randomInt(finalPool.length)];
  if (chosen.tags) {
    chosen.tags.forEach((tag) => ctx.activeTags.add(tag));
  }
  return chosen;
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function buildAppearance(slot: SlotId, element: ElementId, exclude?: string): string {
  for (let attempt = 0; attempt < 5; attempt++) {
    const mat = pickFrom(MATERIALS_BY_SLOT[slot]);
    const aura = pickFrom(ELEMENT_VISUAL_AURAS[element]);
    const sentence =
      slot === 'potion'
        ? `Stored in ${mat}. ${aura}`
        : `Crafted from ${mat}. ${aura}`;
    if (!exclude || sentence !== exclude) return sentence;
  }
  const mat = pickFrom(MATERIALS_BY_SLOT[slot]);
  const aura = pickFrom(ELEMENT_VISUAL_AURAS[element]);
  return slot === 'potion' ? `Stored in ${mat}. ${aura}` : `Crafted from ${mat}. ${aura}`;
}

function buildName(rarity: RarityId, slot: SlotId, element: ElementId, baseItem: string): string {
  const prefix = pickFrom(ELEMENT_PREFIXES[element]);
  const tier = RARITY_TIER_INDEX[rarity];
  if (tier >= 2) {
    const epithet = pickFrom(RARITY_EPITHETS[rarity]);
    return `${prefix} ${baseItem} ${epithet}`;
  }
  if (slot === 'potion') {
    return `${prefix} ${capitalize(element)} ${baseItem}`;
  }
  return `${prefix} ${baseItem}`;
}

function buildChargesAndAttunement(rarity: RarityId, slot: SlotId): {
  attunement: string;
  charges: string;
} {
  const scaling = RARITY_SCALING[rarity];
  if (slot === 'potion') {
    return {
      attunement: 'No attunement required (consumable)',
      charges: 'Single-use vial · 1 dose',
    };
  }
  return {
    attunement: pickFrom(scaling.attunementPool),
    charges: pickFrom(scaling.charges),
  };
}

function buildPowerBadge(rarity: RarityId, slot: SlotId): string {
  const scaling = RARITY_SCALING[rarity];
  if (slot === 'potion') {
    return `1 Dose · DC ${scaling.dc}`;
  }
  return `${scaling.bonus} · DC ${scaling.dc}`;
}

/** 根据筛选条件生成 1 件全新魔法物品设定卡（全链路 Web Crypto 抽样 + 互斥冲突过滤） */
export function forgeMagicItem(options: ForgeOptions, sequenceIndex = 0): GeneratedMagicItem {
  const rarity: RarityId =
    options.rarity === 'any' ? pickFrom(ALL_RARITIES) : options.rarity;
  const slot: SlotId = options.slot === 'any' ? pickFrom(ALL_SLOTS) : options.slot;
  const element: ElementId =
    options.element === 'any' ? pickFrom(ALL_ELEMENTS) : options.element;

  const baseItem = pickFrom(BASE_ITEMS[slot]);
  const name = buildName(rarity, slot, element, baseItem);
  const activeTags = new Set<string>([slot, element, rarity]);

  const appearance = buildAppearance(slot, element);
  const enchantPair = pickFrom(buildEnchantmentPool(rarity, slot, element));
  enchantPair.tags.forEach((t) => activeTags.add(t));

  const { attunement, charges } = buildChargesAndAttunement(rarity, slot);
  const quirk = pickCompatibleEntry(QUIRK_POOL, { slot, element, rarity, activeTags }).text;
  const curse = options.includeCurse
    ? pickCompatibleEntry(CURSE_POOL, { slot, element, rarity, activeTags }).text
    : null;
  const originLore = pickCompatibleEntry(ORIGIN_LORE_POOL, {
    slot,
    element,
    rarity,
    activeTags,
  }).text;

  return {
    id: `item-${Date.now()}-${sequenceIndex}-${randomInt(1_000_000)}`,
    name,
    rarity,
    slot,
    element,
    baseItem,
    appearance,
    powerBadge: buildPowerBadge(rarity, slot),
    passiveEffect: enchantPair.passive,
    activeEffect: enchantPair.active,
    attunement,
    charges,
    quirk,
    curse,
    originLore,
  };
}

/** 批量生成 1–8 件魔法物品，尽量避免同批次重名 */
export function forgeMagicItemBatch(options: ForgeOptions, count: number): GeneratedMagicItem[] {
  const clamped = Math.max(1, Math.min(8, Math.round(count)));
  const results: GeneratedMagicItem[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < clamped; i++) {
    let candidate = forgeMagicItem(options, i);
    for (let retry = 0; retry < 4 && usedNames.has(candidate.name); retry++) {
      candidate = forgeMagicItem(options, i * 10 + retry);
    }
    usedNames.add(candidate.name);
    results.push(candidate);
  }
  return results;
}

/** 仅重随单件魔法物品中未锁定的字段，保留全部已锁定词缀 */
export function rerollUnlockedFields(
  item: GeneratedMagicItem,
  locks: FieldLocks,
  includeCurse: boolean,
): GeneratedMagicItem {
  const activeTags = new Set<string>([item.slot, item.element, item.rarity]);

  const nextAppearance = locks.appearance
    ? item.appearance
    : buildAppearance(item.slot, item.element, item.appearance);

  let nextPassive = item.passiveEffect;
  let nextActive = item.activeEffect;
  let nextAttunement = item.attunement;
  let nextCharges = item.charges;

  if (!locks.enchantments) {
    const pool = buildEnchantmentPool(item.rarity, item.slot, item.element);
    const nonSame = pool.filter((p) => p.passive !== item.passiveEffect);
    const picked = pickFrom(nonSame.length > 0 ? nonSame : pool);
    nextPassive = picked.passive;
    nextActive = picked.active;
    picked.tags.forEach((t) => activeTags.add(t));
    const meta = buildChargesAndAttunement(item.rarity, item.slot);
    nextAttunement = meta.attunement;
    nextCharges = meta.charges;
  }

  const nextQuirk = locks.quirk
    ? item.quirk
    : pickCompatibleEntry(QUIRK_POOL, {
        slot: item.slot,
        element: item.element,
        rarity: item.rarity,
        activeTags,
        excludeText: item.quirk,
      }).text;

  let nextCurse: string | null = item.curse;
  if (!locks.curse) {
    if (includeCurse || item.curse !== null) {
      nextCurse = pickCompatibleEntry(CURSE_POOL, {
        slot: item.slot,
        element: item.element,
        rarity: item.rarity,
        activeTags,
        excludeText: item.curse ?? undefined,
      }).text;
    } else {
      nextCurse = null;
    }
  }

  const nextLore = locks.originLore
    ? item.originLore
    : pickCompatibleEntry(ORIGIN_LORE_POOL, {
        slot: item.slot,
        element: item.element,
        rarity: item.rarity,
        activeTags,
        excludeText: item.originLore,
      }).text;

  const allFourUnlocked =
    !locks.appearance && !locks.enchantments && !locks.quirk && !locks.originLore;
  const nextName = allFourUnlocked
    ? buildName(item.rarity, item.slot, item.element, item.baseItem)
    : item.name;

  return {
    ...item,
    name: nextName,
    appearance: nextAppearance,
    passiveEffect: nextPassive,
    activeEffect: nextActive,
    attunement: nextAttunement,
    charges: nextCharges,
    quirk: nextQuirk,
    curse: nextCurse,
    originLore: nextLore,
  };
}

/** 格式化为 Markdown 跑团笔记卡片 */
export function formatItemsAsMarkdown(
  items: readonly GeneratedMagicItem[],
  labels: ExportLabels,
): string {
  const sections = items.map((item, idx) => {
    const meta = [
      labels.rarityLabels[item.rarity],
      labels.slotLabels[item.slot],
      labels.elementLabels[item.element],
      item.powerBadge,
    ].join(' | ');
    const lines = [
      `## ${idx + 1}. ${item.name}`,
      `*${meta}*`,
      '',
      `- **${labels.appearance}:** ${item.appearance}`,
      `- **${labels.passive}:** ${item.passiveEffect}`,
      `- **${labels.active}:** ${item.activeEffect}`,
      `- **${labels.attunement}:** ${item.attunement}`,
      `- **${labels.charges}:** ${item.charges}`,
      `- **${labels.quirk}:** ${item.quirk}`,
    ];
    if (item.curse) {
      lines.push(`- **${labels.curse}:** ${item.curse}`);
    }
    lines.push(`- **${labels.originLore}:** ${item.originLore}`);
    return lines.join('\n');
  });

  return `# ${labels.documentTitle}\n\n${sections.join('\n\n---\n\n')}\n`;
}

/** 格式化为可打印纯文本道具卡 */
export function formatItemsAsPrintableTxt(
  items: readonly GeneratedMagicItem[],
  labels: ExportLabels,
): string {
  const divider = '============================================================';
  const cards = items.map((item, idx) => {
    const meta = [
      labels.rarityLabels[item.rarity],
      labels.slotLabels[item.slot],
      labels.elementLabels[item.element],
      item.powerBadge,
    ].join(' · ');
    const lines = [
      divider,
      `[${idx + 1}] ${item.name}`,
      meta,
      '------------------------------------------------------------',
      `${labels.appearance}: ${item.appearance}`,
      `${labels.passive}: ${item.passiveEffect}`,
      `${labels.active}: ${item.activeEffect}`,
      `${labels.attunement}: ${item.attunement}`,
      `${labels.charges}: ${item.charges}`,
      `${labels.quirk}: ${item.quirk}`,
    ];
    if (item.curse) {
      lines.push(`${labels.curse}: ${item.curse}`);
    }
    lines.push(`${labels.originLore}: ${item.originLore}`);
    lines.push(divider);
    return lines.join('\n');
  });

  return `${labels.documentTitle}\n\n${cards.join('\n\n')}\n`;
}
