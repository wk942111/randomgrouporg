'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';
import {
  CATEGORY_ICONS,
  EMOJIS,
  EMOJI_CATEGORIES,
  EMOJI_COUNTS_BY_CATEGORY,
  filterEmojis,
  pickEmojis,
  pickStoryEmojis,
  type EmojiCategory,
  type EmojiItem,
} from './emojis';

const MIN_COUNT = 1;
const MAX_COUNT = 30;
const HISTORY_SIZE = 10;
const FAVORITES_LIMIT = 20;
const FAVORITES_STORAGE_KEY = 'rg_emoji_favorites_v1';
const ROLL_DURATION_MS = 450;
const ROLL_TICK_MS = 55;

type SeparatorMode = 'none' | 'space';

interface HistoryEntry {
  id: number;
  emojis: EmojiItem[];
  isStory: boolean;
}

interface FavoriteCombo {
  id: string;
  chars: string[];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function loadFavorites(): FavoriteCombo[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is FavoriteCombo =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as FavoriteCombo).id === 'string' &&
          Array.isArray((item as FavoriteCombo).chars) &&
          (item as FavoriteCombo).chars.every((c) => typeof c === 'string')
      )
      .slice(0, FAVORITES_LIMIT);
  } catch {
    return [];
  }
}

function saveFavorites(items: FavoriteCombo[]): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}

