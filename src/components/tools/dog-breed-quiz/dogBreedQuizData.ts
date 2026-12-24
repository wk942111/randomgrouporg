import { randomInt, shuffle } from '@/utils/random';

export type DogBreedGroup =
  | 'sporting'
  | 'hound'
  | 'working'
  | 'terrier'
  | 'toy'
  | 'nonSporting'
  | 'herding';

export type DogGroupFilter = 'all' | DogBreedGroup;
export type DogSizeClass = 'toy' | 'small' | 'medium' | 'large' | 'giant';
export type DogLevel = 'low' | 'moderate' | 'high';
export type QuizMode = 'mixed' | 'traits' | 'attributes' | 'groupClassify';
export type QuestionKind = 'traits' | 'origin' | 'size' | 'shedding' | 'groupClassify';
export type RoundLength = 10 | 20 | 'all';

export interface DogBreedProfile {
  readonly id: string;
  readonly name: string;
  readonly group: DogBreedGroup;
  readonly origin: string;
  readonly size: DogSizeClass;
  readonly weightRange: string;
  readonly shedding: DogLevel;
  readonly energy: DogLevel;
  readonly coat: string;
  readonly traitClue: string;
  readonly funFact: string;
  readonly confusableIds: readonly string[];
}

export interface DogQuizOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly sizeKey?: DogSizeClass;
  readonly levelKey?: DogLevel;
  readonly groupKey?: DogBreedGroup;
}

export interface GeneratedDogQuestion {
  readonly kind: QuestionKind;
  readonly profile: DogBreedProfile;
  readonly options: readonly DogQuizOption[];
}

export const DOG_BREED_GROUPS: readonly DogBreedGroup[] = [
  'sporting',
  'hound',
  'working',
  'terrier',
  'toy',
  'nonSporting',
  'herding',
] as const;

export const DOG_SIZE_CLASSES: readonly DogSizeClass[] = [
  'toy',
  'small',
  'medium',
  'large',
  'giant',
] as const;

export const DOG_LEVELS: readonly DogLevel[] = ['low', 'moderate', 'high'] as const;

