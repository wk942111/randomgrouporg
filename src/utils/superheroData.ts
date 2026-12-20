import { randomInt, shuffle } from '@/utils/random';

export type AlignmentId = 'hero' | 'antihero' | 'villain' | 'vigilante';

export type OriginId =
  | 'cosmic'
  | 'tech'
  | 'mutant'
  | 'arcane'
  | 'street'
  | 'otherworldly';

export type SquadRoleId =
  | 'leader'
  | 'tank'
  | 'scout'
  | 'support'
  | 'controller'
  | 'strategist';

export type StatKey =
  | 'strength'
  | 'speed'
  | 'intelligence'
  | 'durability'
  | 'energy'
  | 'combat';

export type LockableField =
  | 'alignment'
  | 'origin'
  | 'codename'
  | 'powers'
  | 'weakness'
  | 'stats'
  | 'palette'
  | 'nemesis';

export type LockedFields = Record<LockableField, boolean>;

export interface PowerStats {
  strength: number;
  speed: number;
  intelligence: number;
  durability: number;
  energy: number;
  combat: number;
}

export interface SuitPalette {
  id: string;
  name: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

export interface NemesisProfile {
  name: string;
  archetype: string;
  hook: string;
}

export interface SuperheroProfile {
  id: string;
  alignment: AlignmentId;
  origin: OriginId;
  codename: string;
  civilianName: string;
  epithet: string;
  primaryPower: string;
  secondaryPower: string;
  weakness: string;
  stats: PowerStats;
  totalPower: number;
  suitPalette: SuitPalette;
  nemesis: NemesisProfile;
  squadRole?: SquadRoleId;
}

export interface SuperheroSquad {
  id: string;
  name: string;
  motto: string;
  members: SuperheroProfile[];
  averageStats: PowerStats;
}

export const ALIGNMENT_IDS: readonly AlignmentId[] = [
  'hero',
  'antihero',
  'villain',
  'vigilante',
];

export const ORIGIN_IDS: readonly OriginId[] = [
  'cosmic',
  'tech',
  'mutant',
  'arcane',
  'street',
  'otherworldly',
];

export const SQUAD_ROLE_IDS: readonly SquadRoleId[] = [
  'leader',
  'tank',
  'scout',
  'support',
  'controller',
  'strategist',
];

export const STAT_KEYS: readonly StatKey[] = [
  'strength',
  'speed',
  'intelligence',
  'durability',
  'energy',
  'combat',
];

export const DEFAULT_LOCKS: LockedFields = {
  alignment: false,
  origin: false,
  codename: false,
  powers: false,
  weakness: false,
  stats: false,
  palette: false,
  nemesis: false,
};

const CODENAME_PREFIXES: Record<AlignmentId, readonly string[]> = {
  hero: [
    'Solar',
    'Aegis',
    'Astral',
    'Radiant',
    'Meridian',
    'Cobalt',
    'Veridian',
    'Valiant',
    'Prism',
    'Zenith',
    'Beacon',
    'Halcyon',
  ],
  antihero: [
    'Cinder',
    'Obsidian',
    'Ashen',
    'Iron',
    'Dusk',
    'Riven',
    'Brimstone',
    'Sable',
    'Vesper',
    'Kestrel',
    'Rogue',
    'Flint',
  ],
  villain: [
    'Eclipse',
    'Dread',
    'Malice',
    'Nether',
    'Crimson',
    'Blight',
    'Vortex',
    'Shatter',
    'Tyrant',
    'Umbra',
    'Scourge',
    'Ruin',
  ],
  vigilante: [
    'Neon',
    'Midnight',
    'Gravel',
    'Silent',
    'Alloy',
    'Gutter',
    'Specter',
    'Warden',
    'Nightfall',
    'Hollow',
    'Cipher',
    'Watch',
  ],
};

const CODENAME_SUFFIXES: Record<OriginId, readonly string[]> = {
  cosmic: ['Nova', 'Pulsar', 'Comet', 'Quasar', 'Voyager', 'Drift', 'Orbiter', 'Flare'],
  tech: ['Circuit', 'Vector', 'Dynamo', 'Strider', 'Rig', 'Kinetic', 'Pulse', 'Forge'],
  mutant: ['Catalyst', 'Surge', 'Apex', 'Morph', 'Spark', 'Verve', 'Shift', 'Chroma'],
  arcane: ['Sigil', 'Warden', 'Oracle', 'Hex', 'Glyph', 'Loom', 'Sanctum', 'Chant'],
  street: ['Striker', 'Hound', 'Knuckle', 'Drifter', 'Courier', 'Blade', 'Broker', 'Rook'],
  otherworldly: ['Harbinger', 'Scion', 'Aether', 'Envoy', 'Sovereign', 'Wraith', 'Herald', 'Throne'],
};

const EPITHETS: Record<AlignmentId, readonly string[]> = {
  hero: [
    'Shield of the Outer Rim',
    'Guardian of Harborline',
    'Keeper of the First Signal',
    'Defender of the Skybridge',
    'Sworn Sentinel of Dawn',
    'Protector of Civic Sector Nine',
  ],
  antihero: [
    'The Unlicensed Enforcer',
    'Mercenary of the Ash District',
    'Debt Collector of the Undercity',
    'The Reluctant Reckoning',
    'Breaker of Syndicate Truces',
    'Wanderer Beyond Accord Law',
  ],
  villain: [
    'Architect of the Blackout',
    'Usurper of the Spire',
    'Sovereign of the Rift Market',
    'Mastermind of the Quiet Collapse',
    'Collector of Stolen Horizons',
    'Herald of the Iron Dominion',
  ],
  vigilante: [
    'Ghost of the Rail Yards',
    'Judge of the Midnight Precinct',
    'Watcher from the Water Towers',
    'Voice of the Rooftop Frequency',
    'The Unmarked Patrol',
    'Shadow of Dockside Ward',
  ],
};

const CIVILIAN_FIRST_NAMES: readonly string[] = [
  'Elena',
  'Kenji',
  'Marcus',
  'Nadia',
  'Tomasz',
  'Priya',
  'Soren',
  'Camila',
  'Mateo',
  'Hana',
  'Devon',
  'Lina',
  'Tariq',
  'Freya',
  'Rohan',
  'mei-Ling',
  'Gabriel',
  'Amina',
  'Caleb',
  'Yuki',
  'Zora',
  'Lucas',
  'Daria',
  'Idris',
].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

const CIVILIAN_LAST_NAMES: readonly string[] = [
  'Vasquez',
  'Takahashi',
  'Okafor',
  'Benali',
  'Kowalski',
  'Deshmukh',
  'Lindqvist',
  'Ortega',
  'Silva',
  'Novak',
  'Brooks',
  'Park',
  'Al-Mansoor',
  'Solberg',
  'Kulkarni',
  'Chen',
  'Moreau',
  'Diallo',
  'Mercer',
  'Sato',
  'Kovacs',
  'Bianchi',
  'Petrova',
  'Mensah',
];

const PRIMARY_POWERS: Record<OriginId, readonly string[]> = {
  cosmic: [
    'Gravitational Field Folding (can alter local weight within a 30-meter sphere)',
    'Hard-Light Solar Constructs forged from stored starlight',
    'Sub-Orbital Plasma Propulsion and vacuum flight',
    'Magnetospheric Pulse Projection capable of disabling heavy machinery',
    'Temporal Echo Step (rewinds personal position by 3 seconds)',
    'Photon Refraction Nova bursts that blind sensors and shatter shields',
    'Tidal Orbit Manipulation over nearby dense matter',
    'Nebula Barrier Weaving that absorbs kinetic and thermal impacts',
  ],
  tech: [
    'Modular Exo-Chassis with adaptive kinetic-damping plates',
    'Micro-Drone Swarm Command (up to 24 autonomous recon and taser units)',
    'Acoustic Resonance Gauntlets tuned to fracture reinforced alloys',
    'Hard-Projected Holo-Tether Grapples and magnetic wall anchoring',
    'Quantum-Encrypted Combat HUD predicting ballistic trajectories',
    'Cryo-Arc Thermal Lances powered by a compact solid-state core',
    'Active Optical Camouflage Cloak bending visible and infrared light',
    'Electromagnetic Rail-Boots enabling vertical sprint maneuvers',
  ],
  mutant: [
    'Bio-Electric Synaptic Overdrive (lightning reflexes and arc discharge)',
    'Crystalline Dermal Armor grown on command from trace minerals',
    'Kinetic Absorption and Redirect through concussive palm strikes',
    'Pheromone-Linked Sensory Mapping across entire city blocks',
    'Cellular Elasticity allowing sudden reach extension and impact cushioning',
    'Bioluminescent Sonic Screams that disrupt equilibrium',
    'Adaptive Chameleon Physiology adjusting to heat, cold, or thin air',
    'Ferro-Magnetic Bone Resonance pulling or deflecting metallic debris',
  ],
  arcane: [
    'Geometric Ward-Weaving that seals doorways and redirects spellfire',
    'Astral Chain Binding forged from sworn oath-runes',
    'Chrono-Lantern Sight revealing recent impressions left on objects',
    'Elemental Ink Conjuration bringing calligraphy symbols into solid form',
    'Mirror-Step Teleportation between any two reflective surfaces in view',
    'Spirit-Bell Resonance capable of banishing hostile constructs',
    'Alchemical Transmutation of small non-living objects into brittle glass or bronze',
    'Umbral Lantern Projection casting solid shadow bridges',
  ],
  street: [
    'Improvised Ricochet Mastery using weighted steel batons and urban geometry',
    'Zero-Tell Close-Quarters Grappling honed across underground tournaments',
    'Micro-Expression Tactical Reading predicting an opponent’s next strike',
    'Parkour Momentum Vaulting across dense skyline gaps at sprint speed',
    'Non-Lethal Chemical Capsule Belt (smoke, flash, adhesive foam)',
    'Master Lockcraft and Silent Infiltration under high-security sweeps',
    'Precision Crossbow & Zip-Line Rig engineered for vertical ambushes',
    'Nerve-Cluster Strike Precision neutralizing armored foes at joint seams',
  ],
  otherworldly: [
    'Planar Rift Stepping across short spatial folds up to 20 meters',
    'Aether-Flame Blade Manifestation unaffected by rain or vacuum',
    'Telepathic Resonance Link allowing silent tactical relay with allies',
    'Atmospheric Gale Calling drawn from high-altitude storm realms',
    'Obsidian Carapace Shifting granting extreme impact resistance',
    'Star-Tide Healing Aura accelerating cellular knit on surface wounds',
    'Gravity-Free Gliding anchored by crystalline wing-crests',
    'Echo-Voice Command capable of rattling stone and staggering crowds',
  ],
};

const SECONDARY_POWERS: Record<OriginId, readonly string[]> = {
  cosmic: [
    'Natural vacuum survival up to 45 minutes without life support',
    'Radio-spectrum hearing that picks up encrypted satellite relays',
    'Low-light stellar navigation and instinctive compass orientation',
    'Thermal equilibrium resisting extreme frost and reentry heat',
    'Zero-gravity combat balance with instant rotational recovery',
    'Subtle radiation sensing within a 200-meter radius',
  ],
  tech: [
    'Instant wireless diagnostics and local lock bypass suite',
    'Emergency inertial foam deployment before hard landings',
    'Multi-band thermal and sonar visor overlay',
    'Portable field-fabrication cuff printing replacement fasteners',
    'Encrypted short-range mesh communicator resistant to jamming',
    'Biometric vitals monitor stabilizing shock or exhaustion',
  ],
  mutant: [
    'Accelerated soft-tissue recovery from bruises and minor lacerations',
    'Heightened peripheral motion tracking in near-total darkness',
    'Enhanced lung efficiency sustaining peak sprint without fatigue',
    'Sub-dermal vibration sensing detecting footsteps through concrete',
    'Natural toxin filtration shrugging off common sedatives',
    'Heightened vestibular balance on narrow ledges and moving vehicles',
  ],
  arcane: [
    'Automatic translation of dead scripts and ancient inscriptions',
    'Passive ward sense that tingles near illusions or hex traps',
    'Pocket reliquary pouch holding up to 10 kg of ritual supplies',
    'Candle-flame manipulation for quiet illumination or smoke cover',
    'Meditation trance replacing eight hours of sleep with two',
    'Empathic pulse reading detecting strong fear or deceit nearby',
  ],
  street: [
    'Encyclopedic mental map of city tunnels, rooftops, and blind alleys',
    'Rapid disguise fabrication and voice cadence mimicry',
    'Field trauma triage using compact street-med pouches',
    'Unshakeable poker face resistant to interrogation pressure',
    'Emergency vehicle hot-wiring and high-speed pursuit driving',
    'Underworld informant network across three harbor districts',
  ],
  otherworldly: [
    'Innate aura sight distinguishing mortal illusions from real matter',
    'Cold-weather immunity inherited from alpine realm ancestry',
    'Whisper-step footing leaving no tracks on snow, sand, or dust',
    'Instinctive danger chime two seconds before ambush strikes',
    'Bioluminescent eyes piercing dense fog and smoke screens',
    'High-altitude endurance immune to thin air and pressure drops',
  ],
};

const WEAKNESSES: Record<OriginId, readonly string[]> = {
  cosmic: [
    'Solar Charge Depletion: powers halve after 20 minutes underground or in total darkness',
    'Magnetic Shear Distortion: intense industrial electromagnets scramble flight and aim',
    'Overcharge Feedback: firing maximum plasma bursts risks blinding thermal glare',
    'Atmospheric Drag Fatigue: dense storm fronts double energy consumption',
    'Void-Tide Sync: lunar eclipses and geomagnetic storms cause unpredictable output spikes',
    'Anchor Drift: prolonged levitation causes severe vertigo when forced suddenly back to ground',
  ],
  tech: [
    'Thermal Core Throttling: 90 seconds of full output triggers mandatory 2-minute venting',
    'High-Voltage EMP Disruption: unshielded electromagnetic pulses reboot HUD subsystems',
    'Battery Mass Trade-Off: swapping heavy modules leaves chassis sluggish until rebalanced',
    'Telemetry Lockout: jammed satellite relays reduce targeting HUD to manual iron sights',
    'Coolant Seal Vulnerability: punctured dorsal tubing rapidly forces emergency power-down',
    'Maintenance Dependency: every intense clash demands workshop calibration and rare alloys',
  ],
  mutant: [
    'Metabolic Crash: sustained power surges burn calories fast, causing acute tremor and hunger',
    'Ultrasonic Feedback: high-frequency sonar pitches shatter focus and trigger migraines',
    'Cryo-Stiffness: sub-zero temperatures slow cellular reaction speed by nearly half',
    'Bio-Static Overload: standing in salt water disperses energy output uncontrollably',
    'Adrenaline Tunnel Vision: prolonged combat dulls peripheral tactical awareness',
    'Allergic Mineral Trigger: raw tungsten dust suppresses mutation expression on contact',
  ],
  arcane: [
    'Cold-Iron Disruption: forged raw iron breaks active sigils and severs rune chains',
    'Verbal Cadence Requirement: silencing fields or heavy smoke prevent high-tier incantations',
    'Oath-Bound Constraint: breaking a sworn promise temporarily seals primary relic output',
    'Salt-Circle Containment: unbroken mineral lines block mirror-step and planar hops',
    'Focus Debt: casting three major wards in one night causes temporary sensory numbness',
    'Relic Proximity Rule: losing line-of-sight to the bound focus talisman cuts range by 70%',
  ],
  street: [
    'Strictly Mortal Fragility: lacks natural armor against heavy energy or superhuman impacts',
    'Limited Gadget Payload: once utility capsules run dry, must improvise from surroundings',
    'Cumulative Injury Carryover: bruised ribs and sprains linger across consecutive nights',
    'Civilian Identity Exposure: relentless press or police sweeps restrict safe operating hours',
    'Zero Long-Range Artillery: vulnerable across open plazas without vertical cover',
    'Sleep Deprivation Toll: double-life scheduling erodes reaction margins under siege',
  ],
  otherworldly: [
    'Planar Gravity Strain: prolonged heavy lifting in dense terrestrial gravity drains stamina',
    'Harmonic Bell Fragility: resonant bronze chimes disrupt planar channeling instantly',
    'Threshold Custom: cannot cross consecrated or threshold-warded interiors without invitation',
    'Dry-Air Dehydration: arid urban heat weakens aether output far faster than coastal mist',
    'Mortal Technology Friction: complex modern electronics spark and glitch when held too long',
    'Tether Homesickness: extended separation from a realm anchor crystal dims regenerative aura',
  ],
};

export const SUIT_PALETTES: readonly SuitPalette[] = [
  { id: 'cobalt-amber', name: 'Cobalt & Solar Amber', primaryHex: '#1E3A8A', secondaryHex: '#F59E0B', accentHex: '#E0F2FE' },
  { id: 'crimson-titanium', name: 'Crimson & Titanium', primaryHex: '#991B1B', secondaryHex: '#E5E7EB', accentHex: '#FCA5A5' },
  { id: 'viridian-plasma', name: 'Viridian & Plasma Mint', primaryHex: '#065F46', secondaryHex: '#34D399', accentHex: '#D1FAE5' },
  { id: 'astral-magenta', name: 'Astral Violet & Magenta', primaryHex: '#4C1D95', secondaryHex: '#F472B6', accentHex: '#EDE9FE' },
  { id: 'graphite-cyan', name: 'Graphite & Arc Cyan', primaryHex: '#1F2937', secondaryHex: '#38BDF8', accentHex: '#F8FAFC' },
  { id: 'bronze-gold', name: 'Obsidian Bronze & Gold', primaryHex: '#7C2D12', secondaryHex: '#FACC15', accentHex: '#FEF3C7' },
  { id: 'midnight-scarlet', name: 'Midnight Ink & Scarlet', primaryHex: '#0F172A', secondaryHex: '#EF4444', accentHex: '#94A3B8' },
  { id: 'teal-coral', name: 'Abyssal Teal & Signal Coral', primaryHex: '#115E59', secondaryHex: '#FB7185', accentHex: '#CCFBF1' },
  { id: 'indigo-lime', name: 'Deep Indigo & Volt Lime', primaryHex: '#312E81', secondaryHex: '#A3E635', accentHex: '#E0E7FF' },
  { id: 'slate-ochre', name: 'Storm Slate & Ochre', primaryHex: '#334155', secondaryHex: '#D97706', accentHex: '#F1F5F9' },
  { id: 'plum-silver', name: 'Imperial Plum & Quicksilver', primaryHex: '#581C87', secondaryHex: '#CBD5E1', accentHex: '#F3E8FF' },
  { id: 'forest-copper', name: 'Pine Canopy & Burnished Copper', primaryHex: '#14532D', secondaryHex: '#EA580C', accentHex: '#DCFCE7' },
  { id: 'navy-pearl', name: 'Harbor Navy & Pearl', primaryHex: '#172554', secondaryHex: '#F8FAFC', accentHex: '#60A5FA' },
  { id: 'charcoal-jade', name: 'Charcoal & Jade Pulse', primaryHex: '#18181B', secondaryHex: '#10B981', accentHex: '#A1A1AA' },
  { id: 'burgundy-brass', name: 'Burgundy & Clockwork Brass', primaryHex: '#881337', secondaryHex: '#EAB308', accentHex: '#FFE4E6' },
  { id: 'cerulean-frost', name: 'Cerulean & Frost Alloy', primaryHex: '#0369A1', secondaryHex: '#BAE6FD', accentHex: '#0C4A6E' },
];

const NEMESIS_POOLS: Record<AlignmentId, readonly NemesisProfile[]> = {
  hero: [
    {
      name: 'Doctor Halcyon Vance',
      archetype: 'Rogue Resonance Physicist',
      hook: 'Blames the hero’s debut incident for collapsing a decade-long orbital energy project and now weaponizes stolen containment cores across Harborline.',
    },
    {
      name: 'The Pale Syndicate',
      archetype: 'White-Collar Relic Cartel',
      hook: 'Auctions unstable cosmic and arcane artifacts to private bidders while framing the hero for collateral blackouts.',
    },
    {
      name: 'Lady Marrow',
      archetype: 'Synthetic Bio-Sculptor',
      hook: 'Believes humanity must be forcefully upgraded to survive incoming planar storms and treats the hero as an obstacle to evolution.',
    },
    {
      name: 'Null Sovereign',
      archetype: 'Dimensional Collector',
      hook: 'Harvests metropolitan power grids to stabilize a collapsing mirror-city, targeting the hero’s signature energy frequency as the final key.',
    },
    {
      name: 'Archivist Cinder',
      archetype: 'Exiled Ward-Breaker',
      hook: 'Stole the cipher to ancient city ley-wards and orchestrates precise heists that force the hero to choose between saving relics or civilians.',
    },
    {
      name: 'General Kestrel',
      archetype: 'Private Defense Contractor',
      hook: 'Deploys autonomous peacekeeping mechs to prove unaccountable powered heroes are obsolete and legally dangerous.',
    },
  ],
  antihero: [
    {
      name: 'Magistrate Vale',
      archetype: 'Corrupt Municipal Fixer',
      hook: 'Controls three dockside precincts and puts rotating bounties on the antihero’s head to keep smuggling ledgers buried.',
    },
    {
      name: 'The Clean Slate Division',
      archetype: 'Sanctioned Containment Unit',
      hook: 'Hunts unregistered powered operatives with non-lethal suppression gear, seeing the antihero’s brutal methods as indistinguishable from crime.',
    },
    {
      name: 'Broker Glass',
      archetype: 'Information Blackmailer',
      hook: 'Holds the last verified dossier linking the antihero’s civilian past to an unsolved warehouse fire and trades favors for silence.',
    },
    {
      name: 'Saint Meridian',
      archetype: 'Dogmatic Civic Paragon',
      hook: 'Refuses to tolerate vigilante shortcuts and repeatedly intervenes mid-mission to arrest both the syndicate target and the antihero.',
    },
    {
      name: 'Ironmonger Rask',
      archetype: 'Black-Market Exo-Dealer',
      hook: 'Once supplied the antihero’s early gear and now arms rival street crews with counter-tuned weaponry out of bitter vendetta.',
    },
  ],
  villain: [
    {
      name: 'Captain Solstice',
      archetype: 'Relentless Civic Champion',
      hook: 'Survived the villain’s first major heist and now leads a rapid-response unit specifically drilled to exploit the villain’s core weakness.',
    },
    {
      name: 'Inspector Sato',
      archetype: 'Unpowered Forensic Strategist',
      hook: 'Tracks the villain’s logistical footprint through shell companies and supply chains, closing the net without needing superpowers.',
    },
    {
      name: 'The Cobalt Concord',
      archetype: 'Rival Crime Directorate',
      hook: 'Resents the villain’s disruptive territory expansion and silently leaks the villain’s safehouse coordinates to local heroes.',
    },
    {
      name: 'Vespera',
      archetype: 'Reformed Former Apprentice',
      hook: 'Knows every fallback protocol in the villain’s playbook and sabotages operations from the inside to atone for past missions.',
    },
    {
      name: 'Warden Aurelia',
      archetype: 'Arcane Tribunal Arbiter',
      hook: 'Enforces an ancient non-interference treaty and deploys containment wards wherever the villain attempts to escalate power.',
    },
  ],
  vigilante: [
    {
      name: 'The Night-Shift Ledger',
      archetype: 'Underground Extortion Ring',
      hook: 'Runs protection rackets across transit hubs and uses lookalike decoys to turn neighborhood merchants against the vigilante.',
    },
    {
      name: 'Commissioner Holt',
      archetype: 'Hardline Precinct Chief',
      hook: 'Publicly condemns masked interference while quietly tracing the vigilante’s rooftop patrol cadence to force an unmasking.',
    },
    {
      name: 'Redline Courier',
      archetype: 'Rival Urban Acrobat',
      hook: 'Moves contraband across the same skyline routes at twice the speed, turning every rooftop pursuit into a lethal game of momentum.',
    },
    {
      name: 'The Whispering Foundry',
      archetype: 'Rogue Tech Tinkerers',
      hook: 'Floods the lower wards with unstable black-market stun-weapons that threaten to ignite an uncontrollable street war.',
    },
    {
      name: 'Judge Bramble',
      archetype: 'Self-Appointed Street Executioner',
      hook: 'Shares the vigilante’s hatred of corruption but crosses every ethical line, forcing the vigilante to protect targets they despise.',
    },
  ],
};

const SQUAD_NAMES: readonly { name: string; motto: string }[] = [
  { name: 'The Solstice Accord', motto: 'Hold the horizon before the skyline falls.' },
  { name: 'Meridian Vanguard', motto: 'Six vectors, one unbreakable perimeter.' },
  { name: 'Aegis Nine', motto: 'Stand between the rift and the street.' },
  { name: 'The Cobalt Collective', motto: 'Precision over spectacle, duty over applause.' },
  { name: 'Iron Horizon Watch', motto: 'When standard protocols fail, we answer.' },
  { name: 'Astral Wardens', motto: 'Balanced strength across every frontier.' },
  { name: 'Harborline Sentinels', motto: 'No district forgotten, no threat unchecked.' },
  { name: 'The Prism Pact', motto: 'Different origins, unified frequency.' },
  { name: 'Cinderbreak Division', motto: 'Out of the fallout, into the breach.' },
  { name: 'The Zenith Roster', motto: 'Every weakness covered by the teammate beside you.' },
];

/** Origin affinity weights for 6-stat balanced sampling */
const ORIGIN_STAT_WEIGHTS: Record<OriginId, Record<StatKey, number>> = {
  cosmic: { strength: 7, speed: 7, intelligence: 5, durability: 8, energy: 10, combat: 4 },
  tech: { strength: 5, speed: 6, intelligence: 10, durability: 7, energy: 8, combat: 5 },
  mutant: { strength: 7, speed: 8, intelligence: 5, durability: 6, energy: 8, combat: 7 },
  arcane: { strength: 3, speed: 5, intelligence: 9, durability: 5, energy: 10, combat: 5 },
  street: { strength: 5, speed: 7, intelligence: 8, durability: 5, energy: 2, combat: 10 },
  otherworldly: { strength: 9, speed: 6, intelligence: 6, durability: 9, energy: 7, combat: 7 },
};

/** Squad role subtle stat nudges so team roles feel mechanically coherent */
const ROLE_STAT_BONUS: Record<SquadRoleId, Partial<Record<StatKey, number>>> = {
  leader: { intelligence: 2, combat: 2 },
  tank: { strength: 3, durability: 3 },
  scout: { speed: 3, combat: 2 },
  support: { intelligence: 2, energy: 3 },
  controller: { energy: 3, intelligence: 2 },
  strategist: { intelligence: 4, speed: 1 },
};

function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function makeUid(): string {
  const partA = randomInt(0x100000).toString(16).padStart(5, '0');
  const partB = randomInt(0x100000).toString(16).padStart(5, '0');
  return `sh-${partA}-${partB}`;
}

/**
 * Balanced 6-stat generator using unbiased Web Crypto randomInt draws.
 * Allocates a controlled budget (34–42 total points across 6 stats, each strictly 1–10)
 * weighted by origin archetype and optional squad role affinity.
 */
export function generateBalancedStats(origin: OriginId, squadRole?: SquadRoleId): PowerStats {
  const targetTotal = 34 + randomInt(9); // 34..42 inclusive
  const stats: PowerStats = {
    strength: 2,
    speed: 2,
    intelligence: 2,
    durability: 2,
    energy: 2,
    combat: 2,
  };

  // Street-level heroes start with energy at 1 so non-supernatural builds stay grounded
  if (origin === 'street') {
    stats.energy = 1;
  }

  let currentTotal =
    stats.strength +
    stats.speed +
    stats.intelligence +
    stats.durability +
    stats.energy +
    stats.combat;

  const baseWeights = ORIGIN_STAT_WEIGHTS[origin];
  const roleBonus = squadRole ? ROLE_STAT_BONUS[squadRole] : undefined;

  while (currentTotal < targetTotal) {
    const eligible: { key: StatKey; weight: number }[] = [];
    let weightSum = 0;

    for (const key of STAT_KEYS) {
      const cap = origin === 'street' && key === 'energy' ? 4 : 10;
      if (stats[key] < cap) {
        const w = baseWeights[key] + (roleBonus?.[key] ?? 0);
        eligible.push({ key, weight: w });
        weightSum += w;
      }
    }

    if (eligible.length === 0 || weightSum <= 0) break;

    let roll = randomInt(weightSum);
    let chosen: StatKey = eligible[0].key;
    for (const entry of eligible) {
      if (roll < entry.weight) {
        chosen = entry.key;
        break;
      }
      roll -= entry.weight;
    }

    stats[chosen] += 1;
    currentTotal += 1;
  }

  return stats;
}

export function sumPowerStats(stats: PowerStats): number {
  return (
    stats.strength +
    stats.speed +
    stats.intelligence +
    stats.durability +
    stats.energy +
    stats.combat
  );
}

function generateCodenameBundle(
  alignment: AlignmentId,
  origin: OriginId,
  usedCodenames?: Set<string>
): { codename: string; civilianName: string; epithet: string } {
  let codename = '';
  for (let attempt = 0; attempt < 16; attempt++) {
    const prefix = pickOne(CODENAME_PREFIXES[alignment]);
    const suffix = pickOne(CODENAME_SUFFIXES[origin]);
    const candidate = `${prefix} ${suffix}`;
    if (!usedCodenames || !usedCodenames.has(candidate)) {
      codename = candidate;
      usedCodenames?.add(candidate);
      break;
    }
  }
  if (!codename) {
    codename = `${pickOne(CODENAME_PREFIXES[alignment])} ${pickOne(CODENAME_SUFFIXES[origin])}`;
  }

  const civilianName = `${pickOne(CIVILIAN_FIRST_NAMES)} ${pickOne(CIVILIAN_LAST_NAMES)}`;
  const epithet = pickOne(EPITHETS[alignment]);
  return { codename, civilianName, epithet };
}

export interface GenerateHeroOptions {
  alignmentFilter?: AlignmentId | 'any';
  originFilter?: OriginId | 'any';
  previous?: SuperheroProfile | null;
  locks?: LockedFields;
  squadRole?: SquadRoleId;
  usedCodenames?: Set<string>;
}

export function generateSuperhero(options: GenerateHeroOptions = {}): SuperheroProfile {
  const {
    alignmentFilter = 'any',
    originFilter = 'any',
    previous = null,
    locks = DEFAULT_LOCKS,
    squadRole,
    usedCodenames,
  } = options;

  const alignment: AlignmentId =
    locks.alignment && previous
      ? previous.alignment
      : alignmentFilter === 'any'
        ? pickOne(ALIGNMENT_IDS)
        : alignmentFilter;

  const origin: OriginId =
    locks.origin && previous
      ? previous.origin
      : originFilter === 'any'
        ? pickOne(ORIGIN_IDS)
        : originFilter;

  const identity =
    locks.codename && previous
      ? {
          codename: previous.codename,
          civilianName: previous.civilianName,
          epithet: previous.epithet,
        }
      : generateCodenameBundle(alignment, origin, usedCodenames);

  const primaryPower =
    locks.powers && previous ? previous.primaryPower : pickOne(PRIMARY_POWERS[origin]);
  const secondaryPower =
    locks.powers && previous ? previous.secondaryPower : pickOne(SECONDARY_POWERS[origin]);

  const weakness =
    locks.weakness && previous ? previous.weakness : pickOne(WEAKNESSES[origin]);

  const stats =
    locks.stats && previous ? { ...previous.stats } : generateBalancedStats(origin, squadRole);

  const suitPalette =
    locks.palette && previous ? previous.suitPalette : pickOne(SUIT_PALETTES);

  const nemesis =
    locks.nemesis && previous ? previous.nemesis : pickOne(NEMESIS_POOLS[alignment]);

  return {
    id: makeUid(),
    alignment,
    origin,
    codename: identity.codename,
    civilianName: identity.civilianName,
    epithet: identity.epithet,
    primaryPower,
    secondaryPower,
    weakness,
    stats,
    totalPower: sumPowerStats(stats),
    suitPalette,
    nemesis,
    squadRole,
  };
}

export function computeAverageStats(members: readonly SuperheroProfile[]): PowerStats {
  if (members.length === 0) {
    return {
      strength: 0,
      speed: 0,
      intelligence: 0,
      durability: 0,
      energy: 0,
      combat: 0,
    };
  }
  const totals: PowerStats = {
    strength: 0,
    speed: 0,
    intelligence: 0,
    durability: 0,
    energy: 0,
    combat: 0,
  };
  for (const member of members) {
    for (const key of STAT_KEYS) {
      totals[key] += member.stats[key];
    }
  }
  return {
    strength: Math.round((totals.strength / members.length) * 10) / 10,
    speed: Math.round((totals.speed / members.length) * 10) / 10,
    intelligence: Math.round((totals.intelligence / members.length) * 10) / 10,
    durability: Math.round((totals.durability / members.length) * 10) / 10,
    energy: Math.round((totals.energy / members.length) * 10) / 10,
    combat: Math.round((totals.combat / members.length) * 10) / 10,
  };
}

export function generateSquad(
  size: number,
  alignmentFilter: AlignmentId | 'any' = 'any',
  originFilter: OriginId | 'any' = 'any'
): SuperheroSquad {
  const clampedSize = Math.max(3, Math.min(6, Math.round(size)));
  // Always include leader + tank + scout, then fill remaining roles in shuffled order
  const coreRoles: SquadRoleId[] = ['leader', 'tank', 'scout'];
  const extraRoles = shuffle<SquadRoleId>(['support', 'controller', 'strategist']);
  const assignedRoles = [...coreRoles, ...extraRoles].slice(0, clampedSize);

  const originCycle = originFilter === 'any' ? shuffle(ORIGIN_IDS) : null;
  const usedCodenames = new Set<string>();

  const members: SuperheroProfile[] = assignedRoles.map((role, index) => {
    const memberOrigin = originCycle ? originCycle[index % originCycle.length] : originFilter;
    return generateSuperhero({
      alignmentFilter,
      originFilter: memberOrigin,
      squadRole: role,
      usedCodenames,
    });
  });

  const squadIdentity = pickOne(SQUAD_NAMES);

  return {
    id: makeUid(),
    name: squadIdentity.name,
    motto: squadIdentity.motto,
    members,
    averageStats: computeAverageStats(members),
  };
}
