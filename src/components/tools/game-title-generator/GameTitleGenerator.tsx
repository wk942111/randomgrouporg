'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  ALL_GAME_GENRES,
  generateGameTitleBatch,
  rerollSingleGameTitle,
  type GeneratedGameTitle,
  type GenreFilter,
  type KeywordPlacement,
  type SequelMode,
  type SlotLocks,
  type SubtitleMode,
} from '@/utils/gameTitleData';

const FAVORITES_STORAGE_KEY = 'gameTitleGenerator.favorites.v1';

const GENRE_BADGE_STYLES: Record<string, string> = {
  rpg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  roguelike: 'bg-rose-50 text-rose-700 border-rose-200',
  cozy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  scifi: 'bg-sky-50 text-sky-700 border-sky-200',
  horror: 'bg-neutral-100 text-neutral-800 border-neutral-300',
  puzzle: 'bg-amber-50 text-amber-800 border-amber-200',
  action: 'bg-orange-50 text-orange-700 border-orange-200',
  strategy: 'bg-slate-100 text-slate-700 border-slate-300',
  arcade: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  tabletop: 'bg-teal-50 text-teal-700 border-teal-200',
};

const LENGTH_TIER_STYLES: Record<string, string> = {
  compact: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  balanced: 'bg-primary-50 text-primary-700 border-primary-200',
  extended: 'bg-amber-50 text-amber-800 border-amber-200',
};

