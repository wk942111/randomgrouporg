'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt, shuffle } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  CUISINES,
  DIETS,
  FOODS,
  FOODS_BY_ID,
  MEALS,
  filterFoods,
  type Cuisine,
  type DietFilter,
  type Food,
  type Meal,
} from './foods';
import { loadExcluded, storeExcluded } from './excluded';

type CountOption = '1' | '3' | '7';

const WEEK_LENGTH = 7;
const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 700;
const ROLL_TICK_MS = 70;
// 最常见的需求是“这顿吃什么”，默认只抽正餐
const DEFAULT_MEALS: Meal[] = ['main'];

interface Draw {
  id: number;
  foods: Food[];
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** 周一到周日的星期名（2024-01-01 是周一），单独显示时首字母大写 */
function createWeekdays(locale: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  return Array.from({ length: WEEK_LENGTH }, (_, index) => {
    const name = formatter.format(new Date(Date.UTC(2024, 0, 1 + index)));
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  });
}

interface FilterChipsProps<T extends string> {
  label: string;
  allLabel: string;
  values: readonly T[];
  selected: T[];
  getLabel: (value: T) => string;
  onChange: (next: T[]) => void;
}

/** 可多选的筛选按钮；空数组表示“全部” */
function FilterChips<T extends string>({
  label,
  allLabel,
  values,
  selected,
  getLabel,
  onChange,
}: FilterChipsProps<T>) {
  const chipClass = (isActive: boolean) =>
    `px-3 py-1.5 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-primary-600 border-primary-600 text-white'
        : 'bg-white border-neutral-200 text-neutral-700 hover:border-primary-300'
    }`;

  const toggle = (value: T) => {
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    // 全部选中等同于不限
    onChange(next.length === values.length ? [] : next);
  };

  return (
    <fieldset className="space-y-2">
      <legend className="block text-sm font-medium text-neutral-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={selected.length === 0}
          onClick={() => onChange([])}
          className={chipClass(selected.length === 0)}
        >
          {allLabel}
        </button>
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={selected.includes(value)}
            onClick={() => toggle(value)}
            className={chipClass(selected.includes(value))}
          >
            {getLabel(value)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function FoodGenerator() {
  const t = useTranslations('tools.foodGenerator.ui');
  const locale = useLocale();
  const weekdays = useMemo(() => createWeekdays(locale), [locale]);

  const [count, setCount] = useState<CountOption>('1');
  const [meals, setMeals] = useState<Meal[]>(DEFAULT_MEALS);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [diet, setDiet] = useState<DietFilter>('any');
  const [excluded, setExcluded] = useState<string[]>([]);
  const [draw, setDraw] = useState<Draw | null>(null);
  const [preview, setPreview] = useState<Food[] | null>(null);
  const [history, setHistory] = useState<Draw[]>([]);
  const [error, setError] = useState<string | null>(null);

  const timersRef = useRef<{ interval?: number; timeout?: number }>({});
  const drawIdRef = useRef(0);

  const pool = useMemo(
    () => filterFoods({ meals, cuisines, diet }).filter((food) => !excluded.includes(food.id)),
    [meals, cuisines, diet, excluded]
  );
  const isRolling = preview !== null;
  const shown = preview ?? draw?.foods ?? null;
  const isWeek = shown?.length === WEEK_LENGTH;
  const hasExtraFilters = cuisines.length > 0 || diet !== 'any';

  const stopTimers = () => {
    window.clearInterval(timersRef.current.interval);
    window.clearTimeout(timersRef.current.timeout);
    timersRef.current = {};
  };

  // 挂载后再读取排除列表，避免与服务端渲染不一致
  useEffect(() => {
    setExcluded(loadExcluded());
    return stopTimers;
  }, []);

  const nameOf = (food: Food) => t(`foods.${food.id}`);

  const updateExcluded = (next: string[]) => {
    setExcluded(next);
    setError(null);
    storeExcluded(next);
  };

  /** 播放滚动动画后写入结果；只有 rollingIndexes 中的位置会变化 */
  const reveal = (id: number, foods: Food[], candidates: Food[], rollingIndexes: number[]) => {
    setError(null);

    const finish = () => {
      stopTimers();
      setPreview(null);
      const next = { id, foods };
      setDraw(next);
      // 更换其中一项时更新同一条历史，不另记一次
      setHistory((current) =>
        [next, ...current.filter((entry) => entry.id !== id)].slice(0, HISTORY_SIZE)
      );
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const randomPreview = () =>
      foods.map((food, index) =>
        rollingIndexes.includes(index) ? candidates[randomInt(candidates.length)] : food
      );
    setPreview(randomPreview());
    timersRef.current.interval = window.setInterval(
      () => setPreview(randomPreview()),
      ROLL_TICK_MS
    );
    timersRef.current.timeout = window.setTimeout(finish, ROLL_DURATION_MS);
  };

  const handleGenerate = () => {
    if (isRolling) return;
    const size = Number(count);
    if (pool.length === 0) {
      setError(t('noMatch'));
      return;
    }
    if (pool.length < size) {
      setError(t('notEnough', { available: pool.length, count: size }));
      return;
    }
    drawIdRef.current += 1;
    // 不重复：洗牌后取前 size 个
    const picked = shuffle(pool).slice(0, size);
    reveal(
      drawIdRef.current,
      picked,
      pool,
      picked.map((_, index) => index)
    );
  };

  /** 更换结果中的一项；exclude 为 true 时同时加入排除列表 */
  const handleReplace = (index: number, exclude: boolean) => {
    if (isRolling || !draw) return;
    const candidates = pool.filter((food) => !draw.foods.includes(food));
    if (candidates.length === 0) {
      setError(t('noReplacement'));
      return;
    }
    const rejected = draw.foods[index];
    if (exclude && !excluded.includes(rejected.id)) updateExcluded([...excluded, rejected.id]);
    const replacement = candidates[randomInt(candidates.length)];
    reveal(
      draw.id,
      draw.foods.map((food, i) => (i === index ? replacement : food)),
      candidates,
      [index]
    );
  };

  const resetFilters = () => {
    setCuisines([]);
    setDiet('any');
    setError(null);
  };

  const describe = (food: Food) =>
    `${food.emoji} ${nameOf(food)} (${t(`cuisines.${food.cuisine}`)})`;

  const toPlainText = (): string => {
    if (!draw) return '';
    const { foods } = draw;
    if (foods.length === 1) return describe(foods[0]);
    return foods
      .map((food, index) =>
        foods.length === WEEK_LENGTH
          ? `${weekdays[index]}: ${describe(food)}`
          : `${index + 1}. ${describe(food)}`
      )
      .join('\n');
  };

  const toCsv = (): string => {
    if (!draw) return '';
    const withDays = draw.foods.length === WEEK_LENGTH;
    const header = [
      ...(withDays ? [t('csvDay')] : []),
      t('csvFood'),
      t('mealsLabel'),
      t('cuisinesLabel'),
      t('dietLabel'),
    ];
    const rows = draw.foods.map((food, index) => [
      ...(withDays ? [weekdays[index]] : []),
      nameOf(food),
      t(`meals.${food.meal}`),
      t(`cuisines.${food.cuisine}`),
      food.diet ? t(`diets.${food.diet}`) : '',
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  const motionClass = `transition duration-300 motion-reduce:transition-none ${
    isRolling ? 'opacity-70' : 'opacity-100'
  }`;
  const smallButtonClass =
    'rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:border-primary-300 hover:text-primary-700 disabled:opacity-50';

  const renderExcludeButton = (food: Food, index: number, className: string) => (
    <button
      type="button"
      onClick={() => handleReplace(index, true)}
      disabled={isRolling}
      aria-label={`${t('excludeButton')}: ${nameOf(food)}`}
      className={className}
    >
      {t('excludeButton')}
    </button>
  );

  const renderTags = (food: Food) => (
    <span className="flex flex-wrap justify-center gap-2 text-sm font-medium">
      {/* 水果蔬菜没有菜系之分，只显示餐类 */}
      {food.meal !== 'produce' && (
        <span className="rounded-full bg-primary-50 px-3 py-1 text-primary-700">
          {t(`cuisines.${food.cuisine}`)}
        </span>
      )}
      <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-700">
        {t(`meals.${food.meal}`)}
      </span>
      {food.diet && (
        <span className="rounded-full bg-green-50 px-3 py-1 text-green-700">
          {t(`diets.${food.diet}`)}
        </span>
      )}
    </span>
  );

  const renderSubline = (food: Food) => (
    <span className="block text-xs text-neutral-500">
      {food.meal === 'produce' ? t('meals.produce') : t(`cuisines.${food.cuisine}`)}
      {food.diet && ` · ${t(`diets.${food.diet}`)}`}
    </span>
  );

  const renderResult = (foods: Food[]) => {
    if (foods.length === 1) {
      const food = foods[0];
      return (
        <div className="flex min-h-[308px] items-center justify-center">
          <div
            className={`w-full max-w-md rounded-xl bg-white p-6 text-center shadow-sm ${motionClass}`}
          >
            <div className="mb-4 text-8xl leading-none" aria-hidden="true">
              {food.emoji}
            </div>
            {/* 固定两行高度，避免长名称滚动时跳动 */}
            <p className="flex min-h-[4.5rem] items-center justify-center text-2xl font-semibold text-neutral-900 sm:text-3xl">
              <span dir="auto" className="min-w-0 break-words">
                {nameOf(food)}
              </span>
            </p>
            <div className="mt-3">{renderTags(food)}</div>
            <div className="mt-5">
              {renderExcludeButton(
                food,
                0,
                'btn btn-secondary py-2 px-4 text-sm disabled:opacity-70'
              )}
            </div>
          </div>
        </div>
      );
    }

    if (foods.length === WEEK_LENGTH) {
      return (
        <ol className="space-y-2">
          {foods.map((food, index) => (
            <li
              key={weekdays[index]}
              className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-white px-3 py-2 shadow-sm ${motionClass}`}
            >
              <span className="w-full text-xs font-semibold text-primary-700 sm:w-24 sm:text-sm">
                {weekdays[index]}
              </span>
              <span className="text-3xl leading-none" aria-hidden="true">
                {food.emoji}
              </span>
              <span className="min-w-0 flex-1 basis-40">
                <span dir="auto" className="block break-words font-medium text-neutral-900">
                  {nameOf(food)}
                </span>
                {renderSubline(food)}
              </span>
              <span className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleReplace(index, false)}
                  disabled={isRolling}
                  aria-label={`${t('swapButton')}: ${weekdays[index]}, ${nameOf(food)}`}
                  className={smallButtonClass}
                >
                  {t('swapButton')}
                </button>
                {renderExcludeButton(food, index, smallButtonClass)}
              </span>
            </li>
          ))}
        </ol>
      );
    }

    return (
      <ol className="grid gap-3 sm:grid-cols-3">
        {foods.map((food, index) => (
          <li
            key={index}
            className={`flex min-w-0 flex-col items-center rounded-lg bg-white p-4 text-center shadow-sm sm:min-h-[308px] sm:justify-center ${motionClass}`}
          >
            <span className="text-6xl leading-none" aria-hidden="true">
              {food.emoji}
            </span>
            <span className="mt-3 flex max-w-full items-center font-semibold text-neutral-900 sm:min-h-[4.5rem]">
              <span dir="auto" className="min-w-0 break-words">
                {nameOf(food)}
              </span>
            </span>
            <span className="mb-4 mt-1 sm:min-h-[2rem]">{renderSubline(food)}</span>
            {renderExcludeButton(food, index, smallButtonClass)}
          </li>
        ))}
      </ol>
    );
  };

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-4 min-w-0">
          <OptionToggle<CountOption>
            label={t('countLabel')}
            value={count}
            options={[
              { value: '1', label: t('countOne') },
              { value: '3', label: t('countThree') },
              { value: '7', label: t('countWeek') },
            ]}
            onChange={(next) => {
              setCount(next);
              setError(null);
            }}
          />

          <FilterChips
            label={t('mealsLabel')}
            allLabel={t('all')}
            values={MEALS}
            selected={meals}
            getLabel={(meal) => t(`meals.${meal}`)}
            onChange={(next) => {
              setMeals(next);
              setError(null);
            }}
          />

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isRolling}
            className="btn btn-primary w-full text-base disabled:opacity-70"
          >
            {draw ? t('regenerateButton') : t('generateButton')}
          </button>

          {error ? (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          ) : (
            <p
              className={`text-sm ${pool.length === 0 ? 'text-red-700' : 'text-neutral-500'}`}
              aria-live="polite"
            >
              {pool.length === 0
                ? t('noMatch')
                : t('poolCount', { count: pool.length, total: FOODS.length })}
            </p>
          )}

          <details className="rounded-lg border border-neutral-200 px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-neutral-700">
              {t('filtersTitle')}
              {/* 收起时也能看出已启用筛选 */}
              {hasExtraFilters && (
                <span className="ms-2 rounded-full bg-primary-600 px-2 py-0.5 text-xs text-white">
                  {cuisines.length + (diet === 'any' ? 0 : 1)}
                </span>
              )}
            </summary>
            <div className="mt-4 space-y-4">
              <OptionToggle<DietFilter>
                label={t('dietLabel')}
                value={diet}
                options={DIETS.map((value) => ({ value, label: t(`diets.${value}`) }))}
                onChange={(next) => {
                  setDiet(next);
                  setError(null);
                }}
              />
              <p className="text-xs text-neutral-500">{t('dietNote')}</p>
              <FilterChips
                label={t('cuisinesLabel')}
                allLabel={t('all')}
                values={CUISINES}
                selected={cuisines}
                getLabel={(cuisine) => t(`cuisines.${cuisine}`)}
                onChange={(next) => {
                  setCuisines(next);
                  setError(null);
                }}
              />
              {hasExtraFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm text-neutral-500 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('resetFilters')}
                </button>
              )}
            </div>
          </details>

          {excluded.length > 0 && (
            <details className="rounded-lg border border-neutral-200 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-neutral-700">
                {t('excludedTitle', { count: excluded.length })}
              </summary>
              <div className="mt-3 space-y-3">
                <p className="text-xs text-neutral-500">{t('excludedHint')}</p>
                <ul className="flex flex-wrap gap-2">
                  {excluded.map((id) => {
                    const food = FOODS_BY_ID.get(id);
                    if (!food) return null;
                    return (
                      <li key={id} className="max-w-full">
                        <button
                          type="button"
                          onClick={() => updateExcluded(excluded.filter((item) => item !== id))}
                          aria-label={`${t('restoreButton')}: ${nameOf(food)}`}
                          className="max-w-full break-words rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-700 hover:border-primary-300 hover:text-primary-700"
                        >
                          <span aria-hidden="true">{food.emoji}</span> <bdi>{nameOf(food)}</bdi>{' '}
                          <span aria-hidden="true">↺</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => updateExcluded([])}
                  className="text-sm text-neutral-500 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('restoreAll')}
                </button>
              </div>
            </details>
          )}
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex min-h-[38px] flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">
              {isWeek ? t('weekTitle') : t('resultsTitle')}
            </h2>
            {/* 动画期间保留占位，避免工具栏消失导致结果区跳动 */}
            {draw && (
              <div className={isRolling ? 'invisible' : undefined}>
                <ResultToolbar
                  getText={toPlainText}
                  getCsv={toCsv}
                  fileName={draw.foods.length === WEEK_LENGTH ? 'weekly_menu' : 'random_food'}
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
              </div>
            )}
          </div>

          <div
            className="min-h-[340px] rounded-lg bg-neutral-50 p-4"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shown ? (
              renderResult(shown)
            ) : (
              <div className="flex h-[308px] flex-col items-center justify-center gap-4 px-4 text-center text-neutral-500">
                <span className="text-6xl leading-none" aria-hidden="true">
                  🍽️
                </span>
                <p>{t('empty')}</p>
              </div>
            )}
          </div>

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
                {history.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-sm text-neutral-700"
                  >
                    {entry.foods.map((food) => (
                      <span key={food.id} className="min-w-0 break-words">
                        <span aria-hidden="true">{food.emoji}</span> <bdi>{nameOf(food)}</bdi>
                      </span>
                    ))}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-400">{t('historyEmpty', { max: HISTORY_SIZE })}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
