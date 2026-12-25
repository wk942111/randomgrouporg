export type SurgeCategory = 'buff' | 'whimsy' | 'neutral' | 'risk';

export type SurgeDuration =
  | 'instant'
  | 'oneRound'
  | 'oneMinute'
  | 'tenMinutes'
  | 'oneHour'
  | 'untilRest';

export type TablePresetId = 'classic' | 'whimsical' | 'chaos';

export interface WildMagicEntry {
  roll: number;
  category: SurgeCategory;
  duration: SurgeDuration;
  title: string;
  effect: string;
}

export interface TableDistribution {
  buff: number;
  whimsy: number;
  neutral: number;
  risk: number;
}

type RawEntry = [SurgeCategory, SurgeDuration, string, string];

function buildTable(raw: readonly RawEntry[]): WildMagicEntry[] {
  return raw.map(([category, duration, title, effect], idx) => ({
    roll: idx + 1,
    category,
    duration,
    title,
    effect,
  }));
}

/**
 * Balanced Classic (100 original SRD-compatible tabletop wild magic surges)
 * Exact distribution: 35 Buff, 25 Whimsy, 20 Neutral, 20 Risk
 */
const CLASSIC_RAW: readonly RawEntry[] = [
  ['buff', 'oneMinute', 'Arcane Reflexes', 'Shimmering runes orbit your boots; your walking speed increases by 10 feet and opportunity attacks against you have disadvantage.'],
  ['whimsy', 'oneHour', 'Starlight Hair', 'Your hair floats weightlessly and sparkles with tiny constellations that shed dim light in a 5-foot radius.'],
  ['neutral', 'oneMinute', 'Whispering Breeze', 'A cool, dry wind swirls in a 20-foot radius around you, extinguishing unprotected flames and carrying distant echoes.'],
  ['risk', 'oneRound', 'Static Backlash', 'Crackling sparks snap across your fingertips; you take 1d6 lightning damage and drop one handheld item unless you succeed on a DC 12 Constitution check.'],
  ['buff', 'instant', 'Second Wind Spark', 'Warm emerald motes mend minor bruises; you regain hit points equal to 1d8 plus your spellcasting modifier.'],
  ['whimsy', 'tenMinutes', 'Echoing Voice', 'Every word you speak reverberates as if shouted inside a vast marble cathedral, making stealthy whispering impossible.'],
  ['buff', 'oneMinute', 'Warding Halo', 'A faint translucent ring hovers behind your shoulders, granting a +2 bonus to Armor Class against ranged attacks.'],
  ['neutral', 'instant', 'Clockwork Chime', 'An unseen bell tolls clearly within 60 feet; every timepiece and hourglass in the area pauses for six seconds.'],
  ['risk', 'oneMinute', 'Slippery Ground', 'Frost crystals bloom in a 10-foot radius beneath your feet, turning that patch into difficult terrain for all creatures.'],
  ['buff', 'oneRound', 'Quicksilver Cast', 'Time briefly stretches for you; your next cantrip or weapon attack before the end of your next turn is made with advantage.'],
  ['whimsy', 'oneHour', 'Chromatic Eyes', 'Your irises cycle smoothly through sapphire, amber, and violet whenever you blink.'],
  ['neutral', 'tenMinutes', 'Floating Pebbles', 'Small loose stones and coins within 10 feet hover two inches off the ground, bobbing gently as you walk.'],
  ['buff', 'tenMinutes', 'Featherlight Step', 'Gravity loosens its grip on you; you take no falling damage from drops of 30 feet or less and leave no footprints.'],
  ['risk', 'oneRound', 'Spell Echo Drain', 'Unstable mana tugs at your focus; you have disadvantage on your next concentration check before the end of your next turn.'],
  ['whimsy', 'oneMinute', 'Scent of Ozone & Cinnamon', 'A vivid aroma of fresh thunderstorm air and spiced pastries radiates 15 feet around you.'],
  ['buff', 'oneMinute', 'Spellguard Pulse', 'Silver threads weave over your cloak; you gain advantage on your next saving throw against a spell or magical effect.'],
  ['whimsy', 'instant', 'Glass Butterflies', 'A dozen translucent, harmless glass-winged butterflies flutter out of your sleeves and circle your shoulders before vanishing.'],
  ['risk', 'oneMinute', 'Heavy Limbs', 'Arcane gravity weighs down your stride; your walking speed is reduced by 10 feet until the effect fades.'],
  ['buff', 'instant', 'Radiant Surge', 'A harmless flash of golden light bursts around you, cleansing one non-magical poison or blinding dust from your eyes.'],
  ['whimsy', 'untilRest', 'Metallic Freckles', 'Tiny flecks of harmless gold and copper dust shimmer across your cheeks until your next long rest.'],
  ['neutral', 'oneMinute', 'Muted Footsteps', 'All footsteps within 15 feet of you sound like muffled drums underwater, neither louder nor quieter than normal.'],
  ['buff', 'oneMinute', 'Phantom Buckler', 'A hovering disc of force orbits your off-hand, granting +1 to Armor Class while you remain conscious.'],
  ['risk', 'instant', 'Wild Teleportation Hop', 'Space folds unexpectedly; you blink 15 feet in a random horizontal direction to the nearest unoccupied space.'],
  ['whimsy', 'tenMinutes', 'Ringing Laughter', 'Whenever you cast a spell or laugh, tiny musical chimes ring out in harmony above your head.'],
  ['buff', 'oneMinute', 'Keen Arcane Sight', 'Faint outlines of hidden ink, invisible dust trails, and active magical auras glow within 30 feet of you.'],
  ['neutral', 'instant', 'Sudden Sunbeam', 'A 5-foot column of warm midday sunlight shines down on your position for six seconds, even indoors or underground.'],
  ['risk', 'oneRound', 'Tongue-Tied Syllables', 'Your next spoken phrase comes out backwards; casting a spell with a verbal component requires a DC 10 Charisma check on your next turn.'],
  ['buff', 'instant', 'Tempest Push', 'A sudden ring of wind shoves every hostile creature within 5 feet of you back 10 feet if they fail a DC 13 Strength save.'],
  ['whimsy', 'oneHour', 'Blooming Bootprints', 'Tiny clover leaves and harmless daisies sprout briefly wherever your boots touch soil or stone, wilting after a minute.'],
  ['buff', 'tenMinutes', 'Sure-Footed Balance', 'Magnetic arcane traction anchors your soles; you cannot be knocked prone against your will while standing on solid ground.'],
  ['neutral', 'oneMinute', 'Reversed Shadows', 'Every shadow within 25 feet points toward you instead of away from nearby light sources.'],
  ['whimsy', 'oneMinute', 'Magenta Firefly Glow', 'Soft magenta fireflies orbit your cloak with harmless theatrical shimmer, giving your gestures bright stage flair.'],
  ['buff', 'instant', 'Resonant Recovery', 'A spark of stored weave restores vitality; you gain temporary hit points equal to twice your proficiency bonus.'],
  ['whimsy', 'tenMinutes', 'Hovering Spellbook', 'One small object in your pack or hand floats loyally beside your shoulder until you grab it again.'],
  ['neutral', 'instant', 'Rain of Petals', 'Dry rose petals drift lazily down across a 15-foot square centered on you, settling softly without obscuring vision.'],
  ['buff', 'oneMinute', 'Frostfire Edges', 'Your melee weapons or spell attacks flicker with rime and ember, dealing +1 bonus cold or fire damage (your choice) on hits.'],
  ['risk', 'instant', 'Arcane Hiccup', 'A mini-detonation of force pushes you 10 feet directly backward and knocks loose hats or scrolls from your grasp.'],
  ['whimsy', 'oneHour', 'Whispering Shadows', 'Your shadow occasionally waves at passersby or mimics heroic poses half a second behind your real movements.'],
  ['buff', 'oneRound', 'Clear Mind', 'Static clears from your thoughts; you immediately end one frightened or charmed condition affecting you if allowed a save.'],
  ['neutral', 'tenMinutes', 'Chilled Air', 'The ambient temperature within 20 feet drops by 10 degrees Fahrenheit, making breath fog softly in the air.'],
  ['risk', 'oneMinute', 'Magnetic Pockets', 'Loose iron nails, cutlery, and copper coins within 10 feet clink toward your belt, making quiet movement difficult.'],
  ['buff', 'oneMinute', 'Blinking Step', 'Once during the duration, you may use a bonus action to teleport 10 feet to an unoccupied space you can see.'],
  ['whimsy', 'untilRest', 'Silvered Voiceprint', 'Your voice drops or rises half an octave and gains a crisp theatrical cadence until your next long rest.'],
  ['neutral', 'instant', 'Phantom Campfire', 'The comforting crackle of burning oak and faint scent of pine smoke linger in a 15-foot circle for ten seconds.'],
  ['buff', 'tenMinutes', 'Tidal Lungs', 'You can hold your breath for the full duration and gain a swimming speed equal to your walking speed.'],
  ['risk', 'oneRound', 'Flash Dazzle', 'A pop of dazzling sparks bursts in front of your eyes; your next ranged attack roll has disadvantage.'],
  ['whimsy', 'oneMinute', 'Sparkling Ink', 'Any ink, chalk, or charcoal you touch during this minute gleams with iridescent rainbow sheen.'],
  ['buff', 'instant', 'Chain of Clarity', 'Choose one ally within 30 feet; both you and that ally gain +1d4 to your next ability check within the next minute.'],
  ['neutral', 'oneMinute', 'Echoing Footfalls', 'Your footsteps sound like hooves on cobblestone regardless of the surface beneath you.'],
  ['risk', 'oneMinute', 'Vulnerable Spark', 'Crackling energy exposes your guard; the next elemental attack that hits you deals an extra 1d4 force damage.'],
  ['buff', 'oneMinute', 'Iron Grip', 'Invisible tendrils of force lock around your hands; you cannot be disarmed and gain advantage on Athletics checks to climb.'],
  ['whimsy', 'oneHour', 'Feathered Eyebrows', 'Your eyebrows sprout soft, colorful songbird feathers that ruffle dramatically whenever you feel surprised.'],
  ['neutral', 'instant', 'Compass Spin', 'Every magnetic compass and divining needle within 60 feet spins rapidly for six seconds before pointing toward you briefly.'],
  ['buff', 'instant', 'Siphon of Luck', 'Fate tilts subtly in your favor; you may reroll one natural 1 on a d20 test occurring before the end of your next turn.'],
  ['risk', 'oneRound', 'Numbing Chill', 'Frostbite nips your hands; you take 1d4 cold damage and cannot take reactions until the start of your next turn.'],
  ['whimsy', 'tenMinutes', 'Pocket Fog', 'Harmless ankle-deep theatrical mist spills gently from your cuffs and trails 5 feet behind you.'],
  ['buff', 'oneMinute', 'Aegis of Embers', 'Tiny orbiting sparks deter close foes; any creature that hits you with a melee attack takes 1d4 fire damage.'],
  ['neutral', 'tenMinutes', 'Luminous Dust', 'Motes of gold dust hang motionless in a 15-foot sphere where you stood, acting like harmless starry curtains.'],
  ['risk', 'oneMinute', 'Fumbled Footing', 'Your boots become as slick as oiled glass; whenever you Dash, you must pass a DC 11 Acrobatics check or fall prone.'],
  ['buff', 'oneRound', 'Overcharged Cantrip', 'Your next cantrip cast before the end of your next turn adds your spellcasting modifier to one damage roll if it does not already.'],
  ['whimsy', 'oneHour', 'Cat Ears', 'Playful illusory feline ears perch atop your head, twitching toward every quiet rustle in the room.'],
  ['neutral', 'instant', 'Spectral Page Turn', 'The sound of a thousand heavy parchment pages flipping simultaneously sweeps through a 30-foot sphere.'],
  ['buff', 'tenMinutes', 'Night-Owl Vision', 'Your pupils widen with silver rings, granting 60 feet of darkvision (or extending existing darkvision by 30 feet).'],
  ['risk', 'instant', 'Wild Mana Leak', 'A loud arcane pop reveals your location to all creatures within 100 feet and extinguishes non-magical torches within 10 feet.'],
  ['whimsy', 'oneMinute', 'Color-Swapped Cloak', 'Your outer garment shifts into vivid patchwork stripes of teal, saffron, and crimson before fading back.'],
  ['buff', 'oneMinute', 'Steady Heartbeat', 'Your breathing settles into a calm metronome; you gain advantage on Constitution saving throws to maintain concentration.'],
  ['neutral', 'oneMinute', 'Singing Glass', 'Every glass bottle, vial, and window within 20 feet hums a soft harmonic chord whenever a spell is cast nearby.'],
  ['risk', 'oneRound', 'Gravity Tug', 'Sudden downward pull compresses your stance; your jump distance is halved and flying creatures within 10 feet descend 10 feet.'],
  ['buff', 'instant', 'Mending Pulse', 'Minor tears in clothing, snapped bowstrings, and cracked mugs within 10 feet knit themselves neatly back together.'],
  ['whimsy', 'tenMinutes', 'Floating Crown', 'A tiny spinning diadem of harmless blue sparks hovers two inches above your brow.'],
  ['buff', 'oneMinute', 'Phantom Stride', 'Difficult terrain caused by rubble, mud, or undergrowth does not slow your movement speed.'],
  ['neutral', 'instant', 'Mirror Ripple', 'A shimmering ripple like pond water passes vertically through the air in a 20-foot radius, distorting reflections briefly.'],
  ['risk', 'oneMinute', 'Overheated Focus', 'Your arcane focus or weapon grows uncomfortably warm; holding it deals 1 fire damage at the start of your turn unless wrapped in cloth.'],
  ['buff', 'oneRound', 'Guiding Spark', 'A darting firefly of force circles one target within 30 feet, granting the next attack against it a +2 bonus.'],
  ['whimsy', 'oneHour', 'Scent of Sea Salt', 'A crisp ocean breeze ruffles your collar and your pockets rattle faintly with phantom seashells.'],
  ['neutral', 'tenMinutes', 'Translucent Fingers', 'Your fingertips turn faintly see-through like quartz crystal, though they remain completely solid.'],
  ['buff', 'tenMinutes', 'Polyglot Resonance', 'Ancient weave echoes assist your ears; you understand the literal gist of one spoken language you hear nearby.'],
  ['risk', 'instant', 'Unruly Force Bubble', 'A rebounding bubble of air knocks every creature within 5 feet (including you) 5 feet away from the center point.'],
  ['whimsy', 'oneMinute', 'Sparkle Trail', 'Every gesture you make leaves bright ribbons of glowing stardust hanging in the air for three seconds.'],
  ['buff', 'oneMinute', 'Kinetic Deflection', 'Swirling air currents wrap your torso; reduce the damage of the next non-magical projectile that hits you by 1d6 + 2.'],
  ['neutral', 'instant', 'Distant Thunder', 'A deep, harmless roll of summer thunder rumbles overhead even under a clear sky or deep cavern roof.'],
  ['risk', 'oneRound', 'Sputtering Cantrip', 'Residual static interferes with precision; you cannot take the Help action or cast bonus-action spells until your next turn ends.'],
  ['buff', 'instant', 'Arcane Refresh', 'A crisp breath of clean mana restores your posture; you immediately stand up from prone without spending movement.'],
  ['whimsy', 'untilRest', 'Glow-in-the-Dark Nails', 'Your fingernails glow softly like pale moonstone in darkness until you finish a long rest.'],
  ['neutral', 'oneMinute', 'Paper Cranes', 'Six tiny folded parchment cranes materialize and glide lazily in a circle around your shoulders before turning to dust.'],
  ['buff', 'oneMinute', 'Sharpened Reach', 'Luminous extensions trace your gestures; the range of your touch spells extends to 10 feet.'],
  ['risk', 'oneMinute', 'Volatile Aura', 'Unstable sparks make allies wary; creatures starting their turn within 5 feet of you take 1 lightning damage.'],
  ['whimsy', 'tenMinutes', 'Polite Echo', 'Whenever you finish a sentence, a tiny cheerful voice repeats the last word in an upbeat tone.'],
  ['buff', 'tenMinutes', 'Warm Hearth Aura', 'A cozy blanket of dry warmth shields you and allies within 10 feet from natural freezing weather.'],
  ['neutral', 'instant', 'Colorless Moment', 'For three seconds, everything within 20 feet of you appears in crisp sepia ink before color snaps back.'],
  ['risk', 'oneRound', 'Disorienting Spin', 'Your sense of balance flips for a heartbeat; you have disadvantage on Dexterity saving throws until the start of your next turn.'],
  ['buff', 'instant', 'Starlight Bolt', 'A harmless-looking mote shoots at one foe within 30 feet, dealing 1d6 force damage automatically on a failed DC 12 Dexterity save.'],
  ['whimsy', 'oneHour', 'Chalkboard Boots', 'Each step leaves a tiny glowing rune on the floor that fades gently ten seconds later.'],
  ['buff', 'oneMinute', 'Resilient Weave', 'Arcane plating cushions blows; you gain resistance to one damage type of your choice (fire, cold, or lightning) until the effect ends.'],
  ['neutral', 'tenMinutes', 'Floating Lantern', 'A tiny harmless orb of pale amber light trails three feet behind your left shoulder, illuminating 10 feet dimly.'],
  ['whimsy', 'instant', 'Violet Stage Mist', 'A playful swirl of lavender-scented stage smoke billows gently from your boots and clears cleanly within two seconds.'],
  ['whimsy', 'oneMinute', 'Harmonic Sneeze', 'You let out a tiny sneeze that releases a shower of harmless golden soap bubbles.'],
  ['buff', 'oneRound', 'Tactical Glimpse', 'A half-second flash of foresight lets you add +3 to your Initiative score for the rest of combat or +2 to your next saving throw.'],
  ['risk', 'oneMinute', 'Arcane Tangle', 'Spectral ribbons coil loosely around your knees; standing from prone costs all of your movement while active.'],
  ['buff', 'instant', 'Weave Crescendo', 'Pure harmony surges through you; you regain 1d6 hit points and one ally within 30 feet gains 1d6 temporary hit points.'],
];

