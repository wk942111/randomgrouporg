import { randomInt, shuffle } from '@/utils/random';

export type PronounSet = 'they' | 'she' | 'he';

export type HeadcanonCategory =
  | 'habits'
  | 'childhood'
  | 'weaknesses'
  | 'bonds'
  | 'skills'
  | 'fantasy';

export type HeadcanonTone = 'light' | 'humorous' | 'angst' | 'wholesome';

export interface CharacterInput {
  id: string;
  name: string;
  pronouns: PronounSet;
}

export interface HeadcanonTemplate {
  id: string;
  category: HeadcanonCategory;
  tone: HeadcanonTone;
  minChars: 1 | 2;
  template: string;
}

export interface GeneratedHeadcanon {
  uid: string;
  templateId: string;
  category: HeadcanonCategory;
  tone: HeadcanonTone;
  text: string;
  castNames: string[];
}

export const HEADCANON_CATEGORIES: readonly HeadcanonCategory[] = [
  'habits',
  'childhood',
  'weaknesses',
  'bonds',
  'skills',
  'fantasy',
] as const;

export const HEADCANON_TONES: readonly HeadcanonTone[] = [
  'light',
  'humorous',
  'angst',
  'wholesome',
] as const;

export const PRONOUN_OPTIONS: readonly PronounSet[] = ['they', 'she', 'he'] as const;

interface PronounForms {
  sub: string;
  Sub: string;
  obj: string;
  pos: string;
  Pos: string;
  poss: string;
  ref: string;
  is: string;
  was: string;
  has: string;
  does: string;
  isnt: string;
  hasnt: string;
  doesnt: string;
  pluralVerb: boolean;
}

const PRONOUN_MAP: Record<PronounSet, PronounForms> = {
  they: {
    sub: 'they',
    Sub: 'They',
    obj: 'them',
    pos: 'their',
    Pos: 'Their',
    poss: 'theirs',
    ref: 'themselves',
    is: 'are',
    was: 'were',
    has: 'have',
    does: 'do',
    isnt: "aren't",
    hasnt: "haven't",
    doesnt: "don't",
    pluralVerb: true,
  },
  she: {
    sub: 'she',
    Sub: 'She',
    obj: 'her',
    pos: 'her',
    Pos: 'Her',
    poss: 'hers',
    ref: 'herself',
    is: 'is',
    was: 'was',
    has: 'has',
    does: 'does',
    isnt: "isn't",
    hasnt: "hasn't",
    doesnt: "doesn't",
    pluralVerb: false,
  },
  he: {
    sub: 'he',
    Sub: 'He',
    obj: 'him',
    pos: 'his',
    Pos: 'His',
    poss: 'his',
    ref: 'himself',
    is: 'is',
    was: 'was',
    has: 'has',
    does: 'does',
    isnt: "isn't",
    hasnt: "hasn't",
    doesnt: "doesn't",
    pluralVerb: false,
  },
};

interface RawCell {
  category: HeadcanonCategory;
  tone: HeadcanonTone;
  solo: readonly string[];
  duo: readonly string[];
}

/**
 * 264 原创跨题材角色脑洞模板库（6 大类 × 4 档情绪基调 × 每格 11 条）。
 * 支持动态人称代词语法替换（he / she / they）与 1–4 角色动态卡组编排。
 */