export function EmojiGenerator() {
  const t = useTranslations('tools.emojiGenerator.ui');
  const noRepeatsId = useId();

  const [selectedCategories, setSelectedCategories] = useState<EmojiCategory[]>([
    ...EMOJI_CATEGORIES,
  ]);
  const [count, setCount] = useState(5);
  const [noRepeats, setNoRepeats] = useState(true);
  const [separator, setSeparator] = useState<SeparatorMode>('none');

  const [result, setResult] = useState<EmojiItem[] | null>(null);
  const [preview, setPreview] = useState<EmojiItem[] | null>(null);
  const [isStoryResult, setIsStoryResult] = useState(false);
  const [copiedSingleIndex, setCopiedSingleIndex] = useState<number | null>(null);
  const [copiedSingleLabel, setCopiedSingleLabel] = useState<string | null>(null);
  const [copiedComboId, setCopiedComboId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [favorites, setFavorites] = useState<FavoriteCombo[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{
    interval?: number;
    timeout?: number;
    toast?: number;
    comboToast?: number;
  }>({});
  const historyIdRef = useRef(0);

  const pool = useMemo(() => filterEmojis(selectedCategories), [selectedCategories]);
  const isRolling = preview !== null;
  const shown = preview ?? result;

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const stopRollTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current.interval = undefined;
    timersRef.current.timeout = undefined;
  };

  useEffect(
    () => () => {
      stopRollTimers();
      window.clearTimeout(timersRef.current.toast);
      window.clearTimeout(timersRef.current.comboToast);
    },
    []
  );

  const categoryLabel = (category: EmojiCategory) => t(`categories.${category}`);
  const joinChars = (chars: string[]) => chars.join(separator === 'space' ? ' ' : '');

  const toggleCategory = (category: EmojiCategory) => {
    setError(null);
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : EMOJI_CATEGORIES.filter((item) => item === category || current.includes(item))
    );
  };

  const selectAllCategories = () => {
    setError(null);
    setSelectedCategories([...EMOJI_CATEGORIES]);
  };

  const finishDraw = (picked: EmojiItem[], isStory: boolean) => {
    stopRollTimers();
    setPreview(null);
    setResult(picked);
    setIsStoryResult(isStory);
    setCopiedSingleIndex(null);
    setCopiedSingleLabel(null);
    historyIdRef.current += 1;
    const entry: HistoryEntry = { id: historyIdRef.current, emojis: picked, isStory };
    setHistory((current) => [entry, ...current].slice(0, HISTORY_SIZE));
  };

  const runRoll = (picked: EmojiItem[], sourcePool: readonly EmojiItem[], isStory: boolean) => {
    if (prefersReducedMotion()) {
      finishDraw(picked, isStory);
      return;
    }

    const randomFrame = () =>
      Array.from({ length: picked.length }, () => sourcePool[randomInt(sourcePool.length)]);
    setPreview(randomFrame());
    timersRef.current.interval = window.setInterval(
      () => setPreview(randomFrame()),
      ROLL_TICK_MS
    );
    timersRef.current.timeout = window.setTimeout(
      () => finishDraw(picked, isStory),
      ROLL_DURATION_MS
    );
  };

  const handleGenerate = () => {
    if (isRolling) return;
    if (pool.length === 0) {
      setError(t('errorNoCategory'));
      return;
    }
    if (noRepeats && count > pool.length) {
      setError(t('errorTooMany', { available: pool.length }));
      return;
    }
    setError(null);

    const picked = pickEmojis(pool, count, noRepeats);
    runRoll(picked, pool, false);
  };

  const handleStoryCombo = (storyCount: number) => {
    if (isRolling) return;
    setError(null);
    const picked = pickStoryEmojis(storyCount);
    runRoll(picked, EMOJIS, true);
  };

  const handleClear = () => {
    stopRollTimers();
    setPreview(null);
    setResult(null);
    setIsStoryResult(false);
    setCopiedSingleIndex(null);
    setCopiedSingleLabel(null);
    setError(null);
  };

  const handleCopySingle = async (item: EmojiItem, index: number) => {
    if (isRolling) return;
    const ok = await copyText(item.char);
    if (!ok) return;
    setCopiedSingleIndex(index);
    setCopiedSingleLabel(`${item.char} ${item.name}`);
    window.clearTimeout(timersRef.current.toast);
    timersRef.current.toast = window.setTimeout(() => {
      setCopiedSingleIndex(null);
      setCopiedSingleLabel(null);
    }, 1600);
  };

  const handleCopySavedCombo = async (id: string, chars: string[]) => {
    const ok = await copyText(joinChars(chars));
    if (!ok) return;
    setCopiedComboId(id);
    window.clearTimeout(timersRef.current.comboToast);
    timersRef.current.comboToast = window.setTimeout(() => setCopiedComboId(null), 1600);
  };

  const currentComboKey = result ? result.map((e) => e.char).join('') : '';
  const isCurrentFavorited =
    Boolean(currentComboKey) && favorites.some((fav) => fav.chars.join('') === currentComboKey);

  const handleToggleFavorite = () => {
    if (!result || result.length === 0) return;
    const chars = result.map((item) => item.char);
    const signature = chars.join('');
    setFavorites((current) => {
      const exists = current.some((fav) => fav.chars.join('') === signature);
      const next = exists
        ? current.filter((fav) => fav.chars.join('') !== signature)
        : [{ id: `${Date.now()}-${randomInt(100000)}`, chars }, ...current].slice(
            0,
            FAVORITES_LIMIT
          );
      saveFavorites(next);
      return next;
    });
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites((current) => {
      const next = current.filter((fav) => fav.id !== id);
      saveFavorites(next);
      return next;
    });
  };

  const toPlainText = (): string => {
    if (!result) return '';
    return joinChars(result.map((item) => item.char));
  };

  const toCsv = (): string => {
    if (!result) return '';
    const header = [t('csvEmoji'), t('csvName'), t('csvCategory')].map(csvCell).join(',');
    const rows = result.map((item) =>
      [item.char, item.name, categoryLabel(item.category)].map(csvCell).join(',')
    );
    return [header, ...rows].join('\n');
  };

  const allSelected = selectedCategories.length === EMOJI_CATEGORIES.length;
  const isSingle = shown?.length === 1;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          {/* 故事 / 猜词快捷组合 */}
          <div className="rounded-lg bg-primary-50/70 border border-primary-100 p-3.5 space-y-2.5">
            <p className="text-sm font-medium text-primary-900">{t('storyTitle')}</p>
            <p className="text-xs text-primary-700">{t('storyHint')}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleStoryCombo(3)}
                disabled={isRolling}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 bg-white disabled:opacity-70"
              >
                {t('storyButton3')}
              </button>
              <button
                type="button"
                onClick={() => handleStoryCombo(5)}
                disabled={isRolling}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 bg-white disabled:opacity-70"
              >
                {t('storyButton5')}
              </button>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-neutral-700">
              {t('categoriesLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={allSelected}
                onClick={selectAllCategories}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                  allSelected
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                }`}
              >
                {t('allCategories')}
              </button>
              {EMOJI_CATEGORIES.map((category) => {
                const isActive = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleCategory(category)}
                    className={`px-2.5 py-1.5 text-xs sm:text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:border-primary-300'
                    }`}
                  >
                    <span aria-hidden="true" className="me-1">
                      {CATEGORY_ICONS[category]}
                    </span>
                    {categoryLabel(category)}{' '}
                    <span className="text-xs opacity-70">
                      ({EMOJI_COUNTS_BY_CATEGORY[category]})
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-neutral-500">
              {t('availableCount', { count: pool.length, total: EMOJIS.length })}
            </p>
          </fieldset>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={(next) => {
              setCount(next);
              setError(null);
            }}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { min: MIN_COUNT, max: MAX_COUNT })}
          />

          <div className="flex items-start gap-3">
            <input
              id={noRepeatsId}
              type="checkbox"
              checked={noRepeats}
              onChange={(event) => {
                setNoRepeats(event.target.checked);
                setError(null);
              }}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <label htmlFor={noRepeatsId} className="text-sm font-medium text-neutral-700">
              {t('noRepeatsLabel')}
            </label>
          </div>

          <OptionToggle
            label={t('separatorLabel')}
            value={separator}
            onChange={setSeparator}
            options={[
              { value: 'none', label: t('separatorNone') },
              { value: 'space', label: t('separatorSpace') },
            ]}
          />

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {result ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果区 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
              {result && !isRolling && isStoryResult && (
                <span className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                  {t('storyBadge')}
                </span>
              )}
            </div>
            {result && !isRolling && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  aria-pressed={isCurrentFavorited}
                  className={`btn text-sm py-2 px-3 border ${
                    isCurrentFavorited
                      ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                      : 'btn-secondary'
                  }`}
                >
                  {isCurrentFavorited ? t('favoritedButton') : t('favoriteButton')}
                </button>
                <ResultToolbar
                  getText={toPlainText}
                  getCsv={toCsv}
                  fileName="random_emojis"
                  labels={{
                    copy: t('copyAllButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              </div>
            )}
          </div>

          <div
            className="min-h-[280px] bg-neutral-50 rounded-lg p-3 sm:p-4"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shown ? (
              isSingle ? (
                <div className="h-full min-h-[248px] flex flex-col items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopySingle(shown[0], 0)}
                    aria-label={t('copySingleAria', { name: shown[0].name })}
                    title={shown[0].name}
                    className={`w-full max-w-xs bg-white rounded-xl shadow-sm p-6 sm:p-8 text-center border border-transparent hover:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 transition ${
                      isRolling ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
                    }`}
                  >
                    <span className="block text-7xl sm:text-8xl leading-none mb-4">
                      {shown[0].char}
                    </span>
                    <span className="block text-base font-medium text-neutral-900 break-words">
                      {shown[0].name}
                    </span>
                    <span className="mt-2 inline-block rounded-full bg-primary-50 px-3 py-0.5 text-xs font-medium text-primary-700">
                      {categoryLabel(shown[0].category)}
                    </span>
                    <span className="mt-3 block text-xs text-primary-600 font-medium">
                      {copiedSingleIndex === 0 ? t('copied') : t('tapToCopy')}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                    <span>{t('tapToCopyHint')}</span>
                    {copiedSingleLabel && (
                      <span
                        role="status"
                        className="rounded-full bg-primary-600 text-white px-2.5 py-0.5 font-medium"
                      >
                        {t('copiedSingle', { item: copiedSingleLabel })}
                      </span>
                    )}
                  </div>

                  {/* 320px/375px 手机下每行 3–4 个紧凑网格，绝不横向溢出 */}
                  <ul className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-2.5">
                    {shown.map((item, index) => {
                      const isJustCopied = copiedSingleIndex === index;
                      return (
                        <li key={isRolling ? index : `${index}-${item.char}`} className="min-w-0">
                          <button
                            type="button"
                            onClick={() => handleCopySingle(item, index)}
                            aria-label={t('copySingleAria', { name: item.name })}
                            title={`${item.name} (${categoryLabel(item.category)})`}
                            className={`w-full aspect-square flex flex-col items-center justify-center rounded-xl bg-white border shadow-sm p-1.5 transition hover:border-primary-400 hover:shadow focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                              isJustCopied
                                ? 'border-primary-500 bg-primary-50/60'
                                : 'border-neutral-100'
                            } ${isRolling ? 'opacity-65 scale-95' : 'opacity-100 scale-100'}`}
                          >
                            <span className="text-3xl sm:text-4xl leading-none">{item.char}</span>
                            <span className="mt-1.5 text-[10px] leading-tight text-neutral-500 truncate max-w-full px-0.5">
                              {isJustCopied ? t('copied') : item.name}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )
            ) : (
              <div className="h-[248px] flex items-center justify-center text-center text-neutral-400 px-4">
                {t('empty')}
              </div>
            )}
          </div>

          {/* 收藏的组合 */}
          {favorites.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">
                  {t('favoritesTitle', { count: favorites.length })}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFavorites([]);
                    saveFavorites([]);
                  }}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearFavorites')}
                </button>
              </div>
              <ul className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
                {favorites.map((fav) => (
                  <li
                    key={fav.id}
                    className="px-3 py-2 flex items-center justify-between gap-2 text-start"
                  >
                    <span className="text-xl tracking-wide break-all min-w-0">
                      {joinChars(fav.chars)}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopySavedCombo(fav.id, fav.chars)}
                        className="text-xs font-medium text-primary-600 hover:text-primary-700"
                      >
                        {copiedComboId === fav.id ? t('copied') : t('copyShort')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(fav.id)}
                        className="text-xs text-neutral-400 hover:text-red-600"
                        aria-label={t('removeFavorite')}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 最近抽取 */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600 underline underline-offset-2"
                >
                  {t('clearHistory')}
                </button>
              )}
            </div>
            {history.length > 0 ? (
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                {history.map((entry) => {
                  const chars = entry.emojis.map((item) => item.char);
                  const rowKey = `hist-${entry.id}`;
                  return (
                    <li
                      key={entry.id}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-start"
                    >
                      <span className="text-lg break-all min-w-0">
                        {joinChars(chars)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopySavedCombo(rowKey, chars)}
                        className="text-xs font-medium text-neutral-500 hover:text-primary-600 shrink-0"
                      >
                        {copiedComboId === rowKey ? t('copied') : t('copyShort')}
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">
                {t('historyEmpty', { max: HISTORY_SIZE })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
