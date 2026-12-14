import { randomInt } from '@/utils/random';

export const MIN_RECORDS = 1;
export const MAX_RECORDS = 50;
export const DEFAULT_RECORDS = 5;
export const MAX_FIELDS = 16;

export type JsonFieldType =
  | 'uuid'
  | 'integer'
  | 'float'
  | 'boolean'
  | 'name'
  | 'email'
  | 'date'
  | 'enum'
  | 'color'
  | 'nestedObject';

export type JsonIndentMode = '2' | '4' | 'minified';
export type JsonWrapperMode = 'array' | 'object';
export type JsonPresetId = 'userProfile' | 'productCatalog' | 'eventLog' | 'orderRecord';

export interface JsonFieldSpec {
  id: string;
  name: string;
  type: JsonFieldType;
  enumValues?: string;
}

export interface JsonMetrics {
  records: number;
  fields: number;
  lines: number;
  bytes: number;
}

export const FIELD_TYPES: readonly JsonFieldType[] = [
  'uuid',
  'integer',
  'float',
  'boolean',
  'name',
  'email',
  'date',
  'enum',
  'color',
  'nestedObject',
] as const;

export const PRESET_IDS: readonly JsonPresetId[] = [
  'userProfile',
  'productCatalog',
  'eventLog',
  'orderRecord',
] as const;

export const DEFAULT_ENUM_VALUES = 'active, pending, archived';

const PRESET_TEMPLATES: Record<JsonPresetId, readonly Omit<JsonFieldSpec, 'id'>[]> = {
  userProfile: [
    { name: 'id', type: 'uuid' },
    { name: 'fullName', type: 'name' },
    { name: 'email', type: 'email' },
    { name: 'age', type: 'integer' },
    { name: 'isActive', type: 'boolean' },
    { name: 'role', type: 'enum', enumValues: 'admin, editor, viewer, member' },
    { name: 'accentColor', type: 'color' },
    { name: 'createdAt', type: 'date' },
  ],
  productCatalog: [
    { name: 'skuId', type: 'uuid' },
    { name: 'productName', type: 'name' },
    { name: 'priceUsd', type: 'float' },
    { name: 'stockCount', type: 'integer' },
    { name: 'inStock', type: 'boolean' },
    { name: 'category', type: 'enum', enumValues: 'electronics, home, apparel, books, fitness' },
    { name: 'swatchColor', type: 'color' },
    { name: 'attributes', type: 'nestedObject' },
  ],
  eventLog: [
    { name: 'eventId', type: 'uuid' },
    { name: 'timestamp', type: 'date' },
    { name: 'level', type: 'enum', enumValues: 'info, warn, error, debug' },
    { name: 'latencyMs', type: 'integer' },
    { name: 'success', type: 'boolean' },
    { name: 'actorEmail', type: 'email' },
    { name: 'context', type: 'nestedObject' },
  ],
  orderRecord: [
    { name: 'orderId', type: 'uuid' },
    { name: 'customerName', type: 'name' },
    { name: 'customerEmail', type: 'email' },
    { name: 'totalAmount', type: 'float' },
    { name: 'itemCount', type: 'integer' },
    { name: 'isPaid', type: 'boolean' },
    { name: 'status', type: 'enum', enumValues: 'pending, paid, shipped, delivered' },
    { name: 'orderedAt', type: 'date' },
    { name: 'shipping', type: 'nestedObject' },
  ],
};

const FIRST_NAMES = [
  'Maya', 'Liam', 'Sofia', 'Kenji', 'Nadia', 'Lucas', 'Hana', 'Mateo',
  'Chloe', 'Arjun', 'Elena', 'Noah', 'Amira', 'Owen', 'Yuki', 'Clara',
  'Tariq', 'Emma', 'Soren', 'Priya', 'Leo', 'Freya', 'Daniel', 'Mina',
] as const;

const LAST_NAMES = [
  'Lin', 'Patel', 'Reyes', 'Sato', 'Mansour', 'Meyer', 'Novak', 'Silva',
  'Kim', 'Bennett', 'Rossi', 'Lindqvist', 'Tran', 'Kowalski', 'Varga', 'Moreau',
  'Okafor', 'de Vries', 'Chen', 'Alvarez', 'Haddad', 'Park', 'Weber', 'Brooks',
] as const;

