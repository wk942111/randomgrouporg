import { randomInt, shuffle } from '@/utils/random';

export type GenreTone = 'any' | 'hardScifi' | 'spaceOpera' | 'highFantasy' | 'cyberMutant';

export type TaxonomyId =
  | 'mammalian'
  | 'reptilian'
  | 'insectoid'
  | 'silicon'
  | 'energy'
  | 'fungal';

export type HabitatId =
  | 'highGravityRocky'
  | 'pelagicOcean'
  | 'lowGravityCanopy'
  | 'tidalLockedTwilight'
  | 'volcanicSulfur'
  | 'subterraneanCavern'
  | 'nebulaDrift'
  | 'arcaneLeyline';

export type AtmosphereId =
  | 'nitrogenArgon'
  | 'highPressureHydro'
  | 'oxygenMist'
  | 'thermalGale'
  | 'sulfurMethane'
  | 'humidSpore'
  | 'ionizedPlasma'
  | 'etherHaze';

export type MorphologyId =
  | 'compactDenseBone'
  | 'hexapodHydraulic'
  | 'crystallineCarapace'
  | 'streamlinedHydrofoil'
  | 'bioluminescentTentacled'
  | 'pressureShell'
  | 'elongatedGlider'
  | 'tendrilArboreal'
  | 'translucentMembrane'
  | 'magneticPlasmaField'
  | 'obsidianPlated'
  | 'mycelialNetwork';

export type SenseId =
  | 'sonarEcholocation'
  | 'electroreception'
  | 'seismicVibration'
  | 'chemoreception'
  | 'infraredThermal'
  | 'magnetoreception'
  | 'electromagneticSpectrum'
  | 'polarizedUVVision';

export type LifespanId =
  | 'ephemeralSwarm'
  | 'standardGenerational'
  | 'metamorphicStages'
  | 'slowMetabolicCenturies'
  | 'hibernationCycles'
  | 'quasiImmortalSplit';

export type SocialId =
  | 'eusocialHive'
  | 'matriarchalPod'
  | 'nomadicFlocks'
  | 'consensusMycelium'
  | 'guildMeritocracy'
  | 'solitaryTerritorial'
  | 'elderConclave'
  | 'symbioticPairs';

export type TabooId =
  | 'unshieldedSky'
  | 'wastingBiomass'
  | 'silencingSong'
  | 'breakingBond'
  | 'hoardingHeat'
  | 'alteringLineage'
  | 'unmarkedName'
  | 'disturbingSporebed';

export type AdaptationRuleId =
  | 'highGravDense'
  | 'aquaticSonar'
  | 'cavernSeismic'
  | 'volcanicSilicon'
  | 'lowGravGlider'
  | 'nebulaPlasma'
  | 'twilightThermal'
  | 'arcaneSymbiosis';

export type EcosystemRoleId =
  | 'apexPredator'
  | 'primaryProducer'
  | 'keystoneHerbivore'
  | 'mutualistSymbiont'
  | 'scavengerDecomposer';

export type InteractionRelationId =
  | 'predation'
  | 'mutualism'
  | 'competition'
  | 'parasitism'
  | 'commensalism';

export type LockableField =
  | 'name'
  | 'taxonomy'
  | 'habitat'
  | 'morphology'
  | 'sense'
  | 'lifespan'
  | 'social'
  | 'taboo';

export type LockedFieldsState = Record<LockableField, boolean>;

export interface SpeciesProfile {
  id: string;
  name: string;
  scientificName: string;
  genre: Exclude<GenreTone, 'any'>;
  taxonomy: TaxonomyId;
  habitat: HabitatId;
  atmosphere: AtmosphereId;
  gravityG: string;
  morphology: MorphologyId;
  sense: SenseId;
  lifespan: LifespanId;
  lifespanRange: string;
  social: SocialId;
  taboo: TabooId;
  adaptationRule: AdaptationRuleId;
  role?: EcosystemRoleId;
}

export interface EcosystemInteraction {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  relation: InteractionRelationId;
}

