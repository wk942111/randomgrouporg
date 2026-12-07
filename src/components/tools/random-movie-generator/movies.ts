/**
 * 内置片单的元数据（人工整理）。
 * 片名译名与简介在 src/messages/tools/movieGenerator/<locale>.json 的 ui.titles / ui.blurbs，
 * 两处的 id 必须完全一致；增删影片时记得同步文案中的影片数量。
 */

export const GENRES = [
  'action',
  'adventure',
  'animation',
  'comedy',
  'drama',
  'family',
  'fantasy',
  'musical',
  'mystery',
  'romance',
  'sciFi',
] as const;

export type Genre = (typeof GENRES)[number];

export interface Movie {
  id: string;
  /** 国际通用英文片名（无英文名时为原名） */
  title: string;
  /** 首映年份 */
  year: number;
  genres: readonly Genre[];
  /** 片长（分钟，院线版） */
  runtime: number;
  /** 是否适合全家一起看 */
  family: boolean;
}

export const MOVIES: readonly Movie[] = [
  { id: 'cityLights', title: 'City Lights', year: 1931, genres: ['comedy', 'romance'], runtime: 87, family: true },
  { id: 'itHappenedOneNight', title: 'It Happened One Night', year: 1934, genres: ['comedy', 'romance'], runtime: 105, family: false },
  { id: 'modernTimes', title: 'Modern Times', year: 1936, genres: ['comedy'], runtime: 87, family: true },
  { id: 'snowWhite', title: 'Snow White and the Seven Dwarfs', year: 1937, genres: ['animation', 'family', 'musical'], runtime: 83, family: true },
  { id: 'robinHood', title: 'The Adventures of Robin Hood', year: 1938, genres: ['action', 'adventure'], runtime: 102, family: true },
  { id: 'bringingUpBaby', title: 'Bringing Up Baby', year: 1938, genres: ['comedy', 'romance'], runtime: 102, family: true },
  { id: 'wizardOfOz', title: 'The Wizard of Oz', year: 1939, genres: ['family', 'fantasy', 'musical'], runtime: 102, family: true },
  { id: 'pinocchio', title: 'Pinocchio', year: 1940, genres: ['animation', 'family', 'fantasy'], runtime: 88, family: true },
  { id: 'greatDictator', title: 'The Great Dictator', year: 1940, genres: ['comedy', 'drama'], runtime: 125, family: false },
  { id: 'citizenKane', title: 'Citizen Kane', year: 1941, genres: ['drama', 'mystery'], runtime: 119, family: false },
  { id: 'casablanca', title: 'Casablanca', year: 1942, genres: ['drama', 'romance'], runtime: 102, family: false },
  { id: 'bambi', title: 'Bambi', year: 1942, genres: ['animation', 'family'], runtime: 70, family: true },
  { id: 'wonderfulLife', title: "It's a Wonderful Life", year: 1946, genres: ['drama', 'fantasy'], runtime: 131, family: true },
  { id: 'miracle34', title: 'Miracle on 34th Street', year: 1947, genres: ['comedy', 'drama', 'family'], runtime: 96, family: true },
  { id: 'bicycleThieves', title: 'Bicycle Thieves', year: 1948, genres: ['drama'], runtime: 89, family: false },
  { id: 'cinderella', title: 'Cinderella', year: 1950, genres: ['animation', 'family', 'musical'], runtime: 74, family: true },
  { id: 'singinInTheRain', title: "Singin' in the Rain", year: 1952, genres: ['comedy', 'musical', 'romance'], runtime: 103, family: true },
  { id: 'romanHoliday', title: 'Roman Holiday', year: 1953, genres: ['comedy', 'romance'], runtime: 118, family: true },
  { id: 'tokyoStory', title: 'Tokyo Story', year: 1953, genres: ['drama'], runtime: 136, family: false },
  { id: 'rearWindow', title: 'Rear Window', year: 1954, genres: ['mystery'], runtime: 112, family: false },
  { id: 'sevenSamurai', title: 'Seven Samurai', year: 1954, genres: ['action', 'adventure', 'drama'], runtime: 207, family: false },
  { id: 'godzilla', title: 'Godzilla', year: 1954, genres: ['sciFi'], runtime: 96, family: false },
  { id: 'leagues20000', title: '20,000 Leagues Under the Sea', year: 1954, genres: ['adventure', 'sciFi'], runtime: 127, family: true },
  { id: 'ladyAndTramp', title: 'Lady and the Tramp', year: 1955, genres: ['animation', 'family', 'romance'], runtime: 76, family: true },
  { id: 'angryMen', title: '12 Angry Men', year: 1957, genres: ['drama'], runtime: 96, family: false },
  { id: 'northByNorthwest', title: 'North by Northwest', year: 1959, genres: ['adventure', 'mystery'], runtime: 136, family: false },
  { id: 'someLikeItHot', title: 'Some Like It Hot', year: 1959, genres: ['comedy', 'romance'], runtime: 121, family: false },
  { id: 'blows400', title: 'The 400 Blows', year: 1959, genres: ['drama'], runtime: 99, family: false },
  { id: 'dalmatians', title: 'One Hundred and One Dalmatians', year: 1961, genres: ['animation', 'adventure', 'family'], runtime: 79, family: true },
  { id: 'westSideStory', title: 'West Side Story', year: 1961, genres: ['drama', 'musical', 'romance'], runtime: 152, family: false },
  { id: 'breakfastTiffany', title: "Breakfast at Tiffany's", year: 1961, genres: ['comedy', 'romance'], runtime: 114, family: false },
  { id: 'mockingbird', title: 'To Kill a Mockingbird', year: 1962, genres: ['drama'], runtime: 129, family: false },
  { id: 'charade', title: 'Charade', year: 1963, genres: ['comedy', 'mystery', 'romance'], runtime: 113, family: false },
  { id: 'greatEscape', title: 'The Great Escape', year: 1963, genres: ['action', 'adventure', 'drama'], runtime: 172, family: false },
  { id: 'umbrellas', title: 'The Umbrellas of Cherbourg', year: 1964, genres: ['drama', 'musical', 'romance'], runtime: 91, family: false },
  { id: 'maryPoppins', title: 'Mary Poppins', year: 1964, genres: ['family', 'fantasy', 'musical'], runtime: 139, family: true },
  { id: 'soundOfMusic', title: 'The Sound of Music', year: 1965, genres: ['family', 'musical', 'romance'], runtime: 174, family: true },
  { id: 'jungleBook', title: 'The Jungle Book', year: 1967, genres: ['animation', 'family', 'musical'], runtime: 78, family: true },
  { id: 'planetOfApes', title: 'Planet of the Apes', year: 1968, genres: ['adventure', 'sciFi'], runtime: 112, family: false },
  { id: 'aristocats', title: 'The Aristocats', year: 1970, genres: ['animation', 'family', 'musical'], runtime: 79, family: true },
  { id: 'willyWonka', title: 'Willy Wonka & the Chocolate Factory', year: 1971, genres: ['family', 'fantasy', 'musical'], runtime: 100, family: true },
  { id: 'sting', title: 'The Sting', year: 1973, genres: ['comedy', 'drama'], runtime: 129, family: false },
  { id: 'rocky', title: 'Rocky', year: 1976, genres: ['drama'], runtime: 119, family: false },
  { id: 'starWars', title: 'Star Wars: Episode IV – A New Hope', year: 1977, genres: ['adventure', 'sciFi'], runtime: 121, family: true },
  { id: 'superman', title: 'Superman', year: 1978, genres: ['action', 'adventure', 'sciFi'], runtime: 143, family: true },
  { id: 'cagliostro', title: 'The Castle of Cagliostro', year: 1979, genres: ['adventure', 'animation', 'comedy'], runtime: 100, family: false },
  { id: 'empireStrikesBack', title: 'Star Wars: Episode V – The Empire Strikes Back', year: 1980, genres: ['adventure', 'sciFi'], runtime: 124, family: true },
  { id: 'raiders', title: 'Raiders of the Lost Ark', year: 1981, genres: ['action', 'adventure'], runtime: 115, family: false },
  { id: 'et', title: 'E.T. the Extra-Terrestrial', year: 1982, genres: ['family', 'sciFi'], runtime: 114, family: true },
  { id: 'nausicaa', title: 'Nausicaä of the Valley of the Wind', year: 1984, genres: ['adventure', 'animation', 'sciFi'], runtime: 117, family: false },
  { id: 'ghostbusters', title: 'Ghostbusters', year: 1984, genres: ['comedy', 'fantasy'], runtime: 105, family: false },
  { id: 'karateKid', title: 'The Karate Kid', year: 1984, genres: ['drama'], runtime: 126, family: true },
  { id: 'backToTheFuture', title: 'Back to the Future', year: 1985, genres: ['adventure', 'comedy', 'sciFi'], runtime: 116, family: true },
  { id: 'goonies', title: 'The Goonies', year: 1985, genres: ['adventure', 'comedy'], runtime: 114, family: true },
  { id: 'laputa', title: 'Castle in the Sky', year: 1986, genres: ['adventure', 'animation', 'fantasy'], runtime: 124, family: true },
  { id: 'topGun', title: 'Top Gun', year: 1986, genres: ['action', 'drama', 'romance'], runtime: 109, family: false },
  { id: 'princessBride', title: 'The Princess Bride', year: 1987, genres: ['adventure', 'comedy', 'fantasy'], runtime: 98, family: true },
  { id: 'babette', title: "Babette's Feast", year: 1987, genres: ['drama'], runtime: 102, family: false },
  { id: 'totoro', title: 'My Neighbor Totoro', year: 1988, genres: ['animation', 'family', 'fantasy'], runtime: 86, family: true },
  { id: 'rogerRabbit', title: 'Who Framed Roger Rabbit', year: 1988, genres: ['animation', 'comedy', 'mystery'], runtime: 104, family: false },
  { id: 'kiki', title: "Kiki's Delivery Service", year: 1989, genres: ['animation', 'family', 'fantasy'], runtime: 102, family: true },
  { id: 'littleMermaid', title: 'The Little Mermaid', year: 1989, genres: ['animation', 'family', 'musical'], runtime: 83, family: true },
  { id: 'deadPoets', title: 'Dead Poets Society', year: 1989, genres: ['drama'], runtime: 128, family: false },
  { id: 'lastCrusade', title: 'Indiana Jones and the Last Crusade', year: 1989, genres: ['action', 'adventure'], runtime: 127, family: false },
  { id: 'homeAlone', title: 'Home Alone', year: 1990, genres: ['comedy', 'family'], runtime: 103, family: true },
  { id: 'beautyAndBeast', title: 'Beauty and the Beast', year: 1991, genres: ['animation', 'musical', 'romance'], runtime: 84, family: true },
  { id: 'aladdin', title: 'Aladdin', year: 1992, genres: ['animation', 'family', 'musical'], runtime: 90, family: true },
  { id: 'jurassicPark', title: 'Jurassic Park', year: 1993, genres: ['adventure', 'sciFi'], runtime: 127, family: false },
  { id: 'groundhogDay', title: 'Groundhog Day', year: 1993, genres: ['comedy', 'fantasy', 'romance'], runtime: 101, family: false },
  { id: 'greenPapaya', title: 'The Scent of Green Papaya', year: 1993, genres: ['drama', 'romance'], runtime: 104, family: false },
  { id: 'nightmareChristmas', title: 'The Nightmare Before Christmas', year: 1993, genres: ['animation', 'fantasy', 'musical'], runtime: 76, family: true },
  { id: 'lionKing', title: 'The Lion King', year: 1994, genres: ['animation', 'family', 'musical'], runtime: 88, family: true },
  { id: 'forrestGump', title: 'Forrest Gump', year: 1994, genres: ['drama', 'romance'], runtime: 142, family: false },
  { id: 'eatDrink', title: 'Eat Drink Man Woman', year: 1994, genres: ['comedy', 'drama'], runtime: 123, family: false },
  { id: 'postino', title: 'Il Postino: The Postman', year: 1994, genres: ['comedy', 'drama', 'romance'], runtime: 108, family: false },
  { id: 'babe', title: 'Babe', year: 1995, genres: ['comedy', 'family'], runtime: 92, family: true },
  { id: 'toyStory', title: 'Toy Story', year: 1995, genres: ['animation', 'comedy', 'family'], runtime: 81, family: true },
  { id: 'whisperHeart', title: 'Whisper of the Heart', year: 1995, genres: ['animation', 'drama', 'romance'], runtime: 111, family: true },
  { id: 'apollo13', title: 'Apollo 13', year: 1995, genres: ['adventure', 'drama'], runtime: 140, family: false },
  { id: 'ddlj', title: 'Dilwale Dulhania Le Jayenge', year: 1995, genres: ['comedy', 'drama', 'romance'], runtime: 189, family: false },
  { id: 'matilda', title: 'Matilda', year: 1996, genres: ['comedy', 'family', 'fantasy'], runtime: 98, family: true },
  { id: 'mononoke', title: 'Princess Mononoke', year: 1997, genres: ['action', 'animation', 'fantasy'], runtime: 133, family: false },
  { id: 'childrenOfHeaven', title: 'Children of Heaven', year: 1997, genres: ['drama', 'family'], runtime: 88, family: true },
  { id: 'lifeIsBeautiful', title: 'Life Is Beautiful', year: 1997, genres: ['comedy', 'drama', 'romance'], runtime: 116, family: false },
  { id: 'menInBlack', title: 'Men in Black', year: 1997, genres: ['action', 'comedy', 'sciFi'], runtime: 98, family: false },
  { id: 'titanic', title: 'Titanic', year: 1997, genres: ['drama', 'romance'], runtime: 195, family: false },
  { id: 'mulan', title: 'Mulan', year: 1998, genres: ['adventure', 'animation', 'family'], runtime: 88, family: true },
  { id: 'trumanShow', title: 'The Truman Show', year: 1998, genres: ['comedy', 'drama', 'sciFi'], runtime: 103, family: false },
  { id: 'ironGiant', title: 'The Iron Giant', year: 1999, genres: ['animation', 'family', 'sciFi'], runtime: 87, family: true },
  { id: 'crouchingTiger', title: 'Crouching Tiger, Hidden Dragon', year: 2000, genres: ['action', 'adventure', 'romance'], runtime: 120, family: false },
  { id: 'chickenRun', title: 'Chicken Run', year: 2000, genres: ['animation', 'comedy', 'family'], runtime: 84, family: true },
  { id: 'amelie', title: 'Amélie', year: 2001, genres: ['comedy', 'romance'], runtime: 123, family: false },
  { id: 'spiritedAway', title: 'Spirited Away', year: 2001, genres: ['adventure', 'animation', 'fantasy'], runtime: 124, family: true },
  { id: 'shrek', title: 'Shrek', year: 2001, genres: ['animation', 'comedy', 'family'], runtime: 90, family: true },
  { id: 'monstersInc', title: 'Monsters, Inc.', year: 2001, genres: ['animation', 'comedy', 'family'], runtime: 92, family: true },
  { id: 'harryPotter', title: "Harry Potter and the Philosopher's Stone", year: 2001, genres: ['adventure', 'family', 'fantasy'], runtime: 152, family: true },
  { id: 'fellowship', title: 'The Lord of the Rings: The Fellowship of the Ring', year: 2001, genres: ['adventure', 'fantasy'], runtime: 178, family: false },
  { id: 'whaleRider', title: 'Whale Rider', year: 2002, genres: ['drama'], runtime: 101, family: false },
  { id: 'catchMe', title: 'Catch Me If You Can', year: 2002, genres: ['comedy', 'drama'], runtime: 141, family: false },
  { id: 'findingNemo', title: 'Finding Nemo', year: 2003, genres: ['adventure', 'animation', 'family'], runtime: 100, family: true },
  { id: 'blackPearl', title: 'Pirates of the Caribbean: The Curse of the Black Pearl', year: 2003, genres: ['action', 'adventure', 'fantasy'], runtime: 143, family: false },
  { id: 'schoolOfRock', title: 'School of Rock', year: 2003, genres: ['comedy', 'musical'], runtime: 109, family: false },
  { id: 'incredibles', title: 'The Incredibles', year: 2004, genres: ['action', 'animation', 'family'], runtime: 115, family: true },
  { id: 'howl', title: "Howl's Moving Castle", year: 2004, genres: ['animation', 'fantasy', 'romance'], runtime: 119, family: true },
  { id: 'chorus', title: 'The Chorus', year: 2004, genres: ['drama'], runtime: 96, family: false },
  { id: 'wereRabbit', title: 'Wallace & Gromit: The Curse of the Were-Rabbit', year: 2005, genres: ['animation', 'comedy', 'family'], runtime: 85, family: true },
  { id: 'pridePrejudice', title: 'Pride & Prejudice', year: 2005, genres: ['drama', 'romance'], runtime: 127, family: false },
  { id: 'leaptThroughTime', title: 'The Girl Who Leapt Through Time', year: 2006, genres: ['animation', 'romance', 'sciFi'], runtime: 98, family: false },
  { id: 'ratatouille', title: 'Ratatouille', year: 2007, genres: ['animation', 'comedy', 'family'], runtime: 111, family: true },
  { id: 'wallE', title: 'WALL-E', year: 2008, genres: ['animation', 'family', 'sciFi'], runtime: 98, family: true },
  { id: 'darkKnight', title: 'The Dark Knight', year: 2008, genres: ['action', 'drama'], runtime: 152, family: false },
  { id: 'departures', title: 'Departures', year: 2008, genres: ['drama'], runtime: 130, family: false },
  { id: 'up', title: 'Up', year: 2009, genres: ['adventure', 'animation', 'family'], runtime: 96, family: true },
  { id: 'threeIdiots', title: '3 Idiots', year: 2009, genres: ['comedy', 'drama'], runtime: 171, family: false },
  { id: 'inception', title: 'Inception', year: 2010, genres: ['action', 'sciFi'], runtime: 148, family: false },
  { id: 'trainDragon', title: 'How to Train Your Dragon', year: 2010, genres: ['adventure', 'animation', 'family'], runtime: 98, family: true },
  { id: 'hugo', title: 'Hugo', year: 2011, genres: ['adventure', 'drama', 'family'], runtime: 126, family: true },
  { id: 'theArtist', title: 'The Artist', year: 2011, genres: ['comedy', 'drama', 'romance'], runtime: 100, family: false },
  { id: 'wadjda', title: 'Wadjda', year: 2012, genres: ['drama'], runtime: 98, family: true },
  { id: 'lifeOfPi', title: 'Life of Pi', year: 2012, genres: ['adventure', 'drama'], runtime: 127, family: false },
  { id: 'ernestCelestine', title: 'Ernest & Celestine', year: 2012, genres: ['animation', 'comedy', 'family'], runtime: 80, family: true },
  { id: 'frozen', title: 'Frozen', year: 2013, genres: ['animation', 'family', 'musical'], runtime: 102, family: true },
  { id: 'paddington', title: 'Paddington', year: 2014, genres: ['adventure', 'comedy', 'family'], runtime: 95, family: true },
  { id: 'interstellar', title: 'Interstellar', year: 2014, genres: ['adventure', 'drama', 'sciFi'], runtime: 169, family: false },
  { id: 'songOfTheSea', title: 'Song of the Sea', year: 2014, genres: ['animation', 'family', 'fantasy'], runtime: 94, family: true },
  { id: 'missGranny', title: 'Miss Granny', year: 2014, genres: ['comedy', 'drama', 'fantasy'], runtime: 124, family: false },
  { id: 'insideOut', title: 'Inside Out', year: 2015, genres: ['animation', 'comedy', 'family'], runtime: 95, family: true },
  { id: 'zootopia', title: 'Zootopia', year: 2016, genres: ['animation', 'comedy', 'mystery'], runtime: 108, family: true },
  { id: 'yourName', title: 'Your Name', year: 2016, genres: ['animation', 'fantasy', 'romance'], runtime: 107, family: false },
  { id: 'laLaLand', title: 'La La Land', year: 2016, genres: ['drama', 'musical', 'romance'], runtime: 128, family: false },
  { id: 'hiddenFigures', title: 'Hidden Figures', year: 2016, genres: ['drama'], runtime: 127, family: true },
  { id: 'dangal', title: 'Dangal', year: 2016, genres: ['action', 'drama'], runtime: 161, family: false },
  { id: 'coco', title: 'Coco', year: 2017, genres: ['animation', 'family', 'musical'], runtime: 105, family: true },
  { id: 'spiderVerse', title: 'Spider-Man: Into the Spider-Verse', year: 2018, genres: ['action', 'animation', 'sciFi'], runtime: 117, family: true },
  { id: 'knivesOut', title: 'Knives Out', year: 2019, genres: ['comedy', 'mystery'], runtime: 130, family: false },
  { id: 'littleWomen', title: 'Little Women', year: 2019, genres: ['drama', 'romance'], runtime: 135, family: true },
  { id: 'klaus', title: 'Klaus', year: 2019, genres: ['animation', 'comedy', 'family'], runtime: 97, family: true },
  { id: 'wolfwalkers', title: 'Wolfwalkers', year: 2020, genres: ['adventure', 'animation', 'fantasy'], runtime: 103, family: true },
  { id: 'soul', title: 'Soul', year: 2020, genres: ['animation', 'comedy', 'fantasy'], runtime: 100, family: true },
  { id: 'encanto', title: 'Encanto', year: 2021, genres: ['animation', 'family', 'musical'], runtime: 102, family: true },
  { id: 'dune', title: 'Dune', year: 2021, genres: ['adventure', 'drama', 'sciFi'], runtime: 155, family: false },
  { id: 'pussInBoots', title: 'Puss in Boots: The Last Wish', year: 2022, genres: ['adventure', 'animation', 'comedy'], runtime: 102, family: true },
  { id: 'suzume', title: 'Suzume', year: 2022, genres: ['adventure', 'animation', 'fantasy'], runtime: 122, family: false },
  { id: 'boyHeron', title: 'The Boy and the Heron', year: 2023, genres: ['adventure', 'animation', 'fantasy'], runtime: 124, family: false },
  { id: 'perfectDays', title: 'Perfect Days', year: 2023, genres: ['drama'], runtime: 124, family: false },
  { id: 'robotDreams', title: 'Robot Dreams', year: 2023, genres: ['animation', 'comedy', 'drama'], runtime: 102, family: true },
  { id: 'barbie', title: 'Barbie', year: 2023, genres: ['comedy', 'fantasy'], runtime: 114, family: false },
  { id: 'wonka', title: 'Wonka', year: 2023, genres: ['family', 'fantasy', 'musical'], runtime: 116, family: true },
  { id: 'wildRobot', title: 'The Wild Robot', year: 2024, genres: ['animation', 'family', 'sciFi'], runtime: 102, family: true },
  { id: 'flow', title: 'Flow', year: 2024, genres: ['adventure', 'animation', 'fantasy'], runtime: 85, family: true },
];

