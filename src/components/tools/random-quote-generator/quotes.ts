import { shuffle } from '@/utils/random';

/** 名言分类（顺序即页面上的显示顺序） */
export const CATEGORIES = ['courage', 'wisdom', 'life', 'friendship', 'nature', 'work'] as const;
export type Category = (typeof CATEGORIES)[number];

/** 各语言通用的名言数据；译文、出处和说明在文案 ui.quotes.<id>，作者名在 ui.authors.<author> */
export interface QuoteMeta {
  id: string;
  category: Category;
  author: string;
  /**
   * 年代：'1847' 公元年份；'-44' 公元前；前面加 ~ 表示约；
   * 'bc5'、'c19' 这类为世纪，对应 ui.centuries；空字符串表示年代不明，不显示
   */
  date: string;
  /** 原文语言（BCP 47，古希腊语用 grc） */
  lang: string;
  /** 原文（诗句用换行分行），已逐条对照 Wikisource、Wikiquote 有出处的条目、Project Gutenberg 等 */
  original: string;
}

/** 当前语言的译文（或原文）、具体出处、补充说明（没有时为空字符串） */
export interface QuoteText {
  text: string;
  source: string;
  note: string;
}

/** 抽取范围：全部、某个分类、收藏，或某位作者（author:<id>） */
export type Filter = 'all' | 'favorites' | Category | `author:${string}`;

