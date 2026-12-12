import { shuffle } from '@/utils/random';

export type AssignmentMode = 'single' | 'rotation';
export type PeriodUnit = 'round' | 'week' | 'day';

export interface MemberEntry {
  id: number;
  name: string;
}

export interface TaskEntry {
  id: number;
  name: string;
}

export interface RoundAssignment {
  roundNumber: number;
  /** 每位成员在本轮分配到的任务列表（按原始成员 id 索引） */
  tasksByMemberId: Record<number, TaskEntry[]>;
  /** 本轮每项任务对应的执行成员 */
  taskAssignments: { task: TaskEntry; member: MemberEntry }[];
  /** 本轮轮休（无任务）的成员 */
  restingMembers: MemberEntry[];
}

export interface MemberSummary {
  member: MemberEntry;
  totalTasks: number;
  restRounds: number;
  /** 按周期索引的任务列表 */
  tasksByRound: { roundNumber: number; tasks: TaskEntry[] }[];
}

export interface AssignmentSchedule {
  mode: AssignmentMode;
  roundsCount: number;
  members: MemberEntry[];
  tasks: TaskEntry[];
  rounds: RoundAssignment[];
  memberSummaries: MemberSummary[];
  minTotalLoad: number;
  maxTotalLoad: number;
  minPerRoundLoad: number;
  maxPerRoundLoad: number;
  equalLoadCycleRounds: number;
  fullRotationRounds: number;
}

/** 计算最大公约数（正整数） */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }
  return x || 1;
}

/** 计算最小公倍数 */
export function lcm(a: number, b: number): number {
  if (a <= 0 || b <= 0) return 0;
  return Math.trunc((a / gcd(a, b)) * b);
}

/**
 * 均衡任务与轮班分配算法：
 * 1. 使用基于 Web Crypto 的 Fisher–Yates 洗牌随机化初始成员与任务顺序；
 * 2. 单次分配：按块随机轮询分派，严格保证任意两名成员任务数差 <= 1；
 * 3. 多周期轮换（2–12 轮）：通过连续槽位轮询 + gcd(P, T) 周期偏移，
 *    同时保证单轮负载差 <= 1、跨周期总负载差 <= 1，并尽量避免连续重复相同任务。
 */
export function generateTaskSchedule(
  memberNames: readonly string[],
  taskNames: readonly string[],
  mode: AssignmentMode,
  requestedRounds: number,
): AssignmentSchedule | null {
  if (memberNames.length === 0 || taskNames.length === 0) {
    return null;
  }

  const members: MemberEntry[] = memberNames.map((name, idx) => ({ id: idx, name }));
  const tasks: TaskEntry[] = taskNames.map((name, idx) => ({ id: idx, name }));

  const memberCount = members.length;
  const taskCount = tasks.length;
  const roundsCount =
    mode === 'single' ? 1 : Math.min(12, Math.max(2, Math.trunc(requestedRounds)));

  const shuffledMembers = shuffle(members);
  const shuffledTasks = shuffle(tasks);

  const g = gcd(memberCount, taskCount);
  const equalLoadCycleRounds = Math.trunc(memberCount / g);
  const fullRotationRounds = memberCount;

  const rounds: RoundAssignment[] = [];

  if (mode === 'single') {
    const tasksByMemberId: Record<number, TaskEntry[]> = {};
    for (const m of members) {
      tasksByMemberId[m.id] = [];
    }

    const taskAssignments: { task: TaskEntry; member: MemberEntry }[] = [];
    // 按成员数分块洗牌，每满 P 项任务保证每人恰好分到 1 项，剩余 T mod P 项分配给不同成员
    let blockMembers: MemberEntry[] = [];
    for (let j = 0; j < taskCount; j++) {
      if (j % memberCount === 0) {
        blockMembers = j === 0 ? shuffledMembers : shuffle(members);
      }
      const assignedMember = blockMembers[j % memberCount];
      const task = shuffledTasks[j];
      tasksByMemberId[assignedMember.id].push(task);
      taskAssignments.push({ task, member: assignedMember });
    }

    const restingMembers = members.filter((m) => tasksByMemberId[m.id].length === 0);
    rounds.push({
      roundNumber: 1,
      tasksByMemberId,
      taskAssignments,
      restingMembers,
    });
  } else {
    for (let r = 0; r < roundsCount; r++) {
      const tasksByMemberId: Record<number, TaskEntry[]> = {};
      for (const m of members) {
        tasksByMemberId[m.id] = [];
      }
      const taskAssignments: { task: TaskEntry; member: MemberEntry }[] = [];
      const cycleOffset = g > 1 ? Math.floor(r / equalLoadCycleRounds) : 0;

      for (let j = 0; j < taskCount; j++) {
        const memberSlot = (r * taskCount + j) % memberCount;
        const taskSlot = (j + cycleOffset) % taskCount;
        const assignedMember = shuffledMembers[memberSlot];
        const task = shuffledTasks[taskSlot];
        tasksByMemberId[assignedMember.id].push(task);
        taskAssignments.push({ task, member: assignedMember });
      }

      const restingMembers = members.filter((m) => tasksByMemberId[m.id].length === 0);
      rounds.push({
        roundNumber: r + 1,
        tasksByMemberId,
        taskAssignments,
        restingMembers,
      });
    }
  }

  const memberSummaries: MemberSummary[] = members.map((member) => {
    let totalTasks = 0;
    let restRounds = 0;
    const tasksByRound = rounds.map((round) => {
      const assigned = round.tasksByMemberId[member.id] ?? [];
      totalTasks += assigned.length;
      if (assigned.length === 0) restRounds += 1;
      return {
        roundNumber: round.roundNumber,
        tasks: assigned,
      };
    });

    return {
      member,
      totalTasks,
      restRounds,
      tasksByRound,
    };
  });

  const totals = memberSummaries.map((s) => s.totalTasks);
  const minTotalLoad = Math.min(...totals);
  const maxTotalLoad = Math.max(...totals);
  const minPerRoundLoad = Math.floor(taskCount / memberCount);
  const maxPerRoundLoad = Math.ceil(taskCount / memberCount);

  return {
    mode,
    roundsCount,
    members,
    tasks,
    rounds,
    memberSummaries,
    minTotalLoad,
    maxTotalLoad,
    minPerRoundLoad,
    maxPerRoundLoad,
    equalLoadCycleRounds,
    fullRotationRounds,
  };
}
