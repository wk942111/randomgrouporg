'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';
import {
  PICTURE_CARDS,
  PICTURE_CATEGORIES,
  PICTURE_COMPLEXITIES,
  exportPictureCardsPng,
  type PictureCard,
  type PictureCategory,
  type PictureComplexity,
  type SvgPrimitive,
} from '@/utils/pictureCardsData';

type DisplayMode = 'single' | 'grid';
type ComplexityFilter = 'all' | PictureComplexity;

interface DrawnSlot {
  slotId: string;
  card: PictureCard;
  locked: boolean;
}

const STORAGE_KEY = 'randomPictureGenerator.prefs.v1';
const GRID_COUNTS = [3, 4, 5, 6] as const;

const STARTER_IDS = ['hot-air-balloon', 'fox', 'lighthouse', 'ramen', 'volcano', 'compass'] as const;

function getStarterCards(count: number): PictureCard[] {
  const byId = new Map(PICTURE_CARDS.map((card) => [card.id, card]));
  const picked: PictureCard[] = [];
  for (const id of STARTER_IDS) {
    const found = byId.get(id);
    if (found) picked.push(found);
    if (picked.length >= count) break;
  }
  return picked.length > 0 ? picked : PICTURE_CARDS.slice(0, count);
}

function renderSvgPrimitive(shape: SvgPrimitive, index: number) {
  const strokeProps = shape.s
    ? {
        stroke: shape.s,
        strokeWidth: shape.sw ?? 2.5,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
      }
    : {};

  switch (shape.t) {
    case 'c':
      return (
        <circle
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          r={shape.r}
          fill={shape.f ?? 'none'}
          opacity={shape.op}
          {...strokeProps}
        />
      );
    case 'e':
      return (
        <ellipse
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          rx={shape.rx}
          ry={shape.ry}
          fill={shape.f ?? 'none'}
          transform={shape.rot}
          opacity={shape.op}
          {...strokeProps}
        />
      );
    case 'r':
      return (
        <rect
          key={index}
          x={shape.x}
          y={shape.y}
          width={shape.w}
          height={shape.h}
          rx={shape.rx}
          fill={shape.f ?? 'none'}
          transform={shape.rot}
          opacity={shape.op}
          {...strokeProps}
        />
      );
    case 'pg':
      return (
        <polygon
          key={index}
          points={shape.pts}
          fill={shape.f ?? 'none'}
          opacity={shape.op}
          {...strokeProps}
        />
      );
    case 'pl':
      return (
        <polyline
          key={index}
          points={shape.pts}
          fill={shape.f ?? 'none'}
          {...strokeProps}
        />
      );
    case 'p':
      return (
        <path
          key={index}
          d={shape.d}
          fill={shape.f ?? 'none'}
          opacity={shape.op}
          {...strokeProps}
        />
      );
    case 'l':
      return (
        <line
          key={index}
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
          opacity={shape.op}
          {...strokeProps}
        />
      );
  }
}

function PictureCardSvg({ card, className }: { card: PictureCard; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={card.label}
      className={className}
    >
      {card.shapes.map((shape, index) => renderSvgPrimitive(shape, index))}
    </svg>
  );
}

/** 按当前池子抽取指定张数，保留锁定卡槽，其余卡槽无放回 Fisher-Yates 洗牌 */
function drawIntoSlots(
  prevSlots: readonly DrawnSlot[],
  targetCount: number,
  pool: readonly PictureCard[],
  preserveLocks: boolean
): DrawnSlot[] {
  const effectivePool = pool.length > 0 ? pool : PICTURE_CARDS;
  const keptLocked = preserveLocks
    ? prevSlots.slice(0, targetCount).map((slot) => (slot.locked ? slot : null))
    : [];

  const usedIds = new Set<string>();
  for (const lockedSlot of keptLocked) {
    if (lockedSlot) usedIds.add(lockedSlot.card.id);
  }

  const freshPool = shuffle(effectivePool.filter((card) => !usedIds.has(card.id)));
  const fallbackPool = shuffle(effectivePool);
  let freshIdx = 0;
  let fallbackIdx = 0;

  const nextSlots: DrawnSlot[] = [];
  for (let i = 0; i < targetCount; i++) {
    const lockedSlot = keptLocked[i];
    if (lockedSlot) {
      nextSlots.push(lockedSlot);
      continue;
    }

    let chosen: PictureCard;
    if (freshIdx < freshPool.length) {
      chosen = freshPool[freshIdx++];
    } else {
      chosen = fallbackPool[fallbackIdx++ % fallbackPool.length];
    }

    nextSlots.push({
      slotId: `slot-${i}`,
      card: chosen,
      locked: false,
    });
  }

  return nextSlots;
}

