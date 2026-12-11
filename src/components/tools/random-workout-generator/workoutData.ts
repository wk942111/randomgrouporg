import { shuffle } from '@/utils/random';

export type MuscleArea = 'upper' | 'lower' | 'core' | 'cardio';
export type WorkoutFocus = 'fullBody' | MuscleArea;
export type WorkoutEquipment = 'bodyweight' | 'dumbbells' | 'gym';
export type WorkoutIntensity = 'beginner' | 'intermediate' | 'advanced';
export type LoadType = 'heavy' | 'moderate' | 'bodyweight' | 'bodyweightHard' | 'timed';

export const WORKOUT_FOCUSES: readonly WorkoutFocus[] = [
  'fullBody',
  'upper',
  'lower',
  'core',
  'cardio',
];

export const WORKOUT_EQUIPMENTS: readonly WorkoutEquipment[] = ['bodyweight', 'dumbbells', 'gym'];

export const WORKOUT_INTENSITIES: readonly WorkoutIntensity[] = [
  'beginner',
  'intermediate',
  'advanced',
];

export const MUSCLE_AREAS: readonly MuscleArea[] = ['upper', 'lower', 'core', 'cardio'];

export const MIN_EXERCISES = 3;
export const MAX_EXERCISES = 10;
export const DEFAULT_EXERCISES = 6;

export interface ExerciseDef {
  id: string;
  primaryArea: MuscleArea;
  secondaryAreas?: readonly MuscleArea[];
  equipment: WorkoutEquipment;
  loadType: LoadType;
}

export interface WorkoutItem {
  exercise: ExerciseDef;
  sets: number;
  amount: number;
  unit: 'reps' | 'seconds';
  restSeconds: number;
  locked: boolean;
  completed: boolean;
}

