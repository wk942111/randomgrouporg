import { shuffle } from '@/utils/random';

export type BagMode = 'weighted100' | 'uniform26' | 'phonics';

export type TileCategory = 'vowel' | 'consonant' | 'blank' | 'vowelDigraph' | 'consonantDigraph';

export interface TileSpec {
  key: string;
  label: string;
  count: number;
  points: number;
  category: TileCategory;
}

export interface LetterTile {
  id: string;
  key: string;
  label: string;
  points: number;
  category: TileCategory;
  /** Optional assigned letter (A–Z) when the tile is a blank wildcard */
  assignedLetter?: string;
}

export interface BagDistributionEntry {
  key: string;
  label: string;
  points: number;
  category: TileCategory;
  initialCount: number;
  remainingCount: number;
  nextDrawProbability: number;
}

export interface TileRatioStats {
  total: number;
  vowels: number;
  consonants: number;
  blanks: number;
  vowelPct: number;
  consonantPct: number;
}

export const RACK_SIZES = [7, 9, 12] as const;
export type RackSize = (typeof RACK_SIZES)[number];

export const ALPHABET_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

const VOWEL_SET = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Standard 100-tile English frequency-weighted distribution:
 * 42 vowels (A:9, E:12, I:9, O:8, U:4) + 56 consonants + 2 blank wildcards = 100 tiles.
 */
export const WEIGHTED_100_SPECS: readonly TileSpec[] = [
  { key: 'A', label: 'A', count: 9, points: 1, category: 'vowel' },
  { key: 'B', label: 'B', count: 2, points: 3, category: 'consonant' },
  { key: 'C', label: 'C', count: 2, points: 3, category: 'consonant' },
  { key: 'D', label: 'D', count: 4, points: 2, category: 'consonant' },
  { key: 'E', label: 'E', count: 12, points: 1, category: 'vowel' },
  { key: 'F', label: 'F', count: 2, points: 4, category: 'consonant' },
  { key: 'G', label: 'G', count: 3, points: 2, category: 'consonant' },
  { key: 'H', label: 'H', count: 2, points: 4, category: 'consonant' },
  { key: 'I', label: 'I', count: 9, points: 1, category: 'vowel' },
  { key: 'J', label: 'J', count: 1, points: 8, category: 'consonant' },
  { key: 'K', label: 'K', count: 1, points: 5, category: 'consonant' },
  { key: 'L', label: 'L', count: 4, points: 1, category: 'consonant' },
  { key: 'M', label: 'M', count: 2, points: 3, category: 'consonant' },
  { key: 'N', label: 'N', count: 6, points: 1, category: 'consonant' },
  { key: 'O', label: 'O', count: 8, points: 1, category: 'vowel' },
  { key: 'P', label: 'P', count: 2, points: 3, category: 'consonant' },
  { key: 'Q', label: 'Q', count: 1, points: 10, category: 'consonant' },
  { key: 'R', label: 'R', count: 6, points: 1, category: 'consonant' },
  { key: 'S', label: 'S', count: 4, points: 1, category: 'consonant' },
  { key: 'T', label: 'T', count: 6, points: 1, category: 'consonant' },
  { key: 'U', label: 'U', count: 4, points: 1, category: 'vowel' },
  { key: 'V', label: 'V', count: 2, points: 4, category: 'consonant' },
  { key: 'W', label: 'W', count: 2, points: 4, category: 'consonant' },
  { key: 'X', label: 'X', count: 1, points: 8, category: 'consonant' },
  { key: 'Y', label: 'Y', count: 2, points: 4, category: 'consonant' },
  { key: 'Z', label: 'Z', count: 1, points: 10, category: 'consonant' },
  { key: '_', label: '_', count: 2, points: 0, category: 'blank' },
];

/**
 * Equal-probability 26-letter A–Z bag (without replacement):
 * 1 copy of each letter (5 vowels = 19.2%, 21 consonants = 80.8%).
 */
