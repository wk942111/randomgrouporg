export type BookGenre =
  | 'classics'
  | 'scifi'
  | 'mystery'
  | 'history'
  | 'nonfiction'
  | 'adventure';

export type BookLengthTier = 'short' | 'medium' | 'long';

export interface BookEntry {
  id: string;
  genre: BookGenre;
  lengthTier: BookLengthTier;
  year: number;
  pages: number;
}

export interface BookLocaleCopy {
  title: string;
  author: string;
  summary: string;
}

export const BOOK_GENRES: readonly BookGenre[] = [
  'classics',
  'scifi',
  'mystery',
  'history',
  'nonfiction',
  'adventure',
] as const;

export const BOOK_LENGTH_TIERS: readonly BookLengthTier[] = [
  'short',
  'medium',
  'long',
] as const;

/** Standard trade-paperback benchmark used for deterministic reading-time estimates. */
export const WORDS_PER_PAGE = 275;
export const DEFAULT_READING_WPM = 250;

/**
 * Deterministic reading-time estimate in hours (rounded to 1 decimal place)
 * using 275 words/page and a given words-per-minute reading speed.
 */
export function estimateReadingHours(pages: number, wpm = DEFAULT_READING_WPM): number {
  const hours = (pages * WORDS_PER_PAGE) / (wpm * 60);
  return Math.round(hours * 10) / 10;
}

/**
 * 48 curated world classics and widely recognized works across 6 genres (8 per genre)
 * and 3 length tiers: short (<200 pages), medium (200–400 pages), long (>400 pages).
 * Every genre × lengthTier combination contains at least 2 titles so filtering never yields an empty pool.
 */
