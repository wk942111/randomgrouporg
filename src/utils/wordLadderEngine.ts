import { randomInt } from '@/utils/random';

export type WordLength = 3 | 4 | 5;
export type TargetSteps = 3 | 4 | 5 | 6 | 7;
export type LadderMode = 'random' | 'daily' | 'solver';

export interface WordLadderPuzzle {
  start: string;
  end: string;
  length: WordLength;
  optimalPath: string[];
  optimalSteps: number;
  mode: 'random' | 'daily';
  dateKey?: string;
}

export interface StepValidationResult {
  valid: boolean;
  reason?: 'length' | 'chars' | 'notInDict' | 'notOneDiff' | 'duplicate' | 'sameWord';
}

export interface CustomSolveResult {
  status: 'ok' | 'invalidLength' | 'lengthMismatch' | 'startUnknown' | 'endUnknown' | 'sameWord' | 'noPath';
  path: string[];
}

export interface DictionaryStats {
  length: WordLength;
  wordCount: number;
  mainComponentSize: number;
  avgNeighbors: number;
}

/**
 * Curated, classroom-safe, high-connectivity everyday English word lists (3, 4, and 5 letters).
 * Stored as compact space-delimited strings for fast client-side adjacency graph construction.
 */
const RAW_WORDS_3 = `
ace act add age ago aid aim air ale all alp amp and ant any ape apt arc are ark arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bib bid big bin bit boa bob bog boo bop bow box boy bud bug bun bus but buy bye
cab cad cam can cap car cat caw cob cod cog con coo cop cot cow coy cry cub cud cue cup cur cut
dab dad dam day den dew dib did die dig dim din dip doc doe dog don dot dry dub due dug duo dye
ear eat ebb eel egg ego elk elm emu end eon era eve ewe eye
fab fad fan far fat fax fed fee fen few fib fig fin fir fit fix flu fly fob foe fog for fox fry fun fur
gab gag gal gap gas gel gem get gig gin gnu gob god got gum gun gut guy gym
had hag ham has hat hay hem hen her hew hex hey hid him hip his hit hob hod hoe hog hop hot how hub hue hug hum hut
ice icy ill imp ink inn ion ire irk ivy
jab jag jam jar jaw jay jet jib jig job jog jot joy jug jut
keg ken key kid kin kit
lab lad lag lap law lax lay lea led leg let lid lie lip lit lob log loo lop lot low lug lye
mad man map mar mat maw max may men met mew mid mix mob mod mom mop mow mud mug mum
nab nag nap nay net new nib nil nip nit nod nor not now nub nun nut
oaf oak oar oat odd ode off oft ohm oil old one opt orb ore our out owe owl own
pad pal pan pap par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod pop pot pow pro pry pub pug pun pup put
rag ram ran rap rat raw ray red rep rib rid rig rim rip rob rod roe rot row rub rue rug rum run rut rye
sad sag sap sat saw sax say sea set sew shy sin sip sir sit six ski sky sly sob sod son sop sot sow soy spa spy sty sub sue sum sun sup
tab tad tag tan tap tar tax tea ten the thy tic tie tin tip toe tog ton too top tot tow toy try tub tug tun two
urn use
van vat vet vex via vie vow
wad wag wan war was wax way web wed wee wet who why wig win wit woe wok won woo wow wry
yak yam yap yaw yea yen yes yet yew yin yip yon you
zag zap zen zip zit zoo
`;

