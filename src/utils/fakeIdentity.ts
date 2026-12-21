import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

export type RegionStyle = 'us' | 'uk' | 'de' | 'jp' | 'intl';
export type ConcreteRegion = Exclude<RegionStyle, 'intl'>;
export type GenderFilter = 'any' | 'female' | 'male' | 'nonbinary';
export type ConcreteGender = Exclude<GenderFilter, 'any'>;
export type AgePreset = '18-25' | '26-40' | '41-65' | 'custom';

export type IdentityFieldKey =
  | 'fullName'
  | 'gender'
  | 'dateOfBirth'
  | 'age'
  | 'email'
  | 'phone'
  | 'streetAddress'
  | 'cityStatePostal'
  | 'country'
  | 'username'
  | 'jobTitle'
  | 'uuid';

export const ALL_IDENTITY_FIELDS: readonly IdentityFieldKey[] = [
  'fullName',
  'gender',
  'dateOfBirth',
  'age',
  'email',
  'phone',
  'streetAddress',
  'cityStatePostal',
  'country',
  'username',
  'jobTitle',
  'uuid',
] as const;

export const MINIMAL_IDENTITY_FIELDS: readonly IdentityFieldKey[] = [
  'fullName',
  'email',
  'phone',
  'username',
  'uuid',
] as const;

export const SQL_COLUMN_MAP: Record<IdentityFieldKey, string> = {
  fullName: 'full_name',
  gender: 'gender',
  dateOfBirth: 'date_of_birth',
  age: 'age',
  email: 'email',
  phone: 'phone',
  streetAddress: 'street_address',
  cityStatePostal: 'city_state_postal',
  country: 'country',
  username: 'username',
  jobTitle: 'job_title',
  uuid: 'uuid',
};

export interface SyntheticIdentity {
  id: string;
  region: ConcreteRegion;
  fullName: string;
  firstName: string;
  lastName: string;
  gender: ConcreteGender;
  dateOfBirth: string;
  age: number;
  email: string;
  phone: string;
  streetAddress: string;
  cityStatePostal: string;
  country: string;
  username: string;
  jobTitle: string;
  uuid: string;
}

export interface GenerateIdentityOptions {
  region: RegionStyle;
  gender: GenderFilter;
  minAge: number;
  maxAge: number;
  count: number;
}

interface RegionPool {
  country: string;
  femaleFirst: readonly string[];
  maleFirst: readonly string[];
  nonbinaryFirst: readonly string[];
  lastNames: readonly string[];
  streets: readonly string[];
  cities: readonly { city: string; region: string; postalPrefix: string }[];
  formatPostal: (prefix: string) => string;
  formatStreet: (street: string, num: number) => string;
}

const RFC2606_DOMAINS = ['example.com', 'example.org', 'example.net'] as const;

const NANP_AREA_CODES = [
  '202',
  '212',
  '206',
  '303',
  '312',
  '404',
  '415',
  '512',
  '617',
  '646',
  '702',
  '858',
] as const;

const JOB_TITLES = [
  'QA Automation Engineer',
  'Software Test Analyst',
  'Frontend Engineer',
  'Backend Developer',
  'Product Designer',
  'UX Researcher',
  'Data Engineer',
  'Site Reliability Engineer',
  'Solutions Architect',
  'Release Manager',
  'Technical Writer',
  'DevOps Specialist',
  'Systems Administrator',
  'Product Manager',
  'Security Analyst',
  'Database Administrator',
  'Mobile App Developer',
  'Operations Coordinator',
  'Analytics Consultant',
  'Support Engineer',
  'Platform Engineer',
  'Localization Specialist',
  'Accessibility Tester',
  'Integration Engineer',
] as const;

const UK_POST_LETTERS = 'ABDEFGHJLNPQRSTUWXYZ';

function pad(n: number, len = 2): string {
  return String(n).padStart(len, '0');
}

function pick<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function randomUkLetters(count: number): string {
  let out = '';
  for (let i = 0; i < count; i++) {
    out += UK_POST_LETTERS[randomInt(UK_POST_LETTERS.length)];
  }
  return out;
}

