import { createPrivateHash } from '@/utils/privateHash';
import { randomInt, shuffle } from '@/utils/random';

export type OtpDynamicId =
  | 'enemiesToLovers'
  | 'childhoodFriends'
  | 'reluctantAllies'
  | 'sharedQuest'
  | 'oppositesAttract'
  | 'fakeDating';

export type OtpToneId = 'fluffy' | 'comedy' | 'mystery' | 'comfort' | 'angst';

export type OtpActStage = 'opening' | 'twist' | 'climax';

export type PronounPresetId = 'they' | 'she' | 'he' | 'custom';

export type GenerationMode = 'cards' | 'threeAct';

export interface PronounSet {
  subject: string;
  object: string;
  possessive: string;
  possessivePronoun: string;
  reflexive: string;
  pluralVerb: boolean;
}

export interface CharacterProfile {
  name: string;
  preset: PronounPresetId;
  pronouns: PronounSet;
}

export interface OtpPromptTemplate {
  id: string;
  dynamic: OtpDynamicId;
  tone: OtpToneId;
  stage: OtpActStage;
  template: string;
}

export interface DrawnOtpCard {
  promptId: string;
  dynamic: OtpDynamicId;
  tone: OtpToneId;
  stage: OtpActStage;
  swapped: boolean;
}

export interface FavoriteOtpItem {
  id: string;
  promptId: string;
  dynamic: OtpDynamicId;
  tone: OtpToneId;
  stage: OtpActStage;
  swapped: boolean;
  text: string;
  charAName: string;
  charBName: string;
  savedAt: number;
}

export interface OtpSharePayload {
  v: 1;
  a: CharacterProfile;
  b: CharacterProfile;
  dynamics: OtpDynamicId[];
  tones: OtpToneId[];
  mode: GenerationMode;
  cards: DrawnOtpCard[];
}

export const OTP_DYNAMICS: readonly OtpDynamicId[] = [
  'enemiesToLovers',
  'childhoodFriends',
  'reluctantAllies',
  'sharedQuest',
  'oppositesAttract',
  'fakeDating',
] as const;

export const OTP_TONES: readonly OtpToneId[] = [
  'fluffy',
  'comedy',
  'mystery',
  'comfort',
  'angst',
] as const;

export const PRONOUN_PRESETS: Record<Exclude<PronounPresetId, 'custom'>, PronounSet> = {
  they: {
    subject: 'they',
    object: 'them',
    possessive: 'their',
    possessivePronoun: 'theirs',
    reflexive: 'themselves',
    pluralVerb: true,
  },
  she: {
    subject: 'she',
    object: 'her',
    possessive: 'her',
    possessivePronoun: 'hers',
    reflexive: 'herself',
    pluralVerb: false,
  },
  he: {
    subject: 'he',
    object: 'him',
    possessive: 'his',
    possessivePronoun: 'his',
    reflexive: 'himself',
    pluralVerb: false,
  },
};

export const OTP_HASH_PREFIX = '#otp=';
export const otpPromptShareHash = createPrivateHash(OTP_HASH_PREFIX, 'otpPromptShare');

type RawPromptRow = readonly [
  id: string,
  dynamic: OtpDynamicId,
  tone: OtpToneId,
  stage: OtpActStage,
  template: string,
];

/**
 * 210 original SFW two-character OTP scene templates:
 * 6 dynamics × 5 tones × 7 prompts per bucket, balanced across 3-Act stages (opening / twist / climax).
 */