export interface EcosystemCommunity {
  sharedHabitat: HabitatId;
  sharedAtmosphere: AtmosphereId;
  sharedGravityG: string;
  genre: Exclude<GenreTone, 'any'>;
  species: SpeciesProfile[];
  interactions: EcosystemInteraction[];
}

function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function formatRange(min: number, max: number): string {
  return `${min}–${max}`;
}

const GENRE_TAXONOMIES: Record<Exclude<GenreTone, 'any'>, readonly TaxonomyId[]> = {
  hardScifi: ['mammalian', 'reptilian', 'insectoid', 'silicon', 'fungal'],
  spaceOpera: ['mammalian', 'reptilian', 'insectoid', 'silicon', 'energy', 'fungal'],
  highFantasy: ['mammalian', 'reptilian', 'insectoid', 'energy', 'fungal'],
  cyberMutant: ['mammalian', 'reptilian', 'insectoid', 'silicon', 'fungal'],
};

const GENRE_HABITATS: Record<Exclude<GenreTone, 'any'>, readonly HabitatId[]> = {
  hardScifi: [
    'highGravityRocky',
    'pelagicOcean',
    'lowGravityCanopy',
    'tidalLockedTwilight',
    'volcanicSulfur',
    'subterraneanCavern',
  ],
  spaceOpera: [
    'highGravityRocky',
    'pelagicOcean',
    'lowGravityCanopy',
    'tidalLockedTwilight',
    'volcanicSulfur',
    'nebulaDrift',
  ],
  highFantasy: [
    'arcaneLeyline',
    'subterraneanCavern',
    'lowGravityCanopy',
    'pelagicOcean',
    'volcanicSulfur',
  ],
  cyberMutant: [
    'arcaneLeyline',
    'subterraneanCavern',
    'highGravityRocky',
    'volcanicSulfur',
    'tidalLockedTwilight',
  ],
};

const HABITAT_METADATA: Record<
  HabitatId,
  {
    atmosphere: AtmosphereId;
    gravityMin: number;
    gravityMax: number;
    morphologies: readonly MorphologyId[];
    senses: readonly SenseId[];
    adaptation: AdaptationRuleId;
    preferredTaboos: readonly TabooId[];
  }
> = {
  highGravityRocky: {
    atmosphere: 'nitrogenArgon',
    gravityMin: 18,
    gravityMax: 32,
    morphologies: ['compactDenseBone', 'hexapodHydraulic', 'crystallineCarapace'],
    senses: ['seismicVibration', 'infraredThermal', 'polarizedUVVision'],
    adaptation: 'highGravDense',
    preferredTaboos: ['wastingBiomass', 'hoardingHeat', 'unmarkedName'],
  },
  pelagicOcean: {
    atmosphere: 'highPressureHydro',
    gravityMin: 8,
    gravityMax: 14,
    morphologies: ['streamlinedHydrofoil', 'bioluminescentTentacled', 'pressureShell'],
    senses: ['sonarEcholocation', 'electroreception'],
    adaptation: 'aquaticSonar',
    preferredTaboos: ['silencingSong', 'breakingBond', 'wastingBiomass'],
  },
  lowGravityCanopy: {
    atmosphere: 'oxygenMist',
    gravityMin: 4,
    gravityMax: 7,
    morphologies: ['elongatedGlider', 'tendrilArboreal', 'translucentMembrane'],
    senses: ['polarizedUVVision', 'chemoreception', 'electromagneticSpectrum'],
    adaptation: 'lowGravGlider',
    preferredTaboos: ['disturbingSporebed', 'breakingBond', 'unshieldedSky'],
  },
  tidalLockedTwilight: {
    atmosphere: 'thermalGale',
    gravityMin: 9,
    gravityMax: 15,
    morphologies: ['compactDenseBone', 'elongatedGlider', 'obsidianPlated'],
    senses: ['infraredThermal', 'magnetoreception', 'polarizedUVVision'],
    adaptation: 'twilightThermal',
    preferredTaboos: ['hoardingHeat', 'unshieldedSky', 'wastingBiomass'],
  },
  volcanicSulfur: {
    atmosphere: 'sulfurMethane',
    gravityMin: 11,
    gravityMax: 21,
    morphologies: ['crystallineCarapace', 'obsidianPlated', 'compactDenseBone'],
    senses: ['infraredThermal', 'seismicVibration', 'magnetoreception'],
    adaptation: 'volcanicSilicon',
    preferredTaboos: ['hoardingHeat', 'wastingBiomass', 'alteringLineage'],
  },
  subterraneanCavern: {
    atmosphere: 'humidSpore',
    gravityMin: 7,
    gravityMax: 13,
    morphologies: ['mycelialNetwork', 'hexapodHydraulic', 'bioluminescentTentacled'],
    senses: ['seismicVibration', 'sonarEcholocation', 'chemoreception'],
    adaptation: 'cavernSeismic',
    preferredTaboos: ['unshieldedSky', 'disturbingSporebed', 'silencingSong'],
  },
  nebulaDrift: {
    atmosphere: 'ionizedPlasma',
    gravityMin: 1,
    gravityMax: 3,
    morphologies: ['magneticPlasmaField', 'translucentMembrane', 'elongatedGlider'],
    senses: ['electromagneticSpectrum', 'magnetoreception'],
    adaptation: 'nebulaPlasma',
    preferredTaboos: ['breakingBond', 'unmarkedName', 'silencingSong'],
  },
  arcaneLeyline: {
    atmosphere: 'etherHaze',
    gravityMin: 9,
    gravityMax: 12,
    morphologies: ['translucentMembrane', 'mycelialNetwork', 'crystallineCarapace', 'tendrilArboreal'],
    senses: ['electromagneticSpectrum', 'polarizedUVVision', 'chemoreception'],
    adaptation: 'arcaneSymbiosis',
    preferredTaboos: ['alteringLineage', 'unmarkedName', 'breakingBond'],
  },
};

