import { shuffle } from '@/utils/random';

export type GeographyTopicId =
  | 'mountainsRivers'
  | 'climateLandforms'
  | 'worldLandmarks'
  | 'humanBorders'
  | 'oceansStraits'
  | 'flagsCapitals';

export type TriviaDifficulty = 'easy' | 'medium' | 'hard';

export interface GeographyQuestion {
  id: string;
  topic: GeographyTopicId;
  difficulty: TriviaDifficulty;
  question: string;
  options: readonly [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  fact: string;
}

export interface ShuffledGeographyQuestion {
  id: string;
  topic: GeographyTopicId;
  difficulty: TriviaDifficulty;
  question: string;
  options: string[];
  correctOptionIndex: number;
  fact: string;
}

export const GEOGRAPHY_TOPICS: readonly GeographyTopicId[] = [
  'mountainsRivers',
  'climateLandforms',
  'worldLandmarks',
  'humanBorders',
  'oceansStraits',
  'flagsCapitals',
] as const;

export const TRIVIA_DIFFICULTIES: readonly TriviaDifficulty[] = ['easy', 'medium', 'hard'] as const;

export const GEOGRAPHY_TRIVIA_QUESTIONS: readonly GeographyQuestion[] = [
  // ===================== Mountains & Rivers (12) =====================
  {
    id: 'mr-e1',
    topic: 'mountainsRivers',
    difficulty: 'easy',
    question: 'Which mountain is the highest peak above sea level on Earth?',
    options: ['Mount Everest', 'K2', 'Kangchenjunga', 'Mount Kilimanjaro'],
    answerIndex: 0,
    fact: 'Mount Everest reaches 8,848.86 meters above sea level on the border between Nepal and the Tibet Autonomous Region of China.',
  },
  {
    id: 'mr-e2',
    topic: 'mountainsRivers',
    difficulty: 'easy',
    question: 'Which river carries the largest volume of water of any river on Earth?',
    options: ['Amazon River', 'Nile River', 'Mississippi River', 'Yangtze River'],
    answerIndex: 0,
    fact: 'The Amazon River discharges roughly one-fifth of all river flow entering Earth’s oceans as it winds across northern South America.',
  },
  {
    id: 'mr-e3',
    topic: 'mountainsRivers',
    difficulty: 'easy',
    question: 'Which mountain range forms a traditional geographic boundary between Europe and Asia?',
    options: ['Ural Mountains', 'Alps', 'Carpathian Mountains', 'Pyrenees'],
    answerIndex: 0,
    fact: 'Running north to south through western Russia and Kazakhstan, the Ural Mountains span about 2,500 kilometers.',
  },
  {
    id: 'mr-e4',
    topic: 'mountainsRivers',
    difficulty: 'easy',
    question: 'Which major African river flows northward through Egypt into the Mediterranean Sea?',
    options: ['Nile River', 'Niger River', 'Zambezi River', 'Limpopo River'],
    answerIndex: 0,
    fact: 'Fed by the White Nile and Blue Nile, the Nile River passes through eleven African nations before forming its broad Mediterranean delta.',
  },
  {
    id: 'mr-m1',
    topic: 'mountainsRivers',
    difficulty: 'medium',
    question: 'What is the highest freestanding mountain and tallest peak in Africa?',
    options: ['Mount Kilimanjaro', 'Mount Kenya', 'Mount Meru', 'Ras Dashen'],
    answerIndex: 0,
    fact: 'Located in northeastern Tanzania, Mount Kilimanjaro rises to 5,895 meters as a dormant stratovolcano with three volcanic cones.',
  },
  {
    id: 'mr-m2',
    topic: 'mountainsRivers',
    difficulty: 'medium',
    question: 'Which continental mountain range is the longest above sea level on Earth?',
    options: ['Andes Mountains', 'Rocky Mountains', 'Himalayas', 'Great Dividing Range'],
    answerIndex: 0,
    fact: 'The Andes stretch approximately 7,000 kilometers along South America’s western coast across seven countries from Venezuela to Chile and Argentina.',
  },
  {
    id: 'mr-m3',
    topic: 'mountainsRivers',
    difficulty: 'medium',
    question: 'Which European river flows through or borders ten countries, more than any other river in the world?',
    options: ['Danube River', 'Rhine River', 'Volga River', 'Elbe River'],
    answerIndex: 0,
    fact: 'Rising in Germany’s Black Forest and emptying into the Black Sea, the Danube passes through four national capitals: Vienna, Bratislava, Budapest, and Belgrade.',
  },
  {
    id: 'mr-m4',
    topic: 'mountainsRivers',
    difficulty: 'medium',
    question: 'What is the highest mountain peak in North America?',
    options: ['Denali', 'Mount Logan', 'Pico de Orizaba', 'Mount Rainier'],
    answerIndex: 0,
    fact: 'Located in the Alaska Range, Denali stands 6,190 meters above sea level and has one of the greatest base-to-peak rises on land.',
  },
  {
    id: 'mr-h1',
    topic: 'mountainsRivers',
    difficulty: 'hard',
    question: 'Measured from its underwater base on the ocean floor to its summit, which mountain is the tallest on Earth?',
    options: ['Mauna Kea', 'Mount Everest', 'Mount Chimborazo', 'Ojos del Salado'],
    answerIndex: 0,
    fact: 'Hawaii’s Mauna Kea rises roughly 10,200 meters from the Pacific seabed, even though only 4,207 meters sit above sea level.',
  },
  {
    id: 'mr-h2',
    topic: 'mountainsRivers',
    difficulty: 'hard',
    question: 'Which major river is the only one in the world to cross the Equator twice?',
    options: ['Congo River', 'Amazon River', 'Nile River', 'Mekong River'],
    answerIndex: 0,
    fact: 'The Congo River arcs northward across the Equator near Kisangani and curves back southward across it before emptying into the Atlantic Ocean.',
  },
  {
    id: 'mr-h3',
    topic: 'mountainsRivers',
    difficulty: 'hard',
    question: 'Which is the longest river located entirely within a single country?',
    options: ['Yangtze River', 'Mississippi River', 'Murray River', 'Volga River'],
    answerIndex: 0,
    fact: 'Flowing roughly 6,300 kilometers from the Tibetan Plateau to Shanghai on the East China Sea, the Yangtze is Asia’s longest river.',
  },
  {
    id: 'mr-h4',
    topic: 'mountainsRivers',
    difficulty: 'hard',
    question: 'Which summit lies farthest from the center of the Earth due to the planet’s equatorial bulge?',
    options: ['Mount Chimborazo', 'Mount Everest', 'Aconcagua', 'Huascarán'],
    answerIndex: 0,
    fact: 'Because Earth bulges at the Equator, Ecuador’s Mount Chimborazo (6,263 m) sits about 2.1 kilometers farther from Earth’s center than Everest.',
  },

  // ===================== Climate & Landforms (12) =====================
  {
    id: 'cl-e1',
    topic: 'climateLandforms',
    difficulty: 'easy',
    question: 'Which is the largest hot desert in the world?',
    options: ['Sahara Desert', 'Arabian Desert', 'Gobi Desert', 'Kalahari Desert'],
    answerIndex: 0,
    fact: 'Spanning roughly 9.2 million square kilometers across North Africa, the Sahara covers parts of eleven countries.',
  },
  {
    id: 'cl-e2',
    topic: 'climateLandforms',
    difficulty: 'easy',
    question: 'Which continent is the coldest, driest, and windiest on Earth?',
    options: ['Antarctica', 'Asia', 'North America', 'Europe'],
    answerIndex: 0,
    fact: 'Antarctica holds the vast majority of Earth’s freshwater ice and is technically classified as the planet’s largest polar desert.',
  },
  {
    id: 'cl-e3',
    topic: 'climateLandforms',
    difficulty: 'easy',
    question: 'What geographic term describes a landmass bordered by water on three sides while still connected to the mainland?',
    options: ['Peninsula', 'Archipelago', 'Isthmus', 'Atoll'],
    answerIndex: 0,
    fact: 'The Arabian Peninsula is the largest peninsula on Earth, bordered by the Red Sea, the Arabian Sea, and the Persian Gulf.',
  },
  {
    id: 'cl-e4',
    topic: 'climateLandforms',
    difficulty: 'easy',
    question: 'Which biome covers the Amazon Basin and receives heavy rainfall year-round near the Equator?',
    options: ['Tropical rainforest', 'Boreal taiga', 'Temperate steppe', 'Arctic tundra'],
    answerIndex: 0,
    fact: 'Tropical rainforests sit mostly within the equatorial convergence zone where warm, moist rising air sustains dense broadleaf canopies.',
  },
  {
    id: 'cl-m1',
    topic: 'climateLandforms',
    difficulty: 'medium',
    question: 'Which desert in northern Chile is widely recognized as the driest non-polar desert on Earth?',
    options: ['Atacama Desert', 'Namib Desert', 'Mojave Desert', 'Taklamakan Desert'],
    answerIndex: 0,
    fact: 'Trapped in a double rain shadow between the Andes and the Chilean Coast Range alongside the cold Humboldt Current, parts of the Atacama go years without rain.',
  },
  {
    id: 'cl-m2',
    topic: 'climateLandforms',
    difficulty: 'medium',
    question: 'What is a long, narrow, deep coastal inlet carved by glacial erosion and commonly found in Norway?',
    options: ['Fjord', 'Estuary', 'Lagoon', 'Ria'],
    answerIndex: 0,
    fact: 'Fjords form when retreating glaciers leave U-shaped valleys below sea level that subsequently flood with seawater.',
  },
  {
    id: 'cl-m3',
    topic: 'climateLandforms',
    difficulty: 'medium',
    question: 'Where is Salar de Uyuni, the world’s largest salt flat, located?',
    options: ['Bolivia', 'Argentina', 'Iran', 'United States'],
    answerIndex: 0,
    fact: 'Covering over 10,000 square kilometers in the Bolivian Altiplano, Salar de Uyuni is the dried remnant of prehistoric Lake Minchin.',
  },
  {
    id: 'cl-m4',
    topic: 'climateLandforms',
    difficulty: 'medium',
    question: 'Which elevated flat-topped landform has steep sides and is wider than a butte but smaller than a plateau?',
    options: ['Mesa', 'Moraine', 'Escarpment', 'Drumlin'],
    answerIndex: 0,
    fact: 'Named after the Spanish word for table, mesas form when erosion wears away softer surrounding rock beneath a durable caprock layer.',
  },
  {
    id: 'cl-h1',
    topic: 'climateLandforms',
    difficulty: 'hard',
    question: 'What geographic feature is a narrow strip of land with sea on both sides linking two larger landmasses?',
    options: ['Isthmus', 'Strait', 'Tombolo', 'Spit'],
    answerIndex: 0,
    fact: 'Famous examples include the Isthmus of Panama joining North and South America and the Isthmus of Suez joining Africa and Asia.',
  },
  {
    id: 'cl-h2',
    topic: 'climateLandforms',
    difficulty: 'hard',
    question: 'Which lake in Siberia is the deepest freshwater lake on Earth?',
    options: ['Lake Baikal', 'Lake Tanganyika', 'Caspian Sea', 'Crater Lake'],
    answerIndex: 0,
    fact: 'Lake Baikal plunges to 1,642 meters in an active continental rift valley and holds roughly 20 percent of the world’s unfrozen surface freshwater.',
  },
  {
    id: 'cl-h3',
    topic: 'climateLandforms',
    difficulty: 'hard',
    question: 'What ring-shaped coral reef structure encircles a central lagoon in tropical oceans?',
    options: ['Atoll', 'Guyot', 'Barrier island', 'Shoal'],
    answerIndex: 0,
    fact: 'Charles Darwin correctly explained that atolls grow upward from fringing reefs around slowly subsiding volcanic islands.',
  },
  {
    id: 'cl-h4',
    topic: 'climateLandforms',
    difficulty: 'hard',
    question: 'What term describes wind-blown, fertile silt deposits that form vast yellowish plateaus in northern China?',
    options: ['Loess', 'Laterite', 'Alluvium', 'Karst'],
    answerIndex: 0,
    fact: 'China’s Loess Plateau takes its name from deep accumulations of fine wind-transported dust blown from arid interior basins.',
  },

  // ===================== World Landmarks (12) =====================
  {
    id: 'wl-e1',
    topic: 'worldLandmarks',
    difficulty: 'easy',
    question: 'In which country do the ancient Great Pyramids of Giza stand?',
    options: ['Egypt', 'Sudan', 'Jordan', 'Mexico'],
    answerIndex: 0,
    fact: 'Built over 4,500 years ago on the Giza Plateau near Cairo, the Great Pyramid of Khufu is the oldest of the Seven Wonders of the Ancient World.',
  },
  {
    id: 'wl-e2',
    topic: 'worldLandmarks',
    difficulty: 'easy',
    question: 'Off the northeastern coast of which country does the Great Barrier Reef stretch?',
    options: ['Australia', 'Indonesia', 'Philippines', 'New Zealand'],
    answerIndex: 0,
    fact: 'The Great Barrier Reef runs more than 2,300 kilometers along Queensland’s coast in the Coral Sea and consists of nearly 3,000 individual reefs.',
  },
  {
    id: 'wl-e3',
    topic: 'worldLandmarks',
    difficulty: 'easy',
    question: 'In which South American country is the 15th-century Inca citadel of Machu Picchu located?',
    options: ['Peru', 'Bolivia', 'Chile', 'Ecuador'],
    answerIndex: 0,
    fact: 'Machu Picchu sits on an Andean mountain ridge 2,430 meters above sea level overlooking the Urubamba River valley.',
  },
  {
    id: 'wl-e4',
    topic: 'worldLandmarks',
    difficulty: 'easy',
    question: 'Which Italian city is home to the ancient Roman Colosseum?',
    options: ['Rome', 'Florence', 'Naples', 'Milan'],
    answerIndex: 0,
    fact: 'Completed in 80 CE under Emperor Titus, the Flavian Amphitheatre remains the largest ancient amphitheater ever constructed.',
  },
  {
    id: 'wl-m1',
    topic: 'worldLandmarks',
    difficulty: 'medium',
    question: 'In which country is the rose-red rock-cut ancient city of Petra located?',
    options: ['Jordan', 'Oman', 'Lebanon', 'Morocco'],
    answerIndex: 0,
    fact: 'Carved into sandstone cliffs by the Nabataeans, Petra served as a major desert caravan crossroads between Arabia, Egypt, and the Mediterranean.',
  },
  {
    id: 'wl-m2',
    topic: 'worldLandmarks',
    difficulty: 'medium',
    question: 'Which Southeast Asian country is home to the sprawling temple complex of Angkor Wat?',
    options: ['Cambodia', 'Thailand', 'Laos', 'Myanmar'],
    answerIndex: 0,
    fact: 'Built in the 12th century by the Khmer Empire near Siem Reap, Angkor Wat is the largest religious monument in the world by land area.',
  },
  {
    id: 'wl-m3',
    topic: 'worldLandmarks',
    difficulty: 'medium',
    question: 'On which remote Pacific island do the monumental carved stone Moai statues stand?',
    options: ['Easter Island (Rapa Nui)', 'Tahiti', 'Samoa', 'Galápagos Islands'],
    answerIndex: 0,
    fact: 'Part of Chile in southeastern Polynesia, Rapa Nui hosts nearly 900 volcanic tuff Moai carved by the Rapa Nui people.',
  },
  {
    id: 'wl-m4',
    topic: 'worldLandmarks',
    difficulty: 'medium',
    question: 'In which Indian city does the white marble Taj Mahal overlook the Yamuna River?',
    options: ['Agra', 'Jaipur', 'Varanasi', 'Delhi'],
    answerIndex: 0,
    fact: 'Commissioned in 1632 by Mughal emperor Shah Jahan, the Taj Mahal blends Persian, Islamic, and Indian architectural traditions.',
  },
  {
    id: 'wl-h1',
    topic: 'worldLandmarks',
    difficulty: 'hard',
    question: 'In which Spanish city does the Moorish palace and fortress complex of the Alhambra overlook the Sierra Nevada?',
    options: ['Granada', 'Seville', 'Córdoba', 'Toledo'],
    answerIndex: 0,
    fact: 'Constructed primarily during the Nasrid dynasty in the 13th and 14th centuries, the Alhambra sits atop Sabika Hill in Andalusia.',
  },
  {
    id: 'wl-h2',
    topic: 'worldLandmarks',
    difficulty: 'hard',
    question: 'The medieval rock-hewn monolithic churches of Lalibela are located in which African nation?',
    options: ['Ethiopia', 'Kenya', 'Tanzania', 'Eritrea'],
    answerIndex: 0,
    fact: 'Carved downward out of solid red volcanic tuff in the Ethiopian Highlands, the eleven churches of Lalibela date largely to the 12th–13th centuries.',
  },
  {
    id: 'wl-h3',
    topic: 'worldLandmarks',
    difficulty: 'hard',
    question: 'The bright white travertine mineral terraces of Pamukkale are a UNESCO landmark in which country?',
    options: ['Turkey', 'Greece', 'Georgia', 'Croatia'],
    answerIndex: 0,
    fact: 'Located in Denizli Province beside the ruins of ancient Hierapolis, Pamukkale’s terraces formed from calcium-rich thermal spring waters.',
  },
  {
    id: 'wl-h4',
    topic: 'worldLandmarks',
    difficulty: 'hard',
    question: 'Angel Falls, the world’s highest uninterrupted waterfall, plunges off Auyán-tepui in which country?',
    options: ['Venezuela', 'Guyana', 'Colombia', 'Brazil'],
    answerIndex: 0,
    fact: 'Located in Canaima National Park, Angel Falls has a total height of 979 meters with a single uninterrupted plunge of 807 meters.',
  },

  // ===================== Human Borders & Regions (12) =====================
  {
    id: 'hb-e1',
    topic: 'humanBorders',
    difficulty: 'easy',
    question: 'Which two countries share the longest international land border in the world?',
    options: ['Canada and the United States', 'Russia and Kazakhstan', 'Argentina and Chile', 'China and Mongolia'],
    answerIndex: 0,
    fact: 'Counting both the southern 49th-parallel boundary and the Alaska–Yukon/British Columbia border, the US–Canada land border spans 8,891 kilometers.',
  },
  {
    id: 'hb-e2',
    topic: 'humanBorders',
    difficulty: 'easy',
    question: 'Which independent sovereign state is the smallest in the world by land area?',
    options: ['Vatican City', 'Monaco', 'San Marino', 'Nauru'],
    answerIndex: 0,
    fact: 'Enclaved within Rome, Vatican City covers just 0.49 square kilometers (about 49 hectares).',
  },
  {
    id: 'hb-e3',
    topic: 'humanBorders',
    difficulty: 'easy',
    question: 'Which continent contains the largest number of UN-recognized sovereign countries?',
    options: ['Africa', 'Asia', 'Europe', 'South America'],
    answerIndex: 0,
    fact: 'Africa includes 54 sovereign UN member states, ahead of Asia (48) and Europe (44).',
  },
  {
    id: 'hb-e4',
    topic: 'humanBorders',
    difficulty: 'easy',
    question: 'Which nation is both a single sovereign country and the world’s smallest continent?',
    options: ['Australia', 'Greenland', 'New Zealand', 'Madagascar'],
    answerIndex: 0,
    fact: 'Australia covers about 7.69 million square kilometers and is the only sovereign state spanning an entire continental landmass.',
  },
  {
    id: 'hb-m1',
    topic: 'humanBorders',
    difficulty: 'medium',
    question: 'Which pair of countries each share land borders with 14 sovereign nations, tied for the most in the world?',
    options: ['China and Russia', 'Brazil and India', 'Germany and France', 'DR Congo and Sudan'],
    answerIndex: 0,
    fact: 'Both China and Russia border 14 sovereign countries across Eurasia, with Brazil ranking third globally at 10 land neighbors.',
  },
  {
    id: 'hb-m2',
    topic: 'humanBorders',
    difficulty: 'medium',
    question: 'Which mountainous kingdom is completely enclaved inside South Africa?',
    options: ['Lesotho', 'Eswatini', 'Botswana', 'Malawi'],
    answerIndex: 0,
    fact: 'Lesotho is one of only three sovereign states completely surrounded by a single country, alongside San Marino and Vatican City inside Italy.',
  },
  {
    id: 'hb-m3',
    topic: 'humanBorders',
    difficulty: 'medium',
    question: 'Which country is the only completely landlocked nation in Southeast Asia?',
    options: ['Laos', 'Cambodia', 'Bhutan', 'Nepal'],
    answerIndex: 0,
    fact: 'Laos is bordered by China, Vietnam, Cambodia, Thailand, and Myanmar, relying heavily on the Mekong River corridor.',
  },
  {
    id: 'hb-m4',
    topic: 'humanBorders',
    difficulty: 'medium',
    question: 'Which transcontinental city straddles both Europe and Asia across the Bosporus Strait?',
    options: ['Istanbul', 'Cairo', 'Baku', 'Tbilisi'],
    answerIndex: 0,
    fact: 'Istanbul’s historic peninsula lies in European Thrace while its Anatolian districts extend onto the Asian side of the Bosporus.',
  },
  {
    id: 'hb-h1',
    topic: 'humanBorders',
    difficulty: 'hard',
    question: 'Alongside Uzbekistan, which European principality is one of only two doubly landlocked countries on Earth?',
    options: ['Liechtenstein', 'Andorra', 'Luxembourg', 'San Marino'],
    answerIndex: 0,
    fact: 'Nestled between landlocked Switzerland and landlocked Austria, Liechtenstein requires crossing at least two national borders to reach an open ocean.',
  },
  {
    id: 'hb-h2',
    topic: 'humanBorders',
    difficulty: 'hard',
    question: 'Which country possesses the longest total coastline in the world?',
    options: ['Canada', 'Indonesia', 'Russia', 'Norway'],
    answerIndex: 0,
    fact: 'Thanks to thousands of Arctic islands and deeply indented fjords and bays, Canada’s coastline exceeds 202,000 kilometers.',
  },
  {
    id: 'hb-h3',
    topic: 'humanBorders',
    difficulty: 'hard',
    question: 'Which pair of South American countries do NOT share a land border with Brazil?',
    options: ['Chile and Ecuador', 'Peru and Uruguay', 'Paraguay and Bolivia', 'Colombia and Ecuador'],
    answerIndex: 0,
    fact: 'Brazil borders ten of South America’s twelve sovereign states; only Chile and Ecuador lie completely separated from Brazilian territory.',
  },
  {
    id: 'hb-h4',
    topic: 'humanBorders',
    difficulty: 'hard',
    question: 'Which high-altitude microstate sits in the eastern Pyrenees directly between France and Spain?',
    options: ['Andorra', 'Monaco', 'Malta', 'Luxembourg'],
    answerIndex: 0,
    fact: 'Andorra covers 468 square kilometers and has Europe’s highest-elevation capital city, Andorra la Vella, at 1,023 meters.',
  },

  // ===================== Oceans & Straits (12) =====================
  {
    id: 'os-e1',
    topic: 'oceansStraits',
    difficulty: 'easy',
    question: 'Which is the largest and deepest of Earth’s five oceans?',
    options: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Southern Ocean'],
    answerIndex: 0,
    fact: 'The Pacific Ocean covers roughly 165 million square kilometers—more area than all of Earth’s continents combined.',
  },
  {
    id: 'os-e2',
    topic: 'oceansStraits',
    difficulty: 'easy',
    question: 'Which narrow waterway connects the Mediterranean Sea to the Atlantic Ocean between Spain and Morocco?',
    options: ['Strait of Gibraltar', 'Strait of Dover', 'Strait of Sicily', 'Dardanelles'],
    answerIndex: 0,
    fact: 'At its narrowest point, the Strait of Gibraltar separates Europe and Africa by only about 14 kilometers.',
  },
  {
    id: 'os-e3',
    topic: 'oceansStraits',
    difficulty: 'easy',
    question: 'Which artificial sea-level waterway in Egypt connects the Mediterranean Sea directly to the Red Sea?',
    options: ['Suez Canal', 'Panama Canal', 'Kiel Canal', 'Corinth Canal'],
    answerIndex: 0,
    fact: 'Opened in 1869, the 193-kilometer Suez Canal allows ships to travel between Europe and Asia without rounding southern Africa.',
  },
  {
    id: 'os-e4',
    topic: 'oceansStraits',
    difficulty: 'easy',
    question: 'Which is the smallest and shallowest of Earth’s five major oceans?',
    options: ['Arctic Ocean', 'Indian Ocean', 'Southern Ocean', 'Atlantic Ocean'],
    answerIndex: 0,
    fact: 'Centered around the North Pole, the Arctic Ocean covers about 14 million square kilometers and is bordered by Eurasia and North America.',
  },
  {
    id: 'os-m1',
    topic: 'oceansStraits',
    difficulty: 'medium',
    question: 'Which narrow strait separates Russia in Asia from Alaska in North America?',
    options: ['Bering Strait', 'Davis Strait', 'Denmark Strait', 'Tartary Strait'],
    answerIndex: 0,
    fact: 'At roughly 82 kilometers wide at its narrowest span, the Bering Strait also contains the International Date Line between the Diomede Islands.',
  },
  {
    id: 'os-m2',
    topic: 'oceansStraits',
    difficulty: 'medium',
    question: 'Which body of water separates the Arabian Peninsula from northeastern Africa?',
    options: ['Red Sea', 'Persian Gulf', 'Black Sea', 'Caspian Sea'],
    answerIndex: 0,
    fact: 'The Red Sea occupies a young oceanic rift valley that links the Indian Ocean to the Suez Canal via the Bab el-Mandeb strait.',
  },
  {
    id: 'os-m3',
    topic: 'oceansStraits',
    difficulty: 'medium',
    question: 'What is the name of the deepest known point in Earth’s oceans, situated in the Mariana Trench?',
    options: ['Challenger Deep', 'Puerto Rico Trench', 'Java Trench', 'Tonga Deep'],
    answerIndex: 0,
    fact: 'Located in the western Pacific near Guam, Challenger Deep reaches a depth of roughly 10,900 meters below sea level.',
  },
  {
    id: 'os-m4',
    topic: 'oceansStraits',
    difficulty: 'medium',
    question: 'Which Central American canal uses freshwater locks at Gatun Lake to move vessels between the Atlantic and Pacific?',
    options: ['Panama Canal', 'Suez Canal', 'Erie Canal', 'Welland Canal'],
    answerIndex: 0,
    fact: 'Completed in 1914, the 82-kilometer Panama Canal lifts vessels 26 meters above sea level across the Continental Divide.',
  },
  {
    id: 'os-h1',
    topic: 'oceansStraits',
    difficulty: 'hard',
    question: 'Which major shipping strait runs between the Malay Peninsula and the Indonesian island of Sumatra?',
    options: ['Strait of Malacca', 'Sunda Strait', 'Makassar Strait', 'Torres Strait'],
    answerIndex: 0,
    fact: 'The Strait of Malacca is the primary sea lane linking the Indian Ocean and the South China Sea past Singapore and Malaysia.',
  },
  {
    id: 'os-h2',
    topic: 'oceansStraits',
    difficulty: 'hard',
    question: 'Which narrow maritime passage connects the Persian Gulf to the Gulf of Oman and the Arabian Sea?',
    options: ['Strait of Hormuz', 'Bab el-Mandeb', 'Strait of Tartary', 'Bosporus Strait'],
    answerIndex: 0,
    fact: 'Bordered by Iran to the north and Oman and the UAE to the south, the Strait of Hormuz narrows to about 39 kilometers.',
  },
  {
    id: 'os-h3',
    topic: 'oceansStraits',
    difficulty: 'hard',
    question: 'Which body of water separates the North and South Islands of New Zealand?',
    options: ['Cook Strait', 'Bass Strait', 'Foveaux Strait', 'Tasman Strait'],
    answerIndex: 0,
    fact: 'Connecting the Tasman Sea to the South Pacific Ocean, Cook Strait narrows to 22 kilometers and is renowned for strong tidal currents.',
  },
  {
    id: 'os-h4',
    topic: 'oceansStraits',
    difficulty: 'hard',
    question: 'Which Atlantic Ocean region is the only sea on Earth bounded entirely by ocean currents rather than land?',
    options: ['Sargasso Sea', 'Coral Sea', 'Weddell Sea', 'Labrador Sea'],
    answerIndex: 0,
    fact: 'Framed by the North Atlantic Gyre—including the Gulf Stream—the Sargasso Sea is named for its free-floating golden Sargassum seaweed.',
  },

  // ===================== Flags & Capitals (12) =====================
  {
    id: 'fc-e1',
    topic: 'flagsCapitals',
    difficulty: 'easy',
    question: 'What is the capital city of Australia?',
    options: ['Canberra', 'Sydney', 'Melbourne', 'Brisbane'],
    answerIndex: 0,
    fact: 'Canberra was purpose-built inland in 1913 as a compromise capital between Australia’s two largest cities, Sydney and Melbourne.',
  },
  {
    id: 'fc-e2',
    topic: 'flagsCapitals',
    difficulty: 'easy',
    question: 'Which country’s national flag features a prominent red 11-pointed maple leaf on a white center square?',
    options: ['Canada', 'Austria', 'Peru', 'Denmark'],
    answerIndex: 0,
    fact: 'Adopted in 1965, Canada’s Maple Leaf flag uses a 1:2:1 vertical band ratio known in vexillology as a Canadian pale.',
  },
  {
    id: 'fc-e3',
    topic: 'flagsCapitals',
    difficulty: 'easy',
    question: 'What is the capital city of Brazil?',
    options: ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
    answerIndex: 0,
    fact: 'Inaugurated in 1960 in the central highlands, Brasília was planned in the shape of an airplane by Lúcio Costa and Oscar Niemeyer.',
  },
  {
    id: 'fc-e4',
    topic: 'flagsCapitals',
    difficulty: 'easy',
    question: 'What is the capital city of Japan?',
    options: ['Tokyo', 'Kyoto', 'Osaka', 'Yokohama'],
    answerIndex: 0,
    fact: 'Formerly named Edo, Tokyo became Japan’s imperial capital in 1868 and sits on Tokyo Bay along Honshu’s Pacific coast.',
  },
  {
    id: 'fc-m1',
    topic: 'flagsCapitals',
    difficulty: 'medium',
    question: 'Which nation flies the world’s only non-quadrilateral national flag, shaped as two stacked pennants?',
    options: ['Nepal', 'Bhutan', 'Sri Lanka', 'Maldives'],
    answerIndex: 0,
    fact: 'Nepal’s double-pennant flag displays a stylized moon and sun, and its exact geometric construction is written into the country’s constitution.',
  },
  {
    id: 'fc-m2',
    topic: 'flagsCapitals',
    difficulty: 'medium',
    question: 'What is the capital city of Turkey?',
    options: ['Ankara', 'Istanbul', 'Izmir', 'Antalya'],
    answerIndex: 0,
    fact: 'Located in central Anatolia, Ankara became the capital of the Republic of Turkey in 1923, succeeding historic Istanbul.',
  },
  {
    id: 'fc-m3',
    topic: 'flagsCapitals',
    difficulty: 'medium',
    question: 'Which country’s national flag features a green cedar tree centered on a white horizontal stripe?',
    options: ['Lebanon', 'Cyprus', 'Jordan', 'Syria'],
    answerIndex: 0,
    fact: 'The Lebanon cedar (Cedrus libani) has been an emblem of the Levantine mountains for millennia and anchors the 1943 Lebanese flag.',
  },
  {
    id: 'fc-m4',
    topic: 'flagsCapitals',
    difficulty: 'medium',
    question: 'What is the capital city of Morocco?',
    options: ['Rabat', 'Casablanca', 'Marrakesh', 'Fez'],
    answerIndex: 0,
    fact: 'Rabat sits on the Atlantic coast at the mouth of the Bou Regreg river, north of Morocco’s largest economic hub, Casablanca.',
  },
  {
    id: 'fc-h1',
    topic: 'flagsCapitals',
    difficulty: 'hard',
    question: 'Which capital city of New Zealand is the world’s southernmost national capital of a sovereign state?',
    options: ['Wellington', 'Auckland', 'Christchurch', 'Canberra'],
    answerIndex: 0,
    fact: 'Located at 41°17′ South on the southern tip of the North Island, Wellington sits slightly farther south than Canberra and Montevideo.',
  },
  {
    id: 'fc-h2',
    topic: 'flagsCapitals',
    difficulty: 'hard',
    question: 'Which two sovereign states fly square national flags with a 1:1 aspect ratio?',
    options: ['Switzerland and Vatican City', 'Switzerland and Monaco', 'Denmark and Norway', 'Belgium and Switzerland'],
    answerIndex: 0,
    fact: 'Both Switzerland’s white cross on red and Vatican City’s yellow-and-white flag with crossed keys officially use a square 1:1 proportion.',
  },
  {
    id: 'fc-h3',
    topic: 'flagsCapitals',
    difficulty: 'hard',
    question: 'What is the capital city of Kazakhstan?',
    options: ['Astana', 'Almaty', 'Shymkent', 'Tashkent'],
    answerIndex: 0,
    fact: 'Replacing Almaty as capital in 1997, Astana sits on the Ishim River in the northern Kazakh steppe.',
  },
  {
    id: 'fc-h4',
    topic: 'flagsCapitals',
    difficulty: 'hard',
    question: 'What is the Himalayan capital city of Bhutan, famous for managing intersections without traffic lights?',
    options: ['Thimphu', 'Paro', 'Kathmandu', 'Punakha'],
    answerIndex: 0,
    fact: 'Situated in a western river valley at roughly 2,334 meters elevation, Thimphu replaced Punakha as Bhutan’s permanent capital in 1955.',
  },
] as const;

/**
 * 构建一轮无放回洗牌题组，并对每道题的 4 个选项执行独立 Fisher-Yates 洗牌。
 */
export function buildShuffledGeographyRound(params: {
  topics: readonly GeographyTopicId[];
  difficulty: TriviaDifficulty | 'all';
  count: number;
  excludeIds?: ReadonlySet<string>;
}): { questions: ShuffledGeographyQuestion[]; recycledDeck: boolean } {
  const topicSet = new Set(params.topics);
  const matching = GEOGRAPHY_TRIVIA_QUESTIONS.filter(
    (q) =>
      topicSet.has(q.topic) &&
      (params.difficulty === 'all' || q.difficulty === params.difficulty),
  );

  if (matching.length === 0) {
    return { questions: [], recycledDeck: false };
  }

  const unseen = params.excludeIds
    ? matching.filter((q) => !params.excludeIds?.has(q.id))
    : matching;

  let selectedRaw: GeographyQuestion[];
  let recycledDeck = false;

  if (unseen.length >= params.count) {
    selectedRaw = shuffle(unseen).slice(0, params.count);
  } else if (unseen.length > 0 && params.excludeIds && params.excludeIds.size > 0) {
    const remainingNeeded = Math.min(params.count, matching.length) - unseen.length;
    const seenPool = matching.filter((q) => params.excludeIds?.has(q.id));
    selectedRaw = [...shuffle(unseen), ...shuffle(seenPool).slice(0, remainingNeeded)];
    recycledDeck = true;
  } else {
    selectedRaw = shuffle(matching).slice(0, Math.min(params.count, matching.length));
    recycledDeck = Boolean(params.excludeIds && params.excludeIds.size > 0);
  }

  const questions: ShuffledGeographyQuestion[] = selectedRaw.map((item) => {
    const indexedOptions = item.options.map((text, idx) => ({
      text,
      isCorrect: idx === item.answerIndex,
    }));
    const shuffledOptions = shuffle(indexedOptions);
    const correctOptionIndex = shuffledOptions.findIndex((o) => o.isCorrect);

    return {
      id: item.id,
      topic: item.topic,
      difficulty: item.difficulty,
      question: item.question,
      options: shuffledOptions.map((o) => o.text),
      correctOptionIndex,
      fact: item.fact,
    };
  });

  return { questions, recycledDeck };
}