const RAW_OTP_PROMPTS: readonly RawPromptRow[] = [
  // ==================== 1. ENEMIES TO LOVERS (35) ====================
  // Fluffy (7)
  ['etl-flu-1', 'enemiesToLovers', 'fluffy', 'opening', '{A} leaves an unsigned thermos of hot tea on {B}\'s desk every Monday, and {B} {bVerb:pretend|pretends} not to recognize the neat handwriting on the lid.'],
  ['etl-flu-2', 'enemiesToLovers', 'fluffy', 'opening', 'When a sudden downpour traps both rivals under the same bookstore awning, {A} wordlessly tilts {aPos} umbrella over {B}\'s sketchbooks first.'],
  ['etl-flu-3', 'enemiesToLovers', 'fluffy', 'twist', '{B} catches {A} defending {bPos} work to a loud critic across the hall, and the sudden silence between them feels warmer than any truce.'],
  ['etl-flu-4', 'enemiesToLovers', 'fluffy', 'twist', 'During a late-night inventory shift, {A} accidentally borrows {B}\'s oversized cardigan and refuses to give it back when {B} {bVerb:laugh|laughs}.'],
  ['etl-flu-5', 'enemiesToLovers', 'fluffy', 'climax', 'After months of trading sharp notes in the margins of shared reports, {A} finally writes a single line asking {B} out for coffee, and {B} {bVerb:circle|circles} yes twice.'],
  ['etl-flu-6', 'enemiesToLovers', 'fluffy', 'climax', '{B} wins their year-long bet and uses the prize to make {A} spend a whole Sunday at the botanical garden with no debate allowed.'],
  ['etl-flu-7', 'enemiesToLovers', 'fluffy', 'opening', 'Every time {A} complains that {B}\'s humming is distracting, {B} {bVerb:switch|switches} to {A}\'s favorite song just to watch {aObj} try not to smile.'],

  // Comedy (7)
  ['etl-com-1', 'enemiesToLovers', 'comedy', 'opening', '{A} and {B} both apply to judge the neighborhood baking contest solely to outvote each other, only to discover they share the exact same absurd taste in frosting.'],
  ['etl-com-2', 'enemiesToLovers', 'comedy', 'opening', 'An office seating chart mix-up assigns {A} and {B} to share a tiny corner desk with one wobbly chair and a single working power outlet.'],
  ['etl-com-3', 'enemiesToLovers', 'comedy', 'twist', '{A} sabotages {B}\'s trivia team by slipping in an obscure history question, unaware that {B} {bVerb:memorize|memorizes} the same niche podcast and answers in two seconds flat.'],
  ['etl-com-4', 'enemiesToLovers', 'comedy', 'twist', 'Trying to prove who is better with animals, {A} and {B} end up chasing an escaped corgi through three blocks of farmers-market stalls while bickering in sync.'],
  ['etl-com-5', 'enemiesToLovers', 'comedy', 'climax', 'Locked in the supply closet by a broken latch, {A} and {B} spend forty minutes ranking their worst past arguments until both are laughing too hard to hear the locksmith.'],
  ['etl-com-6', 'enemiesToLovers', 'comedy', 'climax', '{B} triumphantly unveils a prank presentation meant to embarrass {A}, only for {A} to hijack the remote and turn it into an improvised comedy duet.'],
  ['etl-com-7', 'enemiesToLovers', 'comedy', 'opening', 'Both rivals show up at the costume gala wearing matching half-assembled outfits from the same last-minute thrift shop rack.'],

  // Mystery (7)
  ['etl-mys-1', 'enemiesToLovers', 'mystery', 'opening', '{A} receives an anonymous cipher accusing {B} of stealing an archive key, yet the ink matches a pen only someone in {A}\'s own department owns.'],
  ['etl-mys-2', 'enemiesToLovers', 'mystery', 'opening', 'While investigating a vanished painting from opposite sides of the auction house, {A} and {B} realize their suspect lists point directly at each other.'],
  ['etl-mys-3', 'enemiesToLovers', 'mystery', 'twist', '{B} intercepts a coded message meant to frame {A} and slips the decoded coordinates under {A}\'s door before dawn without leaving a signature.'],
  ['etl-mys-4', 'enemiesToLovers', 'mystery', 'twist', 'Inside a locked clocktower study, {A} finds {B}\'s old notebook filled with careful sketches of the exact symbol {A} {aHas} been hunting for two years.'],
  ['etl-mys-5', 'enemiesToLovers', 'mystery', 'climax', 'With the real culprit sealing the museum exits, {A} and {B} combine their half-solved clues and realize they have been protecting the same witness all along.'],
  ['etl-mys-6', 'enemiesToLovers', 'mystery', 'climax', '{A} confronts {B} on the foggy pier with the missing ledger, only for {B} to reveal the hidden page that clears both of their names.'],
  ['etl-mys-7', 'enemiesToLovers', 'mystery', 'opening', 'A mysterious invitation summons {A} and {B} to an empty manor at midnight, promising the truth behind the scandal that first turned them into rivals.'],

  // Comfort (7)
  ['etl-cmf-1', 'enemiesToLovers', 'comfort', 'opening', '{A} finds {B} sitting alone on the rooftop steps after a brutal review and quietly sets down two bowls of warm noodles without a single sarcastic remark.'],
  ['etl-cmf-2', 'enemiesToLovers', 'comfort', 'opening', 'During a winter blackout, {B} notices {A} shivering in the hallway and offers {aObj} a spare wool blanket and a battery lantern.'],
  ['etl-cmf-3', 'enemiesToLovers', 'comfort', 'twist', 'When {A}\'s voice cracks mid-speech, {B} steps up beside {aObj} with the backup notes {bSub} stayed up proofreading the night before.'],
  ['etl-cmf-4', 'enemiesToLovers', 'comfort', 'twist', '{B} sprains {bPos} ankle on the trail and expects {A} to gloat; instead, {A} {aVerb:carry|carries} both packs and walks at half speed all the way home.'],
  ['etl-cmf-5', 'enemiesToLovers', 'comfort', 'climax', 'Sitting side by side in the quiet infirmary, {A} admits that {B} {bIs} the only person who truly understands the pressure {aSub} {aVerb:carry|carries} every day.'],
  ['etl-cmf-6', 'enemiesToLovers', 'comfort', 'climax', 'After an exhausting tournament finale, {B} wraps a dry towel around {A}\'s shoulders and tells {aObj} that winning never mattered half as much as seeing {aObj} okay.'],
  ['etl-cmf-7', 'enemiesToLovers', 'comfort', 'opening', 'On a stormy train delay, {A} lends {B} {aPos} noise-canceling headphones when {aSub} {aVerb:notice|notices} how overwhelmed {B} looks by the crowd.'],

  // Angst (7)
  ['etl-ang-1', 'enemiesToLovers', 'angst', 'opening', '{A} overhears {B} tell someone else that their rivalry is the only thing keeping {bObj} from giving up on the academy altogether.'],
  ['etl-ang-2', 'enemiesToLovers', 'angst', 'opening', 'After years of clashing over every decision, {A} receives transfer orders and realizes {aSub} cannot bear leaving without telling {B} the truth.'],
  ['etl-ang-3', 'enemiesToLovers', 'angst', 'twist', '{B} takes the blame for a costly mistake {A} made, refusing to meet {A}\'s eyes when {A} {aVerb:demand|demands} to know why.'],
  ['etl-ang-4', 'enemiesToLovers', 'angst', 'twist', 'During a tense argument in the rain, {A} finally asks why {B} always pushes {aObj} away right before things turn honest.'],
  ['etl-ang-5', 'enemiesToLovers', 'angst', 'climax', 'Standing on opposite sides of the departure gate, {A} hands back the cracked compass {B} lost years ago and asks {bObj} to stay one more season.'],
  ['etl-ang-6', 'enemiesToLovers', 'angst', 'climax', '{B} confesses that every sharp word was armor against caring too much, leaving {A} frozen with the realization that {aSub} built the exact same wall.'],
  ['etl-ang-7', 'enemiesToLovers', 'angst', 'opening', 'An old photograph falls out of a library archive, proving {A} and {B}\'s families caused the feud long before either of them ever spoke.'],

  // ==================== 2. CHILDHOOD FRIENDS (35) ====================
  // Fluffy (7)
  ['chf-flu-1', 'childhoodFriends', 'fluffy', 'opening', '{A} still remembers the exact ratio of cinnamon {B} likes in {bPos} cocoa, even after five years of living in different cities.'],
  ['chf-flu-2', 'childhoodFriends', 'fluffy', 'opening', 'While unpacking boxes in {B}\'s new apartment, {A} discovers a shoebox containing every postcard {aSub} ever mailed from summer camp.'],
  ['chf-flu-3', 'childhoodFriends', 'fluffy', 'twist', 'During a neighborhood fireworks show, {B} instinctively reaches for {A}\'s sleeve the same way {bSub} did at age nine—except this time neither lets go.'],
  ['chf-flu-4', 'childhoodFriends', 'fluffy', 'twist', '{A} builds a miniature star projector for {B}\'s ceiling to recreate the backyard constellations they used to name from the treehouse roof.'],
  ['chf-flu-5', 'childhoodFriends', 'fluffy', 'climax', 'Sitting on the squeaky park swings after midnight, {B} admits that every future plan {bSub} ever sketched quietly assumed {A} would be next door.'],
  ['chf-flu-6', 'childhoodFriends', 'fluffy', 'climax', '{A} opens the time capsule they buried ten summers ago and finds {B}\'s crayon note promising to share a bakery someday—right beside a real shop key.'],
  ['chf-flu-7', 'childhoodFriends', 'fluffy', 'opening', 'Every birthday since elementary school, {A} and {B} trade the same battered tin of homemade cookies back and forth with a fresh ribbon.'],

  // Comedy (7)
  ['chf-com-1', 'childhoodFriends', 'comedy', 'opening', '{A} tries to impress a new coworker by acting dignified, until {B} walks in carrying the framed photo of {A}\'s disastrous third-grade recorder solo.'],
  ['chf-com-2', 'childhoodFriends', 'comedy', 'opening', 'Attempting to recreate their favorite childhood pancake recipe without measurements, {A} and {B} coat the entire kitchen ceiling in blueberry batter.'],
  ['chf-com-3', 'childhoodFriends', 'comedy', 'twist', '{B} signs them both up for an amateur tandem bicycle race, forgetting that neither of them has ever agreed on which direction is left under pressure.'],
  ['chf-com-4', 'childhoodFriends', 'comedy', 'twist', 'Their mutual friends hold an intervention because {A} and {B} communicate in three-word inside jokes from twelve years ago that nobody else can decode.'],
  ['chf-com-5', 'childhoodFriends', 'comedy', 'climax', 'Trying to rescue a kite from {A}\'s grandmother\'s apple tree just like old times, {A} and {B} get stranded on the branch and have to call the neighbor\'s ladder truck.'],
  ['chf-com-6', 'childhoodFriends', 'comedy', 'climax', 'At a formal reunion banquet, {A} and {B} accidentally trigger a chain reaction while passing secret snack napkins under the tablecloth like mischievous kids.'],
  ['chf-com-7', 'childhoodFriends', 'comedy', 'opening', '{B} insists {aSub} owes {bObj} three dollars from a middle-school arcade bet and presents an absurdly detailed compound-interest chart over brunch.'],

  // Mystery (7)
  ['chf-mys-1', 'childhoodFriends', 'mystery', 'opening', 'Cleaning out the attic of the old corner store, {A} and {B} uncover a map they drew as kids—only now a real landmark has appeared at the X.'],
  ['chf-mys-2', 'childhoodFriends', 'mystery', 'opening', '{B} returns to their hometown after years away with a brass key identical to the one {A} pulled from the creek bed the summer they turned twelve.'],
  ['chf-mys-3', 'childhoodFriends', 'mystery', 'twist', 'An elderly librarian hands {A} a sealed envelope addressed to both of them, postmarked on the exact day the old lighthouse mysteriously closed.'],
  ['chf-mys-4', 'childhoodFriends', 'mystery', 'twist', '{A} realizes the coded whistle {B} taught {aObj} as a child matches the chime sequence unlocking a hidden cellar beneath the town hall.'],
  ['chf-mys-5', 'childhoodFriends', 'mystery', 'climax', 'Comparing childhood diaries side by side, {A} and {B} notice a missing week neither of them remembers—and a polaroid showing someone watching them.'],
  ['chf-mys-6', 'childhoodFriends', 'mystery', 'climax', 'Beneath the floorboards of their childhood fort, {A} and {B} unearth the stolen heirloom that split their neighborhood in two a decade ago.'],
  ['chf-mys-7', 'childhoodFriends', 'mystery', 'opening', 'Every autumn since they drifted apart, someone has been painting their old secret chalk symbol on the bridge railing where they used to meet.'],

  // Comfort (7)
  ['chf-cmf-1', 'childhoodFriends', 'comfort', 'opening', 'Without needing an explanation, {A} shows up at {B}\'s doorstep with a warm soup pot and the worn puzzle box they always used on rainy afternoons.'],
  ['chf-cmf-2', 'childhoodFriends', 'comfort', 'opening', 'After a sleepless week of exams, {B} falls asleep leaning on {A}\'s shoulder on the porch swing while {A} {aVerb:keep|keeps} reading softly so {bSub} can rest.'],
  ['chf-cmf-3', 'childhoodFriends', 'comfort', 'twist', 'When {A} doubts {aPos} decision to change careers, {B} pulls out a tattered sketchbook proving {A} {aHas} dreamed of this path since age ten.'],
  ['chf-cmf-4', 'childhoodFriends', 'comfort', 'twist', 'A sudden thunderstorm knocks out the power, and {A} calmly guides {B} through their old childhood counting game until the wind dies down.'],
  ['chf-cmf-5', 'childhoodFriends', 'comfort', 'climax', 'Walking home down the quiet lantern-lit street where they grew up, {B} tells {A} that no matter how far life pulls them, {A} still feels like home.'],
  ['chf-cmf-6', 'childhoodFriends', 'comfort', 'climax', '{A} stitches the frayed hem of {B}\'s lucky jacket before {bPos} big audition and reminds {bObj} that {aSub} will be cheering from the front row either way.'],
  ['chf-cmf-7', 'childhoodFriends', 'comfort', 'opening', 'Whenever {B} feels homesick in a new city, {A} calls at midnight just to leave the line open while both make tea in separate kitchens.'],

  // Angst (7)
  ['chf-ang-1', 'childhoodFriends', 'angst', 'opening', '{A} watches {B} laugh with a brand-new circle of friends and realizes {aSub} no longer knows the stories behind {B}\'s newest scars.'],
  ['chf-ang-2', 'childhoodFriends', 'angst', 'opening', 'On the night before {B} moves overseas, {A} rehearses a confession three times in the mirror and still only manages to say safe travels.'],
  ['chf-ang-3', 'childhoodFriends', 'angst', 'twist', '{B} discovers the unsent letter tucked inside a borrowed novel—dated five years ago, right before {A} suddenly stopped visiting.'],
  ['chf-ang-4', 'childhoodFriends', 'angst', 'twist', 'During an overdue reunion at the train station, {A} realizes both of them have been pretending they moved on just to avoid hurting the other.'],
  ['chf-ang-5', 'childhoodFriends', 'angst', 'climax', 'Standing beside the old river wall they promised never to outgrow, {A} finally asks {B} whether they are terrified of losing their friendship or of admitting it changed.'],
  ['chf-ang-6', 'childhoodFriends', 'angst', 'climax', '{B} catches {A}\'s wrist before the last train doors close, whispering that staying silent for ten years was the hardest promise {bSub} ever kept.'],
  ['chf-ang-7', 'childhoodFriends', 'angst', 'opening', 'An old mixtape turns up in {A}\'s glove compartment, bringing back the summer {B} vanished without returning a single call.'],

  // ==================== 3. RELUCTANT ALLIES (35) ====================
  // Fluffy (7)
  ['ral-flu-1', 'reluctantAllies', 'fluffy', 'opening', 'Forced to co-host a community fundraiser, {A} and {B} grudgingly discover that {A}\'s spreadsheets and {B}\'s charm make them unbeatable.'],
  ['ral-flu-2', 'reluctantAllies', 'fluffy', 'opening', '{A} claims {aSub} only brought an extra scarf for {B} because a sneezing partner slows down the stakeout, though {aSub} picked {B}\'s favorite color.'],
  ['ral-flu-3', 'reluctantAllies', 'fluffy', 'twist', 'Halfway through repairing a broken radio tower together, {B} hands {A} the last warm pastry from {bPos} coat pocket without saying a word.'],
  ['ral-flu-4', 'reluctantAllies', 'fluffy', 'twist', 'After weeks of strictly professional handshakes, {A} instinctively catches {B}\'s elbow on an icy stair and forgets to let go once they reach the porch.'],
  ['ral-flu-5', 'reluctantAllies', 'fluffy', 'climax', 'Once their temporary contract officially ends, {B} slides a brand-new partnership proposal across the table—this time with no deadline attached.'],
  ['ral-flu-6', 'reluctantAllies', 'fluffy', 'climax', '{A} insists they are strictly colleagues until {B} asks why {A} already memorized how {bSub} {bVerb:take|takes} {bPos} morning espresso.'],
  ['ral-flu-7', 'reluctantAllies', 'fluffy', 'opening', 'Assigned to share a cramped greenhouse booth at a trade expo, {A} and {B} bond over rescuing a wilted fern from the back storage shelf.'],

  // Comedy (7)
  ['ral-com-1', 'reluctantAllies', 'comedy', 'opening', 'To win a bet against their mutual boss, {A} and {B} have to assemble a notoriously complicated flat-pack display stand using instructions printed in reverse.'],
  ['ral-com-2', 'reluctantAllies', 'comedy', 'opening', 'Paired together as reluctant chaperones for a chaotic school science fair, {A} and {B} spend two hours chasing a runaway baking-soda volcano cart.'],
  ['ral-com-3', 'reluctantAllies', 'comedy', 'twist', 'Undercover at a gourmet tasting event, {A} improvises an extravagant backstory for {B}, forcing {B} to fake expertise in artisanal cheeses on the spot.'],
  ['ral-com-4', 'reluctantAllies', 'comedy', 'twist', '{A} insists on silent hand signals during their mission, but {B} interprets every single gesture as a wildly different lunch order.'],
  ['ral-com-5', 'reluctantAllies', 'comedy', 'climax', 'Both trying to out-bluff a suspicious security guard, {A} and {B} accidentally deliver a synchronized musical-theater alibi so absurd that the guard lets them pass.'],
  ['ral-com-6', 'reluctantAllies', 'comedy', 'climax', 'When their getaway scooter runs out of charge two blocks from the finish line, {A} and {B} have to argue over who pushes while still wearing matching disguises.'],
  ['ral-com-7', 'reluctantAllies', 'comedy', 'opening', 'Forced to share a tiny cabin on a ferry crossing, {A} and {B} draw a masking-tape border down the rug that lasts less than fifteen minutes.'],

  // Mystery (7)
  ['ral-mys-1', 'reluctantAllies', 'mystery', 'opening', 'A rival detective agency hires {A} and an independent archivist {B} to trace the same vanished manuscript—without telling either that the other holds half the cipher.'],
  ['ral-mys-2', 'reluctantAllies', 'mystery', 'opening', '{A} breaks into a sealed conservatory looking for a forged deed and collides straight into {B}, who is already photographing the exact same vault.'],
  ['ral-mys-3', 'reluctantAllies', 'mystery', 'twist', 'When their shared informant disappears mid-call, {A} and {B} realize someone knew about their temporary truce before they even shook hands.'],
  ['ral-mys-4', 'reluctantAllies', 'mystery', 'twist', '{B} spots a hidden watermark on the evidence {A} brought in, proving their respective employers have been feeding both of them doctored files.'],
  ['ral-mys-5', 'reluctantAllies', 'mystery', 'climax', 'Cornered inside a rain-slicked railway depot, {A} has to choose between completing {aPos} original assignment or trusting {B}\'s unverified escape plan.'],
  ['ral-mys-6', 'reluctantAllies', 'mystery', 'climax', 'Unlocking the final safe deposit box together, {A} and {B} uncover a dossier linking their two agencies—and realize neither can walk away alone now.'],
  ['ral-mys-7', 'reluctantAllies', 'mystery', 'opening', 'Each holding one half of a torn boarding pass, {A} and {B} reluctantly agree to board the midnight express to find out who summoned them both.'],

  // Comfort (7)
  ['ral-cmf-1', 'reluctantAllies', 'comfort', 'opening', 'After a narrow escape leaves {B} shaking from adrenaline, {A} pauses the debrief to wrap {bPos} scraped knuckles and brew a quiet pot of mint tea.'],
  ['ral-cmf-2', 'reluctantAllies', 'comfort', 'opening', 'Stuck waiting out a blizzard in an abandoned ranger station, {B} takes first watch by the stove so {A} can finally get four uninterrupted hours of sleep.'],
  ['ral-cmf-3', 'reluctantAllies', 'comfort', 'twist', 'When {A} blames {aRef} for a plan going sideways, {B} interrupts sharply—not to criticize, but to remind {aObj} how many people {aPos} quick thinking saved.'],
  ['ral-cmf-4', 'reluctantAllies', 'comfort', 'twist', '{A} notices {B} hiding a splitting headache during negotiations and smoothly calls a recess so {bSub} can rest in the quiet courtyard.'],
  ['ral-cmf-5', 'reluctantAllies', 'comfort', 'climax', 'By the time the rescue boat arrives at dawn, {A} realizes {B} is the first partner {aSub} {aHas} ever trusted to guard {aPos} blind spot without checking twice.'],
  ['ral-cmf-6', 'reluctantAllies', 'comfort', 'climax', 'Sharing a single bench at the quiet clinic, {B} admits that teaming up with {A} made a terrifying week feel strangely survivable.'],
  ['ral-cmf-7', 'reluctantAllies', 'comfort', 'opening', 'During a tense overnight stakeout in a cramped van, {A} quietly trades {aPos} cushioned seat for {B}\'s stiff folding stool when {bPos} back flares up.'],

  // Angst (7)
  ['ral-ang-1', 'reluctantAllies', 'angst', 'opening', '{A} knows their truce expires the moment the treaty is signed, yet {aSub} keeps finding excuses to stretch the journey by one more day.'],
  ['ral-ang-2', 'reluctantAllies', 'angst', 'opening', 'Both sides warn {B} that trusting {A} will end in betrayal, even as {A} quietly risks {aPos} own standing to keep {B} off the suspect list.'],
  ['ral-ang-3', 'reluctantAllies', 'angst', 'twist', 'A leaked memo makes it look like {A} sold out their safehouse, forcing {B} to decide whether to believe the paper trail or the person beside {bObj}.'],
  ['ral-ang-4', 'reluctantAllies', 'angst', 'twist', '{B} learns that fulfilling {bPos} original oath means handing over the relic {A} fought to protect—and neither can speak a word across the campfire.'],
  ['ral-ang-5', 'reluctantAllies', 'angst', 'climax', 'At the border checkpoint where their alliance ends, {A} drops {aPos} insignia into the snow and asks {B} what happens if they refuse to go back to being strangers.'],
  ['ral-ang-6', 'reluctantAllies', 'angst', 'climax', 'When the council orders them separated permanently, {B} steps forward to testify in {A}\'s defense, knowing it will cost {bObj} everything {bSub} worked for.'],
  ['ral-ang-7', 'reluctantAllies', 'angst', 'opening', '{A} bandages {B}\'s shoulder in dim lantern light, acutely aware that in another week they may be ordered to stand on opposite sides of the negotiation table.'],

  // ==================== 4. SHARED QUEST (35) ====================
  // Fluffy (7)
  ['shq-flu-1', 'sharedQuest', 'fluffy', 'opening', 'On the first morning of their cross-country road trip, {A} hands {B} a hand-drawn map marked not only with quest stops, but with every roadside pie shop along the way.'],
  ['shq-flu-2', 'sharedQuest', 'fluffy', 'opening', 'Camping beneath an unusually bright meteor shower, {A} and {B} trade binoculars and keep a goofy tally of who spots the weirdest constellation first.'],
  ['shq-flu-3', 'sharedQuest', 'fluffy', 'twist', 'While resting in a bustling port town, {B} wins a crooked wooden compass at a market stall and ties it onto {A}\'s backpack strap for good luck.'],
  ['shq-flu-4', 'sharedQuest', 'fluffy', 'twist', '{A} learns how to braid wind-chimes from local reeds just to hang one outside their tent so {B} can sleep to the soft sound on breezy nights.'],
  ['shq-flu-5', 'sharedQuest', 'fluffy', 'climax', 'Reaching the summit overlook at sunrise, {A} realizes the legendary landmark is breathtaking—yet {aSub} {aVerb:spend|spends} the whole golden hour watching {B}\'s grin instead.'],
  ['shq-flu-6', 'sharedQuest', 'fluffy', 'climax', 'With the final artifact safely delivered, {B} unfolds a fresh blank parchment and asks {A} where they should point the compass next.'],
  ['shq-flu-7', 'sharedQuest', 'fluffy', 'opening', 'Every evening on the trail, {A} sketches a tiny doodle of {B} in the corner of their shared field journal to log the day\'s mileage.'],

  // Comedy (7)
  ['shq-com-1', 'sharedQuest', 'comedy', 'opening', '{A} packs an ultra-organized survival kit for every possible emergency, while {B} brings three frying pans, a ukulele, and zero socks.'],
  ['shq-com-2', 'sharedQuest', 'comedy', 'opening', 'A supposedly wise village oracle gives {A} and {B} a riddle so vague that they spend two hours debating whether it means a mountain pass or a noodle shop.'],
  ['shq-com-3', 'sharedQuest', 'comedy', 'twist', 'Trying to barter for passage across a misty river, {A} accidentally trades {B}\'s prized lucky hat for a stubborn pack mule that only obeys {B}\'s whistling.'],
  ['shq-com-4', 'sharedQuest', 'comedy', 'twist', 'An ancient temple puzzle requires two travelers to step in unison, turning {A} and {B}\'s heroic quest into a frantic, off-beat ballroom dance.'],
  ['shq-com-5', 'sharedQuest', 'comedy', 'climax', 'They finally unlock the legendary treasure vault only to find a glowing note from the previous explorer apologizing and leaving behind a recipe book and a rubber duck.'],
  ['shq-com-6', 'sharedQuest', 'comedy', 'climax', 'Outrunning a herd of overly territorial mountain goats, {A} and {B} argue mid-sprint about whose bright idea it was to take the scenic shortcut.'],
  ['shq-com-7', 'sharedQuest', 'comedy', 'opening', '{B} insists {bSub} can read the antique star chart upside down, leading them directly into the middle of a cheerful sheep festival instead of the ruined tower.'],

  // Mystery (7)
  ['shq-mys-1', 'sharedQuest', 'mystery', 'opening', 'Following a trail of brass lanterns through an abandoned observatory, {A} and {B} find a freshly lit candle and two teacups still warm on the desk.'],
  ['shq-mys-2', 'sharedQuest', 'mystery', 'opening', 'Every innkeeper along their expedition route recognizes the emblem on {B}\'s satchel—even though {B} insists {bSub} only bought it at an estate sale last Tuesday.'],
  ['shq-mys-3', 'sharedQuest', 'mystery', 'twist', 'Halfway across the salt flats, {A} notices the mileage stones on their map are shifting overnight, quietly steering them toward an uncharted valley.'],
  ['shq-mys-4', 'sharedQuest', 'mystery', 'twist', '{B} deciphers an inscription carved into a sunken archway and discovers the legend they are chasing was written by someone who knew {A}\'s family name.'],
  ['shq-mys-5', 'sharedQuest', 'mystery', 'climax', 'Inside the clockwork library at the journey\'s end, {A} and {B} realize the lost relic was never a weapon—it is a time-locked message meant specifically for them.'],
  ['shq-mys-6', 'sharedQuest', 'mystery', 'climax', 'As the tide recedes to reveal the hidden causeway, {A} spots footprints ahead of them that match the exact boot tread of their missing guide.'],
  ['shq-mys-7', 'sharedQuest', 'mystery', 'opening', 'A mechanical bird drops a folded brass map into {A}\'s hands at the train platform, refusing to leave until {B} agrees to join the journey.'],

  // Comfort (7)
  ['shq-cmf-1', 'sharedQuest', 'comfort', 'opening', 'After ten miles in soaking rain, {A} gets a crackling campfire going under a stone overhang and insists {B} dry {bPos} boots near the warmest rocks first.'],
  ['shq-cmf-2', 'sharedQuest', 'comfort', 'opening', 'When a sudden rockslide forces them to detour through an unfamiliar pass, {B} keeps up a steady stream of gentle stories to calm {A}\'s nerves in the dark.'],
  ['shq-cmf-3', 'sharedQuest', 'comfort', 'twist', '{A} wakes from a nightmare at camp to find {B} already pouring warm herbal tea, quietly holding space until {A}\'s breathing steadies.'],
  ['shq-cmf-4', 'sharedQuest', 'comfort', 'twist', 'Losing their compass in a river crossing nearly breaks {B}\'s spirit, until {A} points to the clear sky and shows {bObj} how to navigate together by the north star.'],
  ['shq-cmf-5', 'sharedQuest', 'comfort', 'climax', 'Resting on a moss-covered ridge after days of climbing, {A} leans against {B}\'s shoulder and admits that the hardest miles felt lighter simply because they walked them side by side.'],
  ['shq-cmf-6', 'sharedQuest', 'comfort', 'climax', 'Once they reach the sanctuary village, {B} insists on taking a full rest day just to mend their gear and celebrate making it through intact.'],
  ['shq-cmf-7', 'sharedQuest', 'comfort', 'opening', 'Before setting out at dawn, {A} quietly slips an extra pair of wool mittens and honey candies into the front pocket of {B}\'s pack.'],

  // Angst (7)
  ['shq-ang-1', 'sharedQuest', 'angst', 'opening', '{A} reads the final page of the expedition ledger and learns the quest requires one traveler to stay behind to seal the gate—and hides the page from {B}.'],
  ['shq-ang-2', 'sharedQuest', 'angst', 'opening', 'With rations running low in the mountain pass, {B} keeps secretly giving {A} the larger share until {A} catches {bObj} and refuses to eat another bite alone.'],
  ['shq-ang-3', 'sharedQuest', 'angst', 'twist', 'At a forked canyon road, {A} and {B} realize the map leads to two mutually exclusive goals: saving {B}\'s hometown or clearing {A}\'s family name.'],
  ['shq-ang-4', 'sharedQuest', 'angst', 'twist', 'An ancient guardian demands each traveler surrender their dearest memory to cross the bridge, and {A} panics at the thought of forgetting {B}.'],
  ['shq-ang-5', 'sharedQuest', 'angst', 'climax', 'As the stone bridge begins to crumble behind them, {B} refuses to leave {A} on the far ledge, shouting that completing the quest means nothing if they do not finish it together.'],
  ['shq-ang-6', 'sharedQuest', 'angst', 'climax', 'Standing before the glowing sanctuary door, {A} confesses why {aSub} really volunteered for the journey—and begs {B} not to make a quiet sacrifice alone.'],
  ['shq-ang-7', 'sharedQuest', 'angst', 'opening', 'Halfway through their voyage, {B} notices {A}\'s magic lantern dimming every time {A} shields {bObj} from the storm, yet {A} refuses to turn back.'],

  // ==================== 5. OPPOSITES ATTRACT (35) ====================
  // Fluffy (7)
  ['opa-flu-1', 'oppositesAttract', 'fluffy', 'opening', 'Meticulous early-bird {A} starts leaving a warm mug beside sleepy night-owl {B}\'s sketchbook, and {B} leaves tiny ink doodles of {A} on the coaster in return.'],
  ['opa-flu-2', 'oppositesAttract', 'fluffy', 'opening', 'Quiet bookshop archivist {A} agrees to visit loud street-photographer {B}\'s gallery opening, wearing the brightly patterned scarf {B} gifted {aObj}.'],
  ['opa-flu-3', 'oppositesAttract', 'fluffy', 'twist', '{B}, who normally talks a mile a minute, goes completely hushed while watching {A} patiently coax a shy stray kitten out of the garden hedge.'],
  ['opa-flu-4', 'oppositesAttract', 'fluffy', 'twist', 'Practical minimalist {A} builds a colorful custom shelf just to display all the eccentric trinkets and snow globes {B} collects on weekend trips.'],
  ['opa-flu-5', 'oppositesAttract', 'fluffy', 'climax', 'Dancing barefoot in a tidy kitchen while rain taps the window, {A} laughs and admits {B}\'s cheerful chaos is the best routine {aSub} ever broke.'],
  ['shq-opa-6', 'oppositesAttract', 'fluffy', 'climax', '{B} plans a quiet stargazing picnic tailored entirely to {A}\'s love of peaceful spaces, and {A} brings a thermos of {B}\'s wildly sweet spiced cider.'],
  ['opa-flu-7', 'oppositesAttract', 'fluffy', 'opening', 'Stoic watchmaker {A} keeps fixing the squeaky bell on upbeat florist {B}\'s bicycle just as an excuse to linger by the shop counter on Fridays.'],

  // Comedy (7)
  ['opa-com-1', 'oppositesAttract', 'comedy', 'opening', 'Color-coded itinerary planner {A} and spontaneous detour enthusiast {B} attempt to share a single weekend train pass without losing their minds.'],
  ['opa-com-2', 'oppositesAttract', 'comedy', 'opening', 'While trying to assemble a cookbook together, exact-gram baker {A} watches in horror as intuitive chef {B} measures salt by "vibes" and somehow nails it.'],
  ['opa-com-3', 'oppositesAttract', 'comedy', 'twist', 'Forced to swap jobs for a charity fundraiser, soft-spoken {A} has to run {B}\'s booming trivia microphone while {B} attempts to catalog rare manuscripts in dead silence.'],
  ['opa-com-4', 'oppositesAttract', 'comedy', 'twist', '{A} buys a sleek minimalist plant that requires zero fuss, and {B} immediately names it, knits it a tiny sweater, and introduces it to the neighbors.'],
  ['opa-com-5', 'oppositesAttract', 'comedy', 'climax', 'At an escape room, {A}\'s methodical cipher-cracking and {B}\'s chaotic habit of shaking every suspicious lampshade accidentally break the venue\'s speed record.'],
  ['opa-com-6', 'oppositesAttract', 'comedy', 'climax', 'Trying to teach each other their hobbies on a bet, {A} ends up covered in glitter while {B} somehow turns a calm chess game into a full theatrical commentary.'],
  ['opa-com-7', 'oppositesAttract', 'comedy', 'opening', 'Sharing a two-person kayak, {A} charts hydrodynamic angles while {B} pauses every thirty seconds to wave enthusiastically at passing ducks.'],

  // Mystery (7)
  ['opa-mys-1', 'oppositesAttract', 'mystery', 'opening', 'Skeptical forensic accountant {A} and folklore-loving radio host {B} investigate the same haunted lighthouse from opposite hypotheses—and uncover a real smuggling ledger.'],
  ['opa-mys-2', 'oppositesAttract', 'mystery', 'opening', 'An eccentric collector leaves a puzzle box to both rigid curator {A} and free-spirited street magician {B}, stipulating it can only be opened together.'],
  ['opa-mys-3', 'oppositesAttract', 'mystery', 'twist', '{A}\'s strict timeline proves the locked-room theft was impossible, until {B}\'s playful sleight-of-hand demonstration reveals the hidden mirror panel.'],
  ['opa-mys-4', 'oppositesAttract', 'mystery', 'twist', 'While chasing a phantom muralist across the city, {A} realizes {B}\'s seemingly random sketchbook notes actually map out the exact geometric pattern of the clues.'],
  ['opa-mys-5', 'oppositesAttract', 'mystery', 'climax', 'In the candlelit gallery basement, {A}\'s logic and {B}\'s intuition click together just in time to catch the art forger before the midnight courier arrives.'],
  ['opa-mys-6', 'oppositesAttract', 'mystery', 'climax', 'Decoding the final musical box chime, {A} and {B} uncover a hidden vault that neither of their separate worldviews could ever have found alone.'],
  ['opa-mys-7', 'oppositesAttract', 'mystery', 'opening', 'Methodical train dispatcher {A} asks impulsive urban explorer {B} for help when an unlisted midnight carriage appears on the old station timetable.'],

  // Comfort (7)
  ['opa-cmf-1', 'oppositesAttract', 'comfort', 'opening', 'When upbeat {B} finally runs out of energy after taking care of everyone else, quiet {A} turns off the bright lamps and sits beside {bObj} in calm, effortless silence.'],
  ['opa-cmf-2', 'oppositesAttract', 'comfort', 'opening', 'Whenever perfectionist {A} spirals over a tiny flaw, easygoing {B} drags {aObj} out for a five-minute walk to look at clouds until {A}\'s shoulders drop.'],
  ['opa-cmf-3', 'oppositesAttract', 'comfort', 'twist', 'Seeing {A} overwhelmed at a noisy gala, extroverted {B} smoothly invents an urgent balcony errand so both of them can breathe in the cool night air.'],
  ['opa-cmf-4', 'oppositesAttract', 'comfort', 'twist', 'When a critic dismisses {B}\'s whimsical art as unserious, reserved {A} calmly delivers a ten-minute technical breakdown of why {B}\'s craftsmanship is extraordinary.'],
  ['opa-cmf-5', 'oppositesAttract', 'comfort', 'climax', 'Sitting on a quiet park bench with warm pretzels, {B} tells {A} that {aPos} steadiness is the anchor {bSub} never knew {bSub} needed.'],
  ['opa-cmf-6', 'oppositesAttract', 'comfort', 'climax', '{A} thanks {B} for reminding {aObj} that a good life does not have to stay inside tidy margins to feel safe and bright.'],
  ['opa-cmf-7', 'oppositesAttract', 'comfort', 'opening', 'After a long rainy week, {A} irons out a messy stack of receipts for {B}, while {B} fills {A}\'s quiet studio with fresh eucalyptus and warm music.'],

  // Angst (7)
  ['opa-ang-1', 'oppositesAttract', 'angst', 'opening', 'Cautious {A} fears {aSub} will only weigh down adventurous {B}, while {B} secretly worries {bSub} is too loud and reckless for {A}\'s peaceful world.'],
  ['opa-ang-2', 'oppositesAttract', 'angst', 'opening', 'After a sharp misunderstanding about priorities, {A} retreats into icy politeness while {B} goes uncharacteristically quiet—terrifying both of them.'],
  ['opa-ang-3', 'oppositesAttract', 'angst', 'twist', '{B} receives a dream fellowship across the ocean and hesitates to tell {A}, convinced {A} would never uproot a carefully built life for an impulse.'],
  ['opa-ang-4', 'oppositesAttract', 'angst', 'twist', '{A} overhears someone remark that they have nothing in common, and catches {B} staring down at {bPos} hands instead of laughing it off like usual.'],
  ['opa-ang-5', 'oppositesAttract', 'angst', 'climax', 'Standing in the sunlit doorway with a packed suitcase, {A} proves {aSub} can take a leap of faith—just as {B} proves {bSub} is willing to slow down and build roots together.'],
  ['opa-ang-6', 'oppositesAttract', 'angst', 'climax', 'Under the station clock, {B} finally admits that being completely different never scared {bObj}; losing the one person who really sees {bObj} did.'],
  ['opa-ang-7', 'oppositesAttract', 'angst', 'opening', 'Two mismatched coffee mugs sit untouched on the counter after their first real argument, neither knowing how to bridge two opposite ways of apologizing.'],

  // ==================== 6. FAKE DATING (35) ====================
  // Fluffy (7)
  ['fkd-flu-1', 'fakeDating', 'fluffy', 'opening', 'To survive a meddling family wedding weekend, {A} and {B} write down five strict ground rules—and immediately break rule number two by holding hands when nobody is watching.'],
  ['fkd-flu-2', 'fakeDating', 'fluffy', 'opening', 'Practicing their fictional "how we met" story over takeout, {A} and {B} keep sneaking real compliments into the script until both are blushing.'],
  ['fkd-flu-3', 'fakeDating', 'fluffy', 'twist', '{B}\'s grandmother insists on teaching {A} the family pie crust recipe, and {B} realizes watching {A} fit right into the kitchen feels dangerously natural.'],
  ['fkd-flu-4', 'fakeDating', 'fluffy', 'twist', 'After the gala guests leave the veranda, {A} forgets to drop the affectionate nickname {aSub} invented for {B}—and {B} softly asks {aObj} to keep using it.'],
  ['fkd-flu-5', 'fakeDating', 'fluffy', 'climax', 'On the drive home after their cover story succeeds, {A} asks when they are supposed to stage the breakup, and {B} replies that {bSub} never planned on writing that chapter.'],
  ['fkd-flu-6', 'fakeDating', 'fluffy', 'climax', '{B} pulls out the crumpled agreement napkin at a quiet diner and crosses out the word "pretend" with a borrowed pen while {A} smiles across the booth.'],
  ['fkd-flu-7', 'fakeDating', 'fluffy', 'opening', 'Posing for a holiday photo booth strip to convince {A}\'s nosy cousins, {B} cracks a genuine joke that makes {A} laugh so warmly the camera catches something unmistakably real.'],

  // Comedy (7)
  ['fkd-com-1', 'fakeDating', 'comedy', 'opening', '{A} impulsively introduces {B} as {aPos} partner to dodge an awkward blind-date setup, forgetting that {B} is an overcommitted theater nerd who immediately invents a dramatic backstory.'],
  ['fkd-com-2', 'fakeDating', 'comedy', 'opening', 'To qualify for a couples-only cooking workshop prize, {A} and {B} study a flashcard deck of each other\'s trivia in the parking lot ten minutes before check-in.'],
  ['fkd-com-3', 'fakeDating', 'comedy', 'twist', 'During a fiercely competitive dinner-party "How Well Do You Know Your Partner" game, {A} and {B} accidentally beat three genuinely married couples by telepathic guessing.'],
  ['fkd-com-4', 'fakeDating', 'comedy', 'twist', '{A} and {B} realize mid-toast that they told two wildly conflicting versions of their fictional first date—one involving a kayak, the other involving a marching band—and must merge them live.'],
  ['fkd-com-5', 'fakeDating', 'comedy', 'climax', 'Trying to act casually romantic while being interviewed for a local festival newsletter, {A} and {B} end up staging a ludicrously charming debate over who stole whose hoodie first.'],
  ['fkd-com-6', 'fakeDating', 'comedy', 'climax', 'When {A}\'s sister cheerfully announces she already knew they were faking—and was waiting for them to notice they were actually smitten—both freeze mid-bite.'],
  ['fkd-com-7', 'fakeDating', 'comedy', 'opening', 'To win a discounted suite at an overbooked mountain lodge, {A} and {B} pretend to celebrate an anniversary, only to be ambushed by a surprise swan-towel folding class.'],

  // Mystery (7)
  ['fkd-mys-1', 'fakeDating', 'mystery', 'opening', 'Posing as an engaged couple to inspect a notoriously secretive estate auction, {A} and {B} realize another pair of guests is watching them far too closely.'],
  ['fkd-mys-2', 'fakeDating', 'mystery', 'opening', 'Undercover as newlyweds aboard a vintage coastal cruise, {A} and {B} find a warning note slipped beneath their cabin door addressed to their real names.'],
  ['fkd-mys-3', 'fakeDating', 'mystery', 'twist', 'While waltzing through a gilded ballroom to stay near a suspect, {B} whispers a coded clue in {A}\'s ear—and misses a step when {A} pulls {bObj} closer to sell the cover.'],
  ['fkd-mys-4', 'fakeDating', 'mystery', 'twist', 'A suspicious host tests their alibi with rapid-fire personal questions, and {A} answers every detail about {B} so accurately that {B} wonders when {A} noticed.'],
  ['fkd-mys-5', 'fakeDating', 'mystery', 'climax', 'With the forged ring actually concealing a microfilm key, {A} and {B} have to maintain their affectionate cover while outsmarting the thief at the midnight fireworks toast.'],
  ['fkd-mys-6', 'fakeDating', 'mystery', 'climax', 'Once the case closes and their aliases are retired, {A} returns the prop ring box to {B}—only to discover {B} had the real date of their mission engraved inside.'],
  ['fkd-mys-7', 'fakeDating', 'mystery', 'opening', 'Investigating a string of vanished heirlooms at exclusive country-club galas, {A} and {B} sign onto the guest list as an eccentric art-collecting couple.'],

  // Comfort (7)
  ['fkd-cmf-1', 'fakeDating', 'comfort', 'opening', 'Noticing how tense {A} gets around {aPos} critical relatives, {B} squeezes {A}\'s hand under the table and quietly steers every awkward question away with gentle humor.'],
  ['fkd-cmf-2', 'fakeDating', 'comfort', 'opening', 'After a draining charity gala where everyone judged {B}\'s new venture, {A} takes {bObj} to a quiet rooftop terrace and reminds {bObj} how proud anyone would be to stand beside {bObj}.'],
  ['fkd-cmf-3', 'fakeDating', 'comfort', 'twist', 'During a stormy weekend at a family cabin, {A} realizes {B} has been paying attention to every small thing that puts {aObj} at ease, even when no audience is around.'],
  ['fkd-cmf-4', 'fakeDating', 'comfort', 'twist', 'When an intrusive guest corners {B} with rude remarks, {A} steps smoothly to {bPos} side and defends {bObj} with such quiet sincerity that the room goes still.'],
  ['fkd-cmf-5', 'fakeDating', 'comfort', 'climax', 'Sitting on the back porch steps once the party lights dim, {A} tells {B} that pretending to be cared for like this made {aObj} realize {aSub} never wants to settle for less.'],
  ['fkd-cmf-6', 'fakeDating', 'comfort', 'climax', '{B} drapes {bPos} coat over {A}\'s shoulders at the train platform and softly promises that even without a contract, {A} never has to walk into a difficult room alone again.'],
  ['fkd-cmf-7', 'fakeDating', 'comfort', 'opening', 'Before stepping into a stressful alumni banquet, {A} and {B} invent a subtle tap-on-the-wrist signal meaning "rescue me from this conversation right now."'],

  // Angst (7)
  ['fkd-ang-1', 'fakeDating', 'angst', 'opening', '{A} agrees to help {B} through a high-stakes holiday week, quietly dreading the moment {B} goes back to smiling at someone else for real.'],
  ['fkd-ang-2', 'fakeDating', 'angst', 'opening', 'Every time {B} laughs and calls {A} "darling" in front of a crowd, {A} has to remind {aRef} it is only part of the arrangement.'],
  ['fkd-ang-3', 'fakeDating', 'angst', 'twist', 'When an old flame unexpectedly asks {B} for a second chance, {A} offers to end their fake relationship early—even though the words feel like glass.'],
  ['fkd-ang-4', 'fakeDating', 'angst', 'twist', '{B} overhears {A} telling a friend that {aSub} is "just keeping up appearances" and walks away before hearing {A} add that {aSub} fell completely in love along the way.'],
  ['fkd-ang-5', 'fakeDating', 'angst', 'climax', 'On the final night of their agreement, {A} hands back the spare apartment key, until {B} closes {A}\'s fingers around it and asks why they are still pretending it was pretend.'],
  ['fkd-ang-6', 'fakeDating', 'angst', 'climax', 'Standing outside the venue in the falling snow, {B} finally breaks character and asks {A} if any single quiet moment between them meant as much to {A} as it did to {bObj}.'],
  ['fkd-ang-7', 'fakeDating', 'angst', 'opening', 'Crossing off the last day on their shared calendar, {A} realizes returning to polite distance with {B} will hurt far more than the awkward event they tried to avoid.'],
];

