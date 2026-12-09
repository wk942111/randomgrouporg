import { shuffle } from '@/utils/random';

/** 经文主题（顺序即页面上的显示顺序） */
export const THEMES = [
  'hope',
  'comfort',
  'courage',
  'love',
  'gratitude',
  'wisdom',
  'peace',
  'faith',
] as const;
export type Theme = (typeof THEMES)[number];

export const TESTAMENTS = ['old', 'new'] as const;
export type Testament = (typeof TESTAMENTS)[number];

export type ThemeFilter = 'all' | 'favorites' | Theme;
export type TestamentFilter = 'all' | Testament;

export interface VerseMeta {
  id: string;
  theme: Theme;
  testament: Testament;
}

/** 当前语言译本的出处（按该译本自己的章节编号）和经文原文 */
export interface VerseText {
  ref: string;
  text: string;
}

/**
 * 经文 ID 为「书卷代码-章-起始节」，统一用英文 KJV 的编号。
 * 各语言的经文在文案 ui.verses.<id>，由脚本从公有领域（葡语为 CC BY）译本逐字提取，不要手改。
 */
const VERSE_IDS: Record<Theme, Record<Testament, string[]>> = {
  hope: {
    old: [
      'jer-29-11', 'lam-3-22', 'isa-40-31', 'psa-130-5', 'psa-42-11', 'psa-71-5', 'psa-33-22',
    ],
    new: [
      'rom-15-13', 'rom-5-3', 'rom-8-25', '1co-2-9', 'rom-15-4', 'rom-12-12', '2co-4-16',
    ],
  },
  comfort: {
    old: [
      'psa-23-4', 'psa-34-18', 'psa-147-3', 'psa-46-1', 'isa-43-2', 'psa-55-22', 'psa-121-1',
    ],
    new: [
      'mat-11-28', '2co-1-3', 'jhn-14-1', 'mat-5-4', '1pe-5-7', 'rev-21-4', '2co-12-9',
    ],
  },
  courage: {
    old: [
      'jos-1-9', 'isa-41-10', 'psa-27-1', 'psa-27-14', 'deu-31-8', 'psa-31-24', 'psa-56-3',
    ],
    new: [
      '2ti-1-7', 'php-4-12', 'eph-6-10', '1co-15-58', 'heb-13-6', 'rom-8-31', 'gal-6-9',
    ],
  },
  love: {
    old: [
      'lev-19-18', 'deu-6-5', 'pro-17-17', 'pro-10-12', 'zep-3-17', 'psa-86-15', 'sng-8-7',
    ],
    new: [
      'jhn-3-16', '1co-13-4', '1co-13-13', 'jhn-13-34', 'rom-8-38', '1jn-4-7', 'col-3-14',
    ],
  },
  gratitude: {
    old: [
      'psa-118-24', 'psa-136-1', 'psa-100-4', 'psa-103-1', 'psa-9-1', 'psa-126-3', 'psa-139-14',
    ],
    new: [
      '1th-5-16', 'col-3-17', 'eph-5-19', '2co-9-15', 'jas-1-17', 'col-2-6', '1co-15-57',
    ],
  },
  wisdom: {
    old: [
      'pro-3-5', 'pro-9-10', 'mic-6-8', 'pro-15-1', 'psa-119-105', 'psa-90-12', 'ecc-3-1',
    ],
    new: [
      'jas-1-5', 'jas-3-17', 'jas-1-19', 'php-4-8', 'rom-12-2', 'mat-7-24', 'mat-7-12',
    ],
  },
  peace: {
    old: [
      'num-6-24', 'isa-26-3', 'psa-29-11', 'psa-4-8', 'psa-46-10', 'isa-54-10', 'psa-23-1',
    ],
    new: [
      'jhn-14-27', 'php-4-6', 'jhn-16-33', 'mat-5-9', 'rom-12-18', 'col-3-15', '2th-3-16',
    ],
  },
  faith: {
    old: [
      'psa-37-5', 'isa-12-2', 'psa-91-1', 'jer-17-7', 'nam-1-7', 'pro-18-10', 'psa-143-8',
    ],
    new: [
      'heb-11-1', '2co-5-7', 'mat-7-7', 'jhn-20-29', '1pe-1-8', 'rom-8-28', 'heb-12-1',
    ],
  },
};