export const DOG_BREED_PROFILES: readonly DogBreedProfile[] = [
  // ===================== SPORTING (8) =====================
  {
    id: 'golden-retriever',
    name: 'Golden Retriever',
    group: 'sporting',
    origin: 'Scotland',
    size: 'large',
    weightRange: '25–34 kg (55–75 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Dense water-repellent feathered double coat',
    traitClue: 'Friendly, eager water retriever with a feathered cream-to-amber coat, soft mouth, and broad skull bred in the Scottish Highlands.',
    funFact: 'Lord Tweedmouth kept detailed studbooks starting in 1868 to pair yellow retrievers with Tweed Water Spaniels for reliable waterfowl work.',
    confusableIds: ['labrador-retriever', 'irish-setter', 'brittany'],
  },
  {
    id: 'labrador-retriever',
    name: 'Labrador Retriever',
    group: 'sporting',
    origin: 'Canada (Newfoundland)',
    size: 'large',
    weightRange: '25–36 kg (55–80 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Short dense double coat with thick otter tail',
    traitClue: 'Athletic swimmer with webbed paws, a thick rudder-like otter tail, and a short water-resistant coat in yellow, black, or chocolate.',
    funFact: 'Early ancestors called St. John’s water dogs helped Atlantic fishermen haul cod nets and retrieve escaped fish from icy water.',
    confusableIds: ['golden-retriever', 'weimaraner', 'german-shorthaired-pointer'],
  },
  {
    id: 'cocker-spaniel',
    name: 'Cocker Spaniel',
    group: 'sporting',
    origin: 'United States',
    size: 'medium',
    weightRange: '9–14 kg (20–30 lb)',
    shedding: 'moderate',
    energy: 'moderate',
    coat: 'Long silky coat with heavy ear and leg feathering',
    traitClue: 'Compact flushing spaniel with long velvety pendulous ears, expressive round dark eyes, and a merry continuously wagging tail.',
    funFact: 'The breed name comes from its historical specialty of flushing woodcock birds from dense woodland brush.',
    confusableIds: ['cavalier-king-charles-spaniel', 'brittany', 'irish-setter'],
  },
  {
    id: 'german-shorthaired-pointer',
    name: 'German Shorthaired Pointer',
    group: 'sporting',
    origin: 'Germany',
    size: 'large',
    weightRange: '20–32 kg (45–70 lb)',
    shedding: 'moderate',
    energy: 'high',
    coat: 'Short sleek liver or liver-and-white ticked coat',
    traitClue: 'All-purpose pointing and retrieving athlete with a sleek liver-spotted coat, webbed feet, and intense focus on upland birds.',
    funFact: 'Nineteenth-century German hunters bred this dog to point feathered game, trail wounded quarry, and retrieve from water alike.',
    confusableIds: ['vizsla', 'weimaraner', 'labrador-retriever'],
  },
  {
    id: 'irish-setter',
    name: 'Irish Setter',
    group: 'sporting',
    origin: 'Ireland',
    size: 'large',
    weightRange: '27–32 kg (60–70 lb)',
    shedding: 'moderate',
    energy: 'high',
    coat: 'Silky mahogany-red coat with long fringes',
    traitClue: 'Tall, swift bird dog famed for its gleaming mahogany-red feathered coat, rollicking temperament, and sweeping field stride.',
    funFact: 'Earlier Irish Setters were predominantly red and white before nineteenth-century breeders favored solid chestnut-red lines.',
    confusableIds: ['golden-retriever', 'vizsla', 'brittany'],
  },
  {
    id: 'weimaraner',
    name: 'Weimaraner',
    group: 'sporting',
    origin: 'Germany',
    size: 'large',
    weightRange: '25–41 kg (55–90 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Sleek single silver-gray coat',
    traitClue: 'Long-legged silver-gray hunting dog with light amber or blue-gray eyes, velvety folded ears, and exceptional stamina.',
    funFact: 'Nicknamed the Gray Ghost, it was originally bred for the court of Weimar to track big game such as boar and deer.',
    confusableIds: ['vizsla', 'german-shorthaired-pointer', 'doberman-pinscher'],
  },
  {
    id: 'vizsla',
    name: 'Vizsla',
    group: 'sporting',
    origin: 'Hungary',
    size: 'medium',
    weightRange: '20–27 kg (44–60 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Short golden-rust single coat without undercoat',
    traitClue: 'Lean golden-rust pointer with a self-colored reddish nose, affectionate Velcro-dog devotion, and tireless field speed.',
    funFact: 'Medieval Hungarian etchings show hunters accompanied by falconers and swift rust-colored dogs ancestral to the modern Vizsla.',
    confusableIds: ['weimaraner', 'german-shorthaired-pointer', 'rhodesian-ridgeback'],
  },
  {
    id: 'brittany',
    name: 'Brittany',
    group: 'sporting',
    origin: 'France',
    size: 'medium',
    weightRange: '14–18 kg (30–40 lb)',
    shedding: 'moderate',
    energy: 'high',
    coat: 'Dense flat or slightly wavy orange-and-white coat',
    traitClue: 'High-legged, agile French bird dog with an orange-or-liver patched coat, short natural or docked tail, and keen pointing instinct.',
    funFact: 'Although once called the Brittany Spaniel, it works more like a nimble pointer and setter than a close-flushing spaniel.',
    confusableIds: ['cocker-spaniel', 'german-shorthaired-pointer', 'golden-retriever'],
  },

  // ===================== HOUND (8) =====================
  {
    id: 'beagle',
    name: 'Beagle',
    group: 'hound',
    origin: 'England',
    size: 'small',
    weightRange: '9–11 kg (20–25 lb)',
    shedding: 'moderate',
    energy: 'high',
    coat: 'Short weather-resistant tricolor or bicolor coat',
    traitClue: 'Compact pack scent hound with a white-tipped tail held high like a flag, soft pleading eyes, and a musical baying voice.',
    funFact: 'With roughly 220 million scent receptors, Beagles are frequently trained for airport agricultural detection teams.',
    confusableIds: ['basset-hound', 'bloodhound', 'dachshund'],
  },
  {
    id: 'dachshund',
    name: 'Dachshund',
    group: 'hound',
    origin: 'Germany',
    size: 'small',
    weightRange: '7–14 kg (16–32 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Smooth, wirehaired, or longhaired coat varieties',
    traitClue: 'Bold low-slung scent hound with an elongated muscular body, paddle-like digging paws, and deep resonant bark.',
    funFact: 'Its German name literally translates to badger dog, reflecting its fearless tunnel-hunting heritage.',
    confusableIds: ['basset-hound', 'beagle', 'pembroke-welsh-corgi'],
  },
  {
    id: 'greyhound',
    name: 'Greyhound',
    group: 'hound',
    origin: 'Egypt / Great Britain',
    size: 'large',
    weightRange: '27–32 kg (60–70 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Very short smooth single coat',
    traitClue: 'Aerodynamic sighthound with a deep narrow chest, flexible double-suspension gallop, and calm couch-loving temperament indoors.',
    funFact: 'Capable of sprinting up to 72 km/h (45 mph), it is the fastest canine breed over short distances.',
    confusableIds: ['whippet', 'afghan-hound', 'rhodesian-ridgeback'],
  },
  {
    id: 'basset-hound',
    name: 'Basset Hound',
    group: 'hound',
    origin: 'France',
    size: 'medium',
    weightRange: '18–29 kg (40–65 lb)',
    shedding: 'moderate',
    energy: 'low',
    coat: 'Short dense smooth coat over loose wrinkled skin',
    traitClue: 'Heavy-boned low-to-the-ground scent hound with sweeping velvet ears that stir scents toward its nose and droopy eyes.',
    funFact: 'Its short legs were intentionally selected so hunters on foot could keep pace while following a scent trail through dense brush.',
    confusableIds: ['beagle', 'bloodhound', 'dachshund'],
  },
  {
    id: 'bloodhound',
    name: 'Bloodhound',
    group: 'hound',
    origin: 'Belgium / France',
    size: 'giant',
    weightRange: '36–50 kg (80–110 lb)',
    shedding: 'moderate',
    energy: 'moderate',
    coat: 'Short sleek coat with heavy facial wrinkles',
    traitClue: 'Massive, deeply wrinkled trailing hound with long pendulous ears and a loose dewlap that trap airborne scent molecules.',
    funFact: 'A Bloodhound can follow a human scent trail several days old across miles of changing terrain.',
    confusableIds: ['basset-hound', 'beagle', 'rhodesian-ridgeback'],
  },
  {
    id: 'whippet',
    name: 'Whippet',
    group: 'hound',
    origin: 'England',
    size: 'medium',
    weightRange: '11–18 kg (25–40 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Short fine close-lying coat',
    traitClue: 'Medium-sized streamlined sighthound with rose-shaped ears, arched loin, and explosive burst speed paired with quiet indoor manners.',
    funFact: 'Developed by nineteenth-century northern English coal miners for rabbit coursing and straight-track rag racing.',
    confusableIds: ['greyhound', 'rhodesian-ridgeback', 'weimaraner'],
  },
  {
    id: 'rhodesian-ridgeback',
    name: 'Rhodesian Ridgeback',
    group: 'hound',
    origin: 'Southern Africa',
    size: 'large',
    weightRange: '32–39 kg (70–85 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Short wheaten coat with a reverse-growing dorsal ridge',
    traitClue: 'Muscular wheaten-colored hound distinguished by a symmetrical stripe of hair growing backward along its spine.',
    funFact: 'Bred to track and hold big game at bay in arid savannas, earning the historical nickname African Lion Hound.',
    confusableIds: ['vizsla', 'greyhound', 'boxer'],
  },
  {
    id: 'afghan-hound',
    name: 'Afghan Hound',
    group: 'hound',
    origin: 'Afghanistan',
    size: 'large',
    weightRange: '23–27 kg (50–60 lb)',
    shedding: 'moderate',
    energy: 'moderate',
    coat: 'Long flowing silky coat with short-haired saddle',
    traitClue: 'Aristocratic mountain sighthound with a dramatic flowing coat, high hipbones for agile turns, and a ring-curled tail tip.',
    funFact: 'Its thick flowing coat evolved to insulate the dog in freezing Afghan mountain passes while hunting ibex and snow leopards.',
    confusableIds: ['greyhound', 'whippet', 'old-english-sheepdog'],
  },

  // ===================== WORKING (8) =====================
  {
    id: 'siberian-husky',
    name: 'Siberian Husky',
    group: 'working',
    origin: 'Russia (Siberia)',
    size: 'medium',
    weightRange: '16–27 kg (35–60 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Plush double coat with brush tail',
    traitClue: 'Medium-sized endurance sled dog with triangular erect ears, almond-shaped blue or parti-colored eyes, and vocal howling.',
    funFact: 'Chukchi breeders refined the breed to haul light loads at brisk speeds over vast Arctic distances on modest rations.',
    confusableIds: ['alaskan-malamute', 'shiba-inu', 'german-shepherd'],
  },
  {
    id: 'alaskan-malamute',
    name: 'Alaskan Malamute',
    group: 'working',
    origin: 'United States (Alaska)',
    size: 'giant',
    weightRange: '34–39 kg (75–85 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Thick coarse guard coat over dense oily undercoat',
    traitClue: 'Heavy-boned Arctic freight dog with brown almond eyes, a broad head, and a heavily plumed tail curled over its back.',
    funFact: 'Unlike the lighter Siberian Husky built for speed, this powerhouse always has brown eyes and was bred for heavy freight pulling.',
    confusableIds: ['siberian-husky', 'bernese-mountain-dog', 'saint-bernard'],
  },
  {
    id: 'boxer',
    name: 'Boxer',
    group: 'working',
    origin: 'Germany',
    size: 'large',
    weightRange: '25–32 kg (55–70 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Short tight fawn or brindle coat with dark mask',
    traitClue: 'Square-built playful guardian with a blunt upturned muzzle, pronounced underbite, and habit of batting with its front paws.',
    funFact: 'Descended from the German Bullenbeisser, it served as one of the earliest military messenger and police breeds in Europe.',
    confusableIds: ['rottweiler', 'doberman-pinscher', 'bulldog'],
  },
  {
    id: 'rottweiler',
    name: 'Rottweiler',
    group: 'working',
    origin: 'Germany',
    size: 'large',
    weightRange: '36–61 kg (80–135 lb)',
    shedding: 'moderate',
    energy: 'moderate',
    coat: 'Short straight black coat with rust markings',
    traitClue: 'Sturdy black-and-tan working guardian with a broad head, confident calm bearing, and historical strength for pulling carts.',
    funFact: 'Named after the German town of Rottweil, where drovers used them to herd cattle and pull butcher carts loaded with meat.',
    confusableIds: ['doberman-pinscher', 'boxer', 'bernese-mountain-dog'],
  },
  {
    id: 'doberman-pinscher',
    name: 'Doberman Pinscher',
    group: 'working',
    origin: 'Germany',
    size: 'large',
    weightRange: '27–45 kg (60–100 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Smooth short black, red, blue, or fawn coat with rust points',
    traitClue: 'Sleek, square, wedge-headed protection dog prized for lightning reflexes, athletic elegance, and fearless loyalty.',
    funFact: 'Tax collector Karl Friedrich Louis Dobermann developed the breed in 1890s Thuringia to escort him on cash rounds.',
    confusableIds: ['rottweiler', 'boxer', 'weimaraner'],
  },
  {
    id: 'bernese-mountain-dog',
    name: 'Bernese Mountain Dog',
    group: 'working',
    origin: 'Switzerland',
    size: 'giant',
    weightRange: '32–52 kg (70–115 lb)',
    shedding: 'high',
    energy: 'moderate',
    coat: 'Long silky jet-black tricolor coat with white chest cross',
    traitClue: 'Gentle Swiss farm giant clad in a silky jet-black, rust, and white coat with rust cheek spots above warm dark eyes.',
    funFact: 'One of four Swiss Sennenhund breeds, it is the only member with a long silky coat suited to icy Alpine winters.',
    confusableIds: ['saint-bernard', 'alaskan-malamute', 'rottweiler'],
  },
  {
    id: 'saint-bernard',
    name: 'Saint Bernard',
    group: 'working',
    origin: 'Switzerland',
    size: 'giant',
    weightRange: '54–82 kg (120–180 lb)',
    shedding: 'high',
    energy: 'low',
    coat: 'Dense smooth or rough red-and-white coat with dark mask',
    traitClue: 'Colossal Alpine rescue dog with a massive skull, soulful furrowed brow, gentle patience, and white-and-mahogany markings.',
    funFact: 'Monks at the Great St. Bernard Pass hospice bred these dogs to locate travelers buried by snowstorms; the brandy keg is a myth.',
    confusableIds: ['bernese-mountain-dog', 'great-dane', 'alaskan-malamute'],
  },
  {
    id: 'great-dane',
    name: 'Great Dane',
    group: 'working',
    origin: 'Germany',
    size: 'giant',
    weightRange: '50–79 kg (110–175 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Short sleek coat in fawn, brindle, harlequin, black, or blue',
    traitClue: 'Towering yet regal giant nicknamed the Apollo of Dogs, combining tremendous height with a gentle indoor disposition.',
    funFact: 'Despite the English name, the breed was refined in Germany as the Deutsche Dogge to hunt wild boar on noble estates.',
    confusableIds: ['saint-bernard', 'doberman-pinscher', 'greyhound'],
  },

  // ===================== TERRIER (8) =====================
  {
    id: 'jack-russell-terrier',
    name: 'Jack Russell Terrier',
    group: 'terrier',
    origin: 'England',
    size: 'small',
    weightRange: '6–8 kg (13–17 lb)',
    shedding: 'moderate',
    energy: 'high',
    coat: 'Predominantly white smooth, broken, or rough coat',
    traitClue: 'Feisty, spring-loaded small white terrier with tan or black patches, V-shaped folded ears, and extraordinary leaping power.',
    funFact: 'Parson John Russell bred the line in nineteenth-century Devon to run alongside foxhounds and bolt foxes from burrows.',
    confusableIds: ['west-highland-white-terrier', 'scottish-terrier', 'beagle'],
  },
  {
    id: 'bull-terrier',
    name: 'Bull Terrier',
    group: 'terrier',
    origin: 'England',
    size: 'medium',
    weightRange: '22–32 kg (50–70 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Short glossy harsh coat in white or colored markings',
    traitClue: 'Unmistakable muscular terrier with an egg-shaped down-faced skull, tiny triangular sunken eyes, and clownish exuberance.',
    funFact: 'It is the only recognized breed with triangular eyes set obliquely into a smooth egg-shaped head profile.',
    confusableIds: ['staffordshire-bull-terrier', 'boston-terrier', 'boxer'],
  },
  {
    id: 'scottish-terrier',
    name: 'Scottish Terrier',
    group: 'terrier',
    origin: 'Scotland',
    size: 'small',
    weightRange: '8–10 kg (18–22 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Wiry weatherproof outer coat with long beard and skirt',
    traitClue: 'Dignified low-set Highland terrier with pointed erect ears, bushy eyebrows, a dark wiry coat, and independent spirit.',
    funFact: 'Fala, President Franklin D. Roosevelt’s famous black companion, made this compact silhouette an American icon.',
    confusableIds: ['west-highland-white-terrier', 'miniature-schnauzer', 'jack-russell-terrier'],
  },
  {
    id: 'west-highland-white-terrier',
    name: 'West Highland White Terrier',
    group: 'terrier',
    origin: 'Scotland',
    size: 'small',
    weightRange: '7–9 kg (15–20 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Harsh pure white double coat with chrysanthemum face',
    traitClue: 'Perky all-white Scottish earthdog with a carrot-shaped tail, button-black nose, and bright mischievous expression.',
    funFact: 'Breeders selected pure white coats so the dog would remain clearly visible against dark Highland heather and burrows.',
    confusableIds: ['scottish-terrier', 'bichon-frise', 'maltese'],
  },
  {
    id: 'airedale-terrier',
    name: 'Airedale Terrier',
    group: 'terrier',
    origin: 'England',
    size: 'large',
    weightRange: '23–32 kg (50–70 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Dense wiry tan coat with black or grizzle saddle',
    traitClue: 'Largest of all terriers, sporting a black-and-tan wiry coat, bearded rectangular muzzle, and versatile working intelligence.',
    funFact: 'Known as the King of Terriers, it was created in Yorkshire’s Aire Valley by crossing Otterhounds with Old English Terriers.',
    confusableIds: ['soft-coated-wheaten-terrier', 'miniature-schnauzer', 'scottish-terrier'],
  },
  {
    id: 'miniature-schnauzer',
    name: 'Miniature Schnauzer',
    group: 'terrier',
    origin: 'Germany',
    size: 'small',
    weightRange: '5–9 kg (11–20 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Wiry double coat with prominent mustache and leg furnishings',
    traitClue: 'Alert German farm ratter with a signature bushy white-or-salt-and-pepper beard, expressive eyebrows, and square sturdy frame.',
    funFact: 'Its name derives from the German word Schnauze (snout), highlighting its distinctive whiskered muzzle.',
    confusableIds: ['scottish-terrier', 'airedale-terrier', 'soft-coated-wheaten-terrier'],
  },
  {
    id: 'soft-coated-wheaten-terrier',
    name: 'Soft Coated Wheaten Terrier',
    group: 'terrier',
    origin: 'Ireland',
    size: 'medium',
    weightRange: '14–18 kg (30–40 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Single silky wavy coat in ripening wheat tones',
    traitClue: 'Medium Irish farm terrier with a single silky golden-wheat coat, dark eyes peeking through bangs, and exuberant greeting leaps.',
    funFact: 'Puppies are born dark reddish or mahogany brown and gradually lighten into pale wheat color by age two.',
    confusableIds: ['airedale-terrier', 'miniature-schnauzer', 'poodle-standard'],
  },
  {
    id: 'staffordshire-bull-terrier',
    name: 'Staffordshire Bull Terrier',
    group: 'terrier',
    origin: 'England',
    size: 'medium',
    weightRange: '11–17 kg (24–38 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Short smooth close-lying coat',
    traitClue: 'Compact, powerfully muscled terrier with a broad smiling jaw, rose or half-prick ears, and famously affectionate family bond.',
    funFact: 'Originating in the coal-mining regions of Staffordshire, its gentle devotion to children earned it the nickname Nanny Dog in Britain.',
    confusableIds: ['bull-terrier', 'boxer', 'french-bulldog'],
  },

  // ===================== TOY (8) =====================
  {
    id: 'chihuahua',
    name: 'Chihuahua',
    group: 'toy',
    origin: 'Mexico',
    size: 'toy',
    weightRange: '1.5–3 kg (3–6 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Smooth glossy or long feathered coat',
    traitClue: 'Smallest recognized dog breed, featuring an apple-dome skull, huge flared ears, luminous eyes, and bold terrier-like confidence.',
    funFact: 'Named after the Mexican state of Chihuahua, its ancestors likely descend from the ancient Techichi kept by Toltec civilizations.',
    confusableIds: ['papillon', 'yorkshire-terrier', 'pomeranian'],
  },
  {
    id: 'pomeranian',
    name: 'Pomeranian',
    group: 'toy',
    origin: 'Germany / Poland',
    size: 'toy',
    weightRange: '1.4–3.2 kg (3–7 lb)',
    shedding: 'high',
    energy: 'moderate',
    coat: 'Abundant stand-off double coat with lush neck ruff',
    traitClue: 'Foxy-faced tiny spitz wrapped in a cloud-like double coat with a plumed tail laid flat across its back and lively bark.',
    funFact: 'Queen Victoria popularized downsized toy lines in the late 1800s from much larger Arctic-spitz ancestors weighing over 13 kg.',
    confusableIds: ['shiba-inu', 'chihuahua', 'papillon'],
  },
  {
    id: 'pug',
    name: 'Pug',
    group: 'toy',
    origin: 'China',
    size: 'small',
    weightRange: '6–8 kg (14–18 lb)',
    shedding: 'high',
    energy: 'low',
    coat: 'Short smooth fawn or black coat with dark mask',
    traitClue: 'Square, cobby companion dog with deep forehead wrinkles, dark velvety ears, a tightly curled tail, and comical charm.',
    funFact: 'Chinese emperors prized forehead wrinkle patterns resembling the Chinese character for prince, and a group of Pugs is called a grumble.',
    confusableIds: ['french-bulldog', 'bulldog', 'boston-terrier'],
  },
  {
    id: 'yorkshire-terrier',
    name: 'Yorkshire Terrier',
    group: 'toy',
    origin: 'England',
    size: 'toy',
    weightRange: '2–3.2 kg (4–7 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Floor-length fine glossy steel-blue and tan hair',
    traitClue: 'Tiny steel-blue-and-gold companion with silky human-like hair, small V-shaped erect ears, and fearless watchdog alertness.',
    funFact: 'Scottish weavers moving to Yorkshire textile mills bred early working lines to catch rats before Victorian society adopted them as lapdogs.',
    confusableIds: ['maltese', 'shih-tzu', 'chihuahua'],
  },
  {
    id: 'maltese',
    name: 'Maltese',
    group: 'toy',
    origin: 'Malta',
    size: 'toy',
    weightRange: '2–3.2 kg (4–7 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Long straight pure white single coat with no undercoat',
    traitClue: 'Ancient snow-white lapdog with a flowing single coat, dark haloed eyes, black gumdrop nose, and buoyant floating gait.',
    funFact: 'Greek and Roman writers celebrated small white dogs from the Mediterranean island of Melita over 2,000 years ago.',
    confusableIds: ['bichon-frise', 'shih-tzu', 'yorkshire-terrier'],
  },
  {
    id: 'shih-tzu',
    name: 'Shih Tzu',
    group: 'toy',
    origin: 'Tibet / China',
    size: 'small',
    weightRange: '4–7 kg (9–16 lb)',
    shedding: 'low',
    energy: 'low',
    coat: 'Long flowing double coat with chrysanthemum-like facial hair',
    traitClue: 'Sturdy palace companion with a warm dark-eyed round face, slight underbite, hair radiating from the nose, and plumed tail.',
    funFact: 'Its name means Lion Dog in Mandarin, reflecting its revered role in Ming and Qing imperial courts as a symbol of Buddhist lions.',
    confusableIds: ['maltese', 'pug', 'cavalier-king-charles-spaniel'],
  },
  {
    id: 'cavalier-king-charles-spaniel',
    name: 'Cavalier King Charles Spaniel',
    group: 'toy',
    origin: 'United Kingdom',
    size: 'small',
    weightRange: '6–8 kg (13–18 lb)',
    shedding: 'moderate',
    energy: 'moderate',
    coat: 'Medium-length silky coat in four classic patterns',
    traitClue: 'Gentle toy spaniel with long feathered ears, luminous round eyes, and four distinct colorways including Blenheim chestnut-and-white.',
    funFact: 'Named for King Charles II, who was rarely photographed in court paintings without several small spaniels at his heels.',
    confusableIds: ['cocker-spaniel', 'papillon', 'shih-tzu'],
  },
  {
    id: 'papillon',
    name: 'Papillon',
    group: 'toy',
    origin: 'France / Belgium',
    size: 'toy',
    weightRange: '2.5–4.5 kg (5–10 lb)',
    shedding: 'moderate',
    energy: 'moderate',
    coat: 'Fine silky single coat with long ear fringes',
    traitClue: 'Dainty agile toy spaniel crowned by large fringed wing-like ears, a white facial blaze, and sharp obedience intelligence.',
    funFact: 'Papillon means butterfly in French, honoring its fringed erect ears; drop-eared littermates are known as Phalenes (moths).',
    confusableIds: ['chihuahua', 'cavalier-king-charles-spaniel', 'pomeranian'],
  },

  // ===================== NON-SPORTING (8) =====================
  {
    id: 'french-bulldog',
    name: 'French Bulldog',
    group: 'nonSporting',
    origin: 'France / England',
    size: 'small',
    weightRange: '9–13 kg (20–28 lb)',
    shedding: 'moderate',
    energy: 'low',
    coat: 'Short smooth brindle, fawn, pied, or cream coat',
    traitClue: 'Compact muscular city companion instantly recognized by large rounded bat ears, a broad square head, and quiet playful charm.',
    funFact: 'English lace makers brought miniature bulldogs to Normandy in the 1800s, where Parisian breeders fixed the iconic erect bat ears.',
    confusableIds: ['boston-terrier', 'pug', 'bulldog'],
  },
  {
    id: 'bulldog',
    name: 'English Bulldog',
    group: 'nonSporting',
    origin: 'England',
    size: 'medium',
    weightRange: '18–23 kg (40–50 lb)',
    shedding: 'moderate',
    energy: 'low',
    coat: 'Short smooth coat over heavy folds and dewlap',
    traitClue: 'Thick-set broad-shouldered companion with a rolling gait, rose ears, furrowed brow, and famously calm dignified patience.',
    funFact: 'After bull-baiting was outlawed in 1835, Victorian fanciers intentionally bred out aggression to create a gentle companion.',
    confusableIds: ['french-bulldog', 'pug', 'boxer'],
  },
  {
    id: 'poodle-standard',
    name: 'Standard Poodle',
    group: 'nonSporting',
    origin: 'Germany / France',
    size: 'large',
    weightRange: '20–32 kg (45–70 lb)',
    shedding: 'low',
    energy: 'high',
    coat: 'Dense curly single coat that traps loose hairs',
    traitClue: 'Athletic, square-proportioned water dog with a crisp curly low-shedding coat, proud carriage, and elite problem-solving intelligence.',
    funFact: 'Its German name Pudel comes from pudeln (to splash in water), and classic pom-pom clips originally shielded joints and organs from cold lakes.',
    confusableIds: ['bichon-frise', 'soft-coated-wheaten-terrier', 'irish-setter'],
  },
  {
    id: 'dalmatian',
    name: 'Dalmatian',
    group: 'nonSporting',
    origin: 'Croatia',
    size: 'large',
    weightRange: '20–32 kg (45–70 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Short sleek white coat with black or liver spots',
    traitClue: 'Lean endurance coach dog covered in crisp black or liver polka-dot spots, built to trot smoothly for miles alongside horses.',
    funFact: 'Puppies are born completely pure white and begin developing their signature spots around two to three weeks of age.',
    confusableIds: ['german-shorthaired-pointer', 'weimaraner', 'bull-terrier'],
  },
  {
    id: 'shiba-inu',
    name: 'Shiba Inu',
    group: 'nonSporting',
    origin: 'Japan',
    size: 'small',
    weightRange: '8–11 kg (17–23 lb)',
    shedding: 'high',
    energy: 'moderate',
    coat: 'Plush upright double coat in red, sesame, or black-and-tan',
    traitClue: 'Small fox-like Japanese spitz with cream facial markings (urajiro), a curled sickle tail, cat-like cleanliness, and bold independence.',
    funFact: 'Designated a Japanese Natural Monument in 1936, it is the smallest of Japan’s six native spitz breeds.',
    confusableIds: ['siberian-husky', 'pomeranian', 'pembroke-welsh-corgi'],
  },
  {
    id: 'chow-chow',
    name: 'Chow Chow',
    group: 'nonSporting',
    origin: 'China',
    size: 'medium',
    weightRange: '20–32 kg (45–70 lb)',
    shedding: 'high',
    energy: 'low',
    coat: 'Dense lion-like ruff in rough or smooth double coat',
    traitClue: 'Aloof, lion-maned ancient northern breed with a scowling expression, stilted straight hind legs, and a blue-black tongue.',
    funFact: 'One of the world’s oldest basal dog breeds, depicted on Han Dynasty pottery over 2,000 years ago as a hunter and temple guardian.',
    confusableIds: ['pomeranian', 'shiba-inu', 'alaskan-malamute'],
  },
  {
    id: 'boston-terrier',
    name: 'Boston Terrier',
    group: 'nonSporting',
    origin: 'United States',
    size: 'small',
    weightRange: '5–11 kg (12–25 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Short sleek tuxedo coat in black, brindle, or seal with white',
    traitClue: 'Dapper small companion dressed in crisp tuxedo markings with pointed erect ears, large wide-set eyes, and lively manners.',
    funFact: 'Nicknamed the American Gentleman, it was the first non-sporting breed developed in the United States during the late 1800s.',
    confusableIds: ['french-bulldog', 'pug', 'staffordshire-bull-terrier'],
  },
  {
    id: 'bichon-frise',
    name: 'Bichon Frise',
    group: 'nonSporting',
    origin: 'Mediterranean / France',
    size: 'small',
    weightRange: '5–8 kg (12–18 lb)',
    shedding: 'low',
    energy: 'moderate',
    coat: 'Plush powder-puff double coat with curly white outer hair',
    traitClue: 'Cheerful white powder-puff companion with dark haloed eyes, curled tail plume, and buoyant playful personality.',
    funFact: 'Spanish sailors spread the cheerful white dogs from the Canary Islands across European royal courts and street-performer troupes.',
    confusableIds: ['maltese', 'poodle-standard', 'west-highland-white-terrier'],
  },

  // ===================== HERDING (8) =====================
  {
    id: 'border-collie',
    name: 'Border Collie',
    group: 'herding',
    origin: 'Scotland / England Border',
    size: 'medium',
    weightRange: '14–20 kg (30–45 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Weather-resistant rough or smooth double coat',
    traitClue: 'Hyper-focused agile sheepdog famous for its hypnotic crouched herding stare, rapid directional turns, and top obedience scores.',
    funFact: 'Known for learning hundreds of object names in cognitive studies, its name literally references the Anglo-Scottish borderlands.',
    confusableIds: ['australian-shepherd', 'shetland-sheepdog', 'australian-cattle-dog'],
  },
  {
    id: 'german-shepherd',
    name: 'German Shepherd',
    group: 'herding',
    origin: 'Germany',
    size: 'large',
    weightRange: '22–40 kg (50–90 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Dense double coat commonly in black-and-tan or sable',
    traitClue: 'Noble wolf-like trotting herder with tall erect ears, a sloping croup, steady confidence, and unmatched service versatility.',
    funFact: 'Captain Max von Stephanitz standardized the breed in 1899 as a tireless living fence for German flocks before police work adopted it.',
    confusableIds: ['belgian-malinois', 'siberian-husky', 'rottweiler'],
  },
  {
    id: 'pembroke-welsh-corgi',
    name: 'Pembroke Welsh Corgi',
    group: 'herding',
    origin: 'Wales',
    size: 'small',
    weightRange: '10–14 kg (22–30 lb)',
    shedding: 'high',
    energy: 'moderate',
    coat: 'Thick weatherproof double coat in red, sable, fawn, or tricolor',
    traitClue: 'Low-set foxy-faced cattle herder with big upright ears, brisk agile stride, and bold big-dog personality in a compact frame.',
    funFact: 'Built low to duck flying cattle hooves while nipping heels, its name likely derives from Welsh words meaning dwarf dog.',
    confusableIds: ['dachshund', 'shiba-inu', 'shetland-sheepdog'],
  },
  {
    id: 'australian-shepherd',
    name: 'Australian Shepherd',
    group: 'herding',
    origin: 'United States',
    size: 'medium',
    weightRange: '18–29 kg (40–65 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Medium-length wavy double coat often in blue or red merle',
    traitClue: 'Rugged ranch herder celebrated for striking merle coat patterns, occasional mismatched eye colors, and tireless agility.',
    funFact: 'Despite its name, the breed was finalized on western American ranches from Basque sheepdogs that arrived via Australia.',
    confusableIds: ['border-collie', 'australian-cattle-dog', 'shetland-sheepdog'],
  },
  {
    id: 'shetland-sheepdog',
    name: 'Shetland Sheepdog',
    group: 'herding',
    origin: 'Scotland (Shetland Islands)',
    size: 'small',
    weightRange: '7–11 kg (15–25 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Long harsh straight outer coat with profuse mane',
    traitClue: 'Small, richly maned miniature collie-like herder with semi-erect tipped ears, sweet tapered muzzle, and quick vocal alertness.',
    funFact: 'Like Shetland ponies and Shetland sheep, harsh windy northern Scottish islands favored hardy smaller working animals.',
    confusableIds: ['border-collie', 'australian-shepherd', 'pembroke-welsh-corgi'],
  },
  {
    id: 'belgian-malinois',
    name: 'Belgian Malinois',
    group: 'herding',
    origin: 'Belgium',
    size: 'large',
    weightRange: '20–34 kg (45–75 lb)',
    shedding: 'high',
    energy: 'high',
    coat: 'Short straight fawn-to-mahogany coat with black mask',
    traitClue: 'Square, lean fawn herder with jet-black ears and muzzle mask, lighter bone than a German Shepherd, and explosive drive.',
    funFact: 'Named after the Belgian city of Mechelen (Malines), it is one of four closely related Belgian shepherd coat varieties.',
    confusableIds: ['german-shepherd', 'boxer', 'doberman-pinscher'],
  },
  {
    id: 'old-english-sheepdog',
    name: 'Old English Sheepdog',
    group: 'herding',
    origin: 'England',
    size: 'large',
    weightRange: '27–45 kg (60–100 lb)',
    shedding: 'high',
    energy: 'moderate',
    coat: 'Profuse shaggy gray-and-white weatherproof double coat',
    traitClue: 'Big shaggy drover with hair cascading over its eyes, a bear-like rolling amble, and deep resonant bark.',
    funFact: 'Historical drovers sheared these dogs each spring alongside the sheep and spun the shed wool into warm yarn.',
    confusableIds: ['afghan-hound', 'bernese-mountain-dog', 'soft-coated-wheaten-terrier'],
  },
  {
    id: 'australian-cattle-dog',
    name: 'Australian Cattle Dog',
    group: 'herding',
    origin: 'Australia',
    size: 'medium',
    weightRange: '16–22 kg (35–50 lb)',
    shedding: 'moderate',
    energy: 'high',
    coat: 'Short dense weather-resistant blue or red speckled coat',
    traitClue: 'Compact speckled blue or red heeler with pricked ears, muscular stamina, and silent determination when driving stubborn cattle.',
    funFact: 'Nineteenth-century Australian settlers crossed imported Scottish Collies with wild Dingoes to create a heat-hardy outback drover.',
    confusableIds: ['australian-shepherd', 'border-collie', 'pembroke-welsh-corgi'],
  },
];

