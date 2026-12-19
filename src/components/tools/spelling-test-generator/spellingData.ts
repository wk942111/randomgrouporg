import { shuffle } from '@/utils/random';

export type GradePresetKey = 'k2' | 'g35' | 'g68';

export interface SpellingWordItem {
  id: string;
  word: string;
  sentence: string;
}

export interface CharDiffToken {
  char: string;
  status: 'match' | 'replace' | 'insert' | 'delete';
  expectedChar?: string;
}

export interface GradedSpellingItem {
  index: number;
  item: SpellingWordItem;
  answer: string;
  isCorrect: boolean;
  distance: number;
  diff: CharDiffToken[];
}

export interface GradePresetDefinition {
  key: GradePresetKey;
  defaultRate: number;
  words: readonly { word: string; sentence: string }[];
}

export const GRADE_PRESETS: Record<GradePresetKey, GradePresetDefinition> = {
  k2: {
    key: 'k2',
    defaultRate: 0.8,
    words: [
      { word: 'because', sentence: 'We stayed inside because it started to rain.' },
      { word: 'friend', sentence: 'My best friend shared a red apple at lunch.' },
      { word: 'school', sentence: 'The yellow bus stops right in front of our school.' },
      { word: 'family', sentence: 'Our whole family went to the park on Sunday.' },
      { word: 'yellow', sentence: 'She painted a bright yellow sun in the corner.' },
      { word: 'garden', sentence: 'Carrots and peas grow well in the sunny garden.' },
      { word: 'pencil', sentence: 'Please sharpen your pencil before writing the story.' },
      { word: 'window', sentence: 'A small blue bird landed outside the classroom window.' },
      { word: 'little', sentence: 'The little puppy chased a rolling tennis ball.' },
      { word: 'before', sentence: 'Wash your hands with soap before eating dinner.' },
      { word: 'animal', sentence: 'The giraffe is the tallest animal at the zoo.' },
      { word: 'morning', sentence: 'Cool breeze filled the yard early in the morning.' },
    ],
  },
  g35: {
    key: 'g35',
    defaultRate: 0.9,
    words: [
      { word: 'separate', sentence: 'Please separate the clean paper from the recycling bin.' },
      { word: 'necessary', sentence: 'A warm coat is necessary during the winter hike.' },
      { word: 'library', sentence: 'We borrowed three science books from the local library.' },
      { word: 'tomorrow', sentence: 'The class will present its group posters tomorrow afternoon.' },
      { word: 'calendar', sentence: 'Mark the field trip date on the wall calendar.' },
      { word: 'believe', sentence: 'I believe consistent daily practice builds strong confidence.' },
      { word: 'different', sentence: 'Every snowflake forms a slightly different crystal pattern.' },
      { word: 'mountain', sentence: 'Snow stayed on the mountain peak until late June.' },
      { word: 'surprise', sentence: 'The unexpected rainbow was a wonderful surprise after class.' },
      { word: 'weather', sentence: 'Check the morning weather report before packing your bag.' },
      { word: 'disappear', sentence: 'Footprints in dry sand quickly disappear in the wind.' },
      { word: 'remember', sentence: 'Try to remember all five steps of the experiment.' },
      { word: 'business', sentence: 'Her aunt opened a small bakery business downtown.' },
      { word: 'February', sentence: 'February is the shortest month of the entire year.' },
      { word: 'knowledge', sentence: 'Reading widely expands your vocabulary and general knowledge.' },
    ],
  },
  g68: {
    key: 'g68',
    defaultRate: 1.0,
    words: [
      { word: 'accommodate', sentence: 'The new auditorium can accommodate four hundred guests.' },
      { word: 'conscience', sentence: 'His conscience reminded him to return the lost wallet.' },
      { word: 'environment', sentence: 'Planting native trees helps protect the local environment.' },
      { word: 'guarantee', sentence: 'Careful preparation does not guarantee perfection, yet it helps.' },
      { word: 'rhythm', sentence: 'The drummer kept a steady rhythm throughout the concert.' },
      { word: 'independent', sentence: 'Each student completed an independent research project.' },
      { word: 'occurrence', sentence: 'A total solar eclipse is a rare natural occurrence.' },
      { word: 'maintenance', sentence: 'Regular bicycle maintenance keeps the brakes safe and smooth.' },
      { word: 'privilege', sentence: 'Serving as team captain is both a privilege and duty.' },
      { word: 'questionnaire', sentence: 'Please complete the anonymous questionnaire after the workshop.' },
      { word: 'recommended', sentence: 'The librarian recommended a historical biography for our report.' },
      { word: 'perseverance', sentence: 'Solving tough math puzzles rewards patience and perseverance.' },
      { word: 'pronunciation', sentence: 'Listening carefully improves both spelling and pronunciation.' },
      { word: 'restaurant', sentence: 'They celebrated graduation at a quiet family restaurant.' },
      { word: 'bureaucracy', sentence: 'Streamlining forms helped reduce unnecessary office bureaucracy.' },
    ],
  },
};

