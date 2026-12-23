import { shuffle } from '@/utils/random';

export type SightWordSystem = 'dolch' | 'fry' | 'custom';

export type DolchLevelId =
  | 'dolchPrePrimer'
  | 'dolchPrimer'
  | 'dolchGrade1'
  | 'dolchGrade2'
  | 'dolchGrade3';

export type FryLevelId = 'fryFirst100' | 'frySecond100' | 'fryThird100';

export type BuiltinLevelId = DolchLevelId | FryLevelId;
export type SightWordLevelId = BuiltinLevelId | 'custom';

export interface SightWordCard {
  id: string;
  word: string;
  system: SightWordSystem;
  level: SightWordLevelId;
  sentence: string;
  rank?: number;
}

export const DOLCH_LEVEL_IDS: readonly DolchLevelId[] = [
  'dolchPrePrimer',
  'dolchPrimer',
  'dolchGrade1',
  'dolchGrade2',
  'dolchGrade3',
] as const;

export const FRY_LEVEL_IDS: readonly FryLevelId[] = [
  'fryFirst100',
  'frySecond100',
  'fryThird100',
] as const;

export const DOLCH_WORDS_BY_LEVEL: Record<DolchLevelId, readonly string[]> = {
  // 40 words
  dolchPrePrimer: [
    'a', 'and', 'away', 'big', 'blue', 'can', 'come', 'down', 'find', 'for',
    'funny', 'go', 'help', 'here', 'I', 'in', 'is', 'it', 'jump', 'little',
    'look', 'make', 'me', 'my', 'not', 'one', 'play', 'red', 'run', 'said',
    'see', 'the', 'three', 'to', 'two', 'up', 'we', 'where', 'yellow', 'you',
  ],
  // 52 words
  dolchPrimer: [
    'all', 'am', 'are', 'at', 'ate', 'be', 'black', 'brown', 'but', 'came',
    'did', 'do', 'eat', 'four', 'get', 'good', 'have', 'he', 'into', 'like',
    'must', 'new', 'no', 'now', 'on', 'our', 'out', 'please', 'pretty', 'ran',
    'ride', 'saw', 'say', 'she', 'so', 'soon', 'that', 'there', 'they', 'this',
    'too', 'under', 'want', 'was', 'well', 'went', 'what', 'white', 'who', 'will',
    'with', 'yes',
  ],
  // 41 words
  dolchGrade1: [
    'after', 'again', 'an', 'any', 'as', 'ask', 'by', 'could', 'every', 'fly',
    'from', 'give', 'going', 'had', 'has', 'her', 'him', 'his', 'how', 'just',
    'know', 'let', 'live', 'may', 'of', 'old', 'once', 'open', 'over', 'put',
    'round', 'some', 'stop', 'take', 'thank', 'them', 'then', 'think', 'walk', 'were',
    'when',
  ],
  // 46 words
  dolchGrade2: [
    'always', 'around', 'because', 'been', 'before', 'best', 'both', 'buy', 'call', 'cold',
    'does', "don't", 'fast', 'first', 'five', 'found', 'gave', 'goes', 'green', 'its',
    'made', 'many', 'off', 'or', 'pull', 'read', 'right', 'sing', 'sit', 'sleep',
    'tell', 'their', 'these', 'those', 'upon', 'us', 'use', 'very', 'wash', 'which',
    'why', 'wish', 'work', 'would', 'write', 'your',
  ],
  // 41 words
  dolchGrade3: [
    'about', 'better', 'bring', 'carry', 'clean', 'cut', 'done', 'draw', 'drink', 'eight',
    'fall', 'far', 'full', 'got', 'grow', 'hold', 'hot', 'hurt', 'if', 'keep',
    'kind', 'laugh', 'light', 'long', 'much', 'myself', 'never', 'only', 'own', 'pick',
    'seven', 'shall', 'show', 'six', 'small', 'start', 'ten', 'today', 'together', 'try',
    'warm',
  ],
};

