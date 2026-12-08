'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { NumberField } from './NumberField';
import {
  MAX_AGE,
  MAX_COUNT,
  MIN_YEAR,
  SIGNS,
  ageOn,
  createAnimalLookup,
  createMonthDayFormatter,
  daysToBirthday,
  formatNumericMonthDay,
  intlTag,
  listBirthdays,
  pickBirthdays,
  signOf,
  type BirthdayFilter,
  type BirthdayRange,
  type Sign,
} from '@/utils/birthdays';
import {
  createDateFormatter,
  dayFromYmd,
  getToday,
  toUtcDate,
  type DateFormat,
  type SortOrder,
} from '@/utils/dateGenerator';
import { csvCell } from '@/utils/download';

type Mode = BirthdayRange['mode'];
type ErrorType = 'range' | 'noMatch' | 'notEnough';

/** 滚动动画：每 60ms 换一组日期，共 10 次；数量较多时跳过 */
const ROLL_INTERVAL = 60;
const ROLL_TICKS = 10;
const ROLL_MAX_COUNT = 12;

const AGE_PRESETS = [
  { key: 'presetKids', min: 0, max: 12 },
  { key: 'presetTeens', min: 13, max: 17 },
  { key: 'presetAdults', min: 18, max: 65 },
  { key: 'presetRetirees', min: 66, max: 100 },
] as const;

/** 生肖只在中文页显示，简繁写法相同，不进入 17 种语言的文案 */
const ANIMAL_LABEL = '生肖';

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

interface Draw {
  days: number[];
  /** 生成时的条件，避免之后修改设置或跨过午夜影响已有结果 */
  monthDay: boolean;
  today: number;
}

/** 下拉框的值 → 筛选条件：any、月份数字或星座 id */
function parseFilter(value: string): BirthdayFilter {
  if (value === 'any') return 'any';
  return /^\d+$/.test(value) ? Number(value) : (value as Sign);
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
}

function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <label className="flex items-start gap-3 text-sm font-medium text-neutral-700 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
      />
      <span className="min-w-0">{label}</span>
    </label>
  );
}