const PRODUCT_ADJECTIVES = [
  'Aurora', 'Nordic', 'Vertex', 'Aero', 'Summit', 'Pulse',
  'Compact', 'Studio', 'Lumen', 'Solstice', 'Terra', 'Slate',
] as const;

const PRODUCT_NOUNS = [
  'Wireless Headphones', 'Ceramic Mug', 'Mechanical Keyboard', 'Desk Lamp',
  'Travel Backpack', 'USB-C Hub', 'Insulated Bottle', 'Notebook Set',
  'Bluetooth Speaker', 'Ergonomic Mouse', 'Monitor Stand', 'Smart Scale',
] as const;

const EMAIL_DOMAINS = ['example.com', 'example.org', 'example.net'] as const;
const REGIONS = ['us-east', 'us-west', 'eu-central', 'ap-northeast', 'ap-southeast'] as const;
const COUNTRIES = ['US', 'DE', 'JP', 'GB', 'CA', 'FR', 'SG', 'BR'] as const;
const NESTED_TAGS = ['core', 'beta', 'canary', 'priority', 'standard'] as const;
const HEX_DIGITS = '0123456789abcdef';

let fieldCounter = 0;

export function createFieldId(): string {
  fieldCounter += 1;
  return `f-${fieldCounter}`;
}

export function getPresetFields(presetId: JsonPresetId): JsonFieldSpec[] {
  return PRESET_TEMPLATES[presetId].map((spec) => ({
    ...spec,
    id: createFieldId(),
  }));
}

export function clampRecordCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_RECORDS;
  return Math.min(MAX_RECORDS, Math.max(MIN_RECORDS, Math.round(value)));
}

function pick<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function generateUuidV4(): string {
  let out = '';
  for (let i = 0; i < 32; i += 1) {
    if (i === 8 || i === 12 || i === 16 || i === 20) out += '-';
    if (i === 12) {
      out += '4';
    } else if (i === 16) {
      out += HEX_DIGITS[8 + randomInt(4)];
    } else {
      out += HEX_DIGITS[randomInt(16)];
    }
  }
  return out;
}

function generateHexColor(): string {
  let color = '#';
  for (let i = 0; i < 6; i += 1) {
    color += HEX_DIGITS[randomInt(16)];
  }
  return color;
}

function generatePersonName(): string {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
}

function generateProductName(): string {
  return `${pick(PRODUCT_ADJECTIVES)} ${pick(PRODUCT_NOUNS)}`;
}

function generateName(fieldName: string): string {
  const lower = fieldName.toLowerCase();
  if (lower.includes('product') || lower.includes('item') || lower.includes('title')) {
    return generateProductName();
  }
  return generatePersonName();
}

function generateEmail(): string {
  const first = pick(FIRST_NAMES).toLowerCase();
  const last = pick(LAST_NAMES).toLowerCase().replace(/\s+/g, '');
  const suffix = 10 + randomInt(90);
  return `${first}.${last}${suffix}@${pick(EMAIL_DOMAINS)}`;
}

function generateInteger(fieldName: string): number {
  const lower = fieldName.toLowerCase();
  if (lower.includes('age')) return 18 + randomInt(58);
  if (lower.includes('latency') || lower.includes('ms')) return 8 + randomInt(1192);
  if (lower.includes('stock') || lower.includes('count') || lower.includes('qty')) {
    return 1 + randomInt(150);
  }
  if (lower.includes('port')) return 1024 + randomInt(8000);
  return 1 + randomInt(9999);
}

function generateFloat(fieldName: string): number {
  const lower = fieldName.toLowerCase();
  if (lower.includes('price') || lower.includes('total') || lower.includes('amount')) {
    const whole = 9 + randomInt(490);
    const cents = randomInt(100);
    return Number((whole + cents / 100).toFixed(2));
  }
  if (lower.includes('rate') || lower.includes('ratio') || lower.includes('score')) {
    return Number((randomInt(10000) / 100).toFixed(2));
  }
  const whole = randomInt(1000);
  const frac = randomInt(100);
  return Number((whole + frac / 100).toFixed(2));
}