export const FRY_WORDS_BY_LEVEL: Record<FryLevelId, readonly string[]> = {
  // First 100 (ranks 1-100)
  fryFirst100: [
    'the', 'of', 'and', 'a', 'to', 'in', 'is', 'you', 'that', 'it',
    'he', 'was', 'for', 'on', 'are', 'as', 'with', 'his', 'they', 'I',
    'at', 'be', 'this', 'have', 'from', 'or', 'one', 'had', 'by', 'words',
    'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said',
    'there', 'use', 'an', 'each', 'which', 'she', 'do', 'how', 'their', 'if',
    'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so',
    'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look',
    'two', 'more', 'write', 'go', 'see', 'number', 'no', 'way', 'could', 'people',
    'my', 'than', 'first', 'water', 'been', 'call', 'who', 'oil', 'its', 'now',
    'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part',
  ],
  // Second 100 (ranks 101-200)
  frySecond100: [
    'over', 'new', 'sound', 'take', 'only', 'little', 'work', 'know', 'place', 'years',
    'live', 'me', 'back', 'give', 'most', 'very', 'after', 'things', 'our', 'just',
    'name', 'good', 'sentence', 'man', 'think', 'say', 'great', 'where', 'help', 'through',
    'much', 'before', 'line', 'right', 'too', 'means', 'old', 'any', 'same', 'tell',
    'boy', 'follow', 'came', 'want', 'show', 'also', 'around', 'form', 'three', 'small',
    'set', 'put', 'end', 'does', 'another', 'well', 'large', 'must', 'big', 'even',
    'such', 'because', 'turn', 'here', 'why', 'ask', 'went', 'men', 'read', 'need',
    'land', 'different', 'home', 'us', 'move', 'try', 'kind', 'hand', 'picture', 'again',
    'change', 'off', 'play', 'spell', 'air', 'away', 'animal', 'house', 'point', 'page',
    'letter', 'mother', 'answer', 'found', 'study', 'still', 'learn', 'should', 'America', 'world',
  ],
  // Third 100 (ranks 201-300)
  fryThird100: [
    'high', 'every', 'near', 'add', 'food', 'between', 'own', 'below', 'country', 'plant',
    'last', 'school', 'father', 'keep', 'tree', 'never', 'start', 'city', 'earth', 'eyes',
    'light', 'thought', 'head', 'under', 'story', 'saw', 'left', "don't", 'few', 'while',
    'along', 'might', 'close', 'something', 'seem', 'next', 'hard', 'open', 'example', 'begin',
    'life', 'always', 'those', 'both', 'paper', 'together', 'got', 'group', 'often', 'run',
    'important', 'until', 'children', 'side', 'feet', 'car', 'mile', 'night', 'walk', 'white',
    'sea', 'began', 'grow', 'took', 'river', 'four', 'carry', 'state', 'once', 'book',
    'hear', 'stop', 'without', 'second', 'later', 'miss', 'idea', 'enough', 'eat', 'face',
    'watch', 'far', 'Indian', 'really', 'almost', 'let', 'above', 'girl', 'sometimes', 'mountains',
    'cut', 'young', 'talk', 'soon', 'list', 'song', 'being', 'leave', 'family', "it's",
  ],
};

