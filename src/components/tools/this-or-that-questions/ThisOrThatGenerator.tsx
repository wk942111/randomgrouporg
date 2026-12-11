'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell } from '@/utils/download';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import {
  BATCH_COUNTS,
  CATEGORIES,
  LIGHTNING_ROUND_SIZE,
  buildQuestionIndex,
  buildQuestionPool,
  drawBatchQuestions,
  shuffleDeck,
  swapSingleQuestion,
  type BatchCount,
  type CategoryFilter,
  type ChoiceSide,
  type PickRecord,
  type QuestionBank,
  type QuestionItem,
} from './questions';
import { loadFavoriteIds, storeFavoriteIds } from './storage';

type PlayMode = 'quick' | 'lightning' | 'batch';

const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];
const ADVANCE_DELAY_MS = 240;

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-3.5';

function optionTextClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 26;
  if (isFullscreen) {
    return isLong ? 'text-2xl sm:text-4xl xl:text-5xl' : 'text-3xl sm:text-5xl xl:text-6xl';
  }
  return isLong ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl';
}

export function ThisOrThatGenerator() {
  const t = useTranslations('tools.thisOrThat.ui');
  const bank = t.raw('questions') as QuestionBank;

  const [mode, setMode] = useState<PlayMode>('quick');
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [batchCount, setBatchCount] = useState<BatchCount>(10);

  // 速答模式牌堆（SSR/首次水合保持确定顺序，挂载后洗牌）
  const [deck, setDeck] = useState<QuestionItem[]>(() => buildQuestionPool(bank, 'all'));
  const [deckIndex, setDeckIndex] = useState(0);
  const [deckReshuffled, setDeckReshuffled] = useState(false);
  const [flashSide, setFlashSide] = useState<ChoiceSide | null>(null);
  const [sessionPicks, setSessionPicks] = useState<PickRecord[]>([]);

  // 10 题快问快答（Lightning Round）状态
  const [lightningDeck, setLightningDeck] = useState<QuestionItem[]>(() =>
    buildQuestionPool(bank, 'all').slice(0, LIGHTNING_ROUND_SIZE)
  );
  const [lightningPicks, setLightningPicks] = useState<PickRecord[]>([]);
  const [lightningFlash, setLightningFlash] = useState<ChoiceSide | null>(null);

  // 批量模式状态
  const [batchItems, setBatchItems] = useState<QuestionItem[]>(() =>
    buildQuestionPool(bank, 'all').slice(0, 10)
  );
  const [batchUsed, setBatchUsed] = useState<Set<string>>(() => new Set());
  const [batchReshuffled, setBatchReshuffled] = useState(false);

  // 本地收藏夹与界面辅助状态
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [copiedPair, setCopiedPair] = useState(false);

  const advanceTimerRef = useRef<number | undefined>(undefined);
  const copyTimerRef = useRef<number | undefined>(undefined);
  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const questionIndex = useMemo(() => buildQuestionIndex(bank), [bank]);
  const pool = useMemo(() => buildQuestionPool(bank, filter), [bank, filter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: 0,
      food: 0,
      travel: 0,
      popCulture: 0,
      workStudy: 0,
      everyday: 0,
      funny: 0,
    };
    for (const category of CATEGORIES) {
      counts[category] = bank[category]?.length ?? 0;
      counts.all += counts[category];
    }
    return counts;
  }, [bank]);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const favoriteItems = useMemo(
    () =>
      favoriteIds
        .map((id) => questionIndex.get(id))
        .filter((item): item is QuestionItem => Boolean(item)),
    [favoriteIds, questionIndex]
  );

  const batchRemaining = useMemo(
    () => pool.filter((item) => !batchUsed.has(item.id)).length,
    [pool, batchUsed]
  );

  // 挂载后初始化随机牌堆与本地收藏夹
  useEffect(() => {
    const initialPool = buildQuestionPool(bank, 'all');
    const shuffled = shuffleDeck(initialPool);
    setDeck(shuffled);
    setDeckIndex(0);
    setLightningDeck(shuffled.slice(0, LIGHTNING_ROUND_SIZE));

    const initialBatch = drawBatchQuestions(initialPool, new Set(), 10);
    setBatchItems(initialBatch.items);
    setBatchUsed(initialBatch.used);

    setFavoriteIds(loadFavoriteIds());
    // 仅在首次挂载执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(advanceTimerRef.current);
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const clearPendingAdvance = () => {
    window.clearTimeout(advanceTimerRef.current);
    setFlashSide(null);
    setLightningFlash(null);
  };

  // ---------- 分类与模式切换 ----------

  const startNewLightningRound = (targetPool: readonly QuestionItem[]) => {
    clearPendingAdvance();
    const fresh = shuffleDeck(targetPool).slice(0, Math.min(LIGHTNING_ROUND_SIZE, targetPool.length));
    setLightningDeck(fresh);
    setLightningPicks([]);
    setMode('lightning');
  };

  const handleFilterChange = (nextFilter: CategoryFilter) => {
    if (nextFilter === filter) return;
    clearPendingAdvance();
    const nextPool = buildQuestionPool(bank, nextFilter);
    setFilter(nextFilter);

    // 同步刷新速答牌堆
    setDeck(shuffleDeck(nextPool));
    setDeckIndex(0);
    setDeckReshuffled(false);

    // 同步刷新闪电 10 题
    setLightningDeck(shuffleDeck(nextPool).slice(0, Math.min(LIGHTNING_ROUND_SIZE, nextPool.length)));
    setLightningPicks([]);

    // 同步刷新批量列表
    const nextBatch = drawBatchQuestions(nextPool, batchUsed, batchCount);
    setBatchItems(nextBatch.items);
    setBatchUsed(nextBatch.used);
    setBatchReshuffled(nextBatch.reshuffled);
  };

  const handleModeChange = (nextMode: PlayMode) => {
    if (nextMode === mode) return;
    clearPendingAdvance();
    setMode(nextMode);
    if (nextMode === 'lightning' && lightningPicks.length >= lightningDeck.length) {
      startNewLightningRound(pool);
    }
  };

  // ---------- 速答模式操作 ----------

  const currentQuick = deck[deckIndex];

  const advanceQuickDeck = () => {
    if (deckIndex + 1 < deck.length) {
      setDeckIndex(deckIndex + 1);
      setDeckReshuffled(false);
      return;
    }
    setDeck(shuffleDeck(pool, currentQuick?.id));
    setDeckIndex(0);
    setDeckReshuffled(true);
  };

  const handleQuickPick = (side: ChoiceSide) => {
    if (!currentQuick || flashSide !== null) return;
    setFlashSide(side);
    setSessionPicks((prev) => [{ item: currentQuick, side }, ...prev]);
    window.clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = window.setTimeout(() => {
      setFlashSide(null);
      advanceQuickDeck();
    }, ADVANCE_DELAY_MS);
  };

  const handleQuickSkip = () => {
    clearPendingAdvance();
    advanceQuickDeck();
  };

  // ---------- 10 题快问快答（Lightning Round）操作 ----------

  const lightningStep = lightningPicks.length;
  const isLightningComplete =
    lightningDeck.length > 0 && lightningStep >= lightningDeck.length;
  const currentLightning = !isLightningComplete ? lightningDeck[lightningStep] : undefined;

  const handleLightningPick = (side: ChoiceSide) => {
    if (!currentLightning || lightningFlash !== null) return;
    setLightningFlash(side);
    window.clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = window.setTimeout(() => {
      setLightningPicks((prev) => [...prev, { item: currentLightning, side }]);
      setLightningFlash(null);
    }, ADVANCE_DELAY_MS);
  };

  const handleLightningUndo = () => {
    if (lightningPicks.length === 0) return;
    clearPendingAdvance();
    setLightningPicks((prev) => prev.slice(0, -1));
  };

  const handleLightningSwap = () => {
    if (!currentLightning || pool.length <= lightningDeck.length) return;
    clearPendingAdvance();
    const usedIds = new Set(lightningDeck.map((item) => item.id));
    const result = swapSingleQuestion(pool, usedIds, lightningDeck, lightningStep);
    setLightningDeck(result.items);
  };

  // ---------- 批量模式操作 ----------

  const handleBatchCountChange = (nextCount: BatchCount) => {
    if (nextCount === batchCount) return;
    setBatchCount(nextCount);
    const result = drawBatchQuestions(
      pool,
      batchUsed,
      nextCount,
      batchItems.map((item) => item.id)
    );
    setBatchItems(result.items);
    setBatchUsed(result.used);
    setBatchReshuffled(result.reshuffled);
  };

  const handleBatchGenerate = () => {
    const result = drawBatchQuestions(
      pool,
      batchUsed,
      batchCount,
      batchItems.map((item) => item.id)
    );
    setBatchItems(result.items);
    setBatchUsed(result.used);
    setBatchReshuffled(result.reshuffled);
  };

  const handleBatchSwap = (index: number) => {
    const result = swapSingleQuestion(pool, batchUsed, batchItems, index);
    setBatchItems(result.items);
    setBatchUsed(result.used);
    setBatchReshuffled(result.reshuffled);
  };

  // ---------- 收藏夹与复制导出 ----------

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev];
      storeFavoriteIds(next);
      return next;
    });
  };

  const handleClearFavorites = () => {
    setFavoriteIds([]);
    storeFavoriteIds([]);
  };

  const handleCopySinglePair = async (item: QuestionItem) => {
    const ok = await copyText(t('copyPairFormat', { a: item.optionA, b: item.optionB }));
    setCopiedPair(ok);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedPair(false), 2000);
  };

  const formatPairsText = (items: readonly QuestionItem[]): string =>
    items
      .map(
        (item, index) =>
          `${index + 1}. ${t('copyPairFormat', { a: item.optionA, b: item.optionB })}`
      )
      .join('\n');

  const formatPairsCsv = (items: readonly QuestionItem[]): string => {
    const header = [
      t('csvHeaders.number'),
      t('csvHeaders.category'),
      t('csvHeaders.optionA'),
      t('csvHeaders.optionB'),
    ]
      .map(csvCell)
      .join(',');
    const rows = items.map((item, index) =>
      [String(index + 1), t(`categories.${item.category}`), item.optionA, item.optionB]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const formatPicksText = (records: readonly PickRecord[]): string => {
    const heading = t('summaryHeader', { count: records.length });
    const lines = records.map((record, index) => {
      const chosen = record.side === 'a' ? record.item.optionA : record.item.optionB;
      return t('summaryLine', {
        number: index + 1,
        a: record.item.optionA,
        b: record.item.optionB,
        chosen,
      });
    });
    return [heading, ...lines].join('\n');
  };

  const formatPicksCsv = (records: readonly PickRecord[]): string => {
    const header = [
      t('csvHeaders.number'),
      t('csvHeaders.category'),
      t('csvHeaders.optionA'),
      t('csvHeaders.optionB'),
      t('csvHeaders.picked'),
    ]
      .map(csvCell)
      .join(',');
    const rows = records.map((record, index) => {
      const chosen = record.side === 'a' ? record.item.optionA : record.item.optionB;
      return [
        String(index + 1),
        t(`categories.${record.item.category}`),
        record.item.optionA,
        record.item.optionB,
        chosen,
      ]
        .map(csvCell)
        .join(',');
    });
    return [header, ...rows].join('\n');
  };

  const toolbarLabels = {
    copy: t('toolbar.copy'),
    copied: t('toolbar.copied'),
    exportTxt: t('toolbar.exportTxt'),
    exportCsv: t('toolbar.exportCsv'),
  };

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto bg-white p-4 sm:p-8 flex flex-col'
    : isFullscreen
      ? 'h-full w-full overflow-auto bg-white p-4 sm:p-8 flex flex-col'
      : 'card p-5 sm:p-6 bg-white';

  const renderVsCards = (
    item: QuestionItem,
    activeFlash: ChoiceSide | null,
    onPick: (side: ChoiceSide) => void
  ) => {
    const renderCard = (side: ChoiceSide, text: string) => {
      const isChosen = activeFlash === side;
      const isOther = activeFlash !== null && !isChosen;
      const isA = side === 'a';

      return (
        <button
          type="button"
          onClick={() => onPick(side)}
          disabled={activeFlash !== null}
          aria-pressed={isChosen}
          className={`group relative w-full min-w-0 rounded-2xl border-2 p-5 sm:p-7 text-center flex flex-col items-center justify-center gap-4 transition duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
            isFullscreen ? 'min-h-[200px] sm:min-h-[300px]' : 'min-h-[140px] sm:min-h-[195px]'
          } ${
            isChosen
              ? 'border-primary-600 bg-primary-50 shadow-md scale-[1.01] motion-reduce:scale-100'
              : isOther
                ? 'border-neutral-200 bg-neutral-50 opacity-50'
                : isA
                  ? 'border-primary-200 bg-gradient-to-b from-white to-primary-50/40 hover:border-primary-500 hover:shadow-md'
                  : 'border-neutral-200 bg-gradient-to-b from-white to-neutral-50 hover:border-primary-500 hover:shadow-md'
          }`}
        >
          <span className="flex w-full items-center justify-between gap-2">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                isChosen
                  ? 'bg-primary-600 text-white'
                  : isA
                    ? 'bg-primary-100 text-primary-700 group-hover:bg-primary-600 group-hover:text-white'
                    : 'bg-neutral-200 text-neutral-700 group-hover:bg-primary-600 group-hover:text-white'
              }`}
              aria-hidden="true"
            >
              {isA ? t('optionALabel') : t('optionBLabel')}
            </span>
            {isChosen && (
              <span className="rounded-full bg-primary-600 px-3 py-0.5 text-xs font-semibold text-white">
                {t('pickedBadge')}
              </span>
            )}
          </span>
          <span
            dir="auto"
            className={`flex-1 flex items-center justify-center font-bold text-neutral-900 break-words hyphens-auto leading-snug ${optionTextClass(
              text,
              isFullscreen
            )}`}
          >
            {text}
          </span>
        </button>
      );
    };

    return (
      <div className="flex flex-col md:flex-row items-stretch gap-3 md:gap-4">
        <div className="md:flex-1 min-w-0 flex">{renderCard('a', item.optionA)}</div>
        <div className="flex items-center justify-center shrink-0" aria-hidden="true">
          <span
            className={`rounded-full bg-neutral-900 text-white font-extrabold tracking-wider flex items-center justify-center whitespace-nowrap shadow-sm ${
              isFullscreen ? 'h-14 min-w-[3.5rem] px-4 text-base' : 'h-11 min-w-[2.75rem] px-3 text-sm'
            }`}
          >
            {t('vs')}
          </span>
        </div>
        <div className="md:flex-1 min-w-0 flex">{renderCard('b', item.optionB)}</div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div ref={panelRef} className={panelClass}>
        <div className={`space-y-6 ${isFullscreen ? 'max-w-5xl mx-auto w-full flex-1 flex flex-col' : ''}`}>
          {/* 顶部模式切换 + 快捷工具栏 */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <OptionToggle<PlayMode>
              label={t('modeLabel')}
              value={mode}
              onChange={handleModeChange}
              options={[
                { value: 'quick', label: t('modes.quick') },
                { value: 'lightning', label: t('modes.lightning') },
                { value: 'batch', label: t('modes.batch') },
              ]}
            />
            <div className="flex flex-wrap items-center gap-2">
              {!isFullscreen && (
                <button
                  type="button"
                  aria-expanded={favoritesOpen}
                  onClick={() => setFavoritesOpen((open) => !open)}
                  className={smallButtonClass}
                >
                  {t('favoritesToggle', { count: favoriteItems.length })}
                </button>
              )}
              <button type="button" onClick={toggleFullscreen} className={smallButtonClass}>
                {isFullscreen ? t('fullscreenExit') : t('fullscreenEnter')}
              </button>
            </div>
          </div>

          {/* 6 大分类 + 全部混合筛选 */}
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoryLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((value) => {
                const isActive = value === filter;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleFilterChange(value)}
                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white font-medium'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    <span dir="auto">{t(`categories.${value}`)}</span>{' '}
                    <span className="text-xs opacity-75">({categoryCounts[value]})</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* ================= 模式 1：速答双卡片 ================= */}
          {mode === 'quick' && (
            <div className={`space-y-5 ${isFullscreen ? 'flex-1 flex flex-col justify-center' : ''}`} aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-medium text-neutral-900">{t('prompt')}</h2>
                  {currentQuick && (
                    <span
                      dir="auto"
                      className="rounded-full bg-primary-50 px-3 py-0.5 text-xs font-semibold text-primary-700"
                    >
                      {t(`categories.${currentQuick.category}`)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {deck.length > 0 && (
                    <span className="text-neutral-500 tabular-nums">
                      {t('counter', { current: deckIndex + 1, total: deck.length })}
                    </span>
                  )}
                  {currentQuick && (
                    <>
                      <button
                        type="button"
                        aria-pressed={favoriteSet.has(currentQuick.id)}
                        onClick={() => toggleFavorite(currentQuick.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          favoriteSet.has(currentQuick.id)
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300'
                        }`}
                      >
                        {favoriteSet.has(currentQuick.id) ? t('savedFavorite') : t('saveFavorite')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopySinglePair(currentQuick)}
                        className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-primary-300"
                      >
                        {copiedPair ? t('copied') : t('copyPairButton')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {currentQuick ? (
                renderVsCards(currentQuick, flashSide, handleQuickPick)
              ) : (
                <p className="min-h-[150px] flex items-center justify-center text-neutral-400">
                  {t('empty')}
                </p>
              )}

              <p className="text-sm text-neutral-500 text-center">{t('pickHint')}</p>

              {deckReshuffled && (
                <p className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-2.5 text-sm text-primary-700">
                  {t('reshuffled')}
                </p>
              )}

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleQuickSkip}
                  disabled={!currentQuick}
                  className="btn btn-primary flex-1 sm:flex-none sm:min-w-[190px] disabled:opacity-50"
                >
                  {t('skipButton')}
                </button>
                <button
                  type="button"
                  onClick={() => startNewLightningRound(pool)}
                  disabled={pool.length === 0}
                  className="btn btn-secondary flex-1 sm:flex-none disabled:opacity-50"
                >
                  {t('startLightningButton')}
                </button>
              </div>

              {/* 本次会话已选偏好流（有记录时展示，方便随手复制） */}
              {sessionPicks.length > 0 && !isFullscreen && (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {t('sessionPicksTitle', { count: sessionPicks.length })}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <ResultToolbar
                        getText={() => formatPicksText([...sessionPicks].reverse())}
                        getCsv={() => formatPicksCsv([...sessionPicks].reverse())}
                        fileName="this-or-that-picks"
                        labels={toolbarLabels}
                      />
                      <button
                        type="button"
                        onClick={() => setSessionPicks([])}
                        className="text-xs font-medium text-neutral-500 hover:text-neutral-900 px-2 py-1"
                      >
                        {t('clearSession')}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sessionPicks.slice(0, 12).map((record, idx) => {
                      const chosen =
                        record.side === 'a' ? record.item.optionA : record.item.optionB;
                      const other =
                        record.side === 'a' ? record.item.optionB : record.item.optionA;
                      return (
                        <span
                          key={`${record.item.id}-${idx}`}
                          dir="auto"
                          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-700 max-w-full"
                        >
                          <strong className="font-semibold text-primary-700 truncate">
                            {chosen}
                          </strong>
                          <span className="text-neutral-400 line-through truncate">{other}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= 模式 2：10 题快问快答（Lightning Round） ================= */}
          {mode === 'lightning' && (
            <div className={`space-y-5 ${isFullscreen ? 'flex-1 flex flex-col justify-center' : ''}`} aria-live="polite">
              {!isLightningComplete && currentLightning ? (
                <>
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-medium text-neutral-900">
                          {t('lightningTitle')}
                        </h2>
                        <span
                          dir="auto"
                          className="rounded-full bg-primary-50 px-3 py-0.5 text-xs font-semibold text-primary-700"
                        >
                          {t(`categories.${currentLightning.category}`)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold text-primary-700 tabular-nums">
                          {t('lightningProgress', {
                            current: lightningStep + 1,
                            total: lightningDeck.length,
                          })}
                        </span>
                        <button
                          type="button"
                          aria-pressed={favoriteSet.has(currentLightning.id)}
                          onClick={() => toggleFavorite(currentLightning.id)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            favoriteSet.has(currentLightning.id)
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300'
                          }`}
                        >
                          {favoriteSet.has(currentLightning.id)
                            ? t('savedFavorite')
                            : t('saveFavorite')}
                        </button>
                      </div>
                    </div>

                    {/* 进度条 */}
                    <div
                      className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden"
                      role="progressbar"
                      aria-valuenow={lightningStep}
                      aria-valuemin={0}
                      aria-valuemax={lightningDeck.length}
                    >
                      <div
                        className="h-full rounded-full bg-primary-600 transition-all duration-300 motion-reduce:transition-none"
                        style={{
                          width: `${Math.round((lightningStep / Math.max(1, lightningDeck.length)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {renderVsCards(currentLightning, lightningFlash, handleLightningPick)}

                  <p className="text-sm text-neutral-500 text-center">{t('lightningHint')}</p>

                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleLightningUndo}
                      disabled={lightningPicks.length === 0}
                      className={`${smallButtonClass} disabled:opacity-40`}
                    >
                      {t('lightningUndo')}
                    </button>
                    <button
                      type="button"
                      onClick={handleLightningSwap}
                      disabled={pool.length <= lightningDeck.length}
                      className={`${smallButtonClass} disabled:opacity-40`}
                    >
                      {t('lightningSwap')}
                    </button>
                    <button
                      type="button"
                      onClick={() => startNewLightningRound(pool)}
                      className={smallButtonClass}
                    >
                      {t('lightningRestart')}
                    </button>
                  </div>
                </>
              ) : (
                /* 10 题完成摘要清单：一键复制发群聊/朋友圈 */
                <div className="rounded-2xl border-2 border-primary-200 bg-primary-50/40 p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h2 className="text-xl font-bold text-neutral-900">
                        {t('lightningDoneTitle')}
                      </h2>
                      <p className="text-sm text-neutral-600">{t('lightningDoneSubtitle')}</p>
                    </div>
                    <ResultToolbar
                      getText={() => formatPicksText(lightningPicks)}
                      getCsv={() => formatPicksCsv(lightningPicks)}
                      fileName="this-or-that-lightning-10"
                      labels={toolbarLabels}
                    />
                  </div>

                  <ol className="grid gap-2.5 sm:grid-cols-2">
                    {lightningPicks.map((record, index) => {
                      const isA = record.side === 'a';
                      const isSaved = favoriteSet.has(record.item.id);
                      return (
                        <li
                          key={`${record.item.id}-${index}`}
                          className="rounded-xl border border-neutral-200 bg-white p-3 flex items-center justify-between gap-2 min-w-0"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                              <span className="font-semibold tabular-nums">{index + 1}.</span>
                              <span dir="auto" className="truncate">
                                {t(`categories.${record.item.category}`)}
                              </span>
                            </div>
                            <p dir="auto" className="text-sm break-words">
                              <span
                                className={
                                  isA
                                    ? 'font-bold text-primary-700'
                                    : 'text-neutral-400 line-through'
                                }
                              >
                                {record.item.optionA}
                              </span>
                              <span className="mx-1.5 text-xs text-neutral-400">{t('vs')}</span>
                              <span
                                className={
                                  !isA
                                    ? 'font-bold text-primary-700'
                                    : 'text-neutral-400 line-through'
                                }
                              >
                                {record.item.optionB}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-pressed={isSaved}
                            onClick={() => toggleFavorite(record.item.id)}
                            className={`shrink-0 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
                              isSaved
                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                : 'border-neutral-200 bg-white text-neutral-500 hover:border-primary-300'
                            }`}
                          >
                            {isSaved ? t('savedFavorite') : t('saveFavorite')}
                          </button>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="flex flex-wrap justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => startNewLightningRound(pool)}
                      className="btn btn-primary"
                    >
                      {t('lightningPlayAgain')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= 模式 3：批量生成（5 / 10 / 20 组） ================= */}
          {mode === 'batch' && (
            <div className="space-y-5" aria-live="polite">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <OptionToggle<string>
                  label={t('batchCountLabel')}
                  value={String(batchCount)}
                  onChange={(value) => handleBatchCountChange(Number(value) as BatchCount)}
                  options={BATCH_COUNTS.map((num) => ({
                    value: String(num),
                    label: t('batchCountOption', { count: num }),
                  }))}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm text-neutral-500 tabular-nums">
                    {t('remaining', { count: batchRemaining })}
                  </span>
                  <button type="button" onClick={handleBatchGenerate} className="btn btn-primary">
                    {t('generateBatchButton', { count: Math.min(batchCount, pool.length) })}
                  </button>
                </div>
              </div>

              {batchCount > pool.length && pool.length > 0 && (
                <p className="rounded-lg bg-neutral-50 border border-neutral-200 px-3.5 py-2 text-xs text-neutral-600">
                  {t('batchCappedNote', { available: pool.length, requested: batchCount })}
                </p>
              )}

              {batchReshuffled && (
                <p className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-2.5 text-sm text-primary-700">
                  {t('reshuffled')}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <h2 className="text-lg font-medium text-neutral-900">
                  {t('batchTitle', { count: batchItems.length })}
                </h2>
                <ResultToolbar
                  getText={() => formatPairsText(batchItems)}
                  getCsv={() => formatPairsCsv(batchItems)}
                  fileName="this-or-that-questions"
                  labels={toolbarLabels}
                />
              </div>

              <ol className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
                {batchItems.map((item, index) => {
                  const isSaved = favoriteSet.has(item.id);
                  return (
                    <li
                      key={`${item.id}-${index}`}
                      className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-baseline gap-3 min-w-0 flex-1">
                        <span className="shrink-0 w-6 text-sm font-semibold text-neutral-400 tabular-nums">
                          {index + 1}.
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                            <span>{item.optionA}</span>
                            <span className="mx-2 inline-block rounded bg-neutral-900 px-1.5 py-0.5 text-[11px] font-bold text-white align-middle">
                              {t('vs')}
                            </span>
                            <span>{item.optionB}</span>
                          </p>
                          <span
                            dir="auto"
                            className="inline-block rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600"
                          >
                            {t(`categories.${item.category}`)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-pressed={isSaved}
                          onClick={() => toggleFavorite(item.id)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            isSaved
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300'
                          }`}
                        >
                          {isSaved ? t('savedFavorite') : t('saveFavorite')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBatchSwap(index)}
                          disabled={pool.length <= batchItems.length}
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-primary-300 disabled:opacity-40"
                        >
                          {t('swapItem')}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* 本地收藏夹面板（非全屏时可展开） */}
      {favoritesOpen && !isFullscreen && (
        <section
          aria-labelledby="tot-favorites-heading"
          className="card p-5 sm:p-6 bg-white space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="tot-favorites-heading" className="text-lg font-medium text-neutral-900">
              {t('favoritesTitle', { count: favoriteItems.length })}
            </h2>
            {favoriteItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <ResultToolbar
                  getText={() => formatPairsText(favoriteItems)}
                  getCsv={() => formatPairsCsv(favoriteItems)}
                  fileName="this-or-that-favorites"
                  labels={toolbarLabels}
                />
                <button
                  type="button"
                  onClick={handleClearFavorites}
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-900 px-2 py-1"
                >
                  {t('clearFavorites')}
                </button>
              </div>
            )}
          </div>

          {favoriteItems.length === 0 ? (
            <p className="text-sm text-neutral-500">{t('favoritesEmpty')}</p>
          ) : (
            <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200">
              {favoriteItems.map((item) => (
                <li
                  key={item.id}
                  className="p-3 sm:px-4 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900 break-words">
                      {t('copyPairFormat', { a: item.optionA, b: item.optionB })}
                    </p>
                    <span dir="auto" className="text-xs text-neutral-500">
                      {t(`categories.${item.category}`)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-neutral-400"
                  >
                    {t('removeFavorite')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
