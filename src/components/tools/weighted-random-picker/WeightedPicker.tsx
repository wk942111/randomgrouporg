'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { parseLines, randomInt } from '@/utils/random';

type SamplingMode = 'withReplacement' | 'withoutReplacement';

interface WeightedRow {
  id: string;
  name: string;
  weight: number;
  weightText: string;
}

interface ActiveOption {
  id: string;
  name: string;
  weight: number;
  baseShare: number;
  colorClass: string;
}

interface PickEntry {
  step: number;
  optionId: string;
  name: string;
  weight: number;
  stepShare: number;
  baseShare: number;
  colorClass: string;
}

interface OptionStat {
  id: string;
  name: string;
  weight: number;
  baseShare: number;
  observedHits: number;
  expectedHits: number;
  colorClass: string;
}

interface DrawResult {
  mode: SamplingMode;
  totalWeight: number;
  picks: PickEntry[];
  stats: OptionStat[];
}

const ITEMS_STORAGE_KEY = 'weightedPicker.items.v1';
const MODE_STORAGE_KEY = 'weightedPicker.mode.v1';
const COUNT_STORAGE_KEY = 'weightedPicker.count.v1';

const MAX_DRAW_COUNT = 100;
const MAX_WEIGHT = 1000000;
const ROLL_TICKS = 7;
const ROLL_INTERVAL_MS = 55;

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

const ROW_BAR_COLORS = [
  'bg-primary-600',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-teal-500',
  'bg-orange-500',
];

const GL8_X = [
  -0.9602898564975363, -0.7966664774136267, -0.525532409916329, -0.1834346424956498,
  0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363,
];
const GL8_W = [
  0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.362683783378362,
  0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763,
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** 使用 randomInt 构造 53-bit 高精度 [0, 1) 均匀随机浮点值 */
function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** 构造累计分布函数 (CDF) 并用二分查找 O(log n) 抽取索引 */
function pickIndexByCdf(items: readonly { weight: number }[]): number {
  const prefix = new Float64Array(items.length);
  let cumulative = 0;
  for (let i = 0; i < items.length; i++) {
    cumulative += items[i].weight;
    prefix[i] = cumulative;
  }
  const target = randomUnitFloat53() * cumulative;
  let lo = 0;
  let hi = items.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (target < prefix[mid]) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

/**
 * 计算无放回顺序加权抽样各选项的理论期望命中次数（纳入前 k 轮的概率）
 */
function computeWithoutReplacementExpected(weights: readonly number[], k: number): number[] {
  const n = weights.length;
  if (n === 0 || k <= 0) return new Array(n).fill(0);
  if (k >= n) return new Array(n).fill(1);
  if (k === 1) {
    const sum = weights.reduce((acc, w) => acc + w, 0);
    return weights.map((w) => (sum > 0 ? w / sum : 0));
  }

  let minW = Infinity;
  let sumW = 0;
  for (const w of weights) {
    if (w < minW) minW = w;
    sumW += w;
  }

  const t0 = 1e-6 / sumW;
  const expected = weights.map((w) => 1 - Math.exp(-w * t0));
  const zMin = Math.log(t0);
  const zMax = Math.log(40 / minW);
  const numSub = n > 80 ? 6 : 10;
  const step = (zMax - zMin) / numSub;
  const dpAll = new Float64Array(k);
  const dpExcl = new Float64Array(k);

  for (let sub = 0; sub < numSub; sub++) {
    const a = zMin + sub * step;
    const b = a + step;
    const half = (b - a) / 2;
    const mid = (a + b) / 2;

    for (let q = 0; q < GL8_X.length; q++) {
      const t = Math.exp(mid + half * GL8_X[q]);
      const dt = t * half * GL8_W[q];

      dpAll.fill(0);
      dpAll[0] = 1;
      for (let j = 0; j < n; j++) {
        const qj = Math.exp(-weights[j] * t);
        const pj = 1 - qj;
        for (let m = Math.min(j + 1, k - 1); m >= 1; m--) {
          dpAll[m] = dpAll[m] * qj + dpAll[m - 1] * pj;
        }
        dpAll[0] *= qj;
      }

      for (let i = 0; i < n; i++) {
        const qi = Math.exp(-weights[i] * t);
        const density = weights[i] * qi;
        if (density < 1e-18) continue;
        const pi = 1 - qi;
        let prob = 0;

        if (qi >= 0.25) {
          let prev = dpAll[0] / qi;
          prob = prev;
          for (let m = 1; m < k; m++) {
            prev = (dpAll[m] - pi * prev) / qi;
            prob += prev;
          }
        } else {
          dpExcl.fill(0);
          dpExcl[0] = 1;
          let seen = 0;
          for (let j = 0; j < n; j++) {
            if (j === i) continue;
            seen += 1;
            const qj = Math.exp(-weights[j] * t);
            const pj = 1 - qj;
            for (let m = Math.min(seen, k - 1); m >= 1; m--) {
              dpExcl[m] = dpExcl[m] * qj + dpExcl[m - 1] * pj;
            }
            dpExcl[0] *= qj;
          }
          for (let m = 0; m < k; m++) prob += dpExcl[m];
        }

        expected[i] += dt * density * prob;
      }
    }
  }

  return expected.map((val) => Math.min(1, Math.max(0, val)));
}

function clampWeight(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(MAX_WEIGHT, Math.round(value * 10000) / 10000);
}

function formatWeight(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(4)));
}

