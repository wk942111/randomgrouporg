'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  MAX_COUNT,
  MAX_DATE,
  MIN_DATE,
  countMatchingDates,
  createDateFormatter,
  generateDates,
  getPresets,
  getToday,
  parseIsoDate,
  sortDates,
  type DateError,
  type DateFormat,
  type DatePreset,
  type RandomDate,
  type SortOrder,
} from '@/utils/dateGenerator';

type DayMode = 'all' | 'weekdays' | 'weekends' | 'custom';
type TimeMode = 'none' | 'h24' | 'h12';

/** 滚动动画：每 60ms 换一组日期，共 10 次 */
const ROLL_INTERVAL = 60;
const ROLL_TICKS = 10;
/** 数量较多时跳过动画 */
const ROLL_MAX_COUNT = 12;

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKENDS = [0, 6];
/** 星期按钮从周一开始排列 */
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

interface Draw {
  dates: RandomDate[];
  /** 生成时使用的范围（UTC 天数），避免之后修改设置影响结果说明 */
  start: number;
  end: number;
}

interface ShownError {
  type: DateError;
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
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-neutral-500">{hint}</span>}
      </span>
    </label>
  );
}

export function DateGenerator() {
  const t = useTranslations('tools.dateGenerator.ui');
  const locale = useLocale();
  const startId = useId();
  const endId = useId();

  // 页面是静态生成的，“今年”“今天”必须在浏览器里挂载后再计算
  const [presets, setPresets] = useState<DatePreset[]>([]);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [count, setCount] = useState(1);
  const [dayMode, setDayMode] = useState<DayMode>('all');
  const [customDays, setCustomDays] = useState<number[]>(WEEKDAYS);
  const [unique, setUnique] = useState(true);
  const [sort, setSort] = useState<SortOrder>('none');
  const [format, setFormat] = useState<DateFormat>('long');
  const [showWeekday, setShowWeekday] = useState(true);
  const [timeMode, setTimeMode] = useState<TimeMode>('none');
  const [draw, setDraw] = useState<Draw | null>(null);
  const [rolling, setRolling] = useState<RandomDate[] | null>(null);
  const [error, setError] = useState<ShownError | null>(null);
  const timerRef = useRef<number | null>(null);

  const formatter = useMemo(() => createDateFormatter(locale), [locale]);

  const stopRolling = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => {
    const nextPresets = getPresets(getToday());
    setPresets(nextPresets);
    // 若用户在水合完成前已填写日期，则保留用户的输入
    setStart((value) => value || nextPresets[0].start);
    setEnd((value) => value || nextPresets[0].end);
    return stopRolling;
  }, []);

  const weekdays = {
    all: ALL_DAYS,
    weekdays: WEEKDAYS,
    weekends: WEEKENDS,
    custom: customDays,
  }[dayMode];
  const available = countMatchingDates({ start, end, weekdays });

  const presetLabels: Record<DatePreset['id'], string> = {
    thisYear: t('presetThisYear'),
    next30: t('presetNext30'),
    next12Months: t('presetNext12Months'),
    past100: t('presetPast100'),
    years1990: t('preset1990s'),
    years2000: t('preset2000s'),
  };

  /** 修改范围或条件后，旧的错误提示不再适用 */
  const withReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setError(null);
    };

  const handlePreset = (preset: DatePreset) => {
    setStart(preset.start);
    setEnd(preset.end);
    setError(null);
  };

  const toggleCustomDay = (day: number) => {
    setCustomDays((days) =>
      days.includes(day) ? days.filter((value) => value !== day) : [...days, day]
    );
    setError(null);
  };

  const handleGenerate = () => {
    const options = { start, end, count, weekdays, unique };
    const dates = generateDates(options);
    if (typeof dates === 'string') {
      setError({ type: dates, available: available ?? 0, count });
      return;
    }
    setError(null);
    stopRolling();
    setDraw({
      dates,
      start: parseIsoDate(start) as number,
      end: parseIsoDate(end) as number,
    });

    if (count > ROLL_MAX_COUNT || prefersReducedMotion()) return;

    const randomFrame = () => generateDates(options) as RandomDate[];
    let ticks = 0;
    setRolling(randomFrame());
    timerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= ROLL_TICKS) {
        stopRolling();
        setRolling(null);
        return;
      }
      setRolling(randomFrame());
    }, ROLL_INTERVAL);
  };

  const errorMessage = (() => {
    if (!error) return null;
    if (error.type === 'invalidDate') {
      return t('errorDates', { min: MIN_DATE.slice(0, 4), max: MAX_DATE.slice(0, 4) });
    }
    if (error.type === 'invalidRange') return t('errorRange');
    if (error.type === 'noWeekday') return t('errorNoDays');
    if (error.type === 'noMatch') return t('errorNoMatch');
    return t('errorNotEnough', { available: error.available, count: error.count });
  })();

  const isRolling = rolling !== null;
  const source = rolling ?? draw?.dates ?? null;
  const shown = useMemo(() => (source ? sortDates(source, sort) : null), [source, sort]);
  const isSingle = shown !== null && shown.length === 1;

  const timeText = (item: RandomDate) =>
    timeMode === 'none' ? null : formatter.time(item.minutes, timeMode === 'h12');

  const getText = () =>
    (shown ?? [])
      .map((item) => {
        const date = showWeekday
          ? formatter.dateWithWeekday(item.day, format)
          : formatter.date(item.day, format);
        const time = timeText(item);
        return time ? `${date} ${time}` : date;
      })
      .join('\n');

  const getCsv = () => {
    const header = [t('csvIndex'), t('csvDate')];
    if (showWeekday) header.push(t('csvWeekday'));
    if (timeMode !== 'none') header.push(t('csvTime'));
    const rows = (shown ?? []).map((item, index) => {
      const cells = [String(index + 1), formatter.date(item.day, format)];
      if (showWeekday) cells.push(formatter.weekday(item.day));
      const time = timeText(item);
      if (time) cells.push(time);
      return cells;
    });
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const chipClass = (isActive: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition-colors ${
      isActive
        ? 'border-primary-600 bg-primary-600 text-white'
        : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;
  // 数字格式固定从左到右，长格式按文字方向显示
  const dateDir = format === 'long' ? 'auto' : 'ltr';

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="min-w-0 lg:w-2/5 space-y-6">
          <div className="space-y-3">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <label htmlFor={startId} className="block text-sm font-medium text-neutral-700">
                  {t('startLabel')}
                </label>
                <input
                  id={startId}
                  type="date"
                  value={start}
                  min={MIN_DATE}
                  max={MAX_DATE}
                  onChange={(event) => withReset(setStart)(event.target.value)}
                  className="input-field min-w-0 bg-white"
                />
              </div>
              <div className="min-w-0 space-y-2">
                <label htmlFor={endId} className="block text-sm font-medium text-neutral-700">
                  {t('endLabel')}
                </label>
                <input
                  id={endId}
                  type="date"
                  value={end}
                  min={MIN_DATE}
                  max={MAX_DATE}
                  onChange={(event) => withReset(setEnd)(event.target.value)}
                  className="input-field min-w-0 bg-white"
                />
              </div>
            </div>

            <div role="group" aria-label={t('presetsLabel')} className="flex flex-wrap gap-2 min-h-[2.25rem]">
              {presets.map((preset) => {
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

          <div className="space-y-3">
            <OptionToggle
              label={t('daysLabel')}
              value={dayMode}
              onChange={withReset(setDayMode)}
              options={[
                { value: 'all', label: t('daysAll') },
                { value: 'weekdays', label: t('daysWeekdays') },
                { value: 'weekends', label: t('daysWeekends') },
                { value: 'custom', label: t('daysCustom') },
              ]}
            />
            {dayMode === 'custom' && (
              <div role="group" aria-label={t('daysCustom')} className="flex flex-wrap gap-2">
                {DAY_ORDER.map((day) => (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={customDays.includes(day)}
                    onClick={() => toggleCustomDay(day)}
                    className={chipClass(customDays.includes(day))}
                  >
                    {formatter.weekdayShort(day)}
                  </button>
                ))}
              </div>
            )}
            {available !== null && (
              <p className="text-sm text-neutral-500">{t('available', { count: available })}</p>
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

          <Checkbox
            checked={unique}
            onChange={withReset(setUnique)}
            label={t('uniqueLabel')}
            hint={t('uniqueHint')}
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
            {draw ? t('regenerateButton') : t('generateButton')}
          </button>
        </div>

        {/* 结果 */}
        <div className="min-w-0 lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {draw && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_dates"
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
                      ? 'flex-1 flex items-center justify-center py-6 text-center'
                      : 'grid gap-3 sm:grid-cols-2 content-start max-h-[560px] overflow-y-auto'
                  }
                >
                  {shown.map((item, index) => {
                    const details = [
                      showWeekday ? formatter.weekday(item.day) : null,
                      timeText(item),
                    ].filter((value): value is string => value !== null);
                    return (
                      <li
                        key={index}
                        className={isSingle ? 'min-w-0' : 'min-w-0 bg-white rounded-lg px-4 py-3 shadow-sm'}
                      >
                        <p
                          dir={dateDir}
                          className={`break-words tabular-nums ${
                            isSingle ? 'text-3xl sm:text-5xl font-extrabold' : 'text-lg font-semibold'
                          } ${
                            isRolling
                              ? 'text-neutral-400'
                              : isSingle
                                ? 'text-primary-600'
                                : 'text-neutral-900'
                          }`}
                        >
                          {formatter.date(item.day, format)}
                        </p>
                        {details.length > 0 && (
                          <p
                            dir="auto"
                            className={`text-neutral-500 ${isSingle ? 'mt-3 text-lg sm:text-xl' : 'text-sm'}`}
                          >
                            {details.join(' · ')}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
                {draw && !isRolling && (
                  <p className="mt-4 text-sm text-neutral-500 text-center">
                    {t('summary', {
                      count: draw.dates.length,
                      start: formatter.date(draw.start, format),
                      end: formatter.date(draw.end, format),
                    })}
                  </p>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          {/* 显示选项：对已生成的结果立即生效，放在结果下方，让“生成”按钮紧跟生成条件 */}
          <div className="grid gap-6 pt-2 sm:grid-cols-2">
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

            <div className="space-y-2">
              <OptionToggle
                label={t('formatLabel')}
                value={format}
                onChange={setFormat}
                options={[
                  { value: 'long', label: t('formatLong') },
                  { value: 'iso', label: 'YYYY-MM-DD' },
                  { value: 'mdy', label: 'MM/DD/YYYY' },
                  { value: 'dmy', label: 'DD/MM/YYYY' },
                ]}
              />
              <p className="text-sm text-neutral-500">{t('formatHint')}</p>
            </div>

            <Checkbox checked={showWeekday} onChange={setShowWeekday} label={t('weekdayLabel')} />

            <OptionToggle
              label={t('timeLabel')}
              value={timeMode}
              onChange={setTimeMode}
              options={[
                { value: 'none', label: t('timeNone') },
                { value: 'h24', label: t('time24') },
                { value: 'h12', label: t('time12') },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
