'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  buildThemeShareUrl,
  createInitialTheme,
  decodeThemeShareToken,
  encodeThemeShareToken,
  FAVORITES_STORAGE_KEY,
  fromSavedRecord,
  generateThemeBatch,
  MAX_BATCH_COUNT,
  MAX_FAVORITES,
  MIN_BATCH_COUNT,
  rerollSingleDimension,
  THEME_CATEGORIES,
  themeShareHash,
  toSavedRecord,
  type GeneratedTheme,
  type LockState,
  type SavedThemeRecord,
  type ThemeFilter,
} from '@/utils/themeData';

const QUICK_COUNTS = [1, 3, 5, 10] as const;

type FeedbackKey =
  | null
  | 'copiedAll'
  | 'shareCopied'
  | 'shareError'
  | 'allLocked'
  | 'favoritesFull'
  | 'loadedShared';

function LockIcon({ locked }: { locked: boolean }) {
  return locked ? (
    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4zm2 6V6a2 2 0 10-4 0v2h4z"
        clipRule="evenodd"
      />
    </svg>
  ) : (
    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 8V6a3 3 0 015.83-1M5 8h10a1.5 1.5 0 011.5 1.5v6A1.5 1.5 0 0115 17H5a1.5 1.5 0 01-1.5-1.5v-6A1.5 1.5 0 015 8z" />
    </svg>
  );
}

function RerollIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 10a5.5 5.5 0 019.38-3.89L15.5 7.5M15.5 4v3.5H12M15.5 10a5.5 5.5 0 01-9.38 3.89L4.5 12.5M4.5 16v-3.5H8"
      />
    </svg>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className="w-4 h-4 shrink-0"
      viewBox="0 0 20 20"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.36 4.18a1 1 0 00.95.69h4.4c.97 0 1.37 1.24.59 1.81l-3.56 2.59a1 1 0 00-.36 1.12l1.36 4.18c.3.92-.75 1.69-1.54 1.12l-3.56-2.59a1 1 0 00-1.18 0l-3.56 2.59c-.78.57-1.84-.2-1.54-1.12l1.36-4.18a1 1 0 00-.36-1.12L1.75 9.61c-.78-.57-.38-1.81.59-1.81h4.4a1 1 0 00.95-.69l1.36-4.18z"
      />
    </svg>
  );
}

