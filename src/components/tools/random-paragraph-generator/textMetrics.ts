/**
 * 多语言段落文本统计与阅读时长估算（纯逻辑，便于单元测试）
 *
 * 区分两类语言：
 * 1. 空格分词语言（en, pt, es, de, fr, vi, ar, hu, nl, pl, it, sv）：
 *    按词数统计，标准朗读 130 wpm、默读 230 wpm。
 * 2. 中日韩与泰语字符计数语言（zh, zh-Hant, ja, ko, th）：
 *    按有效文字字符数统计，并按各语言标准朗读/默读字速估算时长。
 */

export type CountingMode = 'words' | 'characters';

export interface DurationParts {
  totalSeconds: number;
  minutes: number;
  seconds: number;
}

export interface TextMetrics {
  paragraphs: number;
  sentences: number;
  /** 空格分词语言的词数（对于无空格分词语言为 0） */
  words: number;
  /** 总字符数（不含段落间换行符） */
  characters: number;
  /** 不含空白符的字符数 */
  charactersNoSpaces: number;
  /** 有效文字字符数（汉字/假名/谚文/泰文/字母/数字） */
  meaningfulChars: number;
  /** 当前语言的主要计数模式 */
  countingMode: CountingMode;
  /** 主计数（空格分词语言为词数，中日韩泰为有效字符数） */
  primaryCount: number;
  /** 默读估算时长 */
  silentReading: DurationParts;
  /** 朗读估算时长 */
  aloudReading: DurationParts;
  /** 本语言估算所用的朗读/默读基准速率（单位：wpm 或 cpm） */
  rates: {
    aloud: number;
    silent: number;
    unit: 'wpm' | 'cpm';
  };
}

interface ReadingSpeed {
  aloud: number;
  silent: number;
  unit: 'wpm' | 'cpm';
}

const CHAR_BASED_LOCALES = new Set(['zh', 'zh-Hant', 'ja', 'ko', 'th']);
const SPACELESS_LOCALES = new Set(['zh', 'zh-Hant', 'ja', 'th']);

const READING_SPEEDS: Record<string, ReadingSpeed> = {
  zh: { aloud: 220, silent: 420, unit: 'cpm' },
  'zh-Hant': { aloud: 220, silent: 420, unit: 'cpm' },
  ja: { aloud: 300, silent: 500, unit: 'cpm' },
  ko: { aloud: 260, silent: 450, unit: 'cpm' },
  th: { aloud: 360, silent: 600, unit: 'cpm' },
};

const DEFAULT_WORD_SPEED: ReadingSpeed = {
  aloud: 130,
  silent: 230,
  unit: 'wpm',
};

/** 常见英文/欧语缩写，避免被句点误判为句尾 */
const ABBREVIATION_PATTERN =
  /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|Inc|Ltd|Fig|No|Vol|approx)\./gi;

/** Unicode 词匹配：兼容重音字母、越南语、阿拉伯语、词内撇号与连字符 */
const WORD_PATTERN = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;

/** 有效文字字符（含泰语组合元音/声调标记 \p{M}） */
const THAI_CHAR_PATTERN = /[\p{L}\p{M}\p{N}]/gu;
const GENERAL_LETTER_NUMBER_PATTERN = /[\p{L}\p{N}]/gu;

export function normalizeLocale(locale: string): string {
  if (locale === 'zh-Hant' || locale.toLowerCase() === 'zh-tw' || locale.toLowerCase() === 'zh-hk') {
    return 'zh-Hant';
  }
  return locale.split('-')[0].toLowerCase();
}

export function isCharBasedLocale(locale: string): boolean {
  return CHAR_BASED_LOCALES.has(normalizeLocale(locale));
}

export function getReadingSpeed(locale: string): ReadingSpeed {
  const key = normalizeLocale(locale);
  return READING_SPEEDS[key] ?? DEFAULT_WORD_SPEED;
}

/** 统计单段或整篇文本中的词数（仅针对空格分词语言，无空格语言返回 0） */
export function countWords(text: string, locale: string): number {
  const normalized = normalizeLocale(locale);
  if (SPACELESS_LOCALES.has(normalized)) return 0;
  const matches = text.match(WORD_PATTERN);
  return matches ? matches.length : 0;
}

/** 统计有效文字字符数 */
export function countMeaningfulChars(text: string, locale: string): number {
  const normalized = normalizeLocale(locale);
  const pattern = normalized === 'th' ? THAI_CHAR_PATTERN : GENERAL_LETTER_NUMBER_PATTERN;
  const matches = text.match(pattern);
  return matches ? matches.length : 0;
}

/** 统计单段文本的句子数 */
export function countSentencesInParagraph(text: string, locale: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const normalized = normalizeLocale(locale);

  // 泰语传统文本不使用西式句号，而是以空格作为句界
  if (normalized === 'th' && !/[.!?。！？؟]/.test(trimmed)) {
    const segments = trimmed
      .split(/\s+/)
      .map((part) => part.trim())
      .filter((part) => /[\p{L}\p{N}]/u.test(part));
    return Math.max(1, segments.length);
  }

  // 保护缩写与小数点，防止误切分
  const sanitized = trimmed
    .replace(ABBREVIATION_PATTERN, (match) => match.slice(0, -1))
    .replace(/(\d)\.(\d)/g, '$1$2')
    .replace(/\b([A-Za-z])\.([A-Za-z])\./g, '$1$2');

  const segments = sanitized
    .split(/[.!?。！？؟…]+/)
    .map((part) => part.trim())
    .filter((part) => /[\p{L}\p{N}]/u.test(part));

  return Math.max(1, segments.length);
}

/** 将总字数/词数和速率（每分钟）转换为分秒结构 */
export function estimateDuration(count: number, ratePerMinute: number): DurationParts {
  if (count <= 0 || ratePerMinute <= 0) {
    return { totalSeconds: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.max(1, Math.round((count / ratePerMinute) * 60));
  return {
    totalSeconds,
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  };
}

/** 汇总计算一组段落的全部文本指标与阅读时长 */
export function analyzeParagraphs(paragraphs: readonly string[], locale: string): TextMetrics {
  const valid = paragraphs.map((p) => p.trim()).filter(Boolean);
  const countingMode: CountingMode = isCharBasedLocale(locale) ? 'characters' : 'words';
  const rates = getReadingSpeed(locale);

  if (valid.length === 0) {
    return {
      paragraphs: 0,
      sentences: 0,
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      meaningfulChars: 0,
      countingMode,
      primaryCount: 0,
      silentReading: { totalSeconds: 0, minutes: 0, seconds: 0 },
      aloudReading: { totalSeconds: 0, minutes: 0, seconds: 0 },
      rates,
    };
  }

  const joined = valid.join(' ');
  const sentences = valid.reduce((sum, text) => sum + countSentencesInParagraph(text, locale), 0);
  const words = countWords(joined, locale);
  const characters = valid.reduce((sum, text) => sum + text.length, 0);
  const charactersNoSpaces = valid.reduce((sum, text) => sum + text.replace(/\s+/g, '').length, 0);
  const meaningfulChars = countMeaningfulChars(joined, locale);
  const primaryCount = countingMode === 'characters' ? meaningfulChars : words;

  return {
    paragraphs: valid.length,
    sentences,
    words,
    characters,
    charactersNoSpaces,
    meaningfulChars,
    countingMode,
    primaryCount,
    silentReading: estimateDuration(primaryCount, rates.silent),
    aloudReading: estimateDuration(primaryCount, rates.aloud),
    rates,
  };
}
