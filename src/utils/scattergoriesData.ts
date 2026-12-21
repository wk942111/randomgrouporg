import { randomInt, shuffle } from '@/utils/random';

export type ScattergoriesPackId = 'all' | 'classic' | 'classroom' | 'party' | 'popGeek';
export type ScattergoriesThemePack = Exclude<ScattergoriesPackId, 'all'>;
export type LetterDieMode = 'standard20' | 'full26';

export interface ScattergoriesCategory {
  id: string;
  pack: ScattergoriesThemePack;
  text: string;
}

/** Official 20-sided Scattergories die letters (excludes Q, U, V, X, Y, Z) */
export const STANDARD_DIE_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'W',
] as const;

/** The 6 low-frequency initial letters excluded from the classic 20-sided die */
export const EXCLUDED_STANDARD_LETTERS = ['Q', 'U', 'V', 'X', 'Y', 'Z'] as const;

/** Full 26-letter English alphabet for custom high-difficulty rounds */
export const FULL_ALPHABET_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

export const TIMER_PRESETS_SECONDS = [60, 90, 120, 180] as const;
export const CARD_CATEGORY_COUNT = 12;

const CLASSIC_ITEMS: readonly string[] = [
  'A boy’s name',
  'A girl’s name',
  'Things you find in a kitchen',
  'Breakfast foods',
  'Vegetables and greens',
  'Fruits you can eat raw',
  'Types of drinks',
  'Desserts and sweet treats',
  'Spices, herbs, or condiments',
  'Animals you might see at a zoo',
  'Pets people keep at home',
  'Insects and creepy-crawlies',
  'Birds of the world',
  'Sea creatures',
  'Articles of clothing',
  'Shoes and footwear',
  'Items in a suitcase',
  'Things in a bathroom',
  'Furniture in a living room',
  'Tools in a toolbox',
  'Modes of transportation',
  'Things with wheels',
  'Things that are round',
  'Things that are sticky',
  'Things that are cold',
  'Things that are hot',
  'Things that make noise',
  'Things that grow',
  'Things that float',
  'Things that melt',
  'Things made of metal',
  'Things made of wood',
  'Things made of glass',
  'Things you plug in',
  'Jobs and occupations',
  'Hobbies and pastimes',
  'Sports and athletic events',
  'Sports equipment',
  'Musical instruments',
  'Colors and shades',
  'Weather words',
  'Parts of the human body',
  'Things in a grocery store',
  'Things in a park',
  'Things at the beach',
  'Things you throw away',
  'Things you collect',
  'Things you shout',
  'Things that are soft',
  'Things that are sharp',
  'Types of candy',
  'Sandwiches and fillings',
  'Pizza toppings',
  'Ice cream flavors',
  'Reasons to be late',
  'Things in a wallet or purse',
  'Things you see on a road trip',
  'Rooms or areas in a house',
  'Household chores',
  'Items on a restaurant menu',
  'Flowers and garden plants',
  'Things you do before bed',
];

const CLASSROOM_ITEMS: readonly string[] = [
  'Countries of the world',
  'Capital cities',
  'Rivers, lakes, or oceans',
  'Mountains and landforms',
  'States, provinces, or regions',
  'Historical figures',
  'Famous inventors or scientists',
  'School subjects',
  'Items in a backpack',
  'Things in a classroom',
  'Science lab equipment',
  'Chemical elements or minerals',
  'Planets, moons, or space terms',
  'Types of trees or plants',
  'Habitats and ecosystems',
  'Dinosaurs or prehistoric creatures',
  'Math and geometry terms',
  'Units of measurement',
  'Books or novels',
  'Classic fairy tales or myths',
  'Literary genres',
  'Action verbs',
  'Descriptive adjectives',
  'Words with double letters',
  'Four-letter words',
  'Compound words',
  'Languages spoken around the world',
  'Famous landmarks or monuments',
  'Ancient civilizations or empires',
  'World currencies',
  'Art supplies',
  'Famous artists or composers',
  'Music genres or tempos',
  'Community helpers',
  'Healthy habits',
  'Nutritious snacks',
  'Types of energy or power',
  'Inventions that changed history',
  'Parts of a computer',
  'Library sections or resources',
  'Things you measure',
  'Things that are symmetrical',
  'Natural disasters or weather events',
  'Rocks, gems, or fossils',
  'Endangered or wild animals',
  'Parts of a plant or tree',
  'Body systems or organs',
  'Things found in a museum',
  'Map symbols or geography terms',
  'Classroom rules or routines',
  'Playground games',
  'Field trip destinations',
  'Words associated with kindness',
  'Things you can recycle',
  'Types of bridges or buildings',
  'Tools for writing or drawing',
  'Synonyms for "happy"',
  'Synonyms for "fast"',
  'Words ending in "-ing"',
  'Rhyming word pairs',
  'Historical eras or decades',
  'Famous explorers or pioneers',
];

