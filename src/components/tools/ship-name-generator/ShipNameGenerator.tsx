'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  applyAffixes,
  buildShipShareUrl,
  cleanNameInput,
  decodeShipShareToken,
  encodeShipShareToken,
  generateShipNames,
  matchesLengthFilter,
  MAX_AFFIX_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NAMES,
  MIN_NAMES,
  shipNameShareHash,
  type LengthFilter,
  type ReadabilityGrade,
  type ShipCandidate,
  type ShipMode,
  type ShipModeFilter,
} from '@/utils/shipName';

const STORAGE_KEY = 'shipNameGenerator.draft.v1';

const MODE_OPTIONS: readonly ShipModeFilter[] = [
  'all',
  'portmanteau',
  'splice',
  'vowelBridge',
  'reverse',
  'bilingualRomantic',
];

const VIBE_KEYS = [
  'vibeSoulmate',
  'vibeIconic',
  'vibePlayful',
  'vibePoetic',
  'vibeCosmic',
  'vibeClassic',
] as const;

function gradeBadgeClasses(grade: ReadabilityGrade): string {
  switch (grade) {
    case 'S':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'A':
      return 'border-primary-200 bg-primary-50 text-primary-700';
    case 'B':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    default:
      return 'border-neutral-200 bg-neutral-100 text-neutral-600';
  }
}

