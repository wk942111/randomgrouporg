import { randomInt, shuffle } from '@/utils/random';

export type BodyStyle = 'sports' | 'suv' | 'sedan' | 'pickup' | 'hatchback' | 'classic';
export type Powertrain = 'ice' | 'hybrid' | 'ev';
export type Drivetrain = 'FWD' | 'RWD' | 'AWD';
export type OriginRegion = 'japan' | 'europe' | 'usa' | 'korea';
export type Era = 'vintage' | 'retro' | 'modern' | 'contemporary';

export type DesignTag =
  | 'wedge'
  | 'fastback'
  | 'boxy'
  | 'aerodynamic'
  | 'widebody'
  | 'chromeClassic'
  | 'minimalistEv'
  | 'offroadStance'
  | 'compactSport'
  | 'executiveLong'
  | 'muscleSilhouette'
  | 'rallyInspired';

export type PaintColorId =
  | 'rossoCorsa'
  | 'britishRacingGreen'
  | 'baysideBlue'
  | 'championshipWhite'
  | 'nardoGrey'
  | 'obsidianBlack'
  | 'sunburstYellow'
  | 'miamiBlue'
  | 'midnightPurple'
  | 'papayaOrange'
  | 'champagneSilver'
  | 'emeraldTeal'
  | 'crimsonPearl'
  | 'matteGraphite'
  | 'glacierBlue'
  | 'desertSand'
  | 'forestOlive'
  | 'copperBronze'
  | 'pearlIvory'
  | 'cobaltViolet';

export type PaintFinish = 'gloss' | 'metallic' | 'pearl' | 'matte';

export type SceneId =
  | 'tokyoRain'
  | 'alpinePass'
  | 'californiaCoast'
  | 'desertHighway'
  | 'pitLane'
  | 'concreteGarage'
  | 'autumnForest'
  | 'snowyFjord'
  | 'neonOverpass'
  | 'studioCyclorama'
  | 'harborDocks'
  | 'italianCobblestone';

export type LightingId =
  | 'goldenHour'
  | 'blueHour'
  | 'overcastSoft'
  | 'neonNight'
  | 'crispMidday'
  | 'mistyDawn';

export type AngleId =
  | 'frontThreeQuarter'
  | 'rearThreeQuarter'
  | 'lowHero'
  | 'sideProfile'
  | 'rollingShot'
  | 'topDown';

export interface CarModel {
  id: string;
  make: string;
  model: string;
  years: string;
  startYear: number;
  body: BodyStyle;
  powertrain: Powertrain;
  drivetrain: Drivetrain;
  region: OriginRegion;
  country: string;
  era: Era;
  traits: readonly [DesignTag, DesignTag];
}

export interface CarFilter {
  body: BodyStyle | 'all';
  powertrain: Powertrain | 'all';
  region: OriginRegion | 'all';
  era: Era | 'all';
}

export interface PaintSwatch {
  id: PaintColorId;
  hex: string;
  finish: PaintFinish;
}

export interface CreativeBrief {
  paint: PaintSwatch;
  scene: SceneId;
  lighting: LightingId;
  angle: AngleId;
}

export const BODY_STYLES: readonly BodyStyle[] = [
  'sports',
  'suv',
  'sedan',
  'pickup',
  'hatchback',
  'classic',
];

export const POWERTRAINS: readonly Powertrain[] = ['ice', 'hybrid', 'ev'];

export const ORIGIN_REGIONS: readonly OriginRegion[] = ['japan', 'europe', 'usa', 'korea'];

export const ERAS: readonly Era[] = ['vintage', 'retro', 'modern', 'contemporary'];

export const PAINT_SWATCHES: readonly PaintSwatch[] = [
  { id: 'rossoCorsa', hex: '#D40000', finish: 'gloss' },
  { id: 'britishRacingGreen', hex: '#004225', finish: 'metallic' },
  { id: 'baysideBlue', hex: '#0057B8', finish: 'metallic' },
  { id: 'championshipWhite', hex: '#F3F1E7', finish: 'gloss' },
  { id: 'nardoGrey', hex: '#7A7F85', finish: 'gloss' },
  { id: 'obsidianBlack', hex: '#181A1F', finish: 'metallic' },
  { id: 'sunburstYellow', hex: '#F5C400', finish: 'pearl' },
  { id: 'miamiBlue', hex: '#00A8C6', finish: 'gloss' },
  { id: 'midnightPurple', hex: '#3B1E54', finish: 'pearl' },
  { id: 'papayaOrange', hex: '#FF6A13', finish: 'metallic' },
  { id: 'champagneSilver', hex: '#C7C2B8', finish: 'metallic' },
  { id: 'emeraldTeal', hex: '#0F6B5B', finish: 'metallic' },
  { id: 'crimsonPearl', hex: '#8F1426', finish: 'pearl' },
  { id: 'matteGraphite', hex: '#3D4249', finish: 'matte' },
  { id: 'glacierBlue', hex: '#94B8D7', finish: 'metallic' },
  { id: 'desertSand', hex: '#C2A878', finish: 'matte' },
  { id: 'forestOlive', hex: '#4B5842', finish: 'matte' },
  { id: 'copperBronze', hex: '#A45A2A', finish: 'metallic' },
  { id: 'pearlIvory', hex: '#ECE7DC', finish: 'pearl' },
  { id: 'cobaltViolet', hex: '#3E469C', finish: 'pearl' },
];

export const SCENE_IDS: readonly SceneId[] = [
  'tokyoRain',
  'alpinePass',
  'californiaCoast',
  'desertHighway',
  'pitLane',
  'concreteGarage',
  'autumnForest',
  'snowyFjord',
  'neonOverpass',
  'studioCyclorama',
  'harborDocks',
  'italianCobblestone',
];

export const LIGHTING_IDS: readonly LightingId[] = [
  'goldenHour',
  'blueHour',
  'overcastSoft',
  'neonNight',
  'crispMidday',
  'mistyDawn',
];

export const ANGLE_IDS: readonly AngleId[] = [
  'frontThreeQuarter',
  'rearThreeQuarter',
  'lowHero',
  'sideProfile',
  'rollingShot',
  'topDown',
];

