'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';
import {
  formatVerbForms,
  hasVerbForms,
  type ResultVerb,
  type VerbFormsMode,
} from './verbs';

interface VerbCardProps {
  verb: ResultVerb;
  mode: VerbFormsMode;
  hasFormsFeature: boolean;
  /** 只有一个词时放大显示 */
  isLarge: boolean;
  categoryLabel: string;
  regularityLabel: string | null;
  labels: {
    copy: string;
    copied: string;
    replace: string;
    lock: string;
    answer: string;
  };
  onReplace: () => void;
  onToggleLock: () => void;
  onToggleAnswer: () => void;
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

/** 单个动词卡片：点击动词复制，右侧按钮替换或锁定；英文等语言可展示或隐藏过去式/过去分词 */
export function VerbCard({
  verb,
  mode,
  hasFormsFeature,
  isLarge,
  categoryLabel,
  regularityLabel,
  labels,
  onReplace,
  onToggleLock,
  onToggleAnswer,
}: VerbCardProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const timer = useRef<number>();
  const isCopied = copiedText === verb.text;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const canQuiz = hasFormsFeature && mode === 'quiz' && hasVerbForms(verb);
  const isHidden = canQuiz && !verb.revealed;
  const showsForms = hasFormsFeature && mode !== 'plain' && !isHidden;
  const formsText = formatVerbForms(verb);

  const handleCopy = async () => {
    if (!(await copyText(verb.text))) return;
    setCopiedText(verb.text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedText(null), 1500);
  };

  return (
    <div
      className={`flex items-center gap-1 rounded-lg border bg-white p-2 shadow-sm ${
        verb.locked ? 'border-primary-300' : 'border-transparent'
      } ${isLarge ? 'min-h-[268px]' : 'h-full'}`}
    >
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={handleCopy}
          title={labels.copy}
          aria-label={`${verb.text}. ${labels.copy}`}
          className="block w-full rounded-md px-2 py-1 text-start hover:bg-neutral-50"
        >
          <span
            key={verb.text}
            dir="auto"
            className={`block motion-safe:animate-fade-in break-words font-semibold text-neutral-900 ${
              isLarge ? 'text-3xl sm:text-4xl' : 'text-lg'
            }`}
          >
            {verb.text}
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

          {showsForms && regularityLabel && (
            <span
              className={`rounded px-1.5 py-0.5 ${
                verb.regularity === 'i'
                  ? 'bg-primary-50 text-primary-700'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {regularityLabel}
            </span>
          )}

          {showsForms && formsText && (
            <span dir="auto" className="min-w-0 break-words text-neutral-600">
              {formsText}
            </span>
          )}

          {canQuiz && (
            <button
              type="button"
              onClick={onToggleAnswer}
              aria-label={`${labels.answer}: ${verb.text}`}
              className="rounded border border-primary-200 px-2 py-0.5 text-primary-700 hover:bg-primary-50"
            >
              {labels.answer}
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onReplace}
        disabled={verb.locked}
        title={labels.replace}
        aria-label={`${labels.replace}: ${verb.text}`}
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
        aria-label={`${labels.lock}: ${verb.text}`}
        className={`${iconButton} ${
          verb.locked ? 'bg-primary-50 text-primary-700' : 'text-neutral-400'
        }`}
      >
        <svg {...iconProps}>
          <path d="M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z" />
          <path d={verb.locked ? 'M8 11V8a4 4 0 018 0v3' : 'M8 11V8a4 4 0 017.5-2'} />
        </svg>
      </button>
    </div>
  );
}