/**
 * Whimsical Comedy (100 original lighthearted roleplay surges)
 * Exact distribution: 25 Buff, 50 Whimsy, 15 Neutral, 10 Risk
 */
const WHIMSICAL_RAW: readonly RawEntry[] = [
  ['whimsy', 'tenMinutes', 'Bubble Speech', 'Every spoken word drifts out of your mouth inside an iridescent soap bubble that pops gently to deliver the sound.'],
  ['buff', 'oneMinute', 'Bouncy Boots', 'Your soles turn delightfully springy, doubling your jump distance and making every landing squeak softly.'],
  ['whimsy', 'oneHour', 'Confetti Pockets', 'Whenever you reach into a pocket or pouch, a tiny pinch of colorful paper confetti flutters out alongside your item.'],
  ['neutral', 'oneMinute', 'Polite Furniture', 'Unattended chairs, stools, and barrels within 15 feet politely slide two feet out of everyone’s way.'],
  ['whimsy', 'tenMinutes', 'Mustache of Clouds', 'A fluffy, miniature thundercloud mustache perches beneath your nose and occasionally lets out a microscopic crackle.'],
  ['buff', 'instant', 'Pie of Pep', 'A warm, fresh hand-pie appears in your palm; eating it as a bonus action restores 1d6 hit points.'],
  ['whimsy', 'oneHour', 'Dramatic Cape Wind', 'Even inside a sealed cellar, an invisible heroic breeze billows your cloak, scarf, or sleeves dramatically.'],
  ['risk', 'oneRound', 'Squeaky Weapon', 'Your main weapon or staff sounds like a cheerful rubber duck whenever swung, giving you disadvantage on Intimidation checks this round.'],
  ['whimsy', 'tenMinutes', 'Tiny Top Hat', 'A dapper velvet top hat three inches tall appears securely on your head and tips itself when you greet anyone.'],
  ['whimsy', 'instant', 'Chorus of Frogs', 'Six illusory emerald tree frogs appear on your shoulders, sing one triumphant opera chord, and vanish in sparkling mist.'],
  ['buff', 'oneMinute', 'Cheerleader Sprites', 'Three thumb-sized glowing sprites wave tiny pom-poms around you, adding +1 to your next attack roll or ability check.'],
  ['whimsy', 'oneHour', 'Scent of Fresh Bread', 'You smell irresistibly like a warm village bakery; hungry tavern dogs and townsfolk instantly look fond of you.'],
  ['whimsy', 'tenMinutes', 'Glitter Sneeze', 'Every time you finish casting a spell, you sneeze out harmless biodegradable gold sparkles.'],
  ['neutral', 'tenMinutes', 'Dancing Cutlery', 'Spoons, forks, and mugs within 15 feet tap along quietly to an upbeat tavern jig whenever music or chanting plays.'],
  ['buff', 'tenMinutes', 'Lucky Penny Aura', 'Harmless copper coins occasionally clink onto the floor at your heels, and you gain +1 to Persuasion checks with merchants.'],
  ['whimsy', 'untilRest', 'Polka-Dot Cloak', 'Your outer clothing sports bright pastel polka dots until your next long rest, regardless of dye or grime.'],
  ['risk', 'oneMinute', 'Giant Googly Eyes', 'Two oversized floating illusory eyes hover in front of your face, imposing disadvantage on Stealth checks while active.'],
  ['whimsy', 'tenMinutes', 'Bardic Narrator', 'An enthusiastic unseen narrator loudly announces your mundane actions in heroic rhyme every ten seconds.'],
  ['buff', 'instant', 'Sparkling Clean', 'Every speck of mud, soot, and dungeon grime vanishes from you and allies within 10 feet, leaving you refreshed (+2 temp HP).'],
  ['whimsy', 'oneHour', 'Duckling Parade', 'Three translucent illusory ducklings waddle dutifully in a neat line behind your boots wherever you walk.'],
  ['neutral', 'instant', 'Instant Picnic Blanket', 'A neatly folded checkered blanket unfurls harmlessly on the floor in a 10-foot square beneath you.'],
  ['whimsy', 'tenMinutes', 'Singing Sword', 'Your primary weapon or arcane focus hums triumphant marching tunes whenever you draw or point it.'],
  ['buff', 'oneMinute', 'Comedic Timing', 'You stumble just artfully enough to dodge danger; the next attack targeting you has disadvantage.'],
  ['whimsy', 'oneHour', 'Floating Teacup', 'A steaming porcelain teacup filled with sweet chamomile orbits lazily within reach and refills itself once.'],
  ['whimsy', 'tenMinutes', 'Ribbon Hair', 'Strands of your hair braid themselves into festive ribbons that untie neatly when the magic fades.'],
  ['risk', 'oneRound', 'Banana-Peel Slide', 'An illusory banana peel appears beneath your next step; pass a DC 10 Acrobatics check or slide 5 feet and laugh uncontrollably.'],
  ['neutral', 'oneMinute', 'Chattering Torches', 'Nearby flames gossip softly in tiny crackling voices about the weather and room decor.'],
  ['buff', 'oneMinute', 'Pep-Talk Echo', 'Your encouraging words carry magical sparkle; one ally who hears you gains 1d4 temporary hit points.'],
  ['whimsy', 'oneHour', 'Rainbow Footprints', 'Each bootstep leaves a vibrant pastel footprint that glows cheerfully for five seconds before disappearing.'],
  ['whimsy', 'tenMinutes', 'Royal Posture', 'An invisible book balances on your head, forcing impeccable regal posture and granting a dignified air.'],
  ['neutral', 'instant', 'Shower of Popcorn', 'Harmless, lightly buttered popcorn pops merrily in a 10-foot radius around you, smelling wonderful.'],
  ['buff', 'instant', 'Feather Pillow Landing', 'Plump illusory goose-down cushions appear beneath anyone falling within 20 feet of you this round, halving fall damage.'],
  ['whimsy', 'untilRest', 'Starry Freckles', 'Your freckles arrange themselves into tiny smiling moons until you finish a long rest.'],
  ['whimsy', 'tenMinutes', 'Honking Boots', 'Every third step emits a cheerful brass bicycle-horn honk that echoes slightly down corridors.'],
  ['risk', 'oneMinute', 'Oversized Hat', 'Your hat or hood balloons to absurdly wide proportions, trimming 5 feet from your walking speed in tight doorways.'],
  ['buff', 'tenMinutes', 'Animal Friend Charm', 'Local squirrels, pigeons, and stray cats treat you as minor royalty, granting advantage on Animal Handling checks.'],
  ['whimsy', 'oneHour', 'Sparkling Beard', 'Whether you have facial hair or not, a neat wispy beard made of shimmering soap suds adorns your chin.'],
  ['neutral', 'tenMinutes', 'Floating Hats', 'Every hat, helmet, and hood within 20 feet hovers one inch above its wearer’s head.'],
  ['whimsy', 'tenMinutes', 'Stage Spotlight', 'A warm theatrical beam follows you wherever you move, illuminating you brightly for dramatic entrances.'],
  ['buff', 'oneMinute', 'Joyful Stride', 'Skip-step magic lightens your mood and feet; your walking speed increases by 10 feet while whistling or humming.'],
  ['whimsy', 'oneHour', 'Pocket Orchestra', 'Whenever you open your backpack, a tiny triumphant fanfare of miniature trumpets plays for two seconds.'],
  ['whimsy', 'tenMinutes', 'Candy-Colored Sparks', 'All spells and cantrips you cast burst with pastel pink, mint, and lemon sparkles instead of their usual hue.'],
  ['neutral', 'instant', 'Paper Plane Delivery', 'Three origami airplanes zip harmlessly around the room spelling out “TA-DA!” in golden smoke.'],
  ['risk', 'oneRound', 'Hiccup Chorus', 'You let out three rhythmic squeaky hiccups; your next Performance or Deception check has disadvantage.'],
  ['buff', 'instant', 'Warm Cocoa Flask', 'A sturdy mug of spiced hot chocolate materializes in your free hand, warming your spirit and removing minor chill.'],
  ['whimsy', 'tenMinutes', 'Echoing Applause', 'Every time you succeed on an ability check or attack roll, polite phantom applause sounds from nowhere.'],
  ['whimsy', 'oneHour', 'Translucent Umbrella', 'A small floating pastel parasol trails politely over your head, keeping rain and falling dust off you.'],
  ['neutral', 'oneMinute', 'Polite Doors', 'Unlocked doors within 15 feet swing open smoothly with a welcoming creak whenever someone approaches.'],
  ['buff', 'oneMinute', 'Jester’s Grace', 'Your nimble antics bewilder foes; you may take the Disengage action as a bonus action once during this minute.'],
  ['whimsy', 'tenMinutes', 'Talking Bootlaces', 'Your shoelaces tie themselves into neat bows and whisper overly enthusiastic compliments about your stride.'],
  ['whimsy', 'untilRest', 'Giggling Shadow', 'Your shadow silently mimes juggling invisible oranges whenever you stand still for more than six seconds.'],
  ['risk', 'oneMinute', 'Sticky Syrup Floor', 'Sweet maple syrup coats the 5-foot square you stand in, turning that single tile into difficult terrain.'],
  ['buff', 'tenMinutes', 'Silver-Tongued Pun', 'The next pun or joke you tell is magically charming, granting advantage on one Persuasion check against a friendly NPC.'],
  ['whimsy', 'oneHour', 'Butterfly Crown', 'A ring of six colorful illusory butterflies flutters lazily in a halo around your hair.'],
  ['neutral', 'instant', 'Confetti Cannon', 'A harmless festive boom scatters shimmering gold streamers in a 15-foot cone behind you.'],
  ['whimsy', 'tenMinutes', 'Miniature Fanfare', 'Whenever you enter a new room, tiny imaginary horns play a jaunty four-note entrance riff.'],
  ['buff', 'instant', 'Second Breakfast', 'A crisp enchanted apple appears in your hand; biting it restores 1d4 + 1 hit points and satisfies hunger for a day.'],
  ['whimsy', 'oneHour', 'Mismatched Socks', 'All socks within 30 feet swap patterns into cheerful stripes and stars, even inside sealed boots.'],
  ['whimsy', 'tenMinutes', 'Floating Doodles', 'Tiny glowing cartoon stars and exclamation marks pop up over your head matching your current mood.'],
  ['neutral', 'tenMinutes', 'Harmonizing Birds', 'Any birds or insects within 60 feet chirp in soothing four-part harmony.'],
  ['buff', 'oneMinute', 'Balloon Levitation', 'A bundle of invisible party balloons buoys your pack; your carrying capacity doubles and jumps gain +5 feet height.'],
  ['whimsy', 'oneHour', 'Scent of Lavender', 'A gentle cloud of fresh lavender and linen follows you, instantly neutralizing dungeon odors within 10 feet.'],
  ['risk', 'oneRound', 'Dizzy Pirouette', 'You spin in an involuntary graceful twirl; you move 5 feet sideways without provoking attacks, then feel slightly dizzy (-1 to next attack).'],
  ['whimsy', 'tenMinutes', 'Dramatic Monologue Glow', 'Whenever you deliver a speech longer than five words, warm golden backlighting frames your silhouette.'],
  ['buff', 'instant', 'Lucky Four-Leaf Clover', 'A glowing clover sprouts in your palm; crush it within the next hour to add +1d4 to any single skill check.'],
  ['whimsy', 'oneHour', 'Singing Kettle', 'A faint cheerful whistling kettle sound emanates from your pocket whenever combat tension rises.'],
  ['whimsy', 'instant', 'Bubble Rain', 'Hundreds of harmless floating soap bubbles drift playfully up from your hat and sleeves for twelve seconds.'],
  ['whimsy', 'tenMinutes', 'Velvet Slippers', 'Your boots temporarily look like plush embroidered royal slippers while keeping all their normal protection.'],
  ['buff', 'oneMinute', 'Dazzling Smile', 'Your grin gleams with literal cartoon starlight; gain advantage on your next Charisma check during this minute.'],
  ['whimsy', 'untilRest', 'Sparkly Inkblot', 'Every signature you write automatically ends with a tiny flourishing doodle of a star until your next long rest.'],
  ['whimsy', 'tenMinutes', 'Complimentary Mirror', 'Whenever you pass a reflective surface, your reflection gives you an encouraging thumbs-up.'],
  ['risk', 'oneMinute', 'Loud Sneezing Powder', 'Harmless peppery sparkles tickle your nose, giving you disadvantage on Stealth checks until the minute passes.'],
  ['neutral', 'oneMinute', 'Rolling Apples', 'Three bright red illusory apples roll playfully across the floor toward the nearest grumpy creature.'],
  ['buff', 'tenMinutes', 'Feather-Light Pack', 'Your backpack feels completely weightless for ten minutes, letting you sprint without strain.'],
  ['whimsy', 'oneHour', 'Teapot Whistle Laugh', 'Your laughter sounds delightfully like a melodious flute trill.'],
  ['whimsy', 'tenMinutes', 'Bouncing Hat Tassel', 'A bright golden tassel grows from your collar or hat and bobs enthusiastically to any nearby rhythm.'],
  ['buff', 'oneRound', 'Slapstick Save', 'You duck to tie an imaginary shoelace at the exact right moment, gaining +2 AC until the start of your next turn.'],
  ['neutral', 'instant', 'Instant Bouquet', 'A tidy bouquet of cheerful wildflowers pops up in the nearest empty cup, vase, or boot.'],
  ['whimsy', 'oneHour', 'Glittering Footfalls', 'Your boots leave faint shimmering chalk arrows pointing playfully toward the nearest tavern or snacks.'],
  ['whimsy', 'tenMinutes', 'Opera Echo', 'The last syllable of every spell you cast rings out as a soaring operatic high note.'],
  ['risk', 'oneRound', 'Tangled Ribbons', 'Festive colored streamers loop loosely around your ankles; spend 5 feet of extra movement to shake them free.'],
  ['buff', 'instant', 'Cheerful Tonic', 'A burst of citrus-scented magic clears mild fatigue, granting 1d4 + 2 temporary hit points to you and one adjacent ally.'],
  ['whimsy', 'oneHour', 'Floating Origami Frog', 'A small folded green paper frog hops patiently along beside your shoulder like a tiny familiar.'],
  ['neutral', 'tenMinutes', 'Glowing Doorknobs', 'Every latch, handle, and buckle within 25 feet gleams with cheerful brass polish.'],
  ['whimsy', 'tenMinutes', 'Triumphant Pose Spark', 'Whenever you finish moving on your turn, tiny harmless sparklers fizz behind your heels.'],
  ['buff', 'oneMinute', 'Whirlwind Wink', 'Wink at one creature within 30 feet as a free reaction; they are momentarily amused, reducing their next attack roll by 1d4.'],
  ['whimsy', 'untilRest', 'Pastel Hair Tips', 'The tips of your hair shift to cheerful cotton-candy blue and lavender until your next long rest.'],
  ['whimsy', 'tenMinutes', 'Courteous Echo', 'Every door you close whispers a polite “Thank you!” in a tiny velvet voice.'],
  ['buff', 'tenMinutes', 'Cozy Cloak Warmth', 'Your cloak warms like fresh laundry straight from the hearth, protecting you from chilly drafts and damp rain.'],
  ['neutral', 'instant', 'Mini Rainbow Arch', 'A crisp three-foot rainbow arcs overhead between you and the closest ally for ten seconds.'],
  ['whimsy', 'oneHour', 'Floating Spoon', 'A gleaming silver spoon hovers patiently near your pack, ready to stir soup or tea on command.'],
  ['risk', 'oneMinute', 'Balloon Squeak Grip', 'Your gloves squeak loudly whenever you grip a weapon or climb, alerting keen ears within 30 feet.'],
  ['buff', 'instant', 'Surprise Goodberry', 'Three glowing sugar-plum berries appear in your palm; each restores 1 hit point when eaten within 24 hours.'],
  ['whimsy', 'tenMinutes', 'Juggling Sparks', 'Three colorful balls of harmless light juggle themselves effortlessly between your shoulders when your hands are idle.'],
  ['whimsy', 'oneHour', 'Sunbeam Companion', 'A warm cat-sized patch of sunlight follows you across the floor and curls up by your boots whenever you stop.'],
  ['buff', 'oneRound', 'Fool’s Fortune', 'Chaotic whimsy bends the odds; treat any roll of 2 on your next d20 check as a 10 instead.'],
  ['neutral', 'tenMinutes', 'Musical Raindrops', 'Dripping water or falling pebbles within 20 feet chime like a gentle wind-chime xylophone.'],
  ['whimsy', 'tenMinutes', 'Confetti Halo', 'A slow-spinning halo of tiny golden paper stars crowns your head, gently twinkling as you speak.'],
  ['buff', 'oneMinute', 'Encore Spark', 'Your buoyant energy is contagious; allies starting their turn within 10 feet gain +5 feet of walking speed.'],
  ['whimsy', 'instant', 'Grand Finale Bow', 'Fireworks of harmless silver sparkles pop overhead in the shape of a smiling wizard hat while soft lute chords fade out.'],
];

