'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import { randomInt, shuffle } from '@/utils/random';
import {
  CAST_SIZES,
  DEFAULT_CAST_NAMES,
  INCORRECT_QUOTE_TEMPLATES,
  QUOTE_STYLES,
  renderDialogueText,
  resolveSpeakerName,
  type CastSize,
  type ComedyFilter,
  type IncorrectQuoteTemplate,
  type QuoteStyle,
} from '@/utils/incorrectQuoteData';
import {
  buildQuoteShareUrl,
  decodeQuoteShareToken,
  encodeQuoteShareToken,
  quoteShareHash,
} from './shareUtils';

interface HistoryEntry {
  id: string;
  template: IncorrectQuoteTemplate;
  slotOrder: number[];
}

interface CastBadgeTheme {
  avatar: string;
  bubble: string;
  nameText: string;
  chip: string;
  dot: string;
}

const CAST_THEMES: readonly CastBadgeTheme[] = [
  {
    avatar: 'bg-primary-600 text-white',
    bubble: 'border-primary-200 bg-primary-50/70',
    nameText: 'text-primary-800',
    chip: 'border-primary-200 bg-primary-50 text-primary-800',
    dot: 'bg-primary-600',
  },
  {
    avatar: 'bg-emerald-600 text-white',
    bubble: 'border-emerald-200 bg-emerald-50/70',
    nameText: 'text-emerald-800',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-600',
  },
  {
    avatar: 'bg-amber-600 text-white',
    bubble: 'border-amber-200 bg-amber-50/70',
    nameText: 'text-amber-900',
    chip: 'border-amber-200 bg-amber-50 text-amber-900',
    dot: 'bg-amber-600',
  },
  {
    avatar: 'bg-rose-600 text-white',
    bubble: 'border-rose-200 bg-rose-50/70',
    nameText: 'text-rose-800',
    chip: 'border-rose-200 bg-rose-50 text-rose-800',
    dot: 'bg-rose-600',
  },
  {
    avatar: 'bg-cyan-600 text-white',
    bubble: 'border-cyan-200 bg-cyan-50/70',
    nameText: 'text-cyan-900',
    chip: 'border-cyan-200 bg-cyan-50 text-cyan-900',
    dot: 'bg-cyan-600',
  },
  {
    avatar: 'bg-violet-600 text-white',
    bubble: 'border-violet-200 bg-violet-50/70',
    nameText: 'text-violet-800',
    chip: 'border-violet-200 bg-violet-50 text-violet-800',
    dot: 'bg-violet-600',
  },
];

const INITIAL_SIZE: CastSize = 3;
const DEFAULT_INITIAL_TEMPLATE: IncorrectQuoteTemplate =
  INCORRECT_QUOTE_TEMPLATES.find((item) => item.size === INITIAL_SIZE) ?? INCORRECT_QUOTE_TEMPLATES[0];

function sequentialOrder(size: CastSize): number[] {
  return Array.from({ length: size }, (_, index) => index);
}

function getBucket(size: CastSize, style: ComedyFilter): IncorrectQuoteTemplate[] {
  return INCORRECT_QUOTE_TEMPLATES.filter(
    (item) => item.size === size && (style === 'all' || item.style === style)
  );
}

function buildShuffledDeck(
  size: CastSize,
  style: ComedyFilter,
  excludeId?: string
): string[] {
  const bucket = getBucket(size, style);
  const ids = bucket.map((item) => item.id).filter((id) => id !== excludeId);
  return shuffle(ids);
}

function getInitialChar(name: string, fallbackIndex: number): string {
  const trimmed = name.trim();
  if (trimmed.length > 0) {
    return Array.from(trimmed)[0].toUpperCase();
  }
  return String.fromCharCode(65 + fallbackIndex);
}

