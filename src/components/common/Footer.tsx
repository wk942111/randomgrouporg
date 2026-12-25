'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { locales } from '@/i18n/locales';
import { TOOL_CATEGORIES } from '@/config/tools';
import { LocalizedLink } from '@/components/common/LocalizedLink';

export const Footer = () => {
  const t = useTranslations('common');
  const pathname = usePathname();

  // 获取不带语言前缀的路径
  const getPathWithoutLocale = (path: string) => {
    const localePattern = Object.keys(locales)
      .map((l) => l.replace('-', '\\-'))
      .join('|');

    const regex = new RegExp(`^/(${localePattern})(?:/|$)(.*)`);
    const match = path.match(regex);

    if (match) {
      const [, , rest] = match;
      return rest || '/';
    }

    return path;
  };

  const pathnameWithoutLocale = getPathWithoutLocale(pathname);

  // 生成语言链接
  const createLanguageLink = (lang: string) => {
    const cleanPath =
      pathnameWithoutLocale === '/'
        ? ''
        : pathnameWithoutLocale.replace(/^\/+|\/+$/g, '');

    if (lang === 'en') {
      return cleanPath ? `/${cleanPath}` : '/';
    }
    return cleanPath ? `/${lang}/${cleanPath}` : `/${lang}`;
  };

  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center space-y-5 min-w-0">
          {/* Row 1: 4 Category Entry Points + All Tools HTML Sitemap */}
          <nav
            aria-label={t('nav.tools')}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm min-w-0 max-w-full"
          >
            {TOOL_CATEGORIES.map((category) => (
              <LocalizedLink
                key={category}
                href={`/tools#${category}`}
                dir="auto"
                className="text-gray-600 hover:text-primary-600 transition-colors break-words"
              >
                {t(`toolCategories.${category}`)}
              </LocalizedLink>
            ))}
            <LocalizedLink
              href="/tools"
              dir="auto"
              className="font-semibold text-primary-600 hover:text-primary-700 transition-colors break-words"
            >
              {t('nav.allTools')} →
            </LocalizedLink>
          </nav>

          {/* Row 2: Essential Site Links */}
          <nav
            aria-label={t('nav.legal')}
            className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm min-w-0 max-w-full"
          >
            <LocalizedLink
              href="/about"
              dir="auto"
              className="text-gray-600 hover:text-gray-900 transition-colors break-words"
            >
              {t('nav.about')}
            </LocalizedLink>
            <LocalizedLink
              href="/legal/privacy"
              dir="auto"
              className="text-gray-600 hover:text-gray-900 transition-colors break-words"
            >
              {t('nav.privacy')}
            </LocalizedLink>
            <LocalizedLink
              href="/legal/terms"
              dir="auto"
              className="text-gray-600 hover:text-gray-900 transition-colors break-words"
            >
              {t('nav.terms')}
            </LocalizedLink>
            <LocalizedLink
              href="/legal"
              dir="auto"
              className="text-gray-600 hover:text-gray-900 transition-colors break-words"
            >
              {t('nav.legal')}
            </LocalizedLink>
          </nav>

          {/* Row 3: 17-Language Switcher (native <a> to prevent RSC payload caching) + Copyright */}
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 min-w-0 max-w-full">
            {Object.entries(locales).map(([lang, { name }]) => (
              <a
                key={lang}
                href={createLanguageLink(lang)}
                className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
              >
                {name}
              </a>
            ))}
          </div>

          <p className="text-center text-sm text-gray-600 break-words">
            © {new Date().getFullYear()} Random Group Generator. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