const PARTY_ITEMS: readonly string[] = [
  'Party snacks and appetizers',
  'Mocktails, cocktails, or party drinks',
  'Birthday gift ideas',
  'Things at a wedding',
  'Holiday traditions',
  'Winter holiday symbols',
  'Halloween costumes',
  'Summer vacation activities',
  'Camping gear',
  'BBQ and picnic foods',
  'Board games and card games',
  'Outdoor lawn games',
  'Karaoke songs or artists',
  'Dance styles or moves',
  'Party decorations',
  'Reasons to celebrate',
  'Excuses to skip a party',
  'Awkward dinner table topics',
  'Things on a bucket list',
  'Dream vacation destinations',
  'Souvenirs people buy',
  'Things you lose at a hotel',
  'First-date activities',
  'Gifts you might regift',
  'Things in a piñata or goodie bag',
  'Carnival or theme park rides',
  'Street food and fair snacks',
  'New Year’s resolutions',
  'Bad habits',
  'Guilty pleasures',
  'Things people brag about',
  'Things people complain about',
  'Things you do on a rainy day',
  'Things you do on a snow day',
  'Weekend errands',
  'Potluck dishes',
  'Things on a charcuterie board',
  'Bakery treats',
  'Coffee shop orders',
  'Fast food items',
  'Items at a yard sale',
  'Things you borrow from a neighbor',
  'Things you forget to pack',
  'Ways to relax after work',
  'Spa or self-care items',
  'Types of hats or accessories',
  'Things that glow in the dark',
  'Things that smell great',
  'Things that smell terrible',
  'Things you hide when guests arrive',
  'Icebreaker questions or topics',
  'Team-building activities',
  'Festivals around the world',
  'Lucky charms or superstitions',
  'Signs of spring',
  'Autumn favorites',
  'Things in a movie theater',
  'Things at a concert',
  'Things people collect for fun',
  'Silly nicknames',
  'Things you cheer for',
  'Best surprises',
];

const POP_GEEK_ITEMS: readonly string[] = [
  'Movies and feature films',
  'Animated films or cartoons',
  'TV shows and streaming series',
  'Sitcom characters',
  'Fictional villains',
  'Superheroes or sidekicks',
  'Superpowers you wish you had',
  'Sci-fi or fantasy worlds',
  'Mythical creatures and monsters',
  'Video games',
  'Video game characters',
  'Tabletop RPG classes or items',
  'Comic book or manga titles',
  'Anime series or characters',
  'Pop stars and solo singers',
  'Rock bands or music groups',
  'Song titles',
  'Podcasts or YouTube topics',
  'Apps on your phone',
  'Websites or online platforms',
  'Tech gadgets and wearables',
  'Social media trends or slang',
  'Famous movie quotes or catchphrases',
  'Fictional vehicles or spaceships',
  'Fictional schools or kingdoms',
  'Board game brands or classics',
  'Esports or competitive games',
  'Iconic movie props',
  'Film directors or actors',
  'Award-winning albums',
  'Retro 80s or 90s nostalgia items',
  'Toys from childhood',
  'Fast food or snack brands',
  'Clothing or sneaker brands',
  'Car makers or famous models',
  'Fictional robots or AI',
  'Magic spells or potions',
  'Fantasy weapons or artifacts',
  'Spacecraft, moons, or sci-fi tech',
  'Horror movie tropes',
  'Rom-com clichés',
  'Action movie stunts',
  'Famous sidekicks or pets in fiction',
  'Cosplay characters',
  'Soundtracks or theme songs',
  'Coding languages or tech terms',
  'Emoji meanings or symbols',
  'Viral internet memes',
  'Classic arcade games',
  'Puzzle or word games',
  'Famous detectives or spies',
  'Time-travel destinations',
  'Zombie apocalypse survival items',
  'Alien species or planets',
  'Fictional restaurants or shops',
  'Celebrity chefs or athletes',
  'Famous sports teams',
  'Mascots and logos',
  'Famous duos or trios',
  'Things in a superhero lair',
  'Things in a wizard’s tower',
  'Plot twists in stories',
];

