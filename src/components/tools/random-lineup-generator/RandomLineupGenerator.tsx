'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  generateLineup,
  MAX_HISTORY_RECORDS,
  MAX_ROSTER_SIZE,
  parseRoster,
  sanitizeLocks,
  type LineupHistoryRecord,
  type LineupResult,
  type PresetKey,
} from './lineupLogic';

const STORAGE_KEY_CONFIG = 'randomLineupGenerator.config.v1';
const STORAGE_KEY_HISTORY = 'randomLineupGenerator.history.v1';

interface SavedConfig {
  preset?: PresetKey;
  rosterText?: string;
  splitBench?: boolean;
  starterCount?: number;
  lockedByPosition?: Record<number, string>;
}

const PRESET_ORDER: PresetKey[] = ['baseball9', 'starters5', 'speaking', 'custom'];

export function RandomLineupGenerator() {
  const t = useTranslations('tools.randomLineupGenerator.ui');

  const [preset, setPreset] = useState<PresetKey>('baseball9');
  const [rosterText, setRosterText] = useState<string>(() => t('sampleBaseball'));
  const [splitBench, setSplitBench] = useState<boolean>(true);
  const [starterCount, setStarterCount] = useState<number>(9);
  const [lockedByPosition, setLockedByPosition] = useState<Record<number, string>>({});
  const [result, setResult] = useState<LineupResult | null>(null);
  const [history, setHistory] = useState<LineupHistoryRecord[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [copiedRowKey, setCopiedRowKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const historyCounterRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Hydrate saved config & history from localStorage safely
  useEffect(() => {
    try {
      const rawCfg = window.localStorage.getItem(STORAGE_KEY_CONFIG);
      if (rawCfg) {
        const cfg = JSON.parse(rawCfg) as SavedConfig;
        if (cfg.preset && PRESET_ORDER.includes(cfg.preset)) {
          setPreset(cfg.preset);
        }
        if (typeof cfg.rosterText === 'string') {
          setRosterText(cfg.rosterText);
        }
        if (typeof cfg.splitBench === 'boolean') {
          setSplitBench(cfg.splitBench);
        }
        if (typeof cfg.starterCount === 'number' && Number.isInteger(cfg.starterCount)) {
          setStarterCount(Math.max(1, Math.min(MAX_ROSTER_SIZE, cfg.starterCount)));
        }
        if (cfg.lockedByPosition && typeof cfg.lockedByPosition === 'object') {
          const parsedLocks: Record<number, string> = {};
          for (const [k, v] of Object.entries(cfg.lockedByPosition)) {
            const pos = Number(k);
            if (Number.isInteger(pos) && pos >= 1 && typeof v === 'string' && v.trim()) {
              parsedLocks[pos] = v.trim();
            }
          }
          setLockedByPosition(parsedLocks);
        }
      }

      const rawHistory = window.localStorage.getItem(STORAGE_KEY_HISTORY);
      if (rawHistory) {
        const parsedHistory = JSON.parse(rawHistory) as LineupHistoryRecord[];
        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory.slice(0, MAX_HISTORY_RECORDS));
        }
      }
    } catch {
      // Ignore storage access errors
    }
    setIsLoaded(true);
  }, []);

  const roster = useMemo(() => parseRoster(rosterText), [rosterText]);
  const effectiveStarterCount = useMemo(() => {
    if (roster.length === 0) return Math.max(1, starterCount);
    if (!splitBench) return roster.length;
    return Math.min(Math.max(1, starterCount), roster.length);
  }, [roster.length, splitBench, starterCount]);

  const validLocks = useMemo(
    () => sanitizeLocks(lockedByPosition, roster, effectiveStarterCount),
    [lockedByPosition, roster, effectiveStarterCount]
  );

  const uniqueRosterNames = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const name of roster) {
      if (!seen.has(name)) {
        seen.add(name);
        list.push(name);
      }
    }
    return list;
  }, [roster]);

  const lockedCount = Object.keys(validLocks).length;
  const lockedFirstName = validLocks[1] ?? '';

  // Persist config
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const payload: SavedConfig = {
        preset,
        rosterText,
        splitBench,
        starterCount,
        lockedByPosition: validLocks,
      };
      window.localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [preset, rosterText, splitBench, starterCount, validLocks, isLoaded]);

  // Persist history
  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history, isLoaded]);

  const getPresetLabel = (key: PresetKey): string => {
    switch (key) {
      case 'baseball9':
        return t('presetBaseball');
      case 'starters5':
        return t('presetStarters5');
      case 'speaking':
        return t('presetSpeaking');
      case 'custom':
        return t('presetCustom');
    }
  };

  const getSampleForPreset = (key: PresetKey): string => {
    switch (key) {
      case 'baseball9':
        return t('sampleBaseball');
      case 'starters5':
        return t('sampleStarters5');
      case 'speaking':
        return t('sampleSpeaking');
      case 'custom':
        return t('sampleCustom');
    }
  };

  const handleSelectPreset = (nextPreset: PresetKey) => {
    setPreset(nextPreset);
    setError(null);
    if (nextPreset === 'baseball9') {
      setSplitBench(true);
      setStarterCount(9);
    } else if (nextPreset === 'starters5') {
      setSplitBench(true);
      setStarterCount(5);
    } else if (nextPreset === 'speaking') {
      setSplitBench(false);
    }
    // Load preset sample only if roster currently matches another sample or is empty
    const knownSamples = new Set([
      '',
      t('sampleBaseball').trim(),
      t('sampleStarters5').trim(),
      t('sampleSpeaking').trim(),
      t('sampleCustom').trim(),
    ]);
    if (knownSamples.has(rosterText.trim())) {
      setRosterText(getSampleForPreset(nextPreset));
      setLockedByPosition({});
      setResult(null);
    }
  };

  const handleLoadSample = () => {
    setRosterText(getSampleForPreset(preset));
    setLockedByPosition({});
    setResult(null);
    setError(null);
  };

  const handleClearRoster = () => {
    setRosterText('');
    setLockedByPosition({});
    setResult(null);
    setError(null);
  };

  const handleFirstSpotLockChange = (selectedName: string) => {
    setLockedByPosition((prev) => {
      const next: Record<number, string> = { ...sanitizeLocks(prev, roster, effectiveStarterCount) };
      if (!selectedName) {
        delete next[1];
      } else {
        // Avoid locking the same single-occurrence name in two slots at once
        const totalOccurrences = roster.filter((n) => n === selectedName).length;
        const otherLockedPositions = Object.entries(next)
          .filter(([posStr, name]) => Number(posStr) !== 1 && name === selectedName)
          .map(([posStr]) => Number(posStr));
        if (otherLockedPositions.length >= totalOccurrences && otherLockedPositions.length > 0) {
          delete next[otherLockedPositions[0]];
        }
        next[1] = selectedName;
      }
      return next;
    });

    if (result) {
      setResult((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          starters: prev.starters.map((slot) =>
            slot.position === 1
              ? { ...slot, locked: Boolean(selectedName && slot.name === selectedName) }
              : slot
          ),
        };
      });
    }
  };

  const handleToggleSlotLock = (position: number, name: string) => {
    setLockedByPosition((prev) => {
      const next: Record<number, string> = { ...sanitizeLocks(prev, roster, effectiveStarterCount) };
      if (next[position] === name) {
        delete next[position];
      } else {
        next[position] = name;
      }
      return next;
    });

    setResult((prev) => {
      if (!prev) return prev;
      const isCurrentlyLocked = validLocks[position] === name;
      const updatedStarters = prev.starters.map((slot) =>
        slot.position === position ? { ...slot, locked: !isCurrentlyLocked } : slot
      );
      return {
        ...prev,
        starters: updatedStarters,
        lockedCount: updatedStarters.filter((s) => s.locked).length,
      };
    });
  };

  const handleClearAllLocks = () => {
    setLockedByPosition({});
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        starters: prev.starters.map((s) => ({ ...s, locked: false })),
        lockedCount: 0,
      };
    });
  };

  const handleGenerate = () => {
    if (roster.length < 2) {
      setError(t('errorMinParticipants'));
      return;
    }
    setError(null);

    const nextResult = generateLineup(roster, {
      preset,
      splitBench,
      starterCount: effectiveStarterCount,
      lockedByPosition: validLocks,
    });
    setResult(nextResult);

    historyCounterRef.current += 1;
    const record: LineupHistoryRecord = {
      ...nextResult,
      id: `lineup-${Date.now()}-${historyCounterRef.current}`,
    };
    setHistory((prev) => [record, ...prev].slice(0, MAX_HISTORY_RECORDS));
  };

  const handleCopySingleRow = async (rowKey: string, label: string, name: string) => {
    const ok = await copyText(`${label} ${name}`);
    if (!ok) return;
    setCopiedRowKey(rowKey);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedRowKey(null);
    }, 1600);
  };

  const handleRestoreHistory = (record: LineupHistoryRecord) => {
    const restoredLocks: Record<number, string> = {};
    for (const slot of record.starters) {
      if (slot.locked) {
        restoredLocks[slot.position] = slot.name;
      }
    }
    setResult({
      starters: record.starters,
      bench: record.bench,
      generatedAt: record.generatedAt,
      preset: record.preset,
      totalCount: record.totalCount,
      lockedCount: record.lockedCount,
    });
    setLockedByPosition(restoredLocks);
  };

  const getBaseballRoleHint = (position: number): string | null => {
    if (preset !== 'baseball9') return null;
    if (position === 1) return t('roleLeadoff');
    if (position === 4) return t('roleCleanup');
    return null;
  };

  const buildPlainTextExport = (): string => {
    if (!result) return '';
    const lines: string[] = [
      t('exportHeaderTitle'),
      `${t('exportPresetLabel')}: ${getPresetLabel(result.preset)}`,
      `${t('exportTimestampLabel')}: ${result.generatedAt}`,
      '',
      result.bench.length > 0 ? t('startersSectionTitle') : t('fullOrderSectionTitle'),
      ...result.starters.map((slot) => {
        const lockMark = slot.locked ? ` [${t('lockedTag')}]` : '';
        return `#${slot.position} ${slot.name}${lockMark}`;
      }),
    ];
    if (result.bench.length > 0) {
      lines.push('', t('benchSectionTitle'));
      for (const slot of result.bench) {
        lines.push(`B${slot.position} ${slot.name}`);
      }
    }
    return lines.join('\n');
  };

  const buildCsvExport = (): string => {
    if (!result) return '';
    const header = [
      csvCell(t('csvSection')),
      csvCell(t('csvPosition')),
      csvCell(t('csvName')),
      csvCell(t('csvLocked')),
      csvCell(t('csvGeneratedAt')),
    ].join(',');
    const rows: string[] = [header];
    const starterLabel = result.bench.length > 0 ? t('csvStarterValue') : t('csvOrderValue');
    for (const slot of result.starters) {
      rows.push(
        [
          csvCell(starterLabel),
          csvCell(String(slot.position)),
          csvCell(slot.name),
          csvCell(slot.locked ? t('csvYes') : t('csvNo')),
          csvCell(result.generatedAt),
        ].join(',')
      );
    }
    for (const slot of result.bench) {
      rows.push(
        [
          csvCell(t('csvBenchValue')),
          csvCell(`B${slot.position}`),
          csvCell(slot.name),
          csvCell(t('csvNo')),
          csvCell(result.generatedAt),
        ].join(',')
      );
    }
    return rows.join('\n');
  };

  const maxStarterStepper = Math.max(1, roster.length || MAX_ROSTER_SIZE);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* Left Controls */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* Preset selector */}
          <fieldset className="min-w-0 space-y-2">
            <legend
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('presetLabel')}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_ORDER.map((key) => {
                const isActive = preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectPreset(key)}
                    className={`min-w-0 rounded-lg border px-3 py-2 text-start text-sm transition-colors break-words ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-medium shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto" className="block break-words">
                      {getPresetLabel(key)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Roster textarea */}
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="lineup-roster-input"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('rosterLabel')}
              </label>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="text-primary-600 hover:text-primary-700 font-medium underline-offset-2 hover:underline"
                >
                  {t('sampleButton')}
                </button>
                <span aria-hidden="true" className="text-neutral-300">
                  |
                </span>
                <button
                  type="button"
                  onClick={handleClearRoster}
                  className="text-neutral-500 hover:text-neutral-700 underline-offset-2 hover:underline"
                >
                  {t('clearButton')}
                </button>
              </div>
            </div>
            <textarea
              id="lineup-roster-input"
              dir="auto"
              rows={7}
              value={rosterText}
              onChange={(e) => {
                setRosterText(e.target.value);
                setError(null);
              }}
              placeholder={t('rosterPlaceholder')}
              className="input-field w-full font-normal text-sm leading-relaxed resize-y"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span dir="auto" className="break-words">
                {t('rosterCountSummary', { count: roster.length, max: MAX_ROSTER_SIZE })}
              </span>
              <span dir="auto" className="break-words">
                {t('rosterFormatHint')}
              </span>
            </div>
          </div>

          {/* Starters & Bench configuration */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={splitBench}
                onChange={(e) => setSplitBench(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0 space-y-0.5">
                <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                  {t('splitBenchLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('splitBenchHint')}
                </span>
              </span>
            </label>

            {splitBench && (
              <div className="pt-1">
                <NumberStepper
                  label={t('starterCountLabel')}
                  value={Math.min(starterCount, maxStarterStepper)}
                  onChange={(val) => setStarterCount(val)}
                  min={1}
                  max={maxStarterStepper}
                  hint={
                    roster.length > 0
                      ? t('benchPreviewSummary', {
                          starters: effectiveStarterCount,
                          bench: Math.max(0, roster.length - effectiveStarterCount),
                        })
                      : undefined
                  }
                />
              </div>
            )}
          </div>

          {/* Quick Lock #1 selector */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="lock-first-select"
                dir="auto"
                className="text-sm font-medium text-neutral-800 break-words"
              >
                {t('lockFirstLabel')}
              </label>
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllLocks}
                  className="text-xs font-medium text-primary-700 hover:text-primary-800 underline-offset-2 hover:underline"
                >
                  {t('clearLocksButton', { count: lockedCount })}
                </button>
              )}
            </div>
            <select
              id="lock-first-select"
              dir="auto"
              value={lockedFirstName}
              onChange={(e) => handleFirstSpotLockChange(e.target.value)}
              disabled={uniqueRosterNames.length === 0}
              className="input-field w-full text-sm bg-white"
            >
              <option value="">{t('lockFirstNoneOption')}</option>
              {uniqueRosterNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('lockHint')}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          {/* Primary generate button */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[160px] py-2.5 text-sm font-semibold"
            >
              {result ? t('reshuffleButton') : t('generateButton')}
            </button>
          </div>
        </div>

        {/* Right Results */}
        <div className="lg:w-3/5 min-w-0 space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              {result && (
                <p dir="auto" className="mt-0.5 text-xs text-neutral-500 break-words">
                  {t('resultsSummary', {
                    starters: result.starters.length,
                    bench: result.bench.length,
                    locked: result.lockedCount,
                  })}
                </p>
              )}
            </div>
            {result && (
              <ResultToolbar
                getText={buildPlainTextExport}
                getCsv={buildCsvExport}
                fileName="random_lineup"
                labels={{
                  copy: t('copyAllButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {!result ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 text-center space-y-2">
              <p dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('emptyState')}
              </p>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {t('emptyStateSubhint')}
              </p>
            </div>
          ) : (
            <div className="space-y-5 min-w-0">
              {/* Active Lineup / Starters */}
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    dir="auto"
                    className="text-sm font-semibold uppercase tracking-wide text-primary-700 break-words"
                  >
                    {result.bench.length > 0
                      ? t('startersSectionTitle')
                      : t('fullOrderSectionTitle')}
                  </h3>
                  <span
                    dir="ltr"
                    className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 tabular-nums"
                  >
                    {result.starters.length}
                  </span>
                </div>

                <ol className="space-y-2">
                  {result.starters.map((slot) => {
                    const rowKey = `starter-${slot.position}`;
                    const isPinned = validLocks[slot.position] === slot.name;
                    const roleHint = getBaseballRoleHint(slot.position);
                    const isCopied = copiedRowKey === rowKey;

                    return (
                      <li
                        key={rowKey}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors min-w-0 ${
                          isPinned
                            ? 'border-primary-300 bg-primary-50/50'
                            : 'border-neutral-200 bg-white hover:border-neutral-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            dir="ltr"
                            className={`inline-flex h-7 min-w-[2rem] items-center justify-center rounded-lg px-1.5 text-xs font-bold tabular-nums shrink-0 ${
                              isPinned
                                ? 'bg-primary-600 text-white'
                                : 'bg-primary-100 text-primary-800'
                            }`}
                          >
                            #{slot.position}
                          </span>
                          <div className="min-w-0 flex-1">
                            <span
                              dir="auto"
                              className="block text-sm font-medium text-neutral-900 break-words"
                            >
                              {slot.name}
                            </span>
                            {roleHint && (
                              <span
                                dir="auto"
                                className="block text-xs text-neutral-500 break-words"
                              >
                                {roleHint}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleSlotLock(slot.position, slot.name)}
                            aria-pressed={isPinned}
                            aria-label={
                              isPinned
                                ? t('unlockSlotAria', { position: slot.position, name: slot.name })
                                : t('lockSlotAria', { position: slot.position, name: slot.name })
                            }
                            className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                              isPinned
                                ? 'border-primary-500 bg-primary-600 text-white hover:bg-primary-700'
                                : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                            }`}
                          >
                            {isPinned ? t('lockedTag') : t('lockAction')}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopySingleRow(rowKey, `#${slot.position}`, slot.name)
                            }
                            aria-label={t('copyRowAria', {
                              position: slot.position,
                              name: slot.name,
                            })}
                            className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-50 transition-colors"
                          >
                            {isCopied ? t('copiedShort') : t('copyRowButton')}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Bench / Reserves */}
              {result.bench.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-neutral-100 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      dir="auto"
                      className="text-sm font-semibold uppercase tracking-wide text-neutral-600 break-words"
                    >
                      {t('benchSectionTitle')}
                    </h3>
                    <span
                      dir="ltr"
                      className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600 tabular-nums"
                    >
                      {result.bench.length}
                    </span>
                  </div>

                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.bench.map((slot) => {
                      const rowKey = `bench-${slot.position}`;
                      const isCopied = copiedRowKey === rowKey;
                      return (
                        <li
                          key={rowKey}
                          className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2 min-w-0"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <span
                              dir="ltr"
                              className="inline-flex h-6 min-w-[2rem] items-center justify-center rounded-md bg-neutral-200 px-1.5 text-xs font-semibold text-neutral-700 tabular-nums shrink-0"
                            >
                              B{slot.position}
                            </span>
                            <span
                              dir="auto"
                              className="text-sm text-neutral-800 break-words min-w-0"
                            >
                              {slot.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopySingleRow(rowKey, `B${slot.position}`, slot.name)
                            }
                            aria-label={t('copyBenchRowAria', {
                              position: slot.position,
                              name: slot.name,
                            })}
                            className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100 transition-colors shrink-0"
                          >
                            {isCopied ? t('copiedShort') : t('copyRowButton')}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              <p dir="ltr" className="text-xs text-neutral-400 tabular-nums">
                {result.generatedAt}
              </p>
            </div>
          )}

          {/* Local History */}
          {history.length > 0 && (
            <div className="pt-4 border-t border-neutral-100 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                  {t('historyHeading', { count: history.length })}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setHistory([]);
                    setExpandedHistoryId(null);
                  }}
                  className="text-xs text-neutral-500 hover:text-neutral-700 underline-offset-2 hover:underline"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>

              <ul className="space-y-2">
                {history.map((rec) => {
                  const isExpanded = expandedHistoryId === rec.id;
                  return (
                    <li
                      key={rec.id}
                      className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3 space-y-2 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              dir="auto"
                              className="font-semibold text-neutral-800 break-words"
                            >
                              {getPresetLabel(rec.preset)}
                            </span>
                            <span dir="ltr" className="text-neutral-400 tabular-nums">
                              {rec.generatedAt}
                            </span>
                          </div>
                          <p dir="auto" className="text-xs text-neutral-500 break-words">
                            {t('historyRecordMeta', {
                              starters: rec.starters.length,
                              bench: rec.bench.length,
                              locked: rec.lockedCount,
                            })}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRestoreHistory(rec)}
                            className="rounded-md border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100 transition-colors"
                          >
                            {t('historyRestore')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedHistoryId(isExpanded ? null : rec.id)}
                            className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs text-neutral-600 hover:bg-neutral-50 transition-colors"
                          >
                            {isExpanded ? t('historyHide') : t('historyView')}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-2 border-t border-neutral-200/80 space-y-1.5 text-xs text-neutral-700">
                          <div className="flex flex-wrap gap-1.5">
                            {rec.starters.map((s) => (
                              <span
                                key={`h-s-${s.position}`}
                                className="inline-flex items-center gap-1 rounded-md bg-white border border-neutral-200 px-2 py-0.5"
                              >
                                <span dir="ltr" className="font-semibold text-primary-700 tabular-nums">
                                  #{s.position}
                                </span>
                                <span dir="auto" className="break-words">
                                  {s.name}
                                </span>
                              </span>
                            ))}
                          </div>
                          {rec.bench.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {rec.bench.map((b) => (
                                <span
                                  key={`h-b-${b.position}`}
                                  className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-neutral-600"
                                >
                                  <span dir="ltr" className="font-semibold tabular-nums">
                                    B{b.position}
                                  </span>
                                  <span dir="auto" className="break-words">
                                    {b.name}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
