'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  checkTyping,
  splitGraphemes,
  toRuns,
  usesIme,
  usesWordsPerMinute,
  type TextRun,
  type TypingCheck,
} from './practiceText';

interface TypingPracticeProps {
  sentence: string;
}

interface TypingResult {
  seconds: number;
  accuracy: number;
  charsPerMinute: number;
  wordsPerMinute: number;
}

/** 通行的打字测速算法：每 5 个字符算一个词 */
const CHARS_PER_WORD = 5;

const RUN_STYLES: Record<TextRun['status'], string> = {
  correct: 'text-green-700',
  wrong:
    'rounded-sm bg-red-100 text-red-700 underline decoration-red-600 decoration-2 underline-offset-4',
  pending: 'text-primary-700 underline decoration-primary-500 decoration-2 underline-offset-4',
  current: 'text-primary-700 underline decoration-primary-500 decoration-2 underline-offset-4',
  todo: 'text-neutral-700',
};

/** 打字练习：对照原句输入，实时标出对错。换句时由父组件用 key 重新挂载 */
export function TypingPractice({ sentence }: TypingPracticeProps) {
  const t = useTranslations('tools.sentenceGenerator.ui');
  const locale = useLocale();
  const inputId = useId();
  const target = useMemo(() => splitGraphemes(sentence, locale), [sentence, locale]);

  const [value, setValue] = useState('');
  const [check, setCheck] = useState<TypingCheck>(() => checkTyping(target, '', locale, false));
  const [result, setResult] = useState<TypingResult | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isComposing = useRef(false);
  const startedAt = useRef<number | null>(null);
  // 准确率按“第一次就打对”算：每个字只在首次输完时记一次，之后改正也算错过
  const missed = useRef<Set<number>>(new Set());
  const checkedUpTo = useRef(0);

  // 进入练习或换句后可以直接开始打字
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const finish = ({ statuses }: TypingCheck) => {
    const elapsedMs = Math.max(1, performance.now() - (startedAt.current ?? performance.now()));
    statuses.forEach((status, index) => {
      if (status !== 'correct') missed.current.add(index);
    });
    const correct = statuses.filter((status) => status === 'correct').length;
    const charsPerMinute = (correct / elapsedMs) * 60000;
    setResult({
      seconds: elapsedMs / 1000,
      accuracy: Math.floor(((target.length - missed.current.size) / target.length) * 100),
      charsPerMinute: Math.round(charsPerMinute),
      wordsPerMinute: Math.round(charsPerMinute / CHARS_PER_WORD),
    });
  };

  const handleInput = (next: string) => {
    if (result) return;
    if (startedAt.current === null && next) startedAt.current = performance.now();
    setValue(next);
    // 中日韩输入法组合期间（拼音、假名、未拼完的韩文）保持上一次的判断，上屏后再判
    if (isComposing.current && usesIme(locale)) return;

    const nextCheck = checkTyping(target, next, locale, isComposing.current);
    setCheck(nextCheck);
    const end = Math.min(nextCheck.typedLength, target.length);
    while (checkedUpTo.current < end) {
      const status = nextCheck.statuses[checkedUpTo.current];
      if (status === 'pending') break;
      if (status === 'wrong') missed.current.add(checkedUpTo.current);
      checkedUpTo.current += 1;
    }
    if (nextCheck.isExact) finish(nextCheck);
  };

  const handleRetry = () => {
    startedAt.current = null;
    missed.current = new Set();
    checkedUpTo.current = 0;
    isComposing.current = false;
    setValue('');
    setCheck(checkTyping(target, '', locale, false));
    setResult(null);
    inputRef.current?.focus({ preventScroll: true });
  };

  const formatNumber = (amount: number, digits = 0) =>
    new Intl.NumberFormat(locale, {
      numberingSystem: 'latn',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(amount);

  // 已输入到句尾但仍有不一致的地方：提示修改，也可以直接看成绩
  const isLastPending =
    check.typedLength === target.length && check.statuses[target.length - 1] === 'pending';
  const hasMismatch =
    !result && !check.isExact && check.typedLength >= target.length && !isLastPending;

  const charSpeed =
    result && t('typing.charsPerMinute', { value: formatNumber(result.charsPerMinute) });
  const stats = result && [
    {
      label: t('typing.timeLabel'),
      value: t('typing.seconds', { value: formatNumber(result.seconds, 1) }),
    },
    { label: t('typing.accuracyLabel'), value: `${result.accuracy}%` },
    ...(usesWordsPerMinute(locale)
      ? [
          {
            label: t('typing.speedLabel'),
            value: t('typing.wordsPerMinute', { value: formatNumber(result.wordsPerMinute) }),
          },
          { label: t('typing.charSpeedLabel'), value: charSpeed },
        ]
      : [{ label: t('typing.speedLabel'), value: charSpeed }]),
  ];

  return (
    <div className="space-y-4">
      <p
        dir="auto"
        className="text-xl font-medium leading-relaxed break-words sm:text-2xl sm:leading-relaxed"
      >
        {toRuns(target, check.statuses, locale).map((run, index) => (
          <span key={index} className={RUN_STYLES[run.status]}>
            {run.text}
          </span>
        ))}
      </p>

      <div className="space-y-2">
        <label htmlFor={inputId} className="block text-sm font-medium text-neutral-700">
          {t('typing.inputLabel')}
        </label>
        {/* 文字方向跟随页面，阿拉伯语从右开始输入 */}
        <textarea
          ref={inputRef}
          id={inputId}
          value={value}
          rows={3}
          readOnly={result !== null}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={t('typing.placeholder')}
          onChange={(event) => handleInput(event.target.value.replace(/\n/g, ''))}
          onCompositionStart={() => {
            isComposing.current = true;
          }}
          onCompositionEnd={(event) => {
            isComposing.current = false;
            handleInput(event.currentTarget.value.replace(/\n/g, ''));
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
          }}
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
          className="input-field resize-none bg-white text-lg read-only:bg-neutral-50"
        />
      </div>

      <div role="status" className="min-h-[5.5rem]">
        {hasMismatch && (
          <div className="flex flex-wrap items-center gap-3">
            <p dir="auto" className="text-sm text-red-700">
              {t('typing.mismatch')}
            </p>
            <button
              type="button"
              onClick={() => finish(check)}
              className="btn btn-secondary text-sm py-2 px-4"
            >
              {t('typing.finishButton')}
            </button>
          </div>
        )}
        {stats && (
          <div className="space-y-3">
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-lg border border-primary-100 bg-white p-3"
                >
                  <dt className="text-xs text-neutral-500 break-words">{stat.label}</dt>
                  <dd dir="auto" className="mt-1 text-lg font-bold text-neutral-900 break-words">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p dir="auto" className="text-sm text-neutral-600">
              {t('typing.accuracyHint')}
            </p>
          </div>
        )}
      </div>

      {value !== '' && (
        <button type="button" onClick={handleRetry} className="btn btn-secondary text-sm py-2 px-4">
          {t('typing.retryButton')}
        </button>
      )}
    </div>
  );
}
