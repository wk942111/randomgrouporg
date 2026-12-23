import { shuffle } from '@/utils/random';

export type HistoryEraId =
  | 'ancient'
  | 'medieval'
  | 'renaissance'
  | 'industrial'
  | 'modern';

export type HistoryDifficulty = 'easy' | 'medium' | 'hard';

export interface HistoryTriviaItem {
  id: string;
  era: HistoryEraId;
  difficulty: HistoryDifficulty;
  /** Strictly unique astronomical-style year (negative = BCE, positive = CE) */
  year: number;
  yearLabel: string;
  /** Concise event headline without revealing the year (used in Timeline Ordering mode) */
  eventTitle: string;
  region: string;
  question: string;
  options: readonly [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  /** Historical cause-and-effect explanation */
  context: string;
}

export interface ShuffledHistoryQuestion {
  id: string;
  era: HistoryEraId;
  difficulty: HistoryDifficulty;
  year: number;
  yearLabel: string;
  eventTitle: string;
  region: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  context: string;
}

export interface TimelineChallengeSet {
  id: string;
  /** 4 events presented in Fisher-Yates shuffled order, guaranteed strictly distinct years */
  events: HistoryTriviaItem[];
  /** Same 4 events sorted chronologically from earliest to latest */
  chronological: HistoryTriviaItem[];
}

export const HISTORY_ERAS: readonly HistoryEraId[] = [
  'ancient',
  'medieval',
  'renaissance',
  'industrial',
  'modern',
] as const;

export const HISTORY_DIFFICULTIES: readonly HistoryDifficulty[] = [
  'easy',
  'medium',
  'hard',
] as const;

export const HISTORY_TRIVIA_BANK: readonly HistoryTriviaItem[] = [
  // ===================== 1. Ancient Civilizations (~3200 BCE – 476 CE) [16] =====================
  {
    id: 'anc-01',
    era: 'ancient',
    difficulty: 'easy',
    year: -2560,
    yearLabel: 'c. 2560 BCE',
    eventTitle: 'Completion of the Great Pyramid of Giza',
    region: 'Egypt',
    question: 'Which Old Kingdom Egyptian pharaoh commissioned the Great Pyramid of Giza?',
    options: ['Khufu', 'Ramesses II', 'Tutankhamun', 'Akhenaten'],
    answerIndex: 0,
    context:
      'Built during the Fourth Dynasty under Pharaoh Khufu, the Great Pyramid stood as the tallest human-made structure on Earth for over 3,800 years and demonstrated centralized Nile labor organization.',
  },
  {
    id: 'anc-02',
    era: 'ancient',
    difficulty: 'easy',
    year: -1750,
    yearLabel: 'c. 1750 BCE',
    eventTitle: 'Promulgation of the Code of Hammurabi',
    region: 'Mesopotamia',
    question: 'Which ancient Mesopotamian king issued one of the earliest surviving written legal codes carved on a basalt stele?',
    options: ['Hammurabi', 'Sargon of Akkad', 'Nebuchadnezzar II', 'Cyrus the Great'],
    answerIndex: 0,
    context:
      'King Hammurabi of Babylon codified 282 laws governing commerce, family, and justice to standardize rule across newly unified Mesopotamian city-states.',
  },
  {
    id: 'anc-03',
    era: 'ancient',
    difficulty: 'easy',
    year: -776,
    yearLabel: '776 BCE',
    eventTitle: 'First Recorded Ancient Olympic Games at Olympia',
    region: 'Greece',
    question: 'In which Greek sanctuary were the first recorded ancient Olympic Games held in 776 BCE?',
    options: ['Olympia', 'Delphi', 'Corinth', 'Sparta'],
    answerIndex: 0,
    context:
      'Dedicated to Zeus, the quadrennial festival at Olympia established a pan-Hellenic sacred truce and gave Greek historians a shared four-year calendar unit called the Olympiad.',
  },
  {
    id: 'anc-04',
    era: 'ancient',
    difficulty: 'medium',
    year: -509,
    yearLabel: '509 BCE',
    eventTitle: 'Founding of the Roman Republic',
    region: 'Italy',
    question: 'What form of government did Rome establish in 509 BCE after overthrowing its last Etruscan king, Tarquin the Proud?',
    options: ['A Republic led by elected consuls', 'An absolute imperial monarchy', 'A direct Athenian-style democracy', 'A federated league of tribes'],
    answerIndex: 0,
    context:
      'Replacing kingship with two annually elected consuls and a Senate created checks on single-person rule that powered Rome’s expansion across the Mediterranean for nearly five centuries.',
  },
  {
    id: 'anc-05',
    era: 'ancient',
    difficulty: 'medium',
    year: -490,
    yearLabel: '490 BCE',
    eventTitle: 'Battle of Marathon Between Athens and Persia',
    region: 'Greece',
    question: 'In which 490 BCE battle did an outnumbered Athenian hoplite force defeat the first Persian invasion of Greece?',
    options: ['Battle of Marathon', 'Battle of Thermopylae', 'Battle of Salamis', 'Battle of Issus'],
    answerIndex: 0,
    context:
      'Victory at Marathon proved that Greek citizen-soldiers could repel the Achaemenid Persian army, preserving Athenian democracy and inspiring the modern 42.195 km marathon race.',
  },
  {
    id: 'anc-06',
    era: 'ancient',
    difficulty: 'hard',
    year: -431,
    yearLabel: '431 BCE',
    eventTitle: 'Outbreak of the Peloponnesian War',
    region: 'Greece',
    question: 'Which two Greek alliances fought each other in the Peloponnesian War beginning in 431 BCE?',
    options: [
      'The Athenian-led Delian League and the Spartan-led Peloponnesian League',
      'Macedonia and the Achaean League',
      'Corinth and Syracuse',
      'Thebes and the Seleucid Empire',
    ],
    answerIndex: 0,
    context:
      'Chronicled by Thucydides as a clash driven by Spartan fear of growing Athenian naval power, the 27-year war exhausted classical Greece and paved the way for Macedonian hegemony.',
  },
  {
    id: 'anc-07',
    era: 'ancient',
    difficulty: 'medium',
    year: -331,
    yearLabel: '331 BCE',
    eventTitle: 'Battle of Gaugamela Under Alexander the Great',
    region: 'Mesopotamia',
    question: 'Which decisive 331 BCE battle broke the power of Persian King Darius III and opened Babylon and Persepolis to Alexander the Great?',
    options: ['Battle of Gaugamela', 'Battle of Granicus', 'Battle of Zama', 'Battle of Actium'],
    answerIndex: 0,
    context:
      'Alexander’s tactical victory at Gaugamela ended two centuries of Achaemenid rule and launched the Hellenistic era blending Greek, Egyptian, Persian, and South Asian cultures.',
  },
  {
    id: 'anc-08',
    era: 'ancient',
    difficulty: 'hard',
    year: -261,
    yearLabel: '261 BCE',
    eventTitle: 'Emperor Ashoka’s Kalinga War and Conversion to Nonviolence',
    region: 'India',
    question: 'Which Mauryan emperor embraced Buddhism and inscribed moral edicts across South Asia after witnessing the devastation of the Kalinga War?',
    options: ['Ashoka', 'Chandragupta Maurya', 'Samudragupta', 'Harsha'],
    answerIndex: 0,
    context:
      'Remorse over mass casualties in Kalinga led Ashoka to champion dharma, religious tolerance, and missionary embassies that spread Buddhism to Sri Lanka and Central Asia.',
  },
  {
    id: 'anc-09',
    era: 'ancient',
    difficulty: 'easy',
    year: -221,
    yearLabel: '221 BCE',
    eventTitle: 'Unification of China Under Qin Shi Huang',
    region: 'China',
    question: 'Who became the first emperor of a unified China in 221 BCE after conquering the rival Warring States?',
    options: ['Qin Shi Huang', 'Emperor Wu of Han', 'Kublai Khan', 'Emperor Taizong'],
    answerIndex: 0,
    context:
      'Qin Shi Huang standardized Chinese script, weights, measures, coinage, and axle widths while linking northern border walls into an early precursor of the Great Wall.',
  },
  {
    id: 'anc-10',
    era: 'ancient',
    difficulty: 'medium',
    year: -218,
    yearLabel: '218 BCE',
    eventTitle: 'Hannibal’s Crossing of the Alps',
    region: 'Western Europe',
    question: 'Which Carthaginian general led war elephants across the Alps in 218 BCE to surprise Rome during the Second Punic War?',
    options: ['Hannibal Barca', 'Scipio Africanus', 'Pyrrhus of Epirus', 'Vercingetorix'],
    answerIndex: 0,
    context:
      'By invading Italy overland from Iberia, Hannibal bypassed Roman naval superiority and won major victories like Cannae before Rome counterattacked Carthage itself.',
  },
  {
    id: 'anc-11',
    era: 'ancient',
    difficulty: 'medium',
    year: -196,
    yearLabel: '196 BCE',
    eventTitle: 'Carving of the Rosetta Stone Decree',
    region: 'Egypt',
    question: 'Which three scripts appear on the 196 BCE Rosetta Stone, enabling scholars to decipher Egyptian hieroglyphs in the 1820s?',
    options: [
      'Hieroglyphic, Demotic, and Ancient Greek',
      'Cuneiform, Phoenician, and Latin',
      'Hieroglyphic, Aramaic, and Sanskrit',
      'Linear B, Demotic, and Hebrew',
    ],
    answerIndex: 0,
    context:
      'Carved to honor Pharaoh Ptolemy V in three scripts, the stele later allowed Jean-François Champollion to unlock thousands of years of ancient Egyptian texts.',
  },
  {
    id: 'anc-12',
    era: 'ancient',
    difficulty: 'hard',
    year: -138,
    yearLabel: '138 BCE',
    eventTitle: 'Zhang Qian’s Mission Opening the Silk Road',
    region: 'Central Asia',
    question: 'Which Han Dynasty envoy traveled westward in 138 BCE, mapping overland routes that catalyzed Silk Road trade?',
    options: ['Zhang Qian', 'Ban Chao', 'Xuanzang', 'Zheng He'],
    answerIndex: 0,
    context:
      'Dispatched by Emperor Wu to seek allies against the Xiongnu, Zhang Qian brought back detailed intelligence on Fergana, Bactria, and Persia that opened Eurasian diplomacy and commerce.',
  },
  {
    id: 'anc-13',
    era: 'ancient',
    difficulty: 'easy',
    year: -44,
    yearLabel: '44 BCE',
    eventTitle: 'Assassination of Julius Caesar on the Ides of March',
    region: 'Italy',
    question: 'Which Roman statesman was assassinated by senators led by Brutus and Cassius on March 15, 44 BCE?',
    options: ['Julius Caesar', 'Augustus', 'Mark Antony', 'Cicero'],
    answerIndex: 0,
    context:
      'Although conspirators hoped killing the dictator perpetuo would restore the Republic, it instead ignited civil wars that ended with Augustus establishing the Roman Empire.',
  },
  {
    id: 'anc-14',
    era: 'ancient',
    difficulty: 'medium',
    year: 79,
    yearLabel: '79 CE',
    eventTitle: 'Eruption of Mount Vesuvius Burying Pompeii',
    region: 'Italy',
    question: 'Which Roman city near the Bay of Naples was buried under volcanic ash and pumice when Mount Vesuvius erupted in 79 CE?',
    options: ['Pompeii', 'Ostia', 'Ravenna', 'Carthage'],
    answerIndex: 0,
    context:
      'Preserved in vivid detail beneath meters of volcanic debris and described in Pliny the Younger’s eyewitness letters, Pompeii and Herculaneum provide an unmatched window into Roman daily life.',
  },
  {
    id: 'anc-15',
    era: 'ancient',
    difficulty: 'hard',
    year: 105,
    yearLabel: '105 CE',
    eventTitle: 'Cai Lun’s Refinement of Papermaking in Han China',
    region: 'China',
    question: 'Which Eastern Han court official is credited in 105 CE with standardizing pulped-fiber papermaking using mulberry bark, hemp, and rags?',
    options: ['Cai Lun', 'Bi Sheng', 'Zhang Heng', 'Sima Qian'],
    answerIndex: 0,
    context:
      'Affordable, lightweight paper replaced costly silk and bulky bamboo slips, dramatically accelerating literacy, bureaucracy, and book culture across East Asia and eventually the globe.',
  },
  {
    id: 'anc-16',
    era: 'ancient',
    difficulty: 'hard',
    year: 476,
    yearLabel: '476 CE',
    eventTitle: 'Deposition of Romulus Augustulus in Western Rome',
    region: 'Italy',
    question: 'The 476 CE deposition of which young emperor by the Germanic general Odoacer traditionally marks the fall of the Western Roman Empire?',
    options: ['Romulus Augustulus', 'Constantine the Great', 'Justinian I', 'Marcus Aurelius'],
    answerIndex: 0,
    context:
      'While the Eastern Roman (Byzantine) Empire endured for another millennium, the collapse of central authority in the West fractured Europe into medieval Germanic kingdoms.',
  },

  // ===================== 2. Medieval & Post-Classical Era (476 – 1450) [16] =====================
  {
    id: 'med-01',
    era: 'medieval',
    difficulty: 'medium',
    year: 537,
    yearLabel: '537 CE',
    eventTitle: 'Dedication of Hagia Sophia in Constantinople',
    region: 'Anatolia',
    question: 'Which Byzantine emperor commissioned the monumental domed Hagia Sophia completed in 537 CE?',
    options: ['Justinian I', 'Heraclius', 'Basil II', 'Constantine XI'],
    answerIndex: 0,
    context:
      'Designed by mathematician Anthemius of Tralles and physicist Isidore of Miletus, Hagia Sophia’s pendentive dome revolutionized medieval architecture across both Christian and Islamic worlds.',
  },
  {
    id: 'med-02',
    era: 'medieval',
    difficulty: 'easy',
    year: 622,
    yearLabel: '622 CE',
    eventTitle: 'The Hijra from Mecca to Medina',
    region: 'Arabian Peninsula',
    question: 'Which 622 CE migration from Mecca to Medina marks Year 1 of the Islamic Hijri calendar?',
    options: ['The Hijra', 'The Treaty of Hudaybiyyah', 'The Battle of Badr', 'The Conquest of Damascus'],
    answerIndex: 0,
    context:
      'Establishing the first Muslim community in Medina united Arabian tribes under a shared civic constitution and set the stage for rapid cultural and political expansion.',
  },
  {
    id: 'med-03',
    era: 'medieval',
    difficulty: 'hard',
    year: 732,
    yearLabel: '732 CE',
    eventTitle: 'Battle of Tours Under Charles Martel',
    region: 'France',
    question: 'Which Frankish military leader defeated an Umayyad expedition at the Battle of Tours (Poitiers) in 732 CE?',
    options: ['Charles Martel', 'Clovis I', 'Pepin the Short', 'Hugh Capet'],
    answerIndex: 0,
    context:
      'Charles Martel’s victory halted northward Umayyad raids into Gaul and consolidated Carolingian power, laying the groundwork for his grandson Charlemagne’s empire.',
  },
  {
    id: 'med-04',
    era: 'medieval',
    difficulty: 'medium',
    year: 793,
    yearLabel: '793 CE',
    eventTitle: 'Viking Raid on Lindisfarne Monastery',
    region: 'Britain',
    question: 'The 793 CE Norse raid on which Northumbrian island monastery is widely cited as the dawn of the Viking Age?',
    options: ['Lindisfarne', 'Iona', 'Canterbury', 'Cluny'],
    answerIndex: 0,
    context:
      'Shallow-draft Viking longships enabled rapid coastal raids, but Norse expansion soon evolved into vast trade networks and settlements stretching from Greenland to Kyivan Rus.',
  },
  {
    id: 'med-05',
    era: 'medieval',
    difficulty: 'easy',
    year: 800,
    yearLabel: '800 CE',
    eventTitle: 'Coronation of Charlemagne as Emperor in Rome',
    region: 'Western Europe',
    question: 'Which Frankish king was crowned Emperor of the Romans by Pope Leo III on Christmas Day in 800 CE?',
    options: ['Charlemagne', 'Otto I', 'Frederick Barbarossa', 'Alfred the Great'],
    answerIndex: 0,
    context:
      'Charlemagne’s realm united much of Western and Central Europe and sparked the Carolingian Renaissance, reviving Latin scholarship and standardized minuscule handwriting.',
  },
  {
    id: 'med-06',
    era: 'medieval',
    difficulty: 'hard',
    year: 830,
    yearLabel: 'c. 830 CE',
    eventTitle: 'Flourishing of Baghdad’s House of Wisdom',
    region: 'Middle East',
    question: 'Under which caliphate did Baghdad’s House of Wisdom flourish as a major center of translation, algebra, and astronomy?',
    options: ['Abbasid Caliphate', 'Umayyad Caliphate', 'Fatimid Caliphate', 'Ottoman Empire'],
    answerIndex: 0,
    context:
      'Backed by Caliph al-Ma’mun, scholars like al-Khwarizmi translated Greek, Persian, and Indian works while pioneering algebra and Hindu-Arabic numerals.',
  },
  {
    id: 'med-07',
    era: 'medieval',
    difficulty: 'hard',
    year: 1054,
    yearLabel: '1054 CE',
    eventTitle: 'East–West Great Schism of Christianity',
    region: 'Europe & Byzantium',
    question: 'What permanent 1054 CE ecclesiastical split divided Christianity into the Roman Catholic Church and the Eastern Orthodox Church?',
    options: ['The Great Schism', 'The Investiture Controversy', 'The Council of Trent', 'The Avignon Papacy'],
    answerIndex: 0,
    context:
      'Mutual excommunications between papal legates in Rome and Patriarch Michael Cerularius in Constantinople formalized centuries of theological, liturgical, and political divergence.',
  },
  {
    id: 'med-08',
    era: 'medieval',
    difficulty: 'easy',
    year: 1066,
    yearLabel: '1066 CE',
    eventTitle: 'Battle of Hastings and Norman Conquest of England',
    region: 'England',
    question: 'Who defeated King Harold Godwinson at the Battle of Hastings in 1066 to become King of England?',
    options: ['William the Conqueror', 'Richard the Lionheart', 'Henry II', 'Edward the Confessor'],
    answerIndex: 0,
    context:
      'Norman rule transformed English feudalism, architecture, and legal administration, infusing Old English with thousands of Norman French words recorded alongside the Domesday survey.',
  },
  {
    id: 'med-09',
    era: 'medieval',
    difficulty: 'medium',
    year: 1095,
    yearLabel: '1095 CE',
    eventTitle: 'Council of Clermont Launching the First Crusade',
    region: 'Europe & Levant',
    question: 'Which pope preached at the Council of Clermont in 1095, igniting the First Crusade to the Eastern Mediterranean?',
    options: ['Pope Urban II', 'Pope Gregory VII', 'Pope Innocent III', 'Pope Leo X'],
    answerIndex: 0,
    context:
      'Responding to a Byzantine plea for aid against Seljuk expansion, the Crusades reshaped Mediterranean trade, Italian maritime republics, and Christian–Muslim political relations.',
  },
  {
    id: 'med-10',
    era: 'medieval',
    difficulty: 'medium',
    year: 1150,
    yearLabel: 'c. 1150 CE',
    eventTitle: 'Completion of Angkor Wat in the Khmer Empire',
    region: 'Southeast Asia',
    question: 'Which Southeast Asian empire constructed the massive temple complex of Angkor Wat in present-day Cambodia?',
    options: ['Khmer Empire', 'Majapahit Empire', 'Srivijaya Empire', 'Chola Empire'],
    answerIndex: 0,
    context:
      'Built under King Suryavarman II initially as a Hindu temple dedicated to Vishnu before transitioning to Buddhist worship, Angkor Wat showcased hydraulic engineering and monumental stonework.',
  },
  {
    id: 'med-11',
    era: 'medieval',
    difficulty: 'easy',
    year: 1206,
    yearLabel: '1206 CE',
    eventTitle: 'Proclamation of Genghis Khan on the Mongolian Steppe',
    region: 'Central Asia',
    question: 'What was the birth name of Genghis Khan, who unified the nomadic tribes of Mongolia in 1206?',
    options: ['Temüjin', 'Kublai', 'Ögedei', 'Timur'],
    answerIndex: 0,
    context:
      'Uniting rival steppe clans under meritocratic military leadership created the largest contiguous land empire in history and ushered in the Pax Mongolica across Eurasian trade routes.',
  },
  {
    id: 'med-12',
    era: 'medieval',
    difficulty: 'easy',
    year: 1215,
    yearLabel: '1215 CE',
    eventTitle: 'Sealing of the Magna Carta at Runnymede',
    region: 'England',
    question: 'Which English king was forced by rebellious barons to seal the Magna Carta at Runnymede in 1215?',
    options: ['King John', 'King Henry VIII', 'King Edward I', 'King Richard III'],
    answerIndex: 0,
    context:
      'By establishing that even the monarch was subject to the law and protecting due process, the Magna Carta became a foundational touchstone for constitutional government.',
  },
  {
    id: 'med-13',
    era: 'medieval',
    difficulty: 'medium',
    year: 1271,
    yearLabel: '1271 CE',
    eventTitle: 'Marco Polo’s Journey Toward Kublai Khan’s Court',
    region: 'Eurasia',
    question: 'Which Venetian merchant departed for Asia in 1271 and later popularized European accounts of Yuan Dynasty China?',
    options: ['Marco Polo', 'Ibn Battuta', 'Amerigo Vespucci', 'Giovanni Caboto'],
    answerIndex: 0,
    context:
      'Marco Polo’s published travels described paper money, coal fuel, postal relays, and thriving Asian cities, inspiring later European cartographers and maritime explorers.',
  },
  {
    id: 'med-14',
    era: 'medieval',
    difficulty: 'medium',
    year: 1324,
    yearLabel: '1324 CE',
    eventTitle: 'Mansa Musa’s Gold-Laden Pilgrimage to Mecca',
    region: 'West Africa',
    question: 'Which wealthy West African empire was ruled by Mansa Musa during his famous 1324 pilgrimage to Mecca?',
    options: ['Mali Empire', 'Songhai Empire', 'Kingdom of Aksum', 'Benin Empire'],
    answerIndex: 0,
    context:
      'Mansa Musa’s lavish gold distribution in Cairo placed Mali prominently on European maps like the Catalan Atlas and funded renowned Islamic centers of learning in Timbuktu.',
  },
  {
    id: 'med-15',
    era: 'medieval',
    difficulty: 'hard',
    year: 1347,
    yearLabel: '1347 CE',
    eventTitle: 'Arrival of the Black Death in Mediterranean Europe',
    region: 'Eurasia',
    question: 'Which bacterium caused the devastating Black Death pandemic that reached Mediterranean ports in 1347?',
    options: ['Yersinia pestis', 'Vibrio cholerae', 'Mycobacterium tuberculosis', 'Variola major'],
    answerIndex: 0,
    context:
      'Spreading along Silk Road and Black Sea shipping lanes, the plague killed roughly a third to half of Europe’s population, causing severe labor shortages that eroded Western serfdom.',
  },
  {
    id: 'med-16',
    era: 'medieval',
    difficulty: 'hard',
    year: 1405,
    yearLabel: '1405 CE',
    eventTitle: 'First Treasure Fleet Voyage of Admiral Zheng He',
    region: 'Indian Ocean',
    question: 'Under which Ming Dynasty emperor did Admiral Zheng He launch seven massive Indian Ocean diplomatic voyages starting in 1405?',
    options: ['Yongle Emperor', 'Hongwu Emperor', 'Wanli Emperor', 'Kangxi Emperor'],
    answerIndex: 0,
    context:
      'Reaching Southeast Asia, India, Arabia, and East Africa, Zheng He’s treasure fleets projected Ming maritime prestige and tribute diplomacy decades before European ships rounded Africa.',
  },

  // ===================== 3. Renaissance & Age of Exploration (1450 – 1750) [16] =====================
  {
    id: 'ren-01',
    era: 'renaissance',
    difficulty: 'easy',
    year: 1453,
    yearLabel: '1453',
    eventTitle: 'Ottoman Conquest of Constantinople',
    region: 'Anatolia',
    question: 'Which Ottoman sultan captured Constantinople in 1453, bringing the Byzantine Empire to an end?',
    options: ['Mehmed II', 'Suleiman the Magnificent', 'Osman I', 'Selim I'],
    answerIndex: 0,
    context:
      'Ottoman control over Eastern Mediterranean overland bottlenecks spurred Western European states to search for direct Atlantic sea routes to Asian spice markets.',
  },
  {
    id: 'ren-02',
    era: 'renaissance',
    difficulty: 'easy',
    year: 1455,
    yearLabel: '1455',
    eventTitle: 'Printing of the Gutenberg 42-Line Bible',
    region: 'Germany',
    question: 'Who introduced mechanical movable metal type printing to Europe in Mainz around 1455?',
    options: ['Johannes Gutenberg', 'Erasmus of Rotterdam', 'Aldus Manutius', 'William Caxton'],
    answerIndex: 0,
    context:
      'Mass-produced books slashed the cost of knowledge, accelerating Renaissance humanism, the Protestant Reformation, and the rapid circulation of scientific findings.',
  },
  {
    id: 'ren-03',
    era: 'renaissance',
    difficulty: 'easy',
    year: 1492,
    yearLabel: '1492',
    eventTitle: 'First Transatlantic Voyage of Christopher Columbus',
    region: 'Atlantic World',
    question: 'Which European monarchs sponsored Christopher Columbus’s 1492 expedition across the Atlantic Ocean?',
    options: [
      'Ferdinand II of Aragon and Isabella I of Castile',
      'King Manuel I of Portugal',
      'King Henry VII of England',
      'King Francis I of France',
    ],
    answerIndex: 0,
    context:
      'Columbus’s landfall in the Caribbean initiated the Columbian Exchange, permanently linking the ecosystems, crops, diseases, and populations of the Eastern and Western Hemispheres.',
  },
  {
    id: 'ren-04',
    era: 'renaissance',
    difficulty: 'hard',
    year: 1494,
    yearLabel: '1494',
    eventTitle: 'Signing of the Treaty of Tordesillas',
    region: 'Iberia & Americas',
    question: 'Which two maritime powers divided newly encountered non-European lands along an Atlantic meridian in the 1494 Treaty of Tordesillas?',
    options: ['Spain and Portugal', 'England and France', 'Portugal and the Dutch Republic', 'Spain and Venice'],
    answerIndex: 0,
    context:
      'Shifting the line westward accidentally placed eastern South America in Portugal’s sphere, explaining why Portuguese became the dominant language of Brazil.',
  },
  {
    id: 'ren-05',
    era: 'renaissance',
    difficulty: 'medium',
    year: 1498,
    yearLabel: '1498',
    eventTitle: 'Vasco da Gama’s Sea Voyage Reaching India',
    region: 'Indian Ocean',
    question: 'Which Portuguese navigator rounded the Cape of Good Hope to reach Calicut, India, by sea in 1498?',
    options: ['Vasco da Gama', 'Bartolomeu Dias', 'Pedro Álvares Cabral', 'Henry the Navigator'],
    answerIndex: 0,
    context:
      'Opening an all-water route between Europe and India bypassed Venetian and Mamluk intermediaries and transformed Portugal into a major Indian Ocean spice-trading power.',
  },
  {
    id: 'ren-06',
    era: 'renaissance',
    difficulty: 'easy',
    year: 1503,
    yearLabel: 'c. 1503',
    eventTitle: 'Leonardo da Vinci Begins Painting the Mona Lisa',
    region: 'Italy',
    question: 'Which Florentine polymath painted the Mona Lisa beginning around 1503 using the smoky sfumato shading technique?',
    options: ['Leonardo da Vinci', 'Michelangelo Buonarroti', 'Raphael Sanzio', 'Sandro Botticelli'],
    answerIndex: 0,
    context:
      'Leonardo fused anatomical observation, optical study, and painterly realism, exemplifying the High Renaissance ideal of uniting empirical science with visual art.',
  },
  {
    id: 'ren-07',
    era: 'renaissance',
    difficulty: 'easy',
    year: 1517,
    yearLabel: '1517',
    eventTitle: 'Martin Luther’s Ninety-Five Theses in Wittenberg',
    region: 'Germany',
    question: 'Which church practice did Martin Luther primarily criticize in his 1517 Ninety-Five Theses?',
    options: ['The sale of indulgences', 'The use of Gothic church architecture', 'The Gregorian calendar reform', 'Monastic bookbinding'],
    answerIndex: 0,
    context:
      'Amplified within weeks by German printing presses, Luther’s challenge fractured Western Christendom into Catholic and Protestant confessions and sparked vernacular Bible translations.',
  },
  {
    id: 'ren-08',
    era: 'renaissance',
    difficulty: 'medium',
    year: 1519,
    yearLabel: '1519',
    eventTitle: 'Launch of the Magellan–Elcano Circumnavigation',
    region: 'Global Oceans',
    question: 'Who commanded the final surviving ship Victoria back to Spain in 1522 after Ferdinand Magellan was killed in the Philippines?',
    options: ['Juan Sebastián Elcano', 'Francis Drake', 'Vasco Núñez de Balboa', 'Hernán Cortés'],
    answerIndex: 0,
    context:
      'Launched in 1519, the three-year voyage achieved the first recorded circumnavigation of the Earth, empirically proving the vastness of the Pacific Ocean.',
  },
  {
    id: 'ren-09',
    era: 'renaissance',
    difficulty: 'medium',
    year: 1521,
    yearLabel: '1521',
    eventTitle: 'Fall of Tenochtitlan and the Aztec Empire',
    region: 'Mesoamerica',
    question: 'Which Aztec capital city fell in 1521 to Hernán Cortés and a coalition of indigenous Mesoamerican allies?',
    options: ['Tenochtitlan', 'Cusco', 'Chichen Itza', 'Teotihuacan'],
    answerIndex: 0,
    context:
      'Aided by rival Tlaxcalan forces and devastating smallpox outbreaks, the conquest replaced the Aztec Triple Alliance with Spanish New Spain and reshaped global silver flows.',
  },
  {
    id: 'ren-10',
    era: 'renaissance',
    difficulty: 'medium',
    year: 1543,
    yearLabel: '1543',
    eventTitle: 'Publication of Copernicus’s Heliocentric Model',
    region: 'Poland',
    question: 'Which Polish astronomer published De revolutionibus orbium coelestium in 1543, placing the Sun rather than the Earth at the center of planetary orbits?',
    options: ['Nicolaus Copernicus', 'Johannes Kepler', 'Tycho Brahe', 'Christiaan Huygens'],
    answerIndex: 0,
    context:
      'Copernicus’s mathematical model challenged fourteen centuries of Ptolemaic geocentric astronomy and became the opening milestone of the Scientific Revolution.',
  },
  {
    id: 'ren-11',
    era: 'renaissance',
    difficulty: 'medium',
    year: 1588,
    yearLabel: '1588',
    eventTitle: 'Defeat of the Spanish Armada',
    region: 'English Channel',
    question: 'Which English monarch ruled when the Royal Navy and North Atlantic storms defeated the Spanish Armada in 1588?',
    options: ['Elizabeth I', 'Mary I', 'James I', 'Henry VIII'],
    answerIndex: 0,
    context:
      'The failure of Philip II’s invasion fleet safeguarded Protestant England and accelerated the rise of English and Dutch maritime challenges to Habsburg dominance.',
  },
  {
    id: 'ren-12',
    era: 'renaissance',
    difficulty: 'hard',
    year: 1600,
    yearLabel: '1600',
    eventTitle: 'Battle of Sekigahara Establishing Tokugawa Dominance',
    region: 'Japan',
    question: 'Which warlord won the decisive Battle of Sekigahara in 1600, ushering in more than 250 years of Edo-period shogunate rule in Japan?',
    options: ['Tokugawa Ieyasu', 'Oda Nobunaga', 'Toyotomi Hideyoshi', 'Minamoto no Yoritomo'],
    answerIndex: 0,
    context:
      'Victory at Sekigahara ended Japan’s Warring States turmoil and produced a stable, urbanized society under the Tokugawa Shogunate with tightly regulated foreign trade.',
  },
  {
    id: 'ren-13',
    era: 'renaissance',
    difficulty: 'hard',
    year: 1602,
    yearLabel: '1602',
    eventTitle: 'Founding of the Dutch East India Company (VOC)',
    region: 'Netherlands & Asia',
    question: 'Which chartered trading company founded in 1602 is widely regarded as the first publicly traded multinational corporation?',
    options: [
      'Dutch East India Company (VOC)',
      'British East India Company',
      'Hudson’s Bay Company',
      'French Mississippi Company',
    ],
    answerIndex: 0,
    context:
      'By issuing transferable shares traded on the Amsterdam Stock Exchange, the VOC pooled immense capital to dominate seventeenth-century Asian spice trade.',
  },
  {
    id: 'ren-14',
    era: 'renaissance',
    difficulty: 'medium',
    year: 1610,
    yearLabel: '1610',
    eventTitle: 'Galileo’s Discovery of Jupiter’s Four Largest Moons',
    region: 'Italy',
    question: 'What celestial discovery did Galileo Galilei announce in his 1610 treatise Sidereus Nuncius using an improved telescope?',
    options: [
      'Four moons orbiting Jupiter',
      'The rings of Uranus',
      'Halley’s Comet return period',
      'The discovery of Neptune',
    ],
    answerIndex: 0,
    context:
      'Observing moons orbiting another planet directly disproved the ancient dogma that every heavenly body revolved exclusively around Earth.',
  },
  {
    id: 'ren-15',
    era: 'renaissance',
    difficulty: 'hard',
    year: 1648,
    yearLabel: '1648',
    eventTitle: 'Peace of Westphalia Ending the Thirty Years’ War',
    region: 'Central Europe',
    question: 'Which 1648 series of treaties ended the Thirty Years’ War and formalized the principle of territorial state sovereignty in Europe?',
    options: ['Peace of Westphalia', 'Treaty of Utrecht', 'Peace of Augsburg', 'Treaty of Westphalia-Vienna'],
    answerIndex: 0,
    context:
      'After devastating Central Europe, the Peace of Westphalia recognized equal legal standing among sovereign states and curtailed religious warfare between European powers.',
  },
  {
    id: 'ren-16',
    era: 'renaissance',
    difficulty: 'hard',
    year: 1687,
    yearLabel: '1687',
    eventTitle: 'Publication of Isaac Newton’s Principia Mathematica',
    region: 'England',
    question: 'Which 1687 scientific landmark unified terrestrial mechanics and planetary motion through three laws of motion and universal gravitation?',
    options: [
      'Philosophiæ Naturalis Principia Mathematica',
      'Dialogue Concerning the Two Chief World Systems',
      'Micrographia',
      'Novum Organum',
    ],
    answerIndex: 0,
    context:
      'Isaac Newton’s mathematical synthesis showed that a single set of physical laws governed falling apples and orbiting comets alike, anchoring Enlightenment rationalism.',
  },

  // ===================== 4. Industrial Revolution & Revolutions (1750 – 1914) [16] =====================
  {
    id: 'ind-01',
    era: 'industrial',
    difficulty: 'easy',
    year: 1769,
    yearLabel: '1769',
    eventTitle: 'James Watt’s Separate-Condenser Steam Engine Patent',
    region: 'Britain',
    question: 'Which Scottish inventor patented the separate condenser in 1769, dramatically boosting steam engine fuel efficiency?',
    options: ['James Watt', 'Richard Arkwright', 'George Stephenson', 'Michael Faraday'],
    answerIndex: 0,
    context:
      'Watt’s design cut coal consumption by roughly two-thirds, allowing factories to move away from river waterwheels into growing industrial cities.',
  },
  {
    id: 'ind-02',
    era: 'industrial',
    difficulty: 'easy',
    year: 1776,
    yearLabel: '1776',
    eventTitle: 'Adoption of the U.S. Declaration of Independence',
    region: 'North America',
    question: 'Who served as the principal author of the 1776 United States Declaration of Independence?',
    options: ['Thomas Jefferson', 'James Madison', 'Alexander Hamilton', 'John Jay'],
    answerIndex: 0,
    context:
      'Drawing on Enlightenment concepts of natural rights and consent of the governed, the declaration inspired anti-colonial and republican movements across the Atlantic world.',
  },
  {
    id: 'ind-03',
    era: 'industrial',
    difficulty: 'easy',
    year: 1789,
    yearLabel: '1789',
    eventTitle: 'Storming of the Bastille in Paris',
    region: 'France',
    question: 'Which Paris fortress-prison was stormed on July 14, 1789, becoming the iconic flashpoint of the French Revolution?',
    options: ['The Bastille', 'The Conciergerie', 'The Louvre', 'Château de Vincennes'],
    answerIndex: 0,
    context:
      'Driven by fiscal crisis, bread shortages, and demands for political representation, the uprising abolished feudal privileges and produced the Declaration of the Rights of Man and of the Citizen.',
  },
  {
    id: 'ind-04',
    era: 'industrial',
    difficulty: 'medium',
    year: 1796,
    yearLabel: '1796',
    eventTitle: 'Edward Jenner’s First Smallpox Vaccination',
    region: 'England',
    question: 'Which English physician demonstrated in 1796 that inoculating with mild cowpox conferred immunity against deadly smallpox?',
    options: ['Edward Jenner', 'Louis Pasteur', 'Robert Koch', 'Joseph Lister'],
    answerIndex: 0,
    context:
      'Jenner’s empirical vaccine work launched modern immunology and set humanity on a 184-year path toward the total global eradication of smallpox.',
  },
  {
    id: 'ind-05',
    era: 'industrial',
    difficulty: 'medium',
    year: 1804,
    yearLabel: '1804',
    eventTitle: 'Proclamation of Haitian Independence',
    region: 'Caribbean',
    question: 'Which Caribbean nation declared independence in 1804 as the world’s first sovereign republic established by formerly enslaved people?',
    options: ['Haiti', 'Jamaica', 'Cuba', 'Barbados'],
    answerIndex: 0,
    context:
      'Following the revolution initiated by Toussaint Louverture and completed under Jean-Jacques Dessalines, Haitian independence shook Atlantic plantation empires and accelerated the Louisiana Purchase.',
  },
  {
    id: 'ind-06',
    era: 'industrial',
    difficulty: 'easy',
    year: 1815,
    yearLabel: '1815',
    eventTitle: 'Battle of Waterloo and Final Defeat of Napoleon',
    region: 'Belgium',
    question: 'At which 1815 battle in present-day Belgium did British and Prussian allied forces finally defeat Napoleon Bonaparte?',
    options: ['Battle of Waterloo', 'Battle of Austerlitz', 'Battle of Trafalgar', 'Battle of Borodino'],
    answerIndex: 0,
    context:
      'Napoleon’s defeat ended two decades of Napoleonic Wars and ushered in the Congress of Vienna balance-of-power settlement across nineteenth-century Europe.',
  },
  {
    id: 'ind-07',
    era: 'industrial',
    difficulty: 'hard',
    year: 1825,
    yearLabel: '1825',
    eventTitle: 'Opening of the Stockton and Darlington Steam Railway',
    region: 'Britain',
    question: 'Which pioneering railway opened in northern England in 1825 as the world’s first public line to use steam locomotives?',
    options: [
      'Stockton and Darlington Railway',
      'Trans-Siberian Railway',
      'Baltimore and Ohio Railroad',
      'Orient Express',
    ],
    answerIndex: 0,
    context:
      'Engineered by George Stephenson, steam rail transport shrank overland travel times, unified national markets, and created standard clock time zones.',
  },
  {
    id: 'ind-08',
    era: 'industrial',
    difficulty: 'hard',
    year: 1833,
    yearLabel: '1833',
    eventTitle: 'British Slavery Abolition Act',
    region: 'British Empire',
    question: 'In which year did the British Parliament pass the Slavery Abolition Act outlawing chattel slavery across most of the British Empire?',
    options: ['1833', '1807', '1848', '1865'],
    answerIndex: 0,
    context:
      'Building on the 1807 Slave Trade Act, persistent abolitionist campaigns and Caribbean uprisings forced legislative emancipation across British colonies starting in 1834.',
  },
  {
    id: 'ind-09',
    era: 'industrial',
    difficulty: 'medium',
    year: 1844,
    yearLabel: '1844',
    eventTitle: 'First Long-Distance Electric Telegraph Message',
    region: 'United States',
    question: 'Which inventor sent the historic 1844 electric telegraph message "What hath God wrought" between Washington, D.C. and Baltimore?',
    options: ['Samuel Morse', 'Alexander Graham Bell', 'Guglielmo Marconi', 'Thomas Edison'],
    answerIndex: 0,
    context:
      'Separating communication speed from physical travel for the first time, the telegraph transformed journalism, railway dispatch, diplomacy, and global finance.',
  },
  {
    id: 'ind-10',
    era: 'industrial',
    difficulty: 'easy',
    year: 1859,
    yearLabel: '1859',
    eventTitle: 'Publication of Charles Darwin’s On the Origin of Species',
    region: 'Britain',
    question: 'What mechanism did Charles Darwin propose in his 1859 book On the Origin of Species to explain how species evolve over time?',
    options: ['Natural selection', 'Spontaneous generation', 'Plate tectonics', 'Inheritance of acquired habits'],
    answerIndex: 0,
    context:
      'Synthesizing observations from his HMS Beagle voyage, Darwin’s theory unified biology around common descent and adaptive variation.',
  },
  {
    id: 'ind-11',
    era: 'industrial',
    difficulty: 'medium',
    year: 1868,
    yearLabel: '1868',
    eventTitle: 'Beginning of the Meiji Restoration in Japan',
    region: 'Japan',
    question: 'Which 1868 political transformation ended shogunate rule and launched Japan’s rapid industrialization and constitutional modernization?',
    options: ['The Meiji Restoration', 'The Taika Reforms', 'The Heian Period', 'The Boxer Movement'],
    answerIndex: 0,
    context:
      'To preserve sovereignty against Western imperial pressure, Meiji reformers abolished samurai stipends, built railways and public schools, and adopted modern industry within a generation.',
  },
  {
    id: 'ind-12',
    era: 'industrial',
    difficulty: 'medium',
    year: 1869,
    yearLabel: '1869',
    eventTitle: 'Official Opening of the Suez Canal',
    region: 'Egypt',
    question: 'Which two bodies of water were directly connected when Egypt’s Suez Canal opened to maritime traffic in 1869?',
    options: [
      'The Mediterranean Sea and the Red Sea',
      'The Atlantic Ocean and the Pacific Ocean',
      'The Black Sea and the Caspian Sea',
      'The Persian Gulf and the Indian Ocean',
    ],
    answerIndex: 0,
    context:
      'Cutting thousands of kilometers off the voyage between Europe and Asia, the canal reshaped global steamship commerce and intensified European competition over Northeast Africa.',
  },
  {
    id: 'ind-13',
    era: 'industrial',
    difficulty: 'hard',
    year: 1871,
    yearLabel: '1871',
    eventTitle: 'Unification of the German Empire at Versailles',
    region: 'Central Europe',
    question: 'Which Prussian chancellor orchestrated the wars and diplomacy that proclaimed a unified German Empire in 1871?',
    options: ['Otto von Bismarck', 'Klemens von Metternich', 'Camillo di Cavour', 'Frederick the Great'],
    answerIndex: 0,
    context:
      'Following victory in the Franco-Prussian War, German unification created a formidable industrial and military power in Central Europe, reshaping the alliance system before 1914.',
  },
  {
    id: 'ind-14',
    era: 'industrial',
    difficulty: 'hard',
    year: 1884,
    yearLabel: '1884',
    eventTitle: 'Berlin Conference Partitioning Africa',
    region: 'Europe & Africa',
    question: 'What was the primary outcome of the 1884–1885 Berlin Conference convened by European powers without African representation?',
    options: [
      'Formalized rules for European colonial claims during the Scramble for Africa',
      'Established an independent African customs union',
      'Ended the Crimean War',
      'Created the International Court of Justice',
    ],
    answerIndex: 0,
    context:
      'Arbitrary colonial borders drawn without regard to linguistic or ethnic communities accelerated resource extraction and left lasting geopolitical challenges after independence.',
  },
  {
    id: 'ind-15',
    era: 'industrial',
    difficulty: 'hard',
    year: 1893,
    yearLabel: '1893',
    eventTitle: 'New Zealand Grants National Women’s Suffrage',
    region: 'Oceania',
    question: 'Which self-governing country became the first in the world to grant all adult women the right to vote in national elections in 1893?',
    options: ['New Zealand', 'Finland', 'United Kingdom', 'Sweden'],
    answerIndex: 0,
    context:
      'Driven by Kate Sheppard’s massive nationwide petition, New Zealand’s Electoral Act of 1893 energized global women’s suffrage movements across Europe and the Americas.',
  },
  {
    id: 'ind-16',
    era: 'industrial',
    difficulty: 'medium',
    year: 1903,
    yearLabel: '1903',
    eventTitle: 'Wright Brothers’ First Powered Airplane Flight',
    region: 'United States',
    question: 'Near which North Carolina town did Orville and Wilbur Wright achieve the first controlled, sustained powered airplane flight in December 1903?',
    options: ['Kitty Hawk', 'Dayton', 'Charleston', 'Savannah'],
    answerIndex: 0,
    context:
      'Combining three-axis aerodynamic control with a lightweight aluminum engine, the twelve-second flight launched global aviation and transformed twentieth-century travel and warfare.',
  },

  // ===================== 5. Modern World History (1914 – Present) [16] =====================
  {
    id: 'mod-01',
    era: 'modern',
    difficulty: 'easy',
    year: 1914,
    yearLabel: '1914',
    eventTitle: 'Assassination in Sarajevo Triggering World War I',
    region: 'Europe',
    question: 'The June 1914 assassination of which Austro-Hungarian heir in Sarajevo triggered the diplomatic crisis leading to World War I?',
    options: ['Archduke Franz Ferdinand', 'Kaiser Wilhelm II', 'Tsar Nicholas II', 'Emperor Franz Joseph'],
    answerIndex: 0,
    context:
      'Interlocking European military alliances turned a regional Balkan crisis into industrialized global warfare that toppled four empires and redrew the map of Europe and the Middle East.',
  },
  {
    id: 'mod-02',
    era: 'modern',
    difficulty: 'medium',
    year: 1917,
    yearLabel: '1917',
    eventTitle: 'Russian Revolution Ending Romanov Rule',
    region: 'Russia',
    question: 'Which political faction led by Vladimir Lenin seized power during the October phase of the 1917 Russian Revolution?',
    options: ['The Bolsheviks', 'The Mensheviks', 'The Kadets', 'The Decembrists'],
    answerIndex: 0,
    context:
      'Wartime collapse and food riots toppled Tsar Nicholas II in February, and the subsequent Bolshevik seizure of power created the world’s first Marxist-Leninist state.',
  },
  {
    id: 'mod-03',
    era: 'modern',
    difficulty: 'medium',
    year: 1928,
    yearLabel: '1928',
    eventTitle: 'Alexander Fleming’s Discovery of Penicillin',
    region: 'Britain',
    question: 'Which Scottish bacteriologist noticed a bacteria-killing mold in a petri dish in 1928, leading to the discovery of penicillin?',
    options: ['Alexander Fleming', 'Jonas Salk', 'Rosalind Franklin', 'Paul Ehrlich'],
    answerIndex: 0,
    context:
      'Later purified for mass production by Howard Florey and Ernst Chain during World War II, penicillin ushered in the antibiotic era and saved hundreds of millions of lives.',
  },
  {
    id: 'mod-04',
    era: 'modern',
    difficulty: 'easy',
    year: 1929,
    yearLabel: '1929',
    eventTitle: 'Wall Street Crash Triggering the Great Depression',
    region: 'Global Economy',
    question: 'Which October 1929 financial collapse in New York signaled the onset of the worldwide Great Depression?',
    options: ['The Wall Street Stock Market Crash', 'The Bretton Woods Breakdown', 'The Tulip Mania Crash', 'The South Sea Bubble'],
    answerIndex: 0,
    context:
      'Speculative leverage, bank failures, and retaliatory trade tariffs caused global output and employment to plunge, reshaping macroeconomic policy and social safety nets.',
  },
  {
    id: 'mod-05',
    era: 'modern',
    difficulty: 'easy',
    year: 1945,
    yearLabel: '1945',
    eventTitle: 'Founding of the United Nations',
    region: 'Global Diplomacy',
    question: 'In which city was the United Nations Charter signed by 50 founding nations in June 1945?',
    options: ['San Francisco', 'Geneva', 'New York', 'London'],
    answerIndex: 0,
    context:
      'Created in the wake of World War II to replace the League of Nations, the UN established permanent forums for peacekeeping, international law, and humanitarian cooperation.',
  },
  {
    id: 'mod-06',
    era: 'modern',
    difficulty: 'medium',
    year: 1947,
    yearLabel: '1947',
    eventTitle: 'Independence and Partition of India and Pakistan',
    region: 'South Asia',
    question: 'In August 1947, the end of British colonial rule in South Asia resulted in the creation of which two independent dominions?',
    options: ['India and Pakistan', 'India and Sri Lanka', 'Pakistan and Afghanistan', 'India and Nepal'],
    answerIndex: 0,
    context:
      'Ending nearly two centuries of British rule accelerated post-war decolonization across Asia and Africa, though rapid partition triggered one of history’s largest mass migrations.',
  },
  {
    id: 'mod-07',
    era: 'modern',
    difficulty: 'hard',
    year: 1948,
    yearLabel: '1948',
    eventTitle: 'Adoption of the Universal Declaration of Human Rights',
    region: 'Global Diplomacy',
    question: 'Who chaired the UN committee that drafted the 1948 Universal Declaration of Human Rights?',
    options: ['Eleanor Roosevelt', 'Dag Hammarskjöld', 'Winston Churchill', 'Trygve Lie'],
    answerIndex: 0,
    context:
      'Adopted by the UN General Assembly in Paris after the atrocities of World War II, the 30-article declaration set the foundational global benchmark for civil and political rights.',
  },
  {
    id: 'mod-08',
    era: 'modern',
    difficulty: 'hard',
    year: 1955,
    yearLabel: '1955',
    eventTitle: 'Bandung Conference of Asian and African Nations',
    region: 'Indonesia',
    question: 'Which 1955 summit in Indonesia brought together 29 newly independent Asian and African states and inspired the Non-Aligned Movement?',
    options: ['The Bandung Conference', 'The Yalta Conference', 'The Helsinki Accords', 'The Potsdam Conference'],
    answerIndex: 0,
    context:
      'Promoting anti-colonial solidarity and peaceful coexistence, the Bandung Conference gave newly independent nations a collective diplomatic voice outside Cold War superpower blocs.',
  },
  {
    id: 'mod-09',
    era: 'modern',
    difficulty: 'easy',
    year: 1957,
    yearLabel: '1957',
    eventTitle: 'Launch of Sputnik 1 Opening the Space Age',
    region: 'Orbit / USSR',
    question: 'What was the name of the first artificial Earth satellite launched by the Soviet Union in October 1957?',
    options: ['Sputnik 1', 'Vostok 1', 'Explorer 1', 'Luna 2'],
    answerIndex: 0,
    context:
      'Sputnik 1’s orbital radio beeps ignited the Cold War Space Race, spurring massive investments in rocketry, satellite communications, and STEM education worldwide.',
  },
  {
    id: 'mod-10',
    era: 'modern',
    difficulty: 'medium',
    year: 1962,
    yearLabel: '1962',
    eventTitle: 'Cuban Missile Crisis Cold War Standoff',
    region: 'Caribbean / Global',
    question: 'Which 13-day standoff in October 1962 brought the United States and the Soviet Union closest to nuclear war?',
    options: ['Cuban Missile Crisis', 'Berlin Airlift', 'Suez Crisis', 'Korean Armistice Crisis'],
    answerIndex: 0,
    context:
      'Resolved through back-channel diplomacy between John F. Kennedy and Nikita Khrushchev, the crisis led to the Moscow–Washington hotline and the 1963 Partial Nuclear Test Ban Treaty.',
  },
  {
    id: 'mod-11',
    era: 'modern',
    difficulty: 'easy',
    year: 1969,
    yearLabel: '1969',
    eventTitle: 'Apollo 11 First Crewed Moon Landing',
    region: 'Moon / USA',
    question: 'Which Apollo 11 astronaut became the first human to step onto the lunar surface on July 20, 1969?',
    options: ['Neil Armstrong', 'Buzz Aldrin', 'Michael Collins', 'Yuri Gagarin'],
    answerIndex: 0,
    context:
      'Watched on television by an estimated hundreds of millions around the globe, Apollo 11 achieved President Kennedy’s lunar goal and catalyzed advances in integrated circuits and computing.',
  },
  {
    id: 'mod-12',
    era: 'modern',
    difficulty: 'hard',
    year: 1980,
    yearLabel: '1980',
    eventTitle: 'World Health Assembly Declares Smallpox Eradicated',
    region: 'Global Health',
    question: 'Which deadly viral disease became the first human disease officially declared globally eradicated by the World Health Assembly in 1980?',
    options: ['Smallpox', 'Polio', 'Measles', 'Malaria'],
    answerIndex: 0,
    context:
      'Achieved through coordinated international ring vaccination even during Cold War tensions, smallpox eradication stands as a landmark triumph of global public health.',
  },
  {
    id: 'mod-13',
    era: 'modern',
    difficulty: 'medium',
    year: 1989,
    yearLabel: '1989',
    eventTitle: 'Fall of the Berlin Wall',
    region: 'Germany',
    question: 'On November 9, 1989, the opening of which Cold War barrier paved the way for German reunification?',
    options: ['The Berlin Wall', 'The Demilitarized Zone', 'The Maginot Line', 'The Siegfried Line'],
    answerIndex: 0,
    context:
      'Triggered by peaceful civic protests across Eastern Europe and a misspoken East German travel announcement, the wall’s fall symbolized the imminent collapse of the Iron Curtain.',
  },
  {
    id: 'mod-14',
    era: 'modern',
    difficulty: 'medium',
    year: 1991,
    yearLabel: '1991',
    eventTitle: 'Dissolution of the Soviet Union',
    region: 'Eurasia',
    question: 'How many independent republics emerged when the Soviet Union formally dissolved in December 1991?',
    options: ['15', '12', '10', '18'],
    answerIndex: 0,
    context:
      'Economic stagnation, nationalist movements, and Mikhail Gorbachev’s glasnost and perestroika reforms ended the 45-year bipolar Cold War order.',
  },
  {
    id: 'mod-15',
    era: 'modern',
    difficulty: 'hard',
    year: 1994,
    yearLabel: '1994',
    eventTitle: 'South Africa’s First Multiracial Democratic Election',
    region: 'South Africa',
    question: 'Who was elected president in South Africa’s first fully multiracial democratic election in April 1994, formally ending apartheid?',
    options: ['Nelson Mandela', 'Desmond Tutu', 'Thabo Mbeki', 'Steve Biko'],
    answerIndex: 0,
    context:
      'After decades of anti-apartheid resistance and international sanctions, the peaceful democratic transition established a constitutional republic and Truth and Reconciliation Commission.',
  },
  {
    id: 'mod-16',
    era: 'modern',
    difficulty: 'hard',
    year: 2015,
    yearLabel: '2015',
    eventTitle: 'Adoption of the Paris Climate Agreement',
    region: 'Global Diplomacy',
    question: 'Which 2015 international treaty committed nearly all nations to pursue efforts to limit global warming well below 2°C above pre-industrial levels?',
    options: ['The Paris Agreement', 'The Kyoto Protocol', 'The Montreal Protocol', 'The Rio Earth Charter'],
    answerIndex: 0,
    context:
      'Adopted at COP21 by 196 parties, the Paris Agreement introduced nationally determined climate pledges updated in five-year cycles to accelerate global decarbonization.',
  },
] as const;

export interface BuildQuizRoundParams {
  eras: readonly HistoryEraId[];
  difficulty: 'all' | HistoryDifficulty;
  count: number;
  excludeIds: ReadonlySet<string>;
}

export interface BuildQuizRoundResult {
  questions: ShuffledHistoryQuestion[];
  recycledDeck: boolean;
}

export function filterHistoryPool(
  eras: readonly HistoryEraId[],
  difficulty: 'all' | HistoryDifficulty,
): HistoryTriviaItem[] {
  const eraSet = new Set(eras);
  return HISTORY_TRIVIA_BANK.filter(
    (item) => eraSet.has(item.era) && (difficulty === 'all' || item.difficulty === difficulty),
  );
}

/**
 * Draw without replacement using Web Crypto Fisher-Yates shuffle,
 * plus independent A–D option order shuffle per question.
 */
export function buildShuffledHistoryRound({
  eras,
  difficulty,
  count,
  excludeIds,
}: BuildQuizRoundParams): BuildQuizRoundResult {
  const pool = filterHistoryPool(eras, difficulty);
  if (pool.length === 0) {
    return { questions: [], recycledDeck: false };
  }

  const targetCount = Math.min(Math.max(1, count), pool.length);
  const unseen = pool.filter((item) => !excludeIds.has(item.id));
  let selected: HistoryTriviaItem[] = [];
  let recycledDeck = false;

  if (unseen.length >= targetCount) {
    selected = shuffle(unseen).slice(0, targetCount);
  } else {
    recycledDeck = unseen.length < targetCount && excludeIds.size > 0;
    const shuffledUnseen = shuffle(unseen);
    const needed = targetCount - shuffledUnseen.length;
    const seen = pool.filter((item) => excludeIds.has(item.id));
    const refill = shuffle(seen).slice(0, needed);
    selected = [...shuffledUnseen, ...refill];
  }

  const questions: ShuffledHistoryQuestion[] = selected.map((item) => {
    const indexed = item.options.map((text, idx) => ({
      text,
      isCorrect: idx === item.answerIndex,
    }));
    const permuted = shuffle(indexed);
    const correctOptionIndex = permuted.findIndex((opt) => opt.isCorrect);

    return {
      id: item.id,
      era: item.era,
      difficulty: item.difficulty,
      year: item.year,
      yearLabel: item.yearLabel,
      eventTitle: item.eventTitle,
      region: item.region,
      question: item.question,
      options: permuted.map((opt) => opt.text),
      correctOptionIndex: correctOptionIndex >= 0 ? correctOptionIndex : 0,
      context: item.context,
    };
  });

  return { questions, recycledDeck };
}

export interface BuildTimelineRoundParams {
  eras: readonly HistoryEraId[];
  difficulty: 'all' | HistoryDifficulty;
  setCount: number;
  excludeIds: ReadonlySet<string>;
}

export interface BuildTimelineRoundResult {
  sets: TimelineChallengeSet[];
  recycledDeck: boolean;
}

/**
 * Draw sets of 4 historical events with strictly distinct years via Web Crypto Fisher-Yates shuffle.
 */
export function buildTimelineChallengeRound({
  eras,
  difficulty,
  setCount,
  excludeIds,
}: BuildTimelineRoundParams): BuildTimelineRoundResult {
  const pool = filterHistoryPool(eras, difficulty);
  if (pool.length < 4) {
    return { sets: [], recycledDeck: false };
  }

  const targetSets = Math.max(1, setCount);
  const sets: TimelineChallengeSet[] = [];
  let recycledDeck = false;

  // Working unseen queue prioritized first; refill from full pool when needed
  let workingUnseen = shuffle(pool.filter((item) => !excludeIds.has(item.id)));
  let workingSeen = shuffle(pool.filter((item) => excludeIds.has(item.id)));

  for (let s = 0; s < targetSets; s++) {
    const chosen: HistoryTriviaItem[] = [];
    const usedYears = new Set<number>();
    const chosenIds = new Set<string>();

    const takeFrom = (source: HistoryTriviaItem[]): HistoryTriviaItem[] => {
      const remaining: HistoryTriviaItem[] = [];
      for (const item of source) {
        if (chosen.length < 4 && !usedYears.has(item.year) && !chosenIds.has(item.id)) {
          chosen.push(item);
          usedYears.add(item.year);
          chosenIds.add(item.id);
        } else {
          remaining.push(item);
        }
      }
      return remaining;
    };

    workingUnseen = takeFrom(workingUnseen);

    if (chosen.length < 4) {
      if (excludeIds.size > 0 || s > 0) {
        recycledDeck = true;
      }
      workingSeen = takeFrom(workingSeen);
    }

    if (chosen.length < 4) {
      // Fresh full-pool shuffle fallback when setCount * 4 exceeds pool size
      recycledDeck = true;
      const fresh = shuffle(pool);
      takeFrom(fresh);
    }

    if (chosen.length === 4) {
      const chronological = [...chosen].sort((a, b) => a.year - b.year);
      let presentation = shuffle(chosen);
      // Avoid presenting events already in exact chronological order when possible
      const alreadySorted = presentation.every((ev, idx) => ev.id === chronological[idx].id);
      if (alreadySorted && presentation.length === 4) {
        presentation = [presentation[1], presentation[0], presentation[3], presentation[2]];
      }
      sets.push({
        id: `tl-${s + 1}-${chronological.map((e) => e.id).join('_')}`,
        events: presentation,
        chronological,
      });
    }
  }

  return { sets, recycledDeck };
}
