import { randomInt } from '@/utils/random';
import { csvCell } from '@/utils/download';

export type ArchetypeId =
  | 'melodic'
  | 'runic'
  | 'sibilant'
  | 'oceanic'
  | 'ancient'
  | 'crystalline';

export type SyllableTemplate = 'CV' | 'CVC' | 'CCV' | 'V';

export type WordOrder = 'SVO' | 'SOV' | 'VSO' | 'OSV';

export type ConceptGroup =
  | 'nature'
  | 'places'
  | 'people'
  | 'items'
  | 'magic'
  | 'actions';

export interface ArchetypeProfile {
  id: ArchetypeId;
  consonants: readonly string[];
  codas: readonly string[];
  clusters: readonly string[];
  vowels: readonly string[];
  templates: readonly SyllableTemplate[];
  wordOrder: WordOrder;
  articleJoiner: ' ' | "'" | '-';
  vowelRatioLabel: string;
  templateDisplay: string;
}

export interface CoreConcept {
  id: string;
  group: ConceptGroup;
  english: string;
  minSyllables: number;
  maxSyllables: number;
}

export interface LexiconEntry {
  id: string;
  group: ConceptGroup;
  english: string;
  word: string;
  syllables: string;
  pronunciation: string;
}

export interface PhonologyConfig {
  archetype: ArchetypeId;
  seed: string;
  customEnabled: boolean;
  customConsonants: string;
  customVowels: string;
  activeTemplates: SyllableTemplate[];
}

export interface GeneratedLanguage {
  seed: string;
  archetype: ArchetypeId;
  autonym: string;
  autonymPronunciation: string;
  wordOrder: WordOrder;
  definiteArticle: string;
  indefiniteArticle: string;
  pluralSuffix: string;
  consonants: string[];
  vowels: string[];
  templates: SyllableTemplate[];
  lexicon: LexiconEntry[];
  lookupByEnglish: Record<string, LexiconEntry>;
}

export interface TranslatedToken {
  source: string;
  normalized: string;
  conlang: string;
  pronunciation: string;
  fromLexicon: boolean;
  isArticle: boolean;
  punctuation: string;
}

export interface PhraseTranslationResult {
  tokens: TranslatedToken[];
  conlangLine: string;
  pronunciationLine: string;
  reorderedLine: string;
}

export const DEFAULT_SEED = 'AETHER-101';

export const ALL_TEMPLATES: readonly SyllableTemplate[] = ['CV', 'CVC', 'CCV', 'V'];