export const PROFILE_BY_ID: Readonly<Record<string, DogBreedProfile>> = Object.fromEntries(
  DOG_BREED_PROFILES.map((profile) => [profile.id, profile])
);

const UNIQUE_ORIGINS: readonly string[] = Array.from(
  new Set(DOG_BREED_PROFILES.map((p) => p.origin))
);

export function getFilteredDogPool(groupFilter: DogGroupFilter): DogBreedProfile[] {
  if (groupFilter === 'all') {
    return [...DOG_BREED_PROFILES];
  }
  return DOG_BREED_PROFILES.filter((breed) => breed.group === groupFilter);
}

/** Fisher-Yates without-replacement deck builder using Web Crypto */
export function buildShuffledDeckIds(
  pool: readonly DogBreedProfile[],
  roundLength: RoundLength
): string[] {
  const shuffled = shuffle(pool).map((breed) => breed.id);
  if (roundLength === 'all') {
    return shuffled;
  }
  return shuffled.slice(0, Math.min(roundLength, shuffled.length));
}

function pickQuestionKind(mode: QuizMode): QuestionKind {
  if (mode === 'traits') return 'traits';
  if (mode === 'groupClassify') return 'groupClassify';
  if (mode === 'attributes') {
    const attrKinds: readonly QuestionKind[] = ['origin', 'size', 'shedding'];
    return attrKinds[randomInt(attrKinds.length)];
  }
  // Mixed mode balances all 3 core question types evenly:
  // 1/3 traits, 1/3 attributes (origin/size/shedding), 1/3 groupClassify
  const bucket = randomInt(3);
  if (bucket === 0) return 'traits';
  if (bucket === 1) {
    const attrKinds: readonly QuestionKind[] = ['origin', 'size', 'shedding'];
    return attrKinds[randomInt(attrKinds.length)];
  }
  return 'groupClassify';
}

