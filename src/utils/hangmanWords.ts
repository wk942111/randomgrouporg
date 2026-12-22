import { createPrivateHash } from '@/utils/privateHash';
import { shuffle } from '@/utils/random';

export type HangmanCategory =
  | 'animals'
  | 'countries'
  | 'science'
  | 'food'
  | 'everyday'
  | 'academic';

export type HangmanFilter = 'all' | HangmanCategory;

export type MaxMistakes = 6 | 8 | 10;

export interface HangmanEntry {
  word: string;
  hint: string;
  category: HangmanCategory;
}

export interface CustomChallengePayload {
  /** Normalized secret word or phrase (uppercase A-Z, spaces, hyphens) */
  w: string;
  /** Optional clue text */
  h?: string;
  /** Allowed mistakes (6, 8, or 10) */
  m?: MaxMistakes;
}

/** Standard English corpus letter frequency order (most frequent first) */
export const ENGLISH_LETTER_FREQUENCY: readonly string[] = [
  'E', 'T', 'A', 'O', 'I', 'N', 'S', 'H', 'R', 'D', 'L', 'C', 'U',
  'M', 'W', 'F', 'G', 'Y', 'P', 'B', 'V', 'K', 'J', 'X', 'Q', 'Z',
];

export const KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const HANGMAN_CATEGORIES: readonly HangmanCategory[] = [
  'animals',
  'countries',
  'science',
  'food',
  'everyday',
  'academic',
];