export const BOOK_CATALOG: readonly BookEntry[] = [
  // Classics (8: 2 short, 3 medium, 3 long)
  { id: 'metamorphosis', genre: 'classics', lengthTier: 'short', year: 1915, pages: 112 },
  { id: 'great-gatsby', genre: 'classics', lengthTier: 'short', year: 1925, pages: 180 },
  { id: 'picture-of-dorian-gray', genre: 'classics', lengthTier: 'medium', year: 1890, pages: 254 },
  { id: 'wuthering-heights', genre: 'classics', lengthTier: 'medium', year: 1847, pages: 342 },
  { id: 'pride-and-prejudice', genre: 'classics', lengthTier: 'medium', year: 1813, pages: 352 },
  { id: 'jane-eyre', genre: 'classics', lengthTier: 'long', year: 1847, pages: 507 },
  { id: 'crime-and-punishment', genre: 'classics', lengthTier: 'long', year: 1866, pages: 576 },
  { id: 'anna-karenina', genre: 'classics', lengthTier: 'long', year: 1878, pages: 864 },

  // Sci-Fi & Fantasy (8: 3 short, 3 medium, 2 long)
  { id: 'time-machine', genre: 'scifi', lengthTier: 'short', year: 1895, pages: 118 },
  { id: 'alice-in-wonderland', genre: 'scifi', lengthTier: 'short', year: 1865, pages: 144 },
  { id: 'war-of-the-worlds', genre: 'scifi', lengthTier: 'short', year: 1898, pages: 192 },
  { id: 'frankenstein', genre: 'scifi', lengthTier: 'medium', year: 1818, pages: 280 },
  { id: 'brave-new-world', genre: 'scifi', lengthTier: 'medium', year: 1932, pages: 288 },
  { id: 'nineteen-eighty-four', genre: 'scifi', lengthTier: 'medium', year: 1949, pages: 328 },
  { id: 'twenty-thousand-leagues', genre: 'scifi', lengthTier: 'long', year: 1870, pages: 424 },
  { id: 'dune', genre: 'scifi', lengthTier: 'long', year: 1965, pages: 658 },

  // Mystery & Thriller (8: 3 short, 3 medium, 2 long)
  { id: 'jekyll-and-hyde', genre: 'mystery', lengthTier: 'short', year: 1886, pages: 128 },
  { id: 'study-in-scarlet', genre: 'mystery', lengthTier: 'short', year: 1887, pages: 160 },
  { id: 'hound-of-the-baskervilles', genre: 'mystery', lengthTier: 'short', year: 1902, pages: 190 },
  { id: 'murder-on-orient-express', genre: 'mystery', lengthTier: 'medium', year: 1934, pages: 256 },
  { id: 'and-then-there-were-none', genre: 'mystery', lengthTier: 'medium', year: 1939, pages: 272 },
  { id: 'rebecca', genre: 'mystery', lengthTier: 'medium', year: 1938, pages: 396 },
  { id: 'dracula', genre: 'mystery', lengthTier: 'long', year: 1897, pages: 418 },
  { id: 'woman-in-white', genre: 'mystery', lengthTier: 'long', year: 1859, pages: 640 },

  // History & Biography (8: 3 short, 3 medium, 2 long)
  { id: 'frederick-douglass', genre: 'history', lengthTier: 'short', year: 1845, pages: 128 },
  { id: 'the-prince', genre: 'history', lengthTier: 'short', year: 1532, pages: 140 },
  { id: 'benjamin-franklin', genre: 'history', lengthTier: 'short', year: 1791, pages: 186 },
  { id: 'meditations', genre: 'history', lengthTier: 'medium', year: 180, pages: 254 },
  { id: 'twelve-years-a-slave', genre: 'history', lengthTier: 'medium', year: 1853, pages: 272 },
  { id: 'diary-of-anne-frank', genre: 'history', lengthTier: 'medium', year: 1947, pages: 283 },
  { id: 'guns-of-august', genre: 'history', lengthTier: 'long', year: 1962, pages: 511 },
  { id: 'long-walk-to-freedom', genre: 'history', lengthTier: 'long', year: 1994, pages: 656 },

  // Science & Nonfiction (8: 2 short, 3 medium, 3 long)
  { id: 'on-liberty', genre: 'nonfiction', lengthTier: 'short', year: 1859, pages: 160 },
  { id: 'six-easy-pieces', genre: 'nonfiction', lengthTier: 'short', year: 1994, pages: 176 },
  { id: 'brief-history-of-time', genre: 'nonfiction', lengthTier: 'medium', year: 1988, pages: 256 },
  { id: 'walden', genre: 'nonfiction', lengthTier: 'medium', year: 1854, pages: 352 },
  { id: 'silent-spring', genre: 'nonfiction', lengthTier: 'medium', year: 1962, pages: 368 },
  { id: 'sapiens', genre: 'nonfiction', lengthTier: 'long', year: 2011, pages: 464 },
  { id: 'thinking-fast-and-slow', genre: 'nonfiction', lengthTier: 'long', year: 2011, pages: 499 },
  { id: 'origin-of-species', genre: 'nonfiction', lengthTier: 'long', year: 1859, pages: 502 },

  // Adventure & Coming-of-Age (8: 3 short, 3 medium, 2 long)
  { id: 'the-little-prince', genre: 'adventure', lengthTier: 'short', year: 1943, pages: 96 },
  { id: 'old-man-and-the-sea', genre: 'adventure', lengthTier: 'short', year: 1952, pages: 127 },
  { id: 'call-of-the-wild', genre: 'adventure', lengthTier: 'short', year: 1903, pages: 132 },
  { id: 'treasure-island', genre: 'adventure', lengthTier: 'medium', year: 1883, pages: 240 },
  { id: 'around-the-world', genre: 'adventure', lengthTier: 'medium', year: 1872, pages: 252 },
  { id: 'little-women', genre: 'adventure', lengthTier: 'medium', year: 1868, pages: 384 },
  { id: 'three-musketeers', genre: 'adventure', lengthTier: 'long', year: 1844, pages: 625 },
  { id: 'moby-dick', genre: 'adventure', lengthTier: 'long', year: 1851, pages: 635 },
] as const;

export const BOOKS_BY_ID: ReadonlyMap<string, BookEntry> = new Map(
  BOOK_CATALOG.map((book) => [book.id, book])
);

export function filterBookCatalog(options: {
  genre: 'all' | BookGenre;
  lengthTier: 'all' | BookLengthTier;
  excludedIds?: readonly string[];
}): BookEntry[] {
  const excludedSet =
    options.excludedIds && options.excludedIds.length > 0 ? new Set(options.excludedIds) : null;
  return BOOK_CATALOG.filter((book) => {
    if (options.genre !== 'all' && book.genre !== options.genre) return false;
    if (options.lengthTier !== 'all' && book.lengthTier !== options.lengthTier) return false;
    if (excludedSet && excludedSet.has(book.id)) return false;
    return true;
  });
}

export interface ReadingTimeRow {
  pages: number;
  words: number;
  hours200: string;
  hours250: string;
  hours300: string;
}

export const READING_TIME_BENCHMARKS: readonly ReadingTimeRow[] = [150, 250, 350, 500, 700].map(
  (pages) => ({
    pages,
    words: pages * WORDS_PER_PAGE,
    hours200: estimateReadingHours(pages, 200).toFixed(1),
    hours250: estimateReadingHours(pages, 250).toFixed(1),
    hours300: estimateReadingHours(pages, 300).toFixed(1),
  })
);
