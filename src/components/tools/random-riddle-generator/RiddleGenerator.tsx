'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  CATEGORIES,
  DIFFICULTIES,
  buildPool,
  drawReplacement,
  drawRiddles,
  formatRiddlesCsv,
  formatRiddlesText,
  readFavoriteKeys,
  resolveRiddleKey,
  writeFavoriteKeys,
  type Category,
  type CategoryFilter,
  type Difficulty,
  type DifficultyFilter,
  type RiddleBank,
  type RiddleItem,
} from './riddles';

type CountOption = '1' | '5' | '10';
type ExportMode = 'questions' | 'withAnswers';

interface Score {
  solved: number;
  skipped: number;
  streak: number;
  bestStreak: number;
}

const COUNT_OPTIONS: CountOption[] = ['1', '5', '10'];
const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];
const DIFFICULTY_FILTERS: DifficultyFilter[] = ['all', ...DIFFICULTIES];
const EMPTY_SCORE: Score = { solved: 0, skipped: 0, streak: 0, bestStreak: 0 };
const FAVORITES_STORAGE_KEY = 'riddleGenerator.favorites';

function difficultyBadgeClass(difficulty: Difficulty): string {
  if (difficulty === 'easy') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (difficulty === 'hard') return 'bg-amber-50 text-amber-800 border border-amber-200';
  return 'bg-neutral-100 text-neutral-700 border border-neutral-200';
}

function riddleTextSizeClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 95;
  if (isFullscreen) return isLong ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl';
  return isLong ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl';
}