const RAW_WORDS_4 = `
able ache acid acre aged aide aims airs airy ally also alto apex arch area army arts atom aunt auto avid away axes axis axle
baby back bade bags bail bait bake bald bale ball balm band bane bang bank bare bark barn bars base bash bask bass bath bats bawl bead beak beam bean bear beat beds beef been beep beer bees beet bell belt bend bent best beta bets bias bide bids bike bile bill bind bird bite bits bled blew blob bloc blot blow blue blur boar boat bobs bode body bogs boil bold bolt bomb bond bone bony book boom boon boot bore born boss both bout bowl bows brag bran brat bray bred brew brig brim brow buck buds buff bugs bulb bulk bull bump bunk buns buoy burn burr bury bush busy buys buzz byte
cabs cafe cage cake calf call calm came camp cane cans cape caps card care carp cars cart case cash cask cast cats cave cell cent chap char chat chef chew chic chin chip chop chow chug chum cite city clad clam clan clap claw clay clef clip clod clog clop clot club clue coal coat coax code cods cogs coil coin coke cold cole colt coma comb come cone cook cool coop cope cops copy cord core cork corn cost cosy cots coup cove cows cozy crab crag cram crew crib crop crow crux cube cubs cues cuff cull cult cups curb curd cure curl curt cusp cute cuts
dabs dads daft dale dame damp dams dang dank dare dark darn dart dash data date daub dawn days daze dead deaf deal dean dear debt deck deed deem deep deer deft defy deli dell demo dens dent deny desk dewy dial dice died dies diet digs dime dims dine ding dint dips dire dirt disc dish disk dive dock does dogs dole doll dome done doom door dope dorm dose dote dots dour dove down doze drab drag dram draw dray drew drip drop drug drum dual dubs duck duct dude duel duet duke dull duly dumb dump dune dung dunk dupe dusk dust duty dyed dyes
each earl earn ears ease east easy eats echo eddy edge edgy edit eels eggs egos elks elms else emit ends envy eons epic eras etch euro even ever eves evil ewes exam exec exit expo eyed eyes
face fact fade fads fail fair fake fall fame fang fans fare farm fast fate fats faun fawn faze fear feat feed feel fees feet fell felt fend fern fest feta fete feud fiat fife figs file fill film find fine fink fins fire firm firs fish fist fits five fizz flag flak flam flap flat flaw flax flay flea fled flee flew flex flip flit floe flog flop flow flue flux foal foam foes fogs foil fold folk fond font food fool foot ford fore fork form fort foul four fowl fray free fret frog from fuel full fume fund funk furl furs fury fuse fuss fuzz
gaff gags gain gait gala gale gall game gang gape gaps garb gash gasp gate gave gawk gaze gear geek gels gems gene gent germ gets gift gild gill gilt gins gird girl gist give glad glee glen glib glob glow glue glum glut gnat gnaw goad goal goat gobs gods goes gold golf gone gong good goof goon gore gosh gout gown grab grad gram gray grew grey grid grim grin grip grit grow grub gulf gull gulp gums gunk guns guru gush gust guts guys gyms gyro
hack hags hail hair hale half hall halo halt hams hand hang hank hard hare hark harm harp hart hash hasp hate hats haul have hawk hays haze hazy head heal heap hear heat heck heed heel heft heir held helm help hemp hens herb herd here hero hers hewn hews hide high hike hill hilt hind hint hips hire hiss hits hive hoax hock hoed hoes hogs hold hole holy home hone honk hood hoof hook hoop hoot hope hops horn hose host hots hour hove howl hubs hued hues huff huge hugs hula hulk hull hums hung hunk hunt hurl hurt hush husk huts hymn hype
ibex ibis iced ices icon idea idle idly idol ills imps inch info inks inky inns into ions iota iris irks iron isle itch item
jabs jack jade jags jail jamb jams jars jaws jays jazz jean jeep jeer jell jerk jest jets jigs jilt jinx jive jobs jock jogs join joke jolt jots joys judo jugs jump june junk jury just jute
kale keel keen keep kegs kelp kept keys kick kids kill kiln kilo kilt kind king kink kiss kite kits kiwi knee knew knit knob knot know
labs lace lack lade lads lady lags laid lain lair lake lama lamb lame lamp land lane lank laps lard lark lash lass last late lath laud lava lave lawn laws lays laze lazy lead leaf leak lean leap leek leer left legs lend lens lent less lest levy liar lice lick lids lied lien lies lieu life lift like lilt lily limb lime limp line ling link lint lion lips lisp list lite live load loaf loam loan lobe loch lock lode loft logo logs loin lone long look loom loon loop loos loot lope lops lord lore lorn lose loss lost lots loud lout love lows lube luck lugs lull lump lune lung lure lurk lush lute lynx lyre
mace made maid mail maim main make male mall malt mama mane many maps mare mark marl mars mart mash mask mass mast mate math mats maul maws mayo maze mazy mead meal mean meat meek meet meld melt memo mend menu meow mere mesa mesh mess meta mete mews mica mice midi mien miff mike mild mile milk mill mime mind mine mini mink mint mire mirk miss mist mite mitt moan moat mobs mock mode mods mold mole moll molt moms monk mono mood moon moor moot mope mops more morn moss most mote moth move mown mows much muck muds muff mugs mule mull mums murk muse mush musk muss must mute mutt myth
nabs nags nail name nape naps nave navy nays near neat neck need neon nerd ness nest nets news newt next nibs nice nick nigh nine nips nits node nods noel noir none nook noon norm nose nosy note noun nova nubs null numb nuns nuts
oafs oaks oars oath oats obey oboe odds odes odor offs ogle ogre ohms oils oily oink okay okra olds omen omit once ones onto onus onyx ooze oozy opal open opts oral orbs orca ores ouch ours oust outs oval oven over owed owes owls owns oxen
pace pack pact pads page paid pail pain pair pale pall palm pals pane pang pans pant papa pare park part pass past pate path pats pave pawl pawn paws pays peak peal pear peas peat peck peek peel peep peer pegs pelt pend pens pent perk perm pert peso pest pets pews pick pied pier pies pigs pike pile pill pine ping pink pins pint pipe pips pita pith pits pity plan play plea pled plod plop plot plow ploy plug plum plus pock pods poem poet poke poky pole poll polo pomp pond pone pony pool poor pope pops pore pork port pose posh post posy pots pour pout pram pray prep prey prig prim prod prof prom prop prow puck puff pugs pull pulp puma pump puns punt puny pupa pups pure purl purr push puts putt pyre
quad quay quid quip quit quiz
race rack racy raft rage rags raid rail rain rake ramp rams rang rank rant raps rapt rare rash rasp rate rats rave rays raze razz read real ream reap rear redo reds reed reef reek reel refs rein rely rend rent repo reps rest ribs rice rich rick ride rids rife riff rift rigs rile rill rime rims rind ring rink riot ripe rips rise risk rite road roam roan roar robe robs rock rode rods roil role roll romp rood roof rook room root rope ropy rose rosy rota rote rots rout rove rows rube rubs ruby ruck rude rued rues ruff rugs ruin rule rump rune rung runs runt ruse rush rusk rust ruth ruts ryes
sack safe saga sage sags said sail sake sale salt same sand sane sang sank saps sari sash sate save sawn saws says scab scam scan scar scat scot scow scud scum seal seam sear seas seat sect seed seek seem seen seep seer sees self sell semi send sent serf sets sewn sews shad shag sham shaw shed shim shin ship shoe shoo shop shot show shun shut sick side sift sigh sign silk sill silo silt sine sing sink sins sips sire sirs site sits size skew skid skim skin skip skit slab slag slam slap slat slaw slay sled slew slid slim slip slit slob sloe slog slop slot slow slug slum slur smog smug snag snap snip snit snob snow snub snug soak soap soar sobs sock soda sofa soft soil sold sole solo soma some song sons soon soot sops sore sort sots soul soup sour sown sows soya span spar spas spat spay spec sped spew spin spit spot spry spud spun spur stab stag star stat stay stem step stew stir stop stow stub stud stun stye subs such suck suds sued sues suet suit sulk sumo sump sums sung sunk suns sure surf swab swag swam swan swap swat sway swig swim swum sync
tabs tack taco tact tads tags tail take talc tale talk tall tame tamp tang tank tans tape taps tare tarn taro tarp tars tart task taut taxi teak teal team tear teas teat tech teed teem teen tees tell temp tend tens tent term tern test text than that thaw thee them then thew they thin this thou thru thud thug thus tick tide tidy tied tier ties tiff tile till tilt time tine ting tins tint tiny tipi tips tire toad tods toed toes tofu toga togs toil told toll tomb tome tone tong tons took tool toot tope tops tore torn tort toss tost tote tots tour tout town tows toys tram trap tray tree trek trey trig trim trio trip trod trot trow troy true tuba tube tubs tuck tuft tugs tuna tune tuns turf turn tusk tutu twig twin twit twos tyke type typo
ugly ulna undo unit unto upon urea urge uric urns used user uses
vail vain vale vamp vane vans vary vase vast vats veal veer veil vein vend vent verb very vest veto vets vial vibe vice vide vied vies view vile vine vino viol visa vise viva vive void vole volt vote vows
wade wads waft wage wags waif wail wain wait wake wale walk wall wand wane wans want ward ware warm warn warp wars wart wary wash wasp wast watt wave wavy waxy ways weak weal wean wear webs weds weed week ween weep wees weft weir weld well welt wend went wept were wert west wets wham what whee when whet whew whey whim whip whir whit whiz whoa whom whop whys wick wide wife wigs wild wile will wilt wily wimp wind wine wing wink wins winy wipe wire wiry wise wish wisp wist with wits wive woke wold wolf womb wont wood woof wool woos word wore work worm worn wort wove wows wrap wren writ
yack yaks yams yang yank yaps yard yarn yawl yawn yaws yeah year yeas yell yelp yens yeti yews yoga yogi yoke yolk yond yore your yowl yows yuan yuca yuck yule yurt
zags zany zaps zeal zebu zero zest zeta zigs zinc zine zing zips ziti zits zone zonk zoom zoos
`;

