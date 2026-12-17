import { randomInt, shuffle } from '@/utils/random';

export type OcGenre = 'fantasy' | 'scifi' | 'modern' | 'anime' | 'cyberpunk' | 'gothic';

export type ColorHarmonyMode = 'complementary' | 'analogous' | 'splitComplementary';

export type OcLockModule = 'identity' | 'palette' | 'appearance' | 'personality' | 'backstory';

export type OcLocks = Record<OcLockModule, boolean>;

export interface OcPalette {
  mode: ColorHarmonyMode;
  baseHue: number;
  hair: string;
  eyes: string;
  primaryOutfit: string;
  secondaryOutfit: string;
  accent: string;
}

export interface OcCharacter {
  id: string;
  createdAt: string;
  name: string;
  genre: OcGenre;
  epithetKey: string;
  genderKey: string;
  buildKey: string;
  ageBandKey: string;
  palette: OcPalette;
  hairStyleKey: string;
  eyeFeatureKey: string;
  silhouetteKey: string;
  accessoryKey: string;
  motifKey: string;
  traitPrimaryKey: string;
  traitContrastKey: string;
  quirkKey: string;
  motivationKey: string;
  backstoryKey: string;
  signatureSkillKey: string;
  relationshipKeys: [string, string, string];
}

export const OC_GENRES: readonly OcGenre[] = [
  'fantasy',
  'scifi',
  'modern',
  'anime',
  'cyberpunk',
  'gothic',
];

export const COLOR_HARMONY_MODES: readonly ColorHarmonyMode[] = [
  'complementary',
  'analogous',
  'splitComplementary',
];

export const EPITHET_KEYS = [
  'starbound',
  'clockwork',
  'velvet',
  'ashen',
  'neon',
  'hollow',
  'gilded',
  'wanderer',
  'frostborn',
  'eclipse',
] as const;

export const GENDER_KEYS = ['female', 'male', 'nonBinary', 'androgynous'] as const;

export const BUILD_KEYS = ['lithe', 'athletic', 'tallSlender', 'compact', 'broadShouldered', 'delicate'] as const;

export const AGE_BAND_KEYS = ['teen', 'youngAdult', 'adult', 'ageless'] as const;

export const HAIR_STYLE_KEYS = [
  'braidedLong',
  'wolfCut',
  'undercut',
  'twinTails',
  'wavyBob',
  'messyLayered',
  'slickedBack',
  'silverStreaked',
] as const;

export const EYE_FEATURE_KEYS = [
  'heterochromia',
  'sharpCat',
  'sleepyDroop',
  'starryIris',
  'cyberLens',
  'scarredBrow',
  'longLashes',
  'glowingRim',
] as const;

export const SILHOUETTE_KEYS = [
  'longCoat',
  'layeredCloak',
  'croppedJacket',
  'tailoredSuit',
  'asymmetricalTunic',
  'armoredVest',
  'oversizedHoodie',
  'corsetedMantle',
] as const;

export const ACCESSORY_KEYS = [
  'monocle',
  'chainedCompass',
  'holoVisor',
  'ribbonChoker',
  'signetRing',
  'fingerlessGloves',
  'antiqueLocket',
  'earCuffs',
] as const;

export const MOTIF_KEYS = [
  'crescentMoon',
  'origamiCrane',
  'circuitSpider',
  'thornRose',
  'hourglass',
  'koiScale',
  'featherQuill',
  'prismShard',
] as const;

export const TRAIT_PRIMARY_KEYS = [
  'stoic',
  'bubbly',
  'calculating',
  'chivalrous',
  'deadpan',
  'dreamy',
  'rebellious',
  'perfectionist',
] as const;

export const TRAIT_CONTRAST_KEYS = [
  'secretSoftie',
  'stageFright',
  'terribleCook',
  'hoardsTrinkets',
  'bluntlyHonest',
  'sleepsAnywhere',
  'overprotective',
  'hopelessRomantic',
] as const;

export const QUIRK_KEYS = [
  'tapsRhythm',
  'sketchesMargins',
  'collectsKeys',
  'talksToPlants',
  'countsSteps',
  'humsOffKey',
  'carriesSugar',
  'fixesCollars',
] as const;

