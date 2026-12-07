import { randomInt } from '@/utils/random';
import {
  SOURCE_IDS,
  type Gender,
  type GenderChoice,
  type GeneratedName,
  type NameEntry,
  type NameSource,
  type OutputMode,
  type SourceId,
} from './types';

/** 姓在前的来源 */
const SURNAME_FIRST: ReadonlySet<SourceId> = new Set<SourceId>(['zh', 'ja', 'ko', 'vi', 'hu']);
/** 原文里姓和名之间不加空格的来源 */
const NO_SPACE: ReadonlySet<SourceId> = new Set<SourceId>(['zh', 'ja', 'ko']);

export interface GenerateOptions {
  gender: GenderChoice;
  output: OutputMode;
  /** A–Z，空字符串表示不限 */
  initial: string;
  count: number;
  /** 西班牙语全名使用双姓 */
  doubleSurname: boolean;
  /** 中文显示繁体 */
  traditional: boolean;
}

/** 有性别形式的姓（波兰语 -ski/-ska） */
export function hasGenderedSurnames(id: SourceId): boolean {
  return id === 'pl';
}

/**
 * 用于首字母筛选的字母（A–Z）：
 * 非拉丁文字取罗马字，去掉重音，忽略 “van de” 这类小写前缀和阿拉伯语的 “Al-”。
 */
export function initialOf(entry: NameEntry): string {
  const base = (entry.roman ?? entry.text)
    .replace(/^Al-/, '')
    .replace(/^(?:[a-z]+ )+/, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .charAt(0)
    .toUpperCase();
  if (base === 'Ł') return 'L';
  if (base === 'Đ') return 'D';
  return base;
}

/** 当前设置下可用的首字母集合 */
export function availableInitials(
  sources: readonly NameSource[],
  gender: GenderChoice,
  output: OutputMode
): Set<string> {
  const letters = new Set<string>();
  sources.forEach((source) => {
    const pools =
      output === 'surname'
        ? [source.surnames]
        : gender === 'any'
          ? [source.female, source.male]
          : [source[gender]];
    pools.forEach((pool) => pool.forEach((entry) => letters.add(initialOf(entry))));
  });
  return letters;
}

/**
 * 不放回抽取 [0, size) 的整数。只记录被换走的位置，
 * 姓名组合有几千到几十万种时也不用先展开整个数组。
 */
class Deck {
  private readonly moved = new Map<number, number>();

  constructor(private remaining: number) {}

  get isEmpty(): boolean {
    return this.remaining === 0;
  }

  draw(): number {
    const index = randomInt(this.remaining);
    this.remaining -= 1;
    const value = this.moved.get(index) ?? index;
    this.moved.set(index, this.moved.get(this.remaining) ?? this.remaining);
    this.moved.delete(this.remaining);
    return value;
  }
}

interface Group {
  deck: Deck;
  build: (index: number) => GeneratedName | null;
}

function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function createGroup(source: NameSource, gender: Gender, options: GenerateOptions): Group {
  const { id, surnames } = source;
  const { output, initial } = options;

  const matches = (entry: NameEntry) => !initial || initialOf(entry) === initial;
  const givenText = (entry: NameEntry) =>
    id === 'zh' && options.traditional ? entry.alt ?? entry.text : entry.text;
  const surnameText = (entry: NameEntry) => {
    if (hasGenderedSurnames(id)) return gender === 'female' ? entry.alt ?? entry.text : entry.text;
    return givenText(entry);
  };

  if (output === 'surname') {
    const pool = surnames.filter(matches);
    return {
      deck: new Deck(pool.length),
      build: (index) => {
        const entry = pool[index];
        // 荷兰语姓氏单独出现时前缀首字母大写：de Vries → De Vries
        const text = capitalizeFirst(surnameText(entry));
        return { source: id, text, roman: entry.roman ?? '', given: '', surname: text, gender: null };
      },
    };
  }

  const givens = source[gender].filter(matches);

  if (output === 'given') {
    return {
      deck: new Deck(givens.length),
      build: (index) => {
        const entry = givens[index];
        const text = givenText(entry);
        return { source: id, text, roman: entry.roman ?? '', given: text, surname: '', gender };
      },
    };
  }

  const useDouble = id === 'es' && options.doubleSurname;
  const surnameCombos = useDouble ? surnames.length * surnames.length : surnames.length;

  return {
    deck: new Deck(givens.length * surnameCombos),
    build: (index) => {
      const givenEntry = givens[Math.floor(index / surnameCombos)];
      const rest = index % surnameCombos;
      const first = surnames[rest % surnames.length];
      const second = useDouble ? surnames[Math.floor(rest / surnames.length)] : null;

      const given = givenText(givenEntry);
      // 跳过 “Thomas Thomas”“García García”“Hoàng Hoàng Nam” 这类看起来像出错的组合
      if (given.split(' ')[0] === surnameText(first) || first === second) return null;

      const surname = second ? `${surnameText(first)} ${surnameText(second)}` : surnameText(first);
      const join = (givenPart: string, surnamePart: string, separator: string) =>
        SURNAME_FIRST.has(id)
          ? `${surnamePart}${separator}${givenPart}`
          : `${givenPart}${separator}${surnamePart}`;

      return {
        source: id,
        text: join(given, surname, NO_SPACE.has(id) ? '' : ' '),
        roman: givenEntry.roman && first.roman ? join(givenEntry.roman, first.roman, ' ') : '',
        given,
        surname,
        gender,
      };
    },
  };
}

/**
 * 生成不重复的名字。先等概率选来源，再等概率选性别，最后抽名字；
 * 可用组合不足 count 时返回全部可用的名字。
 */
export function generateNames(
  sources: readonly NameSource[],
  options: GenerateOptions
): GeneratedName[] {
  const genders: Gender[] = options.gender === 'any' ? ['female', 'male'] : [options.gender];

  let bySource = sources.map((source) => {
    // 仅姓且姓没有性别形式时，两组内容相同，只保留一组
    const needed =
      options.output === 'surname' && !hasGenderedSurnames(source.id) ? genders.slice(0, 1) : genders;
    return needed.map((gender) => createGroup(source, gender, options));
  });

  const seen = new Set<string>();
  const result: GeneratedName[] = [];

  while (result.length < options.count) {
    bySource = bySource
      .map((groups) => groups.filter((group) => !group.deck.isEmpty))
      .filter((groups) => groups.length > 0);
    if (bySource.length === 0) break;

    const groups = bySource[randomInt(bySource.length)];
    const group = groups[randomInt(groups.length)];
    const name = group.build(group.deck.draw());
    // 按显示文本去重：“Emma” 在多个来源里都有，混合时也只出现一次
    if (!name || seen.has(name.text)) continue;
    seen.add(name.text);
    result.push(name);
  }
  return result;
}

/** 复制与 TXT 使用的一行文本，非拉丁文字附罗马字 */
export function formatName(name: GeneratedName): string {
  return name.roman ? `${name.text} (${name.roman})` : name.text;
}

/** 页面语言对应的默认来源 */
export function sourceForLocale(locale: string): SourceId {
  const language = locale.split('-')[0];
  return SOURCE_IDS.find((id) => id === language) ?? 'en';
}