function generateIsoDate(): string {
  // Random UTC timestamp within the past 365 days relative to a stable reference window
  const nowMs = Date.now();
  const oneYearSeconds = 365 * 24 * 60 * 60;
  const offsetSeconds = randomInt(oneYearSeconds);
  const date = new Date(nowMs - offsetSeconds * 1000);
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function generateEnum(enumValues?: string): string {
  const parsed = (enumValues ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
  const pool = parsed.length > 0 ? parsed : ['active', 'pending', 'archived'];
  return pick(pool);
}

function generateNestedObject(fieldName: string): Record<string, string | number | boolean> {
  const lower = fieldName.toLowerCase();
  if (lower.includes('ship') || lower.includes('address')) {
    return {
      country: pick(COUNTRIES),
      postalCode: String(10000 + randomInt(89999)),
      express: randomInt(2) === 1,
    };
  }
  if (lower.includes('attr') || lower.includes('spec') || lower.includes('meta')) {
    return {
      weightKg: Number(((10 + randomInt(490)) / 100).toFixed(2)),
      rating: Number((3 + randomInt(21) / 10).toFixed(1)),
      featured: randomInt(2) === 1,
    };
  }
  if (lower.includes('context') || lower.includes('payload') || lower.includes('trace')) {
    return {
      region: pick(REGIONS),
      retries: randomInt(4),
      cached: randomInt(2) === 1,
    };
  }
  return {
    tag: pick(NESTED_TAGS),
    priority: 1 + randomInt(5),
    verified: randomInt(2) === 1,
  };
}

function generateFieldValue(spec: JsonFieldSpec): unknown {
  switch (spec.type) {
    case 'uuid':
      return generateUuidV4();
    case 'integer':
      return generateInteger(spec.name);
    case 'float':
      return generateFloat(spec.name);
    case 'boolean':
      return randomInt(2) === 1;
    case 'name':
      return generateName(spec.name);
    case 'email':
      return generateEmail();
    case 'date':
      return generateIsoDate();
    case 'enum':
      return generateEnum(spec.enumValues);
    case 'color':
      return generateHexColor();
    case 'nestedObject':
      return generateNestedObject(spec.name);
  }
}

function normalizeFieldKeys(fields: readonly JsonFieldSpec[]): { key: string; spec: JsonFieldSpec }[] {
  const used = new Set<string>();
  return fields.map((spec, idx) => {
    const raw = spec.name.trim();
    const base = raw.length > 0 ? raw : `field_${idx + 1}`;
    let candidate = base;
    let suffix = 2;
    while (used.has(candidate)) {
      candidate = `${base}_${suffix}`;
      suffix += 1;
    }
    used.add(candidate);
    return { key: candidate, spec };
  });
}

export function generateMockJsonRecords(
  fields: readonly JsonFieldSpec[],
  count: number
): Record<string, unknown>[] {
  const safeCount = clampRecordCount(count);
  const normalized = normalizeFieldKeys(fields);
  const records: Record<string, unknown>[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const record: Record<string, unknown> = {};
    for (const { key, spec } of normalized) {
      record[key] = generateFieldValue(spec);
    }
    records.push(record);
  }

  return records;
}

export function formatMockJson(
  records: readonly Record<string, unknown>[],
  indentMode: JsonIndentMode,
  wrapperMode: JsonWrapperMode
): string {
  const payload = wrapperMode === 'object' ? { data: records } : records;
  const indent = indentMode === '2' ? 2 : indentMode === '4' ? 4 : undefined;
  return JSON.stringify(payload, null, indent);
}

export function computeJsonMetrics(
  jsonText: string,
  recordCount: number,
  fieldCount: number
): JsonMetrics {
  const bytes =
    typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(jsonText).length : jsonText.length;
  const lines = jsonText.length > 0 ? jsonText.split('\n').length : 0;
  return {
    records: recordCount,
    fields: fieldCount,
    lines,
    bytes,
  };
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
