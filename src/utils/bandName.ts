import { randomInt, shuffle } from '@/utils/random';

export type BandGenre =
  | 'any'
  | 'indie'
  | 'metal'
  | 'punk'
  | 'jazz'
  | 'synthwave'
  | 'folk'
  | 'hiphop'
  | 'pop'
  | 'postrock'
  | 'blues';

export type ConcreteBandGenre = Exclude<BandGenre, 'any'>;

export type NameStructure = 'any' | 'single' | 'two' | 'thePlural' | 'phrase';

export type SoundPreference = 'any' | 'alliteration' | 'rhyme';

export type BandMood = 'any' | 'dark' | 'energetic' | 'dreamy' | 'retro';

export type GrammarTemplateId =
  | 'coinedCompound'
  | 'singleArchetype'
  | 'adjNoun'
  | 'nounNoun'
  | 'thePlural'
  | 'ofPhrase'
  | 'andPhrase'
  | 'poeticPhrase';

export interface BandNameResult {
  id: string;
  name: string;
  genre: ConcreteBandGenre;
  structure: Exclude<NameStructure, 'any'>;
  template: GrammarTemplateId;
  debutAlbum: string;
  soundTag: 'alliteration' | 'rhyme' | null;
}

export interface GenerateBandNamesOptions {
  genre: BandGenre;
  structure: NameStructure;
  sound: SoundPreference;
  mood: BandMood;
  seedKeyword: string;
  count: number;
}

interface GenreLexicon {
  adjectives: string[];
  nouns: string[];
  plurals: string[];
  abstracts: string[];
  albumFramings: string[];
}

export const CONCRETE_GENRES: readonly ConcreteBandGenre[] = [
  'indie',
  'metal',
  'punk',
  'jazz',
  'synthwave',
  'folk',
  'hiphop',
  'pop',
  'postrock',
  'blues',
] as const;

export const GRAMMAR_TEMPLATE_COUNT = 8;

const w = (raw: string): string[] => raw.trim().split(/\s+/);

