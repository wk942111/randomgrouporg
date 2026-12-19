import { randomInt, shuffle } from '@/utils/random';

export type RaceId =
  | 'human'
  | 'elf'
  | 'dwarf'
  | 'halfling'
  | 'dragonborn'
  | 'gnome'
  | 'halfElf'
  | 'halfOrc'
  | 'tiefling';

export type RaceFilter = 'any' | RaceId;

export type AgeGroupId = 'young' | 'adult' | 'middleAged' | 'elder';

export type ScenePresetId = 'tavern' | 'town' | 'wilderness' | 'royalCourt' | 'guild';

export type AttitudeTierId = 'hostile' | 'indifferent' | 'neutral' | 'friendly' | 'loyal';

export type AttitudeFilter = 'any' | AttitudeTierId;

export type LockableField =
  | 'name'
  | 'raceAndAge'
  | 'occupation'
  | 'attitude'
  | 'trait'
  | 'voice'
  | 'goal'
  | 'secret';

export interface NpcLocks {
  name: boolean;
  raceAndAge: boolean;
  occupation: boolean;
  attitude: boolean;
  trait: boolean;
  voice: boolean;
  goal: boolean;
  secret: boolean;
}

export interface GeneratedNpc {
  id: string;
  name: string;
  race: RaceId;
  ageGroup: AgeGroupId;
  ageYears: number;
  scene: ScenePresetId;
  occupation: string;
  socialTier: string;
  attitude: AttitudeTierId;
  trait: string;
  voice: string;
  goal: string;
  secret: string;
  notes: string;
}

export interface AttitudeMeta {
  id: AttitudeTierId;
  dcLabel: string;
  badgeClass: string;
  dotClass: string;
  activeSegmentClass: string;
}

interface WeightedTextEntry {
  text: string;
  tier?: string;
  scenes: Partial<Record<ScenePresetId, number>>;
}

export const SRD_RACES: readonly RaceId[] = [
  'human',
  'elf',
  'dwarf',
  'halfling',
  'dragonborn',
  'gnome',
  'halfElf',
  'halfOrc',
  'tiefling',
] as const;

export const AGE_GROUPS: readonly AgeGroupId[] = [
  'young',
  'adult',
  'middleAged',
  'elder',
] as const;

export const SCENE_PRESETS: readonly ScenePresetId[] = [
  'tavern',
  'town',
  'wilderness',
  'royalCourt',
  'guild',
] as const;

