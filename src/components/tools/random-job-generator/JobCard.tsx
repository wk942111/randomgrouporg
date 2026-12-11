'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';
import { CATEGORY_BADGE_CLASSES, type ResultJob } from './jobs';

interface JobCardProps {
  job: ResultJob;
  categoryLabel: string;
  isLarge: boolean;
  isFavorite: boolean;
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
  className: 'h-4 w-4',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

const actionButton =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-neutral-100 disabled:opacity-35 disabled:hover:bg-transparent';

/** 单张职业卡片：点击职业主体一键复制，支持收藏、单个替换与锁定 */
export function JobCard({
  job,
  categoryLabel,
  isLarge,
  isFavorite,
  labels,
  onToggleFavorite,
  onReplace,
  onToggleLock,
}: JobCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number>();
  const isCopied = copiedId === job.id;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    if (!(await copyText(job.name))) return;
    setCopiedId(job.id);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <article
      className={`flex h-full flex-col justify-between gap-2.5 rounded-xl border bg-white p-3.5 shadow-sm transition-colors min-w-0 ${
        job.locked ? 'border-primary-300 ring-1 ring-primary-100' : 'border-neutral-200/80'
      } ${isLarge ? 'min-h-[220px] p-5 sm:p-6' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 min-w-0">
        <span
          dir="auto"
          className={`inline-block max-w-full rounded-full border px-2.5 py-0.5 text-xs font-medium break-words ${
            isCopied
              ? 'border-neutral-800 bg-neutral-800 text-white'
              : CATEGORY_BADGE_CLASSES[job.category]
          }`}
        >
          {isCopied ? labels.copied : categoryLabel}
        </span>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            title={labels.favorite}
            aria-label={`${labels.favorite}: ${job.name}`}
            aria-pressed={isFavorite}
            className={`${actionButton} ${
              isFavorite ? 'text-amber-500 bg-amber-50/80' : 'text-neutral-400 hover:text-amber-500'
            }`}
          >
            <svg {...iconProps} fill={isFavorite ? 'currentColor' : 'none'}>
              <path d="M12 3.5l2.7 5.47 6.04.88-4.37 4.26 1.03 6.02L12 17.28l-5.4 2.85 1.03-6.02-4.37-4.26 6.04-.88L12 3.5z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onReplace}
            disabled={job.locked}
            title={labels.replace}
            aria-label={`${labels.replace}: ${job.name}`}
            className={`${actionButton} text-neutral-500`}
          >
            <svg {...iconProps}>
              <path d="M20 11a8 8 0 00-14.3-4.2L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0014.3 4.2l1.7-1.7M20 20v-4.5h-4.5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onToggleLock}
            title={labels.lock}
            aria-label={`${labels.lock}: ${job.name}`}
            aria-pressed={job.locked}
            className={`${actionButton} ${
              job.locked ? 'bg-primary-50 text-primary-700' : 'text-neutral-400'
            }`}
          >
            <svg {...iconProps}>
              <path d="M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z" />
              <path d={job.locked ? 'M8 11V8a4 4 0 018 0v3' : 'M8 11V8a4 4 0 017.5-2'} />
            </svg>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        title={labels.copy}
        aria-label={`${job.name}. ${labels.copy}`}
        className="group block w-full rounded-lg p-1.5 -m-1.5 text-start transition-colors hover:bg-neutral-50 min-w-0 flex-1"
      >
        <p
          key={job.id}
          dir="auto"
          className={`font-bold text-neutral-900 group-hover:text-primary-700 transition-colors break-words ${
            isLarge ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
          }`}
        >
          {job.name}
        </p>
        <p
          dir="auto"
          className={`mt-1.5 text-neutral-600 leading-relaxed break-words ${
            isLarge ? 'text-base' : 'text-xs sm:text-sm'
          }`}
        >
          {job.description}
        </p>
      </button>
    </article>
  );
}