/**
 * High-Chaos Hardcore (100 original high-stakes volatile surges)
 * Exact distribution: 25 Buff, 10 Whimsy, 15 Neutral, 50 Risk
 */
const CHAOS_RAW: readonly RawEntry[] = [
  ['risk', 'instant', 'Volatile Shockwave', 'Raw force erupts from your core; every creature within 10 feet (including you) takes 2d6 force damage (DC 14 Dexterity save for half).'],
  ['risk', 'oneMinute', 'Mana Burn', 'Uncontrolled arcane static scorches your meridians; whenever you cast a leveled spell during this minute, you take 1d6 force damage.'],
  ['buff', 'oneRound', 'Overclocked Weave', 'Time fractures in your favor; you immediately gain one extra action this turn that can be used to Dash, Disengage, Hide, or cast a cantrip.'],
  ['risk', 'oneMinute', 'Rift Gravity Well', 'Crushing gravity pulls everyone within 15 feet toward you; moving away from your square costs double movement.'],
  ['neutral', 'oneMinute', 'Planar Fogbank', 'Thick swirling violet mist fills a 20-foot radius centered on your starting spot, heavily obscuring vision inside.'],
  ['risk', 'instant', 'Arcane Misfire', 'A stray bolt of lightning arcs to the nearest metallic object or armored creature within 30 feet, dealing 2d8 lightning damage (DC 14 Dexterity save for half).'],
  ['buff', 'oneMinute', 'Phoenix Aura', 'Blazing wings of golden flame wrap your shoulders; you gain resistance to fire damage and shed bright light in a 30-foot radius.'],
  ['risk', 'oneRound', 'Shattered Focus', 'A psychic thunderclap snaps your concentration; make a DC 15 Constitution save or immediately lose concentration on any active spell.'],
  ['whimsy', 'oneHour', 'Obsidian Eyes', 'Your eyes turn pitch black like polished volcanic glass, reflecting flickering embers whenever you speak.'],
  ['risk', 'oneMinute', 'Corrosion Mist', 'Acidic haze clings to your gear; non-magical shields and melee weapons within 5 feet suffer a temporary -1 penalty until cleaned after combat.'],
  ['buff', 'instant', 'Siphoned Vitality', 'Chaotic lifeforce leaps to you; you regain 2d8 hit points, and one random creature within 15 feet takes 1d6 necrotic damage.'],
  ['risk', 'oneRound', 'Dimensional Stumble', 'You blink 25 feet in a random direction; if you arrive in midair or hazards, resolve falling or terrain immediately.'],
  ['neutral', 'instant', 'Quake Tremor', 'A sharp tremor shakes a 30-foot radius, toppling loose stacked crates, candles, and unsecured glassware.'],
  ['risk', 'oneMinute', 'Searing Feedback', 'Your skin crackles with unstable heat; you take 1d4 fire damage at the start of each of your turns until you spend an action to douse yourself.'],
  ['risk', 'oneMinute', 'Blinding Static', 'Jagged white arcs dance across your vision; you have disadvantage on Perception checks relying on sight and ranged attacks beyond 30 feet.'],
  ['buff', 'oneMinute', 'Stormcaller Conduit', 'Lightning supercharges your spells; once per turn when you deal elemental damage, add +1d6 lightning damage to one target.'],
  ['risk', 'instant', 'Frost Nova Backlash', 'Bitter rime explodes in a 15-foot radius; all creatures in the area take 2d6 cold damage (DC 13 Constitution save for half) and lose 10 feet of speed for 1 round.'],
  ['neutral', 'oneMinute', 'Echoing Rift', 'All spoken sounds within 30 feet distort into eerie reversed whispers, doubling the DC to hear distant verbal cues clearly.'],
  ['risk', 'oneRound', 'Spell Lockout', 'Your weave channels jam briefly; you cannot cast spells of 1st level or higher until the start of your next turn.'],
  ['whimsy', 'tenMinutes', 'Ash Halo', 'A slow swirling ring of weightless charcoal ash and glowing sparks orbits your head like a volcanic crown.'],
  ['risk', 'oneMinute', 'Exposed Guard', 'Arcane repulsion pushes armor plates slightly askew; your Armor Class decreases by 2 until the surge dissipates.'],
  ['buff', 'instant', 'Temporal Rewind', 'A sudden hairline rift pulls you back to safety; you immediately undo the last 10 feet of movement and gain 2d6 temporary hit points.'],
  ['risk', 'instant', 'Thunderous Detonation', 'A sonic boom audible 300 feet away erupts around you; creatures within 10 feet take 2d6 thunder damage and are deafened for 1 round (DC 14 Con save halves and avoids deafness).'],
  ['risk', 'oneMinute', 'Magnetic Vortex', 'Loose metal weapons and projectiles bend toward you; ranged weapon attacks using metal ammunition gain +2 to hit you.'],
  ['neutral', 'tenMinutes', 'Rift Frostline', 'Thin shimmering frost seals unlocked doors and coats floors within 20 feet, cracking loudly whenever stepped upon.'],
  ['risk', 'oneRound', 'Gravity Reversal Spike', 'You shoot 15 feet straight upward before snapping back down; take normal falling damage unless you catch a ledge or cast a mitigating spell.'],
  ['buff', 'oneMinute', 'Arcane Bulwark', 'Hardened hexagonal plates of crimson force shield you, granting +3 Armor Class and advantage on Strength saving throws.'],
  ['risk', 'oneMinute', 'Unstable Footing', 'Micro-rifts open beneath your stride; whenever you move more than 15 feet on your turn, succeed on a DC 13 Dexterity save or fall prone.'],
  ['risk', 'instant', 'Drain of Embers', 'Nearby heat vanishes into the void; all open flames within 30 feet extinguish and every creature within 10 feet takes 1d8 cold damage.'],
  ['whimsy', 'untilRest', 'Crackling Voice', 'Your voice snaps like dry lightning and smells faintly of sulfur until your next long rest.'],
  ['buff', 'oneRound', 'Maximized Spark', 'Raw power floods your next spell; if you cast a damaging spell before your next turn ends, maximize one of its damage dice.'],
  ['risk', 'oneMinute', 'Volatile Echoes', 'A hostile shadow-copy of your magic lingers; at the end of your turn, roll a d6—on a 1, you take 1d6 psychic damage.'],
  ['neutral', 'oneMinute', 'Flickering Reality', 'Walls and furniture within 25 feet briefly shimmer translucent like heat haze, making depth perception eerie.'],
  ['risk', 'instant', 'Forced Swap', 'Space twists violently; you instantly swap positions with the nearest creature (ally or foe) within 30 feet.'],
  ['buff', 'oneRound', 'Adrenaline Overdrive', 'Controlled chaotic static surges through your reflexes; your walking speed increases by 15 feet and you gain advantage on Dexterity saves until your next turn ends.'],
  ['buff', 'oneMinute', 'Spectral Wings', 'Jagged wings of pure violet force sprout from your back, granting a flying speed of 30 feet.'],
  ['risk', 'oneMinute', 'Arcane Beacon', 'A roaring pillar of chaotic light locks onto your location; enemies within 60 feet have advantage on their first attack roll against you each round.'],
  ['risk', 'instant', 'Poisonous Spore Burst', 'A choking cloud of glowing amber spores erupts in a 10-foot radius; creatures inside must pass a DC 13 Constitution save or be poisoned for 1 round.'],
  ['neutral', 'instant', 'Gravity Hush', 'All loose small objects under 5 pounds within 20 feet rise 3 feet and clatter down simultaneously three seconds later.'],
  ['risk', 'oneMinute', 'Weave Fragility', 'Protective wards crackle thin; you have disadvantage on saving throws against spells for the next minute.'],
  ['buff', 'instant', 'Chaos Surge Restoration', 'A wild current of raw weave snaps back into your reserve; regain one expended 1st-level spell slot (or 1d10 temporary hit points if none are spent).'],
  ['whimsy', 'oneHour', 'Floating Embers', 'Tiny harmless sparks drip continuously from your sleeves like upside-down rain.'],
  ['risk', 'oneRound', 'Psychic Static', 'A chorus of planar whispers floods your mind; you take 1d8 psychic damage and cannot use reactions until your next turn.'],
  ['risk', 'oneMinute', 'Brittle Ground', 'The ground in a 15-foot radius fractures into jagged stone shards, becoming difficult terrain that deals 1 piercing damage per 5 feet moved.'],
  ['buff', 'oneMinute', 'Phase Blur', 'Your outline flickers between planes; attack rolls against you suffer disadvantage while you are not incapacitated.'],
  ['risk', 'instant', 'Arcane Recoil', 'Your spell fires with ferocious kickback; you are hurled 15 feet directly away from your target and knocked prone on a failed DC 13 Strength save.'],
  ['neutral', 'tenMinutes', 'Planar Static Field', 'All non-magical light sources within 30 feet flicker purple and cast dancing double shadows.'],
  ['risk', 'oneMinute', 'Siphoning Chill', 'Freezing rift energy clings to your boots; your walking speed is halved until you take fire damage or the minute expires.'],
  ['risk', 'oneRound', 'Wild Ricochet', 'Unstable mana twists your next ranged attack or spell; if it misses, it arcs toward a random creature within 10 feet of the original target.'],
  ['buff', 'oneMinute', 'Titan Grip', 'Crackling gauntlets of force amplify your strength; gain advantage on Strength checks and +2 damage on melee hits.'],
  ['risk', 'instant', 'Volatile Acid Splash', 'Hissing emerald droplets spray in a 10-foot radius around you; every creature in range takes 1d8 acid damage (DC 13 Dexterity save avoids).'],
  ['whimsy', 'oneHour', 'Silver Lightning Veins', 'Harmless glowing silver lines trace beneath the skin of your hands like tiny branching bolts.'],
  ['risk', 'oneMinute', 'Silence Bubble', 'A 10-foot sphere of utter dead silence locks around your starting point; no sound or verbal spells can function inside it.'],
  ['neutral', 'oneMinute', 'Rift Winds', 'Howling gusts swirl across a 30-foot circle, scattering loose papers, arrows on the ground, and smoke clouds.'],
  ['risk', 'instant', 'Necrotic Backwash', 'Shadowy tendrils whip outward from your core; you take 2d4 necrotic damage and cannot regain hit points until the start of your next turn.'],
  ['buff', 'instant', 'Blink Strike', 'You teleport up to 20 feet to an unoccupied space you can see and gain advantage on your next attack roll this turn.'],
  ['risk', 'oneMinute', 'Cursed Echo', 'Whenever you roll a natural 1 or 2 on a d20 during this minute, you take 1d6 force damage from violent backlash.'],
  ['risk', 'oneRound', 'Disarming Jolt', 'A painful shock jumps through your palms; pass a DC 13 Constitution save or drop whatever you are holding.'],
  ['neutral', 'instant', 'Mirror Shards', 'Harmless floating planes of mirrored air reflect the battlefield from impossible angles for six seconds before shattering silently.'],
  ['buff', 'oneMinute', 'Aether Shield', 'A surging sphere of arcane force absorbs the first 15 points of damage you take before bursting harmlessly.'],
  ['risk', 'oneMinute', 'Uncontrolled Levitation', 'You float 5 feet off the ground with no propulsion; without pushing off a solid wall or object, you cannot move horizontally.'],
  ['risk', 'instant', 'Fireburst Ring', 'A volatile ring of flame expands 10 feet around you; every creature inside takes 2d6 fire damage (DC 14 Dexterity save for half) and flammable objects ignite.'],
  ['whimsy', 'tenMinutes', 'Smoking Footprint', 'Every step leaves a tiny wisp of dark violet smoke curling upward from the ground.'],
  ['buff', 'oneRound', 'Chrono Split', 'A phantom afterimage repeats your strike; once before your next turn ends, add 1d8 force damage to a hit you score.'],
  ['risk', 'oneMinute', 'Shattered Composure', 'Eldritch dread brushes your mind; you are frightened of the nearest hostile creature until you pass a DC 13 Wisdom save at the end of your turn.'],
  ['neutral', 'tenMinutes', 'Heavy Air Pressure', 'Air pressure spikes noticeably within 30 feet, popping ears and muffling distant voices.'],
  ['risk', 'instant', 'Rift Pull', 'Every creature within 20 feet is yanked 10 feet straight toward you on a failed DC 13 Strength saving throw.'],
  ['buff', 'oneMinute', 'Resonant Counterforce', 'Crackling defensive weave wraps your focus; you gain +2 to spell attack rolls and advantage on checks to keep concentration.'],
  ['buff', 'oneMinute', 'Spellbreaker Edge', 'Your aura disrupts rival magic; you gain +2 to saving throws against spells and +2 to Counterspell or Dispel checks.'],
  ['risk', 'oneRound', 'Staggering Surge', 'Overload locks your muscles for a beat; you lose your bonus action and your walking speed drops to 10 feet on your next turn.'],
  ['neutral', 'instant', 'Chromatic Flash', 'A blindingly vivid aurora sweeps across the ceiling or sky above for six seconds without harming sight.'],
  ['risk', 'instant', 'Chain Spark', 'Jagged electricity jumps from you to up to two creatures within 15 feet; each target (and you) takes 1d8 lightning damage (DC 13 Dex save halves).'],
  ['buff', 'instant', 'Battlefield Mend', 'Violent weave snaps into sudden symmetry; you and up to two allies within 20 feet regain 1d8 hit points each.'],
  ['whimsy', 'oneHour', 'Gravity Hair Spike', 'Every hair on your head stands straight on end as though charged by an imminent lightning strike.'],
  ['risk', 'oneMinute', 'Vulnerable Flesh', 'Your protective aura inverts; the next time you take bludgeoning, piercing, or slashing damage, add +1d6 bonus force damage.'],
  ['risk', 'oneMinute', 'Slippery Rift Zone', 'A 15-foot patch of frictionless arcane ice forms under you; creatures entering or starting their turn there must pass a DC 13 Dexterity save or fall prone.'],
  ['buff', 'oneMinute', 'Elemental Mastery', 'Raw elemental power obeys your will; ignore resistance to fire, cold, or lightning damage on your spells.'],
  ['neutral', 'oneMinute', 'Whispering Rift', 'A harmless two-inch tear in space floats nearby, emitting the faint sound of ocean waves from another world.'],
  ['risk', 'instant', 'Radiant Burnout', 'Harsh white glare sears your eyes; pass a DC 13 Constitution save or be blinded until the end of your next turn.'],
  ['risk', 'oneRound', 'Mana Jam', 'Volatile resonance scrambles somatic gestures; weapon attacks and spells with somatic components suffer a -2 penalty on your next turn.'],
  ['buff', 'oneRound', 'Lightning Dash', 'You turn briefly into a bolt of arc light; your movement speed doubles this turn and passing through enemy spaces does not provoke opportunity attacks.'],
  ['risk', 'oneMinute', 'Volatile Proximity', 'Unstable force crackles around you; any creature that starts its turn within 5 feet of you takes 1d4 force damage.'],
  ['whimsy', 'tenMinutes', 'Inverted Shadow', 'Your shadow glows dull crimson and stretches twice as tall as your actual frame.'],
  ['neutral', 'instant', 'Time Hiccup', 'Every loose falling leaf, dust mote, or arrow freezes midair for a split second before resuming motion with a sharp pop.'],
  ['risk', 'instant', 'Sonic Knockback', 'A crushing pressure wave shoves you and all creatures within 10 feet away by 10 feet; creatures hitting a wall take 1d6 bludgeoning damage.'],
  ['buff', 'oneMinute', 'Unstoppable Momentum', 'Arcane adrenaline renders you immune to being paralyzed, restrained, or slowed by non-magical difficult terrain.'],
  ['risk', 'oneMinute', 'Arcane Bleed', 'Wild magic leaks from every wound; whenever you take damage during this minute, sparks deal 1d4 extra lightning damage to a random adjacent creature.'],
  ['risk', 'oneRound', 'Sudden Exhaustion Wave', 'A spike of heavy gravity saps your vigor; you have disadvantage on your next ability check or Strength saving throw.'],
  ['buff', 'instant', 'Rift Purge', 'Violent golden flame burns away malign influences; immediately end one poisoned, blinded, deafened, or paralyzed effect on yourself.'],
  ['neutral', 'tenMinutes', 'Crystalline Frostwork', 'Harmless geometric crystal patterns creep across nearby stone surfaces in a 15-foot circle.'],
  ['risk', 'instant', 'Chaos Tether', 'A glowing leash of raw force snaps between you and the nearest creature within 20 feet; neither of you can move more than 20 feet apart until your next turn ends.'],
  ['whimsy', 'untilRest', 'Smoldering Footprints', 'Your heels leave faint scorch marks on stone or wood until your next long rest, without starting fires.'],
  ['risk', 'oneMinute', 'Overload Tremor', 'Your hands shake with excess voltage; you have disadvantage on Sleight of Hand checks and ranged weapon attacks.'],
  ['buff', 'oneMinute', 'Vortex Armor', 'Spinning debris and force currents form a barrier around you, reducing all incoming melee and ranged damage by 3 points per hit.'],
  ['risk', 'instant', 'Void Flash', 'Darkness swallows a 15-foot sphere centered on you for 1 round, blocking even normal darkvision.'],
  ['neutral', 'oneMinute', 'Arcane Bell Toll', 'A resonant deep gong sounds every six seconds at your location, audible out to 100 feet.'],
  ['buff', 'oneRound', 'Weave Detonation Control', 'You master the chaos briefly; choose one creature within 30 feet to take 2d6 force damage (DC 14 Dexterity save for half) while you take none.'],
  ['risk', 'instant', 'Double Surge Instability', 'A violent pulse deals 1d8 force damage to you immediately and raises your next surge check threshold by +2 (if tracking escalation).'],
  ['whimsy', 'oneHour', 'Planar Afterglow', 'Faint violet aurora trails follow your silhouette whenever you move faster than a walk.'],
  ['buff', 'instant', 'Apex Convergence', 'Against all odds, the chaos aligns cleanly; you regain 2d6 hit points, gain +2 AC for 1 minute, and end one debilitating condition on yourself.'],
];

