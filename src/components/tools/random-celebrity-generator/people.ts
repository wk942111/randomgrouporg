import { shuffle } from '@/utils/random';

/**
 * 名单的元数据（人工整理）。
 * 姓名与一句介绍在 src/messages/tools/celebrityGenerator/<locale>.json 的 ui.people，
 * 两处的 id 必须完全一致；增删人物时同步文案中写死的人数。
 *
 * 收录原则：只收因公开的职业成就或历史贡献而广为人知的成年人；
 * 不收现任或近期政治人物、宗教创始人、独裁者、罪犯，以及主要因争议或私生活出名的人。
 */

/** 类别（顺序即页面上的显示顺序） */
export const CATEGORIES = ['music', 'screen', 'sports', 'science', 'history', 'arts'] as const;
export type Category = (typeof CATEGORIES)[number];

/** 代表成就主要在 1950 年及以后为 modern，之前为 historical */
export type Era = 'modern' | 'historical';

export interface Person {
  id: string;
  category: Category;
  era: Era;
  /** ISO 3166 国家/地区代码；古代或归属有争议的人物用 UN M49 大区代码（如 150 欧洲） */
  regions: readonly string[];
}

export interface PersonText {
  name: string;
  /** 因何闻名；作为线索使用，不能出现姓名 */
  known: string;
}

export type PeopleTexts = Record<string, PersonText>;

