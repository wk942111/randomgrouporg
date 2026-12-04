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

export function localizedUrl(locale: string, path: string): string {
  const localized = localizedPath(locale, path);
  return `${getBaseUrl()}${localized === '/' ? '' : localized}`;
}

/** 所有语言版本的绝对地址，用于 hreflang */
export function languageAlternates(path: string): Record<string, string> {
  return Object.fromEntries(
    Object.keys(locales).map((locale) => [locale, localizedUrl(locale, path)])
  );
}