export const EXERCISES: readonly ExerciseDef[] = [
  // Bodyweight — Upper (7)
  { id: 'pushUps', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'diamondPushUps', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'bodyweightHard' },
  { id: 'pikePushUps', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'bodyweightHard' },
  { id: 'inclinePushUps', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'tricepDips', primaryArea: 'upper', equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'supermanHold', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'inchwormWalkouts', primaryArea: 'upper', secondaryAreas: ['core', 'cardio'], equipment: 'bodyweight', loadType: 'bodyweightHard' },

  // Bodyweight — Lower (7)
  { id: 'bodyweightSquats', primaryArea: 'lower', secondaryAreas: ['cardio'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'reverseLunges', primaryArea: 'lower', secondaryAreas: ['cardio'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'gluteBridges', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'bulgarianSplitSquats', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'bodyweightHard' },
  { id: 'calfRaises', primaryArea: 'lower', equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'wallSit', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'sumoSquats', primaryArea: 'lower', secondaryAreas: ['cardio'], equipment: 'bodyweight', loadType: 'bodyweight' },

  // Bodyweight — Core (5)
  { id: 'forearmPlank', primaryArea: 'core', secondaryAreas: ['upper'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'bicycleCrunches', primaryArea: 'core', secondaryAreas: ['cardio'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'deadBug', primaryArea: 'core', secondaryAreas: ['lower'], equipment: 'bodyweight', loadType: 'bodyweight' },
  { id: 'sidePlank', primaryArea: 'core', secondaryAreas: ['upper'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'legRaises', primaryArea: 'core', secondaryAreas: ['lower'], equipment: 'bodyweight', loadType: 'bodyweightHard' },

  // Bodyweight — Cardio (5)
  { id: 'jumpingJacks', primaryArea: 'cardio', secondaryAreas: ['upper', 'lower'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'burpees', primaryArea: 'cardio', secondaryAreas: ['upper', 'lower', 'core'], equipment: 'bodyweight', loadType: 'bodyweightHard' },
  { id: 'highKnees', primaryArea: 'cardio', secondaryAreas: ['lower', 'core'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'mountainClimbers', primaryArea: 'cardio', secondaryAreas: ['core', 'upper'], equipment: 'bodyweight', loadType: 'timed' },
  { id: 'skaterHops', primaryArea: 'cardio', secondaryAreas: ['lower'], equipment: 'bodyweight', loadType: 'timed' },

  // Dumbbells — Upper (4)
  { id: 'dumbbellBenchPress', primaryArea: 'upper', equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellRows', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellShoulderPress', primaryArea: 'upper', secondaryAreas: ['core'], equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellBicepCurls', primaryArea: 'upper', equipment: 'dumbbells', loadType: 'moderate' },

  // Dumbbells — Lower (4)
  { id: 'gobletSquats', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellRomanianDeadlift', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellLunges', primaryArea: 'lower', equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellStepUps', primaryArea: 'lower', secondaryAreas: ['cardio'], equipment: 'dumbbells', loadType: 'moderate' },

  // Dumbbells — Core (2)
  { id: 'dumbbellRussianTwist', primaryArea: 'core', secondaryAreas: ['cardio'], equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellWoodchopper', primaryArea: 'core', secondaryAreas: ['upper', 'cardio'], equipment: 'dumbbells', loadType: 'moderate' },

  // Dumbbells — Cardio (2)
  { id: 'dumbbellThrusters', primaryArea: 'cardio', secondaryAreas: ['lower', 'upper'], equipment: 'dumbbells', loadType: 'moderate' },
  { id: 'dumbbellSwings', primaryArea: 'cardio', secondaryAreas: ['lower', 'core'], equipment: 'dumbbells', loadType: 'moderate' },

  // Gym — Upper (4)
  { id: 'latPulldown', primaryArea: 'upper', equipment: 'gym', loadType: 'moderate' },
  { id: 'seatedCableRow', primaryArea: 'upper', equipment: 'gym', loadType: 'moderate' },
  { id: 'barbellBenchPress', primaryArea: 'upper', equipment: 'gym', loadType: 'heavy' },
  { id: 'cableFacePull', primaryArea: 'upper', equipment: 'gym', loadType: 'moderate' },

  // Gym — Lower (4)
  { id: 'barbellBackSquat', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'gym', loadType: 'heavy' },
  { id: 'legPress', primaryArea: 'lower', equipment: 'gym', loadType: 'heavy' },
  { id: 'legCurl', primaryArea: 'lower', equipment: 'gym', loadType: 'moderate' },
  { id: 'barbellDeadlift', primaryArea: 'lower', secondaryAreas: ['core'], equipment: 'gym', loadType: 'heavy' },

  // Gym — Core (2)
  { id: 'hangingKneeRaises', primaryArea: 'core', secondaryAreas: ['upper'], equipment: 'gym', loadType: 'bodyweightHard' },
  { id: 'cableCrunch', primaryArea: 'core', equipment: 'gym', loadType: 'moderate' },

  // Gym — Cardio (2)
  { id: 'rowingMachine', primaryArea: 'cardio', secondaryAreas: ['upper', 'lower'], equipment: 'gym', loadType: 'timed' },
  { id: 'assaultBike', primaryArea: 'cardio', secondaryAreas: ['lower', 'upper'], equipment: 'gym', loadType: 'timed' },
];

interface Prescription {
  sets: number;
  amount: number;
  unit: 'reps' | 'seconds';
  restSeconds: number;
}

const PRESCRIPTIONS: Record<LoadType, Record<WorkoutIntensity, Prescription>> = {
  heavy: {
    beginner: { sets: 3, amount: 8, unit: 'reps', restSeconds: 90 },
    intermediate: { sets: 4, amount: 8, unit: 'reps', restSeconds: 90 },
    advanced: { sets: 4, amount: 6, unit: 'reps', restSeconds: 120 },
  },
  moderate: {
    beginner: { sets: 2, amount: 10, unit: 'reps', restSeconds: 75 },
    intermediate: { sets: 3, amount: 12, unit: 'reps', restSeconds: 60 },
    advanced: { sets: 4, amount: 12, unit: 'reps', restSeconds: 60 },
  },
  bodyweight: {
    beginner: { sets: 2, amount: 12, unit: 'reps', restSeconds: 60 },
    intermediate: { sets: 3, amount: 15, unit: 'reps', restSeconds: 45 },
    advanced: { sets: 4, amount: 18, unit: 'reps', restSeconds: 30 },
  },
  bodyweightHard: {
    beginner: { sets: 2, amount: 8, unit: 'reps', restSeconds: 75 },
    intermediate: { sets: 3, amount: 10, unit: 'reps', restSeconds: 60 },
    advanced: { sets: 4, amount: 12, unit: 'reps', restSeconds: 45 },
  },
  timed: {
    beginner: { sets: 2, amount: 30, unit: 'seconds', restSeconds: 60 },
    intermediate: { sets: 3, amount: 45, unit: 'seconds', restSeconds: 45 },
    advanced: { sets: 4, amount: 60, unit: 'seconds', restSeconds: 30 },
  },
};

export function prescribeExercise(
  exercise: ExerciseDef,
  intensity: WorkoutIntensity,
  locked = false,
  completed = false
): WorkoutItem {
  const spec = PRESCRIPTIONS[exercise.loadType][intensity];
  return {
    exercise,
    sets: spec.sets,
    amount: spec.amount,
    unit: spec.unit,
    restSeconds: spec.restSeconds,
    locked,
    completed,
  };
}

function getAllowedEquipments(equipment: WorkoutEquipment): WorkoutEquipment[] {
  if (equipment === 'bodyweight') return ['bodyweight'];
  if (equipment === 'dumbbells') return ['dumbbells', 'bodyweight'];
  return ['gym', 'dumbbells', 'bodyweight'];
}

function equipmentRank(exEquipment: WorkoutEquipment, selected: WorkoutEquipment): number {
  if (exEquipment === selected) return 0;
  if (selected === 'gym' && exEquipment === 'dumbbells') return 1;
  return 2;
}

/** 按器械优先级和目标部位构造候选动作列表（先主匹配，再副匹配） */
export function getEligiblePool(focus: WorkoutFocus, equipment: WorkoutEquipment): ExerciseDef[] {
  const allowed = new Set(getAllowedEquipments(equipment));
  const byEquip = EXERCISES.filter((ex) => allowed.has(ex.equipment));

  if (focus === 'fullBody') return byEquip;

  const primary = byEquip.filter((ex) => ex.primaryArea === focus);
  const secondary = byEquip.filter(
    (ex) => ex.primaryArea !== focus && ex.secondaryAreas?.includes(focus)
  );
  return [...primary, ...secondary];
}

/** 从有序优先级分桶中无重复抽取指定数量的动作 */
function pickPrioritized(
  candidates: ExerciseDef[],
  count: number,
  focus: WorkoutFocus,
  equipment: WorkoutEquipment
): ExerciseDef[] {
  if (count <= 0 || candidates.length === 0) return [];

  if (focus === 'fullBody') {
    const areaOrder = shuffle(MUSCLE_AREAS);
    const buckets = new Map<MuscleArea, ExerciseDef[]>();
    for (const area of MUSCLE_AREAS) {
      const areaItems = candidates.filter((ex) => ex.primaryArea === area);
      // 优先当前所选器械，再补足兼容器械
      const tier0 = shuffle(areaItems.filter((ex) => equipmentRank(ex.equipment, equipment) === 0));
      const tier1 = shuffle(areaItems.filter((ex) => equipmentRank(ex.equipment, equipment) === 1));
      const tier2 = shuffle(areaItems.filter((ex) => equipmentRank(ex.equipment, equipment) === 2));
      buckets.set(area, [...tier0, ...tier1, ...tier2]);
    }

    const picked: ExerciseDef[] = [];
    let progress = true;
    while (picked.length < count && progress) {
      progress = false;
      for (const area of areaOrder) {
        if (picked.length >= count) break;
        const list = buckets.get(area);
        if (list && list.length > 0) {
          picked.push(list.shift()!);
          progress = true;
        }
      }
    }
    return picked;
  }

  // 单一部位：优先 primaryArea + 当前器械 -> primaryArea + 兼容器械 -> secondaryArea + 当前器械 -> secondaryArea + 兼容器械
  const primaryMatch = candidates.filter((ex) => ex.primaryArea === focus);
  const secondaryMatch = candidates.filter((ex) => ex.primaryArea !== focus);

  const ordered: ExerciseDef[] = [];
  for (const group of [primaryMatch, secondaryMatch]) {
    for (const rank of [0, 1, 2]) {
      ordered.push(...shuffle(group.filter((ex) => equipmentRank(ex.equipment, equipment) === rank)));
    }
  }
  return ordered.slice(0, count);
}

/** 生成一份完整训练计划；若传入现有计划，保留已锁定的动作位置 */
export function generateWorkoutPlan(options: {
  focus: WorkoutFocus;
  equipment: WorkoutEquipment;
  intensity: WorkoutIntensity;
  count: number;
  existing?: WorkoutItem[];
}): WorkoutItem[] {
  const { focus, equipment, intensity, count, existing = [] } = options;
  const clampedCount = Math.min(MAX_EXERCISES, Math.max(MIN_EXERCISES, count));

  // 保留索引范围内已锁定的动作
  const lockedSlots = new Map<number, WorkoutItem>();
  const lockedIds = new Set<string>();
  existing.forEach((item, idx) => {
    if (item.locked && idx < clampedCount) {
      lockedSlots.set(idx, prescribeExercise(item.exercise, intensity, true, item.completed));
      lockedIds.add(item.exercise.id);
    }
  });

  const needed = clampedCount - lockedSlots.size;
  const pool = getEligiblePool(focus, equipment).filter((ex) => !lockedIds.has(ex.id));
  const picked = pickPrioritized(pool, needed, focus, equipment);

  const plan: WorkoutItem[] = [];
  let pickCursor = 0;
  for (let i = 0; i < clampedCount; i++) {
    const locked = lockedSlots.get(i);
    if (locked) {
      plan.push(locked);
    } else if (pickCursor < picked.length) {
      plan.push(prescribeExercise(picked[pickCursor], intensity, false, false));
      pickCursor += 1;
    }
  }
  return plan;
}

/** 估算训练总耗时（分钟），包含每组做功、组间休息和动作切换 */
export function estimateWorkoutMinutes(items: readonly WorkoutItem[]): number {
  if (items.length === 0) return 0;
  let totalSeconds = 0;
  for (const item of items) {
    const workPerSet = item.unit === 'seconds' ? item.amount : Math.round(item.amount * 3.5);
    totalSeconds += item.sets * workPerSet + Math.max(0, item.sets - 1) * item.restSeconds;
  }
  // 动作间切换与调整约 45 秒
  totalSeconds += Math.max(0, items.length - 1) * 45;
  return Math.max(5, Math.round(totalSeconds / 60));
}

/** 估算总训练组数 */
export function countTotalSets(items: readonly WorkoutItem[]): number {
  return items.reduce((sum, item) => sum + item.sets, 0);
}