export const PEOPLE: readonly Person[] = [
  { id: 'bach', category: 'music', era: 'historical', regions: ['DE'] },
  { id: 'mozart', category: 'music', era: 'historical', regions: ['AT'] },
  { id: 'beethoven', category: 'music', era: 'historical', regions: ['DE', 'AT'] },
  { id: 'chopin', category: 'music', era: 'historical', regions: ['PL', 'FR'] },
  { id: 'tchaikovsky', category: 'music', era: 'historical', regions: ['RU'] },
  { id: 'vivaldi', category: 'music', era: 'historical', regions: ['IT'] },
  { id: 'claraSchumann', category: 'music', era: 'historical', regions: ['DE'] },
  { id: 'liszt', category: 'music', era: 'historical', regions: ['HU'] },
  { id: 'louisArmstrong', category: 'music', era: 'historical', regions: ['US'] },
  { id: 'edithPiaf', category: 'music', era: 'historical', regions: ['FR'] },
  { id: 'ummKulthum', category: 'music', era: 'historical', regions: ['EG'] },
  { id: 'ellaFitzgerald', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'arethaFranklin', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'freddieMercury', category: 'music', era: 'modern', regions: ['GB'] },
  { id: 'paulMcCartney', category: 'music', era: 'modern', regions: ['GB'] },
  { id: 'bobMarley', category: 'music', era: 'modern', regions: ['JM'] },
  { id: 'stevieWonder', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'eltonJohn', category: 'music', era: 'modern', regions: ['GB'] },
  { id: 'dollyParton', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'celineDion', category: 'music', era: 'modern', regions: ['CA'] },
  { id: 'beyonce', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'taylorSwift', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'adele', category: 'music', era: 'modern', regions: ['GB'] },
  { id: 'edSheeran', category: 'music', era: 'modern', regions: ['GB'] },
  { id: 'ladyGaga', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'rihanna', category: 'music', era: 'modern', regions: ['BB'] },
  { id: 'mariaCallas', category: 'music', era: 'modern', regions: ['GR', 'US'] },
  { id: 'andreaBocelli', category: 'music', era: 'modern', regions: ['IT'] },
  { id: 'yoYoMa', category: 'music', era: 'modern', regions: ['US'] },
  { id: 'bjork', category: 'music', era: 'modern', regions: ['IS'] },
  { id: 'miriamMakeba', category: 'music', era: 'modern', regions: ['ZA'] },
  { id: 'celiaCruz', category: 'music', era: 'modern', regions: ['CU', 'US'] },
  { id: 'teresaTeng', category: 'music', era: 'modern', regions: ['030'] },
  { id: 'jayChou', category: 'music', era: 'modern', regions: ['030'] },
  { id: 'lisa', category: 'music', era: 'modern', regions: ['TH'] },
  { id: 'arRahman', category: 'music', era: 'modern', regions: ['IN'] },
  { id: 'busterKeaton', category: 'screen', era: 'historical', regions: ['US'] },
  { id: 'fredAstaire', category: 'screen', era: 'historical', regions: ['US'] },
  { id: 'waltDisney', category: 'screen', era: 'historical', regions: ['US'] },
  { id: 'orsonWelles', category: 'screen', era: 'historical', regions: ['US'] },
  { id: 'gretaGarbo', category: 'screen', era: 'historical', regions: ['SE', 'US'] },
  { id: 'marleneDietrich', category: 'screen', era: 'historical', regions: ['DE', 'US'] },
  { id: 'ingridBergman', category: 'screen', era: 'historical', regions: ['SE'] },
  { id: 'hedyLamarr', category: 'screen', era: 'historical', regions: ['AT', 'US'] },
  { id: 'judyGarland', category: 'screen', era: 'historical', regions: ['US'] },
  { id: 'annaMayWong', category: 'screen', era: 'historical', regions: ['US'] },
  { id: 'audreyHepburn', category: 'screen', era: 'modern', regions: ['GB'] },
  { id: 'akiraKurosawa', category: 'screen', era: 'modern', regions: ['JP'] },
  { id: 'bruceLee', category: 'screen', era: 'modern', regions: ['030', 'US'] },
  { id: 'michelleYeoh', category: 'screen', era: 'modern', regions: ['MY'] },
  { id: 'tonyLeung', category: 'screen', era: 'modern', regions: ['030'] },
  { id: 'hayaoMiyazaki', category: 'screen', era: 'modern', regions: ['JP'] },
  { id: 'stevenSpielberg', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'tomHanks', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'merylStreep', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'leonardoDiCaprio', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'emmaWatson', category: 'screen', era: 'modern', regions: ['GB'] },
  { id: 'harrisonFord', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'keanuReeves', category: 'screen', era: 'modern', regions: ['CA'] },
  { id: 'rowanAtkinson', category: 'screen', era: 'modern', regions: ['GB'] },
  { id: 'penelopeCruz', category: 'screen', era: 'modern', regions: ['ES'] },
  { id: 'shahRukhKhan', category: 'screen', era: 'modern', regions: ['IN'] },
  { id: 'nicoleKidman', category: 'screen', era: 'modern', regions: ['AU'] },
  { id: 'cateBlanchett', category: 'screen', era: 'modern', regions: ['AU'] },
  { id: 'bongJoonHo', category: 'screen', era: 'modern', regions: ['KR'] },
  { id: 'davidAttenborough', category: 'screen', era: 'modern', regions: ['GB'] },
  { id: 'oprahWinfrey', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'fernandaMontenegro', category: 'screen', era: 'modern', regions: ['BR'] },
  { id: 'lupitaNyongo', category: 'screen', era: 'modern', regions: ['KE', 'MX'] },
  { id: 'violaDavis', category: 'screen', era: 'modern', regions: ['US'] },
  { id: 'jesseOwens', category: 'sports', era: 'historical', regions: ['US'] },
  { id: 'suzanneLenglen', category: 'sports', era: 'historical', regions: ['FR'] },
  { id: 'donBradman', category: 'sports', era: 'historical', regions: ['AU'] },
  { id: 'gertrudeEderle', category: 'sports', era: 'historical', regions: ['US'] },
  { id: 'babeDidrikson', category: 'sports', era: 'historical', regions: ['US'] },
  { id: 'fannyBlankersKoen', category: 'sports', era: 'historical', regions: ['NL'] },
  { id: 'dukeKahanamoku', category: 'sports', era: 'historical', regions: ['US'] },
  { id: 'paavoNurmi', category: 'sports', era: 'historical', regions: ['FI'] },
  { id: 'jackieRobinson', category: 'sports', era: 'historical', regions: ['US'] },
  { id: 'pele', category: 'sports', era: 'modern', regions: ['BR'] },
  { id: 'marta', category: 'sports', era: 'modern', regions: ['BR'] },
  { id: 'ferencPuskas', category: 'sports', era: 'modern', regions: ['HU'] },
  { id: 'davidBeckham', category: 'sports', era: 'modern', regions: ['GB'] },
  { id: 'mohamedSalah', category: 'sports', era: 'modern', regions: ['EG'] },
  { id: 'muhammadAli', category: 'sports', era: 'modern', regions: ['US'] },
  { id: 'michaelJordan', category: 'sports', era: 'modern', regions: ['US'] },
  { id: 'yaoMing', category: 'sports', era: 'modern', regions: ['CN'] },
  { id: 'serenaWilliams', category: 'sports', era: 'modern', regions: ['US'] },
  { id: 'billieJeanKing', category: 'sports', era: 'modern', regions: ['US'] },
  { id: 'steffiGraf', category: 'sports', era: 'modern', regions: ['DE'] },
  { id: 'rogerFederer', category: 'sports', era: 'modern', regions: ['CH'] },
  { id: 'naomiOsaka', category: 'sports', era: 'modern', regions: ['JP'] },
  { id: 'liNa', category: 'sports', era: 'modern', regions: ['CN'] },
  { id: 'onsJabeur', category: 'sports', era: 'modern', regions: ['TN'] },
  { id: 'usainBolt', category: 'sports', era: 'modern', regions: ['JM'] },
  { id: 'cathyFreeman', category: 'sports', era: 'modern', regions: ['AU'] },
  { id: 'simoneBiles', category: 'sports', era: 'modern', regions: ['US'] },
  { id: 'nadiaComaneci', category: 'sports', era: 'modern', regions: ['RO'] },
  { id: 'katieLedecky', category: 'sports', era: 'modern', regions: ['US'] },
  { id: 'yunaKim', category: 'sports', era: 'modern', regions: ['KR'] },
  { id: 'annikaSorenstam', category: 'sports', era: 'modern', regions: ['SE'] },
  { id: 'shoheiOhtani', category: 'sports', era: 'modern', regions: ['JP'] },
  { id: 'sachinTendulkar', category: 'sports', era: 'modern', regions: ['IN'] },
  { id: 'ayrtonSenna', category: 'sports', era: 'modern', regions: ['BR'] },
  { id: 'galileo', category: 'science', era: 'historical', regions: ['IT'] },
  { id: 'newton', category: 'science', era: 'historical', regions: ['GB'] },
  { id: 'copernicus', category: 'science', era: 'historical', regions: ['150'] },
  { id: 'darwin', category: 'science', era: 'historical', regions: ['GB'] },
  { id: 'einstein', category: 'science', era: 'historical', regions: ['DE', 'US'] },
  { id: 'tesla', category: 'science', era: 'historical', regions: ['150', 'US'] },
  { id: 'edison', category: 'science', era: 'historical', regions: ['US'] },
  { id: 'pasteur', category: 'science', era: 'historical', regions: ['FR'] },
  { id: 'archimedes', category: 'science', era: 'historical', regions: ['039'] },
  { id: 'ibnSina', category: 'science', era: 'historical', regions: ['143'] },
  { id: 'gutenberg', category: 'science', era: 'historical', regions: ['DE'] },
  { id: 'turing', category: 'science', era: 'historical', regions: ['GB'] },
  { id: 'ramanujan', category: 'science', era: 'historical', regions: ['IN'] },
  { id: 'nobel', category: 'science', era: 'historical', regions: ['SE'] },
  { id: 'marieCurie', category: 'science', era: 'historical', regions: ['PL', 'FR'] },
  { id: 'adaLovelace', category: 'science', era: 'historical', regions: ['GB'] },
  { id: 'hypatia', category: 'science', era: 'historical', regions: ['EG'] },
  { id: 'maryAnning', category: 'science', era: 'historical', regions: ['GB'] },
  { id: 'carolineHerschel', category: 'science', era: 'historical', regions: ['DE', 'GB'] },
  { id: 'emmyNoether', category: 'science', era: 'historical', regions: ['DE'] },
  { id: 'liseMeitner', category: 'science', era: 'historical', regions: ['AT', 'SE'] },
  { id: 'sofiaKovalevskaya', category: 'science', era: 'historical', regions: ['RU'] },
  { id: 'merian', category: 'science', era: 'historical', regions: ['DE'] },
  { id: 'hawking', category: 'science', era: 'modern', regions: ['GB'] },
  { id: 'bernersLee', category: 'science', era: 'modern', regions: ['GB'] },
  { id: 'rubik', category: 'science', era: 'modern', regions: ['HU'] },
  { id: 'graceHopper', category: 'science', era: 'modern', regions: ['US'] },
  { id: 'katherineJohnson', category: 'science', era: 'modern', regions: ['US'] },
  { id: 'rosalindFranklin', category: 'science', era: 'modern', regions: ['GB'] },
  { id: 'janeGoodall', category: 'science', era: 'modern', regions: ['GB'] },
  { id: 'maryamMirzakhani', category: 'science', era: 'modern', regions: ['IR'] },
  { id: 'tuYouyou', category: 'science', era: 'modern', regions: ['CN'] },
  { id: 'katalinKariko', category: 'science', era: 'modern', regions: ['HU', 'US'] },
  { id: 'rachelCarson', category: 'science', era: 'modern', regions: ['US'] },
  { id: 'cleopatra', category: 'history', era: 'historical', regions: ['EG'] },
  { id: 'nefertiti', category: 'history', era: 'historical', regions: ['EG'] },
  { id: 'socrates', category: 'history', era: 'historical', regions: ['GR'] },
  { id: 'sunTzu', category: 'history', era: 'historical', regions: ['CN'] },
  { id: 'wuZetian', category: 'history', era: 'historical', regions: ['CN'] },
  { id: 'marcoPolo', category: 'history', era: 'historical', regions: ['IT'] },
  { id: 'mansaMusa', category: 'history', era: 'historical', regions: ['011'] },
  { id: 'ibnBattuta', category: 'history', era: 'historical', regions: ['MA'] },
  { id: 'zhengHe', category: 'history', era: 'historical', regions: ['CN'] },
  { id: 'sejong', category: 'history', era: 'historical', regions: ['030'] },
  { id: 'joanOfArc', category: 'history', era: 'historical', regions: ['FR'] },
  { id: 'magellan', category: 'history', era: 'historical', regions: ['PT'] },
  { id: 'elizabethI', category: 'history', era: 'historical', regions: ['GB'] },
  { id: 'mariaTheresa', category: 'history', era: 'historical', regions: ['AT'] },
  { id: 'sacagawea', category: 'history', era: 'historical', regions: ['US'] },
  { id: 'lincoln', category: 'history', era: 'historical', regions: ['US'] },
  { id: 'frederickDouglass', category: 'history', era: 'historical', regions: ['US'] },
  { id: 'harrietTubman', category: 'history', era: 'historical', regions: ['US'] },
  { id: 'queenVictoria', category: 'history', era: 'historical', regions: ['GB'] },
  { id: 'florenceNightingale', category: 'history', era: 'historical', regions: ['GB'] },
  { id: 'nellieBly', category: 'history', era: 'historical', regions: ['US'] },
  { id: 'roaldAmundsen', category: 'history', era: 'historical', regions: ['NO'] },
  { id: 'ameliaEarhart', category: 'history', era: 'historical', regions: ['US'] },
  { id: 'edmundHillary', category: 'history', era: 'modern', regions: ['NZ'] },
  { id: 'tenzingNorgay', category: 'history', era: 'modern', regions: ['034'] },
  { id: 'rosaParks', category: 'history', era: 'modern', regions: ['US'] },
  { id: 'martinLutherKing', category: 'history', era: 'modern', regions: ['US'] },
  { id: 'yuriGagarin', category: 'history', era: 'modern', regions: ['RU'] },
  { id: 'neilArmstrong', category: 'history', era: 'modern', regions: ['US'] },
  { id: 'junkoTabei', category: 'history', era: 'modern', regions: ['JP'] },
  { id: 'murasakiShikibu', category: 'arts', era: 'historical', regions: ['JP'] },
  { id: 'leonardoDaVinci', category: 'arts', era: 'historical', regions: ['IT'] },
  { id: 'michelangelo', category: 'arts', era: 'historical', regions: ['IT'] },
  { id: 'cervantes', category: 'arts', era: 'historical', regions: ['ES'] },
  { id: 'shakespeare', category: 'arts', era: 'historical', regions: ['GB'] },
  { id: 'artemisiaGentileschi', category: 'arts', era: 'historical', regions: ['IT'] },
  { id: 'rembrandt', category: 'arts', era: 'historical', regions: ['NL'] },
  { id: 'hokusai', category: 'arts', era: 'historical', regions: ['JP'] },
  { id: 'janeAusten', category: 'arts', era: 'historical', regions: ['GB'] },
  { id: 'maryShelley', category: 'arts', era: 'historical', regions: ['GB'] },
  { id: 'andersen', category: 'arts', era: 'historical', regions: ['DK'] },
  { id: 'julesVerne', category: 'arts', era: 'historical', regions: ['FR'] },
  { id: 'tolstoy', category: 'arts', era: 'historical', regions: ['RU'] },
  { id: 'monet', category: 'arts', era: 'historical', regions: ['FR'] },
  { id: 'gaudi', category: 'arts', era: 'historical', regions: ['ES'] },
  { id: 'vanGogh', category: 'arts', era: 'historical', regions: ['NL'] },
  { id: 'tagore', category: 'arts', era: 'historical', regions: ['IN'] },
  { id: 'beatrixPotter', category: 'arts', era: 'historical', regions: ['GB'] },
  { id: 'annaPavlova', category: 'arts', era: 'historical', regions: ['RU'] },
  { id: 'georgiaOKeeffe', category: 'arts', era: 'historical', regions: ['US'] },
  { id: 'agathaChristie', category: 'arts', era: 'historical', regions: ['GB'] },
  { id: 'saintExupery', category: 'arts', era: 'historical', regions: ['FR'] },
  { id: 'fridaKahlo', category: 'arts', era: 'historical', regions: ['MX'] },
  { id: 'astridLindgren', category: 'arts', era: 'historical', regions: ['SE'] },
  { id: 'tolkien', category: 'arts', era: 'modern', regions: ['GB'] },
  { id: 'toveJansson', category: 'arts', era: 'modern', regions: ['FI'] },
  { id: 'garciaMarquez', category: 'arts', era: 'modern', regions: ['CO'] },
  { id: 'wislawaSzymborska', category: 'arts', era: 'modern', regions: ['PL'] },
  { id: 'toniMorrison', category: 'arts', era: 'modern', regions: ['US'] },
  { id: 'mayaAngelou', category: 'arts', era: 'modern', regions: ['US'] },
  { id: 'yayoiKusama', category: 'arts', era: 'modern', regions: ['JP'] },
  { id: 'zahaHadid', category: 'arts', era: 'modern', regions: ['IQ', 'GB'] },
];