const TAXONOMY_COMPATIBLE_MORPHOLOGIES: Record<TaxonomyId, readonly MorphologyId[]> = {
  mammalian: ['compactDenseBone', 'streamlinedHydrofoil', 'elongatedGlider', 'tendrilArboreal'],
  reptilian: ['compactDenseBone', 'obsidianPlated', 'streamlinedHydrofoil', 'elongatedGlider', 'pressureShell'],
  insectoid: ['hexapodHydraulic', 'crystallineCarapace', 'pressureShell', 'elongatedGlider'],
  silicon: ['crystallineCarapace', 'obsidianPlated', 'compactDenseBone', 'pressureShell'],
  energy: ['magneticPlasmaField', 'translucentMembrane', 'bioluminescentTentacled'],
  fungal: ['mycelialNetwork', 'bioluminescentTentacled', 'tendrilArboreal', 'translucentMembrane'],
};

const TAXONOMY_LIFESPANS: Record<TaxonomyId, readonly LifespanId[]> = {
  mammalian: ['standardGenerational', 'hibernationCycles', 'slowMetabolicCenturies'],
  reptilian: ['standardGenerational', 'slowMetabolicCenturies', 'hibernationCycles'],
  insectoid: ['ephemeralSwarm', 'metamorphicStages', 'hibernationCycles'],
  silicon: ['slowMetabolicCenturies', 'quasiImmortalSplit', 'hibernationCycles'],
  energy: ['quasiImmortalSplit', 'slowMetabolicCenturies', 'metamorphicStages'],
  fungal: ['metamorphicStages', 'hibernationCycles', 'ephemeralSwarm', 'quasiImmortalSplit'],
};

const LIFESPAN_RANGES: Record<LifespanId, [number, number]> = {
  ephemeralSwarm: [6, 18],
  standardGenerational: [65, 115],
  metamorphicStages: [120, 240],
  slowMetabolicCenturies: [320, 780],
  hibernationCycles: [180, 460],
  quasiImmortalSplit: [900, 2400],
};

const TAXONOMY_SOCIALS: Record<TaxonomyId, readonly SocialId[]> = {
  mammalian: ['matriarchalPod', 'nomadicFlocks', 'guildMeritocracy', 'symbioticPairs'],
  reptilian: ['solitaryTerritorial', 'elderConclave', 'guildMeritocracy', 'nomadicFlocks'],
  insectoid: ['eusocialHive', 'guildMeritocracy', 'symbioticPairs'],
  silicon: ['consensusMycelium', 'elderConclave', 'solitaryTerritorial'],
  energy: ['consensusMycelium', 'elderConclave', 'nomadicFlocks'],
  fungal: ['consensusMycelium', 'eusocialHive', 'symbioticPairs'],
};