const RAW_WORDS_5 = `
about above actor acute admit adopt adult after again agent agree ahead aimed alarm album alert alien align alike alive alley allow alloy alone along aloud alpha altar alter amaze amber amend among ample amuse angel anger angle angry ankle annoy apart apple apply apron arena argue arise armor aroma arose array arrow ashes aside asked asset atone attic audio audit aunts avail avoid await awake award aware awful awoke
bacon badge badly bagel baggy baked baker bales balls balmy bands bangs banjo banks bards bared bares barks barns baron based baser bases basic basil basin basis baste batch bathe baths baton beach beads beaks beams beans beard bears beast beats beech beefs beeps beers beets began begin begun being bells belly below belts bench bends beret berry berth bikes bills binds bingo birch birds birth bison biter bites black blade blame bland blank blare blast blaze bleak bleat bleed blend bless blimp blind blink bliss blitz bloat block blogs bloke blond blood bloom blown blows blues bluff blunt blurt blush board boast boats boils bolts bombs bonds boned bones bonus books booms boost booth boots bored bores borne bossy bough bound bouts bowed bowls boxed boxer boxes brace braid brain brake brand brass brave bravo brawl brawn bread break breed brews briar bribe brick bride brief brims brine bring brink brisk broad broil broke brood brook broom broth brown brows brush brute bucks buddy budge buffs buggy bugle build built bulbs bulge bulky bulls bully bumps bumpy bunch bunks buoys burly burns burnt burst buses bushy busts buyer bytes
cabin cable cache cacti caddy cadet cafes caged cages caked cakes calls calms camel cameo camps canal candy caned canes canny canoe canon capes carat cards cared cares cargo carol carps carry carts carve cased cases casks caste casts catch cater cause caved caves cease cedar cello cells cents chafe chaff chain chair chalk champ chant chaos chaps charm chars chart chase chasm cheap cheat check cheek cheep cheer chefs chess chest chews chewy chick chide chief child chili chill chime chimp china chips chirp chive choir choke chomp chops chord chore chose chuck chugs chump chums chunk churn chute cider cigar cinch cited cites civic civil clack claim clamp clams clang clank clans claps clash clasp class claws clays clean clear cleat cleft clerk click cliff climb cling clink clips cloak clock clods clogs clone close cloth clots cloud clout clove clown clubs cluck clues clump clung clunk coach coals coast coats cobra cocoa coded coder codes coils coins colds colon color colts combo combs comer comes comet comfy comic comma cones conch condo cooks cools coops coped copes coral cords cored cores corgi corks corns corny corps costs couch cough could count coupe court coven cover coves covet cowed cower crabs crack craft crags cramp crams crane crank crash crass crate crave crawl craze crazy creak cream credo creed creek creep creme crepe crept cress crest crews cribs crick cried crier cries crime crimp crisp croak crock crone crony crook croon crops cross croup crowd crown crows crude cruel cruet crumb crump crush crust crypt cubby cubed cubes cubic cults cumin cupid curbs curds cured cures curio curls curly curry curse curve curvy cuter cutie cyber cycle
daddy daily dairy daisy dales dally dames damps dance dandy dared dares darks darns darts dated dates datum daubs daunt dawns dazed dazes deals dealt deans dears death debit debts debug debut decaf decal decay decks decor decoy decry deeds deems deeps deers defer deity delay delis dells delta delve demon demur denim dense dents depot depth derby desks deter detox deuce devil dials diary diced dices dicey diets digit dills dimes dimly dined diner dines dingo dings dingy diode dirge dirts dirty disco discs disks ditch ditto ditty divan dived diver dives dizzy docks dodge dodgy dodos doers doggy dogma doily doing doled doles dolls dolly domed domes donor donut dooms doors dopes dorms dosed doses doted dotes dotty doubt dough douse dowel downs downy dowry dozed dozen dozer dozes draft drags drain drake drama drams drank drape drawl drawn draws dread dream drear dregs dress dried drier dries drift drill drink drips drive droid droll drone drool droop drops dross drown drubs drugs druid drums drunk dryer dryly duals ducal duchy ducks ducky ducts dudes duels duets dukes dulls dully dummy dumps dumpy dunce dunes dunks duped dupes dusks dusky dusts dusty dutch duvet dwarf dwell dwelt dyers dying
eager eagle earls early earns earth eased easel eases easts eaten eater eaves ebbed ebony echos edema edged edger edges edict edify eerie egged egret eight eject elate elbow elder elect elegy elfin elite elope elude elves email embed ember emcee emits emote empty enact ended ender endow enemy enjoy ensue enter entry envoy epics epoch epoxy equal equip erase erect erode erred error erupt essay ether ethic ethos etude euros evens event every evict evoke exact exalt exams excel exert exile exist exits expel extol extra exude exult
fable faced facer faces facet facts faded fader fades fails faint fairs fairy faith faked faker fakes falls false famed fames fancy fangs farce fared fares farms fasts fatal fated fates fatty fault fauna fauns favor fawns faxed faxes fears feast feats feeds feels feign feint fella fells felon felts femur fence fends ferns ferry fests fetal fetch feted fetes fetus feuds fever fewer fiber fibre field fiend fiery fifes fifth fifty fight filed filer files filet fills filly films filmy filth final finch finds fined finer fines fired firer fires firms first fishy fists fiver fives fixed fixer fixes fizzy fjord flack flags flail flair flake flaky flame flank flaps flare flash flask flats flaws flays fleas fleck flees fleet flesh flick flied flier flies fling flint flips flirt flits float flock floes flogs flood floor flops flora floss flour flout flown flows flues fluff fluid fluke flume flung flunk fluor flush flute flyer foals foams foamy focal focus fogey foggy foist folds folio folks folly fonts foods fools foots foray force fords fores forge forgo forks forms forte forth forts forty forum fouls found fount fours fowls foxes foyer frail frame franc frank fraud frays freak freed freer frees fresh frets friar fried frier fries frill frisk frizz frock frogs frond front frost froth frown froze fruit fryer fudge fuels fugue fulls fully fumed fumes funds fungi funks funky funny furls furor furry fused fuses fussy fusty futon fuzzy
gabby gable gaffe gaffs gaily gains gaits galas gales galls galop gamed gamer games gamma gamut gangs gaped gapes garbs gases gasps gassy gated gates gator gaudy gauge gaunt gauze gavel gawks gawky gayer gazed gazer gazes gears gecko geeks geeky geese genes genie genre gents genus geode germs ghost ghoul giant gibes giddy gifts gilds gills girls girly girth given giver gives gizmo glade glads gland glare glass glaze gleam glean glens glide glint glitz gloat globs gloom glory gloss glove glows glued gluer glues gluey glyph gnarl gnash gnats gnawn gnaws gnome goads goals goats godly goers going golem golfs golly goner gongs goods goody gooey goofs goofy goons goose gored gores gorge gorse gouge gourd gouts gowns grabs grace grade grads graft grail grain grams grand grans grant grape graph grasp grass grate grave gravy grays graze great greed greek green greet greys grids grief grill grime grimy grind grins gripe grips grist grits groan groat grogs groin groom grope gross group grout grove growl grown grows grubs gruel gruff grump grunt guard guava guess guest guide guild guile guilt guise gulch gulfs gulls gully gulps gumbo gummy guppy gurus gushy gusto gusts gusty gutsy gyros
habit hacks haiku hails hairs hairy haled hales halls halos halts halve hands handy hangs hanks happy hards hardy hared harem hares harks harms harps harpy harry harsh harts haste hasty hatch hated hater hates hauls haunt haven haver haves havoc hawed hawks hazed hazel hazes heads heady heals heaps heard hears heart heath heats heave heavy hedge heeds heels hefts hefty heirs heist helix hello hells helms helps hence henna herbs herds heres heron hertz hewed hewer hides highs hiked hiker hikes hills hilly hilts hinds hinge hints hippo hippy hired hirer hires hissy hitch hived hives hoard hoary hobby hocks hoist holds holed holes holly homed homer homes homey honed hones honey honks honor hoods hoofs hooks hoops hoots hoped hoper hopes horde horns horse hoses hosts hotel hotly hound hours house hovel hover howdy howls hubby huffs huffy huger hulas hulks hulls human humid humor humps humus hunch hunks hunky hunts hurls hurry hurts husks husky hutch hydra hydro hyena hymns hyped hyper hypes
icier icily icing icons ideal ideas idiom idiot idled idler idles idols idyll iffy igloo image imago imams imbed imbue impel imply inane inapt inbox incur index indie inept inert infer ingot inked inlay inlet inner input inset inter intro inure ionic iotas irate irked irons irony isled isles islet issue itchy items ivory
jacks jaded jades jails jambs jammy jaunt jawed jazzy jeans jeeps jeers jells jelly jerks jerky jerry jests jetty jewel jiffy jills jilts jimmy jingo jinks jived jives jocks joins joint joist joked joker jokes jokey jolly jolts jones joule joust jowls joyed judge judos juice juicy julep jumbo jumps jumpy junks junky junta juror justs
kayak kazoo kebab keels keens keeps kefir kelps kempt kendo keyed khaki kicks kicky kiddo kiddy kills kilns kilos kilts kinda kinds kings kinks kiosk kited kites kitty kiwis klutz knack knave knead kneed kneel knees knell knelt knife knits knobs knock knoll knots known knows koala kooks kooky krill krona kudos kudzu
label labor laced lacer laces lacks laded laden lades ladle lager laird lairs laity laked laker lakes lamas lambs lamed lames lamps lance lands lanes lanky lapel lapis lapse larch lards large largo larks larva lased laser lases lasso lasts lated later latex lathe laths latte lauds laugh lavas laved laves lawns laxer laxes layer layup lazed lazes leach leads leafy leaks leaky leans leant leaps leapt learn lears lease leash least leave ledge leech leeks leers lefts lefty legal leggy legit lemma lemon lemur lends leper levee level lever liana liars libel licit licks lidar liege liens lifer lifts liger light liked liken liker likes lilac lilts limbo limbs limed limes limey limit limps lindy lined linen liner lines lingo lings links lints lions lippy liras lisle lisps lists liter lithe litho litre lived liven liver lives livid llama loads loafs loams loamy loans loath lobby lobed lobes local lochs locks locus lodes lodge lofts lofty loges logic login logos loins lolls lolly loner longs loofa looks looms loons loony loops loopy loose loots loped loper lopes lords lores lorry loses lossy lotos lotto lotus loupe louse lousy louts loved lover loves lovey lowed lower lowes lowly loyal luaus lubes lucid lucks lucky lucre luged luges lulls lumen lumps lumpy lunar lunch lunge lungs lupin lupus lurch lured lurer lures lurid lurks lusts lusty luted lutes lying lymph lyres lyric
macaw maced maces macho macro madly mages magic magma maids mails maims mains maize major maker makes males malls malts malty mamas mamba mambo mamma mammy maned manes manga mange mango mangy mania manic manly manna manor manse manta maple march mares marge marks marls marry marsh marts masks mason massa masse masts match mated mater mates maths matin matte matts mauls mauve maven mavis maxes maxim maybe mayed mayor mazed mazer mazes meads meals mealy means meant meats meaty mecca medal media medic melds melee melon melts memes memos mends mensa menus meows merch mercy meres merge merit merry mesas meson messy metal meted meter metes metre metro mewed mezzo miaow micas micro middy midge midst miens miffs might miked mikes milds miler miles milks milky mills mimed mimer mimes mimic mince minds mined miner mines minim minis minks minor mints minty minus mired mires mirks murky mirth miser mises mists misty miter mites mitre mitts mixed mixer mixes moans moats mocha mocks modal model modem modes modus mogul moils moire moist molar molds moldy moles molls molly molts momma mommy monad money monks month monty mooch moods moody mooed moola mools moons moony moors moose moots moped moper mopes mopey moral moras moray morel mores morns moron morph morse mosey mossy mosts motel motes motet moths motif motor motte motto mould moult mound mount mourn mouse mousy mouth moved mover moves movie mowed mower moxie mucks mucky mucus muffs mufti muggs muggy mulch muled mules mulls multi mumbo mumps munch muons mural murks murky mused muser muses mushy music musks musky musts musty muted muter mutes mutts muzak mynah myrrh myths
naans nabob nacho nacre nadir naggy naiad nails naive naked named namer names nanas nanny naped napes nappy nasal nasty natal natty naval navel naves nears neath neats necks needs needy neigh neons nerdy nerve nervy nests never newel newer newly newsy newts nexus nicer niche nicks niece niffs nifty nighs night niner nines ninja ninny ninth nippy niter nitro nitty nixed nixes noble nobly nocks nodal noddy nodes noels noise noisy nomad nonce nones nooks nooky noons noose norms north nosed noses nosey notch noted noter notes nouns novas novel noway nubby nuder nudes nudge nuked nukes nulls numbs nurds nurse nutsy nutty nylon nymph
oaked oaken oared oases oasis oasts oaten oaths obese obeys obits occur ocean ocher ochre octad octal octet odder oddly odeon odium odors odour offal offed offer often ogled ogler ogles ogres oiled oiler oinks okapi okays okras olden older oldie olive ombre omega omens omits onion onlay onset oohed oomph oozed oozes oozy opals opens opera opine opium opted optic orals orate orbed orbit orcas order organ oriel orris ortho other ottar otter ought ousts outdo outed outer outgo outro ovals ovary ovate ovens overs overt ovine ovoid ovule owing owlet owned owner oxbow oxide ozone
paced pacer paces packs pacts paddy padre pagan paged pager pages pails pains paint pairs paled paler pales palls palms palmy palsy pampa panda paned panel panes pangs panic pansy panto pants papal papas papaw paper pappy parch pared parer pares parka parks parle parry parse parts party pasha pasta paste pasts pasty patch pated pater pates paths patio patly patsy patty pause paved paver paves pawed pawls pawns payed payee payer peace peach peaks peaky peals pearl pears pease peats peaty pecan pecks pedal peeks peels peeps peers peeve pekoe pelts penal pence pends penne penny peons peony peppy perch peril perks perky perms perry pesky pesos pesto pests petal peter petit petty pewee phage phase phial phlox phone phono phony photo phyla piano picas picks picky picot piece piers piety piggy pigmy pikas piked piker pikes pilaf piled piles pills pilot pinch pined pines piney pingo pings pinko pinks pinky pinto pints pinup pious piped piper pipes pipit pique piste pitas pitch piths pithy piton pivot pixel pixes pixie pizza place plaid plain plait plane plank plans plant plash plate plats playa plays plaza plead pleas pleat plebe plied plier plies plink plods plonk plops plots plows ploys pluck plugs plumb plume plump plums plunk plush poach pocks podgy podia poems poesy poets point poise poked poker pokes pokey polar poled poler poles polio polis polka polls polos polyp pomps ponds pones pongo pongs pooch pools popes poppa poppy porch pored porer pores porgy porks porky porta ports posed poser poses posit posse posts potts potty pouch poult pound pours pouts pouty power prams prang prank prate prats prawn prays preen preps press prest preys price pride pried prier pries prigs prima prime primo primp prims prink print prior prise prism priss privy prize probe probs prods proem profs prole promo proms prone prong proof props prose prosy proud prove prowl prows proxy prude prune pryer psalm psych pucks pudge pudgy puffs puffy puked pukes puled pules pulls pulps pulpy pulse pumas pumps punch punks punky punny punts pupae pupal pupil puppy puree purer pures purge purls purrs purse pursy pushy putts putty pygmy pyres pyrex pyros
quack quads quaff quail quake quaky qualm quant quark quart quash quasi quays quick quids quiet quiff quill quilt quine quins quint quips quire quirk quirt quite quits quoin quoit quoll quota quote quoth
rabbi rabid raced racer races racks radar radii radio radix radon raffs rafts ragas raged rages raids rails rains rainy raise rajah raked raker rakes rales rally ralph ramen ramps ranch rands randy range rangy ranks rants rapid rared rarer rares rased rases rasps raspy rated rater rates ratio ratty raved ravel raven raver raves rawer rayed rayon razed razer razes razor reach react reads ready realm reals reams reaps rearm rears rebar rebel rebid rebus rebut rebuy recap recks recon recur recut redid redly redos redox redry redux reeds reedy reefs reefy reeks reels reeve refer refit regal rehab reify reign reiki reins rejig rekey relax relay relic relit remap remit remix renal rends renew repay repel reply repos repot repro reran rerun resat reset resin rests retch retie retro retry reuse revel revue rewed rewin rhino rhomb rhyme rials ribby riced ricer rices ricin ricks rider rides ridge ridgy rifer riffs rifle rifts right rigid rigor riled riles rills rimed rimes rinds rings rinks rinse riots riped ripen riper ripes risen riser rises risks risky rites ritzy rival rived riven river rives rivet roach roads roams roans roars roast robed robes robin roble robot rocks rocky rodeo roger rogue roils roles rolls roman romeo romps rondo roods roofs rooks rooms roomy roost roots rooty roped roper ropes ropey rosed roses rosin rotor rouge rough round rouse roust route routs roved rover roves rowan rowdy rowed rowel rower royal rubes rucks rudds ruddy ruder ruffs rugby ruing ruins ruled ruler rules rumba rumen rumps runed runes rungs runic runny runts rupee rural ruses rushy rusks rusts rusty rutty
saber sable sabot sabre sacks sadly safed safer safes sagas sager sages saggy sagos sahib sails saint sakes salad sales sally salon salsa salto salts salty salve salvo samba sands sandy saned saner sanes santa santo sappy sards sarge saris sassy satay sated sates satin satyr sauce saucy sauna saute saved saver saves savor savoy savvy sawed saxes sayed sayer scabs scads scald scale scalp scaly scamp scams scans scant scape scarp scars scary scats scene scent schmo scion scoff scold scone scoop scoot scope score scorn scots scour scout scowl scows scrag scram scrap scree screw scrim scrip scrub scrum scuba scuds scuff scull sculp scums scurf seals seams seamy sears seats sects sedan sedge sedum seeds seedy seeks seems seeps seers segue seine seize selfs sells sends senna senor sense sepal sepia sepoy septa serfs serge serif serin serum serve servo setup seven sever sewed sewer shack shade shads shady shaft shags shahs shake shako shaky shale shall shaly shame shams shank shape shard share shark sharp shave shawl shawn sheaf shear sheds sheen sheep sheer sheet sheik shelf shell sherd shied shier shies shift shill shily shims shine shins shiny ships shire shirk shirr shirt shiva shive shoal shoat shock shoed shoer shoes shogi shoji shone shook shool shoos shoot shops shore shorn short shots shout shove shown shows showy shoyu shred shrew shrub shrug shuck shuns shunt shush shuts shyer shyly sibyl sicks sided sider sides sidle siege sieve sifts sighs sight sigil sigma signs silken silks silky sills silly silos silts silty since sines sinew singe sings sinks sinus siped sipes sired siren sires sirup sisal sissy sitar sited sites situp sixer sixes sixth sixty sized sizer sizes skald skate skats skeet skein skids skied skier skies skiff skill skimp skims skink skins skint skips skirl skirt skite skits skive skulk skull skunk slabs slack slags slain slake slams slang slant slaps slash slate slats slave slaws slays sleds sleek sleep sleet slews slice slick slide slier slily slime slims slimy sling slink slips slipt slits slobs sloes slogs sloop slope slops slosh sloth slots slows slubs sluff slugs slump slums slung slunk slurp slurs slush slyer slyly smack small smalt smarm smart smash smear smell smelt smile smirk smite smith smock smogs smoke smoky smote smush snack snafu snags snail snake snaky snaps snare snarf snark snarl sneak sneer snibs snick snide sniff snipe snips snits snobs snood snook snoop snoot snore snort snots snout snows snowy snubs snuck snuff snugs soaks soaps soapy soars sober socks sodas soddy sofas softs softy soggy soils solar solds soled soles solid solos solve somas sonar sones songs sonic sonly sonny sooth soots sooty soppy sored sorer sores sorry sorts sough souks souls sound soups soupy sours souse south sowed sower space spacy spade spads spain spake spall spams spang spank spans spare spark spars spasm spate spats spawl spawn spays speak spear speck specs speds speed spell spelt spend spent spews spice spick spicy spied spiel spier spies spiff spike spiky spile spill spilt spina spine spink spins spiny spire spirt spite spits spitz splat splay split spoil spoke spoof spook spool spoon spoor spore sport spots spout sprat spray spree sprig sprit spuds spume spunk spurn spurs spurt squab squad squat squib squid stabs stack staff stage stags stagy staid stain stair stake stale stalk stall stamp stand stang stank stare stark stars start stash state stats stave stays stead steak steal steam steed steel steep steer stein stems steno stent steps stere stern stets stews stick stied sties stiff stile still stilt sting stink stint stirs stoat stock stoep stogy stoic stoke stole stoma stomp stone stony stood stook stool stoop stope stops store stork storm story stots stout stove stows strap straw stray strep strew stria strip strop strum strut stubs stuck studs study stuff stump stung stunk stuns stunt stupa style styli suave sudsy suede suers suets sugar suing suite suits sulks sulky sully sumac sumos sumps sunny sunup super supra suras surds surer sures surfs surfy surge surly sushi swabs swage swags swain swale swami swamp swang swank swans swaps sward swarm swart swash swath swats sways swear sweat swede sweep sweet swell swept swift swigs swill swims swine swing swipe swirl swish swiss swive swoon swoop swops swore sworn swots swung sybil sylph synch syncs synth syrah syrup
tabby tabla table taboo tabor tacit tacks tacky tacos tacts taffy taiga taiko tails tains taint taken taker takes tales talks talky talls tally talon talus tamed tamer tames tammy tamps tanga tango tangs tangy tanks tansy tanto tapas taped taper tapes tapir tapis tardy tared tares targe tarns taros tarot tarps tarry tarsi tarte tarts tased taser tases tasks taste tasty tater tates tatts tatty taunt taupe tauts tawed tawny taxed taxer taxes taxis taxon teach teaks teals teams tears teary tease teats techs techy teels teems teens teeny teers teeth telco telex tells telly tempo temps tempt tench tends tenet tenor tense tenth tents tepee tepid terms terns terra terry terse testa tests testy tetra texas texts thane thank thats thaws theft their theme thens there therm these theta thews thick thief thigh thine thing think thins third thong thorn thorp those thous three threw throb throe throw thrum thuds thugs thumb thump thunk thyme tiara tibia ticks tidal tided tides tiers tiffs tiger tight tikes tilde tiled tiler tiles tills tilth tilts timed timer times timid tined tines tinge tings tinks tinny tints tipis tippy tipsy tired tires titan titer tithe title tizzy toads toady toast today toddy toffs toffy tofts tofus togas toile toils tokay toked token toker tokes toled tolls tombs tomes tommy tonal tondo toned toner tones tonga tongs tonic tonne tools toons tooth toots topaz toped toper topes topic topos topsy torah torch torcs tores toric torii toros torso torte torts torus total toted totem toter totes touch tough tours touse touts towed towel tower towns towny toxic toxin toyed toyer trace track tract trade trail train trait trams tramp traps trash trawl trays tread treat treed treen trees treks trend tress trest trews treys triad trial tribe trice trick tried trier tries trike trill trims trine trios tripe trips trite trode trods troll tromp troop trope troth trots trout trove trows troys truce truck trued truer trues trull truly trump trunk truss trust truth tryst tsars tubal tubas tubby tubed tuber tubes tucks tuffs tufts tufty tules tulip tulle tummy tumor tumps tunas tuned tuner tunes tunic tunny tuque turbo turfs turfy turks turns tusks tutor tutti tutus tuxes twain twang tweak tweed tween tweet twerp twice twigs twill twine twink twins twirl twirp twist twite twits twixt tyers tying tykes tyler typed types typic typos tyros
udder udons ulcer ulnar ultra umami umbel umber umbra umped unapt unarm unary unban unbar unbid unbox uncap uncle under undid undos undue unfed unfit unfix ungag unify union unite units unity unjam unkey unkind unlit unman unmix unpay unpeg unpen unpin unsay unset untie until unwed unwet unwit unwon unzip upend upped upper upset urban urged urger urges urial uric urine urned usage users usher using usual usurp usury uteri utile utter uvula
vague vails vales valet valid valor valse value valve vamps vampy vaned vanes vapid vapor varas vases vatic vault vaunt veals vealy veena veeps veers veery vegan vegas veils veins veiny velar velds velum venal vends venom vents venue venus verbs verde verge versa verse verso verst vertu verve vespa vests vetch vexed vexer vexes vials viand vibes vicar vices video views viewy vigil vigor viler villa villi vined viner vines vinos vinyl viola viols viper viral vireo virga virtu virus visas vised vises visit visor vista vitae vital vitta vivas vivid vixen vizir vizor vocal vodka vogue voice voids voile voled voles volts vomer vomit voted voter votes vouch vowed vowel vower vroom vying
wacke wacko wacks wacky waded wader wades wadis wafer waffs wafts waged wager wages waggy wagon wahoo waifs wails wains waist waits waive waked waken waker wakes waled wales walks walls wally waltz wands waned wanes wanly wanna wants wards wared wares warks warms warns warps warts warty washy wasps waspy waste watch water watts waved waver waves wavey waxed waxen waxer waxes wazoo weald weals weans wears weary weave webby weber wedge wedgy weeds weedy weeks weens weeny weeps weepy weigh weird weirs welch welds welks wells welsh welts wench wends wents wests wetly whamo whams whang wharf whats wheat wheel wheen whelk whelm whelp whens where whets whews wheys which whids whiff whigs while whims whine whins whiny whips whirl whirr whirs whisk whist white whits whizz whole whomp whoof whoop whops whorl whose whump wicca wicks widen wider wides widow width wield wifes wifey wifts wight wilds wiled wiles wills willy wilts wimps wimpy wince winch winds windy wined wines winey wingy winks winky winos wiped wiper wipes wired wirer wires wised wiser wises wisps wispy wists witch wited wites withe withs withy witty wived wiver wives wizen woads wocks woful woken wolds wolfs wolve woman wombs women wonks wonky wonts woods woody wooed wooer woofs woofy wools wooly woops woosh woozy words wordy works world worms wormy worry worse worst worth worts would wound woven wowed wowee wrack wrang wraps wrapt wrath wreak wreck wrens wrest wrick wried wrier wries wring wrist write writs wrong wrote wroth wrung wryer wryly wurst wushu wuxia
xenon xeric xerox xylan xylem
yacks yahoo yales yangs yanks yappy yards yarns yawed yawls yawns yawps yeahs yearn years yeast yells yelps yerba yesty yetis yikes yodel yogas yogic yogis yoked yokel yokes yolks young yours youth yowls yuans yucca yucks yucky yummy yuppy yurts
zappy zazen zeals zebra zeros zests zesty zilch zincs zines zings zingy zippy zloty zombi zonal zoned zoner zones zonks zooms zorro zowie
`;