export const VERSES: VerseMeta[] = THEMES.flatMap((theme) =>
  TESTAMENTS.flatMap((testament) =>
    VERSE_IDS[theme][testament].map((id) => ({ id, theme, testament }))
  )
);

/** 各语言译本的文本来源；license 为授权条款或版权说明页（来源页已写明公有领域的不再单列） */
export const SOURCE_LINKS: Record<string, { text: string; license?: string }> = {
  en: { text: 'https://ebible.org/find/details.php?id=eng-kjv2006' },
  zh: { text: 'https://ebible.org/find/details.php?id=cmn-cu89s' },
  'zh-Hant': { text: 'https://crosswire.org/sword/modules/ModInfo.jsp?modName=ChiUn' },
  ko: {
    text: 'https://www.bskorea.or.kr/bible/korbibReadpage.php?version=HAN&book=gen&chap=1',
    license: 'https://www.bskorea.or.kr/bbs/content.php?co_id=subpage2_3_4_1',
  },
  ja: {
    text: 'https://crosswire.org/sword/modules/ModInfo.jsp?modName=JapKougo',
    license: 'https://www.bible.or.jp/read/bible_copyright.html',
  },
  pt: {
    text: 'https://sites.google.com/site/biblialivre/',
    license: 'https://creativecommons.org/licenses/by/3.0/br/',
  },
  es: { text: 'https://ebible.org/find/details.php?id=spaRV1909' },
  de: { text: 'https://ebible.org/find/details.php?id=deu1912' },
  fr: { text: 'https://ebible.org/find/details.php?id=fraLSG' },
  vi: { text: 'https://ebible.org/find/details.php?id=vie1934' },
  ar: { text: 'https://ebible.org/find/details.php?id=arb-vd' },
  hu: { text: 'https://crosswire.org/sword/modules/ModInfo.jsp?modName=HunKar' },
  nl: { text: 'https://ebible.org/find/details.php?id=nld' },
  pl: { text: 'https://crosswire.org/sword/modules/ModInfo.jsp?modName=PolGdanska' },
  it: { text: 'https://ebible.org/find/details.php?id=ita1927' },
  sv: { text: 'https://runeberg.org/bibeln/' },
  th: { text: 'https://ebible.org/find/details.php?id=thafb' },
};

export function buildPool(
  theme: ThemeFilter,
  testament: TestamentFilter,
  favorites: readonly string[]
): VerseMeta[] {
  return VERSES.filter(
    (verse) =>
      (testament === 'all' || verse.testament === testament) &&
      (theme === 'all' ||
        (theme === 'favorites' ? favorites.includes(verse.id) : verse.theme === theme))
  );
}

/**
 * 从范围内抽一条没看过的；全部看完后重新洗牌（范围内不止一条时避开正在显示的那条）。
 * 返回更新后的已看集合。
 */
export function drawVerse(
  pool: readonly VerseMeta[],
  seen: ReadonlySet<string>,
  currentId: string | null
): { verse: VerseMeta | null; seen: Set<string>; reshuffled: boolean } {
  const unseen = pool.filter(({ id }) => !seen.has(id));
  const reshuffled = unseen.length === 0 && pool.length > 1;
  const nextSeen = new Set(Array.from(seen));
  if (unseen.length === 0) pool.forEach(({ id }) => nextSeen.delete(id));

  const others = pool.filter(({ id }) => id !== currentId);
  const candidates = unseen.length > 0 ? unseen : others.length > 0 ? others : pool;
  const verse = shuffle(candidates)[0] ?? null;
  if (verse) nextSeen.add(verse.id);
  return { verse, seen: nextSeen, reshuffled };
}

/**
 * 今日经文：按用户本地日期固定，一天换一条。
 * 步长 37 与总数 112 互质，因此连续 112 天不重复，相邻两天也不会是同一主题。
 */
export function getVerseOfTheDay(now: Date): VerseMeta {
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return VERSES[(day * 37) % VERSES.length];
}