export function RandomPictureGenerator() {
  const t = useTranslations('tools.randomPictureGenerator.ui');

  const [mode, setMode] = useState<DisplayMode>('grid');
  const [gridCount, setGridCount] = useState<number>(4);
  const [selectedCategories, setSelectedCategories] = useState<PictureCategory[]>([
    ...PICTURE_CATEGORIES,
  ]);
  const [complexity, setComplexity] = useState<ComplexityFilter>('all');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [slots, setSlots] = useState<DrawnSlot[]>(() =>
    getStarterCards(4).map((card, index) => ({
      slotId: `slot-${index}`,
      card,
      locked: false,
    }))
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'saving' | 'done'>('idle');
  const [drawCounter, setDrawCounter] = useState(0);

  // 初始化恢复本地偏好
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          mode?: unknown;
          gridCount?: unknown;
          categories?: unknown;
          complexity?: unknown;
          showLabels?: unknown;
        };
        const nextMode: DisplayMode =
          parsed.mode === 'single' || parsed.mode === 'grid' ? parsed.mode : 'grid';
        const nextGridCount =
          typeof parsed.gridCount === 'number' &&
          GRID_COUNTS.includes(parsed.gridCount as (typeof GRID_COUNTS)[number])
            ? parsed.gridCount
            : 4;
        const nextCats = Array.isArray(parsed.categories)
          ? (parsed.categories.filter((cat): cat is PictureCategory =>
              PICTURE_CATEGORIES.includes(cat as PictureCategory)
            ))
          : [...PICTURE_CATEGORIES];
        const validCats = nextCats.length > 0 ? nextCats : [...PICTURE_CATEGORIES];
        const nextComplexity: ComplexityFilter =
          parsed.complexity === 'all' ||
          PICTURE_COMPLEXITIES.includes(parsed.complexity as PictureComplexity)
            ? (parsed.complexity as ComplexityFilter)
            : 'all';
        const nextShowLabels =
          typeof parsed.showLabels === 'boolean' ? parsed.showLabels : true;

        setMode(nextMode);
        setGridCount(nextGridCount);
        setSelectedCategories(validCats);
        setComplexity(nextComplexity);
        setShowLabels(nextShowLabels);

        const targetCount = nextMode === 'single' ? 1 : nextGridCount;
        const filtered = PICTURE_CARDS.filter(
          (card) =>
            validCats.includes(card.category) &&
            (nextComplexity === 'all' || card.complexity === nextComplexity)
        );
        setSlots(drawIntoSlots([], targetCount, filtered, false));
      }
    } catch {
      // 存储不可用时忽略
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode,
          gridCount,
          categories: selectedCategories,
          complexity,
          showLabels,
        })
      );
    } catch {
      // 存储不可用时忽略
    }
  }, [mode, gridCount, selectedCategories, complexity, showLabels, isLoaded]);

  const filteredPool = useMemo(() => {
    const activeCats = new Set(selectedCategories);
    return PICTURE_CARDS.filter(
      (card) =>
        activeCats.has(card.category) &&
        (complexity === 'all' || card.complexity === complexity)
    );
  }, [selectedCategories, complexity]);

  const targetCount = mode === 'single' ? 1 : gridCount;
  const lockedCount = slots.filter((slot) => slot.locked).length;
  const allCategoriesSelected = selectedCategories.length === PICTURE_CATEGORIES.length;

  const handleModeChange = (nextMode: DisplayMode) => {
    setMode(nextMode);
    const nextCount = nextMode === 'single' ? 1 : gridCount;
    setSlots((prev) => drawIntoSlots(prev, nextCount, filteredPool, true));
    setDrawCounter((n) => n + 1);
  };

  const handleGridCountChange = (nextCount: number) => {
    setGridCount(nextCount);
    if (mode === 'grid') {
      setSlots((prev) => drawIntoSlots(prev, nextCount, filteredPool, true));
      setDrawCounter((n) => n + 1);
    }
  };

  const toggleCategory = (category: PictureCategory) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== category);
      }
      return [...prev, category];
    });
  };

  const handleSelectAllCategories = () => {
    setSelectedCategories([...PICTURE_CATEGORIES]);
  };

  const handleGenerate = () => {
    const allLocked = slots.length === targetCount && slots.every((slot) => slot.locked);
    setSlots((prev) => drawIntoSlots(prev, targetCount, filteredPool, !allLocked));
    setDrawCounter((n) => n + 1);
  };

  const handleToggleLock = (index: number) => {
    setSlots((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, locked: !slot.locked } : slot))
    );
  };

  const handleUnlockAll = () => {
    setSlots((prev) => prev.map((slot) => ({ ...slot, locked: false })));
  };

  const handleRerollSingle = (index: number) => {
    const effectivePool = filteredPool.length > 0 ? filteredPool : PICTURE_CARDS;
    const otherIds = new Set(slots.filter((_, i) => i !== index).map((slot) => slot.card.id));
    const currentId = slots[index]?.card.id;

    let candidates = effectivePool.filter(
      (card) => !otherIds.has(card.id) && card.id !== currentId
    );
    if (candidates.length === 0) {
      candidates = effectivePool.filter((card) => card.id !== currentId);
    }
    if (candidates.length === 0) {
      candidates = [...effectivePool];
    }

    const replacement = candidates[randomInt(candidates.length)];
    setSlots((prev) =>
      prev.map((slot, i) =>
        i === index ? { ...slot, card: replacement, locked: false } : slot
      )
    );
    setDrawCounter((n) => n + 1);
  };

  const handleCopyLabels = async () => {
    const text = slots.map((slot, idx) => `${idx + 1}. ${slot.card.label}`).join('\n');
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleExportPng = async () => {
    setExportStatus('saving');
    const cards = slots.map((slot) => slot.card);
    const suffix = mode === 'single' ? cards[0]?.id ?? 'card' : `story-${cards.length}-cards`;
    const ok = await exportPictureCardsPng(cards, {
      showLabels,
      filename: `random-picture-${suffix}.png`,
      footerText: 'randomgroup.org · Random Picture Generator',
    });
    if (ok) {
      setExportStatus('done');
      window.setTimeout(() => setExportStatus('idle'), 1800);
    } else {
      setExportStatus('idle');
    }
  };

  const gridColsClass =
    mode === 'single'
      ? 'grid-cols-1 max-w-sm mx-auto'
      : gridCount === 4
        ? 'grid-cols-1 min-[400px]:grid-cols-2'
        : 'grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：模式、数量、分类与视觉复杂度控制面板 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <OptionToggle<DisplayMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'single', label: t('modeSingle') },
              { value: 'grid', label: t('modeGrid') },
            ]}
          />

          {/* 故事骰卡片张数（3–6） */}
          {mode === 'grid' && (
            <div className="space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                  {t('gridCountLabel')}
                </span>
                <span dir="ltr" className="text-xs font-semibold text-primary-700 tabular-nums">
                  {gridCount}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {GRID_COUNTS.map((count) => {
                  const active = gridCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleGridCountChange(count)}
                      dir="ltr"
                      className={`py-2 text-sm font-semibold rounded-lg border transition-colors tabular-nums ${
                        active
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6 大视觉主题分类多选 */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('categoriesLabel')}
              </span>
              <button
                type="button"
                onClick={handleSelectAllCategories}
                disabled={allCategoriesSelected}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2 disabled:opacity-40 disabled:no-underline"
              >
                {t('selectAllCategories')}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {PICTURE_CATEGORIES.map((category) => {
                const active = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCategory(category)}
                    dir="auto"
                    className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors break-words ${
                      active
                        ? 'border-primary-500 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {t(`categoryNames.${category}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 视觉复杂度筛选 */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('complexityLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 p-1">
              {(['all', ...PICTURE_COMPLEXITIES] as const).map((tier) => {
                const active = complexity === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setComplexity(tier)}
                    dir="auto"
                    className={`flex-1 min-w-[68px] px-2.5 py-1.5 rounded-md text-xs sm:text-sm transition-colors break-words ${
                      active
                        ? 'bg-white text-primary-700 font-medium shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t(`complexityOptions.${tier}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 标签显示/隐藏开关（看图说话 / 你画我猜无文字模式） */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 flex items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <div dir="auto" className="text-sm font-medium text-neutral-800 break-words">
                {t('showLabelsTitle')}
              </div>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('showLabelsHint')}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showLabels}
              onClick={() => setShowLabels((prev) => !prev)}
              className={`shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showLabels ? 'bg-primary-600' : 'bg-neutral-300'
              }`}
            >
              <span className="sr-only">{t('showLabelsTitle')}</span>
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  showLabels ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* 池子余量提示与主抽取按钮 */}
          <div className="space-y-3 pt-1 min-w-0">
            <p dir="auto" className="text-xs text-neutral-500 break-words tabular-nums">
              {t('poolSummary', {
                filtered: filteredPool.length,
                total: PICTURE_CARDS.length,
              })}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleGenerate}
                className="btn btn-primary flex-1 min-w-[160px]"
              >
                {lockedCount > 0 && lockedCount < targetCount
                  ? t('redrawUnlockedButton')
                  : mode === 'single'
                    ? t('drawSingleButton')
                    : t('drawGridButton', { count: targetCount })}
              </button>
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={handleUnlockAll}
                  className="btn btn-secondary text-sm"
                >
                  {t('unlockAllButton')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 右侧：高清离线矢量 SVG 图卡展示舞台 */}
        <div className="min-w-0 lg:w-3/5 flex flex-col space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {mode === 'single' ? t('stageSingleTitle') : t('stageGridTitle', { count: slots.length })}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLabels}
                className="btn btn-secondary text-xs py-1.5 px-3"
              >
                {copied ? t('copiedButton') : t('copyLabelsButton')}
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                disabled={exportStatus === 'saving'}
                className="btn btn-secondary text-xs py-1.5 px-3"
              >
                {exportStatus === 'saving'
                  ? t('exportingPng')
                  : exportStatus === 'done'
                    ? t('exportedPng')
                    : t('exportPngButton')}
              </button>
            </div>
          </div>

          {/* 图卡网格 / 单卡聚焦展示区 */}
          <div
            aria-live="polite"
            data-draw-seq={drawCounter}
            className={`grid gap-3.5 sm:gap-4 min-w-0 ${gridColsClass}`}
          >
            {slots.map((slot, index) => (
              <div
                key={`${slot.slotId}-${slot.card.id}`}
                className={`group relative rounded-2xl border p-3 sm:p-4 transition-all min-w-0 flex flex-col ${
                  slot.locked
                    ? 'border-primary-400 ring-2 ring-primary-100'
                    : 'border-neutral-200 hover:border-primary-300'
                }`}
                style={{ backgroundColor: slot.card.bg }}
              >
                {/* 顶部操作条：序号、类别标签、单槽换图、锁定 */}
                <div className="flex items-center justify-between gap-1.5 mb-2 min-w-0">
                  <span
                    dir="auto"
                    className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-neutral-700 truncate max-w-[65%]"
                  >
                    <span dir="ltr" className="tabular-nums text-neutral-400">
                      #{index + 1}
                    </span>
                    <span className="truncate">{t(`categoryNames.${slot.card.category}`)}</span>
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRerollSingle(index)}
                      title={t('rerollCardAria')}
                      aria-label={t('rerollCardAria')}
                      className="rounded-lg bg-white/90 p-1.5 text-neutral-600 hover:bg-white hover:text-primary-700 transition-colors shadow-sm"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M16 16v-5h-5M16.5 8.5A6.5 6.5 0 005.2 5.2L4 6.5M3.5 11.5a6.5 6.5 0 0011.3 3.3l1.2-1.3" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleLock(index)}
                      aria-pressed={slot.locked}
                      title={slot.locked ? t('unlockCardAria') : t('lockCardAria')}
                      aria-label={slot.locked ? t('unlockCardAria') : t('lockCardAria')}
                      className={`rounded-lg p-1.5 transition-colors shadow-sm ${
                        slot.locked
                          ? 'bg-primary-600 text-white'
                          : 'bg-white/90 text-neutral-600 hover:bg-white hover:text-primary-700'
                      }`}
                    >
                      {slot.locked ? (
                        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4zm-2 6V6a2 2 0 114 0v2H8z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-7V6a2 2 0 013.732-1 .75.75 0 101.299-.75A4 4 0 0010 2z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* 内联矢量 SVG 画布 */}
                <div className="flex-1 flex items-center justify-center py-1">
                  <PictureCardSvg
                    card={slot.card}
                    className={
                      mode === 'single'
                        ? 'w-48 h-48 sm:w-56 sm:h-56 drop-shadow-sm'
                        : 'w-28 h-28 sm:w-32 sm:h-32 drop-shadow-sm'
                    }
                  />
                </div>

                {/* 底部文字标签与复杂度角标 */}
                <div className="mt-2 pt-2 border-t border-black/5 flex items-center justify-between gap-2 min-w-0">
                  {showLabels ? (
                    <span
                      dir="ltr"
                      className={`font-bold text-neutral-900 truncate ${
                        mode === 'single' ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                      }`}
                    >
                      {slot.card.label}
                    </span>
                  ) : (
                    <span dir="auto" className="text-xs italic text-neutral-500 truncate">
                      {t('hiddenLabelPlaceholder')}
                    </span>
                  )}
                  <span
                    dir="auto"
                    className="shrink-0 rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600"
                  >
                    {t(`complexityOptions.${slot.card.complexity}`)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('offlineHint')}
          </p>
        </div>
      </div>
    </div>
  );
}
