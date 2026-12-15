'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { downloadText } from '@/utils/download';
import {
  analyzeHaiku,
  buildHaikuCardSvg,
  countLineSyllables,
  generateHaiku,
  rerollSingleLine,
  TARGET_SYLLABLES,
  type ConcreteHaikuTheme,
  type HaikuCardStyle,
  type HaikuMood,
  type HaikuTheme,
} from '@/utils/haiku';

interface SavedHaiku {
  id: string;
  lines: [string, string, string];
  theme: ConcreteHaikuTheme;
  style: HaikuCardStyle;
}

const FAVORITES_STORAGE_KEY = 'haikuGenerator.favorites.v1';
const STYLE_STORAGE_KEY = 'haikuGenerator.cardStyle.v1';
const MAX_SAVED_HAIKUS = 30;

const THEME_ORDER: readonly HaikuTheme[] = [
  'all',
  'spring',
  'summer',
  'autumn',
  'winter',
  'nature',
  'tech',
  'humor',
];

const MOOD_ORDER: readonly HaikuMood[] = ['any', 'calm', 'vivid', 'playful', 'reflective'];

const CARD_STYLES: readonly HaikuCardStyle[] = ['washi', 'minimal', 'ink'];

const INITIAL_LINES: [string, string, string] = [
  'Pink cherry blossoms',
  'drifting down a quiet lane',
  'spring breathes once again',
];