const GENRE_LEXICONS: Record<ConcreteBandGenre, GenreLexicon> = {
  indie: {
    adjectives: w(
      'Velvet Paper Amber Hollow Faded Pastel Silver Quiet Coastal Blurry Ceramic Borrowed Distant Glassy Dusty Muted Golden Pale Static Modest Wandering Autumnal Sunlit Breezy Soft Fragile Painted Warm Secret Tiny Faint Velveteen Coastal Sleepless Crooked Gentle Vintage Stray Tender Narrow Shy Pale Coppery Misty Polaroid'
    ),
    nouns: w(
      'Cassette Bicycle Almanac Arcade Balcony Sparrow Postcard Lantern Suburbia Harbor Sweater Motel Record Polaroid Orchard Train Porch Vinyl Cinema Compass Terrace Teacup Notebook Window Chimney Radio Umbrella Garden Attic Hallway Tramway Echo Meadow Coastline Lighthouse Envelope Typewriter Bookstore Cafe Fountain Bridge Canvas Jacket Sundial Corridor Sofa Rooftop'
    ),
    plurals: w(
      'Lanterns Polaroids Sparrows Bicycles Postcards Cassettes Orchards Swallows Roofs Windows Radios Umbrellas Notebooks Hallways Footsteps Letters Bridges Meadows Shadows Mirrors Echoes Curtains Gardens Balconies Records Sweaters Trains Harbors Cinemas Chimneys Teacups Souvenirs Daydreams Silhouettes Footprints Corners Pigeons Satellites Suitcases'
    ),
    abstracts: w(
      'Suburbia Nostalgia October Static Daydream Solitude Reverie Drift Twilight Warmth Distance Silence Youth Fog Afterglow Horizon Rainlight Dusk Summer Haze Memory Stillness Wonder Longing Autumn'
    ),
    albumFramings: [
      'Songs From {abstract}',
      'Postcards to {noun}',
      '{adj} {plural}',
      'Late Night at {noun} Club',
      'Sides of {abstract}',
      'Tapes for {adj} {plural}',
    ],
  },
  metal: {
    adjectives: w(
      'Iron Obsidian Ashen Crimson Hollow Molten Frozen Forsaken Abyssal Shattered Searing Eternal Gilded Blackened Jagged Rotting Cursed Bleak Vicious Brutal Sovereign Pale Relentless Dread Grim Ruined Scorched Merciless Spectral Sulfuric Granite Brazen Feral Venomous Ancient Blighted Monolithic Ruthless Profane Barren Sunken Severed Stark Cindered'
    ),
    nouns: w(
      'Throne Anvil Catacomb Leviathan Spire Scythe Crucible Bastion Fortress Tempest Ossuary Monolith Chasm Forge Pyre Crypt Warden Colossus Chariot Relic Eclipse Ravine Hammer Fang Altar Crown Siege Blade Abyss Glacier Vortex Furnace Hammerhead Cinder Serpent Citadel Pendulum Rift Coffin Pillar Cauldron Scourge Shroud Tomb'
    ),
    plurals: w(
      'Ashes Crowns Blades Serpents Catacombs Legions Pyres Titans Relics Hammers Ravens Phantoms Fangs Chains Tombs Pillars Reapers Specters Chariots Scars Monuments Bastions Crucibles Wolves Ruins Shards Embers Storms Anvils Shadows Gargoyles Obelisks Prophecies Cinders Screams Graves Vultures Warlords Monoliths'
    ),
    abstracts: w(
      'Oblivion Ruin Ash Perdition Frost Desolation Wrath Eclipse Torment Silence Entropy Vengeance Doom Dread Fury Void Sorrow Decay Shadow Carnage Thunder Extinction Chaos Ironclad Nightfall'
    ),
    albumFramings: [
      'Architects of {abstract}',
      'Beneath the {adj} {noun}',
      '{noun} of {abstract}',
      'Reign of {plural}',
      'Hymns to {abstract}',
      'Ashes Over {noun}',
    ],
  },
  punk: {
    adjectives: w(
      'Riot Static Broken Cheap Rusty Cracked Loud Filthy Broke Stray Raw Noisy Deadbeat Wild Ripped Burnt Plastic Scuffed Angry Reckless Bored Vacant Bitter Crooked Concrete Greasy Shabby Frantic Messy Scratched Rotten Sore Jaded Snarky Brutal Loose Grimy Worn Numb Sloppy Wired Trashy Feral Blunt'
    ),
    nouns: w(
      'Alley Basement Siren Concrete Bottle Riot Static Curb Subway Graffiti Switchblade Dumpster Garage Payphone Fuse Razor Jacket Gutter Pavement Bumper Wire Sirenhead Stampede Megaphone Trashcan Brick Sidewalk Chainlink Locker Kickdrum Amplifier Snare Sticker Trenchcoat Ratchet Crowbar Turnstile Firecracker Bleacher Motel Busstop'
    ),
    plurals: w(
      'Sirens Alleyways Basements Riots Switchblades Bricks Amplifiers Jackets Curbs Payphones Stickers Sneakers Dumpsters Wires Fuses Locks Razors Bottles Sneakers Vandals Misfits Dropouts Rebels Thrashers Outcasts Bouncers Skateboards Crowbars Turnstiles Subways Pavements Garages Megaphones Knuckles Bruises Burnouts Punks Scars Rats'
    ),
    abstracts: w(
      'Noise Anarchy Feedback Static Chaos Trouble Friction Grit Rebellion Speed Mayhem Spite Burnout Fury Volume Revolt Clutter Wreckage Defiance Grit Statichead Clamor Havoc Pressure'
    ),
    albumFramings: [
      'No Future in {noun}',
      '{adj} {plural} Forever',
      'Live From the {noun}',
      '{abstract} on 45 RPM',
      'Zero {abstract}',
      'Smash the {noun}',
    ],
  },
  jazz: {
    adjectives: w(
      'Velvet Indigo Smoky Blue Satin Brass Amber Midnight Cool Mellow Crisp Smooth Sultry Golden Syncopated Late Warm Silky Low Deep Brushed Ivory Copper Dusky Swaying Swinging Loose Dim Noir Plush Soft Coolest Modal Crooning Subtle Tender Lounge Quiet Slick Hazy Muted Burnished Languid'
    ),
    nouns: w(
      'Saxophone Trumpet Clarinet Quartet Quintet Lounge Espresso Bourbon Velvetine Skylight Alleyway Vinyl Cymbal Hihat Upright Brasswork Quartetroom Speakeasy Countertop Marquee Streetlamp Fedora Martini Cadence Soliloquy Groove Chord Riff Melody Chorus Counterpoint Octave Nocturne Promenade Boulevard Bistro Piano Keyboard Bassline Trombone Vibraphone'
    ),
    plurals: w(
      'Horns Notes Bluebirds Nocturnes Quartets Quintets Keys Chords Cymbals Streetlamps Shadows Cadences Melodies Silhouettes Lounges Marquees Trombones Clarinetists Basslines Silhouettes Grooves Intervals Solos Standards Vinyls Skylights Boulevards Vibraphones Reeds Brushes Measures Harmonies Octaves Riffers Pedals Echoes Lanterns'
    ),
    abstracts: w(
      'Midnight Indigo Blue Velvet Swing Cadence Improvisation Harmony Afterhours Noir Reverie Solitude Smoke Tempo Pulse Coolness Rhythm Grace Nuance Resonance Drift Moonlight Groove Silence'
    ),
    albumFramings: [
      'Blue {noun} Sessions',
      'After Hours in {abstract}',
      '{adj} {noun} Quartet',
      'Live at the {adj} Lounge',
      'Sketches of {abstract}',
      '{plural} at Midnight',
    ],
  },
  synthwave: {
    adjectives: w(
      'Neon Chrome Electric Laser Cyber Holographic Ultraviolet Digital Infrared Retro Hyper Stellar Plasma Magnetic Analog Cosmic Turbo Crimson Magenta Cyan Kinetic Solar Lunar Midnight Spectral Pixelated Prism Virtual Phosphor Synthetic Radiant Vapor Glitch Chromeplated Orbital Midnighted Glowing Pulsing Vector Linear Sonic Quantum Binary'
    ),
    nouns: w(
      'Driveway Highway Arcade Horizon Gridline Vector Cassette Laserdisc Skyline Overpass Synth Oscillator Circuit Radar Satellite Beacon Mirage Matrix Frequency Pulsewave Miragecar Interceptor Outrun Neonlight Starfighter Terminal Cockpit Subspace Waveguide Hologram Prismcore Datastream Cyberpunk Voltage Nightdrive Dashboard Strobe Transponder Turntable'
    ),
    plurals: w(
      'Lasers Circuits Horizons Arcades Satellites Signals Vectors Beacons Skylines Overpasses Pulses Frequencies Grids Mirrors Neonlights Holograms Synthlines Highways Mirages Terminals Frequencies Circuits Interceptors Starfighters Waves Transmissions Nightdrives Strobes Oscillators Matrices Pixels Radars Orbits Beams'
    ),
    abstracts: w(
      'Outrun Neon Voltage Velocity Horizon Midnight Starlight Telemetry Frequency Distortion Pulse Analog Hyperdrive Glow Mirage Afterglow Telemetry Static Orbit Twilight Overdrive Retrograde Transmission'
    ),
    albumFramings: [
      '1984 {noun} Protocol',
      '{adj} {noun} Overdrive',
      'Signals From {abstract}',
      'Midnight {plural}',
      'Escape to {adj} {noun}',
      '{abstract} 2099',
    ],
  },
  folk: {
    adjectives: w(
      'Cedar Willow Hollow Oaken Meadow Pinewood Timber Autumn Riverbed Woven Mossy Amber Hearthside Russet Dusty Golden Gentle Wildwood Briar Coppery Sunlit Weathered Barefoot Winding Stony Brambled Birchwood Dewy Ashen Loamy Rustic Harvest Quiet Misty Pastoral Warm Woollen Painted Drifting Timbered Hearth'
    ),
    nouns: w(
      'Lantern Orchard Cabin Banjo Fiddle Meadow Creek Willow Cedar Millstone Porchlight Harvest Compass Timberline Trailhead Hearth Kettle Valley Ridge Sparrow Wren Lark Stag Acorn Clover Thistle Bracken Brook Barnloft Wagon Quilt Locket Plowshare Cider Millpond Pine Bramble Birch Hollowway'
    ),
    plurals: w(
      'Willows Sparrows Lanterns Cedars Orchards Valleys Ridges Meadows Fiddles Banjos Creeks Briars Larks Wrens Trails Cabins Harvests Clovers Thistles Pines Birches Stones Leaves Brooks Timberlines Rivers Acornbeds Hearthfires Stories Ballads Footpaths Shadows Campfires Crossroads Songs Millstones'
    ),
    abstracts: w(
      'Timber Harvest Solitude Autumn Kinship Wanderlust Hearthside Stillness Dusk Wildwood Memory Drift Folklore Dawn Longing Weather Lore Meadowlight Rainwater Dust Twilight Homecoming'
    ),
    albumFramings: [
      'Ballads of {abstract}',
      'Down by the {adj} {noun}',
      '{plural} & Timber',
      'Letters From {noun} Valley',
      'Songs for the {adj} Road',
      'Winter in {abstract}',
    ],
  },
  hiphop: {
    adjectives: w(
      'Concrete Golden Royal Velvet Sharp Raw Prime Heavy Smooth Cold Crowned Liquid Platinum Urban Classic Crisp Gritty Streetwise Bold Real True Slick Pure Untamed Loud Elevated Grand Vivid Supreme Savage Lethal Fierce Priceless Kinetic Fresh Direct Stark Lucid Primal Silent'
    ),
    nouns: w(
      'Cipher Crown Vinyl Turntable Concrete Skyline Metro Borough Subway Boombox Anthem Micstand Studio Cassette Verse Rhythm Cadence Empire Dynasty Blueprint Hustle Block Pavement Bridge Cornerstone Rooftop Echochamber Bassline Subbass Drumkit Sampler Vault Kingdom Throne Legacy Streetlight Shadowbox'
    ),
    plurals: w(
      'Ciphers Crowns Anthems Verses Blueprints Turntables Rhythms Beats Studios Boroughs Bridges Rooftops Legends Kings Queens Architects Hustlers Prophets Poets Mavericks Rebels Pioneers Vaults Empires Dynasties Shadows Corners Frequencies Echoes Silhouettes Tracks Samples Micchecks'
    ),
    abstracts: w(
      'Legacy Cadence Rhythm Velocity Empire Truth Pressure Grit Crownwork Focus Ambition Motion Resonance Heritage Concrete Clarity Elevation Mastery Flow Precision Culture Impact'
    ),
    albumFramings: [
      'The {adj} {noun} Tape',
      'Chronicles of {abstract}',
      '{noun} State of Mind',
      '{adj} {plural} Vol. 1',
      'Built on {abstract}',
      'Midnight {noun} Sessions',
    ],
  },
  pop: {
    adjectives: w(
      'Sugar Velvet Glitter Crystal Electric Peach Cherry Sunny Fizzy Candy Glossy Sparkling Golden Pastel Bright Honeyed Sweet Neon Starry Shimmering Vivid Breezy Radiant Dreamy Lucky Cosmic Lush Dazzling Rosy Juicy Minty Silky Glossy Plush Buoyant Playful Vibrant Glossy Crisp'
    ),
    nouns: w(
      'Confetti Disco Mirrorball Starlight Daydream Heartbeat Carousel Ribbon Champagne Lemonade Sundae Polaroid Spotlight Runway Sparkler Fireworks Bubblegum Rainbow Melody Chorus Glitterball Kissmark Skyline Penthouse Perfume Rollerblade Cherrybomb Cupcake Flamingo Prism Lollipop Stardust Velvetbox'
    ),
    plurals: w(
      'Heartbeats Sparklers Rainbows Daydreams Confettis Mirrors Spotlights Melodies Ribbons Starlights Fireworks Polaroids Carousels Cherries Peaches Prisms Sunbeams Diamonds Glitters Clouds Kisses Neonhearts Bubbles Candies Stars Discos Beats Echoes'
    ),
    abstracts: w(
      'Starlight Euphoria Glamour Sunshine Sparkle Rush Daydream Bliss Chemistry Radiance Magic Glow Wonder Delight Fever Pulse Paradise Shimmer Gravity Romance'
    ),
    albumFramings: [
      '{adj} {abstract}',
      'Dancing in {abstract}',
      '{noun} Hearts Club',
      '{adj} {plural} Deluxe',
      'Pure {abstract}',
      'Midnight {noun} Pop',
    ],
  },
  postrock: {
    adjectives: w(
      'Distant Vast Glacial Silent Endless Pale Trembling Fractured Suspended Weightless Submerged Monochrome Sunken Luminous Astral Horizonless Still Echoing Submerged Drifting Solitary Hollow Fading Liminal Quiet Slow Expanding Frozen Bleak Ethereal Ambient Shimmering Faraway Quietest Coastal'
    ),
    nouns: w(
      'Glacier Horizon Archipelago Monsoon Observatory Telemetry Lighthouse Peninsula Meridian Equinox Solstice Tidepool Canyon Estuary Beacon Cathode Nebula Crater Monolith Atmosphere Stratosphere Shoreline Tundra Driftwood Reverberation Feedback Catharsis Tideway Afterimage'
    ),
    plurals: w(
      'Glaciers Horizons Observatories Archipelagos Lighthouses Meridians Tides Estuaries Nebulas Craters Signals Reverberations Echoes Silhouettes Monoliths Shorelines Canopies Constellations Atmospheres Frequencies Waves Satellites Footsteps Distances Ruins Stillnesses'
    ),
    abstracts: w(
      'Solitude Distance Gravity Silence Stillness Immersion Drift Permanence Departure Horizon Resonance Collapse Afterglow Weightlessness Vastness Equinox Submersion Memory Twilight Catharsis'
    ),
    albumFramings: [
      'We Built {plural} for {abstract}',
      'Long Distance {noun}',
      'The Quiet Before {abstract}',
      'Maps of {adj} {plural}',
      'Variations on {abstract}',
      'Toward the {adj} {noun}',
    ],
  },
  blues: {
    adjectives: w(
      'Dusty Muddy Smokey Whiskey Rusty Gravelly Weary Rambling Lonesome Midnight Crooked Heavy Blue Slow Gritty Hollow Amber Delta Lowdown Howling Stomping Swampy Scorched Thirsty Coppery Weathered Burnished Troubled Sorrowful Deep Raw Oldtime Southern Crooning'
    ),
    nouns: w(
      'Crossroads Freighttrain Delta Jukejoint Harmonica Slideguitar Porchstep Whistle Bayou Gravelroad Railcar Trestle Smokehouse Whiskeyglass Lanternlight Boxcar Riverboat Bottleneck Dustbowl Railroad Mudflat Moonshine Porchswing Highwayman Swampwater Backroad Streetcar'
    ),
    plurals: w(
      'Crossroads Boxcars Trains Harmonicas Whistles Shadows Rivers Roads Lanterns Porchsteps Bottlenecks Railcars Swamps Highways Drifters Ramblers Gamblers Preachers Howlers Ghosts Strings Chords Steps Miles'
    ),
    abstracts: w(
      'Heartache Midnight Trouble Solitude Dust Rainwater Longing Grit Sorrow Soul Blueswork Hardship Wanderlust Mercy Rumor Redemption Smoke Thunder Moonlight'
    ),
    albumFramings: [
      'Down at the {adj} {noun}',
      '{noun} Blues',
      'Midnight on {adj} {noun}',
      '{plural} & {abstract}',
      'Tales of {abstract}',
      'Slow {noun} Revival',
    ],
  },
};