/** Kid-friendly example sentences keyed by lowercase sight word */
const WORD_SENTENCES: Record<string, string> = {
  a: 'I see a bright red kite in the sky.',
  about: 'We read a fun book about ocean animals.',
  above: 'White clouds float high above the hills.',
  add: 'Please add two more blocks to the tower.',
  after: 'We play outside right after lunch.',
  again: 'Let us read that funny story again!',
  air: 'The cool morning air feels fresh.',
  all: 'All the puppies ran across the yard.',
  almost: 'The puzzle is almost finished.',
  along: 'We walked along the sunny garden path.',
  also: 'Maya likes apples and also loves pears.',
  always: 'Always wash your hands before dinner.',
  am: 'I am ready to read my new book.',
  america: 'We found America on the classroom globe.',
  an: 'Leo drew an orange butterfly on his page.',
  and: 'Sam and Mia share a snack together.',
  animal: 'A panda is my favorite forest animal.',
  another: 'May I have another sheet of paper?',
  answer: 'Raise your hand when you know the answer.',
  any: 'Do you have any extra crayons today?',
  are: 'Those sunflowers are taller than me!',
  around: 'The ducklings swam around the quiet pond.',
  as: 'The kitten is as soft as a cloud.',
  ask: 'You can ask the teacher for help anytime.',
  at: 'We meet at the library after school.',
  ate: 'The squirrel ate three crunchy acorns.',
  away: 'The paper boat drifted gently away.',
  back: 'Please put the storybook back on the shelf.',
  be: 'Remember to be kind to every classmate.',
  because: 'We wore boots because the grass was wet.',
  been: 'I have been to the science museum twice.',
  before: 'Brush your teeth before going to sleep.',
  began: 'The music began as the curtain opened.',
  begin: 'Let us begin our five-minute reading game.',
  being: 'Thank you for being such a helpful partner.',
  below: 'Tiny fish swim below the wooden bridge.',
  best: 'Reading together is the best part of our day.',
  better: 'Practice helps you read a little better each day.',
  between: 'The cozy bench sits between two tall oaks.',
  big: 'A big yellow bus stopped at the corner.',
  black: 'A fluffy black cat napped in the sunbeam.',
  blue: 'She painted the calm lake bright blue.',
  book: 'This picture book has colorful maps inside.',
  both: 'Both twins wore matching striped socks.',
  boy: 'The smiling boy flew his green kite.',
  bring: 'Please bring your favorite pencil to class.',
  brown: 'A tiny brown wren perched on the fence.',
  but: 'The trail was steep, but the view was great.',
  buy: 'We went to the market to buy sweet berries.',
  by: 'Sit right by the window to watch the rain.',
  call: 'Grandma will call us after dinner tonight.',
  came: 'A gentle breeze came through the open door.',
  can: 'You can read every card in this deck!',
  car: 'Our red car parked near the playground.',
  carry: 'I can carry this stack of picture books.',
  change: 'Leaves change to gold and orange in autumn.',
  children: 'The children clapped at the end of the play.',
  city: 'Our city has a bright public library.',
  clean: 'Let us keep the reading table neat and clean.',
  close: 'Please close the gate when you come inside.',
  cold: 'Hot cocoa tastes wonderful on a cold day.',
  come: 'Come see the rainbow above the trees!',
  could: 'We could build a fort out of pillows.',
  country: 'Each country has its own flag and songs.',
  cut: 'Use safety scissors to cut along the dotted line.',
  day: 'Today is a bright and cheerful day.',
  did: 'You did a fantastic job reading aloud!',
  different: 'Every snowflake has a different pattern.',
  do: 'What puzzle shall we do next?',
  does: 'Does the little turtle like warm sunlight?',
  "don't": "Don't forget to pack your library book.",
  done: 'Once your homework is done, we can draw.',
  down: 'The red leaves fluttered down to the grass.',
  draw: 'Let us draw a friendly dragon with crayons.',
  drink: 'Drink plenty of cool water after recess.',
  each: 'Each student chose a bright flashcard.',
  earth: 'Trees and oceans make planet Earth special.',
  eat: 'We eat crisp apples at snack time.',
  eight: 'An octopus has eight wiggly arms.',
  end: 'Everyone cheered at the end of the race.',
  enough: 'We have enough clay for the whole table.',
  even: 'Even the shy puppy wagged its tail.',
  every: 'We read for five minutes every morning.',
  example: 'The teacher wrote one clear example on the board.',
  eyes: 'The owl opened its wide golden eyes.',
  face: 'A warm smile lit up her face.',
  fall: 'Pumpkins and apples ripen in the fall.',
  family: 'Our whole family plays board games on Friday.',
  far: 'How far can this paper airplane glide?',
  fast: 'The cheetah can run amazingly fast.',
  father: 'My father reads bedtime chapters every night.',
  feet: 'Warm wool socks keep our feet cozy.',
  few: 'Only a few clouds floated in the sky.',
  find: 'Can you find the hidden star on this page?',
  first: 'First we shuffle the cards, then we read.',
  five: 'Count five colorful shells on the beach.',
  fly: 'Watch the bright butterflies fly over the flowers.',
  follow: 'Follow the stepping stones across the yard.',
  food: 'Fresh fruit is healthy food for growing kids.',
  for: 'I picked these daisies just for you.',
  form: 'The geese form a neat V shape in the sky.',
  found: 'Noah found a smooth pebble by the stream.',
  four: 'A square always has four equal sides.',
  from: 'We got a postcard from Aunt Clara.',
  full: 'The basket is full of ripe peaches.',
  funny: 'The clown told a very funny joke.',
  gave: 'Ben gave his friend a shiny sticker.',
  get: 'Let us get ready for story circle.',
  girl: 'The clever girl solved the riddle quickly.',
  give: 'Give yourself a cheer for learning a new word.',
  go: 'Ready, set, go race to the big oak tree!',
  goes: 'The little train goes over the stone bridge.',
  going: 'We are going to the botanical garden today.',
  good: 'Sharing your toys is a very good habit.',
  got: 'Maya got a gold star for her neat writing.',
  great: 'Working as a team is a great feeling.',
  green: 'A tiny green frog hopped onto the lily pad.',
  group: 'Our reading group meets at the round table.',
  grow: 'Sun and rain help little seeds grow tall.',
  had: 'We had a wonderful picnic in the park.',
  hand: 'Hold my hand when we cross the street.',
  hard: 'She worked hard and learned every spelling word.',
  has: 'The classroom fish tank has three orange fish.',
  have: 'I have a brand-new set of colored pencils.',
  he: 'He smiled when he read the whole sentence.',
  head: 'Put a warm hat on your head in winter.',
  hear: 'Listen closely to hear the songbirds outside.',
  help: 'I love to help water the garden plants.',
  her: 'Ella packed her sketchbook in her backpack.',
  here: 'Your cozy reading cushion is right here.',
  high: 'The yellow balloon drifted high in the breeze.',
  him: 'We passed the soccer ball right to him.',
  his: 'Leo hung his jacket neatly on the hook.',
  hold: 'Hold the flashcard up so everyone can see.',
  home: 'It feels good to come home after a fun trip.',
  hot: 'Wait for the hot soup to cool down first.',
  house: 'Our neighborhood has a cheerful blue house.',
  how: 'Show me how you fold a paper crane.',
  hurt: 'Be careful not to trip and hurt your knee.',
  i: 'I love reading new stories with my class.',
  idea: 'Building a cardboard castle is a clever idea!',
  if: 'If it rains, we will paint indoors.',
  important: 'Practicing a little each day is very important.',
  in: 'The red marbles are in the wooden box.',
  indian: 'We learned about the Indian Ocean in geography class.',
  into: 'The bunny hopped gently into the clover.',
  is: 'This sight word is easy to spot in books.',
  it: 'When you practice a word, you remember it fast.',
  "it's": "It's sunny outside, so let us read on the porch.",
  its: 'The puppy wagged its fluffy tail happily.',
  jump: 'Watch the grasshopper jump over the leaf.',
  just: 'We just finished our first hundred words!',
  keep: 'Keep your flashcards neat inside the pouch.',
  kind: 'Using kind words makes everyone feel welcome.',
  know: 'Now I know how to read that tricky word!',
  land: 'Sea turtles crawl onto the sandy land.',
  large: 'A large friendly whale swam past the boat.',
  last: 'This is the last card in our shuffle deck.',
  later: 'We will paint watercolors later this afternoon.',
  laugh: 'The silly puppet made the whole room laugh.',
  learn: 'We learn something exciting every day at school.',
  leave: 'Please leave your muddy boots by the door.',
  left: 'Turn left at the corner to reach the park.',
  let: 'Let us take turns reading each card aloud.',
  letter: 'I wrote a thank-you letter to Grandpa.',
  life: 'Bees play a busy role in garden life.',
  light: 'The morning light shone through the window.',
  like: 'I like reading books about space rockets.',
  line: 'Stand in a neat line before recess.',
  list: 'We added ten classroom words to our weekly list.',
  little: 'A little ladybug landed on my sleeve.',
  live: 'Beavers live near quiet forest streams.',
  long: 'The giraffe has a remarkably long neck.',
  look: 'Look closely at the letters in this word.',
  made: 'We made paper lanterns for the festival.',
  make: 'Let us make a colorful thank-you card.',
  man: 'The kind mail man waved from the sidewalk.',
  many: 'How many stars can you spot tonight?',
  may: 'May I read the next flashcard aloud?',
  me: 'Please hand the blue marker to me.',
  means: 'A green light means it is safe to go.',
  men: 'Two friendly men planted new trees on our street.',
  might: 'We might spot deer on our morning hike.',
  mile: 'The nature trail loops for one easy mile.',
  miss: 'Do not miss the cheerful puppet show today.',
  more: 'Would you like to practice five more cards?',
  most: 'Most birds sing brightest in the early morning.',
  mother: 'My mother bakes warm cinnamon bread on Sundays.',
  mountains: 'Snowy mountains rose behind the quiet lake.',
  move: 'Move your game piece forward two spaces.',
  much: 'Thank you so much for sharing your book.',
  must: 'Every seed must have water and sunlight.',
  my: 'My favorite reading spot is by the window.',
  myself: 'I can tie my shoelaces all by myself!',
  name: 'Write your name at the top of the worksheet.',
  near: 'Our school sits near a shady park.',
  need: 'We need scissors and glue for this craft.',
  never: 'Never give up when a word feels tricky.',
  new: 'Today we learned three new sight words.',
  next: 'Tap next to reveal the following flashcard.',
  night: 'Fireflies glow softly on a summer night.',
  no: 'There is no rush when practicing your words.',
  not: 'Do not worry if you miss a card once.',
  now: 'Now let us shuffle the deck and try again.',
  number: 'Pick your favorite lucky number from one to ten.',
  of: 'A bowl of fresh strawberries sat on the table.',
  off: 'Turn off the lamp when you leave the room.',
  often: 'These high-frequency words appear very often in books.',
  oil: 'We mixed olive oil and herbs for the bread.',
  old: 'An old oak tree shades the playground bench.',
  on: 'The storybook rests right on your desk.',
  once: 'Once upon a time, a tiny fox found a map.',
  one: 'Read one card at a time at a steady pace.',
  only: 'Only two cards remain in this round!',
  open: 'Open your notebook to a clean fresh page.',
  or: 'Would you like to read Dolch or Fry words?',
  other: 'Flip to the other side to read the sentence.',
  our: 'Our classroom wall displays our favorite poems.',
  out: 'Step out into the sunshine for morning recess.',
  over: 'The playful kitten leaped right over the yarn.',
  own: 'You can add your own weekly spelling words.',
  page: 'Turn the page to discover what happens next.',
  paper: 'Print the flashcards on sturdy white paper.',
  part: 'Each part of the story brings a new clue.',
  people: 'Friendly people waved along the parade route.',
  pick: 'Pick a color to highlight your favorite word.',
  picture: 'Draw a picture to match the sentence.',
  place: 'The cozy reading corner is my favorite place.',
  plant: 'We watered the small tomato plant every morning.',
  play: 'Let us play a quick flashcard matching game.',
  please: 'Please pass the basket of crayons.',
  point: 'Point to each word as you read it aloud.',
  pretty: 'Pretty purple flowers bloom along the fence.',
  pull: 'Pull the red wagon gently up the hill.',
  put: 'Put the known cards into the green pile.',
  ran: 'The playful puppy ran across the soft lawn.',
  read: 'We read ten sight words together before breakfast.',
  really: 'You really zoomed through that deck today!',
  red: 'A bright red cardinal sang in the pine tree.',
  ride: 'I love to ride my bicycle on the park trail.',
  right: 'Raise your right hand if you know this word.',
  river: 'Ducks glided smoothly down the sparkling river.',
  round: 'The full moon looked big and round tonight.',
  run: 'Watch the kids run relays on field day.',
  said: 'The teacher said everyone read clearly today.',
  same: 'Both flashcards belong to the same level.',
  saw: 'We saw a double rainbow after the shower.',
  say: 'Say each sight word clearly as soon as it appears.',
  school: 'Our school library opens early every morning.',
  sea: 'Bright shells washed up from the blue sea.',
  second: 'Take a second look at any tricky word.',
  see: 'I can see the mountains from our porch.',
  seem: 'Long words seem much easier after practice.',
  sentence: 'Read the whole sentence to hear the word in context.',
  set: 'Set the timer to three seconds per card.',
  seven: 'There are seven colorful stripes in a rainbow.',
  shall: 'Shall we try the Grade 2 deck next?',
  she: 'She read all forty Pre-Primer cards smoothly.',
  should: 'We should review missed words one more time.',
  show: 'Show your partner the card and read aloud.',
  side: 'Flip to the back side for an example sentence.',
  sing: 'Let us sing the morning welcome song together.',
  sit: 'Sit comfortably on the carpet for story time.',
  six: 'Six little chicks pecked in the sunny yard.',
  sleep: 'Getting enough sleep helps our brains remember words.',
  small: 'A small bluebird built a tidy nest.',
  so: 'I am so proud of your reading progress!',
  some: 'Let us practice some new words after lunch.',
  something: 'Something exciting is hiding in the treasure box.',
  sometimes: 'Sometimes a short five-minute drill works best.',
  song: 'Our class learned a cheerful counting song.',
  soon: 'You will recognize every card very soon!',
  sound: 'Tap the speaker button to hear the word sound.',
  spell: 'Can you spell this sight word from memory?',
  start: 'Click start to begin a timed flashcard round.',
  state: 'We colored our home state on the map.',
  still: 'Stay still and watch the hummingbird hover.',
  stop: 'Stop at the red sign before crossing.',
  story: 'Every sight word helps unlock a new story.',
  study: 'A short daily study session builds steady confidence.',
  such: 'You did such careful work on your cards!',
  take: 'Take turns reading flashcards with a buddy.',
  talk: 'Let us talk about our favorite storybook hero.',
  tell: 'Tell me which word was easiest to spot.',
  ten: 'Try reading ten cards in a row without pausing.',
  than: 'This pile is bigger than yesterday!',
  thank: 'Thank you for helping tidy the classroom.',
  that: 'That bright star is easy to find.',
  the: 'The sun shines warmly over the meadow.',
  their: 'The children hung their paintings on the wall.',
  them: 'Shuffle the cards and read them aloud.',
  then: 'First listen to the word, then say it back.',
  there: 'There are twenty books on the top shelf.',
  these: 'These flashcards are ready for today.',
  they: 'They cheered when the puzzle was complete.',
  things: 'Books teach us about so many wondrous things.',
  think: 'Think of a fun sentence using this word.',
  this: 'This word pops up on almost every page.',
  those: 'Those yellow tulips grew very tall.',
  thought: 'I thought of a clever riddle for class.',
  three: 'Three little kittens chased a bright ribbon.',
  through: 'Sunlight streamed through the tall pine trees.',
  time: 'It is time for our five-minute word game.',
  to: 'We walked to the park with our notebooks.',
  today: 'How many words shall we master today?',
  together: 'Reading together makes practice twice as fun.',
  too: 'May I read the next flashcard too?',
  took: 'She took a deep breath and read smoothly.',
  tree: 'A cozy wooden swing hangs from the tree.',
  try: 'Try reading the word before tapping the audio.',
  turn: 'Now it is your turn to draw a card!',
  two: 'We have two classic word lists to explore.',
  under: 'The sleepy puppy curled up under the blanket.',
  until: 'Keep practicing until every word feels automatic.',
  up: 'Hold up the card when you know the word.',
  upon: 'Once upon a time, a curious owl loved books.',
  us: 'Come join us for a quick word round!',
  use: 'Use the auto-play timer for brisk sight drills.',
  very: 'You read that tricky card very quickly!',
  walk: 'Let us take a brisk walk around the garden.',
  want: 'Which grade level do you want to try first?',
  warm: 'A warm scarf feels cozy on a chilly walk.',
  was: 'Yesterday was our school reading festival.',
  wash: 'Wash the paintbrushes after art class.',
  watch: 'Watch the clouds drift slowly past the hill.',
  water: 'Cool water keeps the classroom ferns bright green.',
  way: 'Flashing cards daily is a great way to learn.',
  we: 'We love celebrating every mastered word.',
  well: 'You read the entire primer set so well!',
  went: 'Our class went on a nature walk today.',
  were: 'The fireflies were glowing near the pond.',
  what: 'What sight word will appear next?',
  when: 'Smile when you spot a word you know!',
  where: 'Where did the clever squirrel hide its nuts?',
  which: 'Which word list fits your reading goal?',
  while: 'Hum a tune while tidying the desk.',
  white: 'Soft white snow covered the wooden fence.',
  who: 'Who wants to read the very first card?',
  why: 'Ask why the sky turns pink at sunset.',
  will: 'Practice will make these words feel effortless.',
  wish: 'Make a wish when you spot a shooting star.',
  with: 'Read along with your parent or teacher.',
  without: 'Try reading the card without sounding out every letter.',
  words: 'Sight words help young readers glide through books.',
  work: 'Great work completing the whole review pile!',
  world: 'Books open windows to the wide world.',
  would: 'Would you like to print A4 flashcards?',
  write: 'Write each new sight word in your notebook.',
  years: 'That giant redwood has stood for many years.',
  yellow: 'A bright yellow butterfly rested on the daisy.',
  yes: 'Yes, you recognized that word right away!',
  you: 'You are becoming a confident young reader!',
  young: 'Young readers grow stronger with daily practice.',
  your: 'Keep your custom weekly words saved locally.',
};

