'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import { copyText, downloadText } from '@/utils/download';
import {
  cloneWildMagicTable,
  computeDistribution,
  parseImportedTableJson,
  type SurgeCategory,
  type SurgeDuration,
  type TablePresetId,
  type WildMagicEntry,
} from './wildMagicTables';

interface SurgeLogItem {
  id: number;
  preset: TablePresetId;
  roll: number;
  triggeredByD20?: {
    d20: number;
    threshold: number;
  };
  entry: WildMagicEntry;
}

interface SurgeCheckFeedback {
  d20: number;
  thresholdUsed: number;
  triggered: boolean;
  nextThreshold: number;
}

type CategoryFilter = 'all' | SurgeCategory;

const PRESET_IDS: readonly TablePresetId[] = ['classic', 'whimsical', 'chaos'];
const CATEGORIES: readonly SurgeCategory[] = ['buff', 'whimsy', 'neutral', 'risk'];
const DURATIONS: readonly SurgeDuration[] = [
  'instant',
  'oneRound',
  'oneMinute',
  'tenMinutes',
  'oneHour',
  'untilRest',
];
const STORAGE_KEY = 'rg_dnd_wild_magic_custom_tables_v1';
const MAX_HISTORY = 20;

const CATEGORY_BADGE_STYLES: Record<SurgeCategory, string> = {
  buff: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  whimsy: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  neutral: 'bg-sky-50 text-sky-700 border-sky-200',
  risk: 'bg-rose-50 text-rose-700 border-rose-200',
};

const CATEGORY_BAR_STYLES: Record<SurgeCategory, string> = {
  buff: 'bg-emerald-500',
  whimsy: 'bg-fuchsia-500',
  neutral: 'bg-sky-500',
  risk: 'bg-rose-500',
};

function createInitialTables(): Record<TablePresetId, WildMagicEntry[]> {
  return {
    classic: cloneWildMagicTable('classic'),
    whimsical: cloneWildMagicTable('whimsical'),
    chaos: cloneWildMagicTable('chaos'),
  };
}