const MOOD_MODIFIERS: Record<Exclude<BandMood, 'any'>, { adjectives: string[]; abstracts: string[] }> = {
  dark: {
    adjectives: w(
      'Nocturnal Shadowed Obsidian Grim Hollow Ashen Spectral Bleak Midnight Eclipsed Ruined Abyssal Cursed Velvety Dusky Pale Sunken Haunted'
    ),
    abstracts: w('Shadow Eclipse Dusk Void Silence Nightfall Ruin Ash Dread Fog'),
  },
  energetic: {
    adjectives: w(
      'Electric Kinetic Wild Riotous Blazing Hyper Sonic Turbo Fierce Bold Raw Loud Feral Charged Radiant Explosive Atomic Vivid'
    ),
    abstracts: w('Velocity Voltage Riot Thunder Pulse Impact Rush Motion Fury Spark'),
  },
  dreamy: {
    adjectives: w(
      'Velvet Ethereal Pastel Luminous Drifting Weightless Hazy Misty Starry Floating Shimmering Soft Translucent Celestial Lunar Ambient'
    ),
    abstracts: w('Reverie Drift Afterglow Starlight Mirage Horizon Mist Wonder Stillness'),
  },
  retro: {
    adjectives: w(
      'Vintage Analog Polaroid Neon Cassette Classic Chrome Faded Velveteen Sepia Retrograde Golden Magnetic Vinyl Antique Nostalgic'
    ),
    abstracts: w('Nostalgia Analog Memory Overdrive Tape Telemetry Stardust Twilight'),
  },
};