const RAW_CELLS: readonly RawCell[] = [
  // ===================== 1. DAILY HABITS (日常习惯) =====================
  {
    category: 'habits',
    tone: 'light',
    solo: [
      '{A} always taps the rim of a mug twice before taking the first sip, claiming it wakes up the flavor.',
      '{A} keeps a pocket notebook divided into three neat columns: errands, overheard phrases, and odd cloud shapes.',
      '{A} refuses to sit with {A:pos} back to a window, even in the quietest neighborhood cafe.',
      '{A} reorganizes nearby pens by height whenever {A:sub} {A:is} deep in thought.',
      '{A} hums an unfinished melody while tying {A:pos} shoes and never remembers where {A:sub} learned it.',
      '{A} folds every paper receipt into a tiny triangle before tucking it into a coat pocket.',
      '{A} checks the weather by stepping outside for ten seconds instead of trusting any forecast.',
      '{A} leaves a single light burning in the hallway at night purely because {A:sub} {A:v:like|likes} the warm reflection on the floor.',
    ],
    duo: [
      'Whenever {A} and {B} walk down a crowded street, {A} instinctively drifts to the outer edge near the road.',
      '{A} always brews a second cup of tea without asking whenever {B} enters the room.',
      '{A} quietly notes how {B} takes {B:pos} coffee and keeps the exact spices tucked on the top shelf.',
    ],
  },
  {
    category: 'habits',
    tone: 'humorous',
    solo: [
      '{A} owns seven identical jackets and still insists each one has a completely different seasonal purpose.',
      '{A} argues out loud with inanimate objects when {A:sub} {A:v:stub|stubs} a toe, then apologizes to the furniture afterward.',
      '{A} sets four alarms five minutes apart, turns off all four in {A:pos} sleep, and somehow wakes up on time anyway.',
      '{A} treats grocery shopping like a tactical heist, complete with a color-coded map of the aisles.',
      '{A} narrates mundane chores like a dramatic radio broadcast whenever {A:sub} {A:v:think|thinks} nobody is listening.',
      '{A} keeps an emergency snack stash in at least three bags and regularly forgets which coat holds the good pretzels.',
      '{A} insists {A:sub} {A:v:hate|hates} gossip yet mysteriously knows every rumor in town before lunchtime.',
      '{A} tries to look mysterious while sipping hot cocoa, immediately ruining the effect with whipped cream on {A:pos} nose.',
    ],
    duo: [
      '{A} and {B} have a silent, years-long rivalry over who can steal the last slice of toast without getting caught.',
      '{A} leaves absurdly specific sticky notes on the fridge solely to watch {B} try to decode them at 7 a.m.',
      'Whenever {B} loses {B:pos} keys, {A} already knows to check the freezer before looking anywhere else.',
    ],
  },
  {
    category: 'habits',
    tone: 'angst',
    solo: [
      '{A} still counts every exit upon entering a room, even years after the danger ended.',
      '{A} packs a small go-bag beside the door and refreshes the water bottle every Sunday without explaining why.',
      '{A} sleeps with one hand curled around a worn charm, waking instantly if the room grows too silent.',
      '{A} writes letters to people {A:sub} can never reach, folds them carefully, and burns them before dawn.',
      '{A} scrubs {A:pos} hands under scalding water whenever an old memory surfaces uninvited.',
      '{A} avoids mirrors right after waking up because {A:sub} {A:v:need|needs} a quiet minute to remember who {A:sub} {A:is} today.',
      '{A} keeps {A:pos} boots laced near the bed out of an old habit of never trusting a peaceful night to last.',
      '{A} memorizes footsteps in the hallway so {A:sub} {A:v:know|knows} who is approaching long before a knock sounds.',
    ],
    duo: [
      '{A} checks {B}\'s pulse softly on the wrist whenever {B} falls asleep after a long mission, just to be certain.',
      '{A} still sets an extra plate at the table on rainy nights, even when {B} {B:is} miles away.',
      'Whenever {B} raises {B:pos} voice in frustration, {A} goes eerily calm and starts tidying the nearest table.',
    ],
  },
  {
    category: 'habits',
    tone: 'wholesome',
    solo: [
      '{A} carries stray birdseed in a coat pocket and knows every sparrow on {A:pos} morning route by a made-up name.',
      '{A} leaves encouraging two-word notes inside library books before returning them.',
      '{A} waters drooping sidewalk plants with the leftover water from {A:pos} canteen.',
      '{A} remembers the exact date everyone around {A:obj} got good news and celebrates the quiet anniversaries.',
      '{A} presses fallen autumn leaves into heavy books to turn them into handmade bookmarks for friends.',
      '{A} always buys an extra pastry at the bakery and passes it to the first tired commuter {A:sub} {A:v:spot|spots}.',
      '{A} keeps a jar of smooth river pebbles on the windowsill, adding one for every day that felt genuinely gentle.',
      '{A} talks softly to houseplants every morning, swearing the ferns lean closer when {A:sub} {A:v:tell|tells} a good story.',
    ],
    duo: [
      '{A} secretly warms {B}\'s scarf near the radiator five minutes before {B} has to leave in winter.',
      'Whenever {A} sees a funny sign or stray cat during the day, {A:sub} {A:v:save|saves} the story specifically to tell {B} over dinner.',
      '{A} gently untangles the headphones {B} always leaves knotted on the desk without ever mentioning it.',
    ],
  },

  // ===================== 2. CHILDHOOD MEMORIES (童年记忆) =====================
  {
    category: 'childhood',
    tone: 'light',
    solo: [
      'As a child, {A} believed thunderstorms were sky giants rearranging heavy oak furniture.',
      '{A} once built a cardboard observatory on the roof and logged forty-two completely invented constellations.',
      '{A} learned to read from old train timetables and still knows the stops along a route {A:sub} {A:has} never ridden.',
      '{A} spent an entire summer trading smooth glass marbles until {A:sub} owned the rarest blue swirl in the district.',
      '{A} kept a shoebox museum of beetle shells, brass buttons, and rusted keys labeled in crooked handwriting.',
      '{A} used to race {A:pos} own shadow down the alley after school, convinced {A:sub} nearly beat it once.',
      '{A} hid a time capsule beneath a crooked pine tree and still wonders if the plastic compass inside works.',
      '{A} first fell in love with maps after tracing the cracks in {A:pos} bedroom ceiling like coastlines.',
    ],
    duo: [
      '{A} and {B} once drew an elaborate chalk treaty on the pavement dividing the yard into two rival kingdoms.',
      '{A} still remembers the exact scraped-knee afternoon when {B} traded a prized sticker to make {A:obj} laugh.',
      'Years before they met properly, {A} and {B} unknowingly watched the same summer fireworks from opposite hills.',
    ],
  },
  {
    category: 'childhood',
    tone: 'humorous',
    solo: [
      'At age seven, {A} tried to tame a neighborhood raccoon with saltine crackers and accidentally started a backyard turf war.',
      '{A} once cut {A:pos} own bangs the night before school photos and told everyone it was an avant-garde fashion choice.',
      '{A} spent three months convinced {A:sub} could teach a goldfish to fetch using a tiny wooden spoon.',
      '{A} climbed into a laundry basket pretending it was a submarine and had to be rescued from the hallway stairs.',
      '{A} traded a brand-new winter glove for a suspiciously shiny rock and still defends the deal as a smart investment.',
      '{A} tried to bake a surprise birthday cake using salt instead of sugar and solemnly ate two slices out of sheer pride.',
      '{A} wore rain boots indoors for an entire month because {A:sub} decided squeaking footsteps sounded heroic.',
      '{A} once attempted to mail a dandelion across the country with no stamp and a crayon-drawn map on the envelope.',
    ],
    duo: [
      'When they were younger, {A} convinced {B} that swallowing watermelon seeds meant a vine would sprout from {B:pos} ears.',
      '{A} still teases {B} about the afternoon they tried to build a treehouse with three planks and zero nails.',
      '{A} and {B} were banned from the same local arcade for a week after loudly cheering for a broken claw machine.',
    ],
  },
  {
    category: 'childhood',
    tone: 'angst',
    solo: [
      '{A} learned to read adult moods by the sound of kitchen cupboards closing before {A:sub} turned eight.',
      '{A} still keeps a faded ticket stub from a trip that was canceled at the last minute and never rescheduled.',
      '{A} grew up packing {A:pos} belongings into a single crate so often that empty shelves still feel safer than full ones.',
      '{A} stopped asking for birthday wishes after one year when nobody remembered the date until the next morning.',
      '{A} taught {A:ref} to mend torn sleeves at age ten because asking for replacements felt like asking for too much.',
      '{A} cannot smell pine smoke without remembering the night {A:sub} left home with only a borrowed coat.',
      '{A} hid under the stairwell during loud holidays, counting heartbeats until the house finally fell quiet.',
      '{A} still remembers the exact lullaby {A:pos} elder hummed, though {A:sub} {A:has} forgotten the face that went with it.',
    ],
    duo: [
      '{A} never told {B} that the chipped compass {A:sub} gave {B:obj} was the last keepsake from {A:pos} childhood home.',
      '{A} grew up promising never to rely on anyone, until {B} quietly proved that staying was not a trap.',
      'Neither {A} nor {B} mentions the winter they both waited at an empty station, yet both still hate the sound of departing trains.',
    ],
  },
  {
    category: 'childhood',
    tone: 'wholesome',
    solo: [
      '{A} learned how to whistle from a retired baker who paid {A:obj} in warm cinnamon twists for sweeping the porch.',
      '{A} still keeps a stitched plush toy tucked in a drawer, patched twice with mismatched thread from a grandparent\'s sewing tin.',
      '{A} remembers falling asleep in the back seat during late drives, pretending to stay asleep just to be carried inside.',
      '{A} spent rainy afternoons building blanket forts with fairy lights and reading adventure novels aloud to the family dog.',
      '{A} planted a cherry pit in a clay pot at age six and still checks on the sapling whenever {A:sub} {A:v:visit|visits} home.',
      '{A} learned every constellation from a chipped glow-in-the-dark star chart taped above {A:pos} bunk bed.',
      '{A} kept every hand-drawn birthday card {A:sub} ever received in a ribbon-tied biscuit tin.',
      '{A} still folds paper boats the exact way an older neighbor showed {A:obj} beside a flooded gutter after summer rain.',
    ],
    duo: [
      '{A} still knows the secret handshake {B} invented during a thunderstorm to keep both of them from getting scared.',
      '{A} kept a folded crayon map {B} drew years ago and still tucks it behind {A:pos} desk calendar.',
      'Every first snowfall reminds {A} of the afternoon {B} shared {B:pos} mittens so they could finish building a lopsided snowman.',
    ],
  },

  // ===================== 3. HIDDEN WEAKNESSES (隐藏弱点) =====================
  {
    category: 'weaknesses',
    tone: 'light',
    solo: [
      '{A} can navigate ancient ruins effortlessly yet loses all sense of direction inside a standard shopping mall.',
      '{A} freezes completely when asked to give an unscripted toast in front of more than five people.',
      '{A} loses every argument the moment the other person offers {A:obj} freshly baked bread.',
      '{A} cannot read a map without physically rotating the paper to face whichever way {A:sub} {A:is} walking.',
      '{A} struggles to say no when someone asks for a small favor with genuine enthusiasm.',
      '{A} gets irrationally flustered when complimented on something {A:sub} actually worked hard on.',
      '{A} overthinks simple two-choice menus for ten minutes and still picks the first item anyway.',
      '{A} immediately drops {A:pos} tough exterior if a stray kitten rubs against {A:pos} ankle.',
    ],
    duo: [
      '{A} acts completely composed around danger, yet a single raised eyebrow from {B} makes {A:obj} confess everything.',
      '{A} pretends not to care about board games, but losing to {B} keeps {A:obj} plotting a rematch for days.',
      '{A} cannot keep a straight face during serious briefings whenever {B} suppresses a cough.',
    ],
  },
  {
    category: 'weaknesses',
    tone: 'humorous',
    solo: [
      '{A} can face down ruthless rivals without blinking, yet runs across the room if a June bug flies near {A:pos} ear.',
      '{A} is physically incapable of winking with just one eye and ends up blinking aggressively like a broken signal lamp.',
      '{A} becomes helplessly gullible before {A:pos} first cup of caffeine and once believed pigeons were battery-powered.',
      '{A} cannot assemble flat-pack furniture without ending up with four mysterious leftover screws and a crooked shelf.',
      '{A} loses all dignity around claw machines, stubbornly burning pocket change for a lopsided plush frog.',
      '{A} tries to whisper conspiratorially and accidentally speaks at normal theatrical volume.',
      '{A} is defeated instantly by overly spicy noodles, stubbornly sweating through the meal while claiming it tastes mild.',
      '{A} forgets {A:pos} own carefully rehearsed excuse the exact second someone asks a follow-up question.',
    ],
    duo: [
      '{A} claims to have iron self-control, yet {B} can bribe {A:obj} into any ridiculous scheme with a single iced pastry.',
      '{A} refuses to admit {A:sub} {A:is} ticklish, a secret {B} weaponizes whenever they argue over the TV remote.',
      '{A} immediately forgets every tactical plan the moment {B} says "trust me, this will be funny."',
    ],
  },
  {
    category: 'weaknesses',
    tone: 'angst',
    solo: [
      '{A} would rather endure a severe injury in silence than risk feeling like a burden to anyone.',
      '{A} equates resting with falling behind, pushing {A:ref} past exhaustion until someone forces {A:obj} to stop.',
      '{A} apologizes preemptively for small mistakes because {A:sub} {A:v:expect|expects} patience to run out without warning.',
      '{A} struggles to accept kindness without quietly calculating what debt {A:sub} might owe in return.',
      '{A} keeps everyone at arm\'s length the moment things start going well, convinced good fortune always collects a price.',
      '{A} remembers every harsh criticism word for word while brushing off praise as polite charity.',
      '{A} freezes whenever two people {A:sub} {A:v:care|cares} about argue, terrified of choosing the wrong side and losing both.',
      '{A} hides {A:pos} deepest fears behind dry humor so nobody thinks to ask if {A:sub} {A:is} truly alright.',
    ],
    duo: [
      '{A}\'s quietest fear is that {B} will one day see past the brave front and decide {A:sub} {A:isnt} worth waiting for.',
      '{A} lets {B} carry the spotlight not out of indifference, but because {A:sub} secretly {A:v:doubt|doubts} {A:sub} {A:v:belong|belongs} beside {B:obj}.',
      'Whenever {B} pulls away for even an afternoon, {A} quietly blames {A:ref} before asking what actually happened.',
    ],
  },
  {
    category: 'weaknesses',
    tone: 'wholesome',
    solo: [
      '{A} cries easily at heartwarming pet commercials and swiftly blames seasonal allergies.',
      '{A} buys way too many tiny souvenirs on trips because every trinket reminds {A:obj} of a different friend.',
      '{A} cannot walk past a street musician without stopping to listen until the very last chord.',
      '{A} tries to give stern pep talks that inevitably soften into warm encouragement halfway through.',
      '{A} always takes the slightly burnt pancake or cracked mug so everyone else gets the nicest one.',
      '{A} gets misty-eyed whenever someone remembers a tiny preference {A:sub} mentioned months ago.',
      '{A} cannot resist adopting the most lopsided potted plant at the market because {A:sub} {A:v:think|thinks} nobody else will pick it.',
      '{A} stays up too late finishing handmade gifts because {A:sub} {A:v:want|wants} every ribbon tied just right.',
    ],
    duo: [
      '{A} cannot stay upset with {B} for more than five minutes once {B} offers a crooked, sheepish grin.',
      '{A} insists {A:sub} {A:v:dislike|dislikes} sentimental traditions, yet secretly melts every time {B} saves {A:obj} a seat.',
      '{A} pretends to groan at {B}\'s terrible puns while secretly writing the best ones down in {A:pos} notebook.',
    ],
  },

  // ===================== 4. EMOTIONAL BONDS (情感羁绊) =====================
  {
    category: 'bonds',
    tone: 'light',
    solo: [
      '{A} still sends postcards to an old mentor every season, even when the replies arrive three months late.',
      '{A} measures trust by whether {A:sub} {A:v:let|lets} someone borrow {A:pos} favorite weathered jacket.',
      '{A} keeps a list of small favors friends did years ago and repays them in unexpectedly thoughtful ways.',
      '{A} has an unspoken truce with a grumpy neighborhood cat that only accepts treats from {A:pos} hand.',
      '{A} remembers the birthdays of friends\' pets more reliably than official holidays.',
      '{A} shows affection by quietly fixing loose hinges, dull blades, or tangled cords around people {A:sub} {A:v:value|values}.',
    ],
    duo: [
      '{A} and {B} can hold an entire silent conversation across a crowded hall using only eyebrow flicks.',
      '{A} instinctively glances at {B} first whenever something absurd happens in the middle of a room.',
      '{A} always saves the window seat for {B} on long train rides without making a fuss about it.',
      '{A} keeps a spare charger and raincoat in {A:pos} pack solely because {B} constantly forgets both.',
      'Whenever {A} cooks a new recipe, {B} is always the first person handed a tasting spoon.',
    ],
  },
  {
    category: 'bonds',
    tone: 'humorous',
    solo: [
      '{A} insists {A:sub} {A:is} a lone wolf while actively organizing everyone\'s carpool schedule and snack rotations.',
      '{A} adopts stray rookies like a reluctant duckling keeper, grumbling the whole time while making sure they eat.',
      '{A} has a fiercely competitive text thread with an old classmate where they only send photos of weirdly shaped vegetables.',
      '{A} pretends to forget friends\' embarrassing stories and then brings them up with laser comedic timing.',
      '{A} gives every close ally a deadpan nickname that sounds insulting at first and somehow turns endearing.',
      '{A} claims to despise group photos, yet secretly frames the blurriest candid ones on {A:pos} shelf.',
    ],
    duo: [
      '{A} and {B} share a single chaotic brain cell whenever left unsupervised in a bookstore or hardware aisle.',
      '{A} acts annoyed by {B}\'s dramatic entrances yet secretly holds the door open to improve the timing.',
      'If {A} starts a questionable dare, {B} does not try to stop {A:obj}—{B} immediately holds {A:pos} coat and records the outcome.',
      '{A} and {B} argue passionately over trivial trivia for twenty minutes, then immediately agree on where to get noodles.',
      '{A} always blames {B} for starting the laughter during formal meetings, even when {A} made the first face.',
    ],
  },
  {
    category: 'bonds',
    tone: 'angst',
    solo: [
      '{A} keeps a torn half of a group photo tucked behind {A:pos} badge, refusing to throw away the memory even after the fallout.',
      '{A} still speaks about a lost ally in the present tense when {A:sub} {A:is} half-asleep.',
      '{A} memorizes the safe houses and emergency numbers of everyone {A:sub} {A:v:love|loves}, bracing for a call that might come at 3 a.m.',
      '{A} once walked away from a treasured friendship to keep that person safe and never explained the real reason.',
      '{A} guards {A:pos} loyalty fiercely because the last person {A:sub} trusted completely used that honesty as leverage.',
      '{A} keeps an unsent apology folded inside {A:pos} wallet, waiting for a courage that never quite arrives.',
    ],
    duo: [
      '{A} would cross a burning bridge for {B} without hesitation, yet still struggles to say "please stay" out loud.',
      '{A} notices the exact tremor in {B}\'s hands after a hard day and stays awake on watch so {B} can finally rest.',
      'Even after a bitter argument, {A} still steps between {B} and danger before {A:pos} conscious mind catches up.',
      '{A} fears outliving {B} more than any rival or catastrophe, though {A:sub} {A:v:disguise|disguises} it as strict tactical caution.',
      '{A} keeps a spare bandage wrapped around {A:pos} wrist ever since the night {B} almost did not make it back.',
    ],
  },
  {
    category: 'bonds',
    tone: 'wholesome',
    solo: [
      '{A} learns how to cook a friend\'s favorite comfort dish whenever that friend is homesick.',
      '{A} walks friends all the way to their porch light and waits until the front door clicks shut before turning around.',
      '{A} keeps a small box of travel trinkets labeled with the names of people who would smile upon seeing them.',
      '{A} remembers to check in on quiet friends two weeks after a rough patch, long after everyone else moves on.',
      '{A} celebrates small victories—like finishing a tough week—as enthusiastically as grand milestones.',
      '{A} gives the kind of steady, unhurried hugs that make people realize how tense their shoulders were.',
    ],
    duo: [
      '{A} falls asleep twice as fast whenever {B} is reading quietly in the same room.',
      '{A} secretly learned {B}\'s favorite childhood song on an acoustic instrument just to play it on a rainy evening.',
      'Whenever {B} doubts {B:ref}, {A} pulls out a mental highlight reel of every brave thing {B} has ever done.',
      '{A} and {B} have a standing Sunday ritual of trading half-finished sketches and warm mugs on the balcony.',
      '{A} adjusts {A:pos} walking pace automatically to match {B}\'s stride without either of them ever noticing.',
    ],
  },

  // ===================== 5. HIDDEN SKILLS (隐藏技能) =====================
  {
    category: 'skills',
    tone: 'light',
    solo: [
      '{A} can identify the exact vintage of almost any mechanical watch just by holding it up to {A:pos} ear.',
      '{A} writes effortless calligraphy with a cheap ballpoint pen whenever {A:sub} {A:v:sign|signs} a delivery slip.',
      '{A} can whistle complex classical melodies cleanly in tune without ever having read sheet music.',
      '{A} knows how to tie seventeen distinct maritime knots and casually uses them to bundle groceries.',
      '{A} can estimate distances and weights within a few percent purely by glancing once.',
      '{A} repairs frayed book bindings in {A:pos} spare time with surgical precision.',
      '{A} can mimic regional accents accurately after hearing a speaker for only five minutes.',
      '{A} folds intricate origami cranes out of candy wrappers during long waiting-room delays.',
    ],
    duo: [
      '{A} taught {B} how to pick a jammed padlock with a hairpin, a skill they now only use for stubborn shed doors.',
      'Without looking, {A} can catch anything {B} tosses across the room—even a set of keys mid-sentence.',
      '{A} and {B} can cook a full three-course meal in a tiny kitchen without bumping elbows once.',
    ],
  },
  {
    category: 'skills',
    tone: 'humorous',
    solo: [
      '{A} possesses terrifyingly accurate coin-flipping aim and can flick a bottle cap into a trash bin from twenty paces.',
      '{A} can juggle four oddly shaped kitchen utensils at once but refuses to explain where {A:sub} learned circus tricks.',
      '{A} speaks fluent bureaucratic jargon and can dismantle an unfair parking ticket in three polite paragraphs.',
      '{A} is an undefeated mini-golf strategist who calculates bank shots off plastic windmills with dead seriousness.',
      '{A} can balance a broomstick upright on {A:pos} chin while carrying on a completely normal conversation.',
      '{A} makes shockingly realistic bird calls that occasionally confuse actual pigeons outside the window.',
      '{A} can speed-fold a fitted bedsheet into a crisp rectangle, an ability {A:pos} friends treat as dark sorcery.',
      '{A} can identify any song from its first half-second drumbeat yet forgets where {A:sub} parked ten minutes ago.',
    ],
    duo: [
      '{A} and {B} run a flawless fake-argument distraction routine that has gotten them out of awkward parties three times.',
      '{A} can instantly tell when {B} is bluffing at cards solely because {B}\'s left foot taps a hidden rhythm.',
      '{A} secretly trained {B} in deadpan improv, turning every mundane errand into a two-person comedy act.',
    ],
  },
  {
    category: 'skills',
    tone: 'angst',
    solo: [
      '{A} can stitch a clean field suture one-handed, a skill {A:sub} {A:v:wish|wishes} {A:sub} had never needed to master.',
      '{A} reads subtle micro-expressions instantly because growing up meant spotting danger before anyone spoke.',
      '{A} can walk across creaking floorboards in dead silence, forgetting that it startles friends in peaceful houses.',
      '{A} remembers how to decode old cipher radio bursts even though the war that used them ended years ago.',
      '{A} can sleep sitting upright for twenty minutes and wake fully alert, yet struggles to sleep eight hours in a soft bed.',
      '{A} knows how to disappear into a crowd within ten seconds, even when nobody is chasing {A:obj} anymore.',
      '{A} can forge {A:pos} own calm heartbeat under pressure while {A:pos} hands quietly shake behind {A:pos} back.',
      '{A} knows how to ration a single loaf of bread for four days and still feels guilty throwing away stale crusts.',
    ],
    duo: [
      '{A} learned silent hand signals just so {A:sub} and {B} could check on each other across hostile rooms without speaking.',
      '{A} knows how to steady {B}\'s breathing during panic attacks by counting slow four-beat taps on {B}\'s sleeve.',
      '{A} can read {B}\'s handwriting even when scribbled in the dark during an evacuation.',
    ],
  },
  {
    category: 'skills',
    tone: 'wholesome',
    solo: [
      '{A} can soothe almost any fussy toddler or nervous rescue dog within two minutes using a low, rhythmic hum.',
      '{A} bakes impossibly flaky sourdough bread from scratch and always shares half the loaf while it is still warm.',
      '{A} can mend a torn plush toy so neatly that the seam looks like an intentional star pattern.',
      '{A} knows basic sign language and regularly learns polite greetings in new languages just to welcome travelers.',
      '{A} can sketch a gentle, flattering portrait of anyone on a café napkin in under three minutes.',
      '{A} grows thriving herbs on the shadiest apartment sill and gifts tiny jars of dried mint to neighbors.',
      '{A} knows how to tune almost any borrowed acoustic guitar by ear before a campfire sing-along.',
      '{A} remembers how to braid intricate ribbons into hair and patiently teaches anyone who asks.',
    ],
    duo: [
      '{A} learned how to press and dry {B}\'s favorite wildflowers into clear resin charms as surprise gifts.',
      '{A} can tell by smell alone when {B}\'s simmering soup needs a pinch of thyme, making them an unbeatable kitchen duo.',
      '{A} patiently taught {B} how to slow-dance in the living room before a formal banquet so {B} would feel confident.',
    ],
  },

  // ===================== 6. FANTASY EASTER EGGS (奇幻彩蛋) =====================
  {
    category: 'fantasy',
    tone: 'light',
    solo: [
      'Compass needles drift three degrees toward {A} whenever {A:sub} {A:is} thinking intently about a distant place.',
      'Streetlamps flicker slightly brighter for half a second whenever {A} passes underneath on a foggy night.',
      '{A}\'s reflection in still rainwater occasionally blinks a fraction of a beat later than {A:sub} {A:does}.',
      'Freshly cut flowers stay vibrant twice as long in any room where {A} leaves {A:pos} coat.',
      'Stray moths and fireflies naturally orbit {A}\'s lantern as if following an invisible tide.',
      'Old brass keys warm slightly in {A}\'s palm, as though recognizing a forgotten lockmaker.',
      '{A} always dreams of a coastal lighthouse {A:sub} {A:has} never visited whenever the moon is new.',
      'Wind chimes outside {A}\'s window ring softly even on still nights right before unexpected visitors arrive.',
    ],
    duo: [
      'Whenever {A} and {B} stand beneath the same roof during a storm, the thunder sounds oddly muted inside.',
      'A tiny static spark jumps harmlessly whenever {A} and {B} accidentally reach for the same teacup.',
      'Both {A} and {B} once spotted the exact same silver fox on opposite sides of the city in the same hour.',
    ],
  },
  {
    category: 'fantasy',
    tone: 'humorous',
    solo: [
      'A tiny, completely benign house spirit follows {A} around solely to hide {A:pos} left sock on Mondays.',
      'Whenever {A} sneezes three times in a row, a nearby potted fern grows a dramatic extra frond overnight.',
      'Fortune cookies always hand {A} suspiciously specific advice about whatever minor errand {A:sub} {A:is} procrastinating on.',
      'Vending machines mysteriously drop an extra snack for {A}, leading friends to suspect {A:sub} made a pact with a snack deity.',
      '{A}\'s shadow occasionally strikes a cooler pose than {A:sub} {A:is} actually standing in.',
      'Crows in the local park bring {A} shiny bottle caps and expect formal nods in exchange.',
      'Dice rolled by {A} land on absurdly dramatic extremes—either miraculous crits or hilarious failures, never average.',
      'Whenever {A} tells a blatant white lie, a nearby kettle whistles even if the stove is off.',
    ],
    duo: [
      'An ancient prophecy technically applies to {A} and {B}, except neither of them realizes it because they skipped the footnote.',
      'Whenever {A} and {B} argue over directions, local stray cats form a tiny committee and stare judgmentally at them.',
      'Enchanted doors swing open politely for {A} and immediately make {B} solve a riddle out of pure mischief.',
    ],
  },
  {
    category: 'fantasy',
    tone: 'angst',
    solo: [
      'Frost traces faint, jagged patterns across nearby glass whenever {A} suppresses grief in silence.',
      '{A} casts a slightly paler shadow on winter nights, a lingering echo of a bargain {A:sub} {A:v:refuse|refuses} to speak about.',
      'Clocks in {A}\'s bedroom occasionally stop at the exact minute {A:sub} lost something irreplaceable.',
      'Silver jewelry tarnishes rapidly against {A}\'s skin, hinting at old magic {A:sub} {A:v:keep|keeps} sealed away.',
      'When {A} stands near deep ocean water, {A:sub} {A:v:hear|hears} faint voices calling a name {A:sub} abandoned long ago.',
      'Old scars along {A}\'s forearm glow faintly like dying embers whenever a storm front rolls in.',
      'Mirrors in abandoned buildings briefly show {A} wearing armor from a lifetime {A:sub} barely {A:v:remember|remembers}.',
      'Every time {A} breaks a vow to {A:ref}, the air around {A:pos} fingertips smells faintly of ozone and ash.',
    ],
    duo: [
      'An invisible red thread of old fate tugs subtly at {A}\'s wrist whenever {B} crosses into real danger.',
      'In every alternate timeline, {A} still finds {B}—even when neither of them remembers how the first promise began.',
      'Whenever {A} whispers {B}\'s name in a dark place, a single distant star flickers like an answered signal.',
    ],
  },
  {
    category: 'fantasy',
    tone: 'wholesome',
    solo: [
      'Tea brewed by {A} always tastes subtly like whichever season the drinker misses most.',
      'Fallen petals drift gently toward {A}\'s footsteps in spring, as if the orchard remembers an old kindness.',
      'Nightmares tend to fade into quiet starlight for anyone napping under a blanket {A} mended.',
      'Tiny glowing dust motes linger around bookshelves {A} reads aloud from after dusk.',
      'Rain clouds reliably hold off for ten extra minutes whenever {A} walks home without an umbrella.',
      'Lost travelers who ask {A} for directions always happen to find a shortcut lined with blooming jasmine.',
      'Warmth lingers in {A}\'s palms like hearthlight, effortlessly thawing chilled fingers in midwinter.',
      'Paper lanterns lit by {A} burn gently until sunrise without ever singeing their parchment.',
    ],
    duo: [
      'Whenever {A} and {B} laugh together outdoors, nearby chimes ring in a soft harmonic chord.',
      'Fireflies gather along the garden path whenever {A} and {B} take an evening walk side by side.',
      'An old wishing fountain once granted {A}\'s quiet wish for a steady companion the exact week {B} arrived in town.',
    ],
  },
];

