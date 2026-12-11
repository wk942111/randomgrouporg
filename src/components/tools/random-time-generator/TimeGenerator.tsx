'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  DEFAULT_COUNT,
  MAX_COUNT,
  TIME_PRESETS,
  formatTime,
  generateTimes,
  resolveTimeRange,
  sortTimesChronologically,
  type RandomTimeItem,
  type TimeError,
  type TimeFormat,
  type TimePeriod,
  type TimePreset,
  type TimePresetId,
  type TimeStepKey,
} from './timeLogic';

/** 滚动动画：每 55ms 刷新一次，共 8 次 */
const ROLL_INTERVAL = 55;
const ROLL_TICKS = 8;
/** 数量较多时跳过动画 */
const ROLL_MAX_COUNT = 12;

interface DrawState {
  items: RandomTimeItem[];
  start: string;
  end: string;
  step: TimeStepKey;
  crossesMidnight: boolean;
}

interface ShownError {
  type: TimeError;
  available: number;
  count: number;
}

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
}

function Checkbox({ checked, onChange, label, hint }: CheckboxProps) {
  return (
    <label className="flex items-start gap-3 text-sm text-neutral-700 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
      />
      <span className="min-w-0">
        <span className="font-medium break-words">{label}</span>
        {hint && <span className="block text-neutral-500 break-words">{hint}</span>}
      </span>
    </label>
  );
}

const PERIOD_BADGE_CLASSES: Record<TimePeriod, string> = {
  morning: 'bg-amber-50 text-amber-800 border-amber-200',
  afternoon: 'bg-sky-50 text-sky-800 border-sky-200',
  evening: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  night: 'bg-neutral-100 text-neutral-700 border-neutral-200',
};

