import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

export type ApiKeyFormat = 'base64url' | 'hex' | 'base58' | 'base32' | 'alphanumeric';

export type EntropyBits = 128 | 192 | 256 | 512;

export type StrengthLevel = 'standard' | 'high' | 'enterprise' | 'quantumSafe';

export interface ApiKeyOptions {
  format: ApiKeyFormat;
  entropyBits: EntropyBits;
  prefix: string;
  count: number;
  hyphenated: boolean;
  segmentSize?: number;
}

export interface ApiKeyMetrics {
  format: ApiKeyFormat;
  targetEntropyBits: EntropyBits;
  byteLength: number;
  rawLength: number;
  alphabetSize: number;
  bitsPerChar: number;
  exactEntropyBits: number;
  keySpaceExponent: number;
  strengthLevel: StrengthLevel;
}

export interface GeneratedApiKey {
  id: number;
  envName: string;
  fullKey: string;
  rawBody: string;
  formattedBody: string;
  prefix: string;
  format: ApiKeyFormat;
  entropyBits: number;
  byteLength: number;
  rawLength: number;
}

export const API_KEY_FORMATS: readonly ApiKeyFormat[] = [
  'base64url',
  'hex',
  'base58',
  'base32',
  'alphanumeric',
] as const;

export const ENTROPY_OPTIONS: readonly EntropyBits[] = [128, 192, 256, 512] as const;

export const PREFIX_PRESETS = ['', 'sk_live_', 'sk_test_', 'pk_live_', 'pk_test_', 'ak_'] as const;

export const MIN_KEY_COUNT = 1;
export const MAX_KEY_COUNT = 50;
export const MAX_PREFIX_LENGTH = 32;
export const DEFAULT_SEGMENT_SIZE = 8;

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const ALPHANUMERIC_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

const FORMAT_ALPHABET_SIZE: Record<ApiKeyFormat, number> = {
  hex: 16,
  base32: 32,
  base58: 58,
  alphanumeric: 62,
  base64url: 64,
};

/** 仅允许安全前缀字符，移除空白、控制字符与非法环境变量分隔符 */
export function sanitizePrefix(raw: string): string {
  return raw.replace(/[^A-Za-z0-9_.-]/g, '').slice(0, MAX_PREFIX_LENGTH);
}

/** 使用浏览器 Web Crypto API 生成密码学安全随机字节数组 */
export function getSecureRandomBytes(byteLength: number): Uint8Array {
  const bytes = new Uint8Array(byteLength);
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoApi?.getRandomValues) {
    cryptoApi.getRandomValues(bytes);
    return bytes;
  }
  for (let i = 0; i < byteLength; i++) {
    bytes[i] = randomInt(256);
  }
  return bytes;
}

/** 将原始随机字节无损编码为小写十六进制字符串 */
export function encodeHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

/** RFC 4648 Section 5 Base64URL 编码（无 `=` 填充、URL 安全免转义） */
export function encodeBase64Url(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++];
    const hasB1 = i < bytes.length;
    const b1 = hasB1 ? bytes[i++] : 0;
    const hasB2 = i < bytes.length;
    const b2 = hasB2 ? bytes[i++] : 0;

    const triple = (b0 << 16) | (b1 << 8) | b2;
    out += BASE64URL_ALPHABET[(triple >>> 18) & 0x3f];
    out += BASE64URL_ALPHABET[(triple >>> 12) & 0x3f];
    if (hasB1) out += BASE64URL_ALPHABET[(triple >>> 6) & 0x3f];
    if (hasB2) out += BASE64URL_ALPHABET[triple & 0x3f];
  }
  return out;
}

/** RFC 4648 Base32 编码（大写 A-Z2-7，无 `=` 填充） */
export function encodeBase32(bytes: Uint8Array): string {
  let out = '';
  let buffer = 0;
  let bitsLeft = 0;

  for (let i = 0; i < bytes.length; i++) {
    buffer = (buffer << 8) | bytes[i];
    bitsLeft += 8;
    while (bitsLeft >= 5) {
      bitsLeft -= 5;
      out += BASE32_ALPHABET[(buffer >>> bitsLeft) & 0x1f];
    }
  }
  if (bitsLeft > 0) {
    out += BASE32_ALPHABET[(buffer << (5 - bitsLeft)) & 0x1f];
  }
  return out;
}

/** 使用拒绝采样（randomInt）按指定字母表生成零取模偏差随机字符串 */
function generateUnbiasedAlphabetString(alphabet: string, length: number): string {
  const size = alphabet.length;
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[randomInt(size)];
  }
  return out;
}

/** 将随机主体按指定步长用短横线分段 */
export function formatWithHyphens(body: string, segmentSize = DEFAULT_SEGMENT_SIZE): string {
  if (segmentSize <= 0 || body.length <= segmentSize) return body;
  const parts: string[] = [];
  for (let i = 0; i < body.length; i += segmentSize) {
    parts.push(body.slice(i, i + segmentSize));
  }
  return parts.join('-');
}

