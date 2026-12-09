import type { SourceId } from '../random-name-generator/types';
import type { Surname } from './surnameLogic';

/** 姓氏的来源类型，也是筛选项和标签的顺序 */
export const KINDS = ['occupation', 'trait', 'patronymic', 'place', 'clan', 'ornamental'] as const;
export type Kind = (typeof KINDS)[number];

/**
 * 含义条目按来源类型分组，键名对应文案里的 ui.meanings.<键名>。
 * 不同语言里意思相同的姓氏共用一条含义（如 Smith、Schmidt、Kovács）。
 */
const MEANING_KEYS = {
  occupation: [
    'smith', 'miller', 'baker', 'weaver', 'tailor', 'cook', 'fisher', 'farmer', 'shepherd', 'cooper',
    'carpenter', 'shoemaker', 'judge', 'priest', 'cartwright', 'estate', 'clerk', 'wright', 'walker',
    'fletcher', 'parker', 'smithSon', 'preacher',
  ],
  trait: [
    'king', 'young', 'white', 'red', 'dark', 'brown', 'small', 'big', 'tall', 'curly', 'newcomer',
    'pilgrim', 'wolf', 'fox', 'sparrow', 'falcon',
  ],
  patronymic: [
    'john', 'peter', 'martin', 'rodrigo', 'gonzalo', 'fernando', 'lope', 'andrew', 'karl', 'murphy',
    'garcia',
  ],
  place: [
    'woods', 'hill', 'spring', 'ironworks', 'tower', 'navarre', 'silva', 'olive', 'oak', 'stream',
    'coast', 'bridge', 'dike', 'frisian', 'cherry', 'stone', 'oakGrove', 'smithPlace', 'slav', 'croat',
    'german', 'greek', 'egyptian', 'aleppo', 'tanaka', 'takahashi', 'yamamoto', 'nakamura', 'kobayashi',
    'yamaguchi', 'inoue', 'watanabe',
  ],
  clan: [
    'wang', 'li', 'zhang', 'chen', 'huang', 'wu', 'zhao', 'ouyang', 'sato', 'kim', 'park', 'nguyen',
    'vu', 'tamim',
  ],
  ornamental: [
    'lindberg', 'lindstrom', 'bergstrom', 'bjork', 'goodGold', 'kindHeart', 'merit', 'moonlight', 'gold',
    'complete', 'prosper',
  ],
} as const satisfies Record<Kind, readonly string[]>;

export type MeaningKey = (typeof MEANING_KEYS)[Kind][number];

/**
 * 带含义的姓氏：[姓氏, 含义键名, 词根]。
 * 姓氏与姓名数据（random-name-generator/data）的条目完全一致：“甲/乙”为波兰语男/女形式或
 * 中文简/繁体，“=”后为罗马字。词根是原文单词，不需要翻译，与姓氏本身相同时省略。
 */
type Row = readonly [entry: string, meaning: MeaningKey, root?: string];

