'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

const ICON_PATHS = {
  copy: [
    'M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z',
    'M5 15H4V4h11v1',
  ],
  check: ['M5 13l4 4L19 7'],
  star: ['M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z'],
  refresh: [
    'M20 11a8 8 0 0 0-14.3-4L4 9',
    'M4 4v5h5',
    'M4 13a8 8 0 0 0 14.3 4L20 15',
    'M20 20v-5h-5',
  ],
  lock: [
    'M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z',
    'M8 11V8a4 4 0 0 1 8 0v3',
  ],
  unlock: [
    'M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z',
    'M8 11V7a4 4 0 0 1 7.5-2',
  ],
  remove: ['M6 6l12 12M18 6L6 18'],
};

interface IconButtonProps {
  icon: keyof typeof ICON_PATHS;
  label: string;
  onClick: () => void;
  /** 传入时作为开关按钮，选中后高亮 */
  isPressed?: boolean;
  isFilled?: boolean;
  disabled?: boolean;
}

export function IconButton({
  icon,
  label,
  onClick,
  isPressed,
  isFilled = false,
  disabled,
}: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isPressed}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`w-9 h-9 inline-flex shrink-0 items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-30 ${
        isPressed
          ? 'bg-primary-100 text-primary-700'
          : 'text-neutral-500 enabled:hover:text-primary-700 enabled:hover:bg-primary-50'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill={isFilled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4"
        aria-hidden
      >
        {ICON_PATHS[icon].map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    </button>
  );
}

interface NameActionsProps {
  name: string;
  isCopied: boolean;
  isSaved: boolean;
  onCopy: () => void;
  onToggleSave: () => void;
  /** 显示在复制和收藏之前的额外按钮（锁定、换名） */
  children?: ReactNode;
}

/** 每个队名旁边的操作按钮：复制、收藏 */
export function NameActions({
  name,
  isCopied,
  isSaved,
  onCopy,
  onToggleSave,
  children,
}: NameActionsProps) {
  const t = useTranslations('tools.teamNameGenerator.ui');

  return (
    <span className="flex shrink-0">
      {children}
      <IconButton
        icon={isCopied ? 'check' : 'copy'}
        label={isCopied ? t('copied') : t('copyName', { name })}
        onClick={onCopy}
      />
      <IconButton
        icon="star"
        label={t('saveName', { name })}
        onClick={onToggleSave}
        isPressed={isSaved}
        isFilled={isSaved}
      />
    </span>
  );
}
