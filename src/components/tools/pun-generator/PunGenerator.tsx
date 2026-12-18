'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';
import {
  PUN_CATEGORIES,
  PUN_ITEMS,
  type PunCategoryFilter,
  type PunItem,
  type PunType,
} from '@/utils/punData';

type ListTab = 'history' | 'favorites';

const FAVORITES_STORAGE_KEY = 'punGenerator.favorites.v1';

const CATEGORY_FILTERS: readonly PunCategoryFilter[] = ['all', ...PUN_CATEGORIES];

const TYPE_BADGE_CLASS: Record<PunType, string> = {
  homophonic: 'bg-sky-50 text-sky-700 border-sky-200',
  homographic: 'bg-violet-50 text-violet-700 border-violet-200',
  compound: 'bg-amber-50 text-amber-800 border-amber-200',
  paronomasia: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function getPoolByCategory(category: PunCategoryFilter): PunItem[] {
  if (category === 'all') return [...PUN_ITEMS];
  return PUN_ITEMS.filter((item) => item.category === category);
}

export function PunGenerator() {
  const t = useTranslations('tools.punGenerator.ui');

  const [category, setCategory] = useState<PunCategoryFilter>('all');
  const [spoilerMode, setSpoilerMode] = useState<boolean>(true);
  const [deck, setDeck] = useState<PunItem[]>(() => {
    const initial = getPoolByCategory('all');
    return initial.slice(1);
  });
  const [currentPun, setCurrentPun] = useState<PunItem>(() => PUN_ITEMS[0]);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [history, setHistory] = useState<PunItem[]>([PUN_ITEMS[0]]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<ListTab>('history');
  const [copiedCurrent, setCopiedCurrent] = useState<boolean>(false);
  const [deckCompleted, setDeckCompleted] = useState<boolean>(false);

  const punById = useMemo(() => {
    const map = new Map<number, PunItem>();
    for (const item of PUN_ITEMS) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<PunCategoryFilter, number> = {
      all: PUN_ITEMS.length,
      food: 0,
      animals: 0,
      science: 0,
      office: 0,
      music: 0,
      party: 0,
    };
    for (const item of PUN_ITEMS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  // 客户端挂载后用 Web Crypto 洗牌初始化牌堆并读取本地收藏
  useEffect(() => {
    const shuffled = shuffle(getPoolByCategory('all'));
    const [first, ...rest] = shuffled;
    if (first) {
      setCurrentPun(first);
      setDeck(rest);
      setHistory([first]);
      setIsRevealed(false);
      setDeckCompleted(false);
    }

    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = parsed.filter(
            (id): id is number => typeof id === 'number' && punById.has(id)
          );
          setFavoriteIds(validIds);
        }
      }
    } catch {
      // 忽略隐私模式或禁用存储时的错误
    }
  }, [punById]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // 忽略存储写入异常
    }
  }, [favoriteIds]);

  const categoryLabel = useCallback(
    (cat: PunCategoryFilter): string => t(`categories.${cat}`),
    [t]
  );

  const typeLabel = useCallback((type: PunType): string => t(`types.${type}`), [t]);

  const startFreshDeck = useCallback((nextCategory: PunCategoryFilter, keepHistory: boolean) => {
    const shuffled = shuffle(getPoolByCategory(nextCategory));
    const [first, ...rest] = shuffled;
    setCategory(nextCategory);
    setDeck(rest);
    setDeckCompleted(false);
    setIsRevealed(false);
    setCopiedCurrent(false);
    if (first) {
      setCurrentPun(first);
      setHistory((prev) =>
        keepHistory ? [first, ...prev.filter((item) => item.id !== first.id)] : [first]
      );
    }
  }, []);

  const handleSelectCategory = (nextCategory: PunCategoryFilter) => {
    if (nextCategory === category) return;
    startFreshDeck(nextCategory, true);
  };

  const handleNextPun = () => {
    setCopiedCurrent(false);
    if (deck.length === 0) {
      const reshuffled = shuffle(getPoolByCategory(category));
      // 尽量避免洗牌后首张与当前重复
      if (reshuffled.length > 1 && reshuffled[0].id === currentPun.id) {
        [reshuffled[0], reshuffled[1]] = [reshuffled[1], reshuffled[0]];
      }
      const [first, ...rest] = reshuffled;
      if (first) {
        setCurrentPun(first);
        setDeck(rest);
        setDeckCompleted(false);
        setIsRevealed(false);
        setHistory((prev) => [first, ...prev.filter((item) => item.id !== first.id)]);
      }
      return;
    }

    const [next, ...rest] = deck;
    setCurrentPun(next);
    setDeck(rest);
    setIsRevealed(false);
    setDeckCompleted(rest.length === 0);
    setHistory((prev) => [next, ...prev.filter((item) => item.id !== next.id)]);
  };

  const handleResetDeck = () => {
    startFreshDeck(category, false);
  };

  const handleToggleFavorite = (id: number) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]));
  };

  const handleToggleSpoilerMode = () => {
    setSpoilerMode((prev) => {
      const next = !prev;
      if (!next) {
        setIsRevealed(true);
      } else {
        setIsRevealed(false);
      }
      return next;
    });
  };

  const handleCopyCurrent = async () => {
    const text = `${currentPun.setup}\n${currentPun.punchline}\n(${currentPun.note})`;
    const ok = await copyText(text);
    setCopiedCurrent(ok);
    window.setTimeout(() => setCopiedCurrent(false), 2000);
  };

  const handleLoadFromList = (item: PunItem) => {
    setCurrentPun(item);
    setIsRevealed(!spoilerMode);
    setCopiedCurrent(false);
  };

  const favoritePuns = useMemo(
    () => favoriteIds.map((id) => punById.get(id)).filter((item): item is PunItem => Boolean(item)),
    [favoriteIds, punById]
  );

  const activeItems = activeTab === 'favorites' ? favoritePuns : history;
  const exportItems = activeItems.length > 0 ? activeItems : [currentPun];

  const buildExportText = useCallback(() => {
    return exportItems
      .map(
        (item, index) =>
          `${index + 1}. [${categoryLabel(item.category)} | ${typeLabel(item.type)}]\n${item.setup}\n${item.punchline}\n${t('notePrefix')}: ${item.note}`
      )
      .join('\n\n');
  }, [exportItems, categoryLabel, typeLabel, t]);

  const buildExportCsv = useCallback(() => {
    const header = [
      t('csvIndex'),
      t('csvCategory'),
      t('csvType'),
      t('csvSetup'),
      t('csvPunchline'),
      t('csvNote'),
    ]
      .map(csvCell)
      .join(',');

    const rows = exportItems.map((item, idx) =>
      [
        String(idx + 1),
        categoryLabel(item.category),
        typeLabel(item.type),
        item.setup,
        item.punchline,
        item.note,
      ]
        .map(csvCell)
        .join(',')
    );

    return [header, ...rows].join('\n');
  }, [exportItems, categoryLabel, typeLabel, t]);

  const showAnswer = !spoilerMode || isRevealed;
  const isCurrentFavorite = favoriteIds.includes(currentPun.id);
  const totalInCategory = categoryCounts[category];

  return (
    <div className="space-y-6 min-w-0">
      {/* 主题筛选与模式控制区 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
              {t('categoryLabel')}
            </span>
            <span
              dir="auto"
              className="text-xs font-medium text-neutral-500 tabular-nums break-words"
            >
              {t('remainingLabel', { remaining: deck.length, total: totalInCategory })}
            </span>
          </div>

          <div
            role="group"
            aria-label={t('categoryLabel')}
            className="flex flex-wrap gap-2 min-w-0"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const isSelected = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectCategory(cat)}
                  className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors break-words ${
                    isSelected
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60'
                  }`}
                >
                  <span dir="auto">{categoryLabel(cat)}</span>
                  <span
                    dir="ltr"
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white text-neutral-500'
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 悬念遮盖模式与主操作条 */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-100 min-w-0">
          <button
            type="button"
            role="switch"
            aria-checked={spoilerMode}
            onClick={handleToggleSpoilerMode}
            className="inline-flex max-w-full items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 transition-colors"
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                spoilerMode ? 'bg-primary-600' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                  spoilerMode ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
            <span dir="auto" className="text-start break-words">
              {spoilerMode ? t('spoilerOnLabel') : t('spoilerOffLabel')}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleNextPun}
              className="btn btn-primary text-sm py-2.5 px-5"
            >
              {deck.length === 0 ? t('reshuffleNextButton') : t('nextPunButton')}
            </button>
            <button
              type="button"
              onClick={handleResetDeck}
              className="btn btn-secondary text-sm py-2.5 px-4"
            >
              {t('resetDeckButton')}
            </button>
          </div>
        </div>
      </div>

      {/* 主双关语展示卡片 */}
      <div
        aria-live="polite"
        className="card p-5 sm:p-8 bg-gradient-to-br from-white via-white to-primary-50/40 border-primary-100 min-w-0 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700"
            >
              {categoryLabel(currentPun.category)}
            </span>
            <span
              dir="auto"
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TYPE_BADGE_CLASS[currentPun.type]}`}
            >
              {typeLabel(currentPun.type)}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-mono text-neutral-500 tabular-nums"
            >
              #{currentPun.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              aria-pressed={isCurrentFavorite}
              onClick={() => handleToggleFavorite(currentPun.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                isCurrentFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              <span aria-hidden="true">{isCurrentFavorite ? '★' : '☆'}</span>
              <span dir="auto">{isCurrentFavorite ? t('favoritedButton') : t('favoriteButton')}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              <span dir="auto">{copiedCurrent ? t('copied') : t('copyPunButton')}</span>
            </button>
          </div>
        </div>

        {/* Setup 铺垫句（英语双关语原句固定 LTR） */}
        <div className="space-y-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('setupLabel')}
            </p>
            <p
              dir="ltr"
              className="text-xl sm:text-2xl font-bold leading-snug text-neutral-900 text-start break-words"
            >
              {currentPun.setup}
            </p>
          </div>

          {/* Punchline 笑点与双关解析区 */}
          {showAnswer ? (
            <div className="rounded-xl border border-primary-200/80 bg-primary-50/60 p-4 sm:p-5 space-y-3 min-w-0">
              <div className="space-y-1 min-w-0">
                <p
                  dir="auto"
                  className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                >
                  {t('punchlineLabel')}
                </p>
                <p
                  dir="ltr"
                  className="text-lg sm:text-xl font-semibold text-primary-950 text-start break-words"
                >
                  {currentPun.punchline}
                </p>
              </div>
              <div className="pt-2.5 border-t border-primary-200/70 flex flex-wrap items-baseline gap-1.5 min-w-0 text-sm text-primary-900/90">
                <span dir="auto" className="font-semibold text-primary-800">
                  {t('notePrefix')}:
                </span>
                <span dir="ltr" className="break-words">
                  {currentPun.note}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-primary-300 bg-neutral-50/90 p-5 sm:p-6 text-center space-y-3 min-w-0">
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {t('spoilerHiddenHint')}
              </p>
              <button
                type="button"
                onClick={() => setIsRevealed(true)}
                className="btn btn-primary text-sm py-2.5 px-5"
              >
                {t('revealButton')}
              </button>
            </div>
          )}
        </div>

        {deckCompleted && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 break-words">
            <span dir="auto">{t('deckCompletedNotice')}</span>
          </div>
        )}
      </div>

      {/* 浏览历史与收藏夹面板 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1">
            <button
              type="button"
              aria-pressed={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                activeTab === 'history'
                  ? 'bg-white text-primary-700 shadow-sm font-medium'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <span dir="auto">
                {t('historyTab', { count: history.length })}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-white text-primary-700 shadow-sm font-medium'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <span dir="auto">
                {t('favoritesTab', { count: favoritePuns.length })}
              </span>
            </button>
          </div>

          <ResultToolbar
            getText={buildExportText}
            getCsv={buildExportCsv}
            fileName={activeTab === 'favorites' ? 'favorite_puns' : 'pun_history'}
            labels={{
              copy: t('copyAllButton'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        </div>

        {activeItems.length === 0 ? (
          <p dir="auto" className="text-sm text-neutral-500 py-4 text-center break-words">
            {activeTab === 'favorites' ? t('emptyFavorites') : t('emptyHistory')}
          </p>
        ) : (
          <ul className="divide-y divide-neutral-100 max-h-96 overflow-y-auto min-w-0">
            {activeItems.map((item) => {
              const isFav = favoriteIds.includes(item.id);
              const isActive = item.id === currentPun.id;
              return (
                <li
                  key={`${activeTab}-${item.id}`}
                  className={`py-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 min-w-0 ${
                    isActive ? 'bg-primary-50/40 -mx-2 px-2 rounded-lg' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadFromList(item)}
                    className="min-w-0 flex-1 text-start space-y-1 group"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        dir="auto"
                        className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600"
                      >
                        {categoryLabel(item.category)}
                      </span>
                      <span
                        dir="auto"
                        className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-500"
                      >
                        {typeLabel(item.type)}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="text-sm font-semibold text-neutral-900 group-hover:text-primary-700 break-words text-start"
                    >
                      {item.setup}
                    </p>
                    <p dir="ltr" className="text-sm text-neutral-600 break-words text-start">
                      {item.punchline}
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isFav}
                    aria-label={isFav ? t('favoritedButton') : t('favoriteButton')}
                    onClick={() => handleToggleFavorite(item.id)}
                    className={`self-start shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isFav
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
