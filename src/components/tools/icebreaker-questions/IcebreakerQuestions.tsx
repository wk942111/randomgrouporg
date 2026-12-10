'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  CATEGORIES,
  buildPool,
  drawIcebreakers,
  formatIcebreakersCsv,
  formatIcebreakersText,
  readFavoriteKeys,
  resolveIcebreakerKey,
  writeFavoriteKeys,
  type Category,
  type Filter,
  type IcebreakerItem,
  type QuestionBank,
} from './deck';

type CountOption = '1' | '3' | '5' | '10';

const COUNT_OPTIONS: CountOption[] = ['1', '3', '5', '10'];
const FAVORITES_STORAGE_KEY = 'icebreakerQuestions.favorites';
const ANIMATION_MS = 260;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 单题大字字号：兼顾全屏投影与长文本换行 */
function questionSizeClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 85;
  if (isFullscreen) return isLong ? 'text-2xl sm:text-5xl' : 'text-3xl sm:text-6xl';
  return isLong ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
}

export function IcebreakerQuestions() {
  const t = useTranslations('tools.icebreakerQuestions.ui');
  const bank = t.raw('questions') as QuestionBank;

  const [filter, setFilter] = useState<Filter>('all');
  const [count, setCount] = useState<CountOption>('1');
  // 挂载后再随机抽取首题，避免服务端与客户端水合不一致
  const [items, setItems] = useState<IcebreakerItem[]>([]);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);

  const [favoriteKeys, setFavoriteKeys] = useState<string[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [drawId, setDrawId] = useState(0);
  const [isSingleCopied, setIsSingleCopied] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<{ raf?: number; timeout?: number; copied?: number }>({});
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const filters: Filter[] = ['all', ...CATEGORIES];
  const pool = useMemo(() => buildPool(bank, filter), [bank, filter]);
  const remaining = useMemo(
    () => pool.filter(({ key }) => !used.has(key)).length,
    [pool, used]
  );

  const favoriteSet = useMemo(() => new Set(favoriteKeys), [favoriteKeys]);
  const favoriteItems = useMemo(
    () =>
      favoriteKeys
        .map((key) => resolveIcebreakerKey(bank, key))
        .filter((item): item is IcebreakerItem => item !== null),
    [bank, favoriteKeys]
  );

  const shownKeys = useMemo(() => new Set(items.map(({ key }) => key)), [items]);
  const canSwap = pool.some(({ key }) => !shownKeys.has(key));
  const isSingle = count === '1';

  useEffect(() => {
    const savedFavorites = readFavoriteKeys(FAVORITES_STORAGE_KEY);
    setFavoriteKeys(savedFavorites);

    const initialPool = buildPool(bank, 'all');
    const draw = drawIcebreakers(initialPool, new Set(), 1, []);
    setItems(draw.items);
    setUsed(draw.used);

    const timers = timersRef.current;
    return () => {
      if (timers.raf !== undefined) window.cancelAnimationFrame(timers.raf);
      window.clearTimeout(timers.timeout);
      window.clearTimeout(timers.copied);
    };
    // 仅在组件挂载时执行一次初始化
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 触发单卡轻微淡入动效（尊重系统减少动效设置） */
  const triggerReveal = () => {
    const timers = timersRef.current;
    if (timers.raf !== undefined) window.cancelAnimationFrame(timers.raf);
    window.clearTimeout(timers.timeout);
    setDrawId((id) => id + 1);
    setIsSingleCopied(false);

    if (prefersReducedMotion()) {
      setIsVisible(true);
      return;
    }

    setIsVisible(false);
    timers.raf = window.requestAnimationFrame(() => {
      timers.raf = window.requestAnimationFrame(() => setIsVisible(true));
    });
    timers.timeout = window.setTimeout(() => setIsVisible(true), ANIMATION_MS);
  };

  // ---------- 抽题与筛选 ----------

  const handleDraw = () => {
    const draw = drawIcebreakers(pool, used, Number(count), items);
    setItems(draw.items);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    triggerReveal();
  };

  const handleFilter = (next: Filter) => {
    if (next === filter) return;
    setFilter(next);
    const nextPool = buildPool(bank, next);
    const draw = drawIcebreakers(nextPool, used, Number(count), items);
    setItems(draw.items);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    triggerReveal();
  };

  const handleCount = (next: CountOption) => {
    if (next === count) return;
    setCount(next);
    const target = Number(next);
    const kept = items.slice(0, target);
    const others = pool.filter(({ key }) => !kept.some((item) => item.key === key));
    const draw = drawIcebreakers(others, used, target - kept.length, items);
    const nextUsed = new Set(Array.from(draw.used));
    kept.forEach(({ key }) => nextUsed.add(key));
    setItems([...kept, ...draw.items]);
    setUsed(nextUsed);
    setReshuffled(draw.reshuffled);
    setIsSingleCopied(false);
  };

  const handleSwap = (index: number) => {
    const others = pool.filter(({ key }) => !shownKeys.has(key));
    const draw = drawIcebreakers(others, used, 1, items);
    const [replacement] = draw.items;
    if (!replacement) return;
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    setItems(items.map((item, position) => (position === index ? replacement : item)));
  };

  const handleReset = () => {
    const draw = drawIcebreakers(pool, new Set(), Number(count), []);
    setItems(draw.items);
    setUsed(draw.used);
    setReshuffled(false);
    triggerReveal();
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

  const handleCopySingle = async (text: string) => {
    const ok = await copyText(text);
    setIsSingleCopied(ok);
    window.clearTimeout(timersRef.current.copied);
    timersRef.current.copied = window.setTimeout(() => setIsSingleCopied(false), 2000);
  };

  const getCategoryLabel = (category: Category) => t(`categories.${category}`);
  const getDurationLabel = (category: Category) => t(`durations.${category}`);

  const csvHeaders = {
    number: t('csvNumberHeader'),
    category: t('csvCategoryHeader'),
    duration: t('csvDurationHeader'),
    question: t('csvQuestionHeader'),
  };

  const exportLabels = {
    copy: t('copyButton'),
    copied: t('copied'),
    exportTxt: t('exportTxt'),
    exportCsv: t('exportCsv'),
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
      <div className="space-y-6">
        {/* 场景筛选 */}
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">{t('categoryLabel')}</legend>
          <div className="flex flex-wrap gap-2">
            {filters.map((value) => {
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
                  {t(`categories.${value}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 数量切换与主生成按钮 */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <OptionToggle
            label={t('countLabel')}
            value={count}
            options={COUNT_OPTIONS.map((value) => ({ value, label: value }))}
            onChange={handleCount}
          />
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDraw}
              className="btn btn-primary flex-1 sm:flex-none sm:min-w-[200px] text-base"
            >
              {drawLabel}
            </button>
            {used.size > 0 && (
              <button type="button" onClick={handleReset} className={smallButtonClass}>
                {t('resetButton')}
              </button>
            )}
          </div>
        </div>

        {/* 题目展示区（支持全屏投影） */}
        <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-medium text-neutral-900">{resultTitle}</h2>
              <span className="text-sm text-neutral-500">{t('remaining', { count: remaining })}</span>
            </div>
            <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
              {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
            </button>
          </div>

          <div
            aria-live="polite"
            className={`flex min-h-[260px] rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:p-6 ${
              isFullscreen ? 'flex-1 shrink-0' : ''
            }`}
          >
            {items.length === 0 ? (
              <p className="m-auto text-center text-neutral-500">{t('empty')}</p>
            ) : isSingle ? (
              <div
                key={drawId}
                className={`m-auto w-full ${
                  isFullscreen ? 'max-w-5xl p-6 sm:p-12' : 'max-w-2xl p-5 sm:p-8'
                } rounded-xl bg-white shadow-sm text-center space-y-5 transition duration-200 ease-out motion-reduce:transition-none ${
                  isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95'
                }`}
              >
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs sm:text-sm font-semibold text-primary-700">
                    {getCategoryLabel(items[0].category)}
                  </span>
                  <span className="inline-block rounded-full bg-neutral-100 px-3 py-1 text-xs sm:text-sm font-medium text-neutral-700">
                    {t('durationBadge', { time: getDurationLabel(items[0].category) })}
                  </span>
                </div>
                <p
                  dir="auto"
                  className={`font-bold leading-snug text-neutral-900 break-words ${questionSizeClass(
                    items[0].text,
                    isFullscreen
                  )}`}
                >
                  {items[0].text}
                </p>
                {!isFullscreen && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      aria-pressed={favoriteSet.has(items[0].key)}
                      aria-label={
                        favoriteSet.has(items[0].key)
                          ? t('favoriteRemoveLabel')
                          : t('favoriteAddLabel')
                      }
                      onClick={() => toggleFavorite(items[0].key)}
                      className={`btn text-sm py-2 px-4 ${
                        favoriteSet.has(items[0].key)
                          ? 'bg-primary-600 text-white border border-primary-600 hover:bg-primary-700'
                          : 'btn-secondary'
                      }`}
                    >
                      <span aria-hidden="true" className="me-1.5">
                        {favoriteSet.has(items[0].key) ? '★' : '☆'}
                      </span>
                      {favoriteSet.has(items[0].key) ? t('favoritedButton') : t('favoriteButton')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopySingle(items[0].text)}
                      className={smallButtonClass}
                    >
                      {isSingleCopied ? t('copied') : t('copyButton')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <ol className="w-full space-y-3">
                {items.map((item, index) => {
                  const isSaved = favoriteSet.has(item.key);
                  return (
                    <li
                      key={`${item.key}-${index}`}
                      className="flex flex-wrap items-start gap-3 rounded-xl border border-primary-100 bg-white p-3 sm:flex-nowrap sm:p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700"
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1 basis-[calc(100%-2.75rem)] space-y-1.5 sm:basis-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                            {getCategoryLabel(item.category)}
                          </span>
                          <span className="inline-block rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
                            {t('durationBadge', { time: getDurationLabel(item.category) })}
                          </span>
                        </div>
                        <p
                          dir="auto"
                          className={`font-semibold text-neutral-900 break-words ${
                            isFullscreen ? 'text-xl sm:text-3xl' : 'text-base sm:text-lg'
                          }`}
                        >
                          {item.text}
                        </p>
                      </div>
                      {!isFullscreen && (
                        <div className="ms-auto flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={isSaved}
                            aria-label={isSaved ? t('favoriteRemoveLabel') : t('favoriteAddLabel')}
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
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {reshuffled && (
            <p
              role="status"
              className="rounded-lg bg-primary-50 border border-primary-100 px-4 py-2.5 text-sm text-primary-700"
            >
              {t('reshuffled')}
            </p>
          )}

          {isFullscreen && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDraw}
                className="btn btn-primary w-full sm:w-auto sm:min-w-[220px] text-base"
              >
                {drawLabel}
              </button>
            </div>
          )}
        </div>

        {/* 复制与导出（TXT / CSV） */}
        {items.length > 0 && (
          <ResultToolbar
            getText={() => formatIcebreakersText(items)}
            getCsv={() =>
              formatIcebreakersCsv(items, csvHeaders, getCategoryLabel, getDurationLabel)
            }
            fileName="icebreaker_questions"
            labels={exportLabels}
          />
        )}

        {/* 收藏夹（localStorage） */}
        <details className="min-w-0 rounded-lg border border-neutral-200 bg-white">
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
                    getText={() => formatIcebreakersText(favoriteItems)}
                    getCsv={() =>
                      formatIcebreakersCsv(
                        favoriteItems,
                        csvHeaders,
                        getCategoryLabel,
                        getDurationLabel
                      )
                    }
                    fileName="icebreaker_favorites"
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
                <ul className="space-y-2 max-h-72 overflow-y-auto pe-1">
                  {favoriteItems.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-start justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block text-xs font-medium text-primary-700">
                            {getCategoryLabel(item.category)}
                          </span>
                          <span className="inline-block text-xs text-neutral-500">
                            · {t('durationBadge', { time: getDurationLabel(item.category) })}
                          </span>
                        </div>
                        <p dir="auto" className="text-neutral-800 break-words">
                          {item.text}
                        </p>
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
  );
}
