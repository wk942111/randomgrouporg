import { shuffle } from '@/utils/random';

export type PeriodPreset = 'weekdays' | 'fullWeek' | 'custom';

export interface ShiftConfig {
  id: string;
  name: string;
  needed: number;
}

export interface ScheduleOptions {
  balanceLoads: boolean;
  avoidSameDayDouble: boolean;
}

export interface ShiftMember {
  id: string;
  name: string;
}

export interface ShiftCell {
  shiftId: string;
  shiftName: string;
  needed: number;
  assignees: ShiftMember[];
  unfilledCount: number;
}

export interface DaySchedule {
  dayIndex: number;
  dayLabel: string;
  cells: ShiftCell[];
  doubleShiftMembers: ShiftMember[];
}

export interface MemberShiftRecord {
  dayIndex: number;
  dayLabel: string;
  shiftId: string;
  shiftName: string;
}

export interface MemberSummary {
  member: ShiftMember;
  totalShifts: number;
  sameDayDoubleCount: number;
  assignments: MemberShiftRecord[];
}

export interface ShiftScheduleResult {
  members: ShiftMember[];
  shifts: ShiftConfig[];
  days: DaySchedule[];
  memberSummaries: MemberSummary[];
  totalSlots: number;
  assignedSlots: number;
  unfilledSlots: number;
  minLoad: number;
  maxLoad: number;
  totalDoubleShifts: number;
  options: ScheduleOptions;
}

/**
 * Generates a randomized shift schedule matrix using Web Crypto Fisher-Yates
 * tie-breaking (`shuffle` from `@/utils/random`), optional minimum-load fair
 * balancing, and optional same-day double-shift prevention.
 */
export function generateShiftSchedule(
  memberNames: readonly string[],
  dayLabels: readonly string[],
  shifts: readonly ShiftConfig[],
  options: ScheduleOptions,
): ShiftScheduleResult {
  const members: ShiftMember[] = memberNames.map((name, idx) => ({
    id: `m-${idx}`,
    name,
  }));

  const normalizedShifts: ShiftConfig[] = shifts.map((s) => ({
    id: s.id,
    name: s.name.trim(),
    needed: Math.max(1, Math.min(10, Math.floor(s.needed))),
  }));

  const totalCount = new Map<string, number>();
  const sameDayDoublesByMember = new Map<string, number>();
  const shiftTypeCount = new Map<string, Map<string, number>>();
  const assignmentsByMember = new Map<string, MemberShiftRecord[]>();

  for (const m of members) {
    totalCount.set(m.id, 0);
    sameDayDoublesByMember.set(m.id, 0);
    shiftTypeCount.set(m.id, new Map());
    assignmentsByMember.set(m.id, []);
  }

  const days: DaySchedule[] = [];
  let totalSlots = 0;
  let assignedSlots = 0;
  let unfilledSlots = 0;
  let totalDoubleShifts = 0;
  let prevDayLastShiftIds = new Set<string>();

  for (let d = 0; d < dayLabels.length; d++) {
    const dayLabel = dayLabels[d];
    const dayCount = new Map<string, number>();
    for (const m of members) {
      dayCount.set(m.id, 0);
    }

    const cells: ShiftCell[] = [];
    let currentDayLastShiftIds = new Set<string>();

    for (let sIdx = 0; sIdx < normalizedShifts.length; sIdx++) {
      const shift = normalizedShifts[sIdx];
      totalSlots += shift.needed;
      const assignTarget = Math.min(shift.needed, members.length);
      const unfilledCount = Math.max(0, shift.needed - assignTarget);
      unfilledSlots += unfilledCount;

      // Cryptographically unbiased shuffle ensures all ties break uniformly at random
      const candidates = shuffle(members);

      if (options.avoidSameDayDouble || options.balanceLoads) {
        const isFirstShiftOfMulti = sIdx === 0 && normalizedShifts.length > 1;
        candidates.sort((a, b) => {
          if (options.avoidSameDayDouble) {
            const da = dayCount.get(a.id) ?? 0;
            const db = dayCount.get(b.id) ?? 0;
            if (da !== db) return da - db;
          }

          if (options.balanceLoads) {
            const ta = totalCount.get(a.id) ?? 0;
            const tb = totalCount.get(b.id) ?? 0;
            if (ta !== tb) return ta - tb;

            const sa = shiftTypeCount.get(a.id)?.get(shift.id) ?? 0;
            const sb = shiftTypeCount.get(b.id)?.get(shift.id) ?? 0;
            if (sa !== sb) return sa - sb;
          }

          if (options.avoidSameDayDouble && isFirstShiftOfMulti) {
            const pa = prevDayLastShiftIds.has(a.id) ? 1 : 0;
            const pb = prevDayLastShiftIds.has(b.id) ? 1 : 0;
            if (pa !== pb) return pa - pb;
          }

          return 0;
        });
      }

      const assignees = candidates.slice(0, assignTarget);
      assignedSlots += assignees.length;

      for (const m of assignees) {
        dayCount.set(m.id, (dayCount.get(m.id) ?? 0) + 1);
        totalCount.set(m.id, (totalCount.get(m.id) ?? 0) + 1);
        const typeMap = shiftTypeCount.get(m.id);
        if (typeMap) {
          typeMap.set(shift.id, (typeMap.get(shift.id) ?? 0) + 1);
        }
        assignmentsByMember.get(m.id)?.push({
          dayIndex: d,
          dayLabel,
          shiftId: shift.id,
          shiftName: shift.name,
        });
      }

      if (sIdx === normalizedShifts.length - 1) {
        currentDayLastShiftIds = new Set(assignees.map((m) => m.id));
      }

      cells.push({
        shiftId: shift.id,
        shiftName: shift.name,
        needed: shift.needed,
        assignees,
        unfilledCount,
      });
    }

    const doubleShiftMembers: ShiftMember[] = [];
    for (const m of members) {
      const countToday = dayCount.get(m.id) ?? 0;
      if (countToday > 1) {
        doubleShiftMembers.push(m);
        const extraDoubles = countToday - 1;
        totalDoubleShifts += extraDoubles;
        sameDayDoublesByMember.set(
          m.id,
          (sameDayDoublesByMember.get(m.id) ?? 0) + extraDoubles,
        );
      }
    }

    days.push({
      dayIndex: d,
      dayLabel,
      cells,
      doubleShiftMembers,
    });

    prevDayLastShiftIds = currentDayLastShiftIds;
  }

  const memberSummaries: MemberSummary[] = members.map((member) => ({
    member,
    totalShifts: totalCount.get(member.id) ?? 0,
    sameDayDoubleCount: sameDayDoublesByMember.get(member.id) ?? 0,
    assignments: assignmentsByMember.get(member.id) ?? [],
  }));

  const loads = memberSummaries.map((s) => s.totalShifts);
  const minLoad = loads.length > 0 ? Math.min(...loads) : 0;
  const maxLoad = loads.length > 0 ? Math.max(...loads) : 0;

  return {
    members,
    shifts: normalizedShifts,
    days,
    memberSummaries,
    totalSlots,
    assignedSlots,
    unfilledSlots,
    minLoad,
    maxLoad,
    totalDoubleShifts,
    options,
  };
}
