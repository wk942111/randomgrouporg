'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  analyzeContrast,
  DARK_HEX,
  DEFAULT_PALETTE_SIZE,
  formatContrastRatio,
  formatCssVariables,
  formatHsl,
  formatPaletteJson,
  formatPaletteTxt,
  formatRgb,
  formatTailwindConfig,
  generatePaletteHexes,
  HARMONY_MODES,
  hexToRgb,
  isValidHex,
  PALETTE_MOODS,
  PALETTE_SIZES,
  rgbToHsl,
  WHITE_HEX,
  type HarmonyMode,
  type PaletteMood,
  type PaletteSize,
  type PaletteSwatch,
  type WcagGrade,
} from './palette';

const COPIED_MS = 1600;
const MAX_HISTORY = 10;
const MAX_FAVORITES = 30;
const FAVORITES_STORAGE_KEY = 'rg_color_palette_favorites_v1';
const HISTORY_STORAGE_KEY = 'rg_color_palette_history_v1';

type ColorFormat = 'hex' | 'rgb' | 'hsl';
type ExportTab = 'css' | 'tailwind' | 'json';
type CollectionTab = 'recent' | 'favorites';

const COLOR_FORMATS: ColorFormat[] = ['hex', 'rgb', 'hsl'];
const EXPORT_TABS: ExportTab[] = ['css', 'tailwind', 'json'];

interface SavedPalette {
  id: string;
  hexes: string[];
  harmony: HarmonyMode;
  mood: PaletteMood;
}

/** 焦点在输入或交互控件上时保留空格键原有行为 */
function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest(
      'input, textarea, select, button, a, summary, [role="button"], [contenteditable="true"]'
    )
  );
}

function isHarmonyMode(value: unknown): value is HarmonyMode {
  return typeof value === 'string' && (HARMONY_MODES as readonly string[]).includes(value);
}

function isPaletteMood(value: unknown): value is PaletteMood {
  return typeof value === 'string' && (PALETTE_MOODS as readonly string[]).includes(value);
}

function paletteSignature(hexes: readonly string[]): string {
  return hexes.map((hex) => hex.toUpperCase()).join(',');
}

function loadSavedList(storageKey: string, maxItems: number): SavedPalette[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: SavedPalette[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const record = item as Record<string, unknown>;
      if (!Array.isArray(record.hexes)) continue;
      const hexes = record.hexes
        .filter((h): h is string => typeof h === 'string' && isValidHex(h))
        .map((h) => h.toUpperCase())
        .slice(0, 6);
      if (hexes.length < 3) continue;
      valid.push({
        id: typeof record.id === 'string' && record.id ? record.id : paletteSignature(hexes),
        hexes,
        harmony: isHarmonyMode(record.harmony) ? record.harmony : 'random',
        mood: isPaletteMood(record.mood) ? record.mood : 'any',
      });
      if (valid.length >= maxItems) break;
    }
    return valid;
  } catch {
    return [];
  }
}

function persistSavedList(storageKey: string, list: readonly SavedPalette[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(list));
  } catch {
    // 忽略无痕模式或配额限制错误
  }
}

function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      {locked ? <path d="M8 11V7a4 4 0 0 1 8 0v4" /> : <path d="M8 11V7a4 4 0 0 1 7.5-2" />}
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function ArrowIcon({ direction }: { direction: 'prev' | 'next' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === 'prev' ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
    </svg>
  );
}

function gradeBadgeClasses(grade: WcagGrade): string {
  switch (grade) {
    case 'aaa':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'aa':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'aaLarge':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'fail':
      return 'bg-neutral-100 text-neutral-600 border-neutral-200';
  }
}