export const HEADCANON_TEMPLATES: readonly HeadcanonTemplate[] = RAW_CELLS.flatMap((cell) => {
  const soloItems: HeadcanonTemplate[] = cell.solo.map((template, idx) => ({
    id: `${cell.category}-${cell.tone}-s${idx + 1}`,
    category: cell.category,
    tone: cell.tone,
    minChars: 1,
    template,
  }));
  const duoItems: HeadcanonTemplate[] = cell.duo.map((template, idx) => ({
    id: `${cell.category}-${cell.tone}-d${idx + 1}`,
    category: cell.category,
    tone: cell.tone,
    minChars: 2,
    template,
  }));
  return [...soloItems, ...duoItems];
});

export const TOTAL_TEMPLATE_COUNT = HEADCANON_TEMPLATES.length;

function resolveToken(char: CharacterInput, token: string): string {
  const forms = PRONOUN_MAP[char.pronouns];
  if (token.startsWith('v:')) {
    const pair = token.slice(2).split('|');
    if (pair.length === 2) {
      return forms.pluralVerb ? pair[0] : pair[1];
    }
    return pair[0] ?? '';
  }
  switch (token) {
    case 'sub':
      return forms.sub;
    case 'Sub':
      return forms.Sub;
    case 'obj':
      return forms.obj;
    case 'pos':
      return forms.pos;
    case 'Pos':
      return forms.Pos;
    case 'poss':
      return forms.poss;
    case 'ref':
      return forms.ref;
    case 'is':
      return forms.is;
    case 'was':
      return forms.was;
    case 'has':
      return forms.has;
    case 'does':
      return forms.does;
    case 'isnt':
      return forms.isnt;
    case 'hasnt':
      return forms.hasnt;
    case 'doesnt':
      return forms.doesnt;
    default:
      return char.name;
  }
}