const SYLLABLES_BY_TAXONOMY: Record<
  TaxonomyId,
  { prefix: readonly string[]; mid: readonly string[]; suffix: readonly string[]; genus: readonly string[]; species: readonly string[] }
> = {
  mammalian: {
    prefix: ['Vael', 'Kor', 'Thal', 'Lyr', 'Mor', 'Sen', 'Dren', 'Aul'],
    mid: ['a', 'o', 'en', 'ir', 'ul', 'an'],
    suffix: ['ri', 'en', 'ok', 'an', 'is', 'or'],
    genus: ['Panthera', 'Cervus', 'Ursus', 'Vulpex', 'Marmotex', 'Borealis'],
    species: ['gravitas', 'borealis', 'velox', 'montana', 'pelagica', 'altus'],
  },
  reptilian: {
    prefix: ['Skar', 'Zeth', 'Vrak', 'Drak', 'Kss', 'Thaz', 'Saur', 'Vor'],
    mid: ['a', 'i', 'or', 'ul', 'ek', 'az'],
    suffix: ['ith', 'ak', 'os', 'ul', 'ex', 'ar'],
    genus: ['Draconyx', 'Varanis', 'Scutella', 'Ophidion', 'Saurix'],
    species: ['ferox', 'basaltica', 'thermos', 'squamata', 'abyssalis'],
  },
  insectoid: {
    prefix: ['Ktik', 'Xyr', 'Chit', 'Vex', 'Zik', 'Trik', 'Klek', 'Nyx'],
    mid: ['i', 'e', 'ak', 'or', 'ul', 'is'],
    suffix: ['ix', 'ak', 'en', 'or', 'id', 'ul'],
    genus: ['Formicax', 'Carabix', 'Mantisor', 'Vespidon', 'Chitinox'],
    species: ['socialis', 'stridens', 'fossor', 'alata', 'mandibula'],
  },
  silicon: {
    prefix: ['Qor', 'Sil', 'Krys', 'Bary', 'Lith', 'Vitr', 'Pyro', 'Gran'],
    mid: ['a', 'o', 'in', 'ar', 'ex', 'ul'],
    suffix: ['ox', 'ite', 'on', 'ar', 'ix', 'um'],
    genus: ['Silicorax', 'Crystalla', 'Basaltix', 'Quartzon', 'Lithomorpha'],
    species: ['vitrea', 'caldera', 'densa', 'prismatica', 'telluris'],
  },
  energy: {
    prefix: ['Aeth', 'Lum', 'Sol', 'Vey', 'Ion', 'Pha', 'Cel', 'Or'],
    mid: ['e', 'i', 'ae', 'uo', 'ar', 'el'],
    suffix: ['is', 'on', 'el', 'ia', 'ar', 'yx'],
    genus: ['Luminox', 'Aetheris', 'Plasmor', 'Photona', 'Magnetix'],
    species: ['radiata', 'coronalis', 'fluxus', 'nebularis', 'harmonicus'],
  },
  fungal: {
    prefix: ['Myc', 'Spor', 'Hyph', 'Umbr', 'Lich', 'Bryo', 'Ceno', 'Thal'],
    mid: ['e', 'o', 'al', 'ir', 'um', 'en'],
    suffix: ['ara', 'on', 'is', 'ea', 'um', 'il'],
    genus: ['Mycelia', 'Sporophora', 'Hyphalon', 'Lichenor', 'Rhizoma'],
    species: ['symbiotica', 'noctiluca', 'caverna', 'reticulata', 'viridis'],
  },
};

function generateSpeciesName(taxonomy: TaxonomyId): { name: string; scientificName: string } {
  const bank = SYLLABLES_BY_TAXONOMY[taxonomy];
  const useThree = randomInt(3) > 0;
  const name = useThree
    ? `${pickOne(bank.prefix)}${pickOne(bank.mid)}${pickOne(bank.suffix)}`
    : `${pickOne(bank.prefix)}${pickOne(bank.suffix)}`;
  const scientificName = `${pickOne(bank.genus)} ${pickOne(bank.species)}`;
  return { name, scientificName };
}

