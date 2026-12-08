/**
 * 内置曲库（人工整理，每个年代 25 首，共 200 首）。
 * 只含歌名、歌手、年份、流派和语言，不含歌词、封面或音频。
 * - 歌名与歌手使用原文，不翻译；非拉丁字母的附罗马字或国际通用名。
 * - year：该歌手这一录音版本首次发行的年份，专辑与单曲取较早者（翻唱歌曲不取原唱年份）。
 * - 同一歌手最多 3 首；增删歌曲时同步各语言文案里写死的数量（200、25、年份范围）。
 */

import { shuffle } from '@/utils/random';

export const GENRES = [
  'pop',
  'rock',
  'hipHop',
  'rnbSoul',
  'country',
  'electronic',
  'jazzBlues',
  'latin',
  'folk',
  'world',
] as const;

export type Genre = (typeof GENRES)[number];

/** 演唱语言（ISO 639 代码），instrumental 表示纯器乐 */
export const LANGUAGES = [
  'en',
  'es',
  'pt',
  'fr',
  'de',
  'it',
  'nl',
  'sv',
  'pl',
  'hu',
  'ro',
  'ja',
  'ko',
  'zh',
  'vi',
  'th',
  'ar',
  'hi',
  'kea',
  'xh',
  'zu',
  'instrumental',
] as const;

export type SongLanguage = (typeof LANGUAGES)[number];

export interface Song {
  id: string;
  title: string;
  /** 罗马字或国际通用标题 */
  romanized?: string;
  artist: string;
  artistRomanized?: string;
  year: number;
  genre: Genre;
  lang: SongLanguage;
}

