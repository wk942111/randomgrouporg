import { randomInt, shuffle } from '@/utils/random';

/** 奇幻名称类别 */
export const FANTASY_CATEGORIES = [
  'elf',
  'dwarf',
  'human',
  'orc',
  'wizard',
  'dragon',
  'realm',
] as const;

export type FantasyCategory = (typeof FANTASY_CATEGORIES)[number];
export type CategoryFilter = 'all' | FantasyCategory;
export const CATEGORY_FILTERS: readonly CategoryFilter[] = ['all', ...FANTASY_CATEGORIES];

/** 角色命名风格/性别倾向（地名与酒馆自动忽略） */
export const GENDER_STYLES = ['any', 'masculine', 'feminine', 'neutral'] as const;
export type GenderStyle = (typeof GENDER_STYLES)[number];
export type ResolvedStyle = Exclude<GenderStyle, 'any'>;

export interface FantasyNameEntry {
  /** 唯一标识，用于去重与收藏 */
  id: string;
  /** 奇幻原名（可能包含拉丁奇幻姓氏） */
  baseName: string;
  /** 可选本地化称号或地名风貌说明 */
  epithet: string;
  category: FantasyCategory;
  /** 角色实际生成的风格；地名/酒馆为 null */
  style: ResolvedStyle | null;
}

export type EpithetBank = Record<FantasyCategory, string[]>;

interface CharacterSyllables {
  prefixes: readonly string[];
  middles: readonly string[];
  suffixes: Record<ResolvedStyle, readonly string[]>;
  curated: Record<ResolvedStyle, readonly string[]>;
  surnameParts?: {
    first: readonly string[];
    second: readonly string[];
  };
}