export const UNIFORM_26_SPECS: readonly TileSpec[] = ALPHABET_LETTERS.map((letter) => ({
  key: letter,
  label: letter,
  count: 1,
  points: 1,
  category: VOWEL_SET.has(letter) ? 'vowel' : 'consonant',
}));

/**
 * Classroom Phonics Tile Set (41 tiles):
 * 2× each vowel (10) + 1× each consonant (21) + 10 common digraphs
 * (consonant digraphs: sh, ch, th, wh, ph, ck; vowel teams: ee, oo, ai, ea).
 */
export const PHONICS_SPECS: readonly TileSpec[] = [
  ...ALPHABET_LETTERS.map((letter): TileSpec => ({
    key: letter,
    label: letter,
    count: VOWEL_SET.has(letter) ? 2 : 1,
    points: 0,
    category: VOWEL_SET.has(letter) ? 'vowel' : 'consonant',
  })),
  { key: 'sh', label: 'sh', count: 1, points: 0, category: 'consonantDigraph' },
  { key: 'ch', label: 'ch', count: 1, points: 0, category: 'consonantDigraph' },
  { key: 'th', label: 'th', count: 1, points: 0, category: 'consonantDigraph' },
  { key: 'wh', label: 'wh', count: 1, points: 0, category: 'consonantDigraph' },
  { key: 'ph', label: 'ph', count: 1, points: 0, category: 'consonantDigraph' },
  { key: 'ck', label: 'ck', count: 1, points: 0, category: 'consonantDigraph' },
  { key: 'ee', label: 'ee', count: 1, points: 0, category: 'vowelDigraph' },
  { key: 'oo', label: 'oo', count: 1, points: 0, category: 'vowelDigraph' },
  { key: 'ai', label: 'ai', count: 1, points: 0, category: 'vowelDigraph' },
  { key: 'ea', label: 'ea', count: 1, points: 0, category: 'vowelDigraph' },
];

export function getBagSpecs(mode: BagMode): readonly TileSpec[] {
  if (mode === 'uniform26') return UNIFORM_26_SPECS;
  if (mode === 'phonics') return PHONICS_SPECS;
  return WEIGHTED_100_SPECS;
}

export function getInitialBagSize(mode: BagMode): number {
  return getBagSpecs(mode).reduce((sum, spec) => sum + spec.count, 0);
}

/** Build a freshly shuffled finite tile bag using Web Crypto Fisher–Yates shuffle */
export function createShuffledBag(mode: BagMode): LetterTile[] {
  const specs = getBagSpecs(mode);
  const tiles: LetterTile[] = [];
  for (const spec of specs) {
    for (let i = 0; i < spec.count; i++) {
      tiles.push({
        id: `${mode}-${spec.key}-${i}`,
        key: spec.key,
        label: spec.label,
        points: spec.points,
        category: spec.category,
      });
    }
  }
  return shuffle(tiles);
}

/** Draw up to `count` tiles without replacement from the front of the shuffled bag */
export function drawFromBag(
  bag: readonly LetterTile[],
  count: number
): { drawn: LetterTile[]; remaining: LetterTile[] } {
  const safeCount = Math.max(0, Math.min(count, bag.length));
  return {
    drawn: bag.slice(0, safeCount),
    remaining: bag.slice(safeCount),
  };
}

/**
 * Exchange selected tiles from the rack:
 * draws replacement tiles first (authentic rule so you never draw back the exact tiles
 * before returning them), then returns the swapped tiles into the bag and reshuffles.
 */
