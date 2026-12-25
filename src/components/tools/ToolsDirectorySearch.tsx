'use client';

import { useEffect, useId, useState } from 'react';

interface ToolsDirectorySearchProps {
  totalCount: number;
  searchLabel: string;
  placeholder: string;
  clearLabel: string;
  noResultsLabel: string;
}

/** 轻量客户端即时搜索框：纯前端过滤服务端渲染的 #tools-directory 列表，零 RSC 数据冗余 */
export function ToolsDirectorySearch({
  totalCount,
  searchLabel,
  placeholder,
  clearLabel,
  noResultsLabel,
}: ToolsDirectorySearchProps) {
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [matchCount, setMatchCount] = useState(totalCount);

  useEffect(() => {
    const root = document.getElementById('tools-directory');
    if (!root) return;

    const normalized = query.trim().toLowerCase();
    const sections = root.querySelectorAll<HTMLElement>('[data-tool-section]');
    let totalVisible = 0;

    sections.forEach((section) => {
      const items = section.querySelectorAll<HTMLElement>('[data-tool-item]');
      let sectionVisible = 0;

      items.forEach((item) => {
        const name = item.dataset.toolName || '';
        const visible = !normalized || name.includes(normalized);
        item.hidden = !visible;
        if (visible) sectionVisible += 1;
      });

      const badge = section.querySelector<HTMLElement>('[data-section-count]');
      if (badge) {
        badge.textContent = String(sectionVisible);
      }

      section.hidden = Boolean(normalized) && sectionVisible === 0;
      totalVisible += sectionVisible;
    });

    setMatchCount(totalVisible);
  }, [query]);

  const trimmed = query.trim();

  return (
    <div className="mx-auto mt-6 max-w-xl min-w-0">
      <label htmlFor={inputId} className="sr-only">
        {searchLabel}
      </label>
      <div className="relative flex items-center">
        <svg
          className="pointer-events-none absolute start-3.5 h-5 w-5 text-neutral-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 105.65 5.65a7.5 7.5 0 0011 11z"
          />
        </svg>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          dir="auto"
          className="w-full min-w-0 rounded-xl border border-neutral-300 bg-white py-2.5 ps-11 pe-20 text-start text-sm sm:text-base text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        />
        {trimmed && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute end-2 rounded-lg px-2.5 py-1 text-xs sm:text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 transition-colors"
          >
            {clearLabel}
          </button>
        )}
      </div>

      {trimmed && (
        <div aria-live="polite" className="mt-3 text-center">
          {matchCount === 0 ? (
            <p dir="auto" className="text-sm font-medium text-neutral-600 break-words">
              {noResultsLabel}
            </p>
          ) : (
            <p dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
              {matchCount} / {totalCount}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
