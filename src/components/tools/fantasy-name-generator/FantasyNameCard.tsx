'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';

interface FantasyNameCardProps {
  /** 奇幻原名（拉丁拼写） */
  baseName: string;
  /** 可选本地化称号或地名风貌说明 */
  epithet: string;
  /** 复制时输出的完整字符串 */
  copyValue: string;
  /** 类别与风格说明，如 "Elf · Feminine" */
  caption: string;
  isFavorite: boolean;
  copyLabel: string;
  copiedLabel: string;
  favoriteLabel: string;
  onToggleFavorite: () => void;
}

/** 单个奇幻名称卡片：支持双向文字隔离、一键复制与星标收藏 */
export function FantasyNameCard({
  baseName,
  epithet,
  copyValue,
  caption,
  isFavorite,
  copyLabel,
  copiedLabel,
  favoriteLabel,
  onToggleFavorite,
}: FantasyNameCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    const ok = await copyText(copyValue);
    setIsCopied(ok);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsCopied(false), 1800);
  };

  return (
    <li className="flex items-start gap-2 rounded-lg bg-white p-3.5 shadow-sm border border-neutral-100 min-w-0">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-lg font-semibold text-neutral-900 break-words leading-snug">
          <bdi dir="ltr">{baseName}</bdi>
        </p>
        {epithet && (
          <p dir="auto" className="text-sm font-medium text-primary-700 break-words">
            {epithet}
          </p>
        )}
        <p dir="auto" className="text-xs text-neutral-500 break-words">
          {caption}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={isCopied ? copiedLabel : copyLabel}
          title={isCopied ? copiedLabel : copyLabel}
          className={`rounded-full p-2 transition-colors hover:bg-neutral-100 ${
            isCopied ? 'text-green-600' : 'text-neutral-400 hover:text-neutral-700'
          }`}
        >
          {isCopied ? (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
        </button>

        <button
          type="button"
          aria-pressed={isFavorite}
          aria-label={favoriteLabel}
          title={favoriteLabel}
          onClick={onToggleFavorite}
          className={`rounded-full p-2 transition-colors hover:bg-neutral-100 ${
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
      </div>
    </li>
  );
}
