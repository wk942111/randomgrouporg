'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { locales, type Locale } from '@/i18n/locales';
import { copyText } from '@/utils/download';
import { capitalizeFirst } from '../would-you-rather-questions/questions';
import {
  CATEGORY_FILTERS,
  LEVELS,
  LEVEL_EMOJI,
  buildPool,
  drawQuestion,
  loadGame,
  refKey,
  saveGame,
  toSentenceArgs,
  topRatings,
  type CategoryFilter,
  type Level,
  type QuestionBank,
  type QuestionRef,
  type Rating,
} from './funnyQuestions';

type Choice = 'a' | 'b';
type Copied = 'question' | 'board';

const OPTION_LETTER: Record<Choice, string> = { a: 'A', b: 'B' };

export function FunnyWouldYouRather() {
  const t = useTranslations('tools.wouldYouRatherFunny.ui');
  const locale = useLocale();
  const bank = t.raw('questions') as QuestionBank;

  const [filter, setFilter] = useState<CategoryFilter>('all');
  // 服务端与首次水合时固定显示第一题，挂载后再随机
  const [current, setCurrent] = useState<QuestionRef>({ category: 'powers', index: 0 });
  const [seen, setSeen] = useState<string[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [isRestarted, setIsRestarted] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);

  const [copied, setCopied] = useState<Copied | null>(null);
  const copyTimerRef = useRef<number>();

  const pool = useMemo(() => buildPool(bank, filter), [bank, filter]);
  const poolKeys = useMemo(() => new Set(pool.map(refKey)), [pool]);
  const seenInPool = seen.filter((key) => poolKeys.has(key)).length;

  const question = bank[current.category][current.index];
  const currentKey = refKey(current);
  const currentLevel = ratings.find((item) => item.key === currentKey)?.level;
  const board = topRatings(ratings);

  useEffect(() => {
    const allRefs = buildPool(bank, 'all');
    const saved = loadGame(new Set(allRefs.map(refKey)));
    const result = drawQuestion(allRefs, saved.seen);
    setCurrent(result.ref);
    setSeen(result.seen);
    setRatings(saved.ratings);
    // 只在挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  // ---------- 出题 ----------

  const showQuestion = (from: QuestionRef[], seenKeys: string[], nextRatings: Rating[]) => {
    const result = drawQuestion(from, seenKeys, currentKey);
    setCurrent(result.ref);
    setSeen(result.seen);
    setIsRestarted(result.isRestarted);
    setChoice(null);
    setCopied(null);
    saveGame({ seen: result.seen, ratings: nextRatings });
  };

  const handleFilter = (next: CategoryFilter) => {
    if (next === filter) return;
    setFilter(next);
    showQuestion(buildPool(bank, next), seen, ratings);
  };

  const handleNewGame = () => {
    setRatings([]);
    showQuestion(pool, [], []);
  };

  // ---------- 评分 ----------

  /** 再点一次同一个表情取消评分；改评分视为最新一次 */
  const handleRate = (level: Level) => {
    const others = ratings.filter((item) => item.key !== currentKey);
    const next = level === currentLevel ? others : [...others, { key: currentKey, level }];
    setRatings(next);
    saveGame({ seen, ratings: next });
  };

  // ---------- 复制 ----------

  const copy = async (target: Copied, text: string) => {
    const ok = await copyText(text);
    setCopied(ok ? target : null);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(null), 2000);
  };

  const toSentence = (key: string): string => {
    const [category, index] = key.split(':') as [keyof QuestionBank, string];
    const args = toSentenceArgs(bank[category][Number(index)], locale);
    return capitalizeFirst(t('listItem', args), locale);
  };

  const handleCopyBoard = () =>
    copy(
      'board',
      [
        t('boardCopyTitle'),
        ...board.map(({ key, level }, i) => `${i + 1}. ${LEVEL_EMOJI[level]} ${toSentence(key)}`),
      ].join('\n')
    );

  // ---------- 渲染 ----------

  const renderOption = (option: Choice) => {
    const isChosen = choice === option;
    const isOther = choice !== null && !isChosen;
    return (
      <button
        type="button"
        aria-pressed={isChosen}
        onClick={() => setChoice(option)}
        className={`min-w-0 flex-1 min-h-[120px] md:min-h-[172px] rounded-2xl border-2 p-4 text-start flex flex-col gap-1 transition motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
          isChosen
            ? 'border-primary-600 bg-primary-50 shadow-md'
            : isOther
              ? 'border-neutral-200 bg-white opacity-60 hover:opacity-100'
              : 'border-neutral-200 bg-white hover:border-primary-300 hover:shadow-sm'
        }`}
      >
        <span className="flex min-h-[2rem] w-full items-center justify-between gap-2">
          <span
            aria-hidden="true"
            className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${
              isChosen ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'
            }`}
          >
            {OPTION_LETTER[option]}
          </span>
          {isChosen && (
            <span className="rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white">
              {t('yourChoice')}
            </span>
          )}
        </span>
        <span className="w-full min-w-0 flex-1 flex items-center text-lg sm:text-xl font-semibold leading-snug text-neutral-900">
          <span dir="auto" className="min-w-0 break-words hyphens-auto">
            {capitalizeFirst(question[option], locale)}
          </span>
        </span>
      </button>
    );
  };

  return (
    <div dir={locales[locale as Locale].dir} className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 当前题目 */}
        <div className="lg:w-2/3 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-lg font-medium text-neutral-900">{t('prompt')}</h2>
            <span className="text-sm text-neutral-500">
              {t('counter', { current: Math.max(1, seenInPool), total: pool.length })}
            </span>
          </div>

          <div aria-live="polite" className="flex flex-col md:flex-row items-stretch gap-2 md:gap-3">
            {renderOption('a')}
            <div className="flex items-center justify-center shrink-0">
              <span className="h-9 min-w-[2.5rem] px-2.5 rounded-full bg-neutral-900 text-white text-sm font-bold flex items-center justify-center whitespace-nowrap">
                {t('or')}
              </span>
            </div>
            {renderOption('b')}
          </div>

          <div role="group" aria-labelledby="wyr-funny-rate">
            <p id="wyr-funny-rate" className="mb-1.5 text-center text-sm font-medium text-neutral-700">
              {t('rateLabel')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {LEVELS.map((level) => {
                const isActive = level === currentLevel;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleRate(level)}
                    className={`min-w-0 min-h-[44px] rounded-xl border-2 px-1.5 py-1 flex flex-col sm:flex-row items-center justify-center gap-x-2 text-xs sm:text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    <span aria-hidden="true" className="text-xl leading-tight">
                      {LEVEL_EMOJI[level]}
                    </span>
                    <span className="min-w-0 max-w-full break-words text-center">
                      {t(`levels.${level}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => showQuestion(pool, seen, ratings)}
              className="btn btn-primary flex-1 sm:flex-none sm:min-w-[200px]"
            >
              {t('nextButton')}
            </button>
            <button
              type="button"
              onClick={() => copy('question', t('copyFormat', toSentenceArgs(question, locale)))}
              className="btn btn-secondary flex-1 sm:flex-none"
            >
              {copied === 'question' ? t('copied') : t('copyButton')}
            </button>
          </div>

          <p
            role="status"
            className={`min-h-[2.5rem] text-center text-sm ${
              isRestarted ? 'text-primary-700' : 'text-neutral-500'
            }`}
          >
            {isRestarted ? t('restarted') : t('hint')}
          </p>
        </div>

        {/* 分类与本局排行 */}
        <div className="lg:w-1/3 min-w-0 space-y-6">
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === filter}
                  onClick={() => handleFilter(value)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    value === filter
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {t(`categories.${value}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <section aria-labelledby="wyr-funny-board" className="rounded-2xl bg-primary-50 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 id="wyr-funny-board" className="font-semibold text-neutral-900">
                {t('boardTitle')}
              </h3>
              {ratings.length > 0 && (
                <span className="text-xs text-neutral-600">
                  {t('ratedCount', { count: ratings.length })}
                </span>
              )}
            </div>

            <div className="mt-3 min-h-[120px]">
              {board.length === 0 ? (
                <p className="text-sm text-neutral-600">{t('boardEmpty')}</p>
              ) : (
                <ol className="space-y-2">
                  {board.map(({ key, level }) => (
                    <li key={key} className="flex gap-2 rounded-lg bg-white px-3 py-2 text-sm text-neutral-800">
                      <span role="img" aria-label={t(`levels.${level}`)} className="shrink-0 text-lg leading-tight">
                        {LEVEL_EMOJI[level]}
                      </span>
                      <span className="min-w-0 break-words">{toSentence(key)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyBoard}
                disabled={board.length === 0}
                className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-50"
              >
                {copied === 'board' ? t('copied') : t('copyBoard')}
              </button>
              <button type="button" onClick={handleNewGame} className="btn btn-secondary text-sm py-2 px-4">
                {t('newGame')}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
