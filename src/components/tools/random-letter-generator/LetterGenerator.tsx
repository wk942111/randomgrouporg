'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt } from '@/utils/random';
import {
  MAX_LETTERS,
  MIN_LETTERS,
  applyCase,
  buildLetterPool,
  generateLetters,
  parseExcluded,
  type LetterCase,
  type LetterSet,
} from '@/utils/letterGenerator';

const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 600;
const ROLL_INTERVAL_MS = 60;

interface Draw {
  id: number;
  letters: string[];
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function LetterGenerator() {
  const t = useTranslations('tools.letterGenerator.ui');
  const excludeId = useId();
  const repeatsId = useId();

  const [count, setCount] = useState(1);
  const [letterCase, setLetterCase] = useState<LetterCase>('upper');
  const [letterSet, setLetterSet] = useState<LetterSet>('all');
  const [excludeText, setExcludeText] = useState('');
  const [allowRepeats, setAllowRepeats] = useState(true);

  const [letters, setLetters] = useState<string[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<Draw[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const drawIdRef = useRef(0);

  const pool = useMemo(
    () => buildLetterPool(letterSet, parseExcluded(excludeText)),
    [letterSet, excludeText]
  );

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // 卸载时清理动画计时器
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    },
    []
  );

  const finishDraw = (finalLetters: string[]) => {
    stopTimer();
    setIsRolling(false);
    setLetters(finalLetters);
    drawIdRef.current += 1;
    const draw = { id: drawIdRef.current, letters: finalLetters };
    setHistory((previous) => [draw, ...previous].slice(0, HISTORY_SIZE));
  };

  const handleGenerate = () => {
    if (isRolling) return;
    if (pool.length === 0) {
      setError(t('errorEmptyPool'));
      return;
    }
    if (!allowRepeats && count > pool.length) {
      setError(t('errorTooMany', { max: pool.length }));
      return;
    }
    setError(null);

    const finalLetters = generateLetters(pool, count, allowRepeats, letterCase);
    if (prefersReducedMotion()) {
      finishDraw(finalLetters);
      return;
    }

    // 短暂滚动随机字母，再停在最终结果上
    setIsRolling(true);
    const startedAt = Date.now();
    stopTimer();
    timerRef.current = window.setInterval(() => {
      if (Date.now() - startedAt >= ROLL_DURATION_MS) {
        finishDraw(finalLetters);
        return;
      }
      setLetters(
        Array.from({ length: count }, () => applyCase(pool[randomInt(pool.length)], letterCase))
      );
    }, ROLL_INTERVAL_MS);
  };

  const handleReset = () => {
    stopTimer();
    setIsRolling(false);
    setCount(1);
    setLetterCase('upper');
    setLetterSet('all');
    setExcludeText('');
    setAllowRepeats(true);
    setLetters([]);
    setError(null);
  };

  const getText = () => letters.join(' ');

  const isSingle = letters.length === 1;
  const tileSize =
    letters.length <= 12
      ? 'w-14 h-14 sm:w-16 sm:h-16 text-3xl sm:text-4xl'
      : 'w-10 h-10 sm:w-11 sm:h-11 text-xl sm:text-2xl';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={MIN_LETTERS}
            max={MAX_LETTERS}
            hint={t('countHint', { min: MIN_LETTERS, max: MAX_LETTERS })}
          />

          <OptionToggle
            label={t('caseLabel')}
            value={letterCase}
            onChange={setLetterCase}
            options={[
              { value: 'upper', label: t('caseUpper') },
              { value: 'lower', label: t('caseLower') },
              { value: 'mixed', label: t('caseMixed') },
            ]}
          />

          <OptionToggle
            label={t('setLabel')}
            value={letterSet}
            onChange={setLetterSet}
            options={[
              { value: 'all', label: t('setAll') },
              { value: 'vowels', label: t('setVowels') },
              { value: 'consonants', label: t('setConsonants') },
            ]}
          />

          <div className="space-y-2">
            <label htmlFor={excludeId} className="block text-sm font-medium text-neutral-700">
              {t('excludeLabel')}
            </label>
            <input
              id={excludeId}
              type="text"
              value={excludeText}
              onChange={(event) => setExcludeText(event.target.value)}
              placeholder={t('excludePlaceholder')}
              autoComplete="off"
              spellCheck={false}
              className="input-field font-mono uppercase placeholder:normal-case"
            />
            <p className="text-sm text-neutral-500">{t('excludeHint')}</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              id={repeatsId}
              type="checkbox"
              checked={allowRepeats}
              onChange={(event) => setAllowRepeats(event.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor={repeatsId} className="text-sm font-medium text-neutral-700">
              {t('repeatsLabel')}
            </label>
          </div>

          <p className="text-sm text-neutral-500">
            {t('poolInfo', { count: pool.length })}
            {pool.length > 0 && pool.length < 26 && (
              <span className="block font-mono text-xs text-neutral-400 break-words mt-1">
                {pool.join(' ')}
              </span>
            )}
          </p>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {letters.length > 0 ? t('againButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('resetButton')}
            </button>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {letters.length > 0 && !isRolling && (
              <ResultToolbar
                getText={getText}
                fileName="random_letters"
                labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
              />
            )}
          </div>

          <div
            className="min-h-[260px] bg-neutral-50 rounded-lg p-4 flex items-center justify-center"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {letters.length === 0 ? (
              <p className="text-center text-neutral-400">{t('empty')}</p>
            ) : isSingle ? (
              <span
                className={`font-bold leading-none text-primary-600 text-[9rem] sm:text-[11rem] select-all ${
                  isRolling ? 'opacity-60' : 'motion-safe:animate-fade-in'
                }`}
              >
                {letters[0]}
              </span>
            ) : (
              <ol className="flex flex-wrap justify-center gap-2 sm:gap-3">
                {letters.map((letter, index) => (
                  <li
                    key={index}
                    className={`${tileSize} flex items-center justify-center rounded-lg bg-white shadow-sm font-bold text-primary-700 ${
                      isRolling ? 'opacity-60' : 'motion-safe:animate-fade-in'
                    }`}
                  >
                    {letter}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>
            {history.length > 0 ? (
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-200">
                {history.map((draw, index) => (
                  <li key={draw.id} className="flex items-baseline gap-3 px-3 py-2 text-sm">
                    <span className="text-neutral-400 tabular-nums shrink-0">
                      {t('historyItem', { number: draw.id })}
                    </span>
                    <span
                      className={`font-mono break-all ${
                        index === 0 ? 'text-neutral-900 font-semibold' : 'text-neutral-600'
                      }`}
                    >
                      {draw.letters.join(' ')}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
