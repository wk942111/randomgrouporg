import { shuffle } from '@/utils/random';

export const SCIENCE_DISCIPLINES = [
  'physics',
  'chemistry',
  'biology',
  'astronomy',
  'earthScience',
] as const;

export type ScienceDiscipline = (typeof SCIENCE_DISCIPLINES)[number];

export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];
export type DifficultyFilter = 'all' | DifficultyLevel;

export const QUIZ_MODES = ['solo', 'team'] as const;
export type QuizMode = (typeof QUIZ_MODES)[number];

export const SOLO_LENGTHS = [10, 20] as const;
export type SoloLength = (typeof SOLO_LENGTHS)[number];

export interface ScienceTriviaQuestion {
  id: string;
  discipline: ScienceDiscipline;
  difficulty: DifficultyLevel;
  question: string;
  options: readonly [string, string, string, string];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

export interface ShuffledScienceOption {
  originalIndex: number;
  label: string;
  isCorrect: boolean;
}

export interface AnswerRecord {
  questionId: string;
  discipline: ScienceDiscipline;
  difficulty: DifficultyLevel;
  correct: boolean;
}

export interface DisciplineAccuracyStat {
  discipline: ScienceDiscipline;
  answered: number;
  correct: number;
  percent: number | null;
}

/**
 * 75 verified interdisciplinary natural science questions:
 * 5 disciplines (Physics, Chemistry, Biology, Astronomy, Earth Science)
 * × 15 questions each (5 Easy + 5 Medium + 5 Hard).
 */
export const SCIENCE_TRIVIA_BANK: readonly ScienceTriviaQuestion[] = [
  // ==================== 1. PHYSICS (15) ====================
  {
    id: 'phy-e1',
    discipline: 'physics',
    difficulty: 'easy',
    question: 'What is the standard SI unit used to measure electrical resistance?',
    options: ['Ohm (Ω)', 'Volt (V)', 'Ampere (A)', 'Watt (W)'],
    correctIndex: 0,
    explanation: 'Electrical resistance is measured in ohms (Ω), named after German physicist Georg Simon Ohm. Volts measure electric potential, amperes measure current, and watts measure power.',
    topicTag: 'Electricity & Units',
  },
  {
    id: 'phy-e2',
    discipline: 'physics',
    difficulty: 'easy',
    question: 'Approximately how fast does light travel through a vacuum?',
    options: ['300,000 km/s', '3,000 km/s', '30,000 km/s', '3,000,000 km/s'],
    correctIndex: 0,
    explanation: 'The exact speed of light in a vacuum is 299,792,458 meters per second—very close to 300,000 kilometers per second—and serves as the universal speed limit in relativity.',
    topicTag: 'Optics & Relativity',
  },
  {
    id: 'phy-e3',
    discipline: 'physics',
    difficulty: 'easy',
    question: 'Through which of these materials does sound normally travel the fastest?',
    options: ['Solid steel', 'Liquid water', 'Dry air', 'Outer space vacuum'],
    correctIndex: 0,
    explanation: 'Sound waves propagate via particle collisions. Because atoms in solid steel are tightly packed and strongly bonded, sound travels near 5,960 m/s in steel versus ~1,480 m/s in water and ~343 m/s in air.',
    topicTag: 'Mechanical Waves',
  },
  {
    id: 'phy-e4',
    discipline: 'physics',
    difficulty: 'easy',
    question: 'Which classical simple machine is a slanted surface used to raise heavy loads with less force?',
    options: ['Inclined plane', 'Pulley', 'Wheel and axle', 'Lever'],
    correctIndex: 0,
    explanation: 'An inclined plane spreads the work required to lift an object over a longer distance, reducing the required pushing force while keeping total mechanical work the same (ignoring friction).',
    topicTag: 'Simple Machines',
  },
  {
    id: 'phy-e5',
    discipline: 'physics',
    difficulty: 'easy',
    question: 'Which fundamental force keeps planets in orbit around the Sun and holds our feet on Earth?',
    options: ['Gravity', 'Strong nuclear force', 'Magnetism', 'Static friction'],
    correctIndex: 0,
    explanation: 'Gravity is the attractive interaction between all objects with mass or energy. Although the weakest of the four fundamental forces at atomic scales, it dominates astronomical distances.',
    topicTag: 'Classical Mechanics',
  },
  {
    id: 'phy-m1',
    discipline: 'physics',
    difficulty: 'medium',
    question: 'Which equation expresses Newton’s Second Law of Motion for an object of constant mass?',
    options: ['F = m × a', 'E = m × c²', 'P = I × V', 'v = f × λ'],
    correctIndex: 0,
    explanation: 'Newton’s Second Law states that net force (F) equals mass (m) multiplied by acceleration (a), meaning heavier objects require proportionally greater force to achieve the same acceleration.',
    topicTag: 'Newtonian Dynamics',
  },
  {
    id: 'phy-m2',
    discipline: 'physics',
    difficulty: 'medium',
    question: 'What optical phenomenon causes a glass prism to split white sunlight into a rainbow spectrum?',
    options: ['Dispersion', 'Diffraction', 'Polarization', 'Total internal reflection'],
    correctIndex: 0,
    explanation: 'Dispersion happens because glass refracts shorter wavelengths (violet and blue) slightly more strongly than longer wavelengths (red), separating white light into its component colors.',
    topicTag: 'Wave Optics',
  },
  {
    id: 'phy-m3',
    discipline: 'physics',
    difficulty: 'medium',
    question: 'At which temperature do the Celsius and Fahrenheit scales read the exact same numerical value?',
    options: ['-40°', '0°', '-32°', '-18°'],
    correctIndex: 0,
    explanation: 'Using F = (9/5)C + 32 and setting F = C gives -40 °C = -40 °F, the unique crossover point between the two temperature scales.',
    topicTag: 'Thermodynamics',
  },
  {
    id: 'phy-m4',
    discipline: 'physics',
    difficulty: 'medium',
    question: 'What form of mechanical energy is stored in a compressed coil spring or a rock perched on a cliff?',
    options: ['Potential energy', 'Kinetic energy', 'Thermal radiation', 'Nuclear binding energy'],
    correctIndex: 0,
    explanation: 'Potential energy is stored energy due to position or elastic deformation. When released, gravitational or elastic potential energy converts into kinetic energy of motion.',
    topicTag: 'Work & Energy',
  },
  {
    id: 'phy-m5',
    discipline: 'physics',
    difficulty: 'medium',
    question: 'Which law of thermodynamics states that energy cannot be created or destroyed in an isolated system, only transformed?',
    options: [
      'First Law (Conservation of Energy)',
      'Second Law (Entropy)',
      'Zeroth Law (Thermal Equilibrium)',
      'Third Law (Absolute Zero)',
    ],
    correctIndex: 0,
    explanation: 'The First Law of Thermodynamics extends the conservation of energy to heat and work: any change in internal energy equals heat added minus work done by the system.',
    topicTag: 'Thermodynamics',
  },
  {
    id: 'phy-h1',
    discipline: 'physics',
    difficulty: 'hard',
    question: 'What is the SI derived unit for magnetic flux density (magnetic field strength B)?',
    options: ['Tesla (T)', 'Henry (H)', 'Farad (F)', 'Coulomb (C)'],
    correctIndex: 0,
    explanation: 'One tesla equals one weber per square meter (1 kg·s⁻²·A⁻¹). Hospital MRI scanners typically operate with superconducting magnets rated at 1.5 to 3 tesla.',
    topicTag: 'Electromagnetism',
  },
  {
    id: 'phy-h2',
    discipline: 'physics',
    difficulty: 'hard',
    question: 'Which physical effect explains why an ambulance siren sounds higher in pitch as it approaches and lower as it moves away?',
    options: ['Doppler effect', 'Venturi effect', 'Photoelectric effect', 'Meissner effect'],
    correctIndex: 0,
    explanation: 'Motion of the wave source compresses wavefronts ahead of it (increasing observed frequency and pitch) and stretches them behind it (lowering frequency). Astronomers use the optical equivalent to measure galaxy redshifts.',
    topicTag: 'Acoustics & Waves',
  },
  {
    id: 'phy-h3',
    discipline: 'physics',
    difficulty: 'hard',
    question: 'Which subatomic particle did J. J. Thomson identify in 1897 using cathode-ray tube experiments?',
    options: ['Electron', 'Proton', 'Neutron', 'Positron'],
    correctIndex: 0,
    explanation: 'By measuring how electric and magnetic fields deflected cathode rays, Thomson showed they consisted of negatively charged particles far lighter than hydrogen atoms—the first subatomic particle discovered.',
    topicTag: 'Atomic Physics',
  },
  {
    id: 'phy-h4',
    discipline: 'physics',
    difficulty: 'hard',
    question: 'To explain the photoelectric effect in 1905, Albert Einstein proposed that light delivers energy in discrete packets called what?',
    options: ['Photons', 'Gluons', 'Boson strings', 'Phonons'],
    correctIndex: 0,
    explanation: 'Einstein showed that electrons are ejected from metal only when individual light quanta (photons) exceed a threshold frequency (E = h·f), helping launch quantum mechanics.',
    topicTag: 'Quantum Physics',
  },
  {
    id: 'phy-h5',
    discipline: 'physics',
    difficulty: 'hard',
    question: 'Absolute zero (0 Kelvin), the theoretical lower limit of thermodynamic temperature, equals which value in Celsius?',
    options: ['-273.15 °C', '-100.00 °C', '-459.67 °C', '-315.27 °C'],
    correctIndex: 0,
    explanation: 'Zero kelvin is defined as exactly -273.15 °C (-459.67 °F), the point where a system reaches its minimum possible quantum zero-point energy.',
    topicTag: 'Cryogenics & Kelvin',
  },

  // ==================== 2. CHEMISTRY (15) ====================
  {
    id: 'che-e1',
    discipline: 'chemistry',
    difficulty: 'easy',
    question: 'What is the chemical symbol for the element Gold on the periodic table?',
    options: ['Au', 'Ag', 'Gd', 'Go'],
    correctIndex: 0,
    explanation: 'Gold’s symbol Au comes from its Latin name “aurum” (shining dawn). Ag stands for silver (“argentum”) and Gd stands for gadolinium.',
    topicTag: 'Periodic Table',
  },
  {
    id: 'che-e2',
    discipline: 'chemistry',
    difficulty: 'easy',
    question: 'Which gas makes up the largest proportion (~78%) of dry Earth atmosphere?',
    options: ['Nitrogen (N₂)', 'Oxygen (O₂)', 'Carbon dioxide (CO₂)', 'Argon (Ar)'],
    correctIndex: 0,
    explanation: 'Dry air consists of about 78% nitrogen, 21% oxygen, 0.93% argon, and roughly 0.04% carbon dioxide along with trace gases.',
    topicTag: 'Atmospheric Chemistry',
  },
  {
    id: 'che-e3',
    discipline: 'chemistry',
    difficulty: 'easy',
    question: 'What is the neutral pH value of pure water at 25 °C?',
    options: ['7', '0', '5', '14'],
    correctIndex: 0,
    explanation: 'On the logarithmic pH scale (typically 0 to 14), 7 marks neutrality where hydrogen (H⁺) and hydroxide (OH⁻) ion concentrations are equal. Values below 7 are acidic and above 7 are basic.',
    topicTag: 'Acids & Bases',
  },
  {
    id: 'che-e4',
    discipline: 'chemistry',
    difficulty: 'easy',
    question: 'Which alkali metal is represented by the chemical symbol Na?',
    options: ['Sodium', 'Nitrogen', 'Nickel', 'Neon'],
    correctIndex: 0,
    explanation: 'The symbol Na derives from the Neo-Latin word “natrium,” referring to natural sodium carbonate mineral deposits. Sodium reacts vigorously with water.',
    topicTag: 'Periodic Table',
  },
  {
    id: 'che-e5',
    discipline: 'chemistry',
    difficulty: 'easy',
    question: 'Ordinary table salt (NaCl) is an ionic compound formed from which two chemical elements?',
    options: [
      'Sodium and chlorine',
      'Potassium and sulfur',
      'Calcium and carbon',
      'Magnesium and fluorine',
    ],
    correctIndex: 0,
    explanation: 'In sodium chloride, each sodium atom transfers one outer electron to a chlorine atom, creating oppositely charged Na⁺ and Cl⁻ ions arranged in a cubic crystal lattice.',
    topicTag: 'Ionic Compounds',
  },
  {
    id: 'che-m1',
    discipline: 'chemistry',
    difficulty: 'medium',
    question: 'Which metallic element is a liquid at standard room temperature (20 °C) and atmospheric pressure?',
    options: ['Mercury (Hg)', 'Gallium (Ga)', 'Bromine (Br)', 'Lead (Pb)'],
    correctIndex: 0,
    explanation: 'Mercury melts at -38.8 °C, making it the only metal liquid at 20 °C. Bromine is also liquid at room temperature, but it is a nonmetal halogen; gallium melts slightly warmer at 29.8 °C.',
    topicTag: 'States of Matter',
  },
  {
    id: 'che-m2',
    discipline: 'chemistry',
    difficulty: 'medium',
    question: 'What type of chemical bond forms when two nonmetal atoms share one or more pairs of valence electrons?',
    options: ['Covalent bond', 'Ionic bond', 'Metallic bond', 'Hydrogen bond'],
    correctIndex: 0,
    explanation: 'Covalent bonds hold molecules like H₂O, CO₂, and CH₄ together by sharing electron pairs so each atom achieves a stable outer electron shell.',
    topicTag: 'Chemical Bonding',
  },
  {
    id: 'che-m3',
    discipline: 'chemistry',
    difficulty: 'medium',
    question: 'Helium, neon, argon, and krypton belong to Group 18 of the periodic table. What is this family called?',
    options: ['Noble gases', 'Halogens', 'Alkaline earth metals', 'Lanthanides'],
    correctIndex: 0,
    explanation: 'Noble gases have full outer valence shells, giving them extremely low chemical reactivity under standard conditions.',
    topicTag: 'Periodic Families',
  },
  {
    id: 'che-m4',
    discipline: 'chemistry',
    difficulty: 'medium',
    question: 'What phase transition occurs when dry ice (solid CO₂) changes directly into a gas without melting into a liquid?',
    options: ['Sublimation', 'Condensation', 'Deposition', 'Evaporation'],
    correctIndex: 0,
    explanation: 'At normal atmospheric pressure (1 atm), carbon dioxide has no liquid phase, so solid dry ice sublimates directly into gas at -78.5 °C.',
    topicTag: 'Phase Changes',
  },
  {
    id: 'che-m5',
    discipline: 'chemistry',
    difficulty: 'medium',
    question: 'What is the atomic number of Carbon—the count of protons in every carbon nucleus?',
    options: ['6', '12', '8', '14'],
    correctIndex: 0,
    explanation: 'Every carbon atom contains exactly 6 protons. Carbon-12 (the most common isotope) also has 6 neutrons, giving it a mass number of 12.',
    topicTag: 'Atomic Structure',
  },
  {
    id: 'che-h1',
    discipline: 'chemistry',
    difficulty: 'hard',
    question: 'Approximately how many particles are contained in one mole of a substance (Avogadro’s constant)?',
    options: ['6.022 × 10²³', '3.142 × 10²³', '9.81 × 10²²', '1.602 × 10¹⁹'],
    correctIndex: 0,
    explanation: 'Avogadro’s constant is defined as exactly 6.02214076 × 10²³ elementary entities per mole, linking microscopic atoms and molecules to laboratory gram measurements.',
    topicTag: 'Stoichiometry',
  },
  {
    id: 'che-h2',
    discipline: 'chemistry',
    difficulty: 'hard',
    question: 'Which chemical element has the highest electronegativity on the Pauling scale?',
    options: ['Fluorine (F)', 'Oxygen (O)', 'Chlorine (Cl)', 'Cesium (Cs)'],
    correctIndex: 0,
    explanation: 'Fluorine has a Pauling electronegativity of 3.98 because its compact 2p valence shell strongly attracts bonding electrons toward its nucleus.',
    topicTag: 'Periodic Trends',
  },
  {
    id: 'che-h3',
    discipline: 'chemistry',
    difficulty: 'hard',
    question: 'How does a catalyst increase the rate of a chemical reaction?',
    options: [
      'By lowering the activation energy without being consumed',
      'By raising the final product energy level',
      'By increasing the total mass of the reactants',
      'By eliminating the need for molecular collisions',
    ],
    correctIndex: 0,
    explanation: 'A catalyst provides an alternative reaction pathway with a lower activation energy barrier, accelerating both forward and reverse reaction rates while regenerating intact at the end.',
    topicTag: 'Reaction Kinetics',
  },
  {
    id: 'che-h4',
    discipline: 'chemistry',
    difficulty: 'hard',
    question: 'In a reduction–oxidation (redox) reaction, what happens to a chemical species that undergoes oxidation?',
    options: [
      'It loses electrons',
      'It gains electrons',
      'It gains protons in its nucleus',
      'It always precipitates as a solid',
    ],
    correctIndex: 0,
    explanation: 'Remember “OIL RIG”: Oxidation Is Loss of electrons (increasing oxidation state), while Reduction Is Gain of electrons.',
    topicTag: 'Electrochemistry',
  },
  {
    id: 'che-h5',
    discipline: 'chemistry',
    difficulty: 'hard',
    question: 'Diamond, graphite, and buckminsterfullerene (C₆₀) are different structural forms of pure carbon known as what?',
    options: ['Allotropes', 'Isotopes', 'Isomers', 'Polymers'],
    correctIndex: 0,
    explanation: 'Allotropes are distinct structural bonding arrangements of the same element in the same physical state. Isotopes, by contrast, differ in neutron count within the nucleus.',
    topicTag: 'Materials Chemistry',
  },

  // ==================== 3. BIOLOGY (15) ====================
  {
    id: 'bio-e1',
    discipline: 'biology',
    difficulty: 'easy',
    question: 'Which eukaryotic cell organelle generates most of the cell’s usable chemical energy (ATP) through aerobic respiration?',
    options: ['Mitochondrion', 'Golgi apparatus', 'Lysosome', 'Vacuole'],
    correctIndex: 0,
    explanation: 'Mitochondria convert energy from glucose and fatty acids into adenosine triphosphate (ATP) via the citric acid cycle and oxidative phosphorylation.',
    topicTag: 'Cell Biology',
  },
  {
    id: 'bio-e2',
    discipline: 'biology',
    difficulty: 'easy',
    question: 'Which green pigment inside plant chloroplasts absorbs sunlight to drive photosynthesis?',
    options: ['Chlorophyll', 'Hemoglobin', 'Melanin', 'Keratin'],
    correctIndex: 0,
    explanation: 'Chlorophyll absorbs red and blue wavelengths of sunlight strongly while reflecting green light, powering the conversion of CO₂ and water into glucose and oxygen.',
    topicTag: 'Plant Physiology',
  },
  {
    id: 'bio-e3',
    discipline: 'biology',
    difficulty: 'easy',
    question: 'What is the largest organ of the human body by both surface area and mass?',
    options: ['Skin', 'Liver', 'Brain', 'Small intestine'],
    correctIndex: 0,
    explanation: 'The skin (integumentary system) covers roughly 1.5–2 square meters in adults, serving as a protective barrier against pathogens, UV light, and dehydration while regulating temperature.',
    topicTag: 'Human Anatomy',
  },
  {
    id: 'bio-e4',
    discipline: 'biology',
    difficulty: 'easy',
    question: 'Which blood cells contain hemoglobin to carry oxygen from the lungs to body tissues?',
    options: ['Red blood cells', 'Platelets', 'B-lymphocytes', 'Macrophages'],
    correctIndex: 0,
    explanation: 'Mature mammalian red blood cells (erythrocytes) lack a nucleus to maximize space for iron-rich hemoglobin proteins that reversibly bind oxygen.',
    topicTag: 'Circulatory System',
  },
  {
    id: 'bio-e5',
    discipline: 'biology',
    difficulty: 'easy',
    question: 'Which biological process allows green plants and algae to convert sunlight, water, and carbon dioxide into sugars and oxygen?',
    options: ['Photosynthesis', 'Fermentation', 'Cellular lysis', 'Osmosis'],
    correctIndex: 0,
    explanation: 'Photosynthesis forms the energy base of nearly all terrestrial and marine food webs and supplies virtually all free oxygen in Earth’s atmosphere.',
    topicTag: 'Ecology & Energy',
  },
  {
    id: 'bio-m1',
    discipline: 'biology',
    difficulty: 'medium',
    question: 'How many pairs of chromosomes are normally present inside a typical human somatic (body) cell?',
    options: ['23 pairs (46 total)', '12 pairs (24 total)', '32 pairs (64 total)', '46 pairs (92 total)'],
    correctIndex: 0,
    explanation: 'Human body cells are diploid, carrying 22 pairs of autosomes plus 1 pair of sex chromosomes (XX or XY), for 46 chromosomes in total.',
    topicTag: 'Genetics',
  },
  {
    id: 'bio-m2',
    discipline: 'biology',
    difficulty: 'medium',
    question: 'What geometric structure describes the two complementary polynucleotide strands of a DNA molecule?',
    options: ['Double helix', 'Triple ring', 'Beta barrel', 'Cubic lattice'],
    correctIndex: 0,
    explanation: 'DNA forms an antiparallel double helix with sugar-phosphate backbones outside and hydrogen-bonded base pairs (A–T and C–G) stacked inside, verified by X-ray diffraction (Photo 51).',
    topicTag: 'Molecular Biology',
  },
  {
    id: 'bio-m3',
    discipline: 'biology',
    difficulty: 'medium',
    question: 'Which region at the back of the human brain primarily coordinates posture, balance, and smooth voluntary movement?',
    options: ['Cerebellum', 'Hypothalamus', 'Amygdala', 'Olfactory bulb'],
    correctIndex: 0,
    explanation: 'Although the cerebellum represents about 10% of brain volume, it contains more than half of the brain’s neurons to fine-tune timing, balance, and motor learning.',
    topicTag: 'Neuroscience',
  },
  {
    id: 'bio-m4',
    discipline: 'biology',
    difficulty: 'medium',
    question: 'Which specialized plant vascular tissue transports water and dissolved minerals upward from roots to leaves?',
    options: ['Xylem', 'Phloem', 'Epidermis', 'Stomata'],
    correctIndex: 0,
    explanation: 'Xylem vessels pull water upward via transpiration cohesion-tension, whereas phloem transports photosynthesized sugars bidirectionally to growing tissues and storage roots.',
    topicTag: 'Botany',
  },
  {
    id: 'bio-m5',
    discipline: 'biology',
    difficulty: 'medium',
    question: 'Which type of cell division reduces the chromosome number by half to produce reproductive gametes?',
    options: ['Meiosis', 'Mitosis', 'Binary fission', 'Budding'],
    correctIndex: 0,
    explanation: 'Meiosis involves two sequential divisions (Meiosis I and II) plus crossing-over, creating genetically distinct haploid cells so fertilization restores the diploid count.',
    topicTag: 'Cell Division',
  },
  {
    id: 'bio-h1',
    discipline: 'biology',
    difficulty: 'hard',
    question: 'Which nitrogenous base replaces thymine (T) in RNA strands during transcription?',
    options: ['Uracil (U)', 'Cytosine (C)', 'Guanine (G)', 'Inosine (I)'],
    correctIndex: 0,
    explanation: 'RNA uses adenine (A), uracil (U), cytosine (C), and guanine (G). Uracil pairs with adenine on the DNA template strand and requires less metabolic energy to synthesize than thymine.',
    topicTag: 'Gene Expression',
  },
  {
    id: 'bio-h2',
    discipline: 'biology',
    difficulty: 'hard',
    question: 'Which enzyme unwinds the DNA double helix by breaking hydrogen bonds at the replication fork?',
    options: ['DNA helicase', 'DNA ligase', 'Amylase', 'Reverse transcriptase'],
    correctIndex: 0,
    explanation: 'DNA helicase separates the two parent strands so DNA polymerase can synthesize complementary daughter strands; DNA ligase later seals nicks between Okazaki fragments.',
    topicTag: 'DNA Replication',
  },
  {
    id: 'bio-h3',
    discipline: 'biology',
    difficulty: 'hard',
    question: 'Which cellular molecular machine reads mRNA codons and assembles amino acids into proteins?',
    options: ['Ribosome', 'Peroxisome', 'Centrosome', 'Nucleolus'],
    correctIndex: 0,
    explanation: 'Ribosomes—composed of ribosomal RNA (rRNA) and proteins—catalyze peptide bonds between amino acids delivered by transfer RNA (tRNA) during translation.',
    topicTag: 'Protein Synthesis',
  },
  {
    id: 'bio-h4',
    discipline: 'biology',
    difficulty: 'hard',
    question: 'Symbiotic Rhizobium bacteria that convert atmospheric nitrogen into plant-usable ammonia live inside root nodules of which plant family?',
    options: ['Legumes (Fabaceae)', 'Grasses (Poaceae)', 'Conifers (Pinaceae)', 'Cacti (Cactaceae)'],
    correctIndex: 0,
    explanation: 'Peas, beans, clover, and soybeans host nitrogen-fixing bacteria in root nodules, naturally enriching soil fertility in crop rotation systems.',
    topicTag: 'Microbial Ecology',
  },
  {
    id: 'bio-h5',
    discipline: 'biology',
    difficulty: 'hard',
    question: 'Which human blood type is widely used as the emergency universal red blood cell donor because its cells lack A, B, and Rh(D) surface antigens?',
    options: ['O negative (O−)', 'AB positive (AB+)', 'A positive (A+)', 'B negative (B−)'],
    correctIndex: 0,
    explanation: 'Because O− red blood cells carry neither A, B, nor Rh(D) antigens, they minimize acute immune transfusion reactions when a patient’s blood type is unknown.',
    topicTag: 'Immunology',
  },

  // ==================== 4. ASTRONOMY (15) ====================
  {
    id: 'ast-e1',
    discipline: 'astronomy',
    difficulty: 'easy',
    question: 'Why does Mars appear reddish when viewed from Earth and spacecraft?',
    options: [
      'Iron oxide (rust) dust covers its surface',
      'Active lava oceans cover its equator',
      'Its thick atmosphere scatters only red light',
      'Red algae grows on its polar ice caps',
    ],
    correctIndex: 0,
    explanation: 'Widespread iron-rich minerals on the Martian surface oxidized billions of years ago into fine ferric oxide dust that blankets the plains and tints the thin sky.',
    topicTag: 'Solar System',
  },
  {
    id: 'ast-e2',
    discipline: 'astronomy',
    difficulty: 'easy',
    question: 'Which planet is the largest and most massive in our Solar System?',
    options: ['Jupiter', 'Saturn', 'Neptune', 'Uranus'],
    correctIndex: 0,
    explanation: 'Jupiter is more than twice as massive as all the other Solar System planets combined and spans roughly 11 Earth diameters across its equator.',
    topicTag: 'Gas Giants',
  },
  {
    id: 'ast-e3',
    discipline: 'astronomy',
    difficulty: 'easy',
    question: 'Which star is closest to Earth?',
    options: ['The Sun', 'Proxima Centauri', 'Sirius', 'Polaris'],
    correctIndex: 0,
    explanation: 'The Sun is a G-type main-sequence star just 1 astronomical unit (~149.6 million km) away. Proxima Centauri is the next closest star at 4.24 light-years.',
    topicTag: 'Stellar Basics',
  },
  {
    id: 'ast-e4',
    discipline: 'astronomy',
    difficulty: 'easy',
    question: 'What is the name of the barred spiral galaxy that contains our Solar System?',
    options: ['The Milky Way', 'Andromeda', 'Triangulum', 'Whirlpool'],
    correctIndex: 0,
    explanation: 'Our Solar System orbits roughly 26,000 light-years from the galactic center of the Milky Way, which holds an estimated 100 to 400 billion stars.',
    topicTag: 'Galaxies',
  },
  {
    id: 'ast-e5',
    discipline: 'astronomy',
    difficulty: 'easy',
    question: 'What is the primary cause of Earth’s daily ocean high and low tides?',
    options: [
      'Gravitational pull of the Moon (and Sun)',
      'Submarine volcanic eruptions',
      'Seasonal shifts in Earth’s distance to the Sun',
      'Trade winds blowing across the equator',
    ],
    correctIndex: 0,
    explanation: 'The Moon’s gravity pulls more strongly on the near side of Earth than on Earth’s center or far side, creating two tidal bulges that Earth rotates through each day.',
    topicTag: 'Orbital Mechanics',
  },
  {
    id: 'ast-m1',
    discipline: 'astronomy',
    difficulty: 'medium',
    question: 'Which planet in our Solar System has the highest average surface temperature (~465 °C)?',
    options: ['Venus', 'Mercury', 'Mars', 'Jupiter'],
    correctIndex: 0,
    explanation: 'Even though Mercury is closer to the Sun, Venus’s dense carbon dioxide atmosphere traps heat in a runaway greenhouse effect hot enough to melt lead.',
    topicTag: 'Planetary Atmospheres',
  },
  {
    id: 'ast-m2',
    discipline: 'astronomy',
    difficulty: 'medium',
    question: 'Approximately how long does sunlight take to travel from the Sun’s surface to Earth?',
    options: ['About 8 minutes 20 seconds', 'About 1.3 seconds', 'About 45 minutes', 'About 24 hours'],
    correctIndex: 0,
    explanation: 'Dividing Earth’s average orbital distance (149.6 million km) by the speed of light (299,792 km/s) yields roughly 499 seconds, or 8 minutes and 19–20 seconds.',
    topicTag: 'Light & Distance',
  },
  {
    id: 'ast-m3',
    discipline: 'astronomy',
    difficulty: 'medium',
    question: 'What is the name of the vast ring of icy bodies beyond Neptune’s orbit that includes Pluto and Eris?',
    options: ['Kuiper Belt', 'Main Asteroid Belt', 'Van Allen Belt', 'Roche Ring'],
    correctIndex: 0,
    explanation: 'The Kuiper Belt extends from roughly 30 to 50 astronomical units from the Sun and preserves frozen leftovers from the Solar System’s formation 4.6 billion years ago.',
    topicTag: 'Outer Solar System',
  },
  {
    id: 'ast-m4',
    discipline: 'astronomy',
    difficulty: 'medium',
    question: 'Which planet has an extreme axial tilt of about 98°, causing it to rotate nearly on its side?',
    options: ['Uranus', 'Saturn', 'Neptune', 'Mars'],
    correctIndex: 0,
    explanation: 'Uranus’s sideways spin produces extreme 42-year polar summers and winters, likely caused by one or more giant protoplanetary collisions early in Solar System history.',
    topicTag: 'Ice Giants',
  },
  {
    id: 'ast-m5',
    discipline: 'astronomy',
    difficulty: 'medium',
    question: 'What physical quantity does a “light-year” measure in astronomy?',
    options: ['Distance', 'Time', 'Stellar brightness', 'Orbital speed'],
    correctIndex: 0,
    explanation: 'A light-year is the distance light travels in vacuum during one Julian year (365.25 days), equal to roughly 9.46 trillion kilometers.',
    topicTag: 'Cosmic Scales',
  },
  {
    id: 'ast-h1',
    discipline: 'astronomy',
    difficulty: 'hard',
    question: 'Which star system is the closest neighbor to our Solar System at ~4.24 to 4.37 light-years away?',
    options: ['Alpha Centauri (including Proxima Centauri)', 'Sirius', 'Barnard’s Star', 'Tau Ceti'],
    correctIndex: 0,
    explanation: 'The triple star system Alpha Centauri consists of Sun-like stars A and B plus the red dwarf Proxima Centauri, which currently sits closest to Earth at 4.24 light-years.',
    topicTag: 'Nearby Stars',
  },
  {
    id: 'ast-h2',
    discipline: 'astronomy',
    difficulty: 'hard',
    question: 'What name is given to the boundary around a black hole beyond which escape velocity exceeds the speed of light?',
    options: ['Event horizon', 'Photosphere', 'Oort shell', 'Lagrange point'],
    correctIndex: 0,
    explanation: 'For a non-rotating black hole, the event horizon sits at the Schwarzschild radius; once matter or light crosses inward, no signal can return to an outside observer.',
    topicTag: 'Relativity & Black Holes',
  },
  {
    id: 'ast-h3',
    discipline: 'astronomy',
    difficulty: 'hard',
    question: 'Which moon is the largest in the entire Solar System—bigger in diameter than the planet Mercury?',
    options: ['Ganymede (Jupiter)', 'Titan (Saturn)', 'Europa (Jupiter)', 'Triton (Neptune)'],
    correctIndex: 0,
    explanation: 'Jupiter’s moon Ganymede has a diameter of 5,268 km (vs. Mercury’s 4,879 km) and is the only moon known to generate its own intrinsic magnetic field.',
    topicTag: 'Planetary Moons',
  },
  {
    id: 'ast-h4',
    discipline: 'astronomy',
    difficulty: 'hard',
    question: 'What is the faint, uniform 2.7 K microwave afterglow left over from ~380,000 years after the Big Bang?',
    options: [
      'Cosmic Microwave Background (CMB)',
      'Solar wind plasma',
      'Hawking radiation',
      'Interstellar zodiacal glow',
    ],
    correctIndex: 0,
    explanation: 'Discovered by Arno Penzias and Robert Wilson in 1964, the Cosmic Microwave Background is stretched primordial light released when the early universe cooled enough for neutral atoms to form.',
    topicTag: 'Cosmology',
  },
  {
    id: 'ast-h5',
    discipline: 'astronomy',
    difficulty: 'hard',
    question: 'What catastrophic stellar explosion disperses heavy elements like iron and oxygen into space when a massive star collapses?',
    options: ['Core-collapse supernova', 'Planetary nebula', 'Solar flare', 'Kuiper impact'],
    correctIndex: 0,
    explanation: 'When a star above ~8 solar masses exhausts nuclear fusion in its iron core, gravitational collapse triggers a core-collapse supernova that leaves behind a neutron star or black hole.',
    topicTag: 'Stellar Evolution',
  },

  // ==================== 5. EARTH SCIENCE (15) ====================
  {
    id: 'ear-e1',
    discipline: 'earthScience',
    difficulty: 'easy',
    question: 'What is the thinnest, outermost solid rocky layer of Earth?',
    options: ['The crust', 'The mantle', 'The outer core', 'The inner core'],
    correctIndex: 0,
    explanation: 'Earth’s crust averages only 5–10 km thick beneath oceans and 30–50 km beneath continents—less than 1% of Earth’s total volume—sitting atop the thick silicate mantle.',
    topicTag: 'Earth’s Interior',
  },
  {
    id: 'ear-e2',
    discipline: 'earthScience',
    difficulty: 'easy',
    question: 'What do geologists call molten rock while it is still underground beneath Earth’s surface?',
    options: ['Magma', 'Lava', 'Basalt', 'Pumice'],
    correctIndex: 0,
    explanation: 'Molten rock beneath the surface is called magma; once it erupts onto the surface through a volcano or fissure, it is called lava.',
    topicTag: 'Volcanology',
  },
  {
    id: 'ear-e3',
    discipline: 'earthScience',
    difficulty: 'easy',
    question: 'Which scientific instrument detects and records ground vibrations produced by earthquakes?',
    options: ['Seismograph', 'Barometer', 'Anemometer', 'Hygrometer'],
    correctIndex: 0,
    explanation: 'A seismograph (or seismometer) measures seismic wave arrival times and amplitudes, allowing geologists to pinpoint an earthquake’s epicenter and magnitude.',
    topicTag: 'Seismology',
  },
  {
    id: 'ear-e4',
    discipline: 'earthScience',
    difficulty: 'easy',
    question: 'Which major rock family forms when molten magma or lava cools and solidifies?',
    options: ['Igneous rock', 'Sedimentary rock', 'Metamorphic rock', 'Fossiliferous shale'],
    correctIndex: 0,
    explanation: 'Igneous rocks such as granite (slowly cooled underground) and basalt (rapidly cooled at the surface) crystallize directly from molten rock.',
    topicTag: 'Rock Cycle',
  },
  {
    id: 'ear-e5',
    discipline: 'earthScience',
    difficulty: 'easy',
    question: 'In which lowest layer of Earth’s atmosphere do clouds, rain, and nearly all daily weather occur?',
    options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'],
    correctIndex: 0,
    explanation: 'The troposphere extends from Earth’s surface up to roughly 8–18 km altitude and holds about 75–80% of the atmosphere’s total mass and almost all water vapor.',
    topicTag: 'Meteorology',
  },
  {
    id: 'ear-m1',
    discipline: 'earthScience',
    difficulty: 'medium',
    question: 'Which classic 1-to-10 scale ranks mineral scratch hardness from talc (1) up to diamond (10)?',
    options: ['Mohs hardness scale', 'Richter scale', 'Beaufort scale', 'Fujita scale'],
    correctIndex: 0,
    explanation: 'Created by Friedrich Mohs in 1812, the ordinal scale tests whether one mineral can visibly scratch another, placing quartz at 7, corundum at 9, and diamond at 10.',
    topicTag: 'Mineralogy',
  },
  {
    id: 'ear-m2',
    discipline: 'earthScience',
    difficulty: 'medium',
    question: 'Which stratospheric gas layer absorbs the vast majority of biologically harmful solar ultraviolet (UV-B) radiation?',
    options: ['Ozone layer (O₃)', 'Methane layer', 'Carbon monoxide belt', 'Argon shield'],
    correctIndex: 0,
    explanation: 'Concentrated roughly 15–35 km above Earth in the stratosphere, triatomic oxygen (O₃) absorbs high-energy UV radiation, protecting terrestrial and marine DNA.',
    topicTag: 'Atmospheric Science',
  },
  {
    id: 'ear-m3',
    discipline: 'earthScience',
    difficulty: 'medium',
    question: 'What is the deepest known oceanic trench on Earth, plunging nearly 11 kilometers below sea level?',
    options: ['Mariana Trench', 'Puerto Rico Trench', 'Java Trench', 'Tonga Ridge'],
    correctIndex: 0,
    explanation: 'Located in the western Pacific Ocean where the Pacific Plate subducts beneath the Mariana Plate, the Challenger Deep reaches about 10,900–11,000 meters deep.',
    topicTag: 'Oceanography',
  },
  {
    id: 'ear-m4',
    discipline: 'earthScience',
    difficulty: 'medium',
    question: 'What name did Alfred Wegener give to the ancient supercontinent that united most of Earth’s landmasses ~250 million years ago?',
    options: ['Pangaea', 'Gondwana', 'Laurasia', 'Rodinia'],
    correctIndex: 0,
    explanation: 'Pangaea assembled during the late Paleozoic and began rifting apart around 200 million years ago into Laurasia and Gondwana, matching fossil and coastline clues across continents.',
    topicTag: 'Plate Tectonics',
  },
  {
    id: 'ear-m5',
    discipline: 'earthScience',
    difficulty: 'medium',
    question: 'In the water cycle, what process turns invisible rising water vapor into tiny liquid cloud droplets as air cools?',
    options: ['Condensation', 'Transpiration', 'Infiltration', 'Percolation'],
    correctIndex: 0,
    explanation: 'As moist air rises and cools to its dew point, water vapor condenses onto microscopic dust or salt aerosols (cloud condensation nuclei) to form visible clouds.',
    topicTag: 'Hydrology',
  },
  {
    id: 'ear-h1',
    discipline: 'earthScience',
    difficulty: 'hard',
    question: 'What is the seismic boundary separating Earth’s rocky crust from the denser mantle below?',
    options: [
      'Mohorovičić discontinuity (Moho)',
      'Kármán line',
      'Gutenberg core boundary',
      'Tropopause',
    ],
    correctIndex: 0,
    explanation: 'Identified by Croatian seismologist Andrija Mohorovičić in 1909, the Moho marks a sharp increase in seismic wave speed caused by the transition to denser peridotite mantle rock.',
    topicTag: 'Geophysics',
  },
  {
    id: 'ear-h2',
    discipline: 'earthScience',
    difficulty: 'hard',
    question: 'Which earthquake body waves arrive first at seismic stations and can travel through solids, liquids, and gases?',
    options: ['P-waves (Primary compressional waves)', 'S-waves (Shear waves)', 'Love surface waves', 'Rayleigh surface waves'],
    correctIndex: 0,
    explanation: 'P-waves compress and expand rock along the direction of travel, moving fastest (~5–8 km/s in crust). S-waves cannot travel through liquid, which revealed Earth’s liquid outer core.',
    topicTag: 'Seismology',
  },
  {
    id: 'ear-h3',
    discipline: 'earthScience',
    difficulty: 'hard',
    question: 'Which metamorphic rock forms when sedimentary limestone recrystallizes under intense crustal heat and pressure?',
    options: ['Marble', 'Slate', 'Quartzite', 'Obsidian'],
    correctIndex: 0,
    explanation: 'Calcite grains in limestone grow and interlock during metamorphism to form marble. Sandstone metamorphoses into quartzite, and shale metamorphoses into slate.',
    topicTag: 'Petrology',
  },
  {
    id: 'ear-h4',
    discipline: 'earthScience',
    difficulty: 'hard',
    question: 'What apparent deflection caused by Earth’s rotation curves large-scale winds and cyclones right in the Northern Hemisphere and left in the Southern Hemisphere?',
    options: ['Coriolis effect', 'Greenhouse effect', 'Albedo feedback', 'Rain shadow effect'],
    correctIndex: 0,
    explanation: 'Because Earth spins faster at the equator than near the poles, free-moving air masses and ocean gyres appear deflected across latitudes, driving hurricane rotation.',
    topicTag: 'Climate & Circulation',
  },
  {
    id: 'ear-h5',
    discipline: 'earthScience',
    difficulty: 'hard',
    question: 'Which recurring Pacific climate phase involves weakened trade winds and anomalous surface warming across the central and eastern equatorial Pacific?',
    options: ['El Niño', 'La Niña', 'North Atlantic Drift', 'Milankovitch tilt'],
    correctIndex: 0,
    explanation: 'El Niño is the warm phase of the El Niño–Southern Oscillation (ENSO), shifting tropical rainfall eastward and reshaping drought, flood, and storm patterns worldwide.',
    topicTag: 'Climate Science',
  },
];

export interface ScienceFilterOptions {
  disciplines: readonly ScienceDiscipline[];
  difficulty: DifficultyFilter;
}

/** Filter the 75-question STEM bank by selected disciplines and difficulty tier */
export function filterScienceQuestions(
  filters: ScienceFilterOptions
): ScienceTriviaQuestion[] {
  const allowedDisciplines = new Set(filters.disciplines);
  return SCIENCE_TRIVIA_BANK.filter((item) => {
    if (allowedDisciplines.size > 0 && !allowedDisciplines.has(item.discipline)) {
      return false;
    }
    if (filters.difficulty !== 'all' && item.difficulty !== filters.difficulty) {
      return false;
    }
    return true;
  });
}

/** Fisher-Yates shuffle without replacement backed by Web Crypto */
export function drawWithoutReplacementDeck(
  pool: readonly ScienceTriviaQuestion[],
  limit?: number
): ScienceTriviaQuestion[] {
  const shuffled = shuffle(pool);
  if (limit !== undefined && limit > 0) {
    return shuffled.slice(0, Math.min(limit, shuffled.length));
  }
  return shuffled;
}

/** Independently shuffle the 4 options of a question using Web Crypto Fisher-Yates */
export function shuffleScienceOptions(
  question: ScienceTriviaQuestion
): ShuffledScienceOption[] {
  const indexed: ShuffledScienceOption[] = question.options.map((label, idx) => ({
    originalIndex: idx,
    label,
    isCorrect: idx === question.correctIndex,
  }));
  return shuffle(indexed);
}

/** Compute accuracy breakdown across all 5 natural science disciplines */
export function computeDisciplineStats(
  records: readonly AnswerRecord[]
): DisciplineAccuracyStat[] {
  return SCIENCE_DISCIPLINES.map((discipline) => {
    const items = records.filter((r) => r.discipline === discipline);
    const answered = items.length;
    const correct = items.filter((r) => r.correct).length;
    const percent = answered > 0 ? Math.round((correct / answered) * 100) : null;
    return { discipline, answered, correct, percent };
  });
}
