import { randomInt } from '@/utils/random';

export type HaikuTheme =
  | 'all'
  | 'spring'
  | 'summer'
  | 'autumn'
  | 'winter'
  | 'nature'
  | 'tech'
  | 'humor';

export type ConcreteHaikuTheme = Exclude<HaikuTheme, 'all'>;

export type HaikuMood = 'any' | 'calm' | 'vivid' | 'playful' | 'reflective';
export type ConcreteHaikuMood = Exclude<HaikuMood, 'any'>;

export type HaikuCardStyle = 'washi' | 'minimal' | 'ink';

export interface WordSyllableInfo {
  word: string;
  syllables: number;
}

export interface LineSyllableAnalysis {
  text: string;
  words: WordSyllableInfo[];
  total: number;
  target: number;
  isValid: boolean;
}

export interface HaikuAnalysis {
  lines: [LineSyllableAnalysis, LineSyllableAnalysis, LineSyllableAnalysis];
  totalSyllables: number;
  isStrict575: boolean;
}

export interface GeneratedHaiku {
  lines: [string, string, string];
  theme: ConcreteHaikuTheme;
  mood: ConcreteHaikuMood;
  keywordUsed: boolean;
}

interface CuratedLine {
  text: string;
  mood: ConcreteHaikuMood;
}

interface ThemeBank {
  line1: readonly CuratedLine[];
  line2: readonly CuratedLine[];
  line3: readonly CuratedLine[];
}

export const CONCRETE_THEMES: readonly ConcreteHaikuTheme[] = [
  'spring',
  'summer',
  'autumn',
  'winter',
  'nature',
  'tech',
  'humor',
];

export const TARGET_SYLLABLES: readonly [5, 7, 5] = [5, 7, 5];

/**
 * Curated syllable override dictionary for irregular English words, poetic vocabulary,
 * Japanese loanwords, and modern tech terms where vowel-cluster heuristics can drift.
 */
