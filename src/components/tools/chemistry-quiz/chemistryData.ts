import { shuffle } from '@/utils/random';

export type ChemistryTopic =
  | 'bonding'
  | 'compounds'
  | 'acidsBases'
  | 'statesMatter'
  | 'stoichiometryLab';

export type ChemistryDifficulty = 'basic' | 'advanced';
export type DifficultyFilter = 'mixed' | ChemistryDifficulty;

export interface ChemistryQuestion {
  id: string;
  topic: ChemistryTopic;
  difficulty: ChemistryDifficulty;
  prompt: string;
  options: readonly [string, string, string, string];
  correctAnswer: string;
  equation: string;
  explanation: string;
}

export interface ShuffledQuestion {
  id: string;
  topic: ChemistryTopic;
  difficulty: ChemistryDifficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  equation: string;
  explanation: string;
}

export const CHEMISTRY_TOPICS: readonly ChemistryTopic[] = [
  'bonding',
  'compounds',
  'acidsBases',
  'statesMatter',
  'stoichiometryLab',
] as const;

export const QUESTION_COUNT_OPTIONS: readonly number[] = [5, 10, 15, 20] as const;

export const CHEMISTRY_QUESTIONS: readonly ChemistryQuestion[] = [
  // 1. Chemical Bonding (9 questions: 5 basic, 4 advanced)
  {
    id: 'bond-01',
    topic: 'bonding',
    difficulty: 'basic',
    prompt: 'What type of chemical bond forms when sodium transfers a valence electron to chlorine?',
    options: ['Ionic bond', 'Nonpolar covalent bond', 'Metallic bond', 'Hydrogen bond'],
    correctAnswer: 'Ionic bond',
    equation: 'Na + Cl → Na⁺ + Cl⁻ (NaCl)',
    explanation:
      'Sodium (metal) loses one valence electron to form Na⁺ while chlorine (nonmetal) gains one to form Cl⁻; electrostatic attraction between opposite charges creates an ionic bond.',
  },
  {
    id: 'bond-02',
    topic: 'bonding',
    difficulty: 'basic',
    prompt: 'How are oxygen and hydrogen atoms held together inside a single water molecule?',
    options: [
      'Covalent bonds formed by shared electron pairs',
      'Ionic bonds formed by electron transfer',
      'Metallic bonds formed by delocalized electrons',
      'Nuclear forces between atomic nuclei',
    ],
    correctAnswer: 'Covalent bonds formed by shared electron pairs',
    equation: '2H₂ + O₂ → 2H₂O',
    explanation:
      'Both hydrogen and oxygen are nonmetals with high ionization energies, so they share pairs of valence electrons to form polar covalent O–H bonds.',
  },
  {
    id: 'bond-03',
    topic: 'bonding',
    difficulty: 'basic',
    prompt: 'Why are solid metals such as copper both malleable and good electrical conductors?',
    options: [
      'Delocalized valence electrons move freely around metal cations',
      'Metal atoms share rigid directional covalent rings',
      'Opposite metal ions alternate in a brittle ionic lattice',
      'Weak hydrogen bonds slide apart easily under tension',
    ],
    correctAnswer: 'Delocalized valence electrons move freely around metal cations',
    equation: 'Cu(s): Cu²⁺ lattice + delocalized e⁻ sea',
    explanation:
      'In metallic bonding, mobile valence electrons carry electric current and allow layers of cations to slide past one another without shattering the crystal.',
  },
  {
    id: 'bond-04',
    topic: 'bonding',
    difficulty: 'basic',
    prompt: 'Which intermolecular force explains why water boils at 100 °C while H₂S boils at −60 °C?',
    options: ['Hydrogen bonding', 'Ionic lattice energy', 'Metallic bonding', 'London dispersion only'],
    correctAnswer: 'Hydrogen bonding',
    equation: 'δ⁻O–Hδ⁺ ··· δ⁻O–H₂ (H-bond network)',
    explanation:
      'Oxygen is highly electronegative and small, enabling strong dipole-driven hydrogen bonds between H₂O molecules that require extra thermal energy to break.',
  },
  {
    id: 'bond-05',
    topic: 'bonding',
    difficulty: 'basic',
    prompt: 'Which molecule contains a nonpolar covalent bond?',
    options: ['Cl₂', 'HCl', 'H₂O', 'NaF'],
    correctAnswer: 'Cl₂',
    equation: 'Cl–Cl (ΔEN = 0)',
    explanation:
      'Two identical chlorine atoms have identical electronegativity (ΔEN = 0), so the bonding electron pair is shared equally across the bond.',
  },
  {
    id: 'bond-06',
    topic: 'bonding',
    difficulty: 'advanced',
    prompt: 'Why does molten or aqueous NaCl conduct electricity whereas solid NaCl does not?',
    options: [
      'Ions are fixed in the solid lattice but become mobile when melted or dissolved',
      'Solid NaCl contains covalent molecules without ions',
      'Water converts Na⁺ ions into free metallic electrons',
      'Melting breaks covalent bonds inside chlorine atoms',
    ],
    correctAnswer: 'Ions are fixed in the solid lattice but become mobile when melted or dissolved',
    equation: 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)',
    explanation:
      'Electrical conduction requires mobile charge carriers. In solid NaCl, Na⁺ and Cl⁻ vibrate in fixed lattice positions; melting or dissolving frees the ions to migrate.',
  },
  {
    id: 'bond-07',
    topic: 'bonding',
    difficulty: 'advanced',
    prompt: 'What types of covalent bonds make up the carbon–carbon double bond in ethene (C₂H₄)?',
    options: [
      'One sigma (σ) bond and one pi (π) bond',
      'Two sigma (σ) bonds',
      'Two pi (π) bonds',
      'One ionic bond and one sigma (σ) bond',
    ],
    correctAnswer: 'One sigma (σ) bond and one pi (π) bond',
    equation: 'H₂C=CH₂ (1 σ + 1 π)',
    explanation:
      'Every double bond consists of one head-on sigma (σ) overlap along the internuclear axis and one side-by-side pi (π) overlap between unhybridized p orbitals.',
  },
  {
    id: 'bond-08',
    topic: 'bonding',
    difficulty: 'advanced',
    prompt: 'When ammonia reacts with H⁺ to form NH₄⁺, what special bond forms between N and the incoming H⁺?',
    options: [
      'Coordinate (dative) covalent bond',
      'Metallic bond',
      'Ionic bond',
      'Nonpolar dispersion bond',
    ],
    correctAnswer: 'Coordinate (dative) covalent bond',
    equation: 'NH₃ + H⁺ → NH₄⁺',
    explanation:
      'Nitrogen donates both electrons from its lone pair to the empty 1s orbital of H⁺, forming a coordinate covalent bond that is equivalent to the other three N–H bonds.',
  },
  {
    id: 'bond-09',
    topic: 'bonding',
    difficulty: 'advanced',
    prompt: 'Why is carbon dioxide (CO₂) a nonpolar molecule even though each C=O bond is polar?',
    options: [
      'Its linear symmetric geometry causes the two equal bond dipoles to cancel',
      'Carbon and oxygen have identical electronegativity',
      'CO₂ is held together by ionic attraction rather than dipoles',
      'Oxygen atoms carry zero partial charge in double bonds',
    ],
    correctAnswer: 'Its linear symmetric geometry causes the two equal bond dipoles to cancel',
    equation: 'δ⁻O=C=Oδ⁻ (180° linear, μ = 0 D)',
    explanation:
      'The two polar C=O bond dipoles point in exactly opposite directions at 180°, so their vector sum equals zero and the overall molecule is nonpolar.',
  },

  // 2. Compounds & Formulas (9 questions: 5 basic, 4 advanced)
  {
    id: 'comp-01',
    topic: 'compounds',
    difficulty: 'basic',
    prompt: 'What is the chemical formula of baking soda (sodium bicarbonate)?',
    options: ['NaHCO₃', 'Na₂CO₃', 'NaOH', 'NaClO'],
    correctAnswer: 'NaHCO₃',
    equation: 'Na⁺ + HCO₃⁻ → NaHCO₃',
    explanation:
      'Baking soda is sodium hydrogen carbonate (NaHCO₃), whereas Na₂CO₃ is washing soda (sodium carbonate) and NaOH is caustic soda.',
  },
  {
    id: 'comp-02',
    topic: 'compounds',
    difficulty: 'basic',
    prompt: 'Which chemical formula represents calcium carbonate, the primary mineral in limestone and chalk?',
    options: ['CaCO₃', 'Ca(OH)₂', 'CaO', 'CaSO₄'],
    correctAnswer: 'CaCO₃',
    equation: 'Ca²⁺ + CO₃²⁻ → CaCO₃',
    explanation:
      'Calcium forms a Ca²⁺ cation and carbonate is the polyatomic CO₃²⁻ anion; a 1:1 ratio produces electrically neutral CaCO₃.',
  },
  {
    id: 'comp-03',
    topic: 'compounds',
    difficulty: 'basic',
    prompt: 'What is the electrically neutral formula formed by magnesium ions (Mg²⁺) and chloride ions (Cl⁻)?',
    options: ['MgCl₂', 'MgCl', 'Mg₂Cl', 'Mg₂Cl₃'],
    correctAnswer: 'MgCl₂',
    equation: 'Mg²⁺ + 2Cl⁻ → MgCl₂',
    explanation:
      'One Mg²⁺ ion carries a +2 charge, so two Cl⁻ ions (−1 each) are required to reach a net charge of zero.',
  },
  {
    id: 'comp-04',
    topic: 'compounds',
    difficulty: 'basic',
    prompt: 'Which formula corresponds to ammonia gas?',
    options: ['NH₃', 'NH₄⁺', 'NO₃⁻', 'N₂O'],
    correctAnswer: 'NH₃',
    equation: 'N₂ + 3H₂ ⇌ 2NH₃',
    explanation:
      'Ammonia is the neutral covalent molecule NH₃; NH₄⁺ is the positively charged ammonium ion and NO₃⁻ is nitrate.',
  },
  {
    id: 'comp-05',
    topic: 'compounds',
    difficulty: 'basic',
    prompt: 'Which compound is the active acid responsible for the sour taste of household vinegar?',
    options: ['Acetic acid (CH₃COOH)', 'Hydrochloric acid (HCl)', 'Sulfuric acid (H₂SO₄)', 'Nitric acid (HNO₃)'],
    correctAnswer: 'Acetic acid (CH₃COOH)',
    equation: 'CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq)',
    explanation:
      'Household vinegar is typically a 5% aqueous solution of acetic (ethanoic) acid, CH₃COOH.',
  },
  {
    id: 'comp-06',
    topic: 'compounds',
    difficulty: 'advanced',
    prompt: 'What is the correct ionic formula for aluminum oxide formed from Al³⁺ and O²⁻ ions?',
    options: ['Al₂O₃', 'AlO', 'Al₃O₂', 'Al₂O'],
    correctAnswer: 'Al₂O₃',
    equation: '2Al³⁺ + 3O²⁻ → Al₂O₃',
    explanation:
      'The least common multiple of +3 and −2 is 6, so two Al³⁺ ions (+6) combine with three O²⁻ ions (−6) to yield neutral Al₂O₃.',
  },
  {
    id: 'comp-07',
    topic: 'compounds',
    difficulty: 'advanced',
    prompt: 'What is the empirical formula of glucose (molecular formula C₆H₁₂O₆)?',
    options: ['CH₂O', 'C₂H₄O₂', 'C₃H₆O₃', 'CHO'],
    correctAnswer: 'CH₂O',
    equation: 'C₆H₁₂O₆ ÷ 6 → CH₂O',
    explanation:
      'The empirical formula shows the simplest whole-number ratio of atoms. Dividing 6:12:6 by the greatest common divisor 6 gives 1:2:1 (CH₂O).',
  },
  {
    id: 'comp-08',
    topic: 'compounds',
    difficulty: 'advanced',
    prompt: 'What is the oxidation number of sulfur in sulfuric acid (H₂SO₄)?',
    options: ['+6', '+4', '−2', '+2'],
    correctAnswer: '+6',
    equation: '2(+1) + S + 4(−2) = 0 → S = +6',
    explanation:
      'Assigning +1 to each H and −2 to each O in the neutral compound H₂SO₄ gives 2 + S − 8 = 0, so sulfur has an oxidation state of +6.',
  },
  {
    id: 'comp-09',
    topic: 'compounds',
    difficulty: 'advanced',
    prompt: 'Which formula correctly represents iron(III) sulfate?',
    options: ['Fe₂(SO₄)₃', 'FeSO₄', 'Fe₃(SO₄)₂', 'Fe₂SO₄'],
    correctAnswer: 'Fe₂(SO₄)₃',
    equation: '2Fe³⁺ + 3SO₄²⁻ → Fe₂(SO₄)₃',
    explanation:
      'Iron(III) is Fe³⁺ and sulfate is SO₄²⁻. Two Fe³⁺ ions (+6) balance three SO₄²⁻ polyatomic ions (−6), written with parentheses around SO₄.',
  },

  // 3. Acids, Bases & pH (9 questions: 5 basic, 4 advanced)
  {
    id: 'acid-01',
    topic: 'acidsBases',
    difficulty: 'basic',
    prompt: 'What are the products when hydrochloric acid (HCl) neutralizes sodium hydroxide (NaOH)?',
    options: [
      'Sodium chloride (NaCl) and water (H₂O)',
      'Hydrogen gas (H₂) and sodium metal (Na)',
      'Chlorine gas (Cl₂) and water (H₂O)',
      'Sodium oxide (Na₂O) and hydrogen peroxide (H₂O₂)',
    ],
    correctAnswer: 'Sodium chloride (NaCl) and water (H₂O)',
    equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    explanation:
      'In a neutralization reaction, H⁺ from the acid combines with OH⁻ from the base to form H₂O, while the spectator ions Na⁺ and Cl⁻ form the salt NaCl.',
  },
  {
    id: 'acid-02',
    topic: 'acidsBases',
    difficulty: 'basic',
    prompt: 'At 25 °C, what pH value represents a neutral aqueous solution where [H⁺] equals [OH⁻]?',
    options: ['pH 7', 'pH 0', 'pH 1', 'pH 14'],
    correctAnswer: 'pH 7',
    equation: '[H⁺] = [OH⁻] = 1.0 × 10⁻⁷ mol/L → pH = 7',
    explanation:
      'Pure water autoionizes at 25 °C with [H⁺] = 10⁻⁷ M, giving pH = −log₁₀(10⁻⁷) = 7. Values below 7 are acidic and above 7 are basic.',
  },
  {
    id: 'acid-03',
    topic: 'acidsBases',
    difficulty: 'basic',
    prompt: 'Which gas bubbles off when dilute hydrochloric acid is poured onto limestone (CaCO₃)?',
    options: ['Carbon dioxide (CO₂)', 'Hydrogen (H₂)', 'Oxygen (O₂)', 'Ammonia (NH₃)'],
    correctAnswer: 'Carbon dioxide (CO₂)',
    equation: 'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)↑',
    explanation:
      'Acids react with carbonate salts to produce a salt, water, and carbon dioxide gas, which causes visible fizzing (effervescence).',
  },
  {
    id: 'acid-04',
    topic: 'acidsBases',
    difficulty: 'basic',
    prompt: 'What color does phenolphthalein indicator turn in a clearly alkaline solution (pH > 9)?',
    options: ['Pink / magenta', 'Colorless', 'Bright yellow', 'Deep green'],
    correctAnswer: 'Pink / magenta',
    equation: 'H₂In (colorless) + 2OH⁻ ⇌ In²⁻ (pink) + 2H₂O',
    explanation:
      'Phenolphthalein remains colorless in acidic and neutral solutions and shifts to pink/magenta above pH 8.2 in basic media.',
  },
  {
    id: 'acid-05',
    topic: 'acidsBases',
    difficulty: 'basic',
    prompt: 'What distinguishes a strong acid like HCl from a weak acid like acetic acid (CH₃COOH) in water?',
    options: [
      'A strong acid dissociates completely into ions, whereas a weak acid dissociates only partially',
      'A strong acid always has a higher concentration than a weak acid',
      'A weak acid never releases H⁺ ions in water',
      'A strong acid has a higher pH than a weak acid at equal molarity',
    ],
    correctAnswer:
      'A strong acid dissociates completely into ions, whereas a weak acid dissociates only partially',
    equation: 'HCl → H⁺ + Cl⁻  vs.  CH₃COOH ⇌ H⁺ + CH₃COO⁻',
    explanation:
      'Acid strength depends on degree of ionization, not concentration: HCl ionizes ~100% in water, whereas most CH₃COOH molecules stay intact at equilibrium.',
  },
  {
    id: 'acid-06',
    topic: 'acidsBases',
    difficulty: 'advanced',
    prompt: 'How does the hydrogen ion concentration [H⁺] change when a solution’s pH drops from 5.0 to 3.0?',
    options: [
      'It increases by a factor of 100',
      'It increases by a factor of 2',
      'It increases by a factor of 20',
      'It decreases by a factor of 100',
    ],
    correctAnswer: 'It increases by a factor of 100',
    equation: 'pH = −log₁₀[H⁺] → ΔpH = −2 ⇒ [H⁺] × 10² = 100×',
    explanation:
      'Because pH is a base-10 logarithmic scale, each drop of 1 pH unit multiplies [H⁺] by 10; a 2-unit decrease means 10 × 10 = 100 times higher [H⁺].',
  },
  {
    id: 'acid-07',
    topic: 'acidsBases',
    difficulty: 'advanced',
    prompt: 'According to Brønsted–Lowry theory, what role does ammonia (NH₃) play when reacting with water?',
    options: [
      'A base, because it accepts a proton (H⁺) from water',
      'An acid, because it donates a proton (H⁺) to water',
      'A neutral salt that neither accepts nor donates protons',
      'An oxidizing agent that gains oxygen atoms',
    ],
    correctAnswer: 'A base, because it accepts a proton (H⁺) from water',
    equation: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻',
    explanation:
      'Brønsted–Lowry acids donate protons (H⁺) and bases accept them. Here NH₃ accepts H⁺ to become its conjugate acid NH₄⁺.',
  },
  {
    id: 'acid-08',
    topic: 'acidsBases',
    difficulty: 'advanced',
    prompt: 'What is the primary function of a buffer solution made from a weak acid and its conjugate base?',
    options: [
      'Resist sharp pH changes when small amounts of acid or base are added',
      'Force every reaction to stay at exactly pH 7.0',
      'Convert weak acids into strong acids instantaneously',
      'Precipitate all dissolved salts out of solution',
    ],
    correctAnswer: 'Resist sharp pH changes when small amounts of acid or base are added',
    equation: 'CH₃COOH / CH₃COO⁻: consumes added OH⁻ or H⁺',
    explanation:
      'The weak acid neutralizes added OH⁻ while the conjugate base neutralizes added H⁺, stabilizing the pH near the acid’s pKₐ.',
  },
  {
    id: 'acid-09',
    topic: 'acidsBases',
    difficulty: 'advanced',
    prompt: 'Why is water (H₂O) classified as an amphoteric (amphiprotic) substance?',
    options: [
      'It can act as a proton donor (acid) or a proton acceptor (base) depending on its partner',
      'It dissolves both polar and nonpolar substances equally well',
      'It exists only in liquid form at standard pressure',
      'It reacts only with alkali metals and never with acids',
    ],
    correctAnswer:
      'It can act as a proton donor (acid) or a proton acceptor (base) depending on its partner',
    equation: 'H₂O + HCl → H₃O⁺ + Cl⁻  |  H₂O + NH₃ ⇌ OH⁻ + NH₄⁺',
    explanation:
      'Water accepts H⁺ from stronger acids like HCl (acting as a base) and donates H⁺ to bases like NH₃ (acting as an acid).',
  },

  // 4. States of Matter & Phase Changes (9 questions: 5 basic, 4 advanced)
  {
    id: 'state-01',
    topic: 'statesMatter',
    difficulty: 'basic',
    prompt: 'What phase change occurs when solid dry ice (CO₂) turns directly into gas at room pressure?',
    options: ['Sublimation', 'Condensation', 'Deposition', 'Melting'],
    correctAnswer: 'Sublimation',
    equation: 'CO₂(s) + heat → CO₂(g)',
    explanation:
      'Sublimation is the direct endothermic transition from solid to gas without passing through a liquid phase.',
  },
  {
    id: 'state-02',
    topic: 'statesMatter',
    difficulty: 'basic',
    prompt: 'Which phase change describes water vapor turning directly into ice frost on a cold window?',
    options: ['Deposition', 'Sublimation', 'Vaporization', 'Freezing'],
    correctAnswer: 'Deposition',
    equation: 'H₂O(g) → H₂O(s) + heat',
    explanation:
      'Deposition is the exothermic gas-to-solid phase transition—the direct reverse of sublimation.',
  },
  {
    id: 'state-03',
    topic: 'statesMatter',
    difficulty: 'basic',
    prompt: 'Why does the temperature of boiling pure water stay at 100 °C at 1 atm even while heat is continuously supplied?',
    options: [
      'Absorbed heat overcomes intermolecular attractions rather than increasing average kinetic energy',
      'Water stops absorbing thermal energy once it reaches 100 °C',
      'Atmospheric pressure increases to block any temperature rise',
      'Covalent O–H bonds inside every water molecule break at 100 °C',
    ],
    correctAnswer:
      'Absorbed heat overcomes intermolecular attractions rather than increasing average kinetic energy',
    equation: 'H₂O(l) + ΔH_vap → H₂O(g) (T = 100 °C constant)',
    explanation:
      'During a phase change, supplied energy becomes latent heat (potential energy) that separates molecules rather than raising their kinetic temperature.',
  },
  {
    id: 'state-04',
    topic: 'statesMatter',
    difficulty: 'basic',
    prompt: 'Which of the following phase changes is exothermic (releases heat to the surroundings)?',
    options: ['Condensation (gas → liquid)', 'Melting (solid → liquid)', 'Boiling (liquid → gas)', 'Sublimation (solid → gas)'],
    correctAnswer: 'Condensation (gas → liquid)',
    equation: 'H₂O(g) → H₂O(l) + heat (ΔH < 0)',
    explanation:
      'When gas molecules condense into a liquid, new intermolecular attractions form and release latent heat to the surroundings.',
  },
  {
    id: 'state-05',
    topic: 'statesMatter',
    difficulty: 'basic',
    prompt: 'Which state of matter has a definite volume, takes the shape of its container, and has closely packed mobile particles?',
    options: ['Liquid', 'Gas', 'Crystalline solid', 'Plasma'],
    correctAnswer: 'Liquid',
    equation: 'Solid (fixed) → Liquid (mobile, fixed V) → Gas (compressible)',
    explanation:
      'Liquid particles stay closely packed (nearly incompressible, definite volume) yet slide freely past neighbors to conform to container shape.',
  },
  {
    id: 'state-06',
    topic: 'statesMatter',
    difficulty: 'advanced',
    prompt: 'Why does pure water boil below 100 °C on a high mountain peak?',
    options: [
      'Lower atmospheric pressure allows water’s vapor pressure to match ambient pressure at a lower temperature',
      'Cold mountain air weakens the covalent bonds inside H₂O',
      'Lower gravity reduces the molar mass of water',
      'High altitude decreases the latent heat of fusion to zero',
    ],
    correctAnswer:
      'Lower atmospheric pressure allows water’s vapor pressure to match ambient pressure at a lower temperature',
    equation: 'Boiling occurs when P_vapor(T) = P_atm (< 101.3 kPa)',
    explanation:
      'A liquid boils when its equilibrium vapor pressure equals external atmospheric pressure. Lower external pressure at high altitude lowers the required boiling temperature.',
  },
  {
    id: 'state-07',
    topic: 'statesMatter',
    difficulty: 'advanced',
    prompt: 'How does evaporation differ from boiling?',
    options: [
      'Evaporation occurs only at the surface at any temperature; boiling forms vapor bubbles throughout the liquid at the boiling point',
      'Evaporation is exothermic while boiling is endothermic',
      'Boiling happens only at the surface while evaporation occurs at the bottom',
      'Evaporation breaks covalent bonds whereas boiling breaks intermolecular forces',
    ],
    correctAnswer:
      'Evaporation occurs only at the surface at any temperature; boiling forms vapor bubbles throughout the liquid at the boiling point',
    equation: 'Surface escape (any T) vs. Bulk bubble formation (T_boil)',
    explanation:
      'Fast-moving surface molecules can escape as vapor below the boiling point (causing evaporative cooling), whereas boiling occurs throughout the liquid volume when P_vapor = P_atm.',
  },
  {
    id: 'state-08',
    topic: 'statesMatter',
    difficulty: 'advanced',
    prompt: 'According to Kinetic Molecular Theory, what happens to the average translational kinetic energy of an ideal gas if its Kelvin temperature doubles?',
    options: [
      'It doubles',
      'It stays unchanged',
      'It quadruples',
      'It decreases by half',
    ],
    correctAnswer: 'It doubles',
    equation: 'KE_avg = (3/2) k_B T (T in Kelvin)',
    explanation:
      'Average translational kinetic energy of ideal gas particles is directly proportional to absolute temperature T in Kelvin.',
  },
  {
    id: 'state-09',
    topic: 'statesMatter',
    difficulty: 'advanced',
    prompt: 'What does the triple point represent on a substance’s pressure–temperature phase diagram?',
    options: [
      'The unique temperature and pressure where solid, liquid, and gas coexist in equilibrium',
      'The temperature above which no liquid phase can exist regardless of pressure',
      'The point where a substance splits into three separate elements',
      'Standard room temperature and 1 atm pressure for every compound',
    ],
    correctAnswer:
      'The unique temperature and pressure where solid, liquid, and gas coexist in equilibrium',
    equation: 'H₂O triple point: 0.01 °C (273.16 K), 0.611 kPa',
    explanation:
      'At the triple point, the sublimation, fusion, and vaporization boundary curves meet so all three phases remain in simultaneous dynamic equilibrium.',
  },

  // 5. Stoichiometry & Lab Safety (9 questions: 5 basic, 4 advanced)
  {
    id: 'stoich-01',
    topic: 'stoichiometryLab',
    difficulty: 'basic',
    prompt: 'Which set of whole-number coefficients balances the reaction __ H₂ + __ O₂ → __ H₂O?',
    options: ['2, 1, 2', '1, 1, 1', '1, 2, 2', '2, 2, 1'],
    correctAnswer: '2, 1, 2',
    equation: '2H₂ + O₂ → 2H₂O',
    explanation:
      'Balancing conserves every atom: 4 H atoms and 2 O atoms on the left match 4 H atoms and 2 O atoms in 2H₂O on the right.',
  },
  {
    id: 'stoich-02',
    topic: 'stoichiometryLab',
    difficulty: 'basic',
    prompt: 'What is the safe laboratory procedure for diluting concentrated sulfuric acid with water?',
    options: [
      'Slowly add acid into water while stirring',
      'Pour water rapidly into concentrated acid',
      'Seal both liquids together in a stoppered flask and shake',
      'Heat the concentrated acid to boiling before adding cold water',
    ],
    correctAnswer: 'Slowly add acid into water while stirring',
    equation: 'H₂SO₄(conc) → H₂O (exothermic hydration)',
    explanation:
      'Acid hydration releases substantial heat. Adding acid slowly into a larger volume of water lets water’s high heat capacity absorb the heat and prevents violent boiling and acid splash.',
  },
  {
    id: 'stoich-03',
    topic: 'stoichiometryLab',
    difficulty: 'basic',
    prompt: 'How should you read the volume of an aqueous solution in a glass graduated cylinder?',
    options: [
      'At eye level aligned with the bottom of the concave meniscus',
      'From above aligned with the top rim of the liquid',
      'From below aligned with the glass wall',
      'By estimating halfway between the top and bottom edges',
    ],
    correctAnswer: 'At eye level aligned with the bottom of the concave meniscus',
    equation: 'V_read = bottom of concave meniscus at eye level',
    explanation:
      'Water adheres to glass to form a concave meniscus; reading the lowest point of the curve at eye level eliminates parallax error.',
  },
  {
    id: 'stoich-04',
    topic: 'stoichiometryLab',
    difficulty: 'basic',
    prompt: 'Approximately how many particles are contained in 1.00 mole of any pure substance?',
    options: ['6.022 × 10²³', '6.022 × 10²⁰', '3.011 × 10²³', '1.000 × 10²⁴'],
    correctAnswer: '6.022 × 10²³',
    equation: 'N_A = 6.022 × 10²³ mol⁻¹',
    explanation:
      'Avogadro’s constant defines 1 mole as exactly 6.02214076 × 10²³ elementary entities (atoms, molecules, or formula units).',
  },
  {
    id: 'stoich-05',
    topic: 'stoichiometryLab',
    difficulty: 'basic',
    prompt: 'What is the approximate molar mass of water (H₂O), given H ≈ 1.01 g/mol and O ≈ 16.00 g/mol?',
    options: ['18.02 g/mol', '17.01 g/mol', '34.02 g/mol', '20.00 g/mol'],
    correctAnswer: '18.02 g/mol',
    equation: 'M(H₂O) = 2(1.008) + 16.00 ≈ 18.02 g/mol',
    explanation:
      'Summing the molar masses of two hydrogen atoms and one oxygen atom gives approximately 18.02 g/mol.',
  },
  {
    id: 'stoich-06',
    topic: 'stoichiometryLab',
    difficulty: 'advanced',
    prompt: 'In the reaction 2H₂ + O₂ → 2H₂O, if 4.0 mol H₂ reacts with 3.0 mol O₂, which reactant is limiting?',
    options: [
      'H₂ is the limiting reactant (1.0 mol O₂ remains in excess)',
      'O₂ is the limiting reactant (2.0 mol H₂ remains in excess)',
      'Both reactants run out at the exact same moment',
      'H₂O is the limiting reactant',
    ],
    correctAnswer: 'H₂ is the limiting reactant (1.0 mol O₂ remains in excess)',
    equation: '4.0 mol H₂ × (1 mol O₂ / 2 mol H₂) = 2.0 mol O₂ needed < 3.0 mol',
    explanation:
      '4.0 mol of H₂ requires only 2.0 mol of O₂ to form 4.0 mol H₂O, so H₂ runs out first and limits product yield while 1.0 mol of O₂ is left over.',
  },
  {
    id: 'stoich-07',
    topic: 'stoichiometryLab',
    difficulty: 'advanced',
    prompt: 'If 50.0 mL of 2.00 M HCl is diluted with water to a final volume of 200.0 mL, what is the new molarity?',
    options: ['0.50 M', '1.00 M', '0.25 M', '8.00 M'],
    correctAnswer: '0.50 M',
    equation: 'M₁V₁ = M₂V₂ → M₂ = (2.00 × 50.0) / 200.0 = 0.50 M',
    explanation:
      'Dilution keeps total moles of solute constant. Quadrupling the volume from 50 mL to 200 mL reduces molarity to one-fourth: 2.00 / 4 = 0.50 M.',
  },
  {
    id: 'stoich-08',
    topic: 'stoichiometryLab',
    difficulty: 'advanced',
    prompt: 'Which engineering control is mandatory when performing a reaction that generates toxic chlorine (Cl₂) or H₂S gas?',
    options: [
      'Conduct the reaction inside a certified chemical fume hood with proper sash height',
      'Work on an open bench next to a portable desk fan',
      'Wear only cotton gloves without ventilation',
      'Cover the beaker loosely with paper towel on a standard lab table',
    ],
    correctAnswer: 'Conduct the reaction inside a certified chemical fume hood with proper sash height',
    equation: 'Toxic vapors (Cl₂, H₂S, NO₂) → Fume hood exhaust',
    explanation:
      'A chemical fume hood maintains inward airflow and vents hazardous gases safely outside, preventing inhalation exposure in the laboratory.',
  },
  {
    id: 'stoich-09',
    topic: 'stoichiometryLab',
    difficulty: 'advanced',
    prompt: 'A synthesis has a theoretical yield of 25.0 g, and a student isolates 20.0 g of pure product. What is the percent yield?',
    options: ['80.0%', '125.0%', '75.0%', '20.0%'],
    correctAnswer: '80.0%',
    equation: '% yield = (20.0 g / 25.0 g) × 100% = 80.0%',
    explanation:
      'Percent yield equals (actual yield ÷ theoretical yield) × 100%, measuring how much of the stoichiometrically predicted product was recovered.',
  },
];

export function getFilteredQuestions(
  selectedTopics: readonly ChemistryTopic[],
  difficulty: DifficultyFilter
): ChemistryQuestion[] {
  const topicSet = new Set<ChemistryTopic>(selectedTopics);
  return CHEMISTRY_QUESTIONS.filter(
    (q) => topicSet.has(q.topic) && (difficulty === 'mixed' || q.difficulty === difficulty)
  );
}

export function buildQuizSession(
  pool: readonly ChemistryQuestion[],
  count: number
): ShuffledQuestion[] {
  const chosen = shuffle(pool).slice(0, Math.min(count, pool.length));
  return chosen.map((q) => {
    const shuffledOptions = shuffle(q.options);
    const correctIndex = shuffledOptions.indexOf(q.correctAnswer);
    return {
      id: q.id,
      topic: q.topic,
      difficulty: q.difficulty,
      prompt: q.prompt,
      options: shuffledOptions,
      correctIndex,
      equation: q.equation,
      explanation: q.explanation,
    };
  });
}
