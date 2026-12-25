/**
 * 工具注册表：所有工具页的唯一数据源。
 * 路由注册、sitemap、工具目录页、相关工具推荐、页脚链接都从这里生成。
 *
 * 新增工具的步骤（详见 docs/新增工具开发规范.md）：
 * 1. 在 TOOLS 中添加一项，并在 ToolIcon 中准备图标
 * 2. 新建 src/app/[locale]/<slug>/page.tsx 与 src/components/tools/<slug>/ 组件
 * 3. 新建 src/messages/tools/<id>/<locale>.json（17 种语言），内容合并到 tools.<id>
 * 4. 运行 python3 scripts/sync-tool-names.py，把工具名和分类名同步到
 *    src/messages/<locale>.json 的 common.toolNames / toolCategories / toolCategoriesNav
 * 5. 新增分类时，同时在 src/messages/tools/*.json 的 toolsIndex.categories 与
 *    toolsIndex.categoriesNav（顶部导航短名称）中补充
 */

export type ToolCategory = 'grouping' | 'random' | 'classroom' | 'games';

export type ToolIconName =
  | 'group'
  | 'pair'
  | 'team'
  | 'number'
  | 'letter'
  | 'globe'
  | 'paw'
  | 'cube'
  | 'timer'
  | 'seat'
  | 'ball'
  | 'wheel'
  | 'coin'
  | 'dice'
  | 'palette'
  | 'bracket'
  | 'pick'
  | 'split'
  | 'chat'
  | 'gift'
  | 'spin'
  | 'cards'
  | 'mask'
  | 'pencil'
  | 'idCard'
  | 'film'
  | 'character'
  | 'calendar'
  | 'shuffle'
  | 'word'
  | 'smile'
  | 'bulb'
  | 'map'
  | 'brush'
  | 'numberWheel'
  | 'button'
  | 'd20'
  | 'flag'
  | 'question'
  | 'food'
  | 'sparkle'
  | 'at'
  | 'music'
  | 'mic'
  | 'quote'
  | 'text'
  | 'key'
  | 'cake'
  | 'star'
  | 'heart'
  | 'checks'
  | 'book'
  | 'tarot'
  | 'moon'
  | 'laugh'
  | 'scale'
  | 'tag'
  | 'crest'
  | 'bolt'
  | 'trophy'
  | 'dareWheel'
  | 'hearts'
  | 'tiles'
  | 'lock'
  | 'ticket'
  | 'eightBall'
  | 'grid'
  | 'hand'
  | 'spark'
  | 'feather'
  | 'crown'
  | 'sliders'
  | 'play'
  | 'building'
  | 'emoji'
  | 'tournament'
  | 'broom'
  | 'podium'
  | 'puzzle'
  | 'paragraph'
  | 'scissors'
  | 'arrows'
  | 'users'
  | 'swatches'
  | 'clock'
  | 'briefcase'
  | 'planet'
  | 'giftSwap'
  | 'listOrder'
  | 'hashId'
  | 'network'
  | 'chip'
  | 'compass'
  | 'donut'
  | 'dumbbell'
  | 'calculator'
  | 'bookOpen'
  | 'bingoGrid'
  | 'chessKnight'
  | 'swissBracket'
  | 'raffleTicket'
  | 'taskClipboard'
  | 'passphraseKey'
  | 'decimalChart'
  | 'hexCode'
  | 'musicChord'
  | 'atomElement'
  | 'multiplyGrid'
  | 'dndShield'
  | 'mafiaMask'
  | 'soccerBall'
  | 'doubleBracket'
  | 'shiftCalendar'
  | 'lineupOrder'
  | 'pinKeypad'
  | 'gradientBlend'
  | 'jsonBraces'
  | 'phoneDial'
  | 'fractionSlash'
  | 'romanColumns'
  | 'hockeyPuck'
  | 'pokerSpade'
  | 'chessRook'
  | 'heartShip'
  | 'gamepad'
  | 'castleTower'
  | 'musicBand'
  | 'shopBag'
  | 'dogFace'
  | 'basketball'
  | 'poemScroll'
  | 'hyperCurve'
  | 'crossedSwords'
  | 'smartphone'
  | 'barChart'
  | 'mealPlan'
  | 'twisterSpin'
  | 'whisperBubble'
  | 'footballHelmet'
  | 'draftPodium'
  | 'animeStar'
  | 'morseSignal'
  | 'vennChart'
  | 'scrambleTiles'
  | 'commentPick'
  | 'worldFlag'
  | 'blackjackCards'
  | 'workFork'
  | 'carVin'
  | 'fortuneCookie'
  | 'ocSpark'
  | 'dinosaur'
  | 'melodyWave'
  | 'yearClock'
  | 'flowerBloom'
  | 'dnaSpecies'
  | 'bookTitle'
  | 'mazeGrid'
  | 'zipPost'
  | 'headcanonSpark'
  | 'dialogueBubble'
  | 'phoneticWord'
  | 'bombFuse'
  | 'themeLayers'
  | 'pictureFrame'
  | 'dndScroll'
  | 'fruitCitrus'
  | 'initiativeShield'
  | 'poetryQuill'
  | 'zodiacDial'
  | 'punMask'
  | 'spellingList'
  | 'dndSheet'
  | 'draftBoard'
  | 'languageGlobe'
  | 'powerballSphere'
  | 'quizBuzzer'
  | 'musicVinyl'
  | 'plotArc'
  | 'geoShapes'
  | 'npcHood'
  | 'statScroll'
  | 'quillLore'
  | 'gameBadge'
  | 'gradCap'
  | 'birdWing'
  | 'fishFin'
  | 'hairWave'
  | 'heraldicShield'
  | 'lyricNote'
  | 'squaresGrid'
  | 'heroCape'
  | 'browserGlobe'
  | 'diceController'
  | 'lotteryPingPong'
  | 'otpHeart'
  | 'albumSleeve'
  | 'metronomeBeat'
  | 'apiKeyToken'
  | 'aestheticSpark'
  | 'decisionSignpost'
  | 'chordStaff'
  | 'scattergoriesCard'
  | 'personaCard'
  | 'treasureChest'
  | 'sudokuGrid'
  | 'dungeonMap'
  | 'restaurantPlate'
  | 'spinnerArrow'
  | 'mapPinQuiz'
  | 'globeQuiz'
  | 'hangmanGallows'
  | 'orbitQuiz'
  | 'sportsMedal'
  | 'animalOwl'
  | 'heightRuler'
  | 'truthLieCards'
  | 'phonicsCards'
  | 'musicQuiz'
  | 'worldCup'
  | 'scroll'
  | 'car'
  | 'africaMap'
  | 'colorWheel'
  | 'linkNodes'
  | 'flower'
  | 'flashcard'
  | 'mailPin'
  | 'europeMap'
  | 'storyScroll'
  | 'ladder'
  | 'pianoScale'
  | 'scienceFlask'
  | 'fantasyMap'
  | 'boosterPack'
  | 'mysteryBulb'
  | 'chefQuiz'
  | 'usCapitol'
  | 'musicNote'
  | 'dogQuiz'
  | 'playoffBracket'
  | 'soccerJersey'
  | 'letterTile'
  | 'usHistory'
  | 'dna'
  | 'flask'
  | 'triangleRuler'
  | 'footballSchedule'
  | 'runeScript'
  | 'expectedValue'
  | 'noiseMeter'
  | 'greekColumn'
  | 'outfitHanger'
  | 'wildMagic'
  | 'magicWand';

export interface ToolConfig {
  /** 文案命名空间 key，对应 tools.<id> 与 common.toolNames.<id> */
  id: string;
  /** URL 路径（不含语言前缀和斜杠），首页工具为空字符串 */
  slug: string;
  category: ToolCategory;
  icon: ToolIconName;
  /** 相关工具 id，用于页面底部互链 */
  related: string[];
  /** 内容面向儿童：广告按儿童内容处理，不投放个性化广告 */
  childDirected?: boolean;
}

/** 首页的随机分组工具，只用于目录页和相关推荐，不生成新路由 */
export const HOME_TOOL: ToolConfig = {
  id: 'groupGenerator',
  slug: '',
  category: 'grouping',
  icon: 'group',
  related: [
    'teamGenerator',
    'pairGenerator',
    'namePicker',
    'seatingChart',
    'secretSanta',
    'classroomTimer',
    'numberGenerator',
  ],
};

