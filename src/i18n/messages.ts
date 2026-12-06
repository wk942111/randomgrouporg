import type { AbstractIntlMessages } from 'next-intl';
import { TOOLS } from '@/config/tools';

type Messages = AbstractIntlMessages;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 深度合并，override 中的值覆盖 base */
export function deepMerge(base: Messages, override: Messages): Messages {
  const result: Messages = { ...base };
  Object.entries(override).forEach(([key, value]) => {
    const baseValue = result[key];
    result[key] =
      isPlainObject(baseValue) && isPlainObject(value)
        ? deepMerge(baseValue as Messages, value as Messages)
        : value;
  });
  return result;
}

async function importToolJson(path: string): Promise<Messages> {
  try {
    return (await import(`../messages/tools/${path}.json`)).default;
  } catch {
    return {};
  }
}

/** 共享工具文案 + 每个工具独立的文案文件（tools/<id>/<locale>.json → tools.<id>） */
async function importToolMessages(locale: string): Promise<Messages> {
  const shared = await importToolJson(locale);
  const perTool = await Promise.all(
    TOOLS.map(async (tool) => [tool.id, await importToolJson(`${tool.id}/${locale}`)] as const)
  );
  const tools = Object.fromEntries(perTool.filter(([, messages]) => Object.keys(messages).length));
  return deepMerge(shared, { tools } as Messages);
}

/**
 * 工具页文案：src/messages/tools/<locale>.json（共享部分）
 * 与 src/messages/tools/<toolId>/<locale>.json（各工具）。
 * 缺失的 key 回退到英文，保证新工具上线时即使翻译未完成也不会报错。
 */
export async function loadToolMessages(locale: string): Promise<Messages> {
  const english = await importToolMessages('en');
  if (locale === 'en') return english;
  return deepMerge(english, await importToolMessages(locale));
}

/** 服务端完整文案：站点主文案 + 工具文案 */
export async function loadMessages(locale: string): Promise<Messages> {
  const main = (await import(`../messages/${locale}.json`)).default;
  return deepMerge(main, await loadToolMessages(locale));
}

/** 从文案对象中按路径取子树，用于给客户端组件只传需要的部分 */
export function pickMessages(messages: Messages, paths: string[]): Messages {
  return paths.reduce<Messages>((result, path) => {
    const keys = path.split('.');
    let source: unknown = messages;
    for (const key of keys) {
      if (!isPlainObject(source)) return result;
      source = source[key];
    }
    if (source === undefined) return result;

    const picked = keys.reduceRight<unknown>((value, key) => ({ [key]: value }), source);
    return deepMerge(result, picked as Messages);
  }, {});
}
