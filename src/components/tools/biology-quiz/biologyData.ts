import { shuffle } from '@/utils/random';

export const BIOLOGY_MODULES = [
  'cells',
  'genetics',
  'humanBody',
  'plants',
  'ecology',
] as const;

export type BiologyModule = (typeof BIOLOGY_MODULES)[number];

export const BIOLOGY_DIFFICULTIES = ['foundational', 'advanced'] as const;
export type BiologyDifficulty = (typeof BIOLOGY_DIFFICULTIES)[number];
export type DifficultyFilter = 'mixed' | BiologyDifficulty;

export const QUIZ_LENGTHS = [5, 10, 20] as const;
export type QuizLength = (typeof QUIZ_LENGTHS)[number];

export interface BiologyQuestion {
  id: string;
  module: BiologyModule;
  difficulty: BiologyDifficulty;
  question: string;
  options: readonly [string, string, string, string];
  correctIndex: number;
  explanation: string;
  keyTerm: string;
  keyTermNote: string;
}

export interface ShuffledBiologyOption {
  originalIndex: number;
  label: string;
  isCorrect: boolean;
}

export interface QuizAnswerRecord {
  questionId: string;
  module: BiologyModule;
  difficulty: BiologyDifficulty;
  correct: boolean;
}

export interface ModuleMasteryStat {
  module: BiologyModule;
  answered: number;
  correct: number;
  percent: number | null;
}

export interface GlossaryItem {
  term: string;
  note: string;
  module: BiologyModule;
}

/**
 * 50 structured, curriculum-aligned biology questions across 5 core modules:
 * 10 per module (5 foundational + 5 advanced).
 */
