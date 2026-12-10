'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';
import type { ResultAdjective } from './adjectives';

interface AdjectiveCardProps {
  adjective: ResultAdjective;
  /** 只有一个词时放大显示 */
  isLarge: boolean;
  isFavorite: boolean;
  categoryLabel: string;
  labels: {
    copy: string;
    copied: string;
    favorite: string;
    replace: string;
    lock: string;
  };
  onToggleFavorite: () => void;
  onReplace: () => void;
  onToggleLock: () => void;
}

const iconProps = {
  className: 'h-5 w-5',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

const iconButton =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-md hover:bg-neutral-100 disabled:opacity-30 disabled:hover:bg-transparent';

/** 单个形容词卡片：点击词语复制，右侧提供收藏、替换和锁定操作 */
export function AdjectiveCard({
  adjective,
  isLarge,
  isFavorite,
  categoryLabel,
  labels,
  onToggleFavorite,
  onReplace,
  onToggleLock,
}: AdjectiveCardProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const timer = useRef<number>();
  const isCopied = copiedText === adjective.text;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    if (!(await copyText(adjective.text))) return;
    setCopiedText(adjective.text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedText(null), 1500);
  };

  return (
    <div
      className={`flex items-center gap-1 rounded-lg border bg-white p-2 shadow-sm ${
        adjective.locked ? 'border-primary-300' : 'border-transparent'
      } ${isLarge ? 'min-h-[268px]' : 'h-full'}`}
    >
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={handleCopy}
          title={labels.copy}
          aria-label={`${adjective.text}. ${labels.copy}`}
          className="block w-full rounded-md px-2 py-1 text-start hover:bg-neutral-50"
        >
          <span
            key={adjective.text}
            dir="auto"
            className={`block motion-safe:animate-fade-in break-words font-semibold text-neutral-900 ${
              isLarge ? 'text-3xl sm:text-4xl' : 'text-lg'
            }`}
          >
            {adjective.text}
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2 pb-1 text-xs">
          <span
            className={`rounded px-1.5 py-0.5 ${
              isCopied ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-600'
            }`}
          >
            {isCopied ? labels.copied : categoryLabel}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleFavorite}
        title={labels.favorite}
        aria-label={`${labels.favorite}: ${adjective.text}`}
        aria-pressed={isFavorite}
        className={`${iconButton} ${
          isFavorite ? 'bg-amber-50 text-amber-500' : 'text-neutral-400 hover:text-amber-500'
        }`}
      >
        <svg {...iconProps} fill={isFavorite ? 'currentColor' : 'none'}>
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.2 5.9-.9L12 3.5z" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onReplace}
        disabled={adjective.locked}
        title={labels.replace}
        aria-label={`${labels.replace}: ${adjective.text}`}
        className={`${iconButton} text-neutral-500`}
      >
        <svg {...iconProps}>
          <path d="M20 11a8 8 0 00-14.3-4.2L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0014.3 4.2l1.7-1.7M20 20v-4.5h-4.5" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onToggleLock}
        title={labels.lock}
        aria-label={`${labels.lock}: ${adjective.text}`}
        className={`${iconButton} ${
          adjective.locked ? 'bg-primary-50 text-primary-700' : 'text-neutral-400'
        }`}
      >
        <svg {...iconProps}>
          <path d="M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z" />
          <path d={adjective.locked ? 'M8 11V8a4 4 0 018 0v3' : 'M8 11V8a4 4 0 017.5-2'} />
        </svg>
      </button>
    </div>
  );
}