export function getSentenceForWord(word: string): string {
  const key = word.trim().toLowerCase();
  if (WORD_SENTENCES[key]) {
    return WORD_SENTENCES[key];
  }
  return `Can you spot the word "${word.trim()}" in your favorite book?`;
}

export const DOLCH_CARDS: readonly SightWordCard[] = DOLCH_LEVEL_IDS.flatMap((level) =>
  DOLCH_WORDS_BY_LEVEL[level].map((word, idx) => ({
    id: `${level}-${idx}-${word.toLowerCase()}`,
    word,
    system: 'dolch' as const,
    level,
    sentence: getSentenceForWord(word),
  }))
);

export const FRY_CARDS: readonly SightWordCard[] = FRY_LEVEL_IDS.flatMap((level, levelIdx) =>
  FRY_WORDS_BY_LEVEL[level].map((word, idx) => ({
    id: `${level}-${idx}-${word.toLowerCase()}`,
    word,
    system: 'fry' as const,
    level,
    rank: levelIdx * 100 + idx + 1,
    sentence: getSentenceForWord(word),
  }))
);

export function getBuiltinCardsByLevels(
  system: 'dolch' | 'fry',
  levels: readonly BuiltinLevelId[]
): SightWordCard[] {
  const levelSet = new Set<SightWordLevelId>(levels);
  const source = system === 'dolch' ? DOLCH_CARDS : FRY_CARDS;
  return source.filter((card) => levelSet.has(card.level));
}