export const BIOLOGY_QUESTION_BANK: readonly BiologyQuestion[] = [
  // ==================== 1. CELLS & DIVISION (10) ====================
  {
    id: 'cell-f1',
    module: 'cells',
    difficulty: 'foundational',
    question: 'Which organelle synthesizes the majority of a eukaryotic cell’s ATP through aerobic cellular respiration?',
    options: ['Mitochondrion', 'Golgi apparatus', 'Smooth endoplasmic reticulum', 'Peroxisome'],
    correctIndex: 0,
    explanation: 'Mitochondria carry out the citric acid cycle in the matrix and oxidative phosphorylation across the folded inner membrane (cristae), producing most cellular ATP.',
    keyTerm: 'Mitochondrion',
    keyTermNote: 'Double-membraned organelle that converts glucose-derived electron energy into ATP via aerobic respiration.',
  },
  {
    id: 'cell-f2',
    module: 'cells',
    difficulty: 'foundational',
    question: 'What is the primary structural distinction between prokaryotic and eukaryotic cells?',
    options: [
      'Eukaryotic cells enclose their DNA inside a membrane-bound nucleus',
      'Prokaryotic cells lack ribosomes and cannot synthesize proteins',
      'Eukaryotic cells never possess a cell wall',
      'Prokaryotic cells rely exclusively on mitochondria for energy',
    ],
    correctIndex: 0,
    explanation: 'Prokaryotes (bacteria and archaea) store circular DNA in a non-membranous nucleoid region, whereas eukaryotes house linear chromosomes inside a double-membraned nucleus and have membrane-bound organelles.',
    keyTerm: 'Eukaryotic Nucleus',
    keyTermNote: 'Membrane-enclosed compartment housing linear chromatin in eukaryotes, absent in prokaryotic cells.',
  },
  {
    id: 'cell-f3',
    module: 'cells',
    difficulty: 'foundational',
    question: 'How does the outcome of mitosis differ from the outcome of meiosis in a diploid organism?',
    options: [
      'Mitosis produces two genetically identical diploid cells; meiosis produces four genetically distinct haploid cells',
      'Mitosis produces four haploid gametes; meiosis produces two diploid somatic cells',
      'Mitosis includes crossing over between homologous chromosomes; meiosis does not',
      'Mitosis requires two rounds of cell division; meiosis requires only one',
    ],
    correctIndex: 0,
    explanation: 'Mitosis executes one nuclear division to preserve diploid chromosome number (2n → 2n) for growth and repair. Meiosis executes two divisions (Meiosis I and II) to halve chromosome number (2n → n) and generate genetic variation.',
    keyTerm: 'Mitosis vs. Meiosis',
    keyTermNote: 'Mitosis yields 2 identical 2n somatic cells; meiosis yields 4 genetically diverse 1n gametes.',
  },
  {
    id: 'cell-f4',
    module: 'cells',
    difficulty: 'foundational',
    question: 'Which cellular structure modifies, sorts, and packages proteins into vesicles for secretion or delivery to other organelles?',
    options: ['Golgi apparatus', 'Nucleolus', 'Centrosome', 'Vacuole'],
    correctIndex: 0,
    explanation: 'Proteins synthesized on the rough ER enter the cis face of the Golgi apparatus, receive chemical tags such as carbohydrate chains, and exit the trans face in transport vesicles.',
    keyTerm: 'Golgi Apparatus',
    keyTermNote: 'Stacked membrane cisternae responsible for post-translational modification, sorting, and vesicular shipping.',
  },
  {
    id: 'cell-f5',
    module: 'cells',
    difficulty: 'foundational',
    question: 'When an animal red blood cell is placed into a strongly hypertonic saline solution, what happens to the cell?',
    options: [
      'Water leaves the cell by osmosis and the cell shrivels (crenates)',
      'Water rushes into the cell until the plasma membrane bursts',
      'Solute ions diffuse out until the cell swells to twice its volume',
      'No net water movement occurs across the semipermeable membrane',
    ],
    correctIndex: 0,
    explanation: 'In a hypertonic environment, solute concentration is higher outside the cell than inside, so water moves out down its water potential gradient across the membrane, causing the red blood cell to shrink.',
    keyTerm: 'Osmosis & Tonicity',
    keyTermNote: 'Net passive diffusion of water across a semipermeable membrane from lower solute (hypotonic) to higher solute (hypertonic) concentration.',
  },
  {
    id: 'cell-a1',
    module: 'cells',
    difficulty: 'advanced',
    question: 'During which exact stage of meiosis does crossing over (chiasma exchange) occur between non-sister chromatids of homologous chromosomes?',
    options: ['Prophase I', 'Metaphase I', 'Prophase II', 'Anaphase II'],
    correctIndex: 0,
    explanation: 'In Prophase I, homologous chromosomes pair tightly in synapsis to form tetrads (bivalents), enabling homologous recombination that exchanges DNA segments between non-sister chromatids.',
    keyTerm: 'Crossing Over (Prophase I)',
    keyTermNote: 'Reciprocal exchange of DNA between homologous non-sister chromatids during Prophase I, creating recombinant chromosomes.',
  },
  {
    id: 'cell-a2',
    module: 'cells',
    difficulty: 'advanced',
    question: 'In each ATP-driven cycle of the plasma membrane sodium–potassium pump (Na⁺/K⁺-ATPase), what ions are transported across the membrane?',
    options: [
      '3 Na⁺ pumped out of the cell and 2 K⁺ pumped into the cell',
      '2 Na⁺ pumped out of the cell and 3 K⁺ pumped into the cell',
      '3 Na⁺ pumped into the cell and 2 K⁺ pumped out of the cell',
      '3 K⁺ and 2 Na⁺ co-transported passively down their gradients',
    ],
    correctIndex: 0,
    explanation: 'The electrogenic Na⁺/K⁺ pump hydrolyzes one ATP molecule to export 3 Na⁺ ions and import 2 K⁺ ions against their concentration gradients, maintaining a negative resting membrane potential.',
    keyTerm: 'Na⁺/K⁺-ATPase Pump',
    keyTermNote: 'Primary active transporter exporting 3 Na⁺ and importing 2 K⁺ per ATP to sustain resting membrane potential.',
  },
  {
    id: 'cell-a3',
    module: 'cells',
    difficulty: 'advanced',
    question: 'During which phase of the eukaryotic cell cycle is nuclear DNA replicated so that each chromosome consists of two sister chromatids?',
    options: ['S phase of interphase', 'G1 phase of interphase', 'G2 phase of interphase', 'Metaphase of mitosis'],
    correctIndex: 0,
    explanation: 'The Synthesis (S) phase of interphase duplicates the entire nuclear genome once per cycle. G1 prepares enzymes and growth, while G2 verifies replication accuracy before entering M phase.',
    keyTerm: 'Interphase S Phase',
    keyTermNote: 'Cell cycle stage during which semiconservative DNA replication doubles each chromosome into sister chromatids.',
  },
  {
    id: 'cell-a4',
    module: 'cells',
    difficulty: 'advanced',
    question: 'Which observation provides the strongest evidence supporting the endosymbiotic theory for the origin of mitochondria and chloroplasts?',
    options: [
      'Both organelles contain their own circular DNA and 70S prokaryote-like ribosomes',
      'Both organelles are surrounded by a single phospholipid monolayer',
      'Both organelles are synthesized from scratch inside the nuclear envelope',
      'Both organelles divide exclusively by mitotic spindle fibers',
    ],
    correctIndex: 0,
    explanation: 'Mitochondria and chloroplasts have double membranes, replicate via binary fission, and carry circular genomes with 70S ribosomes closely matching free-living alpha-proteobacteria and cyanobacteria.',
    keyTerm: 'Endosymbiotic Theory',
    keyTermNote: 'Evolutionary model showing mitochondria and chloroplasts arose from ancient engulfed prokaryotes with circular DNA and 70S ribosomes.',
  },
  {
    id: 'cell-a5',
    module: 'cells',
    difficulty: 'advanced',
    question: 'How does the primary function of the smooth endoplasmic reticulum differ from the rough endoplasmic reticulum?',
    options: [
      'Smooth ER synthesizes lipids, detoxifies drugs, and stores Ca²⁺; rough ER synthesizes membrane and secreted proteins',
      'Smooth ER carries bound ribosomes for translation; rough ER stores photosynthetic pigments',
      'Smooth ER transcribes mRNA from chromatin; rough ER degrades worn-out organelles',
      'Smooth ER generates ATP by glycolysis; rough ER forms the nuclear lamina',
    ],
    correctIndex: 0,
    explanation: 'Rough ER is studded with ribosomes translating polypeptides destined for membranes or export, while smooth ER lacks ribosomes and specializes in phospholipid/steroid synthesis, detoxification, and calcium sequestration.',
    keyTerm: 'Rough ER vs. Smooth ER',
    keyTermNote: 'Rough ER translates secretory/membrane proteins on bound ribosomes; smooth ER handles lipid synthesis, detox, and Ca²⁺ storage.',
  },

  // ==================== 2. DNA & GENETICS (10) ====================
  {
    id: 'gen-f1',
    module: 'genetics',
    difficulty: 'foundational',
    question: 'Which combination correctly contrasts the chemical composition of DNA and RNA?',
    options: [
      'DNA uses deoxyribose sugar and thymine; RNA uses ribose sugar and uracil',
      'DNA uses ribose sugar and uracil; RNA uses deoxyribose sugar and thymine',
      'DNA is always single-stranded; RNA always forms a permanent double helix',
      'DNA contains phosphate groups; RNA replaces phosphate with sulfur atoms',
    ],
    correctIndex: 0,
    explanation: 'DNA nucleotides contain deoxyribose (lacking a 2′-OH group, improving stability) and the base thymine (T), whereas RNA contains ribose and replaces thymine with uracil (U).',
    keyTerm: 'DNA vs. RNA Structure',
    keyTermNote: 'DNA features deoxyribose + A/T/C/G in a stable double helix; RNA features ribose + A/U/C/G, usually single-stranded.',
  },
  {
    id: 'gen-f2',
    module: 'genetics',
    difficulty: 'foundational',
    question: 'According to Chargaff’s base-pairing rules, if a double-stranded DNA sample is 22% guanine (G), what percentage of its bases are adenine (A)?',
    options: ['28%', '22%', '44%', '56%'],
    correctIndex: 0,
    explanation: 'In double-stranded DNA, G pairs with C (22% + 22% = 44%). The remaining 56% is split equally between A and T, giving 28% adenine and 28% thymine.',
    keyTerm: 'Chargaff’s Base-Pairing Rules',
    keyTermNote: 'In duplex DNA, purine-pyrimidine pairing enforces %A = %T and %G = %C, with total bases summing to 100%.',
  },
  {
    id: 'gen-f3',
    module: 'genetics',
    difficulty: 'foundational',
    question: 'What is the fundamental difference between transcription and translation in gene expression?',
    options: [
      'Transcription copies a DNA gene into mRNA; translation decodes mRNA codons into an amino acid polypeptide',
      'Transcription builds a polypeptide at the ribosome; translation copies mRNA back into DNA',
      'Transcription occurs only during mitosis; translation occurs only inside the nucleus',
      'Transcription pairs tRNA anticodons directly to DNA; translation duplicates chromosomes',
    ],
    correctIndex: 0,
    explanation: 'Following the central dogma, RNA polymerase transcribes a DNA template into mRNA, and ribosomes then translate sequential three-base mRNA codons into a polypeptide chain using tRNA.',
    keyTerm: 'Transcription vs. Translation',
    keyTermNote: 'Transcription synthesizes RNA from a DNA template; translation assembles a protein from mRNA codons at a ribosome.',
  },
  {
    id: 'gen-f4',
    module: 'genetics',
    difficulty: 'foundational',
    question: 'In a classic Mendelian monohybrid cross between two heterozygous pea plants (Tt × Tt) with complete dominance, what is the expected phenotypic ratio?',
    options: ['3 dominant : 1 recessive', '1 dominant : 1 recessive', '1 dominant : 2 intermediate : 1 recessive', '4 dominant : 0 recessive'],
    correctIndex: 0,
    explanation: 'A Tt × Tt Punnett square yields genotypes 1 TT : 2 Tt : 1 tt. Under complete dominance, both TT and Tt express the dominant tall phenotype, creating a 3:1 phenotypic ratio.',
    keyTerm: 'Mendelian Monohybrid Cross',
    keyTermNote: 'Crossing two heterozygotes (Tt × Tt) produces a 1:2:1 genotypic ratio and a 3:1 dominant-to-recessive phenotypic ratio.',
  },
  {
    id: 'gen-f5',
    module: 'genetics',
    difficulty: 'foundational',
    question: 'Human AB blood type arises when an individual inherits one Iᴬ allele and one Iᴮ allele and expresses both surface antigens equally. What inheritance pattern is this?',
    options: ['Codominance', 'Complete dominance', 'Incomplete dominance', 'Recessive epistasis'],
    correctIndex: 0,
    explanation: 'In codominance, both alleles in a heterozygote are fully and independently expressed in the phenotype—here producing both A and B glycoproteins on red blood cells rather than a blended intermediate.',
    keyTerm: 'Codominance',
    keyTermNote: 'Inheritance pattern where both alleles in a heterozygote are simultaneously and fully expressed (e.g., human AB blood type).',
  },
  {
    id: 'gen-a1',
    module: 'genetics',
    difficulty: 'advanced',
    question: 'Why is the lagging strand synthesized discontinuously as Okazaki fragments during DNA replication?',
    options: [
      'DNA polymerase can only add nucleotides to a free 3′-OH end, elongating strictly in the 5′ → 3′ direction',
      'Helicase unwinds only one template strand at a time',
      'RNA primase cannot bind to antiparallel template DNA',
      'DNA ligase blocks continuous polymerization on the lagging strand',
    ],
    correctIndex: 0,
    explanation: 'Because the two DNA strands are antiparallel and DNA polymerase synthesizes exclusively 5′ → 3′, the strand oriented away from the moving replication fork must be built in short back-stitched Okazaki fragments.',
    keyTerm: 'Okazaki Fragments (5′ → 3′)',
    keyTermNote: 'Short DNA segments synthesized discontinuously on the lagging strand because DNA polymerase only extends in the 5′ → 3′ direction.',
  },
  {
    id: 'gen-a2',
    module: 'genetics',
    difficulty: 'advanced',
    question: 'Why does a single-nucleotide insertion near the start of a coding sequence usually disrupt protein function far more severely than a single-base substitution?',
    options: [
      'It causes a frameshift that alters every downstream codon reading frame and often introduces a premature stop codon',
      'It prevents RNA polymerase from ever binding to the promoter',
      'It changes only one amino acid while preserving the remaining reading frame',
      'It permanently fuses the mRNA transcript to the nuclear membrane',
    ],
    correctIndex: 0,
    explanation: 'Ribosomes read mRNA in consecutive triplets (codons). Inserting or deleting a number of bases not divisible by three shifts the entire downstream reading frame, scrambling almost all subsequent amino acids.',
    keyTerm: 'Frameshift vs. Point Mutation',
    keyTermNote: 'Indels not in multiples of 3 shift the entire triplet reading frame, whereas substitutions affect at most a single codon.',
  },
  {
    id: 'gen-a3',
    module: 'genetics',
    difficulty: 'advanced',
    question: 'How does histone acetylation generally influence transcription of nearby eukaryotic genes?',
    options: [
      'It neutralizes positive charges on histone tails, loosening chromatin into accessible euchromatin and increasing transcription',
      'It tightens DNA wrapping into dense heterochromatin and permanently silences the gene',
      'It deletes introns directly from the nuclear DNA sequence',
      'It blocks RNA polymerase II from recognizing the TATA box',
    ],
    correctIndex: 0,
    explanation: 'Adding acetyl groups to lysine residues on histone tails reduces electrostatic attraction to negatively charged DNA backbones, opening chromatin structure so transcription factors and RNA polymerase can bind.',
    keyTerm: 'Epigenetic Histone Acetylation',
    keyTermNote: 'Reversible chromatin modification that loosens DNA-histone packing (euchromatin) to promote active gene transcription.',
  },
  {
    id: 'gen-a4',
    module: 'genetics',
    difficulty: 'advanced',
    question: 'Why are X-linked recessive traits such as red–green color blindness expressed much more frequently in biological males (XY) than in females (XX)?',
    options: [
      'Males are hemizygous for the X chromosome, so a single recessive allele on their sole X chromosome is expressed',
      'The Y chromosome carries dominant alleles that trigger recessive disorders',
      'Females automatically delete any mutated X chromosome during embryonic development',
      'X-linked genes are transmitted exclusively from fathers to sons',
    ],
    correctIndex: 0,
    explanation: 'Because XY individuals have only one X chromosome, they lack a second X-linked allele that could mask a recessive mutation. XX females must inherit two copies of the recessive allele to express the trait.',
    keyTerm: 'X-Linked Recessive Inheritance',
    keyTermNote: 'Trait on the X chromosome expressed by hemizygous XY males with one copy, while XX females usually require two copies.',
  },
  {
    id: 'gen-a5',
    module: 'genetics',
    difficulty: 'advanced',
    question: 'During eukaryotic pre-mRNA processing inside the nucleus, which sequences are removed by the spliceosome and which are joined to form mature mRNA?',
    options: [
      'Introns are excised and exons are spliced together',
      'Exons are excised and introns are translated into protein',
      'Promoters are joined directly to the poly-A tail while codons are removed',
      'Start and stop codons are removed before nuclear export',
    ],
    correctIndex: 0,
    explanation: 'The spliceosome removes non-coding intervening sequences (introns) and ligates expressed sequences (exons). Alternative splicing can join different exon combinations to produce multiple protein isoforms from one gene.',
    keyTerm: 'Introns vs. Exons (RNA Splicing)',
    keyTermNote: 'Spliceosomes excise non-coding introns and join coding exons to generate mature eukaryotic mRNA.',
  },

  // ==================== 3. HUMAN BODY SYSTEMS (10) ====================
  {
    id: 'hum-f1',
    module: 'humanBody',
    difficulty: 'foundational',
    question: 'Which chamber of the human heart has the thickest muscular wall because it pumps oxygenated blood through the aorta to the entire body?',
    options: ['Left ventricle', 'Right atrium', 'Left atrium', 'Right ventricle'],
    correctIndex: 0,
    explanation: 'The left ventricle drives high-pressure systemic circulation from head to toe, requiring a substantially thicker myocardium than the right ventricle, which pumps blood only a short distance to the lungs.',
    keyTerm: 'Systemic vs. Pulmonary Circuit',
    keyTermNote: 'Right ventricle pumps deoxygenated blood to the lungs; the thick-walled left ventricle pumps oxygenated blood body-wide.',
  },
  {
    id: 'hum-f2',
    module: 'humanBody',
    difficulty: 'foundational',
    question: 'In the human respiratory system, where does the actual diffusion of oxygen into the blood and carbon dioxide into the air take place?',
    options: ['Across the thin walls of the alveoli and pulmonary capillaries', 'Inside the cartilaginous rings of the trachea', 'Along the muscular lining of the pharynx', 'Within the nasal sinuses before air reaches the bronchi'],
    correctIndex: 0,
    explanation: 'Millions of microscopic alveoli provide an immense moist surface area bordered by a single-cell-thick capillary endothelium, allowing rapid passive gas diffusion down partial pressure gradients.',
    keyTerm: 'Alveolar Gas Exchange',
    keyTermNote: 'Passive diffusion of O₂ into blood and CO₂ into lung air across thin-walled alveoli and surrounding capillaries.',
  },
  {
    id: 'hum-f3',
    module: 'humanBody',
    difficulty: 'foundational',
    question: 'Which organ is the primary site of enzymatic chemical digestion and nutrient absorption into the bloodstream via villi and microvilli?',
    options: ['Small intestine', 'Esophagus', 'Large intestine', 'Gallbladder'],
    correctIndex: 0,
    explanation: 'Pancreatic enzymes and bile enter the duodenum of the small intestine to complete breakdown, while finger-like villi and microvilli dramatically expand surface area to absorb monosaccharides, amino acids, and lipids.',
    keyTerm: 'Intestinal Villi',
    keyTermNote: 'Microscopic folded projections in the small intestine that multiply absorptive surface area for digested nutrients.',
  },
  {
    id: 'hum-f4',
    module: 'humanBody',
    difficulty: 'foundational',
    question: 'How do the pancreatic hormones insulin and glucagon maintain blood glucose homeostasis via negative feedback?',
    options: [
      'Insulin lowers high blood glucose by promoting cellular uptake and glycogen storage; glucagon raises low blood glucose by triggering glycogen breakdown',
      'Insulin raises blood glucose during fasting; glucagon lowers blood glucose after a meal',
      'Both hormones lower blood glucose by stimulating kidney excretion',
      'Insulin digests starch in the stomach while glucagon absorbs glucose in the colon',
    ],
    correctIndex: 0,
    explanation: 'Beta cells release insulin after meals so liver and muscle cells absorb glucose and store glycogen. Alpha cells release glucagon between meals to mobilize hepatic glycogen back into blood glucose.',
    keyTerm: 'Insulin–Glucagon Feedback',
    keyTermNote: 'Antagonistic pancreatic hormones that keep blood glucose steady via negative feedback (insulin lowers; glucagon raises).',
  },
  {
    id: 'hum-f5',
    module: 'humanBody',
    difficulty: 'foundational',
    question: 'What is the functional filtration unit of the human kidney responsible for filtering blood plasma and forming urine?',
    options: ['Nephron', 'Neuron', 'Sarcomere', 'Osteon'],
    correctIndex: 0,
    explanation: 'Each kidney contains roughly one million nephrons consisting of a glomerulus, Bowman’s capsule, and renal tubules that perform filtration, selective reabsorption of water and nutrients, and waste secretion.',
    keyTerm: 'Nephron',
    keyTermNote: 'Microscopic structural unit of the kidney executing glomerular filtration, tubular reabsorption, and urine formation.',
  },
  {
    id: 'hum-a1',
    module: 'humanBody',
    difficulty: 'advanced',
    question: 'How does the myelin sheath wrapped around vertebrate axons accelerate action potential propagation?',
    options: [
      'It insulates axon segments so depolarization jumps rapidly between nodes of Ranvier via saltatory conduction',
      'It continuously pumps neurotransmitters out along the entire axon length',
      'It widens the synaptic cleft to prevent ion leakage',
      'It eliminates the refractory period so impulses travel in both directions simultaneously',
    ],
    correctIndex: 0,
    explanation: 'Myelin produced by Schwann cells (PNS) or oligodendrocytes (CNS) prevents ionic current loss across internodes, restricting voltage-gated Na⁺ channel regeneration to the gaps (nodes of Ranvier).',
    keyTerm: 'Saltatory Conduction',
    keyTermNote: 'Rapid jumping of action potentials from node of Ranvier to node along myelinated axons.',
  },
  {
    id: 'hum-a2',
    module: 'humanBody',
    difficulty: 'advanced',
    question: 'In the adaptive immune system, how do B lymphocytes and cytotoxic T lymphocytes differ in their primary defense mechanisms?',
    options: [
      'B cells differentiate into plasma cells that secrete antibodies for humoral immunity; cytotoxic T cells directly induce apoptosis in infected host cells',
      'B cells phagocytose bacteria directly in the skin; T cells synthesize red blood cells',
      'B cells function only in innate immunity; T cells produce all circulating antibodies',
      'B cells destroy virus-infected cells with perforin; T cells neutralize free extracellular toxins with immunoglobulins',
    ],
    correctIndex: 0,
    explanation: 'Humoral immunity relies on B-cell-derived antibodies neutralizing extracellular pathogens, whereas cell-mediated immunity relies on CD8⁺ cytotoxic T cells recognizing MHC-I viral peptides on infected cells.',
    keyTerm: 'Humoral vs. Cell-Mediated Immunity',
    keyTermNote: 'B cells drive antibody-based humoral defense; cytotoxic T cells destroy infected host cells directly.',
  },
  {
    id: 'hum-a3',
    module: 'humanBody',
    difficulty: 'advanced',
    question: 'During skeletal muscle contraction under the sliding filament model, what role does calcium (Ca²⁺) released from the sarcoplasmic reticulum play?',
    options: [
      'Ca²⁺ binds to troponin, shifting tropomyosin to expose myosin-binding sites on actin filaments',
      'Ca²⁺ physically shortens the length of individual actin and myosin proteins',
      'Ca²⁺ hydrolyzes ATP directly inside the neuromuscular junction',
      'Ca²⁺ permanently locks myosin heads onto the Z-disc',
    ],
    correctIndex: 0,
    explanation: 'Binding of Ca²⁺ to troponin alters the troponin–tropomyosin complex, uncovering active binding sites on actin so energized myosin heads can form cross-bridges and slide actin inward.',
    keyTerm: 'Sliding Filament Model',
    keyTermNote: 'Muscle contraction driven by Ca²⁺-triggered troponin shift and ATP-powered myosin cross-bridges sliding past actin.',
  },
  {
    id: 'hum-a4',
    module: 'humanBody',
    difficulty: 'advanced',
    question: 'When blood osmolarity rises due to dehydration, how does antidiuretic hormone (ADH / vasopressin) act on the kidney nephron?',
    options: [
      'It increases aquaporin water channels in the collecting duct, promoting water reabsorption and more concentrated urine',
      'It blocks all glomerular filtration so zero urine is formed',
      'It flushes sodium and water out of the collecting duct to produce dilute urine',
      'It converts urea directly into glucose in the proximal tubule',
    ],
    correctIndex: 0,
    explanation: 'Released by the posterior pituitary in response to hypothalamic osmoreceptors, ADH signals collecting duct cells to insert aquaporin-2 channels, conserving body water and lowering plasma osmolarity.',
    keyTerm: 'ADH & Osmoregulation',
    keyTermNote: 'Posterior pituitary hormone that inserts aquaporins in kidney collecting ducts to conserve water during dehydration.',
  },
  {
    id: 'hum-a5',
    module: 'humanBody',
    difficulty: 'advanced',
    question: 'Which physiological response is mediated by the sympathetic division of the autonomic nervous system rather than the parasympathetic division?',
    options: [
      'Dilation of bronchioles, increased heart rate, and inhibition of digestive peristalsis',
      'Constriction of pupils and stimulation of salivary and digestive secretions',
      'Slowing of resting heart rate via the vagus nerve after a meal',
      'Enhanced nutrient storage and gallbladder contraction during rest',
    ],
    correctIndex: 0,
    explanation: 'The sympathetic nervous system mobilizes the "fight-or-flight" state via norepinephrine and epinephrine—boosting cardiac output and airway airflow while diverting blood away from digestion.',
    keyTerm: 'Sympathetic vs. Parasympathetic',
    keyTermNote: 'Autonomic branches balancing fight-or-flight mobilization (sympathetic) against rest-and-digest recovery (parasympathetic).',
  },

  // ==================== 4. PLANT BIOLOGY & PHOTOSYNTHESIS (10) ====================
  {
    id: 'plt-f1',
    module: 'plants',
    difficulty: 'foundational',
    question: 'Which overall balanced equation summarizes oxygenic photosynthesis in green plants?',
    options: [
      '6 CO₂ + 6 H₂O + light energy → C₆H₁₂O₆ + 6 O₂',
      'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ATP',
      '6 CO₂ + 6 O₂ + light energy → C₆H₁₂O₆ + 6 H₂O',
      'C₆H₁₂O₆ + 6 H₂O → 6 CO₂ + 6 O₂ + light energy',
    ],
    correctIndex: 0,
    explanation: 'Photosynthesis captures solar energy to reduce carbon dioxide and oxidize water into carbohydrate (glucose) and oxygen gas. Cellular respiration runs the reverse catabolic pathway to release ATP.',
    keyTerm: 'Photosynthesis vs. Respiration',
    keyTermNote: 'Photosynthesis stores light energy in glucose (CO₂ + H₂O → C₆H₁₂O₆ + O₂); respiration breaks glucose down for ATP.',
  },
  {
    id: 'plt-f2',
    module: 'plants',
    difficulty: 'foundational',
    question: 'What is the main functional difference between vascular xylem tissue and phloem tissue in plants?',
    options: [
      'Xylem transports water and dissolved minerals upward from roots; phloem transports organic sugars bidirectionally from sources to sinks',
      'Xylem transports sucrose downward to roots; phloem conducts only rainwater upward',
      'Xylem is composed of living sieve-tube elements; phloem is made of hollow dead tracheids',
      'Xylem performs photosynthesis in leaf veins; phloem anchors the plant in soil',
    ],
    correctIndex: 0,
    explanation: 'Lignified dead xylem vessels pull water upward via transpiration cohesion-tension, while living phloem sieve-tube elements translocate sugars under pressure flow from leaves (sources) to growing tissues or roots (sinks).',
    keyTerm: 'Xylem vs. Phloem',
    keyTermNote: 'Xylem moves water/minerals upward; phloem translocates sugars from photosynthetic sources to metabolic sinks.',
  },
  {
    id: 'plt-f3',
    module: 'plants',
    difficulty: 'foundational',
    question: 'How do guard cells regulate gas exchange and water loss through leaf stomata?',
    options: [
      'When guard cells take in water and become turgid, the stomatal pore opens; when they lose water and become flaccid, the pore closes',
      'Guard cells dissolve the leaf cuticle every morning and rebuild it at night',
      'Stomata open wider whenever the plant experiences severe drought stress',
      'Guard cells actively pump oxygen into the leaf to replace carbon dioxide',
    ],
    correctIndex: 0,
    explanation: 'Potassium ion (K⁺) uptake draws water osmotically into guard cells, bowing their thickened inner walls apart to open the stoma for CO₂ entry; water loss collapses them to curb transpiration.',
    keyTerm: 'Stomata & Guard Cells',
    keyTermNote: 'Paired epidermal cells that open or close leaf pores via turgor pressure changes to balance CO₂ uptake against water loss.',
  },
  {
    id: 'plt-f4',
    module: 'plants',
    difficulty: 'foundational',
    question: 'Why do most plant leaves appear green to the human eye?',
    options: [
      'Chlorophyll a and b strongly absorb blue-violet and red wavelengths while reflecting and transmitting green light',
      'Chlorophyll absorbs exclusively green photons to power the Calvin cycle',
      'Plant cell walls emit green fluorescence during dark respiration',
      'Carotenoids reflect only green wavelengths throughout the growing season',
    ],
    correctIndex: 0,
    explanation: 'Chlorophyll pigments have absorption peaks in the blue (~430–450 nm) and red (~640–680 nm) spectra; unabsorbed green wavelengths (~500–570 nm) bounce back to our eyes.',
    keyTerm: 'Chlorophyll Absorption Spectrum',
    keyTermNote: 'Chlorophyll absorbs red and blue light most efficiently for photosynthesis and reflects green wavelengths.',
  },
  {
    id: 'plt-f5',
    module: 'plants',
    difficulty: 'foundational',
    question: 'Do green plants perform cellular respiration, and if so, when does it occur?',
    options: [
      'Yes—plants carry out cellular respiration continuously, both day and night, to supply ATP for living cells',
      'No—plants obtain all cellular ATP solely from chloroplasts and lack mitochondria',
      'Yes—but only in complete darkness when photosynthesis stops',
      'Yes—only inside root cells that never receive sunlight',
    ],
    correctIndex: 0,
    explanation: 'Plant cells contain mitochondria and respire 24 hours a day. During bright daylight, photosynthetic O₂ output exceeds respiratory O₂ consumption, masking ongoing respiration.',
    keyTerm: 'Plant Cellular Respiration',
    keyTermNote: 'Continuous mitochondrial ATP production occurring day and night in all living plant tissues alongside daytime photosynthesis.',
  },
  {
    id: 'plt-a1',
    module: 'plants',
    difficulty: 'advanced',
    question: 'Where inside the chloroplast do the light-dependent reactions and the Calvin cycle take place, respectively?',
    options: [
      'Light-dependent reactions occur in the thylakoid membranes; the Calvin cycle occurs in the stroma',
      'Light-dependent reactions occur in the stroma; the Calvin cycle occurs in the outer envelope',
      'Both stages occur exclusively inside the thylakoid lumen',
      'Light-dependent reactions occur in the cytosol; the Calvin cycle occurs inside mitochondria',
    ],
    correctIndex: 0,
    explanation: 'Photosystems II and I embedded in thylakoid membranes generate ATP, NADPH, and O₂ (from splitting H₂O), which then fuel carbon fixation by the Calvin cycle enzymes dissolved in the surrounding stroma.',
    keyTerm: 'Thylakoid vs. Stroma',
    keyTermNote: 'Thylakoid membranes host light-dependent ATP/NADPH/O₂ generation; the fluid stroma hosts Calvin cycle carbon fixation.',
  },
  {
    id: 'plt-a2',
    module: 'plants',
    difficulty: 'advanced',
    question: 'In oxygenic photosynthesis, what is the direct molecular source of the O₂ gas released into the atmosphere?',
    options: [
      'Photolysis (splitting) of water (H₂O) molecules at Photosystem II',
      'Cleavage of oxygen atoms directly from carbon dioxide (CO₂) during the Calvin cycle',
      'Breakdown of glucose inside leaf mitochondria',
      'Oxidation of atmospheric nitrogen inside guard cells',
    ],
    correctIndex: 0,
    explanation: 'Isotope-tracing experiments using ¹⁸O-labeled water proved that Photosystem II strips electrons from H₂O to replace excited chlorophyll electrons, releasing molecular O₂ as a byproduct.',
    keyTerm: 'Photolysis of Water',
    keyTermNote: 'Light-driven splitting of H₂O at Photosystem II supplying electrons, protons, and all O₂ released by photosynthesis.',
  },
  {
    id: 'plt-a3',
    module: 'plants',
    difficulty: 'advanced',
    question: 'How do CAM plants (such as cacti and pineapples) minimize water loss in arid environments while still fixing carbon?',
    options: [
      'They open stomata at night to fix CO₂ into organic acids, then close stomata by day and release that CO₂ to the Calvin cycle',
      'They separate carbon fixation spatially into mesophyll and bundle-sheath cells while keeping stomata wide open at noon',
      'They eliminate RuBisCO entirely and absorb glucose directly from desert soil',
      'They perform the light-dependent reactions only at night using moonlight',
    ],
    correctIndex: 0,
    explanation: 'Crassulacean Acid Metabolism (CAM) separates initial CO₂ uptake (nighttime) and the Calvin cycle (daytime) in time, whereas C4 plants (like corn) separate them spatially between mesophyll and bundle-sheath cells.',
    keyTerm: 'C3, C4 & CAM Photosynthesis',
    keyTermNote: 'C4 plants spatially separate CO₂ fixation; CAM plants open stomata at night to store CO₂ as malate and curb water loss.',
  },
  {
    id: 'plt-a4',
    module: 'plants',
    difficulty: 'advanced',
    question: 'According to the cohesion–tension theory, what primary physical mechanism pulls a continuous column of water to the top of tall trees?',
    options: [
      'Evaporative transpiration at leaf stomata creates negative water potential tension transmitted downward by hydrogen-bonded water cohesion',
      'Active ATP-driven muscular pumps inside trunk xylem push water upward',
      'Phloem sugar loading pushes water up through dead bark fibers',
      'Root pressure alone forces water past 100 meters against gravity',
    ],
    correctIndex: 0,
    explanation: 'As water evaporates from mesophyll cell walls through open stomata, surface tension pulls on cohesive hydrogen-bonded water molecules anchored by adhesion to narrow xylem walls, drawing water up passively.',
    keyTerm: 'Transpiration–Cohesion–Tension',
    keyTermNote: 'Passive upward water pull in xylem powered by leaf evaporation (tension) and hydrogen bonding among water molecules (cohesion).',
  },
  {
    id: 'plt-a5',
    module: 'plants',
    difficulty: 'advanced',
    question: 'How does the plant hormone auxin (IAA) cause a growing shoot tip to bend toward a unidirectional light source (positive phototropism)?',
    options: [
      'Auxin redistributes to the shaded side of the shoot, stimulating greater cell elongation there so the stem curves toward light',
      'Auxin concentrates on the illuminated side and accelerates cell division only in the light',
      'Auxin destroys chloroplasts on the sunny side so the stem collapses toward the sun',
      'Auxin blocks water transport to the shaded side, shrinking shaded cells',
    ],
    correctIndex: 0,
    explanation: 'Blue-light phototropins redirect auxin laterally toward the shaded side of the coleoptile or stem; auxin activates proton pumps (acid growth hypothesis), loosening cell walls so shaded cells elongate faster.',
    keyTerm: 'Auxin & Phototropism',
    keyTermNote: 'Lateral auxin migration to the shaded stem side stimulates asymmetric cell elongation, bending shoots toward light.',
  },

  // ==================== 5. ECOLOGY & FOOD WEBS (10) ====================
  {
    id: 'eco-f1',
    module: 'ecology',
    difficulty: 'foundational',
    question: 'Why does only roughly 10% of the chemical energy stored at one trophic level typically transfer to the next higher trophic level?',
    options: [
      'Most energy is lost as metabolic heat during cellular respiration, or remains unconsumed and passes to decomposers',
      'Higher-level consumers destroy energy because conservation of energy does not apply in ecosystems',
      'Predators convert 90% of their food directly back into sunlight',
      'Decomposers consume 90% of solar radiation before plants can absorb it',
    ],
    correctIndex: 0,
    explanation: 'Each trophic transfer obeys the second law of thermodynamics: organisms expend most assimilated energy on respiration and movement (dissipated as heat), leaving roughly 10% incorporated into new biomass.',
    keyTerm: '10% Trophic Energy Rule',
    keyTermNote: 'Ecological rule that only about 10% of biomass energy transfers between trophic levels, with most lost as respiratory heat.',
  },
  {
    id: 'eco-f2',
    module: 'ecology',
    difficulty: 'foundational',
    question: 'What defines a keystone species within an ecological community?',
    options: [
      'A species that exerts a disproportionately large influence on community structure and biodiversity relative to its abundance',
      'The single most abundant primary producer in a biome',
      'Any invasive species that eliminates native competitors',
      'A species that occupies only the lowest trophic level of a food web',
    ],
    correctIndex: 0,
    explanation: 'Removing a keystone species—such as sea otters preying on kelp-grazing sea urchins—can trigger a trophic cascade that collapses habitat structure and drastically reduces overall species diversity.',
    keyTerm: 'Keystone Species',
    keyTermNote: 'Organism whose ecological role sustains community structure far beyond what its population size alone predicts.',
  },
  {
    id: 'eco-f3',
    module: 'ecology',
    difficulty: 'foundational',
    question: 'Legume roots host Rhizobium bacteria that convert atmospheric N₂ gas into ammonia usable by the plant, while the plant supplies sugars to the bacteria. What type of symbiosis is this?',
    options: ['Mutualism', 'Commensalism', 'Parasitism', 'Amensalism'],
    correctIndex: 0,
    explanation: 'Both partners gain measurable fitness benefits: the plant acquires bioavailable nitrogen for amino acids and nucleic acids, and the bacteria receive organic carbon and a protected root-nodule habitat.',
    keyTerm: 'Mutualism vs. Commensalism',
    keyTermNote: 'Mutualism benefits both species (+/+), commensalism benefits one without affecting the other (+/0), parasitism harms the host (+/-).',
  },
  {
    id: 'eco-f4',
    module: 'ecology',
    difficulty: 'foundational',
    question: 'What crucial ecosystem service do decomposers such as saprotrophic fungi and soil bacteria perform in nutrient cycles?',
    options: [
      'They break down dead organic matter and recycle inorganic nutrients like nitrogen and phosphorus back to primary producers',
      'They capture solar photons to fix atmospheric CO₂ into glucose',
      'They serve as apex predators regulating herbivore populations',
      'They prevent carbon from returning to the atmosphere permanently',
    ],
    correctIndex: 0,
    explanation: 'While energy flows one-way through ecosystems, matter must cycle. Decomposers mineralize organic detritus into inorganic ions (NH₄⁺, PO₄³⁻) and CO₂ that producers reuse.',
    keyTerm: 'Decomposers & Nutrient Cycling',
    keyTermNote: 'Fungi and bacteria that mineralize dead biomass, returning essential inorganic nutrients to the abiotic pool for producers.',
  },
  {
    id: 'eco-f5',
    module: 'ecology',
    difficulty: 'foundational',
    question: 'How does primary ecological succession differ from secondary ecological succession?',
    options: [
      'Primary succession begins on bare rock without soil; secondary succession occurs after a disturbance where intact soil and seed banks remain',
      'Primary succession happens only in oceans; secondary succession happens only in deserts',
      'Primary succession reaches a climax community faster than secondary succession',
      'Secondary succession requires volcanic lava to destroy all soil microbes first',
    ],
    correctIndex: 0,
    explanation: 'Primary succession (e.g., retreating glaciers or cooled lava) must first build soil via pioneer lichens and mosses, whereas secondary succession (e.g., after wildfire or farming) recovers far faster on existing soil.',
    keyTerm: 'Primary vs. Secondary Succession',
    keyTermNote: 'Primary succession starts on lifeless bare substrate with no soil; secondary succession rebuilds over intact soil after disturbance.',
  },
  {
    id: 'eco-a1',
    module: 'ecology',
    difficulty: 'advanced',
    question: 'In a logistic population growth model (S-shaped curve), what happens to the per-capita growth rate as population size (N) approaches carrying capacity (K)?',
    options: [
      'Density-dependent limiting factors slow per-capita growth toward zero, stabilizing N around K',
      'Per-capita growth accelerates exponentially without limit',
      'Carrying capacity automatically doubles to accommodate the population',
      'Birth rates become completely independent of resource availability',
    ],
    correctIndex: 0,
    explanation: 'In dN/dt = rN(1 − N/K), as N approaches K the term (1 − N/K) approaches 0 due to resource competition, waste buildup, or disease, flattening population growth around equilibrium K.',
    keyTerm: 'Carrying Capacity (K) & Logistic Growth',
    keyTermNote: 'Maximum sustainable population size K supported by an environment, producing an S-shaped growth curve as density limits rise.',
  },
  {
    id: 'eco-a2',
    module: 'ecology',
    difficulty: 'advanced',
    question: 'How does biomagnification differ from bioaccumulation in aquatic food webs contaminated with persistent fat-soluble toxins like methylmercury or DDT?',
    options: [
      'Bioaccumulation is toxin buildup within one individual over time; biomagnification is increasing toxin concentration at successively higher trophic levels',
      'Bioaccumulation occurs only in apex predators; biomagnification occurs only in phytoplankton',
      'Biomagnification dilutes toxins at higher trophic levels; bioaccumulation destroys them',
      'Both terms describe identical processes restricted solely to water-soluble vitamins',
    ],
    correctIndex: 0,
    explanation: 'Because lipophilic pollutants are excreted slowly, each organism accumulates them over its lifetime (bioaccumulation), and predators eating many contaminated prey concentrate them exponentially up the food chain (biomagnification).',
    keyTerm: 'Biomagnification vs. Bioaccumulation',
    keyTermNote: 'Bioaccumulation increases toxin concentration within one organism; biomagnification amplifies concentrations up trophic levels.',
  },
  {
    id: 'eco-a3',
    module: 'ecology',
    difficulty: 'advanced',
    question: 'According to Gause’s competitive exclusion principle, what is the predicted outcome when two species compete for the exact same limiting ecological niche in a stable environment?',
    options: [
      'One species outcompetes and locally excludes the other unless resource partitioning shifts their realized niches',
      'Both species permanently maintain identical maximum population densities',
      'Both species automatically merge into a single interbreeding population',
      'Competition ceases as soon as both species reach exponential growth',
    ],
    correctIndex: 0,
    explanation: 'Even a slight competitive advantage allows one species to drive down shared resources below the survival threshold of its rival; stable coexistence requires niche differentiation (resource partitioning).',
    keyTerm: 'Competitive Exclusion & Niche',
    keyTermNote: 'Two species cannot indefinitely occupy an identical limiting niche; coexistence requires resource partitioning into distinct realized niches.',
  },
  {
    id: 'eco-a4',
    module: 'ecology',
    difficulty: 'advanced',
    question: 'Why does agricultural runoff rich in nitrates and phosphates frequently cause hypoxic "dead zones" in lakes and coastal estuaries?',
    options: [
      'Excess nutrients fuel massive algal blooms; when algae die, aerobic bacterial decomposition depletes dissolved oxygen in the water',
      'Nitrates react directly with O₂ gas to freeze the surface water',
      'Algae consume all dissolved oxygen immediately while photosynthesizing in daylight',
      'Phosphates block sunlight from ever reaching surface phytoplankton',
    ],
    correctIndex: 0,
    explanation: 'Cultural eutrophication triggers rapid phytoplankton overgrowth. As dense blooms senesce and sink, aerobic decomposers consume vast quantities of dissolved oxygen, suffocating fish and benthic invertebrates.',
    keyTerm: 'Eutrophication & Hypoxia',
    keyTermNote: 'Nutrient-driven algal blooms whose subsequent microbial decomposition strips dissolved oxygen from aquatic ecosystems.',
  },
  {
    id: 'eco-a5',
    module: 'ecology',
    difficulty: 'advanced',
    question: 'In a marine kelp forest, how can the reintroduction of predatory sea otters increase kelp biomass through a top-down trophic cascade?',
    options: [
      'Otters reduce herbivorous sea urchin populations, releasing kelp forests from overgrazing',
      'Otters directly fertilize kelp fronds with atmospheric nitrogen',
      'Otters eat competing kelp species so only giant kelp survives',
      'Otters block sunlight from reaching deeper sea urchins',
    ],
    correctIndex: 0,
    explanation: 'In a three-level top-down trophic cascade, apex predators suppress primary consumers (urchins), indirectly benefiting primary producers (kelp) and restoring habitat complexity.',
    keyTerm: 'Trophic Cascade',
    keyTermNote: 'Indirect ecological ripple where predator abundance alters herbivore density and dramatically reshapes primary producer biomass.',
  },
];