const ROWS: Record<SourceId, readonly Row[]> = {
  en: [
    ['Smith', 'smith'],
    ['Johnson', 'john', 'John + son'],
    ['Brown', 'brown'],
    ['Miller', 'miller'],
    ['Taylor', 'tailor', 'tailor'],
    ['Anderson', 'andrew', 'Andrew + son'],
    ['White', 'white'],
    ['Clark', 'clerk', 'clerk'],
    ['Walker', 'walker', 'walk'],
    ['Young', 'young'],
    ['King', 'king'],
    ['Wright', 'wright'],
    ['Hill', 'hill'],
    ['Baker', 'baker', 'bake'],
    ['Parker', 'parker', 'park'],
    ['Murphy', 'murphy', 'Ó Murchadha'],
    ['Cook', 'cook'],
    ['Cooper', 'cooper'],
    ['Wood', 'woods'],
    ['Fisher', 'fisher', 'fish'],
    ['Long', 'tall'],
    ['Palmer', 'pilgrim', 'palm'],
    ['Webb', 'weaver'],
    ['Newman', 'newcomer', 'new + man'],
    ['Fletcher', 'fletcher'],
  ],
  es: [
    ['García', 'garcia'],
    ['Rodríguez', 'rodrigo', 'Rodrigo + -ez'],
    ['González', 'gonzalo', 'Gonzalo + -ez'],
    ['Fernández', 'fernando', 'Fernando + -ez'],
    ['López', 'lope', 'Lope + -ez'],
    ['Martínez', 'martin', 'Martín + -ez'],
    ['Pérez', 'peter', 'Pero (Pedro) + -ez'],
    ['Moreno', 'dark'],
    ['Romero', 'pilgrim'],
    ['Navarro', 'navarre', 'Navarra'],
    ['Torres', 'tower', 'torre'],
    ['Herrera', 'ironworks', 'herrería'],
    ['Fuentes', 'spring', 'fuente'],
  ],
  pt: [
    ['Silva', 'silva'],
    ['Oliveira', 'olive'],
    ['Ferreira', 'ironworks', 'ferraria'],
    ['Costa', 'coast'],
    ['Rodrigues', 'rodrigo', 'Rodrigo + -es'],
    ['Carvalho', 'oak'],
    ['Ribeiro', 'stream'],
    ['Martins', 'martin', 'Martim + -es'],
    ['Gonçalves', 'gonzalo', 'Gonçalvo + -es'],
    ['Fernandes', 'fernando', 'Fernando + -es'],
    ['Lopes', 'lope', 'Lopo + -es'],
  ],
  fr: [
    ['Martin', 'martin'],
    ['Petit', 'small'],
    ['Dubois', 'woods', 'du + bois'],
    ['Lefebvre', 'smith', 'le + fèvre'],
    ['Leroy', 'king', 'le + roi'],
    ['Roux', 'red'],
    ['Dupont', 'bridge', 'du + pont'],
    ['Fontaine', 'spring'],
    ['Blanc', 'white'],
    ['Legrand', 'big', 'le + grand'],
    ['Meunier', 'miller'],
  ],
  de: [
    ['Müller', 'miller'],
    ['Schmidt', 'smith', 'Schmied'],
    ['Schneider', 'tailor', 'schneiden'],
    ['Fischer', 'fisher', 'Fisch'],
    ['Weber', 'weaver', 'weben'],
    ['Meyer', 'estate', 'Meier'],
    ['Wagner', 'cartwright', 'Wagen'],
    ['Becker', 'baker', 'Bäcker'],
    ['Hoffmann', 'estate', 'Hof + Mann'],
    ['Schäfer', 'shepherd', 'Schaf'],
    ['Koch', 'cook'],
    ['Bauer', 'farmer'],
    ['Richter', 'judge'],
    ['Klein', 'small'],
    ['Wolf', 'wolf'],
    ['Neumann', 'newcomer', 'neu + Mann'],
    ['Schwarz', 'dark'],
    ['Zimmermann', 'carpenter', 'Zimmer + Mann'],
    ['Krause', 'curly', 'kraus'],
    ['König', 'king'],
    ['Fuchs', 'fox'],
  ],
  it: [
    ['Rossi', 'red', 'rosso'],
    ['Russo', 'red', 'russu'],
    ['Ferrari', 'smith', 'ferraro'],
    ['Bianchi', 'white', 'bianco'],
    ['Ricci', 'curly', 'riccio'],
    ['Greco', 'greek'],
    ['Costa', 'coast'],
    ['Fontana', 'spring'],
    ['Longo', 'tall', 'lungo'],
  ],
  nl: [
    ['de Jong', 'young', 'jong'],
    ['Jansen', 'john', 'Jan + -sen'],
    ['de Vries', 'frisian', 'Fries'],
    ['van den Berg', 'hill', 'berg'],
    ['van Dijk', 'dike', 'dijk'],
    ['Bakker', 'baker'],
    ['Visser', 'fisher'],
    ['Smit', 'smith', 'smid'],
    ['de Boer', 'farmer', 'boer'],
    ['Mulder', 'miller'],
    ['de Groot', 'big', 'groot'],
    ['Bos', 'woods'],
    ['Vos', 'fox'],
    ['Kuiper', 'cooper'],
  ],
  pl: [
    ['Nowak', 'newcomer', 'nowy'],
    ['Kowalski/Kowalska', 'smithPlace', 'kowal + -ski'],
    ['Wiśniewski/Wiśniewska', 'cherry', 'wiśnia'],
    ['Kowalczyk', 'smithSon', 'kowal + -czyk'],
    ['Kamiński/Kamińska', 'stone', 'kamień'],
    ['Dąbrowski/Dąbrowska', 'oakGrove', 'dąbrowa'],
    ['Wróbel', 'sparrow'],
    ['Wilk', 'wolf'],
    ['Lis', 'fox'],
    ['Kołodziej', 'cartwright'],
  ],
  sv: [
    ['Andersson', 'andrew', 'Anders + son'],
    ['Johansson', 'john', 'Johan + son'],
    ['Karlsson', 'karl', 'Karl + son'],
    ['Persson', 'peter', 'Per + son'],
    ['Lindberg', 'lindberg', 'lind + berg'],
    ['Lindström', 'lindstrom', 'lind + ström'],
    ['Bergström', 'bergstrom', 'berg + ström'],
    ['Björk', 'bjork'],
  ],
  hu: [
    ['Nagy', 'big'],
    ['Kovács', 'smith'],
    ['Tóth', 'slav', 'tót'],
    ['Szabó', 'tailor'],
    ['Horváth', 'croat', 'horvát'],
    ['Varga', 'shoemaker'],
    ['Kiss', 'small', 'kis'],
    ['Molnár', 'miller'],
    ['Németh', 'german', 'német'],
    ['Farkas', 'wolf'],
    ['Papp', 'priest', 'pap'],
    ['Takács', 'weaver'],
    ['Juhász', 'shepherd', 'juh'],
    ['Fekete', 'dark'],
    ['Fehér', 'white'],
    ['Pintér', 'cooper'],
  ],
  vi: [
    ['Nguyễn', 'nguyen', '阮'],
    ['Trần', 'chen', '陳'],
    ['Hoàng', 'huang', '黃'],
    ['Huỳnh', 'huang', '黃'],
    ['Vũ', 'vu', '武'],
    ['Võ', 'vu', '武'],
    ['Ngô', 'wu', '吳'],
    ['Lý', 'li', '李'],
  ],
  th: [
    ['ทองดี=Thongdee', 'goodGold', 'ทอง + ดี'],
    ['บุญมี=Boonmee', 'merit', 'บุญ + มี'],
    ['ใจดี=Jaidee', 'kindHeart', 'ใจ + ดี'],
    ['แสงจันทร์=Saengchan', 'moonlight', 'แสง + จันทร์'],
    ['ทองคำ=Thongkham', 'gold', 'ทอง + คำ'],
    ['สมบูรณ์=Somboon', 'complete'],
    ['รุ่งเรือง=Rungrueang', 'prosper', 'รุ่ง + เรือง'],
  ],
  ar: [
    ['حداد=Haddad', 'smith'],
    ['النجار=Al-Najjar', 'carpenter', 'نجار'],
    ['القاضي=Al-Qadi', 'judge', 'قاضٍ'],
    ['خوري=Khoury', 'priest'],
    ['الخطيب=Al-Khatib', 'preacher', 'خطيب'],
    ['الطويل=Al-Tawil', 'tall', 'طويل'],
    ['شاهين=Shaheen', 'falcon'],
    ['المصري=Al-Masri', 'egyptian', 'مصر'],
    ['الحلبي=Al-Halabi', 'aleppo', 'حلب'],
    ['التميمي=Al-Tamimi', 'tamim', 'بنو تميم'],
  ],
  zh: [
    ['王=Wang', 'wang'],
    ['李=Li', 'li'],
    ['张/張=Zhang', 'zhang'],
    ['陈/陳=Chen', 'chen'],
    ['黄/黃=Huang', 'huang'],
    ['赵/趙=Zhao', 'zhao'],
    ['吴/吳=Wu', 'wu'],
    ['欧阳/歐陽=Ouyang', 'ouyang', '歐餘山 + 陽'],
  ],
  ja: [
    ['佐藤=Sato', 'sato', '佐 + 藤'],
    ['高橋=Takahashi', 'takahashi', '高 + 橋'],
    ['田中=Tanaka', 'tanaka', '田 + 中'],
    ['渡辺=Watanabe', 'watanabe', '渡辺津'],
    ['山本=Yamamoto', 'yamamoto', '山 + 本'],
    ['中村=Nakamura', 'nakamura', '中 + 村'],
    ['小林=Kobayashi', 'kobayashi', '小 + 林'],
    ['山口=Yamaguchi', 'yamaguchi', '山 + 口'],
    ['井上=Inoue', 'inoue', '井 + 上'],
  ],
  ko: [
    ['김=Kim', 'kim', '金'],
    ['이=Lee', 'li', '李'],
    ['박=Park', 'park', '박 (朴)'],
    ['장=Jang', 'zhang', '張'],
    ['오=Oh', 'wu', '吳'],
    ['황=Hwang', 'huang', '黃'],
  ],
};