/** 各类奇幻角色的音节词根、精选名与复合姓氏池 */
const CHARACTER_DATA: Record<Exclude<FantasyCategory, 'realm'>, CharacterSyllables> = {
  elf: {
    prefixes: [
      'Ael', 'Aer', 'Al', 'Ar', 'Bel', 'Cael', 'Cal', 'Cel', 'Dae', 'El',
      'Ere', 'Fae', 'Fal', 'Gal', 'Gil', 'Hal', 'Il', 'Ith', 'Kael', 'Lae',
      'Lir', 'Lor', 'Luth', 'Mael', 'Mir', 'Nae', 'Ner', 'Olo', 'Or', 'Pael',
      'Quen', 'Rael', 'Ril', 'Sael', 'Sil', 'Syl', 'Tael', 'Thal', 'Uli', 'Vael',
      'Val', 'Wyl', 'Xan', 'Yel', 'Zael',
    ],
    middles: ['a', 'e', 'i', 'o', 'ae', 'ar', 'el', 'en', 'il', 'in', 'ir', 'or', 'ul', 'an'],
    suffixes: {
      masculine: ['ion', 'orn', 'dir', 'las', 'dor', 'mir', 'thor', 'vorn', 'rin', 'len', 'dan', 'var', 'ros', 'ril'],
      feminine: ['iel', 'wen', 'ria', 'ara', 'lith', 'wyn', 'nea', 'sae', 'lyn', 'thia', 'lara', 'veth', 'elle', 'yra'],
      neutral: ['en', 'is', 'el', 'yn', 'ar', 'eth', 'ir', 'on', 'as', 'in', 'or', 'al'],
    },
    curated: {
      masculine: ['Aelarion', 'Caelthir', 'Faelorin', 'Thalindor', 'Saelvorn', 'Lirandor', 'Erevorn', 'Quenlas'],
      feminine: ['Alariel', 'Celenwen', 'Faelith', 'Luthara', 'Miravelle', 'Sylvara', 'Vaelwen', 'Naelira'],
      neutral: ['Aeris', 'Caelen', 'Elirin', 'Kaelis', 'Loryn', 'Saelen', 'Thalis', 'Vaelyn'],
    },
    surnameParts: {
      first: ['Star', 'Moon', 'Silver', 'Dawn', 'Leaf', 'Mist', 'Sun', 'Dew', 'Wind', 'Night', 'Bright', 'Willow', 'Frost', 'Cloud', 'Amber', 'Shadow'],
      second: ['weaver', 'whisper', 'bloom', 'song', 'glade', 'runner', 'bough', 'crest', 'brook', 'warden', 'gleam', 'spire', 'vale', 'shade'],
    },
  },
  dwarf: {
    prefixes: [
      'Bael', 'Bal', 'Bar', 'Bor', 'Brok', 'Brun', 'Dag', 'Dal', 'Dor', 'Drak',
      'Dur', 'Eik', 'Far', 'Flin', 'Gar', 'Gim', 'Glon', 'Grim', 'Gund', 'Har',
      'Hel', 'Ing', 'Jor', 'Kar', 'Kaz', 'Khor', 'Krag', 'Lod', 'Mag', 'Mor',
      'Nor', 'Oin', 'Or', 'Ragn', 'Rur', 'Skar', 'Snor', 'Thal', 'Thor', 'Thrain',
      'Tor', 'Ulf', 'Var', 'Vond', 'Wul', 'Yor', 'Zor',
    ],
    middles: ['a', 'o', 'u', 'ar', 'or', 'ur', 'in', 'un', 'ak', 'ok', 'dr', 'gr'],
    suffixes: {
      masculine: ['in', 'im', 'or', 'ur', 'ek', 'ak', 'rik', 'gar', 'din', 'orn', 'grim', 'dak', 'mund', 'thor'],
      feminine: ['a', 'ra', 'dis', 'hild', 'run', 'da', 'lin', 'wyn', 'greth', 'na', 'ga', 'thra', 'vi', 'ris'],
      neutral: ['en', 'ir', 'ar', 'un', 'is', 'ok', 'et', 'al', 'on', 'ik'],
    },
    curated: {
      masculine: ['Thorgrim', 'Baelrik', 'Durgar', 'Kazrak', 'Moradin', 'Rurik', 'Grimbold', 'Thrainor'],
      feminine: ['Brunhild', 'Dagrun', 'Helga', 'Ingridis', 'Kardra', 'Morgreth', 'Torvi', 'Vondra'],
      neutral: ['Balir', 'Dorun', 'Farok', 'Gundar', 'Khorin', 'Norik', 'Skaren', 'Ulfar'],
    },
    surnameParts: {
      first: ['Iron', 'Stone', 'Gold', 'Deep', 'Flint', 'Granite', 'Copper', 'Hammer', 'Anvil', 'Steel', 'Forge', 'Amber', 'Crag', 'Oaken', 'Bronze', 'Boulder'],
      second: ['forge', 'helm', 'beard', 'shield', 'delver', 'axe', 'fist', 'brow', 'hammer', 'vein', 'heart', 'pick', 'mantle', 'breaker'],
    },
  },
  human: {
    prefixes: [
      'Al', 'Ald', 'Ar', 'Ash', 'Bae', 'Ber', 'Bren', 'Cad', 'Cal', 'Cas',
      'Ced', 'Cor', 'Dam', 'Dar', 'Ed', 'El', 'Ev', 'Fal', 'Fen', 'Gar',
      'Gav', 'Had', 'Hal', 'Hen', 'Is', 'Iv', 'Jar', 'Jul', 'Kas', 'Ken',
      'Lan', 'Leo', 'Luc', 'Mal', 'Mar', 'Mir', 'Nad', 'Nic', 'Oct', 'Or',
      'Per', 'Quin', 'Ran', 'Ren', 'Rod', 'Row', 'Seb', 'Ser', 'Syl', 'Tan',
      'Theo', 'Tris', 'Ul', 'Val', 'Vic', 'Wes', 'Wil', 'Xav', 'Yor', 'Zan',
    ],
    middles: ['a', 'e', 'i', 'o', 'an', 'ar', 'el', 'en', 'er', 'il', 'or', 'av', 'ev'],
    suffixes: {
      masculine: ['ric', 'ard', 'ion', 'ian', 'ius', 'don', 'win', 'mund', 'ton', 'ren', 'drick', 'mont', 'well', 'stan'],
      feminine: ['ia', 'ina', 'elle', 'ora', 'ara', 'ette', 'wyn', 'isa', 'ena', 'lyn', 'abel', 'ira', 'anne', 'essa'],
      neutral: ['en', 'is', 'an', 'ar', 'yn', 'el', 'or', 'in', 'ley', 'row'],
    },
    curated: {
      masculine: ['Alderic', 'Caspian', 'Garrick', 'Leander', 'Merek', 'Roderick', 'Valerian', 'Tristan'],
      feminine: ['Aurelia', 'Corinne', 'Elara', 'Isolde', 'Mirella', 'Rosalind', 'Seraphina', 'Valeria'],
      neutral: ['Arden', 'Bramwell', 'Corin', 'Evander', 'Hadley', 'Linden', 'Rowan', 'Soren'],
    },
    surnameParts: {
      first: ['Raven', 'Black', 'Gold', 'High', 'Hawk', 'Storm', 'Winter', 'Bright', 'Ash', 'Red', 'Grey', 'Crown', 'North', 'Thorn', 'White', 'Wolf'],
      second: ['crest', 'wood', 'ford', 'ward', 'mont', 'vale', 'brook', 'field', 'haven', 'mere', 'thorne', 'bourne', 'hall', 'keep'],
    },
  },
  orc: {
    prefixes: [
      'Ag', 'Az', 'Bag', 'Bar', 'Brug', 'Daz', 'Drak', 'Drog', 'Duro', 'Gar',
      'Ghaz', 'Gor', 'Grak', 'Grim', 'Grom', 'Gruk', 'Harg', 'Hruk', 'Jag', 'Kag',
      'Kar', 'Khar', 'Krag', 'Krog', 'Lug', 'Mak', 'Mog', 'Morg', 'Naz', 'Nok',
      'Og', 'Ork', 'Rag', 'Rak', 'Ruk', 'Shag', 'Skar', 'Snag', 'Thok', 'Thrag',
      'Tor', 'Ug', 'Ur', 'Varg', 'Vrok', 'Warg', 'Yag', 'Zog', 'Zug',
    ],
    middles: ['a', 'o', 'u', 'ag', 'og', 'ug', 'ar', 'or', 'ur', 'ak', 'ok', 'kr'],
    suffixes: {
      masculine: ['gosh', 'nak', 'rak', 'mok', 'gar', 'thar', 'zul', 'mash', 'duk', 'gor', 'kash', 'rok', 'gron', 'dak'],
      feminine: ['ra', 'ka', 'sha', 'ga', 'na', 'za', 'gash', 'mora', 'kara', 'thra', 'vok', 'sra', 'ula', 'dra'],
      neutral: ['ok', 'ak', 'uk', 'ar', 'or', 'ur', 'ash', 'osh', 'ek', 'ik'],
    },
    curated: {
      masculine: ['Grommash', 'Drakthar', 'Kragor', 'Morgul', 'Thragosh', 'Urzok', 'Vargor', 'Zugdak'],
      feminine: ['Azgash', 'Bagra', 'Grimsha', 'Kharra', 'Nokara', 'Shagra', 'Thokra', 'Vrokra'],
      neutral: ['Agok', 'Drogak', 'Garash', 'Hruk', 'Kagur', 'Lugosh', 'Rukor', 'Skaruk'],
    },
    surnameParts: {
      first: ['Blood', 'Skull', 'Bone', 'Doom', 'Iron', 'Gore', 'Rage', 'Grim', 'Black', 'Red', 'Ash', 'Fury', 'Thunder', 'Scar', 'Tusks', 'War'],
      second: ['axe', 'fang', 'claw', 'hammer', 'maw', 'rend', 'jaw', 'fist', 'hide', 'tusk', 'cleaver', 'crusher', 'bane', 'howl'],
    },
  },
  wizard: {
    prefixes: [
      'Aethel', 'Al', 'Am', 'Ar', 'Ast', 'Az', 'Bel', 'Cael', 'Cal', 'Cor',
      'Cyr', 'Eld', 'Ery', 'Fae', 'Gal', 'Hal', 'Ign', 'Il', 'Ith', 'Jor',
      'Kael', 'Lyr', 'Mal', 'Mer', 'Mor', 'Nyx', 'Oph', 'Or', 'Pha', 'Pyr',
      'Quir', 'Rha', 'Run', 'Sar', 'Sel', 'Sol', 'Syl', 'Thal', 'Umb', 'Vael',
      'Ves', 'Vyr', 'Wyr', 'Xan', 'Xyl', 'Yor', 'Zeph', 'Zor',
    ],
    middles: ['a', 'e', 'i', 'o', 'ae', 'ar', 'en', 'er', 'il', 'or', 'um', 'yr', 'al'],
    suffixes: {
      masculine: ['ius', 'dor', 'mir', 'dorn', 'vorn', 'thar', 'mon', 'dras', 'ric', 'zar', 'gast', 'vyr', 'ros', 'dan'],
      feminine: ['ia', 'ara', 'yne', 'ira', 'eth', 'elle', 'ora', 'issa', 'wen', 'aela', 'yx', 'sira', 'veth', 'lia'],
      neutral: ['is', 'yn', 'en', 'or', 'ex', 'il', 'ar', 'on', 'as', 'yr'],
    },
    curated: {
      masculine: ['Alaric', 'Eldrin', 'Malakor', 'Meridorn', 'Orvyn', 'Solarius', 'Thalazar', 'Zephyrus'],
      feminine: ['Aethelia', 'Astridyn', 'Lyraeth', 'Morgana', 'Nyxara', 'Ophira', 'Selenora', 'Vespera'],
      neutral: ['Aetheris', 'Cyren', 'Ignis', 'Kaelor', 'Pyrex', 'Runil', 'Sylvar', 'Vyrion'],
    },
    surnameParts: {
      first: ['Spell', 'Rune', 'Star', 'Shadow', 'Aether', 'Ember', 'Frost', 'Arcane', 'Storm', 'Moon', 'Dawn', 'Mist', 'Glimmer', 'Astral', 'Soul', 'Chrono'],
      second: ['weaver', 'binder', 'keeper', 'caller', 'scribe', 'walker', 'crest', 'ward', 'seer', 'spark', 'singer', 'veil', 'sage', 'flame'],
    },
  },
  dragon: {
    prefixes: [
      'Ael', 'Aer', 'Arx', 'Aur', 'Bael', 'Bal', 'Cinder', 'Drak', 'Drax', 'Fyr',
      'Gal', 'Glaur', 'Ign', 'Jor', 'Kael', 'Kal', 'Khor', 'Mal', 'Mor', 'Nid',
      'Nyx', 'Obs', 'Onyx', 'Pyr', 'Quor', 'Rhaeg', 'Saph', 'Scor', 'Smar', 'Sol',
      'Syl', 'Tiam', 'Umb', 'Vael', 'Verm', 'Vol', 'Vyr', 'Wyrm', 'Xar', 'Yor',
      'Zeph', 'Zor',
    ],
    middles: ['a', 'o', 'ae', 'ar', 'or', 'ur', 'ax', 'ex', 'ir', 'yv', 'al', 'on'],
    suffixes: {
      masculine: ['gorax', 'thar', 'vorn', 'drax', 'ion', 'morn', 'rax', 'zorn', 'vyr', 'kon', 'gorn', 'thax', 'mir', 'dros'],
      feminine: ['andra', 'syra', 'lyx', 'veth', 'nyx', 'ara', 'thys', 'mira', 'zara', 'sae', 'rya', 'vera', 'lith', 'ora'],
      neutral: ['ax', 'yx', 'ion', 'or', 'is', 'ar', 'on', 'ex', 'yr', 'os'],
    },
    curated: {
      masculine: ['Aurelion', 'Baelgorax', 'Ignisthar', 'Kaelvorn', 'Mordrax', 'Pyrokon', 'Rhaegorn', 'Vermithax'],
      feminine: ['Aelandra', 'Nyxara', 'Saphyra', 'Solmira', 'Sylverith', 'Tiamara', 'Vaelnyx', 'Zephrya'],
      neutral: ['Arxion', 'Cinderyx', 'Drakyr', 'Fyrion', 'Onyxar', 'Quorax', 'Umbris', 'Wyrmos'],
    },
  },
};