export const MOVIES_BY_ID: ReadonlyMap<string, Movie> = new Map(
  MOVIES.map((movie) => [movie.id, movie])
);

/** 1994 → 1990 */
export function decadeOf(movie: Movie): number {
  return Math.floor(movie.year / 10) * 10;
}

/** 片单中出现的年代，从早到晚 */
export const DECADES: readonly number[] = Array.from(new Set(MOVIES.map(decadeOf))).sort(
  (a, b) => a - b
);

export interface MovieFilters {
  /** 空数组表示不限 */
  genres: readonly Genre[];
  /** 空数组表示不限 */
  decades: readonly number[];
  /** null 表示不限 */
  maxRuntime: number | null;
  familyOnly: boolean;
}

/** 类型之间、年代之间是“或”，不同条件之间是“且” */
export function filterMovies(filters: MovieFilters): Movie[] {
  return MOVIES.filter(
    (movie) =>
      (filters.genres.length === 0 || movie.genres.some((genre) => filters.genres.includes(genre))) &&
      (filters.decades.length === 0 || filters.decades.includes(decadeOf(movie))) &&
      (filters.maxRuntime === null || movie.runtime <= filters.maxRuntime) &&
      (!filters.familyOnly || movie.family)
  );
}

/** ui.titles / ui.blurbs 的结构：影片 id → 文本 */
export type MovieTexts = Record<string, string>;
