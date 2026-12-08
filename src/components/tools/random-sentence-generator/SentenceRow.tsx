'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';

interface SentenceRowProps {
  number: number;
  text: string;
  isLocked: boolean;
  canSwap: boolean;
  /** 浏览器没有对应语音时不显示朗读按钮 */
  canListen: boolean;
  isSpeaking: boolean;
  labels: Record<'listen' | 'stop' | 'copy' | 'copied' | 'swap' | 'lock' | 'unlock', string>;
  onListen: () => void;
  onSwap: () => void;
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
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-neutral-100 disabled:opacity-30 disabled:hover:bg-transparent';

/** 朗读图标；朗读中显示停止 */
export function ListenIcon({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <svg {...iconProps}>
      <path
        d={
          isSpeaking
            ? 'M7 7h10v10H7z'
            : 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 010 6M18 6.5a8 8 0 010 11'
        }
      />
    </svg>
  );
}

/** 多句结果中的一行：朗读、复制、替换、锁定 */
export function SentenceRow({
  number,
  text,
  isLocked,
  canSwap,
  canListen,
  isSpeaking,
  labels,
  onListen,
  onSwap,
  onToggleLock,
}: SentenceRowProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const timer = useRef<number>();
  const isCopied = copiedText === text;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    if (!(await copyText(text))) return;
    setCopiedText(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedText(null), 1500);
  };

  const listenLabel = isSpeaking ? labels.stop : labels.listen;
  const lockLabel = isLocked ? labels.unlock : labels.lock;

  return (
    <li
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border bg-white p-3 sm:flex-nowrap ${
        isLocked ? 'border-primary-400' : 'border-primary-100'
      }`}
    >
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-full bg-primary-100 text-sm font-bold text-primary-700"
      >
        {number}
      </span>
      <p
        dir="auto"
        className="min-w-0 flex-1 basis-[calc(100%-2.75rem)] text-base font-medium text-neutral-900 break-words sm:basis-0 sm:text-lg"
      >
        {text}
      </p>
      <div className="ms-auto flex shrink-0 items-center">
        {canListen && (
          <button
            type="button"
            onClick={onListen}
            title={listenLabel}
            aria-label={`${listenLabel}: ${number}`}
            className={`${iconButton} ${isSpeaking ? 'bg-primary-50 text-primary-700' : 'text-neutral-500'}`}
          >
            <ListenIcon isSpeaking={isSpeaking} />
          </button>
        )}
        <button
          type="button"
          onClick={handleCopy}
          title={isCopied ? labels.copied : labels.copy}
          aria-label={isCopied ? labels.copied : `${labels.copy}: ${number}`}
          className={`${iconButton} ${isCopied ? 'text-green-700' : 'text-neutral-500'}`}
        >
          <svg {...iconProps}>
            {isCopied ? (
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            ) : (
              <path d="M9 9h10a1 1 0 011 1v10a1 1 0 01-1 1H9a1 1 0 01-1-1V10a1 1 0 011-1zM4 15V4a1 1 0 011-1h11" />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={onSwap}
          disabled={isLocked || !canSwap}
          title={labels.swap}
          aria-label={`${labels.swap}: ${number}`}
          className={`${iconButton} text-neutral-500`}
        >
          <svg {...iconProps}>
            <path d="M20 11a8 8 0 00-14.3-4.2L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0014.3 4.2l1.7-1.7M20 20v-4.5h-4.5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onToggleLock}
          title={lockLabel}
          aria-label={`${lockLabel}: ${number}`}
          className={`${iconButton} ${isLocked ? 'bg-primary-50 text-primary-700' : 'text-neutral-400'}`}
        >
          <svg {...iconProps}>
            <path d="M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z" />
            <path d={isLocked ? 'M8 11V8a4 4 0 018 0v3' : 'M8 11V8a4 4 0 017.5-2'} />
          </svg>
        </button>
      </div>
    </li>
  );
}
