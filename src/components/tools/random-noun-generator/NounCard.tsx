'use client';

import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/utils/download';
import {
  BLANK,
  isQuizzable,
  mainText,
  type GrammarMode,
  type NounForm,
  type ResultNoun,
} from './nouns';

interface NounCardProps {
  noun: ResultNoun;
  form: NounForm;
  mode: GrammarMode;
  /** 只有一个词时放大显示 */
  isLarge: boolean;
  typeLabel: string;
  /** 另一种形式，如 "Plural: children"；没有则不显示 */
  otherForm: string | null;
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

/** 单个名词：点击词语复制，右侧按钮替换或锁定；练习模式下先藏起冠词、性别、量词和复数 */
export function NounCard({
  noun,
  form,
  mode,
  isLarge,
  typeLabel,
  otherForm,
  labels,
  onReplace,
  onToggleLock,
  onToggleAnswer,
}: NounCardProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const timer = useRef<number>();
  const isCopied = copiedText === noun.text;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const canQuiz = mode === 'quiz' && isQuizzable(noun);
  const isHidden = canQuiz && !noun.revealed;
  const showsGrammar = mode !== 'plain' && !isHidden;
  const copyValue = mainText(noun, form, isHidden ? 'plain' : mode === 'quiz' ? 'show' : mode);

  const handleCopy = async () => {
    if (!(await copyText(copyValue))) return;
    setCopiedText(noun.text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedText(null), 1500);
  };

  // 冠词或量词用主色标出；隐藏时留一个空位，提示要猜的位置
  const renderAffix = (affix: string, side: 'before' | 'after') => {
    if (form === 'plural' || !affix || mode === 'plain') return null;
    if (!isHidden) return <span className="text-primary-700">{affix}</span>;
    return (
      <span className="text-neutral-400">{side === 'before' ? `${BLANK} ` : ` ${BLANK}`}</span>
    );
  };

  return (
    <div
      className={`flex items-center gap-1 rounded-lg border bg-white p-2 shadow-sm ${
        noun.locked ? 'border-primary-300' : 'border-transparent'
      } ${isLarge ? 'min-h-[268px]' : 'h-full'}`}
    >
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={handleCopy}
          title={labels.copy}
          aria-label={`${copyValue}. ${labels.copy}`}
          className="block w-full rounded-md px-2 py-1 text-start hover:bg-neutral-50"
        >
          <span
            key={noun.text}
            dir="auto"
            className={`block motion-safe:animate-fade-in break-words font-semibold text-neutral-900 ${isLarge ? 'text-3xl sm:text-4xl' : 'text-lg'}`}
          >
            {renderAffix(noun.before, 'before')}
            {form === 'plural' ? (noun.plural ?? noun.text) : noun.text}
            {renderAffix(noun.after, 'after')}
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2 pb-1 text-xs">
          <span
            className={`rounded px-1.5 py-0.5 ${
              isCopied ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-600'
            }`}
          >
            {isCopied ? labels.copied : typeLabel}
          </span>
          {showsGrammar && noun.tag && (
            <span className="rounded bg-primary-50 px-1.5 py-0.5 text-primary-700">{noun.tag}</span>
          )}
          {showsGrammar && otherForm && (
            <span dir="auto" className="min-w-0 break-words text-neutral-600">
              {otherForm}
            </span>
          )}
          {canQuiz && (
            <button
              type="button"
              onClick={onToggleAnswer}
              aria-label={`${labels.answer}: ${copyValue}`}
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
        disabled={noun.locked}
        title={labels.replace}
        aria-label={`${labels.replace}: ${copyValue}`}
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
        aria-label={`${labels.lock}: ${copyValue}`}
        className={`${iconButton} ${noun.locked ? 'bg-primary-50 text-primary-700' : 'text-neutral-400'}`}
      >
        <svg {...iconProps}>
          <path d="M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z" />
          <path d={noun.locked ? 'M8 11V8a4 4 0 018 0v3' : 'M8 11V8a4 4 0 017.5-2'} />
        </svg>
      </button>
    </div>
  );
}