/**
 * 动态代词语法替换引擎：支持 {A} / {B} 角色名与 he/she/they 人称与动词单复数一致。
 */
export function renderHeadcanonTemplate(
  template: string,
  primary: CharacterInput,
  secondary?: CharacterInput
): string {
  const charB = secondary ?? primary;
  return template.replace(/\{(A|B)(?::([^}]+))?\}/g, (_match, slot: string, token?: string) => {
    const target = slot === 'A' ? primary : charB;
    if (!token) return target.name;
    return resolveToken(target, token);
  });
}

/**
 * 筛选符合当前分类、情绪基调、角色人数及未剔除列表的模板 ID，并用 Fisher-Yates 洗牌构建无重复卡组。
 */
export function buildShuffledDeck(options: {
  categories: readonly HeadcanonCategory[];
  tone: HeadcanonTone | 'all';
  characterCount: number;
  dismissedIds: ReadonlySet<string>;
}): string[] {
  const catSet = new Set(options.categories);
  const eligible = HEADCANON_TEMPLATES.filter((tpl) => {
    if (catSet.size > 0 && !catSet.has(tpl.category)) return false;
    if (options.tone !== 'all' && tpl.tone !== options.tone) return false;
    if (tpl.minChars > options.characterCount) return false;
    if (options.dismissedIds.has(tpl.id)) return false;
    return true;
  }).map((tpl) => tpl.id);

  return shuffle(eligible);
}