export const ARCHETYPES: Record<ArchetypeId, ArchetypeProfile> = {
  melodic: {
    id: 'melodic',
    consonants: ['l', 'r', 'n', 'm', 'v', 's', 'th', 'f', 'd', 'y', 'h', 'w'],
    codas: ['l', 'n', 'r', 's', 'th', 'm'],
    clusters: ['fl', 'sl', 'thl', 'vr', 'el', 'ly'],
    vowels: ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'ei', 'ea'],
    templates: ['CV', 'V', 'CV', 'CVC'],
    wordOrder: 'SVO',
    articleJoiner: ' ',
    vowelRatioLabel: '52%',
    templateDisplay: 'CV · V · CVC',
  },
  runic: {
    id: 'runic',
    consonants: ['k', 'g', 'd', 't', 'b', 'r', 'n', 'm', 'v', 'kh', 'dr', 'gr'],
    codas: ['r', 'k', 'g', 'n', 'd', 't', 'rk', 'nd'],
    clusters: ['kr', 'gr', 'dr', 'tr', 'br', 'sk', 'st'],
    vowels: ['a', 'o', 'u', 'e', 'i', 'au', 'or'],
    templates: ['CVC', 'CCV', 'CVC', 'CV'],
    wordOrder: 'SOV',
    articleJoiner: '-',
    vowelRatioLabel: '34%',
    templateDisplay: 'CVC · CCV · CV',
  },
  sibilant: {
    id: 'sibilant',
    consonants: ['s', 'z', 'sh', 'zh', 'x', 'v', 'f', 'th', 'kh', 'n', 'r', 'l'],
    codas: ['s', 'z', 'sh', 'x', 'th', 'n'],
    clusters: ['sv', 'zh', 'sh', 'sk', 'sl', 'xr'],
    vowels: ['i', 'e', 'u', 'a', 'y', 'ei', 'ae', 'iu'],
    templates: ['CV', 'CVC', 'CV', 'V'],
    wordOrder: 'VSO',
    articleJoiner: "'",
    vowelRatioLabel: '42%',
    templateDisplay: 'CV · CVC · V',
  },
  oceanic: {
    id: 'oceanic',
    consonants: ['k', 'p', 't', 'm', 'n', 'l', 'h', 'w', 'r', 'f'],
    codas: ['n', 'l', 'm'],
    clusters: ['kw', 'hw', 'pl', 'kl'],
    vowels: ['a', 'e', 'i', 'o', 'u', 'ai', 'ao', 'ea', 'oa', 'ui'],
    templates: ['CV', 'V', 'CV', 'CV'],
    wordOrder: 'VSO',
    articleJoiner: ' ',
    vowelRatioLabel: '64%',
    templateDisplay: 'CV · V',
  },
  ancient: {
    id: 'ancient',
    consonants: ['k', 't', 'd', 'v', 'm', 'n', 'r', 'l', 'g', 'th', 'b', 's'],
    codas: ['r', 'n', 'm', 'th', 'st', 'ld', 'k'],
    clusters: ['kr', 'tr', 'dr', 'vr', 'st', 'sk', 'br', 'th', 'gl'],
    vowels: ['a', 'e', 'o', 'u', 'i', 'ae', 'ou', 'oa'],
    templates: ['CCV', 'CVC', 'CV', 'CVC'],
    wordOrder: 'SOV',
    articleJoiner: '-',
    vowelRatioLabel: '36%',
    templateDisplay: 'CCV · CVC · CV',
  },
  crystalline: {
    id: 'crystalline',
    consonants: ['v', 'z', 'n', 'l', 't', 'k', 'q', 'x', 's', 'r', 'c', 'y'],
    codas: ['n', 'l', 'x', 's', 't', 'z'],
    clusters: ['zv', 'kl', 'tr', 'vr', 'qx', 'st'],
    vowels: ['i', 'e', 'a', 'o', 'u', 'io', 'ae', 'yi', 'eu'],
    templates: ['CV', 'CVC', 'V', 'CV'],
    wordOrder: 'OSV',
    articleJoiner: "'",
    vowelRatioLabel: '48%',
    templateDisplay: 'CV · V · CVC',
  },
};

export const ARCHETYPE_ORDER: readonly ArchetypeId[] = [
  'melodic',
  'runic',
  'sibilant',
  'oceanic',
  'ancient',
  'crystalline',
];

export const CONCEPT_GROUPS: readonly ConceptGroup[] = [
  'nature',
  'places',
  'people',
  'items',
  'magic',
  'actions',
];

