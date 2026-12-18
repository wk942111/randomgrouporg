import { createPrivateHash } from '@/utils/privateHash';
import type {
  CharacterInput,
  GeneratedHeadcanon,
  HeadcanonCategory,
  HeadcanonTone,
  PronounSet,
} from '@/utils/headcanonData';
import { HEADCANON_CATEGORIES, HEADCANON_TONES, PRONOUN_OPTIONS } from '@/utils/headcanonData';

/** 隐私分享链接片段格式：#hc=<载荷长度，36 进制>.<载荷，UTF-8 JSON 的 base64url> */
const HASH_PREFIX = '#hc=';
const MAX_PAYLOAD_LENGTH = 8000;

export const headcanonShareHash = createPrivateHash(HASH_PREFIX, 'headcanonShareCard');

export interface SharedDossierPayload {
  characters: CharacterInput[];
  entries: GeneratedHeadcanon[];
}

interface CompactSharePayload {
  v: 1;
  c: [string, PronounSet][];
  e: [HeadcanonCategory, HeadcanonTone, string, string[]][];
}

const VALID_CATEGORIES = new Set<string>(HEADCANON_CATEGORIES);
const VALID_TONES = new Set<string>(HEADCANON_TONES);
const VALID_PRONOUNS = new Set<string>(PRONOUN_OPTIONS);

function cleanText(input: string, maxLen: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/** 把角色设定与锁定脑洞编码为 URL 片段分享 Token（不上传任何服务器） */
export function encodeDossierShareToken(payload: SharedDossierPayload): string | null {
  const chars = payload.characters
    .slice(0, 4)
    .map((ch): [string, PronounSet] => [cleanText(ch.name, 40), ch.pronouns])
    .filter(([name]) => name.length > 0);

  const entries = payload.entries
    .slice(0, 24)
    .map((item): [HeadcanonCategory, HeadcanonTone, string, string[]] => [
      item.category,
      item.tone,
      cleanText(item.text, 320),
      item.castNames.slice(0, 4).map((n) => cleanText(n, 40)).filter(Boolean),
    ])
    .filter(([, , text]) => text.length > 0);

  if (chars.length === 0 || entries.length === 0) return null;

  const compact: CompactSharePayload = { v: 1, c: chars, e: entries };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  if (bytes.length > MAX_PAYLOAD_LENGTH) return null;

  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (encoded.length > MAX_PAYLOAD_LENGTH) return null;
  return `${encoded.length.toString(36)}.${encoded}`;
}

/** 解析隐私片段分享 Token，还原角色列表与档案卡片；损坏或越界时返回 null */
export function decodeDossierShareToken(token: string): SharedDossierPayload | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed = JSON.parse(json) as Partial<CompactSharePayload>;

    if (parsed.v !== 1 || !Array.isArray(parsed.c) || !Array.isArray(parsed.e)) return null;

    const characters: CharacterInput[] = [];
    for (let i = 0; i < Math.min(parsed.c.length, 4); i++) {
      const tuple = parsed.c[i];
      if (!Array.isArray(tuple) || typeof tuple[0] !== 'string' || typeof tuple[1] !== 'string') {
        continue;
      }
      const name = cleanText(tuple[0], 40);
      const pronouns = VALID_PRONOUNS.has(tuple[1]) ? (tuple[1] as PronounSet) : 'they';
      if (name) {
        characters.push({ id: `shared-c-${i + 1}`, name, pronouns });
      }
    }

    const entries: GeneratedHeadcanon[] = [];
    for (let i = 0; i < Math.min(parsed.e.length, 24); i++) {
      const tuple = parsed.e[i];
      if (
        !Array.isArray(tuple) ||
        typeof tuple[0] !== 'string' ||
        typeof tuple[1] !== 'string' ||
        typeof tuple[2] !== 'string'
      ) {
        continue;
      }
      if (!VALID_CATEGORIES.has(tuple[0]) || !VALID_TONES.has(tuple[1])) continue;
      const text = cleanText(tuple[2], 320);
      if (!text) continue;
      const castNames = Array.isArray(tuple[3])
        ? tuple[3]
            .filter((item): item is string => typeof item === 'string')
            .map((item) => cleanText(item, 40))
            .filter(Boolean)
            .slice(0, 4)
        : characters.slice(0, 1).map((c) => c.name);
      entries.push({
        uid: `shared-e-${i + 1}`,
        templateId: `shared-${i + 1}`,
        category: tuple[0] as HeadcanonCategory,
        tone: tuple[1] as HeadcanonTone,
        text,
        castNames,
      });
    }

    if (characters.length === 0 || entries.length === 0) return null;
    return { characters, entries };
  } catch {
    return null;
  }
}

export function buildDossierShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