export interface CustomWordEntry {
  word: string;
  sentence?: string;
}

export function buildCustomCards(entries: readonly CustomWordEntry[]): SightWordCard[] {
  const seen = new Set<string>();
  const cards: SightWordCard[] = [];
  for (let i = 0; i < entries.length; i++) {
    const cleanWord = entries[i].word.trim().slice(0, 48);
    if (!cleanWord) continue;
    const dedupeKey = cleanWord.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    const customSentence = entries[i].sentence?.trim().slice(0, 180);
    cards.push({
      id: `custom-${dedupeKey}`,
      word: cleanWord,
      system: 'custom',
      level: 'custom',
      sentence: customSentence && customSentence.length > 0 ? customSentence : getSentenceForWord(cleanWord),
    });
  }
  return cards;
}

export function parseCustomWordInput(raw: string): CustomWordEntry[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const entries: CustomWordEntry[] = [];
  for (const line of lines) {
    if (line.includes('|')) {
      const [wordPart, ...rest] = line.split('|');
      const cleanWord = wordPart.trim();
      const sentencePart = rest.join('|').trim();
      if (cleanWord) {
        entries.push({ word: cleanWord, sentence: sentencePart || undefined });
      }
    } else if (line.includes(',')) {
      for (const piece of line.split(',')) {
        const cleanWord = piece.trim();
        if (cleanWord) entries.push({ word: cleanWord });
      }
    } else {
      entries.push({ word: line });
    }
  }
  return entries;
}

/**
 * Build a Fisher-Yates shuffled study deck using Web Crypto randomness.
 * Cards marked as "needs review" receive 2x priority weight so missed sight words
 * return sooner until recognized, while preventing back-to-back duplicates.
 */
export function buildSightWordStudyDeck(
  pool: readonly SightWordCard[],
  recognizedIds: ReadonlySet<string>,
  reviewIds: ReadonlySet<string>,
  reviewOnly = false
): SightWordCard[] {
  const active = pool.filter((card) => {
    if (recognizedIds.has(card.id)) return false;
    if (reviewOnly) return reviewIds.has(card.id);
    return true;
  });

  if (active.length === 0) return [];

  const weighted: SightWordCard[] = [];
  for (const card of active) {
    weighted.push(card);
    if (!reviewOnly && reviewIds.has(card.id)) {
      weighted.push(card);
    }
  }

  const shuffled = shuffle(weighted);
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i].id === shuffled[i - 1].id) {
      const swapIndex = shuffled.findIndex(
        (candidate, idx) => idx > i && candidate.id !== shuffled[i - 1].id
      );
      if (swapIndex !== -1) {
        [shuffled[i], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[i]];
      }
    }
  }
  return shuffled;
}
