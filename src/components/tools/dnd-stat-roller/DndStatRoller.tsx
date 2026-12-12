'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  ABILITY_KEYS,
  type AbilityKey,
  type HistoryEntry,
  POINT_BUY_BUDGET,
  ROLL_METHOD_SPECS,
  type RollMethod,
  STANDARD_ARRAY,
  STANDARD_ARRAY_TOTAL,
  type StatRoll,
  buildStandardArrayRolls,
  formatModifier,
  formatSignedDelta,
  getPointBuyCost,
  rollFullAbilitySet,
  rollSingleStat,
  summarizeAbilitySet,
} from '@/utils/dndStats';

const STORAGE_KEY_METHOD = 'dndStatRoller.method.v1';
const STORAGE_KEY_AUTOSORT = 'dndStatRoller.autoSort.v1';
const STORAGE_KEY_HISTORY = 'dndStatRoller.history.v1';
const MAX_HISTORY = 10;
const ROLL_TICKS = 5;
const ROLL_INTERVAL_MS = 45;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function getScoreBadgeClasses(score: number): string {
  if (score >= 16) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (score >= 12) return 'bg-primary-50 text-primary-700 border-primary-200';
  if (score >= 10) return 'bg-neutral-100 text-neutral-700 border-neutral-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

function isValidMethod(value: string | null): value is RollMethod {
  return (
    value === '4d6kh3' ||
    value === '4d6kh3Reroll1' ||
    value === '3d6' ||
    value === '2d6plus6'
  );
}

/** D&D 5e 六维属性点掷骰器客户端交互组件 */
export function DndStatRoller() {
  const t = useTranslations('tools.dndStatRoller.ui');

  const [method, setMethod] = useState<RollMethod>('4d6kh3');
  const [autoSort, setAutoSort] = useState<boolean>(true);
  const [rolls, setRolls] = useState<StatRoll[] | null>(null);
  const [assignment, setAssignment] = useState<AbilityKey[]>([...ABILITY_KEYS]);
  const [isStandardPreset, setIsStandardPreset] = useState<boolean>(false);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const rollTimerRef = useRef<number | null>(null);
  const counterRef = useRef<number>(0);

  const clearRollTimer = useCallback(() => {
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
      rollTimerRef.current = null;
    }
  }, []);

  const pushHistory = useCallback(
    (nextRolls: StatRoll[], nextMethod: RollMethod, nextAssignment: AbilityKey[]) => {
      const stats = summarizeAbilitySet(nextRolls);
      counterRef.current += 1;
      const entry: HistoryEntry = {
        id: `${Date.now()}-${counterRef.current}`,
        method: nextMethod,
        rolls: nextRolls,
        assignment: [...nextAssignment],
        totalScore: stats.totalScore,
        totalModifier: stats.totalModifier,
        pointBuyCost: stats.pointBuy.totalCost,
        timestamp: Date.now(),
      };
      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, MAX_HISTORY);
        try {
          window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
        } catch {
          // 忽略隐私模式或配额限制
        }
        return updated;
      });
    },
    []
  );

  // 客户端初始化：读取偏好并生成首组 6 维属性（避免 SSR hydration 冲突）
  useEffect(() => {
    let initialMethod: RollMethod = '4d6kh3';
    let initialSort = true;

    try {
      const savedMethod = window.localStorage.getItem(STORAGE_KEY_METHOD);
      if (isValidMethod(savedMethod)) {
        initialMethod = savedMethod;
      }
      const savedSort = window.localStorage.getItem(STORAGE_KEY_AUTOSORT);
      if (savedSort === 'false') {
        initialSort = false;
      }
      const savedHistory = window.localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory) as HistoryEntry[];
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, MAX_HISTORY));
        }
      }
    } catch {
      // 忽略存储读取异常
    }

    setMethod(initialMethod);
    setAutoSort(initialSort);

    const initialRolls = rollFullAbilitySet(initialMethod, initialSort);
    setRolls(initialRolls);
    setAssignment([...ABILITY_KEYS]);
    setIsStandardPreset(false);

    return () => {
      clearRollTimer();
    };
  }, [clearRollTimer]);

  const handleMethodChange = (nextMethod: RollMethod) => {
    setMethod(nextMethod);
    try {
      window.localStorage.setItem(STORAGE_KEY_METHOD, nextMethod);
    } catch {
      // ignore
    }
  };

  const handleAutoSortToggle = (checked: boolean) => {
    setAutoSort(checked);
    try {
      window.localStorage.setItem(STORAGE_KEY_AUTOSORT, String(checked));
    } catch {
      // ignore
    }
  };

  const handleRollAll = () => {
    clearRollTimer();
    setIsStandardPreset(false);

    const finalize = () => {
      const finalRolls = rollFullAbilitySet(method, autoSort);
      const nextAssignment = [...ABILITY_KEYS];
      setRolls(finalRolls);
      setAssignment(nextAssignment);
      setIsRolling(false);
      pushHistory(finalRolls, method, nextAssignment);
    };

    if (prefersReducedMotion()) {
      finalize();
      return;
    }

    setIsRolling(true);
    let tick = 0;
    rollTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick >= ROLL_TICKS) {
        clearRollTimer();
        finalize();
      } else {
        setRolls(rollFullAbilitySet(method, autoSort));
      }
    }, ROLL_INTERVAL_MS);
  };

  const handleRerollSingle = (index: number) => {
    if (!rolls || isRolling) return;
    setIsStandardPreset(false);
    const updated = rolls.map((item, idx) =>
      idx === index ? rollSingleStat(method, `${item.id}-${Date.now()}`) : item
    );
    setRolls(updated);
    pushHistory(updated, method, assignment);
  };

  const handleSortDescending = () => {
    if (!rolls || isRolling) return;
    const paired = rolls.map((roll, idx) => ({ roll, ability: assignment[idx] }));
    paired.sort((a, b) => b.roll.total - a.roll.total);
    setRolls(paired.map((p) => p.roll));
    setAssignment([...ABILITY_KEYS]);
  };

  const handleResetAssignment = () => {
    setAssignment([...ABILITY_KEYS]);
  };

  const handleLoadStandardArray = () => {
    clearRollTimer();
    setIsRolling(false);
    setRolls(buildStandardArrayRolls());
    setAssignment([...ABILITY_KEYS]);
    setIsStandardPreset(true);
  };

  /** 下拉切换某槽位的目标属性时，自动与原持有该属性的槽位交换，确保 6 维严格 1:1 */
  const handleAssignAbility = (slotIndex: number, targetAbility: AbilityKey) => {
    setAssignment((prev) => {
      const currentAbility = prev[slotIndex];
      if (currentAbility === targetAbility) return prev;
      const swapIndex = prev.findIndex((ab) => ab === targetAbility);
      const next = [...prev];
      next[slotIndex] = targetAbility;
      if (swapIndex !== -1) {
        next[swapIndex] = currentAbility;
      }
      return next;
    });
  };

  const handleRestoreHistory = (entry: HistoryEntry) => {
    clearRollTimer();
    setIsRolling(false);
    setMethod(entry.method);
    setRolls(entry.rolls);
    setAssignment(entry.assignment.length === 6 ? [...entry.assignment] : [...ABILITY_KEYS]);
    setIsStandardPreset(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY_HISTORY);
    } catch {
      // ignore
    }
  };

  const summary = useMemo(() => (rolls ? summarizeAbilitySet(rolls) : null), [rolls]);

  const methodLabel = useCallback(
    (m: RollMethod) => {
      switch (m) {
        case '4d6kh3':
          return t('method4d6kh3Label');
        case '4d6kh3Reroll1':
          return t('method4d6Reroll1Label');
        case '3d6':
          return t('method3d6Label');
        case '2d6plus6':
          return t('method2d6Plus6Label');
      }
    },
    [t]
  );

  const methodDesc = (m: RollMethod) => {
    switch (m) {
      case '4d6kh3':
        return t('method4d6kh3Desc');
      case '4d6kh3Reroll1':
        return t('method4d6Reroll1Desc');
      case '3d6':
        return t('method3d6Desc');
      case '2d6plus6':
        return t('method2d6Plus6Desc');
    }
  };

  const abilityLabel = useCallback(
    (key: AbilityKey) => {
      switch (key) {
        case 'STR':
          return t('abilitySTR');
        case 'DEX':
          return t('abilityDEX');
        case 'CON':
          return t('abilityCON');
        case 'INT':
          return t('abilityINT');
        case 'WIS':
          return t('abilityWIS');
        case 'CHA':
          return t('abilityCHA');
      }
    },
    [t]
  );

  const formatDiceBreakdown = useCallback((roll: StatRoll): string => {
    if (roll.dice.length === 0) {
      return 'Standard Array';
    }
    const parts = roll.dice.map((d) => {
      const rerollTag = d.rerolledOnes > 0 ? `(${d.rerolledOnes}x1->${d.value})` : `${d.value}`;
      return d.dropped ? `[${rerollTag}x]` : rerollTag;
    });
    return roll.bonus > 0 ? `${parts.join(', ')} + ${roll.bonus}` : parts.join(', ');
  }, []);

  const buildExportText = useCallback((): string => {
    if (!rolls || !summary) return '';
    const activeMode = isStandardPreset ? t('standardArrayLabel') : methodLabel(method);
    const lines = [
      t('exportHeader', {
        method: activeMode,
        total: summary.totalScore,
        modifier: formatModifier(summary.totalModifier),
        pointBuy: summary.pointBuy.totalCost,
      }),
      '',
    ];
    rolls.forEach((roll, idx) => {
      const ab = assignment[idx];
      const pb = getPointBuyCost(roll.total);
      lines.push(
        `${ab} (${abilityLabel(ab)}): ${roll.total} (${formatModifier(roll.modifier)}) | PB ${pb} | ${formatDiceBreakdown(roll)}`
      );
    });
    lines.push('');
    lines.push(
      `${t('statVsStandard')}: ${formatSignedDelta(summary.deltaFromStandard)} (${STANDARD_ARRAY.join(', ')} = ${STANDARD_ARRAY_TOTAL})`
    );
    return lines.join('\n');
  }, [rolls, summary, isStandardPreset, t, methodLabel, method, assignment, abilityLabel, formatDiceBreakdown]);

  const buildExportCsv = useCallback((): string => {
    if (!rolls) return '';
    const header = [
      t('csvAbility'),
      t('csvScore'),
      t('csvModifier'),
      t('csvPointBuy'),
      t('csvDice'),
    ]
      .map(csvCell)
      .join(',');
    const rows = rolls.map((roll, idx) => {
      const ab = assignment[idx];
      return [
        `${ab} - ${abilityLabel(ab)}`,
        String(roll.total),
        formatModifier(roll.modifier),
        String(getPointBuyCost(roll.total)),
        formatDiceBreakdown(roll),
      ]
        .map(csvCell)
        .join(',');
    });
    return [header, ...rows].join('\n');
  }, [rolls, t, assignment, abilityLabel, formatDiceBreakdown]);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 min-w-0">
        {/* 左侧：规则配置与掷骰操作 */}
        <div className="lg:w-2/5 space-y-5 min-w-0">
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {t('methodHeading')}
              </span>
              <span
                dir="ltr"
                className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-mono text-neutral-600 shrink-0"
              >
                6 stats
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 min-w-0" role="radiogroup" aria-label={t('methodHeading')}>
              {ROLL_METHOD_SPECS.map((spec) => {
                const selected = method === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleMethodChange(spec.id)}
                    className={`w-full rounded-xl border p-3 text-start transition-all min-w-0 ${
                      selected
                        ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                        : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                      <span dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {methodLabel(spec.id)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {spec.recommended && (
                          <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-medium text-white">
                            {t('recommendedBadge')}
                          </span>
                        )}
                        <code
                          dir="ltr"
                          className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-700"
                        >
                          {spec.formula}
                        </code>
                      </div>
                    </div>
                    <p dir="auto" className="mt-1 text-xs text-neutral-600 break-words">
                      {methodDesc(spec.id)}
                    </p>
                    <div
                      dir="ltr"
                      className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-neutral-500 tabular-nums"
                    >
                      <span>
                        {spec.minScore}–{spec.maxScore}
                      </span>
                      <span>μ {spec.mean}</span>
                      <span>Σ {spec.expectedTotal}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 自动排序选项 */}
          <label className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 cursor-pointer min-w-0">
            <input
              type="checkbox"
              checked={autoSort}
              onChange={(e) => handleAutoSortToggle(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span className="min-w-0">
              <span dir="auto" className="block text-sm font-medium text-neutral-900 break-words">
                {t('autoSortLabel')}
              </span>
              <span dir="auto" className="block text-xs text-neutral-500 break-words">
                {t('autoSortHint')}
              </span>
            </span>
          </label>

          {/* 主掷骰按钮与快捷工具 */}
          <div className="space-y-2.5 min-w-0">
            <button
              type="button"
              onClick={handleRollAll}
              disabled={isRolling}
              className="btn btn-primary w-full py-3 text-base font-semibold"
            >
              {isRolling ? t('rollingButton') : t('rollAllButton')}
            </button>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 min-w-0">
              <button
                type="button"
                onClick={handleSortDescending}
                disabled={!rolls || isRolling}
                className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
              >
                {t('sortHighLowButton')}
              </button>
              <button
                type="button"
                onClick={handleResetAssignment}
                disabled={!rolls || isRolling}
                className="btn btn-secondary text-xs sm:text-sm py-2 px-3"
              >
                {t('resetAssignButton')}
              </button>
            </div>

            <button
              type="button"
              onClick={handleLoadStandardArray}
              className="w-full rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              <span dir="auto">{t('loadStandardArrayButton')}</span>{' '}
              <span dir="ltr" className="font-mono text-neutral-500">
                (15, 14, 13, 12, 10, 8)
              </span>
            </button>
          </div>

          {/* 最近掷骰历史 */}
          {history.length > 0 && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <h3 dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {t('historyHeading')} ({history.length})
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-800 transition-colors shrink-0"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
              <ul className="space-y-1.5 max-h-56 overflow-y-auto">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 text-xs min-w-0"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div dir="ltr" className="font-mono font-semibold text-neutral-900 tabular-nums break-all">
                        {item.rolls.map((r) => r.total).join(', ')}
                      </div>
                      <div dir="ltr" className="text-[11px] text-neutral-500 tabular-nums">
                        {ROLL_METHOD_SPECS.find((s) => s.id === item.method)?.formula} · Σ {item.totalScore} ({formatModifier(item.totalModifier)}) · PB {item.pointBuyCost}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreHistory(item)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 transition-colors shrink-0"
                    >
                      {t('restoreButton')}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 右侧：6 维属性结果、统计对照与自由分配 */}
        <div className="lg:w-3/5 space-y-5 min-w-0" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {isStandardPreset ? t('standardArrayActiveHint') : t('assignHint')}
              </p>
            </div>
            {rolls && summary && (
              <ResultToolbar
                getText={buildExportText}
                getCsv={buildExportCsv}
                fileName="dnd-ability-scores"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {!rolls || !summary ? (
            <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-8 text-center text-sm text-neutral-500">
              <p dir="auto">{t('emptyState')}</p>
            </div>
          ) : (
            <>
              {/* 实时 4 项统计对照面板 */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {t('statTotalScore')}
                  </div>
                  <div dir="ltr" className="mt-1 text-xl sm:text-2xl font-bold text-neutral-900 tabular-nums">
                    {summary.totalScore}
                  </div>
                  <div dir="ltr" className="text-[11px] text-neutral-500 tabular-nums">
                    avg {summary.averageScore.toFixed(2)}
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {t('statTotalModifier')}
                  </div>
                  <div
                    dir="ltr"
                    className={`mt-1 text-xl sm:text-2xl font-bold tabular-nums ${
                      summary.totalModifier >= 5
                        ? 'text-emerald-700'
                        : summary.totalModifier < 0
                          ? 'text-rose-700'
                          : 'text-neutral-900'
                    }`}
                  >
                    {formatModifier(summary.totalModifier)}
                  </div>
                  <div dir="auto" className="text-[11px] text-neutral-500 break-words">
                    {t('statStandardModNote')}
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {t('statVsStandard')}
                  </div>
                  <div
                    dir="ltr"
                    className={`mt-1 text-xl sm:text-2xl font-bold tabular-nums ${
                      summary.deltaFromStandard > 0
                        ? 'text-emerald-700'
                        : summary.deltaFromStandard < 0
                          ? 'text-amber-700'
                          : 'text-neutral-900'
                    }`}
                  >
                    {formatSignedDelta(summary.deltaFromStandard)}
                  </div>
                  <div dir="ltr" className="text-[11px] text-neutral-500 tabular-nums">
                    vs 72 (15-14-13-12-10-8)
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <div dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {t('statPointBuy')}
                  </div>
                  <div dir="ltr" className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-xl sm:text-2xl font-bold text-primary-700">
                      {summary.pointBuy.totalCost}
                    </span>
                    <span className="text-xs font-medium text-neutral-500">
                      / {POINT_BUY_BUDGET} ({formatSignedDelta(summary.pointBuy.deltaFrom27)})
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] break-words">
                    {summary.pointBuy.withinStandardRange ? (
                      <span dir="auto" className="text-emerald-700 font-medium">
                        {t('pointBuyInRange')}
                      </span>
                    ) : (
                      <span className="flex flex-wrap gap-1">
                        {summary.pointBuy.above15.length > 0 && (
                          <span
                            dir="ltr"
                            className="rounded bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-800"
                          >
                            &gt;15: {summary.pointBuy.above15.join(', ')}
                          </span>
                        )}
                        {summary.pointBuy.below8.length > 0 && (
                          <span
                            dir="ltr"
                            className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"
                          >
                            &lt;8: {summary.pointBuy.below8.join(', ')}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 六维属性卡网格 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                {rolls.map((roll, idx) => {
                  const assignedKey = assignment[idx];
                  const pbCost = getPointBuyCost(roll.total);
                  const isAbove15 = roll.total > 15;
                  const isBelow8 = roll.total < 8;

                  return (
                    <div
                      key={`${roll.id}-${idx}`}
                      className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-sm transition-colors hover:border-primary-300 min-w-0 space-y-3"
                    >
                      {/* 顶部：属性槽分配下拉 + 单槽重掷 */}
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <select
                          aria-label={t('assignSlotAria', { index: idx + 1 })}
                          value={assignedKey}
                          onChange={(e) => handleAssignAbility(idx, e.target.value as AbilityKey)}
                          className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 min-w-0 max-w-full"
                        >
                          {ABILITY_KEYS.map((ab) => (
                            <option key={ab} value={ab}>
                              {ab} · {abilityLabel(ab)}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleRerollSingle(idx)}
                          disabled={isRolling}
                          aria-label={t('rerollSingleAria', { ability: assignedKey })}
                          className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 transition-colors shrink-0"
                        >
                          {t('rerollSingleButton')}
                        </button>
                      </div>

                      {/* 中部：大号属性值 + 调整值 */}
                      <div className="flex items-center justify-between gap-3 min-w-0">
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span
                            dir="ltr"
                            className="text-3xl font-bold tracking-tight text-neutral-900 tabular-nums"
                          >
                            {roll.total}
                          </span>
                          <span
                            dir="ltr"
                            className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-sm font-bold tabular-nums ${getScoreBadgeClasses(
                              roll.total
                            )}`}
                          >
                            {formatModifier(roll.modifier)}
                          </span>
                        </div>

                        <div dir="ltr" className="text-end text-xs tabular-nums shrink-0">
                          <span className="text-neutral-500">PB </span>
                          <span
                            className={`font-semibold ${
                              isAbove15
                                ? 'text-primary-700'
                                : isBelow8
                                  ? 'text-amber-700'
                                  : 'text-neutral-800'
                            }`}
                          >
                            {pbCost}
                          </span>
                          {isAbove15 && (
                            <span className="ms-1 rounded bg-primary-100 px-1 py-0.5 text-[10px] font-semibold text-primary-800">
                              &gt;15
                            </span>
                          )}
                          {isBelow8 && (
                            <span className="ms-1 rounded bg-amber-100 px-1 py-0.5 text-[10px] font-semibold text-amber-800">
                              &lt;8
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 底部：骰面可视化明细（含划线舍弃最低骰与重掷 1 标记） */}
                      <div
                        dir="ltr"
                        className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-neutral-100 min-w-0"
                      >
                        {roll.dice.length === 0 ? (
                          <span className="text-xs font-mono text-neutral-500">
                            {t('standardArrayLabel')}
                          </span>
                        ) : (
                          <>
                            {roll.dice.map((die, dIdx) => (
                              <span
                                key={dIdx}
                                title={
                                  die.dropped
                                    ? t('droppedDieTooltip')
                                    : die.rerolledOnes > 0
                                      ? t('rerolledOneTooltip', { count: die.rerolledOnes })
                                      : undefined
                                }
                                className={`inline-flex items-center justify-center gap-0.5 rounded-md border px-2 py-0.5 text-xs font-mono font-semibold tabular-nums ${
                                  die.dropped
                                    ? 'border-rose-200 bg-rose-50 text-rose-500 line-through decoration-2'
                                    : 'border-neutral-200 bg-neutral-50 text-neutral-900'
                                }`}
                              >
                                {die.rerolledOnes > 0 && (
                                  <span className="text-[10px] font-normal text-amber-600 no-underline">
                                    1→
                                  </span>
                                )}
                                <span>{die.value}</span>
                              </span>
                            ))}
                            {roll.bonus > 0 && (
                              <span className="inline-flex items-center rounded-md border border-primary-200 bg-primary-50 px-2 py-0.5 text-xs font-mono font-semibold text-primary-700 tabular-nums">
                                +{roll.bonus}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 图例提示：划线骰子与 27 购点范围 */}
              <p dir="auto" className="text-xs text-neutral-500 leading-relaxed break-words">
                {t('legendNote')}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
