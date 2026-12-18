import { randomInt } from '@/utils/random';

export const DND_RACE_IDS = [
  'elf',
  'dwarf',
  'tiefling',
  'dragonborn',
  'halfOrc',
  'halfling',
  'gnome',
  'human',
  'drow',
] as const;

export type DndRaceId = (typeof DND_RACE_IDS)[number];
export type DndRaceOption = 'any' | DndRaceId;
export type DndGender = 'masculine' | 'feminine' | 'neutral';
export type DndNameStructure = 'given' | 'givenClan' | 'givenTitle';
export type DndSyllableLength = 'short' | 'medium' | 'long';

export type MeaningKey =
  | 'star'
  | 'stone'
  | 'flame'
  | 'shadow'
  | 'blade'
  | 'storm'
  | 'silver'
  | 'forest'
  | 'oath'
  | 'crown'
  | 'iron'
  | 'brook'
  | 'spark'
  | 'scale'
  | 'fang'
  | 'song';

export interface DndNameOptions {
  race: DndRaceOption;
  gender: DndGender;
  structure: DndNameStructure;
  length: DndSyllableLength;
  count: number;
}

export interface DndGeneratedName {
  id: string;
  fullName: string;
  givenName: string;
  secondPart?: string;
  race: DndRaceId;
  gender: DndGender;
  structure: DndNameStructure;
  syllableCount: number;
  pronunciation: string;
  meaningKeys: [MeaningKey, MeaningKey];
  phonemePattern: string;
}

interface WeightedPhoneme {
  text: string;
  weight: number;
  meaning?: MeaningKey;
}

interface MorphemeEntry {
  text: string;
  pron: string;
  meaning: MeaningKey;
  weight: number;
}

interface RacePhonology {
  stressMode: 'initial' | 'penultimate' | 'final';
  initialOnsets: readonly WeightedPhoneme[];
  nuclei: readonly WeightedPhoneme[];
  bridges: readonly WeightedPhoneme[];
  codas: Record<DndGender, readonly WeightedPhoneme[]>;
  defaultMeanings: readonly MeaningKey[];
  clanPrefixes: readonly MorphemeEntry[];
  clanSuffixes: readonly MorphemeEntry[];
  epithets: readonly {
    template: string;
    pron: string;
    meaning: MeaningKey;
    weight: number;
  }[];
  allowApostrophe?: boolean;
}

const VOWEL_RE = /[aeiouy]/i;

const FORBIDDEN_CLUSTERS = [
  'aaa',
  'eee',
  'iii',
  'ooo',
  'uuu',
  'yyy',
  'bbb',
  'ccc',
  'ddd',
  'fff',
  'ggg',
  'hhh',
  'jj',
  'kkk',
  'lll',
  'mmm',
  'nnn',
  'ppp',
  'qq',
  'rrr',
  'sss',
  'ttt',
  'vv',
  'ww',
  'xx',
  'dt',
  'td',
  'pb',
  'bp',
  'kg',
  'gk',
  'sz',
  'zs',
  'cx',
  'xc',
  'zx',
  'xz',
  'qf',
  'fq',
  "''",
];

function pickWeighted<T extends { weight: number }>(items: readonly T[]): T {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].weight;
  }
  let target = randomInt(total);
  for (let i = 0; i < items.length; i++) {
    target -= items[i].weight;
    if (target < 0) return items[i];
  }
  return items[items.length - 1];
}