function pickBreedDistractors(
  target: DogBreedProfile,
  activePool: readonly DogBreedProfile[]
): DogBreedProfile[] {
  const picked: DogBreedProfile[] = [];
  const used = new Set<string>([target.id]);

  // 1. Prioritize hand-curated confusable lookalikes first (shuffled)
  const confusables = shuffle(
    target.confusableIds
      .map((id) => PROFILE_BY_ID[id])
      .filter((b): b is DogBreedProfile => Boolean(b && !used.has(b.id)))
  );
  for (const candidate of confusables) {
    if (picked.length >= 2) break;
    picked.push(candidate);
    used.add(candidate.id);
  }

  // 2. Same-group distractors for high discrimination value
  const sameGroup = shuffle(
    DOG_BREED_PROFILES.filter((b) => b.group === target.group && !used.has(b.id))
  );
  for (const candidate of sameGroup) {
    if (picked.length >= 3) break;
    picked.push(candidate);
    used.add(candidate.id);
  }

  // 3. Fallback to active pool / full pool if ever needed
  const fallback = shuffle(
    [...activePool, ...DOG_BREED_PROFILES].filter((b) => !used.has(b.id))
  );
  for (const candidate of fallback) {
    if (picked.length >= 3) break;
    picked.push(candidate);
    used.add(candidate.id);
  }

  return picked;
}