function buildCategories(
  pack: ScattergoriesThemePack,
  items: readonly string[]
): ScattergoriesCategory[] {
  return items.map((text, index) => ({
    id: `${pack}-${index + 1}`,
    pack,
    text,
  }));
}

/** Complete 248-category bank spanning 4 themed packs (62 each) */
export const SCATTERGORIES_CATEGORIES: readonly ScattergoriesCategory[] = [
  ...buildCategories('classic', CLASSIC_ITEMS),
  ...buildCategories('classroom', CLASSROOM_ITEMS),
  ...buildCategories('party', PARTY_ITEMS),
  ...buildCategories('popGeek', POP_GEEK_ITEMS),
];

export const PACK_COUNTS: Record<ScattergoriesPackId, number> = {
  all: SCATTERGORIES_CATEGORIES.length,
  classic: CLASSIC_ITEMS.length,
  classroom: CLASSROOM_ITEMS.length,
  party: PARTY_ITEMS.length,
  popGeek: POP_GEEK_ITEMS.length,
};

export function getPoolForPack(pack: ScattergoriesPackId): readonly ScattergoriesCategory[] {
  if (pack === 'all') return SCATTERGORIES_CATEGORIES;
  return SCATTERGORIES_CATEGORIES.filter((item) => item.pack === pack);
}

/** Deterministic starter 12-item card for hydration-safe initial SSR render */
export function getInitialCard(pack: ScattergoriesPackId = 'classic'): ScattergoriesCategory[] {
  return getPoolForPack(pack).slice(0, CARD_CATEGORY_COUNT);
}

/** Uniform cryptographically random die roll over 20 standard letters or 26 alphabet letters */
export function rollScattergoriesLetter(
  mode: LetterDieMode,
  avoidLetter?: string
): string {
  const letters = mode === 'standard20' ? STANDARD_DIE_LETTERS : FULL_ALPHABET_LETTERS;
  const candidates =
    avoidLetter && letters.length > 1
      ? letters.filter((letter) => letter !== avoidLetter)
      : [...letters];
  return candidates[randomInt(candidates.length)];
}

/** Fisher-Yates without-replacement draw of 12 unique categories from the chosen theme pack */
export function drawScattergoriesCard(
  pack: ScattergoriesPackId,
  count: number = CARD_CATEGORY_COUNT,
  preferExcludeIds?: ReadonlySet<string>
): ScattergoriesCategory[] {
  const pool = getPoolForPack(pack);
  const freshPool =
    preferExcludeIds && preferExcludeIds.size > 0
      ? pool.filter((item) => !preferExcludeIds.has(item.id))
      : [...pool];

  if (freshPool.length >= count) {
    return shuffle(freshPool).slice(0, count);
  }

  const picked = shuffle(freshPool);
  const pickedIds = new Set(picked.map((item) => item.id));
  const fallback = shuffle(pool.filter((item) => !pickedIds.has(item.id)));
  return [...picked, ...fallback].slice(0, count);
}

/** Pick one unused replacement category from the selected pack */
export function pickReplacementCategory(
  pack: ScattergoriesPackId,
  usedIds: ReadonlySet<string>,
  currentId: string
): ScattergoriesCategory {
  const pool = getPoolForPack(pack);
  const unused = pool.filter((item) => !usedIds.has(item.id));
  if (unused.length > 0) {
    return unused[randomInt(unused.length)];
  }
  const others = pool.filter((item) => item.id !== currentId);
  if (others.length > 0) {
    return others[randomInt(others.length)];
  }
  return pool[0];
}