function parseWordList(raw: string, expectedLength: WordLength): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of raw.split(/\s+/)) {
    const word = token.trim().toLowerCase();
    if (word.length === expectedLength && /^[a-z]+$/.test(word) && !seen.has(word)) {
      seen.add(word);
      result.push(word);
    }
  }
  return result;
}

export const WORD_LISTS: Record<WordLength, readonly string[]> = {
  3: parseWordList(RAW_WORDS_3, 3),
  4: parseWordList(RAW_WORDS_4, 4),
  5: parseWordList(RAW_WORDS_5, 5),
};

interface LengthGraph {
  set: Set<string>;
  adj: Map<string, string[]>;
  mainComponent: string[];
  avgNeighbors: number;
}

const graphCache = new Map<WordLength, LengthGraph>();

function buildGraph(length: WordLength): LengthGraph {
  const cached = graphCache.get(length);
  if (cached) return cached;

  const words = WORD_LISTS[length];
  const set = new Set<string>(words);
  const buckets = new Map<string, string[]>();

  for (const word of words) {
    for (let i = 0; i < length; i++) {
      const pattern = `${word.slice(0, i)}_${word.slice(i + 1)}`;
      let bucket = buckets.get(pattern);
      if (!bucket) {
        bucket = [];
        buckets.set(pattern, bucket);
      }
      bucket.push(word);
    }
  }

  const adj = new Map<string, string[]>();
  let totalEdges = 0;

  for (const word of words) {
    const neighbors = new Set<string>();
    for (let i = 0; i < length; i++) {
      const pattern = `${word.slice(0, i)}_${word.slice(i + 1)}`;
      const bucket = buckets.get(pattern);
      if (!bucket) continue;
      for (const candidate of bucket) {
        if (candidate !== word) neighbors.add(candidate);
      }
    }
    const list = Array.from(neighbors);
    adj.set(word, list);
    totalEdges += list.length;
  }

  const visited = new Set<string>();
  let mainComponent: string[] = [];

  for (const word of words) {
    if (visited.has(word)) continue;
    const comp: string[] = [];
    const queue: string[] = [word];
    visited.add(word);
    let head = 0;
    while (head < queue.length) {
      const curr = queue[head++];
      comp.push(curr);
      const nexts = adj.get(curr);
      if (!nexts) continue;
      for (const n of nexts) {
        if (!visited.has(n)) {
          visited.add(n);
          queue.push(n);
        }
      }
    }
    if (comp.length > mainComponent.length) {
      mainComponent = comp;
    }
  }

  const graph: LengthGraph = {
    set,
    adj,
    mainComponent,
    avgNeighbors: words.length > 0 ? totalEdges / words.length : 0,
  };
  graphCache.set(length, graph);
  return graph;
}