function capitalizeFantasy(raw: string): string {
  if (!raw) return '';
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function isReadableWord(word: string, allowApostrophe: boolean): boolean {
  const lower = word.toLowerCase();
  if (lower.length < 3 || lower.length > 16) return false;
  if (!VOWEL_RE.test(lower)) return false;
  if (lower.startsWith("'") || lower.endsWith("'")) return false;
  const apostrophes = (lower.match(/'/g) || []).length;
  if (!allowApostrophe && apostrophes > 0) return false;
  if (apostrophes > 1) return false;

  for (let i = 0; i < FORBIDDEN_CLUSTERS.length; i++) {
    if (lower.includes(FORBIDDEN_CLUSTERS[i])) return false;
  }

  // Reject 4+ consecutive consonants (ignoring apostrophe) or 4+ consecutive vowels
  const cleaned = lower.replace(/'/g, '');
  if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(cleaned)) return false;
  if (/[aeiouy]{4,}/.test(cleaned)) return false;

  return true;
}

function classifyPattern(syllables: readonly string[]): string {
  return syllables
    .map((syl) => {
      const cleaned = syl.toLowerCase().replace(/'/g, '');
      let out = '';
      let lastType = '';
      for (let i = 0; i < cleaned.length; i++) {
        const type = VOWEL_RE.test(cleaned[i]) ? 'V' : 'C';
        if (type !== lastType || out.length < 3) {
          out += type;
          lastType = type;
        }
      }
      return out.slice(0, 3);
    })
    .join('·');
}

function formatPronunciation(
  syllables: readonly string[],
  stressMode: RacePhonology['stressMode']
): string {
  const count = syllables.length;
  const stressIdx =
    count <= 1
      ? 0
      : stressMode === 'initial'
        ? 0
        : stressMode === 'final'
          ? count - 1
          : Math.max(0, count - 2);

  return syllables
    .map((syl, idx) => {
      const clean = syl.replace(/'/g, '');
      return idx === stressIdx ? clean.toUpperCase() : clean.toLowerCase();
    })
    .join('-');
}

const RACE_PHONOLOGIES: Record<DndRaceId, RacePhonology> = {
  elf: {
    stressMode: 'penultimate',
    initialOnsets: [
      { text: '', weight: 16, meaning: 'star' },
      { text: 'l', weight: 12, meaning: 'song' },
      { text: 's', weight: 11, meaning: 'silver' },
      { text: 'th', weight: 10, meaning: 'forest' },
      { text: 'f', weight: 9, meaning: 'forest' },
      { text: 'v', weight: 8, meaning: 'star' },
      { text: 'c', weight: 8, meaning: 'silver' },
      { text: 'el', weight: 9, meaning: 'star' },
      { text: 'gal', weight: 7, meaning: 'crown' },
      { text: 'ar', weight: 8, meaning: 'oath' },
      { text: 'syl', weight: 7, meaning: 'forest' },
      { text: 'm', weight: 7, meaning: 'song' },
      { text: 'r', weight: 6, meaning: 'blade' },
      { text: 'n', weight: 6, meaning: 'silver' },
    ],
    nuclei: [
      { text: 'ae', weight: 16 },
      { text: 'a', weight: 15 },
      { text: 'e', weight: 14 },
      { text: 'i', weight: 14 },
      { text: 'ia', weight: 10 },
      { text: 'ei', weight: 9 },
      { text: 'o', weight: 8 },
      { text: 'au', weight: 6 },
    ],
    bridges: [
      { text: 'l', weight: 16 },
      { text: 'r', weight: 14 },
      { text: 'n', weight: 13 },
      { text: 'th', weight: 11 },
      { text: 'nd', weight: 10 },
      { text: 'v', weight: 9 },
      { text: 's', weight: 9 },
      { text: 'm', weight: 8 },
      { text: 'll', weight: 8 },
      { text: 'dr', weight: 6 },
      { text: 'ri', weight: 6 },
      { text: 'lth', weight: 5 },
    ],
    codas: {
      masculine: [
        { text: 'dor', weight: 12, meaning: 'oath' },
        { text: 'las', weight: 12, meaning: 'forest' },
        { text: 'ion', weight: 11, meaning: 'star' },
        { text: 'ar', weight: 10, meaning: 'blade' },
        { text: 'orn', weight: 9, meaning: 'forest' },
        { text: 'mir', weight: 9, meaning: 'silver' },
        { text: 'var', weight: 8, meaning: 'crown' },
        { text: 'dil', weight: 8, meaning: 'song' },
        { text: 'rin', weight: 8, meaning: 'silver' },
        { text: 'reth', weight: 7, meaning: 'star' },
      ],
      feminine: [
        { text: 'iel', weight: 14, meaning: 'star' },
        { text: 'wen', weight: 12, meaning: 'silver' },
        { text: 'ra', weight: 11, meaning: 'song' },
        { text: 'lith', weight: 11, meaning: 'star' },
        { text: 'na', weight: 10, meaning: 'forest' },
        { text: 'thia', weight: 9, meaning: 'forest' },
        { text: 'ria', weight: 9, meaning: 'song' },
        { text: 'lyn', weight: 8, meaning: 'brook' },
        { text: 'sae', weight: 7, meaning: 'silver' },
        { text: 'vara', weight: 7, meaning: 'crown' },
      ],
      neutral: [
        { text: 'el', weight: 13, meaning: 'star' },
        { text: 'is', weight: 12, meaning: 'silver' },
        { text: 'an', weight: 11, meaning: 'song' },
        { text: 'en', weight: 11, meaning: 'forest' },
        { text: 'eth', weight: 10, meaning: 'oath' },
        { text: 'al', weight: 9, meaning: 'star' },
        { text: 'ir', weight: 9, meaning: 'blade' },
        { text: 'or', weight: 8, meaning: 'crown' },
        { text: 'yn', weight: 8, meaning: 'brook' },
      ],
    },
    defaultMeanings: ['star', 'forest', 'silver', 'song'],
    clanPrefixes: [
      { text: 'Moon', pron: 'MOON', meaning: 'silver', weight: 12 },
      { text: 'Star', pron: 'STAR', meaning: 'star', weight: 12 },
      { text: 'Silver', pron: 'SIL-ver', meaning: 'silver', weight: 11 },
      { text: 'Dawn', pron: 'DAWN', meaning: 'star', weight: 10 },
      { text: 'Sylvan', pron: 'SYL-van', meaning: 'forest', weight: 10 },
      { text: 'Willow', pron: 'WIL-low', meaning: 'forest', weight: 9 },
      { text: 'Sun', pron: 'SUN', meaning: 'flame', weight: 9 },
      { text: 'Mist', pron: 'MIST', meaning: 'brook', weight: 8 },
      { text: 'Ael', pron: 'AEL', meaning: 'song', weight: 8 },
      { text: 'Gale', pron: 'GALE', meaning: 'storm', weight: 8 },
      { text: 'Frost', pron: 'FROST', meaning: 'silver', weight: 7 },
      { text: 'Briar', pron: 'BRI-ar', meaning: 'forest', weight: 7 },
    ],
    clanSuffixes: [
      { text: 'whisper', pron: 'whis-per', meaning: 'song', weight: 12 },
      { text: 'leaf', pron: 'leaf', meaning: 'forest', weight: 12 },
      { text: 'weaver', pron: 'wea-ver', meaning: 'star', weight: 11 },
      { text: 'breeze', pron: 'breeze', meaning: 'song', weight: 10 },
      { text: 'brook', pron: 'brook', meaning: 'brook', weight: 10 },
      { text: 'glade', pron: 'glade', meaning: 'forest', weight: 9 },
      { text: 'blade', pron: 'blade', meaning: 'blade', weight: 9 },
      { text: 'song', pron: 'song', meaning: 'song', weight: 9 },
      { text: 'spire', pron: 'spire', meaning: 'crown', weight: 8 },
      { text: 'veil', pron: 'veil', meaning: 'shadow', weight: 8 },
      { text: 'bow', pron: 'bow', meaning: 'blade', weight: 8 },
      { text: 'crest', pron: 'crest', meaning: 'crown', weight: 7 },
    ],
    epithets: [
      { template: 'the Starweaver', pron: 'the STAR-wea-ver', meaning: 'star', weight: 12 },
      { template: 'of the Silver Glade', pron: 'of the SIL-ver glade', meaning: 'forest', weight: 11 },
      { template: 'the Dawnblade', pron: 'the DAWN-blade', meaning: 'blade', weight: 10 },
      { template: 'the Moonwarden', pron: 'the MOON-war-den', meaning: 'silver', weight: 10 },
      { template: 'of the Whispering Canopy', pron: 'of the WHIS-per-ing CAN-o-py', meaning: 'song', weight: 9 },
      { template: 'the Oathkeeper', pron: 'the OATH-kee-per', meaning: 'oath', weight: 9 },
      { template: 'the Galewalker', pron: 'the GALE-wal-ker', meaning: 'storm', weight: 8 },
      { template: 'of the Astral Spire', pron: 'of the AS-tral spire', meaning: 'star', weight: 8 },
    ],
  },

  dwarf: {
    stressMode: 'initial',
    initialOnsets: [
      { text: 'th', weight: 14, meaning: 'stone' },
      { text: 'br', weight: 13, meaning: 'iron' },
      { text: 'dr', weight: 12, meaning: 'stone' },
      { text: 'gr', weight: 11, meaning: 'iron' },
      { text: 'kh', weight: 11, meaning: 'flame' },
      { text: 'b', weight: 10, meaning: 'stone' },
      { text: 'd', weight: 10, meaning: 'oath' },
      { text: 'k', weight: 10, meaning: 'iron' },
      { text: 'm', weight: 9, meaning: 'stone' },
      { text: 't', weight: 8, meaning: 'blade' },
      { text: 'kr', weight: 8, meaning: 'iron' },
      { text: 'h', weight: 7, meaning: 'oath' },
      { text: 'v', weight: 6, meaning: 'flame' },
      { text: 'sk', weight: 6, meaning: 'stone' },
    ],
    nuclei: [
      { text: 'o', weight: 18 },
      { text: 'a', weight: 16 },
      { text: 'u', weight: 15 },
      { text: 'i', weight: 10 },
      { text: 'e', weight: 9 },
      { text: 'au', weight: 8 },
      { text: 'oi', weight: 6 },
      { text: 'or', weight: 7 },
    ],
    bridges: [
      { text: 'r', weight: 15 },
      { text: 'rd', weight: 12 },
      { text: 'rk', weight: 11 },
      { text: 'gr', weight: 10 },
      { text: 'ld', weight: 10 },
      { text: 'nd', weight: 10 },
      { text: 'mb', weight: 9 },
      { text: 'dr', weight: 9 },
      { text: 'st', weight: 8 },
      { text: 'th', weight: 8 },
      { text: 'g', weight: 8 },
      { text: 'v', weight: 7 },
    ],
    codas: {
      masculine: [
        { text: 'in', weight: 14, meaning: 'stone' },
        { text: 'rim', weight: 12, meaning: 'iron' },
        { text: 'gar', weight: 12, meaning: 'blade' },
        { text: 'din', weight: 11, meaning: 'oath' },
        { text: 'drak', weight: 10, meaning: 'flame' },
        { text: 'rik', weight: 10, meaning: 'crown' },
        { text: 'orn', weight: 9, meaning: 'stone' },
        { text: 'mund', weight: 8, meaning: 'oath' },
        { text: 'rak', weight: 8, meaning: 'iron' },
        { text: 'bor', weight: 8, meaning: 'stone' },
      ],
      feminine: [
        { text: 'ra', weight: 14, meaning: 'flame' },
        { text: 'hild', weight: 13, meaning: 'blade' },
        { text: 'dis', weight: 12, meaning: 'oath' },
        { text: 'da', weight: 11, meaning: 'stone' },
        { text: 'wyn', weight: 10, meaning: 'silver' },
        { text: 'runa', weight: 10, meaning: 'oath' },
        { text: 'ga', weight: 9, meaning: 'iron' },
        { text: 'la', weight: 8, meaning: 'brook' },
        { text: 'trid', weight: 8, meaning: 'iron' },
        { text: 'va', weight: 7, meaning: 'flame' },
      ],
      neutral: [
        { text: 'or', weight: 13, meaning: 'stone' },
        { text: 'en', weight: 12, meaning: 'oath' },
        { text: 'ar', weight: 12, meaning: 'iron' },
        { text: 'um', weight: 10, meaning: 'stone' },
        { text: 'ak', weight: 10, meaning: 'blade' },
        { text: 'un', weight: 9, meaning: 'flame' },
        { text: 'ir', weight: 9, meaning: 'silver' },
        { text: 'ol', weight: 8, meaning: 'crown' },
      ],
    },
    defaultMeanings: ['stone', 'iron', 'oath', 'flame'],
    clanPrefixes: [
      { text: 'Iron', pron: 'I-ron', meaning: 'iron', weight: 14 },
      { text: 'Stone', pron: 'STONE', meaning: 'stone', weight: 13 },
      { text: 'Bronze', pron: 'BRONZE', meaning: 'iron', weight: 11 },
      { text: 'Deep', pron: 'DEEP', meaning: 'stone', weight: 11 },
      { text: 'Ember', pron: 'EM-ber', meaning: 'flame', weight: 10 },
      { text: 'Granite', pron: 'GRAN-ite', meaning: 'stone', weight: 10 },
      { text: 'Thunder', pron: 'THUN-der', meaning: 'storm', weight: 9 },
      { text: 'Frost', pron: 'FROST', meaning: 'silver', weight: 9 },
      { text: 'Oaken', pron: 'OAK-en', meaning: 'forest', weight: 8 },
      { text: 'Gold', pron: 'GOLD', meaning: 'crown', weight: 8 },
      { text: 'Anvil', pron: 'AN-vil', meaning: 'iron', weight: 8 },
      { text: 'Runic', pron: 'RU-nic', meaning: 'oath', weight: 7 },
    ],
    clanSuffixes: [
      { text: 'forge', pron: 'forge', meaning: 'flame', weight: 14 },
      { text: 'hammer', pron: 'ham-mer', meaning: 'iron', weight: 13 },
      { text: 'helm', pron: 'helm', meaning: 'crown', weight: 12 },
      { text: 'delver', pron: 'del-ver', meaning: 'stone', weight: 11 },
      { text: 'beard', pron: 'beard', meaning: 'oath', weight: 11 },
      { text: 'shield', pron: 'shield', meaning: 'oath', weight: 10 },
      { text: 'axe', pron: 'axe', meaning: 'blade', weight: 10 },
      { text: 'vein', pron: 'vein', meaning: 'stone', weight: 9 },
      { text: 'brow', pron: 'brow', meaning: 'crown', weight: 8 },
      { text: 'peak', pron: 'peak', meaning: 'stone', weight: 8 },
      { text: 'kiln', pron: 'kiln', meaning: 'flame', weight: 8 },
      { text: 'crag', pron: 'crag', meaning: 'stone', weight: 7 },
    ],
    epithets: [
      { template: 'the Ironbound', pron: 'the I-ron-bound', meaning: 'iron', weight: 12 },
      { template: 'of the Deep Forge', pron: 'of the DEEP forge', meaning: 'flame', weight: 11 },
      { template: 'the Stonebreaker', pron: 'the STONE-brea-ker', meaning: 'stone', weight: 11 },
      { template: 'the Oathhammer', pron: 'the OATH-ham-mer', meaning: 'oath', weight: 10 },
      { template: 'of the Granite Hall', pron: 'of the GRAN-ite hall', meaning: 'crown', weight: 9 },
      { template: 'the Runeshield', pron: 'the RUNE-shield', meaning: 'oath', weight: 9 },
      { template: 'the Emberbeard', pron: 'the EM-ber-beard', meaning: 'flame', weight: 8 },
      { template: 'the Cragwarden', pron: 'the CRAG-war-den', meaning: 'stone', weight: 8 },
    ],
  },

  tiefling: {
    stressMode: 'penultimate',
    initialOnsets: [
      { text: 'm', weight: 13, meaning: 'shadow' },
      { text: 'k', weight: 12, meaning: 'flame' },
      { text: 'z', weight: 12, meaning: 'shadow' },
      { text: 'v', weight: 11, meaning: 'oath' },
      { text: 'x', weight: 10, meaning: 'flame' },
      { text: 'r', weight: 10, meaning: 'blade' },
      { text: 'az', weight: 9, meaning: 'flame' },
      { text: 'mal', weight: 9, meaning: 'shadow' },
      { text: 'bel', weight: 8, meaning: 'crown' },
      { text: 'd', weight: 8, meaning: 'oath' },
      { text: 's', weight: 8, meaning: 'shadow' },
      { text: 'th', weight: 7, meaning: 'storm' },
      { text: 'n', weight: 7, meaning: 'shadow' },
      { text: 'c', weight: 6, meaning: 'crown' },
    ],
    nuclei: [
      { text: 'a', weight: 16 },
      { text: 'e', weight: 15 },
      { text: 'i', weight: 14 },
      { text: 'o', weight: 12 },
      { text: 'u', weight: 10 },
      { text: 'ai', weight: 8 },
      { text: 'ei', weight: 8 },
      { text: 'ae', weight: 7 },
    ],
    bridges: [
      { text: 'z', weight: 13 },
      { text: 'r', weight: 13 },
      { text: 'v', weight: 12 },
      { text: 'm', weight: 11 },
      { text: 'ph', weight: 10 },
      { text: 'st', weight: 10 },
      { text: 'th', weight: 9 },
      { text: 'k', weight: 9 },
      { text: 'l', weight: 9 },
      { text: 'x', weight: 8 },
      { text: 'nd', weight: 7 },
      { text: 'sh', weight: 7 },
    ],
    codas: {
      masculine: [
        { text: 'os', weight: 14, meaning: 'flame' },
        { text: 'us', weight: 13, meaning: 'crown' },
        { text: 'ion', weight: 12, meaning: 'star' },
        { text: 'ak', weight: 11, meaning: 'blade' },
        { text: 'iel', weight: 10, meaning: 'oath' },
        { text: 'or', weight: 10, meaning: 'flame' },
        { text: 'az', weight: 9, meaning: 'shadow' },
        { text: 'eth', weight: 8, meaning: 'oath' },
        { text: 'ar', weight: 8, meaning: 'storm' },
        { text: 'on', weight: 7, meaning: 'crown' },
      ],
      feminine: [
        { text: 'ia', weight: 14, meaning: 'flame' },
        { text: 'ra', weight: 13, meaning: 'crown' },
        { text: 'is', weight: 12, meaning: 'shadow' },
        { text: 'na', weight: 11, meaning: 'song' },
        { text: 'th', weight: 10, meaning: 'oath' },
        { text: 'lia', weight: 10, meaning: 'star' },
        { text: 'za', weight: 9, meaning: 'flame' },
        { text: 'ne', weight: 8, meaning: 'shadow' },
        { text: 'va', weight: 8, meaning: 'blade' },
        { text: 'ris', weight: 7, meaning: 'silver' },
      ],
      neutral: [
        { text: 'is', weight: 13, meaning: 'shadow' },
        { text: 'el', weight: 12, meaning: 'oath' },
        { text: 'ix', weight: 12, meaning: 'flame' },
        { text: 'en', weight: 10, meaning: 'star' },
        { text: 'ax', weight: 10, meaning: 'blade' },
        { text: 'or', weight: 9, meaning: 'crown' },
        { text: 'as', weight: 9, meaning: 'storm' },
        { text: 'yn', weight: 8, meaning: 'shadow' },
      ],
    },
    defaultMeanings: ['flame', 'shadow', 'oath', 'crown'],
    clanPrefixes: [
      { text: 'Ember', pron: 'EM-ber', meaning: 'flame', weight: 13 },
      { text: 'Vesper', pron: 'VES-per', meaning: 'shadow', weight: 12 },
      { text: 'Ashen', pron: 'ASH-en', meaning: 'flame', weight: 12 },
      { text: 'Brim', pron: 'BRIM', meaning: 'flame', weight: 11 },
      { text: 'Dusk', pron: 'DUSK', meaning: 'shadow', weight: 10 },
      { text: 'Crimson', pron: 'CRIM-son', meaning: 'flame', weight: 10 },
      { text: 'Cinder', pron: 'CIN-der', meaning: 'flame', weight: 9 },
      { text: 'Oath', pron: 'OATH', meaning: 'oath', weight: 9 },
      { text: 'Noct', pron: 'NOCT', meaning: 'shadow', weight: 8 },
      { text: 'Sable', pron: 'SA-ble', meaning: 'shadow', weight: 8 },
      { text: 'Pyre', pron: 'PYRE', meaning: 'flame', weight: 8 },
      { text: 'Velvet', pron: 'VEL-vet', meaning: 'crown', weight: 7 },
    ],
    clanSuffixes: [
      { text: 'creed', pron: 'creed', meaning: 'oath', weight: 13 },
      { text: 'thorn', pron: 'thorn', meaning: 'blade', weight: 12 },
      { text: 'grace', pron: 'grace', meaning: 'crown', weight: 11 },
      { text: 'veil', pron: 'veil', meaning: 'shadow', weight: 11 },
      { text: 'vow', pron: 'vow', meaning: 'oath', weight: 10 },
      { text: 'brand', pron: 'brand', meaning: 'flame', weight: 10 },
      { text: 'spark', pron: 'spark', meaning: 'spark', weight: 9 },
      { text: 'spire', pron: 'spire', meaning: 'crown', weight: 9 },
      { text: 'crown', pron: 'crown', meaning: 'crown', weight: 8 },
      { text: 'gleam', pron: 'gleam', meaning: 'star', weight: 8 },
      { text: 'chant', pron: 'chant', meaning: 'song', weight: 8 },
      { text: 'flame', pron: 'flame', meaning: 'flame', weight: 7 },
    ],
    epithets: [
      { template: 'the Ashen Vow', pron: 'the ASH-en vow', meaning: 'oath', weight: 12 },
      { template: 'of the Crimson Spire', pron: 'of the CRIM-son spire', meaning: 'flame', weight: 11 },
      { template: 'the Reverie', pron: 'the REV-er-ie', meaning: 'song', weight: 11 },
      { template: 'the Temperance', pron: 'the TEM-per-ance', meaning: 'oath', weight: 10 },
      { template: 'the Emberborne', pron: 'the EM-ber-borne', meaning: 'flame', weight: 10 },
      { template: 'the Duskweaver', pron: 'the DUSK-wea-ver', meaning: 'shadow', weight: 9 },
      { template: 'the Defiance', pron: 'the de-FI-ance', meaning: 'blade', weight: 9 },
      { template: 'of the Ninth Seal', pron: 'of the NINTH seal', meaning: 'crown', weight: 8 },
    ],
  },

  dragonborn: {
    stressMode: 'penultimate',
    allowApostrophe: true,
    initialOnsets: [
      { text: 'kr', weight: 13, meaning: 'scale' },
      { text: 'rh', weight: 12, meaning: 'flame' },
      { text: 'bh', weight: 11, meaning: 'storm' },
      { text: 'dr', weight: 12, meaning: 'scale' },
      { text: 'gh', weight: 10, meaning: 'flame' },
      { text: 'v', weight: 10, meaning: 'crown' },
      { text: 'z', weight: 10, meaning: 'storm' },
      { text: 'sh', weight: 9, meaning: 'scale' },
      { text: 't', weight: 9, meaning: 'oath' },
      { text: 'k', weight: 9, meaning: 'blade' },
      { text: 'ar', weight: 8, meaning: 'crown' },
      { text: 'bal', weight: 8, meaning: 'flame' },
      { text: 's', weight: 7, meaning: 'scale' },
      { text: 'th', weight: 7, meaning: 'storm' },
    ],
    nuclei: [
      { text: 'a', weight: 18 },
      { text: 'o', weight: 14 },
      { text: 'e', weight: 12 },
      { text: 'i', weight: 12 },
      { text: 'u', weight: 11 },
      { text: 'aa', weight: 8 },
      { text: 'ar', weight: 7 },
      { text: 'or', weight: 7 },
    ],
    bridges: [
      { text: 'r', weight: 14 },
      { text: 'sh', weight: 13 },
      { text: 'z', weight: 12 },
      { text: 'x', weight: 11 },
      { text: 'k', weight: 10 },
      { text: 'th', weight: 10 },
      { text: 'dr', weight: 9 },
      { text: 'v', weight: 9 },
      { text: 'n', weight: 8 },
      { text: 'kh', weight: 8 },
      { text: "'k", weight: 5 },
      { text: "'z", weight: 5 },
    ],
    codas: {
      masculine: [
        { text: 'ax', weight: 14, meaning: 'scale' },
        { text: 'ar', weight: 13, meaning: 'flame' },
        { text: 'esh', weight: 12, meaning: 'storm' },
        { text: 'orn', weight: 11, meaning: 'crown' },
        { text: 'ash', weight: 10, meaning: 'flame' },
        { text: 'ir', weight: 10, meaning: 'blade' },
        { text: 'ok', weight: 9, meaning: 'stone' },
        { text: 'aan', weight: 9, meaning: 'oath' },
        { text: 'ex', weight: 8, meaning: 'scale' },
        { text: 'ur', weight: 8, meaning: 'storm' },
      ],
      feminine: [
        { text: 'ra', weight: 14, meaning: 'flame' },
        { text: 'ira', weight: 13, meaning: 'scale' },
        { text: 'sha', weight: 12, meaning: 'storm' },
        { text: 'ava', weight: 11, meaning: 'crown' },
        { text: 'ess', weight: 10, meaning: 'silver' },
        { text: 'ith', weight: 10, meaning: 'oath' },
        { text: 'yna', weight: 9, meaning: 'star' },
        { text: 'ora', weight: 9, meaning: 'flame' },
        { text: 'za', weight: 8, meaning: 'blade' },
      ],
      neutral: [
        { text: 'ix', weight: 13, meaning: 'scale' },
        { text: 'as', weight: 12, meaning: 'flame' },
        { text: 'en', weight: 11, meaning: 'oath' },
        { text: 'or', weight: 11, meaning: 'crown' },
        { text: 'esh', weight: 10, meaning: 'storm' },
        { text: 'al', weight: 9, meaning: 'silver' },
        { text: 'ir', weight: 9, meaning: 'blade' },
        { text: 'ux', weight: 8, meaning: 'scale' },
      ],
    },
    defaultMeanings: ['scale', 'flame', 'storm', 'crown'],
    clanPrefixes: [
      { text: 'Cinder', pron: 'CIN-der', meaning: 'flame', weight: 13 },
      { text: 'Storm', pron: 'STORM', meaning: 'storm', weight: 13 },
      { text: 'Aurex', pron: 'AU-rex', meaning: 'crown', weight: 11 },
      { text: 'Keph', pron: 'KEPH', meaning: 'scale', weight: 11 },
      { text: 'Drako', pron: 'DRA-ko', meaning: 'scale', weight: 11 },
      { text: 'Frost', pron: 'FROST', meaning: 'silver', weight: 10 },
      { text: 'Verthis', pron: 'VER-this', meaning: 'oath', weight: 9 },
      { text: 'Flame', pron: 'FLAME', meaning: 'flame', weight: 9 },
      { text: 'Onyx', pron: 'O-nyx', meaning: 'shadow', weight: 9 },
      { text: 'Solar', pron: 'SO-lar', meaning: 'star', weight: 8 },
      { text: 'Vex', pron: 'VEX', meaning: 'blade', weight: 8 },
      { text: 'Gale', pron: 'GALE', meaning: 'storm', weight: 7 },
    ],
    clanSuffixes: [
      { text: 'scale', pron: 'scale', meaning: 'scale', weight: 14 },
      { text: 'claw', pron: 'claw', meaning: 'blade', weight: 13 },
      { text: 'crest', pron: 'crest', meaning: 'crown', weight: 12 },
      { text: 'breath', pron: 'breath', meaning: 'flame', weight: 11 },
      { text: 'wing', pron: 'wing', meaning: 'storm', weight: 11 },
      { text: 'fang', pron: 'fang', meaning: 'fang', weight: 10 },
      { text: 'spire', pron: 'spire', meaning: 'crown', weight: 9 },
      { text: 'talon', pron: 'ta-lon', meaning: 'blade', weight: 9 },
      { text: 'born', pron: 'born', meaning: 'oath', weight: 8 },
      { text: 'warden', pron: 'war-den', meaning: 'oath', weight: 8 },
      { text: 'maw', pron: 'maw', meaning: 'fang', weight: 7 },
      { text: 'flame', pron: 'flame', meaning: 'flame', weight: 7 },
    ],
    epithets: [
      { template: 'the Flamecrest', pron: 'the FLAME-crest', meaning: 'flame', weight: 12 },
      { template: 'of the Gilded Scale', pron: 'of the GIL-ded scale', meaning: 'scale', weight: 12 },
      { template: 'the Stormtalon', pron: 'the STORM-ta-lon', meaning: 'storm', weight: 11 },
      { template: 'the Oathdrake', pron: 'the OATH-drake', meaning: 'oath', weight: 10 },
      { template: 'the Cinderwing', pron: 'the CIN-der-wing', meaning: 'flame', weight: 9 },
      { template: 'of the Obsidian Peak', pron: 'of the ob-SID-i-an peak', meaning: 'stone', weight: 9 },
      { template: 'the Frostmaw', pron: 'the FROST-maw', meaning: 'silver', weight: 8 },
      { template: 'the Sunscale', pron: 'the SUN-scale', meaning: 'crown', weight: 8 },
    ],
  },

  halfOrc: {
    stressMode: 'initial',
    initialOnsets: [
      { text: 'gr', weight: 14, meaning: 'fang' },
      { text: 'kr', weight: 13, meaning: 'iron' },
      { text: 'g', weight: 12, meaning: 'fang' },
      { text: 'k', weight: 12, meaning: 'blade' },
      { text: 'th', weight: 11, meaning: 'storm' },
      { text: 'br', weight: 10, meaning: 'iron' },
      { text: 'd', weight: 10, meaning: 'stone' },
      { text: 'm', weight: 9, meaning: 'fang' },
      { text: 'sh', weight: 9, meaning: 'blade' },
      { text: 'z', weight: 8, meaning: 'storm' },
      { text: 'v', weight: 8, meaning: 'oath' },
      { text: 'r', weight: 8, meaning: 'flame' },
      { text: 'h', weight: 7, meaning: 'stone' },
      { text: 'dr', weight: 7, meaning: 'iron' },
    ],
    nuclei: [
      { text: 'a', weight: 18 },
      { text: 'u', weight: 17 },
      { text: 'o', weight: 16 },
      { text: 'e', weight: 10 },
      { text: 'i', weight: 8 },
      { text: 'au', weight: 7 },
      { text: 'ur', weight: 7 },
    ],
    bridges: [
      { text: 'g', weight: 14 },
      { text: 'k', weight: 14 },
      { text: 'r', weight: 13 },
      { text: 'sh', weight: 12 },
      { text: 'rg', weight: 11 },
      { text: 'nk', weight: 10 },
      { text: 'd', weight: 10 },
      { text: 'z', weight: 9 },
      { text: 'th', weight: 9 },
      { text: 'gr', weight: 8 },
      { text: 'm', weight: 8 },
      { text: 'v', weight: 7 },
    ],
    codas: {
      masculine: [
        { text: 'ok', weight: 14, meaning: 'fang' },
        { text: 'ash', weight: 13, meaning: 'flame' },
        { text: 'ug', weight: 12, meaning: 'stone' },
        { text: 'ak', weight: 12, meaning: 'blade' },
        { text: 'or', weight: 11, meaning: 'iron' },
        { text: 'g', weight: 10, meaning: 'fang' },
        { text: 'ur', weight: 10, meaning: 'storm' },
        { text: 'rok', weight: 9, meaning: 'stone' },
        { text: 'mar', weight: 8, meaning: 'oath' },
        { text: 'dak', weight: 8, meaning: 'blade' },
      ],
      feminine: [
        { text: 'ga', weight: 14, meaning: 'fang' },
        { text: 'ra', weight: 13, meaning: 'flame' },
        { text: 'sha', weight: 12, meaning: 'blade' },
        { text: 'na', weight: 11, meaning: 'oath' },
        { text: 'ka', weight: 11, meaning: 'iron' },
        { text: 'va', weight: 10, meaning: 'storm' },
        { text: 'da', weight: 9, meaning: 'stone' },
        { text: 'la', weight: 8, meaning: 'forest' },
        { text: 'ri', weight: 8, meaning: 'blade' },
      ],
      neutral: [
        { text: 'ar', weight: 13, meaning: 'blade' },
        { text: 'uk', weight: 12, meaning: 'fang' },
        { text: 'en', weight: 11, meaning: 'oath' },
        { text: 'az', weight: 11, meaning: 'storm' },
        { text: 'om', weight: 10, meaning: 'stone' },
        { text: 'ik', weight: 9, meaning: 'iron' },
        { text: 'esh', weight: 9, meaning: 'flame' },
        { text: 'or', weight: 8, meaning: 'fang' },
      ],
    },
    defaultMeanings: ['fang', 'iron', 'storm', 'blade'],
    clanPrefixes: [
      { text: 'Iron', pron: 'I-ron', meaning: 'iron', weight: 13 },
      { text: 'Tusk', pron: 'TUSK', meaning: 'fang', weight: 13 },
      { text: 'Ash', pron: 'ASH', meaning: 'flame', weight: 12 },
      { text: 'Storm', pron: 'STORM', meaning: 'storm', weight: 11 },
      { text: 'Crag', pron: 'CRAG', meaning: 'stone', weight: 11 },
      { text: 'Blood', pron: 'BLOOD', meaning: 'fang', weight: 10 },
      { text: 'Grim', pron: 'GRIM', meaning: 'shadow', weight: 10 },
      { text: 'Wolf', pron: 'WOLF', meaning: 'fang', weight: 9 },
      { text: 'Stone', pron: 'STONE', meaning: 'stone', weight: 9 },
      { text: 'Scar', pron: 'SCAR', meaning: 'blade', weight: 8 },
      { text: 'Red', pron: 'RED', meaning: 'flame', weight: 8 },
      { text: 'War', pron: 'WAR', meaning: 'blade', weight: 7 },
    ],
    clanSuffixes: [
      { text: 'cleaver', pron: 'clea-ver', meaning: 'blade', weight: 13 },
      { text: 'fang', pron: 'fang', meaning: 'fang', weight: 13 },
      { text: 'breaker', pron: 'brea-ker', meaning: 'iron', weight: 12 },
      { text: 'fist', pron: 'fist', meaning: 'stone', weight: 11 },
      { text: 'roar', pron: 'roar', meaning: 'storm', weight: 10 },
      { text: 'hide', pron: 'hide', meaning: 'iron', weight: 10 },
      { text: 'jaw', pron: 'jaw', meaning: 'fang', weight: 9 },
      { text: 'blade', pron: 'blade', meaning: 'blade', weight: 9 },
      { text: 'howl', pron: 'howl', meaning: 'storm', weight: 9 },
      { text: 'stride', pron: 'stride', meaning: 'oath', weight: 8 },
      { text: 'maw', pron: 'maw', meaning: 'fang', weight: 8 },
      { text: 'scar', pron: 'scar', meaning: 'blade', weight: 7 },
    ],
    epithets: [
      { template: 'the Tuskbreaker', pron: 'the TUSK-brea-ker', meaning: 'fang', weight: 12 },
      { template: 'the Ironjaw', pron: 'the I-ron-jaw', meaning: 'iron', weight: 12 },
      { template: 'of the Ashen Steppe', pron: 'of the ASH-en steppe', meaning: 'flame', weight: 11 },
      { template: 'the Stormcleaver', pron: 'the STORM-clea-ver', meaning: 'storm', weight: 10 },
      { template: 'the Unbroken', pron: 'the un-BRO-ken', meaning: 'oath', weight: 10 },
      { template: 'the Wolfscar', pron: 'the WOLF-scar', meaning: 'blade', weight: 9 },
      { template: 'the Cragfist', pron: 'the CRAG-fist', meaning: 'stone', weight: 8 },
      { template: 'the Redhowl', pron: 'the RED-howl', meaning: 'storm', weight: 8 },
    ],
  },

  halfling: {
    stressMode: 'initial',
    initialOnsets: [
      { text: 'm', weight: 13, meaning: 'brook' },
      { text: 'p', weight: 13, meaning: 'forest' },
      { text: 'b', weight: 12, meaning: 'brook' },
      { text: 'l', weight: 12, meaning: 'song' },
      { text: 'r', weight: 11, meaning: 'forest' },
      { text: 't', weight: 10, meaning: 'brook' },
      { text: 'f', weight: 10, meaning: 'forest' },
      { text: 'c', weight: 9, meaning: 'song' },
      { text: 'w', weight: 9, meaning: 'brook' },
      { text: 'n', weight: 8, meaning: 'song' },
      { text: 's', weight: 8, meaning: 'star' },
      { text: 'h', weight: 7, meaning: 'brook' },
      { text: 'd', weight: 7, meaning: 'oath' },
      { text: 'j', weight: 6, meaning: 'spark' },
    ],
    nuclei: [
      { text: 'i', weight: 16 },
      { text: 'o', weight: 16 },
      { text: 'a', weight: 15 },
      { text: 'e', weight: 14 },
      { text: 'u', weight: 9 },
      { text: 'ee', weight: 8 },
      { text: 'oo', weight: 7 },
    ],
    bridges: [
      { text: 'l', weight: 15 },
      { text: 'r', weight: 14 },
      { text: 'n', weight: 13 },
      { text: 'm', weight: 12 },
      { text: 'd', weight: 10 },
      { text: 'b', weight: 10 },
      { text: 'pp', weight: 9 },
      { text: 'll', weight: 9 },
      { text: 'rr', weight: 9 },
      { text: 't', weight: 8 },
      { text: 'nd', weight: 8 },
      { text: 'v', weight: 7 },
    ],
    codas: {
      masculine: [
        { text: 'o', weight: 14, meaning: 'brook' },
        { text: 'in', weight: 13, meaning: 'forest' },
        { text: 'by', weight: 12, meaning: 'brook' },
        { text: 'ic', weight: 11, meaning: 'spark' },
        { text: 'on', weight: 11, meaning: 'oath' },
        { text: 'an', weight: 10, meaning: 'song' },
        { text: 'er', weight: 9, meaning: 'forest' },
        { text: 'en', weight: 9, meaning: 'brook' },
        { text: 'as', weight: 8, meaning: 'star' },
      ],
      feminine: [
        { text: 'a', weight: 14, meaning: 'forest' },
        { text: 'ie', weight: 13, meaning: 'song' },
        { text: 'la', weight: 12, meaning: 'brook' },
        { text: 'na', weight: 11, meaning: 'star' },
        { text: 'ry', weight: 10, meaning: 'song' },
        { text: 'bel', weight: 10, meaning: 'brook' },
        { text: 'da', weight: 9, meaning: 'oath' },
        { text: 'ly', weight: 9, meaning: 'forest' },
        { text: 'ta', weight: 8, meaning: 'spark' },
      ],
      neutral: [
        { text: 'in', weight: 13, meaning: 'brook' },
        { text: 'ey', weight: 12, meaning: 'song' },
        { text: 'en', weight: 12, meaning: 'forest' },
        { text: 'el', weight: 10, meaning: 'star' },
        { text: 'is', weight: 10, meaning: 'brook' },
        { text: 'an', weight: 9, meaning: 'oath' },
        { text: 'ol', weight: 9, meaning: 'forest' },
        { text: 'ar', weight: 8, meaning: 'spark' },
      ],
    },
    defaultMeanings: ['brook', 'forest', 'song', 'oath'],
    clanPrefixes: [
      { text: 'Green', pron: 'GREEN', meaning: 'forest', weight: 14 },
      { text: 'Good', pron: 'GOOD', meaning: 'oath', weight: 13 },
      { text: 'Honey', pron: 'HON-ey', meaning: 'brook', weight: 12 },
      { text: 'Brush', pron: 'BRUSH', meaning: 'forest', weight: 11 },
      { text: 'Tea', pron: 'TEA', meaning: 'forest', weight: 11 },
      { text: 'Thistle', pron: 'THIS-tle', meaning: 'forest', weight: 10 },
      { text: 'Warm', pron: 'WARM', meaning: 'flame', weight: 10 },
      { text: 'Apple', pron: 'AP-ple', meaning: 'forest', weight: 9 },
      { text: 'Clover', pron: 'CLO-ver', meaning: 'forest', weight: 9 },
      { text: 'Meadow', pron: 'MEA-dow', meaning: 'brook', weight: 9 },
      { text: 'Copper', pron: 'COP-per', meaning: 'spark', weight: 8 },
      { text: 'Bramble', pron: 'BRAM-ble', meaning: 'forest', weight: 8 },
    ],
    clanSuffixes: [
      { text: 'brook', pron: 'brook', meaning: 'brook', weight: 14 },
      { text: 'hill', pron: 'hill', meaning: 'stone', weight: 13 },
      { text: 'barrel', pron: 'bar-rel', meaning: 'brook', weight: 12 },
      { text: 'leaf', pron: 'leaf', meaning: 'forest', weight: 12 },
      { text: 'gather', pron: 'ga-ther', meaning: 'oath', weight: 11 },
      { text: 'burrow', pron: 'bur-row', meaning: 'stone', weight: 10 },
      { text: 'foot', pron: 'foot', meaning: 'song', weight: 10 },
      { text: 'kettle', pron: 'ket-tle', meaning: 'flame', weight: 9 },
      { text: 'dale', pron: 'dale', meaning: 'brook', weight: 9 },
      { text: 'hearth', pron: 'hearth', meaning: 'flame', weight: 9 },
      { text: 'bottle', pron: 'bot-tle', meaning: 'brook', weight: 8 },
      { text: 'wick', pron: 'wick', meaning: 'spark', weight: 7 },
    ],
    epithets: [
      { template: 'of the Green Hollow', pron: 'of the GREEN hol-low', meaning: 'forest', weight: 12 },
      { template: 'the Fleetfoot', pron: 'the FLEET-foot', meaning: 'song', weight: 12 },
      { template: 'the Hearthfriend', pron: 'the HEARTH-friend', meaning: 'brook', weight: 11 },
      { template: 'of the Clover Vale', pron: 'of the CLO-ver vale', meaning: 'forest', weight: 10 },
      { template: 'the Lucky', pron: 'the LUCK-y', meaning: 'star', weight: 10 },
      { template: 'the Trailfinder', pron: 'the TRAIL-fin-der', meaning: 'brook', weight: 9 },
      { template: 'the Lanternbearer', pron: 'the LAN-tern-bea-rer', meaning: 'spark', weight: 9 },
      { template: 'the Nimble', pron: 'the NIM-ble', meaning: 'song', weight: 8 },
    ],
  },

  gnome: {
    stressMode: 'initial',
    initialOnsets: [
      { text: 'f', weight: 13, meaning: 'spark' },
      { text: 'b', weight: 12, meaning: 'stone' },
      { text: 'z', weight: 12, meaning: 'spark' },
      { text: 't', weight: 11, meaning: 'spark' },
      { text: 'n', weight: 11, meaning: 'brook' },
      { text: 'w', weight: 10, meaning: 'forest' },
      { text: 'g', weight: 10, meaning: 'stone' },
      { text: 'p', weight: 9, meaning: 'spark' },
      { text: 'k', weight: 9, meaning: 'iron' },
      { text: 'al', weight: 8, meaning: 'star' },
      { text: 'or', weight: 8, meaning: 'silver' },
      { text: 's', weight: 8, meaning: 'spark' },
      { text: 'd', weight: 7, meaning: 'stone' },
      { text: 'v', weight: 7, meaning: 'song' },
    ],
    nuclei: [
      { text: 'i', weight: 18 },
      { text: 'e', weight: 15 },
      { text: 'o', weight: 14 },
      { text: 'a', weight: 13 },
      { text: 'u', weight: 10 },
      { text: 'in', weight: 8 },
      { text: 'el', weight: 7 },
    ],
    bridges: [
      { text: 'n', weight: 14 },
      { text: 'm', weight: 13 },
      { text: 'bl', weight: 12 },
      { text: 'zz', weight: 11 },
      { text: 'nk', weight: 11 },
      { text: 'd', weight: 10 },
      { text: 'l', weight: 10 },
      { text: 'r', weight: 10 },
      { text: 'ck', weight: 9 },
      { text: 'p', weight: 9 },
      { text: 'st', weight: 8 },
      { text: 'v', weight: 7 },
    ],
    codas: {
      masculine: [
        { text: 'in', weight: 14, meaning: 'spark' },
        { text: 'ick', weight: 13, meaning: 'spark' },
        { text: 'on', weight: 12, meaning: 'stone' },
        { text: 'en', weight: 11, meaning: 'silver' },
        { text: 'im', weight: 11, meaning: 'spark' },
        { text: 'o', weight: 10, meaning: 'brook' },
        { text: 'el', weight: 9, meaning: 'star' },
        { text: 'er', weight: 9, meaning: 'iron' },
        { text: 'ok', weight: 8, meaning: 'stone' },
      ],
      feminine: [
        { text: 'a', weight: 14, meaning: 'spark' },
        { text: 'i', weight: 13, meaning: 'star' },
        { text: 'na', weight: 12, meaning: 'song' },
        { text: 'la', weight: 11, meaning: 'brook' },
        { text: 'ix', weight: 10, meaning: 'spark' },
        { text: 'ra', weight: 10, meaning: 'silver' },
        { text: 'da', weight: 9, meaning: 'stone' },
        { text: 'mi', weight: 9, meaning: 'forest' },
        { text: 'ta', weight: 8, meaning: 'spark' },
      ],
      neutral: [
        { text: 'ip', weight: 13, meaning: 'spark' },
        { text: 'en', weight: 12, meaning: 'silver' },
        { text: 'in', weight: 12, meaning: 'spark' },
        { text: 'ix', weight: 11, meaning: 'star' },
        { text: 'el', weight: 10, meaning: 'song' },
        { text: 'on', weight: 9, meaning: 'stone' },
        { text: 'il', weight: 9, meaning: 'brook' },
        { text: 'ak', weight: 8, meaning: 'iron' },
      ],
    },
    defaultMeanings: ['spark', 'stone', 'silver', 'brook'],
    clanPrefixes: [
      { text: 'Copper', pron: 'COP-per', meaning: 'spark', weight: 14 },
      { text: 'Tinker', pron: 'TIN-ker', meaning: 'spark', weight: 13 },
      { text: 'Fizzle', pron: 'FIZ-zle', meaning: 'spark', weight: 12 },
      { text: 'Spark', pron: 'SPARK', meaning: 'spark', weight: 12 },
      { text: 'Bramble', pron: 'BRAM-ble', meaning: 'forest', weight: 10 },
      { text: 'Glimmer', pron: 'GLIM-mer', meaning: 'star', weight: 10 },
      { text: 'Cog', pron: 'COG', meaning: 'iron', weight: 10 },
      { text: 'Nimble', pron: 'NIM-ble', meaning: 'song', weight: 9 },
      { text: 'Quartz', pron: 'QUARTZ', meaning: 'stone', weight: 9 },
      { text: 'Pebble', pron: 'PEB-ble', meaning: 'stone', weight: 8 },
      { text: 'Whistle', pron: 'WHIS-tle', meaning: 'song', weight: 8 },
      { text: 'Prism', pron: 'PRISM', meaning: 'silver', weight: 8 },
    ],
    clanSuffixes: [
      { text: 'gear', pron: 'gear', meaning: 'iron', weight: 13 },
      { text: 'wick', pron: 'wick', meaning: 'spark', weight: 13 },
      { text: 'spark', pron: 'spark', meaning: 'spark', weight: 12 },
      { text: 'bell', pron: 'bell', meaning: 'song', weight: 11 },
      { text: 'gauge', pron: 'gauge', meaning: 'silver', weight: 11 },
      { text: 'spring', pron: 'spring', meaning: 'iron', weight: 10 },
      { text: 'lens', pron: 'lens', meaning: 'star', weight: 10 },
      { text: 'knob', pron: 'knob', meaning: 'stone', weight: 9 },
      { text: 'chime', pron: 'chime', meaning: 'song', weight: 9 },
      { text: 'bolt', pron: 'bolt', meaning: 'iron', weight: 8 },
      { text: 'gem', pron: 'gem', meaning: 'stone', weight: 8 },
      { text: 'whirl', pron: 'whirl', meaning: 'storm', weight: 7 },
    ],
    epithets: [
      { template: 'the Clockwright', pron: 'the CLOCK-wright', meaning: 'spark', weight: 13 },
      { template: 'of the Brass Burrow', pron: 'of the BRASS bur-row', meaning: 'iron', weight: 11 },
      { template: 'the Prismweaver', pron: 'the PRISM-wea-ver', meaning: 'star', weight: 11 },
      { template: 'the Sparkfinder', pron: 'the SPARK-fin-der', meaning: 'spark', weight: 10 },
      { template: 'the Gemcutter', pron: 'the GEM-cut-ter', meaning: 'stone', weight: 10 },
      { template: 'the Riddlekeeper', pron: 'the RID-dle-kee-per', meaning: 'song', weight: 9 },
      { template: 'of the Whispering Cog', pron: 'of the WHIS-per-ing cog', meaning: 'iron', weight: 8 },
      { template: 'the Quickwit', pron: 'the QUICK-wit', meaning: 'spark', weight: 8 },
    ],
  },

  human: {
    stressMode: 'initial',
    initialOnsets: [
      { text: 'al', weight: 12, meaning: 'crown' },
      { text: 'r', weight: 12, meaning: 'blade' },
      { text: 'c', weight: 11, meaning: 'oath' },
      { text: 'm', weight: 11, meaning: 'brook' },
      { text: 'g', weight: 10, meaning: 'blade' },
      { text: 'el', weight: 10, meaning: 'star' },
      { text: 'd', weight: 10, meaning: 'oath' },
      { text: 'l', weight: 10, meaning: 'song' },
      { text: 's', weight: 9, meaning: 'silver' },
      { text: 'v', weight: 9, meaning: 'crown' },
      { text: 'br', weight: 8, meaning: 'stone' },
      { text: 'k', weight: 8, meaning: 'iron' },
      { text: 't', weight: 8, meaning: 'storm' },
      { text: 'h', weight: 7, meaning: 'oath' },
    ],
    nuclei: [
      { text: 'a', weight: 17 },
      { text: 'e', weight: 16 },
      { text: 'o', weight: 14 },
      { text: 'i', weight: 13 },
      { text: 'u', weight: 9 },
      { text: 'ar', weight: 7 },
      { text: 'al', weight: 7 },
    ],
    bridges: [
      { text: 'r', weight: 15 },
      { text: 'n', weight: 14 },
      { text: 'l', weight: 13 },
      { text: 'd', weight: 12 },
      { text: 'v', weight: 10 },
      { text: 'm', weight: 10 },
      { text: 'st', weight: 9 },
      { text: 'nd', weight: 9 },
      { text: 't', weight: 9 },
      { text: 'dr', weight: 8 },
      { text: 'c', weight: 8 },
      { text: 'th', weight: 7 },
    ],
    codas: {
      masculine: [
        { text: 'ic', weight: 14, meaning: 'crown' },
        { text: 'an', weight: 13, meaning: 'oath' },
        { text: 'en', weight: 12, meaning: 'blade' },
        { text: 'ard', weight: 11, meaning: 'iron' },
        { text: 'on', weight: 11, meaning: 'crown' },
        { text: 'or', weight: 10, meaning: 'storm' },
        { text: 'us', weight: 9, meaning: 'oath' },
        { text: 'er', weight: 9, meaning: 'blade' },
        { text: 'ald', weight: 8, meaning: 'crown' },
      ],
      feminine: [
        { text: 'a', weight: 14, meaning: 'crown' },
        { text: 'ra', weight: 13, meaning: 'star' },
        { text: 'na', weight: 12, meaning: 'song' },
        { text: 'ia', weight: 12, meaning: 'silver' },
        { text: 'el', weight: 10, meaning: 'star' },
        { text: 'la', weight: 10, meaning: 'brook' },
        { text: 'ne', weight: 9, meaning: 'oath' },
        { text: 'yn', weight: 9, meaning: 'forest' },
        { text: 'ta', weight: 8, meaning: 'flame' },
      ],
      neutral: [
        { text: 'en', weight: 13, meaning: 'oath' },
        { text: 'an', weight: 12, meaning: 'crown' },
        { text: 'is', weight: 11, meaning: 'silver' },
        { text: 'or', weight: 11, meaning: 'storm' },
        { text: 'el', weight: 10, meaning: 'star' },
        { text: 'ar', weight: 10, meaning: 'blade' },
        { text: 'in', weight: 9, meaning: 'brook' },
        { text: 'on', weight: 8, meaning: 'stone' },
      ],
    },
    defaultMeanings: ['crown', 'oath', 'blade', 'storm'],
    clanPrefixes: [
      { text: 'Bright', pron: 'BRIGHT', meaning: 'star', weight: 13 },
      { text: 'Raven', pron: 'RA-ven', meaning: 'shadow', weight: 12 },
      { text: 'Oaken', pron: 'OAK-en', meaning: 'forest', weight: 12 },
      { text: 'Winter', pron: 'WIN-ter', meaning: 'silver', weight: 11 },
      { text: 'Storm', pron: 'STORM', meaning: 'storm', weight: 11 },
      { text: 'Hawk', pron: 'HAWK', meaning: 'blade', weight: 10 },
      { text: 'Silver', pron: 'SIL-ver', meaning: 'silver', weight: 10 },
      { text: 'Ash', pron: 'ASH', meaning: 'flame', weight: 9 },
      { text: 'High', pron: 'HIGH', meaning: 'crown', weight: 9 },
      { text: 'Black', pron: 'BLACK', meaning: 'shadow', weight: 8 },
      { text: 'Sun', pron: 'SUN', meaning: 'flame', weight: 8 },
      { text: 'Fair', pron: 'FAIR', meaning: 'oath', weight: 8 },
    ],
    clanSuffixes: [
      { text: 'ward', pron: 'ward', meaning: 'oath', weight: 13 },
      { text: 'crest', pron: 'crest', meaning: 'crown', weight: 13 },
      { text: 'field', pron: 'field', meaning: 'brook', weight: 12 },
      { text: 'vale', pron: 'vale', meaning: 'brook', weight: 11 },
      { text: 'ford', pron: 'ford', meaning: 'brook', weight: 11 },
      { text: 'helm', pron: 'helm', meaning: 'iron', weight: 10 },
      { text: 'wood', pron: 'wood', meaning: 'forest', weight: 10 },
      { text: 'watch', pron: 'watch', meaning: 'oath', weight: 9 },
      { text: 'brook', pron: 'brook', meaning: 'brook', weight: 9 },
      { text: 'ridge', pron: 'ridge', meaning: 'stone', weight: 8 },
      { text: 'spear', pron: 'spear', meaning: 'blade', weight: 8 },
      { text: 'crown', pron: 'crown', meaning: 'crown', weight: 7 },
    ],
    epithets: [
      { template: 'the Dawnwarden', pron: 'the DAWN-war-den', meaning: 'oath', weight: 12 },
      { template: 'of the High March', pron: 'of the HIGH march', meaning: 'crown', weight: 11 },
      { template: 'the Ravenblade', pron: 'the RA-ven-blade', meaning: 'blade', weight: 11 },
      { template: 'the Stormrider', pron: 'the STORM-ri-der', meaning: 'storm', weight: 10 },
      { template: 'the Steadfast', pron: 'the STEAD-fast', meaning: 'oath', weight: 10 },
      { template: 'of the Silver Coast', pron: 'of the SIL-ver coast', meaning: 'silver', weight: 9 },
      { template: 'the Ironhand', pron: 'the I-ron-hand', meaning: 'iron', weight: 8 },
      { template: 'the Wayfarer', pron: 'the WAY-fa-rer', meaning: 'song', weight: 8 },
    ],
  },

  drow: {
    stressMode: 'penultimate',
    allowApostrophe: true,
    initialOnsets: [
      { text: 'dr', weight: 13, meaning: 'shadow' },
      { text: 'z', weight: 13, meaning: 'shadow' },
      { text: 'v', weight: 12, meaning: 'blade' },
      { text: 'qu', weight: 11, meaning: 'crown' },
      { text: 'vel', weight: 9, meaning: 'shadow' },
      { text: 'ph', weight: 10, meaning: 'silver' },
      { text: 'il', weight: 10, meaning: 'star' },
      { text: 'm', weight: 10, meaning: 'shadow' },
      { text: 'n', weight: 9, meaning: 'shadow' },
      { text: 'x', weight: 9, meaning: 'blade' },
      { text: 'r', weight: 8, meaning: 'blade' },
      { text: 'sh', weight: 8, meaning: 'shadow' },
      { text: 'd', weight: 8, meaning: 'crown' },
      { text: 'y', weight: 7, meaning: 'star' },
    ],
    nuclei: [
      { text: 'i', weight: 17 },
      { text: 'a', weight: 15 },
      { text: 'e', weight: 14 },
      { text: 'y', weight: 12 },
      { text: 'ae', weight: 11 },
      { text: 'u', weight: 9 },
      { text: 'ou', weight: 7 },
    ],
    bridges: [
      { text: 'z', weight: 14 },
      { text: 'r', weight: 13 },
      { text: 'v', weight: 12 },
      { text: 'l', weight: 11 },
      { text: 'n', weight: 11 },
      { text: 'zz', weight: 10 },
      { text: 'th', weight: 10 },
      { text: 'nd', weight: 9 },
      { text: "'r", weight: 6 },
      { text: "'z", weight: 6 },
      { text: "'v", weight: 5 },
      { text: 'sh', weight: 8 },
    ],
    codas: {
      masculine: [
        { text: 'in', weight: 14, meaning: 'shadow' },
        { text: 'or', weight: 13, meaning: 'blade' },
        { text: 'zt', weight: 11, meaning: 'shadow' },
        { text: 'an', weight: 11, meaning: 'crown' },
        { text: 'ar', weight: 10, meaning: 'blade' },
        { text: 'ik', weight: 10, meaning: 'silver' },
        { text: 'on', weight: 9, meaning: 'oath' },
        { text: 'ul', weight: 9, meaning: 'shadow' },
        { text: 'er', weight: 8, meaning: 'blade' },
      ],
      feminine: [
        { text: 'ra', weight: 14, meaning: 'crown' },
        { text: 'ne', weight: 13, meaning: 'shadow' },
        { text: 'is', weight: 12, meaning: 'silver' },
        { text: 'za', weight: 11, meaning: 'blade' },
        { text: 'ae', weight: 11, meaning: 'star' },
        { text: 'va', weight: 10, meaning: 'shadow' },
        { text: 'lyn', weight: 9, meaning: 'silver' },
        { text: 'th', weight: 9, meaning: 'oath' },
        { text: 'ria', weight: 8, meaning: 'crown' },
      ],
      neutral: [
        { text: 'is', weight: 13, meaning: 'shadow' },
        { text: 'en', weight: 12, meaning: 'silver' },
        { text: 'yr', weight: 12, meaning: 'star' },
        { text: 'az', weight: 11, meaning: 'blade' },
        { text: 'il', weight: 10, meaning: 'shadow' },
        { text: 'or', weight: 9, meaning: 'crown' },
        { text: 'ex', weight: 9, meaning: 'blade' },
        { text: 'yn', weight: 8, meaning: 'silver' },
      ],
    },
    defaultMeanings: ['shadow', 'blade', 'silver', 'crown'],
    clanPrefixes: [
      { text: 'Shadow', pron: 'SHA-dow', meaning: 'shadow', weight: 14 },
      { text: 'Dusk', pron: 'DUSK', meaning: 'shadow', weight: 13 },
      { text: 'Night', pron: 'NIGHT', meaning: 'shadow', weight: 12 },
      { text: 'Obsidian', pron: 'ob-SID-i-an', meaning: 'stone', weight: 11 },
      { text: 'Umbra', pron: 'UM-bra', meaning: 'shadow', weight: 11 },
      { text: 'Vael', pron: 'VAEL', meaning: 'crown', weight: 10 },
      { text: 'Silken', pron: 'SIL-ken', meaning: 'silver', weight: 10 },
      { text: 'Gloom', pron: 'GLOOM', meaning: 'shadow', weight: 9 },
      { text: 'Venom', pron: 'VE-nom', meaning: 'blade', weight: 9 },
      { text: 'Nyx', pron: 'NYX', meaning: 'star', weight: 9 },
      { text: 'Dark', pron: 'DARK', meaning: 'shadow', weight: 8 },
      { text: 'Riven', pron: 'RI-ven', meaning: 'blade', weight: 8 },
    ],
    clanSuffixes: [
      { text: 'veil', pron: 'veil', meaning: 'shadow', weight: 14 },
      { text: 'blade', pron: 'blade', meaning: 'blade', weight: 13 },
      { text: 'spire', pron: 'spire', meaning: 'crown', weight: 12 },
      { text: 'web', pron: 'web', meaning: 'shadow', weight: 11 },
      { text: 'thorn', pron: 'thorn', meaning: 'blade', weight: 11 },
      { text: 'shade', pron: 'shade', meaning: 'shadow', weight: 10 },
      { text: 'fang', pron: 'fang', meaning: 'fang', weight: 10 },
      { text: 'whisper', pron: 'whis-per', meaning: 'song', weight: 9 },
      { text: 'crest', pron: 'crest', meaning: 'crown', weight: 9 },
      { text: 'sting', pron: 'sting', meaning: 'blade', weight: 8 },
      { text: 'hollow', pron: 'hol-low', meaning: 'stone', weight: 8 },
      { text: 'mantle', pron: 'man-tle', meaning: 'crown', weight: 7 },
    ],
    epithets: [
      { template: 'of the Underdark', pron: 'of the UN-der-dark', meaning: 'shadow', weight: 13 },
      { template: 'the Nightblade', pron: 'the NIGHT-blade', meaning: 'blade', weight: 12 },
      { template: 'the Silkweaver', pron: 'the SILK-wea-ver', meaning: 'silver', weight: 11 },
      { template: 'of House Umbraspire', pron: 'of house UM-bra-spire', meaning: 'crown', weight: 11 },
      { template: 'the Duskstalker', pron: 'the DUSK-stal-ker', meaning: 'shadow', weight: 10 },
      { template: 'the Voidwhisper', pron: 'the VOID-whis-per', meaning: 'song', weight: 9 },
      { template: 'the Obsidian Fang', pron: 'the ob-SID-i-an fang', meaning: 'fang', weight: 8 },
      { template: 'the Moonless', pron: 'the MOON-less', meaning: 'shadow', weight: 8 },
    ],
  },
};

function targetSyllableCount(length: DndSyllableLength): number {
  if (length === 'short') return randomInt(2) === 0 ? 1 : 2;
  if (length === 'long') return randomInt(2) === 0 ? 3 : 4;
  return randomInt(2) === 0 ? 2 : 3;
}

function buildGivenName(
  race: DndRaceId,
  gender: DndGender,
  length: DndSyllableLength
): {
  givenName: string;
  syllables: string[];
  meanings: [MeaningKey, MeaningKey];
} {
  const spec = RACE_PHONOLOGIES[race];
  const allowApostrophe = Boolean(spec.allowApostrophe);

  for (let attempt = 0; attempt < 40; attempt++) {
    const numSyllables = targetSyllableCount(length);
    const onset = pickWeighted(spec.initialOnsets);
    const firstNucleus = pickWeighted(spec.nuclei);
    const coda = pickWeighted(spec.codas[gender]);

    const syllables: string[] = [];
    let usedApostrophe = false;

    if (numSyllables === 1) {
      const candidate = `${onset.text}${firstNucleus.text}${coda.text}`;
      syllables.push(candidate);
    } else {
      syllables.push(`${onset.text}${firstNucleus.text}`);
      for (let s = 1; s < numSyllables - 1; s++) {
        let bridge = pickWeighted(spec.bridges);
        if (bridge.text.includes("'") && (usedApostrophe || !allowApostrophe)) {
          bridge = { text: bridge.text.replace(/'/g, ''), weight: bridge.weight };
        }
        if (bridge.text.includes("'")) usedApostrophe = true;
        const nucleus = pickWeighted(spec.nuclei);
        syllables.push(`${bridge.text}${nucleus.text}`);
      }
      let finalBridge = pickWeighted(spec.bridges);
      if (finalBridge.text.includes("'") && (usedApostrophe || !allowApostrophe)) {
        finalBridge = { text: finalBridge.text.replace(/'/g, ''), weight: finalBridge.weight };
      }
      // Avoid merging vowel-initial coda awkwardly if bridge already ends in vowel
      const lastSyl = `${finalBridge.text}${coda.text}`;
      syllables.push(lastSyl);
    }

    // Reject consecutive identical syllables
    let hasRepeatSyl = false;
    for (let i = 1; i < syllables.length; i++) {
      if (syllables[i].toLowerCase() === syllables[i - 1].toLowerCase()) {
        hasRepeatSyl = true;
        break;
      }
    }
    if (hasRepeatSyl) continue;

    const rawWord = syllables.join('');
    if (!isReadableWord(rawWord, allowApostrophe)) continue;

    const givenName = capitalizeFantasy(rawWord);
    const m1 = onset.meaning ?? spec.defaultMeanings[0];
    let m2 = coda.meaning ?? spec.defaultMeanings[1];
    if (m2 === m1) {
      m2 = spec.defaultMeanings.find((m) => m !== m1) ?? spec.defaultMeanings[1];
    }

    return {
      givenName,
      syllables,
      meanings: [m1, m2],
    };
  }

  // Deterministic fallback guaranteed readable using crypto randomness
  const onset = spec.initialOnsets[randomInt(spec.initialOnsets.length)];
  const nuc = spec.nuclei[randomInt(spec.nuclei.length)];
  const coda = spec.codas[gender][randomInt(spec.codas[gender].length)];
  const fallbackSyllables = [`${onset.text}${nuc.text}`, `${coda.text}`];
  const m1 = onset.meaning ?? spec.defaultMeanings[0];
  const m2 =
    coda.meaning && coda.meaning !== m1
      ? coda.meaning
      : (spec.defaultMeanings.find((m) => m !== m1) ?? spec.defaultMeanings[1]);

  return {
    givenName: capitalizeFantasy(fallbackSyllables.join('')),
    syllables: fallbackSyllables,
    meanings: [m1, m2],
  };
}

function buildClanSurname(race: DndRaceId): {
  clan: string;
  pron: string;
  meaning: MeaningKey;
} {
  const spec = RACE_PHONOLOGIES[race];
  for (let attempt = 0; attempt < 20; attempt++) {
    const pre = pickWeighted(spec.clanPrefixes);
    const suf = pickWeighted(spec.clanSuffixes);
    if (pre.text.toLowerCase() === suf.text.toLowerCase()) continue;
    return {
      clan: `${pre.text}${suf.text}`,
      pron: `${pre.pron}-${suf.pron}`,
      meaning: suf.meaning,
    };
  }
  const pre = spec.clanPrefixes[0];
  const suf = spec.clanSuffixes[0];
  return {
    clan: `${pre.text}${suf.text}`,
    pron: `${pre.pron}-${suf.pron}`,
    meaning: suf.meaning,
  };
}

function buildEpicTitle(race: DndRaceId): {
  title: string;
  pron: string;
  meaning: MeaningKey;
} {
  const spec = RACE_PHONOLOGIES[race];
  const picked = pickWeighted(spec.epithets);
  return {
    title: picked.template,
    pron: picked.pron,
    meaning: picked.meaning,
  };
}

/**
 * 使用 Web Crypto（经由 @/utils/random 的无偏 randomInt）运行多种族加权音节状态机，
 * 批量生成 1–20 个无重复 D&D 角色名，附带词根含义键与发音重音提示。
 */
export function generateDndNames(options: DndNameOptions): DndGeneratedName[] {
  const safeCount = Math.max(1, Math.min(20, Math.floor(options.count)));
  const results: DndGeneratedName[] = [];
  const seen = new Set<string>();
  const maxAttempts = safeCount * 30;

  let attempts = 0;
  while (results.length < safeCount && attempts < maxAttempts) {
    attempts++;
    const race: DndRaceId =
      options.race === 'any' ? DND_RACE_IDS[randomInt(DND_RACE_IDS.length)] : options.race;

    const spec = RACE_PHONOLOGIES[race];
    const given = buildGivenName(race, options.gender, options.length);
    const givenPron = formatPronunciation(given.syllables, spec.stressMode);

    let fullName = given.givenName;
    let secondPart: string | undefined;
    let pronunciation = givenPron;
    let meaningKeys: [MeaningKey, MeaningKey] = given.meanings;

    if (options.structure === 'givenClan') {
      const clan = buildClanSurname(race);
      fullName = `${given.givenName} ${clan.clan}`;
      secondPart = clan.clan;
      pronunciation = `${givenPron} · ${clan.pron}`;
      meaningKeys = [
        given.meanings[0],
        clan.meaning !== given.meanings[0] ? clan.meaning : given.meanings[1],
      ];
    } else if (options.structure === 'givenTitle') {
      const epithet = buildEpicTitle(race);
      fullName = `${given.givenName} ${epithet.title}`;
      secondPart = epithet.title;
      pronunciation = `${givenPron} · ${epithet.pron}`;
      meaningKeys = [
        given.meanings[0],
        epithet.meaning !== given.meanings[0] ? epithet.meaning : given.meanings[1],
      ];
    }

    const dedupeKey = fullName.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    results.push({
      id: `${race}-${dedupeKey}-${randomInt(1_000_000)}`,
      fullName,
      givenName: given.givenName,
      secondPart,
      race,
      gender: options.gender,
      structure: options.structure,
      syllableCount: given.syllables.length,
      pronunciation,
      meaningKeys,
      phonemePattern: classifyPattern(given.syllables),
    });
  }

  return results;
}
