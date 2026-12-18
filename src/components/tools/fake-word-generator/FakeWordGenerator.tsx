'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { shuffle } from '@/utils/random';
import {
  PRESET_EXAMPLES,
  formatWordCase,
  generateFakeWords,
  sanitizeAffix,
  type GeneratedFakeWord,
  type PhonotacticPreset,
  type SyllableMode,
  type WordCase,
} from '@/utils/fakeWordEngine';

type ViewMode = 'list' | 'flashcard' | 'favorites';

const FAVORITES_STORAGE_KEY = 'fakeWordGenerator.favorites.v1';
const PRESET_LIST: PhonotacticPreset[] = ['english', 'latin', 'elvish', 'scifi'];
const SYLLABLE_MODES: SyllableMode[] = [0, 1, 2, 3, 4];
const QUICK_COUNTS = [6, 12, 24, 50] as const;
const AUTOPLAY_SECONDS = [2, 3, 5] as const;

export function FakeWordGenerator() {
  const t = useTranslations('tools.fakeWordGenerator.ui');

  const [preset, setPreset] = useState<PhonotacticPreset>('english');
  const [syllables, setSyllables] = useState<SyllableMode>(2);
  const [minLength, setMinLength] = useState<number>(4);
  const [maxLength, setMaxLength] = useState<number>(10);
  const [startsWith, setStartsWith] = useState<string>('');
  const [endsWith, setEndsWith] = useState<string>('');
  const [allowClusters, setAllowClusters] = useState<boolean>(true);
  const [wordCase, setWordCase] = useState<WordCase>('lower');
  const [count, setCount] = useState<number>(12);

  const [words, setWords] = useState<GeneratedFakeWord[]>([]);
  const [isPartial, setIsPartial] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 课堂闪卡状态
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [showDots, setShowDots] = useState<boolean>(true);
  const [showPattern, setShowPattern] = useState<boolean>(true);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [autoPlaySec, setAutoPlaySec] = useState<number>(3);

  // 收藏词表状态（持久化在本地 localStorage）
  const [favorites, setFavorites] = useState<GeneratedFakeWord[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavorites(parsed.slice(0, 200));
        }
      }
    } catch {
      // 忽略本地存储读取异常
    }
  }, []);

  const persistFavorites = useCallback((next: GeneratedFakeWord[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 忽略本地存储配额异常
    }
  }, []);

  const runGenerate = useCallback(
    (overrides?: {
      preset?: PhonotacticPreset;
      syllables?: SyllableMode;
      minLength?: number;
      maxLength?: number;
      startsWith?: string;
      endsWith?: string;
      allowClusters?: boolean;
      wordCase?: WordCase;
      count?: number;
    }) => {
      const result = generateFakeWords({
        preset: overrides?.preset ?? preset,
        syllables: overrides?.syllables ?? syllables,
        minLength: overrides?.minLength ?? minLength,
        maxLength: overrides?.maxLength ?? maxLength,
        startsWith: overrides?.startsWith ?? startsWith,
        endsWith: overrides?.endsWith ?? endsWith,
        allowClusters: overrides?.allowClusters ?? allowClusters,
        wordCase: overrides?.wordCase ?? wordCase,
        count: overrides?.count ?? count,
      });
      setWords(result.words);
      setIsPartial(result.partial);
      setCardIndex(0);
      setAutoPlay(false);
    },
    [preset, syllables, minLength, maxLength, startsWith, endsWith, allowClusters, wordCase, count]
  );

  // 仅在客户端挂载时生成首批伪词，避免 SSR 水合差异
  useEffect(() => {
    const initial = generateFakeWords({
      preset: 'english',
      syllables: 2,
      minLength: 4,
      maxLength: 10,
      startsWith: '',
      endsWith: '',
      allowClusters: true,
      wordCase: 'lower',
      count: 12,
    });
    setWords(initial.words);
    setIsPartial(initial.partial);
  }, []);

  // 切换大小写格式时即时重排已有列表
  const handleCaseChange = (nextCase: WordCase) => {
    setWordCase(nextCase);
    setWords((prev) =>
      prev.map((item) => {
        const formatted = formatWordCase(item.syllables, nextCase);
        return {
          ...item,
          word: formatted.word,
          syllables: formatted.syllables,
          dotted: formatted.dotted,
        };
      })
    );
  };

  // 自动切卡定时器
  useEffect(() => {
    if (viewMode !== 'flashcard' || !autoPlay || words.length <= 1) return;
    const timer = window.setInterval(() => {
      setCardIndex((prev) => (prev + 1) % words.length);
    }, autoPlaySec * 1000);
    return () => window.clearInterval(timer);
  }, [viewMode, autoPlay, autoPlaySec, words.length]);

  // 闪卡模式键盘左右键支持
  useEffect(() => {
    if (viewMode !== 'flashcard' || words.length <= 1) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (event.key === 'ArrowRight') {
        setCardIndex((prev) => (prev + 1) % words.length);
      } else if (event.key === 'ArrowLeft') {
        setCardIndex((prev) => (prev - 1 + words.length) % words.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, words.length]);

  const favoriteSet = useMemo(() => new Set(favorites.map((item) => item.rawWord)), [favorites]);

  const toggleFavorite = (item: GeneratedFakeWord) => {
    if (favoriteSet.has(item.rawWord)) {
      persistFavorites(favorites.filter((fav) => fav.rawWord !== item.rawWord));
    } else {
      persistFavorites([item, ...favorites].slice(0, 200));
    }
  };

  const handleCopySingle = async (item: GeneratedFakeWord) => {
    const ok = await copyText(item.word);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1500);
    }
  };

  const handleReset = () => {
    setPreset('english');
    setSyllables(2);
    setMinLength(4);
    setMaxLength(10);
    setStartsWith('');
    setEndsWith('');
    setAllowClusters(true);
    setWordCase('lower');
    setCount(12);
    runGenerate({
      preset: 'english',
      syllables: 2,
      minLength: 4,
      maxLength: 10,
      startsWith: '',
      endsWith: '',
      allowClusters: true,
      wordCase: 'lower',
      count: 12,
    });
  };

  const handleShuffleDeck = () => {
    setWords((prev) => shuffle(prev));
    setCardIndex(0);
  };

  const activeExportItems = viewMode === 'favorites' ? favorites : words;

  const getExportText = useCallback(() => {
    return activeExportItems.map((item) => `${item.word} (${item.dotted})`).join('\n');
  }, [activeExportItems]);

  const getExportCsv = useCallback(() => {
    const header = [
      csvCell(t('csvWord')),
      csvCell(t('csvSyllables')),
      csvCell(t('csvSyllableCount')),
      csvCell(t('csvLength')),
      csvCell(t('csvPreset')),
      csvCell(t('csvPattern')),
    ].join(',');
    const rows = activeExportItems.map((item) =>
      [
        csvCell(item.word),
        csvCell(item.dotted),
        String(item.syllableCount),
        String(item.length),
        csvCell(t(`presets.${item.preset}`)),
        csvCell(item.pattern),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  }, [activeExportItems, t]);

  const currentCard = words.length > 0 ? words[Math.min(cardIndex, words.length - 1)] : null;

  const presetLabel = (key: PhonotacticPreset) => t(`presets.${key}`);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 min-w-0">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-5 card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* 1. 音位规则体系切换 */}
        <fieldset className="min-w-0 space-y-2.5">
          <legend dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
            {t('presetLabel')}
          </legend>
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
            {PRESET_LIST.map((item) => {
              const active = preset === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPreset(item);
                    runGenerate({ preset: item });
                  }}
                  className={`rounded-xl border p-2.5 text-start transition-colors min-w-0 ${
                    active
                      ? 'border-primary-500 bg-primary-50/70 text-primary-900 shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  <div dir="auto" className="text-sm font-semibold break-words">
                    {presetLabel(item)}
                  </div>
                  <div dir="ltr" className="mt-0.5 text-xs font-mono text-neutral-500 truncate">
                    {PRESET_EXAMPLES[item]}
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2. 音节数选择 */}
        <OptionToggle<string>
          label={t('syllablesLabel')}
          value={String(syllables)}
          onChange={(val) => {
            const next = Number(val) as SyllableMode;
            setSyllables(next);
          }}
          options={SYLLABLE_MODES.map((mode) => ({
            value: String(mode),
            label: mode === 0 ? t('syllablesAny') : t('syllablesCount', { count: mode }),
          }))}
        />

        {/* 3. 字符长度区间 */}
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-4 min-w-0">
          <NumberStepper
            label={t('minLengthLabel')}
            value={minLength}
            min={2}
            max={14}
            onChange={(next) => {
              setMinLength(next);
              if (next > maxLength) setMaxLength(next);
            }}
          />
          <NumberStepper
            label={t('maxLengthLabel')}
            value={maxLength}
            min={3}
            max={18}
            onChange={(next) => {
              setMaxLength(next);
              if (next < minLength) setMinLength(next);
            }}
          />
        </div>

        {/* 4. 固定首字母 / 结尾音素 */}
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 min-w-0">
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="fake-word-starts-with"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('startsWithLabel')}
            </label>
            <input
              id="fake-word-starts-with"
              type="text"
              dir="ltr"
              maxLength={4}
              value={startsWith}
              placeholder={t('startsWithPlaceholder')}
              onChange={(e) => setStartsWith(sanitizeAffix(e.target.value))}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-mono text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="fake-word-ends-with"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('endsWithLabel')}
            </label>
            <input
              id="fake-word-ends-with"
              type="text"
              dir="ltr"
              maxLength={4}
              value={endsWith}
              placeholder={t('endsWithPlaceholder')}
              onChange={(e) => setEndsWith(sanitizeAffix(e.target.value))}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-mono text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>

        {/* 5. 辅音丛开关 */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={allowClusters}
              onChange={(e) => setAllowClusters(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span className="min-w-0">
              <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                {t('clustersLabel')}
              </span>
              <span dir="auto" className="block text-xs text-neutral-500 mt-0.5 break-words">
                {t('clustersHint')}
              </span>
            </span>
          </label>
        </div>

        {/* 6. 大小写格式与批量数量 */}
        <OptionToggle<WordCase>
          label={t('caseLabel')}
          value={wordCase}
          onChange={handleCaseChange}
          options={[
            { value: 'lower', label: t('caseLower') },
            { value: 'title', label: t('caseTitle') },
            { value: 'upper', label: t('caseUpper') },
          ]}
        />

        <div className="space-y-2.5 min-w-0">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            min={1}
            max={50}
            onChange={setCount}
          />
          <div className="flex flex-wrap gap-1.5">
            {QUICK_COUNTS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  count === n
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <span dir="ltr">{n}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 7. 生成与重置按钮 */}
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => runGenerate()}
            className="btn btn-primary flex-1 min-w-[140px] py-2.5 text-sm sm:text-base font-semibold"
          >
            {t('generateButton')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-secondary px-4 py-2.5 text-sm"
          >
            {t('resetButton')}
          </button>
        </div>
      </div>

      {/* 右侧结果展示区（列表 / 闪卡 / 收藏） */}
      <div
        aria-live="polite"
        className="lg:col-span-7 card p-4 sm:p-6 bg-white flex flex-col gap-4 min-w-0"
      >
        {/* 顶部视图切换与导出栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <div
            role="tablist"
            aria-label={t('viewModeAria')}
            className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => {
                setViewMode('list');
                setAutoPlay(false);
              }}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-primary-700 shadow-sm font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('tabList', { count: words.length })}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'flashcard'}
              onClick={() => setViewMode('flashcard')}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-md transition-colors ${
                viewMode === 'flashcard'
                  ? 'bg-white text-primary-700 shadow-sm font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('tabFlashcard')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'favorites'}
              onClick={() => {
                setViewMode('favorites');
                setAutoPlay(false);
              }}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-md transition-colors ${
                viewMode === 'favorites'
                  ? 'bg-white text-primary-700 shadow-sm font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('tabFavorites', { count: favorites.length })}
            </button>
          </div>

          {activeExportItems.length > 0 && (
            <ResultToolbar
              getText={getExportText}
              getCsv={getExportCsv}
              fileName={viewMode === 'favorites' ? 'favorite_fake_words' : `fake_words_${preset}`}
              labels={{
                copy: t('copyAll'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          )}
        </div>

        {/* 严格约束部分满足提示 */}
        {isPartial && viewMode !== 'favorites' && (
          <p
            dir="auto"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs sm:text-sm text-amber-800 break-words"
          >
            {t('partialNotice', { found: words.length, requested: count })}
          </p>
        )}

        {/* 视图 1：批量伪词列表 */}
        {viewMode === 'list' && (
          <div className="space-y-3 min-w-0">
            {words.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('noMatches')}
                </p>
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                {words.map((item) => {
                  const isFav = favoriteSet.has(item.rawWord);
                  const isCopied = copiedId === item.id;
                  return (
                    <li
                      key={item.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 hover:border-primary-300 hover:bg-white transition-colors p-3.5 flex flex-col justify-between gap-2.5 min-w-0"
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <div
                            dir="ltr"
                            className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight break-all"
                          >
                            {item.word}
                          </div>
                          <div
                            dir="ltr"
                            className="mt-0.5 text-xs sm:text-sm font-mono text-primary-700 break-all"
                          >
                            {item.dotted}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopySingle(item)}
                            aria-label={t('copyWordAria', { word: item.word })}
                            className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-600 hover:text-primary-700 hover:border-primary-300 transition-colors"
                          >
                            {isCopied ? t('copied') : t('copyShort')}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item)}
                            aria-pressed={isFav}
                            aria-label={
                              isFav
                                ? t('unstarWordAria', { word: item.word })
                                : t('starWordAria', { word: item.word })
                            }
                            className={`rounded-md border px-2 py-1 text-xs font-semibold transition-colors ${
                              isFav
                                ? 'border-amber-300 bg-amber-50 text-amber-600'
                                : 'border-neutral-200 bg-white text-neutral-400 hover:text-amber-500'
                            }`}
                          >
                            {isFav ? '★' : '☆'}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
                        <span
                          dir="ltr"
                          className="rounded bg-white border border-neutral-200 px-1.5 py-0.5 font-mono text-neutral-600"
                        >
                          {item.pattern}
                        </span>
                        <span dir="auto">
                          {t('wordMeta', { syllables: item.syllableCount, length: item.length })}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* 视图 2：课堂自然拼读解码大字闪卡 */}
        {viewMode === 'flashcard' && (
          <div className="space-y-4 min-w-0">
            {!currentCard ? (
              <div className="rounded-xl border border-dashed border-neutral-200 p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('noMatches')}
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border-2 border-primary-100 bg-gradient-to-b from-primary-50/60 to-white p-6 sm:p-10 text-center space-y-4 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                    <span dir="ltr" className="font-mono font-semibold text-primary-700">
                      {cardIndex + 1} / {words.length}
                    </span>
                    <span dir="auto" className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5">
                      {presetLabel(currentCard.preset)}
                    </span>
                  </div>

                  <div
                    dir="ltr"
                    className="py-4 sm:py-6 text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-wide text-neutral-900 break-all"
                  >
                    {showDots ? currentCard.dotted : currentCard.word}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-neutral-600">
                    {showPattern && (
                      <span
                        dir="ltr"
                        className="rounded-lg border border-primary-200 bg-white px-2.5 py-1 font-mono text-primary-800"
                      >
                        {currentCard.pattern}
                      </span>
                    )}
                    <span dir="auto" className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1">
                      {t('wordMeta', {
                        syllables: currentCard.syllableCount,
                        length: currentCard.length,
                      })}
                    </span>
                  </div>
                </div>

                {/* 闪卡控制栏 */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCardIndex((prev) => (prev - 1 + words.length) % words.length)}
                      disabled={words.length <= 1}
                      className="btn btn-secondary px-3.5 py-2 text-sm disabled:opacity-40"
                    >
                      {t('flashPrev')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardIndex((prev) => (prev + 1) % words.length)}
                      disabled={words.length <= 1}
                      className="btn btn-primary px-4 py-2 text-sm disabled:opacity-40"
                    >
                      {t('flashNext')}
                    </button>
                    <button
                      type="button"
                      onClick={handleShuffleDeck}
                      disabled={words.length <= 1}
                      className="btn btn-secondary px-3 py-2 text-sm disabled:opacity-40"
                    >
                      {t('flashShuffle')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(currentCard)}
                    aria-pressed={favoriteSet.has(currentCard.rawWord)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      favoriteSet.has(currentCard.rawWord)
                        ? 'border-amber-300 bg-amber-50 text-amber-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {favoriteSet.has(currentCard.rawWord) ? t('flashStarred') : t('flashStar')}
                  </button>
                </div>

                {/* 闪卡显示与自动切卡设置 */}
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-neutral-700">
                      <input
                        type="checkbox"
                        checked={showDots}
                        onChange={(e) => setShowDots(e.target.checked)}
                        className="h-4 w-4 rounded border-neutral-300 text-primary-600"
                      />
                      <span dir="auto">{t('flashShowDots')}</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-neutral-700">
                      <input
                        type="checkbox"
                        checked={showPattern}
                        onChange={(e) => setShowPattern(e.target.checked)}
                        className="h-4 w-4 rounded border-neutral-300 text-primary-600"
                      />
                      <span dir="auto">{t('flashShowPattern')}</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={autoPlay}
                      disabled={words.length <= 1}
                      onClick={() => setAutoPlay((prev) => !prev)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                        autoPlay
                          ? 'border-primary-500 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {autoPlay ? t('flashAutoStop') : t('flashAutoStart')}
                    </button>
                    <div className="inline-flex rounded-md border border-neutral-200 bg-white p-0.5">
                      {AUTOPLAY_SECONDS.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setAutoPlaySec(sec)}
                          className={`px-2 py-1 text-xs rounded transition-colors ${
                            autoPlaySec === sec
                              ? 'bg-primary-100 text-primary-800 font-semibold'
                              : 'text-neutral-500 hover:text-neutral-800'
                          }`}
                        >
                          <span dir="ltr">{sec}s</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* 视图 3：收藏词表 */}
        {viewMode === 'favorites' && (
          <div className="space-y-3 min-w-0">
            {favorites.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 p-8 text-center">
                <p dir="auto" className="text-sm text-neutral-600 break-words">
                  {t('favoritesEmpty')}
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                    {t('favoritesSummary', { count: favorites.length })}
                  </p>
                  <button
                    type="button"
                    onClick={() => persistFavorites([])}
                    className="text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    {t('clearFavorites')}
                  </button>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {favorites.map((item) => (
                    <li
                      key={item.rawWord}
                      className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <div dir="ltr" className="text-base sm:text-lg font-bold text-neutral-900 break-all">
                          {item.word}
                        </div>
                        <div dir="ltr" className="text-xs font-mono text-primary-700 break-all">
                          {item.dotted}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopySingle(item)}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-600 hover:text-primary-700"
                        >
                          {copiedId === item.id ? t('copied') : t('copyShort')}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item)}
                          aria-label={t('unstarWordAria', { word: item.word })}
                          className="rounded-md border border-amber-300 bg-white px-2 py-1 text-xs font-semibold text-amber-600 hover:bg-amber-50"
                        >
                          ✕
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
