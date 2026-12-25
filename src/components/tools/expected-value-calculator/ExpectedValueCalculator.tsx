'use client';

import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  PRESET_ROWS,
  analyzeDistribution,
  buildReportCsv,
  buildReportTxt,
  formatNumber,
  formatPercent,
  formatSignedNumber,
  normalizeProbabilities,
  runMonteCarloSimulation,
  type OutcomeRowInput,
  type PresetId,
  type SimulationResult,
} from './evEngine';

const PRESET_IDS: PresetId[] = ['diceBet', 'lotteryTicket', 'insurancePolicy', 'businessDecision'];
const X_TICKS = [1, 10, 100, 1000, 10000] as const;

export function ExpectedValueCalculator() {
  const t = useTranslations('tools.expectedValueCalculator.ui');

  const createPresetRows = useCallback(
    (presetId: PresetId): OutcomeRowInput[] =>
      PRESET_ROWS[presetId].map((tpl, idx) => ({
        id: `${presetId}-${idx + 1}`,
        label: t(tpl.labelKey),
        valueInput: tpl.valueInput,
        probInput: tpl.probInput,
      })),
    [t]
  );

  const [activePreset, setActivePreset] = useState<PresetId | null>('diceBet');
  const [rows, setRows] = useState<OutcomeRowInput[]>(() => createPresetRows('diceBet'));
  const [nextRowCounter, setNextRowCounter] = useState<number>(10);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => analyzeDistribution(rows), [rows]);

  const handleSelectPreset = (presetId: PresetId) => {
    setActivePreset(presetId);
    setRows(createPresetRows(presetId));
    setSimulation(null);
  };

  const handleUpdateRow = (id: string, field: 'label' | 'valueInput' | 'probInput', value: string) => {
    setActivePreset(null);
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
    setSimulation(null);
  };

  const handleAddRow = () => {
    const idx = nextRowCounter;
    setNextRowCounter((c) => c + 1);
    setActivePreset(null);
    setRows((prev) => [
      ...prev,
      {
        id: `custom-${idx}`,
        label: t('defaultOutcomeLabel', { index: prev.length + 1 }),
        valueInput: '0',
        probInput: '0',
      },
    ]);
    setSimulation(null);
  };

  const handleRemoveRow = (id: string) => {
    setActivePreset(null);
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
    setSimulation(null);
  };

  const handleNormalize = () => {
    setActivePreset(null);
    setRows((prev) => normalizeProbabilities(prev));
    setSimulation(null);
  };

  const handleClear = () => {
    const idx = nextRowCounter;
    setNextRowCounter((c) => c + 2);
    setActivePreset(null);
    setRows([
      { id: `clear-${idx}`, label: t('defaultOutcomeLabel', { index: 1 }), valueInput: '', probInput: '' },
      { id: `clear-${idx + 1}`, label: t('defaultOutcomeLabel', { index: 2 }), valueInput: '', probInput: '' },
    ]);
    setSimulation(null);
  };

  const handleRunSimulation = () => {
    if (!analysis.isValid) return;
    const result = runMonteCarloSimulation(analysis.steps, analysis.expectedValue, 10000);
    setSimulation(result);
  };

  const reportLabels = useMemo(
    () => ({
      title: t('reportTitle'),
      ev: t('kpiEvLabel'),
      variance: t('kpiVarLabel'),
      stdDev: t('kpiSdLabel'),
      median: t('kpiMedianLabel'),
      winRate: t('winLabel'),
      lossRate: t('lossLabel'),
      breakEvenRate: t('breakEvenLabel'),
      colOutcome: t('colOutcome'),
      colValue: t('colValue'),
      colProb: t('colProb'),
      colContribution: t('colContribution'),
      colVarianceTerm: t('colVarianceTerm'),
      simHeader: t('simReportHeader'),
      simColTrials: t('simColTrials'),
      simColObserved: t('simColObserved'),
      simColError: t('simColError'),
    }),
    [t]
  );

  const handleCopy = async () => {
    if (!analysis.isValid) return;
    const text = buildReportTxt(analysis, simulation, reportLabels);
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleExportTxt = () => {
    if (!analysis.isValid) return;
    downloadText('expected-value-report.txt', buildReportTxt(analysis, simulation, reportLabels), 'text/plain');
  };

  const handleExportCsv = () => {
    if (!analysis.isValid) return;
    downloadText('expected-value-report.csv', buildReportCsv(analysis, simulation, reportLabels), 'text/csv');
  };

  const evBadgeTone =
    analysis.expectedValue > 1e-9
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : analysis.expectedValue < -1e-9
        ? 'bg-rose-50 text-rose-700 border-rose-200'
        : 'bg-neutral-100 text-neutral-700 border-neutral-200';

  const evBadgeText =
    analysis.expectedValue > 1e-9
      ? t('evPositiveBadge')
      : analysis.expectedValue < -1e-9
        ? t('evNegativeBadge')
        : t('evFairBadge');

  // SVG 蒙特卡洛收敛折线图几何计算
  const chartGeometry = useMemo(() => {
    if (!simulation || simulation.points.length === 0) return null;

    const width = 640;
    const height = 260;
    const padLeft = 64;
    const padRight = 22;
    const padTop = 22;
    const padBottom = 38;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const rawMin = Math.min(simulation.minRunningMean, simulation.theoreticalEv);
    const rawMax = Math.max(simulation.maxRunningMean, simulation.theoreticalEv);
    const span = rawMax - rawMin;
    const margin = span > 1e-9 ? span * 0.14 : Math.max(1, Math.abs(simulation.theoreticalEv) * 0.25);
    const minY = rawMin - margin;
    const maxY = rawMax + margin;

    const logMax = Math.log10(simulation.trials);
    const toX = (trial: number) => padLeft + (Math.log10(Math.max(1, trial)) / logMax) * plotW;
    const toY = (val: number) => padTop + ((maxY - val) / (maxY - minY)) * plotH;

    const polylinePoints = simulation.points
      .map((pt) => `${toX(pt.trial).toFixed(1)},${toY(pt.runningMean).toFixed(1)}`)
      .join(' ');

    const evY = toY(simulation.theoreticalEv);
    const yTicks = [maxY, (maxY + minY) / 2, minY].map((val) => ({
      val,
      y: toY(val),
    }));

    const xTicks = X_TICKS.map((n) => ({
      n,
      x: toX(n),
    }));

    const milestoneDots = simulation.milestones.map((m) => ({
      ...m,
      cx: toX(m.trials),
      cy: toY(m.observedMean),
    }));

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      polylinePoints,
      evY,
      yTicks,
      xTicks,
      milestoneDots,
    };
  }, [simulation]);

  const formulaPreview = useMemo(() => {
    if (!analysis.isValid) return '';
    const terms = analysis.steps.slice(0, 6).map((s) => {
      const xStr = s.x < 0 ? `(${formatNumber(s.x, 4)})` : formatNumber(s.x, 4);
      const pStr = formatNumber(s.p, 4);
      return `${xStr} × ${pStr}`;
    });
    const suffix = analysis.steps.length > 6 ? ' + …' : '';
    return `E(X) = ${terms.join(' + ')}${suffix} = ${formatSignedNumber(analysis.expectedValue, 4)}`;
  }, [analysis]);

  const sumIsValid = Math.abs(analysis.probDiff) <= 1e-5 && !analysis.parsedRows.some((r) => r.probError);

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 经典案例预设一键载入 */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('presetsHeading')}
          </span>
          <span dir="auto" className="text-xs text-neutral-500 break-words">
            {t('presetsHint')}
          </span>
        </div>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2">
          {PRESET_IDS.map((presetId) => {
            const isActive = activePreset === presetId;
            return (
              <button
                key={presetId}
                type="button"
                onClick={() => handleSelectPreset(presetId)}
                className={`rounded-xl border px-3 py-2 text-start text-sm font-medium transition-colors min-w-0 ${
                  isActive
                    ? 'border-primary-500 bg-primary-50 text-primary-800'
                    : 'border-neutral-200 bg-neutral-50/70 text-neutral-700 hover:border-primary-300 hover:bg-primary-50/40'
                }`}
              >
                <span dir="auto" className="block truncate">
                  {t(`preset_${presetId}`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. 主交互两栏：左侧离散分布编辑器 / 右侧精确解析结果 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* 左侧：结果 xᵢ 与概率 pᵢ 动态编辑器 */}
        <div className="lg:col-span-6 card p-4 sm:p-6 bg-white min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('editorHeading')}
            </h2>
            <span
              dir="ltr"
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                sumIsValid
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              ∑pᵢ = {formatNumber(analysis.probSum, 4)} ({formatPercent(analysis.probSum, 2)})
            </span>
          </div>

          <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
            {t('inputFormatHint')}
          </p>

          {/* 快捷工具栏 */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAddRow}
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors"
            >
              {t('addRowButton')}
            </button>
            <button
              type="button"
              onClick={handleNormalize}
              disabled={!analysis.canNormalize}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              {t('normalizeButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              {t('clearButton')}
            </button>
          </div>

          {/* 概率总和校验提醒 */}
          {!sumIsValid && !analysis.hasAnyError && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs sm:text-sm text-amber-900 flex flex-wrap items-center justify-between gap-2"
            >
              <span dir="auto" className="break-words">
                {t('sumMismatchError', {
                  sum: formatPercent(analysis.probSum, 2),
                  diff: formatSignedNumber(analysis.probDiff * 100, 2) + '%',
                })}
              </span>
              {analysis.canNormalize && (
                <button
                  type="button"
                  onClick={handleNormalize}
                  className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-700 transition-colors shrink-0"
                >
                  {t('normalizeButton')}
                </button>
              )}
            </div>
          )}

          {analysis.hasAnyError && (
            <div
              role="alert"
              dir="auto"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs sm:text-sm text-rose-800 break-words"
            >
              {t('invalidInputError')}
            </div>
          )}

          {/* 动态行列表 */}
          <div className="space-y-2.5 min-w-0">
            {rows.map((row, idx) => {
              const parsed = analysis.parsedRows[idx];
              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-2.5 sm:p-3 min-w-0 space-y-2"
                >
                  <div className="grid grid-cols-1 min-[440px]:grid-cols-12 gap-2 items-end min-w-0">
                    <div className="min-[440px]:col-span-5 min-w-0">
                      <label
                        htmlFor={`ev-label-${row.id}`}
                        dir="auto"
                        className="block text-[11px] font-medium text-neutral-600 mb-1"
                      >
                        {t('labelField')}
                      </label>
                      <input
                        id={`ev-label-${row.id}`}
                        type="text"
                        dir="auto"
                        value={row.label}
                        onChange={(e) => handleUpdateRow(row.id, 'label', e.target.value)}
                        placeholder={t('defaultOutcomeLabel', { index: idx + 1 })}
                        className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                      />
                    </div>

                    <div className="min-[440px]:col-span-3 min-w-0">
                      <label
                        htmlFor={`ev-val-${row.id}`}
                        dir="auto"
                        className="block text-[11px] font-medium text-neutral-600 mb-1"
                      >
                        {t('valueField')}
                      </label>
                      <input
                        id={`ev-val-${row.id}`}
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={row.valueInput}
                        onChange={(e) => handleUpdateRow(row.id, 'valueInput', e.target.value)}
                        placeholder="0"
                        className={`w-full min-w-0 rounded-lg border bg-white px-2.5 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 ${
                          parsed?.valueError
                            ? 'border-rose-400 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20'
                            : 'border-neutral-300 text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20'
                        }`}
                      />
                    </div>

                    <div className="min-[440px]:col-span-3 min-w-0">
                      <label
                        htmlFor={`ev-prob-${row.id}`}
                        dir="auto"
                        className="block text-[11px] font-medium text-neutral-600 mb-1"
                      >
                        {t('probField')}
                      </label>
                      <input
                        id={`ev-prob-${row.id}`}
                        type="text"
                        dir="ltr"
                        value={row.probInput}
                        onChange={(e) => handleUpdateRow(row.id, 'probInput', e.target.value)}
                        placeholder="1/4"
                        className={`w-full min-w-0 rounded-lg border bg-white px-2.5 py-1.5 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 ${
                          parsed?.probError
                            ? 'border-rose-400 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20'
                            : 'border-neutral-300 text-neutral-900 focus:border-primary-500 focus:ring-primary-500/20'
                        }`}
                      />
                    </div>

                    <div className="min-[440px]:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(row.id)}
                        disabled={rows.length <= 1}
                        aria-label={t('removeRowAria', { index: idx + 1 })}
                        className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-neutral-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                      >
                        &times;
                      </button>
                    </div>
                  </div>

                  {/* 解析后百分比预览条 */}
                  {parsed && !parsed.probError && parsed.prob !== null && (
                    <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                      <div className="h-1.5 flex-1 rounded-full bg-neutral-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary-500 transition-all"
                          style={{ width: `${Math.min(100, Math.max(0, parsed.prob * 100))}%` }}
                        />
                      </div>
                      <span dir="ltr" className="font-mono tabular-nums shrink-0">
                        {formatPercent(parsed.prob, 2)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 右侧：实时解析统计指标 + 盈亏比 + 分步展开 */}
        <div className="lg:col-span-6 card p-4 sm:p-6 bg-white min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('resultsHeading')}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!analysis.isValid}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-45 transition-colors"
              >
                {copied ? t('copied') : t('copyButton')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                disabled={!analysis.isValid}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-45 transition-colors"
              >
                {t('exportTxt')}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={!analysis.isValid}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-45 transition-colors"
              >
                {t('exportCsv')}
              </button>
            </div>
          </div>

          <div aria-live="polite" className="space-y-5 min-w-0">
            {!analysis.isValid ? (
              <div
                dir="auto"
                className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center text-sm text-neutral-600 break-words"
              >
                {t('emptyResultsPrompt')}
              </div>
            ) : (
              <>
                {/* 核心 4 指标卡片 */}
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 min-w-0">
                  <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-3.5 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span dir="auto" className="text-xs font-semibold text-primary-900">
                        {t('kpiEvLabel')}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${evBadgeTone}`}>
                        {evBadgeText}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="mt-1.5 text-xl sm:text-2xl font-extrabold text-primary-800 font-mono tabular-nums break-all"
                    >
                      {formatSignedNumber(analysis.expectedValue, 4)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0">
                    <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                      {t('kpiSdLabel')}
                    </span>
                    <p
                      dir="ltr"
                      className="mt-1.5 text-xl sm:text-2xl font-bold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatNumber(analysis.stdDev, 4)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0">
                    <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                      {t('kpiVarLabel')}
                    </span>
                    <p
                      dir="ltr"
                      className="mt-1.5 text-lg sm:text-xl font-bold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatNumber(analysis.variance, 4)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 min-w-0">
                    <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                      {t('kpiMedianLabel')}
                    </span>
                    <p
                      dir="ltr"
                      className="mt-1.5 text-lg sm:text-xl font-bold text-neutral-900 font-mono tabular-nums break-all"
                    >
                      {formatSignedNumber(analysis.median, 4)}
                    </p>
                  </div>
                </div>

                {/* 盈亏概率分布条 */}
                <div className="rounded-xl border border-neutral-200 bg-white p-3.5 space-y-2.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span dir="auto" className="font-semibold text-neutral-800">
                      {t('winLossHeading')}
                    </span>
                    <span dir="ltr" className="font-mono text-neutral-500 tabular-nums">
                      [{formatNumber(analysis.minX, 2)}, {formatNumber(analysis.maxX, 2)}]
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-neutral-100 overflow-hidden flex">
                    {analysis.winRate > 0 && (
                      <div
                        className="h-full bg-emerald-500"
                        style={{ width: `${analysis.winRate * 100}%` }}
                        title={`${t('winLabel')}: ${formatPercent(analysis.winRate)}`}
                      />
                    )}
                    {analysis.breakEvenRate > 0 && (
                      <div
                        className="h-full bg-neutral-400"
                        style={{ width: `${analysis.breakEvenRate * 100}%` }}
                        title={`${t('breakEvenLabel')}: ${formatPercent(analysis.breakEvenRate)}`}
                      />
                    )}
                    {analysis.lossRate > 0 && (
                      <div
                        className="h-full bg-rose-500"
                        style={{ width: `${analysis.lossRate * 100}%` }}
                        title={`${t('lossLabel')}: ${formatPercent(analysis.lossRate)}`}
                      />
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="min-w-0">
                      <span dir="auto" className="block text-emerald-700 font-medium truncate">
                        {t('winLabel')}
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-neutral-900 tabular-nums">
                        {formatPercent(analysis.winRate, 2)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span dir="auto" className="block text-neutral-600 font-medium truncate">
                        {t('breakEvenLabel')}
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-neutral-900 tabular-nums">
                        {formatPercent(analysis.breakEvenRate, 2)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span dir="auto" className="block text-rose-700 font-medium truncate">
                        {t('lossLabel')}
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-neutral-900 tabular-nums">
                        {formatPercent(analysis.lossRate, 2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 分步展开计算式与明细表 */}
                <div className="space-y-2.5 min-w-0">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                    {t('breakdownHeading')}
                  </h3>
                  <div
                    dir="ltr"
                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-mono text-neutral-800 break-words"
                  >
                    {formulaPreview}
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold whitespace-nowrap">
                            {t('colOutcome')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold whitespace-nowrap">
                            {t('colValue')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold whitespace-nowrap">
                            {t('colProb')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold whitespace-nowrap">
                            {t('colContribution')}
                          </th>
                          <th scope="col" className="px-2.5 py-2 text-start font-semibold whitespace-nowrap">
                            {t('colVarianceTerm')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {analysis.steps.map((s) => (
                          <tr key={s.id}>
                            <td dir="auto" className="px-2.5 py-2 text-start text-neutral-800 font-medium break-words">
                              {s.label || '—'}
                            </td>
                            <td dir="ltr" className="px-2.5 py-2 text-start font-mono tabular-nums whitespace-nowrap">
                              {formatSignedNumber(s.x, 4)}
                            </td>
                            <td dir="ltr" className="px-2.5 py-2 text-start font-mono tabular-nums whitespace-nowrap">
                              {formatPercent(s.p, 2)}
                            </td>
                            <td dir="ltr" className="px-2.5 py-2 text-start font-mono tabular-nums whitespace-nowrap">
                              {formatSignedNumber(s.contribution, 4)}
                            </td>
                            <td dir="ltr" className="px-2.5 py-2 text-start font-mono tabular-nums whitespace-nowrap">
                              {formatNumber(s.varianceTerm, 4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-neutral-200 bg-primary-50/40 font-semibold text-neutral-900">
                          <td dir="auto" className="px-2.5 py-2 text-start">
                            {t('totalRowLabel')}
                          </td>
                          <td className="px-2.5 py-2 text-start">—</td>
                          <td dir="ltr" className="px-2.5 py-2 text-start font-mono tabular-nums whitespace-nowrap">
                            100%
                          </td>
                          <td
                            dir="ltr"
                            className="px-2.5 py-2 text-start font-mono text-primary-800 tabular-nums whitespace-nowrap"
                          >
                            {formatSignedNumber(analysis.expectedValue, 4)}
                          </td>
                          <td dir="ltr" className="px-2.5 py-2 text-start font-mono tabular-nums whitespace-nowrap">
                            {formatNumber(analysis.variance, 4)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. 10,000 次蒙特卡洛收敛曲线（点击后本地运行，保证首屏确定性无 Hydration 偏差） */}
      <section className="card p-4 sm:p-6 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 space-y-1">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('simHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-600 break-words">
              {t('simSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={!analysis.isValid}
            className="btn-primary px-4 py-2 text-sm font-semibold rounded-xl disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            {simulation ? t('simRerunButton') : t('simRunButton')}
          </button>
        </div>

        {!simulation ? (
          <div
            dir="auto"
            className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-5 text-sm text-neutral-600 break-words"
          >
            {t('simIdlePrompt')}
          </div>
        ) : (
          <div className="space-y-4 min-w-0">
            {/* 100 / 1,000 / 10,000 轮收敛里程碑 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
              {simulation.milestones.map((m) => (
                <div
                  key={m.trials}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0 space-y-1"
                >
                  <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                    {t('simMilestoneLabel', { count: m.trials.toLocaleString('en-US') })}
                  </span>
                  <p dir="ltr" className="text-lg font-bold font-mono text-neutral-900 tabular-nums">
                    {formatSignedNumber(m.observedMean, 4)}
                  </p>
                  <p dir="ltr" className="text-xs font-mono text-neutral-600 tabular-nums">
                    {t('simErrorLabel')}: {formatSignedNumber(m.error, 4)}
                  </p>
                </div>
              ))}
            </div>

            {/* 自适应 SVG 收敛曲线 */}
            {chartGeometry && (
              <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 min-w-0 space-y-2">
                <div dir="ltr" className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                    role="img"
                    aria-label={t('simChartAria')}
                    className="w-full h-auto block"
                  >
                    {/* Y 轴网格线与标签 */}
                    {chartGeometry.yTicks.map((tick, idx) => (
                      <g key={idx}>
                        <line
                          x1={chartGeometry.padLeft}
                          y1={tick.y}
                          x2={chartGeometry.width - chartGeometry.padRight}
                          y2={tick.y}
                          stroke="#e5e7eb"
                          strokeWidth="1"
                        />
                        <text
                          x={chartGeometry.padLeft - 8}
                          y={tick.y + 4}
                          textAnchor="end"
                          fontSize="11"
                          fill="#6b7280"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        >
                          {formatNumber(tick.val, 2)}
                        </text>
                      </g>
                    ))}

                    {/* X 轴对数刻度（1, 10, 100, 1,000, 10,000） */}
                    {chartGeometry.xTicks.map((tick) => (
                      <g key={tick.n}>
                        <line
                          x1={tick.x}
                          y1={chartGeometry.padTop}
                          x2={tick.x}
                          y2={chartGeometry.height - chartGeometry.padBottom}
                          stroke="#f3f4f6"
                          strokeWidth="1"
                        />
                        <text
                          x={tick.x}
                          y={chartGeometry.height - 14}
                          textAnchor="middle"
                          fontSize="11"
                          fill="#6b7280"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        >
                          {tick.n.toLocaleString('en-US')}
                        </text>
                      </g>
                    ))}

                    {/* 理论期望 E(X) 水平虚线 */}
                    <line
                      x1={chartGeometry.padLeft}
                      y1={chartGeometry.evY}
                      x2={chartGeometry.width - chartGeometry.padRight}
                      y2={chartGeometry.evY}
                      stroke="#dc2626"
                      strokeWidth="1.75"
                      strokeDasharray="6 4"
                    />

                    {/* 累计平均收益折线 */}
                    <polyline
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.25"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={chartGeometry.polylinePoints}
                    />

                    {/* 100 / 1,000 / 10,000 里程碑标记点 */}
                    {chartGeometry.milestoneDots.map((dot) => (
                      <circle
                        key={dot.trials}
                        cx={dot.cx}
                        cy={dot.cy}
                        r="4"
                        fill="#1d4ed8"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    ))}
                  </svg>
                </div>

                {/* 图例 */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-neutral-600">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-0.5 w-4 bg-blue-600 rounded" />
                      <span dir="auto">{t('simLegendRunning')}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-red-600" />
                      <span dir="auto">
                        {t('simLegendTheory', { ev: formatSignedNumber(simulation.theoreticalEv, 4) })}
                      </span>
                    </span>
                  </div>
                  <span dir="auto" className="text-[11px] text-neutral-500">
                    {t('simAxisNote')}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
