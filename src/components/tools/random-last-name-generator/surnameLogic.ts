import { shuffle, randomInt } from '@/utils/random';
import { initialOf } from '../random-name-generator/nameLogic';
import type { NameSource, SourceId } from '../random-name-generator/types';
import { findMeaning, type Kind } from './meanings';

/** 一个姓氏（也是收藏的存储格式） */
export interface Surname {
  source: SourceId;
  text: string;
  /** 波兰语姓氏的女性形式，或中文繁体；没有则为空字符串 */
  alt: string;
  /** 罗马字，仅非拉丁文字来源有，否则为空字符串 */
  roman: string;
}

/** all：不限；meaning：只要带含义的；其余为指定来源类型（必然带含义） */
export type MeaningFilter = 'all' | 'meaning' | Kind;

/** 波兰语姓氏使用的形式 */
export type PolishForm = 'masculine' | 'feminine';

export interface DisplayOptions {
  traditional: boolean;
  polishForm: PolishForm;
}

/** 姓在前的来源 */
export const SURNAME_FIRST: ReadonlySet<SourceId> = new Set<SourceId>(['zh', 'ja', 'ko', 'vi', 'hu']);

export function surnameKey(item: Pick<Surname, 'source' | 'text'>): string {
  return `${item.source}:${item.text}`;
}

/** 各来源中符合含义筛选的姓氏 */
export function filterSurnames(sources: readonly NameSource[], filter: MeaningFilter): Surname[][] {
  return sources.map(({ id, surnames }) =>
    surnames
      .filter((entry) => {
        if (filter === 'all') return true;
        const meaning = findMeaning(id, entry.text);
        return meaning !== undefined && (filter === 'meaning' || meaning.kind === filter);
      })
      .map((entry) => ({
        source: id,
        text: entry.text,
        alt: entry.alt ?? '',
        roman: entry.roman ?? '',
      }))
  );
}

export function initialOfSurname(item: Surname): string {
  return initialOf({ text: item.text, roman: item.roman || undefined });
}

/**
 * 抽取不重复的姓氏：先等概率选来源，再从该来源不放回抽取。
 * 同一写法（如多个来源都有的 Martin）只出现一次；不足 count 时返回全部。
 */
export function pickSurnames(
  groups: readonly Surname[][],
  initial: string,
  count: number
): Surname[] {
  let decks = groups.map((group) =>
    shuffle(group.filter((item) => !initial || initialOfSurname(item) === initial))
  );
  const seen = new Set<string>();
  const result: Surname[] = [];

  while (result.length < count) {
    decks = decks.filter((deck) => deck.length > 0);
    if (decks.length === 0) break;
    const item = decks[randomInt(decks.length)].pop();
    if (!item || seen.has(item.text)) continue;
    seen.add(item.text);
    result.push(item);
  }
  return result;
}

/** 按当前设置选用的写法：繁体中文、波兰语女性形式 */
function surnameForm(item: Surname, options: DisplayOptions): string {
  const useAlt =
    (item.source === 'zh' && options.traditional) ||
    (item.source === 'pl' && options.polishForm === 'feminine');
  return useAlt && item.alt ? item.alt : item.text;
}

/** 单独显示时的写法，荷兰语前缀首字母大写：de Vries → De Vries */
export function displaySurname(item: Surname, options: DisplayOptions): string {
  const form = surnameForm(item, options);
  return form.charAt(0).toUpperCase() + form.slice(1);
}

const LATIN = /[A-Za-zÀ-ɏḀ-ỿ]/;
/** 名字与姓氏同为该文字时，姓名之间不加空格 */
const NATIVE_SCRIPT: Partial<Record<SourceId, RegExp>> = {
  zh: /^[㐀-鿿]+$/,
  ja: /^[々぀-ヿ㐀-鿿]+$/,
  ko: /^[가-힣]+$/,
};

/**
 * 名 + 姓的搭配，顺序按姓氏来源的习惯。
 * 名字是拉丁字母而姓氏不是时，用姓氏的罗马字，避免两种文字混排。
 */
export function pairWithFirstName(
  firstName: string,
  item: Surname,
  options: DisplayOptions
): string {
  const useRoman = item.roman !== '' && LATIN.test(firstName);
  const surname = useRoman ? item.roman : surnameForm(item, options);
  if (!SURNAME_FIRST.has(item.source)) return `${firstName} ${surname}`;
  const separator = !useRoman && NATIVE_SCRIPT[item.source]?.test(firstName) ? '' : ' ';
  return `${surname}${separator}${firstName}`;
}
