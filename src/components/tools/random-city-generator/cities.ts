import { CONTINENTS, type Continent } from '@/utils/countries';

export { CONTINENTS, type Continent };

/** 城市地理与特色标签键，展示文案由语言文件 ui.tags 提供 */
export const CITY_TAGS = [
  'coastal',
  'historic',
  'tech',
  'finance',
  'culture',
  'mountain',
  'river',
  'island',
  'food',
  'ancient',
  'desert',
  'tropical',
] as const;

export type CityTag = (typeof CITY_TAGS)[number];

export interface City {
  /** 唯一标识，同时作为文案 ui.cities 的键 */
  id: string;
  /** 英文标准名称，非英语界面下作对照显示 */
  english: string;
  /** ISO 3166-1 alpha-2 国家代码，复用 countries.ts 生成国旗与本地化国家名 */
  countryCode: string;
  continent: Continent;
  /** 是否为国家首都 */
  isCapital: boolean;
  /** 1–2 个公认客观的地理或城市特色标签 */
  tags: readonly CityTag[];
}

export type CityNameMap = Record<string, string>;

type CityRow = [string, string, string, Continent, boolean, readonly CityTag[]];

// 精选全球 200 座著名及代表性城市，覆盖六大洲（亚洲 52、欧洲 54、北美洲 36、南美洲 22、非洲 22、大洋洲 14）
const CITY_ROWS: readonly CityRow[] = [
  // 亚洲（52）
  ['tokyo', 'Tokyo', 'JP', 'asia', true, ['tech', 'food']],
  ['osaka', 'Osaka', 'JP', 'asia', false, ['food', 'coastal']],
  ['kyoto', 'Kyoto', 'JP', 'asia', false, ['ancient', 'culture']],
  ['sapporo', 'Sapporo', 'JP', 'asia', false, ['mountain', 'food']],
  ['fukuoka', 'Fukuoka', 'JP', 'asia', false, ['coastal', 'food']],
  ['seoul', 'Seoul', 'KR', 'asia', true, ['tech', 'historic']],
  ['busan', 'Busan', 'KR', 'asia', false, ['coastal', 'culture']],
  ['beijing', 'Beijing', 'CN', 'asia', true, ['ancient', 'historic']],
  ['shanghai', 'Shanghai', 'CN', 'asia', false, ['finance', 'coastal']],
  ['guangzhou', 'Guangzhou', 'CN', 'asia', false, ['food', 'river']],
  ['shenzhen', 'Shenzhen', 'CN', 'asia', false, ['tech', 'coastal']],
  ['chengdu', 'Chengdu', 'CN', 'asia', false, ['food', 'historic']],
  ['xian', "Xi'an", 'CN', 'asia', false, ['ancient', 'historic']],
  ['hangzhou', 'Hangzhou', 'CN', 'asia', false, ['tech', 'historic']],
  ['chongqing', 'Chongqing', 'CN', 'asia', false, ['mountain', 'river']],
  ['singapore', 'Singapore', 'SG', 'asia', true, ['finance', 'tropical']],
  ['bangkok', 'Bangkok', 'TH', 'asia', true, ['food', 'river']],
  ['chiang-mai', 'Chiang Mai', 'TH', 'asia', false, ['mountain', 'historic']],
  ['phuket', 'Phuket', 'TH', 'asia', false, ['island', 'tropical']],
  ['hanoi', 'Hanoi', 'VN', 'asia', true, ['historic', 'food']],
  ['ho-chi-minh-city', 'Ho Chi Minh City', 'VN', 'asia', false, ['river', 'food']],
  ['da-nang', 'Da Nang', 'VN', 'asia', false, ['coastal', 'tropical']],
  ['kuala-lumpur', 'Kuala Lumpur', 'MY', 'asia', true, ['finance', 'tropical']],
  ['george-town', 'George Town', 'MY', 'asia', false, ['island', 'food']],
  ['jakarta', 'Jakarta', 'ID', 'asia', true, ['coastal', 'tropical']],
  ['denpasar', 'Denpasar', 'ID', 'asia', false, ['island', 'tropical']],
  ['manila', 'Manila', 'PH', 'asia', true, ['coastal', 'historic']],
  ['cebu', 'Cebu City', 'PH', 'asia', false, ['island', 'coastal']],
  ['phnom-penh', 'Phnom Penh', 'KH', 'asia', true, ['river', 'historic']],
  ['siem-reap', 'Siem Reap', 'KH', 'asia', false, ['ancient', 'culture']],
  ['new-delhi', 'New Delhi', 'IN', 'asia', true, ['historic', 'culture']],
  ['mumbai', 'Mumbai', 'IN', 'asia', false, ['finance', 'coastal']],
  ['bengaluru', 'Bengaluru', 'IN', 'asia', false, ['tech', 'culture']],
  ['jaipur', 'Jaipur', 'IN', 'asia', false, ['historic', 'culture']],
  ['kolkata', 'Kolkata', 'IN', 'asia', false, ['culture', 'river']],
  ['colombo', 'Colombo', 'LK', 'asia', false, ['coastal', 'tropical']],
  ['kathmandu', 'Kathmandu', 'NP', 'asia', true, ['mountain', 'historic']],
  ['dhaka', 'Dhaka', 'BD', 'asia', true, ['river', 'historic']],
  ['islamabad', 'Islamabad', 'PK', 'asia', true, ['mountain', 'culture']],
  ['lahore', 'Lahore', 'PK', 'asia', false, ['historic', 'food']],
  ['dubai', 'Dubai', 'AE', 'asia', false, ['finance', 'desert']],
  ['abu-dhabi', 'Abu Dhabi', 'AE', 'asia', true, ['coastal', 'desert']],
  ['doha', 'Doha', 'QA', 'asia', true, ['coastal', 'desert']],
  ['riyadh', 'Riyadh', 'SA', 'asia', true, ['desert', 'finance']],
  ['muscat', 'Muscat', 'OM', 'asia', true, ['coastal', 'desert']],
  ['amman', 'Amman', 'JO', 'asia', true, ['ancient', 'historic']],
  ['beirut', 'Beirut', 'LB', 'asia', true, ['coastal', 'historic']],
  ['tel-aviv', 'Tel Aviv', 'IL', 'asia', false, ['tech', 'coastal']],
  ['astana', 'Astana', 'KZ', 'asia', true, ['river', 'culture']],
  ['almaty', 'Almaty', 'KZ', 'asia', false, ['mountain', 'culture']],
  ['tashkent', 'Tashkent', 'UZ', 'asia', true, ['historic', 'culture']],
  ['tbilisi', 'Tbilisi', 'GE', 'asia', true, ['mountain', 'historic']],

  // 欧洲（54）
  ['london', 'London', 'GB', 'europe', true, ['finance', 'historic']],
  ['edinburgh', 'Edinburgh', 'GB', 'europe', false, ['historic', 'culture']],
  ['manchester', 'Manchester', 'GB', 'europe', false, ['culture', 'tech']],
  ['dublin', 'Dublin', 'IE', 'europe', true, ['culture', 'river']],
  ['paris', 'Paris', 'FR', 'europe', true, ['culture', 'river']],
  ['lyon', 'Lyon', 'FR', 'europe', false, ['food', 'river']],
  ['marseille', 'Marseille', 'FR', 'europe', false, ['coastal', 'historic']],
  ['nice', 'Nice', 'FR', 'europe', false, ['coastal', 'culture']],
  ['berlin', 'Berlin', 'DE', 'europe', true, ['culture', 'historic']],
  ['munich', 'Munich', 'DE', 'europe', false, ['tech', 'culture']],
  ['frankfurt', 'Frankfurt', 'DE', 'europe', false, ['finance', 'river']],
  ['hamburg', 'Hamburg', 'DE', 'europe', false, ['coastal', 'river']],
  ['cologne', 'Cologne', 'DE', 'europe', false, ['historic', 'river']],
  ['rome', 'Rome', 'IT', 'europe', true, ['ancient', 'historic']],
  ['milan', 'Milan', 'IT', 'europe', false, ['finance', 'culture']],
  ['venice', 'Venice', 'IT', 'europe', false, ['coastal', 'historic']],
  ['florence', 'Florence', 'IT', 'europe', false, ['culture', 'historic']],
  ['naples', 'Naples', 'IT', 'europe', false, ['coastal', 'food']],
  ['madrid', 'Madrid', 'ES', 'europe', true, ['culture', 'historic']],
  ['barcelona', 'Barcelona', 'ES', 'europe', false, ['coastal', 'culture']],
  ['seville', 'Seville', 'ES', 'europe', false, ['historic', 'river']],
  ['valencia', 'Valencia', 'ES', 'europe', false, ['coastal', 'food']],
  ['lisbon', 'Lisbon', 'PT', 'europe', true, ['coastal', 'historic']],
  ['porto', 'Porto', 'PT', 'europe', false, ['coastal', 'river']],
  ['amsterdam', 'Amsterdam', 'NL', 'europe', true, ['historic', 'culture']],
  ['rotterdam', 'Rotterdam', 'NL', 'europe', false, ['coastal', 'river']],
  ['brussels', 'Brussels', 'BE', 'europe', true, ['historic', 'food']],
  ['bruges', 'Bruges', 'BE', 'europe', false, ['historic', 'culture']],
  ['zurich', 'Zurich', 'CH', 'europe', false, ['finance', 'mountain']],
  ['geneva', 'Geneva', 'CH', 'europe', false, ['finance', 'mountain']],
  ['bern', 'Bern', 'CH', 'europe', true, ['historic', 'river']],
  ['vienna', 'Vienna', 'AT', 'europe', true, ['culture', 'river']],
  ['salzburg', 'Salzburg', 'AT', 'europe', false, ['mountain', 'culture']],
  ['prague', 'Prague', 'CZ', 'europe', true, ['historic', 'river']],
  ['warsaw', 'Warsaw', 'PL', 'europe', true, ['historic', 'river']],
  ['krakow', 'Krakow', 'PL', 'europe', false, ['historic', 'culture']],
  ['budapest', 'Budapest', 'HU', 'europe', true, ['historic', 'river']],
  ['athens', 'Athens', 'GR', 'europe', true, ['ancient', 'coastal']],
  ['thessaloniki', 'Thessaloniki', 'GR', 'europe', false, ['coastal', 'historic']],
  ['stockholm', 'Stockholm', 'SE', 'europe', true, ['coastal', 'tech']],
  ['gothenburg', 'Gothenburg', 'SE', 'europe', false, ['coastal', 'culture']],
  ['oslo', 'Oslo', 'NO', 'europe', true, ['coastal', 'mountain']],
  ['bergen', 'Bergen', 'NO', 'europe', false, ['coastal', 'mountain']],
  ['copenhagen', 'Copenhagen', 'DK', 'europe', true, ['coastal', 'culture']],
  ['helsinki', 'Helsinki', 'FI', 'europe', true, ['coastal', 'tech']],
  ['reykjavik', 'Reykjavik', 'IS', 'europe', true, ['coastal', 'island']],
  ['dubrovnik', 'Dubrovnik', 'HR', 'europe', false, ['coastal', 'historic']],
  ['zagreb', 'Zagreb', 'HR', 'europe', true, ['historic', 'culture']],
  ['bucharest', 'Bucharest', 'RO', 'europe', true, ['historic', 'culture']],
  ['sofia', 'Sofia', 'BG', 'europe', true, ['mountain', 'historic']],
  ['istanbul', 'Istanbul', 'TR', 'europe', false, ['historic', 'coastal']],
  ['ankara', 'Ankara', 'TR', 'europe', true, ['historic', 'culture']],
  ['moscow', 'Moscow', 'RU', 'europe', true, ['historic', 'river']],
  ['saint-petersburg', 'Saint Petersburg', 'RU', 'europe', false, ['coastal', 'culture']],

  // 北美洲（36）
  ['new-york', 'New York City', 'US', 'northAmerica', false, ['finance', 'culture']],
  ['los-angeles', 'Los Angeles', 'US', 'northAmerica', false, ['coastal', 'culture']],
  ['chicago', 'Chicago', 'US', 'northAmerica', false, ['finance', 'culture']],
  ['san-francisco', 'San Francisco', 'US', 'northAmerica', false, ['tech', 'coastal']],
  ['washington-dc', 'Washington, D.C.', 'US', 'northAmerica', true, ['historic', 'river']],
  ['boston', 'Boston', 'US', 'northAmerica', false, ['historic', 'coastal']],
  ['seattle', 'Seattle', 'US', 'northAmerica', false, ['tech', 'coastal']],
  ['miami', 'Miami', 'US', 'northAmerica', false, ['coastal', 'tropical']],
  ['austin', 'Austin', 'US', 'northAmerica', false, ['tech', 'culture']],
  ['denver', 'Denver', 'US', 'northAmerica', false, ['mountain', 'culture']],
  ['new-orleans', 'New Orleans', 'US', 'northAmerica', false, ['food', 'river']],
  ['las-vegas', 'Las Vegas', 'US', 'northAmerica', false, ['desert', 'culture']],
  ['honolulu', 'Honolulu', 'US', 'northAmerica', false, ['island', 'tropical']],
  ['philadelphia', 'Philadelphia', 'US', 'northAmerica', false, ['historic', 'river']],
  ['atlanta', 'Atlanta', 'US', 'northAmerica', false, ['culture', 'tech']],
  ['houston', 'Houston', 'US', 'northAmerica', false, ['tech', 'food']],
  ['phoenix', 'Phoenix', 'US', 'northAmerica', false, ['desert', 'tech']],
  ['san-diego', 'San Diego', 'US', 'northAmerica', false, ['coastal', 'tech']],
  ['toronto', 'Toronto', 'CA', 'northAmerica', false, ['finance', 'culture']],
  ['vancouver', 'Vancouver', 'CA', 'northAmerica', false, ['coastal', 'mountain']],
  ['montreal', 'Montreal', 'CA', 'northAmerica', false, ['culture', 'food']],
  ['ottawa', 'Ottawa', 'CA', 'northAmerica', true, ['historic', 'river']],
  ['calgary', 'Calgary', 'CA', 'northAmerica', false, ['mountain', 'river']],
  ['quebec-city', 'Quebec City', 'CA', 'northAmerica', false, ['historic', 'river']],
  ['mexico-city', 'Mexico City', 'MX', 'northAmerica', true, ['mountain', 'food']],
  ['guadalajara', 'Guadalajara', 'MX', 'northAmerica', false, ['culture', 'tech']],
  ['cancun', 'Cancun', 'MX', 'northAmerica', false, ['coastal', 'tropical']],
  ['monterrey', 'Monterrey', 'MX', 'northAmerica', false, ['mountain', 'finance']],
  ['oaxaca', 'Oaxaca', 'MX', 'northAmerica', false, ['food', 'historic']],
  ['havana', 'Havana', 'CU', 'northAmerica', true, ['coastal', 'historic']],
  ['san-jose-cr', 'San Jose', 'CR', 'northAmerica', true, ['mountain', 'tropical']],
  ['panama-city', 'Panama City', 'PA', 'northAmerica', true, ['coastal', 'finance']],
  ['kingston', 'Kingston', 'JM', 'northAmerica', true, ['coastal', 'island']],
  ['santo-domingo', 'Santo Domingo', 'DO', 'northAmerica', true, ['coastal', 'historic']],
  ['nassau', 'Nassau', 'BS', 'northAmerica', true, ['island', 'tropical']],
  ['guatemala-city', 'Guatemala City', 'GT', 'northAmerica', true, ['mountain', 'historic']],

  // 南美洲（22）
  ['sao-paulo', 'São Paulo', 'BR', 'southAmerica', false, ['finance', 'food']],
  ['rio-de-janeiro', 'Rio de Janeiro', 'BR', 'southAmerica', false, ['coastal', 'tropical']],
  ['brasilia', 'Brasília', 'BR', 'southAmerica', true, ['culture', 'mountain']],
  ['salvador', 'Salvador', 'BR', 'southAmerica', false, ['coastal', 'historic']],
  ['buenos-aires', 'Buenos Aires', 'AR', 'southAmerica', true, ['culture', 'coastal']],
  ['cordoba', 'Córdoba', 'AR', 'southAmerica', false, ['historic', 'mountain']],
  ['mendoza', 'Mendoza', 'AR', 'southAmerica', false, ['mountain', 'food']],
  ['bariloche', 'Bariloche', 'AR', 'southAmerica', false, ['mountain', 'culture']],
  ['santiago', 'Santiago', 'CL', 'southAmerica', true, ['mountain', 'finance']],
  ['valparaiso', 'Valparaíso', 'CL', 'southAmerica', false, ['coastal', 'culture']],
  ['lima', 'Lima', 'PE', 'southAmerica', true, ['coastal', 'food']],
  ['cusco', 'Cusco', 'PE', 'southAmerica', false, ['ancient', 'mountain']],
  ['bogota', 'Bogotá', 'CO', 'southAmerica', true, ['mountain', 'culture']],
  ['medellin', 'Medellín', 'CO', 'southAmerica', false, ['mountain', 'tech']],
  ['cartagena', 'Cartagena', 'CO', 'southAmerica', false, ['coastal', 'historic']],
  ['quito', 'Quito', 'EC', 'southAmerica', true, ['mountain', 'historic']],
  ['guayaquil', 'Guayaquil', 'EC', 'southAmerica', false, ['coastal', 'river']],
  ['montevideo', 'Montevideo', 'UY', 'southAmerica', true, ['coastal', 'culture']],
  ['la-paz', 'La Paz', 'BO', 'southAmerica', false, ['mountain', 'historic']],
  ['asuncion', 'Asunción', 'PY', 'southAmerica', true, ['river', 'historic']],
  ['caracas', 'Caracas', 'VE', 'southAmerica', true, ['mountain', 'culture']],
  ['georgetown-gy', 'Georgetown', 'GY', 'southAmerica', true, ['coastal', 'tropical']],

  // 非洲（22）
  ['cairo', 'Cairo', 'EG', 'africa', true, ['ancient', 'river']],
  ['alexandria', 'Alexandria', 'EG', 'africa', false, ['ancient', 'coastal']],
  ['luxor', 'Luxor', 'EG', 'africa', false, ['ancient', 'river']],
  ['casablanca', 'Casablanca', 'MA', 'africa', false, ['coastal', 'finance']],
  ['marrakech', 'Marrakech', 'MA', 'africa', false, ['historic', 'desert']],
  ['rabat', 'Rabat', 'MA', 'africa', true, ['coastal', 'historic']],
  ['tunis', 'Tunis', 'TN', 'africa', true, ['coastal', 'historic']],
  ['algiers', 'Algiers', 'DZ', 'africa', true, ['coastal', 'historic']],
  ['cape-town', 'Cape Town', 'ZA', 'africa', true, ['coastal', 'mountain']],
  ['johannesburg', 'Johannesburg', 'ZA', 'africa', false, ['finance', 'culture']],
  ['pretoria', 'Pretoria', 'ZA', 'africa', true, ['historic', 'culture']],
  ['nairobi', 'Nairobi', 'KE', 'africa', true, ['tech', 'mountain']],
  ['mombasa', 'Mombasa', 'KE', 'africa', false, ['coastal', 'island']],
  ['lagos', 'Lagos', 'NG', 'africa', false, ['coastal', 'tech']],
  ['abuja', 'Abuja', 'NG', 'africa', true, ['culture', 'mountain']],
  ['addis-ababa', 'Addis Ababa', 'ET', 'africa', true, ['mountain', 'historic']],
  ['accra', 'Accra', 'GH', 'africa', true, ['coastal', 'culture']],
  ['dakar', 'Dakar', 'SN', 'africa', true, ['coastal', 'culture']],
  ['kigali', 'Kigali', 'RW', 'africa', true, ['mountain', 'tech']],
  ['dar-es-salaam', 'Dar es Salaam', 'TZ', 'africa', false, ['coastal', 'tropical']],
  ['kampala', 'Kampala', 'UG', 'africa', true, ['mountain', 'culture']],
  ['port-louis', 'Port Louis', 'MU', 'africa', true, ['island', 'coastal']],

  // 大洋洲（14）
  ['sydney', 'Sydney', 'AU', 'oceania', false, ['coastal', 'finance']],
  ['melbourne', 'Melbourne', 'AU', 'oceania', false, ['culture', 'food']],
  ['brisbane', 'Brisbane', 'AU', 'oceania', false, ['river', 'tropical']],
  ['perth', 'Perth', 'AU', 'oceania', false, ['coastal', 'river']],
  ['adelaide', 'Adelaide', 'AU', 'oceania', false, ['coastal', 'food']],
  ['canberra', 'Canberra', 'AU', 'oceania', true, ['culture', 'mountain']],
  ['hobart', 'Hobart', 'AU', 'oceania', false, ['island', 'coastal']],
  ['auckland', 'Auckland', 'NZ', 'oceania', false, ['coastal', 'island']],
  ['wellington', 'Wellington', 'NZ', 'oceania', true, ['coastal', 'culture']],
  ['christchurch', 'Christchurch', 'NZ', 'oceania', false, ['coastal', 'mountain']],
  ['queenstown', 'Queenstown', 'NZ', 'oceania', false, ['mountain', 'culture']],
  ['suva', 'Suva', 'FJ', 'oceania', true, ['island', 'tropical']],
  ['port-moresby', 'Port Moresby', 'PG', 'oceania', true, ['coastal', 'tropical']],
  ['apia', 'Apia', 'WS', 'oceania', true, ['island', 'tropical']],
];