const REGION_POOLS: Record<ConcreteRegion, RegionPool> = {
  us: {
    country: 'United States',
    femaleFirst: [
      'Elena', 'Maya', 'Hannah', 'Chloe', 'Nora', 'Claire', 'Grace', 'Audrey',
      'Natalie', 'Lydia', 'Rachel', 'Tessa', 'Valerie', 'Simone', 'Paige', 'Naomi',
    ],
    maleFirst: [
      'Ethan', 'Noah', 'Caleb', 'Owen', 'Lucas', 'Nathan', 'Isaac', 'Miles',
      'Trevor', 'Grant', 'Connor', 'Derek', 'Malcolm', 'Gavin', 'Joel', 'Evan',
    ],
    nonbinaryFirst: [
      'Jordan', 'Avery', 'Riley', 'Morgan', 'Quinn', 'Rowan', 'Sage', 'Taylor',
      'Parker', 'Casey', 'Devon', 'Skyler',
    ],
    lastNames: [
      'Bennett', 'Caldwell', 'Foster', 'Hayes', 'Keller', 'Lawson', 'Mercer', 'Nolan',
      'Palmer', 'Quintero', 'Reynolds', 'Sanders', 'Thornton', 'Vargas', 'Whitaker', 'Zimmerman',
    ],
    streets: [
      'Samplebrook Ave', 'Testwood Ln', 'Sandbox Way', 'Fixture Park Dr',
      'Placeholder Ct', 'Mockingbird St', 'Baseline Blvd', 'Staging Ridge Rd',
      'Dryrun Terrace', 'Verity Loop',
    ],
    cities: [
      { city: 'Austin', region: 'TX', postalPrefix: '787' },
      { city: 'Seattle', region: 'WA', postalPrefix: '981' },
      { city: 'Denver', region: 'CO', postalPrefix: '802' },
      { city: 'Boston', region: 'MA', postalPrefix: '021' },
      { city: 'Chicago', region: 'IL', postalPrefix: '606' },
      { city: 'Portland', region: 'OR', postalPrefix: '972' },
      { city: 'Raleigh', region: 'NC', postalPrefix: '276' },
      { city: 'San Diego', region: 'CA', postalPrefix: '921' },
    ],
    formatPostal: (prefix) => `${prefix}${pad(randomInt(99) + 1, 2)}`,
    formatStreet: (street, num) => `${num} ${street}`,
  },
  uk: {
    country: 'United Kingdom',
    femaleFirst: [
      'Imogen', 'Freya', 'Charlotte', 'Eleanor', 'Phoebe', 'Harriet', 'Matilda', 'Beatrice',
      'Lucy', 'Gemma', 'Sophie', 'Clara', 'Abigail', 'Rosie', 'Alice', 'Hannah',
    ],
    maleFirst: [
      'Oliver', 'Arthur', 'Callum', 'George', 'Theo', 'Alistair', 'Edward', 'Henry',
      'Sebastian', 'Declan', 'Fraser', 'Tobias', 'Elliot', 'Hugh', 'Liam', 'Owen',
    ],
    nonbinaryFirst: [
      'Rowan', 'Charlie', 'Finley', 'Jamie', 'Robin', 'Sam', 'Alex', 'Morgan',
      'Ellis', 'Frankie', 'Kit', 'Jude',
    ],
    lastNames: [
      'Aldridge', 'Bramwell', 'Chadwick', 'Davies', 'Fletcher', 'Goddard', 'Hartley', 'Kensington',
      'Langley', 'Marlow', 'Pritchard', 'Radcliffe', 'Shepherd', 'Whitfield', 'Yates', 'Barker',
    ],
    streets: [
      'Testfield Road', 'Samplegate Close', 'Sandbox Mews', 'Fixture Gardens',
      'Mockwell Lane', 'Staging Crescent', 'Baseline Row', 'Placeholder Walk',
    ],
    cities: [
      { city: 'London', region: 'Greater London', postalPrefix: 'EC1A' },
      { city: 'Manchester', region: 'Greater Manchester', postalPrefix: 'M1' },
      { city: 'Bristol', region: 'South West', postalPrefix: 'BS1' },
      { city: 'Edinburgh', region: 'Scotland', postalPrefix: 'EH1' },
      { city: 'Leeds', region: 'West Yorkshire', postalPrefix: 'LS1' },
      { city: 'Cardiff', region: 'Wales', postalPrefix: 'CF10' },
    ],
    formatPostal: (prefix) => `${prefix} ${randomInt(9)}${randomUkLetters(2)}`,
    formatStreet: (street, num) => `${num} ${street}`,
  },
  de: {
    country: 'Germany',
    femaleFirst: [
      'Lena', 'Hanna', 'Clara', 'Katrin', 'Miriam', 'Johanna', 'Anika', 'Sabine',
      'Frieda', 'Katharina', 'Nina', 'Lea', 'Svenja', 'Franziska', 'Tanja', 'Maren',
    ],
    maleFirst: [
      'Lukas', 'Jonas', 'Felix', 'Tobias', 'Moritz', 'Stefan', 'Jan', 'Niklas',
      'Matthias', 'Philipp', 'Florian', 'Bastian', 'Hendrik', 'Tim', 'Fabian', 'Martin',
    ],
    nonbinaryFirst: [
      'Kim', 'Luca', 'Alex', 'Mika', 'Toni', 'Robin', 'Sascha', 'Jona',
      'Noel', 'Sam', 'Kiran', 'Valentin',
    ],
    lastNames: [
      'Albrecht', 'Baumann', 'Brandt', 'Dietrich', 'Engel', 'Franke', 'Hartmann', 'Jansen',
      'Keller', 'Lindner', 'Neumann', 'Richter', 'Schubert', 'Vogel', 'Wagner', 'Winkler',
    ],
    streets: [
      'Musterstraße', 'Beispielweg', 'Testgasse', 'Prüfplatz',
      'Entwicklerallee', 'Sandboxring', 'Datenpfad', 'Vorlagenweg',
    ],
    cities: [
      { city: 'Berlin', region: 'BE', postalPrefix: '101' },
      { city: 'Munich', region: 'BY', postalPrefix: '803' },
      { city: 'Hamburg', region: 'HH', postalPrefix: '200' },
      { city: 'Cologne', region: 'NW', postalPrefix: '506' },
      { city: 'Frankfurt', region: 'HE', postalPrefix: '603' },
      { city: 'Stuttgart', region: 'BW', postalPrefix: '701' },
    ],
    formatPostal: (prefix) => `${prefix}${pad(randomInt(90) + 10, 2)}`,
    formatStreet: (street, num) => `${street} ${num}`,
  },
  jp: {
    country: 'Japan',
    femaleFirst: [
      'Haruka', 'Yui', 'Aoi', 'Sakura', 'Mio', 'Natsuki', 'Kana', 'Rina',
      'Emi', 'Hina', 'Yuna', 'Saki', 'Ayaka', 'Nanami', 'Mayu', 'Keiko',
    ],
    maleFirst: [
      'Ren', 'Haruto', 'Sota', 'Kaito', 'Yuto', 'Daiki', 'Takumi', 'Kenji',
      'Shota', 'Riku', 'Ryota', 'Kenta', 'Tsubasa', 'Naoki', 'Hiroki', 'Kazuki',
    ],
    nonbinaryFirst: [
      'Akira', 'Haru', 'Kaoru', 'Makoto', 'Ren', 'Sora', 'Yuki', 'Aoi',
      'Hinata', 'Minato', 'Natsumi', 'Shinobu',
    ],
    lastNames: [
      'Sato', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Nakamura', 'Kobayashi', 'Kato',
      'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue', 'Kimura', 'Hayashi',
    ],
    streets: [
      'Sample-dori', 'Test-cho', 'Midori Fixture-dori', 'Sandbox-ku Minami',
      'Kensho-machi', 'Shiken-dori', 'Mock-cho', 'Staging-dori',
    ],
    cities: [
      { city: 'Chiyoda-ku', region: 'Tokyo', postalPrefix: '100' },
      { city: 'Shibuya-ku', region: 'Tokyo', postalPrefix: '150' },
      { city: 'Kita-ku', region: 'Osaka', postalPrefix: '530' },
      { city: 'Naka-ku', region: 'Nagoya', postalPrefix: '460' },
      { city: 'Chuo-ku', region: 'Fukuoka', postalPrefix: '810' },
      { city: 'Chuo-ku', region: 'Sapporo', postalPrefix: '060' },
    ],
    formatPostal: (prefix) => `${prefix}-${pad(randomInt(9000), 4)}`,
    formatStreet: (street, num) => `${Math.max(1, num % 9)}-${Math.max(1, num % 28)}-${Math.max(1, (num % 15) + 1)} ${street}`,
  },
};

