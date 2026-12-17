import { randomInt, shuffle } from '@/utils/random';

export type USRegion = 'northeast' | 'midwest' | 'south' | 'west';

export type USTimezone =
  | 'eastern'
  | 'central'
  | 'mountain'
  | 'pacific'
  | 'alaska'
  | 'hawaii';

export type ZipFormat = 'zip5' | 'zip9';

export interface USZipRecord {
  zip: string;
  city: string;
  stateCode: string;
  stateName: string;
  region: USRegion;
  timezone: USTimezone;
  prefix: number;
}

export interface GeneratedZipItem extends USZipRecord {
  formatted: string;
  plus4: string | null;
}

export interface USStateInfo {
  code: string;
  name: string;
  region: USRegion;
  timezone: USTimezone;
}

interface RawStateEntry {
  code: string;
  name: string;
  region: USRegion;
  timezone: USTimezone;
  samples: ReadonlyArray<readonly [zip: string, city: string, tzOverride?: USTimezone]>;
}

const RAW_US_ZIP_DATA: ReadonlyArray<RawStateEntry> = [
  {
    code: 'AL',
    name: 'Alabama',
    region: 'south',
    timezone: 'central',
    samples: [
      ['35203', 'Birmingham'],
      ['36104', 'Montgomery'],
      ['35801', 'Huntsville'],
      ['36602', 'Mobile'],
      ['35401', 'Tuscaloosa'],
    ],
  },
  {
    code: 'AK',
    name: 'Alaska',
    region: 'west',
    timezone: 'alaska',
    samples: [
      ['99501', 'Anchorage'],
      ['99801', 'Juneau'],
      ['99701', 'Fairbanks'],
      ['99835', 'Sitka'],
      ['99901', 'Ketchikan'],
    ],
  },
  {
    code: 'AZ',
    name: 'Arizona',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['85004', 'Phoenix'],
      ['85701', 'Tucson'],
      ['85251', 'Scottsdale'],
      ['85281', 'Tempe'],
      ['86001', 'Flagstaff'],
    ],
  },
  {
    code: 'AR',
    name: 'Arkansas',
    region: 'south',
    timezone: 'central',
    samples: [
      ['72201', 'Little Rock'],
      ['72701', 'Fayetteville'],
      ['72712', 'Bentonville'],
      ['71901', 'Hot Springs'],
      ['72901', 'Fort Smith'],
    ],
  },
  {
    code: 'CA',
    name: 'California',
    region: 'west',
    timezone: 'pacific',
    samples: [
      ['90001', 'Los Angeles'],
      ['94102', 'San Francisco'],
      ['92101', 'San Diego'],
      ['95814', 'Sacramento'],
      ['95113', 'San Jose'],
      ['90210', 'Beverly Hills'],
    ],
  },
  {
    code: 'CO',
    name: 'Colorado',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['80202', 'Denver'],
      ['80302', 'Boulder'],
      ['80903', 'Colorado Springs'],
      ['80524', 'Fort Collins'],
      ['81611', 'Aspen'],
    ],
  },
  {
    code: 'CT',
    name: 'Connecticut',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['06103', 'Hartford'],
      ['06510', 'New Haven'],
      ['06901', 'Stamford'],
      ['06830', 'Greenwich'],
      ['06010', 'Bristol'],
    ],
  },
  {
    code: 'DE',
    name: 'Delaware',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['19801', 'Wilmington'],
      ['19901', 'Dover'],
      ['19711', 'Newark'],
      ['19971', 'Rehoboth Beach'],
      ['19958', 'Lewes'],
    ],
  },
  {
    code: 'DC',
    name: 'District of Columbia',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['20001', 'Washington'],
      ['20005', 'Washington'],
      ['20009', 'Washington'],
      ['20016', 'Washington'],
      ['20036', 'Washington'],
    ],
  },
  {
    code: 'FL',
    name: 'Florida',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['33131', 'Miami'],
      ['32801', 'Orlando'],
      ['33602', 'Tampa'],
      ['32202', 'Jacksonville'],
      ['32301', 'Tallahassee'],
      ['33301', 'Fort Lauderdale'],
    ],
  },
  {
    code: 'GA',
    name: 'Georgia',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['30303', 'Atlanta'],
      ['31401', 'Savannah'],
      ['30901', 'Augusta'],
      ['30601', 'Athens'],
      ['31201', 'Macon'],
    ],
  },
  {
    code: 'HI',
    name: 'Hawaii',
    region: 'west',
    timezone: 'hawaii',
    samples: [
      ['96813', 'Honolulu'],
      ['96720', 'Hilo'],
      ['96753', 'Kihei'],
      ['96766', 'Lihue'],
      ['96740', 'Kailua-Kona'],
    ],
  },
  {
    code: 'ID',
    name: 'Idaho',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['83702', 'Boise'],
      ['83402', 'Idaho Falls'],
      ['83814', "Coeur d'Alene", 'pacific'],
      ['83201', 'Pocatello'],
      ['83301', 'Twin Falls'],
    ],
  },
  {
    code: 'IL',
    name: 'Illinois',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['60601', 'Chicago'],
      ['60611', 'Chicago'],
      ['62701', 'Springfield'],
      ['60201', 'Evanston'],
      ['60540', 'Naperville'],
      ['61820', 'Champaign'],
    ],
  },
  {
    code: 'IN',
    name: 'Indiana',
    region: 'midwest',
    timezone: 'eastern',
    samples: [
      ['46204', 'Indianapolis'],
      ['46802', 'Fort Wayne'],
      ['47401', 'Bloomington'],
      ['46601', 'South Bend'],
      ['47708', 'Evansville', 'central'],
    ],
  },
  {
    code: 'IA',
    name: 'Iowa',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['50309', 'Des Moines'],
      ['52240', 'Iowa City'],
      ['52401', 'Cedar Rapids'],
      ['52801', 'Davenport'],
      ['50010', 'Ames'],
    ],
  },
  {
    code: 'KS',
    name: 'Kansas',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['66603', 'Topeka'],
      ['67202', 'Wichita'],
      ['66210', 'Overland Park'],
      ['66044', 'Lawrence'],
      ['66502', 'Manhattan'],
    ],
  },
  {
    code: 'KY',
    name: 'Kentucky',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['40202', 'Louisville'],
      ['40507', 'Lexington'],
      ['40601', 'Frankfort'],
      ['42101', 'Bowling Green', 'central'],
      ['41011', 'Covington'],
    ],
  },
  {
    code: 'LA',
    name: 'Louisiana',
    region: 'south',
    timezone: 'central',
    samples: [
      ['70112', 'New Orleans'],
      ['70801', 'Baton Rouge'],
      ['71101', 'Shreveport'],
      ['70501', 'Lafayette'],
      ['70601', 'Lake Charles'],
    ],
  },
  {
    code: 'ME',
    name: 'Maine',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['04101', 'Portland'],
      ['04330', 'Augusta'],
      ['04401', 'Bangor'],
      ['04609', 'Bar Harbor'],
      ['04240', 'Lewiston'],
    ],
  },
  {
    code: 'MD',
    name: 'Maryland',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['21201', 'Baltimore'],
      ['21401', 'Annapolis'],
      ['20814', 'Bethesda'],
      ['20850', 'Rockville'],
      ['21701', 'Frederick'],
    ],
  },
  {
    code: 'MA',
    name: 'Massachusetts',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['02108', 'Boston'],
      ['02139', 'Cambridge'],
      ['01608', 'Worcester'],
      ['01103', 'Springfield'],
      ['02601', 'Hyannis'],
    ],
  },
  {
    code: 'MI',
    name: 'Michigan',
    region: 'midwest',
    timezone: 'eastern',
    samples: [
      ['48226', 'Detroit'],
      ['48104', 'Ann Arbor'],
      ['49503', 'Grand Rapids'],
      ['48933', 'Lansing'],
      ['49684', 'Traverse City'],
    ],
  },
  {
    code: 'MN',
    name: 'Minnesota',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['55401', 'Minneapolis'],
      ['55101', 'Saint Paul'],
      ['55802', 'Duluth'],
      ['55901', 'Rochester'],
      ['55425', 'Bloomington'],
    ],
  },
  {
    code: 'MS',
    name: 'Mississippi',
    region: 'south',
    timezone: 'central',
    samples: [
      ['39201', 'Jackson'],
      ['39530', 'Biloxi'],
      ['38655', 'Oxford'],
      ['39401', 'Hattiesburg'],
      ['38801', 'Tupelo'],
    ],
  },
  {
    code: 'MO',
    name: 'Missouri',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['63101', 'Saint Louis'],
      ['64106', 'Kansas City'],
      ['65101', 'Jefferson City'],
      ['65201', 'Columbia'],
      ['65806', 'Springfield'],
    ],
  },
  {
    code: 'MT',
    name: 'Montana',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['59601', 'Helena'],
      ['59101', 'Billings'],
      ['59801', 'Missoula'],
      ['59715', 'Bozeman'],
      ['59401', 'Great Falls'],
    ],
  },
  {
    code: 'NE',
    name: 'Nebraska',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['68102', 'Omaha'],
      ['68508', 'Lincoln'],
      ['68801', 'Grand Island'],
      ['68847', 'Kearney'],
      ['69101', 'North Platte'],
    ],
  },
  {
    code: 'NV',
    name: 'Nevada',
    region: 'west',
    timezone: 'pacific',
    samples: [
      ['89101', 'Las Vegas'],
      ['89501', 'Reno'],
      ['89701', 'Carson City'],
      ['89014', 'Henderson'],
      ['89005', 'Boulder City'],
    ],
  },
  {
    code: 'NH',
    name: 'New Hampshire',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['03301', 'Concord'],
      ['03101', 'Manchester'],
      ['03060', 'Nashua'],
      ['03801', 'Portsmouth'],
      ['03755', 'Hanover'],
    ],
  },
  {
    code: 'NJ',
    name: 'New Jersey',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['07102', 'Newark'],
      ['07302', 'Jersey City'],
      ['08540', 'Princeton'],
      ['08401', 'Atlantic City'],
      ['08608', 'Trenton'],
    ],
  },
  {
    code: 'NM',
    name: 'New Mexico',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['87102', 'Albuquerque'],
      ['87501', 'Santa Fe'],
      ['88001', 'Las Cruces'],
      ['87571', 'Taos'],
      ['88201', 'Roswell'],
    ],
  },
  {
    code: 'NY',
    name: 'New York',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['10001', 'New York'],
      ['11201', 'Brooklyn'],
      ['14202', 'Buffalo'],
      ['12207', 'Albany'],
      ['14604', 'Rochester'],
      ['13202', 'Syracuse'],
    ],
  },
  {
    code: 'NC',
    name: 'North Carolina',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['28202', 'Charlotte'],
      ['27601', 'Raleigh'],
      ['27701', 'Durham'],
      ['28801', 'Asheville'],
      ['27401', 'Greensboro'],
    ],
  },
  {
    code: 'ND',
    name: 'North Dakota',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['58501', 'Bismarck'],
      ['58102', 'Fargo'],
      ['58201', 'Grand Forks'],
      ['58701', 'Minot'],
      ['58801', 'Williston'],
    ],
  },
  {
    code: 'OH',
    name: 'Ohio',
    region: 'midwest',
    timezone: 'eastern',
    samples: [
      ['43215', 'Columbus'],
      ['44114', 'Cleveland'],
      ['45202', 'Cincinnati'],
      ['43604', 'Toledo'],
      ['45402', 'Dayton'],
    ],
  },
  {
    code: 'OK',
    name: 'Oklahoma',
    region: 'south',
    timezone: 'central',
    samples: [
      ['73102', 'Oklahoma City'],
      ['74103', 'Tulsa'],
      ['73069', 'Norman'],
      ['74074', 'Stillwater'],
      ['73034', 'Edmond'],
    ],
  },
  {
    code: 'OR',
    name: 'Oregon',
    region: 'west',
    timezone: 'pacific',
    samples: [
      ['97204', 'Portland'],
      ['97301', 'Salem'],
      ['97401', 'Eugene'],
      ['97701', 'Bend'],
      ['97501', 'Medford'],
    ],
  },
  {
    code: 'PA',
    name: 'Pennsylvania',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['19103', 'Philadelphia'],
      ['15222', 'Pittsburgh'],
      ['17101', 'Harrisburg'],
      ['18101', 'Allentown'],
      ['16501', 'Erie'],
    ],
  },
  {
    code: 'RI',
    name: 'Rhode Island',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['02903', 'Providence'],
      ['02840', 'Newport'],
      ['02886', 'Warwick'],
      ['02860', 'Pawtucket'],
      ['02818', 'East Greenwich'],
    ],
  },
  {
    code: 'SC',
    name: 'South Carolina',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['29201', 'Columbia'],
      ['29401', 'Charleston'],
      ['29601', 'Greenville'],
      ['29577', 'Myrtle Beach'],
      ['29928', 'Hilton Head Island'],
    ],
  },
  {
    code: 'SD',
    name: 'South Dakota',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['57501', 'Pierre'],
      ['57104', 'Sioux Falls'],
      ['57701', 'Rapid City', 'mountain'],
      ['57006', 'Brookings'],
      ['57401', 'Aberdeen'],
    ],
  },
  {
    code: 'TN',
    name: 'Tennessee',
    region: 'south',
    timezone: 'central',
    samples: [
      ['37201', 'Nashville'],
      ['38103', 'Memphis'],
      ['37902', 'Knoxville', 'eastern'],
      ['37402', 'Chattanooga', 'eastern'],
      ['37064', 'Franklin'],
    ],
  },
  {
    code: 'TX',
    name: 'Texas',
    region: 'south',
    timezone: 'central',
    samples: [
      ['78701', 'Austin'],
      ['75201', 'Dallas'],
      ['77002', 'Houston'],
      ['78205', 'San Antonio'],
      ['76102', 'Fort Worth'],
      ['79901', 'El Paso', 'mountain'],
    ],
  },
  {
    code: 'UT',
    name: 'Utah',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['84101', 'Salt Lake City'],
      ['84601', 'Provo'],
      ['84060', 'Park City'],
      ['84401', 'Ogden'],
      ['84770', 'Saint George'],
    ],
  },
  {
    code: 'VT',
    name: 'Vermont',
    region: 'northeast',
    timezone: 'eastern',
    samples: [
      ['05401', 'Burlington'],
      ['05602', 'Montpelier'],
      ['05701', 'Rutland'],
      ['05301', 'Brattleboro'],
      ['05001', 'White River Junction'],
    ],
  },
  {
    code: 'VA',
    name: 'Virginia',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['23219', 'Richmond'],
      ['22201', 'Arlington'],
      ['22314', 'Alexandria'],
      ['23510', 'Norfolk'],
      ['22902', 'Charlottesville'],
    ],
  },
  {
    code: 'WA',
    name: 'Washington',
    region: 'west',
    timezone: 'pacific',
    samples: [
      ['98101', 'Seattle'],
      ['99201', 'Spokane'],
      ['98402', 'Tacoma'],
      ['98004', 'Bellevue'],
      ['98501', 'Olympia'],
    ],
  },
  {
    code: 'WV',
    name: 'West Virginia',
    region: 'south',
    timezone: 'eastern',
    samples: [
      ['25301', 'Charleston'],
      ['26505', 'Morgantown'],
      ['25701', 'Huntington'],
      ['26003', 'Wheeling'],
      ['25401', 'Martinsburg'],
    ],
  },
  {
    code: 'WI',
    name: 'Wisconsin',
    region: 'midwest',
    timezone: 'central',
    samples: [
      ['53202', 'Milwaukee'],
      ['53703', 'Madison'],
      ['54301', 'Green Bay'],
      ['54601', 'La Crosse'],
      ['54911', 'Appleton'],
    ],
  },
  {
    code: 'WY',
    name: 'Wyoming',
    region: 'west',
    timezone: 'mountain',
    samples: [
      ['82001', 'Cheyenne'],
      ['82601', 'Casper'],
      ['83001', 'Jackson'],
      ['82070', 'Laramie'],
      ['82801', 'Sheridan'],
    ],
  },
];