/** 24 phonetic rhyme families for rhyme/assonance matching */
const RHYME_FAMILIES: readonly string[][] = [
  w('Night Light Flight Sight Bright Might Fright Knight White'),
  w('Flame Frame Name Game Tame Blame Same Claim'),
  w('Haze Blaze Gaze Craze Maze Phase Daze Praise'),
  w('Fire Wire Spire Choir Mire Dire Pyre'),
  w('Stone Throne Bone Tone Zone Lone Drone Cone'),
  w('Gloom Bloom Doom Room Loom Boom Plume'),
  w('Rain Train Chain Vain Pain Grain Plain Main'),
  w('Glow Flow Slow Crow Snow Shadow Meadow Echo'),
  w('King Ring Wing Sing String Spring Sting'),
  w('Dark Spark Mark Bark Stark Shark Park'),
  w('Dust Rust Gust Crust Lust Trust Must'),
  w('Line Shine Pine Spine Vine Shrine Brine'),
  w('Steel Wheel Reel Feel Keel Seal Zeal'),
  w('Ash Crash Flash Smash Trash Clash Dash'),
  w('Gold Cold Bold Hold Fold Sold Told'),
  w('Day Way Gray Ray Stay Play Sway Clay'),
  w('Blue True Clue Glue Hue Rue Crew'),
  w('Tear Fear Clear Near Gear Sheer Spear'),
  w('Thorn Horn Born Scorn Torn Sworn Morn'),
  w('Ride Tide Slide Guide Pride Hide Wide'),
  w('Dream Gleam Stream Beam Seam Steam Team'),
  w('Sound Ground Hound Round Bound Crowned Found'),
  w('West Crest Rest Test Nest Best Quest'),
  w('Air Fair Flare Glare Stare Mare Snare'),
];