const TEMPLATE_BY_ID = new Map<string, HeadcanonTemplate>(
  HEADCANON_TEMPLATES.map((tpl) => [tpl.id, tpl])
);

export function getTemplateById(id: string): HeadcanonTemplate | undefined {
  return TEMPLATE_BY_ID.get(id);
}

/**
 * 从卡组中渲染一张脑洞卡片：使用 Web Crypto randomInt 在 1–4 名激活角色中无偏选取主角与搭档。
 */
export function instantiateHeadcanon(
  templateId: string,
  activeCharacters: readonly CharacterInput[],
  serial: number
): GeneratedHeadcanon | null {
  const tpl = TEMPLATE_BY_ID.get(templateId);
  if (!tpl || activeCharacters.length === 0) return null;

  const firstIndex = randomInt(activeCharacters.length);
  const primary = activeCharacters[firstIndex];
  let secondary: CharacterInput | undefined;
  const castNames = [primary.name];

  if (tpl.minChars === 2 && activeCharacters.length >= 2) {
    const others = activeCharacters.filter((_, idx) => idx !== firstIndex);
    secondary = others[randomInt(others.length)];
    castNames.push(secondary.name);
  }

  return {
    uid: `${tpl.id}-${serial}-${randomInt(0x7fffffff).toString(36)}`,
    templateId: tpl.id,
    category: tpl.category,
    tone: tpl.tone,
    text: renderHeadcanonTemplate(tpl.template, primary, secondary),
    castNames,
  };
}