export function ShipNameGenerator() {
  const t = useTranslations('tools.shipNameGenerator.ui');

  const samplePair = useMemo(() => [t('sampleName1'), t('sampleName2')], [t]);
  const sampleTrio = useMemo(
    () => [t('sampleName1'), t('sampleName2'), t('sampleName3')],
    [t]
  );

  const [names, setNames] = useState<string[]>(() => [t('sampleName1'), t('sampleName2')]);
  const [mode, setMode] = useState<ShipModeFilter>('all');
  const [lengthFilter, setLengthFilter] = useState<LengthFilter>('all');
  const [useAffixes, setUseAffixes] = useState(false);
  const [prefix, setPrefix] = useState('#');
  const [suffix, setSuffix] = useState('');
  const [candidates, setCandidates] = useState<ShipCandidate[]>(() =>
    generateShipNames([t('sampleName1'), t('sampleName2')], 'all', VIBE_KEYS.length, true)
  );
  const [favorites, setFavorites] = useState<ShipCandidate[]>([]);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [cardCopied, setCardCopied] = useState(false);
  const [sharedLoaded, setSharedLoaded] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // 初始化：优先恢复隐私 Hash 分享配置，否则读取 localStorage 草稿
  useEffect(() => {
    const token = shipNameShareHash.read();
    if (token) {
      const decoded = decodeShipShareToken(token);
      if (decoded) {
        shipNameShareHash.remember(token);
        setNames(decoded.names);
        setMode(decoded.mode);
        setLengthFilter(decoded.lengthFilter);
        setUseAffixes(decoded.useAffixes);
        setPrefix(decoded.prefix);
        setSuffix(decoded.suffix);
        const generated = generateShipNames(decoded.names, decoded.mode, VIBE_KEYS.length);
        setCandidates(generated);
        if (decoded.featured) {
          const found = generated.find(
            (c) => c.baseName.toLowerCase() === decoded.featured?.toLowerCase()
          );
          if (found) setFeaturedId(found.id);
        }
        setSharedLoaded(true);
        setIsHydrated(true);
        return;
      }
    }

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          names?: unknown;
          mode?: unknown;
          lengthFilter?: unknown;
          useAffixes?: unknown;
          prefix?: unknown;
          suffix?: unknown;
        };
        if (Array.isArray(parsed.names)) {
          const restoredNames = parsed.names
            .filter((x): x is string => typeof x === 'string')
            .slice(0, MAX_NAMES);
          if (restoredNames.length >= MIN_NAMES) {
            const restoredMode: ShipModeFilter = MODE_OPTIONS.includes(
              parsed.mode as ShipModeFilter
            )
              ? (parsed.mode as ShipModeFilter)
              : 'all';
            const restoredLen: LengthFilter =
              parsed.lengthFilter === 'short' ||
              parsed.lengthFilter === 'medium' ||
              parsed.lengthFilter === 'long'
                ? parsed.lengthFilter
                : 'all';
            setNames(restoredNames);
            setMode(restoredMode);
            setLengthFilter(restoredLen);
            if (typeof parsed.useAffixes === 'boolean') setUseAffixes(parsed.useAffixes);
            if (typeof parsed.prefix === 'string') setPrefix(parsed.prefix.slice(0, MAX_AFFIX_LENGTH));
            if (typeof parsed.suffix === 'string') setSuffix(parsed.suffix.slice(0, MAX_AFFIX_LENGTH));
            const nonEmpty = restoredNames.map(cleanNameInput).filter(Boolean);
            if (nonEmpty.length >= MIN_NAMES) {
              setCandidates(generateShipNames(nonEmpty, restoredMode, VIBE_KEYS.length));
            }
          }
        }
      }
    } catch {
      // 存储不可用时忽略
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ names, mode, lengthFilter, useAffixes, prefix, suffix })
      );
    } catch {
      // 存储不可用时忽略
    }
  }, [names, mode, lengthFilter, useAffixes, prefix, suffix, isHydrated]);

  const activeNames = useMemo(
    () => names.map(cleanNameInput).filter((n) => n.length > 0),
    [names]
  );

  const visibleCandidates = useMemo(
    () => candidates.filter((c) => matchesLengthFilter(c.baseName, lengthFilter)),
    [candidates, lengthFilter]
  );

  const featuredCandidate = useMemo(() => {
    if (visibleCandidates.length === 0) return candidates[0] ?? null;
    if (featuredId) {
      const match = visibleCandidates.find((c) => c.id === featuredId);
      if (match) return match;
    }
    return visibleCandidates[0];
  }, [visibleCandidates, candidates, featuredId]);

  const favoriteKeySet = useMemo(
    () => new Set(favorites.map((f) => f.baseName.toLowerCase())),
    [favorites]
  );

  const modeLabel = (m: ShipModeFilter): string => {
    switch (m) {
      case 'portmanteau':
        return t('modePortmanteau');
      case 'splice':
        return t('modeSplice');
      case 'vowelBridge':
        return t('modeVowelBridge');
      case 'reverse':
        return t('modeReverse');
      case 'bilingualRomantic':
        return t('modeRomantic');
      default:
        return t('modeAll');
    }
  };

  const runGenerate = (nextNames: string[], nextMode: ShipModeFilter) => {
    const cleaned = nextNames.map(cleanNameInput).filter(Boolean);
    if (cleaned.length < MIN_NAMES) {
      setError(t('errorMinNames'));
      setCandidates([]);
      setFeaturedId(null);
      return;
    }
    setError(null);
    setSharedLoaded(false);
    const list = generateShipNames(cleaned, nextMode, VIBE_KEYS.length);
    setCandidates(list);
    setFeaturedId(list[0]?.id ?? null);
  };

  const handleNameChange = (index: number, value: string) => {
    setNames((prev) => prev.map((n, i) => (i === index ? value.slice(0, MAX_NAME_LENGTH) : n)));
    setError(null);
  };

  const handleAddName = () => {
    if (names.length >= MAX_NAMES) return;
    setNames((prev) => [...prev, '']);
  };

  const handleRemoveName = (index: number) => {
    if (names.length <= MIN_NAMES) return;
    setNames((prev) => prev.filter((_, i) => i !== index));
    setError(null);
  };

  const handleSwapOrder = () => {
    const reversed = [...names].reverse();
    setNames(reversed);
    runGenerate(reversed, mode);
  };

  const handleLoadPair = () => {
    shipNameShareHash.forget();
    setNames(samplePair);
    setMode('all');
    setLengthFilter('all');
    runGenerate(samplePair, 'all');
  };

  const handleLoadTrio = () => {
    shipNameShareHash.forget();
    setNames(sampleTrio);
    setMode('all');
    setLengthFilter('all');
    runGenerate(sampleTrio, 'all');
  };

  const handleClear = () => {
    shipNameShareHash.forget();
    setNames(['', '']);
    setCandidates([]);
    setFavorites([]);
    setFeaturedId(null);
    setError(null);
    setSharedLoaded(false);
  };

  const handleModeChange = (nextMode: ShipModeFilter) => {
    setMode(nextMode);
    if (activeNames.length >= MIN_NAMES) {
      runGenerate(names, nextMode);
    }
  };

  const handleToggleFavorite = (candidate: ShipCandidate) => {
    const key = candidate.baseName.toLowerCase();
    setFavorites((prev) => {
      if (prev.some((item) => item.baseName.toLowerCase() === key)) {
        return prev.filter((item) => item.baseName.toLowerCase() !== key);
      }
      return [candidate, ...prev];
    });
  };

  const handleCopyItem = async (candidate: ShipCandidate) => {
    const formatted = applyAffixes(candidate.baseName, useAffixes, prefix, suffix);
    const ok = await copyText(formatted);
    if (ok) {
      setCopiedId(candidate.id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === candidate.id ? null : cur));
      }, 1600);
    }
  };

  const handleCopyShareLink = async () => {
    if (activeNames.length < MIN_NAMES) {
      setError(t('errorMinNames'));
      return;
    }
    const token = encodeShipShareToken({
      names: activeNames,
      mode,
      lengthFilter,
      useAffixes,
      prefix,
      suffix,
      featured: featuredCandidate?.baseName,
    });
    if (!token) return;
    shipNameShareHash.remember(token);
    const url = buildShipShareUrl(token);
    const ok = await copyText(url);
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    }
  };

  const handleCopyChemistryCard = async () => {
    if (!featuredCandidate) return;
    const displayName = applyAffixes(featuredCandidate.baseName, useAffixes, prefix, suffix);
    const vibeText = t(VIBE_KEYS[featuredCandidate.vibeIndex % VIBE_KEYS.length]);
    const text = `${displayName} (${activeNames.join(' × ')}) — ${t('gradeBadge', {
      grade: featuredCandidate.grade,
      score: featuredCandidate.score,
    })} · ${vibeText}`;
    const ok = await copyText(text);
    if (ok) {
      setCardCopied(true);
      window.setTimeout(() => setCardCopied(false), 1800);
    }
  };

  const formatDisplay = (base: string) => applyAffixes(base, useAffixes, prefix, suffix);

  const getExportList = () =>
    visibleCandidates.length > 0 ? visibleCandidates : candidates;

  const getText = () => {
    const list = getExportList();
    if (list.length === 0) return '';
    const header = t('txtHeader', {
      names: activeNames.join(' × '),
      count: list.length,
    });
    const rows = list.map((item, idx) => {
      const display = formatDisplay(item.baseName);
      const star = favoriteKeySet.has(item.baseName.toLowerCase()) ? ' ★' : '';
      return `${idx + 1}. ${display}${star} [${modeLabel(item.mode)} | ${item.grade} ${item.score}/100]`;
    });
    return [header, ...rows].join('\n');
  };

  const getCsv = () => {
    const list = getExportList();
    if (list.length === 0) return '';
    const header = [
      t('csvRank'),
      t('csvShipName'),
      t('csvMode'),
      t('csvGrade'),
      t('csvScore'),
      t('csvLength'),
      t('csvFavorite'),
      t('csvSources'),
    ];
    const rows = list.map((item, idx) =>
      [
        String(idx + 1),
        csvCell(formatDisplay(item.baseName)),
        csvCell(modeLabel(item.mode)),
        item.grade,
        String(item.score),
        String(item.length),
        favoriteKeySet.has(item.baseName.toLowerCase()) ? 'YES' : 'NO',
        csvCell(activeNames.join(' × ')),
      ].join(',')
    );
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const featuredDisplay = featuredCandidate ? formatDisplay(featuredCandidate.baseName) : '';
  const featuredVibe = featuredCandidate
    ? t(VIBE_KEYS[featuredCandidate.vibeIndex % VIBE_KEYS.length])
    : '';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：输入姓名、模式、长度筛选与前后缀配置 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('namesHeading')}
            </h2>
            <span dir="auto" className="text-xs font-medium text-neutral-500 tabular-nums">
              {t('namesCountBadge', { count: activeNames.length, max: MAX_NAMES })}
            </span>
          </div>

          {sharedLoaded && (
            <div
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs text-primary-800 break-words"
            >
              {t('sharedRestoredBanner')}
            </div>
          )}

          {/* 快捷示例与顺序反转 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <button
              type="button"
              onClick={handleLoadPair}
              className="text-primary-600 hover:text-primary-700 font-medium underline underline-offset-2"
            >
              {t('samplePairButton')}
            </button>
            <button
              type="button"
              onClick={handleLoadTrio}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleTrioButton')}
            </button>
            <button
              type="button"
              onClick={handleSwapOrder}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('swapOrderButton')}
            </button>
          </div>

          {/* 2–4 个名字输入框 */}
          <div className="space-y-2.5 min-w-0">
            {names.map((val, idx) => (
              <div key={idx} className="flex items-center gap-2 min-w-0">
                <span
                  dir="ltr"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700 tabular-nums"
                >
                  {idx + 1}
                </span>
                <input
                  type="text"
                  dir="auto"
                  maxLength={MAX_NAME_LENGTH}
                  value={val}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      runGenerate(names, mode);
                    }
                  }}
                  placeholder={t('namePlaceholder', { index: idx + 1 })}
                  aria-label={t('nameInputAria', { index: idx + 1 })}
                  className="input-field min-w-0 flex-1 py-2 text-sm"
                />
                {names.length > MIN_NAMES && (
                  <button
                    type="button"
                    onClick={() => handleRemoveName(idx)}
                    aria-label={t('removeNameAria', { index: idx + 1 })}
                    className="shrink-0 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
            {names.length < MAX_NAMES && (
              <button
                type="button"
                onClick={handleAddName}
                className="w-full rounded-lg border border-dashed border-neutral-300 py-2 text-sm font-medium text-neutral-600 hover:border-primary-400 hover:text-primary-700 transition-colors"
              >
                {t('addNameButton')}
              </button>
            )}
          </div>

          {/* 5 种融合算法模式选择 */}
          <fieldset className="min-w-0 max-w-full space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('modeLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleModeChange(opt)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    {modeLabel(opt)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 长度筛选 */}
          <OptionToggle<LengthFilter>
            label={t('lengthFilterLabel')}
            value={lengthFilter}
            onChange={setLengthFilter}
            options={[
              { value: 'all', label: t('lengthAll') },
              { value: 'short', label: t('lengthShort') },
              { value: 'medium', label: t('lengthMedium') },
              { value: 'long', label: t('lengthLong') },
            ]}
          />

          {/* 自定义前/后缀开关 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-3 min-w-0">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span dir="auto" className="text-sm font-medium text-neutral-800 break-words">
                {t('affixToggleLabel')}
              </span>
              <input
                type="checkbox"
                checked={useAffixes}
                onChange={(e) => setUseAffixes(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
            </label>
            {useAffixes && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                <div className="min-w-0">
                  <label
                    htmlFor="ship-prefix-input"
                    dir="auto"
                    className="block text-xs font-medium text-neutral-600 mb-1"
                  >
                    {t('prefixLabel')}
                  </label>
                  <input
                    id="ship-prefix-input"
                    type="text"
                    dir="auto"
                    maxLength={MAX_AFFIX_LENGTH}
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value.slice(0, MAX_AFFIX_LENGTH))}
                    placeholder={t('prefixPlaceholder')}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary-500"
                  />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="ship-suffix-input"
                    dir="auto"
                    className="block text-xs font-medium text-neutral-600 mb-1"
                  >
                    {t('suffixLabel')}
                  </label>
                  <input
                    id="ship-suffix-input"
                    type="text"
                    dir="auto"
                    maxLength={MAX_AFFIX_LENGTH}
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value.slice(0, MAX_AFFIX_LENGTH))}
                    placeholder={t('suffixPlaceholder')}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary-500"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" dir="auto" className="text-sm text-red-700 break-words">
              {error}
            </p>
          )}

          {/* 生成、分享与清空按钮组 */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => runGenerate(names, mode)}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              disabled={activeNames.length < MIN_NAMES}
              className="btn btn-secondary text-sm py-2 px-3.5 disabled:opacity-50"
            >
              {shareCopied ? t('shareCopied') : t('shareButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary text-sm py-2 px-3.5"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧：CP 默契卡片预览、收藏对比区与可读性分级候选列表 */}
        <div className="min-w-0 lg:w-3/5 space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              {candidates.length > 0 && (
                <p dir="auto" className="text-xs text-neutral-500 mt-0.5 break-words">
                  {t('resultsSummary', {
                    shown: visibleCandidates.length,
                    total: candidates.length,
                  })}
                </p>
              )}
            </div>
            {candidates.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="ship_names"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {/* CP 默契标签卡片预览 */}
          {featuredCandidate && (
            <div className="rounded-2xl border border-primary-200 bg-gradient-to-br from-primary-50 via-white to-rose-50/70 p-4 sm:p-5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span
                  dir="auto"
                  className="text-xs font-semibold uppercase tracking-wide text-primary-700"
                >
                  {t('cardPreviewLabel')}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700"
                >
                  {featuredVibe}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-3 min-w-0">
                <p
                  dir="auto"
                  className="text-2xl sm:text-3xl font-bold text-neutral-900 break-words min-w-0"
                >
                  {featuredDisplay}
                </p>
                <span
                  dir="ltr"
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${gradeBadgeClasses(
                    featuredCandidate.grade
                  )}`}
                >
                  {t('gradeBadge', {
                    grade: featuredCandidate.grade,
                    score: featuredCandidate.score,
                  })}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 min-w-0">
                <span dir="auto" className="break-words">
                  {activeNames.join(' × ')} · {modeLabel(featuredCandidate.mode)}
                </span>
                <button
                  type="button"
                  onClick={handleCopyChemistryCard}
                  className="text-primary-700 hover:text-primary-800 font-medium underline underline-offset-2"
                >
                  {cardCopied ? t('copied') : t('copyCardButton')}
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <span dir="auto">{t('smoothnessLabel')}</span>
                  <span dir="ltr" className="font-semibold text-neutral-700 tabular-nums">
                    {featuredCandidate.score}/100
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200/80">
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all duration-300"
                    style={{ width: `${featuredCandidate.score}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 收藏对比区 */}
          {favorites.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-sm font-semibold text-amber-950 break-words">
                  {t('favoritesHeading', { count: favorites.length })}
                </h3>
                <button
                  type="button"
                  onClick={() => setFavorites([])}
                  className="text-xs font-medium text-amber-800 hover:text-amber-950 underline underline-offset-2"
                >
                  {t('clearFavoritesButton')}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                {favorites.map((fav) => (
                  <div
                    key={fav.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-white px-3 py-2 min-w-0"
                  >
                    <div className="min-w-0">
                      <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {formatDisplay(fav.baseName)}
                      </p>
                      <p dir="auto" className="text-xs text-neutral-500 break-words">
                        <span dir="ltr" className="font-semibold text-neutral-700 tabular-nums">
                          {fav.grade} {fav.score}
                        </span>{' '}
                        · {modeLabel(fav.mode)} ·{' '}
                        <span dir="ltr" className="tabular-nums">
                          {t('charsCount', { count: fav.length })}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(fav)}
                      aria-label={t('unfavoriteAria', { name: fav.baseName })}
                      className="shrink-0 rounded-md px-2 py-1 text-xs text-amber-700 hover:bg-amber-100"
                    >
                      ★
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 候选组合名结果网格 */}
          {visibleCandidates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center min-w-0">
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {candidates.length > 0 ? t('noLengthMatch') : t('emptyState')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              {visibleCandidates.map((item) => {
                const isFav = favoriteKeySet.has(item.baseName.toLowerCase());
                const isFeatured = featuredCandidate?.id === item.id;
                const display = formatDisplay(item.baseName);

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 transition-colors min-w-0 space-y-2 ${
                      isFeatured
                        ? 'border-primary-400 bg-primary-50/30 shadow-sm'
                        : 'border-neutral-200 bg-white hover:border-primary-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setFeaturedId(item.id)}
                        className="text-start min-w-0 flex-1 group"
                      >
                        <span
                          dir="auto"
                          className="block text-base font-semibold text-neutral-900 group-hover:text-primary-700 break-words"
                        >
                          {display}
                        </span>
                        <span dir="auto" className="block text-xs text-neutral-500 mt-0.5 break-words">
                          {modeLabel(item.mode)} ·{' '}
                          <span dir="ltr" className="tabular-nums">
                            {t('charsCount', { count: item.length })}
                          </span>
                        </span>
                      </button>

                      <span
                        dir="ltr"
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-semibold tabular-nums ${gradeBadgeClasses(
                          item.grade
                        )}`}
                      >
                        {item.grade} · {item.score}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item)}
                        aria-pressed={isFav}
                        className={`text-xs font-medium transition-colors ${
                          isFav
                            ? 'text-amber-700'
                            : 'text-neutral-500 hover:text-amber-700'
                        }`}
                      >
                        {isFav ? t('favoritedButton') : t('favoriteButton')}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyItem(item)}
                        className="text-xs font-medium text-primary-600 hover:text-primary-700"
                      >
                        {copiedId === item.id ? t('copied') : t('copyButton')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
