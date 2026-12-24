import { shuffle } from '@/utils/random';

export type FoodTopicId = 'cuisines' | 'origins' | 'science' | 'drinks' | 'facts';

export type FoodDifficulty = 'easy' | 'advanced';

export interface FoodMcQuestion {
  id: string;
  topic: FoodTopicId;
  difficulty: FoodDifficulty;
  tag: string;
  question: string;
  options: readonly [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface FoodTfQuestion {
  id: string;
  topic: FoodTopicId;
  difficulty: FoodDifficulty;
  tag: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface ShuffledFoodMcQuestion {
  id: string;
  topic: FoodTopicId;
  difficulty: FoodDifficulty;
  tag: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export type PartyTriviaCard =
  | { kind: 'mc'; item: ShuffledFoodMcQuestion }
  | { kind: 'tf'; item: FoodTfQuestion };

export const FOOD_TOPICS: readonly FoodTopicId[] = [
  'cuisines',
  'origins',
  'science',
  'drinks',
  'facts',
] as const;

export const FOOD_DIFFICULTIES: readonly FoodDifficulty[] = ['easy', 'advanced'] as const;

export const FOOD_MC_BANK: readonly FoodMcQuestion[] = [
  // ===================== 1. World Classic Cuisines (12: 6 easy, 6 advanced) =====================
  {
    id: 'cui-mc-01',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Italy',
    question: 'Which traditional Italian pasta dish is classically made with guanciale, Pecorino Romano, egg yolks, and black pepper—with no cream?',
    options: ['Carbonara', 'Alfredo', 'Amatriciana', 'Cacio e Pepe'],
    answerIndex: 0,
    explanation: 'Roman carbonara relies on an emulsion of tempered egg yolks, grated Pecorino Romano, rendered pork cheek fat, and starchy pasta water for its glossy sauce.',
  },
  {
    id: 'cui-mc-02',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Japan',
    question: 'What are the two foundational ingredients brewed to make traditional Japanese dashi stock?',
    options: ['Kombu kelp and bonito flakes', 'Miso paste and sesame oil', 'Soy sauce and mirin', 'Shiitake stems and rice vinegar'],
    answerIndex: 0,
    explanation: 'Ichiban dashi extracts glutamate from kombu kelp and inosinate from shaved katsuobushi (skipjack tuna), creating a synergistic umami boost.',
  },
  {
    id: 'cui-mc-03',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Mexico',
    question: 'In Mexican cuisine, what gives classic Oaxacan mole negro its deep, complex bitterness alongside dried chilies and spices?',
    options: ['Unsweetened dark chocolate', 'Roasted coffee grounds', 'Black sesame paste', 'Aged balsamic reduction'],
    answerIndex: 0,
    explanation: 'Traditional Oaxacan mole negro blends chilhuacle chilies, charred aromatics, nuts, spices, and a small amount of Mexican chocolate to round out acidity and heat.',
  },
  {
    id: 'cui-mc-04',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Spain',
    question: 'Which region of Spain is the birthplace of traditional paella, originally cooked outdoors over orange-wood fires?',
    options: ['Valencia', 'Andalusia', 'Catalonia', 'Galicia'],
    answerIndex: 0,
    explanation: 'Paella originated around the Albufera lagoon in Valencia, where farm laborers cooked short-grain rice in wide shallow pans with local beans, rabbit, and saffron.',
  },
  {
    id: 'cui-mc-05',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Vietnam',
    question: 'Which aromatic spice trio is essential to simmering a traditional northern Vietnamese beef pho broth?',
    options: ['Star anise, cinnamon, and charred ginger', 'Turmeric, fenugreek, and curry leaf', 'Cumin, oregano, and smoked paprika', 'Saffron, sumac, and dried lime'],
    answerIndex: 0,
    explanation: 'Toasting whole star anise, cassia cinnamon, cardamom, and cloves with charred onion and ginger infuses clear beef bone broth with pho’s unmistakable perfume.',
  },
  {
    id: 'cui-mc-06',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Korea',
    question: 'What is the fermented red chili paste that forms the savory-spicy backbone of Korean bibimbap and tteokbokki?',
    options: ['Gochujang', 'Doenjang', 'Ssamjang', 'Doubanjiang'],
    answerIndex: 0,
    explanation: 'Gochujang ferments sun-dried chili powder, glutinous rice, fermented soybean powder (meju), and barley malt, developing natural sweetness alongside gentle heat.',
  },
  {
    id: 'cui-mc-07',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'France',
    question: 'In Auguste Escoffier’s codification of French cuisine, which five preparations are the classic "mother sauces"?',
    options: [
      'Béchamel, Velouté, Espagnole, Hollandaise, and Sauce Tomat',
      'Béchamel, Bearnaise, Demi-glace, Bordelaise, and Marinara',
      'Mornay, Velouté, Espagnole, Mayonnaise, and Pistou',
      'Hollandaise, Beurre Blanc, Espagnole, Suprême, and Rouille',
    ],
    answerIndex: 0,
    explanation: 'Escoffier formalized these five foundational sauces in his 1903 Le Guide Culinaire; dozens of derivative "daughter sauces" like Mornay and Bordelaise branch directly from them.',
  },
  {
    id: 'cui-mc-08',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'Ethiopia',
    question: 'Which tiny ancient grain is fermented into batter to make Ethiopia’s spongy, slightly tangy flatbread injera?',
    options: ['Teff', 'Millet', 'Sorghum', 'Fonio'],
    answerIndex: 0,
    explanation: 'Teff is naturally gluten-free and rich in iron; fermenting teff flour with starter (ersho) for one to three days creates the airy honeycomb bubbles ("eyes") of injera.',
  },
  {
    id: 'cui-mc-09',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'China',
    question: 'What causes the famous tingling, numbing "mala" sensation in Sichuan dishes like mapo tofu?',
    options: ['Hydroxy-alpha-sanshool in Sichuan peppercorns', 'Capsaicin in dried Facing Heaven chilies', 'Piperine in toasted white pepper', 'Allicin in fermented black beans'],
    answerIndex: 0,
    explanation: 'Sichuan peppercorns are actually dried citrus-family husks containing hydroxy-alpha-sanshool, which stimulates touch receptors at roughly 50 Hz to create a buzzing numbness.',
  },
  {
    id: 'cui-mc-10',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'Peru',
    question: 'What is "leche de tigre" in traditional Peruvian ceviche preparation?',
    options: [
      'The citrus-based marinade infused with fish juices, chili, onion, and salt',
      'A coconut milk glaze spooned over grilled plantains',
      'A fermented corn beverage served alongside raw shellfish',
      'A creamy sauce made from boiled cassava and yellow chili',
    ],
    answerIndex: 0,
    explanation: 'Leche de tigre ("tiger’s milk") is the bright lime-juice curing liquid enriched with aji limo chili, red onion, and fish trimmings that denatures fish proteins without heat.',
  },
  {
    id: 'cui-mc-11',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'Georgia',
    question: 'Which boat-shaped Georgian cheese bread from the Adjara region is traditionally finished with a runny egg yolk and a pat of butter?',
    options: ['Adjarian khachapuri', 'Imeretian lobiani', 'Khinkali', 'Lavash'],
    answerIndex: 0,
    explanation: 'Diners stir the warm Sulguni and Imeretian cheese filling directly with the egg yolk and melting butter, then tear off the crisp bread ends to dip.',
  },
  {
    id: 'cui-mc-12',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'India',
    question: 'In South Indian cooking, what is the technique called "tadka" (or "chaunk")?',
    options: [
      'Blooming whole spices in hot oil or ghee to release fat-soluble aromas',
      'Slow-cooking lentils overnight in a buried clay pot',
      'Fermenting rice and urad dal batter before steaming',
      'Charring flatbread directly over glowing wood embers',
    ],
    answerIndex: 0,
    explanation: 'Tempering whole mustard seeds, cumin, and curry leaves in hot fat dissolves fat-soluble aromatic compounds rapidly and infuses an entire dal or curry in seconds.',
  },

  // ===================== 2. Ingredient Origins & Geography (12: 6 easy, 6 advanced) =====================
  {
    id: 'ori-mc-01',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Andes',
    question: 'In which mountain region were potatoes first domesticated roughly 8,000 years ago?',
    options: ['The Andes of southern Peru and Bolivia', 'The Scottish Highlands', 'The Himalayas of Nepal', 'The Carpathian Mountains'],
    answerIndex: 0,
    explanation: 'Indigenous Andean farmers bred thousands of potato varieties adapted to high-altitude frost before Spanish ships introduced the tuber to Europe in the 16th century.',
  },
  {
    id: 'ori-mc-02',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Mesoamerica',
    question: 'Before the Columbian Exchange brought them to Italy, where did tomatoes originate?',
    options: ['Western South America and Mesoamerica', 'Southern Greece and Sicily', 'Northern India', 'Morocco and Tunisia'],
    answerIndex: 0,
    explanation: 'Wild tomatoes evolved in the Andean region and were domesticated in Mesoamerica; Italian cooks did not widely adopt tomato sauces until the late 17th and 18th centuries.',
  },
  {
    id: 'ori-mc-03',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Spice Islands',
    question: 'Nutmeg and mace both come from the same evergreen tree native to which archipelago?',
    options: ['The Banda Islands of Indonesia', 'The Azores of Portugal', 'Zanzibar in Tanzania', 'The Canary Islands'],
    answerIndex: 0,
    explanation: 'Nutmeg is the inner seed and mace is the lacy red aril wrapping it—both harvested from Myristica fragrans, once grown exclusively in the Maluku (Banda) Islands.',
  },
  {
    id: 'ori-mc-04',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Central Asia',
    question: 'Wild ancestors of today’s sweet domestic apples (Malus domestica) still grow in forests in which modern country?',
    options: ['Kazakhstan', 'Switzerland', 'United States', 'New Zealand'],
    answerIndex: 0,
    explanation: 'Genetic studies trace cultivated apples back to Malus sieversii in the Tian Shan mountains near Almaty, Kazakhstan—whose name literally translates to "full of apples."',
  },
  {
    id: 'ori-mc-05',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'East Africa',
    question: 'Which country is the botanical birthplace of Coffea arabica, the species behind most specialty coffee?',
    options: ['Ethiopia', 'Colombia', 'Brazil', 'Vietnam'],
    answerIndex: 0,
    explanation: 'Arabica coffee grew wild in the highland forests of southwestern Ethiopia before spreading across the Red Sea to Yemen and later to tropical plantations worldwide.',
  },
  {
    id: 'ori-mc-06',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'South America',
    question: 'Where were peanuts originally domesticated before spreading to West Africa, Asia, and North America?',
    options: ['South America (Bolivia and northern Argentina)', 'West Africa', 'Southern China', 'The American South'],
    answerIndex: 0,
    explanation: 'Archaeological peanut shells over 7,600 years old have been excavated in Peru and Bolivia; Portuguese traders later spread peanuts along Atlantic and Asian maritime routes.',
  },
  {
    id: 'ori-mc-07',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Botany',
    question: 'True cinnamon (Cinnamomum verum), prized for its delicate floral notes and lower coumarin content, is native to which island nation?',
    options: ['Sri Lanka', 'Madagascar', 'Jamaica', 'Sumatra'],
    answerIndex: 0,
    explanation: 'Ceylon ("true") cinnamon comes from the thin inner bark of trees native to Sri Lanka, whereas most supermarket cinnamon is thicker cassia bark from China, Indonesia, or Vietnam.',
  },
  {
    id: 'ori-mc-08',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Mesoamerica',
    question: 'Vanilla is the cured seed pod of a climbing orchid originally pollinated naturally by Melipona bees in which country?',
    options: ['Mexico', 'Madagascar', 'Tahiti', 'Indonesia'],
    answerIndex: 0,
    explanation: 'Although Madagascar now produces most of the world’s vanilla via hand-pollination, Vanilla planifolia is native to eastern Mexico, where the Totonac people first cultivated it.',
  },
  {
    id: 'ori-mc-09',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Asia',
    question: 'Which three ancestral wild citrus fruits gave rise to almost all modern commercial citrus varieties—including oranges, lemons, and grapefruit?',
    options: ['Citron, pomelo, and mandarin', 'Lime, kumquat, and yuzu', 'Bergamot, blood orange, and tangelo', 'Calamansi, pomelo, and Meyer lemon'],
    answerIndex: 0,
    explanation: 'Genomic mapping shows that sweet oranges are mandarin-pomelo hybrids, lemons derive from bitter orange crossed with citron, and grapefruit arose from sweet orange and pomelo.',
  },
  {
    id: 'ori-mc-10',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'West Asia',
    question: 'Iran produces the vast majority of the world’s saffron—which specific part of the Crocus sativus flower is harvested?',
    options: ['The three crimson stigmas', 'The purple petals', 'The yellow pollen anthers', 'The underground corm'],
    answerIndex: 0,
    explanation: 'Each autumn-blooming saffron crocus yields only three delicate red stigmas, meaning roughly 150,000 hand-picked blossoms are required to dry a single kilogram of saffron.',
  },
  {
    id: 'ori-mc-11',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'South America',
    question: 'Cashew trees are native to northeastern Brazil. Which unusual botanical structure does a cashew nut actually grow on?',
    options: [
      'Outside the bottom of a swollen fleshy stalk called a cashew apple',
      'Inside a woody underground pod like a truffle',
      'Clustered inside a spiky green husk like a chestnut',
      'Directly along the bark of the main trunk like cacao',
    ],
    answerIndex: 0,
    explanation: 'The kidney-shaped cashew drupe hangs beneath the juicy cashew apple; its shell contains caustic urushiol oil, so cashews are always steamed or roasted before shelling.',
  },
  {
    id: 'ori-mc-12',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Mediterranean',
    question: 'Where did wild carrots (Daucus carota) first become domesticated as purple and yellow root crops around the 10th century?',
    options: ['Persia and Central Asia (modern Iran and Afghanistan)', 'The Netherlands', 'Northern France', 'Roman Egypt'],
    answerIndex: 0,
    explanation: 'Early cultivated carrots were purple or yellow across Central Asia; Dutch growers later popularized sweet orange cultivars selectively bred in the 17th century.',
  },

  // ===================== 3. Spices, Baking & Culinary Science (12: 6 easy, 6 advanced) =====================
  {
    id: 'sci-mc-01',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Heat Chemistry',
    question: 'What is the name of the chemical reaction between amino acids and reducing sugars that browns seared steak and toasted bread crust?',
    options: ['The Maillard reaction', 'Caramelization', 'Fermentation', 'Emulsification'],
    answerIndex: 0,
    explanation: 'Starting rapidly above about 140 °C (285 °F), the Maillard reaction combines proteins and sugars into hundreds of savory aroma compounds, distinct from sugar-only caramelization.',
  },
  {
    id: 'sci-mc-02',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Baking',
    question: 'Why does baking soda (sodium bicarbonate) require an acidic ingredient like buttermilk, yogurt, or lemon juice in a batter?',
    options: [
      'To react chemically and release carbon dioxide gas bubbles for rise',
      'To dissolve wheat starch before oven baking',
      'To prevent butter from melting too quickly',
      'To kill wild yeast spores in all-purpose flour',
    ],
    answerIndex: 0,
    explanation: 'Baking soda is a pure base; pairing it with an acid generates CO₂ bubbles immediately while neutralizing any metallic soapy aftertaste.',
  },
  {
    id: 'sci-mc-03',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Emulsions',
    question: 'Which compound in egg yolks acts as the natural emulsifier holding oil and vinegar together in homemade mayonnaise?',
    options: ['Lecithin', 'Casein', 'Pectin', 'Gelatin'],
    answerIndex: 0,
    explanation: 'Lecithin molecules have a water-loving head and a fat-loving tail, coating microscopic oil droplets so they stay suspended in lemon juice or vinegar without separating.',
  },
  {
    id: 'sci-mc-04',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Knife & Prep',
    question: 'Why does chilling an onion before slicing reduce eye-watering tears?',
    options: [
      'Cold slows the enzyme that produces volatile syn-propanethial-S-oxide gas',
      'Cold freezes all sulfur compounds permanently into solid crystals',
      'Cold neutralizes the onion’s natural citric acid',
      'Cold strengthens cell walls so the knife cannot rupture them',
    ],
    answerIndex: 0,
    explanation: 'Cutting onion cells releases enzymes that turn sulfur precursors into a tear-triggering gas; refrigeration lowers both enzyme speed and gas volatility.',
  },
  {
    id: 'sci-mc-05',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Fruit Enzymes',
    question: 'Why will fresh raw pineapple stop a standard gelatin dessert from setting unless the fruit is cooked first?',
    options: [
      'Its bromelain enzyme chops gelatin protein chains too short to form a gel',
      'Its natural sugar crystals absorb all the water',
      'Its fiber floats and pushes gelatin to the bottom',
      'Its vitamin C evaporates the gelatin powder',
    ],
    answerIndex: 0,
    explanation: 'Raw pineapple contains the protease bromelain, which digests collagen proteins in gelatin; brief boiling or canning denatures bromelain so gelatin sets cleanly.',
  },
  {
    id: 'sci-mc-06',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Bread',
    question: 'Which two wheat flour proteins hydrate and link together during kneading to build an elastic gluten network?',
    options: ['Glutenin and gliadin', 'Albumin and globulin', 'Whey and casein', 'Myosin and actin'],
    answerIndex: 0,
    explanation: 'Gliadin provides extensibility (stretch) while glutenin provides elasticity (snap-back); together they trap yeast gas so bread rises into an airy crumb.',
  },
  {
    id: 'sci-mc-07',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Chocolate',
    question: 'Why do chocolatiers carefully temper melted dark chocolate through a cool-and-rewarm temperature curve?',
    options: [
      'To encourage cocoa butter to crystallize into stable Form V crystals for snap and gloss',
      'To evaporate residual water trapped inside cocoa solids',
      'To caramelize the added cane sugar without scorching',
      'To remove bitter theobromine alkaloids from the mixture',
    ],
    answerIndex: 0,
    explanation: 'Cocoa butter is polymorphic with six crystal forms; only Form V melts right below body temperature, giving tempered chocolate a crisp snap and bloom-free sheen.',
  },
  {
    id: 'sci-mc-08',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Corn Science',
    question: 'What is "nixtamalization," the Mesoamerican process used to turn dried field corn into masa for tortillas and tamales?',
    options: [
      'Simmering and steeping corn in an alkaline lime (calcium hydroxide) solution',
      'Smoke-drying sweet corn kernels over cedar logs for 48 hours',
      'Fermenting raw cornmeal with lactic acid bacteria and salt',
      'Roasting whole ears in volcanic ash until the hulls pop',
    ],
    answerIndex: 0,
    explanation: 'Alkaline cooking dissolves tough corn hulls, lets dough bind coherently, adds bioavailable calcium, and unlocks bound niacin (vitamin B3) that prevents pellagra.',
  },
  {
    id: 'sci-mc-09',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Pastry',
    question: 'Why does a copper bowl help stabilize whipped egg whites for meringue better than plastic?',
    options: [
      'Trace copper ions bind to conalbumin proteins, preventing over-coagulation and weeping',
      'Copper radiates heat that partially bakes the foam during whisking',
      'Copper reacts with egg sugar to create natural baking powder',
      'Copper attracts air bubbles magnetically into the center of the bowl',
    ],
    answerIndex: 0,
    explanation: 'Tiny amounts of copper ions form tight complexes with ovotransferrin (conalbumin), making whipped egg white foams remarkably glossy and resistant to clumping.',
  },
  {
    id: 'sci-mc-10',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Spices',
    question: 'Which compound makes whole peppercorns taste sharply pungent, and why does freshly cracked pepper smell far more aromatic than pre-ground?',
    options: [
      'Piperine gives heat while volatile monoterpenes evaporate rapidly once ground',
      'Capsaicin gives heat while starch oxidizes within minutes',
      'Eugenol gives heat while salt crystals coat pre-ground dust',
      'Curcumin gives heat while UV light bleaches the seed coat',
    ],
    answerIndex: 0,
    explanation: 'Piperine delivers pepper’s lingering bite, while fragile essential oils like limonene and pinene dissipate quickly into the air after peppercorns are crushed.',
  },
  {
    id: 'sci-mc-11',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Cooking Physics',
    question: 'Why does adding a pinch of baking soda speed up the browning of sautéed onions?',
    options: [
      'Raising the pH accelerates the Maillard reaction between sugars and amino acids',
      'Baking soda lowers the boiling point of onion juice',
      'Baking soda acts as a drying desiccant that absorbs oil',
      'Baking soda releases oxygen gas that ignites surface sugars',
    ],
    answerIndex: 0,
    explanation: 'Alkaline conditions deprotonate amino groups, speeding Maillard browning dramatically—though using too much softens pectin quickly and can turn onions mushy.',
  },
  {
    id: 'sci-mc-12',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Starch Science',
    question: 'Why does day-old chilled rice work better than steaming fresh rice for crisp, non-clumpy fried rice?',
    options: [
      'Starch retrogradation firms the grains and refrigeration dries surface moisture',
      'Overnight chilling doubles the protein content of white rice',
      'Cold air removes all amylose from the rice endosperm',
      'Chilling naturally ferments starch into oil-repelling yeast',
    ],
    answerIndex: 0,
    explanation: 'As cooked rice cools, gelatinized starch recrystallizes (retrogrades) and surface water evaporates, allowing grains to separate cleanly and sear rather than steam in a hot wok.',
  },

  // ===================== 4. Coffee, Tea & Beverage Culture (12: 6 easy, 6 advanced) =====================
  {
    id: 'drk-mc-01',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Tea',
    question: 'Green tea, oolong tea, black tea, and white tea are all harvested from which single plant species?',
    options: ['Camellia sinensis', 'Coffea canephora', 'Ilex paraguariensis', 'Aspalathus linearis'],
    answerIndex: 0,
    explanation: 'All true teas come from Camellia sinensis; the dramatic differences in color and flavor arise from withering, rolling, enzymatic oxidation, and firing.',
  },
  {
    id: 'drk-mc-02',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Coffee',
    question: 'What is the traditional difference between a flat white and a classic Italian cappuccino?',
    options: [
      'A flat white has velvety microfoam with less thick dry froth than a cappuccino',
      'A flat white is brewed with cold brew concentrate instead of espresso',
      'A cappuccino always contains chocolate syrup while a flat white does not',
      'A flat white uses decaf beans and condensed milk',
    ],
    answerIndex: 0,
    explanation: 'Popularized in Australia and New Zealand, a flat white integrates fine glossy microfoam directly into espresso, whereas a classic cappuccino carries a thicker, airier cap of foam.',
  },
  {
    id: 'drk-mc-03',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Tea Culture',
    question: 'Which aromatic citrus oil gives classic Earl Grey black tea its distinctive floral scent?',
    options: ['Bergamot orange', 'Yuzu', 'Blood orange', 'Key lime'],
    answerIndex: 0,
    explanation: 'Cold-pressed essential oil from the rind of Calabrian bergamot oranges (Citrus bergamia) perfumes black tea leaves to create Earl Grey.',
  },
  {
    id: 'drk-mc-04',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Japanese Tea',
    question: 'Why are tea bushes destined for ceremonial Japanese matcha shaded from direct sunlight for three to four weeks before harvest?',
    options: [
      'To boost chlorophyll and sweet umami-rich L-theanine while limiting bitterness',
      'To dry the leaves on the stem before picking',
      'To freeze out natural caffeine from the buds',
      'To encourage flowering blossoms to mix into the powder',
    ],
    answerIndex: 0,
    explanation: 'Shading slows the conversion of L-theanine into astringent catechins and intensifies emerald chlorophyll, producing matcha’s vivid green color and creamy savory sweetness.',
  },
  {
    id: 'drk-mc-05',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'South America',
    question: 'Which caffeinated South American infusion is traditionally sipped from a hollowed gourd through a filtered metal straw called a bombilla?',
    options: ['Yerba mate', 'Rooibos', 'Chicha morada', 'Horchata'],
    answerIndex: 0,
    explanation: 'Steeped from dried leaves of Ilex paraguariensis, yerba mate is a shared social ritual across Argentina, Uruguay, Paraguay, and southern Brazil.',
  },
  {
    id: 'drk-mc-06',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Fermented Drinks',
    question: 'What does the acronym "SCOBY" stand for in kombucha brewing?',
    options: [
      'Symbiotic Culture of Bacteria and Yeast',
      'Standardized Carbonated Organic Brew Yeast',
      'Slow Cold-Brewed Oolong Botanical Yeast',
      'Sweetened Culture of Bifidobacteria and Yogurt',
    ],
    answerIndex: 0,
    explanation: 'During fermentation, yeast converts tea sugar into alcohol and CO₂ while acetic acid bacteria turn that alcohol into tangy organic acids beneath the cellulose pellicle.',
  },
  {
    id: 'drk-mc-07',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Coffee Roasting',
    question: 'Which audible milestone during coffee roasting signals that moisture vapor pressure has fractured the bean’s cell structure?',
    options: ['First crack', 'Second caramel', 'Maillard pop', 'Chaff split'],
    answerIndex: 0,
    explanation: 'Around 196 °C (385 °F), built-up steam bursts open the expanding coffee seed with a popcorn-like "first crack," marking the entry into light-roast drinkability.',
  },
  {
    id: 'drk-mc-08',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Tea Processing',
    question: 'How does authentic Chinese Pu-erh (post-fermented) tea differ from standard black tea?',
    options: [
      'Pu-erh undergoes microbial aging after enzymatic oxidation is halted by pan-firing',
      'Pu-erh is made from roasted barley rather than tea leaves',
      'Pu-erh is soaked in rice wine before drying',
      'Pu-erh is blended with smoked pine needles for its dark liquor',
    ],
    answerIndex: 0,
    explanation: 'Yunnan Pu-erh leaves are pan-fired first ("kill-green") and then fermented by beneficial microbes over years (raw/sheng) or accelerated warm piling (ripe/shou).',
  },
  {
    id: 'drk-mc-09',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Espresso',
    question: 'What creates the golden-brown "crema" foam floating atop a freshly pulled shot of espresso?',
    options: [
      'Pressurized carbon dioxide gas trapped in emulsified coffee oils and proteins',
      'Whipped milk fat added inside the espresso portafilter',
      'Caramelized sugar coating roasted espresso beans',
      'Boiling steam condensing on the cold ceramic cup wall',
    ],
    answerIndex: 0,
    explanation: 'Brewing at ~9 bars dissolves CO₂ from freshly roasted coffee into liquid; when the shot hits atmospheric pressure, supersaturated gas escapes as microbubbles stabilized by coffee lipids.',
  },
  {
    id: 'drk-mc-10',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Brewing',
    question: 'In traditional Japanese sake brewing, which mold converts rice starch into fermentable sugars simultaneously while yeast ferments them into alcohol?',
    options: ['Aspergillus oryzae (koji)', 'Penicillium roqueforti', 'Saccharomyces boulardii', 'Rhizopus oligosporus'],
    answerIndex: 0,
    explanation: 'Unlike beer—which malts grain before fermentation—sake uses "multiple parallel fermentation," where koji enzymes release sugars at the same time yeast turns them into alcohol.',
  },
  {
    id: 'drk-mc-11',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Coffee Botany',
    question: 'How do Coffea canephora (Robusta) beans typically compare to Coffea arabica in caffeine content and flavor?',
    options: [
      'Robusta has roughly twice the caffeine and a bolder, earthier, more bitter profile',
      'Robusta has half the caffeine and bright floral blueberry notes',
      'Robusta is naturally caffeine-free and grows only above 2,000 meters',
      'Robusta and Arabica have identical caffeine levels but different bean colors',
    ],
    answerIndex: 0,
    explanation: 'Caffeine acts as a natural pest deterrent in low-altitude Robusta plants, giving Robusta about 2.2%–2.7% caffeine compared with roughly 1.2%–1.5% in Arabica.',
  },
  {
    id: 'drk-mc-12',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Herbal Infusions',
    question: 'South African rooibos "red tea" is naturally caffeine-free because it is actually harvested from which type of plant?',
    options: ['A needle-leafed legume shrub (Aspalathus linearis)', 'A highland hibiscus tree', 'A wild red-barked eucalyptus', 'A desert cactus blossom'],
    answerIndex: 0,
    explanation: 'Growing natively in South Africa’s Cederberg mountains, rooibos needles turn reddish-brown during oxidation and yield a sweet, low-tannin herbal tisane.',
  },

  // ===================== 5. Dining & Culinary Oddities (12: 6 easy, 6 advanced) =====================
  {
    id: 'fct-mc-01',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Preservation',
    question: 'Which natural food has been excavated intact and still technically edible from 3,000-year-old ancient Egyptian tombs?',
    options: ['Pure honey', 'Dried figs', 'Olive oil', 'Salted wheat flour'],
    answerIndex: 0,
    explanation: 'Honey’s ultra-low water activity, acidic pH (~3.9), and trace hydrogen peroxide created by bee enzymes prevent bacteria and mold from growing when sealed dry.',
  },
  {
    id: 'fct-mc-02',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Botany Oddity',
    question: 'Botanically speaking, which of these familiar grocery items IS classified as a true berry?',
    options: ['Banana', 'Strawberry', 'Raspberry', 'Blackberry'],
    answerIndex: 0,
    explanation: 'A botanical berry develops from a single flower with one ovary—making bananas, grapes, kiwis, and tomatoes true berries, while strawberries are accessory aggregate fruits.',
  },
  {
    id: 'fct-mc-03',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Food History',
    question: 'Before Heinz popularized tomato ketchup in the late 19th century, early British "catsup" recipes were commonly made with which main ingredients?',
    options: ['Mushrooms, walnuts, oysters, or anchovies', 'Apples, cinnamon, and maple syrup', 'Beets, horseradish, and sour cream', 'Red bell peppers and olive oil'],
    answerIndex: 0,
    explanation: 'The word descends from Hokkien Chinese fermented fish sauce (kê-tsiap); 18th-century European cooks adapted it as savory mushroom, walnut, or anchovy table sauces.',
  },
  {
    id: 'fct-mc-04',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Dining Culture',
    question: 'Where were modern crisp paper-slip fortune cookies actually popularized in the early 20th century?',
    options: ['California (inspired by Japanese tsujiura senbei crackers)', 'Beijing during the Ming Dynasty', 'Hong Kong dim sum tea houses', 'Singapore night markets'],
    answerIndex: 0,
    explanation: 'Historical research traces American fortune cookies to Japanese-American bakers in San Francisco and Los Angeles adapting Kyoto’s folded miso-sesame tsujiura senbei.',
  },
  {
    id: 'fct-mc-05',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Dairy Lore',
    question: 'Why does classic Cheddar or Red Leicester cheese often have a bright orange color?',
    options: [
      'A natural plant pigment called annatto from achiote seeds is added',
      'It is aged inside hollowed-out pumpkins',
      'Carrots are grated into the curds before pressing',
      'Orange mold naturally grows through the interior during aging',
    ],
    answerIndex: 0,
    explanation: 'Historically, spring grass beta-carotene gave rich milk a golden tint; cheesemakers began adding flavorless annatto seed extract to keep color consistent year-round.',
  },
  {
    id: 'fct-mc-06',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Wasabi',
    question: 'Most green "wasabi" paste served outside high-end Japanese sushi counters is primarily composed of what?',
    options: ['European horseradish, mustard, and green food coloring', 'Crushed green jalapeño peppers and avocado', 'Powdered green tea mixed with ginger root', 'Pickled daikon radish and spirulina'],
    answerIndex: 0,
    explanation: 'True Wasabia japonica rhizomes are slow-growing and lose fresh volatile aroma within 15 minutes of grating, so commercial tubes usually substitute horseradish.',
  },
  {
    id: 'fct-mc-07',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Botany',
    question: 'Broccoli, cauliflower, cabbage, kale, Brussels sprouts, and kohlrabi are all domesticated cultivars of which single plant species?',
    options: ['Brassica oleracea (wild mustard)', 'Solanum tuberosum', 'Allium cepa', 'Beta vulgaris'],
    answerIndex: 0,
    explanation: 'Centuries of selective breeding emphasized different organs of wild Brassica oleracea: flower buds (broccoli), lateral buds (Brussels sprouts), leaves (kale), or stems (kohlrabi).',
  },
  {
    id: 'fct-mc-08',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Taste Science',
    question: 'What famous culinary guide launched in 1900 was originally printed by a tire company to encourage French motorists to drive farther?',
    options: ['The Michelin Guide', 'Gault & Millau', 'The Zagat Survey', 'The James Beard Directory'],
    answerIndex: 0,
    explanation: 'Brothers André and Édouard Michelin gave away their little red guide with maps, tire-repair instructions, and restaurant recommendations; the 3-star system arrived in 1931.',
  },
  {
    id: 'fct-mc-09',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Sensory Science',
    question: 'Why does fresh cilantro (coriander leaf) taste distinctly soapy to roughly 10%–14% of people?',
    options: [
      'A genetic variation near the OR6A2 olfactory receptor boosts sensitivity to soapy aldehydes',
      'Cilantro stems absorb alkaline soap minerals from soil',
      'Some people lack salivary amylase to break down leafy chlorophyll',
      'Cilantro leaves release traces of baking soda when chewed',
    ],
    answerIndex: 0,
    explanation: 'Cilantro contains aliphatic aldehydes also found in soap; people with a specific OR6A2 smell-receptor variant detect those sharp aldehydes much more intensely.',
  },
  {
    id: 'fct-mc-10',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Food Physics',
    question: 'Why does airplane cabin food often taste noticeably blander at cruising altitude?',
    options: [
      'Low cabin humidity and lower air pressure dampen sweet and salty perception and aroma',
      'High altitude freezes human taste buds temporarily',
      'Aircraft galleys are prohibited from using salt or spices',
      'Pressurized air strips umami compounds out of cooked vegetables',
    ],
    answerIndex: 0,
    explanation: 'Studies show dry cabin air (~12% humidity), reduced pressure, and loud engine noise reduce sweet/salty sensitivity by roughly 20%–30%, while umami (like tomato juice) remains punchy.',
  },
  {
    id: 'fct-mc-11',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Cheese Science',
    question: 'What causes the crunchy white crystals found in aged Parmigiano-Reggiano or mature Gouda cheese?',
    options: [
      'Tyrosine amino acid clusters and calcium lactate crystals formed during aging',
      'Undissolved grains of coarse sea salt sprinkled inside the curds',
      'Crystallized cane sugar added to feed lactic bacteria',
      'Tiny fragments of hardened cheesecloth wax',
    ],
    answerIndex: 0,
    explanation: 'As enzymes slowly break down casein proteins over 18–36 months, liberated tyrosine amino acids clump into delicious crunchy crystals prized by cheese lovers.',
  },
  {
    id: 'fct-mc-12',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Spice History',
    question: 'What makes "white pepper" different from "black pepper" on your spice rack?',
    options: [
      'Both come from the same plant; white pepper is fully ripe berries with the outer skin removed',
      'White pepper is harvested from a totally different albino vine in Iceland',
      'White pepper is black pepper bleached in vinegar and sunlight',
      'White pepper is ground dried garlic blended with sea salt',
    ],
    answerIndex: 0,
    explanation: 'Black pepper is unripe green Piper nigrum berries dried whole until wrinkled and dark, while white pepper soaks ripe red berries to remove the outer pericarp, leaving the smooth seed.',
  },
];

export const FOOD_TF_BANK: readonly FoodTfQuestion[] = [
  // ===================== 1. World Classic Cuisines (8: 4 easy, 4 advanced) =====================
  {
    id: 'cui-tf-01',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Sushi',
    statement: 'The word "sushi" literally refers to vinegared seasoned rice rather than raw fish.',
    isTrue: true,
    explanation: 'True! "Sushi" refers to shari/sumeshi (rice seasoned with rice vinegar, salt, and sugar); thinly sliced raw fish served without rice is called sashimi.',
  },
  {
    id: 'cui-tf-02',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Pastries',
    statement: 'Croissants originated in Paris during the French Revolution.',
    isTrue: false,
    explanation: 'False! The crescent-shaped ancestor of the croissant is the Austrian kipferl from Vienna; Viennese baker August Zang popularized it in Paris in the 1830s, where French bakers laminated it with puff-pastry butter layers.',
  },
  {
    id: 'cui-tf-03',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Italy',
    statement: 'Authentic Parmigiano-Reggiano cheese can legally be made anywhere in Italy as long as it ages for 12 months.',
    isTrue: false,
    explanation: 'False! Under EU Protected Designation of Origin (PDO) law, authentic Parmigiano-Reggiano may only be produced in five specific northern provinces around Parma, Reggio Emilia, Modena, Mantua, and Bologna.',
  },
  {
    id: 'cui-tf-04',
    topic: 'cuisines',
    difficulty: 'easy',
    tag: 'Middle East',
    statement: 'Traditional tahini paste is made by grinding toasted or raw sesame seeds.',
    isTrue: true,
    explanation: 'True! Hulled sesame seeds are finely stone-ground into silky tahini, providing the rich nutty base for hummus, baba ghanoush, and halva.',
  },
  {
    id: 'cui-tf-05',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'Korea',
    statement: 'Traditional Korean kimchi always contained bright red chili pepper powder from its earliest centuries.',
    isTrue: false,
    explanation: 'False! Early Korean pickled vegetables were pale salted or radish-brined preparations ("baek kimchi"); New World chili peppers only arrived in Korea around the late 16th to 17th century.',
  },
  {
    id: 'cui-tf-06',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'Japan',
    statement: 'Japanese tempura frying technique was originally influenced by Portuguese missionaries in the 16th century.',
    isTrue: true,
    explanation: 'True! Portuguese traders in Nagasaki introduced batter-fried vegetables and seafood eaten during Ember Days (Quatuor Tempora), which Japanese chefs refined into ultra-light tempura.',
  },
  {
    id: 'cui-tf-07',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'France',
    statement: 'A traditional French mirepoix is built on a 2:1:1 ratio of onions, carrots, and celery.',
    isTrue: true,
    explanation: 'True! Two parts onion to one part carrot and one part celery is the classic aromatic ratio forming the flavor foundation of French stocks, braises, and soups.',
  },
  {
    id: 'cui-tf-08',
    topic: 'cuisines',
    difficulty: 'advanced',
    tag: 'Mexico',
    statement: 'Traditional Mexican Caesar salad was invented in Rome before emigrating to North America.',
    isTrue: false,
    explanation: 'False! Italian-immigrant restaurateur Caesar Cardini famously created the Caesar salad in Tijuana, Mexico, in 1924 during a busy Fourth of July weekend.',
  },

  // ===================== 2. Ingredient Origins & Geography (8: 4 easy, 4 advanced) =====================
  {
    id: 'ori-tf-01',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Fruits',
    statement: 'Kiwifruit is originally native to China, where it was historically known as the Chinese gooseberry.',
    isTrue: true,
    explanation: 'True! Seeds of Actinidia deliciosa were brought from China to New Zealand in 1904, where growers bred larger cultivars and renamed them "kiwifruit" in 1959 for export.',
  },
  {
    id: 'ori-tf-02',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Spices',
    statement: 'Chili peppers are native to India and Thailand.',
    isTrue: false,
    explanation: 'False! All Capsicum chili peppers originated in the Americas; Portuguese maritime traders introduced them to Goa, India, and Southeast Asia in the 16th century.',
  },
  {
    id: 'ori-tf-03',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Nuts',
    statement: 'Botanically, peanuts are underground legumes related to peas and lentils rather than true tree nuts.',
    isTrue: true,
    explanation: 'True! After pollination, the peanut flower stalk bends downward and pushes its developing seed pod underground to mature.',
  },
  {
    id: 'ori-tf-04',
    topic: 'origins',
    difficulty: 'easy',
    tag: 'Grains',
    statement: 'Quinoa is a true cereal grass in the same botanical family as wheat and barley.',
    isTrue: false,
    explanation: 'False! Quinoa is a pseudocereal seed in the amaranth family—closely related to spinach and beets—and is naturally gluten-free.',
  },
  {
    id: 'ori-tf-05',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Cacao',
    statement: 'Genetic and archaeological evidence traces the earliest known domestication of cacao trees to the upper Amazon region of South America.',
    isTrue: true,
    explanation: 'True! Ceramic vessels from Santa Ana-La Florida in southeastern Ecuador contain Theobroma cacao residue dating back over 5,300 years, predating Mesoamerican chocolate drinks.',
  },
  {
    id: 'ori-tf-06',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Tropical Fruit',
    statement: 'A pineapple grows as a single fruit hanging from the branch of a tall tropical palm tree.',
    isTrue: false,
    explanation: 'False! Pineapples grow close to the ground in the center of a spiky bromeliad rosette, and each pineapple is actually a fused cluster of dozens of individual flowers.',
  },
  {
    id: 'ori-tf-07',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Spices',
    statement: 'Allspice is a ground blend of cinnamon, nutmeg, and cloves mixed together in factories.',
    isTrue: false,
    explanation: 'False! Allspice is a single dried unripe berry from the Jamaican Pimenta dioica tree—named "allspice" because its single aroma resembles cinnamon, nutmeg, and cloves combined.',
  },
  {
    id: 'ori-tf-08',
    topic: 'origins',
    difficulty: 'advanced',
    tag: 'Staples',
    statement: 'Buckwheat is completely unrelated to wheat and contains zero gluten.',
    isTrue: true,
    explanation: 'True! Despite its name, buckwheat (Fagopyrum esculentum) is a triangular seed related to rhubarb and sorrel, prized in Japanese soba noodles and Breton galettes.',
  },

  // ===================== 3. Spices, Baking & Culinary Science (8: 4 easy, 4 advanced) =====================
  {
    id: 'sci-tf-01',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Meat Science',
    statement: 'Searing a steak at high heat creates a waterproof crust that "seals in" all the meat’s juices.',
    isTrue: false,
    explanation: 'False! Food scientists proved seared steaks actually lose slightly more moisture; searing is essential for deep Maillard crust flavor, not for sealing juices inside.',
  },
  {
    id: 'sci-tf-02',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Pasta',
    statement: 'Adding olive oil to boiling pasta water helps sauce cling better to cooked noodles.',
    isTrue: false,
    explanation: 'False! Oil floats on top and coats drained pasta in a slippery layer that makes sauce slide off; reserving starchy pasta water is the real secret to glossy, clinging sauce.',
  },
  {
    id: 'sci-tf-03',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Chili Heat',
    statement: 'Drinking cold milk calms spicy chili burn more effectively than drinking plain water.',
    isTrue: true,
    explanation: 'True! Capsaicin is fat-soluble, not water-soluble; dairy fat and casein proteins bind to capsaicin molecules and wash them away from mouth pain receptors.',
  },
  {
    id: 'sci-tf-04',
    topic: 'science',
    difficulty: 'easy',
    tag: 'Baking',
    statement: 'Double-acting baking powder releases gas twice: once when moistened in the bowl and again when heated in the oven.',
    isTrue: true,
    explanation: 'True! Double-acting baking powder combines sodium bicarbonate with both a fast-acting acid and a heat-activated acid so batters still lift strongly in the oven.',
  },
  {
    id: 'sci-tf-05',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Boiling',
    statement: 'Adding a normal pinch of table salt to a pot of pasta water makes it boil significantly faster.',
    isTrue: false,
    explanation: 'False! Dissolved salt slightly raises water’s boiling point; culinary salt levels change the boiling temperature by less than 0.2 °C, so salt is added to season the pasta itself.',
  },
  {
    id: 'sci-tf-06',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Cooking Alcohol',
    statement: 'All alcohol evaporates completely the instant wine or spirits hit a simmering pan.',
    isTrue: false,
    explanation: 'False! USDA retention tests show flambéing retains up to ~75% of alcohol, and even after 30 minutes of simmering, roughly 35% can remain unless reduced much longer.',
  },
  {
    id: 'sci-tf-07',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Garlic',
    statement: 'Waiting 10 minutes after crushing raw garlic before cooking preserves more pungent allicin compounds.',
    isTrue: true,
    explanation: 'True! Crushing garlic lets the enzyme alliinase convert alliin into aromatic allicin; immediate high heat deactivates alliinase before that conversion finishes.',
  },
  {
    id: 'sci-tf-08',
    topic: 'science',
    difficulty: 'advanced',
    tag: 'Baking',
    statement: 'Brown sugar keeps cookies chewier than white granulated sugar partly because molasses is hygroscopic and attracts moisture.',
    isTrue: true,
    explanation: 'True! Molasses contains invert sugars that pull and hold water molecules while adding slight acidity, yielding softer, chewier cookie centers.',
  },

  // ===================== 4. Coffee, Tea & Beverage Culture (8: 4 easy, 4 advanced) =====================
  {
    id: 'drk-tf-01',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Coffee',
    statement: 'Dark-roasted coffee beans always contain dramatically more caffeine per bean than light-roasted beans.',
    isTrue: false,
    explanation: 'False! Caffeine is heat-stable across normal roasting temperatures; per bean, light and dark roasts hold nearly the same caffeine—though dark beans weigh slightly less per scoop.',
  },
  {
    id: 'drk-tf-02',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Decaf',
    statement: 'Decaffeinated coffee is 100.0% free of every trace of caffeine.',
    isTrue: false,
    explanation: 'False! Commercial decaffeination removes about 97%–99% of caffeine, so a standard 8-ounce cup of decaf still contains roughly 2 to 7 milligrams of caffeine.',
  },
  {
    id: 'drk-tf-03',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Coffee Botany',
    statement: 'A "coffee bean" is actually the roasted pit (seed) from inside a bright red or yellow fruit called a coffee cherry.',
    isTrue: true,
    explanation: 'True! Each coffee cherry normally holds two flat-sided seeds nestled inside sweet mucilage; rare single-seed cherries are prized as "peaberries."',
  },
  {
    id: 'drk-tf-04',
    topic: 'drinks',
    difficulty: 'easy',
    tag: 'Tea',
    statement: 'Steeping delicate Japanese sencha green tea in 100 °C boiling water tends to extract harsh bitter tannins.',
    isTrue: true,
    explanation: 'True! Lowering water temperature to about 70 °C–80 °C (158 °F–176 °F) highlights sweet amino acids while limiting astringent catechin extraction.',
  },
  {
    id: 'drk-tf-05',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Cold Brew',
    statement: 'Cold brew coffee typically has noticeably lower perceived acidity than hot-brewed coffee made from the same beans.',
    isTrue: true,
    explanation: 'True! Cold water extracts fewer sharp organic acids and bitter volatile compounds over 12–18 hours, resulting in a smoother, sweeter-tasting concentrate.',
  },
  {
    id: 'drk-tf-06',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Tea Chemistry',
    statement: 'White tea always has zero caffeine because its leaves are never oxidized.',
    isTrue: false,
    explanation: 'False! Young unopened tea buds used in Silver Needle white tea actually protect themselves with abundant caffeine—sometimes rivaling or exceeding standard green tea.',
  },
  {
    id: 'drk-tf-07',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Sparkling Wine',
    statement: 'In traditional-method Champagne production, the bubbles are created by a second fermentation directly inside the sealed bottle.',
    isTrue: true,
    explanation: 'True! Adding a tiny liqueur de tirage (yeast and sugar) into each bottle traps natural CO₂ under pressure before aging on lees and disgorging.',
  },
  {
    id: 'drk-tf-08',
    topic: 'drinks',
    difficulty: 'advanced',
    tag: 'Coffee History',
    statement: 'Espresso shots typically contain more total caffeine than a 12-ounce (355 ml) mug of standard drip-brewed filter coffee.',
    isTrue: false,
    explanation: 'False! Espresso is more concentrated per milliliter, but a single 1-ounce shot (~63 mg caffeine) has less total caffeine than a 12-ounce drip coffee (~140–180 mg).',
  },

  // ===================== 5. Dining & Culinary Oddities (8: 4 easy, 4 advanced) =====================
  {
    id: 'fct-tf-01',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Chocolate',
    statement: 'True white chocolate contains cocoa butter from the cacao bean, even though it contains no dark cocoa solids.',
    isTrue: true,
    explanation: 'True! Food regulations require real white chocolate to include at least 20% cocoa butter combined with milk solids and sugar—otherwise it must be labeled "white confection."',
  },
  {
    id: 'fct-tf-02',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Produce',
    statement: 'A fresh red bell pepper actually contains more vitamin C by weight than a fresh orange.',
    isTrue: true,
    explanation: 'True! Red bell peppers deliver roughly 128 mg of vitamin C per 100 grams—more than double an orange’s ~53 mg per 100 grams.',
  },
  {
    id: 'fct-tf-03',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Nuts & Seeds',
    statement: 'Almonds, pistachios, and walnuts are all true botanical nuts.',
    isTrue: false,
    explanation: 'False! Almonds, pistachios, and walnuts are botanically drupe seeds (stone fruits related to peaches and plums), whereas hazelnuts, chestnuts, and acorns are true botanical nuts.',
  },
  {
    id: 'fct-tf-04',
    topic: 'facts',
    difficulty: 'easy',
    tag: 'Senses',
    statement: 'The human tongue is divided into strict isolated zones—only the tip tastes sweet and only the back tastes bitter.',
    isTrue: false,
    explanation: 'False! The classic "tongue map" was a 20th-century mistranslation of a 1901 German paper; all five basic tastes—sweet, salty, sour, bitter, and umami—are detected across the entire tongue.',
  },
  {
    id: 'fct-tf-05',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Fruit Ripening',
    statement: 'Storing bananas next to unripe avocados inside a paper bag speeds up ripening because bananas emit ethylene gas.',
    isTrue: true,
    explanation: 'True! Bananas are climacteric fruits that release natural ethylene plant hormone, triggering nearby avocados, pears, or kiwis to soften and sweeten faster.',
  },
  {
    id: 'fct-tf-06',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Food Law',
    statement: 'In 1893, the U.S. Supreme Court officially ruled that tomatoes should be taxed as vegetables rather than fruits for customs purposes.',
    isTrue: true,
    explanation: 'True! In Nix v. Hedden, the court acknowledged tomatoes are botanically fruits but ruled they fall under vegetable tariffs because they are eaten with main savory meals rather than dessert.',
  },
  {
    id: 'fct-tf-07',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Spice Heat',
    statement: 'Most of a chili pepper’s capsaicin heat is produced inside the tiny round seeds themselves.',
    isTrue: false,
    explanation: 'False! Capsaicin is synthesized in the white inner pith (placenta) that holds the seeds; seeds only taste hot because they brush against that oil-rich membrane.',
  },
  {
    id: 'fct-tf-08',
    topic: 'facts',
    difficulty: 'advanced',
    tag: 'Ocean Food',
    statement: 'Fresh cranberries bounce like tiny rubber balls when ripe because of four tiny air pockets inside each berry.',
    isTrue: true,
    explanation: 'True! Growers historically sorted sound cranberries with "bounce boards"—healthy firm berries hop over barriers while bruised or rotten berries fall short.',
  },
];

export function filterMcPool(
  topics: readonly FoodTopicId[],
  difficulty: 'all' | FoodDifficulty,
): FoodMcQuestion[] {
  const topicSet = new Set(topics);
  return FOOD_MC_BANK.filter(
    (item) => topicSet.has(item.topic) && (difficulty === 'all' || item.difficulty === difficulty),
  );
}

export function filterTfPool(
  topics: readonly FoodTopicId[],
  difficulty: 'all' | FoodDifficulty,
): FoodTfQuestion[] {
  const topicSet = new Set(topics);
  return FOOD_TF_BANK.filter(
    (item) => topicSet.has(item.topic) && (difficulty === 'all' || item.difficulty === difficulty),
  );
}

export function shuffleMcOptions(item: FoodMcQuestion): ShuffledFoodMcQuestion {
  const indexed = item.options.map((text, idx) => ({
    text,
    isCorrect: idx === item.answerIndex,
  }));
  const mixed = shuffle(indexed);
  const correctOptionIndex = mixed.findIndex((entry) => entry.isCorrect);
  return {
    id: item.id,
    topic: item.topic,
    difficulty: item.difficulty,
    tag: item.tag,
    question: item.question,
    options: mixed.map((entry) => entry.text),
    correctOptionIndex,
    explanation: item.explanation,
  };
}

export function buildMcRound(params: {
  topics: readonly FoodTopicId[];
  difficulty: 'all' | FoodDifficulty;
  count: number;
  excludeIds: ReadonlySet<string>;
}): { questions: ShuffledFoodMcQuestion[]; recycledDeck: boolean } {
  const pool = filterMcPool(params.topics, params.difficulty);
  if (pool.length === 0) return { questions: [], recycledDeck: false };

  const targetCount = Math.min(params.count, pool.length);
  const unseen = pool.filter((item) => !params.excludeIds.has(item.id));

  let selected: FoodMcQuestion[];
  let recycledDeck = false;

  if (unseen.length >= targetCount) {
    selected = shuffle(unseen).slice(0, targetCount);
  } else {
    recycledDeck = params.excludeIds.size > 0;
    const remainderNeeded = targetCount - unseen.length;
    const seen = pool.filter((item) => params.excludeIds.has(item.id));
    selected = shuffle([...shuffle(unseen), ...shuffle(seen).slice(0, remainderNeeded)]);
  }

  return {
    questions: selected.map(shuffleMcOptions),
    recycledDeck,
  };
}

export function buildTfRound(params: {
  topics: readonly FoodTopicId[];
  difficulty: 'all' | FoodDifficulty;
  count: number;
  excludeIds: ReadonlySet<string>;
}): { questions: FoodTfQuestion[]; recycledDeck: boolean } {
  const pool = filterTfPool(params.topics, params.difficulty);
  if (pool.length === 0) return { questions: [], recycledDeck: false };

  const targetCount = Math.min(params.count, pool.length);
  const unseen = pool.filter((item) => !params.excludeIds.has(item.id));

  let selected: FoodTfQuestion[];
  let recycledDeck = false;

  if (unseen.length >= targetCount) {
    selected = shuffle(unseen).slice(0, targetCount);
  } else {
    recycledDeck = params.excludeIds.size > 0;
    const remainderNeeded = targetCount - unseen.length;
    const seen = pool.filter((item) => params.excludeIds.has(item.id));
    selected = shuffle([...shuffle(unseen), ...shuffle(seen).slice(0, remainderNeeded)]);
  }

  return { questions: selected, recycledDeck };
}

export function buildPartyRound(params: {
  topics: readonly FoodTopicId[];
  difficulty: 'all' | FoodDifficulty;
  count: number;
  excludeIds: ReadonlySet<string>;
}): { cards: PartyTriviaCard[]; recycledDeck: boolean } {
  const mcPool = filterMcPool(params.topics, params.difficulty);
  const tfPool = filterTfPool(params.topics, params.difficulty);
  const combined: Array<
    { kind: 'mc'; raw: FoodMcQuestion } | { kind: 'tf'; raw: FoodTfQuestion }
  > = [
    ...mcPool.map((raw) => ({ kind: 'mc' as const, raw })),
    ...tfPool.map((raw) => ({ kind: 'tf' as const, raw })),
  ];

  if (combined.length === 0) return { cards: [], recycledDeck: false };

  const targetCount = Math.min(params.count, combined.length);
  const unseen = combined.filter((entry) => !params.excludeIds.has(entry.raw.id));

  let picked: typeof combined;
  let recycledDeck = false;

  if (unseen.length >= targetCount) {
    picked = shuffle(unseen).slice(0, targetCount);
  } else {
    recycledDeck = params.excludeIds.size > 0;
    const remainderNeeded = targetCount - unseen.length;
    const seen = combined.filter((entry) => params.excludeIds.has(entry.raw.id));
    picked = shuffle([...shuffle(unseen), ...shuffle(seen).slice(0, remainderNeeded)]);
  }

  const cards: PartyTriviaCard[] = picked.map((entry) =>
    entry.kind === 'mc'
      ? { kind: 'mc', item: shuffleMcOptions(entry.raw) }
      : { kind: 'tf', item: entry.raw },
  );

  return { cards, recycledDeck };
}