export const QUOTES: QuoteMeta[] = [
  // courage
  { id: 'fortune', category: 'courage', author: 'virgil', date: '~-19', lang: 'la', original: 'Audentis Fortuna iuvat.' },
  { id: 'doubts', category: 'courage', author: 'shakespeare', date: '~1604', lang: 'en', original: 'Our doubts are traitors,\nAnd make us lose the good we oft might win\nBy fearing to attempt.' },
  { id: 'doing', category: 'courage', author: 'goethe', date: '1829', lang: 'de', original: 'Es ist nicht genug, zu wissen, man muss auch anwenden; es ist nicht genug, zu wollen, man muss auch tun.' },
  { id: 'right', category: 'courage', author: 'confucius', date: 'bc5', lang: 'zh', original: '見義不為，無勇也。' },
  { id: 'bird', category: 'courage', author: 'bronte', date: '1847', lang: 'en', original: 'I am no bird; and no net ensnares me: I am a free human being with an independent will.' },
  { id: 'struggle', category: 'courage', author: 'douglass', date: '1857', lang: 'en', original: 'If there is no struggle there is no progress.' },
  { id: 'strive', category: 'courage', author: 'madach', date: '1861', lang: 'hu', original: 'Mondottam, ember: küzdj és bízva bízzál!' },
  { id: 'measure', category: 'courage', author: 'mickiewicz', date: '1820', lang: 'pl', original: 'Mierz siłę na zamiary,\nNie zamiar podług sił!' },
  { id: 'resolve', category: 'courage', author: 'mutanabbi', date: 'c10', lang: 'ar', original: 'على قدر أهل العزم تأتي العزائم' },
  { id: 'dare', category: 'courage', author: 'seneca', date: '~65', lang: 'la', original: 'Non quia difficilia sunt non audemus, sed quia non audemus difficilia sunt.' },
  { id: 'liberty', category: 'courage', author: 'cervantes', date: '1615', lang: 'es', original: 'La libertad, Sancho, es uno de los más preciosos dones que a los hombres dieron los cielos.' },
  { id: 'storms', category: 'courage', author: 'alcott', date: '1869', lang: 'en', original: 'I’m not afraid of storms, for I’m learning how to sail my ship.' },
  { id: 'peril', category: 'courage', author: 'corneille', date: '1637', lang: 'fr', original: 'À vaincre sans péril, on triomphe sans gloire.' },
  { id: 'overthink', category: 'courage', author: 'schiller', date: '1804', lang: 'de', original: 'Wer gar zu viel bedenkt, wird wenig leisten.' },
  { id: 'endure', category: 'courage', author: 'homer', date: 'bc8', lang: 'grc', original: 'τέτλαθι δή, κραδίη· καὶ κύντερον ἄλλο ποτ᾽ ἔτλης.' },
  { id: 'power', category: 'courage', author: 'wollstonecraft', date: '1792', lang: 'en', original: 'I do not wish them to have power over men; but over themselves.' },
  { id: 'hope', category: 'courage', author: 'dickinson', date: '1891', lang: 'en', original: 'Hope is the thing with feathers\nThat perches in the soul.' },
  // wisdom
  { id: 'think', category: 'wisdom', author: 'confucius', date: 'bc5', lang: 'zh', original: '學而不思則罔，思而不學則殆。' },
  { id: 'examined', category: 'wisdom', author: 'plato', date: 'bc4', lang: 'grc', original: 'ὁ δὲ ἀνεξέταστος βίος οὐ βιωτὸς ἀνθρώπῳ.' },
  { id: 'head', category: 'wisdom', author: 'montaigne', date: '1580', lang: 'fr', original: 'Je voudrais qu’on fût soigneux de lui choisir un conducteur qui eût plutôt la tête bien faite que bien pleine.' },
  { id: 'reed', category: 'wisdom', author: 'pascal', date: '1670', lang: 'fr', original: 'L’homme n’est qu’un roseau, le plus faible de la nature ; mais c’est un roseau pensant.' },
  { id: 'sapere', category: 'wisdom', author: 'kant', date: '1784', lang: 'de', original: 'Sapere aude! Habe Mut, dich deines eigenen Verstandes zu bedienen!' },
  { id: 'reading', category: 'wisdom', author: 'bacon', date: '1597', lang: 'en', original: 'Reading maketh a full man; conference a ready man; and writing an exact man.' },
  { id: 'learning', category: 'wisdom', author: 'pope', date: '1711', lang: 'en', original: 'A little learning is a dang’rous thing;\nDrink deep, or taste not the Pierian spring.' },
  { id: 'virtue', category: 'wisdom', author: 'dante', date: '~1320', lang: 'it', original: 'Fatti non foste a viver come bruti,\nma per seguir virtute e canoscenza.' },
  { id: 'clear', category: 'wisdom', author: 'tegner', date: '1820', lang: 'sv', original: 'Vad du ej klart kan säga, vet du ej;\nmed tanken ordet föds på mannens läppar:\ndet dunkelt sagda är det dunkelt tänkta.' },
  { id: 'sheath', category: 'wisdom', author: 'sunthornphu', date: 'c19', lang: 'th', original: 'อันความคิดวิทยาเหมือนอาวุธ\nประเสริฐสุดซ่อนใส่เสียในฝัก' },
  { id: 'ignoro', category: 'wisdom', author: 'sorjuana', date: '1691', lang: 'es', original: 'Yo no estudio para escribir, ni menos para enseñar (que fuera en mí desmedida soberbia), sino sólo por ver si con estudiar ignoro menos.' },
  { id: 'judgments', category: 'wisdom', author: 'epictetus', date: '~125', lang: 'grc', original: 'Ταράσσει τοὺς ἀνθρώπους οὐ τὰ πράγματα, ἀλλὰ τὰ περὶ τῶν πραγμάτων δόγματα.' },
  { id: 'able', category: 'wisdom', author: 'ferdowsi', date: '~1010', lang: 'fa', original: 'توانا بود هر که دانا بود\nز دانش دل پیر برنا بود' },
  { id: 'perhaps', category: 'wisdom', author: 'multatuli', date: '1862', lang: 'nl', original: 'Misschien is niets geheel waar, en zelfs dàt niet.' },
  { id: 'critics', category: 'wisdom', author: 'krasicki', date: '1778', lang: 'pl', original: 'Prawdziwa cnota krytyk się nie boi.' },
  { id: 'dyed', category: 'wisdom', author: 'marcus', date: '~175', lang: 'grc', original: 'βάπτεται γὰρ ὑπὸ τῶν φαντασιῶν ἡ ψυχή.' },
  { id: 'book', category: 'wisdom', author: 'mutanabbi', date: 'c10', lang: 'ar', original: 'أعز مكان في الدنى سرج سابح\nوخير جليس في الزمان كتاب' },
  // life
  { id: 'wasted', category: 'life', author: 'seneca', date: '~49', lang: 'la', original: 'Non exiguum temporis habemus, sed multum perdidimus.' },
  { id: 'carpe', category: 'life', author: 'horace', date: '-23', lang: 'la', original: 'Carpe diem, quam minimum credula postero.' },
  { id: 'river', category: 'life', author: 'chomei', date: '1212', lang: 'ja', original: 'ゆく河の流れは絶えずして、しかも、もとの水にあらず。' },
  { id: 'reason', category: 'life', author: 'soseki', date: '1906', lang: 'ja', original: '智に働けば角が立つ。情に棹させば流される。意地を通せば窮屈だ。とかくに人の世は住みにくい。' },
  { id: 'backwards', category: 'life', author: 'kierkegaard', date: '1843', lang: 'da', original: 'Det er ganske sandt, hvad Philosophien siger, at Livet maa forstaaes baglænds. Men derover glemmer man den anden Sætning, at det maa leves forlænds.' },
  { id: 'dream', category: 'life', author: 'calderon', date: '1635', lang: 'es', original: 'Que toda la vida es sueño,\ny los sueños, sueños son.' },
  { id: 'name', category: 'life', author: 'congtru', date: 'c19', lang: 'vi', original: 'Đã mang tiếng ở trong trời đất,\nPhải có danh gì với núi sông.' },
  { id: 'missed', category: 'life', author: 'ebner', date: '1880', lang: 'de', original: 'Nichts wird so oft unwiederbringlich versäumt wie eine Gelegenheit, die sich täglich bietet.' },
  { id: 'families', category: 'life', author: 'tolstoy', date: '1877', lang: 'ru', original: 'Все счастливые семьи похожи друг на друга, каждая несчастливая семья несчастлива по-своему.' },
  { id: 'bury', category: 'life', author: 'machado', date: '1881', lang: 'pt', original: 'Matamos o tempo; o tempo nos enterra.' },
  { id: 'stage', category: 'life', author: 'shakespeare', date: '~1599', lang: 'en', original: 'All the world’s a stage,\nAnd all the men and women merely players.' },
  { id: 'despair', category: 'life', author: 'kochanowski', date: '1586', lang: 'pl', original: 'Nie porzucaj nadzieje,\nJakoć się kolwiek dzieje.' },
  { id: 'wellspent', category: 'life', author: 'leonardo', date: '~1490', lang: 'it', original: 'Sì come una giornata bene spesa dà lieto dormire, così una vita bene usata dà lieto morire.' },
  { id: 'root', category: 'life', author: 'rumi', date: '~1260', lang: 'fa', original: 'هر کسی کو دور ماند از اصل خویش\nباز جوید روزگار وصل خویش' },
  { id: 'chaos', category: 'life', author: 'stagnelius', date: 'c19', lang: 'sv', original: 'Natten är dagens mor, Kaos är granne med Gud.' },
  { id: 'change', category: 'life', author: 'camoes', date: 'c16', lang: 'pt', original: 'Mudam-se os tempos, mudam-se as vontades,\nMuda-se o ser, muda-se a confiança.' },
  { id: 'space', category: 'life', author: 'tughrai', date: '~1111', lang: 'ar', original: 'أعلل النفس بالآمال أرقبها\nما أضيق العيش لولا فسحة الأمل' },
  // friendship
  { id: 'afar', category: 'friendship', author: 'confucius', date: 'bc5', lang: 'zh', original: '有朋自遠方來，不亦樂乎？' },
  { id: 'golden', category: 'friendship', author: 'confucius', date: 'bc5', lang: 'zh', original: '己所不欲，勿施於人。' },
  { id: 'without', category: 'friendship', author: 'aristotle', date: 'bc4', lang: 'grc', original: 'ἄνευ γὰρ φίλων οὐδεὶς ἕλοιτ᾽ ἂν ζῆν, ἔχων τὰ λοιπὰ ἀγαθὰ πάντα.' },
  { id: 'brighter', category: 'friendship', author: 'cicero', date: '-44', lang: 'la', original: 'Nam et secundas res splendidiores facit amicitia et adversas partiens communicansque leviores.' },
  { id: 'limbs', category: 'friendship', author: 'saadi', date: '1258', lang: 'fa', original: 'بنی آدم اعضای یکدیگرند\nکه در آفرینش ز یک گوهرند' },
  { id: 'beone', category: 'friendship', author: 'emerson', date: '1841', lang: 'en', original: 'The only reward of virtue is virtue; the only way to have a friend is to be one.' },
  { id: 'noble', category: 'friendship', author: 'goethe', date: '1783', lang: 'de', original: 'Edel sei der Mensch,\nHilfreich und gut!' },
  { id: 'really', category: 'friendship', author: 'austen', date: '1817', lang: 'en', original: 'There is nothing I would not do for those who are really my friends.' },
  { id: 'easier', category: 'friendship', author: 'eliot', date: '1872', lang: 'en', original: 'What do we live for, if it is not to make life less difficult to each other?' },
  { id: 'smaller', category: 'friendship', author: 'lafontaine', date: '1668', lang: 'fr', original: 'On a souvent besoin d’un plus petit que soi.' },
  { id: 'heart', category: 'friendship', author: 'nguyendu', date: 'c19', lang: 'vi', original: 'Thiện căn ở tại lòng ta,\nChữ tâm kia mới bằng ba chữ tài.' },
  { id: 'speech', category: 'friendship', author: 'sunthornphu', date: 'c19', lang: 'th', original: 'ถึงบางพูดพูดดีเป็นศรีศักดิ์\nมีคนรักรสถ้อยอร่อยจิต' },
  { id: 'kindred', category: 'friendship', author: 'wangbo', date: 'c7', lang: 'zh', original: '海內存知己，天涯若比鄰。' },
  { id: 'look', category: 'friendship', author: 'mickiewicz', date: '1822', lang: 'pl', original: 'Miej serce i patrzaj w serce!' },
  { id: 'sparrow', category: 'friendship', author: 'issa', date: '1819', lang: 'ja', original: '我と来て遊べや親のない雀' },
  { id: 'compassion', category: 'friendship', author: 'dostoevsky', date: '1868', lang: 'ru', original: 'Сострадание есть главнейший и, может быть, единственный закон бытия всего человечества.' },
  { id: 'smile', category: 'friendship', author: 'valluvar', date: '', lang: 'ta', original: 'முகநக நட்பது நட்பன்று நெஞ்சத்து அகநக நட்பது நட்பு.' },
  // nature
  { id: 'water', category: 'nature', author: 'laozi', date: 'bc4', lang: 'zh', original: '上善若水。水善利萬物而不爭。' },
  { id: 'woods', category: 'nature', author: 'thoreau', date: '1854', lang: 'en', original: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life.' },
  { id: 'walk', category: 'nature', author: 'muir', date: '1877', lang: 'en', original: 'In every walk with Nature one receives far more than he seeks.' },
  { id: 'marvel', category: 'nature', author: 'aristotle', date: 'bc4', lang: 'grc', original: 'ἐν πᾶσι γὰρ τοῖς φυσικοῖς ἔνεστί τι θαυμαστόν.' },
  { id: 'pond', category: 'nature', author: 'basho', date: '1686', lang: 'ja', original: '古池や蛙飛びこむ水の音' },
  { id: 'dawn', category: 'nature', author: 'seishonagon', date: '~1000', lang: 'ja', original: '春はあけぼの。やうやう白くなりゆく山ぎは、少し明りて、紫だちたる雲の細くたなびきたる。' },
  { id: 'stars', category: 'nature', author: 'dante', date: '~1320', lang: 'it', original: 'L’amor che move il sole e l’altre stelle.' },
  { id: 'peaks', category: 'nature', author: 'goethe', date: '1780', lang: 'de', original: 'Über allen Gipfeln\nIst Ruh,\nIn allen Wipfeln\nSpürest du\nKaum einen Hauch.' },
  { id: 'grain', category: 'nature', author: 'blake', date: '~1803', lang: 'en', original: 'To see a World in a Grain of Sand\nAnd a Heaven in a Wild Flower.' },
  { id: 'five', category: 'nature', author: 'yunseondo', date: '1642', lang: 'ko', original: '내 벗이 몇이나 하니 수석과 송죽이라\n동산에 달 오르니 긔 더욱 반갑고야' },
  { id: 'hedge', category: 'nature', author: 'tao', date: '~417', lang: 'zh', original: '採菊東籬下，悠然見南山。' },
  { id: 'grass', category: 'nature', author: 'nguyendu', date: 'c19', lang: 'vi', original: 'Cỏ non xanh tận chân trời,\nCành lê trắng điểm một vài bông hoa.' },
  { id: 'plain', category: 'nature', author: 'petofi', date: '1844', lang: 'hu', original: 'Lenn az alföld tengersík vidékin\nOtt vagyok honn, ott az én világom.' },
  { id: 'beauty', category: 'nature', author: 'vangogh', date: '1874', lang: 'nl', original: 'Vindt maar mooi zooveel je kunt, de meesten vinden niet genoeg mooi.' },
  { id: 'plants', category: 'nature', author: 'rosalia', date: '1884', lang: 'es', original: 'Dicen que no hablan las plantas, ni las fuentes, ni los pájaros,\nNi el onda con sus rumores, ni con su brillo los astros;\nLo dicen, pero no es cierto.' },
  { id: 'prairie', category: 'nature', author: 'dickinson', date: '1896', lang: 'en', original: 'To make a prairie it takes a clover and one bee, —\nOne clover, and a bee,\nAnd revery.' },
  // work
  { id: 'journey', category: 'work', author: 'laozi', date: 'bc4', lang: 'zh', original: '千里之行，始於足下。' },
  { id: 'steps', category: 'work', author: 'xunzi', date: 'bc3', lang: 'zh', original: '故不積跬步，無以至千里；不積小流，無以成江海。' },
  { id: 'useful', category: 'work', author: 'ebner', date: '1880', lang: 'de', original: 'Suche immer zu nützen, suche nie dich unentbehrlich zu machen.' },
  { id: 'evergreen', category: 'work', author: 'yihwang', date: '1565', lang: 'ko', original: '청산은 어찌하여 만고에 푸르르며\n유수는 어찌하여 주야에 그치지 아니는고\n우리도 그치지 말아 만고상청하리라' },
  { id: 'toil', category: 'work', author: 'virgil', date: '-29', lang: 'la', original: 'Labor omnia vicit improbus.' },
  { id: 'drop', category: 'work', author: 'ovid', date: '~14', lang: 'la', original: 'Gutta cavat lapidem, consumitur anulus usu.' },
  { id: 'garden', category: 'work', author: 'voltaire', date: '1759', lang: 'fr', original: 'Cela est bien dit, répondit Candide, mais il faut cultiver notre jardin.' },
  { id: 'squander', category: 'work', author: 'franklin', date: '1746', lang: 'en', original: 'Dost thou love life? then do not squander time; for that’s the stuff life is made of.' },
  { id: 'persevere', category: 'work', author: 'johnson', date: '1759', lang: 'en', original: 'Great works are performed, not by strength, but perseverance.' },
  { id: 'words', category: 'work', author: 'vieira', date: '1655', lang: 'pt', original: 'Palavras sem obras, são tiro sem bala; atroam, mas não ferem.' },
  { id: 'beginner', category: 'work', author: 'zeami', date: '1424', lang: 'ja', original: '初心忘るべからず。' },
  { id: 'create', category: 'work', author: 'kolcsey', date: '1831', lang: 'hu', original: 'Messze jövendővel komolyan vess öszve jelenkort;\nHass, alkoss, gyarapíts: s a haza fényre derűl!' },
  { id: 'noblest', category: 'work', author: 'vorosmarty', date: '1844', lang: 'hu', original: 'Mi dolgunk a világon? küzdeni\nErőnk szerint a legnemesbekért.' },
  { id: 'small', category: 'work', author: 'vangogh', date: '1882', lang: 'nl', original: 'Het groote geschiedt niet bij impulsie alleen, en is een aaneenschakeling van kleine dingen die tot elkaar gebracht zijn.' },
  { id: 'brief', category: 'work', author: 'gracian', date: '1647', lang: 'es', original: 'Lo bueno, si breve, dos veces bueno.' },
  { id: 'willed', category: 'work', author: 'alfieri', date: '1783', lang: 'it', original: 'Volli, e volli sempre, e fortissimamente volli.' },
];

/** 该语言的页面显示的就是原文（简体、繁体中文都算中文原文） */
export function isOriginalLocale(lang: string, locale: string): boolean {
  return lang === locale || (lang === 'zh' && locale === 'zh-Hant');
}

/** 原文是否从右到左书写 */
export function isRtl(lang: string): boolean {
  return lang === 'ar' || lang === 'fa';
}

/** 解析 QuoteMeta.date，供界面套用对应的年代文案；年代不明时返回 null */
export function parseDate(
  date: string
): { key: 'year' | 'circa' | 'bc' | 'circaBc'; year: string } | { key: 'century'; century: string } | null {
  if (!date) return null;
  if (/^(bc|c)/.test(date)) return { key: 'century', century: date };
  const isCirca = date.startsWith('~');
  const year = isCirca ? date.slice(1) : date;
  if (year.startsWith('-')) return { key: isCirca ? 'circaBc' : 'bc', year: year.slice(1) };
  return { key: isCirca ? 'circa' : 'year', year };
}

export function buildPool(filter: Filter, favorites: readonly string[]): QuoteMeta[] {
  if (filter === 'all') return QUOTES;
  if (filter === 'favorites') return QUOTES.filter(({ id }) => favorites.includes(id));
  if (filter.startsWith('author:')) {
    const author = filter.slice('author:'.length);
    return QUOTES.filter((quote) => quote.author === author);
  }
  return QUOTES.filter(({ category }) => category === filter);
}

/**
 * 从范围内抽一条没看过的；全部看完后重新洗牌（范围内不止一条时避开正在显示的那条）。
 * 返回更新后的已看集合。
 */
export function drawQuote(
  pool: readonly QuoteMeta[],
  seen: ReadonlySet<string>,
  currentId: string | null
): { quote: QuoteMeta | null; seen: Set<string>; reshuffled: boolean } {
  const unseen = pool.filter(({ id }) => !seen.has(id));
  const reshuffled = unseen.length === 0 && pool.length > 1;
  const nextSeen = new Set(Array.from(seen));
  if (unseen.length === 0) pool.forEach(({ id }) => nextSeen.delete(id));

  const others = pool.filter(({ id }) => id !== currentId);
  const candidates = unseen.length > 0 ? unseen : others.length > 0 ? others : pool;
  const quote = shuffle(candidates)[0] ?? null;
  if (quote) nextSeen.add(quote.id);
  return { quote, seen: nextSeen, reshuffled };
}

/**
 * 今日名言：按用户本地日期固定，一天换一条。
 * 步长与总数互质（100 与 37），因此连续 100 天不重复，相邻两天也不会是同一分类。
 */
export function getQuoteOfTheDay(now: Date): QuoteMeta {
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return QUOTES[(day * 37) % QUOTES.length];
}

type Translate = (key: string, values?: Record<string, string>) => string;

/** 具体出处加年代，如 “Walden, Chapter 2 (1854)”；t 为 tools.quoteGenerator.ui 的翻译函数 */
export function formatSource(t: Translate, quote: QuoteMeta, source: string): string {
  const parsed = parseDate(quote.date);
  if (!parsed) return source;
  // 书信、演讲的出处里已写明完整日期，不再重复年份
  if (parsed.key === 'year' && source.includes(parsed.year)) return source;
  const date =
    parsed.key === 'century'
      ? t(`centuries.${parsed.century}`)
      : t(`dates.${parsed.key}`, { year: parsed.year });
  return t('sourceWithDate', { source, date });
}
