'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ToolIcon } from '@/components/tools/ToolIcon';
import { getToolPath, getToolsByCategory, type ToolConfig } from '@/config/tools';

// 合并菜单（1280px 以下）的面板宽度随分类数量变化，最多 4 列
const MEGA_MENU_WIDTH_CLASSES = ['w-72', 'w-72', 'w-[34rem]', 'w-[48rem]', 'w-[60rem]'];

// 分类下的工具超过这个数量时，下拉面板改为两列，避免超出屏幕高度
const TWO_COLUMN_THRESHOLD = 8;
// 再多时改为三列
const THREE_COLUMN_THRESHOLD = 18;

/** 分类下拉面板的宽度与列数 */
function getPanelLayout(toolCount: number): { width: string; grid: string } {
  if (toolCount > THREE_COLUMN_THRESHOLD) return { width: 'w-[48rem]', grid: 'grid grid-cols-3 gap-x-2' };
  if (toolCount > TWO_COLUMN_THRESHOLD) return { width: 'w-[34rem]', grid: 'grid grid-cols-2 gap-x-2' };
  return { width: 'w-72', grid: '' };
}

/** 分类下拉面板的对齐方式，isLate 表示该分类位于导航后半段 */
function getPanelAlign(toolCount: number, isLate: boolean): keyof typeof PANEL_POSITION_CLASSES {
  if (toolCount > THREE_COLUMN_THRESHOLD) return isLate ? 'wideRight' : 'wide';
  return toolCount > TWO_COLUMN_THRESHOLD && isLate ? 'right' : 'left';
}

const PANEL_POSITION_CLASSES = {
  left: 'start-0',
  right: 'end-0',
  // 三列面板：从按钮起始侧偏移展开，避免超出屏幕末端（使用逻辑属性兼容 RTL）
  wide: '-start-48',
  // 靠后分类的三列面板：向起始侧展开并略微偏移，避免超出屏幕任意一侧
  wideRight: '-end-24',
  // 相对 <header> 定位，在页眉内容区居中展开，避免多列面板超出屏幕
  full: 'inset-x-0 flex justify-center px-4',
};

interface NavDropdownProps {
  id: string;
  label: ReactNode;
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  buttonClassName: string;
  /** 面板对齐方式：靠左、靠右、三列面板左移，或撑满整个页眉宽度（用于多列合并菜单） */
  align?: 'left' | 'right' | 'wide' | 'wideRight' | 'full';
  children: ReactNode;
}

/**
 * 导航下拉菜单：悬停或点击展开。
 * 面板内的链接始终输出在 HTML 中（只切换可见性），便于搜索引擎抓取。
 */
