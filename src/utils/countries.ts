/** 随机国家生成器使用的国家数据与工具函数 */

export const CONTINENTS = [
  'africa',
  'asia',
  'europe',
  'northAmerica',
  'southAmerica',
  'oceania',
] as const;

export type Continent = (typeof CONTINENTS)[number];

export interface Country {
  /** ISO 3166-1 alpha-2 代码 */
  code: string;
  continent: Continent;
}

/**
 * 193 个联合国会员国 + 梵蒂冈（VA）+ 巴勒斯坦（PS），共 195 个。
 * 洲的划分按常见地理习惯：俄罗斯、土耳其、塞浦路斯归欧洲；
 * 高加索三国归亚洲；中美洲和加勒比地区归北美洲。
 */
const CODES_BY_CONTINENT: Record<Continent, string[]> = {
  africa: [
    'DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CV', 'CM', 'CF', 'TD', 'KM', 'CG', 'CD', 'CI',
    'DJ', 'EG', 'GQ', 'ER', 'SZ', 'ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE', 'LS', 'LR',
    'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG', 'RW', 'ST', 'SN',
    'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG', 'ZM', 'ZW',
  ],
  asia: [
    'AF', 'AM', 'AZ', 'BH', 'BD', 'BT', 'BN', 'KH', 'CN', 'GE', 'IN', 'ID', 'IR', 'IQ',
    'IL', 'JP', 'JO', 'KZ', 'KW', 'KG', 'LA', 'LB', 'MY', 'MV', 'MN', 'MM', 'NP', 'KP',
    'OM', 'PK', 'PS', 'PH', 'QA', 'SA', 'SG', 'KR', 'LK', 'SY', 'TJ', 'TH', 'TL', 'TM',
    'AE', 'UZ', 'VN', 'YE',
  ],
  europe: [
    'AL', 'AD', 'AT', 'BY', 'BE', 'BA', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
    'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'MD', 'MC', 'ME',
    'NL', 'MK', 'NO', 'PL', 'PT', 'RO', 'RU', 'SM', 'RS', 'SK', 'SI', 'ES', 'SE', 'CH',
    'TR', 'UA', 'GB', 'VA',
  ],
  northAmerica: [
    'AG', 'BS', 'BB', 'BZ', 'CA', 'CR', 'CU', 'DM', 'DO', 'SV', 'GD', 'GT', 'HT', 'HN',
    'JM', 'MX', 'NI', 'PA', 'KN', 'LC', 'VC', 'TT', 'US',
  ],
  southAmerica: ['AR', 'BO', 'BR', 'CL', 'CO', 'EC', 'GY', 'PY', 'PE', 'SR', 'UY', 'VE'],
  oceania: ['AU', 'FJ', 'KI', 'MH', 'FM', 'NR', 'NZ', 'PW', 'PG', 'WS', 'SB', 'TO', 'TV', 'VU'],
};

export const COUNTRIES: readonly Country[] = CONTINENTS.flatMap((continent) =>
  CODES_BY_CONTINENT[continent].map((code) => ({ code, continent }))
);

/** 每个洲的国家数量 */
export const CONTINENT_COUNTS: Record<Continent, number> = Object.fromEntries(
  CONTINENTS.map((continent) => [continent, CODES_BY_CONTINENT[continent].length])
) as Record<Continent, number>;

/** 由两位代码生成国旗 emoji（区域指示符号） */
export function flagEmoji(code: string): string {
  return String.fromCodePoint(
    ...code
      .toUpperCase()
      .split('')
      .map((char) => 0x1f1e6 + char.charCodeAt(0) - 65)
  );
}

/** 返回把国家代码转为本地化名称的函数；不支持该语言时回退到英文，再不行就返回代码 */
export function createCountryNamer(locale: string): (code: string) => string {
  let displayNames: Intl.DisplayNames | null = null;
  try {
    displayNames = new Intl.DisplayNames([locale, 'en'], { type: 'region' });
  } catch {
    try {
      displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
    } catch {
      displayNames = null;
    }
  }
  return (code: string) => {
    try {
      return displayNames?.of(code) ?? code;
    } catch {
      return code;
    }
  };
}

/** 按所选洲筛选国家 */
export function filterCountries(continents: readonly Continent[]): Country[] {
  const selected = new Set(continents);
  return COUNTRIES.filter((country) => selected.has(country.continent));
}
