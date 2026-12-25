import { randomInt, shuffle } from '@/utils/random';

export type MythologyCategory = 'olympians' | 'heroes' | 'creatures' | 'wordOrigins';
export type CategoryFilter = 'all' | MythologyCategory;
export type QuizMode = 'classic' | 'symbol' | 'roman';

export interface ClassicQuestion {
  id: string;
  category: MythologyCategory;
  prompt: string;
  choices: readonly [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  genealogy: string;
  sourceNote: string;
}

export interface DeityReference {
  id: string;
  greekName: string;
  romanName: string;
  category: MythologyCategory;
  domain: string;
  symbols: string;
  genealogy: string;
  romanNote: string;
}

export interface QuizRoundQuestion {
  id: string;
  mode: QuizMode;
  category: MythologyCategory;
  prompt: string;
  promptType: 'classic' | 'symbolToDeity' | 'deityToSymbol' | 'greekToRoman' | 'romanToGreek';
  subjectName?: string;
  choices: readonly string[];
  correctIndex: number;
  genealogy: string;
  explanation: string;
}

export const MYTHOLOGY_CATEGORIES: readonly MythologyCategory[] = [
  'olympians',
  'heroes',
  'creatures',
  'wordOrigins',
] as const;

export const QUIZ_ROUND_SIZES = [5, 10, 15, 20] as const;

/**
 * 48 public-domain classical humanities questions across 4 core themes
 * (12 per category: Olympians, Trojan & Odyssey Heroes, Creatures, Word Origins).
 */
export const CLASSIC_QUESTION_BANK: readonly ClassicQuestion[] = [
  // === 1. Olympian Gods (12) ===
  {
    id: 'oly-01',
    category: 'olympians',
    prompt: 'Which Olympian gifted the olive tree to win the patronage of Athens over Poseidon?',
    choices: ['Athena', 'Artemis', 'Demeter', 'Hera'],
    answerIndex: 0,
    genealogy: 'Daughter of Zeus (sprung from his forehead) and Metis',
    sourceNote: 'Pseudo-Apollodorus, Bibliotheca 3.14.1: Poseidon struck the Acropolis rock for a saltwater spring, while Athena planted the first olive tree.',
  },
  {
    id: 'oly-02',
    category: 'olympians',
    prompt: 'According to Hesiod\'s Theogony, which Titan swallowed his own children to prevent a prophesied overthrow before Zeus escaped?',
    choices: ['Cronus', 'Hyperion', 'Oceanus', 'Iapetus'],
    answerIndex: 0,
    genealogy: 'Son of Uranus & Gaia; father of Zeus, Poseidon, Hades, Hera, Demeter, and Hestia',
    sourceNote: 'Hesiod, Theogony 453–491: Rhea hid infant Zeus in Crete and handed Cronus a swaddled stone instead.',
  },
  {
    id: 'oly-03',
    category: 'olympians',
    prompt: 'Why does the Homeric Hymn to Demeter explain the annual cycle of winter and barren soil?',
    choices: [
      'Persephone spends part of each year in the Underworld after eating pomegranate seeds',
      'Apollo drives his sun chariot too far south during the solstice',
      'Poseidon floods coastal plains whenever mortals neglect sacrifices',
      'Hephaestus extinguishes the subterranean forge beneath Mount Etna',
    ],
    answerIndex: 0,
    genealogy: 'Demeter (daughter of Cronus & Rhea) and Persephone (daughter of Zeus & Demeter)',
    sourceNote: 'Homeric Hymn to Demeter: Demeter withholds harvest while mourning Persephone\'s seasonal return to Hades.',
  },
  {
    id: 'oly-04',
    category: 'olympians',
    prompt: 'Which newborn Olympian stole Apollo\'s sacred cattle and crafted the first lyre from a tortoise shell?',
    choices: ['Hermes', 'Dionysus', 'Ares', 'Hephaestus'],
    answerIndex: 0,
    genealogy: 'Son of Zeus and the Pleiad Maia; herald of Mount Olympus',
    sourceNote: 'Homeric Hymn to Hermes: Hermes traded the tortoise-shell lyre to appease Apollo and earned the golden herald\'s staff.',
  },
  {
    id: 'oly-05',
    category: 'olympians',
    prompt: 'Which Olympian god forged the elaborate new shield of Achilles in Book 18 of Homer\'s Iliad?',
    choices: ['Hephaestus', 'Apollo', 'Ares', 'Poseidon'],
    answerIndex: 0,
    genealogy: 'Son of Hera (or Zeus & Hera); master smith and husband of Aphrodite in Homer\'s Odyssey',
    sourceNote: 'Homer, Iliad Book 18: Thetis begged Hephaestus to forge armor depicting earth, sky, sea, and two cities.',
  },
  {
    id: 'oly-06',
    category: 'olympians',
    prompt: 'At which sanctuary did Apollo defeat the serpent Python and establish his famous prophetic oracle?',
    choices: ['Delphi', 'Dodona', 'Olympia', 'Eleusis'],
    answerIndex: 0,
    genealogy: 'Son of Zeus and the Titaness Leto; twin brother of Artemis',
    sourceNote: 'Homeric Hymn to Apollo: The Pythia priestess spoke Apollo\'s oracles at Delphi, regarded as the navel (omphalos) of the ancient world.',
  },
  {
    id: 'oly-07',
    category: 'olympians',
    prompt: 'Whose hundred eyes did Hera place upon the tail feathers of the peacock after Hermes slew him?',
    choices: ['Argus Panoptes', 'Polyphemus', 'Talos', 'Orion'],
    answerIndex: 0,
    genealogy: 'Hera, daughter of Cronus & Rhea, queen of Olympus and goddess of marriage',
    sourceNote: 'Ovid, Metamorphoses Book 1 & Bibliotheca 2.1.3: Hera honored her faithful watchman Argus by setting his eyes on her sacred bird.',
  },
  {
    id: 'oly-08',
    category: 'olympians',
    prompt: 'Which three goddesses competed for the golden apple inscribed "To the Fairest" in the Judgement of Paris?',
    choices: [
      'Hera, Athena, and Aphrodite',
      'Artemis, Demeter, and Hestia',
      'Athena, Artemis, and Persephone',
      'Hera, Demeter, and Aphrodite',
    ],
    answerIndex: 0,
    genealogy: 'Eris (goddess of discord) threw the apple at the wedding of Peleus and Thetis',
    sourceNote: 'Cypria (Epic Cycle) & Bibliotheca Epitome 3.2: Paris awarded the apple to Aphrodite, setting the Trojan War in motion.',
  },
  {
    id: 'oly-09',
    category: 'olympians',
    prompt: 'Which twin Olympian goddess was born on the island of Delos and protected wild animals and maidens?',
    choices: ['Artemis', 'Athena', 'Hestia', 'Hebe'],
    answerIndex: 0,
    genealogy: 'Daughter of Zeus and Leto; elder twin sister of Apollo',
    sourceNote: 'Homeric Hymn to Apollo & Callimachus, Hymn to Artemis: Artemis carries a silver bow and is accompanied by hunting hounds and deer.',
  },
  {
    id: 'oly-10',
    category: 'olympians',
    prompt: 'Which Olympian god is associated with the thyrsus staff, ivy wreaths, theatre festivals, and winemaking?',
    choices: ['Dionysus', 'Hermes', 'Apollo', 'Poseidon'],
    answerIndex: 0,
    genealogy: 'Son of Zeus and mortal princess Semele of Thebes',
    sourceNote: 'Euripides, The Bacchae: Athenian tragedy and comedy evolved directly out of the City Dionysia festival.',
  },
  {
    id: 'oly-11',
    category: 'olympians',
    prompt: 'Which gentle goddess of the hearth is often cited as stepping aside so Dionysus could join the Twelve Olympians?',
    choices: ['Hestia', 'Iris', 'Nemesis', 'Nike'],
    answerIndex: 0,
    genealogy: 'Eldest daughter of Cronus & Rhea; sister of Zeus, Poseidon, Hades, Hera, and Demeter',
    sourceNote: 'Homeric Hymn to Hestia: Every Greek household and city prytaneion honored Hestia first and last at sacrificial banquets.',
  },
  {
    id: 'oly-12',
    category: 'olympians',
    prompt: 'In the Iliad, which god of violent war was wounded by the mortal hero Diomedes with Athena\'s help?',
    choices: ['Ares', 'Poseidon', 'Apollo', 'Hermes'],
    answerIndex: 0,
    genealogy: 'Son of Zeus and Hera; father of Phobos (Fear) and Deimos (Dread)',
    sourceNote: 'Homer, Iliad Book 5: Athena guided Diomedes\' spear into Ares\' flank, driving the bruised god back to Mount Olympus.',
  },

  // === 2. Trojan & Odyssey Heroes (12) ===
  {
    id: 'her-01',
    category: 'heroes',
    prompt: 'Which Achaean warrior\'s rage over Briseis opens the very first line of Homer\'s Iliad?',
    choices: ['Achilles', 'Odysseus', 'Ajax the Great', 'Menelaus'],
    answerIndex: 0,
    genealogy: 'Son of King Peleus of Phthia and the sea nymph Thetis',
    sourceNote: 'Homer, Iliad 1.1: "Sing, Goddess, of the wrath of Achilles, son of Peleus," sparked by his clash with King Agamemnon.',
  },
  {
    id: 'her-02',
    category: 'heroes',
    prompt: 'Who devised the hollow Wooden Horse stratagem that allowed Greek warriors to breach the walls of Troy?',
    choices: ['Odysseus', 'Agamemnon', 'Nestor', 'Diomedes'],
    answerIndex: 0,
    genealogy: 'Son of Laertes and Anticlea; king of Ithaca and husband of Penelope',
    sourceNote: 'Homer, Odyssey Book 8 & Virgil, Aeneid Book 2: Epeius built the wooden horse following Odysseus\' plan.',
  },
  {
    id: 'her-03',
    category: 'heroes',
    prompt: 'What alias did Odysseus give the Cyclops Polyphemus so the giant\'s cries for help would be misunderstood?',
    choices: ['Nobody (Outis)', 'Stranger (Xenos)', 'Achaean', 'Telemachus'],
    answerIndex: 0,
    genealogy: 'Polyphemus, son of Poseidon and the sea nymph Thoosa',
    sourceNote: 'Homer, Odyssey Book 9: When Polyphemus shouted "Nobody is hurting me!", neighboring Cyclopes assumed Zeus had afflicted him.',
  },
  {
    id: 'her-04',
    category: 'heroes',
    prompt: 'How did Odysseus safely hear the enchanting song of the Sirens without losing his crew?',
    choices: [
      'He plugged his crew\'s ears with beeswax and had himself tied to the ship\'s mast',
      'He played Orpheus\' lyre loudly enough to drown out their voices',
      'He sailed past their island only under a moonless fog cast by Athena',
      'He traded a golden fleece to Circe for a protective shell',
    ],
    answerIndex: 0,
    genealogy: 'Guided by the enchantress Circe, daughter of Helios and Perse',
    sourceNote: 'Homer, Odyssey Book 12: Odysseus instructed his sailors to bind him tighter if he begged to be untied.',
  },
  {
    id: 'her-05',
    category: 'heroes',
    prompt: 'Which Trojan prince wore no divine invulnerability yet stood as Troy\'s foremost defender until his duel with Achilles?',
    choices: ['Hector', 'Paris', 'Aeneas', 'Sarpedon'],
    answerIndex: 0,
    genealogy: 'Eldest son of King Priam and Queen Hecuba of Troy; husband of Andromache',
    sourceNote: 'Homer, Iliad Book 22–24: After slaying Hector to avenge Patroclus, Achilles finally returned his body to grieving Priam.',
  },
  {
    id: 'her-06',
    category: 'heroes',
    prompt: 'How did Penelope stall the suitors in Ithaca for three years while awaiting Odysseus\' return?',
    choices: [
      'She wove a burial shroud for Laertes by day and secretly unraveled it each night',
      'She demanded each suitor retrieve a golden apple from the Hesperides',
      'She sealed the palace gates behind an oracle from Delphi',
      'She challenged every suitor to sail around Crete without a rudder',
    ],
    answerIndex: 0,
    genealogy: 'Daughter of Icarius of Sparta and Periboea; cousin of Helen of Troy',
    sourceNote: 'Homer, Odyssey Book 2 & 19: Penelope\'s loom trick became an enduring emblem of quiet resourcefulness.',
  },
  {
    id: 'her-07',
    category: 'heroes',
    prompt: 'Which close companion of Achilles borrowed his armor to rally the Greeks and fell at the hands of Hector?',
    choices: ['Patroclus', 'Teucer', 'Antilochus', 'Philoctetes'],
    answerIndex: 0,
    genealogy: 'Son of Menoetius; raised alongside Achilles in Phthia',
    sourceNote: 'Homer, Iliad Book 16: Patroclus pushed the Trojans back from the Greek ships before Apollo struck him dazed and Hector dealt the fatal blow.',
  },
  {
    id: 'her-08',
    category: 'heroes',
    prompt: 'Which king of Mycenae commanded the Greek coalition at Troy and was later killed upon returning home?',
    choices: ['Agamemnon', 'Menelaus', 'Priam', 'Peleus'],
    answerIndex: 0,
    genealogy: 'Son of Atreus and Aerope; elder brother of Menelaus; husband of Clytemnestra',
    sourceNote: 'Homer, Odyssey Book 11 & Aeschylus, Agamemnon: Clytemnestra and Aegisthus ambushed Agamemnon in his own palace.',
  },
  {
    id: 'her-09',
    category: 'heroes',
    prompt: 'Which Greek hero used a polished bronze shield given by Athena to behead Medusa without looking directly at her?',
    choices: ['Perseus', 'Theseus', 'Jason', 'Bellerophon'],
    answerIndex: 0,
    genealogy: 'Son of Zeus and Princess Danae of Argos',
    sourceNote: 'Bibliotheca 2.4.2–3: Equipped with winged sandals, a cap of invisibility, and Hermes\' curved sword, Perseus struck via reflection.',
  },
  {
    id: 'her-10',
    category: 'heroes',
    prompt: 'What gift from Princess Ariadne allowed Theseus to escape the Cretan Labyrinth after slaying the Minotaur?',
    choices: ['A ball of thread to retrace his path', 'A torch lit from Mount Olympus', 'A compass carved from laurel wood', 'A silver flute that lulled the Minotaur'],
    answerIndex: 0,
    genealogy: 'Theseus (son of King Aegeus / Poseidon) and Ariadne (daughter of King Minos & Pasiphae)',
    sourceNote: 'Plutarch, Life of Theseus & Bibliotheca Epitome 1.9: Daedalus advised Ariadne to give Theseus the spool of thread.',
  },
  {
    id: 'her-11',
    category: 'heroes',
    prompt: 'Which hero completed Twelve Labors for King Eurystheus, beginning with the Nemean Lion and ending with Cerberus?',
    choices: ['Heracles', 'Perseus', 'Jason', 'Cadmus'],
    answerIndex: 0,
    genealogy: 'Son of Zeus and mortal Alcmene; later granted immortality on Olympus',
    sourceNote: 'Bibliotheca 2.5: The Twelve Labors spanned Greece and the Underworld, cementing Heracles as antiquity\'s archetypal strongman.',
  },
  {
    id: 'her-12',
    category: 'heroes',
    prompt: 'Which skilled musician descended to the Underworld for his wife Eurydice, only to lose her by looking back too soon?',
    choices: ['Orpheus', 'Linus', 'Amphion', 'Triptolemus'],
    answerIndex: 0,
    genealogy: 'Son of the Muse Calliope and King Oeagrus of Thrace (or Apollo)',
    sourceNote: 'Virgil, Georgics Book 4 & Ovid, Metamorphoses Book 10: Hades and Persephone wept at Orpheus\' lyre and set one single condition.',
  },

  // === 3. Mythical Creatures & Monsters (12) ===
  {
    id: 'cre-01',
    category: 'creatures',
    prompt: 'Which monstrous beast with a bull\'s head and a man\'s body inhabited the Labyrinth designed by Daedalus on Crete?',
    choices: ['Minotaur', 'Chiron', 'Typhon', 'Orthrus'],
    answerIndex: 0,
    genealogy: 'Offspring of Queen Pasiphae of Crete and the Cretan Bull sent by Poseidon',
    sourceNote: 'Bibliotheca 3.1.4: Athens was forced to send seven youths and seven maidens as tribute until Theseus slew the creature.',
  },
  {
    id: 'cre-02',
    category: 'creatures',
    prompt: 'Which multi-headed hound guarded the gates of the Underworld so the dead could not leave?',
    choices: ['Cerberus', 'Orthrus', 'Laelaps', 'Geryon'],
    answerIndex: 0,
    genealogy: 'Offspring of the primordial monsters Typhon and Echidna',
    sourceNote: 'Hesiod, Theogony 311 & Bibliotheca 2.5.12: Heracles subdued Cerberus bare-handed for his twelfth and final labor.',
  },
  {
    id: 'cre-03',
    category: 'creatures',
    prompt: 'How did Heracles and his nephew Iolaus stop the Lernaean Hydra from regrowing two heads for every one severed?',
    choices: [
      'Iolaus cauterized each severed neck with a burning torch',
      'Heracles froze the swamp waters using Boreas\' winter wind',
      'They lured the serpent into the daylight to turn it to stone',
      'They severed its tail first to drain its venom',
    ],
    answerIndex: 0,
    genealogy: 'Offspring of Typhon and Echidna, raised by Hera near Lake Lerna',
    sourceNote: 'Bibliotheca 2.5.2: Heracles buried the final immortal head beneath a massive boulder and dipped his arrows in Hydra venom.',
  },
  {
    id: 'cre-04',
    category: 'creatures',
    prompt: 'Which winged horse sprang forth when Perseus beheaded the Gorgon Medusa?',
    choices: ['Pegasus', 'Arion', 'Sleipnir', 'Chrysaor'],
    answerIndex: 0,
    genealogy: 'Offspring of Poseidon and Medusa; brother of the golden-sworded Chrysaor',
    sourceNote: 'Hesiod, Theogony 280–286: Pegasus struck Mount Helicon with his hoof to create the Hippocrene spring of the Muses.',
  },
  {
    id: 'cre-05',
    category: 'creatures',
    prompt: 'What three creatures composed the fire-breathing Chimera slain by Bellerophon atop Pegasus?',
    choices: [
      'A lion in front, a goat in the middle, and a serpent for a tail',
      'An eagle\'s wings, a bull\'s horns, and a wolf\'s fangs',
      'A boar\'s tusks, a bear\'s body, and a scorpion\'s stinger',
      'A stag\'s antlers, a horse\'s legs, and a dragon\'s neck',
    ],
    answerIndex: 0,
    genealogy: 'Offspring of Typhon and Echidna; sister of Cerberus and the Hydra',
    sourceNote: 'Homer, Iliad 6.179–183: Bellerophon drove a lead-tipped spear into the Chimera\'s throat, where its fiery breath melted the lead.',
  },
  {
    id: 'cre-06',
    category: 'creatures',
    prompt: 'Which creature plagued Thebes with a famous riddle until Oedipus answered "a human being"?',
    choices: ['The Sphinx', 'The Harpies', 'The Graeae', 'The Empusa'],
    answerIndex: 0,
    genealogy: 'Offspring of Orthrus (or Typhon) and Echidna; winged lioness with a woman\'s head',
    sourceNote: 'Sophocles, Oedipus Rex & Bibliotheca 3.5.8: Walking on four legs in infancy, two in adulthood, and three with a cane in old age.',
  },
  {
    id: 'cre-07',
    category: 'creatures',
    prompt: 'Which pair of sea hazards forced Odysseus to choose between losing six sailors or risking his entire ship to a whirlpool?',
    choices: [
      'Scylla and Charybdis',
      'Ceto and Phorcys',
      'Sirens and Harpies',
      'Triton and Proteus',
    ],
    answerIndex: 0,
    genealogy: 'Six-headed rock monster Scylla opposite the thrice-daily whirlpool Charybdis',
    sourceNote: 'Homer, Odyssey Book 12: Circe advised hugging Scylla\'s cliff because losing six men was better than losing the whole vessel.',
  },
  {
    id: 'cre-08',
    category: 'creatures',
    prompt: 'Which wise and immortal Centaur mentored Jason, Achilles, and Asclepius on Mount Pelion?',
    choices: ['Chiron', 'Nessus', 'Pholus', 'Eurytion'],
    answerIndex: 0,
    genealogy: 'Son of the Titan Cronus and the Oceanid Philyra',
    sourceNote: 'Homer, Iliad 11.832 & Pindar, Pythian Ode 3: Unlike unruly Thessalian centaurs, Chiron mastered medicine, archery, and music.',
  },
  {
    id: 'cre-09',
    category: 'creatures',
    prompt: 'Among the three Gorgon sisters (Stheno, Euryale, and Medusa), what made Medusa uniquely vulnerable to Perseus?',
    choices: [
      'She was the only mortal Gorgon sister',
      'She lost her serpent hair during the winter solstice',
      'She could not turn bronze weapons into stone',
      'She slept continuously for seven days each month',
    ],
    answerIndex: 0,
    genealogy: 'Daughter of primordial sea deities Phorcys and Ceto',
    sourceNote: 'Hesiod, Theogony 276–278: Stheno and Euryale were ageless and deathless, whereas Medusa alone was mortal.',
  },
  {
    id: 'cre-10',
    category: 'creatures',
    prompt: 'Why could ordinary bronze spears and arrows not pierce the Nemean Lion during Heracles\' first labor?',
    choices: [
      'Its golden hide was impervious to mortal weapons',
      'It dissolved metal on contact with acidic breath',
      'It vanished into shadow whenever attacked at dawn',
      'It wore a bronze breastplate forged by Cyclopes',
    ],
    answerIndex: 0,
    genealogy: 'Offspring of Typhon and Echidna (or Orthrus and Chimera)',
    sourceNote: 'Bibliotheca 2.5.1: Heracles wrestled the beast into submission and used its own razor-sharp claws to flay the protective pelt.',
  },
  {
    id: 'cre-11',
    category: 'creatures',
    prompt: 'Which hundred-handed giants helped Zeus and the Olympians defeat the Titans during the Titanomachy?',
    choices: ['Hecatoncheires', 'Aloadae', 'Gorgons', 'Spartoi'],
    answerIndex: 0,
    genealogy: 'Briareus, Cottus, and Gyges — sons of Uranus and Gaia',
    sourceNote: 'Hesiod, Theogony 617–720: Freed from Tartarus by Zeus, they hurled three hundred boulders at once to overwhelm the Titans.',
  },
  {
    id: 'cre-12',
    category: 'creatures',
    prompt: 'Which golden-fleeced ram carried Phrixus across the Hellespont to Colchis, inspiring Jason\'s later Argonaut voyage?',
    choices: ['Chrysomallos', 'Pegasus', 'Ceryneian Hind', 'Erymanthian Boar'],
    answerIndex: 0,
    genealogy: 'Winged ram sent by the cloud nymph Nephele (offspring of Poseidon and Theophane)',
    sourceNote: 'Bibliotheca 1.9.1: Phrixus\' sister Helle fell into the strait that thereafter bore her name, the Hellespont.',
  },

  // === 4. Mythology Word Origins & Idioms (12) ===
  {
    id: 'wrd-01',
    category: 'wordOrigins',
    prompt: 'What does the English idiom "Achilles\' heel" mean, tracing back to Thetis dipping her infant son in the River Styx?',
    choices: [
      'A single fatal vulnerability despite overall strength',
      'A sudden burst of running speed under pressure',
      'A stubborn refusal to join a joint effort',
      'A ceremonial victory march after a long siege',
    ],
    answerIndex: 0,
    genealogy: 'Achilles, son of Peleus and Thetis; struck in the heel by Paris\' arrow guided by Apollo',
    sourceNote: 'Statius, Achilleid 1.269: Thetis held infant Achilles by the heel when immersing him, leaving that one spot unprotected.',
  },
  {
    id: 'wrd-02',
    category: 'wordOrigins',
    prompt: 'In Hesiod\'s Works and Days, what single spirit remained inside Pandora\'s jar (pithos) after all evils escaped?',
    choices: ['Hope (Elpis)', 'Wisdom (Sophia)', 'Memory (Mnemosyne)', 'Mercy (Eleos)'],
    answerIndex: 0,
    genealogy: 'Pandora, fashioned from clay by Hephaestus at Zeus\' command; married to Epimetheus',
    sourceNote: 'Hesiod, Works and Days 90–100: Erasmus\' Renaissance Latin translation rendered Greek pithos (jar) as pyxis (box), creating "Pandora\'s box".',
  },
  {
    id: 'wrd-03',
    category: 'wordOrigins',
    prompt: 'Which condemned king of Tartarus inspired the verb "tantalize" because fruit and water receded whenever he reached out?',
    choices: ['Tantalus', 'Sisyphus', 'Ixion', 'Tityus'],
    answerIndex: 0,
    genealogy: 'Mortal king of Lydia (Sipylus), son of Zeus and ancestor of the House of Atreus',
    sourceNote: 'Homer, Odyssey 11.582–592: Punished for abusing the gods\' trust, Tantalus stood chin-deep in water he could never drink.',
  },
  {
    id: 'wrd-04',
    category: 'wordOrigins',
    prompt: 'Calling a tedious, endless task "Sisyphean" refers to King Sisyphus\' eternal punishment of doing what?',
    choices: [
      'Rolling a heavy boulder uphill only to watch it roll back down',
      'Filling a bottomless jar with water from the River Lethe',
      'Weaving a net of sea foam before every high tide',
      'Counting grains of sand on the shores of Tartarus',
    ],
    answerIndex: 0,
    genealogy: 'Sisyphus, founder-king of Corinth and son of Aeolus',
    sourceNote: 'Homer, Odyssey 11.593–600: Sisyphus had twice tricked Death (Thanatos) and Hades before receiving his endless labor.',
  },
  {
    id: 'wrd-05',
    category: 'wordOrigins',
    prompt: 'Which rustic god of shepherds and wild woods gave rise to the English word "panic" through his sudden, startling shout?',
    choices: ['Pan', 'Ares', 'Phobos', 'Erebus'],
    answerIndex: 0,
    genealogy: 'Son of Hermes and a Dryad nymph; native deity of Arcadia',
    sourceNote: 'Herodotus, Histories 6.105: Athenians credited Pan with striking sudden "panikon" terror into invading ranks at Marathon.',
  },
  {
    id: 'wrd-06',
    category: 'wordOrigins',
    prompt: 'The word "mentor" for a trusted advisor comes from the elder friend of Odysseus whose form which goddess often assumed?',
    choices: ['Athena', 'Hera', 'Iris', 'Themis'],
    answerIndex: 0,
    genealogy: 'Mentor, son of Alcimus in Ithaca, entrusted with watching over young Telemachus',
    sourceNote: 'Homer, Odyssey Book 2–4: Athena disguised herself as Mentor to counsel Telemachus on his voyage to Pylos and Sparta.',
  },
  {
    id: 'wrd-07',
    category: 'wordOrigins',
    prompt: 'Why is a bound collection of geographic maps called an "atlas"?',
    choices: [
      'Gerardus Mercator placed the Titan Atlas supporting the celestial sphere on his 1595 book title',
      'Ancient Athenians engraved trade routes on bronze pillars called atlantes',
      'Atlas was the mythological captain who first charted the Black Sea',
      'The Greek word atlas originally meant folded parchment',
    ],
    answerIndex: 0,
    genealogy: 'Atlas, Titan son of Iapetus and Clymene; brother of Prometheus and Epimetheus',
    sourceNote: 'Hesiod, Theogony 517: Condemned after the Titanomachy to hold up the heavens at the western edge of the world.',
  },
  {
    id: 'wrd-08',
    category: 'wordOrigins',
    prompt: 'The psychological term "narcissism" derives from the youth Narcissus, who fell in love with what?',
    choices: [
      'His own reflection in a forest pool',
      'A marble statue he carved in Cyprus',
      'A golden crown gifted by Aphrodite',
      'The voice of a distant mountain nymph',
    ],
    answerIndex: 0,
    genealogy: 'Son of the river god Cephissus and the nymph Liriope; rejected the nymph Echo',
    sourceNote: 'Ovid, Metamorphoses Book 3: Nemesis led proud Narcissus to a clear spring where he pined away into the narcissus flower.',
  },
  {
    id: 'wrd-09',
    category: 'wordOrigins',
    prompt: 'What classical myth explains why a "Trojan horse" in computing denotes malware hidden inside harmless-looking software?',
    choices: [
      'Greek soldiers concealed themselves inside a wooden offering brought within Troy\'s gates',
      'King Priam\'s cavalry disguised themselves as merchants during a truce',
      'Poseidon hid cursed gold inside a bronze chariot sent to Mycenae',
      'Odysseus bribed Trojan sentries with poisoned wine barrels',
    ],
    answerIndex: 0,
    genealogy: 'Conceived by Odysseus and built by master carpenter Epeius',
    sourceNote: 'Virgil, Aeneid 2.49: Laocoon warned "Beware of Greeks bearing gifts" before the citizens pulled the horse inside.',
  },
  {
    id: 'wrd-10',
    category: 'wordOrigins',
    prompt: 'Which Phrygian king inspired the phrase "Midas touch" after Dionysus granted his rash wish?',
    choices: ['King Midas', 'King Croesus', 'King Minos', 'King Pelops'],
    answerIndex: 0,
    genealogy: 'King of Phrygia who showed hospitality to Dionysus\' companion Silenus',
    sourceNote: 'Ovid, Metamorphoses Book 11: Everything Midas touched turned to gold, including food and drink, until he washed in the River Pactolus.',
  },
  {
    id: 'wrd-11',
    category: 'wordOrigins',
    prompt: 'In modern English, a "nemesis" means an inescapable rival or downfall — who was Nemesis in Greek myth?',
    choices: [
      'The winged goddess of righteous retribution against hubris',
      'The ferryman who rowed souls across the River Styx',
      'The Muse of tragic drama and sorrowful verse',
      'The giant who challenged Zeus atop Mount Olympus',
    ],
    answerIndex: 0,
    genealogy: 'Daughter of Nyx (Night) in Hesiod\'s Theogony',
    sourceNote: 'Hesiod, Theogony 223: Nemesis measured out due proportion and humbled mortals overcome by arrogant hubris.',
  },
  {
    id: 'wrd-12',
    category: 'wordOrigins',
    prompt: 'Which mountain nymph cursed by Hera to repeat only the final words spoken by others gave us the word "echo"?',
    choices: ['Echo', 'Daphne', 'Calypso', 'Syrinx'],
    answerIndex: 0,
    genealogy: 'Oread (mountain nymph) of Mount Cithaeron',
    sourceNote: 'Ovid, Metamorphoses Book 3: Hera punished Echo for distracting her with chatter while Zeus visited the nymphs.',
  },
];

/**
 * 20 structured classical figures for Symbol & Domain Match + Greek vs Roman Name Match.
 */
export const DEITY_REFERENCES: readonly DeityReference[] = [
  {
    id: 'zeus',
    greekName: 'Zeus',
    romanName: 'Jupiter',
    category: 'olympians',
    domain: 'Sky, thunder, hospitality, and kingship of the gods',
    symbols: 'Thunderbolt, eagle, oak tree, and aegis',
    genealogy: 'Youngest son of Cronus & Rhea; husband of Hera',
    romanNote: 'Named the largest Solar System planet (Jupiter); Roman supreme patron of the Capitoline temple.',
  },
  {
    id: 'hera',
    greekName: 'Hera',
    romanName: 'Juno',
    category: 'olympians',
    domain: 'Marriage, childbirth, sovereignty, and queen of Olympus',
    symbols: 'Peacock, diadem crown, scepter, and pomegranate',
    genealogy: 'Daughter of Cronus & Rhea; sister and wife of Zeus',
    romanNote: 'Roman Juno gave her name to the month of June and served as protector of the Roman state.',
  },
  {
    id: 'poseidon',
    greekName: 'Poseidon',
    romanName: 'Neptune',
    category: 'olympians',
    domain: 'Seas, storms, earthquakes, and horses',
    symbols: 'Trident, horse, dolphin, and bull',
    genealogy: 'Son of Cronus & Rhea; brother of Zeus and Hades',
    romanNote: 'Roman Neptune evolved from an Italian freshwater deity into the sea god and names the eighth planet.',
  },
  {
    id: 'demeter',
    greekName: 'Demeter',
    romanName: 'Ceres',
    category: 'olympians',
    domain: 'Agriculture, grain harvest, fertility, and sacred law',
    symbols: 'Wheat sheaf, cornucopia, torch, and sickle',
    genealogy: 'Daughter of Cronus & Rhea; mother of Persephone',
    romanNote: 'Roman Ceres inspired the English word "cereal" and names the largest dwarf planet in the asteroid belt.',
  },
  {
    id: 'athena',
    greekName: 'Athena',
    romanName: 'Minerva',
    category: 'olympians',
    domain: 'Wisdom, strategic warfare, justice, and handicrafts',
    symbols: 'Owl, olive tree, spear, and gorgoneion shield',
    genealogy: 'Daughter of Zeus and Metis; patron goddess of Athens',
    romanNote: 'Roman Minerva emphasized crafts, schools, and arts while sharing Athena\'s owl emblem.',
  },
  {
    id: 'apollo',
    greekName: 'Apollo',
    romanName: 'Apollo (Phoebus)',
    category: 'olympians',
    domain: 'Music, prophecy, archery, healing, and sunlight',
    symbols: 'Golden lyre, laurel wreath, bow, and raven',
    genealogy: 'Son of Zeus and Leto; twin brother of Artemis',
    romanNote: 'Unique among the Twelve Olympians: Rome adopted Apollo\'s Greek name directly alongside epithet Phoebus.',
  },
  {
    id: 'artemis',
    greekName: 'Artemis',
    romanName: 'Diana',
    category: 'olympians',
    domain: 'The hunt, wilderness, wild animals, and the moon',
    symbols: 'Silver bow, crescent moon, deer, and hunting hound',
    genealogy: 'Daughter of Zeus and Leto; twin sister of Apollo',
    romanNote: 'Roman Diana was worshiped in sacred woodland groves such as Lake Nemi and linked closely to the moon.',
  },
  {
    id: 'ares',
    greekName: 'Ares',
    romanName: 'Mars',
    category: 'olympians',
    domain: 'Battlefield fury, courage, and physical combat',
    symbols: 'Spear, bronze helmet, shield, vulture, and wild boar',
    genealogy: 'Son of Zeus and Hera',
    romanNote: 'Whereas Greeks viewed Ares warily, Romans revered Mars as father of Romulus and named March and planet Mars after him.',
  },
  {
    id: 'aphrodite',
    greekName: 'Aphrodite',
    romanName: 'Venus',
    category: 'olympians',
    domain: 'Love, beauty, desire, and allure',
    symbols: 'Dove, scallop shell, mirror, rose, and myrtle',
    genealogy: 'Born from sea foam off Cyprus (Hesiod) or daughter of Zeus & Dione (Homer)',
    romanNote: 'Roman Venus was honored as divine ancestor of Aeneas and Rome, and names the brightest planet in Earth\'s sky.',
  },
  {
    id: 'hephaestus',
    greekName: 'Hephaestus',
    romanName: 'Vulcan',
    category: 'olympians',
    domain: 'Fire, metalworking, craftsmanship, and volcanoes',
    symbols: 'Anvil, blacksmith\'s hammer, tongs, and forge fire',
    genealogy: 'Son of Hera (or Zeus & Hera); artisan of Mount Olympus',
    romanNote: 'Roman Vulcan gave modern languages the word "volcano" through his mythical workshop beneath Mount Etna.',
  },
  {
    id: 'hermes',
    greekName: 'Hermes',
    romanName: 'Mercury',
    category: 'olympians',
    domain: 'Travelers, trade, messengers, boundaries, and guiding souls',
    symbols: 'Caduceus (winged staff), winged sandals, and traveler\'s hat',
    genealogy: 'Son of Zeus and the Pleiad Maia',
    romanNote: 'Roman Mercury focused strongly on commerce ("merx") and names the fastest-orbiting planet and liquid element.',
  },
  {
    id: 'dionysus',
    greekName: 'Dionysus',
    romanName: 'Bacchus',
    category: 'olympians',
    domain: 'Wine, viticulture, festivity, ecstasy, and theater',
    symbols: 'Thyrsus staff, grapevine, ivy crown, and leopard',
    genealogy: 'Son of Zeus and Semele of Thebes',
    romanNote: 'Roman Bacchus (also equated with Liber) inspired the word "bacchanalia" for exuberant festivals.',
  },
  {
    id: 'hades',
    greekName: 'Hades',
    romanName: 'Pluto',
    category: 'olympians',
    domain: 'The Underworld, the dead, and subterranean mineral wealth',
    symbols: 'Helm of invisibility, bident fork, cypress, and Cerberus',
    genealogy: 'Eldest son of Cronus & Rhea; husband of Persephone',
    romanNote: 'Pluto derives from Greek Plouton ("the wealthy one") and names the Kuiper Belt dwarf planet.',
  },
  {
    id: 'persephone',
    greekName: 'Persephone',
    romanName: 'Proserpina',
    category: 'olympians',
    domain: 'Springtime vegetation and Queen of the Underworld',
    symbols: 'Pomegranate, springtime blossoms, torch, and grain shoots',
    genealogy: 'Daughter of Zeus and Demeter; wife of Hades',
    romanNote: 'Roman Proserpina stars in Ovid\'s Metamorphoses and Claudian\'s epic De Raptu Proserpinae.',
  },
  {
    id: 'hestia',
    greekName: 'Hestia',
    romanName: 'Vesta',
    category: 'olympians',
    domain: 'The sacred hearth, home, and civic unity',
    symbols: 'Sacred hearth flame, kettle, and veiled head',
    genealogy: 'Eldest daughter of Cronus & Rhea',
    romanNote: 'Roman Vesta\'s eternal flame in the Forum was tended by the Vestal Virgins for over a millennium.',
  },
  {
    id: 'eros',
    greekName: 'Eros',
    romanName: 'Cupid',
    category: 'wordOrigins',
    domain: 'Romantic attraction, longing, and winged arrows of desire',
    symbols: 'Golden and lead arrows, bow, wings, and blindfold',
    genealogy: 'Primordial force in Hesiod; son of Aphrodite and Ares in later myths',
    romanNote: 'Roman Cupid (from Latin cupido, "desire") appears in Apuleius\' tale of Cupid and Psyche.',
  },
  {
    id: 'cronus',
    greekName: 'Cronus',
    romanName: 'Saturn',
    category: 'wordOrigins',
    domain: 'Leader of the Titans, harvest, and the mythical Golden Age',
    symbols: 'Curved sickle (harpe), scythe, and hourglass',
    genealogy: 'Youngest Titan son of Uranus & Gaia; father of Zeus',
    romanNote: 'Roman Saturn inspired Saturday, the Saturnalia festival, and the ringed gas giant planet Saturn.',
  },
  {
    id: 'odysseus',
    greekName: 'Odysseus',
    romanName: 'Ulysses',
    category: 'heroes',
    domain: 'Cunning strategy, navigation, and ten-year homecoming voyage',
    symbols: 'Olive-wood marriage bed, recurve bow, and hollow wooden horse',
    genealogy: 'King of Ithaca; son of Laertes and Anticlea',
    romanNote: 'Roman Latin adapted Odysseus as Ulixes (Ulysses), later used by Tennyson and James Joyce.',
  },
  {
    id: 'heracles',
    greekName: 'Heracles',
    romanName: 'Hercules',
    category: 'heroes',
    domain: 'Heroic strength, endurance, and protector against monsters',
    symbols: 'Nemean lion pelt, olive-wood club, and Hydra-dipped bow',
    genealogy: 'Son of Zeus and Alcmene; performer of the Twelve Labors',
    romanNote: 'The Latin form Hercules entered English vocabulary as "Herculean" for extraordinarily arduous tasks.',
  },
  {
    id: 'nike',
    greekName: 'Nike',
    romanName: 'Victoria',
    category: 'wordOrigins',
    domain: 'Athletic, artistic, and military victory',
    symbols: 'Wings, laurel victory wreath, and palm branch',
    genealogy: 'Daughter of the Titan Pallas and the river goddess Styx',
    romanNote: 'Roman Victoria appeared on triumphal arches and imperial coinage across the Mediterranean.',
  },
];

function buildDistractors(pool: readonly string[], correct: string, count: number): string[] {
  const candidates = shuffle(pool.filter((item) => item !== correct));
  return candidates.slice(0, count);
}

/**
 * Returns how many unique questions are available for the selected mode and category.
 * For symbol and roman modes, if a narrow category filter has fewer than 5 entries,
 * the engine falls back to the full 20-entry classical deity & hero database so every round works cleanly.
 */
export function getAvailablePoolSize(mode: QuizMode, category: CategoryFilter): number {
  if (mode === 'classic') {
    if (category === 'all') return CLASSIC_QUESTION_BANK.length;
    return CLASSIC_QUESTION_BANK.filter((q) => q.category === category).length;
  }
  if (category === 'all') return DEITY_REFERENCES.length;
  const filtered = DEITY_REFERENCES.filter((d) => d.category === category);
  return filtered.length >= 5 ? filtered.length : DEITY_REFERENCES.length;
}

/**
 * Builds a cryptographically shuffled, without-replacement quiz round via Web Crypto Fisher-Yates.
 */
export function buildQuizRound(
  mode: QuizMode,
  category: CategoryFilter,
  requestedCount: number,
): QuizRoundQuestion[] {
  if (mode === 'classic') {
    const source =
      category === 'all'
        ? CLASSIC_QUESTION_BANK
        : CLASSIC_QUESTION_BANK.filter((q) => q.category === category);
    const selected = shuffle(source).slice(0, Math.min(requestedCount, source.length));

    return selected.map((item) => {
      const correctText = item.choices[item.answerIndex];
      const shuffledChoices = shuffle(item.choices);
      return {
        id: item.id,
        mode: 'classic',
        category: item.category,
        prompt: item.prompt,
        promptType: 'classic',
        choices: shuffledChoices,
        correctIndex: shuffledChoices.indexOf(correctText),
        genealogy: item.genealogy,
        explanation: item.sourceNote,
      };
    });
  }

  const narrow =
    category === 'all'
      ? DEITY_REFERENCES
      : DEITY_REFERENCES.filter((d) => d.category === category);
  const source = narrow.length >= 5 ? narrow : DEITY_REFERENCES;
  const selected = shuffle(source).slice(0, Math.min(requestedCount, source.length));

  if (mode === 'symbol') {
    const allNames = DEITY_REFERENCES.map((d) => d.greekName);
    const allSymbols = DEITY_REFERENCES.map((d) => d.symbols);

    return selected.map((entry) => {
      const askDeity = randomInt(2) === 0;
      if (askDeity) {
        const distractors = buildDistractors(allNames, entry.greekName, 3);
        const choices = shuffle([entry.greekName, ...distractors]);
        return {
          id: `sym-d-${entry.id}`,
          mode: 'symbol',
          category: entry.category,
          prompt: `${entry.symbols} — ${entry.domain}`,
          promptType: 'symbolToDeity',
          choices,
          correctIndex: choices.indexOf(entry.greekName),
          genealogy: entry.genealogy,
          explanation: `${entry.greekName} (Roman: ${entry.romanName}) — ${entry.romanNote}`,
        };
      }

      const distractors = buildDistractors(allSymbols, entry.symbols, 3);
      const choices = shuffle([entry.symbols, ...distractors]);
      return {
        id: `sym-s-${entry.id}`,
        mode: 'symbol',
        category: entry.category,
        prompt: entry.domain,
        promptType: 'deityToSymbol',
        subjectName: entry.greekName,
        choices,
        correctIndex: choices.indexOf(entry.symbols),
        genealogy: entry.genealogy,
        explanation: `${entry.greekName} (Roman: ${entry.romanName}): ${entry.symbols}. ${entry.romanNote}`,
      };
    });
  }

  // mode === 'roman'
  const allGreek = DEITY_REFERENCES.map((d) => d.greekName);
  const allRoman = DEITY_REFERENCES.map((d) => d.romanName);

  return selected.map((entry) => {
    const askRoman = randomInt(2) === 0;
    if (askRoman) {
      const distractors = buildDistractors(allRoman, entry.romanName, 3);
      const choices = shuffle([entry.romanName, ...distractors]);
      return {
        id: `rom-r-${entry.id}`,
        mode: 'roman',
        category: entry.category,
        prompt: entry.domain,
        promptType: 'greekToRoman',
        subjectName: entry.greekName,
        choices,
        correctIndex: choices.indexOf(entry.romanName),
        genealogy: entry.genealogy,
        explanation: `${entry.greekName} ↔ ${entry.romanName}: ${entry.romanNote}`,
      };
    }

    const distractors = buildDistractors(allGreek, entry.greekName, 3);
    const choices = shuffle([entry.greekName, ...distractors]);
    return {
      id: `rom-g-${entry.id}`,
      mode: 'roman',
      category: entry.category,
      prompt: entry.domain,
      promptType: 'romanToGreek',
      subjectName: entry.romanName,
      choices,
      correctIndex: choices.indexOf(entry.greekName),
      genealogy: entry.genealogy,
      explanation: `${entry.romanName} ↔ ${entry.greekName}: ${entry.romanNote}`,
    };
  });
}

/**
 * Re-shuffles missed questions and their answer choices for focused spaced review.
 */
export function rebuildMissedRound(missed: readonly QuizRoundQuestion[]): QuizRoundQuestion[] {
  return shuffle(missed).map((q) => {
    const correctText = q.choices[q.correctIndex];
    const nextChoices = shuffle(q.choices);
    return {
      ...q,
      choices: nextChoices,
      correctIndex: nextChoices.indexOf(correctText),
    };
  });
}
