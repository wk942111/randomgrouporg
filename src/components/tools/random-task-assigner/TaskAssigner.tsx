'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { parseLines } from '@/utils/random';
import {
  type AssignmentMode,
  type AssignmentSchedule,
  type PeriodUnit,
  generateTaskSchedule,
} from '@/utils/taskAssigner';

type ViewMode = 'byMember' | 'bySchedule';
type PresetKey = 'chores' | 'teamDuty' | 'eventRoles';

const STORAGE_MEMBERS_KEY = 'taskAssigner.members.v1';
const STORAGE_TASKS_KEY = 'taskAssigner.tasks.v1';
const STORAGE_MODE_KEY = 'taskAssigner.mode.v1';
const STORAGE_ROUNDS_KEY = 'taskAssigner.rounds.v1';
const STORAGE_UNIT_KEY = 'taskAssigner.unit.v1';

const BADGE_ACCENTS = [
  'bg-primary-50 text-primary-700 border-primary-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-violet-50 text-violet-700 border-violet-200',
  'bg-rose-50 text-rose-700 border-rose-200',
];

export function TaskAssigner() {
  const t = useTranslations('tools.taskAssigner.ui');

  const [membersText, setMembersText] = useState<string>(() => t('presetChoresMembers'));
  const [tasksText, setTasksText] = useState<string>(() => t('presetChoresTasks'));
  const [mode, setMode] = useState<AssignmentMode>('single');
  const [rounds, setRounds] = useState<number>(4);
  const [periodUnit, setPeriodUnit] = useState<PeriodUnit>('week');
  const [viewMode, setViewMode] = useState<ViewMode>('byMember');
  const [schedule, setSchedule] = useState<AssignmentSchedule | null>(null);
  const [errorKey, setErrorKey] = useState<'members' | 'tasks' | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved lists and settings safely from localStorage
  useEffect(() => {
    try {
      const savedMembers = localStorage.getItem(STORAGE_MEMBERS_KEY);
      const savedTasks = localStorage.getItem(STORAGE_TASKS_KEY);
      const savedMode = localStorage.getItem(STORAGE_MODE_KEY);
      const savedRounds = localStorage.getItem(STORAGE_ROUNDS_KEY);
      const savedUnit = localStorage.getItem(STORAGE_UNIT_KEY);

      if (savedMembers !== null && savedMembers.trim().length > 0) {
        setMembersText(savedMembers);
      }
      if (savedTasks !== null && savedTasks.trim().length > 0) {
        setTasksText(savedTasks);
      }
      if (savedMode === 'single' || savedMode === 'rotation') {
        setMode(savedMode);
      }
      if (savedRounds !== null) {
        const parsed = Number(savedRounds);
        if (Number.isInteger(parsed) && parsed >= 2 && parsed <= 12) {
          setRounds(parsed);
        }
      }
      if (savedUnit === 'round' || savedUnit === 'week' || savedUnit === 'day') {
        setPeriodUnit(savedUnit);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_MEMBERS_KEY, membersText);
      localStorage.setItem(STORAGE_TASKS_KEY, tasksText);
      localStorage.setItem(STORAGE_MODE_KEY, mode);
      localStorage.setItem(STORAGE_ROUNDS_KEY, String(rounds));
      localStorage.setItem(STORAGE_UNIT_KEY, periodUnit);
    } catch {
      // Ignore storage quota/access errors
    }
  }, [hydrated, membersText, tasksText, mode, rounds, periodUnit]);

  const parsedMembers = useMemo(() => parseLines(membersText), [membersText]);
  const parsedTasks = useMemo(() => parseLines(tasksText), [tasksText]);

  const formatPeriodLabel = (num: number): string => {
    if (periodUnit === 'week') return t('periodWeek', { num });
    if (periodUnit === 'day') return t('periodDay', { num });
    return t('periodRound', { num });
  };

  const applyPreset = (preset: PresetKey) => {
    setErrorKey(null);
    if (preset === 'chores') {
      setMembersText(t('presetChoresMembers'));
      setTasksText(t('presetChoresTasks'));
    } else if (preset === 'teamDuty') {
      setMembersText(t('presetTeamDutyMembers'));
      setTasksText(t('presetTeamDutyTasks'));
    } else {
      setMembersText(t('presetEventRolesMembers'));
      setTasksText(t('presetEventRolesTasks'));
    }
  };

  const handleAssign = () => {
    if (parsedMembers.length === 0) {
      setErrorKey('members');
      return;
    }
    if (parsedTasks.length === 0) {
      setErrorKey('tasks');
      return;
    }
    setErrorKey(null);
    const next = generateTaskSchedule(parsedMembers, parsedTasks, mode, rounds);
    setSchedule(next);
  };

  const handleClear = () => {
    setMembersText('');
    setTasksText('');
    setSchedule(null);
    setErrorKey(null);
  };

  const buildPlainText = (): string => {
    if (!schedule) return '';
    const lines: string[] = [];

    if (schedule.mode === 'single') {
      lines.push(
        t('txtSingleHeader', {
          members: schedule.members.length,
          tasks: schedule.tasks.length,
        }),
      );
      lines.push('');
      for (const summary of schedule.memberSummaries) {
        const assigned = summary.tasksByRound[0]?.tasks ?? [];
        const taskList =
          assigned.length > 0 ? assigned.map((item) => item.name).join(', ') : t('offDutyLabel');
        lines.push(`${summary.member.name} (${summary.totalTasks}): ${taskList}`);
      }
      return lines.join('\n');
    }

    lines.push(
      t('txtRotationHeader', {
        members: schedule.members.length,
        tasks: schedule.tasks.length,
        rounds: schedule.roundsCount,
      }),
    );
    lines.push('');
    for (const round of schedule.rounds) {
      lines.push(`=== ${formatPeriodLabel(round.roundNumber)} ===`);
      for (const entry of round.taskAssignments) {
        lines.push(`- ${entry.task.name}: ${entry.member.name}`);
      }
      if (round.restingMembers.length > 0) {
        lines.push(
          `  ${t('offDutyLabel')}: ${round.restingMembers.map((m) => m.name).join(', ')}`,
        );
      }
      lines.push('');
    }
    lines.push(t('txtWorkloadSummary'));
    for (const summary of schedule.memberSummaries) {
      lines.push(
        `- ${summary.member.name}: ${t('taskCountShort', { count: summary.totalTasks })}`,
      );
    }
    return lines.join('\n');
  };

  const buildCsv = (): string => {
    if (!schedule) return '';
    if (schedule.mode === 'single') {
      const header = [t('csvMember'), t('csvTasks'), t('csvTaskCount')].map(csvCell).join(',');
      const rows = schedule.memberSummaries.map((summary) => {
        const assigned = summary.tasksByRound[0]?.tasks ?? [];
        const taskText =
          assigned.length > 0 ? assigned.map((item) => item.name).join('; ') : t('offDutyLabel');
        return [summary.member.name, taskText, String(summary.totalTasks)].map(csvCell).join(',');
      });
      return [header, ...rows].join('\n');
    }

    const periodHeaders = schedule.rounds.map((r) => formatPeriodLabel(r.roundNumber));
    const header = [t('csvMember'), ...periodHeaders, t('csvTotal')].map(csvCell).join(',');
    const rows = schedule.memberSummaries.map((summary) => {
      const cells = summary.tasksByRound.map((entry) =>
        entry.tasks.length > 0 ? entry.tasks.map((item) => item.name).join('; ') : t('offDutyLabel'),
      );
      return [summary.member.name, ...cells, String(summary.totalTasks)].map(csvCell).join(',');
    });
    return [header, ...rows].join('\n');
  };

  const singleRound = schedule?.rounds[0] ?? null;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left column: inputs & scheduling controls */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* Quick templates */}
          <div className="min-w-0 space-y-2">
            <span className="block text-sm font-medium text-neutral-700" dir="auto">
              {t('presetsLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('chores')}
                className="px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
              >
                {t('presetChoresButton')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('teamDuty')}
                className="px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
              >
                {t('presetTeamDutyButton')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('eventRoles')}
                className="px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
              >
                {t('presetEventRolesButton')}
              </button>
            </div>
          </div>

          <NameListInput
            label={t('membersLabel')}
            value={membersText}
            onChange={(val) => {
              setMembersText(val);
              if (errorKey === 'members') setErrorKey(null);
            }}
            placeholder={t('membersPlaceholder')}
            countLabel={t('membersCount', { count: parsedMembers.length })}
            minHeightClass="min-h-[132px]"
          />

          <NameListInput
            label={t('tasksLabel')}
            value={tasksText}
            onChange={(val) => {
              setTasksText(val);
              if (errorKey === 'tasks') setErrorKey(null);
            }}
            placeholder={t('tasksPlaceholder')}
            countLabel={t('tasksCount', { count: parsedTasks.length })}
            minHeightClass="min-h-[132px]"
          />

          <div className="space-y-2 min-w-0">
            <OptionToggle<AssignmentMode>
              label={t('modeLabel')}
              value={mode}
              onChange={(nextMode) => setMode(nextMode)}
              options={[
                { value: 'single', label: t('modeSingle') },
                { value: 'rotation', label: t('modeRotation') },
              ]}
            />
            <p className="text-xs sm:text-sm text-neutral-500 break-words" dir="auto">
              {mode === 'single' ? t('modeSingleHint') : t('modeRotationHint')}
            </p>
          </div>

          {mode === 'rotation' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-4 min-w-0">
              <NumberStepper
                label={t('roundsLabel')}
                value={rounds}
                onChange={setRounds}
                min={2}
                max={12}
                hint={t('roundsHint')}
              />
              <OptionToggle<PeriodUnit>
                label={t('periodUnitLabel')}
                value={periodUnit}
                onChange={setPeriodUnit}
                options={[
                  { value: 'week', label: t('unitWeek') },
                  { value: 'day', label: t('unitDay') },
                  { value: 'round', label: t('unitRound') },
                ]}
              />
            </div>
          )}

          {errorKey && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 break-words"
            >
              {errorKey === 'members' ? t('errorNoMembers') : t('errorNoTasks')}
            </p>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAssign}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {schedule
                ? t('reshuffleButton')
                : mode === 'single'
                  ? t('assignButton')
                  : t('generateRotationButton', { count: rounds })}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* Right column: balanced assignment output */}
        <div className="lg:w-3/5 min-w-0 flex flex-col space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 className="text-lg font-medium text-neutral-900 break-words" dir="auto">
              {t('resultsTitle')}
            </h2>
            {schedule && (
              <ResultToolbar
                getText={buildPlainText}
                getCsv={buildCsv}
                fileName={
                  schedule.mode === 'single'
                    ? 'balanced_task_assignment'
                    : `task_rotation_${schedule.roundsCount}_periods`
                }
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {!schedule ? (
            <div className="flex-1 min-h-[260px] rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 flex flex-col items-center justify-center text-center space-y-2">
              <p className="text-sm sm:text-base text-neutral-600 max-w-md break-words" dir="auto">
                {t('emptyState')}
              </p>
              <p className="text-xs text-neutral-500 break-words" dir="auto">
                {t('emptyStateHint')}
              </p>
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              {/* Fairness summary bar */}
              <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-3.5 space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <p className="text-sm font-medium text-primary-950 break-words" dir="auto">
                    {schedule.mode === 'single'
                      ? t('summarySingle', {
                          members: schedule.members.length,
                          tasks: schedule.tasks.length,
                        })
                      : t('summaryRotation', {
                          members: schedule.members.length,
                          tasks: schedule.tasks.length,
                          rounds: schedule.roundsCount,
                        })}
                  </p>
                  <span
                    dir="ltr"
                    className="inline-flex items-center rounded-full bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
                  >
                    {schedule.minTotalLoad === schedule.maxTotalLoad
                      ? `${schedule.minTotalLoad}`
                      : `${schedule.minTotalLoad}–${schedule.maxTotalLoad}`}
                    {' · Δ≤1'}
                  </span>
                </div>

                {/* Per-member workload chips */}
                <div className="flex flex-wrap gap-1.5 min-w-0">
                  {schedule.memberSummaries.map((summary, idx) => (
                    <span
                      key={summary.member.id}
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${
                        BADGE_ACCENTS[idx % BADGE_ACCENTS.length]
                      }`}
                    >
                      <span className="truncate max-w-[120px]" dir="auto">
                        {summary.member.name}
                      </span>
                      <span dir="ltr" className="font-semibold tabular-nums">
                        {summary.totalTasks}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* View switcher: By Member vs Schedule Table */}
              <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
                <OptionToggle<ViewMode>
                  label={t('viewModeLabel')}
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: 'byMember', label: t('viewByMember') },
                    { value: 'bySchedule', label: t('viewBySchedule') },
                  ]}
                />
                {schedule.mode === 'rotation' && (
                  <p className="text-xs text-neutral-500 break-words" dir="auto">
                    {t('rotationCycleNote', {
                      equalCycle: schedule.equalLoadCycleRounds,
                      fullCycle: schedule.fullRotationRounds,
                    })}
                  </p>
                )}
              </div>

              {/* View 1: By Member cards */}
              {viewMode === 'byMember' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {schedule.memberSummaries.map((summary, idx) => {
                    const accent = BADGE_ACCENTS[idx % BADGE_ACCENTS.length];
                    return (
                      <div
                        key={summary.member.id}
                        className="rounded-xl border border-neutral-200 bg-white p-3.5 min-w-0 space-y-2.5 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <h3
                            className="font-semibold text-neutral-900 text-sm sm:text-base break-words min-w-0"
                            dir="auto"
                          >
                            {summary.member.name}
                          </h3>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${accent}`}
                            dir="auto"
                          >
                            {t('taskCountShort', { count: summary.totalTasks })}
                          </span>
                        </div>

                        {schedule.mode === 'single' ? (
                          summary.tasksByRound[0].tasks.length > 0 ? (
                            <ul className="space-y-1.5">
                              {summary.tasksByRound[0].tasks.map((task) => (
                                <li
                                  key={task.id}
                                  dir="auto"
                                  className="rounded-lg bg-neutral-50 border border-neutral-100 px-2.5 py-1.5 text-sm text-neutral-800 break-words"
                                >
                                  {task.name}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p
                              dir="auto"
                              className="rounded-lg bg-neutral-50 border border-dashed border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-500 italic"
                            >
                              {t('offDutyLabel')}
                            </p>
                          )
                        ) : (
                          <ul className="space-y-1.5 text-xs sm:text-sm">
                            {summary.tasksByRound.map((entry) => (
                              <li
                                key={entry.roundNumber}
                                className="flex items-start justify-between gap-2 rounded-lg bg-neutral-50 px-2.5 py-1.5 min-w-0"
                              >
                                <span
                                  className="shrink-0 font-medium text-neutral-500"
                                  dir="auto"
                                >
                                  {formatPeriodLabel(entry.roundNumber)}
                                </span>
                                <span
                                  dir="auto"
                                  className={`text-end break-words min-w-0 ${
                                    entry.tasks.length > 0
                                      ? 'text-neutral-800 font-medium'
                                      : 'text-neutral-400 italic'
                                  }`}
                                >
                                  {entry.tasks.length > 0
                                    ? entry.tasks.map((item) => item.name).join(', ')
                                    : t('offDutyLabel')}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : schedule.mode === 'single' && singleRound ? (
                /* View 2A: Single-round schedule table */
                <div className="space-y-3 min-w-0">
                  <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50">
                          <th
                            scope="col"
                            className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                          >
                            {t('tableColTask')}
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                          >
                            {t('tableColAssignee')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {singleRound.taskAssignments.map((item) => (
                          <tr key={`${item.task.id}-${item.member.id}`}>
                            <td
                              dir="auto"
                              className="px-3 py-2.5 text-start font-medium text-neutral-900 break-words"
                            >
                              {item.task.name}
                            </td>
                            <td
                              dir="auto"
                              className="px-3 py-2.5 text-start text-neutral-700 break-words"
                            >
                              {item.member.name}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {singleRound.restingMembers.length > 0 && (
                    <div
                      dir="auto"
                      className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs sm:text-sm text-neutral-600 break-words"
                    >
                      <span className="font-medium text-neutral-800">{t('offDutyLabel')}: </span>
                      {singleRound.restingMembers.map((m) => m.name).join(', ')}
                    </div>
                  )}
                </div>
              ) : (
                /* View 2B: Multi-period rotation schedule matrix table */
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th
                          scope="col"
                          className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('tableColMember')}
                        </th>
                        {schedule.rounds.map((r) => (
                          <th
                            key={r.roundNumber}
                            scope="col"
                            className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                          >
                            {formatPeriodLabel(r.roundNumber)}
                          </th>
                        ))}
                        <th
                          scope="col"
                          className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('tableColTotal')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {schedule.memberSummaries.map((summary) => (
                        <tr key={summary.member.id}>
                          <th
                            scope="row"
                            dir="auto"
                            className="px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                          >
                            {summary.member.name}
                          </th>
                          {summary.tasksByRound.map((entry) => (
                            <td
                              key={entry.roundNumber}
                              dir="auto"
                              className={`px-3 py-2.5 text-start align-top break-words min-w-[100px] ${
                                entry.tasks.length > 0
                                  ? 'text-neutral-700'
                                  : 'text-neutral-400 italic'
                              }`}
                            >
                              {entry.tasks.length > 0
                                ? entry.tasks.map((item) => item.name).join(', ')
                                : t('offDutyShort')}
                            </td>
                          ))}
                          <td
                            dir="ltr"
                            className="px-3 py-2.5 text-start font-semibold text-primary-700 tabular-nums whitespace-nowrap"
                          >
                            {summary.totalTasks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