const CONCRETE_REGIONS: readonly ConcreteRegion[] = ['us', 'uk', 'de', 'jp'];
const CONCRETE_GENDERS: readonly ConcreteGender[] = ['female', 'male', 'nonbinary'];

function asciiSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Generate an RFC 4122 UUID v4 using Web Crypto getRandomValues (fallback to randomInt) */
export function generateUuidV4(): string {
  const bytes = new Uint8Array(16);
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoApi?.getRandomValues) {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) {
      bytes[i] = randomInt(256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}

/** Generate a North American fictional phone strictly inside 555-0100..555-0199 */
export function generateReserved555Phone(): string {
  const area = pick(NANP_AREA_CODES);
  const line = pad(100 + randomInt(100), 4);
  return `+1 (${area}) 555-${line}`;
}

/** Generate an RFC 2606 compliant synthetic email (@example.com / .org / .net) */
export function generateRfc2606Email(firstName: string, lastName: string): string {
  const f = asciiSlug(firstName) || 'user';
  const l = asciiSlug(lastName) || 'sample';
  const suffix = randomInt(900) + 10;
  const domain = pick(RFC2606_DOMAINS);
  const sep = randomInt(2) === 0 ? '.' : '_';
  return `${f}${sep}${l}${suffix}@${domain}`;
}

/** Generate a date of birth and exact UTC age within [minAge, maxAge] */
function generateBirthDateAndAge(minAgeRaw: number, maxAgeRaw: number): { dateOfBirth: string; age: number } {
  const safeMin = Math.max(18, Math.min(90, Math.round(minAgeRaw)));
  const safeMax = Math.max(18, Math.min(90, Math.round(maxAgeRaw)));
  const lo = Math.min(safeMin, safeMax);
  const hi = Math.max(safeMin, safeMax);
  const targetAge = lo + randomInt(hi - lo + 1);

  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();

  const latestMs = Date.UTC(y - targetAge, m, d);
  const earliestMs = Date.UTC(y - targetAge - 1, m, d) + 86_400_000;
  const spanDays = Math.max(1, Math.floor((latestMs - earliestMs) / 86_400_000) + 1);
  const birth = new Date(earliestMs + randomInt(spanDays) * 86_400_000);

  const by = birth.getUTCFullYear();
  const bm = birth.getUTCMonth();
  const bd = birth.getUTCDate();

  let age = y - by;
  if (m < bm || (m === bm && d < bd)) {
    age -= 1;
  }

  return {
    dateOfBirth: `${by}-${pad(bm + 1)}-${pad(bd)}`,
    age,
  };
}

function generateUsername(firstName: string, lastName: string): string {
  const f = asciiSlug(firstName) || 'qa';
  const l = asciiSlug(lastName) || 'tester';
  const num = randomInt(900) + 100;
  const pattern = randomInt(3);
  if (pattern === 0) return `${f}_${l.slice(0, 4)}${num}`;
  if (pattern === 1) return `${f[0]}${l}${num}`;
  return `qa_${f}${num}`;
}

export function generateSyntheticIdentities(options: GenerateIdentityOptions): SyntheticIdentity[] {
  const count = Math.max(1, Math.min(50, Math.round(options.count)));
  const results: SyntheticIdentity[] = [];

  for (let i = 0; i < count; i++) {
    const region: ConcreteRegion =
      options.region === 'intl' ? pick(CONCRETE_REGIONS) : options.region;
    const pool = REGION_POOLS[region];
    const gender: ConcreteGender =
      options.gender === 'any' ? pick(CONCRETE_GENDERS) : options.gender;

    const firstName =
      gender === 'female'
        ? pick(pool.femaleFirst)
        : gender === 'male'
          ? pick(pool.maleFirst)
          : pick(pool.nonbinaryFirst);
    const lastName = pick(pool.lastNames);
    const fullName = `${firstName} ${lastName}`;

    const { dateOfBirth, age } = generateBirthDateAndAge(options.minAge, options.maxAge);
    const email = generateRfc2606Email(firstName, lastName);
    const phone = generateReserved555Phone();
    const streetNum = 10 + randomInt(980);
    const streetAddress = pool.formatStreet(pick(pool.streets), streetNum);
    const cityEntry = pick(pool.cities);
    const postal = pool.formatPostal(cityEntry.postalPrefix);
    const cityStatePostal = `${cityEntry.city}, ${cityEntry.region} ${postal}`;
    const username = generateUsername(firstName, lastName);
    const jobTitle = pick(JOB_TITLES);
    const uuid = generateUuidV4();

    results.push({
      id: uuid,
      region,
      fullName,
      firstName,
      lastName,
      gender,
      dateOfBirth,
      age,
      email,
      phone,
      streetAddress,
      cityStatePostal,
      country: pool.country,
      username,
      jobTitle,
      uuid,
    });
  }

  return results;
}

function projectRecord(
  record: SyntheticIdentity,
  fields: readonly IdentityFieldKey[],
): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const field of fields) {
    out[field] = record[field];
  }
  return out;
}

