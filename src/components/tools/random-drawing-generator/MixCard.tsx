'use client';

import { useTranslations } from 'next-intl';
import type { Part } from './ideas';

interface MixCardProps {
  rows: { part: Part; text: string }[];
  locks: Part[];
  onToggleLock: (part: Part) => void;
  onReroll: (part: Part) => void;
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'w-4 h-4',
  'aria-hidden': true,
} as const;

const buttonClass =
  'w-9 h-9 inline-flex items-center justify-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500';

/** 混搭结果：每个部分以“标签 + 内容”单独成行（不拼成句子，避免各语言的语法问题），可锁定或单独更换 */
export function MixCard({ rows, locks, onToggleLock, onReroll }: MixCardProps) {
  const t = useTranslations('tools.drawingGenerator.ui');

  return (
    <dl className="w-full divide-y divide-primary-100">
      {rows.map(({ part, text }) => {
        const isLocked = locks.includes(part);
        const label = t(`parts.${part}`);
        const lockLabel = t('lockPart', { part: label });
        const rerollLabel = t('rerollPart', { part: label });
        return (
          <div key={part} className="py-2 first:pt-0 last:pb-0">
            <dt className="text-xs font-medium text-neutral-500">{label}</dt>
            <dd className="flex items-center justify-between gap-2">
              <span
                dir="auto"
                className="min-w-0 flex-1 text-lg sm:text-xl font-bold text-neutral-900 break-words"
              >
                {text}
              </span>
              <span className="flex shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleLock(part)}
                  aria-pressed={isLocked}
                  aria-label={lockLabel}
                  title={lockLabel}
                  className={`${buttonClass} ${
                    isLocked
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-500 hover:text-neutral-700 hover:bg-white'
                  }`}
                >
                  <svg {...iconProps}>
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d={isLocked ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V7a4 4 0 0 1 7.5-2'} />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => onReroll(part)}
                  disabled={isLocked}
                  aria-label={rerollLabel}
                  title={rerollLabel}
                  className={`${buttonClass} text-neutral-500 enabled:hover:text-primary-700 enabled:hover:bg-white disabled:opacity-30`}
                >
                  <svg {...iconProps}>
                    <path d="M20 11a8 8 0 0 0-14.3-4L4 9" />
                    <path d="M4 4v5h5" />
                    <path d="M4 13a8 8 0 0 0 14.3 4L20 15" />
                    <path d="M20 20v-5h-5" />
                  </svg>
                </button>
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