export const CORE_CONCEPTS: readonly CoreConcept[] = [
  // Nature & Cosmos (8)
  { id: 'sun', group: 'nature', english: 'sun', minSyllables: 1, maxSyllables: 2 },
  { id: 'moon', group: 'nature', english: 'moon', minSyllables: 1, maxSyllables: 2 },
  { id: 'star', group: 'nature', english: 'star', minSyllables: 1, maxSyllables: 2 },
  { id: 'sky', group: 'nature', english: 'sky', minSyllables: 1, maxSyllables: 2 },
  { id: 'water', group: 'nature', english: 'water', minSyllables: 2, maxSyllables: 2 },
  { id: 'fire', group: 'nature', english: 'fire', minSyllables: 1, maxSyllables: 2 },
  { id: 'earth', group: 'nature', english: 'earth', minSyllables: 1, maxSyllables: 2 },
  { id: 'wind', group: 'nature', english: 'wind', minSyllables: 1, maxSyllables: 2 },

  // Places & Terrain (8)
  { id: 'forest', group: 'places', english: 'forest', minSyllables: 2, maxSyllables: 3 },
  { id: 'mountain', group: 'places', english: 'mountain', minSyllables: 2, maxSyllables: 3 },
  { id: 'river', group: 'places', english: 'river', minSyllables: 2, maxSyllables: 2 },
  { id: 'sea', group: 'places', english: 'sea', minSyllables: 1, maxSyllables: 2 },
  { id: 'city', group: 'places', english: 'city', minSyllables: 2, maxSyllables: 3 },
  { id: 'road', group: 'places', english: 'road', minSyllables: 1, maxSyllables: 2 },
  { id: 'bridge', group: 'places', english: 'bridge', minSyllables: 2, maxSyllables: 2 },
  { id: 'temple', group: 'places', english: 'temple', minSyllables: 2, maxSyllables: 3 },

  // People & Roles (8)
  { id: 'king', group: 'people', english: 'king', minSyllables: 1, maxSyllables: 2 },
  { id: 'queen', group: 'people', english: 'queen', minSyllables: 2, maxSyllables: 2 },
  { id: 'friend', group: 'people', english: 'friend', minSyllables: 2, maxSyllables: 2 },
  { id: 'enemy', group: 'people', english: 'enemy', minSyllables: 2, maxSyllables: 3 },
  { id: 'warrior', group: 'people', english: 'warrior', minSyllables: 2, maxSyllables: 3 },
  { id: 'mage', group: 'people', english: 'mage', minSyllables: 1, maxSyllables: 2 },
  { id: 'child', group: 'people', english: 'child', minSyllables: 1, maxSyllables: 2 },
  { id: 'elder', group: 'people', english: 'elder', minSyllables: 2, maxSyllables: 3 },

  // Weapons & Artifacts (8)
  { id: 'sword', group: 'items', english: 'sword', minSyllables: 1, maxSyllables: 2 },
  { id: 'shield', group: 'items', english: 'shield', minSyllables: 1, maxSyllables: 2 },
  { id: 'crown', group: 'items', english: 'crown', minSyllables: 1, maxSyllables: 2 },
  { id: 'book', group: 'items', english: 'book', minSyllables: 1, maxSyllables: 2 },
  { id: 'key', group: 'items', english: 'key', minSyllables: 1, maxSyllables: 2 },
  { id: 'gold', group: 'items', english: 'gold', minSyllables: 1, maxSyllables: 2 },
  { id: 'stone', group: 'items', english: 'stone', minSyllables: 1, maxSyllables: 2 },
  { id: 'ship', group: 'items', english: 'ship', minSyllables: 1, maxSyllables: 2 },

  // Magic & Abstract (8)
  { id: 'magic', group: 'magic', english: 'magic', minSyllables: 2, maxSyllables: 3 },
  { id: 'spirit', group: 'magic', english: 'spirit', minSyllables: 2, maxSyllables: 3 },
  { id: 'shadow', group: 'magic', english: 'shadow', minSyllables: 2, maxSyllables: 3 },
  { id: 'light', group: 'magic', english: 'light', minSyllables: 1, maxSyllables: 2 },
  { id: 'truth', group: 'magic', english: 'truth', minSyllables: 1, maxSyllables: 2 },
  { id: 'fate', group: 'magic', english: 'fate', minSyllables: 1, maxSyllables: 2 },
  { id: 'oath', group: 'magic', english: 'oath', minSyllables: 1, maxSyllables: 2 },
  { id: 'song', group: 'magic', english: 'song', minSyllables: 1, maxSyllables: 2 },

  // Core Actions & Qualities (8)
  { id: 'speak', group: 'actions', english: 'speak', minSyllables: 2, maxSyllables: 2 },
  { id: 'travel', group: 'actions', english: 'travel', minSyllables: 2, maxSyllables: 3 },
  { id: 'protect', group: 'actions', english: 'protect', minSyllables: 2, maxSyllables: 3 },
  { id: 'ancient', group: 'actions', english: 'ancient', minSyllables: 2, maxSyllables: 3 },
  { id: 'bright', group: 'actions', english: 'bright', minSyllables: 1, maxSyllables: 2 },
  { id: 'dark', group: 'actions', english: 'dark', minSyllables: 1, maxSyllables: 2 },
  { id: 'sacred', group: 'actions', english: 'sacred', minSyllables: 2, maxSyllables: 3 },
  { id: 'wild', group: 'actions', english: 'wild', minSyllables: 1, maxSyllables: 2 },
];

