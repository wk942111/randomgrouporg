export const WORD_LENGTH = 5;

/** 有自己词表的语言；中文、韩语、越南语、泰语页面使用英语词表 */
export type WordLang =
  | 'en'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'it'
  | 'nl'
  | 'pl'
  | 'sv'
  | 'hu'
  | 'ar'
  | 'ja';

export interface WordEntry {
  text: string;
  /** 用于匹配的 5 个小写字母（日语统一为平假名） */
  letters: string[];
}

export interface LetterFilters {
  /** 5 个位置上的已知字母，未知为空字符串 */
  pattern: string[];
  include: string[];
  exclude: string[];
}

/** 按语言拆分为独立的 chunk，只加载当前页面用到的词表 */
const LOADERS: Record<WordLang, () => Promise<{ default: string }>> = {
  en: () => import('./data/en'),
  es: () => import('./data/es'),
  pt: () => import('./data/pt'),
  fr: () => import('./data/fr'),
  de: () => import('./data/de'),
  it: () => import('./data/it'),
  nl: () => import('./data/nl'),
  pl: () => import('./data/pl'),
  sv: () => import('./data/sv'),
  hu: () => import('./data/hu'),
  ar: () => import('./data/ar'),
  ja: () => import('./data/ja'),
};

/** 在该语言里算独立字母的带符号字母，输入基础字母时不会匹配到它们 */
const OWN_LETTERS: Partial<Record<WordLang, string>> = {
  es: 'ñ',
  de: 'äöüß',
  pl: 'ąćęłńóśźż',
  sv: 'åäö',
  hu: 'áéíóöőúüű',
};

const KANA_ROWS = [
  'あいうえお',
  'かきくけこ',
  'さしすせそ',
  'たちつてと',
  'なにぬねの',
  'はひふへほ',
  'まみむめも',
  'やゆよ',
  'らりるれろ',
  'わをん',
];

export function getWordLang(locale: string): WordLang {
  return locale in LOADERS ? (locale as WordLang) : 'en';
}

export function getWordDir(lang: WordLang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

const stripMarks = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '');

/** 把输入拆成可匹配的字母：统一小写，忽略空格、数字和其他文字的字符 */
export function toLetters(raw: string, lang: WordLang): string[] {
  const text = raw.normalize('NFKC').toLowerCase();
  switch (lang) {
    case 'en':
      // 越南语等输入法会自动加声调，去掉后按基础字母处理
      return stripMarks(text.replace(/đ/g, 'd')).match(/[a-z]/g) ?? [];
    case 'ja':
      return (
        text
          .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
          .match(/[ぁ-ゖー]/g) ?? []
      );
    case 'ar':
      return text.match(/[ء-غف-ي]/g) ?? [];
    default:
      return text.match(/\p{Script=Latin}/gu) ?? [];
  }
}

/** 显示用的大写字母。ß 用 ẞ，避免变成两个字母 */
export function toUpper(letter: string): string {
  return letter === 'ß' ? 'ẞ' : letter.toUpperCase();
}

function foldLetter(letter: string, lang: WordLang): string {
  if (lang === 'ja' || OWN_LETTERS[lang]?.includes(letter)) return letter;
  return stripMarks(letter);
}

/** 输入 e 同时匹配 e 和 é；输入 é 只匹配 é */
function isSameLetter(wordLetter: string, typed: string, lang: WordLang): boolean {
  return wordLetter === typed || foldLetter(wordLetter, lang) === typed;
}

const cache = new Map<WordLang, Promise<WordEntry[]>>();

export function loadWords(lang: WordLang): Promise<WordEntry[]> {
  const cached = cache.get(lang);
  if (cached) return cached;
  const promise = LOADERS[lang]().then((module) =>
    module.default
      .trim()
      .split(/\s+/)
      .map((text) => ({ text, letters: toLetters(text, lang) }))
  );
  cache.set(lang, promise);
  // 加载失败不留在缓存里，可以重试
  promise.catch(() => cache.delete(lang));
  return promise;
}

export function filterWords(
  words: readonly WordEntry[],
  { pattern, include, exclude }: LetterFilters,
  lang: WordLang
): WordEntry[] {
  return words.filter(({ letters }) => {
    if (!pattern.every((typed, index) => !typed || isSameLetter(letters[index], typed, lang))) {
      return false;
    }
    // 同一个字母写两次，表示单词里至少要有两个
    const hasAll = include.every((typed) => {
      const needed = include.filter((item) => item === typed).length;
      return letters.filter((letter) => isSameLetter(letter, typed, lang)).length >= needed;
    });
    if (!hasAll) return false;
    // 已经填好的位置不受“不能包含”影响
    return !letters.some(
      (letter, index) => !pattern[index] && exclude.some((typed) => isSameLetter(letter, typed, lang))
    );
  });
}

/** 按首字母分组；日语按五十音的行分组 */
export function groupByInitial(
  words: readonly WordEntry[],
  lang: WordLang
): { label: string; words: string[] }[] {
  const groups = new Map<string, string[]>();
  words.forEach(({ text, letters }) => {
    const base = foldLetter(letters[0], lang);
    const row = lang === 'ja' ? KANA_ROWS.find((item) => item.includes(stripMarks(base))) : undefined;
    const label = row ? `${row[0]}行` : toUpper(base);
    const group = groups.get(label);
    if (group) group.push(text);
    else groups.set(label, [text]);
  });
  const { compare } = new Intl.Collator(lang);
  return Array.from(groups, ([label, items]) => ({ label, words: items })).sort((a, b) =>
    compare(a.label, b.label)
  );
}