export function HaikuGenerator() {
  const t = useTranslations('tools.haikuGenerator.ui');

  const [theme, setTheme] = useState<HaikuTheme>('all');
  const [activeTheme, setActiveTheme] = useState<ConcreteHaikuTheme>('spring');
  const [mood, setMood] = useState<HaikuMood>('any');
  const [keyword, setKeyword] = useState('');
  const [keywordWoven, setKeywordWoven] = useState(false);
  const [cardStyle, setCardStyle] = useState<HaikuCardStyle>('washi');

  const [lines, setLines] = useState<[string, string, string]>(INITIAL_LINES);
  const [locked, setLocked] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [favorites, setFavorites] = useState<SavedHaiku[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Restore saved favorites & preferred card style from localStorage
  useEffect(() => {
    try {
      const savedStyle = window.localStorage.getItem(STYLE_STORAGE_KEY);
      if (savedStyle === 'washi' || savedStyle === 'minimal' || savedStyle === 'ink') {
        setCardStyle(savedStyle);
      }
      const rawFavs = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (rawFavs) {
        const parsed = JSON.parse(rawFavs) as unknown;
        if (Array.isArray(parsed)) {
          const valid: SavedHaiku[] = parsed
            .filter(
              (item): item is SavedHaiku =>
                typeof item === 'object' &&
                item !== null &&
                typeof (item as SavedHaiku).id === 'string' &&
                Array.isArray((item as SavedHaiku).lines) &&
                (item as SavedHaiku).lines.length === 3 &&
                (item as SavedHaiku).lines.every((l) => typeof l === 'string')
            )
            .slice(0, MAX_SAVED_HAIKUS);
          setFavorites(valid);
        }
      }
    } catch {
      // Ignore storage access failures in private browsing
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, cardStyle);
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage write failures
    }
  }, [cardStyle, favorites, isLoaded]);

  const analysis = useMemo(() => analyzeHaiku(lines), [lines]);
  const keywordSyllables = useMemo(() => countLineSyllables(keyword), [keyword]);
  const keywordTooLong = keyword.trim().length > 0 && keywordSyllables > 7;
  const anyLocked = locked[0] || locked[1] || locked[2];

  const handleGenerate = () => {
    const result = generateHaiku({
      theme,
      mood,
      keyword: keywordTooLong ? '' : keyword,
      currentLines: lines,
      locked,
    });
    setLines(result.lines);
    setActiveTheme(result.theme);
    setKeywordWoven(result.keywordUsed);
    setJustSaved(false);
  };

  const handleRerollLine = (idx: 0 | 1 | 2) => {
    const nextLine = rerollSingleLine({
      lineIndex: idx,
      theme,
      mood,
      currentLine: lines[idx],
      keyword: !keywordTooLong && keyword.trim() ? keyword : undefined,
    });
    setLines((prev) => {
      const updated: [string, string, string] = [prev[0], prev[1], prev[2]];
      updated[idx] = nextLine;
      return updated;
    });
    setJustSaved(false);
  };

  const handleLineChange = (idx: 0 | 1 | 2, value: string) => {
    setLines((prev) => {
      const updated: [string, string, string] = [prev[0], prev[1], prev[2]];
      updated[idx] = value;
      return updated;
    });
    setKeywordWoven(false);
    setJustSaved(false);
  };

  const toggleLock = (idx: 0 | 1 | 2) => {
    setLocked((prev) => {
      const updated: [boolean, boolean, boolean] = [prev[0], prev[1], prev[2]];
      updated[idx] = !updated[idx];
      return updated;
    });
  };

  const unlockAll = () => setLocked([false, false, false]);

  const meterSummary = `${analysis.lines[0].total}-${analysis.lines[1].total}-${analysis.lines[2].total}`;
  const themeDisplayName = t(`themes.${activeTheme}`);

  const getPoemText = () => {
    const header = t('txtHeader', { theme: themeDisplayName, meter: meterSummary });
    return `${lines[0].trim()}\n${lines[1].trim()}\n${lines[2].trim()}\n\n— ${header}`;
  };

  const handleDownloadSvg = () => {
    const svg = buildHaikuCardSvg({
      lines,
      style: cardStyle,
      themeLabel: themeDisplayName,
      syllableTag: meterSummary,
    });
    downloadText(`haiku_${activeTheme}_${cardStyle}.svg`, svg, 'image/svg+xml');
  };

  const handleDownloadPng = () => {
    const svg = buildHaikuCardSvg({
      lines,
      style: cardStyle,
      themeLabel: themeDisplayName,
      syllableTag: meterSummary,
    });
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1800;
        canvas.height = 1080;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(2, 2);
          ctx.drawImage(img, 0, 0, 900, 540);
          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = `haiku_${activeTheme}_${cardStyle}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } finally {
        URL.revokeObjectURL(svgUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  };

  const handleSaveFavorite = () => {
    const cleaned: [string, string, string] = [
      lines[0].trim(),
      lines[1].trim(),
      lines[2].trim(),
    ];
    if (!cleaned[0] && !cleaned[1] && !cleaned[2]) return;
    const signature = cleaned.join('\n').toLowerCase();
    const exists = favorites.some((f) => f.lines.join('\n').toLowerCase() === signature);
    if (!exists) {
      const entry: SavedHaiku = {
        id: `${Date.now()}-${favorites.length}`,
        lines: cleaned,
        theme: activeTheme,
        style: cardStyle,
      };
      setFavorites((prev) => [entry, ...prev].slice(0, MAX_SAVED_HAIKUS));
    }
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const handleLoadFavorite = (entry: SavedHaiku) => {
    setLines([...entry.lines]);
    setActiveTheme(entry.theme);
    setCardStyle(entry.style);
    setLocked([false, false, false]);
    setKeywordWoven(false);
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportCollection = () => {
    if (favorites.length === 0) return;
    const blocks = favorites.map(
      (fav, i) => `${i + 1}.\n${fav.lines[0]}\n${fav.lines[1]}\n${fav.lines[2]}`
    );
    const header = t('collectionTxtHeader', { count: favorites.length });
    downloadText('haiku_collection.txt', `${header}\n\n${blocks.join('\n\n')}`);
  };

  const cardContainerClasses: Record<HaikuCardStyle, string> = {
    washi:
      'border-[#E5D8BF] bg-[#FBF7EE] text-[#2B241D] font-serif shadow-sm',
    minimal:
      'border-neutral-200 bg-white text-neutral-900 font-sans shadow-sm',
    ink:
      'border-slate-700 bg-[#161B26] text-slate-50 font-serif shadow-md',
  };

  const cardAccentBarClasses: Record<HaikuCardStyle, string> = {
    washi: 'bg-[#B9382C]/75',
    minimal: 'bg-primary-600',
    ink: 'bg-[#D4AF37]',
  };

  const cardSealClasses: Record<HaikuCardStyle, string> = {
    washi: 'bg-[#B9382C] text-[#FBF7EE]',
    minimal: 'bg-primary-50 text-primary-700 border border-primary-200',
    ink: 'bg-[#D4AF37] text-[#161B26]',
  };

  const cardMetaClasses: Record<HaikuCardStyle, string> = {
    washi: 'text-[#7E6E5B] border-[#E5D8BF]/80',
    minimal: 'text-neutral-500 border-neutral-100',
    ink: 'text-slate-400 border-slate-700/80',
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left Column: Controls */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('controlsHeading')}
          </h2>

          {/* Theme & Seasonal Kigo Picker */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('themeLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {THEME_ORDER.map((item) => {
                const isActive = theme === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setTheme(item)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                        : 'border-neutral-200 bg-neutral-50/70 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    {t(`themes.${item}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Mood Toggle */}
          <OptionToggle
            label={t('moodLabel')}
            value={mood}
            onChange={setMood}
            options={MOOD_ORDER.map((m) => ({
              value: m,
              label: t(`moods.${m}`),
            }))}
          />

          {/* Custom Keyword Weaving */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="haiku-keyword-input"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('keywordLabel')}
              </label>
              {keyword.trim().length > 0 && (
                <span
                  dir="ltr"
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    keywordTooLong
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-primary-50 text-primary-700 border border-primary-200'
                  }`}
                >
                  {t('keywordSyllables', { count: keywordSyllables })}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <input
                id="haiku-keyword-input"
                type="text"
                dir="auto"
                maxLength={40}
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setKeywordWoven(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder={t('keywordPlaceholder')}
                className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
              {keyword.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword('');
                    setKeywordWoven(false);
                  }}
                  aria-label={t('keywordClearAria')}
                  className="shrink-0 rounded-lg border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800"
                >
                  &times;
                </button>
              )}
            </div>
            <p
              dir="auto"
              className={`text-xs break-words ${
                keywordTooLong ? 'text-rose-700' : 'text-neutral-500'
              }`}
            >
              {keywordTooLong ? t('keywordTooLongHint') : t('keywordHint')}
            </p>
          </div>

          {/* Visual Card Style Picker */}
          <OptionToggle
            label={t('cardStyleLabel')}
            value={cardStyle}
            onChange={setCardStyle}
            options={CARD_STYLES.map((style) => ({
              value: style,
              label: t(`cardStyles.${style}`),
            }))}
          />

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[160px] text-sm py-2.5 px-4"
            >
              {t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleSaveFavorite}
              className="btn btn-secondary text-sm py-2.5 px-3.5"
            >
              {justSaved ? t('savedFavorite') : t('saveFavorite')}
            </button>
            {anyLocked && (
              <button
                type="button"
                onClick={unlockAll}
                className="btn btn-secondary text-xs py-2 px-3"
              >
                {t('unlockAllButton')}
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Visual Poetry Card + Live 5-7-5 Line Workshop + Collection */}
        <div className="min-w-0 lg:w-3/5 space-y-5">
          {/* Header & Export Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <ResultToolbar
                getText={getPoemText}
                fileName={`haiku_${activeTheme}`}
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                }}
              />
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="btn btn-secondary text-sm py-2 px-3"
              >
                {t('downloadSvg')}
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="btn btn-secondary text-sm py-2 px-3"
              >
                {t('downloadPng')}
              </button>
            </div>
          </div>

          {/* Visual Poetry Card Preview */}
          <div
            aria-live="polite"
            className={`relative rounded-2xl border p-5 sm:p-7 transition-colors min-w-0 ${cardContainerClasses[cardStyle]}`}
          >
            <div className="flex items-start justify-between gap-3 min-w-0">
              <div className="flex items-stretch gap-3.5 sm:gap-5 min-w-0 flex-1">
                <span
                  aria-hidden="true"
                  className={`w-1 shrink-0 rounded-full ${cardAccentBarClasses[cardStyle]}`}
                />
                <div dir="ltr" className="space-y-2.5 sm:space-y-3 py-1 min-w-0 flex-1">
                  {lines.map((line, idx) => (
                    <p
                      key={idx}
                      className="text-lg sm:text-2xl leading-snug tracking-wide break-words"
                    >
                      {line.trim() || '—'}
                    </p>
                  ))}
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`shrink-0 inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg text-lg font-bold select-none ${cardSealClasses[cardStyle]}`}
              >
                俳
              </span>
            </div>

            <div
              className={`mt-5 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs min-w-0 ${cardMetaClasses[cardStyle]}`}
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span dir="auto" className="font-medium break-words">
                  {themeDisplayName}
                </span>
                {keywordWoven && keyword.trim() && (
                  <span
                    dir="auto"
                    className="rounded-full bg-primary-600/15 px-2 py-0.5 text-[11px] font-medium"
                  >
                    {t('keywordWovenBadge', { keyword: keyword.trim() })}
                  </span>
                )}
              </div>
              <span
                dir="auto"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${
                  analysis.isStrict575
                    ? cardStyle === 'ink'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-emerald-500/15 text-emerald-700'
                    : cardStyle === 'ink'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-amber-500/15 text-amber-700'
                }`}
              >
                <span dir="ltr">{meterSummary}</span>
                <span>·</span>
                <span>
                  {analysis.isStrict575
                    ? t('statusValid', { total: analysis.totalSyllables })
                    : t('statusAdjust', { total: analysis.totalSyllables })}
                </span>
              </span>
            </div>
          </div>

          {/* Interactive 5-7-5 Line Editor & Word-by-Word Syllable Counter */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-4 space-y-3.5 min-w-0">
            <div className="min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('workshopHeading')}
              </h3>
              <p dir="auto" className="mt-0.5 text-xs text-neutral-500 break-words">
                {t('workshopHint')}
              </p>
            </div>

            <div className="space-y-3 min-w-0">
              {([0, 1, 2] as const).map((idx) => {
                const lineInfo = analysis.lines[idx];
                const target = TARGET_SYLLABLES[idx];
                const isLocked = locked[idx];
                const badgeClass = lineInfo.isValid
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : lineInfo.total > target
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-amber-200 bg-amber-50 text-amber-800';

                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-neutral-200 bg-white p-2.5 sm:p-3 space-y-2 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <label
                        htmlFor={`haiku-line-${idx}`}
                        dir="auto"
                        className="text-xs font-semibold text-neutral-700"
                      >
                        {t('lineLabel', { index: idx + 1, target })}
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          dir="ltr"
                          className={`rounded-full border px-2 py-0.5 text-xs font-bold tabular-nums ${badgeClass}`}
                        >
                          {t('syllableRatio', { count: lineInfo.total, target })}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleLock(idx)}
                          aria-pressed={isLocked}
                          aria-label={
                            isLocked
                              ? t('unlockLineAria', { index: idx + 1 })
                              : t('lockLineAria', { index: idx + 1 })
                          }
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                            isLocked
                              ? 'border-primary-300 bg-primary-50 text-primary-700'
                              : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {isLocked ? t('unlockLine') : t('lockLine')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRerollLine(idx)}
                          aria-label={t('rerollLineAria', { index: idx + 1 })}
                          className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                        >
                          {t('rerollLine')}
                        </button>
                      </div>
                    </div>

                    <input
                      id={`haiku-line-${idx}`}
                      type="text"
                      dir="auto"
                      value={lines[idx]}
                      onChange={(e) => handleLineChange(idx, e.target.value)}
                      aria-label={t('lineInputAria', { index: idx + 1 })}
                      className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                    />

                    {/* Word-by-word syllable breakdown chips */}
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {lineInfo.words.length > 0 ? (
                        lineInfo.words.map((w, wIdx) => (
                          <span
                            key={`${idx}-${wIdx}-${w.word}`}
                            dir="ltr"
                            className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs text-neutral-700"
                          >
                            <span className="break-all">{w.word}</span>
                            <span className="font-mono font-semibold text-primary-700 tabular-nums">
                              {w.syllables}
                            </span>
                          </span>
                        ))
                      ) : (
                        <span dir="auto" className="text-xs text-neutral-400">
                          {t('emptyLineTokens')}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Saved Haiku Collection */}
          <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('collectionHeading', { count: favorites.length })}
              </h3>
              {favorites.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportCollection}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {t('collectionExportAll')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFavorites([])}
                    className="text-xs font-medium text-neutral-500 hover:text-rose-600 underline underline-offset-2"
                  >
                    {t('collectionClear')}
                  </button>
                </div>
              )}
            </div>

            {favorites.length === 0 ? (
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('collectionEmpty')}
              </p>
            ) : (
              <ul className="space-y-2 max-h-56 overflow-y-auto pe-0.5 min-w-0">
                {favorites.map((fav) => (
                  <li
                    key={fav.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50/70 p-2.5 min-w-0"
                  >
                    <div dir="ltr" className="min-w-0 flex-1 text-xs leading-relaxed text-neutral-800 font-serif break-words">
                      <p>{fav.lines[0]}</p>
                      <p>{fav.lines[1]}</p>
                      <p>{fav.lines[2]}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleLoadFavorite(fav)}
                        className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50"
                      >
                        {t('collectionLoad')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(fav.id)}
                        aria-label={t('collectionDeleteAria')}
                        className="rounded-md p-1 text-neutral-400 hover:bg-neutral-200/70 hover:text-rose-600"
                      >
                        &times;
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