type RawCarTuple = readonly [
  id: string,
  make: string,
  model: string,
  years: string,
  startYear: number,
  body: BodyStyle,
  powertrain: Powertrain,
  drivetrain: Drivetrain,
  region: OriginRegion,
  country: string,
  traits: readonly [DesignTag, DesignTag],
];

function inferEra(startYear: number): Era {
  if (startYear <= 1979) return 'vintage';
  if (startYear <= 1999) return 'retro';
  if (startYear <= 2015) return 'modern';
  return 'contemporary';
}

const RAW_CARS: readonly RawCarTuple[] = [
  // ===================== SPORTS (32) =====================
  ['porsche-911-992', 'Porsche', '911 Carrera (992)', '2019–2026', 2019, 'sports', 'ice', 'RWD', 'europe', 'DE', ['fastback', 'aerodynamic']],
  ['nissan-gtr-r35', 'Nissan', 'GT-R (R35)', '2007–2025', 2007, 'sports', 'ice', 'AWD', 'japan', 'JP', ['widebody', 'aerodynamic']],
  ['toyota-supra-a80', 'Toyota', 'Supra (A80)', '1993–2002', 1993, 'sports', 'ice', 'RWD', 'japan', 'JP', ['fastback', 'widebody']],
  ['mazda-rx7-fd', 'Mazda', 'RX-7 (FD3S)', '1992–2002', 1992, 'sports', 'ice', 'RWD', 'japan', 'JP', ['aerodynamic', 'compactSport']],
  ['honda-nsx-na1', 'Honda', 'NSX (NA1)', '1990–2005', 1990, 'sports', 'ice', 'RWD', 'japan', 'JP', ['wedge', 'aerodynamic']],
  ['honda-nsx-nc1', 'Honda', 'NSX (NC1)', '2016–2022', 2016, 'sports', 'hybrid', 'AWD', 'japan', 'JP', ['wedge', 'widebody']],
  ['ferrari-458-italia', 'Ferrari', '458 Italia', '2009–2015', 2009, 'sports', 'ice', 'RWD', 'europe', 'IT', ['aerodynamic', 'wedge']],
  ['ferrari-296-gtb', 'Ferrari', '296 GTB', '2021–2026', 2021, 'sports', 'hybrid', 'RWD', 'europe', 'IT', ['aerodynamic', 'compactSport']],
  ['lamborghini-revuelto', 'Lamborghini', 'Revuelto', '2023–2026', 2023, 'sports', 'hybrid', 'AWD', 'europe', 'IT', ['wedge', 'widebody']],
  ['lamborghini-huracan', 'Lamborghini', 'Huracan', '2014–2024', 2014, 'sports', 'ice', 'AWD', 'europe', 'IT', ['wedge', 'aerodynamic']],
  ['chevrolet-corvette-c8', 'Chevrolet', 'Corvette Stingray (C8)', '2020–2026', 2020, 'sports', 'ice', 'RWD', 'usa', 'US', ['wedge', 'widebody']],
  ['chevrolet-corvette-eray', 'Chevrolet', 'Corvette E-Ray', '2024–2026', 2024, 'sports', 'hybrid', 'AWD', 'usa', 'US', ['widebody', 'aerodynamic']],
  ['ford-mustang-gt-s650', 'Ford', 'Mustang GT (S650)', '2024–2026', 2024, 'sports', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'fastback']],
  ['dodge-viper-vx', 'Dodge', 'Viper (VX)', '2013–2017', 2013, 'sports', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'widebody']],
  ['mazda-mx5-nd', 'Mazda', 'MX-5 Miata (ND)', '2015–2026', 2015, 'sports', 'ice', 'RWD', 'japan', 'JP', ['compactSport', 'aerodynamic']],
  ['toyota-gr86', 'Toyota', 'GR86', '2021–2026', 2021, 'sports', 'ice', 'RWD', 'japan', 'JP', ['compactSport', 'fastback']],
  ['subaru-brz-zd8', 'Subaru', 'BRZ (ZD8)', '2021–2026', 2021, 'sports', 'ice', 'RWD', 'japan', 'JP', ['compactSport', 'aerodynamic']],
  ['nissan-z-rz34', 'Nissan', 'Z (RZ34)', '2022–2026', 2022, 'sports', 'ice', 'RWD', 'japan', 'JP', ['fastback', 'compactSport']],
  ['bmw-m4-g82', 'BMW', 'M4 Competition (G82)', '2021–2026', 2021, 'sports', 'ice', 'AWD', 'europe', 'DE', ['widebody', 'fastback']],
  ['bmw-i8', 'BMW', 'i8', '2014–2020', 2014, 'sports', 'hybrid', 'AWD', 'europe', 'DE', ['wedge', 'aerodynamic']],
  ['audi-r8-v10', 'Audi', 'R8 V10 (Type 4S)', '2015–2024', 2015, 'sports', 'ice', 'AWD', 'europe', 'DE', ['wedge', 'widebody']],
  ['mercedes-amg-gt', 'Mercedes-AMG', 'GT Coupe (C190)', '2015–2021', 2015, 'sports', 'ice', 'RWD', 'europe', 'DE', ['fastback', 'widebody']],
  ['mclaren-artura', 'McLaren', 'Artura', '2022–2026', 2022, 'sports', 'hybrid', 'RWD', 'europe', 'UK', ['aerodynamic', 'wedge']],
  ['aston-martin-vantage', 'Aston Martin', 'Vantage', '2018–2026', 2018, 'sports', 'ice', 'RWD', 'europe', 'UK', ['fastback', 'aerodynamic']],
  ['lotus-emira', 'Lotus', 'Emira', '2022–2026', 2022, 'sports', 'ice', 'RWD', 'europe', 'UK', ['compactSport', 'aerodynamic']],
  ['alpine-a110', 'Alpine', 'A110', '2017–2026', 2017, 'sports', 'ice', 'RWD', 'europe', 'FR', ['compactSport', 'aerodynamic']],
  ['rimac-nevera', 'Rimac', 'Nevera', '2021–2026', 2021, 'sports', 'ev', 'AWD', 'europe', 'HR', ['aerodynamic', 'minimalistEv']],
  ['porsche-taycan-gts', 'Porsche', 'Taycan GTS Sport Turismo', '2022–2026', 2022, 'sports', 'ev', 'AWD', 'europe', 'DE', ['aerodynamic', 'minimalistEv']],
  ['maserati-granturismo-folgore', 'Maserati', 'GranTurismo Folgore', '2023–2026', 2023, 'sports', 'ev', 'AWD', 'europe', 'IT', ['fastback', 'minimalistEv']],
  ['hyundai-genesis-coupe', 'Hyundai', 'Genesis Coupe (BK)', '2008–2016', 2008, 'sports', 'ice', 'RWD', 'korea', 'KR', ['fastback', 'compactSport']],
  ['nissan-skyline-r34', 'Nissan', 'Skyline GT-R (R34)', '1999–2002', 1999, 'sports', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'widebody']],
  ['ford-gt-2017', 'Ford', 'GT (2nd Gen)', '2017–2022', 2017, 'sports', 'ice', 'RWD', 'usa', 'US', ['aerodynamic', 'widebody']],

  // ===================== SUV (32) =====================
  ['toyota-land-cruiser-300', 'Toyota', 'Land Cruiser (J300)', '2021–2026', 2021, 'suv', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['toyota-rav4-hybrid', 'Toyota', 'RAV4 Hybrid (XA50)', '2019–2026', 2019, 'suv', 'hybrid', 'AWD', 'japan', 'JP', ['boxy', 'aerodynamic']],
  ['toyota-4runner-n280', 'Toyota', '4Runner (N280)', '2009–2024', 2009, 'suv', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['honda-crv-hybrid', 'Honda', 'CR-V Hybrid (6th Gen)', '2022–2026', 2022, 'suv', 'hybrid', 'AWD', 'japan', 'JP', ['aerodynamic', 'boxy']],
  ['subaru-forester-sk', 'Subaru', 'Forester (SK)', '2018–2024', 2018, 'suv', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['suzuki-jimny-jb74', 'Suzuki', 'Jimny (JB74)', '2018–2026', 2018, 'suv', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['mazda-cx50', 'Mazda', 'CX-50', '2022–2026', 2022, 'suv', 'hybrid', 'AWD', 'japan', 'JP', ['widebody', 'offroadStance']],
  ['lexus-gx550', 'Lexus', 'GX 550', '2024–2026', 2024, 'suv', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['nissan-ariya', 'Nissan', 'Ariya', '2022–2026', 2022, 'suv', 'ev', 'AWD', 'japan', 'JP', ['minimalistEv', 'aerodynamic']],
  ['mitsubishi-pajero-v20', 'Mitsubishi', 'Pajero (2nd Gen)', '1991–1999', 1991, 'suv', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'rallyInspired']],
  ['jeep-wrangler-jl', 'Jeep', 'Wrangler (JL)', '2018–2026', 2018, 'suv', 'hybrid', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['ford-bronco-u725', 'Ford', 'Bronco (6th Gen)', '2021–2026', 2021, 'suv', 'ice', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['ford-mustang-mache', 'Ford', 'Mustang Mach-E', '2021–2026', 2021, 'suv', 'ev', 'AWD', 'usa', 'US', ['fastback', 'minimalistEv']],
  ['tesla-model-y', 'Tesla', 'Model Y', '2020–2026', 2020, 'suv', 'ev', 'AWD', 'usa', 'US', ['minimalistEv', 'aerodynamic']],
  ['rivian-r1s', 'Rivian', 'R1S', '2022–2026', 2022, 'suv', 'ev', 'AWD', 'usa', 'US', ['boxy', 'minimalistEv']],
  ['cadillac-escalade-iq', 'Cadillac', 'Escalade IQ', '2025–2026', 2025, 'suv', 'ev', 'AWD', 'usa', 'US', ['executiveLong', 'minimalistEv']],
  ['chevrolet-tahoe-gmt1xx', 'Chevrolet', 'Tahoe (5th Gen)', '2021–2026', 2021, 'suv', 'ice', 'AWD', 'usa', 'US', ['boxy', 'executiveLong']],
  ['jeep-cherokee-xj', 'Jeep', 'Cherokee (XJ)', '1984–2001', 1984, 'suv', 'ice', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['mercedes-g-class-w463', 'Mercedes-Benz', 'G-Class (W463A)', '2018–2026', 2018, 'suv', 'ice', 'AWD', 'europe', 'DE', ['boxy', 'offroadStance']],
  ['porsche-cayenne-ehybrid', 'Porsche', 'Cayenne E-Hybrid', '2019–2026', 2019, 'suv', 'hybrid', 'AWD', 'europe', 'DE', ['aerodynamic', 'widebody']],
  ['porsche-macan-ev', 'Porsche', 'Macan Electric', '2024–2026', 2024, 'suv', 'ev', 'AWD', 'europe', 'DE', ['fastback', 'minimalistEv']],
  ['bmw-x5-g05', 'BMW', 'X5 xDrive50e (G05)', '2019–2026', 2019, 'suv', 'hybrid', 'AWD', 'europe', 'DE', ['widebody', 'executiveLong']],
  ['audi-q8-etron', 'Audi', 'Q8 e-tron', '2023–2026', 2023, 'suv', 'ev', 'AWD', 'europe', 'DE', ['aerodynamic', 'minimalistEv']],
  ['land-rover-defender-l663', 'Land Rover', 'Defender 110 (L663)', '2020–2026', 2020, 'suv', 'hybrid', 'AWD', 'europe', 'UK', ['boxy', 'offroadStance']],
  ['range-rover-l460', 'Land Rover', 'Range Rover (L460)', '2022–2026', 2022, 'suv', 'hybrid', 'AWD', 'europe', 'UK', ['executiveLong', 'minimalistEv']],
  ['volvo-xc90-t8', 'Volvo', 'XC90 Recharge (T8)', '2015–2026', 2015, 'suv', 'hybrid', 'AWD', 'europe', 'SE', ['executiveLong', 'boxy']],
  ['volvo-ex30', 'Volvo', 'EX30', '2024–2026', 2024, 'suv', 'ev', 'AWD', 'europe', 'SE', ['minimalistEv', 'compactSport']],
  ['lamborghini-urus', 'Lamborghini', 'Urus SE', '2024–2026', 2024, 'suv', 'hybrid', 'AWD', 'europe', 'IT', ['wedge', 'widebody']],
  ['hyundai-ioniq-5', 'Hyundai', 'IONIQ 5', '2021–2026', 2021, 'suv', 'ev', 'AWD', 'korea', 'KR', ['boxy', 'minimalistEv']],
  ['kia-ev9', 'Kia', 'EV9', '2023–2026', 2023, 'suv', 'ev', 'AWD', 'korea', 'KR', ['boxy', 'minimalistEv']],
  ['kia-telluride', 'Kia', 'Telluride', '2020–2026', 2020, 'suv', 'ice', 'AWD', 'korea', 'KR', ['boxy', 'executiveLong']],
  ['genesis-gv70-ev', 'Genesis', 'Electrified GV70', '2022–2026', 2022, 'suv', 'ev', 'AWD', 'korea', 'KR', ['aerodynamic', 'executiveLong']],

  // ===================== SEDAN (32) =====================
  ['toyota-camry-xv80', 'Toyota', 'Camry Hybrid (XV80)', '2024–2026', 2024, 'sedan', 'hybrid', 'FWD', 'japan', 'JP', ['aerodynamic', 'executiveLong']],
  ['honda-accord-hybrid', 'Honda', 'Accord Hybrid (11th Gen)', '2023–2026', 2023, 'sedan', 'hybrid', 'FWD', 'japan', 'JP', ['fastback', 'executiveLong']],
  ['lexus-ls400', 'Lexus', 'LS 400 (XF10)', '1989–1994', 1989, 'sedan', 'ice', 'RWD', 'japan', 'JP', ['executiveLong', 'boxy']],
  ['lexus-is500', 'Lexus', 'IS 500 F Sport', '2022–2026', 2022, 'sedan', 'ice', 'RWD', 'japan', 'JP', ['compactSport', 'widebody']],
  ['subaru-wrx-sti-gd', 'Subaru', 'Impreza WRX STI (GD)', '2000–2007', 2000, 'sedan', 'ice', 'AWD', 'japan', 'JP', ['rallyInspired', 'widebody']],
  ['mitsubishi-evo-ix', 'Mitsubishi', 'Lancer Evolution IX', '2005–2007', 2005, 'sedan', 'ice', 'AWD', 'japan', 'JP', ['rallyInspired', 'boxy']],
  ['toyota-prius-xw60', 'Toyota', 'Prius (XW60)', '2023–2026', 2023, 'sedan', 'hybrid', 'FWD', 'japan', 'JP', ['wedge', 'aerodynamic']],
  ['toyota-century-g50', 'Toyota', 'Century (G50)', '1997–2017', 1997, 'sedan', 'ice', 'RWD', 'japan', 'JP', ['executiveLong', 'boxy']],
  ['nissan-skyline-gtst-r32', 'Nissan', 'Skyline Sedan (R32)', '1989–1994', 1989, 'sedan', 'ice', 'RWD', 'japan', 'JP', ['boxy', 'compactSport']],
  ['mazda-6-gj', 'Mazda', 'Mazda6 (GJ)', '2012–2024', 2012, 'sedan', 'ice', 'FWD', 'japan', 'JP', ['aerodynamic', 'fastback']],
  ['bmw-m3-e46', 'BMW', 'M3 (E46)', '2000–2006', 2000, 'sedan', 'ice', 'RWD', 'europe', 'DE', ['compactSport', 'widebody']],
  ['bmw-m5-e39', 'BMW', 'M5 (E39)', '1998–2003', 1998, 'sedan', 'ice', 'RWD', 'europe', 'DE', ['executiveLong', 'compactSport']],
  ['bmw-i4-m50', 'BMW', 'i4 M50', '2021–2026', 2021, 'sedan', 'ev', 'AWD', 'europe', 'DE', ['fastback', 'minimalistEv']],
  ['mercedes-s-class-w223', 'Mercedes-Benz', 'S-Class (W223)', '2020–2026', 2020, 'sedan', 'hybrid', 'AWD', 'europe', 'DE', ['executiveLong', 'aerodynamic']],
  ['mercedes-190e-evo2', 'Mercedes-Benz', '190E 2.5-16 Evo II', '1990–1990', 1990, 'sedan', 'ice', 'RWD', 'europe', 'DE', ['boxy', 'widebody']],
  ['audi-rs6-c5', 'Audi', 'RS4 Sedan (B7)', '2006–2008', 2006, 'sedan', 'ice', 'AWD', 'europe', 'DE', ['widebody', 'compactSport']],
  ['audi-etron-gt', 'Audi', 'e-tron GT', '2021–2026', 2021, 'sedan', 'ev', 'AWD', 'europe', 'DE', ['fastback', 'minimalistEv']],
  ['alfa-romeo-giulia-qv', 'Alfa Romeo', 'Giulia Quadrifoglio', '2016–2026', 2016, 'sedan', 'ice', 'RWD', 'europe', 'IT', ['aerodynamic', 'compactSport']],
  ['volvo-s60-polestar', 'Volvo', 'S60 Recharge Polestar', '2020–2025', 2020, 'sedan', 'hybrid', 'AWD', 'europe', 'SE', ['executiveLong', 'compactSport']],
  ['polestar-2', 'Polestar', '2', '2020–2026', 2020, 'sedan', 'ev', 'AWD', 'europe', 'SE', ['fastback', 'minimalistEv']],
  ['jaguar-xj-x351', 'Jaguar', 'XJ (X351)', '2010–2019', 2010, 'sedan', 'ice', 'RWD', 'europe', 'UK', ['executiveLong', 'fastback']],
  ['peugeot-508-pse', 'Peugeot', '508 PSE', '2021–2025', 2021, 'sedan', 'hybrid', 'AWD', 'europe', 'FR', ['fastback', 'aerodynamic']],
  ['tesla-model-3', 'Tesla', 'Model 3 Highland', '2023–2026', 2023, 'sedan', 'ev', 'AWD', 'usa', 'US', ['minimalistEv', 'aerodynamic']],
  ['tesla-model-s-plaid', 'Tesla', 'Model S Plaid', '2021–2026', 2021, 'sedan', 'ev', 'AWD', 'usa', 'US', ['fastback', 'minimalistEv']],
  ['lucid-air', 'Lucid', 'Air Sapphire', '2023–2026', 2023, 'sedan', 'ev', 'AWD', 'usa', 'US', ['aerodynamic', 'minimalistEv']],
  ['cadillac-ct5v-blackwing', 'Cadillac', 'CT5-V Blackwing', '2022–2026', 2022, 'sedan', 'ice', 'RWD', 'usa', 'US', ['executiveLong', 'muscleSilhouette']],
  ['dodge-charger-srt', 'Dodge', 'Charger SRT Hellcat', '2015–2023', 2015, 'sedan', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'widebody']],
  ['ford-crown-victoria', 'Ford', 'Crown Victoria (EN114)', '1998–2011', 1998, 'sedan', 'ice', 'RWD', 'usa', 'US', ['executiveLong', 'boxy']],
  ['hyundai-ioniq-6', 'Hyundai', 'IONIQ 6', '2022–2026', 2022, 'sedan', 'ev', 'AWD', 'korea', 'KR', ['aerodynamic', 'minimalistEv']],
  ['hyundai-elantra-n', 'Hyundai', 'Elantra N', '2021–2026', 2021, 'sedan', 'ice', 'FWD', 'korea', 'KR', ['compactSport', 'wedge']],
  ['kia-stinger-gt', 'Kia', 'Stinger GT', '2017–2023', 2017, 'sedan', 'ice', 'AWD', 'korea', 'KR', ['fastback', 'widebody']],
  ['genesis-g80-ev', 'Genesis', 'Electrified G80', '2021–2026', 2021, 'sedan', 'ev', 'AWD', 'korea', 'KR', ['executiveLong', 'aerodynamic']],

  // ===================== PICKUP (32) =====================
  ['ford-f150-raptor', 'Ford', 'F-150 Raptor', '2021–2026', 2021, 'pickup', 'ice', 'AWD', 'usa', 'US', ['widebody', 'offroadStance']],
  ['ford-f150-lightning', 'Ford', 'F-150 Lightning', '2022–2026', 2022, 'pickup', 'ev', 'AWD', 'usa', 'US', ['boxy', 'minimalistEv']],
  ['ford-f150-powerboost', 'Ford', 'F-150 PowerBoost Hybrid', '2021–2026', 2021, 'pickup', 'hybrid', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['ford-maverick-hybrid', 'Ford', 'Maverick Hybrid', '2022–2026', 2022, 'pickup', 'hybrid', 'FWD', 'usa', 'US', ['boxy', 'compactSport']],
  ['ford-ranger-raptor', 'Ford', 'Ranger Raptor (T6.2)', '2022–2026', 2022, 'pickup', 'ice', 'AWD', 'usa', 'US', ['widebody', 'offroadStance']],
  ['chevrolet-silverado-1500', 'Chevrolet', 'Silverado 1500 ZR2', '2022–2026', 2022, 'pickup', 'ice', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['chevrolet-silverado-ev', 'Chevrolet', 'Silverado EV', '2024–2026', 2024, 'pickup', 'ev', 'AWD', 'usa', 'US', ['aerodynamic', 'minimalistEv']],
  ['chevrolet-colorado-zr2', 'Chevrolet', 'Colorado ZR2', '2023–2026', 2023, 'pickup', 'ice', 'AWD', 'usa', 'US', ['widebody', 'offroadStance']],
  ['gmc-hummer-ev-pickup', 'GMC', 'Hummer EV Pickup', '2022–2026', 2022, 'pickup', 'ev', 'AWD', 'usa', 'US', ['widebody', 'offroadStance']],
  ['gmc-sierra-denali', 'GMC', 'Sierra 1500 Denali', '2019–2026', 2019, 'pickup', 'ice', 'AWD', 'usa', 'US', ['boxy', 'executiveLong']],
  ['ram-1500-trx', 'Ram', '1500 TRX', '2021–2024', 2021, 'pickup', 'ice', 'AWD', 'usa', 'US', ['widebody', 'muscleSilhouette']],
  ['ram-1500-ramcharger', 'Ram', '1500 Ramcharger', '2025–2026', 2025, 'pickup', 'hybrid', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['jeep-gladiator-jt', 'Jeep', 'Gladiator Rubicon (JT)', '2020–2026', 2020, 'pickup', 'ice', 'AWD', 'usa', 'US', ['boxy', 'offroadStance']],
  ['rivian-r1t', 'Rivian', 'R1T', '2021–2026', 2021, 'pickup', 'ev', 'AWD', 'usa', 'US', ['minimalistEv', 'offroadStance']],
  ['tesla-cybertruck', 'Tesla', 'Cybertruck', '2023–2026', 2023, 'pickup', 'ev', 'AWD', 'usa', 'US', ['wedge', 'minimalistEv']],
  ['chevrolet-el-camino-ss', 'Chevrolet', 'El Camino SS (3rd Gen)', '1968–1972', 1968, 'pickup', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'chromeClassic']],
  ['gmc-syclone', 'GMC', 'Syclone', '1991–1991', 1991, 'pickup', 'ice', 'AWD', 'usa', 'US', ['boxy', 'compactSport']],
  ['toyota-tacoma-trd-pro', 'Toyota', 'Tacoma TRD Pro i-FORCE MAX', '2024–2026', 2024, 'pickup', 'hybrid', 'AWD', 'japan', 'JP', ['widebody', 'offroadStance']],
  ['toyota-tundra-hybrid', 'Toyota', 'Tundra Hybrid (XK70)', '2022–2026', 2022, 'pickup', 'hybrid', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['toyota-hilux-an120', 'Toyota', 'Hilux (8th Gen)', '2015–2026', 2015, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['toyota-hilux-n50', 'Toyota', 'Hilux 4WD (4th Gen)', '1983–1988', 1983, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['nissan-frontier-d41', 'Nissan', 'Frontier PRO-4X (D41)', '2022–2026', 2022, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['nissan-navara-d23', 'Nissan', 'Navara (D23)', '2014–2026', 2014, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['honda-ridgeline-yk2', 'Honda', 'Ridgeline (2nd Gen)', '2017–2026', 2017, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['aerodynamic', 'boxy']],
  ['mitsubishi-triton-lc', 'Mitsubishi', 'Triton / L200 (6th Gen)', '2023–2026', 2023, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['isuzu-dmax-rg', 'Isuzu', 'D-Max (3rd Gen)', '2019–2026', 2019, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'offroadStance']],
  ['subaru-baja', 'Subaru', 'Baja Turbo', '2003–2006', 2003, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['rallyInspired', 'offroadStance']],
  ['suzuki-carry-kei', 'Suzuki', 'Carry Kei Truck (DA16T)', '2013–2026', 2013, 'pickup', 'ice', 'AWD', 'japan', 'JP', ['boxy', 'compactSport']],
  ['vw-amarok-2nd', 'Volkswagen', 'Amarok (2nd Gen)', '2022–2026', 2022, 'pickup', 'ice', 'AWD', 'europe', 'DE', ['boxy', 'offroadStance']],
  ['mercedes-x-class', 'Mercedes-Benz', 'X-Class (470)', '2017–2020', 2017, 'pickup', 'ice', 'AWD', 'europe', 'DE', ['boxy', 'executiveLong']],
  ['hyundai-santa-cruz', 'Hyundai', 'Santa Cruz', '2021–2026', 2021, 'pickup', 'ice', 'AWD', 'korea', 'KR', ['aerodynamic', 'compactSport']],
  ['kia-tasman', 'Kia', 'Tasman', '2025–2026', 2025, 'pickup', 'ice', 'AWD', 'korea', 'KR', ['boxy', 'offroadStance']],

  // ===================== HATCHBACK (32) =====================
  ['vw-golf-gti-mk8', 'Volkswagen', 'Golf GTI (Mk8)', '2020–2026', 2020, 'hatchback', 'ice', 'FWD', 'europe', 'DE', ['compactSport', 'boxy']],
  ['vw-golf-r-mk8', 'Volkswagen', 'Golf R (Mk8)', '2021–2026', 2021, 'hatchback', 'ice', 'AWD', 'europe', 'DE', ['compactSport', 'widebody']],
  ['vw-id3', 'Volkswagen', 'ID.3', '2020–2026', 2020, 'hatchback', 'ev', 'RWD', 'europe', 'DE', ['minimalistEv', 'aerodynamic']],
  ['mini-cooper-se', 'MINI', 'Cooper Electric (J01)', '2024–2026', 2024, 'hatchback', 'ev', 'FWD', 'europe', 'UK', ['compactSport', 'minimalistEv']],
  ['audi-rs3-sportback', 'Audi', 'RS 3 Sportback (8Y)', '2021–2026', 2021, 'hatchback', 'ice', 'AWD', 'europe', 'DE', ['widebody', 'compactSport']],
  ['mercedes-a45s-amg', 'Mercedes-AMG', 'A 45 S 4MATIC+', '2019–2026', 2019, 'hatchback', 'ice', 'AWD', 'europe', 'DE', ['compactSport', 'aerodynamic']],
  ['bmw-1m-m140i', 'BMW', 'M140i (F20)', '2016–2019', 2016, 'hatchback', 'ice', 'RWD', 'europe', 'DE', ['compactSport', 'fastback']],
  ['renault-clio-v6', 'Renault', 'Clio V6 Renault Sport', '2001–2005', 2001, 'hatchback', 'ice', 'RWD', 'europe', 'FR', ['widebody', 'rallyInspired']],
  ['renault-5-etech', 'Renault', '5 E-Tech Electric', '2024–2026', 2024, 'hatchback', 'ev', 'FWD', 'europe', 'FR', ['boxy', 'minimalistEv']],
  ['peugeot-205-gti', 'Peugeot', '205 GTI', '1984–1994', 1984, 'hatchback', 'ice', 'FWD', 'europe', 'FR', ['boxy', 'compactSport']],
  ['lancia-delta-integrale', 'Lancia', 'Delta HF Integrale', '1987–1994', 1987, 'hatchback', 'ice', 'AWD', 'europe', 'IT', ['boxy', 'rallyInspired']],
  ['fiat-500e-abarth', 'Abarth', '500e', '2023–2026', 2023, 'hatchback', 'ev', 'FWD', 'europe', 'IT', ['compactSport', 'minimalistEv']],
  ['cupra-born', 'Cupra', 'Born', '2021–2026', 2021, 'hatchback', 'ev', 'RWD', 'europe', 'ES', ['aerodynamic', 'minimalistEv']],
  ['volvo-c30-t5', 'Volvo', 'C30 T5', '2006–2013', 2006, 'hatchback', 'ice', 'FWD', 'europe', 'SE', ['wedge', 'compactSport']],
  ['honda-civic-type-r-fl5', 'Honda', 'Civic Type R (FL5)', '2022–2026', 2022, 'hatchback', 'ice', 'FWD', 'japan', 'JP', ['widebody', 'aerodynamic']],
  ['honda-civic-ek9', 'Honda', 'Civic Type R (EK9)', '1997–2000', 1997, 'hatchback', 'ice', 'FWD', 'japan', 'JP', ['compactSport', 'boxy']],
  ['honda-e', 'Honda', 'e', '2020–2023', 2020, 'hatchback', 'ev', 'RWD', 'japan', 'JP', ['minimalistEv', 'boxy']],
  ['toyota-gr-yaris', 'Toyota', 'GR Yaris', '2020–2026', 2020, 'hatchback', 'ice', 'AWD', 'japan', 'JP', ['rallyInspired', 'widebody']],
  ['toyota-gr-corolla', 'Toyota', 'GR Corolla', '2022–2026', 2022, 'hatchback', 'ice', 'AWD', 'japan', 'JP', ['rallyInspired', 'widebody']],
  ['toyota-corolla-hybrid-hb', 'Toyota', 'Corolla Hatchback Hybrid', '2019–2026', 2019, 'hatchback', 'hybrid', 'FWD', 'japan', 'JP', ['aerodynamic', 'compactSport']],
  ['mazda-3-turbo-hb', 'Mazda', 'Mazda3 Turbo Hatchback', '2021–2026', 2021, 'hatchback', 'ice', 'AWD', 'japan', 'JP', ['fastback', 'aerodynamic']],
  ['suzuki-swift-sport', 'Suzuki', 'Swift Sport (ZC33S)', '2017–2024', 2017, 'hatchback', 'hybrid', 'FWD', 'japan', 'JP', ['compactSport', 'boxy']],
  ['nissan-leaf-ze1', 'Nissan', 'Leaf (ZE1)', '2017–2025', 2017, 'hatchback', 'ev', 'FWD', 'japan', 'JP', ['aerodynamic', 'minimalistEv']],
  ['subaru-impreza-grb', 'Subaru', 'WRX STI Hatchback (GR)', '2008–2014', 2008, 'hatchback', 'ice', 'AWD', 'japan', 'JP', ['rallyInspired', 'widebody']],
  ['ford-focus-rs-mk3', 'Ford', 'Focus RS (Mk3)', '2016–2018', 2016, 'hatchback', 'ice', 'AWD', 'usa', 'US', ['rallyInspired', 'compactSport']],
  ['ford-fiesta-st-mk7', 'Ford', 'Fiesta ST (Mk7)', '2013–2019', 2013, 'hatchback', 'ice', 'FWD', 'usa', 'US', ['compactSport', 'aerodynamic']],
  ['chevrolet-bolt-ev', 'Chevrolet', 'Bolt EV', '2017–2023', 2017, 'hatchback', 'ev', 'FWD', 'usa', 'US', ['minimalistEv', 'boxy']],
  ['dodge-omni-glh', 'Dodge', 'Omni GLH-S', '1986–1986', 1986, 'hatchback', 'ice', 'FWD', 'usa', 'US', ['boxy', 'compactSport']],
  ['hyundai-i30-n', 'Hyundai', 'i30 N', '2017–2025', 2017, 'hatchback', 'ice', 'FWD', 'korea', 'KR', ['compactSport', 'aerodynamic']],
  ['hyundai-veloster-n', 'Hyundai', 'Veloster N', '2019–2022', 2019, 'hatchback', 'ice', 'FWD', 'korea', 'KR', ['compactSport', 'widebody']],
  ['hyundai-ioniq-5-n', 'Hyundai', 'IONIQ 5 N', '2024–2026', 2024, 'hatchback', 'ev', 'AWD', 'korea', 'KR', ['widebody', 'minimalistEv']],
  ['kia-niro-hybrid', 'Kia', 'Niro Hybrid (SG2)', '2022–2026', 2022, 'hatchback', 'hybrid', 'FWD', 'korea', 'KR', ['aerodynamic', 'boxy']],

  // ===================== CLASSIC (32) =====================
  ['ford-mustang-1967', 'Ford', 'Mustang Fastback (1967)', '1967–1968', 1967, 'classic', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'fastback']],
  ['chevrolet-camaro-1969', 'Chevrolet', 'Camaro Z/28 (1969)', '1967–1969', 1969, 'classic', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'chromeClassic']],
  ['dodge-charger-1969', 'Dodge', 'Charger R/T (1969)', '1968–1970', 1969, 'classic', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'fastback']],
  ['chevrolet-corvette-c2', 'Chevrolet', 'Corvette Sting Ray (C2)', '1963–1967', 1963, 'classic', 'ice', 'RWD', 'usa', 'US', ['fastback', 'chromeClassic']],
  ['shelby-cobra-427', 'Shelby', 'Cobra 427', '1965–1967', 1965, 'classic', 'ice', 'RWD', 'usa', 'US', ['widebody', 'chromeClassic']],
  ['pontiac-gto-1966', 'Pontiac', 'GTO (1966)', '1964–1967', 1966, 'classic', 'ice', 'RWD', 'usa', 'US', ['muscleSilhouette', 'chromeClassic']],
  ['cadillac-eldorado-1959', 'Cadillac', 'Eldorado Biarritz (1959)', '1959–1960', 1959, 'classic', 'ice', 'RWD', 'usa', 'US', ['chromeClassic', 'executiveLong']],
  ['chevrolet-belair-1957', 'Chevrolet', 'Bel Air (1957)', '1955–1957', 1957, 'classic', 'ice', 'RWD', 'usa', 'US', ['chromeClassic', 'executiveLong']],
  ['delorean-dmc12', 'DeLorean', 'DMC-12', '1981–1983', 1981, 'classic', 'ice', 'RWD', 'usa', 'US', ['wedge', 'chromeClassic']],
  ['ford-gt40-mk1', 'Ford', 'GT40 Mk I', '1964–1969', 1964, 'classic', 'ice', 'RWD', 'usa', 'US', ['aerodynamic', 'widebody']],
  ['mercedes-300sl-gullwing', 'Mercedes-Benz', '300 SL Gullwing (W198)', '1954–1957', 1954, 'classic', 'ice', 'RWD', 'europe', 'DE', ['chromeClassic', 'aerodynamic']],
  ['porsche-356-speedster', 'Porsche', '356 Speedster', '1954–1958', 1954, 'classic', 'ice', 'RWD', 'europe', 'DE', ['chromeClassic', 'compactSport']],
  ['porsche-911-carrera-rs', 'Porsche', '911 Carrera RS 2.7', '1973–1973', 1973, 'classic', 'ice', 'RWD', 'europe', 'DE', ['fastback', 'compactSport']],
  ['bmw-2002-turbo', 'BMW', '2002 Turbo (E20)', '1973–1975', 1973, 'classic', 'ice', 'RWD', 'europe', 'DE', ['boxy', 'widebody']],
  ['bmw-30-csl', 'BMW', '3.0 CSL (E9)', '1972–1975', 1972, 'classic', 'ice', 'RWD', 'europe', 'DE', ['chromeClassic', 'fastback']],
  ['vw-beetle-type1', 'Volkswagen', 'Beetle (Type 1)', '1949–1979', 1955, 'classic', 'ice', 'RWD', 'europe', 'DE', ['chromeClassic', 'compactSport']],
  ['ferrari-250-gto', 'Ferrari', '250 GTO', '1962–1964', 1962, 'classic', 'ice', 'RWD', 'europe', 'IT', ['fastback', 'aerodynamic']],
  ['ferrari-f40', 'Ferrari', 'F40', '1987–1992', 1987, 'classic', 'ice', 'RWD', 'europe', 'IT', ['wedge', 'widebody']],
  ['lamborghini-miura', 'Lamborghini', 'Miura P400', '1966–1973', 1966, 'classic', 'ice', 'RWD', 'europe', 'IT', ['aerodynamic', 'chromeClassic']],
  ['lamborghini-countach', 'Lamborghini', 'Countach LP400', '1974–1990', 1974, 'classic', 'ice', 'RWD', 'europe', 'IT', ['wedge', 'widebody']],
  ['jaguar-e-type', 'Jaguar', 'E-Type Series 1', '1961–1968', 1961, 'classic', 'ice', 'RWD', 'europe', 'UK', ['aerodynamic', 'chromeClassic']],
  ['aston-martin-db5', 'Aston Martin', 'DB5', '1963–1965', 1963, 'classic', 'ice', 'RWD', 'europe', 'UK', ['chromeClassic', 'fastback']],
  ['mini-cooper-1964', 'Austin', 'Mini Cooper S (Mk I)', '1963–1967', 1964, 'classic', 'ice', 'FWD', 'europe', 'UK', ['boxy', 'rallyInspired']],
  ['citroen-ds21', 'Citroen', 'DS 21', '1955–1975', 1965, 'classic', 'ice', 'FWD', 'europe', 'FR', ['aerodynamic', 'chromeClassic']],
  ['volvo-p1800', 'Volvo', 'P1800', '1961–1973', 1961, 'classic', 'ice', 'RWD', 'europe', 'SE', ['chromeClassic', 'fastback']],
  ['toyota-2000gt', 'Toyota', '2000GT', '1967–1970', 1967, 'classic', 'ice', 'RWD', 'japan', 'JP', ['fastback', 'chromeClassic']],
  ['datsun-240z', 'Datsun', '240Z (S30)', '1969–1973', 1969, 'classic', 'ice', 'RWD', 'japan', 'JP', ['fastback', 'compactSport']],
  ['nissan-skyline-hakosuka', 'Nissan', 'Skyline 2000GT-R (KPGC10)', '1969–1972', 1969, 'classic', 'ice', 'RWD', 'japan', 'JP', ['boxy', 'chromeClassic']],
  ['mazda-cosmo-sport', 'Mazda', 'Cosmo Sport (110S)', '1967–1972', 1967, 'classic', 'ice', 'RWD', 'japan', 'JP', ['aerodynamic', 'chromeClassic']],
  ['toyota-ae86-trueno', 'Toyota', 'Sprinter Trueno (AE86)', '1983–1987', 1983, 'classic', 'ice', 'RWD', 'japan', 'JP', ['wedge', 'compactSport']],
  ['honda-s800', 'Honda', 'S800', '1966–1970', 1966, 'classic', 'ice', 'RWD', 'japan', 'JP', ['compactSport', 'chromeClassic']],
  ['hyundai-pony-1975', 'Hyundai', 'Pony (1st Gen)', '1975–1982', 1975, 'classic', 'ice', 'RWD', 'korea', 'KR', ['wedge', 'boxy']],
];

export const CAR_CATALOG: readonly CarModel[] = RAW_CARS.map(
  ([id, make, model, years, startYear, body, powertrain, drivetrain, region, country, traits]) => ({
    id,
    make,
    model,
    years,
    startYear,
    body,
    powertrain,
    drivetrain,
    region,
    country,
    era: inferEra(startYear),
    traits,
  })
);

export const DEFAULT_CAR_FILTER: CarFilter = {
  body: 'all',
  powertrain: 'all',
  region: 'all',
  era: 'all',
};

/** 按多维属性过滤车型池 */
export function filterCars(filter: CarFilter): CarModel[] {
  return CAR_CATALOG.filter((car) => {
    if (filter.body !== 'all' && car.body !== filter.body) return false;
    if (filter.powertrain !== 'all' && car.powertrain !== filter.powertrain) return false;
    if (filter.region !== 'all' && car.region !== filter.region) return false;
    if (filter.era !== 'all' && car.era !== filter.era) return false;
    return true;
  });
}

/**
 * 基于 Web Crypto (randomInt / shuffle) 的无放回抽样：
 * 保留已锁定车型并从过滤池中抽取其余不重复车型。
 */
export function drawCarsWithLocks(
  pool: readonly CarModel[],
  count: number,
  lockedCars: readonly CarModel[]
): CarModel[] {
  const safeCount = Math.max(1, Math.min(10, count));
  const keptLocked = lockedCars.slice(0, safeCount);
  const lockedIds = new Set(keptLocked.map((c) => c.id));
  const available = pool.filter((c) => !lockedIds.has(c.id));
  const needed = Math.max(0, safeCount - keptLocked.length);
  const picked = shuffle(available).slice(0, needed);
  return [...keptLocked, ...picked];
}

/** 竞速游戏盲抽对决：抽取 2 辆不重复车型（可选同车身平衡对决） */
export function drawDuelPair(
  pool: readonly CarModel[],
  sameBodyBalance: boolean
): { p1: CarModel; p2: CarModel } | null {
  if (pool.length < 2) return null;

  if (sameBodyBalance) {
    const byBody = new Map<BodyStyle, CarModel[]>();
    for (const car of pool) {
      const list = byBody.get(car.body) ?? [];
      list.push(car);
      byBody.set(car.body, list);
    }
    const eligibleGroups = Array.from(byBody.values()).filter((group) => group.length >= 2);
    if (eligibleGroups.length > 0) {
      const chosenGroup = eligibleGroups[randomInt(eligibleGroups.length)];
      const [p1, p2] = shuffle(chosenGroup);
      return { p1, p2 };
    }
  }

  const [p1, p2] = shuffle(pool);
  return { p1, p2 };
}

/** 为绘画 / 3D 建模生成随机车漆与拍摄环境创意提示 */
export function createCreativeBrief(): CreativeBrief {
  return {
    paint: PAINT_SWATCHES[randomInt(PAINT_SWATCHES.length)],
    scene: SCENE_IDS[randomInt(SCENE_IDS.length)],
    lighting: LIGHTING_IDS[randomInt(LIGHTING_IDS.length)],
    angle: ANGLE_IDS[randomInt(ANGLE_IDS.length)],
  };
}

/** 确定性初始创意提示（用于 SSR 首屏渲染，避免 Hydration Mismatch） */
export function getInitialCreativeBrief(index: number): CreativeBrief {
  return {
    paint: PAINT_SWATCHES[index % PAINT_SWATCHES.length],
    scene: SCENE_IDS[index % SCENE_IDS.length],
    lighting: LIGHTING_IDS[index % LIGHTING_IDS.length],
    angle: ANGLE_IDS[index % ANGLE_IDS.length],
  };
}