export function buildDogQuestion(
  profile: DogBreedProfile,
  mode: QuizMode,
  activePool: readonly DogBreedProfile[]
): GeneratedDogQuestion {
  const kind = pickQuestionKind(mode);

  if (kind === 'traits') {
    const distractors = pickBreedDistractors(profile, activePool);
    const options: DogQuizOption[] = shuffle([
      { id: profile.id, label: profile.name, isCorrect: true },
      ...distractors.map((d) => ({ id: d.id, label: d.name, isCorrect: false })),
    ]);
    return { kind, profile, options };
  }

  if (kind === 'origin') {
    const otherOrigins = shuffle(UNIQUE_ORIGINS.filter((o) => o !== profile.origin)).slice(0, 3);
    const options: DogQuizOption[] = shuffle([
      { id: `origin:${profile.origin}`, label: profile.origin, isCorrect: true },
      ...otherOrigins.map((o) => ({ id: `origin:${o}`, label: o, isCorrect: false })),
    ]);
    return { kind, profile, options };
  }

  if (kind === 'size') {
    const otherSizes = shuffle(DOG_SIZE_CLASSES.filter((s) => s !== profile.size)).slice(0, 3);
    const options: DogQuizOption[] = shuffle([
      { id: `size:${profile.size}`, label: profile.size, sizeKey: profile.size, isCorrect: true },
      ...otherSizes.map((s) => ({
        id: `size:${s}`,
        label: s,
        sizeKey: s,
        isCorrect: false,
      })),
    ]);
    return { kind, profile, options };
  }

  if (kind === 'shedding') {
    const options: DogQuizOption[] = DOG_LEVELS.map((level) => ({
      id: `shedding:${level}`,
      label: level,
      levelKey: level,
      isCorrect: level === profile.shedding,
    }));
    return { kind, profile, options };
  }

  // kind === 'groupClassify'
  const otherGroups = shuffle(DOG_BREED_GROUPS.filter((g) => g !== profile.group)).slice(0, 3);
  const options: DogQuizOption[] = shuffle([
    {
      id: `group:${profile.group}`,
      label: profile.group,
      groupKey: profile.group,
      isCorrect: true,
    },
    ...otherGroups.map((g) => ({
      id: `group:${g}`,
      label: g,
      groupKey: g,
      isCorrect: false,
    })),
  ]);
  return { kind, profile, options };
}