/** 人物 id → 当地语言的国家/地区名 */
export function getRegionLabels(locale: string): Record<string, string> {
  const displayNames = new Intl.DisplayNames([locale, 'en'], { type: 'region' });
  return Object.fromEntries(
    PEOPLE.map((person) => [
      person.id,
      person.regions.map((code) => displayNames.of(code) ?? code).join(' / '),
    ])
  );
}

export function filterPeople(categories: readonly Category[], era: Era | 'all'): Person[] {
  return PEOPLE.filter(
    (person) => categories.includes(person.category) && (era === 'all' || person.era === era)
  );
}

export interface DrawResult {
  people: Person[];
  used: ReadonlySet<string>;
  /** 符合条件的人已全部出现过，重新开始一轮 */
  restarted: boolean;
}

/**
 * 随机抽 count 位：先抽没出现过的人，全部出现过后才重新开始一轮。
 * 同一次结果内不会重复；重新开始时尽量避开刚刚显示过的人。
 */
export function drawPeople(
  pool: readonly Person[],
  used: ReadonlySet<string>,
  count: number,
  previous: readonly Person[]
): DrawResult {
  const size = Math.min(count, pool.length);
  const people = shuffle(pool.filter((person) => !used.has(person.id))).slice(0, size);
  const nextUsed = new Set(used);
  const restarted = people.length < size;

  if (restarted) {
    pool.forEach((person) => nextUsed.delete(person.id));
    const rest = shuffle(pool.filter((person) => !people.includes(person)));
    const wasShown = (person: Person) => previous.some((item) => item.id === person.id);
    people.push(
      ...[...rest.filter((person) => !wasShown(person)), ...rest.filter(wasShown)].slice(
        0,
        size - people.length
      )
    );
  }

  people.forEach((person) => nextUsed.add(person.id));
  return { people, used: nextUsed, restarted };
}