/** 独立工具页（不含首页） */
export const TOOLS: ToolConfig[] = [
  {
    id: 'pairGenerator',
    slug: 'random-pair-generator',
    category: 'grouping',
    icon: 'pair',
    related: ['groupGenerator', 'teamGenerator', 'seatingChart'],
  },
  {
    id: 'teamGenerator',
    slug: 'random-team-generator',
    category: 'grouping',
    icon: 'team',
    related: ['teamNameGenerator', 'groupGenerator', 'pairGenerator', 'bracketGenerator'],
  },
  {
    id: 'bracketGenerator',
    slug: 'bracket-generator',
    category: 'grouping',
    icon: 'bracket',
    related: ['roundRobinGenerator', 'teamNameGenerator', 'teamGenerator', 'pairGenerator', 'nflTeamGenerator'],
  },
  {
    id: 'secretSanta',
    slug: 'secret-santa-generator',
    category: 'grouping',
    icon: 'gift',
    related: ['namePicker', 'pairGenerator', 'groupGenerator'],
  },
  {
    id: 'numberGenerator',
    slug: 'random-number-generator',
    category: 'random',
    icon: 'number',
    related: [
      'lotteryNumberGenerator',
      'stringGenerator',
      'numberWheel',
      'letterGenerator',
      'dateGenerator',
    ],
  },
  {
    id: 'letterGenerator',
    slug: 'random-letter-generator',
    category: 'random',
    icon: 'letter',
    related: [
      'fiveLetterWord',
      'stringGenerator',
      'wordGenerator',
      'numberGenerator',
      'objectGenerator',
    ],
  },
  {
    id: 'countryGenerator',
    slug: 'random-country-generator',
    category: 'random',
    icon: 'globe',
    related: ['cityGenerator', 'stateGenerator', 'animalGenerator', 'objectGenerator', 'letterGenerator'],
  },
  {
    id: 'stateGenerator',
    slug: 'random-state-generator',
    category: 'random',
    icon: 'map',
    related: ['cityGenerator', 'countryGenerator', 'nflTeamGenerator', 'triviaGenerator'],
  },
  {
    id: 'cityGenerator',
    slug: 'random-city-generator',
    category: 'random',
    icon: 'building',
    related: ['countryGenerator', 'stateGenerator', 'dateGenerator', 'triviaGenerator'],
  },
  {
    id: 'wordGenerator',
    slug: 'random-word-generator',
    category: 'random',
    icon: 'word',
    related: [
      'nounGenerator',
      'adjectiveGenerator',
      'verbGenerator',
      'fiveLetterWord',
      'sentenceGenerator',
    ],
  },
  {
    id: 'nounGenerator',
    slug: 'random-noun-generator',
    category: 'random',
    icon: 'tag',
    related: ['adjectiveGenerator', 'verbGenerator', 'wordGenerator', 'fiveLetterWord'],
  },
  {
    id: 'adjectiveGenerator',
    slug: 'random-adjective-generator',
    category: 'random',
    icon: 'sliders',
    related: ['nounGenerator', 'verbGenerator', 'wordGenerator', 'writingPromptGenerator'],
  },
  {
    id: 'verbGenerator',
    slug: 'random-verb-generator',
    category: 'random',
    icon: 'play',
    related: ['nounGenerator', 'adjectiveGenerator', 'wordGenerator', 'sentenceGenerator'],
  },
  {
    id: 'fiveLetterWord',
    slug: '5-letter-word-generator',
    category: 'random',
    icon: 'tiles',
    related: ['wordGenerator', 'nounGenerator', 'letterGenerator', 'stringGenerator'],
  },
  {
    id: 'factGenerator',
    slug: 'random-fact-generator',
    category: 'random',
    icon: 'sparkle',
    related: ['triviaGenerator', 'quoteGenerator', 'questionGenerator', 'animalGenerator'],
  },
  {
    id: 'quoteGenerator',
    slug: 'random-quote-generator',
    category: 'random',
    icon: 'quote',
    related: [
      'bibleVerse',
      'factGenerator',
      'topicGenerator',
      'sentenceGenerator',
      'wordGenerator',
    ],
  },
  {
    id: 'bibleVerse',
    slug: 'random-bible-verse-generator',
    category: 'random',
    icon: 'book',
    related: ['quoteGenerator', 'topicGenerator', 'questionGenerator', 'factGenerator'],
  },
  {
    id: 'animalGenerator',
    slug: 'random-animal-generator',
    category: 'random',
    icon: 'paw',
    related: ['objectGenerator', 'characterGenerator', 'countryGenerator', 'letterGenerator'],
  },
  {
    id: 'objectGenerator',
    slug: 'random-object-generator',
    category: 'random',
    icon: 'cube',
    related: [
      'wordGenerator',
      'animalGenerator',
      'pictionaryWords',
      'letterGenerator',
      'countryGenerator',
    ],
  },
  {
    id: 'foodGenerator',
    slug: 'random-food-generator',
    category: 'random',
    icon: 'food',
    related: ['spinWheel', 'objectGenerator', 'animalGenerator', 'countryGenerator'],
  },
  {
    id: 'colorGenerator',
    slug: 'random-color-generator',
    category: 'random',
    icon: 'palette',
    related: ['colorPaletteGenerator', 'drawingGenerator', 'letterGenerator', 'numberGenerator'],
  },
  {
    id: 'colorPaletteGenerator',
    slug: 'random-color-palette-generator',
    category: 'random',
    icon: 'swatches',
    related: ['colorGenerator', 'drawingGenerator', 'objectGenerator', 'emojiGenerator'],
  },
  {
    id: 'drawingGenerator',
    slug: 'random-drawing-generator',
    category: 'random',
    icon: 'brush',
    related: ['pictionaryWords', 'characterGenerator', 'animalGenerator', 'colorGenerator'],
  },
  {
    id: 'nameGenerator',
    slug: 'random-name-generator',
    category: 'random',
    icon: 'idCard',
    related: [
      'lastNameGenerator',
      'fantasyNameGenerator',
      'usernameGenerator',
      'characterGenerator',
      'namePicker',
    ],
  },
  {
    id: 'lastNameGenerator',
    slug: 'random-last-name-generator',
    category: 'random',
    icon: 'crest',
    related: ['nameGenerator', 'fantasyNameGenerator', 'characterGenerator', 'usernameGenerator'],
  },
  {
    id: 'fantasyNameGenerator',
    slug: 'fantasy-name-generator',
    category: 'random',
    icon: 'crown',
    related: ['characterGenerator', 'powerGenerator', 'dndDiceRoller', 'nameGenerator', 'writingPromptGenerator'],
  },
  {
    id: 'usernameGenerator',
    slug: 'random-username-generator',
    category: 'random',
    icon: 'at',
    related: ['nameGenerator', 'stringGenerator', 'teamNameGenerator', 'characterGenerator'],
  },
  {
    id: 'celebrityGenerator',
    slug: 'random-celebrity-generator',
    category: 'random',
    icon: 'star',
    related: ['charadesGenerator', 'movieGenerator', 'songGenerator', 'birthdayGenerator'],
  },
  {
    id: 'movieGenerator',
    slug: 'random-movie-generator',
    category: 'random',
    icon: 'film',
    related: ['songGenerator', 'characterGenerator', 'spinWheel', 'charadesGenerator'],
  },
  {
    id: 'songGenerator',
    slug: 'random-song-generator',
    category: 'random',
    icon: 'music',
    related: ['movieGenerator', 'celebrityGenerator', 'charadesGenerator', 'spinWheel'],
  },
  {
    id: 'characterGenerator',
    slug: 'random-character-generator',
    category: 'random',
    icon: 'character',
    related: [
      'powerGenerator',
      'dndDiceRoller',
      'drawingGenerator',
      'nameGenerator',
      'animalGenerator',
    ],
  },
  {
    id: 'powerGenerator',
    slug: 'random-power-generator',
    category: 'random',
    icon: 'bolt',
    related: ['characterGenerator', 'planetGenerator', 'fantasyNameGenerator', 'dndDiceRoller'],
  },
  {
    id: 'jobGenerator',
    slug: 'random-job-generator',
    category: 'random',
    icon: 'briefcase',
    related: ['characterGenerator', 'charadesGenerator', 'nameGenerator', 'writingPromptGenerator'],
  },
  {
    id: 'planetGenerator',
    slug: 'random-planet-generator',
    category: 'random',
    icon: 'planet',
    related: ['fantasyNameGenerator', 'characterGenerator', 'writingPromptGenerator', 'powerGenerator'],
  },
  {
    id: 'dateGenerator',
    slug: 'random-date-generator',
    category: 'random',
    icon: 'calendar',
    related: ['timeGenerator', 'birthdayGenerator', 'numberGenerator', 'nameGenerator'],
  },
  {
    id: 'timeGenerator',
    slug: 'random-time-generator',
    category: 'random',
    icon: 'clock',
    related: ['dateGenerator', 'classroomTimer', 'birthdayGenerator', 'numberGenerator'],
  },
  {
    id: 'birthdayGenerator',
    slug: 'random-birthday-generator',
    category: 'random',
    icon: 'cake',
    related: ['dateGenerator', 'nameGenerator', 'celebrityGenerator', 'characterGenerator'],
  },
  {
    id: 'stringGenerator',
    slug: 'random-string-generator',
    category: 'random',
    icon: 'key',
    related: ['passwordGenerator', 'numberGenerator', 'letterGenerator', 'usernameGenerator'],
  },
  {
    id: 'passwordGenerator',
    slug: 'random-password-generator',
    category: 'random',
    icon: 'lock',
    related: ['stringGenerator', 'usernameGenerator', 'numberGenerator', 'letterGenerator'],
  },
  {
    id: 'lotteryNumberGenerator',
    slug: 'lottery-number-generator',
    category: 'random',
    icon: 'ticket',
    related: ['numberGenerator', 'numberWheel', 'bingoNumberGenerator', 'diceRoller'],
  },
  {
    id: 'emojiGenerator',
    slug: 'random-emoji-generator',
    category: 'random',
    icon: 'emoji',
    related: ['pictionaryWords', 'charadesGenerator', 'drawingGenerator', 'wordGenerator'],
  },
  {
    id: 'listRandomizer',
    slug: 'list-randomizer',
    category: 'random',
    icon: 'shuffle',
    related: ['namePicker', 'groupGenerator', 'spinWheel'],
  },
  {
    id: 'nflTeamGenerator',
    slug: 'random-nfl-team-generator',
    category: 'random',
    icon: 'ball',
    related: ['fantasyTeamName', 'nbaTeamGenerator', 'mlbTeamGenerator', 'teamGenerator'],
  },
  {
    id: 'nbaTeamGenerator',
    slug: 'random-nba-team-generator',
    category: 'random',
    icon: 'ball',
    related: ['nflTeamGenerator', 'mlbTeamGenerator', 'teamGenerator'],
  },
  {
    id: 'mlbTeamGenerator',
    slug: 'random-mlb-team-generator',
    category: 'random',
    icon: 'ball',
    related: ['nflTeamGenerator', 'nbaTeamGenerator', 'teamGenerator'],
  },
  {
    id: 'teamNameGenerator',
    slug: 'team-name-generator',
    category: 'grouping',
    icon: 'flag',
    related: [
      'fantasyTeamName',
      'teamGenerator',
      'groupGenerator',
      'bracketGenerator',
      'nameGenerator',
    ],
  },
  {
    id: 'fantasyTeamName',
    slug: 'fantasy-football-team-name-generator',
    category: 'grouping',
    icon: 'trophy',
    related: ['teamNameGenerator', 'nflTeamGenerator', 'bracketGenerator', 'roundRobinGenerator'],
  },
  {
    id: 'roundRobinGenerator',
    slug: 'round-robin-generator',
    category: 'grouping',
    icon: 'tournament',
    related: ['bracketGenerator', 'teamGenerator', 'pairGenerator', 'groupGenerator'],
  },
  {
    id: 'choreWheel',
    slug: 'chore-wheel',
    category: 'grouping',
    icon: 'broom',
    related: ['spinWheel', 'teamGenerator', 'groupGenerator', 'namePicker'],
  },
  {
    id: 'namePicker',
    slug: 'random-name-picker',
    category: 'classroom',
    icon: 'pick',
    related: ['groupGenerator', 'spinWheel', 'listRandomizer', 'seatingChart', 'classroomTimer'],
  },
  {
    id: 'classroomTimer',
    slug: 'classroom-timer',
    category: 'classroom',
    icon: 'timer',
    related: ['namePicker', 'seatingChart', 'groupGenerator'],
  },
  {
    id: 'seatingChart',
    slug: 'seating-chart-generator',
    category: 'classroom',
    icon: 'seat',
    related: ['groupGenerator', 'pairGenerator', 'classroomTimer'],
  },
  {
    id: 'questionGenerator',
    slug: 'random-question-generator',
    category: 'classroom',
    icon: 'question',
    related: [
      'icebreakerQuestions',
      'topicGenerator',
      'namePicker',
      'wouldYouRather',
      'triviaGenerator',
    ],
  },
  {
    id: 'icebreakerQuestions',
    slug: 'icebreaker-questions',
    category: 'classroom',
    icon: 'spark',
    related: ['questionGenerator', 'topicGenerator', 'wouldYouRather', 'groupGenerator', 'namePicker'],
  },
  {
    id: 'topicGenerator',
    slug: 'random-topic-generator',
    category: 'classroom',
    icon: 'mic',
    related: ['debateTopicGenerator', 'writingPromptGenerator', 'icebreakerQuestions', 'questionGenerator'],
  },
  {
    id: 'debateTopicGenerator',
    slug: 'debate-topic-generator',
    category: 'classroom',
    icon: 'podium',
    related: ['topicGenerator', 'classroomTimer', 'teamGenerator', 'questionGenerator'],
  },
  {
    id: 'riddleGenerator',
    slug: 'random-riddle-generator',
    category: 'classroom',
    icon: 'puzzle',
    related: ['triviaGenerator', 'icebreakerQuestions', 'questionGenerator', 'wouldYouRatherKids'],
  },
  {
    id: 'writingPromptGenerator',
    slug: 'writing-prompt-generator',
    category: 'classroom',
    icon: 'feather',
    related: ['paragraphGenerator', 'topicGenerator', 'sentenceGenerator', 'characterGenerator', 'planetGenerator'],
  },
  {
    id: 'sentenceGenerator',
    slug: 'random-sentence-generator',
    category: 'classroom',
    icon: 'text',
    related: ['paragraphGenerator', 'wordGenerator', 'topicGenerator', 'writingPromptGenerator'],
  },
  {
    id: 'paragraphGenerator',
    slug: 'random-paragraph-generator',
    category: 'classroom',
    icon: 'paragraph',
    related: ['sentenceGenerator', 'writingPromptGenerator', 'wordGenerator', 'topicGenerator'],
  },
  {
    id: 'spinWheel',
    slug: 'spin-the-wheel',
    category: 'games',
    icon: 'spin',
    related: ['truthOrDareWheel', 'numberWheel', 'yesNoWheel', 'namePicker', 'listRandomizer'],
  },
  {
    id: 'numberWheel',
    slug: 'random-number-wheel',
    category: 'games',
    icon: 'numberWheel',
    related: ['numberGenerator', 'spinWheel', 'yesNoWheel', 'diceRoller'],
  },
  {
    id: 'yesNoWheel',
    slug: 'yes-or-no-wheel',
    category: 'games',
    icon: 'wheel',
    related: ['magic8Ball', 'yesNoTarot', 'yesNoQuestions', 'yesNoButton', 'coinFlip'],
  },
  {
    id: 'yesNoButton',
    slug: 'yes-or-no-button',
    category: 'games',
    icon: 'button',
    related: ['magic8Ball', 'yesNoTarot', 'yesNoQuestions', 'yesNoWheel', 'coinFlip'],
  },
  {
    id: 'magic8Ball',
    slug: 'magic-8-ball',
    category: 'games',
    icon: 'eightBall',
    related: ['yesNoButton', 'yesNoWheel', 'yesNoTarot', 'coinFlip', 'tarotCard'],
  },
  {
    id: 'bingoNumberGenerator',
    slug: 'bingo-number-generator',
    category: 'games',
    icon: 'grid',
    related: ['numberGenerator', 'lotteryNumberGenerator', 'numberWheel', 'namePicker', 'classroomTimer'],
  },
  {
    id: 'coinFlip',
    slug: 'flip-a-coin',
    category: 'games',
    icon: 'coin',
    related: ['rockPaperScissors', 'yesNoButton', 'yesNoWheel', 'diceRoller', 'cardGenerator'],
  },
  {
    id: 'rockPaperScissors',
    slug: 'rock-paper-scissors',
    category: 'games',
    icon: 'scissors',
    related: ['coinFlip', 'yesNoWheel', 'yesNoButton', 'diceRoller', 'spinWheel'],
  },
  {
    id: 'diceRoller',
    slug: 'dice-roller',
    category: 'games',
    icon: 'dice',
    related: ['dndDiceRoller', 'coinFlip', 'cardGenerator', 'numberGenerator', 'yesNoWheel'],
  },
  {
    id: 'dndDiceRoller',
    slug: 'dnd-dice-roller',
    category: 'games',
    icon: 'd20',
    related: ['diceRoller', 'characterGenerator', 'nameGenerator', 'cardGenerator'],
  },
  {
    id: 'cardGenerator',
    slug: 'random-card-generator',
    category: 'games',
    icon: 'cards',
    related: ['tarotCard', 'diceRoller', 'coinFlip', 'numberGenerator'],
  },
  {
    id: 'tarotCard',
    slug: 'random-tarot-card-generator',
    category: 'games',
    icon: 'tarot',
    related: ['yesNoTarot', 'cardGenerator', 'diceRoller', 'quoteGenerator'],
  },
  {
    id: 'wouldYouRather',
    slug: 'would-you-rather-questions',
    category: 'games',
    icon: 'split',
    related: [
      'wouldYouRatherFunny',
      'wouldYouRatherHard',
      'wouldYouRatherCouples',
      'wouldYouRatherKids',
      'questionGenerator',
    ],
  },
  {
    id: 'wouldYouRatherFunny',
    slug: 'funny-would-you-rather-questions',
    category: 'games',
    icon: 'laugh',
    related: ['wouldYouRather', 'wouldYouRatherHard', 'wouldYouRatherKids', 'truthOrDare'],
  },
  {
    id: 'wouldYouRatherHard',
    slug: 'hard-would-you-rather-questions',
    category: 'games',
    icon: 'scale',
    related: [
      'wouldYouRather',
      'wouldYouRatherFunny',
      'questionGenerator',
      'wouldYouRatherCouples',
    ],
  },
  {
    id: 'wouldYouRatherKids',
    slug: 'would-you-rather-questions-for-kids',
    childDirected: true,
    category: 'games',
    icon: 'smile',
    related: [
      'wouldYouRatherFunny',
      'wouldYouRather',
      'charadesGenerator',
      'triviaGenerator',
      'questionGenerator',
    ],
  },
  {
    id: 'wouldYouRatherCouples',
    slug: 'would-you-rather-questions-for-couples',
    category: 'games',
    icon: 'heart',
    related: [
      'truthOrDareCouples',
      'wouldYouRather',
      'questionGenerator',
      'truthOrDare',
      'yesNoQuestions',
    ],
  },
  {
    id: 'yesNoQuestions',
    slug: 'yes-or-no-questions',
    category: 'games',
    icon: 'checks',
    related: ['yesNoButton', 'yesNoWheel', 'questionGenerator', 'wouldYouRather'],
  },
  {
    id: 'yesNoTarot',
    slug: 'yes-or-no-tarot',
    category: 'games',
    icon: 'moon',
    related: ['tarotCard', 'yesNoWheel', 'yesNoButton', 'coinFlip'],
  },
  {
    id: 'truthOrDare',
    slug: 'truth-or-dare-questions',
    category: 'games',
    icon: 'chat',
    related: [
      'truthOrDareWheel',
      'truthOrDareCouples',
      'wouldYouRatherCouples',
      'triviaGenerator',
      'questionGenerator',
    ],
  },
  {
    id: 'truthOrDareWheel',
    slug: 'truth-or-dare-wheel',
    category: 'games',
    icon: 'dareWheel',
    related: ['truthOrDare', 'truthOrDareCouples', 'spinWheel', 'yesNoWheel'],
  },
  {
    id: 'truthOrDareCouples',
    slug: 'truth-or-dare-questions-for-couples',
    category: 'games',
    icon: 'hearts',
    related: ['wouldYouRatherCouples', 'neverHaveIEver', 'truthOrDare', 'truthOrDareWheel'],
  },
  {
    id: 'neverHaveIEver',
    slug: 'never-have-i-ever-questions',
    category: 'games',
    icon: 'hand',
    related: ['mostLikelyTo', 'thisOrThat', 'wouldYouRather', 'truthOrDare', 'icebreakerQuestions'],
  },
  {
    id: 'thisOrThat',
    slug: 'this-or-that-questions',
    category: 'games',
    icon: 'arrows',
    related: ['wouldYouRather', 'icebreakerQuestions', 'mostLikelyTo', 'yesNoQuestions'],
  },
  {
    id: 'mostLikelyTo',
    slug: 'most-likely-to-questions',
    category: 'games',
    icon: 'users',
    related: ['neverHaveIEver', 'truthOrDare', 'thisOrThat', 'wouldYouRather', 'icebreakerQuestions'],
  },
  {
    id: 'charadesGenerator',
    slug: 'charades-generator',
    category: 'games',
    icon: 'mask',
    related: [
      'celebrityGenerator',
      'triviaGenerator',
      'pictionaryWords',
      'truthOrDare',
      'teamGenerator',
    ],
  },
  {
    id: 'triviaGenerator',
    slug: 'random-trivia-generator',
    category: 'games',
    icon: 'bulb',
    related: [
      'factGenerator',
      'questionGenerator',
      'wouldYouRatherKids',
      'charadesGenerator',
      'teamGenerator',
    ],
  },
  {
    id: 'pictionaryWords',
    slug: 'pictionary-word-generator',
    category: 'games',
    icon: 'pencil',
    related: ['drawingGenerator', 'charadesGenerator', 'objectGenerator', 'teamGenerator'],
  },
  {
    id: 'giftExchange',
    slug: 'gift-exchange-generator',
    category: 'grouping',
    icon: 'giftSwap',
    related: ['secretSanta', 'namePicker', 'pairGenerator', 'draftOrderGenerator', 'groupGenerator'],
  },
  {
    id: 'draftOrderGenerator',
    slug: 'draft-order-generator',
    category: 'grouping',
    icon: 'listOrder',
    related: ['roundRobinGenerator', 'bracketGenerator', 'teamGenerator', 'weightedPicker', 'giftExchange'],
  },
  {
    id: 'uuidGenerator',
    slug: 'random-uuid-generator',
    category: 'random',
    icon: 'hashId',
    related: ['stringGenerator', 'passwordGenerator', 'ipGenerator', 'macAddressGenerator', 'numberGenerator'],
  },
  {
    id: 'ipGenerator',
    slug: 'random-ip-generator',
    category: 'random',
    icon: 'network',
    related: ['macAddressGenerator', 'uuidGenerator', 'stringGenerator', 'coordinateGenerator', 'numberGenerator'],
  },
  {
    id: 'macAddressGenerator',
    slug: 'random-mac-address-generator',
    category: 'random',
    icon: 'chip',
    related: ['ipGenerator', 'uuidGenerator', 'stringGenerator', 'passwordGenerator', 'letterGenerator'],
  },
  {
    id: 'coordinateGenerator',
    slug: 'random-coordinate-generator',
    category: 'random',
    icon: 'compass',
    related: ['countryGenerator', 'cityGenerator', 'stateGenerator', 'planetGenerator', 'dateGenerator'],
  },
  {
    id: 'weightedPicker',
    slug: 'weighted-random-picker',
    category: 'random',
    icon: 'donut',
    related: ['namePicker', 'listRandomizer', 'spinWheel', 'draftOrderGenerator', 'lotteryNumberGenerator'],
  },
  {
    id: 'workoutGenerator',
    slug: 'random-workout-generator',
    category: 'random',
    icon: 'dumbbell',
    related: ['classroomTimer', 'foodGenerator', 'choreWheel', 'spinWheel', 'timeGenerator'],
  },
  {
    id: 'mathProblemGenerator',
    slug: 'random-math-problem-generator',
    category: 'classroom',
    icon: 'calculator',
    childDirected: true,
    related: ['numberGenerator', 'riddleGenerator', 'triviaGenerator', 'classroomTimer', 'bingoCardGenerator'],
  },
  {
    id: 'bookGenerator',
    slug: 'random-book-generator',
    category: 'classroom',
    icon: 'bookOpen',
    related: ['writingPromptGenerator', 'quoteGenerator', 'movieGenerator', 'topicGenerator', 'paragraphGenerator'],
  },
  {
    id: 'bingoCardGenerator',
    slug: 'bingo-card-generator',
    category: 'games',
    icon: 'bingoGrid',
    related: ['bingoNumberGenerator', 'namePicker', 'wordGenerator', 'numberGenerator', 'lotteryNumberGenerator'],
  },
  {
    id: 'chess960Generator',
    slug: 'chess960-generator',
    category: 'games',
    icon: 'chessKnight',
    related: ['bracketGenerator', 'roundRobinGenerator', 'diceRoller', 'dndDiceRoller', 'cardGenerator'],
  },
  {
    id: 'swissTournamentGenerator',
    slug: 'swiss-tournament-generator',
    category: 'grouping',
    icon: 'swissBracket',
    related: ['bracketGenerator', 'roundRobinGenerator', 'draftOrderGenerator', 'chess960Generator', 'teamGenerator'],
  },
  {
    id: 'raffleWinnerPicker',
    slug: 'raffle-winner-picker',
    category: 'grouping',
    icon: 'raffleTicket',
    related: ['weightedPicker', 'namePicker', 'lotteryNumberGenerator', 'spinWheel', 'listRandomizer'],
  },
  {
    id: 'taskAssigner',
    slug: 'random-task-assigner',
    category: 'grouping',
    icon: 'taskClipboard',
    related: ['choreWheel', 'groupGenerator', 'teamGenerator', 'pairGenerator', 'seatingChart'],
  },
  {
    id: 'passphraseGenerator',
    slug: 'random-passphrase-generator',
    category: 'random',
    icon: 'passphraseKey',
    related: ['passwordGenerator', 'stringGenerator', 'uuidGenerator', 'wordGenerator', 'usernameGenerator'],
  },
  {
    id: 'decimalGenerator',
    slug: 'random-decimal-generator',
    category: 'random',
    icon: 'decimalChart',
    related: ['numberGenerator', 'weightedPicker', 'mathProblemGenerator', 'lotteryNumberGenerator', 'stringGenerator'],
  },
  {
    id: 'hexGenerator',
    slug: 'random-hex-generator',
    category: 'random',
    icon: 'hexCode',
    related: ['uuidGenerator', 'macAddressGenerator', 'ipGenerator', 'stringGenerator', 'passwordGenerator'],
  },
  {
    id: 'chordProgressionGenerator',
    slug: 'random-chord-progression-generator',
    category: 'random',
    icon: 'musicChord',
    related: ['songGenerator', 'classroomTimer', 'drawingGenerator', 'colorPaletteGenerator', 'writingPromptGenerator'],
  },
  {
    id: 'elementGenerator',
    slug: 'random-element-generator',
    category: 'classroom',
    icon: 'atomElement',
    related: ['triviaGenerator', 'planetGenerator', 'mathProblemGenerator', 'countryGenerator', 'riddleGenerator'],
  },
  {
    id: 'multiplicationGenerator',
    slug: 'multiplication-problem-generator',
    category: 'classroom',
    icon: 'multiplyGrid',
    childDirected: true,
    related: ['mathProblemGenerator', 'numberGenerator', 'classroomTimer', 'riddleGenerator', 'bingoCardGenerator'],
  },
  {
    id: 'dndStatRoller',
    slug: 'dnd-stat-roller',
    category: 'games',
    icon: 'dndShield',
    related: ['dndDiceRoller', 'diceRoller', 'characterGenerator', 'fantasyNameGenerator', 'chess960Generator'],
  },
  {
    id: 'mafiaRoleGenerator',
    slug: 'mafia-role-generator',
    category: 'games',
    icon: 'mafiaMask',
    related: ['secretSanta', 'groupGenerator', 'namePicker', 'charadesGenerator', 'truthOrDare'],
  },
  {
    id: 'soccerTeamGenerator',
    slug: 'random-soccer-team-generator',
    category: 'games',
    icon: 'soccerBall',
    related: ['nflTeamGenerator', 'nbaTeamGenerator', 'mlbTeamGenerator', 'bracketGenerator', 'roundRobinGenerator'],
  },
  {
    id: 'doubleEliminationBracket',
    slug: 'double-elimination-bracket-generator',
    category: 'grouping',
    icon: 'doubleBracket',
    related: ['bracketGenerator', 'swissTournamentGenerator', 'roundRobinGenerator', 'teamGenerator', 'draftOrderGenerator'],
  },
  {
    id: 'randomShiftScheduler',
    slug: 'random-shift-scheduler',
    category: 'grouping',
    icon: 'shiftCalendar',
    related: ['taskAssigner', 'choreWheel', 'groupGenerator', 'teamGenerator', 'roundRobinGenerator'],
  },
  {
    id: 'randomLineupGenerator',
    slug: 'random-lineup-generator',
    category: 'grouping',
    icon: 'lineupOrder',
    related: ['draftOrderGenerator', 'listRandomizer', 'teamGenerator', 'bracketGenerator', 'namePicker'],
  },
  {
    id: 'randomPinGenerator',
    slug: 'random-pin-generator',
    category: 'random',
    icon: 'pinKeypad',
    related: ['passwordGenerator', 'passphraseGenerator', 'numberGenerator', 'stringGenerator', 'hexGenerator'],
  },
  {
    id: 'randomGradientGenerator',
    slug: 'random-gradient-generator',
    category: 'random',
    icon: 'gradientBlend',
    related: ['colorGenerator', 'colorPaletteGenerator', 'hexGenerator', 'drawingGenerator', 'emojiGenerator'],
  },
  {
    id: 'randomJsonGenerator',
    slug: 'random-json-generator',
    category: 'random',
    icon: 'jsonBraces',
    related: ['uuidGenerator', 'ipGenerator', 'macAddressGenerator', 'stringGenerator', 'hexGenerator'],
  },
  {
    id: 'randomPhoneNumberGenerator',
    slug: 'random-phone-number-generator',
    category: 'random',
    icon: 'phoneDial',
    related: ['numberGenerator', 'stringGenerator', 'uuidGenerator', 'countryGenerator', 'coordinateGenerator'],
  },
  {
    id: 'fractionProblemGenerator',
    slug: 'fraction-problem-generator',
    category: 'classroom',
    icon: 'fractionSlash',
    childDirected: true,
    related: ['mathProblemGenerator', 'multiplicationGenerator', 'decimalGenerator', 'numberGenerator', 'classroomTimer'],
  },
  {
    id: 'randomRomanNumeralGenerator',
    slug: 'random-roman-numeral-generator',
    category: 'classroom',
    icon: 'romanColumns',
    related: ['numberGenerator', 'mathProblemGenerator', 'letterGenerator', 'triviaGenerator', 'elementGenerator'],
  },
  {
    id: 'randomNhlTeamGenerator',
    slug: 'random-nhl-team-generator',
    category: 'games',
    icon: 'hockeyPuck',
    related: ['nflTeamGenerator', 'nbaTeamGenerator', 'mlbTeamGenerator', 'soccerTeamGenerator', 'bracketGenerator'],
  },
  {
    id: 'pokerHandGenerator',
    slug: 'poker-hand-generator',
    category: 'games',
    icon: 'pokerSpade',
    related: ['cardGenerator', 'diceRoller', 'coinFlip', 'tarotCard', 'weightedPicker'],
  },
  {
    id: 'randomChessOpeningGenerator',
    slug: 'random-chess-opening-generator',
    category: 'games',
    icon: 'chessRook',
    related: ['chess960Generator', 'swissTournamentGenerator', 'bracketGenerator', 'roundRobinGenerator', 'doubleEliminationBracket'],
  },
  {
    id: 'shipNameGenerator',
    slug: 'ship-name-generator',
    category: 'random',
    icon: 'heartShip',
    related: ['nameGenerator', 'fantasyNameGenerator', 'pairGenerator', 'usernameGenerator', 'gamertagGenerator'],
  },
  {
    id: 'gamertagGenerator',
    slug: 'gamertag-generator',
    category: 'games',
    icon: 'gamepad',
    related: ['usernameGenerator', 'teamNameGenerator', 'fantasyNameGenerator', 'shipNameGenerator', 'bandNameGenerator'],
  },
  {
    id: 'kingdomNameGenerator',
    slug: 'kingdom-name-generator',
    category: 'games',
    icon: 'castleTower',
    related: ['fantasyNameGenerator', 'planetGenerator', 'dndStatRoller', 'dndEncounterGenerator', 'dndShopGenerator'],
  },
  {
    id: 'bandNameGenerator',
    slug: 'band-name-generator',
    category: 'random',
    icon: 'musicBand',
    related: ['songGenerator', 'chordProgressionGenerator', 'teamNameGenerator', 'gamertagGenerator', 'shipNameGenerator'],
  },
  {
    id: 'dndShopGenerator',
    slug: 'dnd-shop-generator',
    category: 'games',
    icon: 'shopBag',
    related: ['dndDiceRoller', 'dndStatRoller', 'fantasyNameGenerator', 'dndEncounterGenerator', 'kingdomNameGenerator'],
  },
  {
    id: 'randomDogBreedGenerator',
    slug: 'random-dog-breed-generator',
    category: 'random',
    icon: 'dogFace',
    related: ['animalGenerator', 'nameGenerator', 'drawingGenerator', 'factGenerator', 'triviaGenerator'],
  },
  {
    id: 'randomNbaPlayerGenerator',
    slug: 'random-nba-player-generator',
    category: 'games',
    icon: 'basketball',
    related: ['nbaTeamGenerator', 'randomLineupGenerator', 'draftOrderGenerator', 'bracketGenerator', 'nflTeamGenerator'],
  },
  {
    id: 'haikuGenerator',
    slug: 'haiku-generator',
    category: 'classroom',
    icon: 'poemScroll',
    related: ['writingPromptGenerator', 'wordGenerator', 'adjectiveGenerator', 'nounGenerator', 'sentenceGenerator'],
  },
  {
    id: 'hypergeometricCalculator',
    slug: 'hypergeometric-calculator',
    category: 'classroom',
    icon: 'hyperCurve',
    related: ['cardGenerator', 'pokerHandGenerator', 'raffleWinnerPicker', 'numberGenerator', 'binomialDistributionCalculator'],
  },
  {
    id: 'dndEncounterGenerator',
    slug: 'dnd-encounter-generator',
    category: 'games',
    icon: 'crossedSwords',
    related: ['dndDiceRoller', 'dndStatRoller', 'diceRoller', 'dndShopGenerator', 'kingdomNameGenerator'],
  },
  {
    id: 'imeiGenerator',
    slug: 'imei-generator',
    category: 'random',
    icon: 'smartphone',
    related: ['macAddressGenerator', 'uuidGenerator', 'randomPhoneNumberGenerator', 'stringGenerator', 'randomJsonGenerator'],
  },
  {
    id: 'binomialDistributionCalculator',
    slug: 'binomial-distribution-calculator',
    category: 'classroom',
    icon: 'barChart',
    related: ['coinFlip', 'diceRoller', 'weightedPicker', 'numberGenerator', 'hypergeometricCalculator'],
  },
  {
    id: 'randomMealGenerator',
    slug: 'random-meal-generator',
    category: 'random',
    icon: 'mealPlan',
    related: ['foodGenerator', 'workoutGenerator', 'choreWheel'],
  },
  {
    id: 'twisterSpinner',
    slug: 'twister-spinner',
    category: 'games',
    icon: 'twisterSpin',
    related: ['spinWheel', 'classroomTimer', 'truthOrDareWheel'],
  },
  {
    id: 'paranoiaQuestions',
    slug: 'paranoia-questions',
    category: 'games',
    icon: 'whisperBubble',
    related: ['mostLikelyTo', 'neverHaveIEver', 'truthOrDare', 'coinFlip'],
  },
  {
    id: 'randomNflPlayerGenerator',
    slug: 'random-nfl-player-generator',
    category: 'games',
    icon: 'footballHelmet',
    related: ['nflTeamGenerator', 'draftOrderGenerator', 'fantasyTeamName', 'randomLineupGenerator'],
  },
  {
    id: 'nbaDraftSimulator',
    slug: 'nba-draft-simulator',
    category: 'grouping',
    icon: 'draftPodium',
    related: ['draftOrderGenerator', 'nbaTeamGenerator', 'weightedPicker', 'bracketGenerator'],
  },
  {
    id: 'randomAnimeGenerator',
    slug: 'random-anime-generator',
    category: 'games',
    icon: 'animeStar',
    related: ['movieGenerator', 'songGenerator', 'bookGenerator'],
  },
  {
    id: 'morseCodeGenerator',
    slug: 'morse-code-generator',
    category: 'classroom',
    icon: 'morseSignal',
    related: ['letterGenerator', 'stringGenerator', 'randomRomanNumeralGenerator'],
  },
  {
    id: 'probabilityCalculator',
    slug: 'probability-calculator',
    category: 'classroom',
    icon: 'vennChart',
    related: ['diceRoller', 'coinFlip', 'cardGenerator', 'weightedPicker'],
  },
  {
    id: 'wordScrambleGenerator',
    slug: 'word-scramble-generator',
    category: 'classroom',
    icon: 'scrambleTiles',
    related: ['wordGenerator', 'fiveLetterWord', 'letterGenerator', 'riddleGenerator'],
  },
  {
    id: 'youtubeCommentPicker',
    slug: 'youtube-comment-picker',
    category: 'grouping',
    icon: 'commentPick',
    related: ['raffleWinnerPicker', 'namePicker', 'listRandomizer', 'weightedPicker'],
  },
  {
    id: 'randomFlagGenerator',
    slug: 'random-flag-generator',
    category: 'random',
    icon: 'worldFlag',
    related: ['countryGenerator', 'cityGenerator', 'stateGenerator'],
  },
  {
    id: 'blackjackSimulator',
    slug: 'blackjack-simulator',
    category: 'games',
    icon: 'blackjackCards',
    related: ['cardGenerator', 'pokerHandGenerator', 'diceRoller', 'coinFlip'],
  },
  {
    id: 'wouldYouRatherWork',
    slug: 'would-you-rather-questions-for-work',
    category: 'games',
    icon: 'workFork',
    related: ['wouldYouRather', 'icebreakerQuestions', 'questionGenerator', 'namePicker'],
  },
  {
    id: 'vinGenerator',
    slug: 'vin-generator',
    category: 'random',
    icon: 'carVin',
    related: ['macAddressGenerator', 'randomJsonGenerator', 'stringGenerator', 'uuidGenerator'],
  },
  {
    id: 'fortuneCookieGenerator',
    slug: 'fortune-cookie-generator',
    category: 'random',
    icon: 'fortuneCookie',
    related: ['quoteGenerator', 'magic8Ball', 'tarotCard', 'lotteryNumberGenerator'],
  },
  {
    id: 'ocGenerator',
    slug: 'oc-generator',
    category: 'games',
    icon: 'ocSpark',
    related: ['characterGenerator', 'colorPaletteGenerator', 'drawingGenerator', 'powerGenerator'],
  },
  {
    id: 'randomDinosaurGenerator',
    slug: 'random-dinosaur-generator',
    category: 'random',
    icon: 'dinosaur',
    related: ['animalGenerator', 'factGenerator', 'drawingGenerator', 'elementGenerator'],
  },
  {
    id: 'melodyGenerator',
    slug: 'melody-generator',
    category: 'random',
    icon: 'melodyWave',
    related: ['chordProgressionGenerator', 'songGenerator', 'numberGenerator', 'weightedPicker'],
  },
  {
    id: 'randomYearGenerator',
    slug: 'random-year-generator',
    category: 'random',
    icon: 'yearClock',
    related: ['dateGenerator', 'birthdayGenerator', 'randomRomanNumeralGenerator', 'numberGenerator'],
  },
  {
    id: 'randomFlowerGenerator',
    slug: 'random-flower-generator',
    category: 'random',
    icon: 'flowerBloom',
    related: ['colorPaletteGenerator', 'drawingGenerator', 'colorGenerator', 'factGenerator'],
  },
  {
    id: 'speciesGenerator',
    slug: 'species-generator',
    category: 'games',
    icon: 'dnaSpecies',
    related: ['planetGenerator', 'fantasyNameGenerator', 'characterGenerator', 'animalGenerator'],
  },
  {
    id: 'bookTitleGenerator',
    slug: 'book-title-generator',
    category: 'random',
    icon: 'bookTitle',
    related: ['writingPromptGenerator', 'bookGenerator', 'wordGenerator'],
  },
  {
    id: 'mazeGenerator',
    slug: 'maze-generator',
    category: 'games',
    icon: 'mazeGrid',
    related: ['chess960Generator', 'bingoCardGenerator', 'drawingGenerator', 'numberGenerator'],
  },
  {
    id: 'randomZipCodeGenerator',
    slug: 'random-zip-code-generator',
    category: 'random',
    icon: 'zipPost',
    related: ['stateGenerator', 'coordinateGenerator', 'randomPhoneNumberGenerator'],
  },
  {
    id: 'headcanonGenerator',
    slug: 'headcanon-generator',
    category: 'games',
    icon: 'headcanonSpark',
    related: ['ocGenerator', 'characterGenerator', 'shipNameGenerator', 'writingPromptGenerator', 'quoteGenerator'],
  },
  {
    id: 'incorrectQuoteGenerator',
    slug: 'incorrect-quote-generator',
    category: 'games',
    icon: 'dialogueBubble',
    related: ['shipNameGenerator', 'ocGenerator', 'characterGenerator', 'quoteGenerator', 'paranoiaQuestions'],
  },
  {
    id: 'fakeWordGenerator',
    slug: 'fake-word-generator',
    category: 'random',
    icon: 'phoneticWord',
    related: ['wordGenerator', 'fiveLetterWord', 'letterGenerator', 'wordScrambleGenerator', 'fantasyNameGenerator'],
  },
  {
    id: 'bombTimer',
    slug: 'bomb-timer',
    category: 'classroom',
    icon: 'bombFuse',
    related: ['classroomTimer', 'charadesGenerator', 'wordGenerator', 'namePicker', 'triviaGenerator'],
  },
  {
    id: 'randomThemeGenerator',
    slug: 'random-theme-generator',
    category: 'random',
    icon: 'themeLayers',
    related: ['topicGenerator', 'colorPaletteGenerator', 'drawingGenerator', 'writingPromptGenerator', 'icebreakerQuestions'],
  },
  {
    id: 'randomPictureGenerator',
    slug: 'random-picture-generator',
    category: 'random',
    icon: 'pictureFrame',
    related: ['drawingGenerator', 'pictionaryWords', 'objectGenerator', 'emojiGenerator', 'charadesGenerator'],
  },
  {
    id: 'dndNameGenerator',
    slug: 'dnd-name-generator',
    category: 'games',
    icon: 'dndScroll',
    related: ['fantasyNameGenerator', 'dndDiceRoller', 'dndStatRoller', 'dndShopGenerator', 'kingdomNameGenerator'],
  },
  {
    id: 'randomFruitGenerator',
    slug: 'random-fruit-generator',
    category: 'random',
    icon: 'fruitCitrus',
    related: ['foodGenerator', 'randomFlowerGenerator', 'randomMealGenerator', 'colorGenerator', 'drawingGenerator'],
  },
  {
    id: 'dndInitiativeTracker',
    slug: 'dnd-initiative-tracker',
    category: 'games',
    icon: 'initiativeShield',
    related: ['dndEncounterGenerator', 'dndDiceRoller', 'dndStatRoller', 'dndShopGenerator', 'randomLineupGenerator'],
  },
  {
    id: 'poetryPromptGenerator',
    slug: 'poetry-prompt-generator',
    category: 'classroom',
    icon: 'poetryQuill',
    related: ['haikuGenerator', 'writingPromptGenerator', 'sentenceGenerator', 'wordGenerator', 'bookTitleGenerator'],
  },
  {
    id: 'zodiacWheel',
    slug: 'zodiac-wheel',
    category: 'random',
    icon: 'zodiacDial',
    related: ['spinWheel', 'tarotCard', 'birthdayGenerator', 'magic8Ball'],
  },
  {
    id: 'punGenerator',
    slug: 'pun-generator',
    category: 'random',
    icon: 'punMask',
    related: ['riddleGenerator', 'icebreakerQuestions', 'quoteGenerator', 'wordGenerator'],
  },
  {
    id: 'spellingTestGenerator',
    slug: 'spelling-test-generator',
    category: 'classroom',
    icon: 'spellingList',
    childDirected: true,
    related: ['wordGenerator', 'fiveLetterWord', 'sentenceGenerator', 'classroomTimer'],
  },
  {
    id: 'dndCharacterGenerator',
    slug: 'dnd-character-generator',
    category: 'games',
    icon: 'dndSheet',
    related: ['dndStatRoller', 'dndBackstoryGenerator', 'dndNpcGenerator', 'dndDiceRoller'],
  },
  {
    id: 'fantasyDraftSimulator',
    slug: 'fantasy-draft-simulator',
    category: 'grouping',
    icon: 'draftBoard',
    related: ['draftOrderGenerator', 'fantasyTeamName', 'nflTeamGenerator', 'nbaTeamGenerator'],
  },
  {
    id: 'randomLanguageGenerator',
    slug: 'random-language-generator',
    category: 'random',
    icon: 'languageGlobe',
    related: ['countryGenerator', 'randomFlagGenerator', 'cityGenerator', 'triviaGenerator'],
  },
  {
    id: 'powerballNumberGenerator',
    slug: 'powerball-number-generator',
    category: 'random',
    icon: 'powerballSphere',
    related: ['lotteryNumberGenerator', 'numberGenerator', 'bingoNumberGenerator', 'weightedPicker'],
  },
  {
    id: 'onlineBuzzer',
    slug: 'online-buzzer',
    category: 'classroom',
    icon: 'quizBuzzer',
    related: ['classroomTimer', 'triviaGenerator', 'teamGenerator', 'namePicker'],
  },
  {
    id: 'randomMusicGenreGenerator',
    slug: 'random-music-genre-generator',
    category: 'random',
    icon: 'musicVinyl',
    related: ['chordProgressionGenerator', 'melodyGenerator', 'bandNameGenerator', 'songGenerator'],
  },
  {
    id: 'randomPlotGenerator',
    slug: 'random-plot-generator',
    category: 'games',
    icon: 'plotArc',
    related: ['writingPromptGenerator', 'characterGenerator', 'topicGenerator', 'dndBackstoryGenerator'],
  },
  {
    id: 'randomShapeGenerator',
    slug: 'random-shape-generator',
    category: 'random',
    icon: 'geoShapes',
    related: ['drawingGenerator', 'colorGenerator', 'mathProblemGenerator', 'colorPaletteGenerator'],
  },
  {
    id: 'dndNpcGenerator',
    slug: 'dnd-npc-generator',
    category: 'games',
    icon: 'npcHood',
    related: ['dndCharacterGenerator', 'dndStatBlockGenerator', 'dndNameGenerator', 'fantasyNameGenerator'],
  },
  {
    id: 'dndStatBlockGenerator',
    slug: 'dnd-stat-block-generator',
    category: 'games',
    icon: 'statScroll',
    related: ['dndEncounterGenerator', 'dndNpcGenerator', 'dndStatRoller', 'dndInitiativeTracker'],
  },
  {
    id: 'dndBackstoryGenerator',
    slug: 'dnd-backstory-generator',
    category: 'games',
    icon: 'quillLore',
    related: ['dndCharacterGenerator', 'dndNpcGenerator', 'characterGenerator', 'fantasyNameGenerator'],
  },
  {
    id: 'gameTitleGenerator',
    slug: 'game-title-generator',
    category: 'games',
    icon: 'gameBadge',
    related: ['randomGameGenerator', 'bookTitleGenerator', 'gamertagGenerator', 'kingdomNameGenerator', 'randomPlotGenerator'],
  },
  {
    id: 'randomCollegeGenerator',
    slug: 'random-college-generator',
    category: 'random',
    icon: 'gradCap',
    related: ['stateGenerator', 'cityGenerator', 'countryGenerator', 'randomNbaPlayerGenerator', 'characterGenerator'],
  },
  {
    id: 'randomBirdGenerator',
    slug: 'random-bird-generator',
    category: 'random',
    icon: 'birdWing',
    related: ['animalGenerator', 'randomFishGenerator', 'randomDinosaurGenerator', 'drawingGenerator', 'randomFlowerGenerator'],
  },
  {
    id: 'randomFishGenerator',
    slug: 'random-fish-generator',
    category: 'random',
    icon: 'fishFin',
    related: ['animalGenerator', 'randomBirdGenerator', 'randomDinosaurGenerator', 'drawingGenerator', 'colorPaletteGenerator'],
  },
  {
    id: 'randomHairstyleGenerator',
    slug: 'random-hairstyle-generator',
    category: 'random',
    icon: 'hairWave',
    related: ['ocGenerator', 'characterGenerator', 'colorPaletteGenerator', 'drawingGenerator', 'randomThemeGenerator'],
  },
  {
    id: 'coatOfArmsGenerator',
    slug: 'coat-of-arms-generator',
    category: 'games',
    icon: 'heraldicShield',
    related: ['kingdomNameGenerator', 'dndCharacterGenerator', 'dndBackstoryGenerator', 'colorPaletteGenerator', 'randomShapeGenerator'],
  },
  {
    id: 'songWordGenerator',
    slug: 'random-word-generator-for-songs',
    category: 'games',
    icon: 'lyricNote',
    related: ['songGenerator', 'wordGenerator', 'chordProgressionGenerator', 'melodyGenerator', 'charadesGenerator'],
  },
  {
    id: 'footballSquaresGenerator',
    slug: 'football-squares-generator',
    category: 'grouping',
    icon: 'squaresGrid',
    related: ['bracketGenerator', 'raffleWinnerPicker', 'draftOrderGenerator', 'teamGenerator', 'nflTeamGenerator'],
  },
  {
    id: 'superheroGenerator',
    slug: 'superhero-generator',
    category: 'games',
    icon: 'heroCape',
    related: ['powerGenerator', 'ocGenerator', 'characterGenerator', 'randomPlotGenerator', 'coatOfArmsGenerator'],
  },
  {
    id: 'randomWebsiteGenerator',
    slug: 'random-website-generator',
    category: 'random',
    icon: 'browserGlobe',
    related: ['factGenerator', 'topicGenerator', 'randomGameGenerator', 'randomPictureGenerator', 'questionGenerator'],
  },
  {
    id: 'randomGameGenerator',
    slug: 'random-game-generator',
    category: 'games',
    icon: 'diceController',
    related: ['gameTitleGenerator', 'movieGenerator', 'spinWheel', 'charadesGenerator', 'triviaGenerator'],
  },
  {
    id: 'draftLotterySimulator',
    slug: 'draft-lottery-simulator',
    category: 'grouping',
    icon: 'lotteryPingPong',
    related: ['draftOrderGenerator', 'nbaDraftSimulator', 'weightedPicker', 'raffleWinnerPicker', 'randomLineupGenerator'],
  },
  {
    id: 'otpPromptGenerator',
    slug: 'otp-prompt-generator',
    category: 'games',
    icon: 'otpHeart',
    related: ['shipNameGenerator', 'ocGenerator', 'writingPromptGenerator', 'characterGenerator', 'pairGenerator'],
  },
  {
    id: 'randomAlbumGenerator',
    slug: 'random-album-generator',
    category: 'random',
    icon: 'albumSleeve',
    related: ['songGenerator', 'bandNameGenerator', 'chordProgressionGenerator', 'melodyGenerator', 'movieGenerator'],
  },
  {
    id: 'rhythmGenerator',
    slug: 'rhythm-generator',
    category: 'random',
    icon: 'metronomeBeat',
    related: ['chordProgressionGenerator', 'songGenerator', 'classroomTimer', 'diceRoller'],
  },
  {
    id: 'apiKeyGenerator',
    slug: 'api-key-generator',
    category: 'random',
    icon: 'apiKeyToken',
    related: ['passwordGenerator', 'uuidGenerator', 'stringGenerator', 'hexGenerator'],
  },
  {
    id: 'randomAestheticGenerator',
    slug: 'random-aesthetic-generator',
    category: 'random',
    icon: 'aestheticSpark',
    related: ['colorPaletteGenerator', 'randomGradientGenerator', 'drawingGenerator'],
  },
  {
    id: 'randomDecisionMaker',
    slug: 'random-decision-maker',
    category: 'grouping',
    icon: 'decisionSignpost',
    related: ['weightedPicker', 'spinWheel', 'yesNoWheel', 'coinFlip', 'bracketGenerator'],
  },
  {
    id: 'randomChordGenerator',
    slug: 'random-chord-generator',
    category: 'random',
    icon: 'chordStaff',
    related: ['chordProgressionGenerator', 'melodyGenerator', 'rhythmGenerator', 'songWordGenerator', 'randomMusicGenreGenerator'],
  },
  {
    id: 'scattergoriesListGenerator',
    slug: 'scattergories-list-generator',
    category: 'games',
    icon: 'scattergoriesCard',
    related: ['letterGenerator', 'pictionaryWords', 'charadesGenerator', 'classroomTimer'],
  },
  {
    id: 'fakeIdentityGenerator',
    slug: 'fake-identity-generator',
    category: 'random',
    icon: 'personaCard',
    related: ['nameGenerator', 'birthdayGenerator', 'randomPhoneNumberGenerator', 'randomJsonGenerator'],
  },
  {
    id: 'dndLootGenerator',
    slug: 'dnd-loot-generator',
    category: 'games',
    icon: 'treasureChest',
    related: ['dndDiceRoller', 'dndStatRoller', 'diceRoller'],
  },
  {
    id: 'sudokuGenerator',
    slug: 'sudoku-generator',
    category: 'games',
    icon: 'sudokuGrid',
    related: ['numberGenerator', 'bingoCardGenerator', 'chess960Generator', 'mathProblemGenerator'],
  },
  {
    id: 'dndMapGenerator',
    slug: 'dnd-map-generator',
    category: 'games',
    icon: 'dungeonMap',
    related: ['mazeGenerator', 'dndEncounterGenerator', 'kingdomNameGenerator', 'dndDiceRoller', 'dndShopGenerator'],
  },
  {
    id: 'randomRestaurantGenerator',
    slug: 'random-restaurant-generator',
    category: 'random',
    icon: 'restaurantPlate',
    related: ['foodGenerator', 'randomMealGenerator', 'randomDecisionMaker', 'spinWheel'],
  },
  {
    id: 'arrowSpinner',
    slug: 'arrow-spinner',
    category: 'games',
    icon: 'spinnerArrow',
    related: ['spinWheel', 'twisterSpinner', 'yesNoWheel', 'diceRoller'],
  },
  {
    id: 'worldMapQuiz',
    slug: 'world-map-quiz',
    category: 'classroom',
    icon: 'mapPinQuiz',
    related: ['countryGenerator', 'randomFlagGenerator', 'geographyTrivia', 'triviaGenerator'],
  },
  {
    id: 'geographyTrivia',
    slug: 'geography-trivia',
    category: 'classroom',
    icon: 'globeQuiz',
    related: ['worldMapQuiz', 'triviaGenerator', 'countryGenerator', 'randomFlagGenerator'],
  },
  {
    id: 'hangmanGameOnline',
    slug: 'hangman-game-online',
    category: 'games',
    icon: 'hangmanGallows',
    related: ['wordScrambleGenerator', 'wordGenerator', 'fiveLetterWord', 'pictionaryWords'],
  },
  {
    id: 'planetQuiz',
    slug: 'planet-quiz',
    category: 'classroom',
    icon: 'orbitQuiz',
    related: ['planetGenerator', 'triviaGenerator', 'worldMapQuiz', 'geographyTrivia'],
  },
  {
    id: 'sportsTrivia',
    slug: 'sports-trivia',
    category: 'games',
    icon: 'sportsMedal',
    related: ['triviaGenerator', 'soccerTeamGenerator', 'randomNbaPlayerGenerator', 'nbaTeamGenerator'],
  },
  {
    id: 'animalTrivia',
    slug: 'animal-trivia',
    category: 'classroom',
    icon: 'animalOwl',
    related: ['animalGenerator', 'randomBirdGenerator', 'randomFishGenerator', 'triviaGenerator'],
  },
  {
    id: 'randomHeightGenerator',
    slug: 'random-height-generator',
    category: 'random',
    icon: 'heightRuler',
    related: ['fakeIdentityGenerator', 'characterGenerator', 'decimalGenerator', 'numberGenerator'],
  },
  {
    id: 'twoTruthsAndALie',
    slug: 'two-truths-and-a-lie',
    category: 'games',
    icon: 'truthLieCards',
    related: ['icebreakerQuestions', 'neverHaveIEver', 'wouldYouRather', 'paranoiaQuestions'],
  },
  {
    id: 'phonicsFlashcards',
    slug: 'phonics-flashcards',
    category: 'classroom',
    icon: 'phonicsCards',
    childDirected: true,
    related: ['spellingTestGenerator', 'letterGenerator', 'wordGenerator', 'fiveLetterWord'],
  },
  {
    id: 'musicTrivia',
    slug: 'music-trivia',
    category: 'games',
    icon: 'musicQuiz',
    related: ['triviaGenerator', 'randomMusicGenreGenerator', 'songGenerator', 'randomAlbumGenerator'],
  },
  {
    id: 'worldCupSimulator',
    slug: 'world-cup-simulator',
    category: 'grouping',
    icon: 'worldCup',
    related: ['bracketGenerator', 'doubleEliminationBracket', 'soccerTeamGenerator', 'roundRobinGenerator'],
  },
  {
    id: 'historyTrivia',
    slug: 'history-trivia',
    category: 'classroom',
    icon: 'scroll',
    related: ['triviaGenerator', 'geographyTrivia', 'worldMapQuiz', 'musicTrivia'],
  },
  {
    id: 'randomCarGenerator',
    slug: 'random-car-generator',
    category: 'random',
    icon: 'car',
    related: ['vinGenerator', 'colorGenerator', 'drawingGenerator', 'randomGameGenerator'],
  },
  {
    id: 'africanCountriesQuiz',
    slug: 'african-countries-quiz',
    category: 'classroom',
    icon: 'africaMap',
    related: ['worldMapQuiz', 'europeanCountriesQuiz', 'geographyTrivia', 'countryGenerator'],
  },
  {
    id: 'colorWheelSpinner',
    slug: 'color-wheel-spinner',
    category: 'random',
    icon: 'colorWheel',
    related: ['colorGenerator', 'colorPaletteGenerator', 'spinWheel', 'drawingGenerator'],
  },
  {
    id: 'wordAssociationGenerator',
    slug: 'word-association-generator',
    category: 'classroom',
    icon: 'linkNodes',
    related: ['wordGenerator', 'writingPromptGenerator', 'wordScrambleGenerator', 'wordLadder'],
  },
  {
    id: 'flowerQuiz',
    slug: 'flower-quiz',
    category: 'classroom',
    icon: 'flower',
    related: ['randomFlowerGenerator', 'animalTrivia', 'planetQuiz', 'triviaGenerator'],
  },
  {
    id: 'sightWordsFlashcards',
    slug: 'sight-words-flashcards',
    category: 'classroom',
    icon: 'flashcard',
    childDirected: true,
    related: ['phonicsFlashcards', 'spellingTestGenerator', 'wordLadder', 'letterGenerator'],
  },
  {
    id: 'randomUkPostcode',
    slug: 'random-uk-postcode',
    category: 'random',
    icon: 'mailPin',
    related: ['randomZipCodeGenerator', 'fakeIdentityGenerator', 'randomPhoneNumberGenerator', 'countryGenerator'],
  },
  {
    id: 'europeanCountriesQuiz',
    slug: 'european-countries-quiz',
    category: 'classroom',
    icon: 'europeMap',
    related: ['worldMapQuiz', 'africanCountriesQuiz', 'geographyTrivia', 'randomFlagGenerator'],
  },
  {
    id: 'characterBackstoryGenerator',
    slug: 'character-backstory-generator',
    category: 'games',
    icon: 'storyScroll',
    related: ['ocGenerator', 'dndBackstoryGenerator', 'randomPlotGenerator', 'characterGenerator'],
  },
  {
    id: 'wordLadder',
    slug: 'word-ladder',
    category: 'classroom',
    icon: 'ladder',
    related: ['hangmanGameOnline', 'wordScrambleGenerator', 'fiveLetterWord', 'spellingTestGenerator'],
  },
  {
    id: 'randomScaleGenerator',
    slug: 'random-scale-generator',
    category: 'random',
    icon: 'pianoScale',
    related: ['randomNoteGenerator', 'randomChordGenerator', 'chordProgressionGenerator', 'melodyGenerator'],
  },
  {
    id: 'scienceTrivia',
    slug: 'science-trivia',
    category: 'classroom',
    icon: 'scienceFlask',
    related: ['planetQuiz', 'elementGenerator', 'triviaGenerator', 'animalTrivia'],
  },
  {
    id: 'fantasyMapMaker',
    slug: 'fantasy-map-maker',
    category: 'games',
    icon: 'fantasyMap',
    related: ['dndMapGenerator', 'kingdomNameGenerator', 'mazeGenerator', 'dndEncounterGenerator'],
  },
  {
    id: 'packOpeningSimulator',
    slug: 'pack-opening-simulator',
    category: 'games',
    icon: 'boosterPack',
    related: ['probabilityCalculator', 'binomialDistributionCalculator', 'hypergeometricCalculator', 'cardGenerator'],
  },
  {
    id: 'lateralThinkingPuzzles',
    slug: 'lateral-thinking-puzzles',
    category: 'games',
    icon: 'mysteryBulb',
    related: ['riddleGenerator', 'twoTruthsAndALie', 'charadesGenerator', 'triviaGenerator'],
  },
  {
    id: 'foodTrivia',
    slug: 'food-trivia',
    category: 'games',
    icon: 'chefQuiz',
    related: ['foodGenerator', 'randomMealGenerator', 'randomFruitGenerator', 'triviaGenerator'],
  },
  {
    id: 'usCapitalsQuiz',
    slug: 'us-capitals-quiz',
    category: 'classroom',
    icon: 'usCapitol',
    related: ['stateGenerator', 'worldMapQuiz', 'geographyTrivia', 'historyTrivia'],
  },
  {
    id: 'randomNoteGenerator',
    slug: 'random-note-generator',
    category: 'random',
    icon: 'musicNote',
    related: ['randomScaleGenerator', 'randomChordGenerator', 'melodyGenerator', 'rhythmGenerator'],
  },
  {
    id: 'dogBreedQuiz',
    slug: 'dog-breed-quiz',
    category: 'classroom',
    icon: 'dogQuiz',
    related: ['randomDogBreedGenerator', 'animalTrivia', 'animalGenerator', 'triviaGenerator'],
  },
  {
    id: 'playoffSimulator',
    slug: 'playoff-simulator',
    category: 'grouping',
    icon: 'playoffBracket',
    related: ['worldCupSimulator', 'bracketGenerator', 'doubleEliminationBracket', 'nbaDraftSimulator'],
  },
  {
    id: 'randomSoccerPlayer',
    slug: 'random-soccer-player',
    category: 'games',
    icon: 'soccerJersey',
    related: ['soccerTeamGenerator', 'worldCupSimulator', 'randomNbaPlayerGenerator', 'randomNflPlayerGenerator'],
  },
  {
    id: 'letterTiles',
    slug: 'letter-tiles',
    category: 'classroom',
    icon: 'letterTile',
    related: ['letterGenerator', 'wordScrambleGenerator', 'phonicsFlashcards', 'wordLadder'],
  },
  {
    id: 'usHistoryQuiz',
    slug: 'us-history-quiz',
    category: 'classroom',
    icon: 'usHistory',
    related: ['historyTrivia', 'usCapitalsQuiz', 'greekMythologyQuiz', 'triviaGenerator'],
  },
  {
    id: 'biologyQuiz',
    slug: 'biology-quiz',
    category: 'classroom',
    icon: 'dna',
    related: ['scienceTrivia', 'chemistryQuiz', 'animalTrivia', 'flowerQuiz'],
  },
  {
    id: 'chemistryQuiz',
    slug: 'chemistry-quiz',
    category: 'classroom',
    icon: 'flask',
    related: ['elementGenerator', 'scienceTrivia', 'biologyQuiz', 'mathProblemGenerator'],
  },
  {
    id: 'geometryQuiz',
    slug: 'geometry-quiz',
    category: 'classroom',
    icon: 'triangleRuler',
    related: ['randomShapeGenerator', 'mathProblemGenerator', 'fractionProblemGenerator', 'multiplicationGenerator'],
  },
  {
    id: 'fantasyFootballScheduleGenerator',
    slug: 'fantasy-football-schedule-generator',
    category: 'grouping',
    icon: 'footballSchedule',
    related: ['roundRobinGenerator', 'fantasyTeamName', 'draftOrderGenerator', 'bracketGenerator'],
  },
  {
    id: 'fantasyLanguageGenerator',
    slug: 'fantasy-language-generator',
    category: 'games',
    icon: 'runeScript',
    related: ['randomLanguageGenerator', 'fakeWordGenerator', 'kingdomNameGenerator', 'fantasyMapMaker', 'dndNameGenerator'],
  },
  {
    id: 'expectedValueCalculator',
    slug: 'expected-value-calculator',
    category: 'classroom',
    icon: 'expectedValue',
    related: ['probabilityCalculator', 'diceRoller', 'coinFlip', 'weightedPicker'],
  },
  {
    id: 'classroomNoiseMeter',
    slug: 'classroom-noise-meter',
    category: 'classroom',
    icon: 'noiseMeter',
    related: ['classroomTimer', 'seatingChart', 'namePicker', 'teamGenerator'],
  },
  {
    id: 'greekMythologyQuiz',
    slug: 'greek-mythology-quiz',
    category: 'classroom',
    icon: 'greekColumn',
    related: ['historyTrivia', 'usHistoryQuiz', 'triviaGenerator', 'planetQuiz'],
  },
  {
    id: 'randomOutfitGenerator',
    slug: 'random-outfit-generator',
    category: 'random',
    icon: 'outfitHanger',
    related: ['colorPaletteGenerator', 'colorGenerator', 'drawingGenerator'],
  },
  {
    id: 'dndWildMagicTable',
    slug: 'dnd-wild-magic-table',
    category: 'games',
    icon: 'wildMagic',
    related: ['dndDiceRoller', 'dndEncounterGenerator', 'magicItemGenerator', 'dndLootGenerator'],
  },
  {
    id: 'magicItemGenerator',
    slug: 'magic-item-generator',
    category: 'games',
    icon: 'magicWand',
    related: ['dndLootGenerator', 'dndShopGenerator', 'dndEncounterGenerator', 'dndCharacterGenerator', 'dndMapGenerator'],
  },
];