export function getDictionaryStats(length: WordLength): DictionaryStats {
  const graph = buildGraph(length);
  return {
    length,
    wordCount: WORD_LISTS[length].length,
    mainComponentSize: graph.mainComponent.length,
    avgNeighbors: Math.round(graph.avgNeighbors * 10) / 10,
  };
}

export function isWordInDict(word: string, length: WordLength): boolean {
  return buildGraph(length).set.has(word.toLowerCase());
}

export function isOneLetterDiff(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diffs = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diffs++;
      if (diffs > 1) return false;
    }
  }
  return diffs === 1;
}

export function getDiffIndex(prev: string, next: string): number {
  if (prev.length !== next.length) return -1;
  for (let i = 0; i < prev.length; i++) {
    if (prev[i] !== next[i]) return i;
  }
  return -1;
}

export function countMatchingPositions(word: string, target: string): number {
  const len = Math.min(word.length, target.length);
  let matches = 0;
  for (let i = 0; i < len; i++) {
    if (word[i] === target[i]) matches++;
  }
  return matches;
}

export function validateStep(
  prevWord: string,
  nextRaw: string,
  usedWords: readonly string[],
  length: WordLength
): StepValidationResult {
  const next = nextRaw.trim().toLowerCase();
  if (!/^[a-z]+$/.test(next)) {
    return { valid: false, reason: 'chars' };
  }
  if (next.length !== length) {
    return { valid: false, reason: 'length' };
  }
  if (next === prevWord.toLowerCase()) {
    return { valid: false, reason: 'sameWord' };
  }
  if (usedWords.includes(next)) {
    return { valid: false, reason: 'duplicate' };
  }
  if (!isOneLetterDiff(prevWord.toLowerCase(), next)) {
    return { valid: false, reason: 'notOneDiff' };
  }
  if (!isWordInDict(next, length)) {
    return { valid: false, reason: 'notInDict' };
  }
  return { valid: true };
}

