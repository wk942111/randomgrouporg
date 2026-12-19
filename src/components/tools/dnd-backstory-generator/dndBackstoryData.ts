import { randomInt, shuffle } from '@/utils/random';

export const SRD_CLASSES = [
  'barbarian',
  'bard',
  'cleric',
  'druid',
  'fighter',
  'monk',
  'paladin',
  'ranger',
  'rogue',
  'sorcerer',
  'warlock',
  'wizard',
] as const;

export type ClassId = (typeof SRD_CLASSES)[number];

export const SRD_RACES = [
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

export type RaceId = (typeof SRD_RACES)[number];

export const NARRATIVE_TONES = ['heroic', 'gritty', 'whimsical'] as const;

export type ToneId = (typeof NARRATIVE_TONES)[number];

export const SRD_ALIGNMENTS = ['LG', 'NG', 'CG', 'LN', 'TN', 'CN', 'LE', 'NE', 'CE'] as const;

export type AlignmentId = (typeof SRD_ALIGNMENTS)[number];

export const SRD_BACKGROUNDS = [
  'acolyte',
  'charlatan',
  'criminal',
  'entertainer',
  'folkHero',
  'guildArtisan',
  'hermit',
  'noble',
  'outlander',
  'sage',
  'sailor',
  'soldier',
  'urchin',
] as const;

export type BackgroundId = (typeof SRD_BACKGROUNDS)[number];

export type BackstorySectionKey =
  | 'origin'
  | 'mentorOrRival'
  | 'incitingEvent'
  | 'ideal'
  | 'bondAndFlaw'
  | 'dmHooks';

export type LockState = Record<BackstorySectionKey, boolean>;

export interface BondFlawPair {
  bond: string;
  flaw: string;
}

export interface BackstoryCard {
  id: string;
  characterName: string;
  classId: ClassId;
  raceId: RaceId;
  toneId: ToneId;
  alignmentId: AlignmentId;
  backgroundId: BackgroundId;
  origin: string;
  mentorOrRival: string;
  incitingEvent: string;
  ideal: string;
  bondAndFlaw: BondFlawPair;
  dmHooks: [string, string];
  createdAt: number;
}

export interface GenerateOptions {
  classSelection: ClassId | 'any';
  raceSelection: RaceId | 'any';
  toneId: ToneId;
  customName?: string;
  keepName?: boolean;
}

export interface ExportLabels {
  raceLabel: string;
  classLabel: string;
  backgroundLabel: string;
  alignmentLabel: string;
  toneLabel: string;
  originTitle: string;
  mentorOrRivalTitle: string;
  incitingEventTitle: string;
  idealTitle: string;
  bondAndFlawTitle: string;
  bondPrefix: string;
  flawPrefix: string;
  dmHooksTitle: string;
  hookPrefix: string;
  footerNote: string;
}

interface RaceProfile {
  givenNames: readonly string[];
  surnames: readonly string[];
  originsByTone: Record<ToneId, readonly string[]>;
}

interface ClassProfile {
  compatibleBackgrounds: readonly BackgroundId[];
  alignmentsByTone: Record<ToneId, readonly AlignmentId[]>;
  mentorsByTone: Record<ToneId, readonly string[]>;
  incitingByTone: Record<ToneId, readonly string[]>;
  dmHooksByTone: Record<ToneId, readonly string[]>;
}

export const INITIAL_LOCKS: LockState = {
  origin: false,
  mentorOrRival: false,
  incitingEvent: false,
  ideal: false,
  bondAndFlaw: false,
  dmHooks: false,
};

const RACE_PROFILES: Record<RaceId, RaceProfile> = {
  human: {
    givenNames: ['Alden', 'Rowan', 'Maren', 'Corvin', 'Talia', 'Garrick', 'Sera', 'Bram'],
    surnames: ['Ashford', 'Briarwood', 'Vane', 'Holloway', 'Mercer', 'Thornhill', 'Carrow', 'Halstead'],
    originsByTone: {
      heroic: [
        'Raised in a frontier bridge-town whose lantern-keepers shielded travelers through three harsh winters, until an unheralded flood swept away the family mill and scattered the clan.',
        'Born the youngest child of a retired caravan captain in the Rivergate Freeholds, growing up on heroic ballads before a sudden border blockade forced the household to rebuild from nothing.',
        'Brought up in a hilltop abbey-village famous for its bells and grain stores, leaving home after defending the granary during a midnight siege by raiders.',
      ],
      gritty: [
        'Grew up in the soot-stained dock wards of a debt-ridden port city where family loyalty meant splitting thin rations and paying off a crooked harbor magistrate.',
        'Raised on a dry borderland farm seized by tax bailiffs after two failed harvests, forcing the remaining siblings to scatter across mercenary camps and timber roads.',
        'Came of age inside a walled mining town after a tunnel collapse claimed two older relatives and exposed the guild foreman who cut corners on support timbers.',
      ],
      whimsical: [
        'Grew up in a bustling riverside bakery famed for pies that mysteriously levitated on solstice nights, until an overenthusiastic cousin entered the family recipe into a royal contest.',
        'Raised by a sprawling family of traveling clockmakers and map-peddlers whose painted wagons somehow ended up in a different duchy every spring.',
        'Spent childhood in a sleepy canal village where everyone insisted the family goose was a polymorphed duke—and nobody ever proved them wrong.',
      ],
    },
  },
  elf: {
    givenNames: ['Sylvar', 'Lyraeth', 'Caelum', 'Thalindra', 'Aeren', 'Naivara', 'Olorin', 'Faelen'],
    surnames: ['Moonbough', 'Starweaver', 'Silvershade', 'Dewwhisper', 'Dawnleaf', 'Windspire', 'Glimmerbrook', 'Oakensong'],
    originsByTone: {
      heroic: [
        'Reared beneath the silver-canopy terraces of a timeless woodland enclave, departing only when an ancient boundary stone cracked and dimmed across the valley.',
        'Born to a line of star-charting sentinels who guarded an aurora-lit mountain pass, carrying a family signet etched with constellations no longer visible in the night sky.',
        'Raised in a coastal spire of sung marble where elders preserve oral histories, choosing to walk mortal roads after a prophetic tide washed an unmapped compass ashore.',
      ],
      gritty: [
        'Exiled from a secretive timberland court after questioning why the council traded border villagers to an encroaching warlord in exchange for a century of quiet.',
        'Survived the slow blighting of an ancestral birch grove, watching centuries-old traditions fracture as younger kin turned to smuggling relics just to buy clean water.',
        'Spent a long youth patrolling fog-choked ruins between rival realms, where a single ambushed escort left the family name stained by whispers of betrayal.',
      ],
      whimsical: [
        'Left an impeccably polite treetop conservatory after accidentally cross-breeding singing ferns with pepper-vines, turning the council tea ceremony into an operatic sneeze-fest.',
        'Grew up as the hopelessly impatient youngster of a centuries-old calligraphy house who decided a forty-year apprenticeship in comma placement was thirty-nine years too long.',
        'Raised in a moonlit orchard where fireflies spell out village gossip, setting out on foot to find out whether mortal taverns truly serve soup in bread bowls.',
      ],
    },
  },
  dwarf: {
    givenNames: ['Torin', 'Brynja', 'Dain', 'Helga', 'Krag', 'Orla', 'Thorek', 'Vistra'],
    surnames: ['Ironhearth', 'Deepdelver', 'Stonefist', 'Coppervein', 'Anvilborn', 'Craghammer', 'Flintbrow', 'Goldbraid'],
    originsByTone: {
      heroic: [
        'Forged in the terraced basalt halls of the Ironspires, where the clan hearth burned unbroken for twelve generations until a subterranean tremor sealed the eastern vaults.',
        'Born into a proud clan of bridge-wrights and rune-masons, setting out with an unfinished heirloom hammer to recover the lost cornerstone stolen during a mountain landslide.',
        'Raised beside geothermal forges beneath a snowbound peak, sworn to uphold the clan charter after an older sibling marched into the deep roads and never returned.',
      ],
      gritty: [
        'Grew up hauling slag in a dying silver-hold whose veins ran dry decades ago, leaving the clan buried in guild ledger debt to lowland merchant syndicates.',
        'Cast out of a rigid mountain citadel after refusing to seal a flooded lower shaft while three apprentice miners were still tapping distress signals on the pipes.',
        'Raised in a surface-town foundry district where displaced mountain clans traded ancestral pride for piecework armor contracts and bitter tavern feuds.',
      ],
      whimsical: [
        'Departed a famously competitive underground brewing guild after a batch of mushroom stout gained mild buoyancy and lifted the guildmaster’s banquet table into the rafters.',
        'Grew up as the only member of a stone-carving family obsessed with miniature clockwork songbirds rather than towering battlements.',
        'Left the ancestral mountain hall to settle a century-old clan wager over whether surface-dweller cheese can ever rival cave-aged cheddar.',
      ],
    },
  },
  halfling: {
    givenNames: ['Milo', 'Rosie', 'Pippin', 'Lavinia', 'Cade', 'Tansy', 'Merric', 'Bree'],
    surnames: ['Tealeaf', 'Goodbarrel', 'Brushgather', 'Hilltopple', 'Underbough', 'Tosscobble', 'Meadowbrook', 'Warmkettle'],
    originsByTone: {
      heroic: [
        'Raised in a sunlit riverside shire renowned for its harvest fairs and volunteer watch, stepping beyond the hedge-walls when smoke rose from neighboring ferry towns.',
        'Born aboard a generational river-barge flotilla that carried medicine and grain between warring provinces, learning early that courage fits in any boots.',
        'Grew up in a hillside burrow-town whose underground cellars sheltered refugees during a winter campaign, inspiring a lifelong vow to keep small folk safe.',
      ],
      gritty: [
        'Grew up working the cramped alley markets of a walled trade city where nimble hands meant surviving corrupt toll-collectors and ruthless street syndicates.',
        'Lost the family orchard to a mysterious midnight fire after local elders refused to sign over river-crossing deeds to an ambitious baron.',
        'Spent childhood patching sails on smugglers’ skiffs along a fogbound coast, learning never to trust a smiling merchant with clean boots.',
      ],
      whimsical: [
        'Set off from a cozy hollow-hill village after accidentally winning a questionable deed to "one lightly haunted windmill" in a fiercely contested turnip-tossing tournament.',
        'Raised in a bustling inn where every passing bard left a tall tale behind, eventually packing a cast-iron skillet and a teacup to verify the best rumors in person.',
        'Left a beloved family pantry business because an eccentric aunt mailed a treasure map drawn entirely on the back of a jam jar label.',
      ],
    },
  },
  dragonborn: {
    givenNames: ['Arjhan', 'Sora', 'Bharash', 'Akra', 'Rhogar', 'Mishann', 'Torinn', 'Nala'],
    surnames: ['Flamecrest', 'Stormscale', 'Kerrhylon', 'Verthisathurgiesh', 'Ophinshtalajiir', 'Emberclaw', 'Cinderborn', 'Skyward'],
    originsByTone: {
      heroic: [
        'Hatched into an honorable canyon stronghold where clan oaths are carved into volcanic glass, stepping out into the wider world after a rival warband shattered the clan banner.',
        'Raised in a highland citadel of brass bells and honor duels, tasked with carrying a dormant ember-reliquary until worthy deeds rekindle its flame.',
        'Born to a respected clutch of coast-guarding wardens whose lighthouse stood unyielding through three pirate armadas before a strange storm extinguished the beacon.',
      ],
      gritty: [
        'Grew up as a clanless drifter in a border garrison town after the ancestral nest fell in a brutal succession feud that no survivor speaks of openly.',
        'Spent youth paying off a blood-oath debt inherited from an older clutch-mate, taking dirty escort contracts along salt-flat trade routes.',
        'Survived a disastrous siege where the clan elders surrendered to preserve the brood-eggs, leaving an aching hunger to restore lost dignity by any workable means.',
      ],
      whimsical: [
        'Left a gloriously dramatic mountain clan after realizing the family’s sacred roaring rituals were much better suited to street theater and spice-market bargaining.',
        'Raised by meticulous scholars who cataloged every ancestor’s glorious deeds, promptly deciding to become the first in the lineage famous for befriending bizarre creatures.',
        'Departed the ancestral mesa carrying a finely tailored cloak and a notebook dedicated to cataloging every tavern’s spiciest stew across the realm.',
      ],
    },
  },
  gnome: {
    givenNames: ['Alston', 'Bimpnottin', 'Fonkin', 'Ellywick', 'Zook', 'Nissa', 'Sindri', 'Loopmottin'],
    surnames: ['Sparklegem', 'Turen', 'Nackle', 'Scheppen', 'Beren', 'Folkor', 'Cogsworth', 'Glimmerwick'],
    originsByTone: {
      heroic: [
        'Raised in a hidden terraced burrow beneath crystal springs, where illusionists and tinkerers safeguarded an ancient star-orrery until unknown thieves stole its central lens.',
        'Born into a guild of lantern-smiths and tunnel-mappers who guided lost travelers through treacherous caverns, setting out to chart a newly opened chasm.',
        'Grew up in an inventive lakeside hamlet whose wind-powered mills fed three neighboring valleys, volunteering to travel afar when a strange frost jammed the turbines.',
      ],
      gritty: [
        'Grew up salvaging brass gears and shattered alchemical glass from the runoff ditches of a ruthless arcane foundry that treated small folk as expendable labor.',
        'Fled a collapsed gem-cutting commune after a mercenary charter company seized the mines and branded the surviving engineers as saboteurs.',
        'Survived years as an unpaid apprentice to a paranoid archivist who locked away dangerous blueprints until one night the workshop burned under suspicious circumstances.',
      ],
      whimsical: [
        'Left a wonderfully chaotic hillside workshop after a self-stirring cauldron developed a fondness for chasing stray chickens down the main cobblestone lane.',
        'Raised by twin inventors who named their children after geometric theorems, setting off with a folding telescope to prove clouds have distinct regional accents.',
        'Departed a subterranean crystal-garden town because a talking brass owl insisted a grand adventure was waiting precisely forty-seven leagues east.',
      ],
    },
  },
  halfElf: {
    givenNames: ['Kaelen', 'Lyra', 'Dorian', 'Seraphina', 'Lucian', 'Elowen', 'Tamsin', 'Vesper'],
    surnames: ['Vale', 'Silverbrook', 'Larkspur', 'Crestwood', 'Farraday', 'Mistwalker', 'Sunmeadow', 'Duskwell'],
    originsByTone: {
      heroic: [
        'Grew up straddling a bustling human market town and an elven river-sanctuary, serving as a young envoy until a broken treaty forced the border bridges closed.',
        'Raised by a woodland ranger and a harbor cartographer, inheriting two tongues, two homelands, and a fierce drive to unite divided communities.',
        'Born during a rare peace summit between two wary realms, leaving home with a twin-crested medallion to find the missing diplomat who brokered the accord.',
      ],
      gritty: [
        'Spent childhood caught between suspicious human wardens and aloof elven kin, learning early that belonging nowhere makes a sharp observer of both sides.',
        'Raised in a crumbling border customs house after a family scandal severed ties with both bloodlines, surviving on translation work and quiet favors.',
        'Watched a thriving mixed-heritage trading post get squeezed out by rival tariffs and hired thugs, leaving behind only a scarred ledger and a score to settle.',
      ],
      whimsical: [
        'Grew up celebrating twice as many festivals—and inheriting twice as many opinionated aunts—until setting off on the open road seemed like the only quiet vacation available.',
        'Raised in a lively river-ferry tavern where diplomats and minstrels constantly misquoted each other, developing an unbeatable ear for gossip and tall tales.',
        'Left a respectable coastal manor after discovering that politely blending in at high-society galas was far less entertaining than joining eccentric fortune-hunters.',
      ],
    },
  },
  halfOrc: {
    givenNames: ['Dench', 'Shautha', 'Thokk', 'Baggi', 'Ront', 'Ovak', 'Krusk', 'Vola'],
    surnames: ['Ironjaw', 'Redtusk', 'Stonebreak', 'Ashstride', 'Grimward', 'Stormbrow', 'Oakshield', 'Cragborn'],
    originsByTone: {
      heroic: [
        'Raised in a rugged mountain pass outpost where outcasts and frontier guards stood shoulder to shoulder against winter beasts, earning respect through sheer reliability.',
        'Born to a nomadic plains smith and a village healer, growing up protecting trade wagons and proving that strength exists to shield the vulnerable.',
        'Grew up along the stony borderlands where a selfless stand during a rockslide turned wary townsfolk into lifelong allies before a wider threat called southward.',
      ],
      gritty: [
        'Came of age in a pit-fighting frontier camp where every scar bought another week of food, walking away only after refusing to throw a rigged bout for a local syndicate.',
        'Raised on the muddy outskirts of a fortified garrison town where watch captains blamed outsiders first and asked questions never.',
        'Survived the winter dispersal of a mercenary company after its commander sold the regiment out to a rival lord, carrying the broken company banner as a bitter reminder.',
      ],
      whimsical: [
        'Grew up as the gentlest giant in a bustling harbor bakery, famously able to knead forty loaves at once—and leaving home to collect rare flour recipes from distant lands.',
        'Raised by an affectionate troupe of traveling acrobats who insisted that intimidating scowls paired brilliantly with delicate flute solos.',
        'Left a noisy frontier smithy because everyone kept assuming a big frame meant loving brawls, when the true dream was painting watercolor landscapes of bizarre dungeons.',
      ],
    },
  },
  tiefling: {
    givenNames: ['Damakos', 'Kallista', 'Mordai', 'Orianna', 'Akmenos', 'Rieta', 'Therai', 'Bryseis'],
    surnames: ['Ashborn', 'Nighthollow', 'Creed', 'Emberveil', 'Solace', 'Verity', 'Cinderwick', 'Duskweaver'],
    originsByTone: {
      heroic: [
        'Raised in a lantern-lit scholars’ quarter where an adoptive apothecary taught that bloodline is merely ink, while deeds write the true page.',
        'Born beneath a comet-streaked sky in a coastal free city, choosing a virtue-name and stepping forward when superstitious mobs needed a defender rather than a scapegoat.',
        'Grew up tending beacon-fires along a rocky strait, swearing to prove through unmistakable courage that infernal heritage never dictates a soul’s oath.',
      ],
      gritty: [
        'Grew up in the cramped tenement roofs of a superstitious trade capital where locked doors and whispered curses taught self-reliance before literacy.',
        'Fled an isolated mining parish after a failed harvest prompted desperate elders to blame the family’s horned silhouette for the blight.',
        'Survived childhood by running coded messages for underground brokers, learning that fear is a currency best spent carefully.',
      ],
      whimsical: [
        'Grew up in a thriving theatre district where dramatic horns and a natural knack for candlelight tricks made every street performance an instant sellout.',
        'Raised by a delightfully eccentric collector of harmless curiosities who insisted that a tail is simply an evolutionary advantage for carrying extra teacups.',
        'Left a stiff provincial academy after realizing that mildly alarming stuffy bureaucrats with deadpan humor was far more enjoyable on the open road.',
      ],
    },
  },
};

const CLASS_PROFILES: Record<ClassId, ClassProfile> = {
  barbarian: {
    compatibleBackgrounds: ['outlander', 'folkHero', 'soldier', 'sailor', 'hermit'],
    alignmentsByTone: {
      heroic: ['CG', 'NG', 'CN'],
      gritty: ['CN', 'TN', 'CG', 'NE'],
      whimsical: ['CG', 'CN', 'NG'],
    },
    mentorsByTone: {
      heroic: [
        'Mentored by an aging frost-scarred shield-captain who taught that fury without purpose burns the wielder, and who disappeared tracking a migrating terror.',
        'Challenged since youth by a proud rival champion from a neighboring valley—a fierce competitor whose mutual respect may soon be tested against a shared foe.',
      ],
      gritty: [
        'Trained by a scarred pit-veteran who bought your freedom with a crooked wager, and who now sells information to the very warlords you swore to topple.',
        'Hunted by a former warband lieutenant who blames your desertion for a blood-soaked ambush at the canyon ford.',
      ],
      whimsical: [
        'Coached by a surprisingly tiny retired wrestling champion who insists proper breathing, herbal tea, and dramatic battle cries solve 90% of life’s troubles.',
        'Locked in a cheerful, ongoing rivalry with a boastful lumberjack-poet who keeps beating you to local monster bounties by ten minutes.',
      ],
    },
    incitingByTone: {
      heroic: [
        'When a sacred boundary totem cracked and unnatural beasts poured into the valley, you took up an ancestral weapon to hunt the corruption to its root.',
        'After single-handedly holding a collapsing timber bridge so fleeing villagers could cross, an emissary offered a seal of passage into the wider world.',
      ],
      gritty: [
        'A brutal mercenary captain burned the winter camp to cover a stolen payroll, leaving you with one iron axe and three names carved into leather.',
        'A cursed trophy claimed from a dead beast refuses to cool to the touch, forcing you to seek a sage or smith far from the borderlands.',
      ],
      whimsical: [
        'You accidentally shattered a visiting noble’s prized marble statue while swatting an unusually aggressive wasp, and agreed to work off the debt through heroic errands.',
        'A talking bear-shaped totem won in a tavern arm-wrestling match keeps pointing insistently toward the nearest horizon.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'An ancestral weapon or clan totem hums softly whenever a specific type of ruin or monster is within a day’s march—why does it recognize this region?',
        'The missing mentor left a trail of carved trail-markers pointing toward a distant stronghold the DM can place anywhere in the campaign.',
      ],
      gritty: [
        'Survivors from the betrayed warband still circulate a bounty notice bearing your likeness—someone in the next major town knows your face.',
        'The rage you channel leaves faint frost or ash marks on nearby metal, attracting attention from a secretive alchemical order.',
      ],
      whimsical: [
        'Your cheerful lumberjack rival keeps leaving helpful notes—and mildly embarrassing sketches of you—on tavern notice boards ahead of the party.',
        'A mountain guild believes you are the prophesied champion of an annual feats-of-strength festival and keeps sending overly polite scouts.',
      ],
    },
  },
  bard: {
    compatibleBackgrounds: ['entertainer', 'charlatan', 'noble', 'folkHero', 'sage'],
    alignmentsByTone: {
      heroic: ['CG', 'NG', 'CN'],
      gritty: ['CN', 'TN', 'CG', 'NE'],
      whimsical: ['CG', 'CN', 'NG'],
    },
    mentorsByTone: {
      heroic: [
        'Apprenticed under a silver-tongued traveling chronicler who collected forgotten folk songs that concealed ancient treaties—until they vanished mid-tour.',
        'Rival to a gilded court composer who stole your breakthrough ballad and now commands the ear of an influential council.',
      ],
      gritty: [
        'Schooled by a cynical back-alley playwright who traded satire for blackmail, teaching you that every noble house has a song it pays to silence.',
        'Crossed swords with a rival spymaster-minstrel who framed your troupe for smuggling ciphered letters inside lute cases.',
      ],
      whimsical: [
        'Trained by an irrepressibly dramatic puppet-master who insisted every mundane tavern brawl deserves a three-act opera and proper lighting.',
        'Caught in a petty prank war with a rival stage-magician whose enchanted pigeons keep interrupting your ballads at the worst possible cadence.',
      ],
    },
    incitingByTone: {
      heroic: [
        'You uncovered half of a forbidden chorus etched beneath a ruined amphitheater—and singing it awakened a dormant echo that begged for the missing verses.',
        'After rallying a besieged river town with a defiant anthem, you set out to gather true stories worthy of turning fear into courage.',
      ],
      gritty: [
        'You overheard a whispered murder pact from a balcony rafters hiding spot and had to skip town before the conspirators realized the musician heard every word.',
        'A desperate patron slipped a ciphered sheet-music folio into your tip hat just moments before vanishing into the fog.',
      ],
      whimsical: [
        'Your latest satirical drinking song accidentally described a real baron’s secret smuggling tunnel in uncanny detail, making an extended road trip strongly advisable.',
        'You wagered your favorite velvet hat that you could compose a ballad about a genuinely untouched dungeon before midwinter.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'The incomplete ancient song reacts to resonant chambers or ruins—completing its missing verses could unlock an alliance or hidden vault.',
        'Your missing chronicler mentor left coded dedications inside popular tavern songs sung across the campaign’s settlements.',
      ],
      gritty: [
        'The ciphered sheet music in your pack names a powerful patron whose agents are quietly buying up every copy in circulation.',
        'A former patron offers generous coin if you alter a popular ballad to rewrite a local lord’s shameful history.',
      ],
      whimsical: [
        'An overly enthusiastic fan club keeps misquoting your ballads, causing townsfolk to expect bizarrely specific heroic feats when you arrive.',
        'Your rival composer commissioned a traveling troupe to parody your party’s latest escapades in the very next market square.',
      ],
    },
  },
  cleric: {
    compatibleBackgrounds: ['acolyte', 'hermit', 'folkHero', 'sage', 'soldier'],
    alignmentsByTone: {
      heroic: ['LG', 'NG', 'CG', 'LN'],
      gritty: ['LN', 'TN', 'NG', 'LE'],
      whimsical: ['NG', 'CG', 'LG'],
    },
    mentorsByTone: {
      heroic: [
        'Guided by a compassionate hospice-warden who walked plague wards without fear, entrusting you with a brass censer before departing on a mysterious pilgrimage.',
        'Tested daily by a rigid temple inquisitor who believes devotion requires iron discipline rather than mercy, creating a principled theological rivalry.',
      ],
      gritty: [
        'Raised under a battle-scarred field chaplain who admitted privately that prayers answer fewest when coin and politics run the temple.',
        'Opposed by a rising temple bureaucrat who sold sanctuary writs to corrupt lords and arranged your transfer to the most perilous frontier post.',
      ],
      whimsical: [
        'Tutored by a cheerful bell-ringing friar who firmly believes divine grace manifests most reliably through warm soup, clean socks, and well-timed puns.',
        'Locked in friendly doctrinal debates with a traveling astrologer who keeps predicting hilariously minor omens for your journey.',
      ],
    },
    incitingByTone: {
      heroic: [
        'During a midnight vigil, an unlit sanctuary candle flared into steady flame and revealed a vision of a shattered shrine calling for restoration.',
        'When a frontier settlement’s healer fell ill during a winter blight, you took up the relic pouch and vowed to track the malady’s supernatural source.',
      ],
      gritty: [
        'You discovered falsified tithe ledgers linking a respected high priest to relic smugglers, forcing you to carry the stolen evidence beyond the diocese walls.',
        'You survived a collapsed pilgrimage escort through an unexplained miracle, leaving you haunted by why you were spared while devout elders perished.',
      ],
      whimsical: [
        'The temple elders politely suggested that your habit of blessing stray goats and debating gargoyles was better suited to "field ministry" on the open road.',
        'A prophetic dream gave you extraordinarily vague instructions involving a cracked lantern, a grumpy dwarf, and three kinds of bread.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'A small relic or prayer-beads strand grows warm near desecrated ground, pointing toward an ancient shrine the DM can tie into the main threat.',
        'Your vanished hospice mentor sent a single sealed letter asking the party to meet a trusted contact in a distant settlement.',
      ],
      gritty: [
        'Agents of the corrupt temple faction are quietly searching for the missing tithe ledger you memorized—and someone is willing to bargain for your silence.',
        'A desperate villager begs you to perform a forgotten rite that your order officially declared taboo a century ago.',
      ],
      whimsical: [
        'Your former abbey keeps sending carrier pigeons with oddly practical care packages and requests to bless unusual local landmarks.',
        'A minor celestial omen seems determined to steer you toward every stray animal and quirky merchant in the province.',
      ],
    },
  },
  druid: {
    compatibleBackgrounds: ['hermit', 'outlander', 'folkHero', 'sage', 'acolyte'],
    alignmentsByTone: {
      heroic: ['NG', 'TN', 'CG'],
      gritty: ['TN', 'CN', 'LN', 'NG'],
      whimsical: ['CG', 'NG', 'TN'],
    },
    mentorsByTone: {
      heroic: [
        'Initiated by an ancient grove-keeper who spoke to migratory flocks, vanishing northward after warning that the seasonal winds had fallen out of tune.',
        'Challenged by a fierce circle-warden who insists civilization must be driven back entirely rather than guided into balance.',
      ],
      gritty: [
        'Trained by a bitter swamp-hermit who survived a timber company’s burn-clear campaign and taught you that nature forgives nothing left unbalanced.',
        'Stalked by a rival circle outcast who harvests corrupted heartwood to brew forbidden tonics for desperate borderlords.',
      ],
      whimsical: [
        'Taught by an absent-minded mushroom-forager who frequently forgot which woodland creature they were currently shaped into during lessons.',
        'Engaged in an absurd turf dispute with an opinionated badger-spirit who insists you owe it seven jars of wildflower honey.',
      ],
    },
    incitingByTone: {
      heroic: [
        'Every river-willow along your home watershed bloomed out of season on the same dawn, sending you downstream to find what disturbed the deep roots.',
        'An injured migratory owl carried a tarnished metal band etched with an unfamiliar rune, prompting you to trace its flight path across mortal kingdoms.',
      ],
      gritty: [
        'A strange oily sheen poisoned the sacred spring overnight, and the local baron’s surveyors were spotted upstream with crates of alchemical lime.',
        'Wild beasts began fleeing a silent dead-zone at the edge of the forest, leaving you no choice but to walk into the blight and learn its maker.',
      ],
      whimsical: [
        'You tried to settle a noisy argument between a colony of squirrels and an orchard keeper, and somehow emerged elected as the valley’s official ambassador to townsfolk.',
        'A stubborn sprig of ivy sprouted from your walking staff and visibly leans toward whichever road promises the strangest weather.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'Migratory birds or local flora react strangely to an unnatural force in the DM’s region, offering organic clues no city map records.',
        'Your missing grove-keeper left a living seed-pendant that will only sprout when carried back to a specific ancient standing stone.',
      ],
      gritty: [
        'The ruthless circle outcast is selling corrupted alchemical sap to a faction within the campaign, spreading quiet blight through trade routes.',
        'A frontier logging charter conflicts directly with a hibernating primal guardian—both sides want you to broker or break the truce.',
      ],
      whimsical: [
        'Woodland critters along the road seem to recognize your reputation and occasionally drop shiny trinkets—some of which clearly belonged to annoyed nobles.',
        'A wandering botanical society wants to hire you to document three "definitely non-existent" plants rumored to grow near the party’s next stop.',
      ],
    },
  },
  fighter: {
    compatibleBackgrounds: ['soldier', 'noble', 'folkHero', 'sailor', 'guildArtisan'],
    alignmentsByTone: {
      heroic: ['LG', 'NG', 'LN', 'CG'],
      gritty: ['LN', 'TN', 'CN', 'LE'],
      whimsical: ['NG', 'CG', 'LN'],
    },
    mentorsByTone: {
      heroic: [
        'Drilled by a legendary fencing instructor who retired after refusing an unjust war, gifting you a battered practice manual filled with margin notes.',
        'Pushed relentlessly by a brilliant academy sparring rival who won the captain’s sash by a hair and still expects a fair rematch.',
      ],
      gritty: [
        'Raised under a ruthless quartermaster-sergeant who taught that polished shields get soldiers killed faster than muddy boots and clean exits.',
        'Hunted by a disgraced former commander whose botched siege you exposed before a military tribunal.',
      ],
      whimsical: [
        'Trained by a flamboyant retired duelist who rates every combat stance on both tactical leverage and cape-swishing elegance.',
        'Locked in a cheerful wager with an older sibling over who can master the most bizarre regional weapons before returning home.',
      ],
    },
    incitingByTone: {
      heroic: [
        'When your garrison was ordered to abandon an outlying ferry village, you handed in your stripes and stayed to hold the crossing until help arrived.',
        'You inherited a notched family blade with three empty hilt-sockets—each rumored to mark a sworn service owed to distant allied houses.',
      ],
      gritty: [
        'Your mercenary company was disbanded overnight after a patron defaulted on war-debts, leaving you with scarred mail and a contract half-paid.',
        'You discovered that the "bandit raid" your squad was paid to crush was actually a cover to seize a witness—and you let the witness slip away.',
      ],
      whimsical: [
        'After winning a regional tournament using a borrowed frying-pan buckler when your real shield split, three eccentric patrons simultaneously offered adventure stipends.',
        'You realized garrison parade duty required far too much boot-polishing and set out to find foes worthy of your carefully practiced flourishes.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'One of your former squadmates sends an urgent signal-token requesting backup in a frontier hold threatened by an unknown siege.',
        'A veteran blacksmith recognizes the unique maker’s mark on your heirloom blade and warns that its twin weapon was recently seen in enemy hands.',
      ],
      gritty: [
        'The witness you helped escape during the botched contract resurfaces in the campaign—now holding leverage over a powerful faction.',
        'Your disgraced former commander has raised a private mercenary banner and quietly placed your name on their blacklist.',
      ],
      whimsical: [
        'Your flamboyant fencing mentor keeps publishing dramatic pamphlets reviewing your latest skirmishes—with wildly embellished illustrations.',
        'A rival duelist keeps challenging you to absurdly specific friendly bouts (such as balancing on barrels) whenever you cross paths in a tavern.',
      ],
    },
  },
  monk: {
    compatibleBackgrounds: ['hermit', 'acolyte', 'urchin', 'outlander', 'sage'],
    alignmentsByTone: {
      heroic: ['LG', 'LN', 'NG'],
      gritty: ['LN', 'TN', 'CN', 'LE'],
      whimsical: ['NG', 'LN', 'CG'],
    },
    mentorsByTone: {
      heroic: [
        'Disciplined by a quiet cliffside abbot who taught that stillness strikes harder than anger, before departing to seal a breach in the high passes.',
        'Measured against a prodigy fellow disciple who left the monastery seeking forbidden speed and now tests masters across the lowlands.',
      ],
      gritty: [
        'Hardened by a scarred street-brawler turned ascetic who took in orphans and taught unarmed survival where blades were outlawed by the watch.',
        'Pursued by an austere monastery enforcer dispatched to reclaim a stolen technique scroll you copied before fleeing.',
      ],
      whimsical: [
        'Instructed by a gleeful tea-master who hid martial footwork inside balancing trays of scalding dumplings across icy courtyard flagstones.',
        'Constantly compared to a famously serene monastery cat that mastered meditation three years faster than any novice.',
      ],
    },
    incitingByTone: {
      heroic: [
        'Upon completing the third trial of silence, your order assigned you a traditional wandering year to test wisdom amid the chaos of ordinary life.',
        'Bandits raided the mountain archive and made off with an ivory meditation seal; you descended the stone steps to retrieve it without unnecessary bloodshed.',
      ],
      gritty: [
        'When a corrupt magistrate paid your order’s elder to look the other way during a harbor crackdown, you broke vows of obedience and walked into the rain.',
        'A mysterious bruise-like rune appeared along your knuckles after meditating beside a subterranean fissure, pulsing stronger whenever danger draws near.',
      ],
      whimsical: [
        'You achieved perfect inner calm right up until you tasted a traveling merchant’s spiced pastries, inspiring a pilgrimage to experience every regional delicacy mindfully.',
        'The abbot handed you a broom, a travel sack, and a riddle so baffling you figured walking across the continent was the fastest way to solve it.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'The stolen ivory monastery seal bears a paired twin—bringing it near another relic in the DM’s world reveals a hidden sanctuary or secret text.',
        'Your prodigy fellow disciple is challenging champions in a nearby city, forcing a choice between redemption and confrontation.',
      ],
      gritty: [
        'The monastery enforcer tracking your copied technique scroll arrives in town, willing to strike a temporary truce only if you help hunt a mutual rogue.',
        'An underground fighting ring uses a twisted version of your monastery’s sacred stance—someone from inside your order sold the forms.',
      ],
      whimsical: [
        'Every few weeks, a courier delivers a cryptic one-line haiku from your tea-master that somehow predicts an absurdly useful minor detail.',
        'A rival philosophical school insists on challenging you to peaceful—yet fiercely competitive—contests of balance, riddles, and calligraphy.',
      ],
    },
  },
  paladin: {
    compatibleBackgrounds: ['noble', 'soldier', 'acolyte', 'folkHero', 'hermit'],
    alignmentsByTone: {
      heroic: ['LG', 'NG', 'CG'],
      gritty: ['LN', 'LG', 'LE', 'TN'],
      whimsical: ['LG', 'CG', 'NG'],
    },
    mentorsByTone: {
      heroic: [
        'Squired to an incorruptible banner-knight who held a mountain gate alone, passing down their weathered gauntlets and a vow to protect the voiceless.',
        'Tested by a proud rival champion from a sister order who believes strict law outweighs compassion whenever the two collide.',
      ],
      gritty: [
        'Sworn under a battle-weary commander who broke their own oath to save civilians during a starving winter—and taught you what a vow truly costs.',
        'Shadowed by a fanatic former comrade who views mercy as treason and hunts anyone who dares compromise the order’s iron creed.',
      ],
      whimsical: [
        'Inspired by an irrepressibly sunny hedge-knight whose shining armor was mostly salvaged tin, yet whose sheer optimism somehow ended three feuds without a scratch.',
        'Paired in childhood training with a hyper-organized squire-turned-herald who still mails you unsolicited checklists on proper chivalric posture.',
      ],
    },
    incitingByTone: {
      heroic: [
        'On the night a border fortress fell to shadow, you spoke an improvised oath over a shattered shield—and felt radiant conviction answer your call.',
        'You swore before a town assembly to escort a lost heirloom relic back to its rightful sanctuary after three previous couriers vanished on the king’s road.',
      ],
      gritty: [
        'Your order commanded you to enforce an unjust purge against suspected rebels; instead you broke formation, swore a truer oath, and became a marked wanderer.',
        'Surviving a treacherous ambush where a trusted patron sold out your patrol left you determined to root out rot from the highest halls down.',
      ],
      whimsical: [
        'You solemnly vowed to uphold justice, fairness, and punctual hospitality after witnessing a truly egregious cheese-tax scandal in your hometown.',
        'Your gleaming sense of destiny collided directly with a runaway cart of turnips, sparking a chain of events that made you the local folk hero overnight.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'A weathered oath-stone or banner crest carried from your mentor reacts to an ancient vow broken in the DM’s setting, inviting restoration.',
        'A sister chapter of your order requests your impartial judgment in a bitter territorial dispute between two noble houses.',
      ],
      gritty: [
        'Your fanatic former comrade has been hired as an inquisitor by a local authority, turning your sworn code into a dangerous public flashpoint.',
        'Someone in the next settlement recognizes your broken-order insignia and quietly offers proof of who really orchestrated the ambush.',
      ],
      whimsical: [
        'Your hyper-organized herald friend keeps booking you for hopelessly mundane "chivalric appearances" at village fairs along your travel route.',
        'A suspiciously well-mannered bandit gang insists they are your "arch-nemeses" and keeps leaving polite riddles before staging comical heists.',
      ],
    },
  },
  ranger: {
    compatibleBackgrounds: ['outlander', 'folkHero', 'soldier', 'hermit', 'sailor'],
    alignmentsByTone: {
      heroic: ['NG', 'CG', 'LG', 'TN'],
      gritty: ['TN', 'CN', 'LN', 'NG'],
      whimsical: ['CG', 'NG', 'CN'],
    },
    mentorsByTone: {
      heroic: [
        'Taught to read wind, tracks, and starlight by a legendary frontier warden who vanished while mapping an uncharted northern ridge.',
        'Paired in youth with a keen-eyed tracker who chose to serve as a royal bounty-hunter, creating uneasy tension whenever your trails cross.',
      ],
      gritty: [
        'Raised by a laconic monster-trapper who lost an arm to a borderland stalker and drilled one rule into you: never leave a wounded quarry behind your back.',
        'Hunted by a poaching syndicate leader whose lucrative smuggling corridor through the mist-woods you burned to the ground.',
      ],
      whimsical: [
        'Mentored by an eccentric trail-cartographer who named every mountain peak after whatever snack they were eating when they reached the summit.',
        'Endlessly teased by a rival birdwatcher-scout who claims they can identify any monster purely from its distant sneeze.',
      ],
    },
    incitingByTone: {
      heroic: [
        'Unfamiliar tracks—too large for wolves and too deliberate for beasts—crossed the valley snowline, setting you on a trail that leads straight toward civilized lands.',
        'You guided a lost expedition out of a cursed mire and received a silver compass needle that refuses to point north.',
      ],
      gritty: [
        'An entire frontier waystation went silent between autumn patrols, leaving only cold hearths, snapped bowstrings, and a single iron token you now carry.',
        'After accepting a desperate bounty to clear a haunted pass, you realized the quarry was being deliberately driven toward towns by an unseen hand.',
      ],
      whimsical: [
        'A remarkably stubborn stray hound adopted you on patrol and insists on leading you toward hidden glades, forgotten cellars, and suspiciously warm bakeries.',
        'You bet the tavern mapmaker that the rumored "vanishing bridge" on the old trade road actually exists—and packed six weeks of jerky to prove it.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'The silver compass needle or strange tracks point toward a hidden lair or planar rift the DM can anchor anywhere in the wilderness.',
        'Your missing frontier warden mentor left a notched-bark trail message on a boundary tree near the party’s current route.',
      ],
      gritty: [
        'The poaching syndicate has hired tracking hounds and crossbowmen to ambush you—and their buyer turns out to be a respectable local merchant.',
        'The iron token recovered from the silent waystation matches the wax seal used by a faction operating inside the nearest walled town.',
      ],
      whimsical: [
        'Your cartographer mentor’s wildly inaccurate snack-themed map turns out to mark one very real—and strangely lucrative—hidden cache.',
        'A local naturalist guild keeps mailing sketches of "new species" that are obviously normal monsters wearing discarded helmets.',
      ],
    },
  },
  rogue: {
    compatibleBackgrounds: ['criminal', 'urchin', 'charlatan', 'sailor', 'entertainer'],
    alignmentsByTone: {
      heroic: ['CG', 'CN', 'NG'],
      gritty: ['CN', 'TN', 'NE', 'LN'],
      whimsical: ['CG', 'CN', 'NG'],
    },
    mentorsByTone: {
      heroic: [
        'Trained by a gentleman burglar who stole only from tax-gouging tyrants and left silver coins on widows’ windowsills—until a trap finally sprung.',
        'Matched step for step by a sharp-witted watch detective who respects your code yet vows to catch you fair and square.',
      ],
      gritty: [
        'Schooled by a cold-eyed fence who taught lockpicking and exit routes, then sold out your crew to wipe a personal ledger clean.',
        'Watched closely by a rival guild enforcer who wants the uncut signet stone you lifted during your last job.',
      ],
      whimsical: [
        'Apprenticed under an impossibly polite master of disguises who insisted that stealing a duke’s dessert spoon is far funnier than stealing his crown.',
        'Caught in a theatrical cat-and-mouse game with a rival cat-burglar who leaves origami frogs wherever they beat you to a locked chest.',
      ],
    },
    incitingByTone: {
      heroic: [
        'While breaking into a corrupt magistrate’s study to recover stolen deeds, you stumbled onto a much darker conspiracy that no lone thief can stop.',
        'You swapped a forged ledger for the real one to save a struggling dockyard district, forcing you to stay two towns ahead of hired blades.',
      ],
      gritty: [
        'A routine vault heist went sideways when the locked box held no gold—only a blood-stained cipher key and a list of names including your own.',
        'You took the fall so a younger accomplice could slip through the harbor gate, then escaped a prison barge with nothing but a bent nail and a grudge.',
      ],
      whimsical: [
        'You accidentally pickpocketed a map to a vault that doesn’t exist on any official blueprint—along with a fiercely polite note saying "If found, please return to the dragon."',
        'A harmless bet to sneak a brass rooster onto the mayor’s balcony accidentally uncovered a secret passageway right beneath town hall.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'The stolen magistrate’s ledger contains one decoded entry pointing to an illicit shipment moving through the DM’s next town.',
        'Your admiring watch-detective rival shows up needing unofficial help on a case too corrupt for the regular guard.',
      ],
      gritty: [
        'The mysterious cipher key fits a hidden lockbox somewhere in the campaign—and two competing syndicates are offering bounties for its bearer.',
        'Your treacherous former fence has resurfaced under a respectable merchant title in a major trading hub.',
      ],
      whimsical: [
        'You find a freshly folded origami frog resting neatly on your pack after camp—your theatrical rival is working the exact same target.',
        'A wealthy collector wants to hire you to "ethically test" their absurdly over-engineered vault traps before a grand gala.',
      ],
    },
  },
  sorcerer: {
    compatibleBackgrounds: ['hermit', 'noble', 'outlander', 'charlatan', 'urchin'],
    alignmentsByTone: {
      heroic: ['CG', 'NG', 'CN', 'LG'],
      gritty: ['CN', 'TN', 'NE', 'CG'],
      whimsical: ['CG', 'CN', 'NG'],
    },
    mentorsByTone: {
      heroic: [
        'Sheltered by an old glassblower who helped channel your volatile sparks into steady focus, gifting a smoked-quartz amulet before a strange storm took them.',
        'Shadowed by a scholarly arcane rival who resents that raw bloodline magic flows naturally to you after decades of their rigid study.',
      ],
      gritty: [
        'Exploited in youth by a calculating arcane broker who sold your uncontrolled surges as "miracles" until you burned the contract and fled.',
        'Hunted by a cold-blooded collector of bloodline relics who views innate casters as rare specimens to be caged and studied.',
      ],
      whimsical: [
        'Advised by a wildly eccentric great-aunt whose own sparks turned the family teapot permanently buoyant and who cheered every time you singed the curtains.',
        'Followed occasionally by a pompous academic who desperately wants to measure your sneeze-induced static discharge for a thesis paper.',
      ],
    },
    incitingByTone: {
      heroic: [
        'During a freak eclipse, your latent power flared to shield a crowded ferry from a falling spire—revealing a glowing sigil on your palm that begs an explanation.',
        'You left home after realizing your bloodline resonance calms nearby magical disturbances, hoping to trace the ancient event that first touched your ancestry.',
      ],
      gritty: [
        'An uncontrolled surge shattered every window on your block during a tavern ambush, forcing you onto the road before superstitious locals lit torches.',
        'Nightmares of an ancient planar storm grow louder every new moon, driving you to find a mentor or nexus before the power consumes your control.',
      ],
      whimsical: [
        'Your magic awakened during a village bake-off by turning three apple tarts into glowing levitating lanterns, earning both first prize and an immediate suggestion to travel.',
        'Every time you get excited, nearby silver coins stand upright on their edges—an unmistakable sign, you decided, that destiny is calling.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'The faint sigil tied to your awakening resonates near ancient ley-lines or planar anomalies the DM introduces later in the campaign.',
        'A distant envoy claims to know another bearer of the same bloodline mark who vanished near the campaign’s central frontier.',
      ],
      gritty: [
        'Agents of the bloodline collector are quietly asking innkeepers about a traveler whose presence makes lantern flames flicker strangely.',
        'Your former arcane broker offers to erase your bounty if you retrieve a volatile crystal shard from a dangerous ruin.',
      ],
      whimsical: [
        'The pompous academic sends polite letters offering small gold stipends whenever you record a weird magical side-effect from an adventure.',
        'Local street urchins start treating minor harmless sparks from your cloak as good-luck charms, spreading wildly exaggerated rumors of your powers.',
      ],
    },
  },
  warlock: {
    compatibleBackgrounds: ['charlatan', 'sage', 'urchin', 'noble', 'hermit'],
    alignmentsByTone: {
      heroic: ['CG', 'CN', 'NG', 'LN'],
      gritty: ['CN', 'TN', 'NE', 'LE'],
      whimsical: ['CN', 'CG', 'TN'],
    },
    mentorsByTone: {
      heroic: [
        'Guided by an older pact-bearer who taught you how to read the fine print of otherworldly bargains so you remain the master of your own choices.',
        'Opposed by a zealous witch-hunter who refuses to believe any pact can ever be turned toward protecting the innocent.',
      ],
      gritty: [
        'Bound by an enigmatic intermediary who delivered the pact in a flooded cellar and still arrives at midnight to collect subtle favors.',
        'Rival to another mortal bound to the same otherworldly patron—and rumors say only one of you will keep the final boon.',
      ],
      whimsical: [
        'Advised by a remarkably bureaucratic familiar-clerk who insists your cosmic patron mostly cares about punctual quarterly progress reports and odd trivia.',
        'Locked in friendly one-upmanship with a fellow pact-bearer whose patron demands equally baffling tasks like complimenting grumpy statues.',
      ],
    },
    incitingByTone: {
      heroic: [
        'To save a trapped sibling from a collapsing ruin, you answered a whisper echoing from a cracked obsidian mirror—and now seek a way to fulfill the debt honorably.',
        'You discovered an abandoned brass lantern containing a dormant entity that offered power in exchange for witnessing genuine mortal courage across the realm.',
      ],
      gritty: [
        'Cornered with nothing left to bargain but your future, you signed a nocturnal compact whose clauses only reveal themselves one ink-line at a time.',
        'A recurring dream shows three extinguished beacons; your patron made it clear your freedom is tied to uncovering who snuffed them out.',
      ],
      whimsical: [
        'You accidentally negotiated a binding mystical pact while haggling over a dusty secondhand compass at a midnight flea market—and honestly, the perks are great.',
        'An ancient fey-like entity granted you eldritch sparks simply because you laughed at a three-hundred-year-old riddle nobody else understood.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'A dormant clause in your pact unlocks when the party encounters an ancient ruin or trapped spirit—giving the DM a clean moral dilemma without breaking party harmony.',
        'Your older pact-bearer mentor leaves word that they found a loophole capable of renegotiating your bargain on fairer terms.',
      ],
      gritty: [
        'The rival mortal bound to the same patron is working toward a competing objective in the next city and offers a dangerous alliance.',
        'Your patron’s midnight intermediary requests a seemingly harmless trinket from the party’s next dungeon—without explaining why it matters.',
      ],
      whimsical: [
        'Your patron delivers an absurdly specific side-quest (such as acquiring a masterwork teacup from a goblin market) in exchange for a mysterious favor.',
        'Your bureaucratic familiar insists an upcoming villain technically violates paragraph four of an ancient arcane treaty.',
      ],
    },
  },
  wizard: {
    compatibleBackgrounds: ['sage', 'noble', 'guildArtisan', 'hermit', 'acolyte'],
    alignmentsByTone: {
      heroic: ['LG', 'NG', 'LN', 'CG'],
      gritty: ['LN', 'TN', 'CN', 'LE'],
      whimsical: ['NG', 'CG', 'LN'],
    },
    mentorsByTone: {
      heroic: [
        'Apprenticed to an idealistic lantern-archivist who believed arcane knowledge belongs in public libraries, vanishing shortly after unlocking a sealed star-folio.',
        'Pushed by a brilliant former classmate whose quest for peerless theory now flirts dangerously with forbidden shortcuts.',
      ],
      gritty: [
        'Indebted to a ruthless tower-master who lent you your first spellbook at ruinous interest and expects rare field reagents in repayment.',
        'Sought by an academy disciplinarian after you smuggled a censored treatise out of the restricted vaults before it could be burned.',
      ],
      whimsical: [
        'Tutored by a delightfully scatterbrained conjurer who kept losing their spectacles inside minor pocket dimensions and graded essays in glowing ink.',
        'Engaged in a lively correspondence feud with a rival scholar over whether standard spellbooks should be indexed alphabetically or by dramatic flair.',
      ],
    },
    incitingByTone: {
      heroic: [
        'You decoded a margin-cipher inside a weathered primer pointing to three lost observatories, packing ink and chalk to verify the formulas in the field.',
        'When a runaway arcane ward threatened your academy’s lower town, you dismantled it by instinct and realized true mastery lives outside lecture halls.',
      ],
      gritty: [
        'Your patron’s library was raided in the night by masked mercenaries seeking a single charred vellum page that you happened to have tucked inside your travel folio.',
        'After an experiment gone wrong left a faint silver scar across your fingertips, you set out to track down the original author’s unedited notes.',
      ],
      whimsical: [
        'You were politely granted an "indefinite field sabbatical" after attempting to automate library shelving with animated feather dusters.',
        'A secondhand spellbook you bought for three copper pieces turns out to have sarcastic commentary written in the margins by an unknown previous owner.',
      ],
    },
    dmHooksByTone: {
      heroic: [
        'The charred vellum page or margin-cipher matches an architectural sigil in a ruin the DM introduces, revealing hidden lore or a bypass.',
        'Your vanished lantern-archivist mentor left a spell-locked journal that opens one chapter at a time as you gain field experience.',
      ],
      gritty: [
        'The masked mercenaries who raided your patron’s library are tracking the missing vellum page—and they have an arcane scryer among them.',
        'Your ruthless tower-master sends a courier demanding an unusual reagent harvested only from a dangerous creature in the current region.',
      ],
      whimsical: [
        'The sarcastic margin notes in your secondhand spellbook suddenly update with a fresh remark commenting on the party’s latest blunder.',
        'Your scatterbrained tutor mails you an unmarked brass key with a note reading: "Whatever you do, keep this away from ducks."',
      ],
    },
  },
};

const TONE_IDEALS: Record<ToneId, readonly string[]> = {
  heroic: [
    'Responsibility (Good): Strength, magic, and privilege mean nothing unless they shelter those who cannot stand alone.',
    'Truth (Lawful): Forgotten oaths and hidden histories deserve daylight so communities can rebuild on honest stone.',
    'Freedom (Chaotic): No tyrant, guild charter, or ancient curse should dictate who an ordinary soul is allowed to become.',
    'Balance (Neutral): Real courage preserves the fragile harmony between wild frontiers and the towns that border them.',
    'Redemption (Good): Even broken banners and tarnished names can be mended through steady, unselfish deeds.',
    'Discovery (Chaotic): Every uncharted valley and dusty archive holds knowledge capable of lighting the next dark winter.',
  ],
  gritty: [
    'Pragmatism (Neutral): High ideals look noble on parchment, but preparation and clear eyes keep the party breathing.',
    'Reciprocity (Lawful): A debt paid in blood or coin is sacred—never leave a true ally unpaid or a traitor uncounted.',
    'Survival (Chaotic): Rules were written by comfortable people behind stone walls; out on the mud roads, adaptability wins.',
    'Accountability (Lawful): Powerful houses hide their messes behind hired blades, and someone has to force the ledger open.',
    'Self-Reliance (Neutral): Rely on your own blade and wits first so no patron can pull the floor out from under you.',
    'Mercy Earned (Good): Even in a ruthless world, drawing one hard line you refuse to cross is what separates a hero from a thug.',
  ],
  whimsical: [
    'Curiosity (Chaotic): If a locked door has a sign saying "Do Not Open," there is at least a 40% chance of something marvelous inside.',
    'Hospitality (Good): Half the realm’s ancient feuds could be resolved over a warm kettle, good bread, and a decent joke.',
    'Style (Chaotic): If you are going to save the kingdom anyway, you might as well make the ballad chorus unforgettable.',
    'Fair Play (Lawful): Cleverness beats brute force, provided everyone gets a fair sporting chance to marvel at the punchline.',
    'Wonder (Neutral): Magic and strange creatures are not problems to be tidied away—they are the best proof the world is still alive.',
    'Camaraderie (Good): An unlikely band of misfits watching each other’s backs will outlast the grandest royal legion.',
  ],
};

const TONE_BONDS_FLAWS: Record<ToneId, readonly BondFlawPair[]> = {
  heroic: [
    {
      bond: 'I carry a weathered keepsake from my hometown and send letters home whenever a courier road opens.',
      flaw: 'I rush to shoulder burdens alone rather than risk letting a companion take the blow meant for me.',
    },
    {
      bond: 'I swore to clear the tarnished name of the mentor or relative who stood by me when nobody else would.',
      flaw: 'I give second chances far too readily to foes who appeal to honor or shared history.',
    },
    {
      bond: 'A small frontier community still depends on the trade road I helped protect; I will never see them abandoned.',
      flaw: 'I struggle to ignore a public insult to my companions or creed, even when stealth would be wiser.',
    },
    {
      bond: 'I protect a tattered journal filled with the names of people who helped me survive my earliest journeys.',
      flaw: 'Once I swear an oath aloud, I treat compromise as personal failure—even when circumstances change.',
    },
    {
      bond: 'Somewhere on the frontier waits a missing ally whose trail I vowed never to give up following.',
      flaw: 'I assume anyone who speaks politely and holds high office intends to keep their word until proven otherwise.',
    },
  ],
  gritty: [
    {
      bond: 'I quietly funnel a share of every payout to a safe-house or struggling family member who kept me alive years ago.',
      flaw: 'I keep an escape route mapped in every room and hesitate to share vital secrets until trust is bought in blood.',
    },
    {
      bond: 'I carry a notched coin or broken insignia belonging to a fallen comrade—a promise to finish what they started.',
      flaw: 'I hold grudges long after a sensible mercenary would walk away, risking clean jobs for personal payback.',
    },
    {
      bond: 'One incorruptible contact in a crooked city still vouches for me; protecting their cover matters more than gold.',
      flaw: 'I assume every generous patron is hiding a knife in the fine print and sometimes sabotage genuine alliances.',
    },
    {
      bond: 'I keep a coded ledger of debts owed and favors promised; balancing that book is my anchor.',
      flaw: 'When cornered or exhausted, I default to cold bluntness that alienates the very allies I need most.',
    },
    {
      bond: 'A younger runaway or apprentice escaped the life I endured—I take dangerous contracts so they never have to.',
      flaw: 'I struggle to walk past an unfair wager or rigged deal without trying to out-cheat the house.',
    },
  ],
  whimsical: [
    {
      bond: 'I keep an illustrated travel sketchbook dedicated to showing my hometown that the wider world is worth seeing.',
      flaw: 'I am catastrophically unable to resist investigating shiny curiosities, odd rumors, or suspiciously labelled potions.',
    },
    {
      bond: 'I carry a lucky brass trinket gifted by an eccentric relative who firmly believes I am destined for glorious nonsense.',
      flaw: 'I narrate plans with such dramatic confidence that I occasionally forget to check whether the hallway is trapped.',
    },
    {
      bond: 'I promised a beloved tavern keeper I would return with one genuine recipe—and one unbelievable story—from every province.',
      flaw: 'I try to defuse tense standoffs with lighthearted banter even when the opposing warlord has zero sense of humor.',
    },
    {
      bond: 'I fiercely look out for stray creatures, awkward apprentices, and underappreciated sidekicks wherever we camp.',
      flaw: 'I over-commit to harmless side-bets and favors before checking how busy the party already is.',
    },
    {
      bond: 'My favorite piece of gear has a personal name, a modest backstory, and far more sentimental value than its market price.',
      flaw: 'I get noticeably grumpy whenever forced to endure pompous speeches or march before morning tea.',
    },
  ],
};

const UNIVERSAL_DM_HOOKS: Record<ToneId, readonly string[]> = {
  heroic: [
    'A sealed letter addressed in a familiar hand arrives at the party’s inn, naming a frontier landmark that needs discreet aid before the next new moon.',
    'An NPC recognizes a minor keepsake on your belt and reveals it matches the crest of an ancient defensive pact long thought dissolved.',
    'A traveling merchant offers fair coin for news of your hometown—mentioning that strange lanterns have recently been spotted on the hills above it.',
  ],
  gritty: [
    'A bounty board or dockside rumor mentions a former associate using your old alias in the next settlement over.',
    'A neutral broker offers to settle an old family or guild debt cleanly—in exchange for a single unasked favor inside the party’s next objective.',
    'An otherwise ordinary lockbox or ledger recovered during an adventure carries a familiar watermark tied to the betrayal that forced you onto the road.',
  ],
  whimsical: [
    'A remarkably punctual courier tracks the party across wild terrain solely to deliver an overdue library notice—or an invitation to a wildly inconvenient contest.',
    'An eccentric collector in the next market square mistakes one of your mundane trinkets for a priceless legendary artifact and starts an absurd bidding war.',
    'A friendly rival from your past shows up at the exact same tavern claiming they already heard a wildly garbled rumor about the party’s current quest.',
  ],
};

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function pickDifferent<T>(items: readonly T[], current: T): T {
  if (items.length <= 1) return items[0];
  const filtered = items.filter((item) => item !== current);
  if (filtered.length === 0) return items[0];
  return filtered[randomInt(filtered.length)];
}

function pickTwoHooks(classId: ClassId, toneId: ToneId, avoid?: readonly [string, string]): [string, string] {
  const pool = [...CLASS_PROFILES[classId].dmHooksByTone[toneId], ...UNIVERSAL_DM_HOOKS[toneId]];
  const shuffled = shuffle(pool);
  if (avoid) {
    const fresh = shuffled.filter((item) => item !== avoid[0] && item !== avoid[1]);
    if (fresh.length >= 2) {
      return [fresh[0], fresh[1]];
    }
  }
  return [shuffled[0], shuffled[1] ?? shuffled[0]];
}

export function generateRandomName(raceId: RaceId): string {
  const profile = RACE_PROFILES[raceId];
  return `${pickRandom(profile.givenNames)} ${pickRandom(profile.surnames)}`;
}

export function createInitialDeterministicBackstory(): BackstoryCard {
  const raceId: RaceId = 'halfElf';
  const classId: ClassId = 'ranger';
  const toneId: ToneId = 'heroic';
  const raceProfile = RACE_PROFILES[raceId];
  const classProfile = CLASS_PROFILES[classId];

  return {
    id: 'initial-srd-sample',
    characterName: `${raceProfile.givenNames[0]} ${raceProfile.surnames[0]}`,
    classId,
    raceId,
    toneId,
    alignmentId: classProfile.alignmentsByTone[toneId][0],
    backgroundId: classProfile.compatibleBackgrounds[0],
    origin: raceProfile.originsByTone[toneId][0],
    mentorOrRival: classProfile.mentorsByTone[toneId][0],
    incitingEvent: classProfile.incitingByTone[toneId][0],
    ideal: TONE_IDEALS[toneId][0],
    bondAndFlaw: TONE_BONDS_FLAWS[toneId][0],
    dmHooks: [classProfile.dmHooksByTone[toneId][0], UNIVERSAL_DM_HOOKS[toneId][0]],
    createdAt: 0,
  };
}

export function generateBackstory(
  options: GenerateOptions,
  existing?: BackstoryCard,
  locks: LockState = INITIAL_LOCKS
): BackstoryCard {
  const raceId: RaceId = options.raceSelection === 'any' ? pickRandom(SRD_RACES) : options.raceSelection;
  const classId: ClassId = options.classSelection === 'any' ? pickRandom(SRD_CLASSES) : options.classSelection;
  const toneId: ToneId = options.toneId;

  const raceProfile = RACE_PROFILES[raceId];
  const classProfile = CLASS_PROFILES[classId];

  const alignmentId = pickRandom(classProfile.alignmentsByTone[toneId]);
  const backgroundId = pickRandom(classProfile.compatibleBackgrounds);

  const trimmedCustom = options.customName?.trim();
  const characterName =
    options.keepName && trimmedCustom
      ? trimmedCustom
      : generateRandomName(raceId);

  const origin =
    existing && locks.origin
      ? existing.origin
      : pickRandom(raceProfile.originsByTone[toneId]);

  const mentorOrRival =
    existing && locks.mentorOrRival
      ? existing.mentorOrRival
      : pickRandom(classProfile.mentorsByTone[toneId]);

  const incitingEvent =
    existing && locks.incitingEvent
      ? existing.incitingEvent
      : pickRandom(classProfile.incitingByTone[toneId]);

  const ideal =
    existing && locks.ideal
      ? existing.ideal
      : pickRandom(TONE_IDEALS[toneId]);

  const bondAndFlaw =
    existing && locks.bondAndFlaw
      ? existing.bondAndFlaw
      : pickRandom(TONE_BONDS_FLAWS[toneId]);

  const dmHooks: [string, string] =
    existing && locks.dmHooks
      ? existing.dmHooks
      : pickTwoHooks(classId, toneId, existing?.dmHooks);

  const idSuffix = randomInt(1000000).toString(36);
  return {
    id: `bs-${Date.now()}-${idSuffix}`,
    characterName,
    classId,
    raceId,
    toneId,
    alignmentId,
    backgroundId,
    origin,
    mentorOrRival,
    incitingEvent,
    ideal,
    bondAndFlaw,
    dmHooks,
    createdAt: Date.now(),
  };
}

export function rerollSingleSection(
  card: BackstoryCard,
  section: BackstorySectionKey
): BackstoryCard {
  const raceProfile = RACE_PROFILES[card.raceId];
  const classProfile = CLASS_PROFILES[card.classId];

  switch (section) {
    case 'origin':
      return {
        ...card,
        origin: pickDifferent(raceProfile.originsByTone[card.toneId], card.origin),
      };
    case 'mentorOrRival':
      return {
        ...card,
        mentorOrRival: pickDifferent(classProfile.mentorsByTone[card.toneId], card.mentorOrRival),
      };
    case 'incitingEvent':
      return {
        ...card,
        incitingEvent: pickDifferent(classProfile.incitingByTone[card.toneId], card.incitingEvent),
      };
    case 'ideal':
      return {
        ...card,
        ideal: pickDifferent(TONE_IDEALS[card.toneId], card.ideal),
      };
    case 'bondAndFlaw': {
      const candidates = TONE_BONDS_FLAWS[card.toneId].filter(
        (pair) => pair.bond !== card.bondAndFlaw.bond
      );
      const nextPair = candidates.length > 0 ? pickRandom(candidates) : TONE_BONDS_FLAWS[card.toneId][0];
      return {
        ...card,
        bondAndFlaw: nextPair,
      };
    }
    case 'dmHooks':
      return {
        ...card,
        dmHooks: pickTwoHooks(card.classId, card.toneId, card.dmHooks),
      };
  }
}

export function formatBackstoryMarkdown(
  card: BackstoryCard,
  labels: ExportLabels,
  resolvedMeta: {
    race: string;
    cls: string;
    background: string;
    alignment: string;
    tone: string;
  },
  fallbackName = 'Unnamed Adventurer'
): string {
  const name = card.characterName.trim() || fallbackName;
  return [
    `# ${name}`,
    '',
    `- **${labels.raceLabel}:** ${resolvedMeta.race}`,
    `- **${labels.classLabel}:** ${resolvedMeta.cls}`,
    `- **${labels.backgroundLabel}:** ${resolvedMeta.background}`,
    `- **${labels.alignmentLabel}:** ${resolvedMeta.alignment}`,
    `- **${labels.toneLabel}:** ${resolvedMeta.tone}`,
    '',
    `## 1. ${labels.originTitle}`,
    card.origin,
    '',
    `## 2. ${labels.mentorOrRivalTitle}`,
    card.mentorOrRival,
    '',
    `## 3. ${labels.incitingEventTitle}`,
    card.incitingEvent,
    '',
    `## 4. ${labels.idealTitle}`,
    card.ideal,
    '',
    `## 5. ${labels.bondAndFlawTitle}`,
    `- **${labels.bondPrefix}:** ${card.bondAndFlaw.bond}`,
    `- **${labels.flawPrefix}:** ${card.bondAndFlaw.flaw}`,
    '',
    `## 6. ${labels.dmHooksTitle}`,
    `1. **${labels.hookPrefix} 1:** ${card.dmHooks[0]}`,
    `2. **${labels.hookPrefix} 2:** ${card.dmHooks[1]}`,
    '',
    '---',
    labels.footerNote,
  ].join('\n');
}

export function formatBackstoryTxt(
  card: BackstoryCard,
  labels: ExportLabels,
  resolvedMeta: {
    race: string;
    cls: string;
    background: string;
    alignment: string;
    tone: string;
  },
  fallbackName = 'Unnamed Adventurer'
): string {
  const name = card.characterName.trim() || fallbackName;
  return [
    name.toUpperCase(),
    '='.repeat(Math.min(48, Math.max(12, name.length))),
    `${labels.raceLabel}: ${resolvedMeta.race} | ${labels.classLabel}: ${resolvedMeta.cls} | ${labels.backgroundLabel}: ${resolvedMeta.background}`,
    `${labels.alignmentLabel}: ${resolvedMeta.alignment} | ${labels.toneLabel}: ${resolvedMeta.tone}`,
    '',
    `[1] ${labels.originTitle}`,
    card.origin,
    '',
    `[2] ${labels.mentorOrRivalTitle}`,
    card.mentorOrRival,
    '',
    `[3] ${labels.incitingEventTitle}`,
    card.incitingEvent,
    '',
    `[4] ${labels.idealTitle}`,
    card.ideal,
    '',
    `[5] ${labels.bondAndFlawTitle}`,
    `${labels.bondPrefix}: ${card.bondAndFlaw.bond}`,
    `${labels.flawPrefix}: ${card.bondAndFlaw.flaw}`,
    '',
    `[6] ${labels.dmHooksTitle}`,
    `${labels.hookPrefix} 1: ${card.dmHooks[0]}`,
    `${labels.hookPrefix} 2: ${card.dmHooks[1]}`,
    '',
    labels.footerNote,
  ].join('\n');
}
