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
  type PeriodPreset,
  type ShiftConfig,
  type ShiftScheduleResult,
  generateShiftSchedule,
} from './shiftSchedulerLogic';

type ViewMode = 'matrix' | 'byMember';
type PresetKey = 'cafe' | 'support' | 'classroom';

const STORAGE_MEMBERS_KEY = 'randomShiftScheduler.members.v1';
const STORAGE_PERIOD_KEY = 'randomShiftScheduler.period.v1';
const STORAGE_CUSTOM_DAYS_KEY = 'randomShiftScheduler.customDays.v1';
const STORAGE_SHIFTS_KEY = 'randomShiftScheduler.shifts.v1';
const STORAGE_BALANCE_KEY = 'randomShiftScheduler.balance.v1';
const STORAGE_NO_DOUBLE_KEY = 'randomShiftScheduler.noDouble.v1';

const MAX_SHIFTS = 8;

const MEMBER_ACCENTS = [
  'bg-primary-50 text-primary-700 border-primary-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-violet-50 text-violet-700 border-violet-200',
  'bg-rose-50 text-rose-700 border-rose-200',
  'bg-teal-50 text-teal-700 border-teal-200',
  'bg-indigo-50 text-indigo-700 border-indigo-200',
];

export function RandomShiftScheduler() {
  const t = useTranslations('tools.randomShiftScheduler.ui');

  const createDefaultShifts = (): ShiftConfig[] => [
    { id: 's-1', name: t('defaultShiftMorning'), needed: 2 },
    { id: 's-2', name: t('defaultShiftAfternoon'), needed: 2 },
    { id: 's-3', name: t('defaultShiftNight'), needed: 1 },
  ];

  const [membersText, setMembersText] = useState<string>(() => t('presetCafeMembers'));
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('weekdays');
  const [customDays, setCustomDays] = useState<number>(7);
  const [shifts, setShifts] = useState<ShiftConfig[]>(createDefaultShifts);
  const [balanceLoads, setBalanceLoads] = useState<boolean>(true);
  const [avoidSameDayDouble, setAvoidSameDayDouble] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<ViewMode>('matrix');
  const [schedule, setSchedule] = useState<ShiftScheduleResult | null>(null);
  const [errorKey, setErrorKey] = useState<'members' | 'shifts' | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved roster & settings safely from localStorage
  useEffect(() => {
    try {
      const savedMembers = localStorage.getItem(STORAGE_MEMBERS_KEY);
      const savedPeriod = localStorage.getItem(STORAGE_PERIOD_KEY);
      const savedCustomDays = localStorage.getItem(STORAGE_CUSTOM_DAYS_KEY);
      const savedShifts = localStorage.getItem(STORAGE_SHIFTS_KEY);
      const savedBalance = localStorage.getItem(STORAGE_BALANCE_KEY);
      const savedNoDouble = localStorage.getItem(STORAGE_NO_DOUBLE_KEY);

      if (savedMembers !== null && savedMembers.trim().length > 0) {
        setMembersText(savedMembers);
      }
      if (
        savedPeriod === 'weekdays' ||
        savedPeriod === 'fullWeek' ||
        savedPeriod === 'custom'
      ) {
        setPeriodPreset(savedPeriod);
      }
      if (savedCustomDays !== null) {
        const parsedDays = Number(savedCustomDays);
        if (Number.isInteger(parsedDays) && parsedDays >= 1 && parsedDays <= 14) {
          setCustomDays(parsedDays);
        }
      }
      if (savedShifts !== null) {
        const parsedShifts = JSON.parse(savedShifts);
        if (
          Array.isArray(parsedShifts) &&
          parsedShifts.length >= 1 &&
          parsedShifts.length <= MAX_SHIFTS
        ) {
          const valid = parsedShifts
            .filter(
              (item): item is ShiftConfig =>
                typeof item === 'object' &&
                item !== null &&
                typeof item.id === 'string' &&
                typeof item.name === 'string' &&
                typeof item.needed === 'number',
            )
            .map((item, idx) => ({
              id: item.id || `s-${idx + 1}`,
              name: item.name,
              needed: Math.max(1, Math.min(10, Math.floor(item.needed))),
            }));
          if (valid.length > 0) {
            setShifts(valid);
          }
        }
      }
      if (savedBalance === '0' || savedBalance === '1') {
        setBalanceLoads(savedBalance === '1');
      }
      if (savedNoDouble === '0' || savedNoDouble === '1') {
        setAvoidSameDayDouble(savedNoDouble === '1');
      }
    } catch {
      // Ignore storage access errors in restricted/private browsing modes
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_MEMBERS_KEY, membersText);
      localStorage.setItem(STORAGE_PERIOD_KEY, periodPreset);
      localStorage.setItem(STORAGE_CUSTOM_DAYS_KEY, String(customDays));
      localStorage.setItem(STORAGE_SHIFTS_KEY, JSON.stringify(shifts));
      localStorage.setItem(STORAGE_BALANCE_KEY, balanceLoads ? '1' : '0');
      localStorage.setItem(STORAGE_NO_DOUBLE_KEY, avoidSameDayDouble ? '1' : '0');
    } catch {
      // Ignore storage quota/access errors
    }
  }, [hydrated, membersText, periodPreset, customDays, shifts, balanceLoads, avoidSameDayDouble]);

  const parsedMembers = useMemo(() => parseLines(membersText), [membersText]);

  const validShifts = useMemo(
    () => shifts.filter((s) => s.name.trim().length > 0),
    [shifts],
  );

  const dayLabels = useMemo<string[]>(() => {
    const weekdayNames = [
      t('dayMon'),
      t('dayTue'),
      t('dayWed'),
      t('dayThu'),
      t('dayFri'),
      t('daySat'),
      t('daySun'),
    ];
    if (periodPreset === 'weekdays') {
      return weekdayNames.slice(0, 5);
    }
    if (periodPreset === 'fullWeek') {
      return weekdayNames;
    }
    return Array.from({ length: customDays }, (_, idx) => t('dayCustom', { num: idx + 1 }));
  }, [periodPreset, customDays, t]);

  const dailySlotsNeeded = useMemo(
    () => validShifts.reduce((acc, s) => acc + s.needed, 0),
    [validShifts],
  );

  const memberAccentMap = useMemo(() => {
    const map = new Map<string, string>();
    if (schedule) {
      schedule.members.forEach((m, idx) => {
        map.set(m.id, MEMBER_ACCENTS[idx % MEMBER_ACCENTS.length]);
      });
    }
    return map;
  }, [schedule]);

  const applyPreset = (preset: PresetKey) => {
    setErrorKey(null);
    if (preset === 'cafe') {
      setMembersText(t('presetCafeMembers'));
      setPeriodPreset('fullWeek');
      setShifts([
        { id: 's-1', name: t('defaultShiftMorning'), needed: 2 },
        { id: 's-2', name: t('defaultShiftAfternoon'), needed: 2 },
        { id: 's-3', name: t('defaultShiftNight'), needed: 1 },
      ]);
      setBalanceLoads(true);
      setAvoidSameDayDouble(true);
    } else if (preset === 'support') {
      setMembersText(t('presetSupportMembers'));
      setPeriodPreset('weekdays');
      setShifts([
        { id: 's-1', name: t('presetSupportShift1'), needed: 1 },
        { id: 's-2', name: t('presetSupportShift2'), needed: 1 },
      ]);
      setBalanceLoads(true);
      setAvoidSameDayDouble(true);
    } else {
      setMembersText(t('presetClassroomMembers'));
      setPeriodPreset('weekdays');
      setShifts([
        { id: 's-1', name: t('presetClassroomShift1'), needed: 2 },
        { id: 's-2', name: t('presetClassroomShift2'), needed: 2 },
      ]);
      setBalanceLoads(true);
      setAvoidSameDayDouble(true);
    }
  };

  const handleShiftNameChange = (id: string, nextName: string) => {
    setShifts((prev) => prev.map((s) => (s.id === id ? { ...s, name: nextName } : s)));
    if (errorKey === 'shifts') setErrorKey(null);
  };

  const handleShiftNeededChange = (id: string, delta: number) => {
    setShifts((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, needed: Math.max(1, Math.min(10, s.needed + delta)) } : s,
      ),
    );
  };

  const handleAddShift = () => {
    if (shifts.length >= MAX_SHIFTS) return;
    const nextNum = shifts.length + 1;
    setShifts((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}-${nextNum}`,
        name: t('newShiftDefaultName', { num: nextNum }),
        needed: 1,
      },
    ]);
  };

  const handleRemoveShift = (id: string) => {
    if (shifts.length <= 1) return;
    setShifts((prev) => prev.filter((s) => s.id !== id));
  };

  const handleGenerate = () => {
    if (parsedMembers.length === 0) {
      setErrorKey('members');
      return;
    }
    if (validShifts.length === 0) {
      setErrorKey('shifts');
      return;
    }
    setErrorKey(null);
    const next = generateShiftSchedule(parsedMembers, dayLabels, validShifts, {
      balanceLoads,
      avoidSameDayDouble,
    });
    setSchedule(next);
  };

  const handleClear = () => {
    setMembersText('');
    setSchedule(null);
    setErrorKey(null);
  };

  const buildPlainText = (): string => {
    if (!schedule) return '';
    const lines: string[] = [];
    lines.push(
      t('txtHeader', {
        days: schedule.days.length,
        shifts: schedule.shifts.length,
        members: schedule.members.length,
      }),
    );
    lines.push('');

    for (const day of schedule.days) {
      lines.push(`=== ${day.dayLabel} ===`);
      for (const cell of day.cells) {
        const names =
          cell.assignees.length > 0
            ? cell.assignees.map((m) => m.name).join(', ')
            : t('unfilledShort');
        const suffix =
          cell.unfilledCount > 0 ? ` (${t('unfilledBadge', { count: cell.unfilledCount })})` : '';
        lines.push(`- ${cell.shiftName}: ${names}${suffix}`);
      }
      lines.push('');
    }

    lines.push(t('txtSummaryHeading'));
    for (const summary of schedule.memberSummaries) {
      lines.push(
        `- ${summary.member.name}: ${t('shiftCountShort', { count: summary.totalShifts })}`,
      );
    }
    return lines.join('\n');
  };

  const buildCsv = (): string => {
    if (!schedule) return '';
    const header = [t('tableColDay'), ...schedule.shifts.map((s) => s.name)]
      .map(csvCell)
      .join(',');
    const rows = schedule.days.map((day) => {
      const cellValues = day.cells.map((cell) =>
        cell.assignees.length > 0
          ? cell.assignees.map((m) => m.name).join('; ')
          : t('unfilledShort'),
      );
      return [day.dayLabel, ...cellValues].map(csvCell).join(',');
    });

    const summaryBlank = '';
    const summaryHeader = [t('csvMember'), t('csvTotalShifts')].map(csvCell).join(',');
    const summaryRows = schedule.memberSummaries.map((s) =>
      [s.member.name, String(s.totalShifts)].map(csvCell).join(','),
    );

    return [header, ...rows, summaryBlank, summaryHeader, ...summaryRows].join('\n');
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* Left column: roster inputs, period, shifts & scheduling constraints */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* Quick templates */}
          <div className="min-w-0 space-y-2">
            <span className="block text-sm font-medium text-neutral-700" dir="auto">
              {t('presetsLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('cafe')}
                className="px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
              >
                {t('presetCafeButton')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('support')}
                className="px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
              >
                {t('presetSupportButton')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('classroom')}
                className="px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 transition-colors"
              >
                {t('presetClassroomButton')}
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
            minHeightClass="min-h-[140px]"
          />

          {/* Days / Period selector */}
          <div className="space-y-3 min-w-0">
            <OptionToggle<PeriodPreset>
              label={t('periodLabel')}
              value={periodPreset}
              onChange={setPeriodPreset}
              options={[
                { value: 'weekdays', label: t('periodWeekdays') },
                { value: 'fullWeek', label: t('periodFullWeek') },
                { value: 'custom', label: t('periodCustom') },
              ]}
            />
            {periodPreset === 'custom' && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                <NumberStepper
                  label={t('customDaysLabel')}
                  value={customDays}
                  onChange={setCustomDays}
                  min={1}
                  max={14}
                  hint={t('customDaysHint')}
                />
              </div>
            )}
          </div>

          {/* Shifts & per-shift staff count editor */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <span className="text-sm font-medium text-neutral-700" dir="auto">
                {t('shiftsLabel')}
              </span>
              <span className="text-xs text-neutral-500" dir="auto">
                {t('dailySlotsLabel', { count: dailySlotsNeeded })}
              </span>
            </div>

            <div className="space-y-2 min-w-0">
              {shifts.map((shift, idx) => (
                <div
                  key={shift.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-2 min-w-0"
                >
                  <input
                    type="text"
                    value={shift.name}
                    onChange={(e) => handleShiftNameChange(shift.id, e.target.value)}
                    placeholder={t('shiftNamePlaceholder', { num: idx + 1 })}
                    aria-label={t('shiftNamePlaceholder', { num: idx + 1 })}
                    dir="auto"
                    className="flex-1 min-w-[110px] rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-200"
                  />
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <span className="text-xs text-neutral-500" dir="auto">
                      {t('staffPerShiftShort')}
                    </span>
                    <div className="inline-flex items-center rounded-md border border-neutral-200 bg-white">
                      <button
                        type="button"
                        onClick={() => handleShiftNeededChange(shift.id, -1)}
                        disabled={shift.needed <= 1}
                        className="px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                        aria-label="−"
                      >
                        −
                      </button>
                      <span
                        dir="ltr"
                        className="w-7 text-center text-xs font-semibold text-neutral-800 tabular-nums"
                      >
                        {shift.needed}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleShiftNeededChange(shift.id, 1)}
                        disabled={shift.needed >= 10}
                        className="px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                        aria-label="+"
                      >
                        +
                      </button>
                    </div>
                    {shifts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveShift(shift.id)}
                        aria-label={t('removeShiftLabel')}
                        title={t('removeShiftLabel')}
                        className="ms-0.5 rounded-md border border-transparent px-1.5 py-1 text-xs text-neutral-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {shifts.length < MAX_SHIFTS && (
              <button
                type="button"
                onClick={handleAddShift}
                className="w-full rounded-lg border border-dashed border-neutral-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-neutral-600 hover:border-primary-300 hover:bg-primary-50/40 hover:text-primary-700 transition-colors"
              >
                + {t('addShiftButton')}
              </button>
            )}
          </div>

          {/* Fair scheduling switches */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={balanceLoads}
                onChange={(e) => setBalanceLoads(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0 space-y-0.5">
                <span className="block text-sm font-medium text-neutral-800 break-words" dir="auto">
                  {t('toggleBalanceLabel')}
                </span>
                <span className="block text-xs text-neutral-500 break-words" dir="auto">
                  {t('toggleBalanceHint')}
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={avoidSameDayDouble}
                onChange={(e) => setAvoidSameDayDouble(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0 space-y-0.5">
                <span className="block text-sm font-medium text-neutral-800 break-words" dir="auto">
                  {t('toggleNoDoubleLabel')}
                </span>
                <span className="block text-xs text-neutral-500 break-words" dir="auto">
                  {t('toggleNoDoubleHint')}
                </span>
              </span>
            </label>
          </div>

          {errorKey && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 break-words"
            >
              {errorKey === 'members' ? t('errorNoMembers') : t('errorNoShifts')}
            </p>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {schedule ? t('reshuffleButton') : t('generateButton')}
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

        {/* Right column: shift schedule matrix + per-member shift counts */}
        <div className="lg:w-3/5 min-w-0 flex flex-col space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <h2 className="text-lg font-medium text-neutral-900 break-words" dir="auto">
              {t('resultsTitle')}
            </h2>
            {schedule && (
              <ResultToolbar
                getText={buildPlainText}
                getCsv={buildCsv}
                fileName={`shift_schedule_${schedule.days.length}_days`}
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
            <div className="flex-1 min-h-[280px] rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 flex flex-col items-center justify-center text-center space-y-2">
              <p className="text-sm sm:text-base text-neutral-600 max-w-md break-words" dir="auto">
                {t('emptyState')}
              </p>
              <p className="text-xs text-neutral-500 break-words" dir="auto">
                {t('emptyStateHint')}
              </p>
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              {/* Workload summary & per-member shift count badges */}
              <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-3.5 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <p className="text-sm font-medium text-primary-950 break-words" dir="auto">
                    {t('summaryLine', {
                      days: schedule.days.length,
                      shifts: schedule.shifts.length,
                      slots: schedule.assignedSlots,
                    })}
                  </p>
                  <span
                    dir="ltr"
                    className="inline-flex items-center rounded-full bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700 tabular-nums"
                  >
                    {schedule.minLoad === schedule.maxLoad
                      ? `${schedule.minLoad}`
                      : `${schedule.minLoad}–${schedule.maxLoad}`}
                    {` · Δ=${schedule.maxLoad - schedule.minLoad}`}
                  </span>
                </div>

                {/* Per-member total shifts badges */}
                <div className="space-y-1.5 min-w-0">
                  <span className="block text-xs font-medium text-primary-900/80" dir="auto">
                    {t('memberCountsLabel')}
                  </span>
                  <div className="flex flex-wrap gap-1.5 min-w-0">
                    {schedule.memberSummaries.map((summary, idx) => (
                      <span
                        key={summary.member.id}
                        className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${
                          MEMBER_ACCENTS[idx % MEMBER_ACCENTS.length]
                        }`}
                      >
                        <span className="truncate max-w-[120px]" dir="auto">
                          {summary.member.name}
                        </span>
                        <span dir="ltr" className="font-semibold tabular-nums">
                          {summary.totalShifts}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Optional feasibility notes */}
                {(schedule.totalDoubleShifts > 0 || schedule.unfilledSlots > 0) && (
                  <div className="space-y-1 pt-1 border-t border-primary-100 text-xs text-amber-800">
                    {schedule.totalDoubleShifts > 0 && (
                      <p dir="auto" className="break-words">
                        {t('doubleShiftNotice', { count: schedule.totalDoubleShifts })}
                      </p>
                    )}
                    {schedule.unfilledSlots > 0 && (
                      <p dir="auto" className="break-words">
                        {t('unfilledNotice', { count: schedule.unfilledSlots })}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* View switcher: Matrix Table (default) vs By Member */}
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <OptionToggle<ViewMode>
                  label={t('viewModeLabel')}
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: 'matrix', label: t('viewMatrix') },
                    { value: 'byMember', label: t('viewByMember') },
                  ]}
                />
              </div>

              {viewMode === 'matrix' ? (
                /* Primary View: Day × Shift Matrix Table */
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th
                          scope="col"
                          className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {t('tableColDay')}
                        </th>
                        {schedule.shifts.map((shift) => (
                          <th
                            key={shift.id}
                            scope="col"
                            className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                          >
                            <span dir="auto">{shift.name}</span>
                            <span
                              dir="ltr"
                              className="ms-1.5 text-xs font-normal text-neutral-500 tabular-nums"
                            >
                              ({shift.needed})
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {schedule.days.map((day) => (
                        <tr key={day.dayIndex} className="hover:bg-neutral-50/60">
                          <th
                            scope="row"
                            dir="auto"
                            className="px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap align-top"
                          >
                            {day.dayLabel}
                          </th>
                          {day.cells.map((cell) => (
                            <td
                              key={cell.shiftId}
                              className="px-3 py-2.5 text-start align-top min-w-[112px]"
                            >
                              <div className="flex flex-wrap gap-1.5">
                                {cell.assignees.map((person) => (
                                  <span
                                    key={person.id}
                                    dir="auto"
                                    className={`inline-block max-w-full rounded-md border px-2 py-0.5 text-xs font-medium break-words ${
                                      memberAccentMap.get(person.id) ?? MEMBER_ACCENTS[0]
                                    }`}
                                  >
                                    {person.name}
                                  </span>
                                ))}
                                {cell.unfilledCount > 0 && (
                                  <span
                                    dir="auto"
                                    className="inline-block rounded-md border border-dashed border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-800"
                                  >
                                    {t('unfilledBadge', { count: cell.unfilledCount })}
                                  </span>
                                )}
                              </div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Secondary View: Per-member cards */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                  {schedule.memberSummaries.map((summary, idx) => {
                    const accent = MEMBER_ACCENTS[idx % MEMBER_ACCENTS.length];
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
                            {t('shiftCountShort', { count: summary.totalShifts })}
                          </span>
                        </div>

                        {summary.assignments.length > 0 ? (
                          <ul className="space-y-1.5 text-xs sm:text-sm">
                            {summary.assignments.map((rec, rIdx) => (
                              <li
                                key={`${rec.dayIndex}-${rec.shiftId}-${rIdx}`}
                                className="flex items-start justify-between gap-2 rounded-lg bg-neutral-50 px-2.5 py-1.5 min-w-0"
                              >
                                <span className="shrink-0 font-medium text-neutral-500" dir="auto">
                                  {rec.dayLabel}
                                </span>
                                <span
                                  dir="auto"
                                  className="text-end font-medium text-neutral-800 break-words min-w-0"
                                >
                                  {rec.shiftName}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p
                            dir="auto"
                            className="rounded-lg bg-neutral-50 border border-dashed border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-500 italic"
                          >
                            {t('noShiftsAssigned')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