export function exportIdentitiesJson(
  records: readonly SyntheticIdentity[],
  fields: readonly IdentityFieldKey[],
): string {
  const payload = {
    notice: 'Synthetic QA Test Data Only — RFC 2606 (@example.*) & NANPA 555-0100..555-0199',
    count: records.length,
    records: records.map((r) => projectRecord(r, fields)),
  };
  return JSON.stringify(payload, null, 2);
}

export function exportIdentitiesCsv(
  records: readonly SyntheticIdentity[],
  fields: readonly IdentityFieldKey[],
  headers: Record<IdentityFieldKey, string>,
): string {
  const headerLine = fields.map((f) => csvCell(headers[f])).join(',');
  const rows = records.map((r) =>
    fields.map((f) => csvCell(String(r[f]))).join(','),
  );
  return [headerLine, ...rows].join('\n');
}

function sqlLiteral(value: string | number): string {
  if (typeof value === 'number') return String(value);
  return `'${value.replace(/'/g, "''")}'`;
}

export function exportIdentitiesSql(
  records: readonly SyntheticIdentity[],
  fields: readonly IdentityFieldKey[],
  tableName = 'test_users',
): string {
  if (records.length === 0 || fields.length === 0) return '';
  const columns = fields.map((f) => SQL_COLUMN_MAP[f]).join(', ');
  const valueLines = records.map((r) => {
    const vals = fields.map((f) => sqlLiteral(r[f])).join(', ');
    return `  (${vals})`;
  });
  return [
    '-- Synthetic QA Test Data Only (RFC 2606 / NANPA 555-0100..555-0199)',
    `INSERT INTO ${tableName} (${columns})`,
    'VALUES',
    `${valueLines.join(',\n')};`,
  ].join('\n');
}

export function formatSingleIdentityText(
  record: SyntheticIdentity,
  fields: readonly IdentityFieldKey[],
  labels: Record<IdentityFieldKey, string>,
): string {
  return [
    'Synthetic QA Test Data Only',
    ...fields.map((f) => `${labels[f]}: ${String(record[f])}`),
  ].join('\n');
}
