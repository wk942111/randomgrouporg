import { csvCell } from '@/utils/download';
import { parseLines, shuffle } from '@/utils/random';

/** 家务与值日分工工具：列表解析、公平分配、防重复轮换与导出格式化（纯逻辑） */

export const PRESET_IDS = ['family', 'roommates', 'classroom', 'office'] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export const FREQUENCY_IDS = ['daily', 'weekly', 'biweekly', 'monthly'] as const;
export type FrequencyId = (typeof FREQUENCY_IDS)[number];

export const MIN_CHORES = 2;
export const MAX_CHORES = 60;
export const MAX_PEOPLE = 60;

export interface ParsedLineList {
  /** 去重且截断到上限后的有效条目 */
  items: string[];
  /** 原始非空行数 */
  totalLines: number;
  /** 去重后的总条目数（截断前） */
  uniqueCount: number;
  /** 被合并的重复行数 */
  duplicateCount: number;
  /** 去重后的条目数是否超过上限 */
  exceededLimit: boolean;
}

/** 按行拆分并去重（保留首次出现顺序） */
export function parseDistinctLines(text: string, limit: number): ParsedLineList {
  const lines = parseLines(text);
  const seen = new Set<string>();
  const unique: string[] = [];

  for (const line of lines) {
    if (!seen.has(line)) {
      seen.add(line);
      unique.push(line);
    }
  }

  return {
    items: unique.slice(0, limit),
    totalLines: lines.length,
    uniqueCount: unique.length,
    duplicateCount: lines.length - unique.length,
    exceededLimit: unique.length > limit,
  };
}

export interface PersonChoreAssignment {
  person: string;
  chores: string[];
  /** 与上一轮重复的任务名称列表（仅在存在上一轮记录时有意义） */
  repeatedChores: string[];
}

export interface ChoreAssignmentResult {
  assignments: PersonChoreAssignment[];
  /** 便于直接保存为下一轮 previousMap 的映射表 */
  assignmentMap: Record<string, string[]>;
  totalRepeats: number;
  avoidedAllRepeats: boolean;
  minPerPerson: number;
  maxPerPerson: number;
}

export interface AssignChoresOptions {
  previousMap?: Record<string, string[]>;
  avoidRepeat?: boolean;
}

/**
 * 将 chores 公平随机分配给 people：
 * 1. 每人分到的任务数仅相差至多 1（floor(M/N) 或 ceil(M/N)）；
 * 2. 若开启 avoidRepeat 且存在上一轮记录：
 *    - 有余数时优先把多出的 1 个名额给上一轮任务数更少的人（同数随机打破平局）；
 *    - 用随机化匈牙利/Kuhn 二分图最大匹配最大化非重复边，数学上有零重复解时必得零重复解。
 */
export function assignChores(
  people: readonly string[],
  chores: readonly string[],
  options: AssignChoresOptions = {}
): ChoreAssignmentResult {
  const n = people.length;
  const m = chores.length;

  if (n === 0 || m === 0) {
    return {
      assignments: people.map((person) => ({ person, chores: [], repeatedChores: [] })),
      assignmentMap: Object.fromEntries(people.map((person) => [person, []])),
      totalRepeats: 0,
      avoidedAllRepeats: true,
      minPerPerson: 0,
      maxPerPerson: 0,
    };
  }

  const { previousMap, avoidRepeat = false } = options;
  const hasPrevious = Boolean(previousMap && Object.keys(previousMap).length > 0);
  const prevSets = new Map<string, Set<string>>();
  if (hasPrevious && previousMap) {
    for (const person of people) {
      prevSets.set(person, new Set(previousMap[person] ?? []));
    }
  }

  const base = Math.floor(m / n);
  const remainder = m % n;

  // 先随机打乱成员顺序，再按上一轮负载升序（稳定排序）决定余数名额归属
  const personOrder = shuffle(people.map((_, index) => index));
  if (avoidRepeat && hasPrevious && remainder > 0) {
    personOrder.sort((a, b) => {
      const countA = prevSets.get(people[a])?.size ?? 0;
      const countB = prevSets.get(people[b])?.size ?? 0;
      return countA - countB;
    });
  }

  const capacities = new Array<number>(n).fill(base);
  for (let i = 0; i < remainder; i += 1) {
    capacities[personOrder[i]] += 1;
  }

  // 展开为 m 个成员槽位并随机打乱
  const rawSlots: string[] = [];
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < capacities[i]; k += 1) {
      rawSlots.push(people[i]);
    }
  }
  const shuffledSlots = shuffle(rawSlots);
  const shuffledChores = shuffle(chores);

  const assignedByPerson = new Map<string, string[]>();
  for (const person of people) {
    assignedByPerson.set(person, []);
  }

  if (!avoidRepeat || !hasPrevious) {
    for (let i = 0; i < m; i += 1) {
      assignedByPerson.get(shuffledSlots[i])?.push(shuffledChores[i]);
    }
  } else {
    // 构造非重复允许边：chore c → slot s，且每个任务的候选槽位独立打乱以消除顺序偏好
    const allowedSlots: number[][] = shuffledChores.map((chore) => {
      const candidates: number[] = [];
      for (let s = 0; s < m; s += 1) {
        const prev = prevSets.get(shuffledSlots[s]);
        if (!prev || !prev.has(chore)) {
          candidates.push(s);
        }
      }
      return shuffle(candidates);
    });

    const slotMatch = new Array<number>(m).fill(-1);
    const choreMatch = new Array<number>(m).fill(-1);

    const tryAugment = (choreIndex: number, visited: Uint8Array): boolean => {
      for (const slotIndex of allowedSlots[choreIndex]) {
        if (visited[slotIndex]) continue;
        visited[slotIndex] = 1;
        if (slotMatch[slotIndex] === -1 || tryAugment(slotMatch[slotIndex], visited)) {
          slotMatch[slotIndex] = choreIndex;
          choreMatch[choreIndex] = slotIndex;
          return true;
        }
      }
      return false;
    };

    for (let c = 0; c < m; c += 1) {
      const visited = new Uint8Array(m);
      tryAugment(c, visited);
    }

    // 数学上不可避免的极少数剩余任务随机填入剩余空槽
    const unmatchedChores: number[] = [];
    const unmatchedSlots: number[] = [];
    for (let i = 0; i < m; i += 1) {
      if (choreMatch[i] === -1) unmatchedChores.push(i);
      if (slotMatch[i] === -1) unmatchedSlots.push(i);
    }
    const randomRemainingSlots = shuffle(unmatchedSlots);
    for (let i = 0; i < unmatchedChores.length; i += 1) {
      choreMatch[unmatchedChores[i]] = randomRemainingSlots[i];
    }

    for (let c = 0; c < m; c += 1) {
      const slotIndex = choreMatch[c];
      const person = shuffledSlots[slotIndex];
      assignedByPerson.get(person)?.push(shuffledChores[c]);
    }
  }

  let totalRepeats = 0;
  const assignments: PersonChoreAssignment[] = people.map((person) => {
    const personChores = assignedByPerson.get(person) ?? [];
    const prev = prevSets.get(person);
    const repeatedChores = prev ? personChores.filter((chore) => prev.has(chore)) : [];
    totalRepeats += repeatedChores.length;
    return {
      person,
      chores: personChores,
      repeatedChores,
    };
  });

  const assignmentMap: Record<string, string[]> = {};
  for (const item of assignments) {
    assignmentMap[item.person] = item.chores;
  }

  return {
    assignments,
    assignmentMap,
    totalRepeats,
    avoidedAllRepeats: totalRepeats === 0,
    minPerPerson: base,
    maxPerPerson: remainder > 0 ? base + 1 : base,
  };
}