/**
 * 随机数生成器的预设范围页，如 /random-number-generator/1-100。
 * 只出现在随机数页面的快捷入口和 sitemap 中，不进导航。
 */
export const NUMBER_PRESETS: { min: number; max: number }[] = [
  { min: 1, max: 2 },
  { min: 1, max: 3 },
  { min: 1, max: 4 },
  { min: 1, max: 5 },
  { min: 1, max: 6 },
  { min: 1, max: 8 },
  { min: 1, max: 9 },
  { min: 1, max: 10 },
  { min: 1, max: 12 },
  { min: 1, max: 20 },
  { min: 1, max: 30 },
  { min: 1, max: 50 },
  { min: 1, max: 100 },
  { min: 1, max: 1000 },
  { min: 1, max: 10000 },
];

export function getNumberPresetPath(preset: { min: number; max: number }): string {
  return `/random-number-generator/${preset.min}-${preset.max}`;
}

/** 随机数工具的 2 位数子页面（含前导零），从随机数页进入，不进导航 */
export const TWO_DIGIT_PATH = '/random-number-generator/2-digit';

/** 随机数工具的 3 位数子页面（含前导零），从随机数页进入，不进导航 */
export const THREE_DIGIT_PATH = '/random-number-generator/3-digit';

/** 随机数工具的 4 位数子页面（含前导零），从随机数页和字符串页进入，不进导航 */
export const FOUR_DIGIT_PATH = '/random-number-generator/4-digit';

