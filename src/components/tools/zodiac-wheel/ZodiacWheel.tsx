'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import { copyText } from '@/utils/download';
import {
  WESTERN_SIGNS,
  CHINESE_SIGNS,
  WESTERN_ELEMENT_BADGE,
  CHINESE_ELEMENT_BADGE,
  getPairSynergy,
  type ZodiacMode,
  type WesternElement,
  type WesternModality,
  type ChineseElement,
  type WesternSignId,
  type ChineseSignId,
  type PairSynergyKey,
} from '@/utils/zodiacData';

type DrawMode = 'single' | 'pair';
type WesternFilterKey = 'all' | WesternElement | WesternModality;
type ChineseFilterKey = 'all' | ChineseElement;

interface SpinResult {
  id: number;
  mode: ZodiacMode;
  drawMode: DrawMode;
  primaryId: WesternSignId | ChineseSignId;
  secondaryId?: WesternSignId | ChineseSignId;
  synergy?: PairSynergyKey;
  eliminated: boolean;
}

const CX = 210;
const CY = 210;
const RADIUS = 188;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export function ZodiacWheel() {
  const t = useTranslations('tools.zodiacWheel.ui');

  const [mode, setMode] = useState<ZodiacMode>('western');
  const [drawMode, setDrawMode] = useState<DrawMode>('single');
  const [eliminationMode, setEliminationMode] = useState(false);

  const [activeWesternIds, setActiveWesternIds] = useState<WesternSignId[]>(() =>
    WESTERN_SIGNS.map((s) => s.id)
  );
  const [activeChineseIds, setActiveChineseIds] = useState<ChineseSignId[]>(() =>
    CHINESE_SIGNS.map((s) => s.id)
  );

  // Wheel slice list frozen while landing so elimination does not snap the wheel prematurely
  const [renderedIds, setRenderedIds] = useState<string[]>(() => WESTERN_SIGNS.map((s) => s.id));
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentResult, setCurrentResult] = useState<SpinResult | null>(null);
  const [history, setHistory] = useState<SpinResult[]>([]);
  const [copiedId, setCopiedId] = useState<'result' | 'history' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextResultIdRef = useRef(1);

  const activeIds: string[] = mode === 'western' ? activeWesternIds : activeChineseIds;

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (removeTimerRef.current !== null) {
      clearTimeout(removeTimerRef.current);
      removeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Keep rendered wheel synchronized when user manually switches mode or toggles sectors while idle
  useEffect(() => {
    if (!isSpinning && removeTimerRef.current === null) {
      setRenderedIds(activeIds);
    }
  }, [activeIds, isSpinning]);

  const wheelItems = useMemo(() => {
    const ids = renderedIds.length > 0 ? renderedIds : activeIds;
    if (mode === 'western') {
      const lookup = new Map(WESTERN_SIGNS.map((s) => [s.id, s]));
      return ids
        .map((id) => lookup.get(id as WesternSignId))
        .filter((item): item is (typeof WESTERN_SIGNS)[number] => Boolean(item));
    }
    const lookup = new Map(CHINESE_SIGNS.map((s) => [s.id, s]));
    return ids
      .map((id) => lookup.get(id as ChineseSignId))
      .filter((item): item is (typeof CHINESE_SIGNS)[number] => Boolean(item));
  }, [mode, renderedIds, activeIds]);

  const getSignName = useCallback(
    (targetMode: ZodiacMode, id: string) =>
      targetMode === 'western' ? t(`western.${id}.name`) : t(`chinese.${id}.name`),
    [t]
  );

  const getSignDatesOrYears = useCallback(
    (targetMode: ZodiacMode, id: string) => {
      if (targetMode === 'western') return t(`western.${id}.dates`);
      const found = CHINESE_SIGNS.find((s) => s.id === id);
      return found?.years ?? '';
    },
    [t]
  );

  const getSignTraits = useCallback(
    (targetMode: ZodiacMode, id: string): string[] => {
      const raw = targetMode === 'western' ? t(`western.${id}.traits`) : t(`chinese.${id}.traits`);
      return raw
        .split('·')
        .map((part) => part.trim())
        .filter(Boolean);
    },
    [t]
  );

  const handleModeChange = (nextMode: ZodiacMode) => {
    if (nextMode === mode) return;
    clearTimers();
    setIsSpinning(false);
    setErrorMsg(null);
    setMode(nextMode);
    const nextIds = nextMode === 'western' ? activeWesternIds : activeChineseIds;
    setRenderedIds(nextIds);
    setCurrentResult(null);
  };

  const applyWesternFilter = (filter: WesternFilterKey) => {
    clearTimers();
    setIsSpinning(false);
    setErrorMsg(null);
    let next: WesternSignId[];
    if (filter === 'all') {
      next = WESTERN_SIGNS.map((s) => s.id);
    } else if (
      filter === 'fire' ||
      filter === 'earth' ||
      filter === 'air' ||
      filter === 'water'
    ) {
      next = WESTERN_SIGNS.filter((s) => s.element === filter).map((s) => s.id);
    } else {
      next = WESTERN_SIGNS.filter((s) => s.modality === filter).map((s) => s.id);
    }
    setActiveWesternIds(next);
    setRenderedIds(next);
  };

  const applyChineseFilter = (filter: ChineseFilterKey) => {
    clearTimers();
    setIsSpinning(false);
    setErrorMsg(null);
    const next =
      filter === 'all'
        ? CHINESE_SIGNS.map((s) => s.id)
        : CHINESE_SIGNS.filter((s) => s.element === filter).map((s) => s.id);
    setActiveChineseIds(next);
    setRenderedIds(next);
  };

  const toggleSign = (id: string) => {
    if (isSpinning) return;
    clearTimers();
    setErrorMsg(null);
    if (mode === 'western') {
      const signId = id as WesternSignId;
      const next = activeWesternIds.includes(signId)
        ? activeWesternIds.filter((item) => item !== signId)
        : WESTERN_SIGNS.map((s) => s.id).filter(
            (item) => activeWesternIds.includes(item) || item === signId
          );
      setActiveWesternIds(next);
      setRenderedIds(next);
    } else {
      const signId = id as ChineseSignId;
      const next = activeChineseIds.includes(signId)
        ? activeChineseIds.filter((item) => item !== signId)
        : CHINESE_SIGNS.map((s) => s.id).filter(
            (item) => activeChineseIds.includes(item) || item === signId
          );
      setActiveChineseIds(next);
      setRenderedIds(next);
    }
  };

  const handleRestoreAll = () => {
    clearTimers();
    setIsSpinning(false);
    setErrorMsg(null);
    if (mode === 'western') {
      const all = WESTERN_SIGNS.map((s) => s.id);
      setActiveWesternIds(all);
      setRenderedIds(all);
    } else {
      const all = CHINESE_SIGNS.map((s) => s.id);
      setActiveChineseIds(all);
      setRenderedIds(all);
    }
  };

  const handleSpin = () => {
    if (isSpinning) return;
    clearTimers();
    setErrorMsg(null);

    const pool = [...activeIds];
    if (pool.length === 0) {
      setErrorMsg(t('errorNoActive'));
      return;
    }
    if (drawMode === 'pair' && pool.length < 2) {
      setErrorMsg(t('errorPairNeedsTwo'));
      return;
    }

    // Lock the wheel sectors to the exact active pool for this spin
    setRenderedIds(pool);

    // 1. CSPRNG-first unbiased selection BEFORE animation begins
    const primaryIndex = randomInt(pool.length);
    const primaryId = pool[primaryIndex] as WesternSignId | ChineseSignId;

    let secondaryId: (WesternSignId | ChineseSignId) | undefined;
    let synergy: PairSynergyKey | undefined;

    if (drawMode === 'pair') {
      const remaining = pool.filter((_, idx) => idx !== primaryIndex);
      const secondaryIndex = randomInt(remaining.length);
      secondaryId = remaining[secondaryIndex] as WesternSignId | ChineseSignId;

      if (mode === 'western') {
        const firstMeta = WESTERN_SIGNS.find((s) => s.id === primaryId)!;
        const secondMeta = WESTERN_SIGNS.find((s) => s.id === secondaryId)!;
        synergy = getPairSynergy('western', firstMeta.element, secondMeta.element);
      } else {
        const firstMeta = CHINESE_SIGNS.find((s) => s.id === primaryId)!;
        const secondMeta = CHINESE_SIGNS.find((s) => s.id === secondaryId)!;
        synergy = getPairSynergy('chinese', firstMeta.element, secondMeta.element);
      }
    }

    // 2. Compute exact landing angle so primaryIndex aligns under top pointer (12 o'clock)
    const sliceAngle = 360 / pool.length;
    const centerFromTop = (primaryIndex + 0.5) * sliceAngle;
    const jitterRatio = pool.length === 1 ? 0 : (randomInt(1001) / 1000 - 0.5) * 0.5;
    const jitterDeg = jitterRatio * sliceAngle;
    const targetMod = (((360 - centerFromTop + jitterDeg) % 360) + 360) % 360;
    const currentMod = ((rotationRef.current % 360) + 360) % 360;
    const deltaMod = (((targetMod - currentMod) % 360) + 360) % 360;
    const extraTurns = (5 + randomInt(3)) * 360;

    const startRotation = rotationRef.current;
    const targetRotation = startRotation + extraTurns + deltaMod;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const durationMs = prefersReduced ? 0 : 3200;

    const finishSpin = () => {
      rotationRef.current = targetRotation;
      setRotation(targetRotation);
      setIsSpinning(false);

      const entry: SpinResult = {
        id: nextResultIdRef.current++,
        mode,
        drawMode,
        primaryId,
        secondaryId,
        synergy,
        eliminated: eliminationMode,
      };
      setCurrentResult(entry);
      setHistory((prev) => [entry, ...prev].slice(0, 30));

      if (eliminationMode) {
        const toRemove = new Set<string>(secondaryId ? [primaryId, secondaryId] : [primaryId]);
        const nextPool = pool.filter((id) => !toRemove.has(id));
        if (mode === 'western') {
          setActiveWesternIds(nextPool as WesternSignId[]);
        } else {
          setActiveChineseIds(nextPool as ChineseSignId[]);
        }
        // Keep the landed sector visible briefly before removing its wedge from the SVG wheel
        removeTimerRef.current = setTimeout(() => {
          removeTimerRef.current = null;
          setRenderedIds(nextPool);
        }, 850);
      }
    };

    if (durationMs === 0) {
      finishSpin();
      return;
    }

    setIsSpinning(true);
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Quartic ease-out for crisp deceleration
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = startRotation + (targetRotation - startRotation) * eased;
      rotationRef.current = current;
      setRotation(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        finishSpin();
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const formatResultText = (res: SpinResult): string => {
    const firstName = getSignName(res.mode, res.primaryId);
    const firstDates = getSignDatesOrYears(res.mode, res.primaryId);
    if (res.drawMode === 'pair' && res.secondaryId) {
      const secondName = getSignName(res.mode, res.secondaryId);
      const secondDates = getSignDatesOrYears(res.mode, res.secondaryId);
      return `${firstName} (${firstDates}) × ${secondName} (${secondDates})`;
    }
    const traits = getSignTraits(res.mode, res.primaryId).join(', ');
    return `${firstName} (${firstDates}) — ${traits}`;
  };

  const handleCopyResult = async () => {
    if (!currentResult) return;
    const ok = await copyText(formatResultText(currentResult));
    if (ok) {
      setCopiedId('result');
      setTimeout(() => setCopiedId((prev) => (prev === 'result' ? null : prev)), 1800);
    }
  };

  const handleCopyHistory = async () => {
    if (history.length === 0) return;
    const lines = history.map((item, idx) => `${history.length - idx}. ${formatResultText(item)}`);
    const ok = await copyText(lines.join('\n'));
    if (ok) {
      setCopiedId('history');
      setTimeout(() => setCopiedId((prev) => (prev === 'history' ? null : prev)), 1800);
    }
  };

  const renderSignCard = (targetMode: ZodiacMode, signId: string, labelKey?: string) => {
    if (targetMode === 'western') {
      const meta = WESTERN_SIGNS.find((s) => s.id === signId)!;
      const traits = getSignTraits('western', signId);
      return (
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 min-w-0 space-y-2.5">
          {labelKey && (
            <p
              dir="auto"
              className="text-xs font-semibold uppercase tracking-wide text-neutral-500 break-words"
            >
              {t(labelKey)}
            </p>
          )}
          <div className="flex items-center gap-3 min-w-0">
            <span
              dir="ltr"
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl font-bold text-white shadow-sm"
              style={{ backgroundColor: meta.color }}
            >
              {meta.symbol}
            </span>
            <div className="min-w-0">
              <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
                {t(`western.${signId}.name`)}
              </h3>
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words tabular-nums">
                {t(`western.${signId}.dates`)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <span
              dir="auto"
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${WESTERN_ELEMENT_BADGE[meta.element]}`}
            >
              {t(`elements.${meta.element}`)}
            </span>
            <span
              dir="auto"
              className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
            >
              {t(`modalities.${meta.modality}`)}
            </span>
            <span
              dir="auto"
              className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700"
            >
              {t('rulerBadge', { ruler: t(`western.${signId}.ruler`) })}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {traits.map((trait) => (
              <span
                key={trait}
                dir="auto"
                className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700 break-words"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>
      );
    }

    const meta = CHINESE_SIGNS.find((s) => s.id === signId)!;
    const traits = getSignTraits('chinese', signId);
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 min-w-0 space-y-2.5">
        {labelKey && (
          <p
            dir="auto"
            className="text-xs font-semibold uppercase tracking-wide text-neutral-500 break-words"
          >
            {t(labelKey)}
          </p>
        )}
        <div className="flex items-center gap-3 min-w-0">
          <span
            dir="ltr"
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl text-white shadow-sm"
            style={{ backgroundColor: meta.color }}
          >
            {meta.symbol}
          </span>
          <div className="min-w-0">
            <h3 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t(`chinese.${signId}.name`)}
            </h3>
            <p dir="ltr" className="text-xs sm:text-sm text-neutral-500 tabular-nums break-words">
              {meta.years}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span
            dir="auto"
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${CHINESE_ELEMENT_BADGE[meta.element]}`}
          >
            {t(`chineseElements.${meta.element}`)}
          </span>
          <span
            dir="auto"
            className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-medium text-neutral-700"
          >
            {t(`polarity.${meta.polarity}`)}
          </span>
          <span
            dir="ltr"
            className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700"
          >
            {t('branchBadge', { branch: meta.branch })}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {traits.map((trait) => (
            <span
              key={trait}
              dir="auto"
              className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700 break-words"
            >
              {trait}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const activeFilterWestern: WesternFilterKey | null = useMemo(() => {
    if (mode !== 'western') return null;
    if (activeWesternIds.length === 12) return 'all';
    const set = new Set(activeWesternIds);
    const elements: WesternElement[] = ['fire', 'earth', 'air', 'water'];
    for (const el of elements) {
      const group = WESTERN_SIGNS.filter((s) => s.element === el).map((s) => s.id);
      if (group.length === set.size && group.every((id) => set.has(id))) return el;
    }
    const modalities: WesternModality[] = ['cardinal', 'fixed', 'mutable'];
    for (const mod of modalities) {
      const group = WESTERN_SIGNS.filter((s) => s.modality === mod).map((s) => s.id);
      if (group.length === set.size && group.every((id) => set.has(id))) return mod;
    }
    return null;
  }, [mode, activeWesternIds]);

  const activeFilterChinese: ChineseFilterKey | null = useMemo(() => {
    if (mode !== 'chinese') return null;
    if (activeChineseIds.length === 12) return 'all';
    const set = new Set(activeChineseIds);
    const elements: ChineseElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];
    for (const el of elements) {
      const group = CHINESE_SIGNS.filter((s) => s.element === el).map((s) => s.id);
      if (group.length === set.size && group.every((id) => set.has(id))) return el;
    }
    return null;
  }, [mode, activeChineseIds]);

  const perSliceOdds = activeIds.length > 0 ? (100 / activeIds.length).toFixed(1) : '0.0';

  const pillClass = (active: boolean) =>
    `rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
      active
        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
    }`;

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      {/* Top Mode & Draw Settings Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-neutral-100 min-w-0">
        {/* Western vs Chinese Zodiac Mode */}
        <div
          role="tablist"
          aria-label={t('systemModeLabel')}
          className="inline-flex rounded-xl bg-neutral-100 p-1 w-full sm:w-auto min-w-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'western'}
            onClick={() => handleModeChange('western')}
            className={`flex-1 sm:flex-none rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
              mode === 'western'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t('modeWestern')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'chinese'}
            onClick={() => handleModeChange('chinese')}
            className={`flex-1 sm:flex-none rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-all ${
              mode === 'chinese'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t('modeChinese')}
          </button>
        </div>

        {/* Single vs Pair Match & Elimination Toggle */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div
            role="group"
            aria-label={t('drawModeLabel')}
            className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5"
          >
            <button
              type="button"
              onClick={() => {
                setDrawMode('single');
                setErrorMsg(null);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                drawMode === 'single'
                  ? 'bg-primary-600 text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('drawSingle')}
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawMode('pair');
                setErrorMsg(null);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                drawMode === 'pair'
                  ? 'bg-primary-600 text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {t('drawPair')}
            </button>
          </div>

          <label className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={eliminationMode}
              onChange={(e) => setEliminationMode(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto">{t('eliminationToggle')}</span>
          </label>
        </div>
      </div>

      {/* Main Grid: Wheel Left + Result & Controls Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Left: SVG Wheel & Primary Spin Action */}
        <div className="lg:col-span-6 flex flex-col items-center gap-4 min-w-0">
          <div dir="ltr" className="relative w-full max-w-[380px] mx-auto select-none">
            {/* Top Pointer Triangle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10 drop-shadow-md"
            >
              <svg width="30" height="32" viewBox="0 0 30 32" fill="none">
                <path
                  d="M15 30L3 6C2.3 4.6 3.3 3 4.8 3H25.2C26.7 3 27.7 4.6 27 6L15 30Z"
                  fill="#111827"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="15" cy="9" r="3" fill="#FACC15" />
              </svg>
            </div>

            <svg
              viewBox="0 0 420 420"
              role="img"
              aria-label={t('wheelAriaLabel', { count: wheelItems.length })}
              className="w-full h-auto aspect-square block drop-shadow-sm"
            >
              {/* Outer Celestial Ring */}
              <circle
                cx={CX}
                cy={CY}
                r={RADIUS + 11}
                fill="#0F172A"
                stroke="#334155"
                strokeWidth="2"
              />
              {Array.from({ length: 24 }).map((_, idx) => {
                const angle = idx * 15;
                const p1 = polarToCartesian(CX, CY, RADIUS + 3, angle);
                const p2 = polarToCartesian(CX, CY, RADIUS + 8, angle);
                return (
                  <line
                    key={idx}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={idx % 2 === 0 ? '#FACC15' : '#64748B'}
                    strokeWidth={idx % 2 === 0 ? 1.8 : 1}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Rotating Wheel Group */}
              <g transform={`rotate(${rotation.toFixed(2)} ${CX} ${CY})`}>
                {wheelItems.length === 0 ? (
                  <circle
                    cx={CX}
                    cy={CY}
                    r={RADIUS}
                    fill="#F3F4F6"
                    stroke="#D1D5DB"
                    strokeWidth="2"
                  />
                ) : wheelItems.length === 1 ? (
                  <g>
                    <circle
                      cx={CX}
                      cy={CY}
                      r={RADIUS}
                      fill={wheelItems[0].color}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <text
                      x={CX}
                      y={CY - 82}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize="40"
                      fontWeight="700"
                    >
                      {wheelItems[0].symbol}
                    </text>
                    <text
                      x={CX}
                      y={CY - 40}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize="18"
                      fontWeight="700"
                    >
                      {getSignName(mode, wheelItems[0].id)}
                    </text>
                  </g>
                ) : (
                  wheelItems.map((item, index) => {
                    const n = wheelItems.length;
                    const sliceAngle = 360 / n;
                    const startDeg = index * sliceAngle - 90;
                    const endDeg = (index + 1) * sliceAngle - 90;
                    const midDeg = startDeg + sliceAngle / 2;
                    const path = describeSectorPath(CX, CY, RADIUS, startDeg, endDeg);

                    const symbolPos = polarToCartesian(CX, CY, RADIUS * 0.82, midDeg);
                    const labelPos = polarToCartesian(CX, CY, RADIUS * 0.52, midDeg);
                    const labelText = getSignName(mode, item.id);
                    const labelFontSize =
                      n <= 4 ? 14 : labelText.length > 11 ? 9.5 : labelText.length > 8 ? 10.5 : 12;
                    const symbolFontSize = n <= 4 ? 26 : n <= 8 ? 22 : 19;

                    return (
                      <g key={item.id}>
                        <path d={path} fill={item.color} stroke="#FFFFFF" strokeWidth="2" />
                        <text
                          x={symbolPos.x}
                          y={symbolPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FFFFFF"
                          fontSize={symbolFontSize}
                          fontWeight="700"
                          transform={`rotate(${(midDeg + 90).toFixed(2)} ${symbolPos.x.toFixed(2)} ${symbolPos.y.toFixed(2)})`}
                        >
                          {item.symbol}
                        </text>
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FFFFFF"
                          fontSize={labelFontSize}
                          fontWeight="600"
                          transform={`rotate(${midDeg.toFixed(2)} ${labelPos.x.toFixed(2)} ${labelPos.y.toFixed(2)})`}
                        >
                          {labelText}
                        </text>
                      </g>
                    );
                  })
                )}
              </g>

              {/* Center Hub Button */}
              <g
                onClick={handleSpin}
                className={isSpinning ? 'cursor-wait' : 'cursor-pointer'}
                role="button"
                tabIndex={0}
                aria-label={t('spinButton')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSpin();
                  }
                }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r="34"
                  fill="#0F172A"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                />
                <circle cx={CX} cy={CY} r="28" fill="#2563EB" />
                <text
                  x={CX}
                  y={CY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="800"
                  letterSpacing="0.04em"
                >
                  {isSpinning ? '•••' : t('hubSpinLabel')}
                </text>
              </g>
            </svg>
          </div>

          {/* Spin Action Buttons & Live Pool Status */}
          <div className="w-full max-w-[380px] space-y-2.5 min-w-0">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                className="btn btn-primary flex-1 min-w-[140px] disabled:opacity-60"
              >
                {isSpinning
                  ? t('spinningButton')
                  : drawMode === 'pair'
                    ? t('spinPairButton')
                    : t('spinButton')}
              </button>
              {activeIds.length < 12 && (
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  disabled={isSpinning}
                  className="btn border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
                >
                  {t('restoreAllButton')}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 px-1">
              <span dir="auto" className="tabular-nums">
                {t('activePoolSummary', { active: activeIds.length, total: 12 })}
              </span>
              <span dir="auto" className="tabular-nums">
                {t('perSectorOdds', { pct: perSliceOdds })}
              </span>
            </div>

            {errorMsg && (
              <p
                role="alert"
                dir="auto"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm text-red-700 break-words"
              >
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        {/* Right: Result Panel + Quick Filters + Sector Toggles */}
        <div className="lg:col-span-6 space-y-5 min-w-0">
          {/* Live Result Area */}
          <div
            aria-live="polite"
            className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-4 min-w-0 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <h2 dir="auto" className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
                {t('resultHeading')}
              </h2>
              {currentResult && (
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
                >
                  {copiedId === 'result' ? t('copied') : t('copyResultButton')}
                </button>
              )}
            </div>

            {currentResult ? (
              <div className="space-y-3 min-w-0">
                {currentResult.drawMode === 'pair' && currentResult.secondaryId ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                      {renderSignCard(currentResult.mode, currentResult.primaryId, 'pairFirstLabel')}
                      {renderSignCard(
                        currentResult.mode,
                        currentResult.secondaryId,
                        'pairSecondLabel'
                      )}
                    </div>
                    {currentResult.synergy && (
                      <div className="rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-2 text-xs sm:text-sm text-primary-900 break-words">
                        <span dir="auto" className="font-semibold">
                          {t(`pairSynergy.${currentResult.synergy}.title`)}:{' '}
                        </span>
                        <span dir="auto">{t(`pairSynergy.${currentResult.synergy}.desc`)}</span>
                      </div>
                    )}
                  </>
                ) : (
                  renderSignCard(currentResult.mode, currentResult.primaryId)
                )}

                {currentResult.eliminated && (
                  <p dir="auto" className="text-xs text-amber-700 font-medium break-words">
                    {t('eliminatedNotice')}
                  </p>
                )}
              </div>
            ) : (
              <p dir="auto" className="text-sm text-neutral-500 py-4 text-center break-words">
                {t('emptyResultHint')}
              </p>
            )}
          </div>

          {/* Quick Element / Modality Filter Bar */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('quickFilterHeading')}
              </span>
              {activeIds.length < 12 && (
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 underline"
                >
                  {t('restoreAllButton')}
                </button>
              )}
            </div>

            {mode === 'western' ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyWesternFilter('all')}
                    className={pillClass(activeFilterWestern === 'all')}
                  >
                    {t('filterAll')}
                  </button>
                  {(['fire', 'earth', 'air', 'water'] as const).map((el) => (
                    <button
                      key={el}
                      type="button"
                      onClick={() => applyWesternFilter(el)}
                      className={pillClass(activeFilterWestern === el)}
                    >
                      {t(`elements.${el}`)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['cardinal', 'fixed', 'mutable'] as const).map((mod) => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => applyWesternFilter(mod)}
                      className={pillClass(activeFilterWestern === mod)}
                    >
                      {t(`modalities.${mod}`)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyChineseFilter('all')}
                  className={pillClass(activeFilterChinese === 'all')}
                >
                  {t('filterAll')}
                </button>
                {(['wood', 'fire', 'earth', 'metal', 'water'] as const).map((el) => (
                  <button
                    key={el}
                    type="button"
                    onClick={() => applyChineseFilter(el)}
                    className={pillClass(activeFilterChinese === el)}
                  >
                    {t(`chineseElements.${el}`)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Individual Sector Toggle Chips */}
          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('toggleSectorHint')}
            </p>
            <div className="grid grid-cols-2 min-[420px]:grid-cols-3 gap-1.5 min-w-0">
              {(mode === 'western' ? WESTERN_SIGNS : CHINESE_SIGNS).map((sign) => {
                const isActive = activeIds.includes(sign.id);
                return (
                  <button
                    key={sign.id}
                    type="button"
                    aria-pressed={isActive}
                    disabled={isSpinning}
                    onClick={() => toggleSign(sign.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium text-start transition-all min-w-0 ${
                      isActive
                        ? 'border-neutral-300 bg-white text-neutral-900 shadow-xs hover:border-primary-400'
                        : 'border-neutral-200 bg-neutral-100/70 text-neutral-400 line-through hover:text-neutral-600'
                    }`}
                  >
                    <span
                      dir="ltr"
                      aria-hidden="true"
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] text-white"
                      style={{ backgroundColor: isActive ? sign.color : '#9CA3AF' }}
                    >
                      {sign.symbol}
                    </span>
                    <span dir="auto" className="truncate">
                      {getSignName(mode, sign.id)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Spin History */}
      {history.length > 0 && (
        <div className="pt-4 border-t border-neutral-100 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('historyHeading', { count: history.length })}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyHistory}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700"
              >
                {copiedId === 'history' ? t('copied') : t('copyHistoryButton')}
              </button>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-red-200 hover:text-red-600"
              >
                {t('clearHistoryButton')}
              </button>
            </div>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 min-w-0">
            {history.map((item, idx) => {
              const firstList = item.mode === 'western' ? WESTERN_SIGNS : CHINESE_SIGNS;
              const firstMeta = firstList.find((s) => s.id === item.primaryId);
              const secondMeta = item.secondaryId
                ? firstList.find((s) => s.id === item.secondaryId)
                : undefined;
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs min-w-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span dir="ltr" className="font-mono text-neutral-400 tabular-nums shrink-0">
                      #{history.length - idx}
                    </span>
                    <span dir="auto" className="font-medium text-neutral-800 truncate">
                      {firstMeta?.symbol} {getSignName(item.mode, item.primaryId)}
                      {secondMeta && item.secondaryId
                        ? ` × ${secondMeta.symbol} ${getSignName(item.mode, item.secondaryId)}`
                        : ''}
                    </span>
                  </div>
                  <span
                    dir="auto"
                    className="shrink-0 rounded bg-white border border-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500"
                  >
                    {item.mode === 'western' ? t('shortWestern') : t('shortChinese')}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