const POETIC_PREFIXES = [
  'Before the',
  'After the',
  'Beyond the',
  'Chasing',
  'Under the',
  'Letters from',
  'Signals from',
  'Midnight at',
  'Running with',
  'Waiting for',
];

const COINED_SUFFIXES = [
  'ia',
  'ix',
  'on',
  'is',
  'ara',
  'ova',
  'ex',
  'yn',
  'ium',
  'or',
  'eth',
  'une',
];

/** Exact unique curated imagery word count across the 10 genre lexicons, mood banks, and rhyme families */
export const TOTAL_LEXICON_WORDS: number = (() => {
  const unique = new Set<string>();
  for (const g of CONCRETE_GENRES) {
    const lex = GENRE_LEXICONS[g];
    for (const word of [...lex.adjectives, ...lex.nouns, ...lex.plurals, ...lex.abstracts]) {
      unique.add(`${g}:${word.toLowerCase()}`);
    }
  }
  for (const mood of Object.values(MOOD_MODIFIERS)) {
    for (const word of [...mood.adjectives, ...mood.abstracts]) {
      unique.add(`mood:${word.toLowerCase()}`);
    }
  }
  for (const fam of RHYME_FAMILIES) {
    for (const word of fam) {
      unique.add(`rhyme:${word.toLowerCase()}`);
    }
  }
  return unique.size;
})();