function generateGravityString(habitat: HabitatId): string {
  const meta = HABITAT_METADATA[habitat];
  const tenths = meta.gravityMin + randomInt(meta.gravityMax - meta.gravityMin + 1);
  return (tenths / 10).toFixed(1);
}

function pickCompatibleMorphology(taxonomy: TaxonomyId, habitat: HabitatId): MorphologyId {
  const habMorphs = HABITAT_METADATA[habitat].morphologies;
  const taxMorphs = TAXONOMY_COMPATIBLE_MORPHOLOGIES[taxonomy];
  const intersection = habMorphs.filter((m) => taxMorphs.includes(m));
  if (intersection.length > 0) {
    return pickOne(intersection);
  }
  return pickOne(habMorphs);
}

function resolveGenre(genre: GenreTone): Exclude<GenreTone, 'any'> {
  if (genre !== 'any') return genre;
  return pickOne(['hardScifi', 'spaceOpera', 'highFantasy', 'cyberMutant'] as const);
}

export function generateSpecies(
  genreTone: GenreTone,
  previous?: SpeciesProfile,
  locked?: LockedFieldsState
): SpeciesProfile {
  const resolvedGenre = resolveGenre(genreTone);

  const taxonomy: TaxonomyId =
    locked?.taxonomy && previous ? previous.taxonomy : pickOne(GENRE_TAXONOMIES[resolvedGenre]);

  const habitat: HabitatId =
    locked?.habitat && previous ? previous.habitat : pickOne(GENRE_HABITATS[resolvedGenre]);

  const habMeta = HABITAT_METADATA[habitat];
  const atmosphere: AtmosphereId =
    locked?.habitat && previous ? previous.atmosphere : habMeta.atmosphere;
  const gravityG: string =
    locked?.habitat && previous ? previous.gravityG : generateGravityString(habitat);

  const morphology: MorphologyId =
    locked?.morphology && previous ? previous.morphology : pickCompatibleMorphology(taxonomy, habitat);

  const sense: SenseId =
    locked?.sense && previous ? previous.sense : pickOne(habMeta.senses);

  const lifespan: LifespanId =
    locked?.lifespan && previous ? previous.lifespan : pickOne(TAXONOMY_LIFESPANS[taxonomy]);

  const [minYears, maxYears] = LIFESPAN_RANGES[lifespan];
  const lifespanRange =
    locked?.lifespan && previous ? previous.lifespanRange : formatRange(minYears, maxYears);

  const social: SocialId =
    locked?.social && previous ? previous.social : pickOne(TAXONOMY_SOCIALS[taxonomy]);

  const taboo: TabooId =
    locked?.taboo && previous ? previous.taboo : pickOne(habMeta.preferredTaboos);

  const identity =
    locked?.name && previous
      ? { name: previous.name, scientificName: previous.scientificName }
      : generateSpeciesName(taxonomy);

  return {
    id: `sp-${randomInt(1000000)}`,
    name: identity.name,
    scientificName: identity.scientificName,
    genre: resolvedGenre,
    taxonomy,
    habitat,
    atmosphere,
    gravityG,
    morphology,
    sense,
    lifespan,
    lifespanRange,
    social,
    taboo,
    adaptationRule: habMeta.adaptation,
  };
}

const ECOSYSTEM_ROLES: readonly EcosystemRoleId[] = [
  'primaryProducer',
  'keystoneHerbivore',
  'apexPredator',
  'mutualistSymbiont',
  'scavengerDecomposer',
];