export function filterBiologyQuestions(params: {
  modules: readonly BiologyModule[];
  difficulty: DifficultyFilter;
}): BiologyQuestion[] {
  const allowedModules = new Set(params.modules);
  return BIOLOGY_QUESTION_BANK.filter((q) => {
    if (!allowedModules.has(q.module)) return false;
    if (params.difficulty !== 'mixed' && q.difficulty !== params.difficulty) return false;
    return true;
  });
}

/**
 * Stratified sampling without replacement backed by Web Crypto Fisher-Yates shuffle.
 * Guarantees balanced representation across all selected biology modules with zero repeats.
 */
export function drawStratifiedDeck(
  pool: readonly BiologyQuestion[],
  count: number,
  selectedModules: readonly BiologyModule[]
): BiologyQuestion[] {
  if (pool.length === 0 || count <= 0) return [];
  const targetCount = Math.min(count, pool.length);

  const activeModules = shuffle(
    selectedModules.filter((mod) => pool.some((q) => q.module === mod))
  );
  if (activeModules.length === 0) {
    return shuffle(pool).slice(0, targetCount);
  }

  const buckets = new Map<BiologyModule, BiologyQuestion[]>();
  for (const mod of activeModules) {
    const modItems = pool.filter((q) => q.module === mod);
    buckets.set(mod, shuffle(modItems));
  }

  const picked: BiologyQuestion[] = [];
  let cursor = 0;
  let guard = 0;
  const maxIterations = pool.length + activeModules.length * 2;

  while (picked.length < targetCount && guard < maxIterations) {
    guard++;
    const mod = activeModules[cursor % activeModules.length];
    cursor++;
    const bucket = buckets.get(mod);
    if (bucket && bucket.length > 0) {
      const next = bucket.pop();
      if (next) picked.push(next);
    }
  }

  return shuffle(picked);
}