/** 全部 200 座城市 */
export const CITIES: readonly City[] = CITY_ROWS.map(
  ([id, english, countryCode, continent, isCapital, tags]) => ({
    id,
    english,
    countryCode,
    continent,
    isCapital,
    tags,
  })
);

/** 展示顺序：亚洲、欧洲、北美洲、南美洲、非洲、大洋洲 */
export const DISPLAY_CONTINENTS: readonly Continent[] = [
  'asia',
  'europe',
  'northAmerica',
  'southAmerica',
  'africa',
  'oceania',
];

/** 每个大洲的城市数量 */
export const CITY_COUNTS_BY_CONTINENT: Record<Continent, number> = Object.fromEntries(
  CONTINENTS.map((continent) => [
    continent,
    CITIES.filter((city) => city.continent === continent).length,
  ])
) as Record<Continent, number>;

/** 首都城市总数 */
export const CAPITAL_CITY_COUNT = CITIES.filter((city) => city.isCapital).length;

/** 按大洲与首都开关筛选城市 */
export function filterCities(
  continents: readonly Continent[],
  capitalsOnly: boolean
): City[] {
  const selected = new Set(continents);
  return CITIES.filter(
    (city) => selected.has(city.continent) && (!capitalsOnly || city.isCapital)
  );
}