export const US_STATES_LIST: ReadonlyArray<USStateInfo> = RAW_US_ZIP_DATA.map(
  ({ code, name, region, timezone }) => ({
    code,
    name,
    region,
    timezone,
  }),
);

export const US_ZIP_RECORDS: ReadonlyArray<USZipRecord> = RAW_US_ZIP_DATA.flatMap((state) =>
  state.samples.map(([zip, city, tzOverride]) => ({
    zip,
    city,
    stateCode: state.code,
    stateName: state.name,
    region: state.region,
    timezone: tzOverride ?? state.timezone,
    prefix: Number(zip[0]),
  })),
);

export interface ZipFilterOptions {
  region: USRegion | 'all';
  timezone: USTimezone | 'all';
  stateCode: string;
}

export function filterZipRecords(options: ZipFilterOptions): USZipRecord[] {
  return US_ZIP_RECORDS.filter((record) => {
    if (options.region !== 'all' && record.region !== options.region) return false;
    if (options.timezone !== 'all' && record.timezone !== options.timezone) return false;
    if (options.stateCode !== 'all' && record.stateCode !== options.stateCode) return false;
    return true;
  });
}

function generatePlus4Extension(): string {
  const num = randomInt(9999) + 1;
  return String(num).padStart(4, '0');
}