export const SONGS: readonly Song[] = [
  { id: 'hymneALAmour', title: 'Hymne à l’amour', artist: 'Édith Piaf', year: 1950, genre: 'pop', lang: 'fr' },
  { id: 'monaLisa', title: 'Mona Lisa', artist: 'Nat King Cole', year: 1950, genre: 'jazzBlues', lang: 'en' },
  { id: 'howHighTheMoon', title: 'How High the Moon', artist: 'Les Paul & Mary Ford', year: 1951, genre: 'jazzBlues', lang: 'en' },
  { id: 'heyGoodLookin', title: 'Hey, Good Lookin’', artist: 'Hank Williams', year: 1951, genre: 'country', lang: 'en' },
  { id: 'honkyTonkAngels', title: 'It Wasn’t God Who Made Honky Tonk Angels', artist: 'Kitty Wells', year: 1952, genre: 'country', lang: 'en' },
  { id: 'singinInTheRain', title: 'Singin’ in the Rain', artist: 'Gene Kelly', year: 1952, genre: 'pop', lang: 'en' },
  { id: 'thatsAmore', title: 'That’s Amore', artist: 'Dean Martin', year: 1953, genre: 'pop', lang: 'en' },
  { id: 'rockAroundTheClock', title: 'Rock Around the Clock', artist: 'Bill Haley & His Comets', year: 1954, genre: 'rock', lang: 'en' },
  { id: 'mrSandman', title: 'Mr. Sandman', artist: 'The Chordettes', year: 1954, genre: 'pop', lang: 'en' },
  { id: 'earthAngel', title: 'Earth Angel', artist: 'The Penguins', year: 1954, genre: 'rnbSoul', lang: 'en' },
  { id: 'iGotAWoman', title: 'I Got a Woman', artist: 'Ray Charles', year: 1954, genre: 'rnbSoul', lang: 'en' },
  { id: 'tuttiFrutti', title: 'Tutti Frutti', artist: 'Little Richard', year: 1955, genre: 'rock', lang: 'en' },
  { id: 'sixteenTons', title: 'Sixteen Tons', artist: 'Tennessee Ernie Ford', year: 1955, genre: 'country', lang: 'en' },
  { id: 'greatPretender', title: 'The Great Pretender', artist: 'The Platters', year: 1955, genre: 'rnbSoul', lang: 'en' },
  { id: 'queSeraSera', title: 'Que Sera, Sera (Whatever Will Be, Will Be)', artist: 'Doris Day', year: 1956, genre: 'pop', lang: 'en' },
  { id: 'houndDog', title: 'Hound Dog', artist: 'Elvis Presley', year: 1956, genre: 'rock', lang: 'en' },
  { id: 'iWalkTheLine', title: 'I Walk the Line', artist: 'Johnny Cash', year: 1956, genre: 'country', lang: 'en' },
  { id: 'dayO', title: 'Day-O (The Banana Boat Song)', artist: 'Harry Belafonte', year: 1956, genre: 'world', lang: 'en' },
  { id: 'blueberryHill', title: 'Blueberry Hill', artist: 'Fats Domino', year: 1956, genre: 'rnbSoul', lang: 'en' },
  { id: 'thatllBeTheDay', title: 'That’ll Be the Day', artist: 'Buddy Holly & The Crickets', year: 1957, genre: 'rock', lang: 'en' },
  { id: 'allIHaveToDo', title: 'All I Have to Do Is Dream', artist: 'The Everly Brothers', year: 1958, genre: 'pop', lang: 'en' },
  { id: 'volare', title: 'Nel blu, dipinto di blu (Volare)', artist: 'Domenico Modugno', year: 1958, genre: 'pop', lang: 'it' },
  { id: 'chegaDeSaudade', title: 'Chega de Saudade', artist: 'João Gilberto', year: 1958, genre: 'latin', lang: 'pt' },
  { id: 'laBamba', title: 'La Bamba', artist: 'Ritchie Valens', year: 1958, genre: 'rock', lang: 'es' },
  { id: 'takeFive', title: 'Take Five', artist: 'The Dave Brubeck Quartet', year: 1959, genre: 'jazzBlues', lang: 'instrumental' },
  { id: 'atLast', title: 'At Last', artist: 'Etta James', year: 1960, genre: 'rnbSoul', lang: 'en' },
  { id: 'ueOMuite', title: '上を向いて歩こう', romanized: 'Ue o Muite Arukō (Sukiyaki)', artist: '坂本九', artistRomanized: 'Kyu Sakamoto', year: 1961, genre: 'pop', lang: 'ja' },
  { id: 'standByMe', title: 'Stand by Me', artist: 'Ben E. King', year: 1961, genre: 'rnbSoul', lang: 'en' },
  { id: 'crazy', title: 'Crazy', artist: 'Patsy Cline', year: 1961, genre: 'country', lang: 'en' },
  { id: 'hitTheRoadJack', title: 'Hit the Road Jack', artist: 'Ray Charles', year: 1961, genre: 'rnbSoul', lang: 'en' },
  { id: 'blowinInTheWind', title: 'Blowin’ in the Wind', artist: 'Bob Dylan', year: 1963, genre: 'folk', lang: 'en' },
  { id: 'ringOfFire', title: 'Ring of Fire', artist: 'Johnny Cash', year: 1963, genre: 'country', lang: 'en' },
  { id: 'masQueNada', title: 'Mas que nada', artist: 'Jorge Ben', year: 1963, genre: 'latin', lang: 'pt' },
  { id: 'downtown', title: 'Downtown', artist: 'Petula Clark', year: 1964, genre: 'pop', lang: 'en' },
  { id: 'myGirl', title: 'My Girl', artist: 'The Temptations', year: 1964, genre: 'rnbSoul', lang: 'en' },
  { id: 'yesterday', title: 'Yesterday', artist: 'The Beatles', year: 1965, genre: 'rock', lang: 'en' },
  { id: 'feelingGood', title: 'Feeling Good', artist: 'Nina Simone', year: 1965, genre: 'jazzBlues', lang: 'en' },
  { id: 'alAtlal', title: 'الأطلال', romanized: 'Al-Atlal', artist: 'أم كلثوم', artistRomanized: 'Umm Kulthum', year: 1966, genre: 'world', lang: 'ar' },
  { id: 'goodVibrations', title: 'Good Vibrations', artist: 'The Beach Boys', year: 1966, genre: 'rock', lang: 'en' },
  { id: 'paintItBlack', title: 'Paint It Black', artist: 'The Rolling Stones', year: 1966, genre: 'rock', lang: 'en' },
  { id: 'wonderfulWorld', title: 'What a Wonderful World', artist: 'Louis Armstrong', year: 1967, genre: 'jazzBlues', lang: 'en' },
  { id: 'respect', title: 'Respect', artist: 'Aretha Franklin', year: 1967, genre: 'rnbSoul', lang: 'en' },
  { id: 'aintNoMountain', title: 'Ain’t No Mountain High Enough', artist: 'Marvin Gaye & Tammi Terrell', year: 1967, genre: 'rnbSoul', lang: 'en' },
  { id: 'dziwnySwiat', title: 'Dziwny jest ten świat', artist: 'Czesław Niemen', year: 1967, genre: 'rock', lang: 'pl' },
  { id: 'pataPata', title: 'Pata Pata', artist: 'Miriam Makeba', year: 1967, genre: 'world', lang: 'xh' },
  { id: 'proudMary', title: 'Proud Mary', artist: 'Creedence Clearwater Revival', year: 1969, genre: 'rock', lang: 'en' },
  { id: 'spaceOddity', title: 'Space Oddity', artist: 'David Bowie', year: 1969, genre: 'rock', lang: 'en' },
  { id: 'hereComesTheSun', title: 'Here Comes the Sun', artist: 'The Beatles', year: 1969, genre: 'rock', lang: 'en' },
  { id: 'gyongyhajuLany', title: 'Gyöngyhajú lány', artist: 'Omega', year: 1969, genre: 'rock', lang: 'hu' },
  { id: 'thrillIsGone', title: 'The Thrill Is Gone', artist: 'B.B. King', year: 1969, genre: 'jazzBlues', lang: 'en' },
  { id: 'bridgeTroubledWater', title: 'Bridge over Troubled Water', artist: 'Simon & Garfunkel', year: 1970, genre: 'folk', lang: 'en' },
  { id: 'yourSong', title: 'Your Song', artist: 'Elton John', year: 1970, genre: 'pop', lang: 'en' },
  { id: 'imagine', title: 'Imagine', artist: 'John Lennon', year: 1971, genre: 'rock', lang: 'en' },
  { id: 'countryRoads', title: 'Take Me Home, Country Roads', artist: 'John Denver', year: 1971, genre: 'country', lang: 'en' },
  { id: 'leanOnMe', title: 'Lean on Me', artist: 'Bill Withers', year: 1972, genre: 'rnbSoul', lang: 'en' },
  { id: 'superstition', title: 'Superstition', artist: 'Stevie Wonder', year: 1972, genre: 'rnbSoul', lang: 'en' },
  { id: 'eresTu', title: 'Eres tú', artist: 'Mocedades', year: 1973, genre: 'pop', lang: 'es' },
  { id: 'jolene', title: 'Jolene', artist: 'Dolly Parton', year: 1973, genre: 'country', lang: 'en' },
  { id: 'aguasDeMarco', title: 'Águas de Março', artist: 'Elis Regina & Tom Jobim', year: 1974, genre: 'latin', lang: 'pt' },
  { id: 'autobahn', title: 'Autobahn', artist: 'Kraftwerk', year: 1974, genre: 'electronic', lang: 'de' },
  { id: 'bohemianRhapsody', title: 'Bohemian Rhapsody', artist: 'Queen', year: 1975, genre: 'rock', lang: 'en' },
  { id: 'wishYouWereHere', title: 'Wish You Were Here', artist: 'Pink Floyd', year: 1975, genre: 'rock', lang: 'en' },
  { id: 'dancingQueen', title: 'Dancing Queen', artist: 'ABBA', year: 1976, genre: 'pop', lang: 'en' },
  { id: 'dreams', title: 'Dreams', artist: 'Fleetwood Mac', year: 1977, genre: 'rock', lang: 'en' },
  { id: 'threeLittleBirds', title: 'Three Little Birds', artist: 'Bob Marley and the Wailers', year: 1977, genre: 'world', lang: 'en' },
  { id: 'iFeelLove', title: 'I Feel Love', artist: 'Donna Summer', year: 1977, genre: 'electronic', lang: 'en' },
  { id: 'heroes', title: '“Heroes”', artist: 'David Bowie', year: 1977, genre: 'rock', lang: 'en' },
  { id: 'mrBlueSky', title: 'Mr. Blue Sky', artist: 'Electric Light Orchestra', year: 1977, genre: 'rock', lang: 'en' },
  { id: 'moonHeart', title: '月亮代表我的心', romanized: 'Yueliang Daibiao Wo de Xin', artist: '鄧麗君', artistRomanized: 'Teresa Teng', year: 1977, genre: 'pop', lang: 'zh' },
  { id: 'stayinAlive', title: 'Stayin’ Alive', artist: 'Bee Gees', year: 1977, genre: 'pop', lang: 'en' },
  { id: 'leFreak', title: 'Le Freak', artist: 'Chic', year: 1978, genre: 'rnbSoul', lang: 'en' },
  { id: 'iWillSurvive', title: 'I Will Survive', artist: 'Gloria Gaynor', year: 1978, genre: 'rnbSoul', lang: 'en' },
  { id: 'september', title: 'September', artist: 'Earth, Wind & Fire', year: 1978, genre: 'rnbSoul', lang: 'en' },
  { id: 'messageInABottle', title: 'Message in a Bottle', artist: 'The Police', year: 1979, genre: 'rock', lang: 'en' },
  { id: 'mayonakaNoDoor', title: '真夜中のドア〜Stay With Me', romanized: 'Mayonaka no Door (Stay with Me)', artist: '松原みき', artistRomanized: 'Miki Matsubara', year: 1979, genre: 'pop', lang: 'ja' },
  { id: 'theBreaks', title: 'The Breaks', artist: 'Kurtis Blow', year: 1980, genre: 'hipHop', lang: 'en' },
  { id: 'redemptionSong', title: 'Redemption Song', artist: 'Bob Marley and the Wailers', year: 1980, genre: 'folk', lang: 'en' },
  { id: 'onTheRoadAgain', title: 'On the Road Again', artist: 'Willie Nelson', year: 1980, genre: 'country', lang: 'en' },
  { id: 'dontStopBelievin', title: 'Don’t Stop Believin’', artist: 'Journey', year: 1981, genre: 'rock', lang: 'en' },
  { id: 'africa', title: 'Africa', artist: 'Toto', year: 1982, genre: 'rock', lang: 'en' },
  { id: 'sommartider', title: 'Sommartider', artist: 'Gyllene Tider', year: 1982, genre: 'pop', lang: 'sv' },
  { id: 'sweetDreams', title: 'Sweet Dreams (Are Made of This)', artist: 'Eurythmics', year: 1983, genre: 'electronic', lang: 'en' },
  { id: 'luftballons', title: '99 Luftballons', artist: 'Nena', year: 1983, genre: 'pop', lang: 'de' },
  { id: 'lItaliano', title: 'L’italiano', artist: 'Toto Cutugno', year: 1983, genre: 'pop', lang: 'it' },
  { id: 'girlsWantFun', title: 'Girls Just Want to Have Fun', artist: 'Cyndi Lauper', year: 1983, genre: 'pop', lang: 'en' },
  { id: 'plasticLove', title: 'プラスティック・ラヴ', romanized: 'Plastic Love', artist: '竹内まりや', artistRomanized: 'Mariya Takeuchi', year: 1984, genre: 'pop', lang: 'ja' },
  { id: 'whatsLove', title: 'What’s Love Got to Do with It', artist: 'Tina Turner', year: 1984, genre: 'pop', lang: 'en' },
  { id: 'purpleRain', title: 'Purple Rain', artist: 'Prince and the Revolution', year: 1984, genre: 'rock', lang: 'en' },
  { id: 'madeInThailand', title: 'เมดอินไทยแลนด์', romanized: 'Made in Thailand', artist: 'คาราบาว', artistRomanized: 'Carabao', year: 1984, genre: 'rock', lang: 'th' },
  { id: 'everybodyWants', title: 'Everybody Wants to Rule the World', artist: 'Tears for Fears', year: 1985, genre: 'pop', lang: 'en' },
  { id: 'intoTheGroove', title: 'Into the Groove', artist: 'Madonna', year: 1985, genre: 'pop', lang: 'en' },
  { id: 'conga', title: 'Conga', artist: 'Miami Sound Machine', year: 1985, genre: 'latin', lang: 'en' },
  { id: 'itsTricky', title: 'It’s Tricky', artist: 'Run-DMC', year: 1986, genre: 'hipHop', lang: 'en' },
  { id: 'withOrWithoutYou', title: 'With or Without You', artist: 'U2', year: 1987, genre: 'rock', lang: 'en' },
  { id: 'danceWithSomebody', title: 'I Wanna Dance with Somebody (Who Loves Me)', artist: 'Whitney Houston', year: 1987, genre: 'pop', lang: 'en' },
  { id: 'neverGonna', title: 'Never Gonna Give You Up', artist: 'Rick Astley', year: 1987, genre: 'pop', lang: 'en' },
  { id: 'ellaElleLa', title: 'Ella, elle l’a', artist: 'France Gall', year: 1987, genre: 'pop', lang: 'fr' },
  { id: 'aroundWinter', title: '大約在冬季', romanized: 'Dayue Zai Dongji', artist: '齊秦', artistRomanized: 'Chyi Chin', year: 1987, genre: 'pop', lang: 'zh' },
  { id: 'fastCar', title: 'Fast Car', artist: 'Tracy Chapman', year: 1988, genre: 'folk', lang: 'en' },
  { id: 'dontWorryBeHappy', title: 'Don’t Worry, Be Happy', artist: 'Bobby McFerrin', year: 1988, genre: 'jazzBlues', lang: 'en' },
  { id: 'uCantTouchThis', title: 'U Can’t Touch This', artist: 'MC Hammer', year: 1990, genre: 'hipHop', lang: 'en' },
  { id: 'deMusicaLigera', title: 'De música ligera', artist: 'Soda Stereo', year: 1990, genre: 'rock', lang: 'es' },
  { id: 'evidencias', title: 'Evidências', artist: 'Chitãozinho & Xororó', year: 1990, genre: 'country', lang: 'pt' },
  { id: 'losingMyReligion', title: 'Losing My Religion', artist: 'R.E.M.', year: 1991, genre: 'rock', lang: 'en' },
  { id: 'teenSpirit', title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991, genre: 'rock', lang: 'en' },
  { id: 'iKnow', title: '난 알아요', romanized: 'Nan Arayo (I Know)', artist: '서태지와 아이들', artistRomanized: 'Seo Taiji and Boys', year: 1992, genre: 'hipHop', lang: 'ko' },
  { id: 'sodade', title: 'Sodade', artist: 'Cesária Évora', year: 1992, genre: 'world', lang: 'kea' },
  { id: 'alwaysLoveYou', title: 'I Will Always Love You', artist: 'Whitney Houston', year: 1992, genre: 'rnbSoul', lang: 'en' },
  { id: 'linger', title: 'Linger', artist: 'The Cranberries', year: 1993, genre: 'rock', lang: 'en' },
  { id: 'boundlessOceans', title: '海闊天空', romanized: 'Hoi Fut Tin Hung (Boundless Oceans, Vast Skies)', artist: 'Beyond', year: 1993, genre: 'rock', lang: 'zh' },
  { id: 'allIWantChristmas', title: 'All I Want for Christmas Is You', artist: 'Mariah Carey', year: 1994, genre: 'pop', lang: 'en' },
  { id: 'wonderwall', title: 'Wonderwall', artist: 'Oasis', year: 1995, genre: 'rock', lang: 'en' },
  { id: 'conTePartiro', title: 'Con te partirò', artist: 'Andrea Bocelli', year: 1995, genre: 'pop', lang: 'it' },
  { id: 'perSpoor', title: 'Per spoor (Kedeng kedeng)', artist: 'Guus Meeuwis & Vagant', year: 1996, genre: 'pop', lang: 'nl' },
  { id: 'wannabe', title: 'Wannabe', artist: 'Spice Girls', year: 1996, genre: 'pop', lang: 'en' },
  { id: 'nourElAin', title: 'نور العين', romanized: 'Nour El Ain', artist: 'عمرو دياب', artistRomanized: 'Amr Diab', year: 1996, genre: 'pop', lang: 'ar' },
  { id: 'aroundTheWorld', title: 'Around the World', artist: 'Daft Punk', year: 1997, genre: 'electronic', lang: 'en' },
  { id: 'feelLikeAWoman', title: 'Man! I Feel Like a Woman!', artist: 'Shania Twain', year: 1997, genre: 'country', lang: 'en' },
  { id: 'heartWillGoOn', title: 'My Heart Will Go On', artist: 'Céline Dion', year: 1997, genre: 'pop', lang: 'en' },
  { id: 'dooWop', title: 'Doo Wop (That Thing)', artist: 'Lauryn Hill', year: 1998, genre: 'hipHop', lang: 'en' },
  { id: 'vidaCarnaval', title: 'La vida es un carnaval', artist: 'Celia Cruz', year: 1998, genre: 'latin', lang: 'es' },
  { id: 'chaiyya', title: 'छैया छैया', romanized: 'Chaiyya Chaiyya', artist: 'Sukhwinder Singh & Sapna Awasthi', year: 1998, genre: 'world', lang: 'hi' },
  { id: 'believe', title: 'Believe', artist: 'Cher', year: 1998, genre: 'electronic', lang: 'en' },
  { id: 'noScrubs', title: 'No Scrubs', artist: 'TLC', year: 1999, genre: 'rnbSoul', lang: 'en' },
  { id: 'smooth', title: 'Smooth', artist: 'Santana feat. Rob Thomas', year: 1999, genre: 'latin', lang: 'en' },
  { id: 'yellow', title: 'Yellow', artist: 'Coldplay', year: 2000, genre: 'rock', lang: 'en' },
  { id: 'oneMoreTime', title: 'One More Time', artist: 'Daft Punk', year: 2000, genre: 'electronic', lang: 'en' },
  { id: 'fallin', title: 'Fallin’', artist: 'Alicia Keys', year: 2001, genre: 'rnbSoul', lang: 'en' },
  { id: 'cantGetYouOut', title: 'Can’t Get You Out of My Head', artist: 'Kylie Minogue', year: 2001, genre: 'electronic', lang: 'en' },
  { id: 'dontKnowWhy', title: 'Don’t Know Why', artist: 'Norah Jones', year: 2002, genre: 'jazzBlues', lang: 'en' },
  { id: 'complicated', title: 'Complicated', artist: 'Avril Lavigne', year: 2002, genre: 'pop', lang: 'en' },
  { id: 'aDiosLePido', title: 'A Dios le pido', artist: 'Juanes', year: 2002, genre: 'latin', lang: 'es' },
  { id: 'mensch', title: 'Mensch', artist: 'Herbert Grönemeyer', year: 2002, genre: 'pop', lang: 'de' },
  { id: 'sevenNationArmy', title: 'Seven Nation Army', artist: 'The White Stripes', year: 2003, genre: 'rock', lang: 'en' },
  { id: 'whereIsTheLove', title: 'Where Is the Love?', artist: 'Black Eyed Peas', year: 2003, genre: 'hipHop', lang: 'en' },
  { id: 'dragosteaDinTei', title: 'Dragostea din tei', artist: 'O-Zone', year: 2003, genre: 'electronic', lang: 'ro' },
  { id: 'sunnyDay', title: '晴天', romanized: 'Qingtian (Sunny Day)', artist: '周杰倫', artistRomanized: 'Jay Chou', year: 2003, genre: 'pop', lang: 'zh' },
  { id: 'heyYa', title: 'Hey Ya!', artist: 'OutKast', year: 2003, genre: 'hipHop', lang: 'en' },
  { id: 'mrBrightside', title: 'Mr. Brightside', artist: 'The Killers', year: 2003, genre: 'rock', lang: 'en' },
  { id: 'ahWNoss', title: 'آه ونص', romanized: 'Ah W Noss', artist: 'نانسي عجرم', artistRomanized: 'Nancy Ajram', year: 2004, genre: 'pop', lang: 'ar' },
  { id: 'brokenRoad', title: 'Bless the Broken Road', artist: 'Rascal Flatts', year: 2004, genre: 'country', lang: 'en' },
  { id: 'feelGoodInc', title: 'Feel Good Inc.', artist: 'Gorillaz feat. De La Soul', year: 2005, genre: 'hipHop', lang: 'en' },
  { id: 'chasingCars', title: 'Chasing Cars', artist: 'Snow Patrol', year: 2006, genre: 'rock', lang: 'en' },
  { id: 'valerie', title: 'Valerie', artist: 'Mark Ronson feat. Amy Winehouse', year: 2007, genre: 'rnbSoul', lang: 'en' },
  { id: 'oneTwoThreeFour', title: '1234', artist: 'Feist', year: 2007, genre: 'folk', lang: 'en' },
  { id: 'bleedingLove', title: 'Bleeding Love', artist: 'Leona Lewis', year: 2007, genre: 'pop', lang: 'en' },
  { id: 'vivaLaVida', title: 'Viva la Vida', artist: 'Coldplay', year: 2008, genre: 'rock', lang: 'en' },
  { id: 'loveStory', title: 'Love Story', artist: 'Taylor Swift', year: 2008, genre: 'country', lang: 'en' },
  { id: 'halo', title: 'Halo', artist: 'Beyoncé', year: 2008, genre: 'rnbSoul', lang: 'en' },
  { id: 'fireflies', title: 'Fireflies', artist: 'Owl City', year: 2009, genre: 'electronic', lang: 'en' },
  { id: 'wakaWaka', title: 'Waka Waka (This Time for Africa)', artist: 'Shakira feat. Freshlyground', year: 2010, genre: 'world', lang: 'en' },
  { id: 'rollingInTheDeep', title: 'Rolling in the Deep', artist: 'Adele', year: 2010, genre: 'pop', lang: 'en' },
  { id: 'goodDay', title: '좋은 날', romanized: 'Joeun Nal (Good Day)', artist: '아이유', artistRomanized: 'IU', year: 2010, genre: 'pop', lang: 'ko' },
  { id: 'hoHey', title: 'Ho Hey', artist: 'The Lumineers', year: 2012, genre: 'folk', lang: 'en' },
  { id: 'gangnamStyle', title: '강남스타일', romanized: 'Gangnam Style', artist: '싸이', artistRomanized: 'PSY', year: 2012, genre: 'pop', lang: 'ko' },
  { id: 'kedvesem', title: 'Kedvesem', artist: 'ByeAlex', year: 2012, genre: 'pop', lang: 'hu' },
  { id: 'pompeii', title: 'Pompeii', artist: 'Bastille', year: 2013, genre: 'rock', lang: 'en' },
  { id: 'vivirMiVida', title: 'Vivir mi vida', artist: 'Marc Anthony', year: 2013, genre: 'latin', lang: 'es' },
  { id: 'papaoutai', title: 'Papaoutai', artist: 'Stromae', year: 2013, genre: 'electronic', lang: 'fr' },
  { id: 'wakeMeUp', title: 'Wake Me Up', artist: 'Avicii', year: 2013, genre: 'electronic', lang: 'en' },
  { id: 'happy', title: 'Happy', artist: 'Pharrell Williams', year: 2013, genre: 'rnbSoul', lang: 'en' },
  { id: 'letItGo', title: 'Let It Go', artist: 'Idina Menzel', year: 2013, genre: 'pop', lang: 'en' },
  { id: 'shakeItOff', title: 'Shake It Off', artist: 'Taylor Swift', year: 2014, genre: 'pop', lang: 'en' },
  { id: 'uptownFunk', title: 'Uptown Funk', artist: 'Mark Ronson feat. Bruno Mars', year: 2014, genre: 'rnbSoul', lang: 'en' },
  { id: 'humbleAndKind', title: 'Humble and Kind', artist: 'Tim McGraw', year: 2016, genre: 'country', lang: 'en' },
  { id: 'springDay', title: '봄날', romanized: 'Bomnal (Spring Day)', artist: '방탄소년단', artistRomanized: 'BTS', year: 2017, genre: 'pop', lang: 'ko' },
  { id: 'noiNayCoAnh', title: 'Nơi này có anh', artist: 'Sơn Tùng M-TP', year: 2017, genre: 'pop', lang: 'vi' },
  { id: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', year: 2017, genre: 'pop', lang: 'en' },
  { id: 'zoutelande', title: 'Zoutelande', artist: 'BLØF feat. Geike Arnaert', year: 2017, genre: 'pop', lang: 'nl' },
  { id: 'lemon', title: 'Lemon', artist: '米津玄師', artistRomanized: 'Kenshi Yonezu', year: 2018, genre: 'pop', lang: 'ja' },
  { id: 'malomiasteczkowy', title: 'Małomiasteczkowy', artist: 'Dawid Podsiadło', year: 2018, genre: 'pop', lang: 'pl' },
  { id: 'shallow', title: 'Shallow', artist: 'Lady Gaga & Bradley Cooper', year: 2018, genre: 'pop', lang: 'en' },
  { id: 'sunflower', title: 'Sunflower', artist: 'Post Malone & Swae Lee', year: 2018, genre: 'hipHop', lang: 'en' },
  { id: 'jerusalema', title: 'Jerusalema', artist: 'Master KG feat. Nomcebo', year: 2019, genre: 'electronic', lang: 'zu' },
  { id: 'blindingLights', title: 'Blinding Lights', artist: 'The Weeknd', year: 2019, genre: 'electronic', lang: 'en' },
  { id: 'levitating', title: 'Levitating', artist: 'Dua Lipa', year: 2020, genre: 'pop', lang: 'en' },
  { id: 'theGoodOnes', title: 'The Good Ones', artist: 'Gabby Barrett', year: 2020, genre: 'country', lang: 'en' },
  { id: 'heatWaves', title: 'Heat Waves', artist: 'Glass Animals', year: 2020, genre: 'rock', lang: 'en' },
  { id: 'cardigan', title: 'cardigan', artist: 'Taylor Swift', year: 2020, genre: 'folk', lang: 'en' },
  { id: 'dynamite', title: 'Dynamite', artist: 'BTS', year: 2020, genre: 'pop', lang: 'en' },
  { id: 'freedom', title: 'FREEDOM', artist: 'Jon Batiste', year: 2021, genre: 'rnbSoul', lang: 'en' },
  { id: 'coldHeart', title: 'Cold Heart (Pnau Remix)', artist: 'Elton John & Dua Lipa', year: 2021, genre: 'electronic', lang: 'en' },
  { id: 'easyOnMe', title: 'Easy on Me', artist: 'Adele', year: 2021, genre: 'pop', lang: 'en' },
  { id: 'talkAboutBruno', title: 'We Don’t Talk About Bruno', artist: 'Encanto Cast', year: 2021, genre: 'latin', lang: 'en' },
  { id: 'calmDown', title: 'Calm Down', artist: 'Rema', year: 2022, genre: 'world', lang: 'en' },
  { id: 'seeTinh', title: 'See Tình', artist: 'Hoàng Thùy Linh', year: 2022, genre: 'pop', lang: 'vi' },
  { id: 'asItWas', title: 'As It Was', artist: 'Harry Styles', year: 2022, genre: 'pop', lang: 'en' },
  { id: 'flowers', title: 'Flowers', artist: 'Miley Cyrus', year: 2023, genre: 'pop', lang: 'en' },
  { id: 'dueVite', title: 'Due vite', artist: 'Marco Mengoni', year: 2023, genre: 'pop', lang: 'it' },
  { id: 'idol', title: 'アイドル', romanized: 'Idol', artist: 'YOASOBI', year: 2023, genre: 'pop', lang: 'ja' },
  { id: 'fromTheStart', title: 'From the Start', artist: 'Laufey', year: 2023, genre: 'jazzBlues', lang: 'en' },
  { id: 'nanana', title: '(It Goes Like) Nanana', artist: 'Peggy Gou', year: 2023, genre: 'electronic', lang: 'en' },
  { id: 'loseControl', title: 'Lose Control', artist: 'Teddy Swims', year: 2023, genre: 'rnbSoul', lang: 'en' },
  { id: 'whatWasIMadeFor', title: 'What Was I Made For?', artist: 'Billie Eilish', year: 2023, genre: 'pop', lang: 'en' },
  { id: 'blingBang', title: 'Bling-Bang-Bang-Born', artist: 'Creepy Nuts', year: 2024, genre: 'hipHop', lang: 'ja' },
  { id: 'beautifulThings', title: 'Beautiful Things', artist: 'Benson Boone', year: 2024, genre: 'rock', lang: 'en' },
  { id: 'birdsOfAFeather', title: 'BIRDS OF A FEATHER', artist: 'Billie Eilish', year: 2024, genre: 'pop', lang: 'en' },
  { id: 'dieWithASmile', title: 'Die with a Smile', artist: 'Lady Gaga & Bruno Mars', year: 2024, genre: 'pop', lang: 'en' },
  { id: 'baraBadaBastu', title: 'Bara bada bastu', artist: 'KAJ', year: 2025, genre: 'pop', lang: 'sv' },
  { id: 'golden', title: 'Golden', artist: 'HUNTR/X', year: 2025, genre: 'pop', lang: 'en' },
];

export const SONGS_BY_ID: ReadonlyMap<string, Song> = new Map(SONGS.map((song) => [song.id, song]));

export function decadeOf(song: Song): number {
  return Math.floor(song.year / 10) * 10;
}

/** 曲库覆盖的年代，从早到晚 */
export const DECADES: readonly number[] = Array.from(new Set(SONGS.map(decadeOf))).sort((a, b) => a - b);

export interface SongFilters {
  /** 空数组表示不限，下同 */
  decades: readonly number[];
  genres: readonly Genre[];
  languages: readonly SongLanguage[];
}

export function filterSongs({ decades, genres, languages }: SongFilters): Song[] {
  return SONGS.filter(
    (song) =>
      (decades.length === 0 || decades.includes(decadeOf(song))) &&
      (genres.length === 0 || genres.includes(song.genre)) &&
      (languages.length === 0 || languages.includes(song.lang))
  );
}

export interface RoundDraw {
  picked: Song[];
  /** 更新后的“本轮已出现”列表 */
  played: string[];
  /** 本次抽取时旧一轮已抽完，开始了新一轮 */
  restarted: boolean;
}

/** 不重复抽取：范围内的歌曲全部出现过一次之后，才开始新一轮 */
export function drawFromRound(
  pool: readonly Song[],
  played: readonly string[],
  size: number,
  lastIds: readonly string[] = []
): RoundDraw {
  const fresh = shuffle(pool.filter((song) => !played.includes(song.id))).slice(0, size);
  if (fresh.length >= Math.min(size, pool.length)) {
    return { picked: fresh, played: [...played, ...fresh.map((song) => song.id)], restarted: false };
  }

  // 剩余不足时先用完旧一轮，再从新一轮补齐；歌曲够多时避开上一次的结果
  const others = shuffle(pool.filter((song) => !fresh.includes(song)));
  const refill = [
    ...others.filter((song) => !lastIds.includes(song.id)),
    ...others.filter((song) => lastIds.includes(song.id)),
  ].slice(0, size - fresh.length);
  const poolIds = new Set(pool.map((song) => song.id));
  return {
    picked: [...fresh, ...refill],
    played: [...played.filter((id) => !poolIds.has(id)), ...refill.map((song) => song.id)],
    restarted: true,
  };
}

/** 歌名的 lang 属性（器乐曲标题为英文） */
export function titleLang(song: Song): string {
  return song.lang === 'instrumental' ? 'en' : song.lang;
}

/** 一行文字：歌名（罗马字）– 歌手（罗马字）(年份)，用于复制和导出 */
export function songLine(song: Song): string {
  const title = song.romanized ? `${song.title} (${song.romanized})` : song.title;
  const artist = song.artistRomanized ? `${song.artist} (${song.artistRomanized})` : song.artist;
  return `${title} – ${artist} (${song.year})`;
}

/** YouTube 搜索结果页，只作为普通外链，用户点击才会打开 */
export function youtubeSearchUrl(song: Song): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.artist} ${song.title}`)}`;
}
