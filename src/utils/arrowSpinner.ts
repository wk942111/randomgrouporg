import { randomInt } from '@/utils/random';

export type SpinDirection = 'cw' | 'ccw';
export type LineRuleMode = 'off' | 'respin' | 'prompt';
export type PresetId = 'numbers8' | 'colors6' | 'compass4' | 'boardGame8';
export type WeightMode = 'equal' | 'weighted';

export interface SpinnerSector {
  id: string;
  label: string;
  weight: number;
  color: string;
}

export interface SectorGeometry extends SpinnerSector {
  index: number;
  startDeg: number;
  endDeg: number;
  spanDeg: number;
  midDeg: number;
  share: number;
}

export interface AngleResolution {
  sector: SectorGeometry;
  normalizedAngle: number;
  isOnLine: boolean;
  adjacentSector: SectorGeometry | null;
  distanceToBoundary: number;
}

export interface SpinRecord {
  id: number;
  sectorId: string;
  label: string;
  color: string;
  angleDeg: number;
  wasRespun: boolean;
}

export const MIN_SECTORS = 2;
export const MAX_SECTORS = 12;
export const MAX_WEIGHT = 100;
export const DEFAULT_LINE_TOLERANCE_DEG = 2.5;

const POW2_21 = 0x200000;
const POW2_32 = 0x100000000;
const POW2_53 = 0x20000000000000;

export const SECTOR_PALETTE: readonly string[] = [
  '#2563eb', // blue-600
  '#e11d48', // rose-600
  '#059669', // emerald-600
  '#d97706', // amber-600
  '#7c3aed', // violet-600
  '#0891b2', // cyan-600
  '#ea580c', // orange-600
  '#4f46e5', // indigo-600
  '#16a34a', // green-600
  '#db2777', // pink-600
  '#0d9488', // teal-600
  '#9333ea', // purple-600
];

/** Construct a full 53-bit uniform float in [0, 1) using Web Crypto via randomInt. */
export function randomUnitFloat53(): number {
  const high = randomInt(POW2_21);
  const low = randomInt(POW2_32);
  return (high * POW2_32 + low) / POW2_53;
}

/** Sample a cryptographically uniform resting angle in [0, 360) degrees. */
export function sampleCryptoAngle(): number {
  return randomUnitFloat53() * 360;
}

/** Normalize any angle in degrees into [0, 360). */
export function normalizeAngle(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

/** Compute cumulative 0–360° geometry for active sectors (0° = top / 12 o'clock, clockwise). */
export function computeSectorGeometry(
  sectors: readonly SpinnerSector[],
  weightMode: WeightMode
): SectorGeometry[] {
  if (sectors.length === 0) return [];
  const effectiveWeights = sectors.map((sector) =>
    weightMode === 'equal' ? 1 : Math.max(0.01, Number.isFinite(sector.weight) ? sector.weight : 1)
  );
  const totalWeight = effectiveWeights.reduce((acc, w) => acc + w, 0);

  let cursor = 0;
  return sectors.map((sector, index) => {
    const w = effectiveWeights[index];
    const share = w / totalWeight;
    const startDeg = cursor;
    const endDeg = index === sectors.length - 1 ? 360 : cursor + share * 360;
    const spanDeg = endDeg - startDeg;
    cursor = endDeg;

    return {
      ...sector,
      weight: w,
      index,
      startDeg,
      endDeg,
      spanDeg,
      midDeg: startDeg + spanDeg / 2,
      share,
    };
  });
}

/** Map a 0–360° angle to its winning sector via CDF inversion and check line-boundary proximity. */
export function resolveAngleToSector(
  rawAngleDeg: number,
  geometry: readonly SectorGeometry[],
  toleranceDeg: number = DEFAULT_LINE_TOLERANCE_DEG
): AngleResolution {
  const normalizedAngle = normalizeAngle(rawAngleDeg);
  let matched = geometry[geometry.length - 1];

  for (let i = 0; i < geometry.length; i++) {
    const candidate = geometry[i];
    if (normalizedAngle >= candidate.startDeg && normalizedAngle < candidate.endDeg) {
      matched = candidate;
      break;
    }
  }

  const distStart = normalizedAngle - matched.startDeg;
  const distEnd = matched.endDeg - normalizedAngle;
  const distanceToBoundary = Math.min(distStart, distEnd);
  const effectiveTolerance = Math.min(toleranceDeg, matched.spanDeg * 0.25);
  const isOnLine = toleranceDeg > 0 && distanceToBoundary <= effectiveTolerance;

  let adjacentSector: SectorGeometry | null = null;
  if (isOnLine && geometry.length > 1) {
    if (distStart <= distEnd) {
      const prevIdx = (matched.index - 1 + geometry.length) % geometry.length;
      adjacentSector = geometry[prevIdx];
    } else {
      const nextIdx = (matched.index + 1) % geometry.length;
      adjacentSector = geometry[nextIdx];
    }
  }

  return {
    sector: matched,
    normalizedAngle,
    isOnLine,
    adjacentSector,
    distanceToBoundary,
  };
}

/**
 * Compute cumulative final rotation angle so the pointer completes `fullTurns`
 * in `direction` and lands strictly on `targetNormalizedDeg`.
 */
export function computeSpinTargetAngle(
  currentAngle: number,
  targetNormalizedDeg: number,
  direction: SpinDirection,
  fullTurns: number
): number {
  const currentNorm = normalizeAngle(currentAngle);
  const targetNorm = normalizeAngle(targetNormalizedDeg);

  if (direction === 'cw') {
    const forwardDelta = (targetNorm - currentNorm + 360) % 360;
    return currentAngle + fullTurns * 360 + forwardDelta;
  }

  const backwardDelta = (currentNorm - targetNorm + 360) % 360;
  return currentAngle - fullTurns * 360 - backwardDelta;
}

/** Convert clockwise degrees from 12 o'clock into SVG Cartesian coordinates. */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/** Generate an SVG path `d` for a circular wedge from startDeg to endDeg. */
export function describeSectorPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number
): string {
  const span = endDeg - startDeg;
  if (span >= 359.99) {
    return [
      `M ${cx} ${cy - radius}`,
      `A ${radius} ${radius} 0 1 1 ${cx} ${cy + radius}`,
      `A ${radius} ${radius} 0 1 1 ${cx} ${cy - radius}`,
      'Z',
    ].join(' ');
  }
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArcFlag = span > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}

/** Return high-contrast label color for a hex background. */
export function getContrastTextColor(hexColor: string): string {
  const clean = hexColor.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? '#0f172a' : '#ffffff';
}

/** Quartic ease-out approximating angular-momentum friction deceleration. */
export function easeOutQuart(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 4);
}