export const WILD_MAGIC_TABLES: Record<TablePresetId, WildMagicEntry[]> = {
  classic: buildTable(CLASSIC_RAW),
  whimsical: buildTable(WHIMSICAL_RAW),
  chaos: buildTable(CHAOS_RAW),
};

export const TABLE_DISTRIBUTIONS: Record<TablePresetId, TableDistribution> = {
  classic: { buff: 35, whimsy: 25, neutral: 20, risk: 20 },
  whimsical: { buff: 25, whimsy: 50, neutral: 15, risk: 10 },
  chaos: { buff: 25, whimsy: 10, neutral: 15, risk: 50 },
};

export function cloneWildMagicTable(preset: TablePresetId): WildMagicEntry[] {
  return WILD_MAGIC_TABLES[preset].map((entry) => ({ ...entry }));
}

export function computeDistribution(entries: readonly WildMagicEntry[]): TableDistribution {
  const dist: TableDistribution = { buff: 0, whimsy: 0, neutral: 0, risk: 0 };
  for (const item of entries) {
    dist[item.category] += 1;
  }
  return dist;
}

const VALID_CATEGORIES = new Set<SurgeCategory>(['buff', 'whimsy', 'neutral', 'risk']);
const VALID_DURATIONS = new Set<SurgeDuration>([
  'instant',
  'oneRound',
  'oneMinute',
  'tenMinutes',
  'oneHour',
  'untilRest',
]);