export const MOTIVATION_KEYS = [
  'restoreName',
  'findMissingSibling',
  'mapUncharted',
  'breakCurse',
  'buildSanctuary',
  'outsmartRival',
] as const;

export const BACKSTORY_KEYS = [
  'exiledHeir',
  'archiveKeeper',
  'streetCourier',
  'disgracedProdigy',
  'lighthouseOrphan',
  'contractArtisan',
  'timeDrifter',
  'guildMediator',
] as const;

export const SKILL_KEYS = [
  'runeWeaving',
  'droneTinkering',
  'bladeDancing',
  'memoryAlchemy',
  'soundIllusion',
  'parkourStealth',
  'botanicalBrewing',
  'starCartography',
] as const;

export const RELATIONSHIP_KEYS = [
  'reluctantMentor',
  'childhoodRival',
  'quietConfidant',
  'indebtedAlly',
  'estrangedTwin',
  'chaoticSidekick',
  'secretSponsor',
  'swornProtector',
] as const;

const FIRST_NAMES_BY_GENRE: Record<OcGenre, readonly string[]> = {
  fantasy: ['Aeliana', 'Caelum', 'Lyra', 'Theron', 'Sylvi', 'Dorian', 'Elowen', 'Kael', 'Rowan', 'Seraphine'],
  scifi: ['Nova', 'Orion', 'Vexa', 'Cyrus', 'Juno', 'Kairo', 'Zara', 'Atlas', 'Talia', 'Soren'],
  modern: ['Mina', 'Leo', 'Hannah', 'Noah', 'Sora', 'Lucas', 'Clara', 'Julian', 'Maya', 'Theo'],
  anime: ['Haruka', 'Ren', 'Yuki', 'Kaito', 'Aoi', 'Riku', 'Hinata', 'Akira', 'Sakura', 'Shun'],
  cyberpunk: ['Nyx', 'Vex', 'Kira', 'Jax', 'Echo', 'Zero', 'Raze', 'Pixel', 'Chrome', 'Vesper'],
  gothic: ['Lilith', 'Corvus', 'Isolde', 'Lucian', 'Ophelia', 'Edgar', 'Carmilla', 'Raven', 'Lenore', 'Bram'],
};

const LAST_NAMES_BY_GENRE: Record<OcGenre, readonly string[]> = {
  fantasy: ['Valen', 'Ashford', 'Dawnweaver', 'Thorn', 'Blackwood', 'Silverwind', 'Crest', 'Hollow'],
  scifi: ['Vance', 'Solis', 'Kestrel', 'Mercer', 'Halcyon', 'Draco', 'Aether', 'Voss'],
  modern: ['Lin', 'Park', 'Moreau', 'Sato', 'Bennett', 'Costa', 'Keller', 'Vargas'],
  anime: ['Takahashi', 'Kurosawa', 'Aoyama', 'Fujimoto', 'Shimizu', 'Kazama', 'Hoshino', 'Mizuki'],
  cyberpunk: ['Kowalski', 'Vane', 'Nakamura', 'Rook', 'Sterling', 'Hex', 'Kade', 'Synthe'],
  gothic: ['Nightshade', 'Morrow', 'Crowley', 'Dusk', 'Bellamy', 'Graves', 'Vespera', 'Nocturne'],
};

interface GenrePaletteProfile {
  satMin: number;
  satMax: number;
  lightMin: number;
  lightMax: number;
  outfitSatDelta: number;
  outfitLightBase: number;
}

const GENRE_PALETTE_PROFILES: Record<OcGenre, GenrePaletteProfile> = {
  fantasy: { satMin: 48, satMax: 78, lightMin: 36, lightMax: 64, outfitSatDelta: -10, outfitLightBase: 34 },
  scifi: { satMin: 42, satMax: 76, lightMin: 42, lightMax: 68, outfitSatDelta: -18, outfitLightBase: 28 },
  modern: { satMin: 26, satMax: 58, lightMin: 34, lightMax: 62, outfitSatDelta: -14, outfitLightBase: 38 },
  anime: { satMin: 58, satMax: 86, lightMin: 48, lightMax: 74, outfitSatDelta: -8, outfitLightBase: 40 },
  cyberpunk: { satMin: 72, satMax: 95, lightMin: 44, lightMax: 66, outfitSatDelta: -36, outfitLightBase: 18 },
  gothic: { satMin: 24, satMax: 56, lightMin: 22, lightMax: 46, outfitSatDelta: -12, outfitLightBase: 16 },
};

