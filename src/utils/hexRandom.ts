import { randomInt } from '@/utils/random';

export type HexCase = 'lower' | 'upper';
export type HexPrefix = 'none' | '0x';
export type HexSeparator = 'none' | 'space' | 'colon' | 'hyphen4';

export interface HexFormatOptions {
  letterCase: HexCase;
  prefix: HexPrefix;
  separator: HexSeparator;
}

export interface HexPreset {
  id: 'bit32' | 'bit64' | 'bit128' | 'bit256' | 'bit512';
  bits: number;
  bytes: number;
}

export interface HexMetrics {
  bytes: number;
  bits: number;
  hexChars: number;
  spacePower16: string;
  spacePower2: string;
  approxDecimal: string;
}

export const MIN_BYTES = 1;
export const MAX_BYTES = 128;
export const DEFAULT_BYTES = 16;

export const MIN_COUNT = 1;
export const MAX_COUNT = 100;
export const DEFAULT_COUNT = 10;

export const HEX_PRESETS: readonly HexPreset[] = [
  { id: 'bit32', bits: 32, bytes: 4 },
  { id: 'bit64', bits: 64, bytes: 8 },
  { id: 'bit128', bits: 128, bytes: 16 },
  { id: 'bit256', bits: 256, bytes: 32 },
  { id: 'bit512', bits: 512, bytes: 64 },
] as const;

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

const HEX_DIGITS_LOWER = '0123456789abcdef';
const HEX_DIGITS_UPPER = '0123456789ABCDEF';

export function toSuperscript(value: number): string {
  return String(value)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

export function clampByteLength(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_BYTES;
  return Math.min(MAX_BYTES, Math.max(MIN_BYTES, Math.round(value)));
}

export function clampBatchCount(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_COUNT;
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value)));
}

/**
 * 使用浏览器 Web Crypto CSPRNG (crypto.getRandomValues) 生成密码学安全随机字节，
 * 若运行时无 Web Crypto API 则回退到无偏 randomInt(256)。
 */
export function generateRandomBytes(byteLength: number): Uint8Array {
  const safeLen = clampByteLength(byteLength);
  const bytes = new Uint8Array(safeLen);
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;

  if (cryptoApi?.getRandomValues) {
    cryptoApi.getRandomValues(bytes);
    return bytes;
  }

  for (let i = 0; i < safeLen; i++) {
    bytes[i] = randomInt(256);
  }
  return bytes;
}

/** 批量生成指定字节长度的随机字节序列 */
export function generateHexBatchBytes(byteLength: number, count: number): Uint8Array[] {
  const safeBytes = clampByteLength(byteLength);
  const safeCount = clampBatchCount(count);
  const batch: Uint8Array[] = [];

  for (let i = 0; i < safeCount; i++) {
    batch.push(generateRandomBytes(safeBytes));
  }
  return batch;
}

/** 将随机字节按大小写、前缀与分组分隔符格式化为十六进制字符串 */
export function formatHexBytes(bytes: Uint8Array, options: HexFormatOptions): string {
  const alphabet = options.letterCase === 'upper' ? HEX_DIGITS_UPPER : HEX_DIGITS_LOWER;
  const byteTokens: string[] = new Array(bytes.length);

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    byteTokens[i] = alphabet[(b >>> 4) & 0x0f] + alphabet[b & 0x0f];
  }

  let body: string;
  if (options.separator === 'space') {
    body = byteTokens.join(' ');
  } else if (options.separator === 'colon') {
    body = byteTokens.join(':');
  } else if (options.separator === 'hyphen4') {
    const chunks: string[] = [];
    for (let i = 0; i < byteTokens.length; i += 4) {
      chunks.push(byteTokens.slice(i, i + 4).join(''));
    }
    body = chunks.join('-');
  } else {
    body = byteTokens.join('');
  }

  return options.prefix === '0x' ? `0x${body}` : body;
}

/** 计算给定字节长度的精确位宽、十六进制字符数与状态空间 16^L = 2^(4L) */
export function computeHexMetrics(byteLength: number): HexMetrics {
  const bytes = clampByteLength(byteLength);
  const bits = bytes * 8;
  const hexChars = bytes * 2;
  const spacePower16 = `16${toSuperscript(hexChars)}`;
  const spacePower2 = `2${toSuperscript(bits)}`;

  let approxDecimal: string;
  if (bits <= 48) {
    approxDecimal = Math.pow(2, bits).toLocaleString('en-US');
  } else {
    const log10Space = bits * Math.LOG10E * Math.LN2;
    const exponent = Math.floor(log10Space);
    const mantissa = Math.pow(10, log10Space - exponent);
    approxDecimal = `≈ ${mantissa.toFixed(2)} × 10${toSuperscript(exponent)}`;
  }

  return {
    bytes,
    bits,
    hexChars,
    spacePower16,
    spacePower2,
    approxDecimal,
  };
}