export function BirthdayGenerator() {
  const t = useTranslations('tools.birthdayGenerator.ui');
  const locale = useLocale();
  const filterId = useId();

  // 页面是静态生成的，“今天”必须在浏览器里挂载后再取
  const [today, setToday] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>('age');
  const [ages, setAges] = useState({ min: 18, max: 65 });
  const [years, setYears] = useState({ min: 1980, max: 2009 });
  const [count, setCount] = useState(1);
  const [filter, setFilter] = useState('any');
  const [unique, setUnique] = useState(true);
  const [sort, setSort] = useState<SortOrder>('none');
  const [format, setFormat] = useState<DateFormat>('long');
  const [withDetails, setWithDetails] = useState(false);
  const [draw, setDraw] = useState<Draw | null>(null);
  const [rolling, setRolling] = useState<number[] | null>(null);
  const [error, setError] = useState<{ type: ErrorType; available: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopRolling = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => {
    setToday(getToday());
    return stopRolling;
  }, []);

  const text = useMemo(() => {
    const month = new Intl.DateTimeFormat(intlTag(locale), { timeZone: 'UTC', month: 'long' });
    const relative = new Intl.RelativeTimeFormat(`${locale}-u-nu-latn`, { numeric: 'auto' });
    return {
      full: createDateFormatter(locale),
      monthDay: createMonthDayFormatter(locale),
      month: (value: number) => month.format(toUtcDate(dayFromYmd(2000, value, 1) as number)),
      inDays: (days: number) => relative.format(days, 'day'),
      animal: createAnimalLookup(locale),
    };
  }, [locale]);

  const range = useMemo<BirthdayRange>(() => {
    if (mode === 'age') return { mode, ...ages };
    if (mode === 'year') return { mode, ...years };
    return { mode };
  }, [mode, ages, years]);
  const isRangeValid = range.mode === 'monthDay' || range.min <= range.max;

  const available = useMemo(
    () =>
      today !== null && isRangeValid ? listBirthdays(range, parseFilter(filter), today).length : null,
    [range, isRangeValid, filter, today]
  );

  /** 修改条件后，旧的错误提示不再适用 */
  const withReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setError(null);
    };

  const handleGenerate = () => {
    if (!isRangeValid) {
      setError({ type: 'range', available: 0 });
      return;
    }
    // 页面可能开着过了午夜，生成时重新取“今天”
    const now = getToday();
    setToday(now);
    const pool = listBirthdays(range, parseFilter(filter), now);
    if (pool.length === 0 || (unique && count > pool.length)) {
      setError({ type: pool.length === 0 ? 'noMatch' : 'notEnough', available: pool.length });
      return;
    }
    setError(null);
    stopRolling();
    setDraw({
      days: pickBirthdays(pool, count, unique),
      monthDay: mode === 'monthDay',
      today: now,
    });

    if (count > ROLL_MAX_COUNT || prefersReducedMotion()) return;

    let ticks = 0;
    setRolling(pickBirthdays(pool, count, unique));
    timerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= ROLL_TICKS) {
        stopRolling();
        setRolling(null);
        return;
      }
      setRolling(pickBirthdays(pool, count, unique));
    }, ROLL_INTERVAL);
  };

  const isRolling = rolling !== null;
  const isMonthDay = draw ? draw.monthDay : mode === 'monthDay';
  const days = rolling ?? draw?.days ?? [];
  const sign = sort === 'desc' ? -1 : 1;
  const shown = sort === 'none' ? days : [...days].sort((a, b) => sign * (a - b));
  const isSingle = shown.length === 1;

  const dateText = (day: number) => {
    if (!isMonthDay) return text.full.date(day, format);
    return format === 'long' ? text.monthDay(day) : formatNumericMonthDay(day, format);
  };

  /** 日期以外的信息，单个结果、列表、复制和 CSV 共用 */
  const describe = (day: number) => {
    const asOf = draw?.today ?? day;
    const id = signOf(day);
    return {
      age: isMonthDay ? null : ageOn(day, asOf),
      weekday: isMonthDay ? null : text.full.weekday(day),
      sign: t(`signs.${id}`),
      symbol: SIGNS.find((item) => item.id === id)?.symbol,
      // 只在中文页有值
      animal: isMonthDay ? null : (text.animal?.(day) ?? null),
      daysLeft: daysToBirthday(day, asOf),
    };
  };

  const getText = () =>
    shown
      .map((day) => {
        if (!withDetails) return dateText(day);
        const info = describe(day);
        return [
          dateText(day),
          info.age === null ? null : t('ageValue', { age: info.age }),
          info.weekday,
          info.sign,
          info.animal && `${ANIMAL_LABEL}${info.animal}`,
        ]
          .filter(Boolean)
          .join(' · ');
      })
      .join('\n');

  const getCsv = () => {
    const header = [t('indexLabel'), t('birthdayLabel')];
    if (!isMonthDay) header.push(t('ageLabel'), t('weekdayLabel'));
    header.push(t('zodiacLabel'));
    if (!isMonthDay && text.animal) header.push(ANIMAL_LABEL);
    header.push(t('daysLeftLabel'));
    const rows = shown.map((day, index) => {
      const info = describe(day);
      return [
        index + 1,
        dateText(day),
        info.age,
        info.weekday,
        info.sign,
        info.animal,
        info.daysLeft,
      ].filter((cell) => cell !== null);
    });
    return [header, ...rows].map((row) => row.map((cell) => csvCell(String(cell))).join(',')).join('\n');
  };

  const errorMessage = (() => {
    if (!error) return null;
    if (error.type === 'range') return t('errorRange');
    if (error.type === 'noMatch') return t('errorNoMatch');
    return t('errorNotEnough', { available: error.available, count });
  })();

  const chipClass = (isActive: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition-colors ${
      isActive
        ? 'border-primary-600 bg-primary-600 text-white'
        : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
    }`;

  const modeOptions: { value: Mode; label: string }[] = [
    { value: 'age', label: t('modeAge') },
    { value: 'year', label: t('modeYear') },
    { value: 'monthDay', label: t('modeMonthDay') },
  ];

  const maxYear = today === null ? years.max : toUtcDate(today).getUTCFullYear();
  // 数字格式固定从左到右，长格式按文字方向显示
  const dateDir = format === 'long' ? 'auto' : 'ltr';

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="min-w-0 lg:w-2/5 space-y-4">
          <div
            role="group"
            aria-label={t('modeLabel')}
            className="flex gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1"
          >
            {modeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={mode === option.value}
                onClick={() => withReset(setMode)(option.value)}
                className={`flex-auto rounded-md px-1 py-1.5 text-sm leading-tight transition-colors ${
                  mode === option.value
                    ? 'bg-white text-primary-700 shadow-sm font-medium'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {mode === 'age' && (
              <>
                <NumberField
                  key="ageMin"
                  label={t('ageMinLabel')}
                  value={ages.min}
                  min={0}
                  max={MAX_AGE}
                  onChange={(min) => withReset(setAges)({ ...ages, min })}
                />
                <NumberField
                  key="ageMax"
                  label={t('ageMaxLabel')}
                  value={ages.max}
                  min={0}
                  max={MAX_AGE}
                  onChange={(max) => withReset(setAges)({ ...ages, max })}
                />
              </>
            )}
            {mode === 'year' && (
              <>
                <NumberField
                  key="yearMin"
                  label={t('yearMinLabel')}
                  value={years.min}
                  min={MIN_YEAR}
                  max={maxYear}
                  onChange={(min) => withReset(setYears)({ ...years, min })}
                />
                <NumberField
                  key="yearMax"
                  label={t('yearMaxLabel')}
                  value={years.max}
                  min={MIN_YEAR}
                  max={maxYear}
                  onChange={(max) => withReset(setYears)({ ...years, max })}
                />
              </>
            )}
            <NumberField
              key="count"
              label={t('countLabel')}
              value={count}
              min={1}
              max={MAX_COUNT}
              onChange={withReset(setCount)}
            />
          </div>

          {mode === 'age' && (
            <div role="group" aria-label={t('presetsLabel')} className="flex flex-wrap gap-2">
              {AGE_PRESETS.map(({ key, min, max }) => {
                const isActive = ages.min === min && ages.max === max;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => withReset(setAges)({ min, max })}
                    className={chipClass(isActive)}
                  >
                    {t(key)}{' '}
                    <bdi className={isActive ? 'text-primary-100' : 'text-neutral-500'}>
                      {min}–{max}
                    </bdi>
                  </button>
                );
              })}
            </div>
          )}
          {mode === 'monthDay' && (
            <p dir="auto" className="text-sm text-neutral-500">
              {t('monthDayHint')}
            </p>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isRolling}
            className="btn btn-primary w-full disabled:opacity-70"
          >
            {draw ? t('regenerateButton') : t('generateButton')}
          </button>

          {errorMessage && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <div className="space-y-2">
            <label htmlFor={filterId} className="block text-sm font-medium text-neutral-700">
              {t('filterLabel')}
            </label>
            <select
              id={filterId}
              value={filter}
              onChange={(event) => withReset(setFilter)(event.target.value)}
              className="w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            >
              <option value="any">{t('filterAny')}</option>
              <optgroup label={t('filterMonths')}>
                {MONTHS.map((month) => (
                  <option key={month} value={month} suppressHydrationWarning>
                    {text.month(month)}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t('zodiacLabel')}>
                {SIGNS.map(({ id }) => (
                  <option key={id} value={id}>
                    {t(`signs.${id}`)}
                  </option>
                ))}
              </optgroup>
            </select>
            <p dir="auto" className="min-h-[1.25rem] text-sm text-neutral-500">
              {available !== null && t('available', { count: available })}
            </p>
          </div>

          <Checkbox checked={unique} onChange={withReset(setUnique)} label={t('uniqueLabel')} />
        </div>

        {/* 结果 */}
        <div className="min-w-0 lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {draw && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_birthdays"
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
            {draw ? (
              <>
                <ol
                  className={
                    isSingle
                      ? 'flex-1 flex items-center justify-center py-4 text-center'
                      : 'grid gap-3 sm:grid-cols-2 content-start max-h-[560px] overflow-y-auto'
                  }
                >
                  {shown.map((day, index) => {
                    const info = describe(day);
                    const signText = (
                      <>
                        <span aria-hidden="true">{info.symbol}</span> {info.sign}
                      </>
                    );
                    if (isSingle) {
                      const facts = [
                        info.age !== null && { label: t('ageLabel'), value: info.age },
                        info.weekday && { label: t('weekdayLabel'), value: info.weekday },
                        { label: t('zodiacLabel'), value: signText },
                        info.animal && { label: ANIMAL_LABEL, value: info.animal },
                        { label: t('nextLabel'), value: text.inDays(info.daysLeft) },
                      ].filter((fact) => !!fact);
                      return (
                        <li key={index} className="min-w-0 w-full">
                          <p
                            dir={dateDir}
                            className={`text-3xl sm:text-5xl font-extrabold break-words tabular-nums ${
                              isRolling ? 'text-neutral-400' : 'text-primary-600'
                            }`}
                          >
                            {dateText(day)}
                          </p>
                          <dl className="mt-6 flex flex-wrap justify-center gap-3">
                            {facts.map((fact) => (
                              <div
                                key={fact.label}
                                className="min-w-[7.5rem] max-w-full rounded-lg bg-white px-4 py-2 shadow-sm"
                              >
                                <dt dir="auto" className="text-xs text-neutral-500">
                                  {fact.label}
                                </dt>
                                <dd dir="auto" className="mt-0.5 font-semibold text-neutral-900">
                                  {fact.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </li>
                      );
                    }
                    return (
                      <li key={index} className="min-w-0 bg-white rounded-lg px-4 py-3 shadow-sm">
                        <p
                          dir={dateDir}
                          className={`text-lg font-semibold break-words tabular-nums ${
                            isRolling ? 'text-neutral-400' : 'text-neutral-900'
                          }`}
                        >
                          {dateText(day)}
                        </p>
                        <p dir="auto" className="text-sm text-neutral-600">
                          {info.age !== null && `${t('ageValue', { age: info.age })} · `}
                          {info.weekday && `${info.weekday} · `}
                          {signText}
                          {info.animal && ` · ${ANIMAL_LABEL}${info.animal}`}
                        </p>
                        <p dir="auto" className="text-sm text-neutral-500">
                          {t('nextValue', { when: text.inDays(info.daysLeft) })}
                        </p>
                      </li>
                    );
                  })}
                </ol>
                <p dir="auto" className="mt-4 text-sm text-neutral-500 text-center">
                  {t('asOf', { date: text.full.date(draw.today, 'long') })}
                </p>
              </>
            ) : (
              <p
                dir="auto"
                className="flex-1 flex items-center justify-center text-center text-neutral-500"
              >
                {t('empty')}
              </p>
            )}
          </div>

          {/* 显示选项：对已生成的结果立即生效 */}
          <div className="grid gap-5 pt-2 sm:grid-cols-2">
            <OptionToggle
              label={t('formatLabel')}
              value={format}
              onChange={setFormat}
              options={[
                { value: 'long', label: t('formatLong') },
                { value: 'iso', label: isMonthDay ? 'MM-DD' : 'YYYY-MM-DD' },
                { value: 'mdy', label: isMonthDay ? 'MM/DD' : 'MM/DD/YYYY' },
                { value: 'dmy', label: isMonthDay ? 'DD/MM' : 'DD/MM/YYYY' },
              ]}
            />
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
          </div>
          <Checkbox checked={withDetails} onChange={setWithDetails} label={t('detailsLabel')} />
        </div>
      </div>
    </div>
  );
}
