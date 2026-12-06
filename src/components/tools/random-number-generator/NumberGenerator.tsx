'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NUMBER_PRESETS, getNumberPresetPath } from '@/config/tools';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_COUNT,
  NUMBER_LIMIT,
  generateNumbers,
  randomBetween,
  validateNumberOptions,
  type NumberError,
  type SortOrder,
} from '@/utils/numberGenerator';

const TOOL_PATH = '/random-number-generator';
const HISTORY_SIZE = 10;
/** 滚动动画：每 50ms 换一次数字，共 12 次 */
const ROLL_INTERVAL = 50;
const ROLL_TICKS = 12;
/** 数量较多时跳过动画，避免频繁重绘大量数字 */
const ROLL_MAX_COUNT = 100;
/** 历史记录中每条最多显示的数字个数 */
const HISTORY_PREVIEW = 20;

interface Draw {
  id: number;
  min: number;
  max: number;
  numbers: number[];
}

interface NumberGeneratorProps {
  initialMin?: number;
  initialMax?: number;
}

/** 根据数字长度选择字号，保证大数字在手机宽度下也不溢出 */
function bigNumberClass(value: number): string {
  const length = String(value).length;
  if (length <= 4) return 'text-8xl sm:text-9xl';
  if (length <= 7) return 'text-6xl sm:text-7xl';
  return 'text-4xl sm:text-5xl';
}