export const ATTITUDE_TIERS: readonly AttitudeMeta[] = [
  {
    id: 'hostile',
    dcLabel: 'DC 20+',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    activeSegmentClass: 'bg-rose-600 text-white border-rose-600',
  },
  {
    id: 'indifferent',
    dcLabel: 'DC 15',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    activeSegmentClass: 'bg-amber-600 text-white border-amber-600',
  },
  {
    id: 'neutral',
    dcLabel: 'DC 12',
    badgeClass: 'bg-neutral-100 text-neutral-700 border-neutral-300',
    dotClass: 'bg-neutral-500',
    activeSegmentClass: 'bg-neutral-700 text-white border-neutral-700',
  },
  {
    id: 'friendly',
    dcLabel: 'DC 10',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    activeSegmentClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  {
    id: 'loyal',
    dcLabel: 'DC 5',
    badgeClass: 'bg-primary-50 text-primary-700 border-primary-200',
    dotClass: 'bg-primary-600',
    activeSegmentClass: 'bg-primary-600 text-white border-primary-600',
  },
] as const;

export const ATTITUDE_META_MAP: Record<AttitudeTierId, AttitudeMeta> = {
  hostile: ATTITUDE_TIERS[0],
  indifferent: ATTITUDE_TIERS[1],
  neutral: ATTITUDE_TIERS[2],
  friendly: ATTITUDE_TIERS[3],
  loyal: ATTITUDE_TIERS[4],
};

export const DEFAULT_LOCKS: NpcLocks = {
  name: false,
  raceAndAge: false,
  occupation: false,
  attitude: false,
  trait: false,
  voice: false,
  goal: false,
  secret: false,
};

const AGE_RANGES: Record<RaceId, Record<AgeGroupId, [number, number]>> = {
  human: { young: [18, 26], adult: [27, 44], middleAged: [45, 62], elder: [63, 82] },
  elf: { young: [45, 110], adult: [111, 340], middleAged: [341, 560], elder: [561, 720] },
  dwarf: { young: [35, 65], adult: [66, 175], middleAged: [176, 275], elder: [276, 345] },
  halfling: { young: [20, 34], adult: [35, 78], middleAged: [79, 118], elder: [119, 148] },
  dragonborn: { young: [15, 24], adult: [25, 48], middleAged: [49, 66], elder: [67, 80] },
  gnome: { young: [35, 70], adult: [71, 210], middleAged: [211, 340], elder: [341, 460] },
  halfElf: { young: [20, 38], adult: [39, 95], middleAged: [96, 142], elder: [143, 178] },
  halfOrc: { young: [14, 22], adult: [23, 42], middleAged: [43, 58], elder: [59, 73] },
  tiefling: { young: [18, 28], adult: [29, 52], middleAged: [53, 74], elder: [75, 96] },
};

const RACE_NAMES: Record<RaceId, { first: readonly string[]; last: readonly string[] }> = {
  human: {
    first: [
      'Alden', 'Bram', 'Clara', 'Dorian', 'Elena', 'falk', 'Garrick', 'Helena',
      'Ivor', 'Joss', 'Kira', 'Lukas', 'Maren', 'Nolan', 'Orla', 'Rowan', 'Sera', 'Tamsin',
    ].map((n) => n.charAt(0).toUpperCase() + n.slice(1)),
    last: [
      'Ashford', 'Blackwood', 'Briar', 'Caskey', 'Dunmore', 'Fairchild', 'Greaves', 'Holloway',
      'Kestrel', 'Langley', 'Mercer', 'Northcott', 'Redfern', 'Sutton', 'Thorn', 'Vane',
    ],
  },
  elf: {
    first: [
      'Aelar', 'Caelynn', 'Erevan', 'Faelar', 'Galinndan', 'Ielenia', 'Lia', 'Mialee',
      'Naivara', 'Quarion', 'Sariel', 'Soveliss', 'Theren', 'Valanthe', 'Varis', 'Xanaphia',
    ],
    last: [
      'Amastacia', 'Galanodel', 'Holimion', 'Ilphelkiir', 'Liadon', 'Meliamne', 'Naïlo',
      'Siannodel', 'Xiloscient', 'Moonwhisper', 'Starbreeze', 'Silverfrond', 'Dawnpetal', 'Oakhaven',
    ],
  },
  dwarf: {
    first: [
      'Adrik', 'Baern', 'Brynja', 'Darrak', 'Eberk', 'Falkrunn', 'Gardain', 'Helja',
      'Kildrak', 'Liftrasa', 'Mardred', 'Orsik', 'Rurik', 'Torbera', 'Tordek', 'Vistra',
    ],
    last: [
      'Balderk', 'Battlehammer', 'Brawnanvil', 'Dankil', 'Fireforge', 'Frostbeard', 'Gorunn',
      'Holderhek', 'Ironfist', 'Loderr', 'Lutgehr', 'Rumnaheim', 'Strakeln', 'Torunn', 'Ungart',
    ],
  },
  halfling: {
    first: [
      'Alton', 'Andry', 'Bree', 'Cade', 'Callie', 'Corrin', 'Eldon', 'Jillian',
      'Lavinia', 'Lyle', 'Merla', 'Milo', 'Osborn', 'Perrin', 'Roscoe', 'Verna',
    ],
    last: [
      'Brushgather', 'Goodbarrel', 'Greenbottle', 'High-Hill', 'Hilltopple', 'Leagallow',
      'Tealeaf', 'Thorngage', 'Tosscobble', 'Underbough', 'Bramblefoot', 'Kettlewhistle', 'Pebblebrook', 'Warmhearth',
    ],
  },
  dragonborn: {
    first: [
      'Arjhan', 'Akra', 'Balasar', 'Biri', 'Donaar', 'Farideh', 'Ghesh', 'Harann',
      'Kriv', 'Medrash', 'Nala', 'Pandjed', 'Rhogar', 'Sora', 'Tarhun', 'Thava',
    ],
    last: [
      'Clethtinthiallor', 'Daardendrian', 'Delmirev', 'Drachedandion', 'Fenkenkabradon',
      'Kepeshkmolik', 'Kerrhylon', 'Kimbatuul', 'Linxakasendalor', 'Myastan', 'Nemmonis', 'Norixius', 'Shestendeliath', 'Turnuroth',
    ],
  },
  gnome: {
    first: [
      'Alston', 'Bimpnottin', 'Boddynock', 'Breena', 'Dimble', 'Ellyjobell', 'Fonkin', 'Gimble',
      'Lilli', 'Nissa', 'Oda', 'Orla', 'Roondar', 'Seebo', 'Sindri', 'Zook',
    ],
    last: [
      'Beren', 'Daergel', 'Folkor', 'Garrick', 'Nackle', 'Murnig', 'Ningel', 'Raulnor',
      'Scheppen', 'Timbers', 'Turen', 'Cogspinner', 'Copperkettle', 'Sparklegem',
    ],
  },
  halfElf: {
    first: [
      'Alistair', 'Caelum', 'Daria', 'Elara', 'Fenn', 'Isabeau', 'Kaelen', 'Lyra',
      'Mirelle', 'Nevin', 'Riven', 'Selene', 'Talia', 'Theris', 'Vesper', 'Wren',
    ],
    last: [
      'Alderbrook', 'Bellamy', 'Crestfall', 'Duskwalker', 'Evenwood', 'Fallow', 'Graywind',
      'Larkspur', 'Morningside', 'Oakhart', 'Ravencrest', 'Silversong', 'Vale', 'Wintermere',
    ],
  },
  halfOrc: {
    first: [
      'Baggi', 'Dench', 'Emen', 'Feng', 'Gell', 'Henk', 'Holg', 'Kansif',
      'Mhurren', 'Neega', 'Ovak', 'Ront', 'Shautha', 'Sutha', 'Thokk', 'Vola',
    ],
    last: [
      'Ashbreaker', 'Bonecrusher', 'Cragjaw', 'Duskfang', 'Grimhide', 'Ironbrow', 'Redtusk',
      'Rocksplitter', 'Scarback', 'Stonefist', 'Stormtusk', 'Thornscar', 'Wolfborn', 'Wreckhand',
    ],
  },
  tiefling: {
    first: [
      'Akmenos', 'Amnon', 'Barakas', 'Bryseis', 'Damakos', 'Ekemon', 'Kallista', 'Lerissa',
      'Makaria', 'Mordai', 'Nemeia', 'Orianna', 'Pelaios', 'Rieta', 'Therai', 'Verity',
    ],
    last: [
      'Art', 'Carrion', 'Chant', 'Creed', 'Despair', 'Excellence', 'Hope', 'Ideal',
      'Music', 'Nowhere', 'Open', 'Poetry', 'Quest', 'Reverence', 'Sorrow', 'Temerity',
    ],
  },
};

const OCCUPATIONS: readonly WeightedTextEntry[] = [
  { text: 'Innkeeper & Alehouse Owner', tier: 'Commoner', scenes: { tavern: 6, town: 2 } },
  { text: 'Barkeep & Rumor Broker', tier: 'Commoner', scenes: { tavern: 6, guild: 2 } },
  { text: 'Traveling Minstrel', tier: 'Artisan', scenes: { tavern: 5, town: 2, royalCourt: 2 } },
  { text: 'Off-Duty Caravan Guard', tier: 'Mercenary', scenes: { tavern: 5, wilderness: 4, town: 2 } },
  { text: 'Dice-Table Hustler', tier: 'Underworld', scenes: { tavern: 5, guild: 3 } },
  { text: 'Blacksmith & Farrier', tier: 'Artisan', scenes: { town: 6, tavern: 2 } },
  { text: 'Apothecary & Herbalist', tier: 'Artisan', scenes: { town: 5, wilderness: 3 } },
  { text: 'Harbor Tax Collector', tier: 'Official', scenes: { town: 6, royalCourt: 2 } },
  { text: 'Relic Pawnbroker', tier: 'Merchant', scenes: { town: 5, guild: 4 } },
  { text: 'Town Watch Sergeant', tier: 'Official', scenes: { town: 6, tavern: 2 } },
  { text: 'Borderland Scout & Tracker', tier: 'Ranger', scenes: { wilderness: 6, tavern: 2 } },
  { text: 'Wandering Cartographer', tier: 'Scholar', scenes: { wilderness: 6, guild: 3, tavern: 2 } },
  { text: 'Waystation Stablehand', tier: 'Commoner', scenes: { wilderness: 5, town: 2 } },
  { text: 'Exiled Hermit Botanist', tier: 'Scholar', scenes: { wilderness: 6 } },
  { text: 'Bounty Hunter on a Cold Trail', tier: 'Mercenary', scenes: { wilderness: 5, tavern: 3, guild: 3 } },
  { text: 'Royal Herald & Protocol Keeper', tier: 'Court Official', scenes: { royalCourt: 6 } },
  { text: 'Minor Noble Envoy', tier: 'Nobility', scenes: { royalCourt: 6, town: 2 } },
  { text: 'Court Astrologer', tier: 'Scholar', scenes: { royalCourt: 6, guild: 2 } },
  { text: 'Palace Sommelier & Steward', tier: 'Retainer', scenes: { royalCourt: 6, tavern: 2 } },
  { text: 'Magistrate Clerk', tier: 'Official', scenes: { royalCourt: 5, town: 4 } },
  { text: 'Guild Quartermaster', tier: 'Faction Officer', scenes: { guild: 6, town: 2 } },
  { text: 'Arcane Archivist & Scribe', tier: 'Scholar', scenes: { guild: 6, royalCourt: 2 } },
  { text: 'Smuggler Quartermaster', tier: 'Underworld', scenes: { guild: 6, tavern: 3 } },
  { text: 'Artificer Apprentice', tier: 'Artisan', scenes: { guild: 5, town: 3 } },
  { text: 'Contract Negotiator & Fixer', tier: 'Faction Officer', scenes: { guild: 6, tavern: 3, royalCourt: 2 } },
];

const DISTINCTIVE_TRAITS: readonly string[] = [
  'Silver streak cutting through the left eyebrow and soot-stained knuckles',
  'Wears three mismatched brass rings on the thumb and taps them when thinking',
  'Always carries a cracked brass pocket compass that never points north',
  'Faint crescent burn scar along the jawline hidden behind a high collar',
  'Heterochromatic eyes—one pale hazel, one bright amber—and ink-blotched cuffs',
  'Braids small copper bells into hair that chime softly before every sentence',
  'Missing the tip of the left ear and wears a heavy wool cloak even indoors',
  'Polishes an ornate monocle with a silk handkerchief whenever stalling for time',
  'Smells faintly of crushed cloves, cedar smoke, and dry parchment',
  'Keeps a carved wooden raven perched atop a gnarled walking cane',
  'Has a neat geometric tattoo peeking out below the right wrist cuff',
  'Perpetually chewing candied ginger root from a dented tin box',
  'Wears a faded signet ring turned inward toward the palm',
  'Freckled across the bridge of the nose with unusually long, manicured fingers',
  'Carries a leather satchel overflowing with wax-sealed scrolls and twine',
  'Distinctive crooked grin with one gold-capped canine tooth',
  'Cloak hem is stitched with waterproof oilcloth and dried road mud',
  'Wears spectacles held together with fine silver wire and green wax',
  'Heavy iron key hangs visibly on a frayed hemp cord around the neck',
  'Always perches on the edge of a chair with boots angled toward the nearest exit',
  'Broad-shouldered stance with a slight limp in the right knee during damp weather',
  'Keeps tiny vials of colored sand clipped neatly along a leather belt',
  'Fingers stained purple from berry dye or alchemical reagents',
  'Wears an immaculate embroidered vest over noticeably patched traveling trousers',
];

const VOICES_AND_MANNERISMS: readonly string[] = [
  'Low, gravelly baritone; pauses mid-sentence to wipe a glass or table surface',
  'Crisp, rapid-fire cadence; counts points on fingers while leaning forward',
  'Soft, conspiratorial whisper; glances over both shoulders before naming anyone',
  'Warm theatrical drawl; peppers everyday speech with old sailor proverbs',
  'Clipped military precision; never uses contractions and stands rigidly upright',
  'Airy, distracted hum; frequently loses track of names and invents nicknames',
  'Cheerful sing-song lilt; ends serious warnings with an unsettlingly bright smile',
  'Hoarse, breathless rasp; clears throat twice before answering direct questions',
  'Measured aristocratic purr; slowly folds hands together whenever challenged',
  'Booming laugh that arrives a beat too late, followed by sudden deadpan silence',
  'Gentle scholarly stammer that vanishes completely when discussing a specialty',
  'Dry, deadpan monotone; delivers biting sarcasm without changing expression',
  'Breezy streetwise slang; clicks tongue softly whenever a price sounds unfair',
  'Slow, deliberate rhythm; repeats the last three words of the party’s question',
  'Nervous, high-pitched chatter; constantly adjusts collar or cuffs while lying',
  'Sonorous storyteller voice; gestures widely as if painting maps in the air',
  'Short, blunt two-word answers unless offered coin, ale, or genuine respect',
  'Polite, overly formal phrasing; bows slightly even when refusing a request',
  'Grumpy muttering under the breath before delivering surprisingly helpful advice',
  'Melodic accent with rolled consonants; hums four bars of a tavern tune when bored',
  'Sharp, interrogative tone; answers almost every question with another question',
  'Calm, soothing bedside cadence; maintains unbroken eye contact while speaking',
  'Excitable, breathless rush; interrupts self with tangents about local folklore',
  'Quiet, weary sigh before each reply as if carrying a decade of unpaid favors',
];

const SURFACE_GOALS: readonly string[] = [
  'Hire discreet escorts to move a sealed crate before moonrise without alerting the watch',
  'Collect an overdue gambling debt from a local merchant who suddenly vanished',
  'Track down a rare medicinal herb rumored to grow along the old aqueduct',
  'Find a reliable courier willing to deliver a sealed letter across the border',
  'Buy back a family heirloom pawned off during last winter’s famine',
  'Learn who has been spreading rumors that threaten an upcoming guild contract',
  'Secure a quiet table and eavesdrop on a visiting envoy’s bodyguards',
  'Recruit fresh hands to clear giant rats or bandits out of a storage cellar',
  'Verify the authenticity of a tarnished silver map fragment before paying for it',
  'Arrange safe passage out of town for a younger sibling before dawn',
  'Win tonight’s high-stakes dice round to cover next month’s dock fees',
  'Locate a missing supply wagon last spotted near the fog-shrouded milestone',
  'Persuade a stubborn magistrate to sign a trade charter before the festival closes',
  'Identify which rival artisan has been undercutting prices with counterfeit goods',
  'Obtain a harmless-looking alchemical catalyst restricted by city ordinance',
  'Gather eyewitness stories about strange lights seen above the ruined watchtower',
  'Trade local gossip and safe-house directions in exchange for fresh news from the capital',
  'Find someone brave enough to retrieve a dropped ledger from a flooded basement',
  'Maintain impeccable appearances at court while concealing a sudden cash shortage',
  'Test whether the adventuring party is trustworthy enough for a much larger job',
  'Recover a prized hound or pack mule that bolted into the pine ridge at dusk',
  'Broker a quiet truce between two feuding tavern regulars before blood is spilled',
  'Acquire an invitation to tomorrow night’s masquerade banquet by any subtle means',
  'Decode three lines of archaic script copied from a tavern cellar cornerstone',
];

const HIDDEN_SECRETS: readonly WeightedTextEntry[] = [
  { text: 'Runs a hidden cellar tunnel beneath the hearth used to smuggle fugitives out of town', scenes: { tavern: 6, guild: 3 } },
  { text: 'Quietly slips sleeping draughts into the drinks of tax inspectors who ask too many questions', scenes: { tavern: 6, town: 2 } },
  { text: 'Recognizes one of the party members from an old bounty poster kept locked behind the bar', scenes: { tavern: 5, town: 3, wilderness: 2 } },
  { text: 'Holds the genuine deed to this tavern, stolen from a disgraced minor noble ten years ago', scenes: { tavern: 6, royalCourt: 2 } },
  { text: 'Secretly feeds coded patrol schedules to a local thieves’ crew in exchange for protection', scenes: { town: 6, guild: 4 } },
  { text: 'Is actually the runaway heir of a rival merchant house living under a forged charter', scenes: { town: 5, royalCourt: 4, tavern: 2 } },
  { text: 'Kept a cursed silver locket pulled from a shipwreck and hears faint whispers at night', scenes: { town: 5, wilderness: 3 } },
  { text: 'Witnessed a council member bribing a bandit captain and has been terrified ever since', scenes: { town: 5, royalCourt: 5 } },
  { text: 'Knows the exact location of a sunken shrine—and deliberately drew the map upside down', scenes: { wilderness: 6, guild: 3 } },
  { text: 'Made a desperate bargain with a woodland fey to survive last winter and owes a favor soon', scenes: { wilderness: 6 } },
  { text: 'Left an old adventuring company behind after pocketing a share of dungeon gold', scenes: { wilderness: 5, tavern: 4 } },
  { text: 'Is tracking a monstrous predator not to slay it, but to protect its hidden nest from poachers', scenes: { wilderness: 6 } },
  { text: 'Forged the royal wax seal on an active trade edict and must replace the document before audits', scenes: { royalCourt: 6, town: 2 } },
  { text: 'Passes whispered court intelligence to a foreign ambassador to pay off blackmail', scenes: { royalCourt: 6, guild: 3 } },
  { text: 'Quietly swapped a poisoned goblet at last month’s banquet and knows the true culprit', scenes: { royalCourt: 6 } },
  { text: 'Belongs to a secret loyalist faction preparing to expose a corrupt regent', scenes: { royalCourt: 6, guild: 2 } },
  { text: 'Skims rare spell components from the guild vault to fund an unlicensed arcane workshop', scenes: { guild: 6, town: 2 } },
  { text: 'Is an undercover auditor sent by the grandmaster to uncover who is leaking contracts', scenes: { guild: 6, royalCourt: 2 } },
  { text: 'Owes an impossible blood-oath debt to a rival syndicate that could call it in tonight', scenes: { guild: 6, tavern: 3 } },
  { text: 'Hid a stolen cipher book inside a hollow beam in the meeting hall two nights ago', scenes: { guild: 6 } },
  { text: 'Has been anonymously paying a widow’s rent out of guilt over a botched job years ago', scenes: { town: 4, tavern: 4, guild: 2 } },
  { text: 'Carries a fake identity paper—their real name is still spoken in hushed tones along the frontier', scenes: { wilderness: 4, tavern: 4, guild: 3 } },
  { text: 'Possesses a single genuine Sending Stone linked to a mysterious benefactor who rarely speaks', scenes: { royalCourt: 4, guild: 5, town: 2 } },
  { text: 'Intends to disappear on the dawn ferry with a lockbox of borrowed guild coin unless stopped', scenes: { tavern: 4, town: 4, guild: 4 } },
];

function pickRandom<T>(items: readonly T[], exclude?: Set<T>): T {
  const pool = exclude && exclude.size > 0 ? items.filter((item) => !exclude.has(item)) : items;
  const source = pool.length > 0 ? pool : items;
  return source[randomInt(source.length)];
}

function pickWeighted(
  entries: readonly WeightedTextEntry[],
  scene: ScenePresetId,
  excludeTexts?: Set<string>
): WeightedTextEntry {
  const filtered =
    excludeTexts && excludeTexts.size > 0
      ? entries.filter((entry) => !excludeTexts.has(entry.text))
      : entries;
  const source = filtered.length > 0 ? filtered : entries;

  let totalWeight = 0;
  const weights = source.map((entry) => {
    const w = entry.scenes[scene] ?? 1;
    totalWeight += w;
    return w;
  });

  let roll = randomInt(totalWeight);
  for (let i = 0; i < source.length; i++) {
    roll -= weights[i];
    if (roll < 0) return source[i];
  }
  return source[source.length - 1];
}

export function generateNameForRace(race: RaceId, excludeNames?: Set<string>): string {
  const { first, last } = RACE_NAMES[race];
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = `${first[randomInt(first.length)]} ${last[randomInt(last.length)]}`;
    if (!excludeNames || !excludeNames.has(candidate)) {
      return candidate;
    }
  }
  return `${first[randomInt(first.length)]} ${last[randomInt(last.length)]}`;
}