export function exchangeRackTiles(
  bag: readonly LetterTile[],
  rack: readonly LetterTile[],
  selectedIds: ReadonlySet<string>
): { nextBag: LetterTile[]; nextRack: LetterTile[]; swappedCount: number } {
  const toSwap = rack.filter((tile) => selectedIds.has(tile.id));
  if (toSwap.length === 0 || bag.length < toSwap.length) {
    return {
      nextBag: [...bag],
      nextRack: [...rack],
      swappedCount: 0,
    };
  }

  const { drawn, remaining } = drawFromBag(bag, toSwap.length);
  const returnedTiles = toSwap.map((tile) => ({
    ...tile,
    assignedLetter: undefined,
  }));
  const nextBag = shuffle([...remaining, ...returnedTiles]);

  let drawnIdx = 0;
  const nextRack = rack.map((tile) => {
    if (selectedIds.has(tile.id)) {
      const replacement = drawn[drawnIdx];
      drawnIdx += 1;
      return replacement;
    }
    return tile;
  });

  return {
    nextBag,
    nextRack,
    swappedCount: toSwap.length,
  };
}

/** Move a tile left (-1) or right (+1) in an ordered tile array */
export function moveTileInList(
  tiles: readonly LetterTile[],
  tileId: string,
  direction: -1 | 1
): LetterTile[] {
  const index = tiles.findIndex((tile) => tile.id === tileId);
  if (index < 0) return [...tiles];
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= tiles.length) return [...tiles];

  const next = [...tiles];
  [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
  return next;
}

/** Shuffle tiles using Web Crypto Fisher–Yates */
export function shuffleTiles(tiles: readonly LetterTile[]): LetterTile[] {
  return shuffle(tiles);
}

/** Determine whether a tile acts as a vowel (including vowel digraphs and assigned blanks) */
export function isVowelTile(tile: LetterTile): boolean {
  if (tile.category === 'vowel' || tile.category === 'vowelDigraph') return true;
  if (tile.category === 'blank' && tile.assignedLetter) {
    return VOWEL_SET.has(tile.assignedLetter.toUpperCase());
  }
  return false;
}

export function isBlankUnassigned(tile: LetterTile): boolean {
  return tile.category === 'blank' && !tile.assignedLetter;
}

/** Compute vowel / consonant / blank counts and percentages for any tile collection */
export function computeTileRatio(tiles: readonly LetterTile[]): TileRatioStats {
  let vowels = 0;
  let consonants = 0;
  let blanks = 0;

  for (const tile of tiles) {
    if (isBlankUnassigned(tile)) {
      blanks += 1;
    } else if (isVowelTile(tile)) {
      vowels += 1;
    } else {
      consonants += 1;
    }
  }

  const total = tiles.length;
  const vowelPct = total > 0 ? (vowels / total) * 100 : 0;
  const consonantPct = total > 0 ? (consonants / total) * 100 : 0;

  return {
    total,
    vowels,
    consonants,
    blanks,
    vowelPct,
    consonantPct,
  };
}

/** Build the per-letter remaining count and exact next-draw probability table */
export function computeBagDistribution(
  mode: BagMode,
  remainingBag: readonly LetterTile[]
): BagDistributionEntry[] {
  const specs = getBagSpecs(mode);
  const counts = new Map<string, number>();
  for (const tile of remainingBag) {
    counts.set(tile.key, (counts.get(tile.key) ?? 0) + 1);
  }
  const totalRemaining = remainingBag.length;

  return specs.map((spec) => {
    const remainingCount = counts.get(spec.key) ?? 0;
    return {
      key: spec.key,
      label: spec.label,
      points: spec.points,
      category: spec.category,
      initialCount: spec.count,
      remainingCount,
      nextDrawProbability: totalRemaining > 0 ? (remainingCount / totalRemaining) * 100 : 0,
    };
  });
}

/** Format display text for a tile */
export function getTileDisplayLabel(tile: LetterTile): string {
  if (tile.category === 'blank') {
    return tile.assignedLetter ?? '?';
  }
  return tile.label;
}

/** Join tray tiles into a copyable word string */
export function buildSpelledWord(tray: readonly LetterTile[]): string {
  return tray
    .map((tile) => {
      if (tile.category === 'blank') {
        return tile.assignedLetter ?? '_';
      }
      return tile.label;
    })
    .join('');
}

/** Sum tile point values for a word */
export function computeWordPoints(tray: readonly LetterTile[]): number {
  return tray.reduce((sum, tile) => sum + tile.points, 0);
}