/** Independent Fisher-Yates shuffle of answer options for one question. */
export function shuffleQuestionOptions(question: BiologyQuestion): ShuffledBiologyOption[] {
  const indexed: ShuffledBiologyOption[] = question.options.map((label, idx) => ({
    originalIndex: idx,
    label,
    isCorrect: idx === question.correctIndex,
  }));
  return shuffle(indexed);
}

/** Compute per-module mastery percentages for all modules that appeared in the session. */
export function computeModuleMastery(
  records: readonly QuizAnswerRecord[]
): ModuleMasteryStat[] {
  return BIOLOGY_MODULES.map((mod) => {
    const modRecords = records.filter((r) => r.module === mod);
    const answered = modRecords.length;
    const correct = modRecords.filter((r) => r.correct).length;
    return {
      module: mod,
      answered,
      correct,
      percent: answered > 0 ? Math.round((correct / answered) * 100) : null,
    };
  });
}

/** Extract deduplicated key terminology glossary for the current quiz deck. */
export function extractSessionGlossary(deck: readonly BiologyQuestion[]): GlossaryItem[] {
  const seen = new Set<string>();
  const items: GlossaryItem[] = [];
  for (const q of deck) {
    if (seen.has(q.keyTerm)) continue;
    seen.add(q.keyTerm);
    items.push({
      term: q.keyTerm,
      note: q.keyTermNote,
      module: q.module,
    });
  }
  return items;
}
