import { locales } from '@/i18n/locales';

export const DEFAULT_LOCALE = 'en';

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL || 'https://randomgroup.org';
}

/** 站内路径（如 /random-pair-generator）在某语言下的路径，英文不加前缀 */
export function localizedPath(locale: string, path: string): string {
  const cleanPath = path === '/' ? '' : path;
  if (locale === DEFAULT_LOCALE) return cleanPath || '/';
  return `/${locale}${cleanPath}`;
}

/** 绝对地址；英文首页为 https://randomgroup.org/（与原先 canonical 保持一致） */
export function localizedUrl(locale: string, path: string): string {
  return `${getBaseUrl()}${localizedPath(locale, path)}`;
}

/** 所有语言版本的绝对地址，用于 hreflang；x-default 指向英文版 */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      Object.keys(locales).map((locale) => [locale, localizedUrl(locale, path)])
    ),
    'x-default': localizedUrl(DEFAULT_LOCALE, path),
  };
}

/** 页面 metadata 的 alternates：canonical + hreflang，在服务端输出到首屏 HTML */
export function pageAlternates(locale: string, path: string) {
  return {
    canonical: localizedUrl(locale, path),
    languages: languageAlternates(path),
  };
}