function pick<T>(arr: readonly T[]): T {
  return arr[randomInt(arr.length)];
}

function titleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function sanitizeSeed(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
}

function leadingLetter(word: string): string | null {
  const match = word.trim().match(/[A-Za-z]/);
  return match ? match[0].toLowerCase() : null;
}

function findMatchingInitial(pool: readonly string[], letter: string, excludeLower?: string): string | null {
  const candidates = pool.filter((item) => {
    const first = leadingLetter(item);
    return first === letter && item.toLowerCase() !== excludeLower;
  });
  return candidates.length > 0 ? pick(candidates) : null;
}

function pluralizeSimple(word: string): string {
  const clean = word.trim();
  if (!clean) return 'Echoes';
  if (/s$/i.test(clean)) return clean;
  if (/(ch|sh|x|z)$/i.test(clean)) return `${clean}es`;
  if (/[^aeiou]y$/i.test(clean)) return `${clean.slice(0, -1)}ies`;
  return `${clean}s`;
}

function pickRhymePair(seed: string): [string, string] | null {
  const seedLower = seed.toLowerCase();
  if (seedLower) {
    for (const family of RHYME_FAMILIES) {
      const idx = family.findIndex((item) => item.toLowerCase() === seedLower);
      if (idx !== -1) {
        const others = family.filter((_, i) => i !== idx);
        if (others.length > 0) {
          return [titleCase(seed), pick(others)];
        }
      }
    }
    // Check ending-rime overlap (last 3 or 2 letters) for custom seeds
    if (seedLower.length >= 3) {
      const tail3 = seedLower.slice(-3);
      for (const family of RHYME_FAMILIES) {
        const match = family.find((item) => item.toLowerCase().endsWith(tail3) && item.toLowerCase() !== seedLower);
        if (match) return [titleCase(seed), match];
      }
    }
  }
  const family = pick(RHYME_FAMILIES);
  const shuffled = shuffle(family);
  return [shuffled[0], shuffled[1]];
}

function buildPortmanteau(wordA: string, wordB: string): string {
  const a = wordA.replace(/[^A-Za-z]/g, '');
  const b = wordB.replace(/[^A-Za-z]/g, '');
  if (a.length < 3 || b.length < 3) {
    return titleCase(`${wordA}${pick(COINED_SUFFIXES)}`);
  }
  const splitA = Math.min(a.length - 1, Math.max(3, Math.ceil(a.length * 0.55)));
  const splitB = Math.max(1, Math.floor(b.length * 0.4));
  const fused = a.slice(0, splitA) + b.slice(splitB).toLowerCase();
  return fused[0].toUpperCase() + fused.slice(1);
}

function chooseTemplate(structure: NameStructure): {
  resolvedStructure: Exclude<NameStructure, 'any'>;
  template: GrammarTemplateId;
} {
  if (structure === 'single') {
    const template: GrammarTemplateId = randomInt(2) === 0 ? 'coinedCompound' : 'singleArchetype';
    return { resolvedStructure: 'single', template };
  }
  if (structure === 'two') {
    const template: GrammarTemplateId = randomInt(3) < 2 ? 'adjNoun' : 'nounNoun';
    return { resolvedStructure: 'two', template };
  }
  if (structure === 'thePlural') {
    return { resolvedStructure: 'thePlural', template: 'thePlural' };
  }
  if (structure === 'phrase') {
    const choices: GrammarTemplateId[] = ['ofPhrase', 'andPhrase', 'poeticPhrase'];
    return { resolvedStructure: 'phrase', template: pick(choices) };
  }
  // 'any' -> uniform across all 8 grammar templates
  const allTemplates: Array<{ resolvedStructure: Exclude<NameStructure, 'any'>; template: GrammarTemplateId }> = [
    { resolvedStructure: 'single', template: 'coinedCompound' },
    { resolvedStructure: 'single', template: 'singleArchetype' },
    { resolvedStructure: 'two', template: 'adjNoun' },
    { resolvedStructure: 'two', template: 'nounNoun' },
    { resolvedStructure: 'thePlural', template: 'thePlural' },
    { resolvedStructure: 'phrase', template: 'ofPhrase' },
    { resolvedStructure: 'phrase', template: 'andPhrase' },
    { resolvedStructure: 'phrase', template: 'poeticPhrase' },
  ];
  return pick(allTemplates);
}