export function generateAgeForRace(race: RaceId, ageGroup: AgeGroupId): number {
  const [min, max] = AGE_RANGES[race][ageGroup];
  return min + randomInt(max - min + 1);
}

function makeNpcId(): string {
  return `npc-${randomInt(0x7fffffff).toString(36)}-${randomInt(0x7fffffff).toString(36)}`;
}

export interface GenerateNpcOptions {
  raceFilter: RaceFilter;
  scene: ScenePresetId;
  attitudeFilter: AttitudeFilter;
  previous?: GeneratedNpc | null;
  locks?: NpcLocks;
  exclude?: {
    names?: Set<string>;
    occupations?: Set<string>;
    traits?: Set<string>;
    voices?: Set<string>;
    goals?: Set<string>;
    secrets?: Set<string>;
  };
}

export function generateSingleNpc(options: GenerateNpcOptions): GeneratedNpc {
  const { raceFilter, scene, attitudeFilter, previous, locks = DEFAULT_LOCKS, exclude } = options;

  const race: RaceId =
    locks.raceAndAge && previous
      ? previous.race
      : raceFilter === 'any'
        ? pickRandom(SRD_RACES)
        : raceFilter;

  const ageGroup: AgeGroupId =
    locks.raceAndAge && previous ? previous.ageGroup : pickRandom(AGE_GROUPS);

  const ageYears: number =
    locks.raceAndAge && previous ? previous.ageYears : generateAgeForRace(race, ageGroup);

  const nameExclude = new Set<string>(exclude?.names);
  if (!locks.name && previous) nameExclude.add(previous.name);
  const name = locks.name && previous ? previous.name : generateNameForRace(race, nameExclude);

  const occExclude = new Set<string>(exclude?.occupations);
  if (!locks.occupation && previous) occExclude.add(previous.occupation);
  const occPicked =
    locks.occupation && previous
      ? { text: previous.occupation, tier: previous.socialTier }
      : pickWeighted(OCCUPATIONS, scene, occExclude);

  const attitude: AttitudeTierId =
    locks.attitude && previous
      ? previous.attitude
      : attitudeFilter === 'any'
        ? ATTITUDE_TIERS[randomInt(ATTITUDE_TIERS.length)].id
        : attitudeFilter;

  const traitExclude = new Set<string>(exclude?.traits);
  if (!locks.trait && previous) traitExclude.add(previous.trait);
  const trait =
    locks.trait && previous ? previous.trait : pickRandom(DISTINCTIVE_TRAITS, traitExclude);

  const voiceExclude = new Set<string>(exclude?.voices);
  if (!locks.voice && previous) voiceExclude.add(previous.voice);
  const voice =
    locks.voice && previous ? previous.voice : pickRandom(VOICES_AND_MANNERISMS, voiceExclude);

  const goalExclude = new Set<string>(exclude?.goals);
  if (!locks.goal && previous) goalExclude.add(previous.goal);
  const goal =
    locks.goal && previous ? previous.goal : pickRandom(SURFACE_GOALS, goalExclude);

  const secretExclude = new Set<string>(exclude?.secrets);
  if (!locks.secret && previous) secretExclude.add(previous.secret);
  const secretPicked =
    locks.secret && previous
      ? { text: previous.secret }
      : pickWeighted(HIDDEN_SECRETS, scene, secretExclude);

  return {
    id: makeNpcId(),
    name,
    race,
    ageGroup,
    ageYears,
    scene,
    occupation: occPicked.text,
    socialTier: occPicked.tier ?? 'Commoner',
    attitude,
    trait,
    voice,
    goal,
    secret: secretPicked.text,
    notes: previous?.notes ?? '',
  };
}