export interface ScheduleExportLabels {
  headerLine: string;
  frequencyLabel: string;
  roundLabel: string;
  offDutyLabel: string;
  csvPersonHeader: string;
  csvChoreHeader: string;
  csvFrequencyHeader: string;
  csvRoundHeader: string;
}

/** 将一键排班结果格式化为纯文本（供复制与导出 TXT） */
export function formatScheduleText(
  assignments: readonly PersonChoreAssignment[],
  labels: ScheduleExportLabels
): string {
  const lines = [labels.headerLine, ''];
  for (const entry of assignments) {
    const taskList =
      entry.chores.length > 0 ? entry.chores.join(', ') : labels.offDutyLabel;
    lines.push(`${entry.person}: ${taskList}`);
  }
  return lines.join('\n');
}

/** 将一键排班结果格式化为 CSV（成员、任务、频率、轮次） */
export function formatScheduleCsv(
  assignments: readonly PersonChoreAssignment[],
  labels: ScheduleExportLabels
): string {
  const rows: string[][] = [
    [
      labels.csvPersonHeader,
      labels.csvChoreHeader,
      labels.csvFrequencyHeader,
      labels.csvRoundHeader,
    ],
  ];

  for (const entry of assignments) {
    if (entry.chores.length === 0) {
      rows.push([
        entry.person,
        labels.offDutyLabel,
        labels.frequencyLabel,
        labels.roundLabel,
      ]);
    } else {
      for (const chore of entry.chores) {
        rows.push([entry.person, chore, labels.frequencyLabel, labels.roundLabel]);
      }
    }
  }

  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}

export interface SpinAssignmentEntry {
  id: number;
  person: string | null;
  chore: string;
  color: number;
}

export interface SpinExportLabels {
  headerLine: string;
  frequencyLabel: string;
  unassignedPersonLabel: string;
  spinNumberTemplate: (index: number) => string;
  csvPersonHeader: string;
  csvChoreHeader: string;
  csvFrequencyHeader: string;
  csvRoundHeader: string;
}

/** 将转盘抽取记录格式化为纯文本（按抽取顺序，供复制与导出 TXT） */
export function formatSpinHistoryText(
  history: readonly SpinAssignmentEntry[],
  labels: SpinExportLabels
): string {
  const ordered = [...history].reverse();
  const lines = [labels.headerLine, ''];
  ordered.forEach((entry, index) => {
    const person = entry.person ?? labels.unassignedPersonLabel;
    lines.push(`${labels.spinNumberTemplate(index + 1)} · ${person}: ${entry.chore}`);
  });
  return lines.join('\n');
}

/** 将转盘抽取记录格式化为 CSV（成员、任务、频率、轮次） */
export function formatSpinHistoryCsv(
  history: readonly SpinAssignmentEntry[],
  labels: SpinExportLabels
): string {
  const ordered = [...history].reverse();
  const rows: string[][] = [
    [
      labels.csvPersonHeader,
      labels.csvChoreHeader,
      labels.csvFrequencyHeader,
      labels.csvRoundHeader,
    ],
  ];

  ordered.forEach((entry, index) => {
    rows.push([
      entry.person ?? labels.unassignedPersonLabel,
      entry.chore,
      labels.frequencyLabel,
      labels.spinNumberTemplate(index + 1),
    ]);
  });

  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}