function formatPercent(ratio: number): string {
  const pct = ratio * 100;
  if (pct > 0 && pct < 0.1) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(1)}%`;
}

function formatExpected(value: number): string {
  if (value >= 10) return value.toFixed(1);
  return value.toFixed(2);
}

function sanitizeDecimalInput(rawText: string): string {
  const digitsAndDots = rawText.replace(/[^\d.]/g, '');
  const dotIdx = digitsAndDots.indexOf('.');
  if (dotIdx === -1) return digitsAndDots;
  return digitsAndDots.slice(0, dotIdx + 1) + digitsAndDots.slice(dotIdx + 1).replace(/\./g, '');
}

function parseBulkLines(raw: string, nextId: () => string): WeightedRow[] {
  const lines = parseLines(raw);
  const parsed: WeightedRow[] = [];
  for (const line of lines) {
    const match = line.match(/^(.*?)\s*[,，:：;\t|]\s*([+-]?\d+(?:\.\d+)?)\s*$/);
    if (match && match[1].trim().length > 0) {
      const name = match[1].trim();
      const weight = clampWeight(Number(match[2]));
      parsed.push({ id: nextId(), name, weight, weightText: formatWeight(weight) });
    } else {
      parsed.push({ id: nextId(), name: line, weight: 1, weightText: '1' });
    }
  }
  return parsed;
}

export function WeightedPicker() {
  const t = useTranslations('tools.weightedPicker.ui');
  const idCounterRef = useRef(0);
  const nextId = () => {
    idCounterRef.current += 1;
    return `wp-${idCounterRef.current}`;
  };

  const [rows, setRows] = useState<WeightedRow[]>(() => parseBulkLines(t('sampleItems'), nextId));
  const [mode, setMode] = useState<SamplingMode>('withReplacement');
  const [drawCount, setDrawCount] = useState<number>(1);
  const [isLoaded, setIsLoaded] = useState(false);

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkError, setBulkError] = useState<string | null>(null);

  const [result, setResult] = useState<DrawResult | null>(null);
  const [rollingPicks, setRollingPicks] = useState<PickEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rollTimerRef = useRef<number | null>(null);

  // 初始化时读取本地存储的选项、模式与抽取数量
  useEffect(() => {
    try {
      const savedItems = window.localStorage.getItem(ITEMS_STORAGE_KEY);
      if (savedItems) {
        const parsed = JSON.parse(savedItems) as Array<{ name?: unknown; weight?: unknown }>;
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hydrated: WeightedRow[] = parsed.map((entry) => {
            const name = typeof entry.name === 'string' ? entry.name : '';
            const weight = clampWeight(typeof entry.weight === 'number' ? entry.weight : 1);
            return { id: nextId(), name, weight, weightText: formatWeight(weight) };
          });
          setRows(hydrated);
        }
      }
      const savedMode = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (savedMode === 'withReplacement' || savedMode === 'withoutReplacement') {
        setMode(savedMode);
      }
      const savedCount = Number(window.localStorage.getItem(COUNT_STORAGE_KEY));
      if (Number.isInteger(savedCount) && savedCount >= 1 && savedCount <= MAX_DRAW_COUNT) {
        setDrawCount(savedCount);
      }
    } catch {
      // 存储不可用时忽略
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      const serializable = rows.map(({ name, weight }) => ({ name, weight }));
      window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(serializable));
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
      window.localStorage.setItem(COUNT_STORAGE_KEY, String(drawCount));
    } catch {
      // 存储不可用时忽略
    }
  }, [rows, mode, drawCount, isLoaded]);

  const stopRolling = () => {
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
      rollTimerRef.current = null;
    }
  };

  useEffect(() => stopRolling, []);

  // 统计有效选项（非空名称且权重 > 0）与总权重
  const { activeOptions, totalWeight, namedZeroCount } = useMemo(() => {
    let sum = 0;
    let zeroCount = 0;
    const namedValid: Array<{ id: string; name: string; weight: number; colorClass: string }> = [];

    rows.forEach((row, index) => {
      const trimmed = row.name.trim();
      if (!trimmed) return;
      if (row.weight > 0) {
        sum += row.weight;
        namedValid.push({
          id: row.id,
          name: trimmed,
          weight: row.weight,
          colorClass: ROW_BAR_COLORS[index % ROW_BAR_COLORS.length],
        });
      } else {
        zeroCount += 1;
      }
    });

    const active: ActiveOption[] = namedValid.map((item) => ({
      ...item,
      baseShare: sum > 0 ? item.weight / sum : 0,
    }));

    return { activeOptions: active, totalWeight: sum, namedZeroCount: zeroCount };
  }, [rows]);

  const effectiveDraws =
    mode === 'withoutReplacement' ? Math.min(drawCount, Math.max(1, activeOptions.length)) : drawCount;
  const isCappedWithoutRep =
    mode === 'withoutReplacement' && activeOptions.length > 0 && drawCount > activeOptions.length;

  const updateRowName = (id: string, name: string) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, name } : row)));
    setError(null);
  };

  const updateRowWeightText = (id: string, rawText: string) => {
    const cleaned = sanitizeDecimalInput(rawText);
    const numeric = cleaned === '' || cleaned === '.' ? 0 : clampWeight(Number(cleaned));
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, weight: numeric, weightText: cleaned } : row
      )
    );
    setError(null);
  };

  const commitRowWeightBlur = (id: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, weightText: formatWeight(row.weight) } : row
      )
    );
  };

  const stepRowWeight = (id: string, delta: number) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const nextWeight = clampWeight(row.weight + delta);
        return { ...row, weight: nextWeight, weightText: formatWeight(nextWeight) };
      })
    );
    setError(null);
  };

  const addRow = () => {
    setRows((prev) => [...prev, { id: nextId(), name: '', weight: 1, weightText: '1' }]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 1) {
        return [{ id: prev[0].id, name: '', weight: 1, weightText: '1' }];
      }
      return prev.filter((row) => row.id !== id);
    });
    setError(null);
  };

  const handleLoadSample = () => {
    stopRolling();
    setRollingPicks(null);
    setRows(parseBulkLines(t('sampleItems'), nextId));
    setResult(null);
    setError(null);
  };

  const handleEqualWeights = () => {
    setRows((prev) => prev.map((row) => ({ ...row, weight: 1, weightText: '1' })));
    setError(null);
  };

  const handleClearAll = () => {
    stopRolling();
    setRollingPicks(null);
    setRows([
      { id: nextId(), name: '', weight: 1, weightText: '1' },
      { id: nextId(), name: '', weight: 1, weightText: '1' },
    ]);
    setResult(null);
    setError(null);
  };

  const handleBulkApply = (strategy: 'replace' | 'append') => {
    const parsed = parseBulkLines(bulkText, nextId);
    if (parsed.length === 0) {
      setBulkError(t('errorBulkEmpty'));
      return;
    }
    setBulkError(null);
    if (strategy === 'replace') {
      setRows(parsed);
      setResult(null);
    } else {
      setRows((prev) => {
        const nonEmpty = prev.filter((r) => r.name.trim().length > 0);
        return [...nonEmpty, ...parsed];
      });
    }
    setBulkOpen(false);
    setBulkText('');
    setError(null);
  };

  const handlePick = () => {
    stopRolling();
    setRollingPicks(null);

    if (activeOptions.length === 0 || totalWeight <= 0) {
      setError(t('errorNoActiveItems'));
      return;
    }
    setError(null);

    const picks: PickEntry[] = [];
    if (mode === 'withReplacement') {
      for (let step = 1; step <= drawCount; step++) {
        const idx = pickIndexByCdf(activeOptions);
        const chosen = activeOptions[idx];
        picks.push({
          step,
          optionId: chosen.id,
          name: chosen.name,
          weight: chosen.weight,
          stepShare: chosen.baseShare,
          baseShare: chosen.baseShare,
          colorClass: chosen.colorClass,
        });
      }
    } else {
      const pool = [...activeOptions];
      const count = Math.min(drawCount, pool.length);
      for (let step = 1; step <= count; step++) {
        const remainingTotal = pool.reduce((sum, item) => sum + item.weight, 0);
        const idx = pickIndexByCdf(pool);
        const chosen = pool[idx];
        picks.push({
          step,
          optionId: chosen.id,
          name: chosen.name,
          weight: chosen.weight,
          stepShare: remainingTotal > 0 ? chosen.weight / remainingTotal : 0,
          baseShare: chosen.baseShare,
          colorClass: chosen.colorClass,
        });
        pool.splice(idx, 1);
      }
    }

    const hitMap = new Map<string, number>();
    for (const pick of picks) {
      hitMap.set(pick.optionId, (hitMap.get(pick.optionId) ?? 0) + 1);
    }

    const expectedList =
      mode === 'withReplacement'
        ? activeOptions.map((opt) => picks.length * opt.baseShare)
        : computeWithoutReplacementExpected(
            activeOptions.map((opt) => opt.weight),
            picks.length
          );

    const stats: OptionStat[] = activeOptions.map((opt, idx) => ({
      id: opt.id,
      name: opt.name,
      weight: opt.weight,
      baseShare: opt.baseShare,
      observedHits: hitMap.get(opt.id) ?? 0,
      expectedHits: expectedList[idx] ?? 0,
      colorClass: opt.colorClass,
    }));

    const finalResult: DrawResult = {
      mode,
      totalWeight,
      picks,
      stats,
    };

    if (picks.length > 20 || activeOptions.length <= 1 || prefersReducedMotion()) {
      setResult(finalResult);
      return;
    }

    // 轻量抽签滚动动画，最后定格在安全随机结果
    let tick = 0;
    const buildPreview = () =>
      picks.map((pick) => {
        const previewOption = activeOptions[randomInt(activeOptions.length)];
        return {
          ...pick,
          name: previewOption.name,
          weight: previewOption.weight,
          stepShare: previewOption.baseShare,
          colorClass: previewOption.colorClass,
        };
      });

    setResult(finalResult);
    setRollingPicks(buildPreview());
    rollTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick >= ROLL_TICKS) {
        stopRolling();
        setRollingPicks(null);
        return;
      }
      setRollingPicks(buildPreview());
    }, ROLL_INTERVAL_MS);
  };

  const getText = () => {
    if (!result) return '';
    const modeLabel =
      result.mode === 'withReplacement' ? t('modeWithReplacement') : t('modeWithoutReplacement');
    const lines = [
      t('txtSummaryLine', {
        mode: modeLabel,
        draws: result.picks.length,
        total: formatWeight(result.totalWeight),
      }),
      ...result.picks.map(
        (pick) =>
          `${pick.step}. ${pick.name} (${t('weightLabel')}: ${formatWeight(pick.weight)}, ${formatPercent(pick.stepShare)})`
      ),
    ];
    if (result.picks.length >= 2) {
      lines.push('');
      lines.push(t('statsHeading'));
      for (const stat of result.stats) {
        lines.push(
          `- ${stat.name}: ${t('statsHitsLabel', {
            hits: stat.observedHits,
            observedPct: formatPercent(stat.observedHits / result.picks.length),
          })} | ${t('statsExpectedLabel', {
            expected: formatExpected(stat.expectedHits),
            expectedPct: formatPercent(stat.expectedHits / result.picks.length),
          })}`
        );
      }
    }
    return lines.join('\n');
  };

  const getCsv = () => {
    if (!result) return '';
    const statMap = new Map(result.stats.map((s) => [s.id, s]));
    const header = [
      t('csvIndex'),
      t('csvOption'),
      t('csvWeight'),
      t('csvShare'),
      t('csvObserved'),
      t('csvExpected'),
    ];
    const csvRows = result.picks.map((pick) => {
      const stat = statMap.get(pick.optionId);
      return [
        String(pick.step),
        csvCell(pick.name),
        formatWeight(pick.weight),
        (pick.stepShare * 100).toFixed(2),
        String(stat?.observedHits ?? 1),
        stat ? formatExpected(stat.expectedHits) : '0.00',
      ].join(',');
    });
    return [header.map(csvCell).join(','), ...csvRows].join('\n');
  };

  const isRolling = rollingPicks !== null;
  const shownPicks = rollingPicks ?? result?.picks ?? null;
  const pickButtonLabel =
    effectiveDraws > 1 ? t('pickManyButton', { count: effectiveDraws }) : t('pickButton');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：结构化选项与权重配置 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('itemsHeading')}
            </h2>
            <span dir="auto" className="text-xs font-medium text-neutral-500 tabular-nums break-words">
              {t('activeSummary', {
                active: activeOptions.length + namedZeroCount,
                total: formatWeight(totalWeight),
              })}
            </span>
          </div>

          {/* 快捷动作条 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <button
              type="button"
              onClick={() => {
                setBulkOpen((open) => !open);
                setBulkError(null);
              }}
              aria-expanded={bulkOpen}
              className="text-primary-600 hover:text-primary-700 font-medium underline underline-offset-2"
            >
              {bulkOpen ? t('bulkPasteClose') : t('bulkPasteToggle')}
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleButton')}
            </button>
            <button
              type="button"
              onClick={handleEqualWeights}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('equalWeightsButton')}
            </button>
          </div>

          {/* 批量粘贴快速导入面板 */}
          {bulkOpen && (
            <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-3.5 space-y-3 min-w-0">
              <label
                htmlFor="weighted-bulk-paste"
                dir="auto"
                className="block text-xs font-semibold text-neutral-800 break-words"
              >
                {t('bulkPasteLabel')}
              </label>
              <textarea
                id="weighted-bulk-paste"
                dir="auto"
                rows={4}
                value={bulkText}
                onChange={(e) => {
                  setBulkText(e.target.value);
                  setBulkError(null);
                }}
                placeholder={t('bulkPastePlaceholder')}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
              {bulkError && (
                <p role="alert" dir="auto" className="text-xs text-red-700 break-words">
                  {bulkError}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleBulkApply('replace')}
                  className="btn btn-primary text-xs py-2 px-3.5"
                >
                  {t('bulkReplaceButton')}
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkApply('append')}
                  className="btn btn-secondary text-xs py-2 px-3.5"
                >
                  {t('bulkAppendButton')}
                </button>
              </div>
            </div>
          )}

          {/* 结构化行编辑器 */}
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pe-0.5 min-w-0">
            {rows.map((row, index) => {
              const trimmed = row.name.trim();
              const share =
                trimmed.length > 0 && totalWeight > 0 ? row.weight / totalWeight : 0;
              const pctWidth = Math.min(100, Math.max(0, share * 100));
              const barColor = ROW_BAR_COLORS[index % ROW_BAR_COLORS.length];

              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-2.5 sm:p-3 space-y-2 min-w-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${barColor}`}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      dir="auto"
                      value={row.name}
                      onChange={(e) => updateRowName(row.id, e.target.value)}
                      placeholder={t('itemNamePlaceholder', { index: index + 1 })}
                      aria-label={`${t('itemNameLabel')} ${index + 1}`}
                      className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      aria-label={t('removeItemAria', { index: index + 1 })}
                      className="shrink-0 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-200/70 hover:text-red-600 transition-colors"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span dir="auto" className="text-xs text-neutral-500">
                        {t('weightLabel')}
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white">
                        <button
                          type="button"
                          onClick={() => stepRowWeight(row.id, -1)}
                          disabled={row.weight <= 0}
                          aria-label="−"
                          className="px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                        >
                          −
                        </button>
                        <input
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          value={row.weightText}
                          onChange={(e) => updateRowWeightText(row.id, e.target.value)}
                          onBlur={() => commitRowWeightBlur(row.id)}
                          aria-label={`${t('weightLabel')} ${index + 1}`}
                          className="w-14 border-x border-neutral-200 py-1 text-center text-xs font-medium text-neutral-900 tabular-nums outline-none focus:bg-primary-50"
                        />
                        <button
                          type="button"
                          onClick={() => stepRowWeight(row.id, 1)}
                          disabled={row.weight >= MAX_WEIGHT}
                          aria-label="+"
                          className="px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <span
                      dir="ltr"
                      className={`text-xs font-semibold tabular-nums ${
                        share > 0 ? 'text-primary-700' : 'text-neutral-400'
                      }`}
                    >
                      {trimmed.length > 0 ? formatPercent(share) : '—'}
                    </span>
                  </div>

                  <div dir="ltr" className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${pctWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addRow}
            className="btn btn-secondary w-full py-2 text-sm"
          >
            {t('addOptionButton')}
          </button>

          {/* 抽样模式切换与数量设置 */}
          <div className="space-y-4 pt-1 border-t border-neutral-100">
            <div className="space-y-1.5">
              <OptionToggle<SamplingMode>
                label={t('modeLabel')}
                value={mode}
                options={[
                  { value: 'withReplacement', label: t('modeWithReplacement') },
                  { value: 'withoutReplacement', label: t('modeWithoutReplacement') },
                ]}
                onChange={setMode}
              />
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {mode === 'withReplacement'
                  ? t('modeWithReplacementHint')
                  : t('modeWithoutReplacementHint')}
              </p>
            </div>

            <NumberStepper
              label={t('drawCountLabel')}
              value={drawCount}
              onChange={(value) => setDrawCount(Math.max(1, Math.min(MAX_DRAW_COUNT, Math.round(value))))}
              min={1}
              max={MAX_DRAW_COUNT}
              hint={
                isCappedWithoutRep
                  ? t('drawCountCappedHint', { count: activeOptions.length })
                  : t('drawCountHint')
              }
            />
          </div>

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handlePick}
              disabled={isRolling}
              className="btn btn-primary flex-1 sm:flex-none disabled:opacity-70"
            >
              {pickButtonLabel}
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧：结果与实测对比统计 */}
        <div className="min-w-0 lg:w-3/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {result && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="weighted_picks"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="min-h-[340px] rounded-xl bg-neutral-50 p-4 sm:p-5 min-w-0"
            aria-live="polite"
            aria-busy={isRolling}
          >
            {shownPicks && shownPicks.length > 0 ? (
              shownPicks.length === 1 ? (
                <div className="flex min-h-[280px] flex-col items-center justify-center text-center gap-3 min-w-0">
                  <span
                    dir="auto"
                    className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
                  >
                    {isRolling ? t('rollingLabel') : t('winnerLabel')}
                  </span>
                  <div className="flex items-center justify-center gap-2.5 max-w-full min-w-0">
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full ${shownPicks[0].colorClass}`}
                      aria-hidden="true"
                    />
                    <p
                      dir="auto"
                      className={`text-3xl sm:text-5xl font-bold break-words max-w-full ${
                        isRolling ? 'text-neutral-400' : 'text-primary-700'
                      }`}
                    >
                      {shownPicks[0].name}
                    </p>
                  </div>
                  {!isRolling && (
                    <span
                      dir="auto"
                      className="inline-flex max-w-full items-center rounded-full border border-primary-200 bg-white px-3.5 py-1 text-sm font-medium text-neutral-700 tabular-nums break-words"
                    >
                      {t('winnerMeta', {
                        weight: formatWeight(shownPicks[0].weight),
                        share: formatPercent(shownPicks[0].stepShare),
                      })}
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-5 min-w-0">
                  {result && !isRolling && (
                    <p dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                      {t('batchSummary', {
                        draws: result.picks.length,
                        mode:
                          result.mode === 'withReplacement'
                            ? t('modeWithReplacement')
                            : t('modeWithoutReplacement'),
                        total: formatWeight(result.totalWeight),
                      })}
                    </p>
                  )}

                  <ol className="max-h-[260px] overflow-y-auto divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
                    {shownPicks.map((pick) => (
                      <li
                        key={pick.step}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 min-w-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            dir="ltr"
                            className="w-7 shrink-0 text-xs font-semibold text-primary-600 tabular-nums"
                          >
                            #{pick.step}
                          </span>
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${pick.colorClass}`}
                            aria-hidden="true"
                          />
                          <span
                            dir="auto"
                            className={`min-w-0 flex-1 font-medium break-words ${
                              isRolling ? 'text-neutral-400' : 'text-neutral-900'
                            }`}
                          >
                            {pick.name}
                          </span>
                        </div>
                        <span
                          dir="auto"
                          className="shrink-0 text-xs text-neutral-500 tabular-nums"
                        >
                          {t('pickRowMeta', {
                            weight: formatWeight(pick.weight),
                            share: formatPercent(pick.stepShare),
                          })}
                        </span>
                      </li>
                    ))}
                  </ol>

                  {/* 抽取 ≥ 2 次时：实测命中次数 vs 理论期望次数 统计对照小条 */}
                  {result && !isRolling && result.picks.length >= 2 && (
                    <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 space-y-3 min-w-0">
                      <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {t('statsHeading')}
                      </h3>
                      <div className="space-y-2.5 max-h-[240px] overflow-y-auto pe-0.5">
                        {result.stats.map((stat) => {
                          const observedRatio = stat.observedHits / result.picks.length;
                          const expectedRatio = stat.expectedHits / result.picks.length;
                          const observedWidth = Math.min(100, Math.max(0, observedRatio * 100));
                          const expectedLeft = Math.min(100, Math.max(0, expectedRatio * 100));

                          return (
                            <div key={stat.id} className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs min-w-0">
                                <span
                                  dir="auto"
                                  className="font-medium text-neutral-800 break-words min-w-0"
                                >
                                  {stat.name}
                                </span>
                                <span
                                  dir="auto"
                                  className="text-neutral-600 tabular-nums shrink-0"
                                >
                                  <strong className="text-neutral-900">
                                    {t('statsHitsLabel', {
                                      hits: stat.observedHits,
                                      observedPct: formatPercent(observedRatio),
                                    })}
                                  </strong>{' '}
                                  ·{' '}
                                  {t('statsExpectedLabel', {
                                    expected: formatExpected(stat.expectedHits),
                                    expectedPct: formatPercent(expectedRatio),
                                  })}
                                </span>
                              </div>
                              <div dir="ltr" className="relative h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                                <div
                                  className={`h-full rounded-full transition-all duration-200 ${stat.colorClass}`}
                                  style={{ width: `${observedWidth}%` }}
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute top-0 bottom-0 w-0.5 bg-neutral-900/75"
                                  style={{ left: `calc(${expectedLeft}% - 1px)` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="flex min-h-[280px] items-center justify-center text-center px-4">
                <p dir="auto" className="text-sm text-neutral-400 max-w-md break-words">
                  {t('emptyState')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
