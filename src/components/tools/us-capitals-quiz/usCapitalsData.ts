import { shuffle } from '@/utils/random';

export type UsRegion = 'all' | 'northeast' | 'midwest' | 'south' | 'west';
export type StateRegion = Exclude<UsRegion, 'all'>;
export type QuizDirection = 'stateToCapital' | 'capitalToState';
export type AnswerMode = 'multipleChoice' | 'typing';

export interface UsStateCapital {
  abbr: string;
  state: string;
  capital: string;
  region: StateRegion;
  largestCity: string;
  /** True when the official capital is not the state's most populous city */
  nonLargestCapital: boolean;
  /** Frequently misspelled capital in active-recall typing practice */
  spellingHotspot?: boolean;
  /** Accepted alternate spellings for typing mode */
  capitalAliases?: readonly string[];
}

export const US_CAPITALS: readonly UsStateCapital[] = [
  // Northeast (9)
  {
    abbr: 'CT',
    state: 'Connecticut',
    capital: 'Hartford',
    region: 'northeast',
    largestCity: 'Bridgeport',
    nonLargestCapital: true,
  },
  {
    abbr: 'ME',
    state: 'Maine',
    capital: 'Augusta',
    region: 'northeast',
    largestCity: 'Portland',
    nonLargestCapital: true,
  },
  {
    abbr: 'MA',
    state: 'Massachusetts',
    capital: 'Boston',
    region: 'northeast',
    largestCity: 'Boston',
    nonLargestCapital: false,
  },
  {
    abbr: 'NH',
    state: 'New Hampshire',
    capital: 'Concord',
    region: 'northeast',
    largestCity: 'Manchester',
    nonLargestCapital: true,
  },
  {
    abbr: 'NJ',
    state: 'New Jersey',
    capital: 'Trenton',
    region: 'northeast',
    largestCity: 'Newark',
    nonLargestCapital: true,
  },
  {
    abbr: 'NY',
    state: 'New York',
    capital: 'Albany',
    region: 'northeast',
    largestCity: 'New York City',
    nonLargestCapital: true,
  },
  {
    abbr: 'PA',
    state: 'Pennsylvania',
    capital: 'Harrisburg',
    region: 'northeast',
    largestCity: 'Philadelphia',
    nonLargestCapital: true,
  },
  {
    abbr: 'RI',
    state: 'Rhode Island',
    capital: 'Providence',
    region: 'northeast',
    largestCity: 'Providence',
    nonLargestCapital: false,
  },
  {
    abbr: 'VT',
    state: 'Vermont',
    capital: 'Montpelier',
    region: 'northeast',
    largestCity: 'Burlington',
    nonLargestCapital: true,
    spellingHotspot: true,
  },

  // Midwest (12)
  {
    abbr: 'IL',
    state: 'Illinois',
    capital: 'Springfield',
    region: 'midwest',
    largestCity: 'Chicago',
    nonLargestCapital: true,
  },
  {
    abbr: 'IN',
    state: 'Indiana',
    capital: 'Indianapolis',
    region: 'midwest',
    largestCity: 'Indianapolis',
    nonLargestCapital: false,
  },
  {
    abbr: 'IA',
    state: 'Iowa',
    capital: 'Des Moines',
    region: 'midwest',
    largestCity: 'Des Moines',
    nonLargestCapital: false,
    spellingHotspot: true,
  },
  {
    abbr: 'KS',
    state: 'Kansas',
    capital: 'Topeka',
    region: 'midwest',
    largestCity: 'Wichita',
    nonLargestCapital: true,
  },
  {
    abbr: 'MI',
    state: 'Michigan',
    capital: 'Lansing',
    region: 'midwest',
    largestCity: 'Detroit',
    nonLargestCapital: true,
  },
  {
    abbr: 'MN',
    state: 'Minnesota',
    capital: 'Saint Paul',
    region: 'midwest',
    largestCity: 'Minneapolis',
    nonLargestCapital: true,
    capitalAliases: ['St. Paul', 'St Paul'],
  },
  {
    abbr: 'MO',
    state: 'Missouri',
    capital: 'Jefferson City',
    region: 'midwest',
    largestCity: 'Kansas City',
    nonLargestCapital: true,
  },
  {
    abbr: 'NE',
    state: 'Nebraska',
    capital: 'Lincoln',
    region: 'midwest',
    largestCity: 'Omaha',
    nonLargestCapital: true,
  },
  {
    abbr: 'ND',
    state: 'North Dakota',
    capital: 'Bismarck',
    region: 'midwest',
    largestCity: 'Fargo',
    nonLargestCapital: true,
    spellingHotspot: true,
  },
  {
    abbr: 'OH',
    state: 'Ohio',
    capital: 'Columbus',
    region: 'midwest',
    largestCity: 'Columbus',
    nonLargestCapital: false,
  },
  {
    abbr: 'SD',
    state: 'South Dakota',
    capital: 'Pierre',
    region: 'midwest',
    largestCity: 'Sioux Falls',
    nonLargestCapital: true,
    spellingHotspot: true,
  },
  {
    abbr: 'WI',
    state: 'Wisconsin',
    capital: 'Madison',
    region: 'midwest',
    largestCity: 'Milwaukee',
    nonLargestCapital: true,
  },

  // South (16)
  {
    abbr: 'AL',
    state: 'Alabama',
    capital: 'Montgomery',
    region: 'south',
    largestCity: 'Huntsville',
    nonLargestCapital: true,
  },
  {
    abbr: 'AR',
    state: 'Arkansas',
    capital: 'Little Rock',
    region: 'south',
    largestCity: 'Little Rock',
    nonLargestCapital: false,
  },
  {
    abbr: 'DE',
    state: 'Delaware',
    capital: 'Dover',
    region: 'south',
    largestCity: 'Wilmington',
    nonLargestCapital: true,
  },
  {
    abbr: 'FL',
    state: 'Florida',
    capital: 'Tallahassee',
    region: 'south',
    largestCity: 'Jacksonville',
    nonLargestCapital: true,
    spellingHotspot: true,
  },
  {
    abbr: 'GA',
    state: 'Georgia',
    capital: 'Atlanta',
    region: 'south',
    largestCity: 'Atlanta',
    nonLargestCapital: false,
  },
  {
    abbr: 'KY',
    state: 'Kentucky',
    capital: 'Frankfort',
    region: 'south',
    largestCity: 'Louisville',
    nonLargestCapital: true,
  },
  {
    abbr: 'LA',
    state: 'Louisiana',
    capital: 'Baton Rouge',
    region: 'south',
    largestCity: 'New Orleans',
    nonLargestCapital: true,
  },
  {
    abbr: 'MD',
    state: 'Maryland',
    capital: 'Annapolis',
    region: 'south',
    largestCity: 'Baltimore',
    nonLargestCapital: true,
    spellingHotspot: true,
  },
  {
    abbr: 'MS',
    state: 'Mississippi',
    capital: 'Jackson',
    region: 'south',
    largestCity: 'Jackson',
    nonLargestCapital: false,
  },
  {
    abbr: 'NC',
    state: 'North Carolina',
    capital: 'Raleigh',
    region: 'south',
    largestCity: 'Charlotte',
    nonLargestCapital: true,
    spellingHotspot: true,
  },
  {
    abbr: 'OK',
    state: 'Oklahoma',
    capital: 'Oklahoma City',
    region: 'south',
    largestCity: 'Oklahoma City',
    nonLargestCapital: false,
  },
  {
    abbr: 'SC',
    state: 'South Carolina',
    capital: 'Columbia',
    region: 'south',
    largestCity: 'Charleston',
    nonLargestCapital: true,
  },
  {
    abbr: 'TN',
    state: 'Tennessee',
    capital: 'Nashville',
    region: 'south',
    largestCity: 'Nashville',
    nonLargestCapital: false,
  },
  {
    abbr: 'TX',
    state: 'Texas',
    capital: 'Austin',
    region: 'south',
    largestCity: 'Houston',
    nonLargestCapital: true,
  },
  {
    abbr: 'VA',
    state: 'Virginia',
    capital: 'Richmond',
    region: 'south',
    largestCity: 'Virginia Beach',
    nonLargestCapital: true,
  },
  {
    abbr: 'WV',
    state: 'West Virginia',
    capital: 'Charleston',
    region: 'south',
    largestCity: 'Charleston',
    nonLargestCapital: false,
  },

  // West (13)
  {
    abbr: 'AK',
    state: 'Alaska',
    capital: 'Juneau',
    region: 'west',
    largestCity: 'Anchorage',
    nonLargestCapital: true,
    spellingHotspot: true,
  },
  {
    abbr: 'AZ',
    state: 'Arizona',
    capital: 'Phoenix',
    region: 'west',
    largestCity: 'Phoenix',
    nonLargestCapital: false,
    spellingHotspot: true,
  },
  {
    abbr: 'CA',
    state: 'California',
    capital: 'Sacramento',
    region: 'west',
    largestCity: 'Los Angeles',
    nonLargestCapital: true,
  },
  {
    abbr: 'CO',
    state: 'Colorado',
    capital: 'Denver',
    region: 'west',
    largestCity: 'Denver',
    nonLargestCapital: false,
  },
  {
    abbr: 'HI',
    state: 'Hawaii',
    capital: 'Honolulu',
    region: 'west',
    largestCity: 'Honolulu',
    nonLargestCapital: false,
  },
  {
    abbr: 'ID',
    state: 'Idaho',
    capital: 'Boise',
    region: 'west',
    largestCity: 'Boise',
    nonLargestCapital: false,
  },
  {
    abbr: 'MT',
    state: 'Montana',
    capital: 'Helena',
    region: 'west',
    largestCity: 'Billings',
    nonLargestCapital: true,
  },
  {
    abbr: 'NV',
    state: 'Nevada',
    capital: 'Carson City',
    region: 'west',
    largestCity: 'Las Vegas',
    nonLargestCapital: true,
  },
  {
    abbr: 'NM',
    state: 'New Mexico',
    capital: 'Santa Fe',
    region: 'west',
    largestCity: 'Albuquerque',
    nonLargestCapital: true,
  },
  {
    abbr: 'OR',
    state: 'Oregon',
    capital: 'Salem',
    region: 'west',
    largestCity: 'Portland',
    nonLargestCapital: true,
  },
  {
    abbr: 'UT',
    state: 'Utah',
    capital: 'Salt Lake City',
    region: 'west',
    largestCity: 'Salt Lake City',
    nonLargestCapital: false,
  },
  {
    abbr: 'WA',
    state: 'Washington',
    capital: 'Olympia',
    region: 'west',
    largestCity: 'Seattle',
    nonLargestCapital: true,
  },
  {
    abbr: 'WY',
    state: 'Wyoming',
    capital: 'Cheyenne',
    region: 'west',
    largestCity: 'Cheyenne',
    nonLargestCapital: false,
    spellingHotspot: true,
  },
];