/** 计算给定编码格式与熵位数下的精确香农信息熵、长度与安全等级 */
export function computeApiKeyMetrics(
  format: ApiKeyFormat,
  entropyBits: EntropyBits,
): ApiKeyMetrics {
  const alphabetSize = FORMAT_ALPHABET_SIZE[format];
  const bitsPerChar = Math.log2(alphabetSize);
  const byteLength = entropyBits / 8;

  let rawLength: number;
  let exactEntropyBits: number;

  if (format === 'hex') {
    rawLength = byteLength * 2;
    exactEntropyBits = entropyBits;
  } else if (format === 'base64url') {
    rawLength = Math.ceil((byteLength * 8) / 6);
    exactEntropyBits = entropyBits;
  } else if (format === 'base32') {
    rawLength = Math.ceil((byteLength * 8) / 5);
    exactEntropyBits = entropyBits;
  } else {
    // Base58 与 Alphanumeric 采用无偏拒绝采样，按目标熵位数向上取整字符数
    rawLength = Math.ceil(entropyBits / bitsPerChar);
    exactEntropyBits = rawLength * bitsPerChar;
  }

  let strengthLevel: StrengthLevel;
  if (entropyBits >= 512) {
    strengthLevel = 'quantumSafe';
  } else if (entropyBits >= 256) {
    strengthLevel = 'enterprise';
  } else if (entropyBits >= 192) {
    strengthLevel = 'high';
  } else {
    strengthLevel = 'standard';
  }

  return {
    format,
    targetEntropyBits: entropyBits,
    byteLength,
    rawLength,
    alphabetSize,
    bitsPerChar,
    exactEntropyBits,
    keySpaceExponent: Math.round(exactEntropyBits),
    strengthLevel,
  };
}

/** 生成单条密码学安全 API Key */
export function generateSingleApiKey(
  options: Omit<ApiKeyOptions, 'count'>,
  index = 1,
): GeneratedApiKey {
  const prefix = sanitizePrefix(options.prefix);
  const metrics = computeApiKeyMetrics(options.format, options.entropyBits);
  const segmentSize = options.segmentSize ?? DEFAULT_SEGMENT_SIZE;

  let rawBody: string;
  if (options.format === 'hex') {
    rawBody = encodeHex(getSecureRandomBytes(metrics.byteLength));
  } else if (options.format === 'base64url') {
    rawBody = encodeBase64Url(getSecureRandomBytes(metrics.byteLength));
  } else if (options.format === 'base32') {
    rawBody = encodeBase32(getSecureRandomBytes(metrics.byteLength));
  } else if (options.format === 'base58') {
    rawBody = generateUnbiasedAlphabetString(BASE58_ALPHABET, metrics.rawLength);
  } else {
    rawBody = generateUnbiasedAlphabetString(ALPHANUMERIC_ALPHABET, metrics.rawLength);
  }

  const formattedBody = options.hyphenated ? formatWithHyphens(rawBody, segmentSize) : rawBody;
  const fullKey = `${prefix}${formattedBody}`;

  return {
    id: index,
    envName: `API_KEY_${index}`,
    fullKey,
    rawBody,
    formattedBody,
    prefix,
    format: options.format,
    entropyBits: Number(metrics.exactEntropyBits.toFixed(2)),
    byteLength: metrics.byteLength,
    rawLength: metrics.rawLength,
  };
}

/** 批量生成 1–50 个密码学安全 API Key */
export function generateApiKeys(options: ApiKeyOptions): GeneratedApiKey[] {
  const safeCount = Math.min(MAX_KEY_COUNT, Math.max(MIN_KEY_COUNT, Math.floor(options.count)));
  const results: GeneratedApiKey[] = [];
  for (let i = 1; i <= safeCount; i++) {
    results.push(generateSingleApiKey(options, i));
  }
  return results;
}

/** 导出为纯文本（每行一个密钥） */
export function formatKeysAsTxt(keys: readonly GeneratedApiKey[]): string {
  return keys.map((item) => item.fullKey).join('\n');
}

/** 导出为 .env 格式（API_KEY_1=...） */
export function formatKeysAsEnv(keys: readonly GeneratedApiKey[]): string {
  return keys.map((item) => `${item.envName}=${item.fullKey}`).join('\n');
}

/** 导出为结构化 JSON 格式 */
export function formatKeysAsJson(
  keys: readonly GeneratedApiKey[],
  metrics: ApiKeyMetrics,
): string {
  return JSON.stringify(
    {
      format: metrics.format,
      targetEntropyBits: metrics.targetEntropyBits,
      exactEntropyBits: Number(metrics.exactEntropyBits.toFixed(2)),
      alphabetSize: metrics.alphabetSize,
      generatedLocally: true,
      count: keys.length,
      keys: keys.map((item) => ({
        index: item.id,
        env: item.envName,
        key: item.fullKey,
        prefix: item.prefix,
        entropyBits: item.entropyBits,
        length: item.fullKey.length,
      })),
    },
    null,
    2,
  );
}

/** 导出为 CSV 格式 */
export function formatKeysAsCsv(
  keys: readonly GeneratedApiKey[],
  headers: {
    index: string;
    env: string;
    key: string;
    format: string;
    entropy: string;
    length: string;
  },
): string {
  const rows: string[] = [
    [
      csvCell(headers.index),
      csvCell(headers.env),
      csvCell(headers.key),
      csvCell(headers.format),
      csvCell(headers.entropy),
      csvCell(headers.length),
    ].join(','),
  ];

  for (const item of keys) {
    rows.push(
      [
        String(item.id),
        csvCell(item.envName),
        csvCell(item.fullKey),
        csvCell(item.format),
        item.entropyBits.toFixed(2),
        String(item.fullKey.length),
      ].join(','),
    );
  }
  return rows.join('\n');
}
