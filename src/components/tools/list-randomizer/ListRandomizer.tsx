'use client';

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_ITEMS,
  hasDelimiter,
  randomizeList,
  splitToLines,
  type RandomizeError,
  type RandomizeResult,
} from '@/utils/listRandomizer';
import { parseLines, shuffle } from '@/utils/random';

/** 洗牌动画：每 60ms 换一次顺序，共 8 次 */
const ROLL_INTERVAL = 60;
const ROLL_TICKS = 8;
/** 超过这个数量直接显示结果：不播放动画，也不让读屏软件逐条朗读 */
const SMALL_LIST = 50;

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  children?: ReactNode;
}

function Checkbox({ checked, onChange, label, hint, children }: CheckboxProps) {
  return (
    <div className="space-y-3">
      <label className="flex items-start gap-3 text-sm text-neutral-700 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
        />
        <span className="min-w-0">
          <span className="font-medium">{label}</span>
          {hint && <span className="block text-neutral-500">{hint}</span>}
        </span>
      </label>
      {children && <div className="pl-7">{children}</div>}
    </div>
  );
}

interface ResultListProps {
  items: string[];
  showNumbers: boolean;
  isRolling: boolean;
}

/**
 * 结果列表。用 memo 避免输入时重复渲染上千行；
 * content-visibility 让浏览器跳过滚动区域外的行，5000 行也能流畅滚动。
 */
const ResultList = memo(function ResultList({ items, showNumbers, isRolling }: ResultListProps) {
  return (
    <ol className="max-h-[480px] overflow-y-auto divide-y divide-neutral-100 rounded-lg bg-white shadow-sm">
      {items.map((item, index) => (
        <li
          key={index}
          className="flex gap-3 px-4 py-2 [content-visibility:auto] [contain-intrinsic-size:auto_40px]"
        >
          {showNumbers && (
            <span className="min-w-[2.5rem] shrink-0 text-right font-semibold tabular-nums text-primary-600">
              {index + 1}.
            </span>
          )}
          <span
            dir="auto"
            className={`min-w-0 flex-1 break-words ${isRolling ? 'text-neutral-400' : 'text-neutral-900'}`}
          >
            {item}
          </span>
        </li>
      ))}
    </ol>
  );
});

export function ListRandomizer() {
  const t = useTranslations('tools.listRandomizer.ui');
  const [text, setText] = useState('');
  const [dedupe, setDedupe] = useState(false);
  const [useLimit, setUseLimit] = useState(false);
  const [limit, setLimit] = useState(10);
  const [showNumbers, setShowNumbers] = useState(true);
  const [result, setResult] = useState<RandomizeResult | null>(null);
  const [rolling, setRolling] = useState<string[] | null>(null);
  const [error, setError] = useState<RandomizeError | null>(null);
  const [isReplaced, setIsReplaced] = useState(false);
  const rollTimer = useRef<number | null>(null);
  const replacedTimer = useRef<number | null>(null);

  const items = useMemo(() => parseLines(text), [text]);
  const canSplit = useMemo(() => hasDelimiter(text), [text]);

  const stopRolling = () => {
    if (rollTimer.current !== null) window.clearInterval(rollTimer.current);
    rollTimer.current = null;
  };

  useEffect(
    () => () => {
      stopRolling();
      if (replacedTimer.current !== null) window.clearTimeout(replacedTimer.current);
    },
    []
  );

  const handleTextChange = (value: string) => {
    setText(value);
    setError(null);
  };

  const handleGenerate = () => {
    const next = randomizeList(items, { dedupe, limit: useLimit ? limit : null });
    if (typeof next === 'string') {
      setError(next);
      setResult(null);
      return;
    }
    setError(null);
    setIsReplaced(false);
    stopRolling();
    setResult(next);

    if (next.items.length > SMALL_LIST || prefersReducedMotion()) return;

    let ticks = 0;
    setRolling(shuffle(next.items));
    rollTimer.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= ROLL_TICKS) {
        stopRolling();
        setRolling(null);
        return;
      }
      setRolling(shuffle(next.items));
    }, ROLL_INTERVAL);
  };

  const handleClear = () => {
    stopRolling();
    setRolling(null);
    setText('');
    setResult(null);
    setError(null);
  };

  const handleUseResult = () => {
    if (!result) return;
    handleTextChange(result.items.join('\n'));
    setIsReplaced(true);
    if (replacedTimer.current !== null) window.clearTimeout(replacedTimer.current);
    replacedTimer.current = window.setTimeout(() => setIsReplaced(false), 2000);
  };

  const getText = () =>
    (result?.items ?? [])
      .map((item, index) => (showNumbers ? `${index + 1}. ${item}` : item))
      .join('\n');

  const getCsv = () => {
    const header = showNumbers ? [t('csvIndex'), t('csvItem')] : [t('csvItem')];
    const rows = (result?.items ?? []).map((item, index) =>
      showNumbers ? `${index + 1},${csvCell(item)}` : csvCell(item)
    );
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  const isRolling = rolling !== null;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 输入与设置 */}
        <div className="min-w-0 lg:w-2/5 space-y-6">
          <div className="space-y-3">
            <NameListInput
              label={t('listLabel')}
              value={text}
              onChange={handleTextChange}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: items.length })}
              minHeightClass="min-h-[240px]"
            />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() => handleTextChange(splitToLines(text))}
                disabled={!canSplit}
                className="text-primary-600 hover:text-primary-700 underline underline-offset-2 disabled:text-neutral-400 disabled:no-underline"
              >
                {t('splitButton')}
              </button>
              <button
                type="button"
                onClick={() => handleTextChange(t('sampleItems'))}
                className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('sampleButton')}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <Checkbox
              checked={dedupe}
              onChange={setDedupe}
              label={t('dedupeLabel')}
              hint={t('dedupeHint')}
            />
            <Checkbox
              checked={useLimit}
              onChange={setUseLimit}
              label={t('limitLabel')}
              hint={t('limitHint')}
            >
              {useLimit && (
                <NumberStepper
                  label={t('limitCount')}
                  value={limit}
                  onChange={(value) => setLimit(Math.round(value))}
                  min={1}
                  max={MAX_ITEMS}
                />
              )}
            </Checkbox>
            <Checkbox checked={showNumbers} onChange={setShowNumbers} label={t('numbersLabel')} />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error === 'tooMany'
                ? t('errorTooMany', { count: items.length, max: MAX_ITEMS })
                : t('errorNotEnough')}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {result ? t('reshuffleButton') : t('generateButton')}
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

        {/* 结果 */}
        <div className="min-w-0 lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_list"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[300px] bg-neutral-50 rounded-lg p-4"
            aria-live={result && result.items.length > SMALL_LIST ? 'off' : 'polite'}
            aria-busy={isRolling}
          >
            {result ? (
              <ResultList
                items={rolling ?? result.items}
                showNumbers={showNumbers}
                isRolling={isRolling}
              />
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-neutral-500" aria-live="polite">
              {result && !isRolling && (
                <>
                  {t('summary', { shown: result.items.length, total: result.total })}
                  {result.removed > 0 && ` · ${t('removed', { count: result.removed })}`}
                </>
              )}
            </p>
            {result && !isRolling && (
              <button
                type="button"
                onClick={handleUseResult}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {isReplaced ? t('useResultDone') : t('useResultButton')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