export function ColorPaletteGenerator() {
  const t = useTranslations('tools.colorPaletteGenerator.ui');

  const [size, setSize] = useState<PaletteSize>(DEFAULT_PALETTE_SIZE);
  const [harmony, setHarmony] = useState<HarmonyMode>('analogous');
  const [mood, setMood] = useState<PaletteMood>('any');
  const [swatches, setSwatches] = useState<PaletteSwatch[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportTab, setExportTab] = useState<ExportTab>('css');
  const [showCodePreview, setShowCodePreview] = useState(false);
  const [collectionTab, setCollectionTab] = useState<CollectionTab>('recent');
  const [history, setHistory] = useState<SavedPalette[]>([]);
  const [favorites, setFavorites] = useState<SavedPalette[]>([]);

  const idRef = useRef(0);
  const copiedTimerRef = useRef<number>();
  const initializedRef = useRef(false);

  const nextId = useCallback(() => {
    idRef.current += 1;
    return idRef.current;
  }, []);

  const pushHistory = useCallback(
    (hexes: string[], mode: HarmonyMode, tone: PaletteMood) => {
      if (hexes.length < 3) return;
      const sig = paletteSignature(hexes);
      setHistory((prev) => {
        if (prev[0] && paletteSignature(prev[0].hexes) === sig) return prev;
        const entry: SavedPalette = {
          id: `${Date.now()}-${sig}`,
          hexes,
          harmony: mode,
          mood: tone,
        };
        const updated = [entry, ...prev.filter((item) => paletteSignature(item.hexes) !== sig)].slice(
          0,
          MAX_HISTORY
        );
        persistSavedList(HISTORY_STORAGE_KEY, updated);
        return updated;
      });
    },
    []
  );

  const regenerate = useCallback(
    (nextSize: PaletteSize, nextHarmony: HarmonyMode, nextMood: PaletteMood) => {
      setSwatches((current) => {
        const hexes = generatePaletteHexes(nextSize, nextHarmony, nextMood, current);
        const nextSwatches: PaletteSwatch[] = hexes.map((hex, index) => {
          const existing = current[index];
          if (existing?.locked) {
            return existing;
          }
          return { id: nextId(), hex, locked: false };
        });
        pushHistory(
          nextSwatches.map((item) => item.hex),
          nextHarmony,
          nextMood
        );
        return nextSwatches;
      });
    },
    [nextId, pushHistory]
  );

  // 客户端挂载后初始化并恢复收藏夹和最近历史，避免 SSR 水合不一致
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const savedFavorites = loadSavedList(FAVORITES_STORAGE_KEY, MAX_FAVORITES);
    const savedHistory = loadSavedList(HISTORY_STORAGE_KEY, MAX_HISTORY);
    setFavorites(savedFavorites);
    setHistory(savedHistory);
    regenerate(DEFAULT_PALETTE_SIZE, 'analogous', 'any');
  }, [regenerate]);

  useEffect(() => () => window.clearTimeout(copiedTimerRef.current), []);

  // 空格键快捷重摇未锁定色块
  const shortcutRef = useRef(() => {});
  shortcutRef.current = () => regenerate(size, harmony, mood);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.key !== ' ') return;
      if (event.defaultPrevented || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (isInteractiveTarget(event.target)) return;
      event.preventDefault();
      shortcutRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSizeChange = (nextSizeStr: string) => {
    const nextSize = Number(nextSizeStr) as PaletteSize;
    setSize(nextSize);
    regenerate(nextSize, harmony, mood);
  };

  const handleHarmonyChange = (nextHarmony: HarmonyMode) => {
    setHarmony(nextHarmony);
    regenerate(size, nextHarmony, mood);
  };

  const handleMoodChange = (nextMood: PaletteMood) => {
    setMood(nextMood);
    regenerate(size, harmony, nextMood);
  };

  const toggleLock = (id: number) => {
    setSwatches((current) =>
      current.map((item) => (item.id === id ? { ...item, locked: !item.locked } : item))
    );
  };

  const unlockAll = () => {
    setSwatches((current) => current.map((item) => ({ ...item, locked: false })));
  };

  const moveSwatch = (index: number, delta: -1 | 1) => {
    setSwatches((current) => {
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  };

  const copyWithFeedback = async (key: string, text: string) => {
    if (!(await copyText(text))) return;
    window.clearTimeout(copiedTimerRef.current);
    setCopiedKey(key);
    copiedTimerRef.current = window.setTimeout(() => setCopiedKey(null), COPIED_MS);
  };

  const currentHexes = useMemo(() => swatches.map((item) => item.hex), [swatches]);
  const currentSig = useMemo(() => paletteSignature(currentHexes), [currentHexes]);

  const isCurrentFavorite = useMemo(
    () =>
      currentHexes.length >= 3 &&
      favorites.some((item) => paletteSignature(item.hexes) === currentSig),
    [currentHexes.length, currentSig, favorites]
  );

  const toggleFavorite = () => {
    if (currentHexes.length < 3) return;
    setFavorites((prev) => {
      const exists = prev.some((item) => paletteSignature(item.hexes) === currentSig);
      const updated = exists
        ? prev.filter((item) => paletteSignature(item.hexes) !== currentSig)
        : [
            {
              id: `${Date.now()}-${currentSig}`,
              hexes: [...currentHexes],
              harmony,
              mood,
            },
            ...prev,
          ].slice(0, MAX_FAVORITES);
      persistSavedList(FAVORITES_STORAGE_KEY, updated);
      return updated;
    });
  };

  const removeFavorite = (id: string) => {
    setFavorites((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      persistSavedList(FAVORITES_STORAGE_KEY, updated);
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    persistSavedList(HISTORY_STORAGE_KEY, []);
  };

  const applySavedPalette = (item: SavedPalette) => {
    const validSize = (PALETTE_SIZES.includes(item.hexes.length as PaletteSize)
      ? item.hexes.length
      : DEFAULT_PALETTE_SIZE) as PaletteSize;
    setSize(validSize);
    setHarmony(item.harmony);
    setMood(item.mood);
    setSwatches(
      item.hexes.slice(0, validSize).map((hex) => ({
        id: nextId(),
        hex,
        locked: false,
      }))
    );
  };

  const cssSnippet = useMemo(() => formatCssVariables(currentHexes), [currentHexes]);
  const tailwindSnippet = useMemo(() => formatTailwindConfig(currentHexes), [currentHexes]);
  const jsonSnippet = useMemo(
    () => formatPaletteJson(currentHexes, harmony, mood),
    [currentHexes, harmony, mood]
  );

  const activeSnippet =
    exportTab === 'css' ? cssSnippet : exportTab === 'tailwind' ? tailwindSnippet : jsonSnippet;

  const handleExportTxt = () => {
    const content = formatPaletteTxt(
      currentHexes,
      t(`harmonies.${harmony}`),
      t(`moods.${mood}`)
    );
    downloadText('color_palette.txt', content, 'text/plain');
  };

  const handleExportCsv = () => {
    const headerRow = [
      t('csvIndex'),
      t('formats.hex'),
      t('formats.rgb'),
      t('formats.hsl'),
      t('csvContrastWhite'),
      t('csvContrastDark'),
      t('csvBestText'),
    ]
      .map(csvCell)
      .join(',');

    const dataRows = currentHexes.map((hex, index) => {
      const rgb = hexToRgb(hex);
      const hsl = rgbToHsl(rgb);
      const contrast = analyzeContrast(hex);
      const recommended = contrast.bestText === 'white' ? WHITE_HEX : DARK_HEX;
      return [
        String(index + 1),
        hex,
        formatRgb(rgb),
        formatHsl(hsl),
        `${formatContrastRatio(contrast.onWhite.ratio)} (${t(`wcagGrades.${contrast.onWhite.grade}`)})`,
        `${formatContrastRatio(contrast.onDark.ratio)} (${t(`wcagGrades.${contrast.onDark.grade}`)})`,
        recommended,
      ]
        .map(csvCell)
        .join(',');
    });

    downloadText('color_palette.csv', [headerRow, ...dataRows].join('\n'), 'text/csv');
  };

  const lockedCount = swatches.filter((item) => item.locked).length;
  const kbd = (chunks: ReactNode) => (
    <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-xs text-neutral-700 shadow-sm">
      {chunks}
    </kbd>
  );

  const toolbarBtn = 'btn btn-secondary text-xs sm:text-sm py-2 px-3';
  const activeCollection = collectionTab === 'recent' ? history : favorites;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 左侧控制面板 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <OptionToggle
            label={t('countLabel')}
            value={String(size)}
            options={PALETTE_SIZES.map((n) => ({
              value: String(n),
              label: t('countOption', { count: n }),
            }))}
            onChange={handleSizeChange}
          />

          <div className="space-y-2 min-w-0">
            <OptionToggle
              label={t('harmonyLabel')}
              value={harmony}
              options={HARMONY_MODES.map((mode) => ({
                value: mode,
                label: t(`harmonies.${mode}`),
              }))}
              onChange={handleHarmonyChange}
            />
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t(`harmonyHints.${harmony}`)}
            </p>
          </div>

          <div className="space-y-2 min-w-0">
            <OptionToggle
              label={t('moodLabel')}
              value={mood}
              options={PALETTE_MOODS.map((tone) => ({
                value: tone,
                label: t(`moods.${tone}`),
              }))}
              onChange={handleMoodChange}
            />
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t(`moodHints.${mood}`)}
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => regenerate(size, harmony, mood)}
                className="btn btn-primary flex-1 sm:flex-initial"
              >
                {t('generateButton')}
              </button>
              <button
                type="button"
                onClick={toggleFavorite}
                aria-pressed={isCurrentFavorite}
                disabled={swatches.length < 3}
                className={`btn text-sm py-2.5 px-4 inline-flex items-center justify-center gap-1.5 ${
                  isCurrentFavorite
                    ? 'bg-primary-50 text-primary-700 border border-primary-300 hover:bg-primary-100'
                    : 'btn-secondary'
                }`}
              >
                <HeartIcon filled={isCurrentFavorite} />
                <span>{isCurrentFavorite ? t('savedButton') : t('saveButton')}</span>
              </button>
            </div>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t.rich('spaceHint', { key: kbd })}
            </p>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('lockHint')}
            </p>
          </div>
        </div>

        {/* 右侧色板结果与导出区 */}
        <div className="lg:w-3/5 space-y-5 min-w-0">
          {/* 标题栏 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              <span className="rounded-full bg-primary-50 border border-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                {t(`harmonies.${harmony}`)} · {t(`moods.${mood}`)}
              </span>
            </div>
            {lockedCount > 0 && (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-500">
                <span>{t('lockedCount', { count: lockedCount })}</span>
                <button
                  type="button"
                  onClick={unlockAll}
                  className="underline underline-offset-2 hover:text-primary-700"
                >
                  {t('unlockAll')}
                </button>
              </div>
            )}
          </div>

          {/* 连续色带预览条 */}
          {swatches.length > 0 && (
            <div
              className="flex h-14 sm:h-16 overflow-hidden rounded-xl border border-neutral-200 shadow-sm"
              role="img"
              aria-label={t('paletteStripLabel', { colors: currentHexes.join(', ') })}
            >
              {swatches.map((swatch) => {
                const contrast = analyzeContrast(swatch.hex);
                const textColor = contrast.bestText === 'white' ? WHITE_HEX : DARK_HEX;
                return (
                  <button
                    key={`strip-${swatch.id}`}
                    type="button"
                    onClick={() => copyWithFeedback(`strip-${swatch.id}`, swatch.hex)}
                    title={t('copyValue', { value: swatch.hex })}
                    className="flex-1 min-w-0 flex items-end justify-center p-1.5 transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
                    style={{ backgroundColor: swatch.hex, color: textColor }}
                  >
                    <span
                      dir="ltr"
                      className="hidden sm:inline font-mono text-[11px] font-semibold truncate"
                    >
                      {copiedKey === `strip-${swatch.id}` ? t('copiedShort') : swatch.hex}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 色块网格 */}
          <div className="bg-neutral-50 rounded-xl p-3 sm:p-4 min-h-[280px]" aria-live="polite">
            {swatches.length > 0 ? (
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {swatches.map((swatch, index) => {
                  const rgb = hexToRgb(swatch.hex);
                  const hsl = rgbToHsl(rgb);
                  const contrast = analyzeContrast(swatch.hex);
                  const textColor = contrast.bestText === 'white' ? WHITE_HEX : DARK_HEX;
                  const formatValues: Record<ColorFormat, string> = {
                    hex: swatch.hex,
                    rgb: formatRgb(rgb),
                    hsl: formatHsl(hsl),
                  };

                  const subtleOverlay =
                    contrast.bestText === 'white'
                      ? 'bg-white/15 hover:bg-white/25'
                      : 'bg-black/10 hover:bg-black/20';
                  const activeOverlay =
                    contrast.bestText === 'white' ? 'bg-white/30' : 'bg-black/20';

                  return (
                    <li
                      key={swatch.id}
                      className={`overflow-hidden rounded-xl bg-white border transition-shadow min-w-0 ${
                        swatch.locked
                          ? 'border-primary-500 ring-2 ring-primary-500/30 shadow-sm'
                          : 'border-neutral-200 shadow-sm'
                      }`}
                    >
                      <span className="sr-only">{t('swatchAria', { number: index + 1 })}</span>

                      {/* 顶部色彩展示与快捷操作 */}
                      <div
                        className="p-3 flex flex-col justify-between min-h-[104px]"
                        style={{ backgroundColor: swatch.hex, color: textColor }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            dir="ltr"
                            className="text-xs font-semibold opacity-85 font-mono"
                          >
                            #{index + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveSwatch(index, -1)}
                              disabled={index === 0}
                              aria-label={t('movePrev')}
                              title={t('movePrev')}
                              className={`rounded-md p-1 transition-colors disabled:opacity-35 ${subtleOverlay}`}
                            >
                              <ArrowIcon direction="prev" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSwatch(index, 1)}
                              disabled={index === swatches.length - 1}
                              aria-label={t('moveNext')}
                              title={t('moveNext')}
                              className={`rounded-md p-1 transition-colors disabled:opacity-35 ${subtleOverlay}`}
                            >
                              <ArrowIcon direction="next" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleLock(swatch.id)}
                              aria-pressed={swatch.locked}
                              aria-label={swatch.locked ? t('unlockLabel') : t('lockLabel')}
                              title={swatch.locked ? t('unlockLabel') : t('lockLabel')}
                              className={`rounded-md p-1 transition-colors ${
                                swatch.locked ? activeOverlay : subtleOverlay
                              }`}
                            >
                              <LockIcon locked={swatch.locked} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-end justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyWithFeedback(`${swatch.id}-banner`, swatch.hex)}
                            aria-label={t('copyValue', { value: swatch.hex })}
                            className="font-mono text-base font-bold tracking-tight hover:underline underline-offset-2 text-start"
                            dir="ltr"
                          >
                            {copiedKey === `${swatch.id}-banner` ? t('copied') : swatch.hex}
                          </button>
                          <span
                            dir="ltr"
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold font-mono ${
                              contrast.bestText === 'white' ? 'bg-white/20' : 'bg-black/10'
                            }`}
                            title={t('bestContrastTooltip', {
                              text: contrast.bestText === 'white' ? WHITE_HEX : DARK_HEX,
                            })}
                          >
                            {formatContrastRatio(contrast.bestRatio)}{' '}
                            {t(`wcagGrades.${contrast.bestGrade}`)}
                          </span>
                        </div>
                      </div>

                      {/* 可单击复制的色值列表 */}
                      <div className="p-2.5 space-y-1">
                        {COLOR_FORMATS.map((fmt) => {
                          const key = `${swatch.id}-${fmt}`;
                          const value = formatValues[fmt];
                          const isCopied = copiedKey === key;
                          return (
                            <button
                              key={fmt}
                              type="button"
                              onClick={() => copyWithFeedback(key, value)}
                              aria-label={t('copyValue', { value })}
                              className="w-full flex items-center justify-between gap-2 rounded-md px-2 py-1 text-start hover:bg-neutral-100 transition-colors"
                            >
                              <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-400 shrink-0">
                                {t(`formats.${fmt}`)}
                              </span>
                              <span
                                dir="ltr"
                                className={`min-w-0 truncate text-end font-mono text-xs ${
                                  isCopied
                                    ? 'text-primary-700 font-sans font-semibold'
                                    : 'text-neutral-800'
                                }`}
                              >
                                {isCopied ? t('copied') : value}
                              </span>
                            </button>
                          );
                        })}

                        {/* 实时 WCAG 2.1 双前景色对比度徽章（#FFFFFF vs #111827） */}
                        <div className="pt-1.5 mt-1 border-t border-neutral-100 grid grid-cols-2 gap-1.5">
                          <div
                            className={`flex items-center justify-between gap-1 rounded-md border px-1.5 py-1 min-w-0 ${gradeBadgeClasses(
                              contrast.onWhite.grade
                            )}`}
                            title={t('contrastWhiteHint')}
                          >
                            <span
                              className="inline-flex h-4 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold border border-black/10"
                              style={{ backgroundColor: swatch.hex, color: WHITE_HEX }}
                              aria-hidden="true"
                            >
                              Aa
                            </span>
                            <span dir="ltr" className="font-mono text-[10px] font-semibold truncate">
                              {formatContrastRatio(contrast.onWhite.ratio)}{' '}
                              {t(`wcagGrades.${contrast.onWhite.grade}`)}
                            </span>
                          </div>
                          <div
                            className={`flex items-center justify-between gap-1 rounded-md border px-1.5 py-1 min-w-0 ${gradeBadgeClasses(
                              contrast.onDark.grade
                            )}`}
                            title={t('contrastDarkHint')}
                          >
                            <span
                              className="inline-flex h-4 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold border border-black/10"
                              style={{ backgroundColor: swatch.hex, color: DARK_HEX }}
                              aria-hidden="true"
                            >
                              Aa
                            </span>
                            <span dir="ltr" className="font-mono text-[10px] font-semibold truncate">
                              {formatContrastRatio(contrast.onDark.ratio)}{' '}
                              {t(`wcagGrades.${contrast.onDark.grade}`)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="h-[248px] flex items-center justify-center text-center text-neutral-400 px-4">
                {t('empty')}
              </div>
            )}
          </div>

          {/* 一键导出工具栏 + 代码预览 */}
          {swatches.length > 0 && (
            <div className="space-y-3">
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                {t('copyHint')}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyWithFeedback('copy-css', cssSnippet)}
                  className={toolbarBtn}
                >
                  {copiedKey === 'copy-css' ? t('copied') : t('copyCss')}
                </button>
                <button
                  type="button"
                  onClick={() => copyWithFeedback('copy-tailwind', tailwindSnippet)}
                  className={toolbarBtn}
                >
                  {copiedKey === 'copy-tailwind' ? t('copied') : t('copyTailwind')}
                </button>
                <button
                  type="button"
                  onClick={() => copyWithFeedback('copy-json', jsonSnippet)}
                  className={toolbarBtn}
                >
                  {copiedKey === 'copy-json' ? t('copied') : t('copyJson')}
                </button>
                <button type="button" onClick={handleExportTxt} className={toolbarBtn}>
                  {t('exportTxt')}
                </button>
                <button type="button" onClick={handleExportCsv} className={toolbarBtn}>
                  {t('exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCodePreview((prev) => !prev)}
                  aria-expanded={showCodePreview}
                  className="text-xs sm:text-sm font-medium text-primary-700 hover:text-primary-800 px-2 py-2 underline underline-offset-2"
                >
                  {showCodePreview ? t('hideCodePreview') : t('showCodePreview')}
                </button>
              </div>

              {showCodePreview && (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 gap-0.5">
                      {EXPORT_TABS.map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setExportTab(tab)}
                          aria-pressed={exportTab === tab}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            exportTab === tab
                              ? 'bg-primary-600 text-white'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {t(`exportTabs.${tab}`)}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyWithFeedback(`preview-${exportTab}`, activeSnippet)}
                      className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-2"
                    >
                      {copiedKey === `preview-${exportTab}` ? t('copied') : t('copySnippet')}
                    </button>
                  </div>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto rounded-lg bg-neutral-900 text-neutral-100 p-3 text-xs font-mono leading-relaxed"
                  >
                    <code>{activeSnippet}</code>
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* 最近 10 套历史与本地收藏夹 */}
          <div className="pt-3 border-t border-neutral-200 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setCollectionTab('recent')}
                  aria-pressed={collectionTab === 'recent'}
                  className={`rounded-md px-3 py-1 text-xs sm:text-sm font-medium transition-colors ${
                    collectionTab === 'recent'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('recentTab', { count: history.length })}
                </button>
                <button
                  type="button"
                  onClick={() => setCollectionTab('favorites')}
                  aria-pressed={collectionTab === 'favorites'}
                  className={`rounded-md px-3 py-1 text-xs sm:text-sm font-medium transition-colors ${
                    collectionTab === 'favorites'
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('favoritesTab', { count: favorites.length })}
                </button>
              </div>
              {collectionTab === 'recent' && history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-xs text-neutral-500 hover:text-neutral-800 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>

            {activeCollection.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeCollection.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-2 min-w-0"
                  >
                    <button
                      type="button"
                      onClick={() => applySavedPalette(item)}
                      className="flex-1 min-w-0 text-start group space-y-1"
                      aria-label={t('loadPaletteAria', { colors: item.hexes.join(', ') })}
                    >
                      <div className="flex h-6 overflow-hidden rounded-md border border-black/10">
                        {item.hexes.map((hex, i) => (
                          <span
                            key={`${item.id}-${i}`}
                            className="flex-1"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[11px] text-neutral-500">
                        <span className="truncate group-hover:text-primary-700">
                          {t(`harmonies.${item.harmony}`)} · {t(`moods.${item.mood}`)}
                        </span>
                        <span dir="ltr" className="font-mono shrink-0">
                          {item.hexes.length}
                        </span>
                      </div>
                    </button>
                    {collectionTab === 'favorites' && (
                      <button
                        type="button"
                        onClick={() => removeFavorite(item.id)}
                        aria-label={t('removeFavorite')}
                        title={t('removeFavorite')}
                        className="rounded-md p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                {collectionTab === 'recent' ? t('emptyHistory') : t('emptyFavorites')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