const RAW_WORD_BANK: Record<HangmanCategory, readonly [string, string][]> = {
  animals: [
    ['PENGUIN', 'Flightless bird suited for icy waters'],
    ['DOLPHIN', 'Intelligent marine mammal that uses echolocation'],
    ['GIRAFFE', 'Tallest land mammal with a long spotted neck'],
    ['OCTOPUS', 'Eight-armed sea creature capable of camouflage'],
    ['CHEETAH', 'Fastest land sprinter on the African savanna'],
    ['KANGAROO', 'Australian marsupial that travels by hopping'],
    ['FLAMINGO', 'Tall pink wading bird that balances on one leg'],
    ['HEDGEHOG', 'Small nocturnal mammal covered in protective spines'],
    ['CHAMELEON', 'Color-changing lizard with independently moving eyes'],
    ['PLATYPUS', 'Egg-laying mammal with a duck-like bill'],
    ['ALBATROSS', 'Ocean bird with one of the widest wingspans'],
    ['MEERKAT', 'Desert mammal famous for standing upright on lookout'],
    ['PANTHER', 'Stealthy dark-coated big cat'],
    ['NARWHAL', 'Arctic whale known for its long spiral tusk'],
    ['PEACOCK', 'Bird famous for displaying iridescent tail feathers'],
    ['WALRUS', 'Whiskered Arctic marine mammal with long tusks'],
    ['SCORPION', 'Desert arachnid with pincers and a curved stinger'],
    ['PELICAN', 'Coastal bird with a large throat pouch for fishing'],
    ['CARIBOU', 'Migratory northern deer also called reindeer'],
    ['ARMADILLO', 'Burrowing mammal armored with bony plates'],
    ['DRAGONFLY', 'Agile insect with two pairs of transparent wings'],
    ['JELLYFISH', 'Translucent drifting sea creature with trailing tentacles'],
    ['CAPYBARA', 'Largest living rodent native to South America'],
    ['WOLVERINE', 'Stocky, fierce northern member of the weasel family'],
    ['GAZELLE', 'Swift, graceful antelope of open plains'],
    ['MANATEE', 'Gentle aquatic herbivore nicknamed the sea cow'],
  ],
  countries: [
    ['PORTUGAL', 'Iberian nation famed for pastel de nata and Atlantic coasts'],
    ['JAPAN', 'East Asian island nation known as the Land of the Rising Sun'],
    ['BRAZIL', 'Largest country in South America and home to the Amazon'],
    ['ICELAND', 'Nordic island of glaciers, geysers, and volcanoes'],
    ['MOROCCO', 'North African kingdom bordering the Sahara and the Atlantic'],
    ['THAILAND', 'Southeast Asian nation famous for temples and street food'],
    ['CANADA', 'Second-largest country by land area, spanning six time zones'],
    ['NORWAY', 'Scandinavian country renowned for deep coastal fjords'],
    ['MEXICO', 'North American nation rich in Aztec and Maya heritage'],
    ['GREECE', 'Mediterranean birthplace of democracy and the Olympics'],
    ['VIETNAM', 'Long coastal nation in Southeast Asia famed for Ha Long Bay'],
    ['AUSTRIA', 'Alpine European country celebrated for classical music'],
    ['CHILE', 'Long narrow South American nation stretching along the Andes'],
    ['KENYA', 'East African country famous for wildlife safaris'],
    ['FINLAND', 'Nordic land of thousands of lakes and saunas'],
    ['PERU', 'Andean nation home to the ancient citadel of Machu Picchu'],
    ['CROATIA', 'Adriatic country known for walled coastal towns and islands'],
    ['SWEDEN', 'Scandinavian kingdom of archipelagos and northern forests'],
    ['IRELAND', 'Lush Atlantic island nicknamed the Emerald Isle'],
    ['EGYPT', 'Nile River nation home to the Great Pyramids of Giza'],
    ['MALAYSIA', 'Southeast Asian nation spanning a peninsula and Borneo'],
    ['HUNGARY', 'Central European nation bisected by the Danube at Budapest'],
    ['POLAND', 'Central European country bordering the Baltic Sea'],
    ['COLOMBIA', 'South American nation bordering both Pacific and Caribbean'],
    ['BELGIUM', 'Western European country famed for waffles and medieval squares'],
    ['DENMARK', 'Nordic kingdom of islands and cycling-friendly cities'],
  ],
  science: [
    ['GRAVITY', 'Fundamental force that keeps planets in orbit'],
    ['MOLECULE', 'Two or more atoms bonded together chemically'],
    ['ECLIPSE', 'Astronomical alignment when one celestial body shadows another'],
    ['NEUTRON', 'Subatomic particle with no electric charge'],
    ['VOLCANO', 'Rupture in planetary crust venting magma and ash'],
    ['OSMOSIS', 'Movement of solvent across a semipermeable membrane'],
    ['CATALYST', 'Substance that speeds up a chemical reaction without being consumed'],
    ['SPECTRUM', 'Continuous band of wavelengths from radio waves to gamma rays'],
    ['PRISM', 'Transparent optical block that splits white light into colors'],
    ['ISOTOPE', 'Variant of an element differing only in neutron count'],
    ['PHOTON', 'Elementary packet of electromagnetic light energy'],
    ['GLACIER', 'Slow-moving river of dense, compacted ice'],
    ['MAGNET', 'Object producing an invisible field that attracts iron'],
    ['QUARTZ', 'Abundant crystalline mineral used to keep time in watches'],
    ['ENZYME', 'Biological protein that accelerates reactions inside cells'],
    ['NEBULA', 'Vast interstellar cloud of cosmic dust and ionized gas'],
    ['FOSSIL', 'Preserved impression or remains of ancient life in rock'],
    ['PLASMA', 'Superheated fourth state of matter made of charged particles'],
    ['ORBITAL', 'Region around an atom where an electron is likely found'],
    ['POLYMER', 'Large chemical chain built from repeating molecular units'],
    ['ENTROPY', 'Thermodynamic measure of disorder in a system'],
    ['MITOSIS', 'Cell division producing two genetically identical daughter cells'],
    ['ASTEROID', 'Rocky minor planet orbiting the Sun'],
    ['SONAR', 'Navigation technique using reflected sound waves underwater'],
    ['TECTONIC', 'Relating to large-scale motion of Earth lithospheric plates'],
    ['ELECTRON', 'Negatively charged particle orbiting an atomic nucleus'],
  ],
  food: [
    ['AVOCADO', 'Creamy green fruit used to make guacamole'],
    ['CROISSANT', 'Flaky crescent-shaped French laminated pastry'],
    ['CINNAMON', 'Warm aromatic spice harvested from tree bark'],
    ['PANCAKE', 'Flat breakfast cake cooked on a hot griddle'],
    ['ESPRESSO', 'Concentrated coffee brewed under high pressure'],
    ['PISTACHIO', 'Green culinary nut enclosed in a naturally split shell'],
    ['LASAGNA', 'Baked Italian pasta layered with sauce and cheese'],
    ['BLUEBERRY', 'Small sweet indigo berry rich in antioxidants'],
    ['PRETZEL', 'Baked dough twisted into a knot and sprinkled with salt'],
    ['TIRAMISU', 'Layered Italian coffee-flavored dessert with mascarpone'],
    ['BROCCOLI', 'Edible green flowering head in the cabbage family'],
    ['MANGO', 'Juicy tropical stone fruit with sweet golden flesh'],
    ['DUMPLING', 'Savory or sweet filling wrapped inside tender dough'],
    ['APRICOT', 'Velvety orange stone fruit related to the peach'],
    ['HAZELNUT', 'Sweet nut often roasted and blended with chocolate'],
    ['NOODLES', 'Long thin strips of unleavened dough served in broth or sauce'],
    ['PAPRIKA', 'Vibrant red spice ground from dried sweet or hot peppers'],
    ['WAFFLE', 'Crisp batter cake pressed between patterned iron plates'],
    ['CUCUMBER', 'Cool crisp green gourd commonly sliced into salads'],
    ['OATMEAL', 'Warm breakfast porridge simmered from rolled grains'],
    ['RAVIOLI', 'Pillow-shaped Italian pasta parcels stuffed with filling'],
    ['PINEAPPLE', 'Spiky tropical fruit with bright tart yellow flesh'],
    ['ROSEMARY', 'Woody Mediterranean herb with fragrant needle-like leaves'],
    ['CHEDDAR', 'Sharp aged cow-milk cheese originally from England'],
    ['ALMOND', 'Crunchy oval edible seed used in baking and plant milk'],
    ['SAFFRON', 'Precious crimson spice threads harvested from crocus flowers'],
  ],
  everyday: [
    ['UMBRELLA', 'Folding canopy carried to block rain or sun'],
    ['BACKPACK', 'Fabric bag worn on the shoulders with two straps'],
    ['LANTERN', 'Portable lamp with a protective transparent casing'],
    ['COMPASS', 'Pocket instrument whose needle aligns with magnetic north'],
    ['NOTEBOOK', 'Bound stack of ruled or blank pages for writing'],
    ['CALENDAR', 'Chart organizing the days, weeks, and months of a year'],
    ['BLANKET', 'Soft woven layer used for warmth on a bed or sofa'],
    ['KEYCHAIN', 'Small metal ring holding house or locker keys together'],
    ['WHISTLE', 'Small wind instrument blown to produce a sharp signal'],
    ['ENVELOPE', 'Folded paper sleeve used to seal and mail a letter'],
    ['HAMMOCK', 'Suspended sling of fabric hung between two supports'],
    ['SUITCASE', 'Structured luggage packed for overnight travel'],
    ['BOOKMARK', 'Flat strip placed between pages to save your reading spot'],
    ['SCISSORS', 'Pivoted twin-blade tool designed for cutting paper or cloth'],
    ['CANDLE', 'Wax cylinder with an embedded wick burned for soft light'],
    ['MIRROR', 'Reflective glass surface showing a reversed image'],
    ['CUSHION', 'Padded pillow placed on a chair or couch for comfort'],
    ['DOORBELL', 'Entryway chime pressed by visitors to announce arrival'],
    ['TEAPOT', 'Spouted vessel for steeping loose leaves in hot water'],
    ['PENCIL', 'Wooden writing instrument with a replaceable graphite core'],
    ['WALLET', 'Compact folding case for bills, coins, and cards'],
    ['LADDER', 'Vertical frame of rungs climbed to reach high places'],
    ['STADIUM', 'Large tiered arena built for sports and concerts'],
    ['BICYCLE', 'Human-powered two-wheeled vehicle driven by pedals'],
    ['LIBRARY', 'Quiet public or school room housing loanable books'],
    ['AIRPORT', 'Transportation hub with runways for passenger aircraft'],
  ],
  academic: [
    ['HYPOTHESIS', 'Testable proposition formed before running an experiment'],
    ['ALGORITHM', 'Step-by-step finite procedure for solving a computation'],
    ['SYLLOGISM', 'Deductive reasoning deriving a conclusion from two premises'],
    ['PARADIGM', 'Dominant theoretical framework shared by a discipline'],
    ['METAPHOR', 'Figure of speech linking two unrelated concepts directly'],
    ['QUOTIENT', 'Result obtained by dividing one quantity by another'],
    ['SYNTHESIS', 'Combining distinct ideas or elements into a unified whole'],
    ['CHRONICLE', 'Factual historical account arranged in time order'],
    ['EPIPHANY', 'Sudden flash of deep insight or understanding'],
    ['RHETORIC', 'Art of persuasive speaking or structured argumentation'],
    ['AMBIGUOUS', 'Open to more than one possible interpretation'],
    ['ANOMALY', 'Observation that deviates sharply from expected patterns'],
    ['COROLLARY', 'Proposition that follows directly from a proven theorem'],
    ['DILEMMA', 'Difficult choice between two equally undesirable alternatives'],
    ['EMPIRICAL', 'Grounded in direct observation and measurable evidence'],
    ['EQUILIBRIUM', 'Balanced state where opposing forces cancel each other out'],
    ['FALLACY', 'Flawed reasoning pattern that invalidates an argument'],
    ['HEURISTIC', 'Practical rule of thumb that speeds up problem solving'],
    ['INFERENCE', 'Logical conclusion drawn from indirect clues and premises'],
    ['LEXICON', 'Complete vocabulary inventory of a language or field'],
    ['MNEMONIC', 'Memory aid pattern that helps recall complex sequences'],
    ['NUANCE', 'Subtle distinction in meaning, tone, or expression'],
    ['OXYMORON', 'Phrase pairing two seemingly contradictory terms'],
    ['PARADOX', 'Self-contradictory statement that reveals a deeper truth'],
    ['TAXONOMY', 'Hierarchical system for classifying organisms or concepts'],
    ['VERBATIM', 'Repeated word for word exactly as originally spoken'],
  ],
};