function pickOne<T>(items: readonly T[]): T {
  return shuffle([...items])[0];
}

function pickDistinct<T>(items: readonly T[], count: number): T[] {
  return shuffle([...items]).slice(0, count);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function safeInt(min: number, max: number): number {
  if (min >= max) return min;
  return clamp(min + randomInt(max - min + 1), min, max);
}

function normalizeHue(hue: number): number {
  return ((Math.round(hue) % 360) + 360) % 360;
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = normalizeHue(h);
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (hue < 60) {
    rPrime = c;
    gPrime = x;
  } else if (hue < 120) {
    rPrime = x;
    gPrime = c;
  } else if (hue < 180) {
    gPrime = c;
    bPrime = x;
  } else if (hue < 240) {
    gPrime = x;
    bPrime = c;
  } else if (hue < 300) {
    rPrime = x;
    bPrime = c;
  } else {
    rPrime = c;
    bPrime = x;
  }

  const toHex = (channel: number) =>
    Math.round((channel + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${toHex(rPrime)}${toHex(gPrime)}${toHex(bPrime)}`;
}

export function getContrastTextColor(hex: string): '#111827' | '#FFFFFF' {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return '#111827';
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#111827' : '#FFFFFF';
}

export function generateHarmoniousPalette(
  genre: OcGenre,
  modeFilter: ColorHarmonyMode | 'any' = 'any',
): OcPalette {
  const mode: ColorHarmonyMode = modeFilter === 'any' ? pickOne(COLOR_HARMONY_MODES) : modeFilter;
  const profile = GENRE_PALETTE_PROFILES[genre];
  const baseHue = safeInt(0, 359);
  const baseSat = safeInt(profile.satMin, profile.satMax);
  const baseLight = safeInt(profile.lightMin, profile.lightMax);

  let eyeHue = baseHue;
  let primaryOutfitHue = baseHue;
  let secondaryOutfitHue = baseHue;
  let accentHue = baseHue;

  if (mode === 'complementary') {
    eyeHue = normalizeHue(baseHue + 180);
    primaryOutfitHue = normalizeHue(baseHue + 16);
    secondaryOutfitHue = normalizeHue(baseHue + 196);
    accentHue = normalizeHue(baseHue + 180);
  } else if (mode === 'analogous') {
    eyeHue = normalizeHue(baseHue + 32);
    primaryOutfitHue = normalizeHue(baseHue - 28);
    secondaryOutfitHue = normalizeHue(baseHue + 24);
    accentHue = normalizeHue(baseHue + 62);
  } else {
    eyeHue = normalizeHue(baseHue + 150);
    primaryOutfitHue = normalizeHue(baseHue + 210);
    secondaryOutfitHue = normalizeHue(baseHue + 18);
    accentHue = normalizeHue(baseHue + 150);
  }

  return {
    mode,
    baseHue,
    hair: hslToHex(baseHue, baseSat, baseLight),
    eyes: hslToHex(eyeHue, clamp(baseSat + 14, 42, 95), clamp(baseLight + 6, 36, 72)),
    primaryOutfit: hslToHex(
      primaryOutfitHue,
      clamp(baseSat + profile.outfitSatDelta, 14, 72),
      clamp(profile.outfitLightBase + safeInt(-4, 8), 14, 48),
    ),
    secondaryOutfit: hslToHex(
      secondaryOutfitHue,
      clamp(baseSat - 16, 12, 62),
      clamp(profile.outfitLightBase + 34 + safeInt(-4, 6), 54, 86),
    ),
    accent: hslToHex(accentHue, clamp(baseSat + 18, 56, 96), clamp(54 + safeInt(-6, 10), 46, 68)),
  };
}

function generateId(): string {
  const tokenA = safeInt(1000, 9999).toString(36);
  const tokenB = safeInt(10000, 99999).toString(36);
  return `oc-${tokenA}${tokenB}`;
}

export interface GenerateOcOptions {
  genreFilter: OcGenre | 'any';
  harmonyFilter: ColorHarmonyMode | 'any';
  previous?: OcCharacter | null;
  locks: OcLocks;
}

export function generateOcCharacter(options: GenerateOcOptions): OcCharacter {
  const { genreFilter, harmonyFilter, previous, locks } = options;

  const genre: OcGenre =
    locks.identity && previous
      ? previous.genre
      : genreFilter === 'any'
        ? pickOne(OC_GENRES)
        : genreFilter;

  const name =
    locks.identity && previous
      ? previous.name
      : `${pickOne(FIRST_NAMES_BY_GENRE[genre])} ${pickOne(LAST_NAMES_BY_GENRE[genre])}`;

  const epithetKey = locks.identity && previous ? previous.epithetKey : pickOne(EPITHET_KEYS);
  const genderKey = locks.identity && previous ? previous.genderKey : pickOne(GENDER_KEYS);
  const buildKey = locks.identity && previous ? previous.buildKey : pickOne(BUILD_KEYS);
  const ageBandKey = locks.identity && previous ? previous.ageBandKey : pickOne(AGE_BAND_KEYS);

  const palette =
    locks.palette && previous ? previous.palette : generateHarmoniousPalette(genre, harmonyFilter);

  const hairStyleKey = locks.appearance && previous ? previous.hairStyleKey : pickOne(HAIR_STYLE_KEYS);
  const eyeFeatureKey = locks.appearance && previous ? previous.eyeFeatureKey : pickOne(EYE_FEATURE_KEYS);
  const silhouetteKey = locks.appearance && previous ? previous.silhouetteKey : pickOne(SILHOUETTE_KEYS);
  const accessoryKey = locks.appearance && previous ? previous.accessoryKey : pickOne(ACCESSORY_KEYS);
  const motifKey = locks.appearance && previous ? previous.motifKey : pickOne(MOTIF_KEYS);

  const traitPrimaryKey =
    locks.personality && previous ? previous.traitPrimaryKey : pickOne(TRAIT_PRIMARY_KEYS);
  const traitContrastKey =
    locks.personality && previous ? previous.traitContrastKey : pickOne(TRAIT_CONTRAST_KEYS);
  const quirkKey = locks.personality && previous ? previous.quirkKey : pickOne(QUIRK_KEYS);
  const motivationKey =
    locks.personality && previous ? previous.motivationKey : pickOne(MOTIVATION_KEYS);

  const backstoryKey = locks.backstory && previous ? previous.backstoryKey : pickOne(BACKSTORY_KEYS);
  const signatureSkillKey =
    locks.backstory && previous ? previous.signatureSkillKey : pickOne(SKILL_KEYS);
  const relationshipKeys: [string, string, string] =
    locks.backstory && previous
      ? previous.relationshipKeys
      : (pickDistinct(RELATIONSHIP_KEYS, 3) as [string, string, string]);

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    name,
    genre,
    epithetKey,
    genderKey,
    buildKey,
    ageBandKey,
    palette,
    hairStyleKey,
    eyeFeatureKey,
    silhouetteKey,
    accessoryKey,
    motifKey,
    traitPrimaryKey,
    traitContrastKey,
    quirkKey,
    motivationKey,
    backstoryKey,
    signatureSkillKey,
    relationshipKeys,
  };
}

export const INITIAL_OC_CHARACTER: OcCharacter = {
  id: 'oc-default-preview',
  createdAt: '2026-01-01T00:00:00.000Z',
  name: 'Aeliana Dawnweaver',
  genre: 'fantasy',
  epithetKey: 'starbound',
  genderKey: 'female',
  buildKey: 'lithe',
  ageBandKey: 'youngAdult',
  palette: {
    mode: 'splitComplementary',
    baseHue: 224,
    hair: '#3E5FA8',
    eyes: '#D9A74A',
    primaryOutfit: '#2A334D',
    secondaryOutfit: '#D4DDF2',
    accent: '#E07A5F',
  },
  hairStyleKey: 'braidedLong',
  eyeFeatureKey: 'starryIris',
  silhouetteKey: 'layeredCloak',
  accessoryKey: 'chainedCompass',
  motifKey: 'crescentMoon',
  traitPrimaryKey: 'stoic',
  traitContrastKey: 'secretSoftie',
  quirkKey: 'sketchesMargins',
  motivationKey: 'mapUncharted',
  backstoryKey: 'archiveKeeper',
  signatureSkillKey: 'starCartography',
  relationshipKeys: ['reluctantMentor', 'quietConfidant', 'childhoodRival'],
};

export interface OcExportPayload {
  name: string;
  epithet: string;
  genre: string;
  gender: string;
  build: string;
  ageBand: string;
  harmonyMode: string;
  baseHue: number;
  palette: {
    hair: string;
    eyes: string;
    primaryOutfit: string;
    secondaryOutfit: string;
    accent: string;
  };
  hairStyle: string;
  eyeFeature: string;
  silhouette: string;
  accessory: string;
  motif: string;
  traitPrimary: string;
  traitContrast: string;
  quirk: string;
  motivation: string;
  backstory: string;
  signatureSkill: string;
  relationships: string[];
}

export interface OcMarkdownLabels {
  identitySection: string;
  paletteSection: string;
  appearanceSection: string;
  personalitySection: string;
  backstorySection: string;
  genre: string;
  gender: string;
  build: string;
  ageBand: string;
  harmony: string;
  hair: string;
  eyes: string;
  primaryOutfit: string;
  secondaryOutfit: string;
  accent: string;
  hairStyle: string;
  eyeFeature: string;
  silhouette: string;
  accessory: string;
  motif: string;
  traitPrimary: string;
  traitContrast: string;
  quirk: string;
  motivation: string;
  backstory: string;
  signatureSkill: string;
  relationships: string;
}

export function formatOcMarkdown(payload: OcExportPayload, labels: OcMarkdownLabels): string {
  return [
    `# ${payload.name} — ${payload.epithet}`,
    '',
    `## ${labels.identitySection}`,
    `- **${labels.genre}**: ${payload.genre}`,
    `- **${labels.gender}**: ${payload.gender}`,
    `- **${labels.build}**: ${payload.build}`,
    `- **${labels.ageBand}**: ${payload.ageBand}`,
    '',
    `## ${labels.paletteSection} (${payload.harmonyMode}, HSL ${payload.baseHue} deg)`,
    `- **${labels.hair}**: \`${payload.palette.hair}\``,
    `- **${labels.eyes}**: \`${payload.palette.eyes}\``,
    `- **${labels.primaryOutfit}**: \`${payload.palette.primaryOutfit}\``,
    `- **${labels.secondaryOutfit}**: \`${payload.palette.secondaryOutfit}\``,
    `- **${labels.accent}**: \`${payload.palette.accent}\``,
    '',
    `## ${labels.appearanceSection}`,
    `- **${labels.hairStyle}**: ${payload.hairStyle}`,
    `- **${labels.eyeFeature}**: ${payload.eyeFeature}`,
    `- **${labels.silhouette}**: ${payload.silhouette}`,
    `- **${labels.accessory}**: ${payload.accessory}`,
    `- **${labels.motif}**: ${payload.motif}`,
    '',
    `## ${labels.personalitySection}`,
    `- **${labels.traitPrimary}**: ${payload.traitPrimary}`,
    `- **${labels.traitContrast}**: ${payload.traitContrast}`,
    `- **${labels.quirk}**: ${payload.quirk}`,
    `- **${labels.motivation}**: ${payload.motivation}`,
    '',
    `## ${labels.backstorySection}`,
    `- **${labels.backstory}**: ${payload.backstory}`,
    `- **${labels.signatureSkill}**: ${payload.signatureSkill}`,
    `- **${labels.relationships}**: ${payload.relationships.join(', ')}`,
    '',
  ].join('\n');
}

export function formatOcJson(payload: OcExportPayload): string {
  return JSON.stringify(payload, null, 2);
}