export function RiddleGenerator() {
  const t = useTranslations('tools.riddleGenerator.ui');
  const bank = t.raw('riddles') as RiddleBank;

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [count, setCount] = useState<CountOption>('1');
  const [exportMode, setExportMode] = useState<ExportMode>('withAnswers');

  // 挂载后再抽取首题，避免服务端与客户端水合不一致
  const [items, setItems] = useState<RiddleItem[]>([]);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);

  // 每条题目的提示/答案展开状态（以当前展示的 key 记录）
  const [shownHints, setShownHints] = useState<Set<string>>(() => new Set());
  const [shownAnswers, setShownAnswers] = useState<Set<string>>(() => new Set());

  // 互动猜谜计分状态（纯本地状态）
  const [score, setScore] = useState<Score>(EMPTY_SCORE);
  const [scoredCardKey, setScoredCardKey] = useState<string | null>(null);

  // 收藏夹（localStorage）
  const [favoriteKeys, setFavoriteKeys] = useState<string[]>([]);
  const [isSingleCopied, setIsSingleCopied] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number>();
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const pool = useMemo(() => buildPool(bank, category, difficulty), [bank, category, difficulty]);
  const remaining = useMemo(
    () => pool.filter((item) => !used.has(item.key)).length,
    [pool, used]
  );

  const favoriteSet = useMemo(() => new Set(favoriteKeys), [favoriteKeys]);
  const favoriteItems = useMemo(
    () =>
      favoriteKeys
        .map((key) => resolveRiddleKey(bank, key))
        .filter((item): item is RiddleItem => item !== null),
    [bank, favoriteKeys]
  );

  const shownKeys = useMemo(() => new Set(items.map((item) => item.key)), [items]);
  const canSwap = pool.some((item) => !shownKeys.has(item.key));
  const isSingle = count === '1';
  const includeAnswers = exportMode === 'withAnswers';

  const currentSingle = isSingle ? items[0] : undefined;
  const isSingleHintShown = currentSingle ? shownHints.has(currentSingle.key) : false;
  const isSingleAnswerShown = currentSingle ? shownAnswers.has(currentSingle.key) : false;
  const isSingleScored = currentSingle ? scoredCardKey === currentSingle.key : false;
  const allBatchAnswersShown =
    items.length > 0 && items.every((item) => shownAnswers.has(item.key));

  const resetRevealState = () => {
    setShownHints(new Set());
    setShownAnswers(new Set());
    setScoredCardKey(null);
    setIsSingleCopied(false);
  };

  useEffect(() => {
    setFavoriteKeys(readFavoriteKeys(FAVORITES_STORAGE_KEY));
    const initialPool = buildPool(bank, 'all', 'all');
    const result = drawRiddles(initialPool, new Set(), 1, []);
    setItems(result.items);
    setUsed(result.used);

    return () => {
      window.clearTimeout(copyTimerRef.current);
    };
    // 仅在组件挂载时执行一次初始化
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDraw = (
    targetPool: readonly RiddleItem[] = pool,
    currentUsed: ReadonlySet<string> = used,
    targetCount: number = Number(count),
    previousItems: readonly RiddleItem[] = items
  ) => {
    const result = drawRiddles(targetPool, currentUsed, targetCount, previousItems);
    setItems(result.items);
    setUsed(result.used);
    setReshuffled(result.reshuffled);
    resetRevealState();
  };

  const handleCategoryChange = (nextCategory: CategoryFilter) => {
    if (nextCategory === category) return;
    setCategory(nextCategory);
    const nextPool = buildPool(bank, nextCategory, difficulty);
    handleDraw(nextPool, used, Number(count), items);
  };

  const handleDifficultyChange = (nextDifficulty: DifficultyFilter) => {
    if (nextDifficulty === difficulty) return;
    setDifficulty(nextDifficulty);
    const nextPool = buildPool(bank, category, nextDifficulty);
    handleDraw(nextPool, used, Number(count), items);
  };

  const handleCountChange = (nextCount: CountOption) => {
    if (nextCount === count) return;
    setCount(nextCount);
    const target = Number(nextCount);
    if (target === 1 && items.length > 0) {
      setItems([items[0]]);
      resetRevealState();
      return;
    }
    const kept = items.slice(0, target);
    const remainingNeeded = target - kept.length;
    if (remainingNeeded <= 0) {
      setItems(kept);
      resetRevealState();
      return;
    }
    const others = pool.filter((item) => !kept.some((k) => k.key === item.key));
    const result = drawRiddles(others, used, remainingNeeded, items);
    const nextUsed = new Set(result.used);
    kept.forEach((item) => nextUsed.add(item.key));
    setItems([...kept, ...result.items]);
    setUsed(nextUsed);
    setReshuffled(result.reshuffled);
    resetRevealState();
  };

  const handleReshuffle = () => {
    const result = drawRiddles(pool, new Set(), Number(count), []);
    setItems(result.items);
    setUsed(result.used);
    setReshuffled(false);
    resetRevealState();
  };

  const handleSwap = (index: number) => {
    const { item: replacement, used: nextUsed, reshuffled: didReshuffle } = drawReplacement(
      pool,
      used,
      shownKeys
    );
    if (!replacement) return;
    const removedKey = items[index]?.key;
    setItems(items.map((item, idx) => (idx === index ? replacement : item)));
    setUsed(nextUsed);
    setReshuffled(didReshuffle);
    if (removedKey) {
      setShownHints((prev) => {
        const next = new Set(prev);
        next.delete(removedKey);
        return next;
      });
      setShownAnswers((prev) => {
        const next = new Set(prev);
        next.delete(removedKey);
        return next;
      });
    }
  };

  // ---------- 提示与答案展开 ----------

  const toggleHint = (key: string) => {
    setShownHints((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAnswer = (key: string) => {
    setShownAnswers((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleAllBatchAnswers = () => {
    if (allBatchAnswersShown) {
      setShownAnswers(new Set());
      setShownHints(new Set());
    } else {
      setShownAnswers(new Set(items.map((item) => item.key)));
    }
  };

  // ---------- 互动猜谜计分 ----------

  const handleMarkSolved = () => {
    if (!currentSingle || isSingleScored) return;
    setScoredCardKey(currentSingle.key);
    setScore((prev) => {
      const streak = prev.streak + 1;
      return {
        solved: prev.solved + 1,
        skipped: prev.skipped,
        streak,
        bestStreak: Math.max(prev.bestStreak, streak),
      };
    });
  };

  const handleMarkSkipped = (advanceImmediately: boolean) => {
    if (!currentSingle) return;
    if (!isSingleScored) {
      setScoredCardKey(currentSingle.key);
      setScore((prev) => ({
        solved: prev.solved,
        skipped: prev.skipped + 1,
        streak: 0,
        bestStreak: prev.bestStreak,
      }));
    }
    if (advanceImmediately) {
      handleDraw();
    }
  };

  // ---------- 收藏与导出 ----------

  const toggleFavorite = (key: string) => {
    setFavoriteKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((item) => item !== key) : [key, ...prev];
      writeFavoriteKeys(FAVORITES_STORAGE_KEY, next);
      return next;
    });
  };

  const clearFavorites = () => {
    setFavoriteKeys([]);
    writeFavoriteKeys(FAVORITES_STORAGE_KEY, []);
  };

  const getCategoryLabel = (cat: Category) => t(`categories.${cat}`);
  const getDifficultyLabel = (diff: Difficulty) => t(`difficulties.${diff}`);

  const textLabels = {
    hintPrefix: t('exportHintPrefix'),
    answerPrefix: t('exportAnswerPrefix'),
    categoryLabel: getCategoryLabel,
    difficultyLabel: getDifficultyLabel,
  };

  const csvHeaders = {
    number: t('csvNumberHeader'),
    category: t('csvCategoryHeader'),
    difficulty: t('csvDifficultyHeader'),
    riddle: t('csvRiddleHeader'),
    hint: t('csvHintHeader'),
    answer: t('csvAnswerHeader'),
  };

  const exportLabels = {
    copy: t('copyButton'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
  };

  const handleCopySingle = async (item: RiddleItem) => {
    const content = formatRiddlesText([item], includeAnswers, textLabels);
    const ok = await copyText(content);
    setIsSingleCopied(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setIsSingleCopied(false), 2000);
  };

  const resultTitle = isSingle ? t('resultTitleOne') : t('resultTitleMany');
  const drawLabel = isSingle ? t('drawOne') : t('drawMany');
  const smallButtonClass = 'btn btn-secondary text-sm py-2 px-3.5';
  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  return (
    <div className="card p-4 sm:p-6 bg-white" style={isPseudo ? { transform: 'none' } : undefined}>
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-x-8">
        {/* 左侧：筛选、数量、计分板 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* 分类筛选 */}
          <fieldset className="min-w-0 space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((value) => {
                const isActive = value === category;
                const totalForOption = buildPool(bank, value, difficulty).length;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryChange(value)}
                    className={`max-w-full break-words px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white font-medium'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {`${t(`categories.${value}`)} (${totalForOption})`}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 难度筛选 */}
          <fieldset className="min-w-0 space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('difficultyLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_FILTERS.map((value) => {
                const isActive = value === difficulty;
                const totalForOption = buildPool(bank, category, value).length;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleDifficultyChange(value)}
                    className={`max-w-full break-words px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white font-medium'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {`${t(`difficulties.${value}`)} (${totalForOption})`}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 单题 / 批量数量 */}
          <OptionToggle
            label={t('countLabel')}
            value={count}
            options={COUNT_OPTIONS.map((value) => ({
              value,
              label: value === '1' ? t('countSingle') : t('countBatch', { count: value }),
            }))}
            onChange={handleCountChange}
          />

          {/* 主抽取与洗牌按钮 */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDraw()}
              disabled={pool.length === 0}
              className="btn btn-primary flex-1 sm:flex-none sm:min-w-[180px] text-base disabled:opacity-60"
            >
              {drawLabel}
            </button>
            {used.size > 0 && (
              <button type="button" onClick={handleReshuffle} className={smallButtonClass}>
                {t('resetButton')}
              </button>
            )}
          </div>

          {/* 互动猜谜计分板（单题模式下显示） */}
          {isSingle && (
            <section
              aria-labelledby="riddle-score-title"
              className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id="riddle-score-title" className="text-sm font-medium text-neutral-700">
                  {t('scoreTitle')}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setScore(EMPTY_SCORE);
                    setScoredCardKey(null);
                  }}
                  disabled={score.solved === 0 && score.skipped === 0}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 disabled:text-neutral-400"
                >
                  {t('resetScoreButton')}
                </button>
              </div>
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 text-center">
                {[
                  { label: t('scoreSolved'), value: score.solved },
                  { label: t('scoreSkipped'), value: score.skipped },
                  { label: t('scoreStreak'), value: score.streak },
                  { label: t('scoreBest'), value: score.bestStreak },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex min-w-0 flex-col-reverse justify-end rounded-lg bg-white border border-neutral-200/80 px-2 py-2.5"
                  >
                    <dt className="mt-0.5 text-xs text-neutral-600 break-words hyphens-auto">
                      {label}
                    </dt>
                    <dd dir="ltr" className="text-xl font-bold tabular-nums text-neutral-900">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        {/* 右侧：结果卡片区（支持全屏投影） */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
                <h2 className="text-lg font-medium text-neutral-900">{resultTitle}</h2>
                <span className="text-sm text-neutral-500">
                  {t('remaining', { count: remaining, total: pool.length })}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isSingle && items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleToggleAllBatchAnswers}
                    className={smallButtonClass}
                  >
                    {allBatchAnswersShown ? t('hideAllAnswers') : t('revealAllAnswers')}
                  </button>
                )}
                <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
                  {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
                </button>
              </div>
            </div>

            <div
              aria-live="polite"
              className={`flex min-h-[280px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:p-6 ${
                isFullscreen ? 'flex-1 shrink-0' : ''
              }`}
            >
              {items.length === 0 ? (
                <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
              ) : isSingle && currentSingle ? (
                <div
                  className={`m-auto w-full ${
                    isFullscreen ? 'max-w-4xl p-6 sm:p-10' : 'max-w-2xl p-5 sm:p-7'
                  } rounded-xl bg-white shadow-sm space-y-5`}
                >
                  {/* 分类与难度标签 */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs sm:text-sm font-semibold text-primary-700">
                        {getCategoryLabel(currentSingle.category)}
                      </span>
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs sm:text-sm font-medium ${difficultyBadgeClass(
                          currentSingle.difficulty
                        )}`}
                      >
                        {getDifficultyLabel(currentSingle.difficulty)}
                      </span>
                    </div>
                    {!isFullscreen && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-pressed={favoriteSet.has(currentSingle.key)}
                          aria-label={
                            favoriteSet.has(currentSingle.key)
                              ? t('favoriteRemoveLabel')
                              : t('favoriteAddLabel')
                          }
                          onClick={() => toggleFavorite(currentSingle.key)}
                          className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
                            favoriteSet.has(currentSingle.key)
                              ? 'bg-primary-600 text-white hover:bg-primary-700'
                              : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <span aria-hidden="true" className="me-1">
                            {favoriteSet.has(currentSingle.key) ? '★' : '☆'}
                          </span>
                          {favoriteSet.has(currentSingle.key)
                            ? t('favoritedButton')
                            : t('favoriteButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopySingle(currentSingle)}
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                        >
                          {isSingleCopied ? t('copied') : t('copyButton')}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 谜面 */}
                  <p
                    dir="auto"
                    className={`font-bold leading-snug text-neutral-900 break-words ${riddleTextSizeClass(
                      currentSingle.riddle,
                      isFullscreen
                    )}`}
                  >
                    {currentSingle.riddle}
                  </p>

                  {/* 渐进揭示按钮：查看提示 → 揭晓答案 */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleHint(currentSingle.key)}
                      aria-expanded={isSingleHintShown}
                      className="btn btn-secondary text-sm py-2 px-4"
                    >
                      {isSingleHintShown ? t('hideHintButton') : t('showHintButton')}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAnswer(currentSingle.key)}
                      aria-expanded={isSingleAnswerShown}
                      className={`btn text-sm py-2 px-4 ${
                        isSingleAnswerShown ? 'btn-secondary' : 'btn-primary'
                      }`}
                    >
                      {isSingleAnswerShown ? t('hideAnswerButton') : t('showAnswerButton')}
                    </button>
                    {!isSingleAnswerShown && !isFullscreen && (
                      <button
                        type="button"
                        onClick={() => handleMarkSkipped(true)}
                        className="btn btn-secondary text-sm py-2 px-4 text-neutral-600"
                      >
                        {t('skipButton')}
                      </button>
                    )}
                  </div>

                  {/* 提示框 */}
                  {isSingleHintShown && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm sm:text-base text-amber-950">
                      <span className="font-semibold">{t('hintLabel')} </span>
                      <span dir="auto" className="break-words">
                        {currentSingle.hint}
                      </span>
                    </div>
                  )}

                  {/* 答案框与互动计分反馈 */}
                  {isSingleAnswerShown && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 space-y-3">
                      <p className="text-base sm:text-lg font-semibold text-emerald-950 break-words">
                        <span className="text-emerald-800">{t('answerLabel')} </span>
                        <span dir="auto">{currentSingle.answer}</span>
                      </p>
                      {!isFullscreen && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-emerald-200/70 pt-3">
                          {isSingleScored ? (
                            <span className="text-sm font-medium text-emerald-800">
                              {t('roundRecorded')}
                            </span>
                          ) : (
                            <>
                              <span className="text-xs sm:text-sm text-emerald-900 me-1">
                                {t('selfCheckPrompt')}
                              </span>
                              <button
                                type="button"
                                onClick={handleMarkSolved}
                                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800"
                              >
                                {t('gotItButton')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMarkSkipped(false)}
                                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                              >
                                {t('missedButton')}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* 批量模式（5 / 10 题） */
                <ol className="w-full space-y-3">
                  {items.map((item, index) => {
                    const isSaved = favoriteSet.has(item.key);
                    const hintOpen = shownHints.has(item.key);
                    const answerOpen = shownAnswers.has(item.key);
                    return (
                      <li
                        key={`${item.key}-${index}`}
                        className="rounded-xl border border-primary-100 bg-white p-3.5 sm:p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700"
                          >
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1 basis-[calc(100%-2.75rem)] sm:basis-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-block rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                                {getCategoryLabel(item.category)}
                              </span>
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${difficultyBadgeClass(
                                  item.difficulty
                                )}`}
                              >
                                {getDifficultyLabel(item.difficulty)}
                              </span>
                            </div>
                            <p
                              dir="auto"
                              className={`font-semibold text-neutral-900 break-words ${
                                isFullscreen ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                              }`}
                            >
                              {item.riddle}
                            </p>
                          </div>
                          {!isFullscreen && (
                            <div className="ms-auto flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                aria-pressed={isSaved}
                                aria-label={
                                  isSaved ? t('favoriteRemoveLabel') : t('favoriteAddLabel')
                                }
                                onClick={() => toggleFavorite(item.key)}
                                className={`rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${
                                  isSaved
                                    ? 'bg-primary-600 text-white'
                                    : 'text-neutral-600 hover:bg-neutral-100'
                                }`}
                              >
                                <span aria-hidden="true">{isSaved ? '★' : '☆'}</span>
                                <span className="sr-only">
                                  {isSaved ? t('favoritedButton') : t('favoriteButton')}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSwap(index)}
                                disabled={!canSwap}
                                aria-label={t('swapLabel', { number: index + 1 })}
                                className="rounded-md px-2 py-1 text-sm font-medium text-primary-700 hover:bg-primary-50 disabled:opacity-40"
                              >
                                {t('swapButton')}
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 ps-0 sm:ps-10">
                          <button
                            type="button"
                            onClick={() => toggleHint(item.key)}
                            aria-expanded={hintOpen}
                            className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                          >
                            {hintOpen ? t('hideHintButton') : t('showHintButton')}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleAnswer(item.key)}
                            aria-expanded={answerOpen}
                            className="rounded-md border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100"
                          >
                            {answerOpen ? t('hideAnswerButton') : t('showAnswerButton')}
                          </button>
                        </div>

                        {hintOpen && (
                          <p
                            dir="auto"
                            className="sm:ms-10 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 break-words"
                          >
                            <span className="font-semibold">{t('hintLabel')} </span>
                            {item.hint}
                          </p>
                        )}
                        {answerOpen && (
                          <p
                            dir="auto"
                            className="sm:ms-10 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-950 break-words"
                          >
                            <span className="font-semibold text-emerald-800">{t('answerLabel')} </span>
                            {item.answer}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {reshuffled && (
              <p
                role="status"
                className="rounded-lg border border-primary-100 bg-primary-50 px-4 py-2.5 text-sm text-primary-700"
              >
                {t('reshuffled')}
              </p>
            )}

            {isFullscreen && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDraw()}
                  className="btn btn-primary w-full sm:w-auto sm:min-w-[200px] text-base"
                >
                  {drawLabel}
                </button>
              </div>
            )}
          </div>

          {/* 导出设置（仅题目 / 含答案）与复制/下载工具栏 */}
          {items.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <OptionToggle
                  label={t('exportModeLabel')}
                  value={exportMode}
                  options={[
                    { value: 'questions', label: t('exportQuestionsOnly') },
                    { value: 'withAnswers', label: t('exportWithAnswers') },
                  ]}
                  onChange={setExportMode}
                />
              </div>
              <ResultToolbar
                getText={() => formatRiddlesText(items, includeAnswers, textLabels)}
                getCsv={() =>
                  formatRiddlesCsv(
                    items,
                    includeAnswers,
                    csvHeaders,
                    getCategoryLabel,
                    getDifficultyLabel
                  )
                }
                fileName={includeAnswers ? 'random_riddles_with_answers' : 'random_riddles_questions'}
                labels={exportLabels}
              />
            </div>
          )}

          {/* 收藏夹（localStorage） */}
          <details className="min-w-0 rounded-xl border border-neutral-200 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-800 hover:text-primary-700">
              {t('favoritesToggle', { count: favoriteItems.length })}
            </summary>
            <div className="space-y-4 border-t border-neutral-200 p-4">
              {favoriteItems.length === 0 ? (
                <p className="text-sm text-neutral-500">{t('favoritesEmpty')}</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <ResultToolbar
                      getText={() => formatRiddlesText(favoriteItems, includeAnswers, textLabels)}
                      getCsv={() =>
                        formatRiddlesCsv(
                          favoriteItems,
                          includeAnswers,
                          csvHeaders,
                          getCategoryLabel,
                          getDifficultyLabel
                        )
                      }
                      fileName={
                        includeAnswers
                          ? 'favorite_riddles_with_answers'
                          : 'favorite_riddles_questions'
                      }
                      labels={exportLabels}
                    />
                    <button
                      type="button"
                      onClick={clearFavorites}
                      className="btn btn-secondary text-sm py-2 px-3 hover:text-red-600"
                    >
                      {t('favoritesClear')}
                    </button>
                  </div>
                  <ul className="space-y-2 max-h-80 overflow-y-auto pe-1">
                    {favoriteItems.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-start justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-medium text-primary-700">
                              {getCategoryLabel(item.category)}
                            </span>
                            <span className="text-xs text-neutral-500">
                              · {getDifficultyLabel(item.difficulty)}
                            </span>
                          </div>
                          <p dir="auto" className="font-medium text-neutral-900 break-words">
                            {item.riddle}
                          </p>
                          <details className="text-xs text-neutral-700">
                            <summary className="cursor-pointer font-medium text-primary-600 hover:text-primary-700">
                              {t('showAnswerButton')}
                            </summary>
                            <p dir="auto" className="mt-1 break-words">
                              <span className="font-semibold">{t('hintLabel')} </span>
                              {item.hint}
                            </p>
                            <p dir="auto" className="mt-0.5 font-semibold text-neutral-900 break-words">
                              {t('answerLabel')} {item.answer}
                            </p>
                          </details>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.key)}
                          className="shrink-0 rounded px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-200 hover:text-red-600"
                        >
                          {t('favoritesRemove')}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
