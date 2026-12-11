'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { randomInt } from '@/utils/random';
import { csvCell } from '@/utils/download';
import {
  DEFAULT_EXERCISES,
  MAX_EXERCISES,
  MIN_EXERCISES,
  WORKOUT_EQUIPMENTS,
  WORKOUT_FOCUSES,
  WORKOUT_INTENSITIES,
  countTotalSets,
  estimateWorkoutMinutes,
  generateWorkoutPlan,
  getEligiblePool,
  prescribeExercise,
  type MuscleArea,
  type WorkoutEquipment,
  type WorkoutFocus,
  type WorkoutIntensity,
  type WorkoutItem,
} from './workoutData';

const AREA_BADGE_STYLES: Record<MuscleArea, string> = {
  upper: 'bg-sky-50 text-sky-700 border-sky-200',
  lower: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  core: 'bg-amber-50 text-amber-700 border-amber-200',
  cardio: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function WorkoutGenerator() {
  const t = useTranslations('tools.workoutGenerator.ui');

  const [focus, setFocus] = useState<WorkoutFocus>('fullBody');
  const [equipment, setEquipment] = useState<WorkoutEquipment>('bodyweight');
  const [intensity, setIntensity] = useState<WorkoutIntensity>('intermediate');
  const [count, setCount] = useState<number>(DEFAULT_EXERCISES);
  const [plan, setPlan] = useState<WorkoutItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // 客户端首次挂载时生成初始计划，避免 SSR 与客户端随机数不一致
  useEffect(() => {
    setPlan(
      generateWorkoutPlan({
        focus: 'fullBody',
        equipment: 'bodyweight',
        intensity: 'intermediate',
        count: DEFAULT_EXERCISES,
      })
    );
  }, []);

  const lockedCount = useMemo(() => plan.filter((item) => item.locked).length, [plan]);
  const completedCount = useMemo(() => plan.filter((item) => item.completed).length, [plan]);
  const totalMinutes = useMemo(() => estimateWorkoutMinutes(plan), [plan]);
  const totalSets = useMemo(() => countTotalSets(plan), [plan]);
  const progressPct = plan.length > 0 ? Math.round((completedCount / plan.length) * 100) : 0;

  const focusOptions = useMemo(
    () => WORKOUT_FOCUSES.map((value) => ({ value, label: t(`focuses.${value}`) })),
    [t]
  );
  const equipmentOptions = useMemo(
    () => WORKOUT_EQUIPMENTS.map((value) => ({ value, label: t(`equipments.${value}`) })),
    [t]
  );
  const intensityOptions = useMemo(
    () => WORKOUT_INTENSITIES.map((value) => ({ value, label: t(`intensities.${value}`) })),
    [t]
  );

  const exerciseName = (id: string) => t(`exercises.${id}`);

  const formatVolume = (item: WorkoutItem) =>
    item.unit === 'seconds'
      ? t('setsSecondsFormat', { sets: item.sets, seconds: item.amount })
      : t('setsRepsFormat', { sets: item.sets, reps: item.amount });

  const handleIntensityChange = (next: WorkoutIntensity) => {
    setIntensity(next);
    setNotice(null);
    setPlan((current) =>
      current.map((item) =>
        prescribeExercise(item.exercise, next, item.locked, item.completed)
      )
    );
  };

  const handleGenerate = (keepLocked = true) => {
    setNotice(null);
    setPlan((current) =>
      generateWorkoutPlan({
        focus,
        equipment,
        intensity,
        count,
        existing: keepLocked ? current : [],
      })
    );
  };

  const handleToggleLock = (index: number) => {
    setNotice(null);
    setPlan((current) =>
      current.map((item, idx) => (idx === index ? { ...item, locked: !item.locked } : item))
    );
  };

  const handleToggleComplete = (index: number) => {
    setPlan((current) =>
      current.map((item, idx) => (idx === index ? { ...item, completed: !item.completed } : item))
    );
  };

  const handleSwapSingle = (index: number) => {
    setNotice(null);
    const currentIds = new Set(plan.map((item) => item.exercise.id));
    const candidates = getEligiblePool(focus, equipment).filter((ex) => !currentIds.has(ex.id));
    if (candidates.length === 0) {
      setNotice(t('noSwapAvailable'));
      return;
    }
    const replacement = candidates[randomInt(candidates.length)];
    setPlan((current) =>
      current.map((item, idx) =>
        idx === index ? prescribeExercise(replacement, intensity, false, false) : item
      )
    );
  };

  const handleResetProgress = () => {
    setPlan((current) => current.map((item) => ({ ...item, completed: false })));
  };

  const handleUnlockAll = () => {
    setPlan((current) => current.map((item) => ({ ...item, locked: false })));
  };

  const getPlainText = (): string => {
    if (plan.length === 0) return '';
    const header = [
      `${t('summaryTitle')}: ${t(`focuses.${focus}`)} · ${t(`equipments.${equipment}`)} · ${t(`intensities.${intensity}`)}`,
      `${t('estimatedTimeLabel')}: ${t('minutesShort', { minutes: totalMinutes })} | ${t('totalSetsLabel')}: ${totalSets}`,
      '',
    ];
    const lines = plan.map((item, idx) => {
      const mark = item.completed ? '[x]' : '[ ]';
      const rest = t('restFormat', { seconds: item.restSeconds });
      return `${mark} ${idx + 1}. ${exerciseName(item.exercise.id)} — ${formatVolume(item)} (${rest})`;
    });
    return [...header, ...lines].join('\n');
  };

  const getCsv = (): string => {
    if (plan.length === 0) return '';
    const header = [
      '#',
      t('csvExercise'),
      t('csvArea'),
      t('csvEquipment'),
      t('csvSets'),
      t('csvTarget'),
      t('csvRest'),
      t('csvStatus'),
    ];
    const rows = plan.map((item, idx) => [
      String(idx + 1),
      exerciseName(item.exercise.id),
      t(`areas.${item.exercise.primaryArea}`),
      t(`equipments.${item.exercise.equipment}`),
      String(item.sets),
      item.unit === 'seconds'
        ? t('secondsUnit', { seconds: item.amount })
        : t('repsUnit', { reps: item.amount }),
      t('secondsUnit', { seconds: item.restSeconds }),
      item.completed ? t('statusDone') : t('statusPending'),
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  };

  return (
    <div className="max-w-4xl mx-auto min-w-0 space-y-6">
      {/* 筛选控制面板 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="grid grid-cols-1 gap-5">
          <OptionToggle
            label={t('focusLabel')}
            value={focus}
            options={focusOptions}
            onChange={(next) => {
              setFocus(next);
              setNotice(null);
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 min-w-0">
            <OptionToggle
              label={t('equipmentLabel')}
              value={equipment}
              options={equipmentOptions}
              onChange={(next) => {
                setEquipment(next);
                setNotice(null);
              }}
            />

            <OptionToggle
              label={t('intensityLabel')}
              value={intensity}
              options={intensityOptions}
              onChange={handleIntensityChange}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-1 min-w-0">
            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={(next) => {
                setCount(next);
                setNotice(null);
              }}
              min={MIN_EXERCISES}
              max={MAX_EXERCISES}
              hint={t('countHint', { min: MIN_EXERCISES, max: MAX_EXERCISES })}
            />

            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => handleGenerate(true)}
                className="btn btn-primary px-5 py-2.5 text-sm sm:text-base"
              >
                {lockedCount > 0 ? t('rerollUnlockedButton') : t('generateButton')}
              </button>
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={() => handleGenerate(false)}
                  className="btn btn-secondary px-4 py-2.5 text-sm"
                >
                  {t('newFullPlanButton')}
                </button>
              )}
            </div>
          </div>
        </div>

        {notice && (
          <p
            role="status"
            dir="auto"
            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 break-words"
          >
            {notice}
          </p>
        )}
      </div>

      {/* 生成的训练计划与打卡进度区 */}
      {plan.length > 0 && (
        <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
          {/* 顶部概览 + 导出工具栏 */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-100 pb-4 min-w-0">
            <div className="min-w-0 space-y-1">
              <h2
                dir="auto"
                className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
              >
                {t('summaryTitle')}
              </h2>
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {t(`focuses.${focus}`)} · {t(`equipments.${equipment}`)} ·{' '}
                {t(`intensities.${intensity}`)}
              </p>
            </div>

            <ResultToolbar
              getText={getPlainText}
              getCsv={getCsv}
              fileName="random_workout_plan"
              labels={{
                copy: t('copy'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          </div>

          {/* 量化指标栏 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <p className="text-xs font-medium text-neutral-500 break-words">
                {t('estimatedTimeLabel')}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-neutral-900 tabular-nums">
                <bdi dir="ltr">{t('minutesShort', { minutes: totalMinutes })}</bdi>
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <p className="text-xs font-medium text-neutral-500 break-words">
                {t('exercisesCountLabel')}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-neutral-900 tabular-nums">
                <bdi dir="ltr">{plan.length}</bdi>
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <p className="text-xs font-medium text-neutral-500 break-words">
                {t('totalSetsLabel')}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-neutral-900 tabular-nums">
                <bdi dir="ltr">{totalSets}</bdi>
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 min-w-0">
              <p className="text-xs font-medium text-neutral-500 break-words">
                {t('progressLabel')}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-primary-700 tabular-nums">
                <bdi dir="ltr">
                  {completedCount}/{plan.length}
                </bdi>
              </p>
            </div>
          </div>

          {/* 打卡进度条 */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span dir="auto" className="font-medium text-neutral-700 break-words">
                {completedCount === plan.length
                  ? t('workoutCompleteBanner')
                  : t('progressSummary', { done: completedCount, total: plan.length, pct: progressPct })}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {lockedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleUnlockAll}
                    className="text-xs font-medium text-neutral-600 underline underline-offset-2 hover:text-primary-700"
                  >
                    {t('unlockAllButton')}
                  </button>
                )}
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="text-xs font-medium text-neutral-600 underline underline-offset-2 hover:text-primary-700"
                  >
                    {t('resetProgressButton')}
                  </button>
                )}
              </div>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t('progressLabel')}
              className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  completedCount === plan.length ? 'bg-emerald-500' : 'bg-primary-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* 动作清单 */}
          <ol className="space-y-3 min-w-0">
            {plan.map((item, idx) => {
              const name = exerciseName(item.exercise.id);
              const areaClass = AREA_BADGE_STYLES[item.exercise.primaryArea];
              return (
                <li
                  key={`${item.exercise.id}-${idx}`}
                  className={`rounded-xl border p-3.5 sm:p-4 transition-colors min-w-0 ${
                    item.completed
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : item.locked
                        ? 'border-primary-200 bg-primary-50/30'
                        : 'border-neutral-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
                    {/* 左侧：勾选 + 动作名 + 标签 + 组数/休息 */}
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.completed}
                        aria-label={`${t('checkAction')}: ${name}`}
                        onClick={() => handleToggleComplete(idx)}
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition-colors ${
                          item.completed
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-neutral-300 bg-white text-transparent hover:border-primary-400'
                        }`}
                      >
                        ✓
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-neutral-100 px-1.5 text-xs font-semibold text-neutral-600 tabular-nums">
                            {idx + 1}
                          </span>
                          <span
                            dir="auto"
                            className={`text-base font-semibold break-words ${
                              item.completed
                                ? 'text-neutral-500 line-through'
                                : 'text-neutral-900'
                            }`}
                          >
                            {name}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-medium ${areaClass}`}
                          >
                            {t(`areas.${item.exercise.primaryArea}`)}
                          </span>
                          <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-medium text-neutral-600">
                            {t(`equipments.${item.exercise.equipment}`)}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 font-semibold text-primary-800 tabular-nums">
                            <bdi dir="ltr">{formatVolume(item)}</bdi>
                          </span>
                          <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700 tabular-nums">
                            <bdi dir="ltr">{t('restFormat', { seconds: item.restSeconds })}</bdi>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 右侧：锁定 + 单独换动作 */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 ps-9 sm:ps-0">
                      <button
                        type="button"
                        aria-pressed={item.locked}
                        aria-label={`${item.locked ? t('unlockButton') : t('lockButton')}: ${name}`}
                        onClick={() => handleToggleLock(idx)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          item.locked
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                        }`}
                      >
                        {item.locked ? t('lockedLabel') : t('lockButton')}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSwapSingle(idx)}
                        aria-label={`${t('swapButton')}: ${name}`}
                        className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700"
                      >
                        {t('swapButton')}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