/** 奇幻地名与酒馆词池 */
const REALM_PREFIXES = [
  'Amber', 'Ashen', 'Black', 'Bright', 'Cinder', 'Cold', 'Copper', 'Crow',
  'Dawn', 'Deep', 'Dragon', 'Dusk', 'Elder', 'Ember', 'Ever', 'Fair',
  'Frost', 'Gilded', 'Gloom', 'Gold', 'Grey', 'High', 'Hollow', 'Iron',
  'Ivory', 'Jade', 'King', 'Lark', 'Mist', 'Moon', 'North', 'Oak',
  'Onyx', 'Pale', 'Pine', 'Quartz', 'Raven', 'Red', 'River', 'Rose',
  'Shadow', 'Silver', 'Snow', 'Star', 'Stone', 'Storm', 'Sun', 'Thorn',
  'Timber', 'Umber', 'Vale', 'Verdant', 'West', 'Whisper', 'White', 'Wild',
  'Wind', 'Winter', 'Wolf', 'Wyrm', 'Yew', 'Zephyr',
] as const;

const REALM_SUFFIXES = [
  'brook', 'cliff', 'crest', 'dale', 'fall', 'fell', 'fen', 'field',
  'ford', 'gate', 'glade', 'haven', 'hearth', 'hold', 'hollow', 'keep',
  'marsh', 'mere', 'moor', 'peak', 'port', 'reach', 'ridge', 'rock',
  'run', 'shade', 'shire', 'spire', 'stead', 'vale', 'watch', 'wood',
] as const;

