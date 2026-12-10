'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { locales } from '@/i18n/locales';
import { getToolPath, getToolsByCategory } from '@/config/tools';
import { LocalizedLink } from '@/components/common/LocalizedLink';

export const Footer = () => {
  const t = useTranslations('common');
  const pathname = usePathname();
  
  // 获取不带语言前缀的路径
  const getPathWithoutLocale = (path: string) => {
    const localePattern = Object.keys(locales)
      .map(l => l.replace('-', '\\-'))
      .join('|');
    
    const regex = new RegExp(`^/(${localePattern})(?:/|$)(.*)`);
    const match = path.match(regex);
    
    if (match) {
      const [, locale, rest] = match;
      return rest || '/';
    }
    
    return path;
  };

  const pathnameWithoutLocale = getPathWithoutLocale(pathname);

  // 生成语言链接
  const createLanguageLink = (lang: string) => {
    const cleanPath = pathnameWithoutLocale === '/' 
      ? '' 
      : pathnameWithoutLocale.replace(/^\/+|\/+$/g, '');
    
    if (lang === 'en') {
      const link = cleanPath ? `/${cleanPath}` : '/';
      return link;
    } else {
      const link = cleanPath ? `/${lang}/${cleanPath}` : `/${lang}`;
      return link;
    }
  };


  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center space-y-8">
          {/* Tool Links：按分类列出所有工具 */}
          <div className="w-full max-w-4xl">
            <div className="flex flex-wrap justify-center gap-x-8 sm:gap-x-16 gap-y-8 text-center sm:text-left">
              {getToolsByCategory().map((group) => (
                <div key={group.category} className="min-w-0 max-w-full">
                  <p className="mb-3 text-sm font-semibold text-gray-900 break-words">
                    {t(`toolCategories.${group.category}`)}
                  </p>
                  <ul className="space-y-2">
                    {group.tools.map((tool) => (
                      <li key={tool.id}>
                        <LocalizedLink
                          href={getToolPath(tool)}
                          className="text-sm text-gray-600 hover:text-gray-900 break-words"
                        >
                          {t(`toolNames.${tool.id}`)}
                        </LocalizedLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="min-w-0 max-w-full">
                <p className="mb-3 text-sm font-semibold text-gray-900">{t('nav.tools')}</p>
                <LocalizedLink
                  href="/tools"
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  {t('nav.allTools')} →
                </LocalizedLink>
              </div>
            </div>
          </div>

          {/* Essential Links */}
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <LocalizedLink
              href="/about"
              className="text-gray-600 hover:text-gray-900"
            >
              {t('nav.about')}
            </LocalizedLink>
            <LocalizedLink
              href="/legal/privacy"
              className="text-gray-600 hover:text-gray-900"
            >
              {t('nav.privacy')}
            </LocalizedLink>
            <LocalizedLink
              href="/legal/terms"
              className="text-gray-600 hover:text-gray-900"
            >
              {t('nav.terms')}
            </LocalizedLink>
            <LocalizedLink
              href="/legal"
              className="text-gray-600 hover:text-gray-900"
            >
              {t('nav.legal')}
            </LocalizedLink>
          </nav>

          {/* Language Links */}
          <div className="flex flex-wrap justify-center gap-3">
            {Object.entries(locales).map(([lang, { name }]) => {
              const href = createLanguageLink(lang);
              
              return (
                <a
                  key={lang}
                  href={href}
                  className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
                >
                  {name}
                </a>
              );
            })}
          </div>

          {/* Copyright */}
          <p className="text-center text-sm text-gray-600">
            © {new Date().getFullYear()} Random Group Generator. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}; 