export function generateEcosystem(genreTone: GenreTone): EcosystemCommunity {
  const resolvedGenre = resolveGenre(genreTone);
  const sharedHabitat = pickOne(GENRE_HABITATS[resolvedGenre]);
  const habMeta = HABITAT_METADATA[sharedHabitat];
  const sharedAtmosphere = habMeta.atmosphere;
  const sharedGravityG = generateGravityString(sharedHabitat);

  const allowedTaxonomies = shuffle(GENRE_TAXONOMIES[resolvedGenre]);
  const usedNames = new Set<string>();

  const species: SpeciesProfile[] = ECOSYSTEM_ROLES.map((role, index) => {
    const taxonomy =
      role === 'primaryProducer' && allowedTaxonomies.includes('fungal')
        ? 'fungal'
        : allowedTaxonomies[index % allowedTaxonomies.length];

    let identity = generateSpeciesName(taxonomy);
    let attempts = 0;
    while (usedNames.has(identity.name) && attempts < 6) {
      identity = generateSpeciesName(taxonomy);
      attempts += 1;
    }
    usedNames.add(identity.name);

    const morphology = pickCompatibleMorphology(taxonomy, sharedHabitat);
    const sense = pickOne(habMeta.senses);
    const lifespan = pickOne(TAXONOMY_LIFESPANS[taxonomy]);
    const [minYears, maxYears] = LIFESPAN_RANGES[lifespan];
    const social = pickOne(TAXONOMY_SOCIALS[taxonomy]);
    const taboo = pickOne(habMeta.preferredTaboos);

    return {
      id: `eco-${index + 1}-${randomInt(100000)}`,
      name: identity.name,
      scientificName: identity.scientificName,
      genre: resolvedGenre,
      taxonomy,
      habitat: sharedHabitat,
      atmosphere: sharedAtmosphere,
      gravityG: sharedGravityG,
      morphology,
      sense,
      lifespan,
      lifespanRange: formatRange(minYears, maxYears),
      social,
      taboo,
      adaptationRule: habMeta.adaptation,
      role,
    };
  });

  // Food web / ecological relationships linking all 5 roles
  const [producer, herbivore, predator, symbiont, decomposer] = species;
  const interactions: EcosystemInteraction[] = [
    {
      fromId: predator.id,
      fromName: predator.name,
      toId: herbivore.id,
      toName: herbivore.name,
      relation: 'predation',
    },
    {
      fromId: herbivore.id,
      fromName: herbivore.name,
      toId: producer.id,
      toName: producer.name,
      relation: 'predation',
    },
    {
      fromId: symbiont.id,
      fromName: symbiont.name,
      toId: producer.id,
      toName: producer.name,
      relation: 'mutualism',
    },
    {
      fromId: decomposer.id,
      fromName: decomposer.name,
      toId: predator.id,
      toName: predator.name,
      relation: 'commensalism',
    },
    {
      fromId: symbiont.id,
      fromName: symbiont.name,
      toId: herbivore.id,
      toName: herbivore.name,
      relation: pickOne(['competition', 'parasitism', 'mutualism'] as const),
    },
  ];

  return {
    sharedHabitat,
    sharedAtmosphere,
    sharedGravityG,
    genre: resolvedGenre,
    species,
    interactions,
  };
}

export const INITIAL_LOCKED_FIELDS: LockedFieldsState = {
  name: false,
  taxonomy: false,
  habitat: false,
  morphology: false,
  sense: false,
  lifespan: false,
  social: false,
  taboo: false,
};

/** Deterministic initial showcase profile to guarantee SSR/CSR hydration parity */
export const DEFAULT_SPECIES: SpeciesProfile = {
  id: 'sp-default-01',
  name: 'Vaelorix',
  scientificName: 'Silicorax gravitas',
  genre: 'hardScifi',
  taxonomy: 'silicon',
  habitat: 'highGravityRocky',
  atmosphere: 'nitrogenArgon',
  gravityG: '2.4',
  morphology: 'crystallineCarapace',
  sense: 'seismicVibration',
  lifespan: 'slowMetabolicCenturies',
  lifespanRange: '320–780',
  social: 'consensusMycelium',
  taboo: 'wastingBiomass',
  adaptationRule: 'highGravDense',
};