export const OTP_PROMPT_BANK: readonly OtpPromptTemplate[] = RAW_OTP_PROMPTS.map(
  ([id, dynamic, tone, stage, template]) => ({
    id,
    dynamic,
    tone,
    stage,
    template,
  }),
);

export const OTP_PROMPT_MAP: ReadonlyMap<string, OtpPromptTemplate> = new Map(
  OTP_PROMPT_BANK.map((item) => [item.id, item]),
);

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function normalizePronouns(preset: PronounPresetId, custom: PronounSet): PronounSet {
  if (preset !== 'custom') {
    return PRONOUN_PRESETS[preset];
  }
  const subject = custom.subject.trim() || 'they';
  const object = custom.object.trim() || 'them';
  const possessive = custom.possessive.trim() || 'their';
  const possessivePronoun = custom.possessivePronoun.trim() || `${possessive}s`;
  const reflexive = custom.reflexive.trim() || `${object}self`;
  return {
    subject,
    object,
    possessive,
    possessivePronoun,
    reflexive,
    pluralVerb: custom.pluralVerb,
  };
}

/**
 * Renders an OTP prompt template with character names, grammatical pronoun inflections,
 * and singular/plural verb agreement.
 */
export function renderOtpPrompt(
  template: string,
  charA: CharacterProfile,
  charB: CharacterProfile,
  swapped: boolean,
  fallbackA = 'Alex',
  fallbackB = 'Jordan',
): string {
  const first = swapped ? charB : charA;
  const second = swapped ? charA : charB;
  const nameA = first.name.trim() || (swapped ? fallbackB : fallbackA);
  const nameB = second.name.trim() || (swapped ? fallbackA : fallbackB);
  const pA = normalizePronouns(first.preset, first.pronouns);
  const pB = normalizePronouns(second.preset, second.pronouns);

  const tokens: Record<string, string> = {
    A: nameA,
    B: nameB,
    aSub: pA.subject,
    bSub: pB.subject,
    ASub: capitalizeFirst(pA.subject),
    BSub: capitalizeFirst(pB.subject),
    aObj: pA.object,
    bObj: pB.object,
    aPos: pA.possessive,
    bPos: pB.possessive,
    APos: capitalizeFirst(pA.possessive),
    BPos: capitalizeFirst(pB.possessive),
    aPoss: pA.possessivePronoun,
    bPoss: pB.possessivePronoun,
    aRef: pA.reflexive,
    bRef: pB.reflexive,
    aIs: pA.pluralVerb ? 'are' : 'is',
    bIs: pB.pluralVerb ? 'are' : 'is',
    aWas: pA.pluralVerb ? 'were' : 'was',
    bWas: pB.pluralVerb ? 'were' : 'was',
    aHas: pA.pluralVerb ? 'have' : 'has',
    bHas: pB.pluralVerb ? 'have' : 'has',
    aDoes: pA.pluralVerb ? 'do' : 'does',
    bDoes: pB.pluralVerb ? 'do' : 'does',
  };

  return template
    .replace(/\{(a|b)Verb:([^|}]+)\|([^}]+)\}/g, (_match, who: string, pluralForm: string, singularForm: string) => {
      const isPlural = who === 'a' ? pA.pluralVerb : pB.pluralVerb;
      return isPlural ? pluralForm : singularForm;
    })
    .replace(/\{([A-Za-z]+)\}/g, (match, key: string) => (key in tokens ? tokens[key] : match));
}

