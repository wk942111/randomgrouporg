'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { copyText, csvCell } from '@/utils/download';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import {
  CATEGORIES,
  LENGTHS,
  OUTPUT_FORMATS,
  buildParagraphPool,
  drawParagraphs,
  formatParagraphs,
  formatSingleParagraph,
  type CategoryFilter,
  type LengthFilter,
  type OutputFormat,
  type ParagraphBank,
  type ParagraphItem,
} from './paragraphs';
import { analyzeParagraphs, type DurationParts } from './textMetrics';

interface DisplayItem extends ParagraphItem {
  isLocked: boolean;
}

const CATEGORY_FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];
const LENGTH_FILTERS: LengthFilter[] = ['any', ...LENGTHS];
const DEFAULT_COUNT = 3;
const MIN_COUNT = 1;
const MAX_COUNT = 10;

const toDisplayItem = (item: ParagraphItem): DisplayItem => ({ ...item, isLocked: false });

function formatDurationLabel(
  duration: DurationParts,
  t: ReturnType<typeof useTranslations>
): string {
  if (duration.totalSeconds === 0) return t('durationZero');
  if (duration.minutes === 0) {
    return t('durationSeconds', { seconds: duration.seconds });
  }
  if (duration.seconds === 0) {
    return t('durationMinutes', { minutes: duration.minutes });
  }
  return t('durationMinutesSeconds', {
    minutes: duration.minutes,
    seconds: duration.seconds,
  });
}

function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {locked ? (
        <>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      ) : (
        <>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 7.4-2" />
        </>
      )}
    </svg>
  );
}

function SwapIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ParagraphGenerator() {
  const t = useTranslations('tools.paragraphGenerator.ui');
  const locale = useLocale();
  const bank = t.raw('paragraphs') as ParagraphBank;

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [lengthFilter, setLengthFilter] = useState<LengthFilter>('any');
  const [count, setCount] = useState<number>(DEFAULT_COUNT);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('plain');

  // 首屏为空，挂载后随机抽取默认 3 段，避免 SSR/CSR 水合不一致
  const [items, setItems] = useState<DisplayItem[]>([]);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [reshuffled, setReshuffled] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const pool = useMemo(
    () => buildParagraphPool(bank, categoryFilter, lengthFilter),
    [bank, categoryFilter, lengthFilter]
  );

  const remaining = useMemo(
    () => pool.filter(({ key }) => !used.has(key)).length,
    [pool, used]
  );

  const shownKeys = useMemo(() => new Set(items.map(({ key }) => key)), [items]);
  const canSwap = useMemo(
    () => pool.some(({ key }) => !shownKeys.has(key)),
    [pool, shownKeys]
  );
  const allLocked = items.length > 0 && items.every(({ isLocked }) => isLocked);

  const metrics = useMemo(
    () => analyzeParagraphs(items.map(({ text }) => text), locale),
    [items, locale]
  );

  useEffect(() => {
    const initialPool = buildParagraphPool(bank, 'all', 'any');
    const draw = drawParagraphs(initialPool, new Set(), DEFAULT_COUNT, [], []);
    setItems(draw.paragraphs.map(toDisplayItem));
    setUsed(draw.used);
    // 仅在首次挂载时抽取初始段落
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const redraw = (
    fromPool: readonly ParagraphItem[],
    targetCount: number,
    preserveLocked: boolean
  ) => {
    const kept = preserveLocked ? items.filter(({ isLocked }) => isLocked) : [];
    const effectiveKept = kept.slice(0, targetCount);
    if (preserveLocked && items.length > 0 && effectiveKept.length === targetCount && items.every(({ isLocked }) => isLocked)) {
      return;
    }
    const draw = drawParagraphs(
      fromPool,
      used,
      Math.max(0, targetCount - effectiveKept.length),
      effectiveKept,
      items
    );
    const queue = draw.paragraphs.map(toDisplayItem);
    let next: DisplayItem[];
    if (preserveLocked && effectiveKept.length > 0) {
      next = items
        .map((item) => (item.isLocked ? item : queue.shift()))
        .filter((item): item is DisplayItem => item !== undefined)
        .concat(queue)
        .slice(0, targetCount);
    } else {
      next = queue;
    }
    setItems(next);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
  };

  const handleCategoryChange = (next: CategoryFilter) => {
    if (next === categoryFilter) return;
    setCategoryFilter(next);
    const nextPool = buildParagraphPool(bank, next, lengthFilter);
    // 切换题材筛选时清空锁定并按新筛选条件抽取
    redraw(nextPool, count, false);
  };

  const handleLengthChange = (next: LengthFilter) => {
    if (next === lengthFilter) return;
    setLengthFilter(next);
    const nextPool = buildParagraphPool(bank, categoryFilter, next);
    redraw(nextPool, count, false);
  };

  const handleCountChange = (nextCount: number) => {
    const clamped = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(nextCount)));
    setCount(clamped);

    if (clamped === items.length) return;
    if (clamped < items.length) {
      // 减少段数时优先保留锁定的段落
      const locked = items.filter(({ isLocked }) => isLocked);
      const unlocked = items.filter(({ isLocked }) => !isLocked);
      const keptKeys = new Set([...locked, ...unlocked].slice(0, clamped).map(({ key }) => key));
      setItems(items.filter(({ key }) => keptKeys.has(key)));
      return;
    }

    const draw = drawParagraphs(pool, used, clamped - items.length, items, items);
    setItems([...items, ...draw.paragraphs.map(toDisplayItem)]);
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
  };

  const handleSwap = (index: number) => {
    const target = items[index];
    if (!target) return;
    const others = items.filter((_, pos) => pos !== index);
    const draw = drawParagraphs(
      pool.filter(({ key }) => key !== target.key),
      used,
      1,
      others,
      items
    );
    const [replacement] = draw.paragraphs;
    if (!replacement) return;
    setUsed(draw.used);
    setReshuffled(draw.reshuffled);
    setItems(items.map((item, pos) => (pos === index ? toDisplayItem(replacement) : item)));
  };

  const handleToggleLock = (index: number) => {
    setItems(
      items.map((item, pos) => (pos === index ? { ...item, isLocked: !item.isLocked } : item))
    );
  };

  const handleCopySingle = async (item: DisplayItem) => {
    const formatted = formatSingleParagraph(item.text, outputFormat);
    const ok = await copyText(formatted);
    if (ok) {
      setCopiedKey(item.key);
      window.setTimeout(() => setCopiedKey((current) => (current === item.key ? null : current)), 1800);
    }
  };

  const getFormattedText = () => formatParagraphs(items, outputFormat);

  const getCsv = () => {
    const header = [
      '#',
      t('csvCategory'),
      t('csvLength'),
      t('csvSentences'),
      metrics.countingMode === 'characters' ? t('csvCharacters') : t('csvWords'),
      t('csvParagraph'),
    ]
      .map(csvCell)
      .join(',');

    const rows = items.map((item, index) => {
      const single = analyzeParagraphs([item.text], locale);
      return [
        String(index + 1),
        t(`categories.${item.category}`),
        t(`lengths.${item.length}`),
        String(single.sentences),
        String(single.primaryCount),
        formatSingleParagraph(item.text, outputFormat),
      ]
        .map(csvCell)
        .join(',');
    });

    return [header, ...rows].join('\n');
  };

  const countLimited = pool.length > 0 && count > pool.length;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* 左侧配置面板 */}
        <div className="w-full lg:w-2/5 min-w-0 space-y-5">
          {/* 题材分类 */}
          <fieldset className="space-y-2 min-w-0">
            <legend className="block text-sm font-medium text-neutral-700 break-words">
              {t('categoryLabel')}
            </legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_FILTERS.map((value) => {
                const isActive = value === categoryFilter;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryChange(value)}
                    className={`max-w-full break-words px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      isActive
                        ? 'bg-primary-600 border-primary-600 text-white font-medium'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
                    }`}
                  >
                    {t(`categories.${value}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 篇幅筛选 */}
          <OptionToggle
            label={t('lengthLabel')}
            value={lengthFilter}
            options={LENGTH_FILTERS.map((value) => ({
              value,
              label: t(`lengths.${value}`),
            }))}
            onChange={handleLengthChange}
          />

          {/* 段落数 */}
          <NumberStepper
            label={t('countLabel')}
            value={count}
            min={MIN_COUNT}
            max={MAX_COUNT}
            onChange={handleCountChange}
            hint={t('countHint', { min: MIN_COUNT, max: MAX_COUNT })}
          />

          {/* 输出格式 */}
          <OptionToggle
            label={t('formatLabel')}
            value={outputFormat}
            options={OUTPUT_FORMATS.map((value) => ({
              value,
              label: t(`formats.${value}`),
            }))}
            onChange={setOutputFormat}
          />

          {/* 主生成按钮 */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => redraw(pool, count, true)}
              disabled={allLocked || pool.length === 0}
              className="btn btn-primary w-full text-base disabled:opacity-50"
            >
              {t('generateButton')}
            </button>
            <p dir="auto" className="text-xs text-neutral-500">
              {t('poolStatus', { remaining, total: pool.length })}
            </p>
            {allLocked && (
              <p role="status" dir="auto" className="text-sm text-primary-700">
                {t('allLocked')}
              </p>
            )}
          </div>
        </div>

        {/* 右侧结果区 */}
        <div className="w-full lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-medium text-neutral-900 break-words">
                {t('resultTitle')}
              </h2>
            </div>
            {items.length > 0 && (
              <ResultToolbar
                getText={getFormattedText}
                getCsv={getCsv}
                fileName={`random_paragraphs_${outputFormat}`}
                labels={{
                  copy: t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {/* 实时文本指标统计 */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <dt className="text-xs font-medium text-neutral-500 truncate">
                {t('stats.paragraphs')}
              </dt>
              <dd className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
                {metrics.paragraphs}
              </dd>
              <p className="text-xs text-neutral-500 tabular-nums truncate">
                {t('stats.sentencesCount', { count: metrics.sentences })}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <dt className="text-xs font-medium text-neutral-500 truncate">
                {metrics.countingMode === 'characters'
                  ? t('stats.characters')
                  : t('stats.words')}
              </dt>
              <dd className="mt-1 text-lg font-bold text-neutral-900 tabular-nums">
                {metrics.primaryCount.toLocaleString(locale)}
              </dd>
              <p className="text-xs text-neutral-500 tabular-nums truncate">
                {metrics.countingMode === 'characters'
                  ? t('stats.totalCharsSub', { count: metrics.characters.toLocaleString(locale) })
                  : t('stats.charsSub', { count: metrics.characters.toLocaleString(locale) })}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <dt className="text-xs font-medium text-neutral-500 truncate">
                {t('stats.silentReading')}
              </dt>
              <dd className="mt-1 text-base sm:text-lg font-bold text-neutral-900 tabular-nums break-words">
                {formatDurationLabel(metrics.silentReading, t)}
              </dd>
              <p className="text-xs text-neutral-500 tabular-nums truncate">
                {t(
                  metrics.rates.unit === 'cpm' ? 'stats.rateCpm' : 'stats.rateWpm',
                  { rate: metrics.rates.silent }
                )}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <dt className="text-xs font-medium text-neutral-500 truncate">
                {t('stats.aloudReading')}
              </dt>
              <dd className="mt-1 text-base sm:text-lg font-bold text-neutral-900 tabular-nums break-words">
                {formatDurationLabel(metrics.aloudReading, t)}
              </dd>
              <p className="text-xs text-neutral-500 tabular-nums truncate">
                {t(
                  metrics.rates.unit === 'cpm' ? 'stats.rateCpm' : 'stats.rateWpm',
                  { rate: metrics.rates.aloud }
                )}
              </p>
            </div>
          </dl>

          {countLimited && (
            <p role="status" dir="auto" className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {t('poolLimited', { available: pool.length })}
            </p>
          )}

          {reshuffled && (
            <p role="status" dir="auto" className="text-sm text-primary-700">
              {t('reshuffled')}
            </p>
          )}

          {/* 段落结果容器 */}
          <div
            aria-live="polite"
            className="min-h-[260px] rounded-2xl border-2 border-primary-200 bg-primary-50/70 p-3 sm:p-5"
          >
            {items.length === 0 ? (
              <p dir="auto" className="py-12 text-center text-neutral-500">
                {t('empty')}
              </p>
            ) : (
              <ol className="space-y-3">
                {items.map((item, index) => {
                  const singleStats = analyzeParagraphs([item.text], locale);
                  const isCopied = copiedKey === item.key;
                  const formatted = formatSingleParagraph(item.text, outputFormat);

                  return (
                    <li
                      key={`${item.key}-${index}`}
                      className={`rounded-xl border bg-white p-3.5 sm:p-4 transition-colors ${
                        item.isLocked ? 'border-primary-400 ring-1 ring-primary-200' : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-neutral-100">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="inline-flex items-center justify-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums">
                            #{index + 1}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                            {t(`categories.${item.category}`)}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                            {t(`lengths.${item.length}`)}
                          </span>
                          <span className="text-xs text-neutral-400 tabular-nums">
                            {singleStats.countingMode === 'characters'
                              ? t('singleCharCount', { count: singleStats.primaryCount })
                              : t('singleWordCount', { count: singleStats.primaryCount })}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleLock(index)}
                            aria-pressed={item.isLocked}
                            aria-label={item.isLocked ? t('unlockParagraph') : t('lockParagraph')}
                            title={item.isLocked ? t('unlockParagraph') : t('lockParagraph')}
                            className={`inline-flex items-center justify-center rounded-lg p-1.5 border transition-colors ${
                              item.isLocked
                                ? 'border-primary-300 bg-primary-50 text-primary-700'
                                : 'border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'
                            }`}
                          >
                            <LockIcon locked={item.isLocked} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSwap(index)}
                            disabled={!canSwap}
                            aria-label={t('swapParagraph')}
                            title={t('swapParagraph')}
                            className="inline-flex items-center justify-center rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-40 transition-colors"
                          >
                            <SwapIcon />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopySingle(item)}
                            aria-label={isCopied ? t('copied') : t('copyParagraph')}
                            title={isCopied ? t('copied') : t('copyParagraph')}
                            className={`inline-flex items-center justify-center rounded-lg p-1.5 transition-colors ${
                              isCopied
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'
                            }`}
                          >
                            {isCopied ? <CheckIcon /> : <CopyIcon />}
                          </button>
                        </div>
                      </div>

                      {outputFormat === 'plain' ? (
                        <p
                          dir="auto"
                          className="text-sm sm:text-base leading-relaxed text-neutral-800 break-words"
                        >
                          {item.text}
                        </p>
                      ) : (
                        <pre
                          dir="auto"
                          className="rounded-lg bg-neutral-50 border border-neutral-200/80 p-3 text-xs sm:text-sm font-mono leading-relaxed text-neutral-800 whitespace-pre-wrap break-words overflow-x-auto"
                        >
                          <code>{formatted}</code>
                        </pre>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <p dir="auto" className="text-xs sm:text-sm text-neutral-500">
            {t('actionsHint')}
          </p>
        </div>
      </div>
    </div>
  );
}