/**
 * Unweighted Breadth-First Search (BFS) shortest path between two same-length words.
 */
export function findShortestPath(
  startRaw: string,
  endRaw: string,
  blockedWords?: ReadonlySet<string>
): string[] | null {
  const start = startRaw.trim().toLowerCase();
  const end = endRaw.trim().toLowerCase();
  if (start.length !== end.length) return null;
  if (start.length !== 3 && start.length !== 4 && start.length !== 5) return null;

  const length = start.length as WordLength;
  const graph = buildGraph(length);
  if (!graph.set.has(start) || !graph.set.has(end)) return null;
  if (start === end) return [start];

  const parent = new Map<string, string>();
  const queue: string[] = [start];
  parent.set(start, '');

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const neighbors = graph.adj.get(curr);
    if (!neighbors) continue;

    for (const next of neighbors) {
      if (parent.has(next)) continue;
      if (blockedWords && next !== end && blockedWords.has(next)) continue;
      parent.set(next, curr);
      if (next === end) {
        const path: string[] = [end];
        let node = curr;
        while (node) {
          path.push(node);
          node = parent.get(node) ?? '';
        }
        path.reverse();
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

export function solveCustomLadder(startRaw: string, endRaw: string): CustomSolveResult {
  const start = startRaw.trim().toLowerCase();
  const end = endRaw.trim().toLowerCase();

  if (!/^[a-z]+$/.test(start) || !/^[a-z]+$/.test(end)) {
    return { status: 'invalidLength', path: [] };
  }
  if (start.length !== end.length) {
    return { status: 'lengthMismatch', path: [] };
  }
  if (start.length !== 3 && start.length !== 4 && start.length !== 5) {
    return { status: 'invalidLength', path: [] };
  }
  const length = start.length as WordLength;
  if (!isWordInDict(start, length)) {
    return { status: 'startUnknown', path: [] };
  }
  if (!isWordInDict(end, length)) {
    return { status: 'endUnknown', path: [] };
  }
  if (start === end) {
    return { status: 'sameWord', path: [start] };
  }
  const path = findShortestPath(start, end);
  if (!path) {
    return { status: 'noPath', path: [] };
  }
  return { status: 'ok', path };
}

/**
 * Deterministic SSR-safe default puzzles for initial hydration.
 */
export const DEFAULT_PUZZLES: Record<WordLength, WordLadderPuzzle> = {
  3: {
    start: 'cat',
    end: 'dog',
    length: 3,
    optimalPath: ['cat', 'cot', 'dot', 'dog'],
    optimalSteps: 3,
    mode: 'random',
  },
  4: {
    start: 'cold',
    end: 'warm',
    length: 4,
    optimalPath: ['cold', 'cord', 'word', 'worm', 'warm'],
    optimalSteps: 4,
    mode: 'random',
  },
  5: {
    start: 'stone',
    end: 'smart',
    length: 5,
    optimalPath: ['stone', 'store', 'stare', 'start', 'smart'],
    optimalSteps: 4,
    mode: 'random',
  },
};

export function getNextHintWord(
  currentWord: string,
  targetWord: string,
  usedWords: readonly string[]
): string | null {
  const blocked = new Set(usedWords.map((w) => w.toLowerCase()));
  blocked.delete(currentWord.toLowerCase());
  const path =
    findShortestPath(currentWord, targetWord, blocked) ??
    findShortestPath(currentWord, targetWord);
  if (!path || path.length < 2) return null;
  return path[1];
}

function bfsDistancesFrom(
  start: string,
  graph: LengthGraph,
  maxDepth: number
): { dist: Map<string, number>; parent: Map<string, string> } {
  const dist = new Map<string, number>();
  const parent = new Map<string, string>();
  const queue: string[] = [start];
  dist.set(start, 0);
  parent.set(start, '');

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const d = dist.get(curr) ?? 0;
    if (d >= maxDepth) continue;
    const neighbors = graph.adj.get(curr);
    if (!neighbors) continue;

    for (const next of neighbors) {
      if (!dist.has(next)) {
        dist.set(next, d + 1);
        parent.set(next, curr);
        queue.push(next);
      }
    }
  }
  return { dist, parent };
}

function reconstructPath(end: string, parent: Map<string, string>): string[] {
  const path: string[] = [];
  let curr: string | undefined = end;
  while (curr) {
    path.push(curr);
    curr = parent.get(curr);
  }
  path.reverse();
  return path;
}

function generatePuzzleWithRng(
  length: WordLength,
  targetSteps: TargetSteps,
  nextInt: (max: number) => number,
  mode: 'random' | 'daily',
  dateKey?: string
): WordLadderPuzzle {
  const graph = buildGraph(length);
  const pool = graph.mainComponent;

  for (let attempt = 0; attempt < 48; attempt++) {
    const start = pool[nextInt(pool.length)];
    const { dist, parent } = bfsDistancesFrom(start, graph, targetSteps);

    const exactCandidates: string[] = [];
    const lowOverlapCandidates: string[] = [];

    dist.forEach((d, word) => {
      if (d === targetSteps) {
        exactCandidates.push(word);
        if (countMatchingPositions(start, word) <= 1) {
          lowOverlapCandidates.push(word);
        }
      }
    });

    const chosenPool = lowOverlapCandidates.length > 0 ? lowOverlapCandidates : exactCandidates;
    if (chosenPool.length > 0) {
      const end = chosenPool[nextInt(chosenPool.length)];
      const optimalPath = reconstructPath(end, parent);
      return {
        start,
        end,
        length,
        optimalPath,
        optimalSteps: optimalPath.length - 1,
        mode,
        dateKey,
      };
    }
  }

  return {
    ...DEFAULT_PUZZLES[length],
    mode,
    dateKey,
  };
}

/**
 * Generates a provably solvable random word ladder puzzle with exact BFS optimal step count
 * using browser-local Web Crypto randomness (`@/utils/random`).
 */
export function generateRandomPuzzle(
  length: WordLength,
  targetSteps: TargetSteps
): WordLadderPuzzle {
  return generatePuzzleWithRng(length, targetSteps, randomInt, 'random');
}

/** Deterministic FNV-1a 32-bit hash for UTC daily seed */
function hashSeed(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG for daily fixed-seed puzzles (no Math.random) */
function createSeededRng(seedStr: string): (max: number) => number {
  let state = hashSeed(seedStr) || 1;
  return (max: number) => {
    if (max <= 0) return 0;
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const val = ((t ^ (t >>> 14)) >>> 0);
    return val % max;
  };
}

export function getUtcDateKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generates a globally consistent UTC-date seeded daily word ladder puzzle.
 * Must only be invoked inside `useEffect` or event handlers on the client.
 */
export function generateDailyPuzzle(
  dateKey: string,
  length: WordLength,
  targetSteps: TargetSteps
): WordLadderPuzzle {
  const rng = createSeededRng(`word-ladder:${dateKey}:len${length}:steps${targetSteps}`);
  return generatePuzzleWithRng(length, targetSteps, rng, 'daily', dateKey);
}
