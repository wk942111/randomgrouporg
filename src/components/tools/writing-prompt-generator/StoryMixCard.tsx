'use client';

import { useTranslations } from 'next-intl';
import type { MixPart } from './prompts';

interface StoryMixRow {
  part: MixPart;
  text: string;
}

interface StoryMixCardProps {
  rows: StoryMixRow[];
  locks: MixPart[];
  onToggleLock: (part: MixPart) => void;
  onReroll: (part: MixPart) => void;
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

const iconButtonClass =
  'w-9 h-9 inline-flex items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500';

/** 故事要素混搭卡片：每项要素独立成行，支持单独锁定与单独重摇 */
export function StoryMixCard({ rows, locks, onToggleLock, onReroll }: StoryMixCardProps) {
  const t = useTranslations('tools.writingPromptGenerator.ui');

  return (
    <dl className="w-full divide-y divide-primary-200/70">
      {rows.map(({ part, text }) => {
        const isLocked = locks.includes(part);
        const label = t(`parts.${part}`);
        const lockLabel = isLocked
          ? t('unlockPart', { part: label })
          : t('lockPart', { part: label });
        const rerollLabel = t('rerollPart', { part: label });

        return (
          <div key={part} className="py-3 first:pt-0 last:pb-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-primary-700">
              {label}
            </dt>
            <dd className="mt-1 flex items-start justify-between gap-3">
              <span
                dir="auto"
                className="min-w-0 flex-1 text-lg sm:text-xl font-bold text-neutral-900 break-words leading-snug"
              >
                {text}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToggleLock(part)}
                  aria-pressed={isLocked}
                  aria-label={lockLabel}
                  title={lockLabel}
                  className={`${iconButtonClass} ${
                    isLocked
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-500 hover:text-neutral-800 hover:bg-white'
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
                  className={`${iconButtonClass} text-neutral-500 enabled:hover:text-primary-700 enabled:hover:bg-white disabled:opacity-30`}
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