export function DndWildMagicTable() {
  const t = useTranslations('tools.dndWildMagicTable.ui');

  const [activePreset, setActivePreset] = useState<TablePresetId>('classic');
  const [tables, setTables] = useState<Record<TablePresetId, WildMagicEntry[]>>(createInitialTables);
  const [customizedPresets, setCustomizedPresets] = useState<Record<TablePresetId, boolean>>({
    classic: false,
    whimsical: false,
    chaos: false,
  });

  // Deterministic SSR initial state (no random calls during initial render)
  const [currentRoll, setCurrentRoll] = useState<number | null>(null);
  const [currentTriggerD20, setCurrentTriggerD20] = useState<{
    d20: number;
    threshold: number;
  } | null>(null);
  const [surgeThreshold, setSurgeThreshold] = useState<number>(1);
  const [escalating, setEscalating] = useState<boolean>(false);
  const [lastCheck, setLastCheck] = useState<SurgeCheckFeedback | null>(null);

  const [history, setHistory] = useState<SurgeLogItem[]>([]);
  const nextLogIdRef = useRef<number>(1);

  // Copy states
  const [copiedCurrent, setCopiedCurrent] = useState<boolean>(false);
  const [copiedLogId, setCopiedLogId] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);

  // Full 1–100 table browser & inline editor states
  const [showTableBrowser, setShowTableBrowser] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [editingRoll, setEditingRoll] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editEffect, setEditEffect] = useState<string>('');
  const [editCategory, setEditCategory] = useState<SurgeCategory>('neutral');
  const [editDuration, setEditDuration] = useState<SurgeDuration>('instant');

  // JSON import/export panel states
  const [showImportPanel, setShowImportPanel] = useState<boolean>(false);
  const [importText, setImportText] = useState<string>('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Hydrate optional saved custom edits from localStorage after mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return;

      const record = parsed as Partial<Record<TablePresetId, unknown>>;
      const restoredTables = createInitialTables();
      const restoredFlags: Record<TablePresetId, boolean> = {
        classic: false,
        whimsical: false,
        chaos: false,
      };

      for (const preset of PRESET_IDS) {
        if (!record[preset]) continue;
        const result = parseImportedTableJson(JSON.stringify(record[preset]));
        if (result.ok && result.entries) {
          restoredTables[preset] = result.entries;
          restoredFlags[preset] = true;
        }
      }

      setTables(restoredTables);
      setCustomizedPresets(restoredFlags);
    } catch {
      // Ignore storage access or malformed storage data safely
    }
  }, []);

  const persistCustomTable = (
    nextTables: Record<TablePresetId, WildMagicEntry[]>,
    nextFlags: Record<TablePresetId, boolean>
  ) => {
    try {
      const payload: Partial<Record<TablePresetId, WildMagicEntry[]>> = {};
      for (const preset of PRESET_IDS) {
        if (nextFlags[preset]) {
          payload[preset] = nextTables[preset];
        }
      }
      if (Object.keys(payload).length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const activeEntries = tables[activePreset];
  const activeDistribution = useMemo(() => computeDistribution(activeEntries), [activeEntries]);

  const activeEntry: WildMagicEntry = useMemo(() => {
    const idx = currentRoll !== null ? currentRoll - 1 : 0;
    return activeEntries[idx] ?? activeEntries[0];
  }, [activeEntries, currentRoll]);

  const historyStats = useMemo(() => {
    const counts: Record<SurgeCategory, number> = { buff: 0, whimsy: 0, neutral: 0, risk: 0 };
    for (const item of history) {
      counts[item.entry.category] += 1;
    }
    return counts;
  }, [history]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeEntries.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.roll).includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.effect.toLowerCase().includes(q)
      );
    });
  }, [activeEntries, categoryFilter, searchQuery]);

  const getCategoryLabel = (cat: SurgeCategory): string => t(`categories.${cat}`);
  const getDurationLabel = (dur: SurgeDuration): string => t(`durations.${dur}`);
  const getPresetLabel = (preset: TablePresetId): string => t(`presets.${preset}.name`);

  const recordSurgeRoll = (
    rollNumber: number,
    d20Trigger?: { d20: number; threshold: number }
  ) => {
    const entry = activeEntries[rollNumber - 1] ?? activeEntries[0];
    setCurrentRoll(rollNumber);
    setCurrentTriggerD20(d20Trigger ?? null);

    const logItem: SurgeLogItem = {
      id: nextLogIdRef.current++,
      preset: activePreset,
      roll: rollNumber,
      triggeredByD20: d20Trigger,
      entry: { ...entry },
    };
    setHistory((prev) => [logItem, ...prev].slice(0, MAX_HISTORY));
  };

  const handleRollD100 = () => {
    const roll = randomInt(100) + 1;
    setLastCheck(null);
    recordSurgeRoll(roll);
  };

  const handleSurgeCheckD20 = () => {
    const d20 = randomInt(20) + 1;
    const thresholdUsed = surgeThreshold;
    const triggered = d20 <= thresholdUsed;

    if (triggered) {
      const nextThreshold = escalating ? 1 : thresholdUsed;
      setSurgeThreshold(nextThreshold);
      setLastCheck({ d20, thresholdUsed, triggered: true, nextThreshold });
      const roll = randomInt(100) + 1;
      recordSurgeRoll(roll, { d20, threshold: thresholdUsed });
    } else {
      const nextThreshold = escalating ? Math.min(20, thresholdUsed + 1) : thresholdUsed;
      setSurgeThreshold(nextThreshold);
      setLastCheck({ d20, thresholdUsed, triggered: false, nextThreshold });
    }
  };

  const handlePresetChange = (preset: TablePresetId) => {
    setActivePreset(preset);
    setEditingRoll(null);
    setImportStatus(null);
  };

  const formatEntryText = (
    entry: WildMagicEntry,
    preset: TablePresetId,
    d20Trigger?: { d20: number; threshold: number }
  ) => {
    const triggerPrefix = d20Trigger
      ? `[d20: ${d20Trigger.d20} <= ${d20Trigger.threshold}] `
      : '';
    return `${triggerPrefix}#${entry.roll} (${getPresetLabel(preset)}) — ${entry.title} [${getCategoryLabel(entry.category)} · ${getDurationLabel(entry.duration)}]: ${entry.effect}`;
  };

  const handleCopyCurrent = async () => {
    const text = formatEntryText(activeEntry, activePreset, currentTriggerD20 ?? undefined);
    const ok = await copyText(text);
    if (ok) {
      setCopiedCurrent(true);
      window.setTimeout(() => setCopiedCurrent(false), 1800);
    }
  };

  const handleCopyLogItem = async (item: SurgeLogItem) => {
    const text = formatEntryText(item.entry, item.preset, item.triggeredByD20);
    const ok = await copyText(text);
    if (ok) {
      setCopiedLogId(item.id);
      window.setTimeout(() => setCopiedLogId(null), 1800);
    }
  };

  const handleCopyAllHistory = async () => {
    if (history.length === 0) return;
    const lines = history.map((item, idx) => {
      return `${idx + 1}. ${formatEntryText(item.entry, item.preset, item.triggeredByD20)}`;
    });
    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const handleStartEdit = (entry: WildMagicEntry) => {
    setEditingRoll(entry.roll);
    setEditTitle(entry.title);
    setEditEffect(entry.effect);
    setEditCategory(entry.category);
    setEditDuration(entry.duration);
  };

  const handleSaveEdit = () => {
    if (editingRoll === null) return;
    const cleanTitle = editTitle.trim();
    const cleanEffect = editEffect.trim();
    if (!cleanTitle || !cleanEffect) return;

    const updatedList = activeEntries.map((item) =>
      item.roll === editingRoll
        ? {
            ...item,
            title: cleanTitle.slice(0, 120),
            effect: cleanEffect.slice(0, 500),
            category: editCategory,
            duration: editDuration,
          }
        : item
    );

    const nextTables = { ...tables, [activePreset]: updatedList };
    const nextFlags = { ...customizedPresets, [activePreset]: true };
    setTables(nextTables);
    setCustomizedPresets(nextFlags);
    persistCustomTable(nextTables, nextFlags);
    setEditingRoll(null);
  };

  const handleResetCurrentTable = () => {
    const nextTables = {
      ...tables,
      [activePreset]: cloneWildMagicTable(activePreset),
    };
    const nextFlags = { ...customizedPresets, [activePreset]: false };
    setTables(nextTables);
    setCustomizedPresets(nextFlags);
    persistCustomTable(nextTables, nextFlags);
    setEditingRoll(null);
    setImportStatus({ type: 'success', message: t('resetSuccess') });
  };

  const handleExportJson = () => {
    const payload = {
      preset: activePreset,
      count: activeEntries.length,
      entries: activeEntries,
    };
    downloadText(
      `dnd-wild-magic-${activePreset}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const applyImportedJson = (rawText: string) => {
    const result = parseImportedTableJson(rawText);
    if (!result.ok || !result.entries) {
      const errorKey =
        result.errorCode === 'invalidLength'
          ? 'importErrorLength'
          : result.errorCode === 'invalidFormat'
            ? 'importErrorFormat'
            : 'importErrorJson';
      setImportStatus({ type: 'error', message: t(errorKey) });
      return;
    }

    const nextTables = { ...tables, [activePreset]: result.entries };
    const nextFlags = { ...customizedPresets, [activePreset]: true };
    setTables(nextTables);
    setCustomizedPresets(nextFlags);
    persistCustomTable(nextTables, nextFlags);
    setImportStatus({ type: 'success', message: t('importSuccess') });
    setImportText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyImportedJson(reader.result);
      }
    };
    reader.onerror = () => {
      setImportStatus({ type: 'error', message: t('importErrorJson') });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* Left Controls Column */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          {/* 1. Table Preset Selector */}
          <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                {t('presetHeading')}
              </h2>
              {customizedPresets[activePreset] && (
                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  {t('customEditedBadge')}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={t('presetHeading')}>
              {PRESET_IDS.map((presetId) => {
                const isSelected = activePreset === presetId;
                const dist = computeDistribution(tables[presetId]);
                return (
                  <button
                    key={presetId}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handlePresetChange(presetId)}
                    className={`w-full rounded-xl border p-3 text-start transition-all min-w-0 ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500'
                        : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                      <span
                        dir="auto"
                        className={`text-sm font-semibold break-words ${
                          isSelected ? 'text-primary-900' : 'text-neutral-900'
                        }`}
                      >
                        {t(`presets.${presetId}.name`)}
                      </span>
                      <span
                        dir="ltr"
                        className="text-xs font-mono text-neutral-500 tabular-nums shrink-0"
                      >
                        1–100
                      </span>
                    </div>
                    <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                      {t(`presets.${presetId}.tagline`)}
                    </p>
                    <div
                      dir="ltr"
                      className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-medium tabular-nums"
                    >
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                        {getCategoryLabel('buff')} {dist.buff}%
                      </span>
                      <span className="rounded bg-fuchsia-50 px-1.5 py-0.5 text-fuchsia-700">
                        {getCategoryLabel('whimsy')} {dist.whimsy}%
                      </span>
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700">
                        {getCategoryLabel('neutral')} {dist.neutral}%
                      </span>
                      <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">
                        {getCategoryLabel('risk')} {dist.risk}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Primary Action Buttons & d20 Surge Check Helper */}
          <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleRollD100}
                className="btn-primary w-full py-3 px-4 text-sm sm:text-base font-semibold justify-center"
              >
                {t('rollD100Button')}
              </button>
              <button
                type="button"
                onClick={handleSurgeCheckD20}
                className="btn-secondary w-full py-3 px-4 text-sm sm:text-base font-semibold justify-center border-primary-300 text-primary-800 hover:bg-primary-50"
              >
                {t('surgeCheckButton')}
              </button>
            </div>

            {/* d20 Surge Check Configuration */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="surge-threshold-range"
                  dir="auto"
                  className="text-xs sm:text-sm font-semibold text-neutral-800 break-words"
                >
                  {t('thresholdLabel')}
                </label>
                <div className="flex items-center gap-2">
                  <span
                    dir="ltr"
                    className="rounded-md bg-primary-100 px-2 py-0.5 text-xs font-bold text-primary-800 tabular-nums"
                  >
                    d20 ≤ {surgeThreshold} ({surgeThreshold * 5}%)
                  </span>
                  {surgeThreshold !== 1 && (
                    <button
                      type="button"
                      onClick={() => setSurgeThreshold(1)}
                      className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline"
                    >
                      {t('resetThresholdButton')}
                    </button>
                  )}
                </div>
              </div>

              <input
                id="surge-threshold-range"
                type="range"
                min={1}
                max={20}
                step={1}
                value={surgeThreshold}
                onChange={(e) => setSurgeThreshold(Number(e.target.value))}
                className="w-full accent-primary-600"
              />

              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={escalating}
                  onChange={(e) => setEscalating(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
                <span className="min-w-0">
                  <span dir="auto" className="block text-xs sm:text-sm font-medium text-neutral-800 break-words">
                    {t('escalatingLabel')}
                  </span>
                  <span dir="auto" className="block text-xs text-neutral-500 break-words">
                    {t('escalatingHint')}
                  </span>
                </span>
              </label>

              {/* d20 Check Result Banner */}
              {lastCheck && (
                <div
                  aria-live="polite"
                  className={`rounded-lg border px-3 py-2 text-xs sm:text-sm break-words ${
                    lastCheck.triggered
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono font-bold tabular-nums">
                      d20 = {lastCheck.d20} (≤ {lastCheck.thresholdUsed})
                    </span>
                    <span dir="auto" className="font-semibold">
                      {lastCheck.triggered
                        ? t('checkTriggered')
                        : t('checkSafe', { next: lastCheck.nextThreshold })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Results & History Column */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {/* Result Spotlight Card */}
          <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                {currentRoll === null ? t('previewHeading') : t('resultHeading')}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCurrent}
                  className="btn-secondary px-3 py-1.5 text-xs font-medium"
                >
                  {copiedCurrent ? t('copied') : t('copyResultButton')}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-primary-200/80 bg-gradient-to-br from-primary-50/60 via-white to-neutral-50 p-4 sm:p-5 space-y-3.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  dir="ltr"
                  className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-3.5 py-2 text-white shadow-sm shrink-0"
                >
                  <span className="text-xs font-medium opacity-85 me-1.5">d100</span>
                  <span className="text-2xl sm:text-3xl font-extrabold tabular-nums leading-none">
                    {activeEntry.roll}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_BADGE_STYLES[activeEntry.category]}`}
                  >
                    {getCategoryLabel(activeEntry.category)}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                    {t('durationPrefix')}: {getDurationLabel(activeEntry.duration)}
                  </span>
                  {currentTriggerD20 && (
                    <span
                      dir="ltr"
                      className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 tabular-nums"
                    >
                      d20 = {currentTriggerD20.d20} ≤ {currentTriggerD20.threshold}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 min-w-0">
                <h3
                  dir="auto"
                  className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
                >
                  {activeEntry.title}
                </h3>
                <p
                  dir="auto"
                  className="text-sm sm:text-base leading-relaxed text-neutral-700 break-words"
                >
                  {activeEntry.effect}
                </p>
              </div>

              {currentRoll === null && (
                <p dir="auto" className="text-xs text-neutral-500 pt-1 border-t border-neutral-200/70 break-words">
                  {t('readyHint')}
                </p>
              )}
            </div>

            {/* Active Table Distribution Mini Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-2 min-w-0"
                >
                  <div dir="auto" className="text-[11px] font-medium text-neutral-600 truncate">
                    {getCategoryLabel(cat)}
                  </div>
                  <div dir="ltr" className="text-sm font-bold text-neutral-900 tabular-nums">
                    {activeDistribution[cat]}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Roll History & Live Category Stats */}
          <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {t('historyHeading', { count: history.length })}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAllHistory}
                  disabled={history.length === 0}
                  className="btn-secondary px-2.5 py-1 text-xs font-medium disabled:opacity-50"
                >
                  {copiedAll ? t('copied') : t('copyAllHistoryButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  disabled={history.length === 0}
                  className="btn-secondary px-2.5 py-1 text-xs font-medium disabled:opacity-50"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
            </div>

            {/* Live Category Breakdown */}
            {history.length > 0 && (
              <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3">
                <div dir="auto" className="text-xs font-semibold text-neutral-700">
                  {t('sessionStatsHeading')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const count = historyStats[cat];
                    const pct = Math.round((count / history.length) * 100);
                    return (
                      <div key={cat} className="space-y-1 min-w-0">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span dir="auto" className="font-medium text-neutral-700 truncate">
                            {getCategoryLabel(cat)}
                          </span>
                          <span dir="ltr" className="font-mono text-neutral-600 tabular-nums shrink-0">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-neutral-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${CATEGORY_BAR_STYLES[cat]}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* History List */}
            {history.length === 0 ? (
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 py-2 break-words">
                {t('historyEmpty')}
              </p>
            ) : (
              <ol className="divide-y divide-neutral-100 max-h-72 overflow-y-auto pe-1">
                {history.map((item) => (
                  <li key={item.id} className="py-2.5 flex items-start justify-between gap-2.5 min-w-0">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          dir="ltr"
                          className="inline-flex items-center rounded bg-neutral-900 px-1.5 py-0.5 text-xs font-bold text-white tabular-nums"
                        >
                          #{item.roll}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_BADGE_STYLES[item.entry.category]}`}
                        >
                          {getCategoryLabel(item.entry.category)}
                        </span>
                        <span className="text-[11px] text-neutral-500">
                          {getDurationLabel(item.entry.duration)}
                        </span>
                        {item.triggeredByD20 && (
                          <span
                            dir="ltr"
                            className="text-[11px] font-mono text-amber-700 tabular-nums"
                          >
                            d20={item.triggeredByD20.d20}
                          </span>
                        )}
                      </div>
                      <p dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-900 break-words">
                        {item.entry.title}
                      </p>
                      <p dir="auto" className="text-xs text-neutral-600 break-words">
                        {item.entry.effect}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyLogItem(item)}
                      className="btn-secondary px-2 py-1 text-[11px] font-medium shrink-0"
                    >
                      {copiedLogId === item.id ? t('copied') : t('copySingleButton')}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* Full 1–100 Table Browser, Editor & JSON Import/Export */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('tableBrowserHeading', { preset: getPresetLabel(activePreset) })}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('tableBrowserHint')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTableBrowser((prev) => !prev)}
              className="btn-primary px-3 py-1.5 text-xs sm:text-sm font-medium"
            >
              {showTableBrowser ? t('hideTableButton') : t('showTableButton')}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="btn-secondary px-3 py-1.5 text-xs sm:text-sm font-medium"
            >
              {t('exportJsonButton')}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowImportPanel((prev) => !prev);
                setImportStatus(null);
              }}
              className="btn-secondary px-3 py-1.5 text-xs sm:text-sm font-medium"
            >
              {t('importJsonButton')}
            </button>
            {customizedPresets[activePreset] && (
              <button
                type="button"
                onClick={handleResetCurrentTable}
                className="btn-secondary px-3 py-1.5 text-xs sm:text-sm font-medium text-rose-700 border-rose-200 hover:bg-rose-50"
              >
                {t('resetTableButton')}
              </button>
            )}
          </div>
        </div>

        {/* JSON Import Panel */}
        {showImportPanel && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p dir="auto" className="text-xs sm:text-sm font-medium text-neutral-800 break-words">
                {t('importInstructions')}
              </p>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary px-3 py-1.5 text-xs font-medium"
                >
                  {t('uploadJsonFileButton')}
                </button>
              </div>
            </div>

            <textarea
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={t('importTextareaPlaceholder')}
              dir="ltr"
              className="w-full rounded-lg border border-neutral-300 bg-white p-2.5 font-mono text-xs text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyImportedJson(importText)}
                disabled={!importText.trim()}
                className="btn-primary px-3 py-1.5 text-xs font-medium disabled:opacity-50"
              >
                {t('applyImportButton')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowImportPanel(false);
                  setImportStatus(null);
                }}
                className="btn-secondary px-3 py-1.5 text-xs font-medium"
              >
                {t('cancelButton')}
              </button>
            </div>
          </div>
        )}

        {importStatus && (
          <div
            role="status"
            className={`rounded-lg border px-3 py-2 text-xs sm:text-sm break-words ${
              importStatus.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {importStatus.message}
          </div>
        )}

        {/* Expandable 1–100 Table Browser */}
        {showTableBrowser && (
          <div className="space-y-3 min-w-0">
            <div className="flex flex-col sm:flex-row gap-2.5 min-w-0">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                dir="auto"
                className="flex-1 min-w-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <div className="flex flex-wrap gap-1.5">
                {(['all', ...CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'border-primary-500 bg-primary-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {cat === 'all' ? t('filterAll') : getCategoryLabel(cat)}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-neutral-500">
              {t('showingEntriesCount', { shown: filteredEntries.length, total: activeEntries.length })}
            </div>

            <div className="overflow-x-auto rounded-xl border border-neutral-200 max-h-[28rem] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      d100
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colCategory')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700">
                      {t('colEffect')}
                    </th>
                    <th scope="col" className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                      {t('colActions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredEntries.map((entry) => {
                    const isHighlighted = currentRoll === entry.roll;
                    const isEditing = editingRoll === entry.roll;

                    return (
                      <tr
                        key={entry.roll}
                        className={isHighlighted ? 'bg-primary-50/70' : 'hover:bg-neutral-50/70'}
                      >
                        <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setCurrentRoll(entry.roll)}
                            dir="ltr"
                            className={`rounded px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                              isHighlighted
                                ? 'bg-primary-600 text-white'
                                : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
                            }`}
                          >
                            {entry.roll}
                          </button>
                        </td>
                        <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                          {isEditing ? (
                            <div className="space-y-1.5">
                              <select
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value as SurgeCategory)}
                                className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs"
                              >
                                {CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {getCategoryLabel(cat)}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={editDuration}
                                onChange={(e) => setEditDuration(e.target.value as SurgeDuration)}
                                className="block rounded border border-neutral-300 bg-white px-2 py-1 text-xs"
                              >
                                {DURATIONS.map((dur) => (
                                  <option key={dur} value={dur}>
                                    {getDurationLabel(dur)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE_STYLES[entry.category]}`}
                              >
                                {getCategoryLabel(entry.category)}
                              </span>
                              <div className="text-[11px] text-neutral-500">
                                {getDurationLabel(entry.duration)}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-2.5 py-2.5 align-top min-w-[200px]">
                          {isEditing ? (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                dir="auto"
                                className="w-full rounded border border-neutral-300 px-2 py-1 text-xs font-semibold text-neutral-900"
                              />
                              <textarea
                                rows={2}
                                value={editEffect}
                                onChange={(e) => setEditEffect(e.target.value)}
                                dir="auto"
                                className="w-full rounded border border-neutral-300 px-2 py-1 text-xs text-neutral-800"
                              />
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <div dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-900 break-words">
                                {entry.title}
                              </div>
                              <div dir="auto" className="text-xs text-neutral-600 break-words">
                                {entry.effect}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex flex-col gap-1">
                              <button
                                type="button"
                                onClick={handleSaveEdit}
                                className="btn-primary px-2 py-1 text-xs"
                              >
                                {t('saveButton')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingRoll(null)}
                                className="btn-secondary px-2 py-1 text-xs"
                              >
                                {t('cancelButton')}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStartEdit(entry)}
                              className="btn-secondary px-2 py-1 text-xs"
                            >
                              {t('editButton')}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
