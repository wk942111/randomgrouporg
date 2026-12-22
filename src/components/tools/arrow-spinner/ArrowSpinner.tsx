'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { randomInt } from '@/utils/random';
import {
  DEFAULT_LINE_TOLERANCE_DEG,
  MAX_SECTORS,
  MAX_WEIGHT,
  MIN_SECTORS,
  SECTOR_PALETTE,
  computeSectorGeometry,
  computeSpinTargetAngle,
  describeSectorPath,
  easeOutQuart,
  getContrastTextColor,
  normalizeAngle,
  polarToCartesian,
  resolveAngleToSector,
  sampleCryptoAngle,
  type AngleResolution,
  type LineRuleMode,
  type PresetId,
  type SpinDirection,
  type SpinRecord,
  type SpinnerSector,
  type WeightMode,
} from '@/utils/arrowSpinner';

const SVG_SIZE = 320;
const SVG_CENTER = 160;
const DISC_RADIUS = 144;
const LABEL_RADIUS = 96;
const SPIN_DURATION_MS = 3200;
const AUTO_RESPIN_DELAY_MS = 950;
const MAX_HISTORY_ITEMS = 200;

interface DragTracker {
  pointerId: number;
  startAngle: number;
  lastAngle: number;
  accumulatedDelta: number;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function pointerAngleFromCenter(
  clientX: number,
  clientY: number,
  rect: DOMRect
): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rad = Math.atan2(clientY - cy, clientX - cx);
  return normalizeAngle((rad * 180) / Math.PI + 90);
}

function signedAngleDelta(fromDeg: number, toDeg: number): number {
  let delta = toDeg - fromDeg;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return delta;
}