export function rerollNpcField(
  npc: GeneratedNpc,
  field: LockableField,
  raceFilter: RaceFilter
): GeneratedNpc {
  switch (field) {
    case 'name': {
      const nextName = generateNameForRace(npc.race, new Set([npc.name]));
      return { ...npc, name: nextName };
    }
    case 'raceAndAge': {
      const nextRace =
        raceFilter === 'any'
          ? pickRandom(SRD_RACES, new Set<RaceId>([npc.race]))
          : raceFilter;
      const nextAgeGroup = pickRandom(AGE_GROUPS, new Set<AgeGroupId>([npc.ageGroup]));
      const nextAgeYears = generateAgeForRace(nextRace, nextAgeGroup);
      return { ...npc, race: nextRace, ageGroup: nextAgeGroup, ageYears: nextAgeYears };
    }
    case 'occupation': {
      const nextOcc = pickWeighted(OCCUPATIONS, npc.scene, new Set([npc.occupation]));
      return { ...npc, occupation: nextOcc.text, socialTier: nextOcc.tier ?? 'Commoner' };
    }
    case 'attitude': {
      const ids = ATTITUDE_TIERS.map((a) => a.id);
      const nextAttitude = pickRandom(ids, new Set<AttitudeTierId>([npc.attitude]));
      return { ...npc, attitude: nextAttitude };
    }
    case 'trait': {
      return { ...npc, trait: pickRandom(DISTINCTIVE_TRAITS, new Set([npc.trait])) };
    }
    case 'voice': {
      return { ...npc, voice: pickRandom(VOICES_AND_MANNERISMS, new Set([npc.voice])) };
    }
    case 'goal': {
      return { ...npc, goal: pickRandom(SURFACE_GOALS, new Set([npc.goal])) };
    }
    case 'secret': {
      const nextSecret = pickWeighted(HIDDEN_SECRETS, npc.scene, new Set([npc.secret]));
      return { ...npc, secret: nextSecret.text };
    }
  }
}

