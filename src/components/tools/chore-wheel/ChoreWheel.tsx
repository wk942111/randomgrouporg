'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { WheelFace } from '../spin-the-wheel/WheelFace';
import {
  PALETTE,
  buildSlices,
  landingRotation,
  pickSlice,
  splitGraphemes,
  type WheelOption,
  type WheelSlice,
} from '../spin-the-wheel/wheelUtils';
import {
  FREQUENCY_IDS,
  MAX_CHORES,
  MAX_PEOPLE,
  MIN_CHORES,
  PRESET_IDS,
  assignChores,
  formatScheduleCsv,
  formatScheduleText,
  formatSpinHistoryCsv,
  formatSpinHistoryText,
  parseDistinctLines,
  type ChoreAssignmentResult,
  type FrequencyId,
  type PresetId,
  type SpinAssignmentEntry,
} from './choreUtils';

type ToolMode = 'spin' | 'assign';

const STORAGE_KEY = 'choreWheel.state.v1';
const SAVE_PREF_KEY = 'choreWheel.saveEnabled';
const SPIN_DURATION_MS = 4000;
const SPIN_TURNS = 5;
const MAX_SPIN_HISTORY = 50;

interface SavedChoreState {
  peopleText: string;
  choresText: string;
  frequency: FrequencyId;
  removeDrawn: boolean;
  avoidRepeat: boolean;
  roundNumber: number;
  lastAssignmentMap: Record<string, string[]>;
}

interface UndoSnapshot {
  peopleText: string;
  choresText: string;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // 浏览器禁用本地存储时静默忽略
  }
}

function isValidFrequency(value: unknown): value is FrequencyId {
  return typeof value === 'string' && (FREQUENCY_IDS as readonly string[]).includes(value);
}

function parseSavedState(raw: string | null): SavedChoreState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedChoreState>;
    if (typeof parsed.peopleText !== 'string' || typeof parsed.choresText !== 'string') {
      return null;
    }
    const cleanMap: Record<string, string[]> = {};
    if (parsed.lastAssignmentMap && typeof parsed.lastAssignmentMap === 'object') {
      for (const [person, list] of Object.entries(parsed.lastAssignmentMap)) {
        if (Array.isArray(list)) {
          cleanMap[person] = list.filter((item): item is string => typeof item === 'string');
        }
      }
    }
    return {
      peopleText: parsed.peopleText,
      choresText: parsed.choresText,
      frequency: isValidFrequency(parsed.frequency) ? parsed.frequency : 'weekly',
      removeDrawn: typeof parsed.removeDrawn === 'boolean' ? parsed.removeDrawn : true,
      avoidRepeat: typeof parsed.avoidRepeat === 'boolean' ? parsed.avoidRepeat : true,
      roundNumber:
        typeof parsed.roundNumber === 'number' &&
        Number.isInteger(parsed.roundNumber) &&
        parsed.roundNumber >= 0
          ? parsed.roundNumber
          : 0,
      lastAssignmentMap: cleanMap,
    };
  } catch {
    return null;
  }
}

function resultSizeClass(label: string): string {
  const length = splitGraphemes(label, 51).length;
  if (length <= 16) return 'text-2xl sm:text-3xl';
  if (length <= 45) return 'text-xl sm:text-2xl';
  return 'text-base sm:text-lg';
}

