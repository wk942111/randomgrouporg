'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';
import type { ResultWord } from './words';

interface WordCardProps {
  word: ResultWord;
  /** 只有一个词时放大显示 */
  isLarge: boolean;
  typeLabel: string;
  labels: { copy: string; copied: string; replace: string; lock: string };
  onReplace: () => void;
  onToggleLock: () => void;
}

const TYPE_STYLES = {
  nouns: 'bg-primary-50 text-primary-700',
  verbs: 'bg-green-50 text-green-700',
  adjectives: 'bg-amber-50 text-amber-800',
} as const;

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

/** 单个词：点击词语复制，右侧按钮替换或锁定 */
export function WordCard({ word, isLarge, typeLabel, labels, onReplace, onToggleLock }: WordCardProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const timer = useRef<number>();
  const isCopied = copiedText === word.text;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    if (!(await copyText(word.text))) return;
    setCopiedText(word.text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedText(null), 1500);
  };

  const iconButton =
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-neutral-100 disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <div
      className={`flex items-center gap-1 rounded-lg border bg-white p-2 shadow-sm ${
        word.locked ? 'border-primary-300' : 'border-transparent'
      } ${isLarge ? 'min-h-[268px]' : ''}`}
    >
      <button
        type="button"
        onClick={handleCopy}
        title={labels.copy}
        aria-label={`${word.text} (${typeLabel}). ${labels.copy}`}
        className="min-w-0 flex-1 rounded-md px-2 py-1 text-start hover:bg-neutral-50"
      >
        <span
          key={word.text}
          dir="auto"
          className={`block motion-safe:animate-fade-in break-words font-semibold text-neutral-900 ${isLarge ? 'text-3xl sm:text-4xl' : 'text-lg'}`}
        >
          {word.text}
        </span>
        <span
          className={`mt-1 inline-block rounded px-1.5 py-0.5 text-xs ${
            isCopied ? 'bg-neutral-800 text-white' : TYPE_STYLES[word.type]
          }`}
        >
          {isCopied ? labels.copied : typeLabel}
        </span>
      </button>
      <button
        type="button"
        onClick={onReplace}
        disabled={word.locked}
        title={labels.replace}
        aria-label={`${labels.replace}: ${word.text}`}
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
        aria-label={`${labels.lock}: ${word.text}`}
        className={`${iconButton} ${word.locked ? 'bg-primary-50 text-primary-700' : 'text-neutral-400'}`}
      >
        <svg {...iconProps}>
          <path d="M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z" />
          <path d={word.locked ? 'M8 11V8a4 4 0 018 0v3' : 'M8 11V8a4 4 0 017.5-2'} />
        </svg>
      </button>
    </div>
  );
}