/** 随机数工具的 5 位数子页面（含前导零），从随机数页进入，不进导航 */
export const FIVE_DIGIT_PATH = '/random-number-generator/5-digit';

/** 随机数工具的 6 位数子页面（含前导零），从随机数页进入，不进导航 */
export const SIX_DIGIT_PATH = '/random-number-generator/6-digit';

/** 随机数工具的 8 位数子页面（含前导零），从随机数页进入，不进导航 */
export const EIGHT_DIGIT_PATH = '/random-number-generator/8-digit';

/** 骰子工具的 d12（12 面骰）子页面，从骰子页和 DnD 骰子页进入，不进导航 */
export const D12_PATH = '/dice-roller/d12';

/** 骰子工具的 d20 子页面，从骰子页和 DnD 骰子页进入，不进导航 */
export const D20_PATH = '/dice-roller/d20';

/** 骰子工具的 d100（百分骰）子页面，从骰子页和 DnD 骰子页进入，不进导航 */
export const D100_PATH = '/dice-roller/d100';

/** 骰子工具的 2 颗骰子（2d6）子页面，从骰子页进入，不进导航 */
export const TWO_DICE_PATH = '/dice-roller/2-dice';

/** 骰子工具的 3 颗骰子（3d6）子页面，从骰子页进入，不进导航 */
export const THREE_DICE_PATH = '/dice-roller/3-dice';