export function TimeGenerator() {
  const t = useTranslations('tools.timeGenerator.ui');
  const locale = useLocale();
  const startId = useId();
  const endId = useId();

  const [start, setStart] = useState('00:00');
  const [end, setEnd] = useState('23:59');
  const [step, setStep] = useState<TimeStepKey>('60');
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [unique, setUnique] = useState(true);
  const [sortChronological, setSortChronological] = useState(false);
  const [format, setFormat] = useState<TimeFormat>('h24');
  const [draw, setDraw] = useState<DrawState | null>(null);
  const [rolling, setRolling] = useState<RandomTimeItem[] | null>(null);
  const [error, setError] = useState<ShownError | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const rollTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const stopRolling = () => {
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
      rollTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopRolling();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentRange = useMemo(() => resolveTimeRange(start, end, step), [start, end, step]);
  const numberFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const presetLabels: Record<TimePresetId, string> = {
    fullDay: t('presetFullDay'),
    workHours: t('presetWorkHours'),
    morning: t('presetMorning'),
    evening: t('presetEvening'),
    overnight: t('presetOvernight'),
  };

  const stepLabels: Record<TimeStepKey, string> = {
    '1': t('step1s'),
    '60': t('step1m'),
    '300': t('step5m'),
    '900': t('step15m'),
    '1800': t('step30m'),
    '3600': t('step1h'),
  };

  const periodLabels: Record<TimePeriod, string> = {
    morning: t('periodMorning'),
    afternoon: t('periodAfternoon'),
    evening: t('periodEvening'),
    night: t('periodNight'),
  };

  const withReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setError(null);
    };

  const handlePreset = (preset: TimePreset) => {
    setStart(preset.start);
    setEnd(preset.end);
    setError(null);
  };

  const handleGenerate = () => {
    const options = { start, end, step, count, unique };
    const result = generateTimes(options);
    if (typeof result === 'string') {
      setError({ type: result, available: currentRange?.available ?? 0, count });
      return;
    }

    setError(null);
    setCopiedKey(null);
    stopRolling();
    setDraw({
      items: result.items,
      start,
      end,
      step,
      crossesMidnight: result.range.crossesMidnight,
    });

    if (count > ROLL_MAX_COUNT || prefersReducedMotion()) return;

    const nextFrame = () => {
      const frame = generateTimes(options);
      return typeof frame === 'string' ? result.items : frame.items;
    };
    let ticks = 0;
    setRolling(nextFrame());
    rollTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= ROLL_TICKS) {
        stopRolling();
        setRolling(null);
        return;
      }
      setRolling(nextFrame());
    }, ROLL_INTERVAL);
  };

  const handleCopySingle = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedKey(key);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  const errorMessage = (() => {
    if (!error) return null;
    if (error.type === 'invalidTime') return t('errorInvalidTime');
    if (error.type === 'invalidCount') return t('errorInvalidCount', { max: MAX_COUNT });
    if (error.type === 'noMatch') return t('errorNoMatch');
    return t('errorNotEnough', {
      available: numberFormatter.format(error.available),
      count: error.count,
    });
  })();

  const isRolling = rolling !== null;
  const activeStep = draw?.step ?? step;
  const includeSeconds = activeStep === '1';
  const source = rolling ?? draw?.items ?? null;
  const shown = useMemo(() => {
    if (!source) return null;
    return sortChronological ? sortTimesChronologically(source) : source;
  }, [source, sortChronological]);
  const isSingle = shown !== null && shown.length === 1;

  const primaryText = (item: RandomTimeItem) => formatTime(item.seconds, format, includeSeconds);
  const secondaryText = (item: RandomTimeItem) =>
    format === 'h12'
      ? formatTime(item.seconds, 'h24', includeSeconds)
      : formatTime(item.seconds, 'h12', includeSeconds);

  const getText = () => (shown ?? []).map((item) => primaryText(item)).join('\n');

  const getCsv = () => {
    const header = [t('csv24h'), t('csv12h'), t('csvPeriod')];
    const rows = (shown ?? []).map((item) => [
      formatTime(item.seconds, format === 'iso' ? 'iso' : 'h24', includeSeconds),
      formatTime(item.seconds, 'h12', includeSeconds),
      periodLabels[item.period],
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const chipClass = (isActive: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition-colors ${
      isActive
        ? 'border-primary-600 bg-primary-600 text-white'
        : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置区 */}
        <div className="min-w-0 lg:w-2/5 space-y-6">
          <div className="space-y-3">
            <div className="grid gap-4 min-[360px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <label htmlFor={startId} className="block text-sm font-medium text-neutral-700">
                  {t('startLabel')}
                </label>
                <input
                  id={startId}
                  type="time"
                  dir="ltr"
                  value={start}
                  onChange={(event) => withReset(setStart)(event.target.value)}
                  className="input-field min-w-0 bg-white tabular-nums"
                />
              </div>
              <div className="min-w-0 space-y-2">
                <label htmlFor={endId} className="block text-sm font-medium text-neutral-700">
                  {t('endLabel')}
                </label>
                <input
                  id={endId}
                  type="time"
                  dir="ltr"
                  value={end}
                  onChange={(event) => withReset(setEnd)(event.target.value)}
                  className="input-field min-w-0 bg-white tabular-nums"
                />
              </div>
            </div>

            {currentRange?.crossesMidnight && (
              <p className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800 break-words">
                <span aria-hidden="true">🌙</span>
                <span>{t('overnightNotice')}</span>
              </p>
            )}

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-neutral-500">{t('presetsLabel')}</p>
              <div role="group" aria-label={t('presetsLabel')} className="flex flex-wrap gap-2">
                {TIME_PRESETS.map((preset) => {
                  const isActive = preset.start === start && preset.end === end;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handlePreset(preset)}
                      className={chipClass(isActive)}
                    >
                      {presetLabels[preset.id]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <OptionToggle
              label={t('stepLabel')}
              value={step}
              onChange={withReset(setStep)}
              options={[
                { value: '1', label: stepLabels['1'] },
                { value: '60', label: stepLabels['60'] },
                { value: '300', label: stepLabels['300'] },
                { value: '900', label: stepLabels['900'] },
                { value: '1800', label: stepLabels['1800'] },
                { value: '3600', label: stepLabels['3600'] },
              ]}
            />
            {currentRange && (
              <p className="text-sm text-neutral-500">
                {t('availableSlots', {
                  count: numberFormatter.format(currentRange.available),
                })}
              </p>
            )}
          </div>

          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={withReset((value: number) => setCount(Math.round(value)))}
            min={1}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          <div className="space-y-3">
            <Checkbox
              checked={unique}
              onChange={withReset(setUnique)}
              label={t('uniqueLabel')}
              hint={t('uniqueHint')}
            />
            <Checkbox
              checked={sortChronological}
              onChange={setSortChronological}
              label={t('sortLabel')}
              hint={t('sortHint')}
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 break-words"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isRolling}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
          >
            {draw ? t('regenerateButton') : t('generateButton')}
          </button>
        </div>

        {/* 结果区 */}
        <div className="min-w-0 lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {draw && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_times"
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
            className="min-h-[300px] bg-neutral-50 rounded-lg p-4 flex flex-col"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shown ? (
              <>
                <ol
                  className={
                    isSingle
                      ? 'flex-1 flex items-center justify-center py-6'
                      : 'grid gap-3 min-[420px]:grid-cols-2 content-start max-h-[560px] overflow-y-auto'
                  }
                >
                  {shown.map((item, index) => {
                    const cardKey = `${index}-${item.seconds}`;
                    const main = primaryText(item);
                    const alt = secondaryText(item);
                    const isCopied = copiedKey === cardKey;

                    if (isSingle) {
                      return (
                        <li key={cardKey} className="w-full max-w-md min-w-0">
                          <button
                            type="button"
                            onClick={() => handleCopySingle(cardKey, main)}
                            disabled={isRolling}
                            aria-label={t('copyItemAria', { time: main })}
                            className="w-full rounded-xl bg-white px-6 py-7 text-center shadow-sm border border-neutral-200/80 hover:border-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <p
                              dir="ltr"
                              className={`text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight ${
                                isRolling ? 'text-neutral-400' : 'text-primary-600'
                              }`}
                            >
                              {main}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm text-neutral-500">
                              <span dir="ltr" className="tabular-nums font-medium">
                                {alt}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${PERIOD_BADGE_CLASSES[item.period]}`}
                              >
                                {periodLabels[item.period]}
                              </span>
                            </div>
                            <p className="mt-4 text-xs font-medium text-primary-600">
                              {isCopied ? t('copied') : t('clickToCopy')}
                            </p>
                          </button>
                        </li>
                      );
                    }

                    return (
                      <li key={cardKey} className="min-w-0">
                        <button
                          type="button"
                          onClick={() => handleCopySingle(cardKey, main)}
                          disabled={isRolling}
                          aria-label={t('copyItemAria', { time: main })}
                          className="group w-full min-w-0 rounded-lg bg-white px-4 py-3 text-start shadow-sm border border-transparent hover:border-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              dir="ltr"
                              className={`text-xl font-bold tabular-nums ${
                                isRolling ? 'text-neutral-400' : 'text-neutral-900'
                              }`}
                            >
                              {main}
                            </span>
                            <span
                              className={`shrink-0 text-xs font-medium transition-colors ${
                                isCopied
                                  ? 'text-emerald-600'
                                  : 'text-neutral-400 group-hover:text-primary-600'
                              }`}
                            >
                              {isCopied ? t('copied') : t('copySingle')}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                            <span dir="ltr" className="tabular-nums">
                              {alt}
                            </span>
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${PERIOD_BADGE_CLASSES[item.period]}`}
                            >
                              {periodLabels[item.period]}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {draw && !isRolling && (
                  <div className="mt-4 space-y-1 text-center text-xs sm:text-sm text-neutral-500">
                    <p className="break-words">
                      {t('summary', {
                        count: draw.items.length,
                        range: `\u2066${draw.start}–${draw.end}\u2069`,
                        step: stepLabels[draw.step],
                      })}
                    </p>
                    {!isSingle && <p className="text-xs text-neutral-400">{t('clickToCopy')}</p>}
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center text-neutral-400 px-2">
                {t('empty')}
              </div>
            )}
          </div>

          {/* 显示格式切换：对已生成结果立即生效 */}
          <div className="pt-2 space-y-2">
            <OptionToggle
              label={t('formatLabel')}
              value={format}
              onChange={setFormat}
              options={[
                { value: 'h24', label: t('format24h') },
                { value: 'h12', label: t('format12h') },
                { value: 'iso', label: t('formatIso') },
              ]}
            />
            <p className="text-sm text-neutral-500 break-words">{t('formatHint')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
