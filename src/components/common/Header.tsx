'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TOOL_CATEGORIES } from '@/config/tools';

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const t = useTranslations('common');

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="relative bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <LocalizedLink
            href="/"
            className="flex shrink-0 items-center gap-2 text-primary hover:text-primary/90 transition-colors"
          >
            <svg
              className="h-8 w-8 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 2L2 7L12 12L22 7L12 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 17L12 22L22 17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 12L12 17L22 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden sm:inline md:hidden lg:inline whitespace-nowrap text-xl font-bold">
              Random Group
            </span>
          </LocalizedLink>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:gap-4">
            {/* Desktop Navigation: flat direct links, zero hidden dropdowns */}
            <nav aria-label="Main navigation" className="hidden md:flex min-w-0 items-center gap-0.5 lg:gap-1">
              <LocalizedLink
                href="/"
                className="whitespace-nowrap rounded-lg px-2 lg:px-3 py-2 text-sm lg:text-base text-gray-600 hover:text-primary transition-colors"
              >
                {t('nav.home')}
              </LocalizedLink>

              {TOOL_CATEGORIES.map((category) => (
                <LocalizedLink
                  key={category}
                  href={`/tools#${category}`}
                  className="whitespace-nowrap rounded-lg px-2 lg:px-3 py-2 text-sm lg:text-base font-medium text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                >
                  {t(`toolCategoriesNav.${category}`)}
                </LocalizedLink>
              ))}

              <LocalizedLink
                href="/tools"
                className="ms-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-3.5 lg:px-4 py-1.5 lg:py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
              >
                {t('nav.allTools')}
              </LocalizedLink>

              <LocalizedLink
                href="/about"
                className="whitespace-nowrap rounded-lg px-2 lg:px-3 py-2 text-sm lg:text-base text-gray-600 hover:text-primary transition-colors"
              >
                {t('nav.about')}
              </LocalizedLink>
            </nav>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation: same 7 direct items */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1 py-3 min-w-0">
              <LocalizedLink
                href="/"
                dir="auto"
                className="rounded-lg px-3 py-2 text-start text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors break-words"
                onClick={closeMenu}
              >
                {t('nav.home')}
              </LocalizedLink>

              {TOOL_CATEGORIES.map((category) => (
                <LocalizedLink
                  key={category}
                  href={`/tools#${category}`}
                  dir="auto"
                  className="rounded-lg px-3 py-2 text-start text-sm font-medium text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors break-words"
                  onClick={closeMenu}
                >
                  {t(`toolCategories.${category}`)}
                </LocalizedLink>
              ))}

              <LocalizedLink
                href="/tools"
                dir="auto"
                className="mt-1 rounded-lg bg-primary-600 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-primary-700 transition-colors break-words"
                onClick={closeMenu}
              >
                {t('nav.allTools')}
              </LocalizedLink>

              <LocalizedLink
                href="/about"
                dir="auto"
                className="mt-1 rounded-lg px-3 py-2 text-start text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors break-words"
                onClick={closeMenu}
              >
                {t('nav.about')}
              </LocalizedLink>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