const REALM_PLACE_TYPES = [
  'Keep', 'Citadel', 'Vale', 'Reach', 'Haven', 'Crossing', 'Sanctum', 'Harbor', 'Heights', 'Pass',
] as const;

const TAVERN_ADJECTIVES = [
  'Amber', 'Battered', 'Brass', 'Cackling', 'Copper', 'Crimson', 'Crooked', 'Dancing',
  'Drunken', 'Emerald', 'Fallen', 'Frosted', 'Gilded', 'Golden', 'Hollow', 'Howling',
  'Iron', 'Jolly', 'King’s', 'Laughing', 'Lucky', 'Midnight', 'Mossy', 'Noble',
  'Oaken', 'Painted', 'Prancing', 'Quiet', 'Red', 'Roaring', 'Rusty', 'Salty',
  'Silver', 'Singing', 'Sleeping', 'Tipsy', 'Umber', 'Velvet', 'Wandering', 'Weary',
  'Whispering', 'Wicked', 'Wild', 'Yawning', 'Zealous',
] as const;

const TAVERN_NOUNS = [
  'Anvil', 'Badger', 'Barrel', 'Boar', 'Chalice', 'Compass', 'Crow', 'Crown',
  'Dragon', 'Eagle', 'Flagon', 'Fox', 'Goblet', 'Griffin', 'Harp', 'Hound',
  'Kettle', 'Lantern', 'Lion', 'Mermaid', 'Minstrel', 'Owl', 'Pegasus', 'Phoenix',
  'Pony', 'Raven', 'Serpent', 'Shield', 'Stag', 'Tankard', 'Thistle', 'Unicorn',
  'Wheel', 'Wolf', 'Wyvern',
] as const;