export function GameTitleGenerator() {
  const t = useTranslations('tools.gameTitleGenerator.ui');

  const [genre, setGenre] = useState<GenreFilter>('all');
  const [count, setCount] = useState<number>(16);
  const [keyword, setKeyword] = useState<string>('');
  const [keywordPlacement, setKeywordPlacement] = useState<KeywordPlacement>('auto');
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('mixed');
  const [sequelMode, setSequelMode] = useState<SequelMode>('none');

  const [prefixLockInput, setPrefixLockInput] = useState<string>('');
  const [prefixLocked, setPrefixLocked] = useState<boolean>(false);
  const [coreLockInput, setCoreLockInput] = useState<string>('');
  const [coreLocked, setCoreLocked] = useState<boolean>(false);
  const [subtitleLockInput, setSubtitleLockInput] = useState<string>('');
  const [subtitleLocked, setSubtitleLocked] = useState<boolean>(false);

  const [results, setResults] = useState<GeneratedGameTitle[]>([]);
  const [favorites, setFavorites] = useState<GeneratedGameTitle[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedShortlist, setCopiedShortlist] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const activeLocks: SlotLocks = useMemo(
    () => ({
      prefix: prefixLocked && prefixLockInput.trim() ? prefixLockInput.trim() : null,
      core: coreLocked && coreLockInput.trim() ? coreLockInput.trim() : null,
      subtitle: subtitleLocked && subtitleLockInput.trim() ? subtitleLockInput.trim() : null,
    }),
    [prefixLocked, prefixLockInput, coreLocked, coreLockInput, subtitleLocked, subtitleLockInput]
  );

  const activeLockCount =
    (activeLocks.prefix ? 1 : 0) + (activeLocks.core ? 1 : 0) + (activeLocks.subtitle ? 1 : 0);

  const currentOptions = useMemo(
    () => ({
      genre,
      count,
      keyword,
      keywordPlacement,
      subtitleMode,
      sequelMode,
      locks: activeLocks,
    }),
    [genre, count, keyword, keywordPlacement, subtitleMode, sequelMode, activeLocks]
  );

  // 初始化：读取本地收藏夹并自动生成首批候选标题
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavorites(parsed.slice(0, 60));
        }
      }
    } catch {
      // 忽略无效本地存储
    }
    setResults(
      generateGameTitleBatch({
        genre: 'all',
        count: 16,
        keyword: '',
        keywordPlacement: 'auto',
        subtitleMode: 'mixed',
        sequelMode: 'none',
        locks: { prefix: null, core: null, subtitle: null },
      })
    );
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // 忽略本地配额限制
    }
  }, [favorites, hydrated]);

  const favoriteTitleSet = useMemo(
    () => new Set(favorites.map((item) => item.fullTitle.toLowerCase())),
    [favorites]
  );

  const handleGenerate = () => {
    setResults(generateGameTitleBatch(currentOptions));
  };

  const handleReset = () => {
    setGenre('all');
    setCount(16);
    setKeyword('');
    setKeywordPlacement('auto');
    setSubtitleMode('mixed');
    setSequelMode('none');
    setPrefixLockInput('');
    setPrefixLocked(false);
    setCoreLockInput('');
    setCoreLocked(false);
    setSubtitleLockInput('');
    setSubtitleLocked(false);
    setResults(
      generateGameTitleBatch({
        genre: 'all',
        count: 16,
        keyword: '',
        keywordPlacement: 'auto',
        subtitleMode: 'mixed',
        sequelMode: 'none',
        locks: { prefix: null, core: null, subtitle: null },
      })
    );
  };

  const handleClearLocks = () => {
    setPrefixLocked(false);
    setCoreLocked(false);
    setSubtitleLocked(false);
    setPrefixLockInput('');
    setCoreLockInput('');
    setSubtitleLockInput('');
  };

  const handleRerollCard = (targetId: string) => {
    setResults((prev) =>
      prev.map((item) =>
        item.id === targetId ? rerollSingleGameTitle(item, currentOptions) : item
      )
    );
  };

  const handleToggleLockFromCard = (slot: 'prefix' | 'core' | 'subtitle', value: string) => {
    if (!value) return;
    if (slot === 'prefix') {
      if (prefixLocked && prefixLockInput.toLowerCase() === value.toLowerCase()) {
        setPrefixLocked(false);
      } else {
        setPrefixLockInput(value);
        setPrefixLocked(true);
      }
    } else if (slot === 'core') {
      if (coreLocked && coreLockInput.toLowerCase() === value.toLowerCase()) {
        setCoreLocked(false);
      } else {
        setCoreLockInput(value);
        setCoreLocked(true);
      }
    } else {
      if (subtitleLocked && subtitleLockInput.toLowerCase() === value.toLowerCase()) {
        setSubtitleLocked(false);
      } else {
        setSubtitleLockInput(value);
        setSubtitleLocked(true);
        if (subtitleMode === 'off') {
          setSubtitleMode('always');
        }
      }
    }
  };

  const handleToggleFavorite = (item: GeneratedGameTitle) => {
    const key = item.fullTitle.toLowerCase();
    setFavorites((prev) => {
      const exists = prev.some((fav) => fav.fullTitle.toLowerCase() === key);
      if (exists) {
        return prev.filter((fav) => fav.fullTitle.toLowerCase() !== key);
      }
      return [item, ...prev].slice(0, 60);
    });
  };

  const handleCopySingle = async (item: GeneratedGameTitle) => {
    const ok = await copyText(item.fullTitle);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 1800);
    }
  };

  const formatListAsTxt = (items: readonly GeneratedGameTitle[]) =>
    items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.fullTitle} [${t(`genres.${item.genre}`)} · ${t(`moods.${item.moodKey}`)} · ${item.charLength} chars]`
      )
      .join('\n');

  const formatListAsCsv = (items: readonly GeneratedGameTitle[]) => {
    const header = [
      t('csvRank'),
      t('csvTitle'),
      t('csvMainTitle'),
      t('csvSubtitle'),
      t('csvGenre'),
      t('csvMood'),
      t('csvChars'),
      t('csvLengthTier'),
    ]
      .map(csvCell)
      .join(',');

    const rows = items.map((item, idx) =>
      [
        String(idx + 1),
        item.fullTitle,
        item.mainTitle,
        item.subtitleSlot,
        t(`genres.${item.genre}`),
        t(`moods.${item.moodKey}`),
        String(item.charLength),
        t(`tiers.${item.lengthTier}`),
      ]
        .map(csvCell)
        .join(',')
    );
    return [header, ...rows].join('\n');
  };

  const handleCopyShortlist = async () => {
    if (favorites.length === 0) return;
    const ok = await copyText(formatListAsTxt(favorites));
    if (ok) {
      setCopiedShortlist(true);
      window.setTimeout(() => setCopiedShortlist(false), 1800);
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* 控制面板 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
        {/* 1. 10 大题材筛选 */}
        <fieldset className="min-w-0 space-y-2.5">
          <legend className="block text-sm font-semibold text-neutral-800 break-words">
            {t('genreLabel')}
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={genre === 'all'}
              onClick={() => setGenre('all')}
              className={`max-w-full break-words rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                genre === 'all'
                  ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {t('genreAll')}
            </button>
            {ALL_GAME_GENRES.map((g) => {
              const active = genre === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGenre(g)}
                  className={`max-w-full break-words rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {t(`genres.${g}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. 自定义核心关键词 + 嵌入位置 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="game-title-keyword"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('keywordLabel')}
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <input
                id="game-title-keyword"
                type="text"
                dir="auto"
                maxLength={32}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t('keywordPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword('')}
                  className="shrink-0 rounded-lg border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                >
                  {t('clearKeyword')}
                </button>
              )}
            </div>
            <p className="text-xs text-neutral-500 break-words">{t('keywordHint')}</p>
          </div>

          <OptionToggle<KeywordPlacement>
            label={t('placementLabel')}
            value={keywordPlacement}
            onChange={setKeywordPlacement}
            options={[
              { value: 'auto', label: t('placementAuto') },
              { value: 'prefix', label: t('placementPrefix') },
              { value: 'core', label: t('placementCore') },
              { value: 'subtitle', label: t('placementSubtitle') },
            ]}
          />
        </div>

        {/* 3. 副标题开关 + 续作编号格式 + 批量生成数量 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0">
          <OptionToggle<SubtitleMode>
            label={t('subtitleModeLabel')}
            value={subtitleMode}
            onChange={setSubtitleMode}
            options={[
              { value: 'off', label: t('subtitleOff') },
              { value: 'mixed', label: t('subtitleMixed') },
              { value: 'always', label: t('subtitleAlways') },
            ]}
          />

          <OptionToggle<SequelMode>
            label={t('sequelModeLabel')}
            value={sequelMode}
            onChange={setSequelMode}
            options={[
              { value: 'none', label: t('sequelNone') },
              { value: 'roman', label: t('sequelRoman') },
              { value: 'numeric', label: t('sequelNumeric') },
              { value: 'edition', label: t('sequelEdition') },
            ]}
          />

          <div className="min-w-0 space-y-2">
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={setCount}
              min={12}
              max={24}
              step={1}
              hint={t('countHint')}
            />
            <div className="flex flex-wrap gap-1.5">
              {[12, 16, 20, 24].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  dir="ltr"
                  onClick={() => setCount(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                    count === preset
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. 词槽锁定工作室（前缀 / 核心 / 副标题独立锁定） */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('slotLockHeading')}
              </h3>
              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {t('slotLockHint')}
              </p>
            </div>
            {activeLockCount > 0 && (
              <button
                type="button"
                onClick={handleClearLocks}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
              >
                {t('clearLocksButton')} ({activeLockCount})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-w-0">
            {/* 前缀词槽 */}
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="slot-lock-prefix"
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('slotPrefixLabel')}
              </label>
              <div className="flex items-center gap-1.5 min-w-0">
                <input
                  id="slot-lock-prefix"
                  type="text"
                  dir="auto"
                  maxLength={28}
                  value={prefixLockInput}
                  onChange={(e) => {
                    setPrefixLockInput(e.target.value);
                    if (!e.target.value.trim()) setPrefixLocked(false);
                  }}
                  placeholder={t('slotPrefixPlaceholder')}
                  className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-neutral-900 outline-none focus:border-primary-500"
                />
                <button
                  type="button"
                  aria-pressed={prefixLocked}
                  disabled={!prefixLockInput.trim()}
                  onClick={() => setPrefixLocked((v) => !v)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
                    prefixLocked
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {prefixLocked ? t('lockedLabel') : t('lockLabel')}
                </button>
              </div>
            </div>

            {/* 核心词槽 */}
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="slot-lock-core"
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('slotCoreLabel')}
              </label>
              <div className="flex items-center gap-1.5 min-w-0">
                <input
                  id="slot-lock-core"
                  type="text"
                  dir="auto"
                  maxLength={28}
                  value={coreLockInput}
                  onChange={(e) => {
                    setCoreLockInput(e.target.value);
                    if (!e.target.value.trim()) setCoreLocked(false);
                  }}
                  placeholder={t('slotCorePlaceholder')}
                  className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-neutral-900 outline-none focus:border-primary-500"
                />
                <button
                  type="button"
                  aria-pressed={coreLocked}
                  disabled={!coreLockInput.trim()}
                  onClick={() => setCoreLocked((v) => !v)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
                    coreLocked
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {coreLocked ? t('lockedLabel') : t('lockLabel')}
                </button>
              </div>
            </div>

            {/* 副标题词槽 */}
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="slot-lock-subtitle"
                className="block text-xs font-medium text-neutral-700 break-words"
              >
                {t('slotSubtitleLabel')}
              </label>
              <div className="flex items-center gap-1.5 min-w-0">
                <input
                  id="slot-lock-subtitle"
                  type="text"
                  dir="auto"
                  maxLength={48}
                  value={subtitleLockInput}
                  onChange={(e) => {
                    setSubtitleLockInput(e.target.value);
                    if (!e.target.value.trim()) setSubtitleLocked(false);
                  }}
                  placeholder={t('slotSubtitlePlaceholder')}
                  className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-neutral-900 outline-none focus:border-primary-500"
                />
                <button
                  type="button"
                  aria-pressed={subtitleLocked}
                  disabled={!subtitleLockInput.trim()}
                  onClick={() => {
                    setSubtitleLocked((v) => !v);
                    if (subtitleMode === 'off') setSubtitleMode('always');
                  }}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
                    subtitleLocked
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {subtitleLocked ? t('lockedLabel') : t('lockLabel')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5. 生成与重置按钮 */}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleGenerate} className="btn btn-primary">
            {t('generateButton', { count })}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="btn border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
          >
            {t('resetButton')}
          </button>
        </div>
      </div>

      {/* 生成结果列表 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('resultsSummary', { count: results.length, favorites: favorites.length })}
            </p>
          </div>
          {results.length > 0 && (
            <ResultToolbar
              getText={() => formatListAsTxt(results)}
              getCsv={() => formatListAsCsv(results)}
              fileName="game-titles"
              labels={{
                copy: t('copyAll'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
          {results.map((item) => {
            const isFav = favoriteTitleSet.has(item.fullTitle.toLowerCase());
            const isPrefixLockedHere =
              prefixLocked && prefixLockInput.toLowerCase() === item.prefixSlot.toLowerCase();
            const isCoreLockedHere =
              coreLocked && coreLockInput.toLowerCase() === item.coreSlot.toLowerCase();
            const isSubLockedHere =
              subtitleLocked &&
              item.subtitleSlot.length > 0 &&
              subtitleLockInput.toLowerCase() === item.subtitleSlot.toLowerCase();

            return (
              <article
                key={item.id}
                className="rounded-xl border border-neutral-200 bg-neutral-50/40 p-3.5 sm:p-4 min-w-0 flex flex-col justify-between gap-3 hover:border-primary-300 transition-colors"
              >
                <div className="min-w-0 space-y-2.5">
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <h3
                      dir="auto"
                      className="text-base sm:text-lg font-bold text-neutral-900 break-words leading-snug min-w-0"
                    >
                      {item.fullTitle}
                    </h3>
                    <button
                      type="button"
                      aria-pressed={isFav}
                      aria-label={isFav ? t('unfavoriteAria') : t('favoriteAria')}
                      onClick={() => handleToggleFavorite(item)}
                      className={`shrink-0 rounded-lg border px-2 py-1 text-xs font-medium transition-colors ${
                        isFav
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                      }`}
                    >
                      {isFav ? `★ ${t('savedLabel')}` : `☆ ${t('saveLabel')}`}
                    </button>
                  </div>

                  {/* 题材、气质与字符长度标注 */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-medium ${
                        GENRE_BADGE_STYLES[item.genre] || 'bg-neutral-100 text-neutral-700 border-neutral-200'
                      }`}
                    >
                      {t(`genres.${item.genre}`)}
                    </span>
                    <span className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-neutral-700">
                      {t(`moods.${item.moodKey}`)}
                    </span>
                    <span
                      dir="ltr"
                      className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2 py-0.5 font-mono text-neutral-700 tabular-nums"
                    >
                      {t('charCount', { count: item.charLength })}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-medium ${
                        LENGTH_TIER_STYLES[item.lengthTier]
                      }`}
                    >
                      {t(`tiers.${item.lengthTier}`)}
                    </span>
                  </div>

                  {/* 点击锁定词槽芯片 */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleLockFromCard('prefix', item.prefixSlot)}
                      className={`max-w-full truncate rounded-md border px-2 py-0.5 transition-colors ${
                        isPrefixLockedHere
                          ? 'border-primary-500 bg-primary-50 text-primary-800 font-medium'
                          : 'border-dashed border-neutral-300 bg-white text-neutral-600 hover:border-primary-400'
                      }`}
                    >
                      {t('chipPrefix')}: {item.prefixSlot}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleLockFromCard('core', item.coreSlot)}
                      className={`max-w-full truncate rounded-md border px-2 py-0.5 transition-colors ${
                        isCoreLockedHere
                          ? 'border-primary-500 bg-primary-50 text-primary-800 font-medium'
                          : 'border-dashed border-neutral-300 bg-white text-neutral-600 hover:border-primary-400'
                      }`}
                    >
                      {t('chipCore')}: {item.coreSlot}
                    </button>
                    {item.subtitleSlot && (
                      <button
                        type="button"
                        onClick={() => handleToggleLockFromCard('subtitle', item.subtitleSlot)}
                        className={`max-w-full truncate rounded-md border px-2 py-0.5 transition-colors ${
                          isSubLockedHere
                            ? 'border-primary-500 bg-primary-50 text-primary-800 font-medium'
                            : 'border-dashed border-neutral-300 bg-white text-neutral-600 hover:border-primary-400'
                        }`}
                      >
                        {t('chipSubtitle')}: {item.subtitleSlot}
                      </button>
                    )}
                  </div>
                </div>

                {/* 卡片底部操作 */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-neutral-200/70">
                  <button
                    type="button"
                    onClick={() => handleRerollCard(item.id)}
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    {t('rerollCard')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySingle(item)}
                    className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100"
                  >
                    {copiedId === item.id ? t('copied') : t('copySingle')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 收藏夹立项对比面板 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('shortlistTitle')} ({favorites.length})
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('shortlistSubtitle')}
            </p>
          </div>
          {favorites.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyShortlist}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {copiedShortlist ? t('copied') : t('copyShortlist')}
              </button>
              <button
                type="button"
                onClick={() => downloadText('game-title-shortlist.txt', formatListAsTxt(favorites))}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {t('exportTxt')}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadText('game-title-shortlist.csv', formatListAsCsv(favorites), 'text/csv')
                }
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {t('exportCsv')}
              </button>
              <button
                type="button"
                onClick={() => setFavorites([])}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
              >
                {t('clearShortlist')}
              </button>
            </div>
          )}
        </div>

        {favorites.length === 0 ? (
          <p
            dir="auto"
            className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-4 text-sm text-neutral-500 break-words"
          >
            {t('shortlistEmpty')}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvTitle')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvGenre')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvMood')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('csvChars')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('colActions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {favorites.map((fav) => (
                  <tr key={fav.fullTitle}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {fav.fullTitle}
                    </th>
                    <td dir="auto" className="px-3 py-2.5 text-start text-neutral-700 whitespace-nowrap">
                      {t(`genres.${fav.genre}`)}
                    </td>
                    <td dir="auto" className="px-3 py-2.5 text-start text-neutral-700 whitespace-nowrap">
                      {t(`moods.${fav.moodKey}`)}
                    </td>
                    <td dir="ltr" className="px-3 py-2.5 text-start font-mono text-neutral-700 whitespace-nowrap tabular-nums">
                      {fav.charLength} · {t(`tiers.${fav.lengthTier}`)}
                    </td>
                    <td className="px-3 py-2.5 text-start whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopySingle(fav)}
                          className="rounded border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                        >
                          {copiedId === fav.id ? t('copied') : t('copySingle')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(fav)}
                          className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          {t('removeButton')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