export interface SurnameMeaning extends Surname {
  meaning: MeaningKey;
  kind: Kind;
  root?: string;
}

const KIND_BY_MEANING = new Map<MeaningKey, Kind>(
  KINDS.flatMap((kind) => MEANING_KEYS[kind].map((key): [MeaningKey, Kind] => [key, kind]))
);

function parseRow(source: SourceId, [entry, meaning, root]: Row): SurnameMeaning {
  const [forms, roman = ''] = entry.split('=');
  const [text, alt = ''] = forms.split('/');
  return { source, text, alt, roman, meaning, kind: KIND_BY_MEANING.get(meaning) ?? 'place', root };
}

/** 全部带含义的姓氏，按来源分组排列 */
export const SURNAME_MEANINGS: readonly SurnameMeaning[] = (
  Object.entries(ROWS) as [SourceId, readonly Row[]][]
).flatMap(([source, rows]) => rows.map((row) => parseRow(source, row)));

const BY_SURNAME = new Map(SURNAME_MEANINGS.map((item) => [`${item.source}:${item.text}`, item]));

export function findMeaning(source: SourceId, text: string): SurnameMeaning | undefined {
  return BY_SURNAME.get(`${source}:${text}`);
}

/** 含义相同的其他姓氏，多为其他语言里的对应姓氏 */
export function sameMeaning(item: SurnameMeaning): SurnameMeaning[] {
  return SURNAME_MEANINGS.filter((other) => other !== item && other.meaning === item.meaning);
}