function buildDebutAlbum(lex: GenreLexicon, mood: BandMood, seed: string): string {
  const adjs = mood === 'any' ? lex.adjectives : [...lex.adjectives, ...MOOD_MODIFIERS[mood].adjectives];
  const abstracts = mood === 'any' ? lex.abstracts : [...lex.abstracts, ...MOOD_MODIFIERS[mood].abstracts];
  const frame = pick(lex.albumFramings);
  const chosenAdj = pick(adjs);
  const chosenNoun = seed && randomInt(3) === 0 ? titleCase(seed) : pick(lex.nouns);
  const chosenPlural = pick(lex.plurals);
  const chosenAbstract = pick(abstracts);

  return frame
    .replace('{adj}', chosenAdj)
    .replace('{noun}', chosenNoun)
    .replace('{plural}', chosenPlural)
    .replace('{abstract}', chosenAbstract);
}

function buildSingleCandidate(
  genre: ConcreteBandGenre,
  structure: NameStructure,
  sound: SoundPreference,
  mood: BandMood,
  seed: string
): Omit<BandNameResult, 'id'> {
  const lex = GENRE_LEXICONS[genre];
  const adjs = mood === 'any' ? lex.adjectives : [...lex.adjectives, ...MOOD_MODIFIERS[mood].adjectives];
  const abstracts = mood === 'any' ? lex.abstracts : [...lex.abstracts, ...MOOD_MODIFIERS[mood].abstracts];
  const allNouns = [...lex.nouns, ...abstracts];
  const { resolvedStructure, template } = chooseTemplate(structure);
  const formattedSeed = seed ? titleCase(seed) : '';

  let name = '';
  let soundTag: 'alliteration' | 'rhyme' | null = null;

  // Handle rhyme preference for multi-word templates
  if (sound === 'rhyme' && resolvedStructure !== 'single') {
    const pair = pickRhymePair(formattedSeed);
    if (pair) {
      const [r1, r2] = pair;
      soundTag = 'rhyme';
      if (template === 'thePlural') {
        name = `The ${r1} ${pluralizeSimple(r2)}`;
      } else if (template === 'ofPhrase') {
        name = `${pluralizeSimple(r1)} of ${r2}`;
      } else if (template === 'andPhrase') {
        name = `${r1} & ${r2}`;
      } else if (template === 'poeticPhrase') {
        name = `${pick(POETIC_PREFIXES)} ${r1} ${r2}`;
      } else {
        name = `${r1} ${r2}`;
      }
      return {
        name,
        genre,
        structure: resolvedStructure,
        template,
        debutAlbum: buildDebutAlbum(lex, mood, formattedSeed),
        soundTag,
      };
    }
  }

  // Handle alliteration preference for multi-word templates
  if (sound === 'alliteration' && resolvedStructure !== 'single') {
    if (formattedSeed) {
      const letter = leadingLetter(formattedSeed);
      const partnerPool = template === 'thePlural' ? lex.plurals : template === 'adjNoun' ? adjs : allNouns;
      const matched = letter ? findMatchingInitial(partnerPool, letter, formattedSeed.toLowerCase()) : null;
      if (matched) {
        soundTag = 'alliteration';
        if (template === 'thePlural') {
          name = `The ${formattedSeed} ${matched}`;
        } else if (template === 'ofPhrase') {
          name = `${pluralizeSimple(matched)} of ${formattedSeed}`;
        } else if (template === 'andPhrase') {
          name = `${formattedSeed} & ${matched}`;
        } else if (template === 'poeticPhrase') {
          name = `${pick(POETIC_PREFIXES)} ${matched} ${formattedSeed}`;
        } else if (template === 'adjNoun') {
          name = `${matched} ${formattedSeed}`;
        } else {
          name = `${formattedSeed} ${matched}`;
        }
        return {
          name,
          genre,
          structure: resolvedStructure,
          template,
          debutAlbum: buildDebutAlbum(lex, mood, formattedSeed),
          soundTag,
        };
      }
    } else {
      const firstWord = template === 'adjNoun' || template === 'thePlural' ? pick(adjs) : pick(allNouns);
      const letter = leadingLetter(firstWord);
      const secondPool = template === 'thePlural' ? lex.plurals : allNouns;
      const matched = letter ? findMatchingInitial(secondPool, letter, firstWord.toLowerCase()) : null;
      if (matched) {
        soundTag = 'alliteration';
        if (template === 'thePlural') {
          name = `The ${firstWord} ${matched}`;
        } else if (template === 'ofPhrase') {
          name = `${pluralizeSimple(firstWord)} of ${matched}`;
        } else if (template === 'andPhrase') {
          name = `${firstWord} & ${matched}`;
        } else if (template === 'poeticPhrase') {
          name = `${pick(POETIC_PREFIXES)} ${firstWord} ${matched}`;
        } else {
          name = `${firstWord} ${matched}`;
        }
        return {
          name,
          genre,
          structure: resolvedStructure,
          template,
          debutAlbum: buildDebutAlbum(lex, mood, formattedSeed),
          soundTag,
        };
      }
    }
  }

  // Standard 8-template assembly (with optional seed keyword embedding)
  switch (template) {
    case 'coinedCompound': {
      const baseA = formattedSeed || pick(lex.nouns);
      const baseB = pick(adjs);
      name = buildPortmanteau(baseA, baseB);
      break;
    }
    case 'singleArchetype': {
      if (formattedSeed) {
        const cleanSeed = formattedSeed.replace(/\s+/g, '');
        name =
          randomInt(2) === 0
            ? `${cleanSeed}${pick(COINED_SUFFIXES)}`
            : buildPortmanteau(pick(lex.nouns), cleanSeed);
      } else {
        name = randomInt(3) === 0 ? `${pick(lex.nouns).slice(0, 5)}${pick(COINED_SUFFIXES)}` : pick(abstracts);
      }
      break;
    }
    case 'adjNoun': {
      if (formattedSeed) {
        name = randomInt(2) === 0 ? `${pick(adjs)} ${formattedSeed}` : `${formattedSeed} ${pick(lex.nouns)}`;
      } else {
        name = `${pick(adjs)} ${pick(lex.nouns)}`;
      }
      break;
    }
    case 'nounNoun': {
      if (formattedSeed) {
        name = randomInt(2) === 0 ? `${formattedSeed} ${pick(lex.nouns)}` : `${pick(lex.nouns)} ${formattedSeed}`;
      } else {
        const n1 = pick(lex.nouns);
        let n2 = pick(lex.nouns);
        if (n2 === n1) n2 = pick(abstracts);
        name = `${n1} ${n2}`;
      }
      break;
    }
    case 'thePlural': {
      if (formattedSeed) {
        name =
          randomInt(2) === 0
            ? `The ${formattedSeed} ${pick(lex.plurals)}`
            : `The ${pick(adjs)} ${pluralizeSimple(formattedSeed)}`;
      } else {
        name = randomInt(3) === 0 ? `The ${pick(lex.plurals)}` : `The ${pick(adjs)} ${pick(lex.plurals)}`;
      }
      break;
    }
    case 'ofPhrase': {
      if (formattedSeed) {
        name =
          randomInt(2) === 0
            ? `${pick(lex.plurals)} of ${formattedSeed}`
            : `${pluralizeSimple(formattedSeed)} of ${pick(abstracts)}`;
      } else {
        name = `${pick(lex.plurals)} of ${pick(abstracts)}`;
      }
      break;
    }
    case 'andPhrase': {
      if (formattedSeed) {
        name = `${formattedSeed} & ${pick(allNouns)}`;
      } else {
        const left = pick(lex.nouns);
        let right = pick(abstracts);
        if (right.toLowerCase() === left.toLowerCase()) right = pick(lex.plurals);
        name = `${left} & ${right}`;
      }
      break;
    }
    case 'poeticPhrase': {
      const prefix = pick(POETIC_PREFIXES);
      if (formattedSeed) {
        name = `${prefix} ${formattedSeed}`;
      } else {
        name = `${prefix} ${pick(adjs)} ${pick(lex.nouns)}`;
      }
      break;
    }
  }

  // Detect incidental alliteration for tag clarity
  if (!soundTag) {
    const words = name.replace(/^The\s+/i, '').split(/\s+/).filter((t) => /^[A-Za-z]/.test(t));
    if (words.length >= 2 && words[0][0].toLowerCase() === words[1][0].toLowerCase()) {
      soundTag = 'alliteration';
    }
  }

  return {
    name,
    genre,
    structure: resolvedStructure,
    template,
    debutAlbum: buildDebutAlbum(lex, mood, formattedSeed),
    soundTag,
  };
}

/**
 * 使用 window.crypto.getRandomValues()（经由 @/utils/random）生成去重乐队名批次。
 * 纯前端离线运行，不发起任何网络请求。
 */
export function generateBandNames(options: GenerateBandNamesOptions): BandNameResult[] {
  const targetCount = Math.min(24, Math.max(1, Math.floor(options.count)));
  const seed = sanitizeSeed(options.seedKeyword);
  const results: BandNameResult[] = [];
  const seen = new Set<string>();
  const maxAttempts = targetCount * 16;

  for (let attempt = 0; attempt < maxAttempts && results.length < targetCount; attempt++) {
    const resolvedGenre: ConcreteBandGenre =
      options.genre === 'any' ? pick(CONCRETE_GENRES) : options.genre;
    const candidate = buildSingleCandidate(
      resolvedGenre,
      options.structure,
      options.sound,
      options.mood,
      seed
    );
    const key = candidate.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({
      ...candidate,
      id: `${key}-${attempt}`,
    });
  }

  return results;
}