export interface ParseTableResult {
  ok: boolean;
  entries?: WildMagicEntry[];
  errorCode?: 'invalidJson' | 'invalidFormat' | 'invalidLength';
}

export function parseImportedTableJson(rawJson: string): ParseTableResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errorCode: 'invalidJson' };
  }

  let candidateList: unknown;
  if (Array.isArray(parsed)) {
    candidateList = parsed;
  } else if (
    parsed &&
    typeof parsed === 'object' &&
    'entries' in parsed &&
    Array.isArray((parsed as { entries: unknown }).entries)
  ) {
    candidateList = (parsed as { entries: unknown[] }).entries;
  } else {
    return { ok: false, errorCode: 'invalidFormat' };
  }

  const list = candidateList as unknown[];
  if (list.length !== 100) {
    return { ok: false, errorCode: 'invalidLength' };
  }

  const normalized: WildMagicEntry[] = [];
  for (let i = 0; i < 100; i++) {
    const row = list[i];
    if (!row || typeof row !== 'object') {
      return { ok: false, errorCode: 'invalidFormat' };
    }
    const obj = row as Record<string, unknown>;
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    const effect = typeof obj.effect === 'string' ? obj.effect.trim() : '';
    if (!title || !effect) {
      return { ok: false, errorCode: 'invalidFormat' };
    }
    const rawCat = typeof obj.category === 'string' ? obj.category.trim() : 'neutral';
    const category: SurgeCategory = VALID_CATEGORIES.has(rawCat as SurgeCategory)
      ? (rawCat as SurgeCategory)
      : 'neutral';
    const rawDur = typeof obj.duration === 'string' ? obj.duration.trim() : 'instant';
    const duration: SurgeDuration = VALID_DURATIONS.has(rawDur as SurgeDuration)
      ? (rawDur as SurgeDuration)
      : 'instant';

    normalized.push({
      roll: i + 1,
      category,
      duration,
      title: title.slice(0, 120),
      effect: effect.slice(0, 500),
    });
  }

  return { ok: true, entries: normalized };
}