const TAVERN_ENDINGS = ['Inn', 'Tavern', 'Alehouse', 'Lodge', ''] as const;

/** 服务端 SEO 示例区展示用的精选样本名 */
export const CATEGORY_SAMPLES: Record<FantasyCategory, readonly string[]> = {
  elf: ['Aelarion Starweaver', 'Celenwen Moonwhisper', 'Thalindor', 'Miravelle', 'Saelen', 'Faelith'],
  dwarf: ['Thorgrim Ironforge', 'Brunhild Stonehelm', 'Durgar', 'Kazrak', 'Dagrun', 'Rurik'],
  human: ['Alderic Ravencrest', 'Seraphina Blackwood', 'Caspian', 'Isolde', 'Rowan', 'Valerian'],
  orc: ['Grommash Bloodaxe', 'Azgash Skullrend', 'Drakthar', 'Kharra', 'Morgul', 'Vargor'],
  wizard: ['Eldrin Spellweaver', 'Vespera Runekeeper', 'Solarius', 'Nyxara', 'Aetheris', 'Thalazar'],
  dragon: ['Aurelion', 'Baelgorax', 'Ignisthar', 'Saphyra', 'Vaelnyx', 'Vermithax'],
  realm: ['Silverhollow Keep', 'The Gilded Griffin Inn', 'Frostspire Vale', 'The Wandering Stag Tavern', 'Ashenwatch', 'Stormhaven'],
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

/** 拼接音节并清理三连辅音、三连元音或重叠字母，保持自然可读 */
function cleanJoin(left: string, right: string): string {
  if (!left) return right;
  if (!right) return left;
  const a = left.toLowerCase();
  const b = right.toLowerCase();

  const lastA = a[a.length - 1];
  const prevA = a.length >= 2 ? a[a.length - 2] : '';
  const firstB = b[0];
  const nextB = b.length >= 2 ? b[1] : '';

  // 去除衔接处相同元音或超过两连的相同字母
  if (lastA === firstB && (VOWELS.has(lastA) || a.endsWith(lastA + lastA))) {
    return cleanJoin(left, right.slice(1));
  }
  // 避免出现三个及以上连续元音（如 Dae + ae + as）
  if (
    VOWELS.has(lastA) &&
    VOWELS.has(firstB) &&
    (VOWELS.has(prevA) || VOWELS.has(nextB))
  ) {
    return cleanJoin(left, right.slice(1));
  }
  // 避免三连辅音导致拗口
  if (
    a.length >= 2 &&
    !VOWELS.has(lastA) &&
    !VOWELS.has(prevA) &&
    !VOWELS.has(firstB)
  ) {
    return `${left}a${right}`;
  }
  return left + right;
}

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

/** 获取用于首字母筛选的大写字母（酒馆名跳过前导 "The " 或取首字母） */
export function initialOfFantasyName(name: string): string {
  const cleaned = name.trim();
  const match = cleaned.match(/[A-Za-z]/);
  return match ? match[0].toUpperCase() : '';
}

function resolveStyle(style: GenderStyle): ResolvedStyle {
  if (style !== 'any') return style;
  const options: ResolvedStyle[] = ['masculine', 'feminine', 'neutral'];
  return pickRandom(options);
}

/** 生成一个角色单名（可选按首字母过滤） */
function buildCharacterBaseName(
  category: Exclude<FantasyCategory, 'realm'>,
  style: ResolvedStyle,
  initial: string
): string | null {
  const data = CHARACTER_DATA[category];
  const upperInitial = initial.toUpperCase();

  const matchingPrefixes = upperInitial
    ? data.prefixes.filter((p) => p[0].toUpperCase() === upperInitial)
    : data.prefixes;
  const matchingCurated = upperInitial
    ? data.curated[style].filter((c) => c[0].toUpperCase() === upperInitial)
    : data.curated[style];

  if (matchingPrefixes.length === 0 && matchingCurated.length === 0) {
    return null;
  }

  // 约 15% 概率采用精选名，其余用音节自由组合，保证丰富度与自然感
  if (matchingCurated.length > 0 && (matchingPrefixes.length === 0 || randomInt(100) < 15)) {
    return pickRandom(matchingCurated);
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const prefix = pickRandom(matchingPrefixes);
    const useMiddle = randomInt(100) < 38;
    const prefixEndsVowel = VOWELS.has(prefix[prefix.length - 1].toLowerCase());
    // 前缀以元音结尾时，优先挑辅音结尾的中缀，避免元音堆叠
    const safeMiddles = prefixEndsVowel
      ? data.middles.filter((m) => !VOWELS.has(m[0].toLowerCase()))
      : data.middles;
    const middle = useMiddle && safeMiddles.length > 0 ? pickRandom(safeMiddles) : '';
    const suffix = pickRandom(data.suffixes[style]);

    const combined = middle
      ? cleanJoin(cleanJoin(prefix, middle), suffix)
      : cleanJoin(prefix, suffix);
    const formatted = combined.charAt(0).toUpperCase() + combined.slice(1);
    if (formatted.length >= 5 || attempt === 5) {
      return formatted;
    }
  }
  return null;
}

/** 生成奇幻复合姓氏（如 Silverleaf、Ironforge） */
function buildFantasySurname(category: Exclude<FantasyCategory, 'realm'>): string {
  const parts = CHARACTER_DATA[category].surnameParts;
  if (!parts) return '';
  for (let attempt = 0; attempt < 8; attempt++) {
    const first = pickRandom(parts.first);
    const second = pickRandom(parts.second);
    if (first.toLowerCase() !== second.toLowerCase()) {
      return `${first}${second}`;
    }
  }
  return `${parts.first[0]}${parts.second[0]}`;
}

/** 酒馆风貌说明在 ui.epithets.realm 中的固定索引，其余为地名/要塞风貌说明 */
const TAVERN_EPITHET_INDICES = [2, 5, 11] as const;
const PLACE_EPITHET_INDICES = [0, 1, 3, 4, 6, 7, 8, 9, 10] as const;

/** 生成奇幻地名或酒馆名，同时返回是否为酒馆以便匹配对应风貌说明 */
function buildRealmName(initial: string): { name: string; isTavern: boolean } | null {
  const upperInitial = initial.toUpperCase();

  // 如果按 T 筛选，既可出 The ... 酒馆，也可出 Timber/Thorn 地名
  const canTavern = !upperInitial || upperInitial === 'T';
  const matchingPrefixes = upperInitial
    ? REALM_PREFIXES.filter((p) => p[0].toUpperCase() === upperInitial)
    : REALM_PREFIXES;

  if (matchingPrefixes.length === 0 && !canTavern) {
    return null;
  }

  const pickTavern =
    canTavern && (matchingPrefixes.length === 0 || randomInt(100) < 35);

  if (pickTavern) {
    const adj = pickRandom(TAVERN_ADJECTIVES);
    const noun = pickRandom(TAVERN_NOUNS);
    const ending = pickRandom(TAVERN_ENDINGS);
    return {
      name: ending ? `The ${adj} ${noun} ${ending}` : `The ${adj} ${noun}`,
      isTavern: true,
    };
  }

  const prefix = pickRandom(matchingPrefixes);
  let suffix = pickRandom(REALM_SUFFIXES);
  if (prefix.toLowerCase() === suffix.toLowerCase()) {
    suffix = REALM_SUFFIXES[(REALM_SUFFIXES.indexOf(suffix) + 1) % REALM_SUFFIXES.length];
  }
  const compound = `${prefix}${suffix}`;
  // 约 40% 概率附加奇幻地形/建筑后缀（如 Keep、Vale、Haven）
  if (randomInt(100) < 40) {
    const placeType = pickRandom(REALM_PLACE_TYPES);
    if (!compound.toLowerCase().endsWith(placeType.toLowerCase())) {
      return { name: `${compound} ${placeType}`, isTavern: false };
    }
  }
  return { name: compound, isTavern: false };
}

/** 计算给定类别和风格下所有可用的首字母集合（用于禁用无候选的字母选项） */
export function getAvailableInitials(
  category: CategoryFilter,
  style: GenderStyle
): Set<string> {
  const letters = new Set<string>();
  const categories: readonly FantasyCategory[] =
    category === 'all' ? FANTASY_CATEGORIES : [category];
  const styles: readonly ResolvedStyle[] =
    style === 'any' ? ['masculine', 'feminine', 'neutral'] : [style];

  categories.forEach((cat) => {
    if (cat === 'realm') {
      REALM_PREFIXES.forEach((p) => letters.add(p[0].toUpperCase()));
      letters.add('T');
      return;
    }
    const data = CHARACTER_DATA[cat];
    data.prefixes.forEach((p) => letters.add(p[0].toUpperCase()));
    styles.forEach((s) => {
      data.curated[s].forEach((c) => letters.add(c[0].toUpperCase()));
    });
  });

  return letters;
}

export interface GenerateOptions {
  category: CategoryFilter;
  style: GenderStyle;
  includeEpithet: boolean;
  initial: string;
  count: number;
  epithets: EpithetBank;
}

/**
 * 批量生成不重复的奇幻名称，支持类别、风格、首字母与奇幻称号/姓氏开关。
 */
export function generateFantasyNames(options: GenerateOptions): FantasyNameEntry[] {
  const { category, style, includeEpithet, initial, count, epithets } = options;
  const safeCount = Math.min(Math.max(1, count), 20);
  const poolCategories: readonly FantasyCategory[] =
    category === 'all' ? FANTASY_CATEGORIES : [category];

  const results: FantasyNameEntry[] = [];
  const seenBaseNames = new Set<string>();
  const maxAttempts = safeCount * 24;

  // 在全类别模式下先洗牌顺序，让小批量生成也能均衡覆盖不同类别
  let categoryQueue = shuffle(poolCategories);
  let queueIndex = 0;

  for (let attempt = 0; attempt < maxAttempts && results.length < safeCount; attempt++) {
    if (queueIndex >= categoryQueue.length) {
      categoryQueue = shuffle(poolCategories);
      queueIndex = 0;
    }
    const chosenCategory = categoryQueue[queueIndex++];

    if (chosenCategory === 'realm') {
      const realm = buildRealmName(initial);
      if (!realm) continue;
      const key = realm.name.toLowerCase();
      if (seenBaseNames.has(key)) continue;
      seenBaseNames.add(key);

      const realmEpithets = epithets.realm ?? [];
      let epithet = '';
      if (includeEpithet && realmEpithets.length > 0) {
        const candidateIndices = realm.isTavern ? TAVERN_EPITHET_INDICES : PLACE_EPITHET_INDICES;
        const valid = candidateIndices.filter((idx) => idx < realmEpithets.length);
        epithet = valid.length > 0 ? realmEpithets[pickRandom(valid)] : pickRandom(realmEpithets);
      }
      results.push({
        id: `realm:${realm.name}:${epithet}`,
        baseName: realm.name,
        epithet,
        category: 'realm',
        style: null,
      });
      continue;
    }

    const resolvedStyle = resolveStyle(style);
    const firstName = buildCharacterBaseName(chosenCategory, resolvedStyle, initial);
    if (!firstName) continue;

    const baseKey = firstName.toLowerCase();
    if (seenBaseNames.has(baseKey)) continue;
    seenBaseNames.add(baseKey);

    let fullName = firstName;
    let epithet = '';

    if (includeEpithet) {
      const hasSurnames = Boolean(CHARACTER_DATA[chosenCategory].surnameParts);
      const categoryEpithets = epithets[chosenCategory] ?? [];
      // 角色类一半搭配经典拉丁奇幻姓氏，一半搭配本地化奇幻称号；巨龙使用巨龙称号
      if (hasSurnames && (categoryEpithets.length === 0 || randomInt(100) < 50)) {
        const surname = buildFantasySurname(chosenCategory);
        fullName = surname ? `${firstName} ${surname}` : firstName;
      } else if (categoryEpithets.length > 0) {
        epithet = pickRandom(categoryEpithets);
      }
    }

    results.push({
      id: `${chosenCategory}:${fullName}:${epithet}`,
      baseName: fullName,
      epithet,
      category: chosenCategory,
      style: resolvedStyle,
    });
  }

  return results;
}