/** 骰子工具的 4 颗骰子（4d6）子页面，从骰子页进入，不进导航 */
export const FOUR_DICE_PATH = '/dice-roller/4-dice';

/** 骰子工具的 5 颗骰子（5d6）子页面，从骰子页进入，不进导航 */
export const FIVE_DICE_PATH = '/dice-roller/5-dice';

/** 骰子工具的 6 颗骰子（6d6）子页面，从骰子页进入，不进导航 */
export const SIX_DICE_PATH = '/dice-roller/6-dice';

/** 抛硬币工具的固定次数子页面，从抛硬币页进入，不进导航 */
export const COIN_FLIP_PRESETS = [3, 5, 10, 100, 1000] as const;

export function getCoinPresetPath(times: number): string {
  return `/flip-a-coin/${times}-times`;
}

/** 除工具页外，其他需要注册路由和写入 sitemap 的子页面 */
export const EXTRA_TOOL_PATHS: string[] = [
  ...NUMBER_PRESETS.map(getNumberPresetPath),
  TWO_DIGIT_PATH,
  THREE_DIGIT_PATH,
  FOUR_DIGIT_PATH,
  FIVE_DIGIT_PATH,
  SIX_DIGIT_PATH,
  EIGHT_DIGIT_PATH,
  D12_PATH,
  D20_PATH,
  D100_PATH,
  TWO_DICE_PATH,
  THREE_DICE_PATH,
  FOUR_DICE_PATH,
  FIVE_DICE_PATH,
  SIX_DICE_PATH,
  ...COIN_FLIP_PRESETS.map(getCoinPresetPath),
];

