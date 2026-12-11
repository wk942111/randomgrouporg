'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { useFullscreen } from '../spin-the-wheel/useFullscreen';
import { DebateTimer } from './DebateTimer';
import {
  DEBATE_CATEGORIES,
  DEBATE_LEVELS,
  DRAW_COUNTS,
  buildDebateIndex,
  buildDebatePool,
  drawDebates,
  swapSingleDebate,
  type CategoryFilter,
  type DebateBank,
  type DebateItem,
  type DebateLevel,
  type DrawCount,
  type LevelFilter,
} from './debates';
import { MAX_FAVORITES, loadFavoriteIds, storeFavoriteIds } from './storage';

const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...DEBATE_CATEGORIES];
const LEVEL_FILTERS: LevelFilter[] = ['all', ...DEBATE_LEVELS];
const DEFAULT_TIMER_MS = 2 * 60 * 1000;

const smallButtonClass = 'btn btn-secondary text-sm py-2 px-3.5';
const smallPrimaryClass = 'btn btn-primary text-sm py-2 px-3.5 disabled:opacity-40';

const LEVEL_BADGE_CLASS: Record<DebateLevel, string> = {
  beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  intermediate: 'bg-sky-50 text-sky-700 border-sky-200',
  advanced: 'bg-violet-50 text-violet-700 border-violet-200',
};

type SideAssignment =
  | { kind: 'teams'; proIndex: 0 | 1 }
  | { kind: 'coin'; side: 'pro' | 'con' }
  | null;

function topicSizeClass(text: string, isFullscreen: boolean): string {
  const isLong = text.length > 75;
  if (isFullscreen) {
    return isLong ? 'text-2xl sm:text-4xl xl:text-5xl' : 'text-3xl sm:text-5xl xl:text-6xl';
  }
  return isLong ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
}

