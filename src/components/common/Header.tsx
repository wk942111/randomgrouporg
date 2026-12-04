'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ToolIcon } from '@/components/tools/ToolIcon';
import { FEATURED_TOOLS, getToolPath, getToolsByCategory } from '@/config/tools';
import { localizedPath } from '@/lib/site';

// 下拉面板宽度随分类数量变化（最多 4 列）
const MENU_WIDTH_CLASSES = ['w-72', 'w-72', 'w-[34rem]', 'w-[48rem]', 'w-[60rem]'];

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const toolGroups = getToolsByCategory();

  const isActive = (path: string) => pathname === localizedPath(locale, path);

  // 点击菜单外部或按 Esc 时关闭工具下拉菜单
  useEffect(() => {
    if (!isToolsOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!toolsMenuRef.current?.contains(event.target as Node)) setIsToolsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsToolsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isToolsOpen]);

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <LocalizedLink
            href="/"
            className="flex shrink-0 items-center space-x-2 text-primary hover:text-primary/90 transition-colors"
          >
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xl font-bold hidden sm:inline">Random Group</span>
          </LocalizedLink>

          <div className="flex items-center gap-4 lg:gap-6">
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              {/* 宽屏直接显示常用工具名；窄屏只保留首页 */}
              <LocalizedLink
                href="/"
                className="xl:hidden px-3 py-2 text-gray-600 hover:text-primary transition-colors"
              >
                {t('nav.home')}
              </LocalizedLink>
              {FEATURED_TOOLS.map((tool) => (
                <LocalizedLink
                  key={tool.id}
                  href={getToolPath(tool)}
                  aria-current={isActive(getToolPath(tool)) ? 'page' : undefined}
                  className={`hidden xl:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium transition-colors ${
                    isActive(getToolPath(tool))
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-neutral-700 hover:bg-neutral-50 hover:text-primary-700'
                  }`}
                >
                  <ToolIcon name={tool.icon} className="h-4 w-4 text-primary-600" />
                  {t(`toolNames.${tool.id}`)}
                </LocalizedLink>
              ))}

              {/* 全部工具：按分类展示的下拉菜单；链接始终输出在 HTML 中，便于搜索引擎抓取 */}
              <div
                ref={toolsMenuRef}
                className="relative group"
                onMouseLeave={() => setIsToolsOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setIsToolsOpen((open) => !open)}
                  aria-expanded={isToolsOpen}
                  aria-haspopup="true"
                  className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-primary-600 px-4 py-2 font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h6v6H4zM14 6h6v6h-6zM4 16h6v4H4zM14 16h6v4h-6z" />
                  </svg>
                  {t('nav.allTools')}
                  <svg
                    className={`h-4 w-4 transition-transform group-hover:rotate-180 ${isToolsOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div
                  className={`absolute right-0 top-full z-50 pt-2 ${
                    isToolsOpen ? 'visible opacity-100' : 'invisible opacity-0'
                  } group-hover:visible group-hover:opacity-100 transition-opacity`}
                >
                  <div
                    className={`${MENU_WIDTH_CLASSES[Math.min(toolGroups.length, 4)]} max-w-[90vw] rounded-xl border border-neutral-200 bg-white shadow-lg`}
                  >
                    <div
                      className="grid gap-4 p-4"
                      style={{ gridTemplateColumns: `repeat(${Math.min(toolGroups.length, 4)}, minmax(0, 1fr))` }}
                    >
                      {toolGroups.map((group) => (
                        <div key={group.category}>
                          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            {t(`toolCategories.${group.category}`)}
                          </p>
                          {group.tools.map((tool) => (
                            <LocalizedLink
                              key={tool.id}
                              href={getToolPath(tool)}
                              onClick={() => setIsToolsOpen(false)}
                              className="flex items-center gap-3 rounded-lg px-2 py-2 text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                                <ToolIcon name={tool.icon} className="h-5 w-5" />
                              </span>
                              <span className="text-sm font-medium">{t(`toolNames.${tool.id}`)}</span>
                            </LocalizedLink>
                          ))}
                        </div>
                      ))}
                    </div>
                    <LocalizedLink
                      href="/tools"
                      onClick={() => setIsToolsOpen(false)}
                      className="flex items-center justify-between rounded-b-xl border-t border-neutral-100 bg-neutral-50 px-6 py-3 text-sm font-semibold text-primary-600 hover:bg-primary-50"
                    >
                      {t('nav.allTools')}
                      <span aria-hidden="true">→</span>
                    </LocalizedLink>
                  </div>
                </div>
              </div>

              <LocalizedLink
                href="/about"
                className="px-3 py-2 text-gray-600 hover:text-primary transition-colors"
              >
                {t('nav.about')}
              </LocalizedLink>
            </nav>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-label={isMenuOpen ? '关闭菜单' : '打开菜单'}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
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

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <nav className="flex flex-col py-4">
              <LocalizedLink
                href="/"
                className="text-gray-600 hover:text-primary transition-colors px-4 py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.home')}
              </LocalizedLink>

              <div className="mx-4 my-2 space-y-3 rounded-xl bg-primary-50 p-3">
                {toolGroups.map((group) => (
                  <div key={group.category}>
                    <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-primary-700">
                      {t(`toolCategories.${group.category}`)}
                    </p>
                    {group.tools.map((tool) => (
                      <LocalizedLink
                        key={tool.id}
                        href={getToolPath(tool)}
                        className="flex items-center gap-3 rounded-lg px-2 py-2 text-neutral-800 hover:bg-white"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <ToolIcon name={tool.icon} className="h-5 w-5 text-primary-600" />
                        <span className="text-sm font-medium">{t(`toolNames.${tool.id}`)}</span>
                      </LocalizedLink>
                    ))}
                  </div>
                ))}
                <LocalizedLink
                  href="/tools"
                  className="flex items-center justify-between rounded-lg px-2 py-2 text-sm font-semibold text-primary-700 hover:bg-white"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t('nav.allTools')}
                  <span aria-hidden="true">→</span>
                </LocalizedLink>
              </div>

              <LocalizedLink
                href="/about"
                className="text-gray-600 hover:text-primary transition-colors px-4 py-2"
                onClick={() => setIsMenuOpen(false)}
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