export function IncorrectQuoteGenerator() {
  const t = useTranslations('tools.incorrectQuoteGenerator.ui');

  const [castSize, setCastSize] = useState<CastSize>(INITIAL_SIZE);
  const [styleFilter, setStyleFilter] = useState<ComedyFilter>('all');
  const [castNames, setCastNames] = useState<string[]>([...DEFAULT_CAST_NAMES]);
  const [slotOrder, setSlotOrder] = useState<number[]>(sequentialOrder(INITIAL_SIZE));
  const [autoShuffleCast, setAutoShuffleCast] = useState<boolean>(true);
  const [currentQuote, setCurrentQuote] = useState<IncorrectQuoteTemplate>(DEFAULT_INITIAL_TEMPLATE);
  const [deckIds, setDeckIds] = useState<string[]>(() =>
    getBucket(INITIAL_SIZE, 'all')
      .map((item) => item.id)
      .filter((id) => id !== DEFAULT_INITIAL_TEMPLATE.id)
  );
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<
    null | 'plain' | 'script' | 'share' | 'deckReset' | 'sharedLoaded'
  >(null);

  const activeBucket = useMemo(
    () => getBucket(castSize, styleFilter),
    [castSize, styleFilter]
  );

  const styleCounts = useMemo(() => {
    const sizeBucket = INCORRECT_QUOTE_TEMPLATES.filter((item) => item.size === castSize);
    const counts: Record<ComedyFilter, number> = {
      all: sizeBucket.length,
      deadpan: 0,
      teamMishap: 0,
      fantasy: 0,
      campus: 0,
      workplace: 0,
    };
    for (const item of sizeBucket) {
      counts[item.style] += 1;
    }
    return counts;
  }, [castSize]);

  const effectiveNames = useMemo(
    () =>
      castNames.map((raw, index) => {
        const trimmed = raw.trim();
        return trimmed.length > 0
          ? trimmed
          : t('defaultCastName', { index: index + 1 });
      }),
    [castNames, t]
  );

  const showTempFeedback = (
    kind: 'plain' | 'script' | 'share' | 'deckReset' | 'sharedLoaded'
  ) => {
    setFeedback(kind);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === kind ? null : prev));
    }, 2400);
  };

  // Restore private share link on mount, or randomize initial remaining deck
  useEffect(() => {
    const token = quoteShareHash.read();
    if (token) {
      const restored = decodeQuoteShareToken(token);
      if (restored) {
        const matched =
          INCORRECT_QUOTE_TEMPLATES.find((item) => item.id === restored.quoteId) ??
          getBucket(restored.size, restored.style)[0] ??
          DEFAULT_INITIAL_TEMPLATE;
        const paddedNames = DEFAULT_CAST_NAMES.map(
          (fallback, index) => restored.names[index] || fallback
        );
        setCastSize(restored.size);
        setStyleFilter(restored.style);
        setCastNames(paddedNames);
        setSlotOrder(restored.slotOrder);
        setCurrentQuote(matched);
        setDeckIds(buildShuffledDeck(restored.size, restored.style, matched.id));
        quoteShareHash.remember(token);
        showTempFeedback('sharedLoaded');
        return;
      }
    }
    setDeckIds(buildShuffledDeck(INITIAL_SIZE, 'all', DEFAULT_INITIAL_TEMPLATE.id));
  }, []);

  const pushHistory = (template: IncorrectQuoteTemplate, order: number[]) => {
    setHistory((prev) => [
      { id: `${template.id}-${Date.now()}-${randomInt(10000)}`, template, slotOrder: [...order] },
      ...prev.slice(0, 4),
    ]);
  };

  const pickFromBucket = (
    nextSize: CastSize,
    nextStyle: ComedyFilter,
    nextOrder: number[],
    currentId?: string
  ) => {
    const bucket = getBucket(nextSize, nextStyle);
    if (bucket.length === 0) return;
    const shuffledIds = shuffle(bucket.map((item) => item.id));
    let pickedId = shuffledIds[0];
    if (pickedId === currentId && shuffledIds.length > 1) {
      pickedId = shuffledIds[1];
    }
    const nextQuote = bucket.find((item) => item.id === pickedId) ?? bucket[0];
    const remaining = shuffledIds.filter((id) => id !== nextQuote.id);
    setCurrentQuote(nextQuote);
    setDeckIds(remaining);
    pushHistory(nextQuote, nextOrder);
  };

  const handleSizeChange = (nextSize: CastSize) => {
    if (nextSize === castSize) return;
    const nextOrder = autoShuffleCast
      ? shuffle(sequentialOrder(nextSize))
      : sequentialOrder(nextSize);
    setCastSize(nextSize);
    setSlotOrder(nextOrder);
    pickFromBucket(nextSize, styleFilter, nextOrder);
  };

  const handleStyleChange = (nextStyle: ComedyFilter) => {
    if (nextStyle === styleFilter) return;
    const nextOrder = autoShuffleCast
      ? shuffle(sequentialOrder(castSize))
      : slotOrder;
    setStyleFilter(nextStyle);
    setSlotOrder(nextOrder);
    pickFromBucket(castSize, nextStyle, nextOrder, currentQuote.id);
  };

  const handleGenerate = () => {
    const nextOrder =
      autoShuffleCast && castSize > 1
        ? shuffle(sequentialOrder(castSize))
        : slotOrder;

    let queue = deckIds;
    if (queue.length === 0) {
      queue = buildShuffledDeck(castSize, styleFilter, currentQuote.id);
    }

    const [nextId, ...rest] = queue;
    const nextQuote =
      activeBucket.find((item) => item.id === nextId) ?? activeBucket[0];
    if (!nextQuote) return;

    setSlotOrder(nextOrder);
    setCurrentQuote(nextQuote);
    setDeckIds(rest);
    pushHistory(nextQuote, nextOrder);
  };

  const handleShuffleCast = () => {
    if (castSize <= 1) return;
    const base = sequentialOrder(castSize);
    let permuted = shuffle(base);
    // Ensure visible movement when shuffling a small cast
    let attempts = 0;
    while (
      attempts < 6 &&
      permuted.every((value, idx) => value === slotOrder[idx])
    ) {
      permuted = shuffle(base);
      attempts += 1;
    }
    setSlotOrder(permuted);
  };

  const handleResetDeck = () => {
    const fresh = buildShuffledDeck(castSize, styleFilter, currentQuote.id);
    setDeckIds(fresh);
    showTempFeedback('deckReset');
  };

  const handleNameChange = (index: number, value: string) => {
    setCastNames((prev) => {
      const next = [...prev];
      next[index] = value.slice(0, 32);
      return next;
    });
  };

  const handleResetNames = () => {
    setCastNames([...DEFAULT_CAST_NAMES]);
    setSlotOrder(sequentialOrder(castSize));
  };

  const renderedLines = useMemo(
    () =>
      currentQuote.lines.map((line, idx) => {
        const castIndex = slotOrder[line.speaker] ?? line.speaker;
        const speakerName = resolveSpeakerName(line.speaker, effectiveNames, slotOrder);
        const text = renderDialogueText(line.text, effectiveNames, slotOrder);
        return {
          key: `${currentQuote.id}-${idx}`,
          castIndex,
          speakerSlot: line.speaker,
          speakerName,
          text,
        };
      }),
    [currentQuote, effectiveNames, slotOrder]
  );

  const buildPlainText = () =>
    renderedLines.map((line) => `${line.speakerName}: ${line.text}`).join('\n');

  const buildScriptText = () => {
    const styleLabel = t(`styles.${currentQuote.style}`);
    const castList = slotOrder
      .map((castIdx) => effectiveNames[castIdx] ?? DEFAULT_CAST_NAMES[castIdx])
      .join(', ');
    const header = [
      `=== ${t('scriptHeaderTitle')} ===`,
      `${t('scriptStyleLabel')}: ${styleLabel} (${t('castCountOption', { count: castSize })})`,
      `${t('scriptCastLabel')}: ${castList}`,
      '',
    ];
    const body = renderedLines.map(
      (line) => `${line.speakerName.toUpperCase()}\n  ${line.text}`
    );
    return [...header, ...body].join('\n');
  };

  const handleCopyPlain = async () => {
    const ok = await copyText(buildPlainText());
    if (ok) showTempFeedback('plain');
  };

  const handleCopyScript = async () => {
    const ok = await copyText(buildScriptText());
    if (ok) showTempFeedback('script');
  };

  const handleDownloadTxt = () => {
    downloadText(`incorrect-quote-${castSize}p.txt`, buildScriptText(), 'text/plain');
  };

  const handleCopyShareLink = async () => {
    const token = encodeQuoteShareToken({
      size: castSize,
      style: styleFilter,
      names: castNames,
      quoteId: currentQuote.id,
      slotOrder,
    });
    if (!token) return;
    quoteShareHash.remember(token);
    const url = buildQuoteShareUrl(token);
    const ok = await copyText(url);
    if (ok) showTempFeedback('share');
  };

  const styleOptions: ComedyFilter[] = ['all', ...QUOTE_STYLES];
  const remainingCount = deckIds.length;
  const totalInBucket = activeBucket.length;

  return (
    <div className="card p-4 sm:p-6 lg:p-8 bg-white min-w-0 space-y-6">
      {/* Top configuration panel: Cast Size + Custom Cast Inputs + Comedy Style */}
      <div className="space-y-5 min-w-0">
        {/* 1. Cast size selector (1-6) */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-neutral-800" dir="auto">
              {t('castSizeLabel')}
            </label>
            <span className="text-xs font-medium text-primary-700 bg-primary-50 border border-primary-200 rounded-full px-2.5 py-0.5" dir="auto">
              {t(`sizePresets.s${castSize}`)}
            </span>
          </div>
          <div
            role="group"
            aria-label={t('castSizeLabel')}
            className="grid grid-cols-3 sm:grid-cols-6 gap-2"
          >
            {CAST_SIZES.map((size) => {
              const active = castSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleSizeChange(size)}
                  aria-pressed={active}
                  className={`rounded-xl border px-2.5 py-2 text-sm font-semibold transition-colors min-w-0 ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/60'
                  }`}
                >
                  <span dir="auto" className="block truncate">
                    {t('castCountOption', { count: size })}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Character Name Inputs (1-6) */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-neutral-800" dir="auto">
              {t('castNamesLabel')}
            </span>
            <button
              type="button"
              onClick={handleResetNames}
              className="text-xs font-medium text-neutral-600 hover:text-primary-700 underline underline-offset-2 transition-colors"
            >
              {t('resetNamesButton')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
            {Array.from({ length: castSize }, (_, index) => {
              const theme = CAST_THEMES[index % CAST_THEMES.length];
              return (
                <div
                  key={index}
                  className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 px-2.5 py-2 focus-within:border-primary-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-100 transition-all min-w-0"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${theme.avatar}`}
                  >
                    {getInitialChar(castNames[index] ?? '', index)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`cast-name-${index}`}
                      className="sr-only"
                    >
                      {t('characterInputLabel', { index: index + 1 })}
                    </label>
                    <input
                      id={`cast-name-${index}`}
                      type="text"
                      dir="auto"
                      maxLength={32}
                      value={castNames[index] ?? ''}
                      onChange={(event) => handleNameChange(index, event.target.value)}
                      placeholder={t('defaultCastName', { index: index + 1 })}
                      className="w-full min-w-0 bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Comedy Style Filter */}
        <div className="space-y-2 min-w-0">
          <span className="block text-sm font-semibold text-neutral-800" dir="auto">
            {t('styleFilterLabel')}
          </span>
          <div className="flex flex-wrap gap-2 min-w-0">
            {styleOptions.map((style) => {
              const active = styleFilter === style;
              const label =
                style === 'all'
                  ? t('styles.all')
                  : t(`styles.${style as QuoteStyle}`);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => handleStyleChange(style)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors max-w-full ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                  }`}
                >
                  <span dir="auto" className="truncate">
                    {label}
                  </span>
                  <span
                    dir="ltr"
                    className={`rounded-full px-1.5 py-0.2 text-[11px] font-semibold tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {styleCounts[style]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Primary Action Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1 min-w-0">
          <button
            type="button"
            onClick={handleGenerate}
            className="btn-primary flex-1 sm:flex-none min-w-[160px] justify-center"
          >
            {t('generateButton')}
          </button>

          <button
            type="button"
            onClick={handleShuffleCast}
            disabled={castSize <= 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('shuffleCastButton')}
          </button>

          <button
            type="button"
            onClick={handleResetDeck}
            className="btn-secondary"
          >
            {t('resetDeckButton')}
          </button>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none ms-auto">
            <input
              type="checkbox"
              checked={autoShuffleCast}
              onChange={(event) => setAutoShuffleCast(event.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto">{t('autoShuffleLabel')}</span>
          </label>
        </div>
      </div>

      {/* 5. Dialogue Bubble Stage Card */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-neutral-200 bg-gradient-to-b from-neutral-50/80 to-white p-4 sm:p-6 shadow-sm min-w-0 space-y-4"
      >
        {/* Stage Header Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 pb-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-800"
            >
              {t(`styles.${currentQuote.style}`)}
            </span>
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
            >
              {t(`sizePresets.s${castSize}`)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <span dir="auto">{t('deckRemainingLabel')}</span>
            <span
              dir="ltr"
              className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 font-mono font-semibold text-neutral-800 tabular-nums"
            >
              {remainingCount} / {totalInBucket}
            </span>
          </div>
        </div>

        {/* Active Role Assignment Strip */}
        {castSize > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs min-w-0">
            <span className="font-medium text-neutral-500 me-1" dir="auto">
              {t('roleOrderLabel')}
            </span>
            {slotOrder.map((castIndex, slotIdx) => {
              const theme = CAST_THEMES[castIndex % CAST_THEMES.length];
              return (
                <span
                  key={`${slotIdx}-${castIndex}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium max-w-full ${theme.chip}`}
                >
                  <span className={`h-2 w-2 rounded-full shrink-0 ${theme.dot}`} aria-hidden="true" />
                  <span dir="ltr" className="font-mono text-[11px] opacity-75">
                    #{slotIdx + 1}
                  </span>
                  <span dir="auto" className="truncate max-w-[110px]">
                    {effectiveNames[castIndex]}
                  </span>
                </span>
              );
            })}
          </div>
        )}

        {/* Dialogue Bubbles */}
        <div className="space-y-3 pt-1 min-w-0">
          {renderedLines.map((line) => {
            const theme = CAST_THEMES[line.castIndex % CAST_THEMES.length];
            const isAlt = castSize > 1 && line.speakerSlot % 2 === 1;
            return (
              <div
                key={line.key}
                className={`flex items-start gap-2.5 sm:gap-3 min-w-0 ${
                  isAlt ? 'ps-2 sm:ps-6' : 'pe-2 sm:pe-6'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs ${theme.avatar}`}
                >
                  {getInitialChar(line.speakerName, line.castIndex)}
                </span>
                <div
                  className={`min-w-0 flex-1 rounded-2xl border px-3.5 py-2.5 sm:px-4 sm:py-3 ${theme.bubble}`}
                >
                  <div
                    dir="auto"
                    className={`text-xs font-bold tracking-wide mb-1 break-words ${theme.nameText}`}
                  >
                    {line.speakerName}
                  </div>
                  <p
                    dir="auto"
                    className="text-sm sm:text-base leading-relaxed text-neutral-900 break-words"
                  >
                    {line.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Deck Exhausted Notice */}
        {remainingCount === 0 && (
          <p
            dir="auto"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 break-words"
          >
            {t('deckEmptyNotice')}
          </p>
        )}

        {/* Export & Private Share Actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-neutral-200/80 pt-3 min-w-0">
          <button
            type="button"
            onClick={handleCopyPlain}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50 transition-colors"
          >
            {feedback === 'plain' ? t('copiedLabel') : t('copyPlainButton')}
          </button>

          <button
            type="button"
            onClick={handleCopyScript}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50 transition-colors"
          >
            {feedback === 'script' ? t('copiedLabel') : t('copyScriptButton')}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50 transition-colors"
          >
            {t('downloadTxtButton')}
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors"
          >
            {feedback === 'share' ? t('shareCopiedLabel') : t('shareLinkButton')}
          </button>
        </div>

        {/* Status Toast / Feedback */}
        {(feedback === 'deckReset' || feedback === 'sharedLoaded') && (
          <p
            dir="auto"
            className="text-xs font-medium text-primary-700 break-words"
          >
            {feedback === 'deckReset'
              ? t('deckResetNotice')
              : t('sharedLoadedNotice')}
          </p>
        )}
      </div>

      {/* 6. Recent Session History */}
      {history.length > 0 && (
        <div className="space-y-2.5 border-t border-neutral-100 pt-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('historyTitle')}
            </h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors"
            >
              {t('clearHistoryButton')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
            {history.map((entry) => {
              const firstLine = entry.template.lines[0];
              const previewSpeaker = resolveSpeakerName(
                firstLine.speaker,
                effectiveNames,
                entry.slotOrder
              );
              const previewText = renderDialogueText(
                firstLine.text,
                effectiveNames,
                entry.slotOrder
              );
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setCastSize(entry.template.size);
                    setSlotOrder(entry.slotOrder);
                    setCurrentQuote(entry.template);
                  }}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 py-2 text-start hover:border-primary-300 hover:bg-primary-50/40 transition-colors min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 mb-0.5">
                    <span dir="auto" className="font-semibold text-primary-700">
                      {t(`styles.${entry.template.style}`)}
                    </span>
                    <span dir="ltr" className="tabular-nums">
                      {t('castCountOption', { count: entry.template.size })}
                    </span>
                  </div>
                  <p dir="auto" className="text-xs text-neutral-700 line-clamp-2 break-words">
                    <span className="font-semibold text-neutral-900">{previewSpeaker}:</span>{' '}
                    {previewText}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