export function DebateTopicGenerator() {
  const t = useTranslations('tools.debateTopicGenerator.ui');
  const bank = t.raw('topics') as DebateBank;

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [count, setCount] = useState<DrawCount>(1);

  // 首屏置空，挂载后抽取第一题，避免 SSR 水合不一致
  const [items, setItems] = useState<DebateItem[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);

  // 单题与批量视图下已展开正反方切入点的辩题 ID
  const [openAngleIds, setOpenAngleIds] = useState<Set<string>>(() => new Set());

  // 正反方随机分配状态
  const [teamNames, setTeamNames] = useState<[string, string]>(['', '']);
  const [assignment, setAssignment] = useState<SideAssignment>(null);

  // 收藏夹（存辩题 ID，读写均在 storage.ts 中包 try/catch）
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  // 内置辩论倒计时器（默认 2 分钟）
  const timer = useRoundTimer(DEFAULT_TIMER_MS);

  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, isPseudo, toggle: toggleFullscreen } = useFullscreen(panelRef);

  const debateIndex = useMemo(() => buildDebateIndex(bank), [bank]);
  const pool = useMemo(() => buildDebatePool(bank, category, level), [bank, category, level]);
  const remaining = useMemo(
    () => pool.filter(({ id }) => !used.has(id)).length,
    [pool, used]
  );

  // 当前单题：单题模式取首项，批量模式下点击「开始辩论」后聚焦对应项
  const current = useMemo(() => {
    if (items.length === 1) return items[0];
    if (focusedId) return items.find(({ id }) => id === focusedId) ?? null;
    return null;
  }, [items, focusedId]);

  const favoriteItems = useMemo(
    () =>
      favoriteIds
        .map((id) => debateIndex.get(id))
        .filter((item): item is DebateItem => Boolean(item)),
    [favoriteIds, debateIndex]
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  // 挂载后初始化第一题与本地收藏夹
  useEffect(() => {
    const initialPool = buildDebatePool(bank, 'all', 'all');
    const draw = drawDebates(initialPool, new Set(), 1, []);
    setItems(draw.items);
    setUsed(draw.used);
    setFavoriteIds(loadFavoriteIds());
    // 仅挂载执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- 抽取逻辑 ----------

  const resetRoundExtras = () => {
    setOpenAngleIds(new Set());
    setAssignment(null);
    timer.reset();
  };

  const runDraw = (nextPool: DebateItem[], nextCount: DrawCount) => {
    const result = drawDebates(nextPool, used, nextCount, items);
    setItems(result.items);
    setUsed(result.used);
    setReshuffled(result.reshuffled);
    setFocusedId(null);
    resetRoundExtras();
  };

  const handleCategory = (next: CategoryFilter) => {
    if (next === category) return;
    setCategory(next);
    runDraw(buildDebatePool(bank, next, level), count);
  };

  const handleLevel = (next: LevelFilter) => {
    if (next === level) return;
    setLevel(next);
    runDraw(buildDebatePool(bank, category, next), count);
  };

  const handleCount = (next: DrawCount) => {
    if (next === count) return;
    setCount(next);
    runDraw(pool, next);
  };

  const handleSwap = (index: number) => {
    const result = swapSingleDebate(pool, used, items, index);
    setItems(result.items);
    setUsed(result.used);
    setReshuffled(result.reshuffled);
  };

  const handleFocusTopic = (item: DebateItem) => {
    // 若不在当前列表中（例如从收藏夹点开），切换为单题展示
    if (!items.some((entry) => entry.id === item.id)) {
      setItems([item]);
      setCount(1);
      setFocusedId(null);
    } else {
      setFocusedId(item.id);
    }
    setOpenAngleIds(new Set());
    setAssignment(null);
    timer.reset();
  };

  // ---------- 切入点展开 / 收起 ----------

  const toggleAngle = (id: string) => {
    setOpenAngleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const areAllAnglesOpen =
    items.length > 0 && items.every(({ id }) => openAngleIds.has(id));

  const toggleAllAngles = () => {
    if (areAllAnglesOpen) setOpenAngleIds(new Set());
    else setOpenAngleIds(new Set(items.map(({ id }) => id)));
  };

  // ---------- 正反方分配 ----------

  const teamLabel = (index: 0 | 1) =>
    teamNames[index].trim() || t('teamDefault', { number: index + 1 });

  const handleAssignTeams = () => {
    const proIndex: 0 | 1 = randomInt(2) === 0 ? 0 : 1;
    setAssignment({ kind: 'teams', proIndex });
  };

  const handleCoinFlipSide = () => {
    const side = randomInt(2) === 0 ? 'pro' : 'con';
    setAssignment({ kind: 'coin', side });
  };

  // ---------- 收藏夹 ----------

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists
        ? prev.filter((item) => item !== id)
        : [id, ...prev].slice(0, MAX_FAVORITES);
      storeFavoriteIds(next);
      return next;
    });
  };

  const clearFavorites = () => {
    setFavoriteIds([]);
    storeFavoriteIds([]);
  };

  // ---------- 文本与 CSV 导出 ----------

  const formatItemsText = (list: readonly DebateItem[], includeAngles: boolean): string => {
    const blocks = list.map((item, idx) => {
      const prefix = list.length > 1 ? `${idx + 1}. ` : '';
      const lines = [
        `${prefix}${item.topic}`,
        `[${t(`categories.${item.category}`)} · ${t(`levels.${item.level}`)}]`,
      ];
      if (includeAngles || openAngleIds.has(item.id)) {
        lines.push(`${t('proAngleLabel')}: ${item.pro}`);
        lines.push(`${t('conAngleLabel')}: ${item.con}`);
      }
      if (list.length === 1 && assignment) {
        if (assignment.kind === 'teams') {
          const proTeam = teamLabel(assignment.proIndex);
          const conTeam = teamLabel(assignment.proIndex === 0 ? 1 : 0);
          lines.push(`${t('sides.pro')}: ${proTeam} | ${t('sides.con')}: ${conTeam}`);
        } else {
          lines.push(`${t('coinResultPrefix')}: ${t(`sides.${assignment.side}`)}`);
        }
      }
      return lines.join('\n');
    });
    return blocks.join('\n\n');
  };

  const formatItemsCsv = (list: readonly DebateItem[]): string => {
    const header = [
      t('csvHeaders.topic'),
      t('csvHeaders.category'),
      t('csvHeaders.level'),
      t('csvHeaders.pro'),
      t('csvHeaders.con'),
    ]
      .map(csvCell)
      .join(',');
    const rows = list.map((item) =>
      [
        item.topic,
        t(`categories.${item.category}`),
        t(`levels.${item.level}`),
        item.pro,
        item.con,
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const activeExportList = current ? [current] : items;
  const drawButtonLabel =
    count === 1 ? t('drawOneButton') : t('drawManyButton', { count });

  const panelClass = isPseudo
    ? 'fixed inset-0 z-[100] overflow-auto p-4 sm:p-8'
    : isFullscreen
      ? 'h-full w-full overflow-auto p-4 sm:p-8'
      : '';

  const renderBadges = (item: DebateItem) => (
    <div className="flex flex-wrap items-center gap-2">
      <span
        dir="auto"
        className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-800"
      >
        {t(`categories.${item.category}`)}
      </span>
      <span
        dir="auto"
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${LEVEL_BADGE_CLASS[item.level]}`}
      >
        {t(`levels.${item.level}`)}
      </span>
    </div>
  );

  const renderAngles = (item: DebateItem, compact = false) => (
    <div className={`grid gap-3 sm:grid-cols-2 text-start ${compact ? 'mt-3' : 'mt-4'}`}>
      <div className="min-w-0 rounded-xl border border-emerald-200 border-s-4 border-s-emerald-500 bg-white p-3 sm:p-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          {t('proAngleLabel')}
        </p>
        <p
          dir="auto"
          className={`mt-1 text-neutral-700 break-words leading-relaxed ${
            isFullscreen && !compact ? 'text-base sm:text-lg' : 'text-sm'
          }`}
        >
          {item.pro}
        </p>
      </div>
      <div className="min-w-0 rounded-xl border border-amber-200 border-s-4 border-s-amber-500 bg-white p-3 sm:p-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
          {t('conAngleLabel')}
        </p>
        <p
          dir="auto"
          className={`mt-1 text-neutral-700 break-words leading-relaxed ${
            isFullscreen && !compact ? 'text-base sm:text-lg' : 'text-sm'
          }`}
        >
          {item.con}
        </p>
      </div>
    </div>
  );

  const renderAssignment = () => {
    if (!assignment) return null;
    if (assignment.kind === 'teams') {
      const proTeam = teamLabel(assignment.proIndex);
      const conTeam = teamLabel(assignment.proIndex === 0 ? 1 : 0);
      return (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <div className="min-w-0 rounded-xl border-2 border-emerald-500 bg-white px-3.5 py-2.5 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              {t('sides.pro')}
            </p>
            <p
              dir="auto"
              className={`mt-0.5 font-bold text-neutral-900 break-words ${
                isFullscreen ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
              }`}
            >
              {proTeam}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border-2 border-amber-500 bg-white px-3.5 py-2.5 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              {t('sides.con')}
            </p>
            <p
              dir="auto"
              className={`mt-0.5 font-bold text-neutral-900 break-words ${
                isFullscreen ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
              }`}
            >
              {conTeam}
            </p>
          </div>
        </div>
      );
    }

    const isPro = assignment.side === 'pro';
    return (
      <div
        className={`mt-4 mx-auto max-w-md rounded-xl border-2 bg-white px-4 py-3 text-center ${
          isPro ? 'border-emerald-500' : 'border-amber-500'
        }`}
      >
        <p className="text-xs font-medium text-neutral-500">{t('coinResultPrefix')}</p>
        <p
          dir="auto"
          className={`mt-1 font-bold break-words ${
            isFullscreen ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          } ${isPro ? 'text-emerald-700' : 'text-amber-700'}`}
        >
          {t(`sides.${assignment.side}`)}
        </p>
      </div>
    );
  };

  const renderSingleView = (item: DebateItem) => {
    const isAngleOpen = openAngleIds.has(item.id);
    const isSaved = favoriteSet.has(item.id);
    return (
      <div className={`grid gap-4 lg:grid-cols-5 ${isFullscreen ? 'flex-1 shrink-0' : ''}`}>
        <div
          aria-live="polite"
          className="flex min-h-[280px] min-w-0 flex-col justify-between rounded-2xl border-2 border-primary-200 bg-primary-50 p-4 sm:p-6 lg:col-span-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {renderBadges(item)}
            <button
              type="button"
              aria-pressed={isSaved}
              onClick={() => toggleFavorite(item.id)}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                isSaved
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
              }`}
            >
              {isSaved ? t('savedButton') : t('saveButton')}
            </button>
          </div>

          <div className="my-auto py-5 text-center">
            <p
              dir="auto"
              className={`font-bold leading-snug text-neutral-900 break-words ${topicSizeClass(
                item.topic,
                isFullscreen
              )}`}
            >
              {item.topic}
            </p>
            {renderAssignment()}
            {isAngleOpen && renderAngles(item)}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-primary-100">
            <button
              type="button"
              aria-expanded={isAngleOpen}
              onClick={() => toggleAngle(item.id)}
              className={smallButtonClass}
            >
              {isAngleOpen ? t('hideAnglesButton') : t('showAnglesButton')}
            </button>
            <button
              type="button"
              onClick={handleAssignTeams}
              className={smallButtonClass}
            >
              {t('assignSidesButton')}
            </button>
            <button
              type="button"
              onClick={handleCoinFlipSide}
              className={smallButtonClass}
            >
              {t('coinFlipButton')}
            </button>
          </div>
        </div>

        <DebateTimer timer={timer} isFullscreen={isFullscreen} />
      </div>
    );
  };

  const renderBatchView = () => (
    <div aria-live="polite" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          {t('batchHint', { count: items.length })}
        </p>
        <button
          type="button"
          onClick={toggleAllAngles}
          className="text-sm font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
        >
          {areAllAnglesOpen ? t('hideAllAnglesButton') : t('showAllAnglesButton')}
        </button>
      </div>

      <ol className="space-y-3">
        {items.map((item, index) => {
          const isOpen = openAngleIds.has(item.id);
          const isSaved = favoriteSet.has(item.id);
          return (
            <li
              key={item.id}
              className="rounded-xl border border-primary-100 bg-primary-50/40 p-4 min-w-0"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    {renderBadges(item)}
                  </div>
                  <p
                    dir="auto"
                    className={`font-semibold text-neutral-900 break-words leading-snug ${
                      isFullscreen ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                    }`}
                  >
                    {item.topic}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleAngle(item.id)}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300"
                  >
                    {isOpen ? t('hideAnglesShort') : t('showAnglesShort')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFocusTopic(item)}
                    className="rounded-lg border border-primary-200 bg-white px-2.5 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50"
                  >
                    {t('focusTopicButton')}
                  </button>
                  {pool.length > items.length && (
                    <button
                      type="button"
                      onClick={() => handleSwap(index)}
                      aria-label={t('swapAriaLabel', { number: index + 1 })}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300"
                    >
                      {t('swapButton')}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-pressed={isSaved}
                    onClick={() => toggleFavorite(item.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isSaved
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {isSaved ? t('savedButton') : t('saveButton')}
                  </button>
                </div>
              </div>

              {isOpen && renderAngles(item, true)}
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <div
      className="card p-4 sm:p-6 bg-white"
      style={isPseudo ? { transform: 'none' } : undefined}
    >
      <div className="space-y-5">
        {/* 主题分类筛选 */}
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-neutral-700">
            {t('categoryLabel')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((value) => {
              const isActive = value === category;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleCategory(value)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    isActive
                      ? 'bg-primary-600 border-primary-600 text-white font-medium'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {t(`categories.${value}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 难度、数量与主抽题按钮 */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <OptionToggle
            label={t('levelLabel')}
            value={level}
            options={LEVEL_FILTERS.map((value) => ({
              value,
              label: t(`levels.${value}`),
            }))}
            onChange={handleLevel}
          />

          <OptionToggle
            label={t('countLabel')}
            value={String(count) as `${DrawCount}`}
            options={DRAW_COUNTS.map((value) => ({
              value: String(value) as `${DrawCount}`,
              label: value === 1 ? t('countSingle') : t('countBatch', { count: value }),
            }))}
            onChange={(value) => handleCount(Number(value) as DrawCount)}
          />

          <button
            type="button"
            onClick={() => runDraw(pool, count)}
            className="btn btn-primary w-full sm:w-auto sm:min-w-[200px] text-base"
          >
            {drawButtonLabel}
          </button>
        </div>

        {/* 主结果与计时面板（支持全屏投影） */}
        <div ref={panelRef} className={`bg-white flex flex-col gap-4 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-lg font-medium text-neutral-900">
                {current ? t('resultTitleSingle') : t('resultTitleBatch')}
              </h2>
              <span dir="auto" className="text-sm text-neutral-500">
                {t('remaining', { count: remaining, total: pool.length })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {current && items.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setFocusedId(null);
                    setAssignment(null);
                    timer.reset();
                  }}
                  className={smallButtonClass}
                >
                  {t('backToListButton')}
                </button>
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                className={smallButtonClass}
              >
                {isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div
              aria-live="polite"
              className="flex min-h-[240px] items-center justify-center rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 p-6"
            >
              <p className="text-center text-neutral-500">{t('empty')}</p>
            </div>
          ) : current ? (
            renderSingleView(current)
          ) : (
            renderBatchView()
          )}

          {reshuffled && (
            <p role="status" dir="auto" className="text-sm text-primary-700">
              {t('reshuffled')}
            </p>
          )}

          {/* 操作工具栏 */}
          <div className="flex flex-wrap items-center gap-2">
            {isFullscreen && (
              <button
                type="button"
                onClick={() => runDraw(pool, count)}
                className={smallPrimaryClass}
              >
                {drawButtonLabel}
              </button>
            )}
            {activeExportList.length > 0 && (
              <ResultToolbar
                getText={() => formatItemsText(activeExportList, true)}
                getCsv={() => formatItemsCsv(activeExportList)}
                fileName="debate_topics"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>
        </div>

        {/* 次要设置与收藏夹 */}
        <div className="grid items-start gap-3 lg:grid-cols-2">
          <details className="min-w-0 rounded-xl border border-neutral-200 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-700">
              {t('teamsToggle')}
            </summary>
            <div className="space-y-3 border-t border-neutral-200 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {([0, 1] as const).map((index) => (
                  <label key={index} className="block min-w-0 space-y-1.5">
                    <span className="block text-xs font-medium text-neutral-600">
                      {t('teamLabel', { number: index + 1 })}
                    </span>
                    <input
                      type="text"
                      dir="auto"
                      maxLength={40}
                      value={teamNames[index]}
                      placeholder={t('teamDefault', { number: index + 1 })}
                      onChange={(event) => {
                        const next: [string, string] = [...teamNames];
                        next[index] = event.target.value;
                        setTeamNames(next);
                      }}
                      className="input-field"
                    />
                  </label>
                ))}
              </div>
              <p dir="auto" className="text-xs text-neutral-500">
                {t('teamsHint')}
              </p>
            </div>
          </details>

          <details className="min-w-0 rounded-xl border border-neutral-200 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-700">
              {t('favoritesToggle', { count: favoriteItems.length })}
            </summary>
            <div className="space-y-3 border-t border-neutral-200 p-4">
              {favoriteItems.length === 0 ? (
                <p dir="auto" className="text-sm text-neutral-500">
                  {t('favoritesEmpty')}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <ResultToolbar
                      getText={() => formatItemsText(favoriteItems, true)}
                      getCsv={() => formatItemsCsv(favoriteItems)}
                      fileName="saved_debate_topics"
                      labels={{
                        copy: t('copyButton'),
                        copied: t('copied'),
                        exportTxt: t('exportTxt'),
                        exportCsv: t('exportCsv'),
                      }}
                    />
                    <button
                      type="button"
                      onClick={clearFavorites}
                      className="text-xs font-medium text-neutral-500 hover:text-red-600"
                    >
                      {t('clearFavoritesButton')}
                    </button>
                  </div>

                  <ul className="space-y-2 max-h-72 overflow-y-auto pe-1">
                    {favoriteItems.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 space-y-1.5 min-w-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            dir="auto"
                            className="text-sm font-medium text-neutral-900 break-words flex-1"
                          >
                            {item.topic}
                          </p>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleFocusTopic(item)}
                              className="text-xs font-medium text-primary-700 hover:underline"
                            >
                              {t('focusTopicButton')}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(item.id)}
                              className="text-xs font-medium text-neutral-500 hover:text-red-600"
                            >
                              {t('removeFavoriteButton')}
                            </button>
                          </div>
                        </div>
                        <p dir="auto" className="text-xs text-neutral-500">
                          {t(`categories.${item.category}`)} · {t(`levels.${item.level}`)}
                        </p>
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
