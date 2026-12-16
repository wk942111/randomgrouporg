'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  AISLE_ORDER,
  DIET_TYPES,
  MEAL_TYPES,
  PREP_TIME_LIMITS,
  buildGroceryList,
  createDefaultSingleMeal,
  createDefaultWeeklyPlan,
  generateSingleMeal,
  generateWeeklyPlan,
  rerollWeeklyDay,
  rerollWeeklyMeal,
  swapSingleSlot,
  type AisleKey,
  type DayKey,
  type DietType,
  type GeneratedMeal,
  type IngredientId,
  type MealType,
  type PrepTimeLimit,
  type SlotKey,
  type SlotLocks,
  type WeeklyDayPlan,
} from '@/utils/mealGenerator';

type PlannerMode = 'single' | 'weekly';

const INITIAL_SLOT_LOCKS: SlotLocks = {
  protein: false,
  staple: false,
  veggie: false,
  drink: false,
};

const SLOT_ORDER: readonly SlotKey[] = ['protein', 'staple', 'veggie', 'drink'] as const;

export function RandomMealGenerator() {
  const t = useTranslations('tools.randomMealGenerator.ui');

  const [mode, setMode] = useState<PlannerMode>('single');
  const [mealType, setMealType] = useState<MealType>('dinner');
  const [weeklyMealTypes, setWeeklyMealTypes] = useState<MealType[]>([
    'breakfast',
    'lunch',
    'dinner',
  ]);
  const [diet, setDiet] = useState<DietType>('regular');
  const [maxMinutes, setMaxMinutes] = useState<PrepTimeLimit>(30);

  // 确定性初始状态，严禁在 SSR / 首次渲染调用随机数
  const [singleMeal, setSingleMeal] = useState<GeneratedMeal>(() =>
    createDefaultSingleMeal('dinner', 'regular', 30),
  );
  const [slotLocks, setSlotLocks] = useState<SlotLocks>(INITIAL_SLOT_LOCKS);

  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyDayPlan[]>(() =>
    createDefaultWeeklyPlan(['breakfast', 'lunch', 'dinner'], 'regular', 30),
  );
  const [lockedDays, setLockedDays] = useState<Partial<Record<DayKey, boolean>>>({});
  const [lockedWeeklyMeals, setLockedWeeklyMeals] = useState<Record<string, boolean>>({});

  const [checkedGroceries, setCheckedGroceries] = useState<Partial<Record<IngredientId, boolean>>>(
    {},
  );
  const [copiedState, setCopiedState] = useState<'none' | 'menu' | 'grocery'>('none');

  const activeMeals = useMemo<GeneratedMeal[]>(() => {
    if (mode === 'single') return [singleMeal];
    return weeklyPlan.flatMap((dayPlan) => dayPlan.meals);
  }, [mode, singleMeal, weeklyPlan]);

  const groceryItems = useMemo(() => buildGroceryList(activeMeals), [activeMeals]);

  const groupedGroceries = useMemo(() => {
    const groups: { aisle: AisleKey; items: typeof groceryItems }[] = [];
    for (const aisle of AISLE_ORDER) {
      const items = groceryItems.filter((item) => item.aisle === aisle);
      if (items.length > 0) {
        groups.push({ aisle, items });
      }
    }
    return groups;
  }, [groceryItems]);

  const checkedCount = useMemo(
    () => groceryItems.filter((item) => Boolean(checkedGroceries[item.id])).length,
    [groceryItems, checkedGroceries],
  );

  const getComponentLabel = (slot: SlotKey, meal: GeneratedMeal): string => {
    if (slot === 'protein') return t(`proteins.${meal.protein}`);
    if (slot === 'staple') return t(`staples.${meal.staple}`);
    if (slot === 'veggie') return t(`veggies.${meal.veggie}`);
    return t(`drinks.${meal.drink}`);
  };

  const handleDietChange = (nextDiet: DietType) => {
    setDiet(nextDiet);
    setSlotLocks(INITIAL_SLOT_LOCKS);
    setLockedDays({});
    setLockedWeeklyMeals({});
    setSingleMeal((prev) => generateSingleMeal(mealType, nextDiet, maxMinutes, prev));
    setWeeklyPlan(generateWeeklyPlan(weeklyMealTypes, nextDiet, maxMinutes));
  };

  const handleTimeChange = (nextTime: PrepTimeLimit) => {
    setMaxMinutes(nextTime);
    setSingleMeal((prev) => generateSingleMeal(mealType, diet, nextTime, prev, slotLocks));
    setWeeklyPlan((prev) =>
      generateWeeklyPlan(weeklyMealTypes, diet, nextTime, prev, lockedDays, lockedWeeklyMeals),
    );
  };

  const handleSingleMealTypeChange = (nextType: MealType) => {
    setMealType(nextType);
    setSlotLocks(INITIAL_SLOT_LOCKS);
    setSingleMeal((prev) => generateSingleMeal(nextType, diet, maxMinutes, prev));
  };

  const handleToggleWeeklyMealType = (targetType: MealType) => {
    const exists = weeklyMealTypes.includes(targetType);
    if (exists && weeklyMealTypes.length <= 1) return;
    const nextTypes = exists
      ? weeklyMealTypes.filter((mt) => mt !== targetType)
      : MEAL_TYPES.filter((mt) => weeklyMealTypes.includes(mt) || mt === targetType);
    setWeeklyMealTypes(nextTypes);
    setWeeklyPlan((prev) =>
      generateWeeklyPlan(nextTypes, diet, maxMinutes, prev, lockedDays, lockedWeeklyMeals),
    );
  };

  const handleGenerateSingle = () => {
    setSingleMeal((prev) => generateSingleMeal(mealType, diet, maxMinutes, prev, slotLocks));
  };

  const handleFreshSingle = () => {
    setSlotLocks(INITIAL_SLOT_LOCKS);
    setSingleMeal((prev) => generateSingleMeal(mealType, diet, maxMinutes, prev));
  };

  const handleToggleSlotLock = (slot: SlotKey) => {
    setSlotLocks((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  const handleSwapSlot = (slot: SlotKey) => {
    setSingleMeal((prev) => swapSingleSlot(prev, slot, mealType, diet, maxMinutes));
  };

  const handleGenerateWeekly = () => {
    setWeeklyPlan((prev) =>
      generateWeeklyPlan(weeklyMealTypes, diet, maxMinutes, prev, lockedDays, lockedWeeklyMeals),
    );
  };

  const handleFreshWeekly = () => {
    setLockedDays({});
    setLockedWeeklyMeals({});
    setWeeklyPlan(generateWeeklyPlan(weeklyMealTypes, diet, maxMinutes));
  };

  const handleToggleDayLock = (day: DayKey) => {
    setLockedDays((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  const handleToggleWeeklyMealLock = (day: DayKey, mt: MealType) => {
    const key = `${day}:${mt}`;
    setLockedWeeklyMeals((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRerollDay = (dayIndex: number) => {
    setWeeklyPlan((prev) => rerollWeeklyDay(prev, dayIndex, diet, maxMinutes, lockedWeeklyMeals));
  };

  const handleRerollWeeklyMeal = (dayIndex: number, mt: MealType) => {
    setWeeklyPlan((prev) => rerollWeeklyMeal(prev, dayIndex, mt, diet, maxMinutes));
  };

  const handleToggleGrocery = (id: IngredientId) => {
    setCheckedGroceries((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetGroceries = () => {
    setCheckedGroceries({});
  };

  const formatPlainText = (): string => {
    const lines: string[] = [];
    if (mode === 'single') {
      lines.push(
        `${t('modeSingle')} — ${t(`mealTypes.${singleMeal.mealType}`)} | ${t(`diets.${diet}`)} | ${t('minutesShort', { minutes: singleMeal.prepMinutes })}`,
      );
      lines.push(
        `${t('macrosSummary', {
          kcal: singleMeal.kcal,
          protein: singleMeal.proteinG,
          carbs: singleMeal.carbsG,
          fat: singleMeal.fatG,
        })}`,
      );
      lines.push('');
      for (const slot of SLOT_ORDER) {
        lines.push(`- ${t(`slots.${slot}`)}: ${getComponentLabel(slot, singleMeal)}`);
      }
    } else {
      lines.push(
        `${t('modeWeekly')} — ${t(`diets.${diet}`)} | ${t('maxMinutesOption', { minutes: maxMinutes })}`,
      );
      lines.push('');
      for (const dayPlan of weeklyPlan) {
        lines.push(`[${t(`days.${dayPlan.day}`)}]`);
        for (const meal of dayPlan.meals) {
          lines.push(
            `  - ${t(`mealTypes.${meal.mealType}`)} (${t('minutesShort', { minutes: meal.prepMinutes })}): ${t(`proteins.${meal.protein}`)} + ${t(`staples.${meal.staple}`)} + ${t(`veggies.${meal.veggie}`)} + ${t(`drinks.${meal.drink}`)}`,
          );
        }
      }
    }

    lines.push('');
    lines.push(`${t('groceryTitle')} (${groceryItems.length}):`);
    for (const group of groupedGroceries) {
      lines.push(`* ${t(`aisles.${group.aisle}`)}:`);
      for (const item of group.items) {
        const mark = checkedGroceries[item.id] ? '[x]' : '[ ]';
        const suffix = item.count > 1 ? ` ×${item.count}` : '';
        lines.push(`  ${mark} ${t(`ingredients.${item.id}`)}${suffix}`);
      }
    }
    return lines.join('\n');
  };

  const formatMarkdown = (): string => {
    const lines: string[] = [];
    if (mode === 'single') {
      lines.push(`# ${t('modeSingle')} — ${t(`mealTypes.${singleMeal.mealType}`)}`);
      lines.push('');
      lines.push(
        `- **${t('dietLabel')}**: ${t(`diets.${diet}`)} | **${t('prepTimeLabel')}**: ${t('minutesShort', { minutes: singleMeal.prepMinutes })}`,
      );
      lines.push(
        `- **${t('nutritionLabel')}**: ${t('macrosSummary', {
          kcal: singleMeal.kcal,
          protein: singleMeal.proteinG,
          carbs: singleMeal.carbsG,
          fat: singleMeal.fatG,
        })}`,
      );
      lines.push('');
      for (const slot of SLOT_ORDER) {
        lines.push(`- **${t(`slots.${slot}`)}**: ${getComponentLabel(slot, singleMeal)}`);
      }
    } else {
      lines.push(`# ${t('modeWeekly')} (${t(`diets.${diet}`)})`);
      lines.push('');
      for (const dayPlan of weeklyPlan) {
        lines.push(`## ${t(`days.${dayPlan.day}`)}`);
        for (const meal of dayPlan.meals) {
          lines.push(
            `- **${t(`mealTypes.${meal.mealType}`)}** (${t('minutesShort', { minutes: meal.prepMinutes })}): ${t(`proteins.${meal.protein}`)} · ${t(`staples.${meal.staple}`)} · ${t(`veggies.${meal.veggie}`)} · ${t(`drinks.${meal.drink}`)}`,
          );
        }
        lines.push('');
      }
    }

    lines.push(`## ${t('groceryTitle')}`);
    lines.push('');
    for (const group of groupedGroceries) {
      lines.push(`### ${t(`aisles.${group.aisle}`)}`);
      for (const item of group.items) {
        const mark = checkedGroceries[item.id] ? 'x' : ' ';
        const suffix = item.count > 1 ? ` (×${item.count})` : '';
        lines.push(`- [${mark}] ${t(`ingredients.${item.id}`)}${suffix}`);
      }
      lines.push('');
    }
    return lines.join('\n').trim();
  };

  const formatGroceryOnlyText = (): string => {
    const lines: string[] = [`${t('groceryTitle')} (${groceryItems.length})`];
    for (const group of groupedGroceries) {
      lines.push(`\n${t(`aisles.${group.aisle}`)}:`);
      for (const item of group.items) {
        const mark = checkedGroceries[item.id] ? '[x]' : '[ ]';
        const suffix = item.count > 1 ? ` ×${item.count}` : '';
        lines.push(`${mark} ${t(`ingredients.${item.id}`)}${suffix}`);
      }
    }
    return lines.join('\n');
  };

  const handleCopyMenu = async () => {
    const ok = await copyText(formatPlainText());
    if (ok) {
      setCopiedState('menu');
      window.setTimeout(() => setCopiedState('none'), 2000);
    }
  };

  const handleCopyGrocery = async () => {
    const ok = await copyText(formatGroceryOnlyText());
    if (ok) {
      setCopiedState('grocery');
      window.setTimeout(() => setCopiedState('none'), 2000);
    }
  };

  const handleExportMd = () => {
    const suffix = mode === 'single' ? `meal_${singleMeal.mealType}` : 'weekly_meal_plan';
    downloadText(`${suffix}.md`, formatMarkdown(), 'text/markdown');
  };

  const handleExportTxt = () => {
    const suffix = mode === 'single' ? `meal_${singleMeal.mealType}` : 'weekly_meal_plan';
    downloadText(`${suffix}.txt`, formatPlainText(), 'text/plain');
  };

  const pillBase =
    'rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words text-start';
  const pillActive = 'border-primary-600 bg-primary-600 text-white shadow-sm';
  const pillIdle = 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50';

  const hasAnySingleLock = Object.values(slotLocks).some(Boolean);
  const hasAnyWeeklyLock =
    Object.values(lockedDays).some(Boolean) || Object.values(lockedWeeklyMeals).some(Boolean);

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 模式切换与筛选控制区 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 space-y-5 min-w-0">
        {/* 模式切换 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('modeLabel')}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 w-full sm:w-auto min-w-0" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'single'}
              onClick={() => setMode('single')}
              className={`${pillBase} text-center ${mode === 'single' ? pillActive : pillIdle}`}
            >
              {t('modeSingle')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'weekly'}
              onClick={() => setMode('weekly')}
              className={`${pillBase} text-center ${mode === 'weekly' ? pillActive : pillIdle}`}
            >
              {t('modeWeekly')}
            </button>
          </div>
        </div>

        {/* 餐次筛选 */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label dir="auto" className="text-sm font-semibold text-neutral-800">
              {mode === 'single' ? t('mealTypeLabel') : t('weeklyMealsLabel')}
            </label>
            {mode === 'weekly' && (
              <span dir="auto" className="text-xs text-neutral-500">
                {t('weeklyMealsHint')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {MEAL_TYPES.map((mt) => {
              const active =
                mode === 'single' ? mealType === mt : weeklyMealTypes.includes(mt);
              return (
                <button
                  key={mt}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    mode === 'single'
                      ? handleSingleMealTypeChange(mt)
                      : handleToggleWeeklyMealType(mt)
                  }
                  className={`${pillBase} ${active ? pillActive : pillIdle}`}
                >
                  {t(`mealTypes.${mt}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* 饮食偏好与备餐时长 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
          <div className="lg:col-span-8 space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('dietLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {DIET_TYPES.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={diet === d}
                  onClick={() => handleDietChange(d)}
                  className={`${pillBase} ${diet === d ? pillActive : pillIdle}`}
                >
                  {t(`diets.${d}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-2 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('prepTimeLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {PREP_TIME_LIMITS.map((limit) => (
                <button
                  key={limit}
                  type="button"
                  aria-pressed={maxMinutes === limit}
                  onClick={() => handleTimeChange(limit)}
                  className={`${pillBase} tabular-nums ${maxMinutes === limit ? pillActive : pillIdle}`}
                >
                  {t('maxMinutesOption', { minutes: limit })}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 生成按钮与导出工具栏 */}
        <div className="pt-2 border-t border-neutral-200/80 flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {mode === 'single' ? (
              <>
                <button
                  type="button"
                  onClick={handleGenerateSingle}
                  className="btn btn-primary text-sm py-2.5 px-5"
                >
                  {hasAnySingleLock ? t('rerollUnlockedButton') : t('generateSingleButton')}
                </button>
                {hasAnySingleLock && (
                  <button
                    type="button"
                    onClick={handleFreshSingle}
                    className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    {t('unlockAndRerollButton')}
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleGenerateWeekly}
                  className="btn btn-primary text-sm py-2.5 px-5"
                >
                  {hasAnyWeeklyLock ? t('rerollUnlockedButton') : t('generateWeeklyButton')}
                </button>
                {hasAnyWeeklyLock && (
                  <button
                    type="button"
                    onClick={handleFreshWeekly}
                    className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    {t('unlockAndRerollButton')}
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleCopyMenu}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {copiedState === 'menu' ? t('copied') : t('copyMenu')}
            </button>
            <button
              type="button"
              onClick={handleExportMd}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {t('exportMd')}
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {t('exportTxt')}
            </button>
          </div>
        </div>
      </div>

      {/* 2. 结果展示区 */}
      <div aria-live="polite" className="space-y-6 min-w-0">
        {mode === 'single' ? (
          <div className="rounded-xl border border-primary-100 bg-white p-4 sm:p-5 shadow-sm space-y-4 min-w-0">
            {/* 单餐头部指标 */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                  {t(`mealTypes.${singleMeal.mealType}`)}
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  {t(`diets.${singleMeal.diet}`)}
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 tabular-nums"
                >
                  {t('minutesShort', { minutes: singleMeal.prepMinutes })}
                </span>
              </div>
              <div
                dir="ltr"
                className="text-xs sm:text-sm font-medium text-neutral-600 tabular-nums"
              >
                {t('macrosSummary', {
                  kcal: singleMeal.kcal,
                  protein: singleMeal.proteinG,
                  carbs: singleMeal.carbsG,
                  fat: singleMeal.fatG,
                })}
              </div>
            </div>

            {/* 4 槽位结构化卡片（主食 + 蛋白质 + 蔬菜 + 饮品） */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              {SLOT_ORDER.map((slot) => {
                const locked = slotLocks[slot];
                return (
                  <div
                    key={slot}
                    className={`rounded-xl border p-3.5 sm:p-4 flex flex-col justify-between gap-3 min-w-0 ${
                      locked
                        ? 'border-primary-300 bg-primary-50/40'
                        : 'border-neutral-200 bg-neutral-50/40'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span
                          dir="auto"
                          className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                        >
                          {t(`slots.${slot}`)}
                        </span>
                        {locked && (
                          <span className="rounded bg-primary-100 px-1.5 py-0.5 text-[11px] font-medium text-primary-700">
                            {t('lockedBadge')}
                          </span>
                        )}
                      </div>
                      <p
                        dir="auto"
                        className="text-base font-bold text-neutral-900 break-words"
                      >
                        {getComponentLabel(slot, singleMeal)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={locked}
                        onClick={() => handleToggleSlotLock(slot)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                          locked
                            ? 'border-primary-500 bg-primary-600 text-white'
                            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {locked ? t('unlockButton') : t('lockButton')}
                      </button>
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => handleSwapSlot(slot)}
                        className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        {t('swapButton')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('macroDisclaimer')}
            </p>
          </div>
        ) : (
          /* 一周 7 天膳食计划表 */
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900">
                {t('weeklyPlanTitle')}
              </h3>
              <span dir="auto" className="text-xs text-neutral-500">
                {t('weeklyPlanSummary', {
                  days: weeklyPlan.length,
                  meals: activeMeals.length,
                })}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 min-w-0">
              {weeklyPlan.map((dayPlan, dayIndex) => {
                const isDayLocked = Boolean(lockedDays[dayPlan.day]);
                return (
                  <div
                    key={dayPlan.day}
                    className={`rounded-xl border p-3.5 sm:p-4 space-y-3 min-w-0 ${
                      isDayLocked
                        ? 'border-primary-300 bg-primary-50/30'
                        : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100 min-w-0">
                      <span dir="auto" className="text-sm sm:text-base font-bold text-neutral-900">
                        {t(`days.${dayPlan.day}`)}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          aria-pressed={isDayLocked}
                          onClick={() => handleToggleDayLock(dayPlan.day)}
                          className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                            isDayLocked
                              ? 'border-primary-500 bg-primary-600 text-white'
                              : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          {isDayLocked ? t('unlockDayButton') : t('lockDayButton')}
                        </button>
                        <button
                          type="button"
                          disabled={isDayLocked}
                          onClick={() => handleRerollDay(dayIndex)}
                          className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          {t('rerollDayButton')}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 min-w-0">
                      {dayPlan.meals.map((meal) => {
                        const mealLockKey = `${dayPlan.day}:${meal.mealType}`;
                        const isMealLocked = isDayLocked || Boolean(lockedWeeklyMeals[mealLockKey]);
                        return (
                          <div
                            key={meal.mealType}
                            className={`rounded-lg border p-2.5 space-y-1.5 min-w-0 ${
                              isMealLocked
                                ? 'border-primary-200 bg-primary-50/40'
                                : 'border-neutral-100 bg-neutral-50/70'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <span className="text-xs font-semibold text-primary-700">
                                  {t(`mealTypes.${meal.mealType}`)}
                                </span>
                                <span
                                  dir="ltr"
                                  className="text-[11px] text-neutral-500 tabular-nums"
                                >
                                  · {t('minutesShort', { minutes: meal.prepMinutes })}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isDayLocked}
                                  aria-pressed={Boolean(lockedWeeklyMeals[mealLockKey])}
                                  onClick={() =>
                                    handleToggleWeeklyMealLock(dayPlan.day, meal.mealType)
                                  }
                                  className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${
                                    lockedWeeklyMeals[mealLockKey]
                                      ? 'border-primary-500 bg-primary-600 text-white'
                                      : 'border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50'
                                  } disabled:opacity-45 disabled:cursor-not-allowed`}
                                >
                                  {lockedWeeklyMeals[mealLockKey]
                                    ? t('unlockButton')
                                    : t('lockButton')}
                                </button>
                                <button
                                  type="button"
                                  disabled={isMealLocked}
                                  onClick={() => handleRerollWeeklyMeal(dayIndex, meal.mealType)}
                                  className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-45 disabled:cursor-not-allowed"
                                >
                                  {t('swapButton')}
                                </button>
                              </div>
                            </div>
                            <p dir="auto" className="text-xs sm:text-sm text-neutral-800 break-words leading-snug">
                              <span className="font-semibold">{t(`proteins.${meal.protein}`)}</span>
                              {' · '}
                              {t(`staples.${meal.staple}`)}
                              {' · '}
                              {t(`veggies.${meal.veggie}`)}
                              {' · '}
                              <span className="text-neutral-600">{t(`drinks.${meal.drink}`)}</span>
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. 配套简易采购食材清单 */}
        <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100 min-w-0">
            <div className="min-w-0">
              <h3 dir="auto" className="text-base font-bold text-neutral-900">
                {t('groceryTitle')}
              </h3>
              <p dir="auto" className="text-xs text-neutral-500 mt-0.5">
                {t('grocerySubtitle', {
                  checked: checkedCount,
                  total: groceryItems.length,
                })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyGrocery}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {copiedState === 'grocery' ? t('copied') : t('copyGrocery')}
              </button>
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetGroceries}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                >
                  {t('resetChecked')}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">
            {groupedGroceries.map((group) => (
              <div
                key={group.aisle}
                className="rounded-lg border border-neutral-100 bg-neutral-50/60 p-3 space-y-2 min-w-0"
              >
                <h4
                  dir="auto"
                  className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                >
                  {t(`aisles.${group.aisle}`)}
                </h4>
                <ul className="space-y-1.5">
                  {group.items.map((item) => {
                    const checked = Boolean(checkedGroceries[item.id]);
                    return (
                      <li key={item.id} className="min-w-0">
                        <label className="flex items-start gap-2 cursor-pointer text-xs sm:text-sm min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleGrocery(item.id)}
                            className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                          />
                          <span
                            dir="auto"
                            className={`break-words flex-1 ${
                              checked ? 'line-through text-neutral-400' : 'text-neutral-800'
                            }`}
                          >
                            {t(`ingredients.${item.id}`)}
                          </span>
                          {item.count > 1 && (
                            <span
                              dir="ltr"
                              className="text-[11px] font-medium text-neutral-500 tabular-nums shrink-0"
                            >
                              ×{item.count}
                            </span>
                          )}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