function truncateLabel(text: string, maxLen: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, Math.max(1, maxLen - 1))}…`;
}

export function ArrowSpinner() {
  const t = useTranslations('tools.arrowSpinner.ui');

  const buildPresetSectors = useCallback(
    (preset: PresetId): SpinnerSector[] => {
      if (preset === 'numbers8') {
        return Array.from({ length: 8 }, (_, idx) => ({
          id: `num-${idx + 1}`,
          label: String(idx + 1),
          weight: 1,
          color: SECTOR_PALETTE[idx % SECTOR_PALETTE.length],
        }));
      }
      if (preset === 'colors6') {
        const labels = [
          t('colorRed'),
          t('colorBlue'),
          t('colorGreen'),
          t('colorYellow'),
          t('colorPurple'),
          t('colorOrange'),
        ];
        const colors = ['#dc2626', '#2563eb', '#16a34a', '#eab308', '#7c3aed', '#ea580c'];
        return labels.map((label, idx) => ({
          id: `col-${idx + 1}`,
          label,
          weight: 1,
          color: colors[idx],
        }));
      }
      if (preset === 'compass4') {
        const labels = [t('dirNorth'), t('dirEast'), t('dirSouth'), t('dirWest')];
        const colors = ['#2563eb', '#059669', '#d97706', '#e11d48'];
        return labels.map((label, idx) => ({
          id: `dir-${idx + 1}`,
          label,
          weight: 1,
          color: colors[idx],
        }));
      }
      const actions = [
        t('actionForward2'),
        t('actionSkip'),
        t('actionReverse'),
        t('actionBonus'),
        t('actionSwap'),
        t('actionBack1'),
        t('actionWild'),
        t('actionDouble'),
      ];
      return actions.map((label, idx) => ({
        id: `act-${idx + 1}`,
        label,
        weight: 1,
        color: SECTOR_PALETTE[idx % SECTOR_PALETTE.length],
      }));
    },
    [t]
  );

  const [activePreset, setActivePreset] = useState<PresetId>('numbers8');
  const [weightMode, setWeightMode] = useState<WeightMode>('equal');
  const [sectors, setSectors] = useState<SpinnerSector[]>(() => buildPresetSectors('numbers8'));
  const [direction, setDirection] = useState<SpinDirection>('cw');
  const [lineRule, setLineRule] = useState<LineRuleMode>('respin');
  const [pointerAngle, setPointerAngle] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<AngleResolution | null>(null);
  const [pendingLinePrompt, setPendingLinePrompt] = useState<AngleResolution | null>(null);
  const [respinNotice, setRespinNotice] = useState<string | null>(null);
  const [history, setHistory] = useState<SpinRecord[]>([]);
  const [isTabletopMode, setIsTabletopMode] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const autoRespinTimerRef = useRef<number | null>(null);
  const nextSpinIdRef = useRef<number>(1);
  const nextSectorIdRef = useRef<number>(100);
  const currentAngleRef = useRef<number>(0);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<DragTracker | null>(null);

  const geometry = useMemo(
    () => computeSectorGeometry(sectors, weightMode),
    [sectors, weightMode]
  );

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (autoRespinTimerRef.current !== null) {
      window.clearTimeout(autoRespinTimerRef.current);
      autoRespinTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  useEffect(() => {
    if (!isTabletopMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsTabletopMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTabletopMode]);

  const recordSpin = useCallback((resolution: AngleResolution, wasRespun: boolean) => {
    const id = nextSpinIdRef.current++;
    setHistory((prev) => {
      const next: SpinRecord[] = [
        {
          id,
          sectorId: resolution.sector.id,
          label: resolution.sector.label,
          color: resolution.sector.color,
          angleDeg: resolution.normalizedAngle,
          wasRespun,
        },
        ...prev,
      ];
      return next.slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const triggerSpin = useCallback(
    (overrideDirection?: SpinDirection, isAutoRespin = false) => {
      if (geometry.length < MIN_SECTORS) return;
      if (isSpinning && !isAutoRespin) return;

      clearTimers();
      setPendingLinePrompt(null);
      if (!isAutoRespin) {
        setRespinNotice(null);
      }

      const spinDir = overrideDirection ?? direction;
      if (overrideDirection && overrideDirection !== direction) {
        setDirection(overrideDirection);
      }

      const targetNormalized = sampleCryptoAngle();
      const resolution = resolveAngleToSector(
        targetNormalized,
        geometry,
        lineRule === 'off' ? 0 : DEFAULT_LINE_TOLERANCE_DEG
      );

      const startAngle = currentAngleRef.current;
      const fullTurns = 5 + randomInt(4);
      const endAngle = computeSpinTargetAngle(startAngle, targetNormalized, spinDir, fullTurns);

      const finalizeSpin = () => {
        currentAngleRef.current = endAngle;
        setPointerAngle(endAngle);
        setIsSpinning(false);

        if (resolution.isOnLine && lineRule === 'respin') {
          setLastResult(resolution);
          setRespinNotice(
            t('onLineAutoRespin', {
              angle: resolution.normalizedAngle.toFixed(1),
            })
          );
          autoRespinTimerRef.current = window.setTimeout(() => {
            triggerSpin(spinDir, true);
          }, AUTO_RESPIN_DELAY_MS);
          return;
        }

        if (resolution.isOnLine && lineRule === 'prompt') {
          setLastResult(resolution);
          setPendingLinePrompt(resolution);
          return;
        }

        setLastResult(resolution);
        setRespinNotice(null);
        recordSpin(resolution, isAutoRespin);
      };

      if (prefersReducedMotion()) {
        finalizeSpin();
        return;
      }

      setIsSpinning(true);
      const duration = isAutoRespin ? 2400 : SPIN_DURATION_MS;
      const startedAt = performance.now();

      const step = (now: number) => {
        const elapsed = now - startedAt;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutQuart(progress);
        const nextAngle = startAngle + (endAngle - startAngle) * eased;
        currentAngleRef.current = nextAngle;
        setPointerAngle(nextAngle);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          finalizeSpin();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [clearTimers, direction, geometry, isSpinning, lineRule, recordSpin, t]
  );

  const handleAcceptPromptResult = useCallback(() => {
    if (!pendingLinePrompt) return;
    recordSpin(pendingLinePrompt, false);
    setPendingLinePrompt(null);
  }, [pendingLinePrompt, recordSpin]);

  const handleSimulateBatch = useCallback(
    (count: number) => {
      if (isSpinning || geometry.length < MIN_SECTORS) return;
      const batch: SpinRecord[] = [];
      let lastRes: AngleResolution | null = null;

      for (let i = 0; i < count; i++) {
        let res = resolveAngleToSector(
          sampleCryptoAngle(),
          geometry,
          lineRule === 'respin' ? DEFAULT_LINE_TOLERANCE_DEG : 0
        );
        let wasRespun = false;
        let guard = 0;
        while (lineRule === 'respin' && res.isOnLine && guard < 12) {
          wasRespun = true;
          guard++;
          res = resolveAngleToSector(sampleCryptoAngle(), geometry, DEFAULT_LINE_TOLERANCE_DEG);
        }
        lastRes = res;
        batch.push({
          id: nextSpinIdRef.current++,
          sectorId: res.sector.id,
          label: res.sector.label,
          color: res.sector.color,
          angleDeg: res.normalizedAngle,
          wasRespun,
        });
      }

      if (lastRes) {
        currentAngleRef.current = lastRes.normalizedAngle;
        setPointerAngle(lastRes.normalizedAngle);
        setLastResult(lastRes);
        setPendingLinePrompt(null);
        setRespinNotice(null);
      }

      setHistory((prev) => [...batch.reverse(), ...prev].slice(0, MAX_HISTORY_ITEMS));
    },
    [geometry, isSpinning, lineRule]
  );

  const handleSelectPreset = useCallback(
    (preset: PresetId) => {
      clearTimers();
      setIsSpinning(false);
      setActivePreset(preset);
      setWeightMode('equal');
      setSectors(buildPresetSectors(preset));
      setLastResult(null);
      setPendingLinePrompt(null);
      setRespinNotice(null);
      setHistory([]);
    },
    [buildPresetSectors, clearTimers]
  );

  const handleSectorCountChange = useCallback(
    (nextCount: number) => {
      const clamped = Math.max(MIN_SECTORS, Math.min(MAX_SECTORS, Math.round(nextCount)));
      setSectors((prev) => {
        if (clamped === prev.length) return prev;
        if (clamped < prev.length) {
          return prev.slice(0, clamped);
        }
        const additions: SpinnerSector[] = [];
        for (let i = prev.length; i < clamped; i++) {
          const idNum = nextSectorIdRef.current++;
          additions.push({
            id: `sec-${idNum}`,
            label: String(i + 1),
            weight: 1,
            color: SECTOR_PALETTE[i % SECTOR_PALETTE.length],
          });
        }
        return [...prev, ...additions];
      });
      setLastResult(null);
      setPendingLinePrompt(null);
    },
    []
  );

  const handleSectorLabelChange = useCallback((id: string, nextLabel: string) => {
    setSectors((prev) =>
      prev.map((sector) => (sector.id === id ? { ...sector, label: nextLabel } : sector))
    );
  }, []);

  const handleSectorWeightChange = useCallback((id: string, rawValue: string) => {
    const parsed = Number(rawValue);
    const safeWeight =
      Number.isFinite(parsed) && parsed > 0 ? Math.min(MAX_WEIGHT, Math.round(parsed)) : 1;
    setSectors((prev) =>
      prev.map((sector) => (sector.id === id ? { ...sector, weight: safeWeight } : sector))
    );
  }, []);

  const handleRemoveSector = useCallback((id: string) => {
    setSectors((prev) => {
      if (prev.length <= MIN_SECTORS) return prev;
      return prev.filter((sector) => sector.id !== id);
    });
    setLastResult(null);
    setPendingLinePrompt(null);
  }, []);

  const handleAddSector = useCallback(() => {
    setSectors((prev) => {
      if (prev.length >= MAX_SECTORS) return prev;
      const idNum = nextSectorIdRef.current++;
      return [
        ...prev,
        {
          id: `sec-${idNum}`,
          label: t('sectorDefaultLabel', { index: prev.length + 1 }),
          weight: 1,
          color: SECTOR_PALETTE[prev.length % SECTOR_PALETTE.length],
        },
      ];
    });
  }, [t]);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      if (isSpinning || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const angle = pointerAngleFromCenter(event.clientX, event.clientY, rect);
      dragRef.current = {
        pointerId: event.pointerId,
        startAngle: angle,
        lastAngle: angle,
        accumulatedDelta: 0,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [isSpinning]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId || !svgRef.current || isSpinning) return;
      const rect = svgRef.current.getBoundingClientRect();
      const angle = pointerAngleFromCenter(event.clientX, event.clientY, rect);
      const stepDelta = signedAngleDelta(drag.lastAngle, angle);
      drag.lastAngle = angle;
      drag.accumulatedDelta += stepDelta;
      currentAngleRef.current += stepDelta;
      setPointerAngle(currentAngleRef.current);
    },
    [isSpinning]
  );

  const handlePointerUp = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      dragRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      if (Math.abs(drag.accumulatedDelta) >= 8) {
        triggerSpin(drag.accumulatedDelta >= 0 ? 'cw' : 'ccw');
      } else {
        triggerSpin();
      }
    },
    [triggerSpin]
  );

  const frequencyStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of history) {
      counts.set(item.sectorId, (counts.get(item.sectorId) ?? 0) + 1);
    }
    const total = history.length;
    return geometry.map((sector) => {
      const hits = counts.get(sector.id) ?? 0;
      const observedShare = total > 0 ? hits / total : 0;
      return {
        sector,
        hits,
        observedShare,
      };
    });
  }, [geometry, history]);

  const highlightedSectorId =
    !isSpinning && lastResult && !pendingLinePrompt ? lastResult.sector.id : null;

  const renderSpinnerBoard = (large: boolean) => (
    <div className={`relative mx-auto flex flex-col items-center ${large ? 'w-full max-w-[460px]' : 'w-full max-w-[340px]'}`}>
      <svg
        ref={large ? undefined : svgRef}
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        role="img"
        aria-label={t('boardAriaLabel')}
        dir="ltr"
        onPointerDown={large ? undefined : handlePointerDown}
        onPointerMove={large ? undefined : handlePointerMove}
        onPointerUp={large ? undefined : handlePointerUp}
        onClick={large ? () => triggerSpin() : undefined}
        className={`w-full h-auto select-none touch-none drop-shadow-sm ${
          isSpinning ? 'cursor-wait' : 'cursor-pointer'
        }`}
      >
        <defs>
          <radialGradient id={large ? 'hubGradFs' : 'hubGrad'} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </radialGradient>
          <filter id={large ? 'arrowShadowFs' : 'arrowShadow'} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.38" />
          </filter>
        </defs>

        {/* Outer board bezel */}
        <circle
          cx={SVG_CENTER}
          cy={SVG_CENTER}
          r={DISC_RADIUS + 10}
          fill={large ? '#1e293b' : '#f8fafc'}
          stroke={large ? '#475569' : '#cbd5e1'}
          strokeWidth="3"
        />

        {/* Fixed sectors */}
        {geometry.map((sector) => {
          const isWinner = highlightedSectorId === sector.id;
          const path = describeSectorPath(
            SVG_CENTER,
            SVG_CENTER,
            DISC_RADIUS,
            sector.startDeg,
            sector.endDeg
          );
          const textPos = polarToCartesian(SVG_CENTER, SVG_CENTER, LABEL_RADIUS, sector.midDeg);
          const textColor = getContrastTextColor(sector.color);
          const maxChars = sector.spanDeg < 34 ? 6 : sector.spanDeg < 55 ? 9 : 13;
          const fontSize = sector.spanDeg < 34 ? 11 : sector.spanDeg < 55 ? 12.5 : 14;
          const displayLabel = truncateLabel(sector.label || String(sector.index + 1), maxChars);

          return (
            <g key={sector.id}>
              <path
                d={path}
                fill={sector.color}
                fillOpacity={highlightedSectorId && !isWinner ? 0.62 : 0.96}
                stroke={isWinner ? '#facc15' : '#ffffff'}
                strokeWidth={isWinner ? 4.5 : 2}
              />
              {isWinner && (
                <path
                  d={describeSectorPath(
                    SVG_CENTER,
                    SVG_CENTER,
                    DISC_RADIUS - 3,
                    sector.startDeg,
                    sector.endDeg
                  )}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              )}
              <text
                x={textPos.x}
                y={textPos.y}
                fill={textColor}
                fontSize={fontSize}
                fontWeight="700"
                textAnchor="middle"
                dominantBaseline="central"
                className="pointer-events-none select-none"
              >
                {displayLabel}
              </text>
            </g>
          );
        })}

        {/* Subtle outer degree ticks */}
        {Array.from({ length: 12 }, (_, idx) => {
          const deg = idx * 30;
          const inner = polarToCartesian(SVG_CENTER, SVG_CENTER, DISC_RADIUS + 2, deg);
          const outer = polarToCartesian(SVG_CENTER, SVG_CENTER, DISC_RADIUS + 7, deg);
          return (
            <line
              key={deg}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={large ? '#94a3b8' : '#64748b'}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}

        {/* Rotating central pointer arrow */}
        <g
          transform={`rotate(${pointerAngle} ${SVG_CENTER} ${SVG_CENTER})`}
          filter={`url(#${large ? 'arrowShadowFs' : 'arrowShadow'})`}
        >
          {/* Tail counterweight */}
          <path
            d={`M ${SVG_CENTER - 6} ${SVG_CENTER + 6} L ${SVG_CENTER + 6} ${SVG_CENTER + 6} L ${SVG_CENTER + 10} ${SVG_CENTER + 46} L ${SVG_CENTER} ${SVG_CENTER + 36} L ${SVG_CENTER - 10} ${SVG_CENTER + 46} Z`}
            fill="#1e293b"
            stroke="#f8fafc"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Main arrow shaft & tip pointing to 12 o'clock at 0 deg */}
          <path
            d={`M ${SVG_CENTER} ${SVG_CENTER - 122} L ${SVG_CENTER + 17} ${SVG_CENTER - 84} L ${SVG_CENTER + 7} ${SVG_CENTER - 88} L ${SVG_CENTER + 7} ${SVG_CENTER + 8} L ${SVG_CENTER - 7} ${SVG_CENTER + 8} L ${SVG_CENTER - 7} ${SVG_CENTER - 88} L ${SVG_CENTER - 17} ${SVG_CENTER - 84} Z`}
            fill="#0f172a"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* High-contrast tip highlight */}
          <polygon
            points={`${SVG_CENTER},${SVG_CENTER - 116} ${SVG_CENTER + 10},${SVG_CENTER - 89} ${SVG_CENTER - 10},${SVG_CENTER - 89}`}
            fill="#facc15"
          />
          {/* Center pivot cap */}
          <circle
            cx={SVG_CENTER}
            cy={SVG_CENTER}
            r="16"
            fill={`url(#${large ? 'hubGradFs' : 'hubGrad'})`}
            stroke="#0f172a"
            strokeWidth="2.5"
          />
          <circle cx={SVG_CENTER} cy={SVG_CENTER} r="5.5" fill="#0f172a" />
        </g>
      </svg>
    </div>
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Presets Bar */}
      <div className="space-y-2 min-w-0">
        <p dir="auto" className="text-sm font-medium text-neutral-700 break-words">
          {t('presetsHeading')}
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'numbers8', label: t('presetNumbers') },
              { id: 'colors6', label: t('presetColors') },
              { id: 'compass4', label: t('presetCompass') },
              { id: 'boardGame8', label: t('presetBoardGame') },
            ] as const
          ).map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors break-words ${
                  active
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-column layout: Spinner Stage + Configuration Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Left/Top: Spinner Board & Primary Controls */}
        <div className="lg:col-span-7 flex flex-col items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5 min-w-0">
          {renderSpinnerBoard(false)}

          <p dir="auto" className="text-xs text-neutral-500 text-center break-words">
            {t('swipeHint')}
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={() => triggerSpin()}
              disabled={isSpinning}
              className="btn-primary px-6 py-2.5 text-base font-semibold disabled:opacity-60"
            >
              {isSpinning ? t('spinningButton') : t('spinButton')}
            </button>
            <button
              type="button"
              onClick={() => setIsTabletopMode(true)}
              className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              {t('tabletopModeButton')}
            </button>
            <button
              type="button"
              onClick={() => handleSimulateBatch(10)}
              disabled={isSpinning}
              className="rounded-lg border border-primary-200 bg-primary-50/70 px-3.5 py-2.5 text-sm font-medium text-primary-700 hover:bg-primary-100 transition-colors disabled:opacity-50"
            >
              {t('batchSpin10Button')}
            </button>
          </div>

          {/* Live Announcement Banner */}
          <div
            aria-live="polite"
            className="w-full min-w-0 rounded-xl border border-neutral-200 bg-white p-3.5 text-center space-y-1.5"
          >
            {respinNotice ? (
              <p dir="auto" className="text-sm font-semibold text-amber-700 break-words">
                {respinNotice}
              </p>
            ) : pendingLinePrompt ? (
              <div className="space-y-2">
                <p dir="auto" className="text-sm font-semibold text-amber-800 break-words">
                  {t('onLinePromptTitle', {
                    angle: pendingLinePrompt.normalizedAngle.toFixed(1),
                    first: pendingLinePrompt.sector.label,
                    second: pendingLinePrompt.adjacentSector?.label ?? pendingLinePrompt.sector.label,
                  })}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerSpin()}
                    className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    {t('respinNowButton')}
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptPromptResult}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    {t('keepSectorButton', { label: pendingLinePrompt.sector.label })}
                  </button>
                </div>
              </div>
            ) : lastResult ? (
              <>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-full shrink-0 border border-black/15"
                    style={{ backgroundColor: lastResult.sector.color }}
                    aria-hidden="true"
                  />
                  <span dir="auto" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                    {t('resultHeading')}
                  </span>
                </div>
                <p dir="auto" className="text-2xl font-bold text-neutral-900 break-words">
                  {lastResult.sector.label}
                </p>
                <p dir="ltr" className="text-xs text-neutral-500 tabular-nums">
                  {t('resultMeta', {
                    angle: lastResult.normalizedAngle.toFixed(1),
                    share: `${(lastResult.sector.share * 100).toFixed(1)}%`,
                    count: history.length,
                  })}
                </p>
              </>
            ) : (
              <p dir="auto" className="text-sm text-neutral-500 break-words">
                {t('emptyResultHint')}
              </p>
            )}
          </div>
        </div>

        {/* Right/Bottom: Settings & Sector Editor */}
        <div className="lg:col-span-5 space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 min-w-0">
          <OptionToggle<SpinDirection>
            label={t('directionLabel')}
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'cw', label: t('directionCw') },
              { value: 'ccw', label: t('directionCcw') },
            ]}
          />

          <OptionToggle<LineRuleMode>
            label={t('lineRuleLabel')}
            value={lineRule}
            onChange={setLineRule}
            options={[
              { value: 'off', label: t('lineRuleOff') },
              { value: 'respin', label: t('lineRuleRespin') },
              { value: 'prompt', label: t('lineRulePrompt') },
            ]}
          />

          <OptionToggle<WeightMode>
            label={t('sectorModeLabel')}
            value={weightMode}
            onChange={setWeightMode}
            options={[
              { value: 'equal', label: t('modeEqual') },
              { value: 'weighted', label: t('modeWeighted') },
            ]}
          />

          {weightMode === 'equal' && (
            <NumberStepper
              label={t('sectorCountLabel')}
              value={sectors.length}
              onChange={handleSectorCountChange}
              min={MIN_SECTORS}
              max={MAX_SECTORS}
              hint={t('sectorCountHint')}
            />
          )}

          {/* Sector Labels & Weights Editor */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('sectorsHeading', { count: sectors.length })}
              </span>
              {sectors.length < MAX_SECTORS && (
                <button
                  type="button"
                  onClick={handleAddSector}
                  className="text-xs font-semibold text-primary-700 hover:text-primary-800"
                >
                  {t('addSectorButton')}
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pe-1">
              {geometry.map((sector) => (
                <div
                  key={sector.id}
                  className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/60 px-2.5 py-1.5 min-w-0"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: sector.color }}
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={sector.label}
                    onChange={(event) => handleSectorLabelChange(sector.id, event.target.value)}
                    aria-label={t('sectorNameAria', { index: sector.index + 1 })}
                    maxLength={28}
                    className="min-w-0 flex-1 rounded border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-900 outline-none focus:border-primary-500"
                  />
                  {weightMode === 'weighted' && (
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_WEIGHT}
                      value={sector.weight}
                      onChange={(event) => handleSectorWeightChange(sector.id, event.target.value)}
                      aria-label={t('sectorWeightAria', { index: sector.index + 1 })}
                      className="w-14 shrink-0 rounded border border-neutral-200 bg-white px-1.5 py-1 text-center text-xs font-medium text-neutral-800 tabular-nums outline-none focus:border-primary-500"
                    />
                  )}
                  <span dir="ltr" className="w-11 shrink-0 text-end text-xs text-neutral-500 tabular-nums">
                    {(sector.share * 100).toFixed(0)}%
                  </span>
                  {sectors.length > MIN_SECTORS && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSector(sector.id)}
                      aria-label={t('removeSectorAria', { index: sector.index + 1 })}
                      className="shrink-0 rounded px-1.5 py-0.5 text-xs text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Round Frequency Distribution Histogram */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('histogramHeading')}
            </h3>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('histogramSummary', { total: history.length })}
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100"
            >
              {t('clearHistoryButton')}
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {frequencyStats.map(({ sector, hits, observedShare }) => {
            const observedPct = (observedShare * 100).toFixed(1);
            const expectedPct = (sector.share * 100).toFixed(1);
            return (
              <div key={sector.id} className="space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: sector.color }}
                      aria-hidden="true"
                    />
                    <span dir="auto" className="font-medium text-neutral-800 truncate">
                      {sector.label}
                    </span>
                  </div>
                  <span dir="ltr" className="shrink-0 text-neutral-600 tabular-nums">
                    {t('histogramRowStats', {
                      hits,
                      observed: `${observedPct}%`,
                      expected: `${expectedPct}%`,
                    })}
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-neutral-100" dir="ltr">
                  {/* Observed bar */}
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, observedShare * 100)}%`,
                      backgroundColor: sector.color,
                    }}
                  />
                  {/* Expected share marker */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-neutral-900/70"
                    style={{ left: `${Math.min(99, sector.share * 100)}%` }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {history.length > 0 && (
          <div className="pt-2 border-t border-neutral-100 space-y-1.5">
            <p dir="auto" className="text-xs font-medium text-neutral-500">
              {t('recentSpinsLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {history.slice(0, 12).map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs font-medium text-neutral-800"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span dir="auto">{item.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Tabletop Flat Mode Overlay */}
      {isTabletopMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('tabletopDialogAria')}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-neutral-950/95 p-4 sm:p-6 text-white overflow-y-auto"
        >
          <div className="w-full max-w-2xl flex items-center justify-between gap-3">
            <p dir="auto" className="text-sm font-semibold text-neutral-200 break-words">
              {t('tabletopHeader')}
            </p>
            <button
              type="button"
              onClick={() => setIsTabletopMode(false)}
              className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-medium text-neutral-100 hover:bg-neutral-800"
            >
              {t('exitTabletopButton')}
            </button>
          </div>

          <div className="my-4 w-full flex flex-col items-center justify-center gap-4">
            {renderSpinnerBoard(true)}
            <div aria-live="polite" className="text-center min-h-[3.25rem]">
              {respinNotice ? (
                <p dir="auto" className="text-base font-semibold text-amber-300">
                  {respinNotice}
                </p>
              ) : lastResult ? (
                <p dir="auto" className="text-3xl font-bold text-white break-words">
                  {lastResult.sector.label}
                </p>
              ) : (
                <p dir="auto" className="text-sm text-neutral-400">
                  {t('emptyResultHint')}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pb-2">
            <button
              type="button"
              onClick={() => triggerSpin()}
              disabled={isSpinning}
              className="rounded-xl bg-primary-600 px-8 py-3 text-base font-semibold text-white hover:bg-primary-500 disabled:opacity-60"
            >
              {isSpinning ? t('spinningButton') : t('spinButton')}
            </button>
            <button
              type="button"
              onClick={() => setDirection((prev) => (prev === 'cw' ? 'ccw' : 'cw'))}
              className="rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm font-medium text-neutral-200 hover:bg-neutral-800"
            >
              {direction === 'cw' ? t('directionCw') : t('directionCcw')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