/** Deterministic initial 5-species ecosystem showcase */
export const DEFAULT_ECOSYSTEM: EcosystemCommunity = {
  sharedHabitat: 'pelagicOcean',
  sharedAtmosphere: 'highPressureHydro',
  sharedGravityG: '1.1',
  genre: 'spaceOpera',
  species: [
    {
      id: 'eco-default-1',
      name: 'Mycelara',
      scientificName: 'Mycelia noctiluca',
      genre: 'spaceOpera',
      taxonomy: 'fungal',
      habitat: 'pelagicOcean',
      atmosphere: 'highPressureHydro',
      gravityG: '1.1',
      morphology: 'bioluminescentTentacled',
      sense: 'electroreception',
      lifespan: 'metamorphicStages',
      lifespanRange: '120–240',
      social: 'consensusMycelium',
      taboo: 'breakingBond',
      adaptationRule: 'aquaticSonar',
      role: 'primaryProducer',
    },
    {
      id: 'eco-default-2',
      name: 'Lyrenis',
      scientificName: 'Cervus pelagica',
      genre: 'spaceOpera',
      taxonomy: 'mammalian',
      habitat: 'pelagicOcean',
      atmosphere: 'highPressureHydro',
      gravityG: '1.1',
      morphology: 'streamlinedHydrofoil',
      sense: 'sonarEcholocation',
      lifespan: 'standardGenerational',
      lifespanRange: '65–115',
      social: 'matriarchalPod',
      taboo: 'silencingSong',
      adaptationRule: 'aquaticSonar',
      role: 'keystoneHerbivore',
    },
    {
      id: 'eco-default-3',
      name: 'Vrakos',
      scientificName: 'Draconyx abyssalis',
      genre: 'spaceOpera',
      taxonomy: 'reptilian',
      habitat: 'pelagicOcean',
      atmosphere: 'highPressureHydro',
      gravityG: '1.1',
      morphology: 'pressureShell',
      sense: 'electroreception',
      lifespan: 'slowMetabolicCenturies',
      lifespanRange: '320–780',
      social: 'solitaryTerritorial',
      taboo: 'wastingBiomass',
      adaptationRule: 'aquaticSonar',
      role: 'apexPredator',
    },
    {
      id: 'eco-default-4',
      name: 'Aethelis',
      scientificName: 'Luminox harmonicus',
      genre: 'spaceOpera',
      taxonomy: 'energy',
      habitat: 'pelagicOcean',
      atmosphere: 'highPressureHydro',
      gravityG: '1.1',
      morphology: 'bioluminescentTentacled',
      sense: 'electroreception',
      lifespan: 'quasiImmortalSplit',
      lifespanRange: '900–2400',
      social: 'elderConclave',
      taboo: 'silencingSong',
      adaptationRule: 'aquaticSonar',
      role: 'mutualistSymbiont',
    },
    {
      id: 'eco-default-5',
      name: 'Chitak',
      scientificName: 'Carabix fossor',
      genre: 'spaceOpera',
      taxonomy: 'insectoid',
      habitat: 'pelagicOcean',
      atmosphere: 'highPressureHydro',
      gravityG: '1.1',
      morphology: 'pressureShell',
      sense: 'sonarEcholocation',
      lifespan: 'ephemeralSwarm',
      lifespanRange: '6–18',
      social: 'eusocialHive',
      taboo: 'breakingBond',
      adaptationRule: 'aquaticSonar',
      role: 'scavengerDecomposer',
    },
  ],
  interactions: [
    {
      fromId: 'eco-default-3',
      fromName: 'Vrakos',
      toId: 'eco-default-2',
      toName: 'Lyrenis',
      relation: 'predation',
    },
    {
      fromId: 'eco-default-2',
      fromName: 'Lyrenis',
      toId: 'eco-default-1',
      toName: 'Mycelara',
      relation: 'predation',
    },
    {
      fromId: 'eco-default-4',
      fromName: 'Aethelis',
      toId: 'eco-default-1',
      toName: 'Mycelara',
      relation: 'mutualism',
    },
    {
      fromId: 'eco-default-5',
      fromName: 'Chitak',
      toId: 'eco-default-3',
      toName: 'Vrakos',
      relation: 'commensalism',
    },
    {
      fromId: 'eco-default-4',
      fromName: 'Aethelis',
      toId: 'eco-default-2',
      toName: 'Lyrenis',
      relation: 'mutualism',
    },
  ],
};
