import { createPrivateHash } from '@/utils/privateHash';
import {
  CAST_SIZES,
  QUOTE_STYLES,
  type CastSize,
  type ComedyFilter,
} from '@/utils/incorrectQuoteData';

/** 隐私分享链接：#quote=<长度36进制>.<UTF-8 base64url 载荷> */
const HASH_PREFIX = '#quote=';
const MAX_PAYLOAD_LENGTH = 4000;

export const quoteShareHash = createPrivateHash(HASH_PREFIX, 'incorrectQuoteShare');

export interface SharedQuoteState {
  size: CastSize;
  style: ComedyFilter;
  names: string[];
  quoteId: string;
  slotOrder: number[];
}

function isValidSize(value: unknown): value is CastSize {
  return typeof value === 'number' && (CAST_SIZES as readonly number[]).includes(value);
}

function isValidStyle(value: unknown): value is ComedyFilter {
  return value === 'all' || (typeof value === 'string' && (QUOTE_STYLES as readonly string[]).includes(value));
}

export function encodeQuoteShareToken(state: SharedQuoteState): string | null {
  try {
    const compact = {
      n: state.size,
      s: state.style,
      c: state.names.slice(0, 6).map((name) => name.trim().slice(0, 32)),
      q: state.quoteId.slice(0, 48),
      p: state.slotOrder.slice(0, state.size),
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    if (bytes.length > MAX_PAYLOAD_LENGTH) return null;
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    const payload = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (payload.length > MAX_PAYLOAD_LENGTH) return null;
    return `${payload.length.toString(36)}.${payload}`;
  } catch {
    return null;
  }
}

export function decodeQuoteShareToken(token: string): SharedQuoteState | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed = JSON.parse(decoded) as Record<string, unknown>;

    if (!isValidSize(parsed.n)) return null;
    const size = parsed.n;
    if (!isValidStyle(parsed.s)) return null;
    if (!Array.isArray(parsed.c) || !parsed.c.every((v) => typeof v === 'string')) return null;
    if (typeof parsed.q !== 'string' || parsed.q.length === 0) return null;
    if (!Array.isArray(parsed.p) || parsed.p.length !== size) return null;

    const slotOrder = parsed.p.map((v) => Number(v));
    const uniqueSlots = new Set(slotOrder);
    if (uniqueSlots.size !== size || slotOrder.some((v) => !Number.isInteger(v) || v < 0 || v >= size)) {
      return null;
    }

    const cleanNames = parsed.c.slice(0, 6).map((name) =>
      name.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 32)
    );

    return {
      size,
      style: parsed.s,
      names: cleanNames,
      quoteId: parsed.q,
      slotOrder,
    };
  } catch {
    return null;
  }
}

export function buildQuoteShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