export const ALL_HANGMAN_ENTRIES: readonly HangmanEntry[] = HANGMAN_CATEGORIES.flatMap((category) =>
  RAW_WORD_BANK[category].map(([word, hint]) => ({ word, hint, category }))
);

export function getEntriesForFilter(filter: HangmanFilter): HangmanEntry[] {
  if (filter === 'all') return [...ALL_HANGMAN_ENTRIES];
  return ALL_HANGMAN_ENTRIES.filter((entry) => entry.category === filter);
}

/** Create a Fisher-Yates shuffled deck using Web Crypto randomness */
export function buildShuffledDeck(filter: HangmanFilter): HangmanEntry[] {
  return shuffle(getEntriesForFilter(filter));
}

/** Extract unique A-Z letters present in a word or phrase */
export function extractUniqueLetters(phrase: string): string[] {
  const seen = new Set<string>();
  for (const ch of phrase.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') seen.add(ch);
  }
  return Array.from(seen);
}

/** Normalize user-typed custom word/phrase into clean uppercase A-Z + single spaces + hyphens */
export function normalizeCustomWord(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z -]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isValidCustomWord(raw: string): boolean {
  const normalized = normalizeCustomWord(raw);
  if (normalized.length < 2 || normalized.length > 36) return false;
  const letterCount = normalized.replace(/[^A-Z]/g, '').length;
  return letterCount >= 2;
}