export function ChoreWheel() {
  const t = useTranslations('tools.choreWheel.ui');

  const defaultPeople = t('presets.family.people');
  const defaultChores = t('presets.family.chores');

  const [mode, setMode] = useState<ToolMode>('spin');
  const [activePreset, setActivePreset] = useState<PresetId | null>('family');
  const [peopleText, setPeopleText] = useState(defaultPeople);
  const [choresText, setChoresText] = useState(defaultChores);
  const [frequency, setFrequency] = useState<FrequencyId>('weekly');
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);

  // 本地保存偏好（默认开启，但仅在用户主动编辑/排班后才写入，关闭时立即清空）
  const [saveLocally, setSaveLocally] = useState(true);
  const [hasSavedData, setHasSavedData] = useState(false);

  // 转盘模式状态
  const [removeDrawn, setRemoveDrawn] = useState(true);
  const [autoAdvancePerson, setAutoAdvancePerson] = useState(true);
  const [selectedPersonIndex, setSelectedPersonIndex] = useState<number>(0);
  const [drawnChores, setDrawnChores] = useState<string[]>([]);
  const [lingeringChore, setLingeringChore] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinAssignmentEntry | null>(null);
  const [spinHistory, setSpinHistory] = useState<SpinAssignmentEntry[]>([]);

  // 一键排班模式状态
  const [avoidRepeat, setAvoidRepeat] = useState(true);
  const [roundNumber, setRoundNumber] = useState(0);
  const [assignmentResult, setAssignmentResult] = useState<ChoreAssignmentResult | null>(null);
  const [previousAssignmentMap, setPreviousAssignmentMap] = useState<Record<string, string[]>>({});
  const [previousRoundNumber, setPreviousRoundNumber] = useState(0);

  const spinTimerRef = useRef<number>();
  const spinIdRef = useRef(0);
  const wheelPanelRef = useRef<HTMLDivElement>(null);
  const focusAfterSpinRef = useRef<HTMLElement | null>(null);

  const peopleParsed = useMemo(() => parseDistinctLines(peopleText, MAX_PEOPLE), [peopleText]);
  const choresParsed = useMemo(() => parseDistinctLines(choresText, MAX_CHORES), [choresText]);

  const wheelOptions = useMemo<WheelOption[]>(
    () =>
      choresParsed.items.map((label, index) => ({
        label,
        weight: 1,
        index,
      })),
    [choresParsed.items]
  );

  const activeWheelOptions = useMemo(
    () => wheelOptions.filter((option) => !drawnChores.includes(option.label)),
    [wheelOptions, drawnChores]
  );

  const shownSlices = useMemo(
    () =>
      buildSlices(
        wheelOptions.filter(
          (option) => !drawnChores.includes(option.label) || option.label === lingeringChore
        )
      ),
    [wheelOptions, drawnChores, lingeringChore]
  );

  // 选中的成员（-1 表示不指定成员，仅抽取任务）
  const effectivePersonIndex =
    selectedPersonIndex === -1
      ? -1
      : peopleParsed.items.length === 0
        ? -1
        : Math.min(selectedPersonIndex, peopleParsed.items.length - 1);

  const selectedPerson =
    effectivePersonIndex >= 0 ? peopleParsed.items[effectivePersonIndex] : null;

  const isWheelListValid =
    choresParsed.uniqueCount >= MIN_CHORES && !choresParsed.exceededLimit;
  const isAllDrawn = isWheelListValid && activeWheelOptions.length === 0;
  const canSpin = isWheelListValid && activeWheelOptions.length > 0 && !isSpinning;

  const isAssignListValid =
    peopleParsed.items.length >= 1 &&
    choresParsed.items.length >= 1 &&
    !peopleParsed.exceededLimit &&
    !choresParsed.exceededLimit;

  const persistIfEnabled = useCallback(
    (next: SavedChoreState, enabled = saveLocally) => {
      if (!enabled) return;
      writeStorage(STORAGE_KEY, JSON.stringify(next));
      setHasSavedData(true);
    },
    [saveLocally]
  );

  // 挂载后从 localStorage 恢复（避免 SSR 水合不一致）
  useEffect(() => {
    const pref = readStorage(SAVE_PREF_KEY);
    if (pref === '0') {
      setSaveLocally(false);
      return;
    }
    const saved = parseSavedState(readStorage(STORAGE_KEY));
    if (saved) {
      setPeopleText(saved.peopleText);
      setChoresText(saved.choresText);
      setFrequency(saved.frequency);
      setRemoveDrawn(saved.removeDrawn);
      setAvoidRepeat(saved.avoidRepeat);
      setRoundNumber(saved.roundNumber);
      setPreviousAssignmentMap(saved.lastAssignmentMap);
      setPreviousRoundNumber(saved.roundNumber);
      setActivePreset(null);
      setHasSavedData(true);
    }
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(spinTimerRef.current);
    };
  }, []);

  // 转动结束后恢复键盘焦点
  useEffect(() => {
    if (isSpinning) return;
    const target = focusAfterSpinRef.current;
    focusAfterSpinRef.current = null;
    if (target && (document.activeElement === document.body || document.activeElement === null)) {
      target.focus({ preventScroll: true });
    }
  }, [isSpinning]);

  const buildSnapshot = (overrides?: Partial<SavedChoreState>): SavedChoreState => ({
    peopleText,
    choresText,
    frequency,
    removeDrawn,
    avoidRepeat,
    roundNumber,
    lastAssignmentMap: assignmentResult?.assignmentMap ?? previousAssignmentMap,
    ...overrides,
  });

  const handlePeopleChange = (next: string) => {
    if (isSpinning) return;
    setPeopleText(next);
    setActivePreset(null);
    setUndoSnapshot(null);
    persistIfEnabled(buildSnapshot({ peopleText: next }));
  };

  const handleChoresChange = (next: string) => {
    if (isSpinning) return;
    setChoresText(next);
    setActivePreset(null);
    setUndoSnapshot(null);
    setLingeringChore(null);
    setSpinResult(null);
    const validLabels = new Set(parseDistinctLines(next, MAX_CHORES).items);
    setDrawnChores((current) => current.filter((label) => validLabels.has(label)));
    persistIfEnabled(buildSnapshot({ choresText: next }));
  };

  const handleApplyPreset = (presetId: PresetId) => {
    if (isSpinning) return;
    const nextPeople = t(`presets.${presetId}.people`);
    const nextChores = t(`presets.${presetId}.chores`);
    const hadChanges = peopleText !== nextPeople || choresText !== nextChores;
    if (hadChanges && (peopleText.trim() || choresText.trim())) {
      setUndoSnapshot({ peopleText, choresText });
    }
    window.clearTimeout(spinTimerRef.current);
    setIsSpinning(false);
    setActivePreset(presetId);
    setPeopleText(nextPeople);
    setChoresText(nextChores);
    setSelectedPersonIndex(0);
    setDrawnChores([]);
    setLingeringChore(null);
    setSpinResult(null);
    setSpinHistory([]);
    setAssignmentResult(null);
    setRoundNumber(0);
    setPreviousAssignmentMap({});
    setPreviousRoundNumber(0);
    persistIfEnabled(
      buildSnapshot({
        peopleText: nextPeople,
        choresText: nextChores,
        roundNumber: 0,
        lastAssignmentMap: {},
      })
    );
  };

  const handleUndoReplace = () => {
    if (!undoSnapshot || isSpinning) return;
    const { peopleText: prevPeople, choresText: prevChores } = undoSnapshot;
    setPeopleText(prevPeople);
    setChoresText(prevChores);
    setUndoSnapshot(null);
    setActivePreset(null);
    setDrawnChores([]);
    setLingeringChore(null);
    setSpinResult(null);
    persistIfEnabled(buildSnapshot({ peopleText: prevPeople, choresText: prevChores }));
  };

  const handleClearLists = () => {
    if (isSpinning) return;
    if (peopleText.trim() || choresText.trim()) {
      setUndoSnapshot({ peopleText, choresText });
    }
    setPeopleText('');
    setChoresText('');
    setActivePreset(null);
    setDrawnChores([]);
    setLingeringChore(null);
    setSpinResult(null);
    setAssignmentResult(null);
    persistIfEnabled(buildSnapshot({ peopleText: '', choresText: '' }));
  };

  const handleFrequencyChange = (next: FrequencyId) => {
    setFrequency(next);
    persistIfEnabled(buildSnapshot({ frequency: next }));
  };

  const handleRemoveDrawnToggle = (checked: boolean) => {
    setRemoveDrawn(checked);
    if (!checked) {
      setDrawnChores([]);
      setLingeringChore(null);
    }
    persistIfEnabled(buildSnapshot({ removeDrawn: checked }));
  };

  const handleAvoidRepeatToggle = (checked: boolean) => {
    setAvoidRepeat(checked);
    persistIfEnabled(buildSnapshot({ avoidRepeat: checked }));
  };

  const handleSaveLocallyToggle = (checked: boolean) => {
    setSaveLocally(checked);
    writeStorage(SAVE_PREF_KEY, checked ? '1' : '0');
    if (checked) {
      persistIfEnabled(buildSnapshot(), true);
    } else {
      writeStorage(STORAGE_KEY, null);
      setHasSavedData(false);
    }
  };

  const handleClearSavedData = () => {
    writeStorage(STORAGE_KEY, null);
    setHasSavedData(false);
    setPreviousAssignmentMap({});
    setPreviousRoundNumber(0);
    setRoundNumber(0);
    setAssignmentResult(null);
  };

  const finishSpin = (slice: WheelSlice, finalRotation: number, assignee: string | null) => {
    window.clearTimeout(spinTimerRef.current);
    setIsSpinning(false);
    setRotation(finalRotation);
    spinIdRef.current += 1;
    const entry: SpinAssignmentEntry = {
      id: spinIdRef.current,
      person: assignee,
      chore: slice.label,
      color: slice.color,
    };
    setSpinResult(entry);
    setSpinHistory((current) => [entry, ...current].slice(0, MAX_SPIN_HISTORY));

    if (removeDrawn) {
      setDrawnChores((current) => [...current, slice.label]);
      setLingeringChore(slice.label);
    }

    if (autoAdvancePerson && effectivePersonIndex >= 0 && peopleParsed.items.length > 1) {
      setSelectedPersonIndex((effectivePersonIndex + 1) % peopleParsed.items.length);
    }
  };

  const handleSpin = () => {
    if (!canSpin) return;
    const slice = pickSlice(buildSlices(activeWheelOptions));
    const finalRotation = landingRotation(slice);
    const assignee = selectedPerson;
    setLingeringChore(null);

    if (prefersReducedMotion()) {
      finishSpin(slice, finalRotation, assignee);
      return;
    }

    const focused = document.activeElement;
    focusAfterSpinRef.current =
      focused instanceof HTMLElement && wheelPanelRef.current?.contains(focused) ? focused : null;
    setSpinResult(null);
    setIsSpinning(true);
    setRotation(
      rotation + SPIN_TURNS * 360 + ((((finalRotation - rotation) % 360) + 360) % 360)
    );
    spinTimerRef.current = window.setTimeout(
      () => finishSpin(slice, finalRotation, assignee),
      SPIN_DURATION_MS + 50
    );
  };

  const handleRestoreChores = () => {
    setDrawnChores([]);
    setLingeringChore(null);
  };

  const handleAssignAll = () => {
    if (!isAssignListValid) return;
    const baselineMap = assignmentResult?.assignmentMap ?? previousAssignmentMap;
    const baselineRound = assignmentResult ? roundNumber : previousRoundNumber;
    const nextResult = assignChores(peopleParsed.items, choresParsed.items, {
      previousMap: Object.keys(baselineMap).length > 0 ? baselineMap : undefined,
      avoidRepeat,
    });
    const nextRound = roundNumber + 1;

    setPreviousAssignmentMap(baselineMap);
    setPreviousRoundNumber(baselineRound);
    setAssignmentResult(nextResult);
    setRoundNumber(nextRound);

    persistIfEnabled(
      buildSnapshot({
        roundNumber: nextRound,
        lastAssignmentMap: nextResult.assignmentMap,
      })
    );
  };

  const handleResetRotation = () => {
    setAssignmentResult(null);
    setPreviousAssignmentMap({});
    setPreviousRoundNumber(0);
    setRoundNumber(0);
    persistIfEnabled(
      buildSnapshot({
        roundNumber: 0,
        lastAssignmentMap: {},
      })
    );
  };

  const frequencyLabel = t(`frequencies.${frequency}`);
  const hasBaselinePrevious = Object.keys(previousAssignmentMap).length > 0;

  const scheduleExportLabels = useMemo(
    () => ({
      headerLine: t('exportScheduleHeader', {
        round: Math.max(roundNumber, 1),
        frequency: frequencyLabel,
      }),
      frequencyLabel,
      roundLabel: t('roundBadge', { round: Math.max(roundNumber, 1) }),
      offDutyLabel: t('offDutyLabel'),
      csvPersonHeader: t('csvPersonHeader'),
      csvChoreHeader: t('csvChoreHeader'),
      csvFrequencyHeader: t('csvFrequencyHeader'),
      csvRoundHeader: t('csvRoundHeader'),
    }),
    [frequencyLabel, roundNumber, t]
  );

  const spinExportLabels = useMemo(
    () => ({
      headerLine: t('exportSpinHeader', { frequency: frequencyLabel }),
      frequencyLabel,
      unassignedPersonLabel: t('unassignedPerson'),
      spinNumberTemplate: (index: number) => t('spinNumberLabel', { number: index }),
      csvPersonHeader: t('csvPersonHeader'),
      csvChoreHeader: t('csvChoreHeader'),
      csvFrequencyHeader: t('csvFrequencyHeader'),
      csvRoundHeader: t('csvRoundHeader'),
    }),
    [frequencyLabel, t]
  );

  const toolbarLabels = {
    copy: t('copyButton'),
    copied: t('copiedButton'),
    exportTxt: t('exportTxtButton'),
    exportCsv: t('exportCsvButton'),
  };

  const peopleValidationError = peopleParsed.exceededLimit
    ? t('errorMaxPeople', { max: MAX_PEOPLE })
    : mode === 'assign' && peopleParsed.items.length === 0
      ? t('errorMinPeople')
      : null;

  const choresValidationError = choresParsed.exceededLimit
    ? t('errorMaxChores', { max: MAX_CHORES })
    : mode === 'spin' && choresParsed.uniqueCount < MIN_CHORES
      ? t('errorMinWheelChores', { min: MIN_CHORES })
      : mode === 'assign' && choresParsed.items.length === 0
        ? t('errorMinAssignChores')
        : null;

  const balanceSummary = useMemo(() => {
    if (!assignmentResult) return '';
    if (assignmentResult.minPerPerson === assignmentResult.maxPerPerson) {
      return t('balanceSummaryExact', {
        chores: choresParsed.items.length,
        people: peopleParsed.items.length,
        each: assignmentResult.minPerPerson,
      });
    }
    return t('balanceSummaryRange', {
      chores: choresParsed.items.length,
      people: peopleParsed.items.length,
      min: assignmentResult.minPerPerson,
      max: assignmentResult.maxPerPerson,
    });
  }, [assignmentResult, choresParsed.items.length, peopleParsed.items.length, t]);

  return (
    <div className="card p-4 sm:p-6 bg-white">
      {/* 顶部：模式切换 + 4 套开箱即用预设 */}
      <div className="flex flex-col gap-4 border-b border-neutral-100 pb-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <OptionToggle<ToolMode>
            label={t('modeLabel')}
            value={mode}
            onChange={(nextMode) => {
              if (!isSpinning) setMode(nextMode);
            }}
            options={[
              { value: 'spin', label: t('modeSpin') },
              { value: 'assign', label: t('modeAssign') },
            ]}
          />

          <div className="min-w-0">
            <p className="text-sm font-medium text-neutral-700 mb-2">{t('presetsLabel')}</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_IDS.map((presetId) => {
                const isActive = activePreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    disabled={isSpinning}
                    aria-pressed={isActive}
                    onClick={() => handleApplyPreset(presetId)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                      isActive
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-neutral-50'
                    }`}
                  >
                    {t(`presets.${presetId}.label`)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {undoSnapshot && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary-100 bg-primary-50/70 px-3 py-2 text-sm text-primary-900"
          >
            <span>{t('listReplacedNotice')}</span>
            <button
              type="button"
              onClick={handleUndoReplace}
              className="font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800"
            >
              {t('undoButton')}
            </button>
          </div>
        )}
      </div>

      {/* 主体：桌面端设置在左 lg:w-2/5，结果/转盘在右 lg:w-3/5；转盘模式在手机上先显示转盘 */}
      <div
        className={`flex flex-col gap-8 ${
          mode === 'spin' ? 'lg:flex-row-reverse' : 'lg:flex-row'
        }`}
      >
        {/* 结果与交互面板（转盘模式中在 DOM 前方，桌面端通过 row-reverse 居右） */}
        {mode === 'spin' && (
          <div ref={wheelPanelRef} className="lg:w-3/5 min-w-0 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-medium text-neutral-900">{t('wheelHeading')}</h2>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                  {t('remainingChoresBadge', {
                    remaining: activeWheelOptions.length,
                    total: wheelOptions.length,
                  })}
                </span>
              </div>
              {drawnChores.length > 0 && (
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleRestoreChores}
                  className="btn btn-secondary text-sm py-1.5 px-3 disabled:opacity-60"
                >
                  {t('restoreChoresButton')}
                </button>
              )}
            </div>

            {/* 成员快速选择条：点击为指定成员抽任务 */}
            {peopleParsed.items.length > 0 && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                    {t('spinningForLabel')}
                  </span>
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={() => setSelectedPersonIndex(-1)}
                    className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                      effectivePersonIndex === -1
                        ? 'bg-neutral-800 text-white'
                        : 'text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {t('anyoneOption')}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {peopleParsed.items.map((person, index) => {
                    const isSelected = effectivePersonIndex === index;
                    return (
                      <button
                        key={person}
                        type="button"
                        disabled={isSpinning}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedPersonIndex(index)}
                        dir="auto"
                        className={`max-w-full truncate rounded-full px-3 py-1 text-sm font-medium transition-colors disabled:opacity-60 ${
                          isSelected
                            ? 'bg-primary-600 text-white shadow-sm'
                            : 'bg-white text-neutral-700 border border-neutral-200 hover:border-primary-300'
                        }`}
                      >
                        {person}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SVG 彩色转盘（整个盘面可点击，指针固定物理右侧 3 点钟方向以兼容 LTR/RTL） */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={!canSpin}
              aria-label={t('wheelAriaLabel')}
              className={`relative mx-auto block aspect-square w-full max-w-[400px] shrink-0 rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-300 ${
                isSpinning ? 'cursor-wait' : canSpin ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              <span className="absolute inset-0 block overflow-hidden rounded-full shadow-md">
                <span
                  className="block h-full w-full"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: isSpinning
                      ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.15, 0.65, 0.1, 1)`
                      : 'none',
                    willChange: isSpinning ? 'transform' : undefined,
                  }}
                >
                  <WheelFace slices={shownSlices} removedLabel={lingeringChore} />
                </span>
              </span>

              {/* 中央旋转图标 */}
              <span
                className={`absolute left-1/2 top-1/2 flex h-[17%] w-[17%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-neutral-800 bg-white shadow ${
                  canSpin ? 'text-primary-600' : 'text-neutral-300'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3/5 w-3/5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 12a8 8 0 11-2.6-5.9M20 3v5h-5" />
                </svg>
              </span>

              {/* 物理 3 点钟方向指针 */}
              <svg
                viewBox="0 0 34 30"
                className="absolute -right-[2.5%] top-1/2 w-[10%] -translate-y-1/2 drop-shadow"
                aria-hidden="true"
              >
                <path
                  d="M31 3 V27 L3 15 Z"
                  className="fill-neutral-900 stroke-white"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* 主抽取按钮 */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSpin}
                disabled={!canSpin}
                className="btn btn-primary w-full sm:w-auto min-w-[200px] disabled:opacity-50"
              >
                {isSpinning
                  ? t('spinningButton')
                  : selectedPerson
                    ? t('spinForPersonButton', { person: selectedPerson })
                    : t('spinButton')}
              </button>
              {isAllDrawn && (
                <button
                  type="button"
                  onClick={handleRestoreChores}
                  className="btn btn-secondary w-full sm:w-auto"
                >
                  {t('restoreChoresButton')}
                </button>
              )}
            </div>

            {/* 抽取结果高亮横幅 */}
            <div
              className={`flex min-h-[108px] flex-col items-center justify-center rounded-xl p-4 text-center ${
                spinResult ? PALETTE[spinResult.color].banner : 'bg-neutral-50 border border-neutral-200'
              }`}
              aria-live="polite"
              aria-atomic="true"
              aria-busy={isSpinning}
            >
              {spinResult ? (
                <div key={spinResult.id} className="w-full min-w-0">
                  <p className="text-sm font-medium opacity-90 mb-1" dir="auto">
                    {spinResult.person
                      ? t('spinResultForPerson', { person: spinResult.person })
                      : t('spinResultLabel')}
                  </p>
                  <p
                    dir="auto"
                    className={`font-bold leading-snug break-words ${resultSizeClass(spinResult.chore)}`}
                  >
                    {spinResult.chore}
                  </p>
                </div>
              ) : isAllDrawn ? (
                <p className="text-sm font-medium text-neutral-700">{t('allDrawnMessage')}</p>
              ) : (
                <p className="text-sm text-neutral-500">
                  {isSpinning ? t('spinningHint') : t('readyToSpinHint')}
                </p>
              )}
            </div>

            {/* 本轮抽取记录 + 复制/导出 */}
            {spinHistory.length > 0 && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-neutral-900">
                    {t('spinLogHeading', { count: spinHistory.length })}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <ResultToolbar
                      fileName="chore_wheel_spins"
                      getText={() => formatSpinHistoryText(spinHistory, spinExportLabels)}
                      getCsv={() => formatSpinHistoryCsv(spinHistory, spinExportLabels)}
                      labels={toolbarLabels}
                    />
                    <button
                      type="button"
                      onClick={() => setSpinHistory([])}
                      className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline underline-offset-2 px-1"
                    >
                      {t('clearLogButton')}
                    </button>
                  </div>
                </div>
                <ol className="space-y-2 max-h-64 overflow-y-auto pe-1">
                  {spinHistory.map((entry, idx) => (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-neutral-200 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-mono text-neutral-400 shrink-0">
                          #{spinHistory.length - idx}
                        </span>
                        <span
                          dir="auto"
                          className="font-semibold text-neutral-900 break-words"
                        >
                          {entry.person ?? t('unassignedPerson')}
                        </span>
                      </div>
                      <span
                        dir="auto"
                        className="rounded-md bg-primary-50 px-2.5 py-0.5 text-primary-800 font-medium break-words"
                      >
                        {entry.chore}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* 设置与名单编辑列（桌面端始终居左 lg:w-2/5） */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* 成员名单 */}
          <div className="space-y-1.5">
            <NameListInput
              label={t('peopleInputLabel')}
              value={peopleText}
              onChange={handlePeopleChange}
              placeholder={t('peoplePlaceholder')}
              countLabel={t('peopleCount', { count: peopleParsed.items.length })}
              minHeightClass="min-h-[120px]"
            />
            {peopleValidationError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {peopleValidationError}
              </p>
            )}
          </div>

          {/* 家务/值日清单 */}
          <div className="space-y-1.5">
            <NameListInput
              label={t('choresInputLabel')}
              value={choresText}
              onChange={handleChoresChange}
              placeholder={t('choresPlaceholder')}
              countLabel={t('choresCount', { count: choresParsed.items.length })}
              minHeightClass="min-h-[168px]"
            />
            {choresValidationError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {choresValidationError}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-neutral-500">
              <span>{t('onePerLineHint')}</span>
              <button
                type="button"
                disabled={isSpinning || (!peopleText.trim() && !choresText.trim())}
                onClick={handleClearLists}
                className="font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-2 disabled:opacity-40"
              >
                {t('clearListsButton')}
              </button>
            </div>
          </div>

          {/* 周期标签（用于排班表头与 TXT/CSV 导出） */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-neutral-700">
              {t('frequencyLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FREQUENCY_IDS.map((freqId) => {
                const isSelected = frequency === freqId;
                return (
                  <button
                    key={freqId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleFrequencyChange(freqId)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                    }`}
                  >
                    {t(`frequencies.${freqId}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 模式专属开关 */}
          <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-sm">
            {mode === 'spin' ? (
              <>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={removeDrawn}
                    disabled={isSpinning}
                    onChange={(event) => handleRemoveDrawnToggle(event.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-neutral-700 leading-snug">
                    {t('removeDrawnLabel')}
                  </span>
                </label>
                {peopleParsed.items.length > 1 && (
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoAdvancePerson}
                      disabled={isSpinning}
                      onChange={(event) => setAutoAdvancePerson(event.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-neutral-700 leading-snug">
                      {t('autoAdvanceLabel')}
                    </span>
                  </label>
                )}
              </>
            ) : (
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={avoidRepeat}
                  onChange={(event) => handleAvoidRepeatToggle(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-neutral-700 leading-snug">
                  <span className="font-medium text-neutral-900">{t('avoidRepeatLabel')}</span>
                  <span className="block text-xs text-neutral-500 mt-0.5">
                    {t('avoidRepeatHint')}
                  </span>
                </span>
              </label>
            )}

            <div className="border-t border-neutral-200 pt-3 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={saveLocally}
                  onChange={(event) => handleSaveLocallyToggle(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-xs text-neutral-600 leading-snug">
                  {t('saveLocallyLabel')}
                </span>
              </label>
              {hasSavedData && (
                <button
                  type="button"
                  onClick={handleClearSavedData}
                  className="text-xs font-medium text-neutral-500 hover:text-red-600 underline underline-offset-2 shrink-0"
                >
                  {t('clearSavedButton')}
                </button>
              )}
            </div>
          </div>

          {/* 一键排班模式主按钮放在设置区底部（手机端触手可及） */}
          {mode === 'assign' && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!isAssignListValid}
                onClick={handleAssignAll}
                className="btn btn-primary flex-1 disabled:opacity-50"
              >
                {roundNumber > 0 ? t('nextRoundButton') : t('assignAllButton')}
              </button>
              {roundNumber > 0 && (
                <button
                  type="button"
                  onClick={handleResetRotation}
                  className="btn btn-secondary text-sm px-4"
                >
                  {t('resetRotationButton')}
                </button>
              )}
            </div>
          )}
        </div>

        {/* 一键公平排班结果列（桌面端居右 lg:w-3/5） */}
        {mode === 'assign' && (
          <div className="lg:w-3/5 min-w-0 flex flex-col gap-4" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h2 className="text-lg font-medium text-neutral-900">{t('scheduleHeading')}</h2>
                {roundNumber > 0 && (
                  <span className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                    {t('roundBadge', { round: roundNumber })} · {frequencyLabel}
                  </span>
                )}
              </div>

              {assignmentResult && assignmentResult.assignments.length > 0 && (
                <ResultToolbar
                  fileName={`chore_schedule_round_${roundNumber}`}
                  getText={() =>
                    formatScheduleText(assignmentResult.assignments, scheduleExportLabels)
                  }
                  getCsv={() =>
                    formatScheduleCsv(assignmentResult.assignments, scheduleExportLabels)
                  }
                  labels={toolbarLabels}
                />
              )}
            </div>

            {assignmentResult ? (
              <>
                {/* 公平性与轮换状态提示 */}
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm space-y-1.5">
                  <p className="font-medium text-neutral-800">{balanceSummary}</p>
                  {hasBaselinePrevious && avoidRepeat && (
                    <p
                      className={`text-xs font-medium ${
                        assignmentResult.avoidedAllRepeats
                          ? 'text-accent-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {assignmentResult.avoidedAllRepeats
                        ? t('noRepeatsStatus', {
                            previousRound: Math.max(previousRoundNumber, 1),
                          })
                        : t('someRepeatsStatus', { count: assignmentResult.totalRepeats })}
                    </p>
                  )}
                </div>

                {/* 成员排班卡片网格 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {assignmentResult.assignments.map((entry, idx) => {
                    const repeatedSet = new Set(entry.repeatedChores);
                    const accentBar = PALETTE[idx % PALETTE.length].banner;
                    return (
                      <div
                        key={entry.person}
                        className="rounded-xl border border-neutral-200 bg-white overflow-hidden shadow-sm min-w-0 flex flex-col"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50 px-4 py-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`h-2.5 w-2.5 rounded-full shrink-0 ${accentBar.split(' ')[0]}`}
                              aria-hidden="true"
                            />
                            <h3
                              dir="auto"
                              className="font-semibold text-neutral-900 truncate"
                            >
                              {entry.person}
                            </h3>
                          </div>
                          <span className="rounded-full bg-white border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600 shrink-0">
                            {t('assignedCountBadge', { count: entry.chores.length })}
                          </span>
                        </div>

                        <div className="p-4 flex-1">
                          {entry.chores.length === 0 ? (
                            <p className="text-sm text-neutral-500 italic">
                              {t('offDutyLabel')}
                            </p>
                          ) : (
                            <ul className="space-y-2">
                              {entry.chores.map((chore) => {
                                const isRepeated = repeatedSet.has(chore);
                                return (
                                  <li
                                    key={chore}
                                    className="flex items-start justify-between gap-2 text-sm text-neutral-800"
                                  >
                                    <span dir="auto" className="break-words min-w-0">
                                      {chore}
                                    </span>
                                    {isRepeated && (
                                      <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                                        {t('repeatedTag')}
                                      </span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 上一轮对比折叠区 */}
                {hasBaselinePrevious && (
                  <details className="rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 text-sm">
                    <summary className="cursor-pointer font-medium text-neutral-700 hover:text-neutral-900">
                      {t('previousRoundSummary', {
                        round: Math.max(previousRoundNumber, 1),
                      })}
                    </summary>
                    <ul className="mt-3 space-y-1.5 text-xs text-neutral-600 border-t border-neutral-200 pt-3">
                      {Object.entries(previousAssignmentMap).map(([person, chores]) => (
                        <li key={person} dir="auto" className="break-words">
                          <span className="font-semibold text-neutral-800">{person}:</span>{' '}
                          {chores.length > 0 ? chores.join(', ') : t('offDutyLabel')}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </>
            ) : (
              <div className="flex flex-1 min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 p-6 text-center space-y-3">
                <p className="text-base font-medium text-neutral-800">
                  {t('emptyScheduleTitle')}
                </p>
                <p className="text-sm text-neutral-500 max-w-md">
                  {t('emptyScheduleDescription')}
                </p>
                {hasBaselinePrevious && (
                  <p className="text-xs font-medium text-primary-700 bg-primary-50 border border-primary-100 rounded-lg px-3 py-1.5">
                    {t('savedHistoryReadyNotice', {
                      round: Math.max(previousRoundNumber, 1),
                    })}
                  </p>
                )}
                <button
                  type="button"
                  disabled={!isAssignListValid}
                  onClick={handleAssignAll}
                  className="btn btn-primary disabled:opacity-50"
                >
                  {roundNumber > 0 ? t('nextRoundButton') : t('assignAllButton')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