export const REGION_COUNTS: Record<UsRegion, number> = {
  all: 50,
  northeast: 9,
  midwest: 12,
  south: 16,
  west: 13,
};

export const TRICKY_NON_LARGEST_COUNT = US_CAPITALS.filter((s) => s.nonLargestCapital).length;

export function getStatesByRegion(region: UsRegion): UsStateCapital[] {
  if (region === 'all') return [...US_CAPITALS];
  return US_CAPITALS.filter((item) => item.region === region);
}

/**
 * Normalize user typing input: lowercase, strip diacritics and punctuation,
 * collapse spaces, and unify "st" / "saint" prefixes.
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^st\s+/, 'saint ');
}

export function isTypingAnswerCorrect(
  rawInput: string,
  target: UsStateCapital,
  direction: QuizDirection
): boolean {
  const normalized = normalizeAnswer(rawInput);
  if (!normalized) return false;

  if (direction === 'stateToCapital') {
    const accepted = [target.capital, ...(target.capitalAliases ?? [])].map(normalizeAnswer);
    return accepted.includes(normalized);
  }

  const acceptedStates = [target.state, target.abbr].map(normalizeAnswer);
  return acceptedStates.includes(normalized);
}

export type DeckPreset = '10' | '20' | 'full' | 'tricky';

/**
 * Build a Fisher-Yates without-replacement deck using Web Crypto randomness.
 */
