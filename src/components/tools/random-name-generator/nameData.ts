import type { NameEntry, NameSource, RawNameData, SourceId } from './types';

/** 按来源拆分为独立的 chunk，只在用到时加载 */
const LOADERS: Record<SourceId, () => Promise<{ default: RawNameData }>> = {
  en: () => import('./data/en'),
  es: () => import('./data/es'),
  pt: () => import('./data/pt'),
  fr: () => import('./data/fr'),
  de: () => import('./data/de'),
  it: () => import('./data/it'),
  nl: () => import('./data/nl'),
  pl: () => import('./data/pl'),
  sv: () => import('./data/sv'),
  hu: () => import('./data/hu'),
  vi: () => import('./data/vi'),
  th: () => import('./data/th'),
  ar: () => import('./data/ar'),
  zh: () => import('./data/zh'),
  ja: () => import('./data/ja'),
  ko: () => import('./data/ko'),
};

function parseEntries(raw: string): NameEntry[] {
  return raw
    .split(',')
    .map((item) => item.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((item) => {
      const [forms, roman] = item.split('=');
      const [text, alt] = forms.split('/');
      return { text, alt, roman };
    });
}

export function parseSource(id: SourceId, raw: RawNameData): NameSource {
  return {
    id,
    female: parseEntries(raw.female),
    male: parseEntries(raw.male),
    surnames: parseEntries(raw.surnames),
  };
}

const cache = new Map<SourceId, Promise<NameSource>>();

function loadSource(id: SourceId): Promise<NameSource> {
  const cached = cache.get(id);
  if (cached) return cached;
  const promise = LOADERS[id]().then((module) => parseSource(id, module.default));
  cache.set(id, promise);
  // 加载失败不留在缓存里，下次点击可以重试
  promise.catch(() => cache.delete(id));
  return promise;
}

/**
 * 并行加载多个来源。部分失败时返回已成功的来源，全部失败时抛错。
 */
export async function loadSources(ids: readonly SourceId[]): Promise<NameSource[]> {
  const settled = await Promise.allSettled(ids.map(loadSource));
  const loaded = settled.flatMap((item) => (item.status === 'fulfilled' ? [item.value] : []));
  if (loaded.length === 0) throw new Error('Failed to load name data');
  return loaded;
}