export const TOOL_CATEGORIES: ToolCategory[] = ['grouping', 'random', 'classroom', 'games'];

export const ALL_TOOLS: ToolConfig[] = [HOME_TOOL, ...TOOLS];

/** 按分类分组，只返回有工具的分类 */
export function getToolsByCategory(): { category: ToolCategory; tools: ToolConfig[] }[] {
  return TOOL_CATEGORIES.map((category) => ({
    category,
    tools: ALL_TOOLS.filter((tool) => tool.category === category),
  })).filter((group) => group.tools.length > 0);
}

export function getToolById(id: string): ToolConfig | undefined {
  return ALL_TOOLS.find((tool) => tool.id === id);
}

export function getToolPath(tool: ToolConfig): string {
  return tool.slug ? `/${tool.slug}` : '/';
}

/** 相关工具：优先用配置的 related，不足时补同分类工具（不强插跨类首页工具） */
export function getRelatedTools(id: string, limit = 6): ToolConfig[] {
  const current = getToolById(id);
  if (!current) return [];

  const picked = new Map<string, ToolConfig>();
  const add = (tool: ToolConfig | undefined) => {
    if (tool && tool.id !== id && !picked.has(tool.id)) picked.set(tool.id, tool);
  };

  current.related.forEach((relatedId) => add(getToolById(relatedId)));
  ALL_TOOLS.filter((tool) => tool.category === current.category).forEach(add);
  ALL_TOOLS.forEach(add);

  return Array.from(picked.values()).slice(0, limit);
}

/** 严格同类聚类相关工具（用于工具页底部互链，对标 calculator.net #othercalc） */
export function getCategoryRelatedTools(id: string, limit = 12): ToolConfig[] {
  const current = getToolById(id);
  if (!current) return [];

  const sameCategory = ALL_TOOLS.filter((tool) => tool.category === current.category);
  const picked = new Map<string, ToolConfig>();
  const add = (tool: ToolConfig | undefined) => {
    if (
      tool &&
      tool.id !== id &&
      tool.category === current.category &&
      !picked.has(tool.id)
    ) {
      picked.set(tool.id, tool);
    }
  };

  // 1. 先保留人工配置的同分类高相关工具
  current.related.forEach((relatedId) => add(getToolById(relatedId)));

  // 2. 按当前工具在同分类数组中的位置循环向后补齐，确保同类工具均分站内权重
  const currentIndex = sameCategory.findIndex((tool) => tool.id === id);
  const start = currentIndex >= 0 ? currentIndex + 1 : 0;
  for (let offset = 0; offset < sameCategory.length && picked.size < limit; offset += 1) {
    add(sameCategory[(start + offset) % sameCategory.length]);
  }

  return Array.from(picked.values()).slice(0, limit);
}
