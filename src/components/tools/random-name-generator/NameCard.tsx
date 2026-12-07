'use client';

import type { GeneratedName } from './types';

interface NameCardProps {
  name: GeneratedName;
  /** 名字下方的小字，如 “意大利语 · 女性名” */
  caption: string;
  /** 原文所属语言，帮助浏览器选择正确的汉字字形 */
  lang: string;
  isFavorite: boolean;
  favoriteLabel: string;
  onToggleFavorite: () => void;
}

/** 单个名字：原文、罗马字、说明和收藏星标 */
export function NameCard({
  name,
  caption,
  lang,
  isFavorite,
  favoriteLabel,
  onToggleFavorite,
}: NameCardProps) {
  return (
    <li className="flex items-center gap-2 rounded-lg bg-white p-3 shadow-sm min-w-0">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-neutral-900 break-words">
          <bdi lang={lang}>{name.text}</bdi>
        </p>
        {name.roman && (
          <p className="text-sm text-neutral-600 break-words">
            <bdi>{name.roman}</bdi>
          </p>
        )}
        {caption && <p className="text-xs text-neutral-500">{caption}</p>}
      </div>
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={favoriteLabel}
        title={favoriteLabel}
        onClick={onToggleFavorite}
        className={`shrink-0 rounded-full p-2 transition-colors hover:bg-neutral-100 ${
          isFavorite ? 'text-amber-500' : 'text-neutral-400 hover:text-amber-500'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill={isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" />
        </svg>
      </button>
    </li>
  );
}