export function buildQuizDeck(region: UsRegion, preset: DeckPreset): UsStateCapital[] {
  const base = getStatesByRegion(region);
  const filtered = preset === 'tricky' ? base.filter((item) => item.nonLargestCapital) : base;
  const source = filtered.length > 0 ? filtered : base;
  const shuffled = shuffle(source);

  if (preset === '10') return shuffled.slice(0, Math.min(10, shuffled.length));
  if (preset === '20') return shuffled.slice(0, Math.min(20, shuffled.length));
  return shuffled;
}

/**
 * Deterministic 4-option fallback used only during SSR / initial hydration render.
 */
export function buildDeterministicChoiceOptions(target: UsStateCapital): UsStateCapital[] {
  const sameRegion = US_CAPITALS.filter(
    (item) => item.abbr !== target.abbr && item.region === target.region
  );
  const otherRegions = US_CAPITALS.filter(
    (item) => item.abbr !== target.abbr && item.region !== target.region
  );
  const distractors = [...sameRegion, ...otherRegions].slice(0, 3);
  return [target, ...distractors].sort((a, b) => a.abbr.localeCompare(b.abbr));
}

/**
 * Construct 4 multiple-choice options, prioritizing high-discrimination distractors
 * from the same geographic region before falling back to other regions.
 */
export function buildChoiceOptions(target: UsStateCapital): UsStateCapital[] {
  const sameRegion = shuffle(
    US_CAPITALS.filter((item) => item.abbr !== target.abbr && item.region === target.region)
  );
  const otherRegions = shuffle(
    US_CAPITALS.filter((item) => item.abbr !== target.abbr && item.region !== target.region)
  );
  const distractors = [...sameRegion, ...otherRegions].slice(0, 3);
  return shuffle([target, ...distractors]);
}

export function formatElapsedSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