export function RandomThemeGenerator() {
  const t = useTranslations('tools.randomThemeGenerator.ui');

  const [filter, setFilter] = useState<ThemeFilter>('all');
  const [count, setCount] = useState<number>(3);
  const [locks, setLocks] = useState<LockState>({ core: false, mood: false, palette: false });
  const [themes, setThemes] = useState<GeneratedTheme[]>(() => [createInitialTheme()]);
  const [favorites, setFavorites] = useState<SavedThemeRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'results' | 'favorites'>('results');
  const [feedback, setFeedback] = useState<FeedbackKey>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const showTempFeedback = useCallback((key: FeedbackKey) => {
    setFeedback(key);
    if (!key) return;
    window.setTimeout(() => {
      setFeedback((prev) => (prev === key ? null : prev));
    }, 2600);
  }, []);

  const showCopiedKey = useCallback((key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  }, []);

  // 客户端初始化：读取隐私 Hash 分享状态与本地收藏清单，否则用 Web Crypto 生成首批 3 条
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item): item is SavedThemeRecord =>
              Boolean(item) &&
              typeof item === 'object' &&
              typeof (item as SavedThemeRecord).uid === 'string' &&
              typeof (item as SavedThemeRecord).coreId === 'string' &&
              typeof (item as SavedThemeRecord).moodId === 'string' &&
              typeof (item as SavedThemeRecord).paletteId === 'string' &&
              Array.isArray((item as SavedThemeRecord).paletteHexes)
          );
          setFavorites(valid.slice(0, MAX_FAVORITES));
        }
      }
    } catch {
      // 忽略受限环境下的 localStorage 读取错误
    }

    const token = themeShareHash.read();
    if (token) {
      const shared = decodeThemeShareToken(token);
      if (shared) {
        setFilter(shared.filter);
        setCount(shared.count);
        setLocks(shared.locks);
        setThemes(shared.themes);
        themeShareHash.remember(token);
        showTempFeedback('loadedShared');
        return;
      }
      themeShareHash.forget();
    }

    setThemes(
      generateThemeBatch({
        filter: 'all',
        count: 3,
        locks: { core: false, mood: false, palette: false },
      })
    );
  }, [showTempFeedback]);

  const persistFavorites = useCallback((next: SavedThemeRecord[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 忽略写入异常
    }
  }, []);

  const favoriteUids = useMemo(() => new Set(favorites.map((item) => item.uid)), [favorites]);
  const anyLocked = locks.core || locks.mood || locks.palette;
  const allLocked = locks.core && locks.mood && locks.palette;

  const formatThemeLine = useCallback(
    (item: GeneratedTheme): string => {
      const cat = t(`categories.${item.category}`);
      const hexList = item.palette.hexes.join(', ');
      return `[${cat}] ${item.core.title} | ${item.mood.label} (${item.mood.eraTag}) | ${item.palette.name}: ${hexList}`;
    },
    [t]
  );

  const handleGenerate = useCallback(
    (nextFilter: ThemeFilter = filter, nextCount: number = count, nextLocks: LockState = locks) => {
      if (nextLocks.core && nextLocks.mood && nextLocks.palette) {
        showTempFeedback('allLocked');
        return;
      }
      const anchor = themes[0] ?? null;
      const batch = generateThemeBatch({
        filter: nextFilter,
        count: nextCount,
        locks: nextLocks,
        anchor,
      });
      setThemes(batch);
      setActiveTab('results');
      themeShareHash.forget();
    },
    [count, filter, locks, showTempFeedback, themes]
  );

  const handleFilterChange = (nextFilter: ThemeFilter) => {
    setFilter(nextFilter);
    const shouldReleaseCore =
      locks.core &&
      nextFilter !== 'all' &&
      themes[0] &&
      themes[0].core.category !== nextFilter;
    const nextLocks = shouldReleaseCore ? { ...locks, core: false } : locks;
    if (shouldReleaseCore) setLocks(nextLocks);
    handleGenerate(nextFilter, count, nextLocks);
  };

  const handleCountChange = (nextCount: number) => {
    const clamped = Math.max(MIN_BATCH_COUNT, Math.min(MAX_BATCH_COUNT, nextCount));
    setCount(clamped);
    if (!allLocked) {
      handleGenerate(filter, clamped, locks);
    }
  };

  const toggleLock = (dimension: keyof LockState) => {
    setLocks((prev) => ({ ...prev, [dimension]: !prev[dimension] }));
  };

  const handleUnlockAll = () => {
    setLocks({ core: false, mood: false, palette: false });
  };

  const handleRerollCardDimension = (index: number, dimension: 'core' | 'mood' | 'palette') => {
    if (locks[dimension]) return;
    setThemes((prev) =>
      prev.map((item, idx) =>
        idx === index ? rerollSingleDimension(item, dimension, filter) : item
      )
    );
    themeShareHash.forget();
  };

  const handleToggleFavorite = (theme: GeneratedTheme) => {
    if (favoriteUids.has(theme.uid)) {
      persistFavorites(favorites.filter((item) => item.uid !== theme.uid));
      return;
    }
    if (favorites.length >= MAX_FAVORITES) {
      showTempFeedback('favoritesFull');
      return;
    }
    persistFavorites([toSavedRecord(theme), ...favorites]);
  };

  const handleRemoveFavorite = (uid: string) => {
    persistFavorites(favorites.filter((item) => item.uid !== uid));
  };

  const handleClearFavorites = () => {
    persistFavorites([]);
  };

  const handleLoadFavoriteToMixer = (record: SavedThemeRecord) => {
    const restored = fromSavedRecord(record);
    if (!restored) return;
    setThemes([restored, ...themes.filter((item) => item.uid !== restored.uid).slice(0, count - 1)]);
    setActiveTab('results');
  };

  const getExportThemes = useCallback((): GeneratedTheme[] => {
    if (activeTab === 'favorites') {
      return favorites
        .map(fromSavedRecord)
        .filter((item): item is GeneratedTheme => item !== null);
    }
    return themes;
  }, [activeTab, favorites, themes]);

  const handleCopyAll = async () => {
    const list = getExportThemes();
    if (list.length === 0) return;
    const text = list.map((item, i) => `${i + 1}. ${formatThemeLine(item)}`).join('\n');
    const ok = await copyText(text);
    if (ok) showTempFeedback('copiedAll');
  };

  const handleCopySingle = async (item: GeneratedTheme) => {
    const ok = await copyText(formatThemeLine(item));
    if (ok) showCopiedKey(`card-${item.uid}`);
  };

  const handleCopyHex = async (hex: string, key: string) => {
    const ok = await copyText(hex);
    if (ok) showCopiedKey(key);
  };

  const handleExportTxt = () => {
    const list = getExportThemes();
    if (list.length === 0) return;
    const lines = list.map((item, i) => {
      const cat = t(`categories.${item.category}`);
      return [
        `${i + 1}. ${item.core.title} [${cat}]`,
        `   ${t('dimCore')}: ${item.core.spark}`,
        `   ${t('dimMood')}: ${item.mood.label} (${item.mood.eraTag}) — ${item.mood.toneHint}`,
        `   ${t('dimPalette')}: ${item.palette.name} (${item.palette.hexes.join(', ')})`,
      ].join('\n');
    });
    downloadText('random-themes.txt', lines.join('\n\n'), 'text/plain');
  };

  const handleExportCsv = () => {
    const list = getExportThemes();
    if (list.length === 0) return;
    const headers = [
      t('csvCategory'),
      t('csvCoreTheme'),
      t('csvCreativeAngle'),
      t('csvMoodEra'),
      t('csvEraTag'),
      t('csvPaletteName'),
      t('csvHexCodes'),
    ].map(csvCell);

    const rows = list.map((item) =>
      [
        t(`categories.${item.category}`),
        item.core.title,
        item.core.spark,
        item.mood.label,
        item.mood.eraTag,
        item.palette.name,
        item.palette.hexes.join(' '),
      ]
        .map(csvCell)
        .join(',')
    );
    downloadText('random-themes.csv', [headers.join(','), ...rows].join('\n'), 'text/csv');
  };

  const handleShareLink = async () => {
    const token = encodeThemeShareToken({ filter, count, locks, themes });
    if (!token) {
      showTempFeedback('shareError');
      return;
    }
    themeShareHash.remember(token);
    const ok = await copyText(buildThemeShareUrl(token));
    showTempFeedback(ok ? 'shareCopied' : 'shareError');
  };

  const primaryAnchor = themes[0];

  return (
    <div className="space-y-6 min-w-0">
      {/* 控制面板卡片 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* 1. 六大场景筛选 */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
              {t('categoryLabel')}
            </span>
            <span dir="auto" className="text-xs text-neutral-500 break-words">
              {t('poolSummary')}
            </span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('categoryLabel')}>
            {(['all', ...THEME_CATEGORIES] as const).map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                    active
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300'
                  }`}
                >
                  {t(`categories.${cat}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. 三维锁定混搭控制台 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('lockEngineTitle')}
              </p>
              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {t('lockEngineHint')}
              </p>
            </div>
            {anyLocked && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2 shrink-0"
              >
                {t('unlockAllButton')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0">
            {(
              [
                {
                  key: 'core' as const,
                  label: t('dimCore'),
                  value: primaryAnchor?.core.title ?? '',
                },
                {
                  key: 'mood' as const,
                  label: t('dimMood'),
                  value: primaryAnchor ? `${primaryAnchor.mood.label} · ${primaryAnchor.mood.eraTag}` : '',
                },
                {
                  key: 'palette' as const,
                  label: t('dimPalette'),
                  value: primaryAnchor?.palette.name ?? '',
                },
              ] as const
            ).map((slot) => {
              const locked = locks[slot.key];
              return (
                <button
                  key={slot.key}
                  type="button"
                  aria-pressed={locked}
                  onClick={() => toggleLock(slot.key)}
                  className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-start transition-colors min-w-0 ${
                    locked
                      ? 'border-amber-400 bg-amber-50 text-amber-950'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 truncate">
                      {slot.label}
                    </div>
                    <div dir="auto" className="mt-0.5 text-xs sm:text-sm font-medium text-neutral-900 truncate">
                      {slot.value}
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                      locked
                        ? 'bg-amber-200/80 text-amber-950'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    <LockIcon locked={locked} />
                    {locked ? t('lockedTag') : t('unlockedTag')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. 数量选择与主操作栏 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1 min-w-0">
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="theme-count-input"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800 break-words"
            >
              {t('countLabel', { max: MAX_BATCH_COUNT })}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label={t('decreaseCountAria')}
                  disabled={count <= MIN_BATCH_COUNT}
                  onClick={() => handleCountChange(count - 1)}
                  className="px-2.5 py-1.5 text-sm font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                >
                  −
                </button>
                <input
                  id="theme-count-input"
                  type="number"
                  dir="ltr"
                  min={MIN_BATCH_COUNT}
                  max={MAX_BATCH_COUNT}
                  value={count}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) handleCountChange(parsed);
                  }}
                  className="w-12 py-1.5 text-center text-sm font-semibold text-neutral-900 tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={t('increaseCountAria')}
                  disabled={count >= MAX_BATCH_COUNT}
                  onClick={() => handleCountChange(count + 1)}
                  className="px-2.5 py-1.5 text-sm font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_COUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    dir="ltr"
                    onClick={() => handleCountChange(preset)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                      count === preset
                        ? 'bg-primary-50 text-primary-700 border-primary-300'
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => handleGenerate()}
              className="btn btn-primary px-5 py-2.5 text-sm font-semibold shadow-sm"
            >
              {count === 1 ? t('generateOneButton') : t('generateBatchButton', { count })}
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('shareLinkButton')}
            </button>
          </div>
        </div>

        {/* 状态提示横幅 */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            dir="auto"
            className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium break-words ${
              feedback === 'allLocked' || feedback === 'favoritesFull' || feedback === 'shareError'
                ? 'bg-amber-50 text-amber-900 border border-amber-200'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
            }`}
          >
            {feedback === 'copiedAll' && t('feedbackCopiedAll')}
            {feedback === 'shareCopied' && t('feedbackShareCopied')}
            {feedback === 'shareError' && t('feedbackShareError')}
            {feedback === 'allLocked' && t('feedbackAllLocked')}
            {feedback === 'favoritesFull' && t('feedbackFavoritesFull', { max: MAX_FAVORITES })}
            {feedback === 'loadedShared' && t('feedbackLoadedShared')}
          </div>
        )}
      </div>

      {/* 结果 / 收藏标签页与导出栏 */}
      <div className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('results')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'results'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('resultsTab', { count: themes.length })}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('favoritesTab', { count: favorites.length })}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={getExportThemes().length === 0}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
            >
              {t('copyAllButton')}
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              disabled={getExportThemes().length === 0}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
            >
              {t('exportTxtButton')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={getExportThemes().length === 0}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
            >
              {t('exportCsvButton')}
            </button>
            {activeTab === 'favorites' && favorites.length > 0 && (
              <button
                type="button"
                onClick={handleClearFavorites}
                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs sm:text-sm font-medium text-rose-700 hover:bg-rose-100"
              >
                {t('clearFavoritesButton')}
              </button>
            )}
          </div>
        </div>

        {/* 抽选结果列表 */}
        {activeTab === 'results' ? (
          <div className="space-y-4 min-w-0" aria-live="polite">
            {themes.map((item, idx) => {
              const isSaved = favoriteUids.has(item.uid);
              const isCardCopied = copiedKey === `card-${item.uid}`;
              const isPrimary = idx === 0;
              return (
                <article
                  key={`${item.uid}-${idx}`}
                  className="card p-4 sm:p-5 bg-white space-y-4 min-w-0"
                >
                  {/* 卡片顶栏 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-flex items-center justify-center rounded-md bg-primary-600 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                      >
                        #{idx + 1}
                      </span>
                      <span
                        dir="auto"
                        className="inline-flex items-center rounded-md bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 break-words"
                      >
                        {t(`categories.${item.category}`)}
                      </span>
                      {isPrimary && anyLocked && (
                        <span
                          dir="auto"
                          className="inline-flex items-center rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                        >
                          {t('anchorBadge')}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        onClick={() => handleToggleFavorite(item)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          isSaved
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        <StarIcon filled={isSaved} />
                        <span>{isSaved ? t('savedButton') : t('saveButton')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopySingle(item)}
                        className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        {isCardCopied ? t('copiedShort') : t('copyButton')}
                      </button>
                    </div>
                  </div>

                  {/* 三栏结构：核心主题 + 时代/氛围基调 + 主视觉色板 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
                    {/* 栏 1：核心主题 */}
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 min-w-0 ${
                        locks.core && isPrimary
                          ? 'border-amber-300 bg-amber-50/40'
                          : 'border-neutral-200 bg-neutral-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                          {t('dimCore')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {isPrimary && (
                            <button
                              type="button"
                              aria-pressed={locks.core}
                              aria-label={locks.core ? t('unlockDimAria', { dim: t('dimCore') }) : t('lockDimAria', { dim: t('dimCore') })}
                              onClick={() => toggleLock('core')}
                              className={`p-1 rounded-md border transition-colors ${
                                locks.core
                                  ? 'border-amber-300 bg-amber-100 text-amber-900'
                                  : 'border-neutral-200 bg-white text-neutral-500 hover:text-neutral-800'
                              }`}
                            >
                              <LockIcon locked={locks.core} />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={locks.core}
                            aria-label={t('rerollDimAria', { dim: t('dimCore') })}
                            onClick={() => handleRerollCardDimension(idx, 'core')}
                            className="p-1 rounded-md border border-neutral-200 bg-white text-neutral-500 hover:text-primary-700 hover:border-primary-300 disabled:opacity-35"
                          >
                            <RerollIcon />
                          </button>
                        </div>
                      </div>
                      <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words leading-snug">
                        {item.core.title}
                      </h3>
                      <p dir="auto" className="text-xs leading-relaxed text-neutral-600 break-words">
                        {item.core.spark}
                      </p>
                    </div>

                    {/* 栏 2：时代/氛围基调 */}
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 min-w-0 ${
                        locks.mood && isPrimary
                          ? 'border-amber-300 bg-amber-50/40'
                          : 'border-neutral-200 bg-neutral-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                          {t('dimMood')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {isPrimary && (
                            <button
                              type="button"
                              aria-pressed={locks.mood}
                              aria-label={locks.mood ? t('unlockDimAria', { dim: t('dimMood') }) : t('lockDimAria', { dim: t('dimMood') })}
                              onClick={() => toggleLock('mood')}
                              className={`p-1 rounded-md border transition-colors ${
                                locks.mood
                                  ? 'border-amber-300 bg-amber-100 text-amber-900'
                                  : 'border-neutral-200 bg-white text-neutral-500 hover:text-neutral-800'
                              }`}
                            >
                              <LockIcon locked={locks.mood} />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={locks.mood}
                            aria-label={t('rerollDimAria', { dim: t('dimMood') })}
                            onClick={() => handleRerollCardDimension(idx, 'mood')}
                            className="p-1 rounded-md border border-neutral-200 bg-white text-neutral-500 hover:text-primary-700 hover:border-primary-300 disabled:opacity-35"
                          >
                            <RerollIcon />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p dir="auto" className="text-base font-bold text-neutral-900 break-words leading-snug">
                          {item.mood.label}
                        </p>
                        <span
                          dir="auto"
                          className="inline-flex rounded-full bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                        >
                          {item.mood.eraTag}
                        </span>
                      </div>
                      <p dir="auto" className="text-xs leading-relaxed text-neutral-600 break-words">
                        {item.mood.toneHint}
                      </p>
                    </div>

                    {/* 栏 3：主视觉色板（HEX 色块预览，点击复制色码） */}
                    <div
                      className={`rounded-xl border p-3.5 space-y-2.5 min-w-0 ${
                        locks.palette && isPrimary
                          ? 'border-amber-300 bg-amber-50/40'
                          : 'border-neutral-200 bg-neutral-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                          {t('dimPalette')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {isPrimary && (
                            <button
                              type="button"
                              aria-pressed={locks.palette}
                              aria-label={locks.palette ? t('unlockDimAria', { dim: t('dimPalette') }) : t('lockDimAria', { dim: t('dimPalette') })}
                              onClick={() => toggleLock('palette')}
                              className={`p-1 rounded-md border transition-colors ${
                                locks.palette
                                  ? 'border-amber-300 bg-amber-100 text-amber-900'
                                  : 'border-neutral-200 bg-white text-neutral-500 hover:text-neutral-800'
                              }`}
                            >
                              <LockIcon locked={locks.palette} />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={locks.palette}
                            aria-label={t('rerollDimAria', { dim: t('dimPalette') })}
                            onClick={() => handleRerollCardDimension(idx, 'palette')}
                            className="p-1 rounded-md border border-neutral-200 bg-white text-neutral-500 hover:text-primary-700 hover:border-primary-300 disabled:opacity-35"
                          >
                            <RerollIcon />
                          </button>
                        </div>
                      </div>
                      <p dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                        {item.palette.name}
                      </p>
                      <div className="grid grid-cols-2 gap-1.5 min-w-0">
                        {item.palette.hexes.map((hex) => {
                          const swatchKey = `${item.uid}-${idx}-${hex}`;
                          const copied = copiedKey === swatchKey;
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => handleCopyHex(hex, swatchKey)}
                              title={t('copyHexTitle', { hex })}
                              className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white p-1.5 hover:border-primary-300 transition-colors min-w-0"
                            >
                              <span
                                className="w-5 h-5 rounded-md border border-black/10 shrink-0"
                                style={{ backgroundColor: hex }}
                                aria-hidden="true"
                              />
                              <span
                                dir="ltr"
                                className="text-[11px] font-mono font-medium text-neutral-700 truncate tabular-nums"
                              >
                                {copied ? t('copiedShort') : hex}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* 收藏清单面板 */
          <div className="space-y-3 min-w-0" aria-live="polite">
            {favorites.length === 0 ? (
              <div className="card p-6 bg-white text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('favoritesEmpty', { max: MAX_FAVORITES })}
                </p>
              </div>
            ) : (
              favorites.map((fav) => (
                <article
                  key={fav.uid}
                  className="card p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        dir="auto"
                        className="inline-flex rounded-md bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700"
                      >
                        {t(`categories.${fav.category}`)}
                      </span>
                      <span dir="auto" className="text-sm font-bold text-neutral-900 break-words">
                        {fav.coreTitle}
                      </span>
                    </div>
                    <p dir="auto" className="text-xs text-neutral-600 break-words">
                      {fav.moodLabel} ({fav.moodEraTag}) · {fav.paletteName}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5" dir="ltr">
                      {fav.paletteHexes.map((hex) => (
                        <span
                          key={hex}
                          className="inline-flex items-center gap-1 rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono text-neutral-700"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-sm border border-black/10"
                            style={{ backgroundColor: hex }}
                            aria-hidden="true"
                          />
                          {hex}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadFavoriteToMixer(fav)}
                      className="px-2.5 py-1.5 rounded-lg border border-primary-200 bg-primary-50 text-xs font-medium text-primary-700 hover:bg-primary-100"
                    >
                      {t('loadToMixerButton')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(fav.uid)}
                      className="px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                    >
                      {t('removeButton')}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