const SYLLABLE_OVERRIDES: Record<string, number> = {
  // Poetic & Japanese terms
  haiku: 2,
  tanka: 2,
  senryu: 2,
  kigo: 2,
  kireji: 3,
  basho: 2,
  origami: 4,
  sakura: 3,
  bonsai: 2,
  washi: 2,
  carrying: 3,
  echoing: 3,
  swaying: 2,
  playing: 2,
  flying: 2,
  crying: 2,
  trying: 2,
  drying: 2,
  dryer: 2,
  cyan: 2,
  iced: 1,
  scarecrow: 2,
  guard: 1,
  guards: 1,
  guarding: 2,
  rattling: 3,
  takeout: 2,
  sweatpants: 2,
  optional: 3,
  poem: 2,
  poems: 2,
  poet: 2,
  poets: 2,
  poetry: 3,
  quiet: 2,
  quietly: 3,
  silence: 2,
  silent: 2,
  fire: 2,
  fires: 2,
  firefly: 3,
  fireflies: 3,
  campfire: 2,
  wildfire: 2,
  flower: 2,
  flowers: 2,
  hour: 2,
  hours: 2,
  our: 1,
  sour: 2,
  power: 2,
  tower: 2,
  shower: 2,
  showers: 2,
  evening: 2,
  evenings: 2,
  every: 2,
  everyday: 3,
  everyone: 3,
  everything: 3,
  everywhere: 3,
  different: 2,
  favorite: 3,
  memory: 3,
  memories: 3,
  mystery: 3,
  business: 2,
  camera: 2,
  chocolate: 2,
  orange: 2,
  oranges: 3,
  emerald: 3,
  silver: 2,
  golden: 2,
  crimson: 2,
  amber: 2,
  indigo: 3,
  violet: 3,
  velvet: 2,
  peony: 3,
  peonies: 3,
  iris: 2,
  camellia: 4,
  wisteria: 4,
  chrysanthemum: 4,
  maple: 2,
  willow: 2,
  bamboo: 2,
  cedar: 2,
  pinecone: 2,
  acorn: 2,
  petal: 2,
  petals: 2,
  blossom: 2,
  blossoms: 2,
  meadow: 2,
  meadows: 2,
  orchard: 2,
  garden: 2,
  forest: 2,
  mountain: 2,
  mountains: 2,
  valley: 2,
  river: 2,
  rivers: 2,
  ocean: 2,
  oceans: 2,
  harbor: 2,
  island: 2,
  glacier: 2,
  canyon: 2,
  horizon: 3,
  twilight: 2,
  midnight: 2,
  daylight: 2,
  sunlight: 2,
  moonlight: 2,
  starlight: 2,
  lantern: 2,
  lanterns: 2,
  shadow: 2,
  shadows: 2,
  rainbow: 2,
  drizzle: 2,
  puddle: 2,
  puddles: 2,
  ripple: 2,
  ripples: 2,
  pebble: 2,
  pebbles: 2,
  icicle: 3,
  icicles: 3,
  snowflake: 2,
  snowflakes: 2,
  snowfall: 2,
  rainfall: 2,
  raindrop: 2,
  raindrops: 2,
  dewdrop: 2,
  dewdrops: 2,
  thunder: 2,
  lightning: 2,
  breeze: 1,
  breezes: 2,
  leaves: 1,
  waves: 1,
  skies: 1,
  flies: 1,
  cries: 1,
  sighs: 1,
  eyes: 1,
  breathe: 1,
  breathes: 1,
  clothes: 1,
  through: 1,
  though: 1,
  thought: 1,
  thoughts: 1,
  earth: 1,
  warmth: 1,
  hearth: 1,
  world: 1,
  wild: 1,
  child: 1,
  mild: 1,
  smile: 1,
  smiles: 1,
  while: 1,
  mile: 1,
  blue: 1,
  true: 1,
  hue: 1,
  hues: 1,
  dew: 1,
  few: 1,
  new: 1,
  view: 1,
  queue: 1,
  choir: 2,
  rhythm: 2,
  people: 2,
  little: 2,
  gentle: 2,
  purple: 2,
  sparkle: 2,
  sparkles: 2,
  twinkle: 2,
  twinkles: 2,
  rustle: 2,
  rustles: 2,
  whistle: 2,
  whistles: 2,
  crackle: 2,
  crackles: 2,
  candle: 2,
  candles: 2,
  temple: 2,
  temples: 2,
  kettle: 2,
  kettles: 2,
  cradle: 2,
  cradles: 2,
  bottle: 2,
  bottles: 2,
  noodle: 2,
  noodles: 2,
  bicycle: 3,
  icily: 3,
  cicada: 3,
  cicadas: 3,
  dragonfly: 3,
  butterfly: 3,
  sparrow: 2,
  sparrows: 2,
  swallow: 2,
  swallows: 2,
  heron: 2,
  crane: 1,
  cranes: 1,
  robin: 2,
  cricket: 2,
  crickets: 2,
  beetle: 2,
  squirrel: 2,
  squirrels: 2,
  rabbit: 2,
  turtle: 2,
  whale: 1,
  whales: 1,
  // Tech, city & humor vocabulary
  wifi: 2,
  email: 2,
  emails: 2,
  emoji: 3,
  emojis: 3,
  pixel: 2,
  pixels: 2,
  cursor: 2,
  cursors: 2,
  browser: 2,
  browsers: 2,
  server: 2,
  servers: 2,
  router: 2,
  laptop: 2,
  keyboard: 2,
  screen: 1,
  screens: 1,
  code: 1,
  coded: 2,
  coding: 2,
  debug: 2,
  deploy: 2,
  deployed: 2,
  compile: 2,
  compiles: 2,
  compiled: 2,
  binary: 3,
  battery: 3,
  algorithm: 4,
  algorithms: 4,
  silicon: 3,
  neon: 2,
  subway: 2,
  skyline: 2,
  rooftop: 2,
  rooftops: 2,
  sidewalk: 2,
  sidewalks: 2,
  streetlamp: 2,
  streetlamps: 2,
  headlights: 2,
  traffic: 2,
  coffee: 2,
  latte: 2,
  espresso: 3,
  teacup: 2,
  teacups: 2,
  teapot: 2,
  notebook: 2,
  deadline: 2,
  deadlines: 2,
  meeting: 2,
  meetings: 2,
  calendar: 3,
  monday: 2,
  tuesday: 2,
  wednesday: 2,
  thursday: 2,
  friday: 2,
  saturday: 3,
  sunday: 2,
  january: 4,
  february: 4,
  april: 2,
  july: 2,
  august: 2,
  september: 3,
  october: 3,
  november: 3,
  december: 3,
  today: 2,
  tonight: 2,
  tomorrow: 3,
  already: 3,
  always: 2,
  almost: 2,
  maybe: 2,
  away: 2,
  alone: 2,
  along: 2,
  around: 2,
  across: 2,
  above: 2,
  below: 2,
  between: 2,
  beyond: 2,
  beneath: 2,
  within: 2,
  without: 2,
  again: 2,
  against: 2,
  water: 2,
  waters: 2,
  paper: 2,
  winter: 2,
  summer: 2,
  autumn: 2,
  spring: 1,
  morning: 2,
  mornings: 2,
  idea: 3,
  ideas: 3,
  real: 1,
  really: 2,
  create: 2,
  creates: 2,
  created: 3,
  quietude: 3,
  radio: 3,
  video: 3,
  audio: 3,
  studio: 3,
  piano: 3,
  violin: 3,
  lion: 2,
  oasis: 3,
  chaos: 2,
  science: 2,
  giant: 2,
  dial: 2,
  trial: 2,
  aerial: 3,
  cereal: 3,
  material: 4,
  recipe: 3,
  catastrophe: 4,
  anime: 3,
  karaoke: 4,
  pajamas: 3,
  umbrella: 3,
  laundry: 2,
  microwave: 3,
  avocado: 4,
  banana: 3,
  tomato: 3,
  potato: 3,
  pizza: 2,
  donut: 2,
  donuts: 2,
  cookie: 2,
  cookies: 2,
  waffle: 2,
  waffles: 2,
  pancake: 2,
  pancakes: 2,
  taco: 2,
  tacos: 2,
  ramen: 2,
  matcha: 2,
  sushi: 2,
  sofa: 2,
  pillow: 2,
  blanket: 2,
  sweater: 2,
  slippers: 2,
  alarm: 2,
  snooze: 1,
  zoom: 1,
  muted: 2,
  unmuted: 3,
  password: 2,
  passwords: 2,
  update: 2,
  updates: 2,
  reboot: 2,
  buffer: 2,
  buffering: 3,
  loading: 2,
  scrolling: 2,
  typing: 2,
  tab: 1,
  tabs: 1,
  bug: 1,
  bugs: 1,
  cache: 1,
  cached: 1,
  cloud: 1,
  clouds: 1,
  glitch: 1,
  glitches: 2,
  ping: 1,
  pings: 1,
  // Common verbs/adjectives where -ed/-es can trick heuristics
  drifted: 2,
  floated: 2,
  waited: 2,
  melted: 2,
  painted: 2,
  faded: 2,
  shaded: 2,
  folded: 2,
  lifted: 2,
  rested: 2,
  nested: 2,
  dusted: 2,
  frosted: 2,
  misted: 2,
  whispered: 2,
  scattered: 2,
  gathered: 2,
  shimmered: 2,
  glimmered: 2,
  wandered: 2,
  lingered: 2,
  fluttered: 2,
  flickered: 2,
  mirrored: 2,
  covered: 2,
  opened: 2,
  softened: 2,
  quieted: 3,
  awakened: 3,
  glowed: 1,
  flowed: 1,
  slowed: 1,
  showed: 1,
  snowed: 1,
  rained: 1,
  stained: 1,
  spilled: 1,
  chilled: 1,
  stilled: 1,
  filled: 1,
  warmed: 1,
  formed: 1,
  curved: 1,
  carved: 1,
  turned: 1,
  burned: 1,
  blushed: 1,
  hushed: 1,
  brushed: 1,
  rushed: 1,
  watched: 1,
  reached: 1,
  touched: 1,
  danced: 1,
  glanced: 1,
  poured: 1,
  soared: 1,
  roared: 1,
  closed: 1,
  paused: 1,
  glazed: 1,
  dazed: 1,
  blazed: 1,
  crashed: 1,
  flashed: 1,
  clicked: 1,
  blinked: 1,
  typed: 1,
  saved: 1,
  shared: 1,
  scrolled: 1,
  sprawled: 1,
  curled: 1,
  napped: 1,
  slipped: 1,
  dripped: 1,
  sipped: 1,
  stepped: 1,
  stopped: 1,
  dropped: 1,
  hopped: 1,
  wrapped: 1,
  trapped: 1,
  missed: 1,
  kissed: 1,
  baked: 1,
  woke: 1,
  waked: 1,
  // Common words with tricky vowel combinations
  beautiful: 3,
  peaceful: 2,
  careful: 2,
  playful: 2,
  graceful: 2,
  mindful: 2,
  colorful: 3,
  wonderful: 3,
  someone: 2,
  somewhere: 2,
  something: 2,
  sometimes: 2,
  nothing: 2,
  nowhere: 2,
  nobody: 3,
  anyone: 3,
  anything: 3,
  anywhere: 3,
  forever: 3,
  together: 3,
  another: 3,
  weather: 2,
  feather: 2,
  feathers: 2,
  leather: 2,
  heather: 2,
  breath: 1,
  earthly: 2,
  early: 2,
  pearly: 2,
  nearly: 2,
  clearly: 2,
  dearly: 2,
  barely: 2,
  lonely: 2,
  lovely: 2,
  lively: 2,
  safely: 2,
  slowly: 2,
  softly: 2,
  gently: 2,
  brightly: 2,
  lightly: 2,
  sweetly: 2,
  calmly: 2,
  deeply: 2,
  dimly: 2,
  faintly: 2,
  swiftly: 2,
  simply: 2,
  suddenly: 3,
  barefoot: 2,
  somehow: 2,
  outside: 2,
  inside: 2,
  beside: 2,
  riverside: 3,
  hillside: 2,
  lakeside: 2,
  seaside: 2,
  moonlit: 2,
  sunlit: 2,
  starlit: 2,
  rainy: 2,
  snowy: 2,
  cloudy: 2,
  misty: 2,
  foggy: 2,
  windy: 2,
  breezy: 2,
  chilly: 2,
  frosty: 2,
  icy: 2,
  sunny: 2,
  starry: 2,
  dewy: 2,
  sleepy: 2,
  cozy: 2,
  lazy: 2,
  hazy: 2,
  tiny: 2,
  shiny: 2,
  heavy: 2,
  steady: 2,
  ready: 2,
  empty: 2,
  busy: 2,
  noisy: 2,
  pretty: 2,
  hungry: 2,
  angry: 2,
  happy: 2,
  silly: 2,
  funny: 2,
  lucky: 2,
  coffeehouse: 3,
  teahouse: 2,
  greenhouse: 2,
  lighthouse: 2,
  courtyard: 2,
  backyard: 2,
  footsteps: 2,
  footprints: 2,
  heartbeat: 2,
  daydream: 2,
  daydreams: 2,
  wildflower: 3,
  wildflowers: 3,
  sunflower: 3,
  sunflowers: 3,
  waterfall: 3,
  waterfalls: 3,
  evergreen: 3,
  evergreens: 3,
  pinecones: 2,
  seashore: 2,
  driftwood: 2,
  seaweed: 2,
  seashell: 2,
  seashells: 2,
  tidepool: 2,
  tidepools: 2,
  cobblestone: 3,
  steppingstone: 3,
  overcast: 3,
  afterglow: 3,
  undertow: 3,
  overflow: 3,
  overgrown: 3,
  undergrowth: 3,
  nightfall: 2,
  daybreak: 2,
  sunrise: 2,
  sunset: 2,
  sunbeam: 2,
  sunbeams: 2,
  moonbeam: 2,
  moonbeams: 2,
  birdsong: 2,
  windchime: 2,
  windchimes: 2,
  firelight: 2,
  candlelight: 3,
  lanternlight: 3,
  lamplight: 2,
  neonlight: 3,
  cityscape: 3,
  landscape: 2,
  soundscape: 2,
  timepiece: 2,
  masterpiece: 3,
  workday: 2,
  weekday: 2,
  weekend: 2,
  lunchtime: 2,
  bedtime: 2,
  naptime: 2,
  snacktime: 2,
  playtime: 2,
  springtime: 2,
  summertime: 3,
  wintertime: 3,
  autumntime: 3,
  midnighters: 3,
  // Numbers
  zero: 2,
  one: 1,
  two: 1,
  three: 1,
  four: 1,
  five: 1,
  six: 1,
  seven: 2,
  eight: 1,
  nine: 1,
  ten: 1,
  eleven: 3,
  twelve: 1,
  thirteen: 2,
  fourteen: 2,
  fifteen: 2,
  sixteen: 2,
  seventeen: 3,
  eighteen: 2,
  nineteen: 2,
  twenty: 2,
  thirty: 2,
  forty: 2,
  fifty: 2,
  hundred: 2,
  thousand: 2,
};