export function filterOtpPrompts(
  dynamics: readonly OtpDynamicId[],
  tones: readonly OtpToneId[],
): OtpPromptTemplate[] {
  const dynSet = new Set(dynamics.length > 0 ? dynamics : OTP_DYNAMICS);
  const toneSet = new Set(tones.length > 0 ? tones : OTP_TONES);
  return OTP_PROMPT_BANK.filter((item) => dynSet.has(item.dynamic) && toneSet.has(item.tone));
}

export function createShuffledDeck(prompts: readonly OtpPromptTemplate[]): string[] {
  return shuffle(prompts.map((item) => item.id));
}

/**
 * Draws N prompts without replacement from a Fisher-Yates shuffled deck.
 * Automatically reshuffles when the remaining deck runs out.
 */
export function drawCardsFromDeck(
  pool: readonly OtpPromptTemplate[],
  currentDeck: readonly string[],
  count: number,
  randomSwap: boolean,
): { cards: DrawnOtpCard[]; nextDeck: string[] } {
  if (pool.length === 0) return { cards: [], nextDeck: [] };
  const poolIds = new Set(pool.map((item) => item.id));
  let deck = currentDeck.filter((id) => poolIds.has(id));
  const pickedIds: string[] = [];
  const targetCount = Math.min(Math.max(1, count), pool.length);

  while (pickedIds.length < targetCount) {
    if (deck.length === 0) {
      const usedSet = new Set(pickedIds);
      const refillCandidates = pool.filter((item) => !usedSet.has(item.id));
      deck = createShuffledDeck(refillCandidates.length > 0 ? refillCandidates : pool);
    }
    const nextId = deck.shift();
    if (nextId && !pickedIds.includes(nextId)) {
      pickedIds.push(nextId);
    }
  }

  const cards: DrawnOtpCard[] = pickedIds
    .map((id) => OTP_PROMPT_MAP.get(id))
    .filter((item): item is OtpPromptTemplate => Boolean(item))
    .map((item) => ({
      promptId: item.id,
      dynamic: item.dynamic,
      tone: item.tone,
      stage: item.stage,
      swapped: randomSwap ? randomInt(2) === 1 : false,
    }));

  return { cards, nextDeck: deck };
}