export const MAX_SPELLING_WORDS = 100;

/** Format a grade preset into editable `word | sentence` lines */
export function formatPresetToText(presetKey: GradePresetKey): string {
  return GRADE_PRESETS[presetKey].words
    .map((entry) => `${entry.word} | ${entry.sentence}`)
    .join('\n');
}

/** Parse multiline teacher/parent input (`word` or `word | example sentence`) */
export function parseWordEntries(rawText: string): SpellingWordItem[] {
  const lines = rawText.split(/\r?\n/);
  const items: SpellingWordItem[] = [];
  const seen = new Set<string>();

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    let word = '';
    let sentence = '';

    const pipeIdx = trimmed.indexOf('|');
    const tabIdx = trimmed.indexOf('\t');

    if (pipeIdx !== -1) {
      word = trimmed.slice(0, pipeIdx).trim();
      sentence = trimmed.slice(pipeIdx + 1).trim();
    } else if (tabIdx !== -1) {
      word = trimmed.slice(0, tabIdx).trim();
      sentence = trimmed.slice(tabIdx + 1).trim();
    } else {
      word = trimmed;
    }

    if (!word) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    items.push({
      id: `w-${items.length + 1}-${key}`,
      word,
      sentence,
    });

    if (items.length >= MAX_SPELLING_WORDS) break;
  }

  return items;
}

/** Escape special regex characters */
function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Mask the target word inside its context sentence for student hints/worksheets */
export function maskWordInSentence(sentence: string, word: string): string {
  if (!sentence || !word) return sentence;
  const escaped = escapeRegExp(word.trim());
  if (!escaped) return sentence;
  const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '_____');
  }
  const fallbackRegex = new RegExp(escaped, 'gi');
  return sentence.replace(fallbackRegex, '_____');
}

/** Build a test word list, optionally shuffled via CSPRNG Fisher-Yates */
export function buildTestWordList(
  items: readonly SpellingWordItem[],
  shouldShuffle: boolean
): SpellingWordItem[] {
  if (items.length === 0) return [];
  return shouldShuffle ? shuffle(items) : [...items];
}

/**
 * Compute exact Levenshtein edit distance and character-level alignment
 * between expected word and student's typed answer (case-insensitive).
 */
export function computeLevenshteinDiff(
  expectedRaw: string,
  actualRaw: string
): { distance: number; isCorrect: boolean; diff: CharDiffToken[] } {
  const expected = expectedRaw.trim();
  const actual = actualRaw.trim();
  const expChars = Array.from(expected);
  const actChars = Array.from(actual);
  const expLower = expChars.map((c) => c.toLowerCase());
  const actLower = actChars.map((c) => c.toLowerCase());

  const m = expLower.length;
  const n = actLower.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = expLower[i - 1] === actLower[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // delete (student missed expected char)
        dp[i][j - 1] + 1, // insert (student typed extra char)
        dp[i - 1][j - 1] + cost // match or replace
      );
    }
  }

  const distance = dp[m][n];
  const diff: CharDiffToken[] = [];
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && expLower[i - 1] === actLower[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      diff.push({ char: actChars[j - 1], status: 'match', expectedChar: expChars[i - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      diff.push({ char: actChars[j - 1], status: 'replace', expectedChar: expChars[i - 1] });
      i--;
      j--;
    } else if (j > 0 && dp[i][j] === dp[i][j - 1] + 1) {
      diff.push({ char: actChars[j - 1], status: 'insert' });
      j--;
    } else {
      diff.push({ char: expChars[i - 1], status: 'delete', expectedChar: expChars[i - 1] });
      i--;
    }
  }

  diff.reverse();

  return {
    distance,
    isCorrect: distance === 0 && m > 0,
    diff,
  };
}

/** Grade an entire completed spelling test */
export function gradeSpellingTest(
  words: readonly SpellingWordItem[],
  answers: readonly string[]
): GradedSpellingItem[] {
  return words.map((item, index) => {
    const answer = (answers[index] ?? '').trim();
    const { distance, isCorrect, diff } = computeLevenshteinDiff(item.word, answer);
    return {
      index: index + 1,
      item,
      answer,
      isCorrect,
      distance,
      diff,
    };
  });
}