const DIGIT_SYLLABLES: Record<string, number> = {
  '0': 2,
  '1': 1,
  '2': 1,
  '3': 1,
  '4': 1,
  '5': 1,
  '6': 1,
  '7': 2,
  '8': 1,
  '9': 1,
  '10': 1,
  '11': 3,
  '12': 1,
  '17': 3,
  '20': 2,
  '100': 2,
  '404': 4,
};

/**
 * Count syllables of a single English token using override dictionary + heuristic rules
 * (vowel groups, silent-e, -le endings, -ed/-es suffixes, and hiatus patterns).
 */
export function countWordSyllables(rawWord: string): number {
  const trimmed = rawWord.trim();
  if (!trimmed) return 0;

  // Handle hyphenated words as sum of parts
  if (trimmed.includes('-') || trimmed.includes('–') || trimmed.includes('—')) {
    const parts = trimmed.split(/[-–—]+/).filter(Boolean);
    if (parts.length > 1) {
      return parts.reduce((sum, part) => sum + countWordSyllables(part), 0);
    }
  }

  // Handle pure numeric tokens
  const numericOnly = trimmed.replace(/^[^0-9]+|[^0-9]+$/g, '');
  if (numericOnly && /^\d+$/.test(trimmed.replace(/[,.:%]/g, ''))) {
    const cleanNum = trimmed.replace(/[,.:%]/g, '');
    if (DIGIT_SYLLABLES[cleanNum] !== undefined) return DIGIT_SYLLABLES[cleanNum];
    return cleanNum.split('').reduce((acc, d) => acc + (DIGIT_SYLLABLES[d] ?? 1), 0);
  }

  const cleaned = trimmed
    .toLowerCase()
    .replace(/['’]s$/i, '')
    .replace(/[^a-z]/g, '');

  if (!cleaned) return 0;

  if (SYLLABLE_OVERRIDES[cleaned] !== undefined) {
    return SYLLABLE_OVERRIDES[cleaned];
  }

  if (cleaned.length <= 3) {
    return 1;
  }

  // Handle contractions or common suffixes with base override lookup
  if (cleaned.endsWith('s') && !cleaned.endsWith('ss') && !cleaned.endsWith('us') && !cleaned.endsWith('is')) {
    const singular = cleaned.slice(0, -1);
    if (SYLLABLE_OVERRIDES[singular] !== undefined) {
      // Adding -s after sibilant/e adds a syllable only for -ces, -ges, -ses, -xes, -zes, -ches, -shes
      if (/(?:[csxz]|ch|sh|ge)e?$/.test(singular) && cleaned.endsWith('es')) {
        return SYLLABLE_OVERRIDES[singular] + 1;
      }
      return SYLLABLE_OVERRIDES[singular];
    }
  }

  let word = cleaned;
  let count = 0;

  // Preserve syllabic -le / -les ending after a consonant (e.g. "apple", "gentle", "candles")
  const hasSyllabicLe = /[^aeiouy]les?$/.test(word);

  // Strip trailing silent-e (but not -le after consonant, and not -ee/-ye/-oe)
  if (!hasSyllabicLe && word.endsWith('e') && !/(?:ee|ye|oe|ue|ae)$/.test(word)) {
    word = word.slice(0, -1);
  }

  // Strip silent -ed unless preceded by t or d (e.g. "waited", "faded") or consonant+l ("sparkled")
  if (word.endsWith('ed') && word.length > 4 && !/[td]ed$/.test(word) && !/[^aeiouy]led$/.test(word)) {
    word = word.slice(0, -2);
  }

  // Strip silent -es unless preceded by sibilant
  if (word.endsWith('es') && word.length > 4 && !/(?:s|x|z|ch|sh|c|g)es$/.test(word)) {
    word = word.slice(0, -2);
  }

  // Count vowel groups (a, e, i, o, u, y)
  const vowelGroups = word.match(/[aeiouy]+/g);
  count = vowelGroups ? vowelGroups.length : 0;

  // Adjust for hiatus vowel pairs commonly pronounced as two syllables
  const hiatusMatches = word.match(/(?:ia|io|iu|eo|ua|uo|ii|ao|oi(?=ng)|ayi|oyi|uyi)/g);
  if (hiatusMatches) {
    // Exclude -tion, -sion, -cion, -tious, -cious, -cial, -tial, -qu+vowel, -gu+vowel
    let hiatusBonus = hiatusMatches.length;
    const mergedTion = word.match(/(?:tio|sio|cio|gia|cia|tia|qua|quo|qui|gua|guo|gui)/g);
    if (mergedTion) {
      hiatusBonus = Math.max(0, hiatusBonus - mergedTion.length);
    }
    count += hiatusBonus;
  }

  // Restore syllable for consonant + le when stripping didn't already count it
  if (hasSyllabicLe && !/[aeiouy]$/.test(word)) {
    count += 1;
  }

  return Math.max(1, count);
}

/** Extract word-level syllable breakdown for a single line */
export function analyzeLine(text: string, target: number): LineSyllableAnalysis {
  const rawTokens = text
    .trim()
    .split(/\s+/)
    .filter((tok) => /[a-zA-Z0-9]/.test(tok));

  const words: WordSyllableInfo[] = rawTokens.map((tok) => ({
    word: tok,
    syllables: countWordSyllables(tok),
  }));

  const total = words.reduce((sum, w) => sum + w.syllables, 0);
  return {
    text,
    words,
    total,
    target,
    isValid: total === target,
  };
}

/** Count total syllables in a line */
export function countLineSyllables(text: string): number {
  return analyzeLine(text, 0).total;
}

/** Analyze all 3 lines against traditional 5-7-5 haiku rules */
export function analyzeHaiku(lines: readonly [string, string, string]): HaikuAnalysis {
  const l1 = analyzeLine(lines[0], 5);
  const l2 = analyzeLine(lines[1], 7);
  const l3 = analyzeLine(lines[2], 5);
  const totalSyllables = l1.total + l2.total + l3.total;
  return {
    lines: [l1, l2, l3],
    totalSyllables,
    isStrict575: l1.isValid && l2.isValid && l3.isValid,
  };
}

/**
 * Curated 7-theme poetic line library.
 * Every line1 = 5 syllables, line2 = 7 syllables, line3 = 5 syllables.
 */
export const HAIKU_BANK: Record<ConcreteHaikuTheme, ThemeBank> = {
  spring: {
    line1: [
      { text: 'Pink cherry blossoms', mood: 'calm' },
      { text: 'Warm rain wakes the moss', mood: 'calm' },
      { text: 'First robin sings clear', mood: 'vivid' },
      { text: 'Green shoots pierce the frost', mood: 'vivid' },
      { text: 'Soft petals drifting', mood: 'calm' },
      { text: 'Breeze shakes willow boughs', mood: 'calm' },
      { text: 'Bright plum buds open', mood: 'vivid' },
      { text: 'Melting snow feeds streams', mood: 'reflective' },
      { text: 'Dew clings to new grass', mood: 'calm' },
      { text: 'Bees hum through clover', mood: 'playful' },
      { text: 'Kites climb in blue wind', mood: 'playful' },
      { text: 'Pale dawn warms the hills', mood: 'calm' },
      { text: 'Frog leaps from wet stone', mood: 'playful' },
      { text: 'Sweet jasmine unfolds', mood: 'vivid' },
      { text: 'Cloud shadows race fast', mood: 'vivid' },
      { text: 'April mist lifts slow', mood: 'reflective' },
      { text: 'Sunbeams kiss the pond', mood: 'calm' },
      { text: 'Swallows loop the eaves', mood: 'playful' },
    ],
    line2: [
      { text: 'drifting down a quiet lane', mood: 'calm' },
      { text: 'floating on the garden pond', mood: 'calm' },
      { text: 'painting silver on the stones', mood: 'vivid' },
      { text: 'waking orchards hill by hill', mood: 'vivid' },
      { text: 'carrying the scent of rain', mood: 'reflective' },
      { text: 'dancing past the wooden bridge', mood: 'playful' },
      { text: 'rippling where the carp swim slow', mood: 'calm' },
      { text: 'softening the winter earth', mood: 'reflective' },
      { text: 'brightening the mossy path', mood: 'vivid' },
      { text: 'tumbling through the morning breeze', mood: 'playful' },
      { text: 'resting on a stone lantern', mood: 'calm' },
      { text: 'echoing across the glen', mood: 'reflective' },
      { text: 'shimmering in golden light', mood: 'vivid' },
      { text: 'chasing clouds across the brook', mood: 'playful' },
      { text: 'folding shadows near the gate', mood: 'reflective' },
      { text: 'turning branches white and pink', mood: 'vivid' },
      { text: 'whispering to bamboo shoots', mood: 'calm' },
      { text: 'skipping on the rain-filled creek', mood: 'playful' },
    ],
    line3: [
      { text: 'spring breathes once again', mood: 'calm' },
      { text: 'new light fills the yard', mood: 'vivid' },
      { text: 'winter slips away', mood: 'reflective' },
      { text: 'green returns to stone', mood: 'calm' },
      { text: 'petals snow the path', mood: 'vivid' },
      { text: 'bright wings claim the sky', mood: 'playful' },
      { text: 'soft wind hums a tune', mood: 'playful' },
      { text: 'tea cools in my cup', mood: 'reflective' },
      { text: 'dawn forgets the cold', mood: 'calm' },
      { text: 'earth begins to sing', mood: 'vivid' },
      { text: 'one bell marks the noon', mood: 'reflective' },
      { text: 'puddles hold the sky', mood: 'calm' },
      { text: 'buds burst into song', mood: 'playful' },
      { text: 'warmth stays on my hands', mood: 'reflective' },
      { text: 'gold dust coats the sill', mood: 'vivid' },
      { text: 'children chase the wind', mood: 'playful' },
      { text: 'roots drink deep and slow', mood: 'calm' },
      { text: 'blue skies open wide', mood: 'vivid' },
    ],
  },
  summer: {
    line1: [
      { text: 'Bright sun warms the pier', mood: 'vivid' },
      { text: 'Cicadas sing loud', mood: 'vivid' },
      { text: 'Fireflies glow bright', mood: 'calm' },
      { text: 'Salt spray cools the rocks', mood: 'vivid' },
      { text: 'Tall reeds bend in heat', mood: 'calm' },
      { text: 'Thunder rolls afar', mood: 'reflective' },
      { text: 'Windchimes ring at noon', mood: 'calm' },
      { text: 'Bare feet cross warm sand', mood: 'playful' },
      { text: 'Gold sunflowers lean', mood: 'vivid' },
      { text: 'Crickets tune the dusk', mood: 'calm' },
      { text: 'Cold melon drips sweet', mood: 'playful' },
      { text: 'Dragonfly hovers', mood: 'vivid' },
      { text: 'Storm clouds tower high', mood: 'reflective' },
      { text: 'Lanterns line the quay', mood: 'calm' },
      { text: 'Sea waves comb the shore', mood: 'calm' },
      { text: 'Heat shimmers on stone', mood: 'reflective' },
      { text: 'Splash echoes at dusk', mood: 'playful' },
      { text: 'Green bamboo sways slow', mood: 'calm' },
    ],
    line2: [
      { text: 'glowing over shadowed reeds', mood: 'calm' },
      { text: 'humming through the cedar grove', mood: 'calm' },
      { text: 'flashing gold above the creek', mood: 'vivid' },
      { text: 'cooling every dusty porch', mood: 'reflective' },
      { text: 'laughing down the sunlit pier', mood: 'playful' },
      { text: 'drumming on the tin roof fast', mood: 'vivid' },
      { text: 'drifting past the paper screen', mood: 'calm' },
      { text: 'sparkling on the harbor tide', mood: 'vivid' },
      { text: 'resting where the willows shade', mood: 'calm' },
      { text: 'chasing ripples to the bank', mood: 'playful' },
      { text: 'lingering in twilight air', mood: 'reflective' },
      { text: 'dancing round the festival', mood: 'playful' },
      { text: 'fading as the evening cools', mood: 'reflective' },
      { text: 'gleaming on a lotus leaf', mood: 'vivid' },
      { text: 'sailing on a gentle breeze', mood: 'calm' },
      { text: 'splashing bright beneath the bridge', mood: 'playful' },
      { text: 'hushing all the noisy streets', mood: 'reflective' },
      { text: 'painting amber on the waves', mood: 'vivid' },
    ],
    line3: [
      { text: 'night air smells of pine', mood: 'calm' },
      { text: 'stars wake one by one', mood: 'calm' },
      { text: 'iced tea clinks with joy', mood: 'playful' },
      { text: 'rain cools the warm earth', mood: 'reflective' },
      { text: 'waves erase our steps', mood: 'reflective' },
      { text: 'summer holds its breath', mood: 'calm' },
      { text: 'bright sparks drift away', mood: 'vivid' },
      { text: 'fans stir drowsy air', mood: 'playful' },
      { text: 'salt dries on the dock', mood: 'vivid' },
      { text: 'moonlight floods the porch', mood: 'calm' },
      { text: 'thunder fades to hum', mood: 'reflective' },
      { text: 'crickets claim the night', mood: 'vivid' },
      { text: 'sand stays warm till dark', mood: 'reflective' },
      { text: 'bare feet find the surf', mood: 'playful' },
      { text: 'lanterns light the lane', mood: 'vivid' },
      { text: 'breeze lifts paper chimes', mood: 'calm' },
      { text: 'laughter trails the tide', mood: 'playful' },
      { text: 'dusk turns deep and blue', mood: 'calm' },
    ],
  },
  autumn: {
    line1: [
      { text: 'Red maple leaves fall', mood: 'vivid' },
      { text: 'Crisp wind sweeps the lane', mood: 'reflective' },
      { text: 'Wild geese cross the moon', mood: 'reflective' },
      { text: 'Gold ginkgo drifts down', mood: 'vivid' },
      { text: 'Cool mist cloaks the field', mood: 'calm' },
      { text: 'Acorns tap the roof', mood: 'playful' },
      { text: 'Harvest moon climbs high', mood: 'calm' },
      { text: 'Amber light slants low', mood: 'vivid' },
      { text: 'Dry leaves crunch on stone', mood: 'playful' },
      { text: 'Woodsmoke curls at dusk', mood: 'calm' },
      { text: 'Persimmons glow bright', mood: 'vivid' },
      { text: 'Short days cool the stream', mood: 'reflective' },
      { text: 'Squirrels stash their hoard', mood: 'playful' },
      { text: 'Dusk settles too soon', mood: 'reflective' },
      { text: 'Scarecrow guards dry stalks', mood: 'playful' },
      { text: 'Bronze ferns line the ridge', mood: 'vivid' },
      { text: 'Quiet orchard waits', mood: 'calm' },
      { text: 'Frost rims every leaf', mood: 'reflective' },
    ],
    line2: [
      { text: 'spinning slow across the path', mood: 'calm' },
      { text: 'burning crimson in the sun', mood: 'vivid' },
      { text: 'calling south through silver clouds', mood: 'reflective' },
      { text: 'floating on the dark canal', mood: 'calm' },
      { text: 'tumbling past the garden wall', mood: 'playful' },
      { text: 'scenting air with roasted tea', mood: 'calm' },
      { text: 'piling gold beside the steps', mood: 'vivid' },
      { text: 'whispering that time moves on', mood: 'reflective' },
      { text: 'blanketing the cedar bench', mood: 'calm' },
      { text: 'rustling down the hollow ridge', mood: 'reflective' },
      { text: 'gleaming like small copper coins', mood: 'vivid' },
      { text: 'racing shadows down the hill', mood: 'playful' },
      { text: 'drifting through the open gate', mood: 'calm' },
      { text: 'brightening the misty woods', mood: 'vivid' },
      { text: 'chattering in oak tree tops', mood: 'playful' },
      { text: 'mirroring the amber sky', mood: 'reflective' },
      { text: 'sweeping clean the temple yard', mood: 'calm' },
      { text: 'dancing in a sudden gust', mood: 'playful' },
    ],
    line3: [
      { text: 'autumn folds the year', mood: 'reflective' },
      { text: 'warm tea steams at dusk', mood: 'calm' },
      { text: 'red leaves line the brook', mood: 'vivid' },
      { text: 'sweaters leave the shelf', mood: 'playful' },
      { text: 'chill air sharpens stars', mood: 'calm' },
      { text: 'geese fade into mist', mood: 'reflective' },
      { text: 'gold carpets the trail', mood: 'vivid' },
      { text: 'lanterns guide us home', mood: 'calm' },
      { text: 'boots crunch down the walk', mood: 'playful' },
      { text: 'quiet fills the eaves', mood: 'reflective' },
      { text: 'apples scent the porch', mood: 'vivid' },
      { text: 'long nights draw us near', mood: 'calm' },
      { text: 'wind writes in the leaves', mood: 'reflective' },
      { text: 'sparks rise from the hearth', mood: 'vivid' },
      { text: 'acorns bounce and roll', mood: 'playful' },
      { text: 'dusk glows soft and bronze', mood: 'calm' },
      { text: 'frost hints at first snow', mood: 'reflective' },
      { text: 'scarves bloom down the street', mood: 'playful' },
    ],
  },
  winter: {
    line1: [
      { text: 'White snow hushes pines', mood: 'calm' },
      { text: 'Cold breath clouds the air', mood: 'reflective' },
      { text: 'Frost draws silver ferns', mood: 'vivid' },
      { text: 'Clear ice seals the pond', mood: 'calm' },
      { text: 'Bare boughs hold the moon', mood: 'reflective' },
      { text: 'Kettle hums on stove', mood: 'calm' },
      { text: 'North wind shakes the eaves', mood: 'vivid' },
      { text: 'Snowflakes crown the fence', mood: 'playful' },
      { text: 'Long nights guard the hearth', mood: 'calm' },
      { text: 'Crisp dawn turns pale rose', mood: 'vivid' },
      { text: 'Footprints dot white fields', mood: 'reflective' },
      { text: 'Sparrows puff their wings', mood: 'playful' },
      { text: 'Icicles hang bright', mood: 'vivid' },
      { text: 'Still lake mirrors stars', mood: 'calm' },
      { text: 'Warm wool wraps my neck', mood: 'playful' },
      { text: 'Gray sky drops soft flakes', mood: 'calm' },
      { text: 'Winter sun hangs low', mood: 'reflective' },
      { text: 'Mittens catch the snow', mood: 'playful' },
    ],
    line2: [
      { text: 'blanketing the silent roof', mood: 'calm' },
      { text: 'glittering in pale blue light', mood: 'vivid' },
      { text: 'tracing patterns on the glass', mood: 'vivid' },
      { text: 'slowing every hurried step', mood: 'reflective' },
      { text: 'warming fingers round a mug', mood: 'calm' },
      { text: 'crunching crisp beneath our boots', mood: 'playful' },
      { text: 'drifting past the glowing lamp', mood: 'calm' },
      { text: 'carving shadows on the drift', mood: 'reflective' },
      { text: 'hanging crystals from the roof', mood: 'vivid' },
      { text: 'tumbling in the freezing wind', mood: 'playful' },
      { text: 'turning cedar branches white', mood: 'calm' },
      { text: 'guarding embers in the grate', mood: 'reflective' },
      { text: 'sparkling like a field of glass', mood: 'vivid' },
      { text: 'hopping round the feeder tray', mood: 'playful' },
      { text: 'hushing hills from east to west', mood: 'calm' },
      { text: 'counting hours till the dawn', mood: 'reflective' },
      { text: 'glowing orange through the pane', mood: 'vivid' },
      { text: 'building snowmen by the gate', mood: 'playful' },
    ],
    line3: [
      { text: 'stillness keeps the night', mood: 'calm' },
      { text: 'hearth flames warm the room', mood: 'calm' },
      { text: 'ice gleams sharp and clear', mood: 'vivid' },
      { text: 'winter sleeps in white', mood: 'reflective' },
      { text: 'steam curls from hot soup', mood: 'playful' },
      { text: 'stars shine cold and bright', mood: 'vivid' },
      { text: 'peace rests on the hill', mood: 'calm' },
      { text: 'snow erases tracks', mood: 'reflective' },
      { text: 'red cheeks glow with cold', mood: 'playful' },
      { text: 'one lamp lights the lane', mood: 'calm' },
      { text: 'frost rims window frames', mood: 'vivid' },
      { text: 'seeds wait underground', mood: 'reflective' },
      { text: 'scarves trail in the wind', mood: 'playful' },
      { text: 'deep hush fills the woods', mood: 'calm' },
      { text: 'embers fade to gold', mood: 'reflective' },
      { text: 'cocoa steams indoors', mood: 'playful' },
      { text: 'blue snow greets the sun', mood: 'vivid' },
      { text: 'time stands calm and slow', mood: 'reflective' },
    ],
  },
  nature: {
    line1: [
      { text: 'Still pond holds the moon', mood: 'calm' },
      { text: 'Moss climbs temple stone', mood: 'calm' },
      { text: 'Mist veils mountain peaks', mood: 'reflective' },
      { text: 'River carves the rock', mood: 'reflective' },
      { text: 'Tall pines frame the sky', mood: 'vivid' },
      { text: 'Lone crane folds its wings', mood: 'calm' },
      { text: 'Ocean breathes on sand', mood: 'calm' },
      { text: 'Starlight dusts the ridge', mood: 'vivid' },
      { text: 'Bamboo bends in wind', mood: 'reflective' },
      { text: 'Small brook laughs past stones', mood: 'playful' },
      { text: 'Cloud drifts past the peak', mood: 'calm' },
      { text: 'Dew beads on a web', mood: 'vivid' },
      { text: 'Heron waits in reeds', mood: 'calm' },
      { text: 'Sun breaks through dark pines', mood: 'vivid' },
      { text: 'Pebble sinks in green', mood: 'reflective' },
      { text: 'Wind combs meadow grass', mood: 'playful' },
      { text: 'Old oak keeps its shade', mood: 'reflective' },
      { text: 'Tide pools mirror clouds', mood: 'vivid' },
    ],
    line2: [
      { text: 'rippling once then growing still', mood: 'calm' },
      { text: 'listening to wind and stone', mood: 'reflective' },
      { text: 'flowing clear through cedar shade', mood: 'calm' },
      { text: 'shining bright with morning dew', mood: 'vivid' },
      { text: 'teaching patience to the shore', mood: 'reflective' },
      { text: 'skipping light across the pool', mood: 'playful' },
      { text: 'drifting slow beyond the ridge', mood: 'calm' },
      { text: 'weaving gold between the trunks', mood: 'vivid' },
      { text: 'resting in the quiet air', mood: 'calm' },
      { text: 'carrying a fallen leaf', mood: 'reflective' },
      { text: 'chasing ripples down the bend', mood: 'playful' },
      { text: 'glowing green in filtered light', mood: 'vivid' },
      { text: 'echoing one distant bell', mood: 'reflective' },
      { text: 'swaying without breaking once', mood: 'calm' },
      { text: 'dancing over polished rocks', mood: 'playful' },
      { text: 'silvering the valley floor', mood: 'vivid' },
      { text: 'breathing with the rising tide', mood: 'calm' },
      { text: 'holding heaven in a drop', mood: 'reflective' },
    ],
    line3: [
      { text: 'mind grows clear and still', mood: 'calm' },
      { text: 'nothing left to chase', mood: 'reflective' },
      { text: 'water finds its way', mood: 'reflective' },
      { text: 'stone remembers rain', mood: 'calm' },
      { text: 'light spills through the pines', mood: 'vivid' },
      { text: 'one breath fills the glen', mood: 'calm' },
      { text: 'waves return to sea', mood: 'reflective' },
      { text: 'green wings flash and gone', mood: 'vivid' },
      { text: 'brook hums its old song', mood: 'playful' },
      { text: 'silence speaks enough', mood: 'calm' },
      { text: 'clouds dissolve in blue', mood: 'vivid' },
      { text: 'moss softens the path', mood: 'calm' },
      { text: 'roots hold fast in earth', mood: 'reflective' },
      { text: 'breeze plays in the reeds', mood: 'playful' },
      { text: 'moon floats unbroken', mood: 'calm' },
      { text: 'sun crowns distant peaks', mood: 'vivid' },
      { text: 'leaves dance with the stream', mood: 'playful' },
      { text: 'here is all we need', mood: 'reflective' },
    ],
  },
  tech: {
    line1: [
      { text: 'Neon wets the street', mood: 'vivid' },
      { text: 'Cursor blinks alone', mood: 'reflective' },
      { text: 'Clean code builds at dusk', mood: 'calm' },
      { text: 'Subway hums below', mood: 'calm' },
      { text: 'Blue screens light the room', mood: 'reflective' },
      { text: 'Pixels wake at dawn', mood: 'vivid' },
      { text: 'Quiet server hums', mood: 'calm' },
      { text: 'City towers glow', mood: 'vivid' },
      { text: 'Green tests pass at last', mood: 'playful' },
      { text: 'Streetlamps frame the mist', mood: 'calm' },
      { text: 'Keyboard clicks like rain', mood: 'calm' },
      { text: 'Headlights streak the bridge', mood: 'vivid' },
      { text: 'WiFi drops again', mood: 'playful' },
      { text: 'Rooftop cranes stand still', mood: 'reflective' },
      { text: 'Coffee fuels the sprint', mood: 'playful' },
      { text: 'Glass reflects the clouds', mood: 'vivid' },
      { text: 'Night train glides on steel', mood: 'calm' },
      { text: 'Zero bugs tonight', mood: 'playful' },
    ],
    line2: [
      { text: 'glowing on the rainy glass', mood: 'vivid' },
      { text: 'waiting for a single thought', mood: 'reflective' },
      { text: 'humming softly in the dark', mood: 'calm' },
      { text: 'racing signals through the night', mood: 'vivid' },
      { text: 'merging cleanly into main', mood: 'playful' },
      { text: 'mirroring the skyline lights', mood: 'vivid' },
      { text: 'folding hours into lines', mood: 'reflective' },
      { text: 'gliding past the quiet blocks', mood: 'calm' },
      { text: 'chasing one elusive bug', mood: 'playful' },
      { text: 'painting cyan on the desk', mood: 'vivid' },
      { text: 'drifting through the copper wire', mood: 'reflective' },
      { text: 'pausing while the kettle boils', mood: 'calm' },
      { text: 'shipping right before the bell', mood: 'playful' },
      { text: 'lighting every crosswalk stripe', mood: 'vivid' },
      { text: 'keeping watch while cities sleep', mood: 'calm' },
      { text: 'counting packets one by one', mood: 'reflective' },
      { text: 'spinning up a fresh deploy', mood: 'playful' },
      { text: 'shimmering in midnight rain', mood: 'vivid' },
    ],
    line3: [
      { text: 'laptop folds to sleep', mood: 'calm' },
      { text: 'green lights mark the build', mood: 'playful' },
      { text: 'dawn meets neon pink', mood: 'vivid' },
      { text: 'silence fills the desk', mood: 'calm' },
      { text: 'city slows its pulse', mood: 'reflective' },
      { text: 'coffee warms my hands', mood: 'calm' },
      { text: 'ships sail on clean code', mood: 'playful' },
      { text: 'red tail lights dissolve', mood: 'vivid' },
      { text: 'tabs close one by one', mood: 'reflective' },
      { text: 'stars outshine the screen', mood: 'reflective' },
      { text: 'ping returns in peace', mood: 'playful' },
      { text: 'rain cools hot concrete', mood: 'calm' },
      { text: 'skyline turns to gold', mood: 'vivid' },
      { text: 'save and step outside', mood: 'reflective' },
      { text: 'all tests smile in green', mood: 'playful' },
      { text: 'streetlamps dim at six', mood: 'calm' },
      { text: 'bright glass greets the sun', mood: 'vivid' },
      { text: 'night shifts into day', mood: 'reflective' },
    ],
  },
  humor: {
    line1: [
      { text: 'Alarm rings at six', mood: 'playful' },
      { text: 'Cat sits on my keys', mood: 'playful' },
      { text: 'Coffee cup is dry', mood: 'reflective' },
      { text: 'Monday strikes again', mood: 'playful' },
      { text: 'One sock went missing', mood: 'playful' },
      { text: 'Fridge light greets my face', mood: 'vivid' },
      { text: 'Fifty open tabs', mood: 'playful' },
      { text: 'Meeting could be mail', mood: 'playful' },
      { text: 'Snooze wins one more round', mood: 'calm' },
      { text: 'Pizza cools too fast', mood: 'vivid' },
      { text: 'Dog steals my warm spot', mood: 'playful' },
      { text: 'Password fails again', mood: 'reflective' },
      { text: 'Laundry mountain grows', mood: 'vivid' },
      { text: 'Brain stalls before nine', mood: 'reflective' },
      { text: 'Toast lands butter down', mood: 'playful' },
      { text: 'Mic stays stuck on mute', mood: 'playful' },
      { text: 'Nap calls from the couch', mood: 'calm' },
      { text: 'Snack jar echoes loud', mood: 'vivid' },
    ],
    line2: [
      { text: 'staring back with zero shame', mood: 'playful' },
      { text: 'typing nonsense in my chat', mood: 'playful' },
      { text: 'testing all my morning grace', mood: 'reflective' },
      { text: 'hiding where the dryer eats', mood: 'playful' },
      { text: 'glowing at two in the night', mood: 'vivid' },
      { text: 'draining all my laptop charge', mood: 'playful' },
      { text: 'stretching past the midday bell', mood: 'reflective' },
      { text: 'whispering just five more ticks', mood: 'calm' },
      { text: 'vanishing before I blink', mood: 'vivid' },
      { text: 'claiming every pillow fort', mood: 'playful' },
      { text: 'asking for a symbol now', mood: 'reflective' },
      { text: 'towering beside the chair', mood: 'vivid' },
      { text: 'searching for a second mug', mood: 'reflective' },
      { text: 'laughing at my tidy plans', mood: 'playful' },
      { text: 'nodding while I talk to air', mood: 'playful' },
      { text: 'calling softly through the mist', mood: 'calm' },
      { text: 'rattling one lonely crumb', mood: 'vivid' },
      { text: 'plotting chaos on the rug', mood: 'playful' },
    ],
    line3: [
      { text: 'brew another pot', mood: 'playful' },
      { text: 'send help and warm tea', mood: 'calm' },
      { text: 'friday seems so far', mood: 'reflective' },
      { text: 'cats still rule this house', mood: 'playful' },
      { text: 'close the fridge and sigh', mood: 'reflective' },
      { text: 'hit snooze once again', mood: 'calm' },
      { text: 'snacks restore the peace', mood: 'vivid' },
      { text: 'sweatpants win today', mood: 'playful' },
      { text: 'order takeout now', mood: 'vivid' },
      { text: 'try again at noon', mood: 'reflective' },
      { text: 'dog earns one more treat', mood: 'playful' },
      { text: 'blankets win today', mood: 'calm' },
      { text: 'reset password five', mood: 'playful' },
      { text: 'fold it next weekend', mood: 'reflective' },
      { text: 'cheese fixes most woes', mood: 'vivid' },
      { text: 'unmute and repeat', mood: 'playful' },
      { text: 'couch holds me in peace', mood: 'calm' },
      { text: 'cake solves everything', mood: 'vivid' },
    ],
  },
};

/**
 * Verified poetic frame templates keyed by REMAINING syllables needed around `{kw}`.
 * Every candidate is double-checked with `countLineSyllables(candidate) === target`.
 */
const LINE5_FRAMES: Record<number, readonly string[]> = {
  0: ['{kw}'],
  1: ['Soft {kw}', 'Still {kw}', 'Warm {kw}', 'Bright {kw}', 'Cool {kw}', 'Pale {kw}', '{kw} blooms', '{kw} waits', '{kw} glows'],
  2: ['Quiet {kw}', 'Gentle {kw}', 'Golden {kw}', 'Silver {kw}', 'Soft {kw} glows', 'Pale {kw} drifts', 'Warm {kw} stays', '{kw} lingers', '{kw} returns'],
  3: ['Soft {kw} in dusk', 'Still {kw} at dawn', 'Bright {kw} wakes slow', 'Quiet {kw} waits', 'Gentle {kw} drifts', 'Cool {kw} greets night', '{kw} holds the light', '{kw} fills the air'],
  4: ['Soft {kw} drifts away', 'Quiet {kw} holds the night', 'Golden {kw} greets the dawn', 'Gentle {kw} fills the breeze', 'Still {kw} rests in light', 'Pale {kw} wakes the hills', '{kw} lingers in the mist'],
};

const LINE7_FRAMES: Record<number, readonly string[]> = {
  0: ['{kw}'],
  1: ['Soft {kw}', 'Warm {kw}', 'Still {kw}', '{kw} glows', '{kw} waits'],
  2: ['Quiet {kw}', 'Gentle {kw}', 'Golden {kw}', 'Silver {kw}', 'drifting {kw}', 'glowing {kw}'],
  3: ['drifting near {kw}', 'glowing on {kw}', 'resting by {kw}', 'whispering {kw}', 'shadowed by {kw}'],
  4: ['drifting past the {kw}', 'glowing near the {kw}', 'resting on the {kw}', 'listening to {kw}', 'softly holding {kw}', 'following the {kw}'],
  5: ['drifting past a quiet {kw}', 'glowing softly on the {kw}', 'resting where the {kw} waits', 'whispering across the {kw}', 'mirroring the silver {kw}'],
  6: ['drifting softly past the {kw}', 'glowing warm beside the {kw}', 'whispering across the {kw}', 'shimmering above the {kw}', 'floating gently near the {kw}', 'waiting softly for the {kw}'],
};

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function capitalizeFirst(line: string): string {
  const trimmed = line.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Attempt to weave a custom keyword cleanly into a line matching `target` syllables (5 or 7).
 * First looks for existing curated lines containing the keyword; otherwise builds a verified frame.
 */
export function buildKeywordLine(
  keyword: string,
  target: 5 | 7,
  themePool: readonly ConcreteHaikuTheme[],
  lineIndex: 0 | 1 | 2,
  excludeLine?: string
): string | null {
  const cleanKw = keyword.trim().replace(/\s+/g, ' ');
  if (!cleanKw) return null;

  // 1. Check curated lines containing the exact keyword
  const kwLower = cleanKw.toLowerCase();
  const matchingCurated: string[] = [];
  for (const theme of themePool) {
    const bank = HAIKU_BANK[theme];
    const lines = lineIndex === 0 ? bank.line1 : lineIndex === 1 ? bank.line2 : bank.line3;
    for (const entry of lines) {
      if (
        entry.text.toLowerCase().includes(kwLower) &&
        entry.text !== excludeLine &&
        countLineSyllables(entry.text) === target
      ) {
        matchingCurated.push(entry.text);
      }
    }
  }
  if (matchingCurated.length > 0) {
    return pickRandom(matchingCurated);
  }

  // 2. Construct from verified syllable frames
  const kwSyllables = countLineSyllables(cleanKw);
  if (kwSyllables <= 0 || kwSyllables > target) return null;

  const remaining = target - kwSyllables;
  const frames = target === 5 ? LINE5_FRAMES[remaining] : LINE7_FRAMES[remaining];
  if (!frames || frames.length === 0) return null;

  const kwText = lineIndex === 0 ? cleanKw.toLowerCase() : cleanKw.toLowerCase();
  const candidates: string[] = [];

  for (const tpl of frames) {
    const raw = tpl.replace('{kw}', kwText).replace(/\s+/g, ' ').trim();
    const formatted = lineIndex === 0 ? capitalizeFirst(raw) : raw.toLowerCase();
    if (formatted !== excludeLine && countLineSyllables(formatted) === target) {
      candidates.push(formatted);
    }
  }

  if (candidates.length === 0) return null;
  return pickRandom(candidates);
}

function getFilteredCuratedLines(
  theme: ConcreteHaikuTheme,
  lineIndex: 0 | 1 | 2,
  mood: HaikuMood,
  excludeLine?: string
): readonly CuratedLine[] {
  const bank = HAIKU_BANK[theme];
  const all = lineIndex === 0 ? bank.line1 : lineIndex === 1 ? bank.line2 : bank.line3;
  const byMood = mood === 'any' ? all : all.filter((item) => item.mood === mood);
  const pool = byMood.length > 0 ? byMood : all;
  const withoutExcluded = excludeLine ? pool.filter((item) => item.text !== excludeLine) : pool;
  return withoutExcluded.length > 0 ? withoutExcluded : pool;
}

/**
 * Generate a strictly verified 5-7-5 haiku while respecting locked lines, theme, mood, and optional custom keyword.
 */
export function generateHaiku(options: {
  theme: HaikuTheme;
  mood: HaikuMood;
  keyword?: string;
  currentLines?: readonly [string, string, string];
  locked?: readonly [boolean, boolean, boolean];
}): GeneratedHaiku {
  const resolvedTheme: ConcreteHaikuTheme =
    options.theme === 'all' ? pickRandom(CONCRETE_THEMES) : options.theme;

  const locked = options.locked ?? [false, false, false];
  const current = options.currentLines ?? ['', '', ''];
  const cleanKw = (options.keyword ?? '').trim();

  // Decide which unlocked line (if any) will receive the custom keyword
  let keywordLineIdx: 0 | 1 | 2 | null = null;
  let keywordLineText: string | null = null;

  if (cleanKw) {
    const unlockedIndices = ([0, 1, 2] as const).filter((idx) => !locked[idx]);
    // Prefer line 2 if keyword has > 4 syllables, otherwise any unlocked line
    const kwSyl = countLineSyllables(cleanKw);
    const orderedCandidates: Array<0 | 1 | 2> =
      kwSyl >= 5
        ? [...unlockedIndices.filter((i) => i === 1), ...unlockedIndices.filter((i) => i !== 1)]
        : unlockedIndices;

    const searchThemes: readonly ConcreteHaikuTheme[] =
      options.theme === 'all' ? CONCRETE_THEMES : [resolvedTheme];

    if (orderedCandidates.length > 0) {
      // Pick randomly among valid candidate indices so keyword placement varies naturally
      const viable: Array<{ idx: 0 | 1 | 2; text: string }> = [];
      for (const idx of orderedCandidates) {
        const target = TARGET_SYLLABLES[idx];
        const built = buildKeywordLine(cleanKw, target, searchThemes, idx, current[idx]);
        if (built) {
          viable.push({ idx, text: built });
        }
      }
      if (viable.length > 0) {
        const chosen = pickRandom(viable);
        keywordLineIdx = chosen.idx;
        keywordLineText = chosen.text;
      }
    }
  }

  const lines: [string, string, string] = ['', '', ''];
  let chosenMood: ConcreteHaikuMood = options.mood === 'any' ? 'calm' : options.mood;

  for (const idx of [0, 1, 2] as const) {
    if (locked[idx] && current[idx].trim().length > 0) {
      lines[idx] = current[idx];
      continue;
    }
    if (keywordLineIdx === idx && keywordLineText) {
      lines[idx] = keywordLineText;
      continue;
    }
    const candidates = getFilteredCuratedLines(resolvedTheme, idx, options.mood, current[idx]);
    const picked = pickRandom(candidates);
    lines[idx] = picked.text;
    if (idx === 0) chosenMood = picked.mood;
  }

  return {
    lines,
    theme: resolvedTheme,
    mood: chosenMood,
    keywordUsed: keywordLineIdx !== null,
  };
}

/** Reroll a single line (0 = 5 syl, 1 = 7 syl, 2 = 5 syl) with strict syllable verification */
export function rerollSingleLine(options: {
  lineIndex: 0 | 1 | 2;
  theme: HaikuTheme;
  mood: HaikuMood;
  currentLine: string;
  keyword?: string;
}): string {
  const resolvedTheme: ConcreteHaikuTheme =
    options.theme === 'all' ? pickRandom(CONCRETE_THEMES) : options.theme;

  const cleanKw = (options.keyword ?? '').trim();
  if (cleanKw) {
    const target = TARGET_SYLLABLES[options.lineIndex];
    const searchThemes: readonly ConcreteHaikuTheme[] =
      options.theme === 'all' ? CONCRETE_THEMES : [resolvedTheme];
    const built = buildKeywordLine(cleanKw, target, searchThemes, options.lineIndex, options.currentLine);
    if (built) return built;
  }

  const candidates = getFilteredCuratedLines(
    resolvedTheme,
    options.lineIndex,
    options.mood,
    options.currentLine
  );
  return pickRandom(candidates).text;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Build a self-contained visual SVG poetry card (900x540) in Washi, Minimal, or Zen Ink style */
export function buildHaikuCardSvg(options: {
  lines: readonly [string, string, string];
  style: HaikuCardStyle;
  themeLabel: string;
  syllableTag: string;
}): string {
  const [l1, l2, l3] = options.lines.map((l) => escapeXml(l.trim()));
  const themeLabel = escapeXml(options.themeLabel);
  const syllableTag = escapeXml(options.syllableTag);

  const palettes: Record<
    HaikuCardStyle,
    {
      bg: string;
      border: string;
      innerBorder: string;
      text: string;
      muted: string;
      accent: string;
      sealFill: string;
      sealText: string;
      font: string;
    }
  > = {
    washi: {
      bg: '#FBF7EE',
      border: '#E5D8BF',
      innerBorder: '#EFE5D1',
      text: '#2B241D',
      muted: '#7E6E5B',
      accent: '#B9382C',
      sealFill: '#B9382C',
      sealText: '#FBF7EE',
      font: "Georgia, 'Times New Roman', serif",
    },
    minimal: {
      bg: '#FFFFFF',
      border: '#E2E8F0',
      innerBorder: '#F1F5F9',
      text: '#0F172A',
      muted: '#64748B',
      accent: '#2563EB',
      sealFill: '#EFF6FF',
      sealText: '#1D4ED8',
      font: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    },
    ink: {
      bg: '#161B26',
      border: '#2D3748',
      innerBorder: '#232B3A',
      text: '#F8FAFC',
      muted: '#94A3B8',
      accent: '#D4AF37',
      sealFill: '#D4AF37',
      sealText: '#161B26',
      font: "Georgia, 'Times New Roman', serif",
    },
  };

  const p = palettes[options.style];

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 540" width="900" height="540" role="img" aria-label="${l1} / ${l2} / ${l3}">
  <rect x="0" y="0" width="900" height="540" rx="24" fill="${p.bg}" />
  <rect x="18" y="18" width="864" height="504" rx="18" fill="none" stroke="${p.border}" stroke-width="2" />
  <rect x="30" y="30" width="840" height="480" rx="12" fill="none" stroke="${p.innerBorder}" stroke-width="1" />
  <line x1="88" y1="150" x2="88" y2="390" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" opacity="0.7" />
  <text x="128" y="218" fill="${p.text}" font-family="${p.font}" font-size="38" font-weight="400" letter-spacing="0.4">${l1}</text>
  <text x="128" y="286" fill="${p.text}" font-family="${p.font}" font-size="38" font-weight="400" letter-spacing="0.4">${l2}</text>
  <text x="128" y="354" fill="${p.text}" font-family="${p.font}" font-size="38" font-weight="400" letter-spacing="0.4">${l3}</text>
  <rect x="760" y="76" width="64" height="64" rx="10" fill="${p.sealFill}" />
  <text x="792" y="116" text-anchor="middle" fill="${p.sealText}" font-family="Georgia, serif" font-size="24" font-weight="700">俳</text>
  <text x="128" y="454" fill="${p.muted}" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="500">${themeLabel}</text>
  <text x="824" y="454" text-anchor="end" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, monospace" font-size="16">${syllableTag} · randomgroup.org</text>
</svg>`;
}
