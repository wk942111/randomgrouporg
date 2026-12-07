import { createPrivateHash } from '@/utils/privateHash';
import { parseLines } from '@/utils/random';
import { MAX_OPTIONS, MIN_OPTIONS } from './wheelUtils';

/** 转盘分享链接：#wheel=<载荷长度，36 进制>.<载荷，选项文本的 UTF-8 base64url> */
const HASH_PREFIX = '#wheel=';
/** 载荷最大长度，避免链接过长被截断 */
const MAX_PAYLOAD_LENGTH = 8000;

export const shareHash = createPrivateHash(HASH_PREFIX, 'spinWheelShare');

/** 行数和不同选项数都在允许范围内 */
function isValidList(lines: readonly string[]): boolean {
  return lines.length <= MAX_OPTIONS && new Set(lines).size >= MIN_OPTIONS;
}

/** 把选项编码成分享数据；列表无效或过长时返回 null */
export function encodeShareToken(text: string): string | null {
  const lines = parseLines(text);
  if (!isValidList(lines)) return null;
  const bytes = new TextEncoder().encode(lines.join('\n'));
  if (bytes.length > MAX_PAYLOAD_LENGTH) return null;
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const payload = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (payload.length > MAX_PAYLOAD_LENGTH) return null;
  return `${payload.length.toString(36)}.${payload}`;
}

/** 解析分享数据，返回每行一个选项的文本；格式不对、被截断或超出限制时返回 null */
export function decodeShareToken(token: string): string | null {
  // 长度前缀用来识别被截断的链接；末尾多出的字符（如聊天软件附带的标点）忽略
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    // 去掉换行以外的控制字符
    const lines = parseLines(decoded.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' '));
    return isValidList(lines) ? lines.join('\n') : null;
  } catch {
    return null;
  }
}

/** 完整的分享链接：只保留页面路径和片段，不带查询参数 */
export function buildShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