/**
 * Draws a cohesive 3-Act Chain (Opening -> Twist -> Climax) using Fisher-Yates without replacement.
 */
export function drawThreeActChain(
  pool: readonly OtpPromptTemplate[],
  currentDeck: readonly string[],
  randomSwap: boolean,
): { cards: DrawnOtpCard[]; nextDeck: string[] } {
  if (pool.length === 0) return { cards: [], nextDeck: [] };
  const poolIds = new Set(pool.map((item) => item.id));
  let deck = currentDeck.filter((id) => poolIds.has(id));
  const stages: readonly OtpActStage[] = ['opening', 'twist', 'climax'];
  const chosen: OtpPromptTemplate[] = [];
  const chosenIds = new Set<string>();

  for (const stage of stages) {
    // Prefer unseen prompt from current deck matching this stage
    const deckMatchIdx = deck.findIndex((id) => {
      const p = OTP_PROMPT_MAP.get(id);
      return p && p.stage === stage && !chosenIds.has(id);
    });

    if (deckMatchIdx >= 0) {
      const [id] = deck.splice(deckMatchIdx, 1);
      const item = OTP_PROMPT_MAP.get(id);
      if (item) {
        chosen.push(item);
        chosenIds.add(item.id);
        continue;
      }
    }

    // Fallback: shuffle stage-matching prompts in pool
    const stagePool = pool.filter((p) => p.stage === stage && !chosenIds.has(p.id));
    const fallbackPool = stagePool.length > 0 ? stagePool : pool.filter((p) => !chosenIds.has(p.id));
    if (fallbackPool.length > 0) {
      const picked = shuffle(fallbackPool)[0];
      chosen.push(picked);
      chosenIds.add(picked.id);
      deck = deck.filter((id) => id !== picked.id);
    }
  }

  // Keep consistent lead across a 3-act sequence unless user swaps individual act
  const chainSwapped = randomSwap ? randomInt(2) === 1 : false;
  const cards: DrawnOtpCard[] = chosen.map((item, idx) => ({
    promptId: item.id,
    dynamic: item.dynamic,
    tone: item.tone,
    stage: stages[idx] ?? item.stage,
    swapped: chainSwapped,
  }));

  return { cards, nextDeck: deck };
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(token: string): string {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeOtpSharePayload(payload: OtpSharePayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function decodeOtpSharePayload(token: string): OtpSharePayload | null {
  try {
    const raw = JSON.parse(fromBase64Url(token)) as Partial<OtpSharePayload>;
    if (raw.v !== 1 || !raw.a || !raw.b || !Array.isArray(raw.cards)) {
      return null;
    }
    const validDynamics = Array.isArray(raw.dynamics)
      ? raw.dynamics.filter((d): d is OtpDynamicId => OTP_DYNAMICS.includes(d as OtpDynamicId))
      : [];
    const validTones = Array.isArray(raw.tones)
      ? raw.tones.filter((t): t is OtpToneId => OTP_TONES.includes(t as OtpToneId))
      : [];
    const validCards = raw.cards
      .filter((c): c is DrawnOtpCard => Boolean(c && typeof c.promptId === 'string' && OTP_PROMPT_MAP.has(c.promptId)))
      .slice(0, 5);
    if (validCards.length === 0) return null;

    return {
      v: 1,
      a: raw.a,
      b: raw.b,
      dynamics: validDynamics.length > 0 ? validDynamics : [...OTP_DYNAMICS],
      tones: validTones.length > 0 ? validTones : [...OTP_TONES],
      mode: raw.mode === 'threeAct' ? 'threeAct' : 'cards',
      cards: validCards,
    };
  } catch {
    return null;
  }
}