const SEED_PREFIXES = [
  'AETHER',
  'SOLAR',
  'RUNE',
  'VELDR',
  'KAIRO',
  'SYLPH',
  'THORN',
  'ORION',
  'MYRRA',
  'VEXIS',
  'DRAKE',
  'LUNAR',
];

/** 使用 Web Crypto (randomInt) 生成可读随机语言种子，严禁 Math.random */
export function generateRandomSeed(): string {
  const prefix = SEED_PREFIXES[randomInt(SEED_PREFIXES.length)];
  const num = 100 + randomInt(900);
  return `${prefix}-${num}`;
}

/** FNV-1a 32-bit 确定性字符串哈希 */
function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32 确定性伪随机流（仅由种子和词键驱动，保证跨会话与 SSR 完全可复现） */
function createSeededRng(seedInt: number): () => number {
  let state = seedInt >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFrom<T>(arr: readonly T[], rng: () => number): T {
  const idx = Math.floor(rng() * arr.length);
  return arr[Math.min(idx, arr.length - 1)];
}

/** 解析用户输入的自定义音素列表，过滤非法字符 */
export function parsePhonemeList(raw: string, fallback: readonly string[]): string[] {
  const tokens = raw
    .toLowerCase()
    .split(/[\s,;|/]+/)
    .map((item) => item.replace(/[^a-z']/g, '').slice(0, 3))
    .filter((item) => item.length > 0);
  const unique = Array.from(new Set(tokens));
  return unique.length > 0 ? unique : [...fallback];
}

function buildEffectiveClusters(
  consonants: readonly string[],
  profile: ArchetypeProfile,
  customEnabled: boolean
): string[] {
  if (!customEnabled) {
    return [...profile.clusters];
  }
  const liquids = consonants.filter((c) => ['r', 'l', 'h', 'w', 'y', 'n', 's'].includes(c));
  const stops = consonants.filter((c) => c.length === 1 && !['h', 'w', 'y'].includes(c));
  const built: string[] = [];
  for (let i = 0; i < Math.min(stops.length, 6); i++) {
    for (let j = 0; j < Math.min(liquids.length, 3); j++) {
      if (stops[i] !== liquids[j]) {
        built.push(stops[i] + liquids[j]);
      }
    }
  }
  if (built.length > 0) return built;
  return consonants.slice(0, 6).map((c) => c + (consonants[consonants.length - 1] ?? 'r'));
}

function buildEffectiveCodas(
  consonants: readonly string[],
  profile: ArchetypeProfile,
  customEnabled: boolean
): string[] {
  if (!customEnabled) {
    return [...profile.codas];
  }
  return consonants.slice(0, Math.min(consonants.length, 8));
}

function buildSyllable(
  template: SyllableTemplate,
  consonants: readonly string[],
  codas: readonly string[],
  clusters: readonly string[],
  vowels: readonly string[],
  rng: () => number
): string {
  const v = pickFrom(vowels, rng);
  if (template === 'V') {
    return v;
  }
  if (template === 'CV') {
    return pickFrom(consonants, rng) + v;
  }
  if (template === 'CCV') {
    return pickFrom(clusters, rng) + v;
  }
  return pickFrom(consonants, rng) + v + pickFrom(codas, rng);
}

/** 构造近似音标读音提示（如 /ˈsa.e.lor/） */
export function buildPronunciationHint(syllables: readonly string[]): string {
  const mapped = syllables.map((syl) =>
    syl
      .replace(/kh/g, 'x')
      .replace(/sh/g, 'ʃ')
      .replace(/zh/g, 'ʒ')
      .replace(/th/g, 'θ')
      .replace(/ae/g, 'eɪ')
      .replace(/ei/g, 'eɪ')
      .replace(/ai/g, 'aɪ')
      .replace(/au/g, 'aʊ')
      .replace(/ou/g, 'oʊ')
      .replace(/q/g, 'k')
      .replace(/c/g, 'k')
  );
  if (mapped.length === 1) {
    return `/${mapped[0]}/`;
  }
  const stressIndex = mapped.length >= 3 ? mapped.length - 2 : 0;
  const formatted = mapped.map((part, idx) => (idx === stressIndex ? `ˈ${part}` : part));
  return `/${formatted.join('.')}/`;
}

function capitalize(word: string): string {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function generateDeterministicWord(
  key: string,
  minSyllables: number,
  maxSyllables: number,
  consonants: readonly string[],
  codas: readonly string[],
  clusters: readonly string[],
  vowels: readonly string[],
  templates: readonly SyllableTemplate[],
  sibilantAccent: boolean
): { raw: string; syllables: string[]; pronunciation: string } {
  const rng = createSeededRng(fnv1a32(key));
  const span = Math.max(1, maxSyllables - minSyllables + 1);
  const count = minSyllables + Math.floor(rng() * span);

  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    let tpl = pickFrom(templates, rng);
    // 避免连续两个纯元音 V 音节造成难以拼读的元音堆叠
    if (i > 0 && tpl === 'V' && /^[aeiouy]/i.test(parts[i - 1].slice(-1))) {
      const nonV = templates.filter((item) => item !== 'V');
      if (nonV.length > 0) {
        tpl = pickFrom(nonV, rng);
      }
    }
    let syl = buildSyllable(tpl, consonants, codas, clusters, vowels, rng);
    // 防止同字母三连写
    if (i > 0 && parts[i - 1].slice(-1) === syl.charAt(0) && syl.length > 1) {
      syl = syl.slice(1);
    }
    parts.push(syl);
  }

  let raw = parts.join('');
  if (sibilantAccent && parts.length >= 2 && rng() > 0.72) {
    raw = `${parts[0]}'${parts.slice(1).join('')}`;
  }
  return {
    raw,
    syllables: parts,
    pronunciation: buildPronunciationHint(parts),
  };
}

function getEffectivePhonology(config: PhonologyConfig) {
  const profile = ARCHETYPES[config.archetype];
  const consonants = config.customEnabled
    ? parsePhonemeList(config.customConsonants, profile.consonants)
    : [...profile.consonants];
  const vowels = config.customEnabled
    ? parsePhonemeList(config.customVowels, profile.vowels)
    : [...profile.vowels];
  const templates: SyllableTemplate[] =
    config.activeTemplates.length > 0 ? [...config.activeTemplates] : [...profile.templates];
  const codas = buildEffectiveCodas(consonants, profile, config.customEnabled);
  const clusters = buildEffectiveClusters(consonants, profile, config.customEnabled);
  const cleanSeed = config.seed.trim() || DEFAULT_SEED;
  const signature = `${cleanSeed}|${config.archetype}|${consonants.join(',')}|${vowels.join(',')}|${templates.join(',')}`;

  return { profile, consonants, vowels, templates, codas, clusters, cleanSeed, signature };
}

/** 确定性生成完整人造语言档案与 48 词核心 Swadesh 词典 */
export function generateLanguage(config: PhonologyConfig): GeneratedLanguage {
  const { profile, consonants, vowels, templates, codas, clusters, cleanSeed, signature } =
    getEffectivePhonology(config);
  const sibilantAccent = config.archetype === 'sibilant' || config.archetype === 'crystalline';

  const autonymGen = generateDeterministicWord(
    `${signature}::AUTONYM`,
    2,
    3,
    consonants,
    codas,
    clusters,
    vowels,
    templates,
    false
  );

  const defArtGen = generateDeterministicWord(
    `${signature}::DEF_ARTICLE`,
    1,
    1,
    consonants,
    codas,
    clusters,
    vowels,
    ['CV', 'V'],
    false
  );

  const indefArtGen = generateDeterministicWord(
    `${signature}::INDEF_ARTICLE`,
    1,
    1,
    consonants,
    codas,
    clusters,
    vowels,
    ['V', 'CV'],
    false
  );

  const pluralRng = createSeededRng(fnv1a32(`${signature}::PLURAL`));
  const pluralSuffix = `-${pickFrom(vowels, pluralRng).charAt(0)}${pickFrom(codas, pluralRng)}`;

  const usedWords = new Set<string>();
  const lexicon: LexiconEntry[] = [];
  const lookupByEnglish: Record<string, LexiconEntry> = {};

  for (const concept of CORE_CONCEPTS) {
    let attempt = 0;
    let generated = generateDeterministicWord(
      `${signature}::CONCEPT::${concept.english}`,
      concept.minSyllables,
      concept.maxSyllables,
      consonants,
      codas,
      clusters,
      vowels,
      templates,
      sibilantAccent
    );
    while (usedWords.has(generated.raw.toLowerCase()) && attempt < 8) {
      attempt += 1;
      generated = generateDeterministicWord(
        `${signature}::CONCEPT::${concept.english}#${attempt}`,
        concept.minSyllables,
        concept.maxSyllables,
        consonants,
        codas,
        clusters,
        vowels,
        templates,
        sibilantAccent
      );
    }
    usedWords.add(generated.raw.toLowerCase());

    const entry: LexiconEntry = {
      id: concept.id,
      group: concept.group,
      english: concept.english,
      word: generated.raw,
      syllables: generated.syllables.join('·'),
      pronunciation: generated.pronunciation,
    };
    lexicon.push(entry);
    lookupByEnglish[concept.english] = entry;
  }

  return {
    seed: cleanSeed,
    archetype: config.archetype,
    autonym: capitalize(autonymGen.raw),
    autonymPronunciation: autonymGen.pronunciation,
    wordOrder: profile.wordOrder,
    definiteArticle: defArtGen.raw,
    indefiniteArticle: indefArtGen.raw,
    pluralSuffix,
    consonants,
    vowels,
    templates,
    lexicon,
    lookupByEnglish,
  };
}

/** 实时确定性短语/句子转写器：同一 Seed 下相同英文词永远映射为唯一自洽译词 */
export function translatePhrase(
  phrase: string,
  config: PhonologyConfig,
  language: GeneratedLanguage
): PhraseTranslationResult {
  const trimmed = phrase.trim();
  if (!trimmed) {
    return {
      tokens: [],
      conlangLine: '',
      pronunciationLine: '',
      reorderedLine: '',
    };
  }

  const { profile, consonants, vowels, templates, codas, clusters, signature } =
    getEffectivePhonology(config);
  const sibilantAccent = config.archetype === 'sibilant' || config.archetype === 'crystalline';

  const rawWords = trimmed.split(/\s+/).slice(0, 60);
  const tokens: TranslatedToken[] = [];

  for (const rawToken of rawWords) {
    const match = rawToken.match(/^([^A-Za-z0-9]*)([A-Za-z0-9'-]+)([^A-Za-z0-9]*)$/);
    if (!match) {
      tokens.push({
        source: rawToken,
        normalized: rawToken,
        conlang: rawToken,
        pronunciation: rawToken,
        fromLexicon: false,
        isArticle: false,
        punctuation: '',
      });
      continue;
    }

    const [, leadPunct, coreWord, trailPunct] = match;
    const lower = coreWord.toLowerCase();
    const isCapitalized = /^[A-Z]/.test(coreWord);

    if (lower === 'the') {
      const art = isCapitalized ? capitalize(language.definiteArticle) : language.definiteArticle;
      tokens.push({
        source: coreWord,
        normalized: lower,
        conlang: `${leadPunct}${art}`,
        pronunciation: `/${language.definiteArticle}/`,
        fromLexicon: true,
        isArticle: true,
        punctuation: trailPunct,
      });
      continue;
    }

    if (lower === 'a' || lower === 'an') {
      const art = isCapitalized
        ? capitalize(language.indefiniteArticle)
        : language.indefiniteArticle;
      tokens.push({
        source: coreWord,
        normalized: lower,
        conlang: `${leadPunct}${art}`,
        pronunciation: `/${language.indefiniteArticle}/`,
        fromLexicon: true,
        isArticle: true,
        punctuation: trailPunct,
      });
      continue;
    }

    // 优先命中 48 词核心词典（含简单复数 -s）
    const singularCandidate =
      lower.endsWith('s') && lower.length > 3 ? lower.slice(0, -1) : null;
    const directEntry = language.lookupByEnglish[lower];
    const pluralEntry =
      !directEntry && singularCandidate ? language.lookupByEnglish[singularCandidate] : undefined;

    if (directEntry) {
      const rendered = isCapitalized ? capitalize(directEntry.word) : directEntry.word;
      tokens.push({
        source: coreWord,
        normalized: lower,
        conlang: `${leadPunct}${rendered}`,
        pronunciation: directEntry.pronunciation,
        fromLexicon: true,
        isArticle: false,
        punctuation: trailPunct,
      });
      continue;
    }

    if (pluralEntry) {
      const suffixClean = language.pluralSuffix.replace(/^-/, '');
      const pluralWord = `${pluralEntry.word}${suffixClean}`;
      const rendered = isCapitalized ? capitalize(pluralWord) : pluralWord;
      tokens.push({
        source: coreWord,
        normalized: lower,
        conlang: `${leadPunct}${rendered}`,
        pronunciation: `${pluralEntry.pronunciation.slice(0, -1)}.${suffixClean}/`,
        fromLexicon: true,
        isArticle: false,
        punctuation: trailPunct,
      });
      continue;
    }

    // 词典外词条：按词长估算音节数并确定性哈希生成，确保相同输入词永久唯一对应
    const minSyl = lower.length <= 3 ? 1 : lower.length <= 7 ? 2 : 2;
    const maxSyl = lower.length <= 3 ? 1 : lower.length <= 6 ? 2 : 3;
    const generated = generateDeterministicWord(
      `${signature}::OPEN::${lower}`,
      minSyl,
      maxSyl,
      consonants,
      codas,
      clusters,
      vowels,
      templates,
      sibilantAccent
    );
    const rendered = isCapitalized ? capitalize(generated.raw) : generated.raw;

    tokens.push({
      source: coreWord,
      normalized: lower,
      conlang: `${leadPunct}${rendered}`,
      pronunciation: generated.pronunciation,
      fromLexicon: false,
      isArticle: false,
      punctuation: trailPunct,
    });
  }

  // 合并冠词风味连接符（空格 / 撇号 / 连字符）
  const surfaceParts: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.isArticle && i + 1 < tokens.length && !tok.punctuation) {
      const next = tokens[i + 1];
      const nextLower = next.conlang.charAt(0).toLowerCase() + next.conlang.slice(1);
      if (profile.articleJoiner !== ' ') {
        surfaceParts.push(`${tok.conlang}${profile.articleJoiner}${nextLower}${next.punctuation}`);
        i += 1;
        continue;
      }
    }
    surfaceParts.push(`${tok.conlang}${tok.punctuation}`);
  }

  const conlangLine = surfaceParts.join(' ');
  const pronunciationLine = tokens
    .map((tok) => tok.pronunciation.replace(/^\/|\/$/g, ''))
    .join(' ');

  // 依据语言语序规则（SVO/SOV/VSO/OSV）给出语法语序示范
  const plainWords = surfaceParts.map((part) => part.replace(/[.,!?;:]+$/, ''));
  let reorderedLine = conlangLine;
  if (plainWords.length >= 3 && language.wordOrder === 'SOV') {
    const moved = [plainWords[0], ...plainWords.slice(2), plainWords[1]];
    reorderedLine = moved.join(' ');
  } else if (plainWords.length >= 3 && language.wordOrder === 'VSO') {
    const moved = [plainWords[1], plainWords[0], ...plainWords.slice(2)];
    reorderedLine = moved.join(' ');
  } else if (plainWords.length >= 3 && language.wordOrder === 'OSV') {
    const moved = [...plainWords.slice(2), plainWords[0], plainWords[1]];
    reorderedLine = moved.join(' ');
  }

  return {
    tokens,
    conlangLine,
    pronunciationLine: `/${pronunciationLine}/`,
    reorderedLine,
  };
}

/** 导出 World Bible Markdown 双语词典 */
export function formatLexiconMarkdown(
  language: GeneratedLanguage,
  archetypeLabel: string,
  phraseSource: string,
  phraseResult: PhraseTranslationResult,
  labels: {
    seed: string;
    archetype: string;
    wordOrder: string;
    article: string;
    plural: string;
    consonants: string;
    vowels: string;
    templates: string;
    phraseHeading: string;
    lexiconHeading: string;
    colGroup: string;
    colEnglish: string;
    colConlang: string;
    colSyllables: string;
    colPronunciation: string;
    groupNames: Record<ConceptGroup, string>;
  }
): string {
  const lines: string[] = [
    `# ${language.autonym} (${language.autonymPronunciation})`,
    '',
    `- **${labels.seed}**: \`${language.seed}\``,
    `- **${labels.archetype}**: ${archetypeLabel}`,
    `- **${labels.wordOrder}**: ${language.wordOrder}`,
    `- **${labels.article}**: \`${language.definiteArticle}\` / \`${language.indefiniteArticle}\``,
    `- **${labels.plural}**: \`${language.pluralSuffix}\``,
    `- **${labels.consonants}**: ${language.consonants.join(', ')}`,
    `- **${labels.vowels}**: ${language.vowels.join(', ')}`,
    `- **${labels.templates}**: ${language.templates.join(', ')}`,
    '',
  ];

  if (phraseSource.trim() && phraseResult.conlangLine) {
    lines.push(`## ${labels.phraseHeading}`);
    lines.push('');
    lines.push(`- **Source**: ${phraseSource.trim()}`);
    lines.push(`- **${language.autonym}**: ${phraseResult.conlangLine}`);
    lines.push(`- **IPA / Reading**: \`${phraseResult.pronunciationLine}\``);
    lines.push('');
  }

  lines.push(`## ${labels.lexiconHeading}`);
  lines.push('');
  lines.push(
    `| ${labels.colGroup} | ${labels.colEnglish} | ${labels.colConlang} | ${labels.colSyllables} | ${labels.colPronunciation} |`
  );
  lines.push('| --- | --- | --- | --- | --- |');

  for (const entry of language.lexicon) {
    lines.push(
      `| ${labels.groupNames[entry.group]} | ${entry.english} | **${entry.word}** | ${entry.syllables} | \`${entry.pronunciation}\` |`
    );
  }

  return `${lines.join('\n')}\n`;
}

/** 导出 CSV 双语词典（供 Excel / Notion / Obsidian World Bible 导入） */
export function formatLexiconCsv(
  language: GeneratedLanguage,
  headers: {
    group: string;
    english: string;
    conlang: string;
    syllables: string;
    pronunciation: string;
  },
  groupNames: Record<ConceptGroup, string>
): string {
  const rows: string[] = [
    [
      csvCell(headers.group),
      csvCell(headers.english),
      csvCell(headers.conlang),
      csvCell(headers.syllables),
      csvCell(headers.pronunciation),
    ].join(','),
  ];

  for (const entry of language.lexicon) {
    rows.push(
      [
        csvCell(groupNames[entry.group]),
        csvCell(entry.english),
        csvCell(entry.word),
        csvCell(entry.syllables),
        csvCell(entry.pronunciation),
      ].join(',')
    );
  }

  return `${rows.join('\n')}\n`;
}