/** 批量生成 5 名互不重复的偶遇宾客（如酒馆宾客名单） */
export function generateRosterNpcs(
  count: number,
  scene: ScenePresetId,
  raceFilter: RaceFilter,
  attitudeFilter: AttitudeFilter
): GeneratedNpc[] {
  const usedNames = new Set<string>();
  const usedOccupations = new Set<string>();
  const usedTraits = new Set<string>();
  const usedVoices = new Set<string>();
  const usedGoals = new Set<string>();
  const usedSecrets = new Set<string>();

  const shuffledRaces = raceFilter === 'any' ? shuffle(SRD_RACES) : [];
  const shuffledAttitudes =
    attitudeFilter === 'any' ? shuffle(ATTITUDE_TIERS.map((tier) => tier.id)) : [];

  const roster: GeneratedNpc[] = [];
  for (let i = 0; i < count; i++) {
    const pickedRace: RaceFilter =
      raceFilter === 'any' ? shuffledRaces[i % shuffledRaces.length] : raceFilter;
    const pickedAttitude: AttitudeFilter =
      attitudeFilter === 'any' ? shuffledAttitudes[i % shuffledAttitudes.length] : attitudeFilter;

    const npc = generateSingleNpc({
      raceFilter: pickedRace,
      scene,
      attitudeFilter: pickedAttitude,
      exclude: {
        names: usedNames,
        occupations: usedOccupations,
        traits: usedTraits,
        voices: usedVoices,
        goals: usedGoals,
        secrets: usedSecrets,
      },
    });

    usedNames.add(npc.name);
    usedOccupations.add(npc.occupation);
    usedTraits.add(npc.trait);
    usedVoices.add(npc.voice);
    usedGoals.add(npc.goal);
    usedSecrets.add(npc.secret);
    roster.push(npc);
  }
  return roster;
}