/**
 * Pick the highest English-frequency letter that is inside `targetWord`
 * and has not been guessed yet. Returns null if all letters are solved.
 */
export function pickFrequencyHintLetter(
  targetWord: string,
  guessedLetters: ReadonlySet<string>
): string | null {
  const remaining = new Set(
    extractUniqueLetters(targetWord).filter((letter) => !guessedLetters.has(letter))
  );
  if (remaining.size === 0) return null;

  for (const letter of ENGLISH_LETTER_FREQUENCY) {
    if (remaining.has(letter)) return letter;
  }
  return Array.from(remaining)[0] ?? null;
}

/** Return top N unguessed letters from English corpus frequency */
export function getTopUnguessedFrequencyLetters(
  guessedLetters: ReadonlySet<string>,
  count = 4
): string[] {
  return ENGLISH_LETTER_FREQUENCY.filter((letter) => !guessedLetters.has(letter)).slice(0, count);
}

export const HANGMAN_HASH_PREFIX = '#challenge=';

/** Local URL fragment handler so custom challenges are captured before analytics and never uploaded */
export const hangmanChallengeHash = createPrivateHash(
  HANGMAN_HASH_PREFIX,
  'hangmanCustomChallenge'
);

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeChallenge(payload: CustomChallengePayload): string {
  const normalizedWord = normalizeCustomWord(payload.w);
  const compact: CustomChallengePayload = { w: normalizedWord };
  const cleanHint = payload.h?.trim().slice(0, 80);
  if (cleanHint) compact.h = cleanHint;
  if (payload.m === 6 || payload.m === 8 || payload.m === 10) {
    compact.m = payload.m;
  }
  return toBase64Url(JSON.stringify(compact));
}

export function decodeChallenge(encoded: string): CustomChallengePayload | null {
  try {
    const parsed: unknown = JSON.parse(fromBase64Url(encoded));
    if (typeof parsed !== 'object' || parsed === null) return null;
    const rec = parsed as Record<string, unknown>;
    if (typeof rec.w !== 'string' || !isValidCustomWord(rec.w)) return null;
    const word = normalizeCustomWord(rec.w);
    const hint = typeof rec.h === 'string' && rec.h.trim() ? rec.h.trim().slice(0, 80) : undefined;
    const tries: MaxMistakes =
      rec.m === 6 || rec.m === 8 || rec.m === 10 ? rec.m : 6;
    return { w: word, h: hint, m: tries };
  } catch {
    return null;
  }
}
