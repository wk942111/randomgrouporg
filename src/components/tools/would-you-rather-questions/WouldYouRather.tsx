'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { randomInt, shuffle } from '@/utils/random';
import { copyText } from '@/utils/download';
import {
  CATEGORIES,
  buildPool,
  capitalizeFirst,
  isSameRef,
  type CategoryFilter,
  type QuestionBank,
  type QuestionRef,
} from './questions';

type Choice = 'a' | 'b';

const FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];

/** 洗牌；若新牌堆第一题与上一题相同，则把它换到别的位置，避免连续重复 */
function shuffleDeck(pool: QuestionRef[], previous?: QuestionRef): QuestionRef[] {
  const deck = shuffle(pool);
  if (deck.length > 1 && isSameRef(deck[0], previous)) {
    const swapIndex = 1 + randomInt(deck.length - 1);
    [deck[0], deck[swapIndex]] = [deck[swapIndex], deck[0]];
  }
  return deck;
}

export function WouldYouRather() {
  const t = useTranslations('tools.wouldYouRather.ui');
  const locale = useLocale();
  const bank = t.raw('questions') as QuestionBank;

  const [filter, setFilter] = useState<CategoryFilter>('all');
  // 服务端与首次水合时使用未洗牌的顺序（第一题作为占位），挂载后再随机
  const [deck, setDeck] = useState<QuestionRef[]>(() => buildPool(bank, 'all'));
  const [position, setPosition] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [reshuffled, setReshuffled] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const copyTimerRef = useRef<number>();

  const counts = useMemo(() => {
    const result: Record<CategoryFilter, number> = { all: 0, kids: 0, funny: 0, deep: 0, icebreaker: 0 };
    CATEGORIES.forEach((category) => {
      result[category] = bank[category]?.length ?? 0;
      result.all += result[category];
    });
    return result;
  }, [bank]);

  useEffect(() => {
    setDeck(shuffleDeck(buildPool(bank, 'all')));
    setPosition(0);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const current = deck[position];
  const question = current ? bank[current.category]?.[current.index] : undefined;

  const handleFilter = (next: CategoryFilter) => {
    if (next === filter) return;
    setFilter(next);
    setDeck(shuffleDeck(buildPool(bank, next)));
    setPosition(0);
    setChoice(null);
    setReshuffled(false);
  };

  const handleNext = () => {
    setChoice(null);
    if (position + 1 < deck.length) {
      setPosition(position + 1);
      setReshuffled(false);
      return;
    }
    // 题库用完：重新洗牌并提示
    setDeck(shuffleDeck(buildPool(bank, filter), current));
    setPosition(0);
    setReshuffled(true);
  };

  const handleCopy = async () => {
    if (!question) return;
    const ok = await copyText(t('copyFormat', { a: question.a, b: question.b }));
    setIsCopied(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  const filterLabel = (value: CategoryFilter) => t(`categories.${value}`);

  const renderOption = (option: Choice, text: string) => {
    const isChosen = choice === option;
    const isOther = choice !== null && !isChosen;
    return (
      <button
        type="button"
        aria-pressed={isChosen}
        onClick={() => setChoice(option)}
        className={`relative w-full min-w-0 min-h-[150px] sm:min-h-[190px] rounded-2xl border-2 p-5 sm:p-6 text-left flex flex-col gap-3 transition motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
          isChosen
            ? 'border-primary-600 bg-primary-50 shadow-md'
            : isOther
              ? 'border-neutral-200 bg-white opacity-60 hover:opacity-100'
              : 'border-neutral-200 bg-white hover:border-primary-300 hover:shadow-sm'
        }`}
      >
        <span className="flex items-center justify-between gap-2">
          <span
            className={`w-9 h-9 rounded-full flex items-center justify-center text-base font-bold ${
              isChosen ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'
            }`}
            aria-hidden="true"
          >
            {option === 'a' ? t('optionA') : t('optionB')}
          </span>
          {isChosen && (
            <span className="rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white">
              {t('yourChoice')}
            </span>
          )}
        </span>
        <span className="flex-1 flex items-center text-xl sm:text-2xl font-semibold text-neutral-900 break-words hyphens-auto">
          {capitalizeFirst(text, locale)}
        </span>
      </button>
    );
  };

  return (
    <div className="card p-6 bg-white">
      <div className="space-y-6">
        {/* 分类筛选 */}
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((value) => {
              const isActive = value === filter;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleFilter(value)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    isActive
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {filterLabel(value)} <span className="text-xs opacity-70">({counts[value]})</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 当前题目 */}
        <div className="space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('prompt')}</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {current && filter === 'all' && (
                <span className="rounded-full bg-primary-50 px-3 py-1 font-medium text-primary-700">
                  {filterLabel(current.category)}
                </span>
              )}
              {deck.length > 0 && (
                <span className="text-neutral-500">
                  {t('counter', { current: position + 1, total: deck.length })}
                </span>
              )}
            </div>
          </div>

          {question ? (
            <div className="flex flex-col md:flex-row items-stretch gap-3 md:gap-4">
              <div className="md:flex-1 min-w-0 flex">{renderOption('a', question.a)}</div>
              <div className="flex items-center justify-center shrink-0" aria-hidden="true">
                <span className="h-12 min-w-[3rem] px-3 rounded-full bg-neutral-900 text-white text-sm font-bold flex items-center justify-center whitespace-nowrap">
                  {t('or')}
                </span>
              </div>
              <div className="md:flex-1 min-w-0 flex">{renderOption('b', question.b)}</div>
            </div>
          ) : (
            <p className="min-h-[150px] flex items-center justify-center text-neutral-400">{t('empty')}</p>
          )}

          <p className="text-sm text-neutral-500 text-center">
            {choice ? t('chosenHint') : t('pickHint')}
          </p>

          {reshuffled && (
            <p className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
              {t('reshuffled')}
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleNext}
            disabled={!question}
            className="btn btn-primary flex-1 sm:flex-none sm:min-w-[200px] disabled:opacity-70"
          >
            {t('nextButton')}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!question}
            className="btn btn-secondary flex-1 sm:flex-none disabled:opacity-70"
          >
            {isCopied ? t('copied') : t('copyButton')}
          </button>
        </div>
      </div>
    </div>
  );
}