/** 不传 initialMin / initialMax 时为主页面（默认 1–100）；传入时为对应的预设子页面 */
export function NumberGenerator({ initialMin, initialMax }: NumberGeneratorProps) {
  const isPresetPage = initialMin !== undefined && initialMax !== undefined;
  const t = useTranslations('tools.numberGenerator.ui');
  const duplicatesId = useId();
  const [min, setMin] = useState(initialMin ?? 1);
  const [max, setMax] = useState(initialMax ?? 100);
  const [count, setCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [sort, setSort] = useState<SortOrder>('none');
  const [result, setResult] = useState<Draw | null>(null);
  const [rolling, setRolling] = useState<number[] | null>(null);
  const [history, setHistory] = useState<Draw[]>([]);
  const [error, setError] = useState<NumberError | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);

  const stopRolling = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => stopRolling, []);

  const finish = (draw: Draw) => {
    setRolling(null);
    setResult(draw);
    setHistory((previous) => [draw, ...previous].slice(0, HISTORY_SIZE));
  };

  const handleGenerate = () => {
    const options = { min, max, count, allowDuplicates, sort };
    const validationError = validateNumberOptions(options);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    stopRolling();

    const draw: Draw = { id: nextIdRef.current++, min, max, numbers: generateNumbers(options) };
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || count > ROLL_MAX_COUNT) {
      finish(draw);
      return;
    }

    const randomFrame = () => Array.from({ length: count }, () => randomBetween(min, max));
    let ticks = 0;
    setRolling(randomFrame());
    timerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= ROLL_TICKS) {
        stopRolling();
        finish(draw);
        return;
      }
      setRolling(randomFrame());
    }, ROLL_INTERVAL);
  };

  const errorMessage = (() => {
    if (error === 'invalidRange') return t('errorRange', { limit: NUMBER_LIMIT.toLocaleString() });
    if (error === 'invalidCount') return t('errorCount', { max: MAX_COUNT });
    if (error === 'notEnoughNumbers') return t('errorNotEnough', { size: max - min + 1, min, max });
    return null;
  })();

  const getText = () => (result ? result.numbers.join(', ') : '');
  const getCsv = () => {
    if (!result) return '';
    const rows = [[t('csvIndex'), t('csvNumber')].map(csvCell).join(',')];
    result.numbers.forEach((value, index) => rows.push(`${index + 1},${value}`));
    return rows.join('\n');
  };

  const isRolling = rolling !== null;
  const shown = rolling ?? result?.numbers ?? null;
  const isSingle = shown !== null && shown.length === 1;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <NumberStepper
              label={t('minLabel')}
              value={min}
              onChange={setMin}
              min={-NUMBER_LIMIT}
              max={NUMBER_LIMIT}
            />
            <NumberStepper
              label={t('maxLabel')}
              value={max}
              onChange={setMax}
              min={-NUMBER_LIMIT}
              max={NUMBER_LIMIT}
            />
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={1}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          <div className="flex items-start gap-3">
            <input
              id={duplicatesId}
              type="checkbox"
              checked={allowDuplicates}
              onChange={(event) => setAllowDuplicates(event.target.checked)}
              className="mt-1 h-4 w-4 rounded border-neutral-300 accent-primary-600"
            />
            <label htmlFor={duplicatesId} className="text-sm text-neutral-700">
              <span className="font-medium">{t('duplicatesLabel')}</span>
              <span className="block text-neutral-500">{t('duplicatesHint')}</span>
            </label>
          </div>

          <OptionToggle
            label={t('sortLabel')}
            value={sort}
            onChange={setSort}
            options={[
              { value: 'none', label: t('sortNone') },
              { value: 'asc', label: t('sortAsc') },
              { value: 'desc', label: t('sortDesc') },
            ]}
          />

          {errorMessage && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isRolling}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
          >
            {result ? t('regenerateButton') : t('generateButton')}
          </button>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_numbers"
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
            className="min-h-[260px] bg-neutral-50 rounded-lg p-4 flex flex-col"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shown ? (
              <>
                {isSingle ? (
                  <div className="flex-1 flex items-center justify-center py-6">
                    <span
                      className={`${bigNumberClass(shown[0])} font-extrabold tabular-nums tracking-tight break-all text-center ${
                        isRolling ? 'text-neutral-400' : 'text-primary-600'
                      }`}
                    >
                      {shown[0]}
                    </span>
                  </div>
                ) : (
                  <ul className="flex flex-wrap gap-2 content-start max-h-[420px] overflow-y-auto">
                    {shown.map((value, index) => (
                      <li
                        key={index}
                        className={`rounded-lg bg-white shadow-sm px-3 py-2 font-semibold tabular-nums ${
                          shown.length <= 12 ? 'text-2xl' : 'text-base'
                        } ${isRolling ? 'text-neutral-400' : 'text-neutral-900'}`}
                      >
                        {value}
                      </li>
                    ))}
                  </ul>
                )}
                {result && !isRolling && (
                  <p className="mt-4 text-sm text-neutral-500 text-center">
                    {t('resultSummary', { count: result.numbers.length, min: result.min, max: result.max })}
                  </p>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600"
                >
                  {t('clearHistory')}
                </button>
              </div>
              <ol className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white text-sm">
                {history.map((draw) => {
                  const preview = draw.numbers.slice(0, HISTORY_PREVIEW).join(', ');
                  const more = draw.numbers.length > HISTORY_PREVIEW ? ' …' : '';
                  return (
                    <li key={draw.id} className="flex gap-3 px-3 py-2">
                      <span className="shrink-0 text-neutral-500 tabular-nums">
                        {t('rangeLabel', { min: draw.min, max: draw.max })}
                      </span>
                      <span className="min-w-0 break-words font-medium text-neutral-900 tabular-nums">
                        {preview}
                        {more}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* 常用范围快捷入口 */}
      <nav aria-label={t('presetsLabel')} className="mt-8 pt-6 border-t border-neutral-100">
        <p className="text-sm font-medium text-neutral-700 mb-3">{t('presetsLabel')}</p>
        <ul className="flex flex-wrap gap-2">
          {NUMBER_PRESETS.map((preset) => {
            const isCurrent = isPresetPage && preset.min === initialMin && preset.max === initialMax;
            return (
              <li key={`${preset.min}-${preset.max}`}>
                <LocalizedLink
                  href={getNumberPresetPath(preset)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`inline-block rounded-full border px-4 py-1.5 text-sm transition-colors ${
                    isCurrent
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                  }`}
                >
                  {t('presetLink', { min: preset.min, max: preset.max })}
                </LocalizedLink>
              </li>
            );
          })}
          <li>
            <LocalizedLink
              href={TOOL_PATH}
              aria-current={isPresetPage ? undefined : 'page'}
              className={`inline-block rounded-full border px-4 py-1.5 text-sm transition-colors ${
                isPresetPage
                  ? 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                  : 'border-primary-600 bg-primary-600 text-white'
              }`}
            >
              {t('customLink')}
            </LocalizedLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