export function generateZipBatch(
  options: ZipFilterOptions & { format: ZipFormat; count: number },
): { items: GeneratedZipItem[]; poolSize: number; capped: boolean } {
  const safeCount = Math.max(1, Math.min(50, Math.floor(options.count) || 1));
  const pool = filterZipRecords(options);

  if (pool.length === 0) {
    return { items: [], poolSize: 0, capped: false };
  }

  if (options.format === 'zip5') {
    const picked = shuffle(pool).slice(0, Math.min(safeCount, pool.length));
    return {
      items: picked.map((record) => ({
        ...record,
        formatted: record.zip,
        plus4: null,
      })),
      poolSize: pool.length,
      capped: safeCount > pool.length,
    };
  }

  const seen = new Set<string>();
  const items: GeneratedZipItem[] = [];
  let deck = shuffle(pool);
  let cursor = 0;

  while (items.length < safeCount) {
    if (cursor >= deck.length) {
      deck = shuffle(pool);
      cursor = 0;
    }
    const base = deck[cursor++];
    let plus4 = generatePlus4Extension();
    let formatted = `${base.zip}-${plus4}`;
    let guard = 0;
    while (seen.has(formatted) && guard < 20) {
      plus4 = generatePlus4Extension();
      formatted = `${base.zip}-${plus4}`;
      guard++;
    }
    if (!seen.has(formatted)) {
      seen.add(formatted);
      items.push({
        ...base,
        formatted,
        plus4,
      });
    }
  }

  return { items, poolSize: pool.length, capped: false };
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function formatZipsAsTxt(items: ReadonlyArray<GeneratedZipItem>): string {
  return items.map((item) => item.formatted).join('\n');
}

export function formatZipsAsCsv(items: ReadonlyArray<GeneratedZipItem>): string {
  const header = 'zip_code,zip5,plus4,city,state,state_name,region,prefix_zone,timezone';
  const rows = items.map((item) =>
    [
      item.formatted,
      item.zip,
      item.plus4 ?? '',
      item.city,
      item.stateCode,
      item.stateName,
      item.region,
      String(item.prefix),
      item.timezone,
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return [header, ...rows].join('\n');
}

export function formatZipsAsJson(items: ReadonlyArray<GeneratedZipItem>): string {
  const payload = items.map((item) => ({
    zipCode: item.formatted,
    zip5: item.zip,
    plus4: item.plus4,
    city: item.city,
    state: item.stateCode,
    stateName: item.stateName,
    region: item.region,
    prefixZone: item.prefix,
    timezone: item.timezone,
  }));
  return JSON.stringify(payload, null, 2);
}
