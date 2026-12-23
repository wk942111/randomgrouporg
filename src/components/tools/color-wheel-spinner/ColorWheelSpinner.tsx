'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import {
  MAX_SLICES,
  MAX_WEIGHT,
  MIN_SLICES,
  MIN_WEIGHT,
  PRESET_ORDER,
  WHEEL_CENTER,
  WHEEL_HUB_RADIUS,
  WHEEL_RADIUS,
  buildColorSlices,
  buildWheelSlicePath,
  computeLandingRotation,
  createPresetItems,
  drawColorSequence,
  normalizeHex,
  type ColorPresetKey,
  type ColorSliceItem,
  type SpinResultItem,
  type WcagGrade,
} from '@/utils/colorWheelPresets';

const SPIN_DURATION_MS = 3400;
const SPIN_COUNTS = [1, 2, 3, 4, 5] as const;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function truncateLabel(text: string, maxLen: number): string {
  const chars = Array.from(text.trim());
  if (chars.length <= maxLen) return text.trim();
  return `${chars.slice(0, Math.max(1, maxLen - 1)).join('')}…`;
}

export function ColorWheelSpinner() {
  const t = useTranslations('tools.colorWheelSpinner.ui');

  const [activePreset, setActivePreset] = useState<ColorPresetKey>('itten12');
  const [items, setItems] = useState<ColorSliceItem[]>(() => createPresetItems('itten12'));
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [pendingRemoveIds, setPendingRemoveIds] = useState<string[]>([]);
  const [removeAfterSpin, setRemoveAfterSpin] = useState<boolean>(false);
  const [spinCount, setSpinCount] = useState<number>(1);

  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [results, setResults] = useState<SpinResultItem[]>([]);
  const [history, setHistory] = useState<SpinResultItem[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [newHexInput, setNewHexInput] = useState<string>('#FF6B6B');
  const [newNameInput, setNewNameInput] = useState<string>('');
  const [newWeightInput, setNewWeightInput] = useState<number>(1);
  const [hexError, setHexError] = useState<boolean>(false);

  const spinTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const customIdRef = useRef<number>(1);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const removedSet = useMemo(() => new Set(removedIds), [removedIds]);
  const pendingSet = useMemo(() => new Set(pendingRemoveIds), [pendingRemoveIds]);

  const wheelItems = useMemo(
    () => items.filter((item) => !removedSet.has(item.id)),
    [items, removedSet]
  );

  const nextAvailableItems = useMemo(
    () => items.filter((item) => !removedSet.has(item.id) && !pendingSet.has(item.id)),
    [items, removedSet, pendingSet]
  );

  const slices = useMemo(() => buildColorSlices(wheelItems), [wheelItems]);

  const handleSelectPreset = useCallback((key: ColorPresetKey) => {
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    setActivePreset(key);
    setItems(createPresetItems(key));
    setRemovedIds([]);
    setPendingRemoveIds([]);
    setResults([]);
    setIsSpinning(false);
    setHexError(false);
  }, []);

  const handleRestorePool = useCallback(() => {
    setRemovedIds([]);
    setPendingRemoveIds([]);
  }, []);

  const handleToggleRemoveMode = useCallback((checked: boolean) => {
    setRemoveAfterSpin(checked);
    if (!checked) {
      setRemovedIds([]);
      setPendingRemoveIds([]);
    }
  }, []);

  const handleCopySnippet = useCallback(async (key: string, value: string) => {
    const ok = await copyText(value);
    if (!ok) return;
    setCopiedField(key);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null);
    }, 1800);
  }, []);

  const handleSpin = useCallback(() => {
    if (isSpinning) return;

    const mergedRemoved = removeAfterSpin
      ? Array.from(new Set([...removedIds, ...pendingRemoveIds]))
      : [];
    const mergedSet = new Set(mergedRemoved);
    const activePool = items.filter((item) => !mergedSet.has(item.id));

    if (activePool.length === 0) return;

    if (removeAfterSpin && pendingRemoveIds.length > 0) {
      setRemovedIds(mergedRemoved);
      setPendingRemoveIds([]);
    }

    const activeSlices = buildColorSlices(activePool);
    const { picks, leadSliceId } = drawColorSequence(activePool, spinCount, removeAfterSpin);
    if (picks.length === 0 || !leadSliceId) return;

    const leadSlice = activeSlices.find((s) => s.id === leadSliceId) ?? activeSlices[0];
    const targetRotation = computeLandingRotation(leadSlice, rotation);

    const finalize = () => {
      setIsSpinning(false);
      setResults(picks);
      setHistory((prev) => [...picks, ...prev].slice(0, 24));
      if (removeAfterSpin) {
        const pickedIds = Array.from(new Set(picks.map((p) => p.sliceId)));
        setPendingRemoveIds(pickedIds);
      }
      spinTimerRef.current = null;
    };

    setIsSpinning(true);
    setRotation(targetRotation);

    if (prefersReducedMotion()) {
      finalize();
      return;
    }

    if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
    spinTimerRef.current = window.setTimeout(finalize, SPIN_DURATION_MS);
  }, [isSpinning, removeAfterSpin, removedIds, pendingRemoveIds, items, spinCount, rotation]);

  const handleAddColor = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (items.length >= MAX_SLICES) return;
      const normalized = normalizeHex(newHexInput);
      if (!normalized) {
        setHexError(true);
        return;
      }
      setHexError(false);
      const id = `custom-${customIdRef.current++}`;
      const label = newNameInput.trim() || normalized;
      const safeWeight = Math.min(MAX_WEIGHT, Math.max(MIN_WEIGHT, Math.round(newWeightInput) || 1));
      setItems((prev) => [...prev, { id, name: label, hex: normalized, weight: safeWeight }]);
      setNewNameInput('');
    },
    [items.length, newHexInput, newNameInput, newWeightInput]
  );

  const handleRemoveSlice = useCallback((id: string) => {
    setItems((prev) => {
      if (prev.length <= MIN_SLICES) return prev;
      return prev.filter((item) => item.id !== id);
    });
    setRemovedIds((prev) => prev.filter((rid) => rid !== id));
    setPendingRemoveIds((prev) => prev.filter((rid) => rid !== id));
  }, []);

  const handleUpdateSliceName = useCallback((id: string, name: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, name } : item)));
  }, []);

  const handleUpdateSliceHex = useCallback((id: string, rawHex: string) => {
    const normalized = normalizeHex(rawHex);
    if (!normalized) return;
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, hex: normalized } : item)));
  }, []);

  const handleUpdateSliceWeight = useCallback((id: string, rawWeight: number) => {
    const safeWeight = Math.min(MAX_WEIGHT, Math.max(MIN_WEIGHT, Math.round(rawWeight) || 1));
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, weight: safeWeight } : item))
    );
  }, []);

  const wcagGradeText = useCallback(
    (grade: WcagGrade) => {
      if (grade === 'AAA') return t('wcagGradeAAA');
      if (grade === 'AA') return t('wcagGradeAA');
      if (grade === 'AA_LARGE') return t('wcagGradeLarge');
      return t('wcagGradeFail');
    },
    [t]
  );

  const presetLabel = useCallback(
    (key: ColorPresetKey) => t(`preset_${key}`),
    [t]
  );

  const getExportText = useCallback(() => {
    const header = t('txtHeader', {
      preset: presetLabel(activePreset),
      count: results.length,
    });
    const lines = results.map(
      (r) =>
        `${r.step}. ${r.name} | ${r.hex} | ${r.rgb} | ${r.hsl} | WCAG ${r.wcag.bestTextHex} (${r.wcag.bestRatio}:1 ${wcagGradeText(r.wcag.grade)})`
    );
    return [header, ...lines].join('\n');
  }, [activePreset, presetLabel, results, t, wcagGradeText]);

  const getExportCsv = useCallback(() => {
    const header = [
      csvCell(t('csvStep')),
      csvCell(t('csvName')),
      csvCell(t('csvHex')),
      csvCell(t('csvRgb')),
      csvCell(t('csvHsl')),
      csvCell(t('csvBestText')),
      csvCell(t('csvContrast')),
    ].join(',');
    const rows = results.map((r) =>
      [
        csvCell(String(r.step)),
        csvCell(r.name),
        csvCell(r.hex),
        csvCell(r.rgb),
        csvCell(r.hsl),
        csvCell(r.wcag.bestTextHex),
        csvCell(`${r.wcag.bestRatio}:1 (${wcagGradeText(r.wcag.grade)})`),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  }, [results, t, wcagGradeText]);

  const isPoolExhausted = removeAfterSpin && nextAvailableItems.length === 0;
  const effectiveBatchCount = removeAfterSpin
    ? Math.min(spinCount, Math.max(1, nextAvailableItems.length))
    : spinCount;

  const pickerSwatchHex = normalizeHex(newHexInput) ?? '#FF6B6B';

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. 6 套色盘预设一键切换 */}
      <div className="card p-4 sm:p-5 bg-white min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
            {t('presetHeading')}
          </h3>
          <span dir="auto" className="text-xs text-neutral-500 tabular-nums">
            {t('remainingCount', {
              active: nextAvailableItems.length,
              total: items.length,
            })}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 min-w-0" role="group" aria-label={t('presetHeading')}>
          {PRESET_ORDER.map((key) => {
            const isActive = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectPreset(key)}
                className={`max-w-full rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                  isActive
                    ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-sm'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {presetLabel(key)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. 主双栏：左侧彩色转盘 + 右侧实时结果与色值卡 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* 左栏：转盘 + 连抽控制 + 无放回开关 */}
        <div className="lg:col-span-6 card p-4 sm:p-6 bg-white min-w-0 flex flex-col items-center gap-5">
          {/* 转盘 SVG 容器（强制 dir="ltr" 包裹，绝不放 svg 属性上） */}
          <div dir="ltr" className="relative w-full max-w-[320px] aspect-square select-none">
            {/* 顶部 12 点钟指针 */}
            <div
              className="pointer-events-none absolute left-1/2 -top-2 z-20 -translate-x-1/2 drop-shadow-md"
              aria-hidden="true"
            >
              <svg width="28" height="30" viewBox="0 0 28 30" className="block">
                <polygon
                  points="14,28 2,4 26,4"
                  className="fill-neutral-900 stroke-white"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* 旋转盘面 */}
            <div
              className="h-full w-full"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning
                  ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.14, 0.85, 0.22, 1)`
                  : 'none',
              }}
            >
              <svg viewBox="0 0 320 320" className="block h-full w-full" aria-hidden="true">
                <circle
                  cx={WHEEL_CENTER}
                  cy={WHEEL_CENTER}
                  r={WHEEL_RADIUS + 6}
                  className="fill-neutral-900"
                />
                {slices.length === 0 && (
                  <circle
                    cx={WHEEL_CENTER}
                    cy={WHEEL_CENTER}
                    r={WHEEL_RADIUS}
                    className="fill-neutral-200"
                  />
                )}
                {slices.map((slice) => {
                  const isPending = pendingSet.has(slice.id);
                  if (slices.length === 1) {
                    return (
                      <circle
                        key={slice.id}
                        cx={WHEEL_CENTER}
                        cy={WHEEL_CENTER}
                        r={WHEEL_RADIUS}
                        fill={slice.hex}
                        opacity={isPending ? 0.35 : 1}
                      />
                    );
                  }
                  return (
                    <path
                      key={slice.id}
                      d={buildWheelSlicePath(slice.startAngle, slice.sweepAngle)}
                      fill={slice.hex}
                      opacity={isPending ? 0.35 : 1}
                      stroke="#FFFFFF"
                      strokeWidth={slices.length > 16 ? 1 : 2}
                      strokeLinejoin="round"
                    />
                  );
                })}
                {slices.map((slice) => {
                  if (slice.sweepAngle < 14) return null;
                  const midAngle = slice.startAngle + slice.sweepAngle / 2;
                  const labelRadius = WHEEL_RADIUS * 0.66;
                  const rad = ((midAngle - 90) * Math.PI) / 180;
                  const x = WHEEL_CENTER + labelRadius * Math.cos(rad);
                  const y = WHEEL_CENTER + labelRadius * Math.sin(rad);
                  const textRotate = midAngle - 90;
                  const fontSize = slice.sweepAngle >= 45 ? 11.5 : slice.sweepAngle >= 28 ? 9.5 : 8;
                  const maxChars = slice.sweepAngle >= 45 ? 13 : slice.sweepAngle >= 28 ? 10 : 7;
                  return (
                    <text
                      key={`lbl-${slice.id}`}
                      x={x}
                      y={y}
                      fill={slice.textColor}
                      fontSize={fontSize}
                      fontWeight={700}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${textRotate} ${x.toFixed(2)} ${y.toFixed(2)})`}
                    >
                      {truncateLabel(slice.name, maxChars)}
                    </text>
                  );
                })}
                <circle
                  cx={WHEEL_CENTER}
                  cy={WHEEL_CENTER}
                  r={WHEEL_HUB_RADIUS}
                  className="fill-white stroke-neutral-900"
                  strokeWidth="3"
                />
              </svg>
            </div>

            {/* 中央一键旋转按钮 */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || isPoolExhausted}
              aria-label={t('spinButton')}
              className="absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-neutral-900 bg-white text-xs font-bold text-neutral-900 shadow-md transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {t('spinHubLabel')}
            </button>
          </div>

          {/* 旋转次数（1 或连抽 2-5 次配色方案） */}
          <div className="w-full space-y-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-medium text-neutral-600 break-words">
                {t('spinCountLabel')}
              </span>
              <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={t('spinCountLabel')}>
                {SPIN_COUNTS.map((count) => {
                  const active = spinCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSpinCount(count)}
                      className={`rounded-lg border py-2 text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                        active
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {count === 1 ? t('spinCountSingle') : t('spinCountBatch', { count })}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 无放回配色挑战开关 */}
            <label className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={removeAfterSpin}
                onChange={(e) => handleToggleRemoveMode(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="min-w-0 space-y-0.5">
                <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                  {t('removeAfterSpinLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('removeAfterSpinHint')}
                </span>
              </span>
            </label>

            {/* 主旋转按钮 + 恢复色池按钮 */}
            <div className="flex flex-wrap gap-2 min-w-0">
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || isPoolExhausted}
                className="btn btn-primary flex-1 min-w-[140px] py-2.5 text-sm sm:text-base font-semibold disabled:opacity-50"
              >
                {isSpinning
                  ? t('spinningLabel')
                  : effectiveBatchCount > 1
                    ? t('spinBatchButton', { count: effectiveBatchCount })
                    : t('spinButton')}
              </button>

              {(removedIds.length > 0 || pendingRemoveIds.length > 0) && (
                <button
                  type="button"
                  onClick={handleRestorePool}
                  className="btn btn-secondary py-2.5 px-4 text-sm"
                >
                  {t('restorePoolButton')}
                </button>
              )}
            </div>

            {isPoolExhausted && (
              <p
                dir="auto"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 break-words"
              >
                {t('poolExhaustedNotice')}
              </p>
            )}
          </div>
        </div>

        {/* 右栏：抽色结果（HEX/RGB/HSL + WCAG 对比度 + 导出） */}
        <div
          aria-live="polite"
          className="lg:col-span-6 card p-4 sm:p-6 bg-white min-w-0 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {t('resultsHeading')}
            </h3>
            {results.length > 0 && (
              <ResultToolbar
                getText={getExportText}
                getCsv={getExportCsv}
                fileName="color-wheel-palette"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          {results.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center min-h-[220px]">
              <p dir="auto" className="text-sm text-neutral-500 max-w-sm break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              {/* 多色连抽时展示调色条 */}
              {results.length > 1 && (
                <div className="space-y-1.5 min-w-0">
                  <span dir="auto" className="block text-xs font-medium text-neutral-500 break-words">
                    {t('paletteStripLabel')}
                  </span>
                  <div
                    dir="ltr"
                    className="flex h-12 w-full overflow-hidden rounded-xl border border-neutral-200 shadow-sm"
                  >
                    {results.map((item) => (
                      <div
                        key={`strip-${item.step}-${item.sliceId}`}
                        className="flex flex-1 items-center justify-center px-1 text-[10px] sm:text-xs font-mono font-bold"
                        style={{ backgroundColor: item.hex, color: item.wcag.bestTextHex }}
                      >
                        {item.hex}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 逐色卡片：HEX / RGB / HSL 一键复制 + WCAG 对比度建议 */}
              <div className="space-y-3 min-w-0">
                {results.map((item) => (
                  <article
                    key={`res-${item.step}-${item.sliceId}`}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3.5 min-w-0 space-y-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-12 w-12 shrink-0 rounded-lg border border-black/10 shadow-sm flex items-center justify-center text-xs font-bold"
                        style={{ backgroundColor: item.hex, color: item.wcag.bestTextHex }}
                        aria-hidden="true"
                      >
                        Aa
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="rounded bg-primary-100 px-1.5 py-0.5 text-[11px] font-semibold text-primary-800">
                            {results.length === 1
                              ? t('winnerBadge')
                              : t('pickStepLabel', { step: item.step })}
                          </span>
                          <p
                            dir="auto"
                            className="text-sm sm:text-base font-bold text-neutral-900 break-words"
                          >
                            {item.name}
                          </p>
                        </div>
                        <p dir="ltr" className="mt-0.5 text-xs font-mono text-neutral-600 break-all">
                          {item.hex} · {item.rgb} · {item.hsl}
                        </p>
                      </div>
                    </div>

                    {/* 一键复制 HEX / RGB / HSL */}
                    <div className="flex flex-wrap gap-1.5 min-w-0">
                      {(
                        [
                          ['hex', t('copyHex'), item.hex],
                          ['rgb', t('copyRgb'), item.rgb],
                          ['hsl', t('copyHsl'), item.hsl],
                        ] as const
                      ).map(([kind, label, val]) => {
                        const fieldKey = `${item.step}-${kind}`;
                        const isCopied = copiedField === fieldKey;
                        return (
                          <button
                            key={fieldKey}
                            type="button"
                            onClick={() => handleCopySnippet(fieldKey, val)}
                            className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                          >
                            {isCopied ? t('copiedShort') : label}
                          </button>
                        );
                      })}
                    </div>

                    {/* WCAG 对比度建议 */}
                    <div className="rounded-lg border border-neutral-200 bg-white p-2.5 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                        <span dir="auto" className="text-xs font-semibold text-neutral-700 break-words">
                          {t('wcagHeading')}
                        </span>
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {item.wcag.bestTextHex === '#FFFFFF'
                            ? t('wcagRecommendWhite')
                            : t('wcagRecommendBlack')}{' '}
                          ·{' '}
                          <span dir="ltr" className="tabular-nums">
                            {item.wcag.bestRatio}:1 ({wcagGradeText(item.wcag.grade)})
                          </span>
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-neutral-600">
                        <span>
                          {t('wcagWhiteLabel')}:{' '}
                          <strong dir="ltr" className="font-mono tabular-nums text-neutral-900">
                            {item.wcag.whiteRatio}:1
                          </strong>
                        </span>
                        <span>
                          {t('wcagBlackLabel')}:{' '}
                          <strong dir="ltr" className="font-mono tabular-nums text-neutral-900">
                            {item.wcag.blackRatio}:1
                          </strong>
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 历史抽色条 */}
          {history.length > 0 && (
            <div className="pt-3 border-t border-neutral-100 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span dir="auto" className="text-xs font-semibold text-neutral-600 break-words">
                  {t('historyHeading')}
                </span>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs text-neutral-500 hover:text-neutral-800 underline"
                >
                  {t('clearHistoryButton')}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 min-w-0">
                {history.map((entry, idx) => (
                  <button
                    key={`hist-${idx}-${entry.sliceId}-${entry.hex}`}
                    type="button"
                    onClick={() => handleCopySnippet(`hist-${idx}`, entry.hex)}
                    title={`${entry.name} (${entry.hex})`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2 py-1 text-[11px] font-mono text-neutral-700 hover:bg-neutral-50"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: entry.hex }}
                      aria-hidden="true"
                    />
                    <span dir="ltr">
                      {copiedField === `hist-${idx}` ? t('copiedShort') : entry.hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. 自定义色块编辑器：自由增删色块、改 HEX / 名称 / 权重 */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h3 dir="auto" className="text-base font-bold text-neutral-900 break-words">
              {t('editorHeading')}
            </h3>
            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700 tabular-nums">
              {t('sliceCountBadge', { count: items.length })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleSelectPreset(activePreset)}
            className="text-xs sm:text-sm font-medium text-primary-700 hover:text-primary-800 underline"
          >
            {t('resetPresetButton')}
          </button>
        </div>

        {/* 新增自定义色块表单 */}
        <form onSubmit={handleAddColor} className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-3 min-w-0">
          <span dir="auto" className="block text-xs font-semibold text-neutral-700 break-words">
            {t('addColorHeading')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center min-w-0">
            <div className="sm:col-span-3 flex items-center gap-2 min-w-0">
              <input
                type="color"
                value={pickerSwatchHex}
                onChange={(e) => {
                  setNewHexInput(e.target.value.toUpperCase());
                  setHexError(false);
                }}
                aria-label={t('hexPlaceholder')}
                className="h-9 w-10 shrink-0 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
              />
              <input
                type="text"
                dir="ltr"
                value={newHexInput}
                onChange={(e) => {
                  setNewHexInput(e.target.value);
                  setHexError(false);
                }}
                placeholder={t('hexPlaceholder')}
                maxLength={7}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-mono text-neutral-900"
              />
            </div>

            <div className="sm:col-span-5 min-w-0">
              <input
                type="text"
                dir="auto"
                value={newNameInput}
                onChange={(e) => setNewNameInput(e.target.value)}
                placeholder={t('colorNamePlaceholder')}
                maxLength={32}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900"
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-1.5 min-w-0">
              <label className="text-xs text-neutral-600 shrink-0" htmlFor="new-color-weight">
                {t('weightLabel')}
              </label>
              <input
                id="new-color-weight"
                type="number"
                dir="ltr"
                min={MIN_WEIGHT}
                max={MAX_WEIGHT}
                value={newWeightInput}
                onChange={(e) => setNewWeightInput(Number(e.target.value))}
                className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm font-mono text-neutral-900 tabular-nums"
              />
            </div>

            <div className="sm:col-span-2 min-w-0">
              <button
                type="submit"
                disabled={items.length >= MAX_SLICES}
                className="btn btn-primary w-full py-1.5 text-sm font-medium disabled:opacity-50"
              >
                {t('addColorButton')}
              </button>
            </div>
          </div>

          {hexError && (
            <p dir="auto" className="text-xs text-red-600 break-words">
              {t('invalidHexError')}
            </p>
          )}
          {items.length >= MAX_SLICES && (
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('maxSlicesNotice')}
            </p>
          )}
        </form>

        {/* 现有色块列表 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-w-0">
          {items.map((item, idx) => {
            const isOut = removedSet.has(item.id) || pendingSet.has(item.id);
            return (
              <div
                key={item.id}
                className={`flex items-center gap-2 rounded-xl border p-2.5 min-w-0 ${
                  isOut
                    ? 'border-neutral-200 bg-neutral-100/70 opacity-65'
                    : 'border-neutral-200 bg-white'
                }`}
              >
                <input
                  type="color"
                  value={item.hex}
                  onChange={(e) => handleUpdateSliceHex(item.id, e.target.value)}
                  aria-label={`${item.name} HEX`}
                  className="h-8 w-8 shrink-0 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    type="text"
                    dir="auto"
                    value={item.name}
                    onChange={(e) => handleUpdateSliceName(item.id, e.target.value)}
                    aria-label={t('sliceNameAria', { index: idx + 1 })}
                    className="w-full min-w-0 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs sm:text-sm font-medium text-neutral-900 hover:border-neutral-200 focus:border-primary-400 focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500">
                    <span dir="ltr" className="font-mono">
                      {item.hex}
                    </span>
                    <label className="inline-flex items-center gap-1">
                      <span>{t('weightLabel')}</span>
                      <input
                        type="number"
                        dir="ltr"
                        min={MIN_WEIGHT}
                        max={MAX_WEIGHT}
                        value={item.weight}
                        onChange={(e) => handleUpdateSliceWeight(item.id, Number(e.target.value))}
                        aria-label={t('sliceWeightAria', { name: item.name })}
                        className="w-12 rounded border border-neutral-200 bg-neutral-50 px-1 py-0.5 text-[11px] font-mono text-neutral-800 tabular-nums"
                      />
                    </label>
                    {isOut && (
                      <span className="rounded bg-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-700">
                        {t('sliceDrawnTag')}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveSlice(item.id)}
                  disabled={items.length <= MIN_SLICES}
                  aria-label={t('removeSliceAria', { name: item.name })}
                  className="h-7 w-7 shrink-0 rounded-lg border border-neutral-200 text-xs font-bold text-neutral-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-35"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>

        {items.length <= MIN_SLICES && (
          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {t('minSlicesNotice')}
          </p>
        )}
      </div>
    </div>
  );
}