function NavDropdown({
  id,
  label,
  openId,
  onOpenChange,
  buttonClassName,
  align = 'left',
  children,
}: NavDropdownProps) {
  const isOpen = openId === id;

  return (
    <div
      className={`group ${align === 'full' ? '' : 'relative'}`}
      onMouseLeave={() => onOpenChange(null)}
    >
      <button
        type="button"
        onClick={() => onOpenChange(isOpen ? null : id)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={buttonClassName}
      >
        {label}
        <svg
          className={`h-4 w-4 transition-transform group-hover:rotate-180 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        className={`absolute top-full z-50 pt-2 ${PANEL_POSITION_CLASSES[align]} ${
          isOpen ? 'visible opacity-100' : 'invisible opacity-0'
        } group-hover:visible group-hover:opacity-100 transition-opacity`}
      >
        {children}
      </div>
    </div>
  );
}

interface ToolMenuLinkProps {
  tool: ToolConfig;
  name: string;
  onClick?: () => void;
}

function ToolMenuLink({ tool, name, onClick }: ToolMenuLinkProps) {
  return (
    <LocalizedLink
      href={getToolPath(tool)}
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg px-2 py-2 text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
        <ToolIcon name={tool.icon} className="h-5 w-5" />
      </span>
      <span className="text-sm font-medium">{name}</span>
    </LocalizedLink>
  );
}

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const t = useTranslations('common');
  const toolGroups = getToolsByCategory();
  const closeDropdown = () => setOpenDropdown(null);

  // 点击导航外部或按 Esc 时关闭下拉菜单
  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenDropdown(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdown]);

  const categoryButtonClass =
    'inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 font-medium text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors';

  return (
    <header className="relative bg-white border-b border-gray-200">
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

          <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:gap-4">
            {/* Desktop Navigation */}
            <nav ref={navRef} className="hidden md:flex items-center gap-1">
              <LocalizedLink
                href="/"
                className="whitespace-nowrap px-3 py-2 text-gray-600 hover:text-primary transition-colors"
              >
                {t('nav.home')}
              </LocalizedLink>

              {/* 1280px 以上：每个分类一个下拉菜单，工具再多也只占分类数量的位置 */}
              {toolGroups.map((group, index) => (
                <div key={group.category} className="hidden xl:block">
                  <NavDropdown
                    id={group.category}
                    label={t(`toolCategoriesNav.${group.category}`)}
                    openId={openDropdown}
                    onOpenChange={setOpenDropdown}
                    buttonClassName={categoryButtonClass}
                    // 多列面板较宽，靠后的分类向左展开，避免超出屏幕右侧
                    align={getPanelAlign(group.tools.length, index >= toolGroups.length / 2)}
                  >
                    <div
                      className={`${getPanelLayout(group.tools.length).width} rounded-xl border border-neutral-200 bg-white shadow-lg`}
                    >
                      <p className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        {t(`toolCategories.${group.category}`)}
                      </p>
                      <div className={`px-2 pb-2 ${getPanelLayout(group.tools.length).grid}`}>
                        {group.tools.map((tool) => (
                          <ToolMenuLink
                            key={tool.id}
                            tool={tool}
                            name={t(`toolNames.${tool.id}`)}
                            onClick={closeDropdown}
                          />
                        ))}
                      </div>
                      <LocalizedLink
                        href="/tools"
                        onClick={closeDropdown}
                        className="flex items-center justify-between rounded-b-xl border-t border-neutral-100 bg-neutral-50 px-4 py-2.5 text-sm font-semibold text-primary-600 hover:bg-primary-50"
                      >
                        {t('nav.allTools')}
                        <span aria-hidden="true">→</span>
                      </LocalizedLink>
                    </div>
                  </NavDropdown>
                </div>
              ))}

              {/* 1280px 以下：所有分类合并到一个醒目的下拉菜单 */}
              <div className="xl:hidden">
                <NavDropdown
                  id="all"
                  label={t('nav.tools')}
                  openId={openDropdown}
                  onOpenChange={setOpenDropdown}
                  buttonClassName="ml-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2 font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
                  align="full"
                >
                  <div
                    className={`${MEGA_MENU_WIDTH_CLASSES[Math.min(toolGroups.length, 4)]} max-w-full rounded-xl border border-neutral-200 bg-white shadow-lg`}
                  >
                    <div
                      className="grid max-h-[calc(100vh-9rem)] gap-4 overflow-y-auto p-4"
                      style={{ gridTemplateColumns: `repeat(${Math.min(toolGroups.length, 4)}, minmax(0, 1fr))` }}
                    >
                      {toolGroups.map((group) => (
                        <div key={group.category}>
                          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            {t(`toolCategories.${group.category}`)}
                          </p>
                          {group.tools.map((tool) => (
                            <ToolMenuLink
                              key={tool.id}
                              tool={tool}
                              name={t(`toolNames.${tool.id}`)}
                              onClick={closeDropdown}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <LocalizedLink
                      href="/tools"
                      onClick={closeDropdown}
                      className="flex items-center justify-between rounded-b-xl border-t border-neutral-100 bg-neutral-50 px-6 py-3 text-sm font-semibold text-primary-600 hover:bg-primary-50"
                    >
                      {t('nav.allTools')}
                      <span aria-hidden="true">→</span>
                    </LocalizedLink>
                  </div>
                </NavDropdown>
              </div>

              {/* 全部工具：醒目的入口按钮（1280px 以上显示） */}
              <LocalizedLink
                href="/tools"
                className="ml-1 hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2 font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h6v6H4zM14 6h6v6h-6zM4 16h6v4H4zM14 16h6v4h-6z" />
                </svg>
                {t('nav.allTools')}
              </LocalizedLink>

              <LocalizedLink
                href="/about"
                className="whitespace-nowrap px-3 py-2 text-gray-600 hover:text-primary transition-colors"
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
                  <div key={group.category} className="min-w-0">
                    <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-primary-700 break-words">
                      {t(`toolCategories.${group.category}`)}
                    </p>
                    {group.tools.map((tool) => (
                      <LocalizedLink
                        key={tool.id}
                        href={getToolPath(tool)}
                        className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-neutral-800 hover:bg-white"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <ToolIcon name={tool.icon} className="h-5 w-5 shrink-0 text-primary-600" />
                        <span className="min-w-0 text-sm font-medium break-words">{t(`toolNames.${tool.id}`)}</span>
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
