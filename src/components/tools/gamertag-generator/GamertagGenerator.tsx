'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, downloadText } from '@/utils/download';
import {
  CONCRETE_PLATFORMS,
  GAMERTAG_STYLES,
  PLATFORM_SPECS,
  generateGamertagBatch,
  getPlatformMaxLength,
  rerollGamertagCandidate,
  validateAllPlatforms,
  type ConcretePlatform,
  type GamertagCandidate,
  type GamertagOptions,
  type GamertagPlatform,
  type GamertagStyleFilter,
  type KeywordPosition,
  type ValidationReason,
} from '@/utils/gamertag';

const FAVORITES_STORAGE_KEY = 'gamertagGenerator.favorites.v1';
const MAX_FAVORITES = 50;

const BATCH_COUNT_OPTIONS = [
  { value: '12', label: '12' },
  { value: '16', label: '16' },
  { value: '20', label: '20' },
  { value: '24', label: '24' },
];

const PLATFORM_OPTIONS: GamertagPlatform[] = ['all', 'xbox', 'psn', 'steam', 'nintendo'];

export function GamertagGenerator() {
  const t = useTranslations('tools.gamertagGenerator.ui');

  const [platform, setPlatform] = useState<GamertagPlatform>('all');
  const [style, setStyle] = useState<GamertagStyleFilter>('all');
  const [customKeyword, setCustomKeyword] = useState('');
  const [keywordPosition, setKeywordPosition] = useState<KeywordPosition>('auto');
  const [maxLength, setMaxLength] = useState(12);
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [includeUnderscore, setIncludeUnderscore] = useState(false);
  const [includeLeet, setIncludeLeet] = useState(false);
  const [batchCount, setBatchCount] = useState<string>('16');

  const [candidates, setCandidates] = useState<GamertagCandidate[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favCopied, setFavCopied] = useState(false);
  const [customCheckInput, setCustomCheckInput] = useState('');

  const platformMaxCap = useMemo(() => getPlatformMaxLength(platform), [platform]);

  const currentOptions = useMemo<GamertagOptions>(
    () => ({
      platform,
      style,
      customKeyword,
      keywordPosition,
      maxLength: Math.min(maxLength, platformMaxCap),
      includeNumbers,
      includeUnderscore,
      includeLeet,
      count: Number(batchCount),
    }),
    [
      platform,
      style,
      customKeyword,
      keywordPosition,
      maxLength,
      platformMaxCap,
      includeNumbers,
      includeUnderscore,
      includeLeet,
      batchCount,
    ],
  );

  // Load persisted favorites & generate initial batch on client mount (avoids SSR hydration mismatch)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavorites(parsed.filter((item): item is string => typeof item === 'string').slice(0, MAX_FAVORITES));
        }
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }

    setCandidates(
      generateGamertagBatch({
        platform: 'all',
        style: 'all',
        customKeyword: '',
        keywordPosition: 'auto',
        maxLength: 12,
        includeNumbers: false,
        includeUnderscore: false,
        includeLeet: false,
        count: 16,
      }),
    );
  }, []);

  const persistFavorites = useCallback((next: string[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or private mode failures
    }
  }, []);

  const handlePlatformChange = (nextPlatform: GamertagPlatform) => {
    setPlatform(nextPlatform);
    const nextCap = getPlatformMaxLength(nextPlatform);
    setMaxLength(nextCap);
    // Re-generate immediately with new platform rule
    const nextBatch = generateGamertagBatch({
      ...currentOptions,
      platform: nextPlatform,
      maxLength: nextCap,
    });
    setCandidates(nextBatch);
  };

  const handleGenerate = () => {
    setCandidates(generateGamertagBatch(currentOptions));
  };

  const handleReset = () => {
    setPlatform('all');
    setStyle('all');
    setCustomKeyword('');
    setKeywordPosition('auto');
    setMaxLength(12);
    setIncludeNumbers(false);
    setIncludeUnderscore(false);
    setIncludeLeet(false);
    setBatchCount('16');
    setCandidates(
      generateGamertagBatch({
        platform: 'all',
        style: 'all',
        customKeyword: '',
        keywordPosition: 'auto',
        maxLength: 12,
        includeNumbers: false,
        includeUnderscore: false,
        includeLeet: false,
        count: 16,
      }),
    );
  };

  const handleToggleLock = (id: string, part: 'partA' | 'partB') => {
    setCandidates((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          lockedPart: item.lockedPart === part ? 'none' : part,
        };
      }),
    );
  };

  const handleRerollOne = (id: string) => {
    setCandidates((prev) => {
      const existing = new Set(prev.map((item) => item.tag.toLowerCase()));
      return prev.map((item) => {
        if (item.id !== id) return item;
        return rerollGamertagCandidate(item, currentOptions, existing);
      });
    });
  };

  const handleCopyOne = async (id: string, tag: string) => {
    const ok = await copyText(tag);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1500);
    }
  };

  const handleToggleFavorite = (tag: string) => {
    const exists = favorites.includes(tag);
    if (exists) {
      persistFavorites(favorites.filter((item) => item !== tag));
    } else {
      persistFavorites([tag, ...favorites].slice(0, MAX_FAVORITES));
    }
  };

  const handleCopyFavorites = async () => {
    if (favorites.length === 0) return;
    const ok = await copyText(favorites.join('\n'));
    if (ok) {
      setFavCopied(true);
      window.setTimeout(() => setFavCopied(false), 1800);
    }
  };

  const getBatchText = useCallback(
    () => candidates.map((item) => item.tag).join('\n'),
    [candidates],
  );

  const liveChecks = useMemo(
    () => validateAllPlatforms(customCheckInput),
    [customCheckInput],
  );

  const getReasonText = (platformId: ConcretePlatform, reason: ValidationReason): string => {
    const spec = PLATFORM_SPECS[platformId];
    switch (reason) {
      case 'ok':
        return t('reasonOk');
      case 'empty':
        return t('reasonEmpty');
      case 'tooShort':
        return t('reasonTooShort', { min: spec.minLength });
      case 'tooLong':
        return t('reasonTooLong', { max: spec.maxLength });
      case 'invalidStart':
        return t('reasonInvalidStart');
      case 'edgeSpace':
        return t('reasonEdgeSpace');
      case 'doubleSpace':
        return t('reasonDoubleSpace');
      case 'invalidChars':
        return t('reasonInvalidChars');
    }
  };

  const platformShortLabel = (p: ConcretePlatform): string => {
    switch (p) {
      case 'xbox':
        return t('platformShortXbox');
      case 'psn':
        return t('platformShortPsn');
      case 'steam':
        return t('platformShortSteam');
      case 'nintendo':
        return t('platformShortNintendo');
    }
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left Controls Panel */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* 1. Target Platform */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('platformLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORM_OPTIONS.map((p) => {
                const active = platform === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePlatformChange(p)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {t(`platforms.${p}`)}
                  </button>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t(`platformHints.${platform}`)}
            </p>
          </fieldset>

          {/* 2. 8 Gaming Styles Filter */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('styleLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={style === 'all'}
                onClick={() => setStyle('all')}
                className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  style === 'all'
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {t('styles.all')}
              </button>
              {GAMERTAG_STYLES.map((st) => {
                const active = style === st;
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStyle(st)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`styles.${st}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 3. Custom Keyword Embedding */}
          <div className="space-y-2 min-w-0">
            <label
              htmlFor="gamertag-keyword-input"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('keywordLabel')}
            </label>
            <input
              id="gamertag-keyword-input"
              type="text"
              dir="auto"
              value={customKeyword}
              onChange={(e) => setCustomKeyword(e.target.value)}
              maxLength={14}
              placeholder={t('keywordPlaceholder')}
              className="input-field w-full text-sm"
            />
            {customKeyword.trim().length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {(['auto', 'prefix', 'suffix'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    aria-pressed={keywordPosition === pos}
                    onClick={() => setKeywordPosition(pos)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      keywordPosition === pos
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`keywordPos.${pos}`)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Max Length Slider */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gamertag-length-slider"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('maxLengthLabel')}
              </label>
              <span
                dir="ltr"
                className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-800 tabular-nums"
              >
                {Math.min(maxLength, platformMaxCap)} / {platformMaxCap}
              </span>
            </div>
            <input
              id="gamertag-length-slider"
              type="range"
              min={6}
              max={platformMaxCap}
              value={Math.min(maxLength, platformMaxCap)}
              onChange={(e) => setMaxLength(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
            <div dir="ltr" className="flex justify-between text-[11px] text-neutral-400 tabular-nums">
              <span>6</span>
              <span>{platformMaxCap}</span>
            </div>
          </div>

          {/* 5. Modifier Toggles */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('modifiersLabel')}
            </legend>
            <div className="grid grid-cols-1 gap-2">
              <label className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 text-sm text-neutral-700 cursor-pointer hover:bg-neutral-50">
                <input
                  type="checkbox"
                  checked={includeNumbers}
                  onChange={(e) => setIncludeNumbers(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span dir="auto" className="min-w-0 break-words">
                  {t('toggleNumbers')}
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 text-sm text-neutral-700 cursor-pointer hover:bg-neutral-50">
                <input
                  type="checkbox"
                  checked={includeUnderscore}
                  onChange={(e) => setIncludeUnderscore(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span dir="auto" className="min-w-0 break-words">
                  {t('toggleUnderscore')}
                </span>
              </label>

              <label className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 text-sm text-neutral-700 cursor-pointer hover:bg-neutral-50">
                <input
                  type="checkbox"
                  checked={includeLeet}
                  onChange={(e) => setIncludeLeet(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span dir="auto" className="min-w-0 break-words">
                  {t('toggleLeet')}
                </span>
              </label>
            </div>
          </fieldset>

          {/* 6. Batch Size (12–24) */}
          <OptionToggle
            label={t('batchSizeLabel')}
            value={batchCount}
            options={BATCH_COUNT_OPTIONS}
            onChange={setBatchCount}
          />

          {/* 7. Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {t('generateButton', { count: batchCount })}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-secondary"
            >
              {t('resetButton')}
            </button>
          </div>

          {/* 8. Live 4-Platform Custom Gamertag Rule Checker */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <label
                htmlFor="gamertag-live-checker"
                dir="auto"
                className="text-sm font-semibold text-neutral-900 break-words"
              >
                {t('checkerTitle')}
              </label>
              <span
                dir="ltr"
                className="text-xs font-mono text-neutral-500 tabular-nums shrink-0"
              >
                {t('charCount', { count: customCheckInput.length })}
              </span>
            </div>
            <input
              id="gamertag-live-checker"
              type="text"
              dir="ltr"
              value={customCheckInput}
              onChange={(e) => setCustomCheckInput(e.target.value)}
              maxLength={36}
              placeholder={t('checkerPlaceholder')}
              className="input-field w-full text-sm font-mono bg-white"
            />
            <div className="grid grid-cols-2 gap-1.5 min-w-0">
              {CONCRETE_PLATFORMS.map((p) => {
                const check = liveChecks[p];
                const hasInput = customCheckInput.length > 0;
                const badgeTone = !hasInput
                  ? 'border-neutral-200 bg-white text-neutral-600'
                  : check.valid
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800';
                return (
                  <div
                    key={p}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs min-w-0 ${badgeTone}`}
                  >
                    <div className="flex items-center justify-between gap-1 font-semibold">
                      <span dir="auto" className="truncate">
                        {platformShortLabel(p)}
                      </span>
                      <span dir="ltr" aria-hidden="true">
                        {!hasInput ? '·' : check.valid ? '✓' : '✕'}
                      </span>
                    </div>
                    <p dir="auto" className="mt-0.5 text-[11px] opacity-90 break-words">
                      {!hasInput
                        ? `${PLATFORM_SPECS[p].minLength}–${PLATFORM_SPECS[p].maxLength}`
                        : getReasonText(p, check.reason)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Results Panel */}
        <div className="lg:w-3/5 min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              <p dir="auto" className="text-xs text-neutral-500 mt-0.5 break-words">
                {t('lockHint')}
              </p>
            </div>
            {candidates.length > 0 && (
              <ResultToolbar
                getText={getBatchText}
                fileName="gamertags"
                labels={{
                  copy: t('copyAllButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                }}
              />
            )}
          </div>

          {/* Candidate Cards Grid */}
          <div
            aria-live="polite"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0"
          >
            {candidates.map((item) => {
              const isFav = favorites.includes(item.tag);
              const isCopied = copiedId === item.id;
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-neutral-200 bg-white p-3.5 hover:border-primary-300 transition-colors min-w-0 flex flex-col justify-between gap-2.5"
                >
                  {/* Top Row: Tag + Length + Style */}
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomCheckInput(item.tag);
                        void handleCopyOne(item.id, item.tag);
                      }}
                      dir="ltr"
                      title={t('clickToCopy')}
                      className="text-start font-semibold text-base text-neutral-900 hover:text-primary-700 break-all min-w-0 transition-colors"
                    >
                      {item.tag}
                    </button>
                    <span
                      dir="ltr"
                      className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-mono text-neutral-600 tabular-nums"
                    >
                      {item.tag.length}
                    </span>
                  </div>

                  {/* Middle Row: 4-Platform Live Compliance Pills */}
                  <div className="flex flex-wrap items-center gap-1 min-w-0">
                    {CONCRETE_PLATFORMS.map((p) => {
                      const check = item.checks[p];
                      return (
                        <span
                          key={p}
                          title={`${platformShortLabel(p)}: ${getReasonText(p, check.reason)}`}
                          className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            check.valid
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                              : 'bg-neutral-100 text-neutral-400 border border-neutral-200/60 line-through'
                          }`}
                        >
                          <span aria-hidden="true">{check.valid ? '✓' : '✕'}</span>
                          <span>{platformShortLabel(p)}</span>
                        </span>
                      );
                    })}
                    <span
                      dir="auto"
                      className="ms-auto text-[11px] text-neutral-400 truncate max-w-[96px]"
                    >
                      {t(`styles.${item.style}`)}
                    </span>
                  </div>

                  {/* Bottom Row: Lock Stems + Reroll + Favorite + Copy */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-neutral-100 min-w-0">
                    <div className="flex flex-wrap items-center gap-1 min-w-0">
                      <button
                        type="button"
                        aria-pressed={item.lockedPart === 'partA'}
                        onClick={() => handleToggleLock(item.id, 'partA')}
                        title={t('lockStemAria', { stem: item.partA })}
                        dir="ltr"
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-mono transition-colors max-w-[90px] truncate ${
                          item.lockedPart === 'partA'
                            ? 'border-primary-500 bg-primary-50 text-primary-700 font-semibold'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                        }`}
                      >
                        {item.lockedPart === 'partA' ? '🔒' : '🔓'} {item.partA}
                      </button>
                      <button
                        type="button"
                        aria-pressed={item.lockedPart === 'partB'}
                        onClick={() => handleToggleLock(item.id, 'partB')}
                        title={t('lockStemAria', { stem: item.partB })}
                        dir="ltr"
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-mono transition-colors max-w-[90px] truncate ${
                          item.lockedPart === 'partB'
                            ? 'border-primary-500 bg-primary-50 text-primary-700 font-semibold'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                        }`}
                      >
                        {item.lockedPart === 'partB' ? '🔒' : '🔓'} {item.partB}
                      </button>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRerollOne(item.id)}
                        aria-label={t('rerollAria', { tag: item.tag })}
                        title={t('rerollButton')}
                        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        ↻
                      </button>
                      <button
                        type="button"
                        aria-pressed={isFav}
                        onClick={() => handleToggleFavorite(item.tag)}
                        aria-label={t('favoriteAria', { tag: item.tag })}
                        title={isFav ? t('removeFavorite') : t('addFavorite')}
                        className={`rounded-md border px-2 py-1 text-xs transition-colors ${
                          isFav
                            ? 'border-amber-300 bg-amber-50 text-amber-600'
                            : 'border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50'
                        }`}
                      >
                        {isFav ? '★' : '☆'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyOne(item.id, item.tag)}
                        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        {isCopied ? t('copied') : t('copyButton')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Favorites Tray */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('favoritesTitle', { count: favorites.length })}
              </h3>
              {favorites.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyFavorites}
                    className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    {favCopied ? t('copied') : t('copyButton')}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadText('favorite_gamertags.txt', favorites.join('\n'))}
                    className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    {t('exportTxt')}
                  </button>
                  <button
                    type="button"
                    onClick={() => persistFavorites([])}
                    className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:text-rose-700 hover:border-rose-200"
                  >
                    {t('clearFavorites')}
                  </button>
                </div>
              )}
            </div>

            {favorites.length === 0 ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('favoritesEmpty')}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 min-w-0">
                {favorites.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800"
                  >
                    <button
                      type="button"
                      dir="ltr"
                      onClick={() => {
                        setCustomCheckInput(tag);
                        void copyText(tag);
                      }}
                      className="hover:text-primary-700 break-all"
                    >
                      {tag}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(tag)}
                      aria-label={t('removeFavoriteAria', { tag })}
                      className="text-neutral-400 hover:text-rose-600 shrink-0"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
