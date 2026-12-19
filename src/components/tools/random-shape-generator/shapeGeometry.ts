import { randomInt, shuffle } from '@/utils/random';

export type ShapeCategory = 'polygons2d' | 'wireframes3d' | 'organicStars';
export type ShapeCategoryFilter = 'all' | ShapeCategory;
export type FillStyle = 'solid' | 'outline' | 'pastel';
export type ToolMode = 'study' | 'composition';

export type ShapeKey =
  | 'equilateralTriangle'
  | 'square'
  | 'rectangle'
  | 'rhombus'
  | 'trapezoid'
  | 'pentagon'
  | 'hexagon'
  | 'heptagon'
  | 'octagon'
  | 'nonagon'
  | 'decagon'
  | 'hendecagon'
  | 'dodecagon'
  | 'circle'
  | 'ellipse'
  | 'semicircle'
  | 'sector'
  | 'crescent'
  | 'star5'
  | 'star6'
  | 'star7'
  | 'star8'
  | 'organicBlob'
  | 'waveBlob'
  | 'pebbleSilhouette'
  | 'cube3d'
  | 'triangularPrism3d'
  | 'squarePyramid3d'
  | 'cylinder3d'
  | 'octahedron3d';

export interface PaletteColor {
  fill: string;
  stroke: string;
  pastelFill: string;
  accentShade: string;
}

export interface ColorPalette {
  id: 'bauhaus' | 'nordic' | 'terracotta' | 'editorial' | 'botanical' | 'ink';
  bg: string;
  gridLine: string;
  colors: readonly PaletteColor[];
}

export interface SvgPrimitive {
  kind: 'path' | 'circle' | 'ellipse' | 'line';
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  rx?: number;
  ry?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  fill: string;
  fillOpacity?: number;
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
}

export interface ShapeDefinition {
  key: ShapeKey;
  category: ShapeCategory;
  sidesOrFaces: string;
  angleSum: string;
  symmetry: string;
  formula: string;
  is3d?: boolean;
}

export interface GeneratedShapeCard {
  id: string;
  shapeKey: ShapeKey;
  category: ShapeCategory;
  rotationDeg: number;
  fillStyle: FillStyle;
  color: PaletteColor;
  sidesOrFaces: string;
  angleSum: string;
  symmetry: string;
  formula: string;
  primitives: SvgPrimitive[];
  svgMarkup: string;
}

export interface CompositionLayer {
  id: string;
  shapeKey: ShapeKey;
  category: ShapeCategory;
  x: number;
  y: number;
  scale: number;
  rotationDeg: number;
  color: PaletteColor;
  primitives: SvgPrimitive[];
}

export interface GeneratedComposition {
  id: string;
  paletteId: ColorPalette['id'];
  bg: string;
  gridLine: string;
  fillStyle: FillStyle;
  layers: CompositionLayer[];
  svgMarkup: string;
}

export const SHAPE_CATALOG: readonly ShapeDefinition[] = [
  {
    key: 'equilateralTriangle',
    category: 'polygons2d',
    sidesOrFaces: '3',
    angleSum: '180° (60°)',
    symmetry: '3',
    formula: 'A = (√3 / 4) a²',
  },
  {
    key: 'square',
    category: 'polygons2d',
    sidesOrFaces: '4',
    angleSum: '360° (90°)',
    symmetry: '4',
    formula: 'A = a²',
  },
  {
    key: 'rectangle',
    category: 'polygons2d',
    sidesOrFaces: '4',
    angleSum: '360° (90°)',
    symmetry: '2',
    formula: 'A = w × h',
  },
  {
    key: 'rhombus',
    category: 'polygons2d',
    sidesOrFaces: '4',
    angleSum: '360°',
    symmetry: '2',
    formula: 'A = (d₁ × d₂) / 2',
  },
  {
    key: 'trapezoid',
    category: 'polygons2d',
    sidesOrFaces: '4',
    angleSum: '360°',
    symmetry: '1',
    formula: 'A = ((a + b) / 2) h',
  },
  {
    key: 'pentagon',
    category: 'polygons2d',
    sidesOrFaces: '5',
    angleSum: '540° (108°)',
    symmetry: '5',
    formula: 'A ≈ 1.7205 a²',
  },
  {
    key: 'hexagon',
    category: 'polygons2d',
    sidesOrFaces: '6',
    angleSum: '720° (120°)',
    symmetry: '6',
    formula: 'A = (3√3 / 2) a²',
  },
  {
    key: 'heptagon',
    category: 'polygons2d',
    sidesOrFaces: '7',
    angleSum: '900° (128.6°)',
    symmetry: '7',
    formula: 'A = (7/4) a² cot(π/7)',
  },
  {
    key: 'octagon',
    category: 'polygons2d',
    sidesOrFaces: '8',
    angleSum: '1080° (135°)',
    symmetry: '8',
    formula: 'A = 2(1 + √2) a²',
  },
  {
    key: 'nonagon',
    category: 'polygons2d',
    sidesOrFaces: '9',
    angleSum: '1260° (140°)',
    symmetry: '9',
    formula: 'A = (9/4) a² cot(π/9)',
  },
  {
    key: 'decagon',
    category: 'polygons2d',
    sidesOrFaces: '10',
    angleSum: '1440° (144°)',
    symmetry: '10',
    formula: 'A ≈ 7.6942 a²',
  },
  {
    key: 'hendecagon',
    category: 'polygons2d',
    sidesOrFaces: '11',
    angleSum: '1620° (147.3°)',
    symmetry: '11',
    formula: 'A = (11/4) a² cot(π/11)',
  },
  {
    key: 'dodecagon',
    category: 'polygons2d',
    sidesOrFaces: '12',
    angleSum: '1800° (150°)',
    symmetry: '12',
    formula: 'A = 3(2 + √3) a²',
  },
  {
    key: 'circle',
    category: 'polygons2d',
    sidesOrFaces: '1 arc',
    angleSum: '360°',
    symmetry: '∞',
    formula: 'A = π r²',
  },
  {
    key: 'ellipse',
    category: 'polygons2d',
    sidesOrFaces: '1 curve',
    angleSum: '360°',
    symmetry: '2',
    formula: 'A = π a b',
  },
  {
    key: 'semicircle',
    category: 'polygons2d',
    sidesOrFaces: '1 + 1 arc',
    angleSum: '180° arc',
    symmetry: '1',
    formula: 'A = (1/2) π r²',
  },
  {
    key: 'sector',
    category: 'polygons2d',
    sidesOrFaces: '2 + 1 arc',
    angleSum: 'θ° arc',
    symmetry: '1',
    formula: 'A = (θ / 360°) π r²',
  },
  {
    key: 'crescent',
    category: 'polygons2d',
    sidesOrFaces: '2 arcs',
    angleSum: '360° / 2 arcs',
    symmetry: '1',
    formula: 'A = πR² − A_lens',
  },
  {
    key: 'star5',
    category: 'organicStars',
    sidesOrFaces: '10 edges',
    angleSum: '1440° (5 pts)',
    symmetry: '5',
    formula: 'A = 5 R r sin(36°)',
  },
  {
    key: 'star6',
    category: 'organicStars',
    sidesOrFaces: '12 edges',
    angleSum: '1800° (6 pts)',
    symmetry: '6',
    formula: 'A = 6 R r sin(30°)',
  },
  {
    key: 'star7',
    category: 'organicStars',
    sidesOrFaces: '14 edges',
    angleSum: '2160° (7 pts)',
    symmetry: '7',
    formula: 'A = 7 R r sin(π/7)',
  },
  {
    key: 'star8',
    category: 'organicStars',
    sidesOrFaces: '16 edges',
    angleSum: '2520° (8 pts)',
    symmetry: '8',
    formula: 'A = 8 R r sin(22.5°)',
  },
  {
    key: 'organicBlob',
    category: 'organicStars',
    sidesOrFaces: '8 Bézier',
    angleSum: 'C¹ closed',
    symmetry: '0',
    formula: 'A = ½ |Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)|',
  },
  {
    key: 'waveBlob',
    category: 'organicStars',
    sidesOrFaces: '12 waves',
    angleSum: 'C¹ closed',
    symmetry: '5–7',
    formula: 'r(θ) = R + a sin(kθ)',
  },
  {
    key: 'pebbleSilhouette',
    category: 'organicStars',
    sidesOrFaces: '6 Bézier',
    angleSum: 'C¹ closed',
    symmetry: '0',
    formula: 'A ≈ π a b',
  },
  {
    key: 'cube3d',
    category: 'wireframes3d',
    sidesOrFaces: '6F · 12E · 8V',
    angleSum: '90° × 24',
    symmetry: '9 planes',
    formula: 'V = a³ · S = 6a²',
    is3d: true,
  },
  {
    key: 'triangularPrism3d',
    category: 'wireframes3d',
    sidesOrFaces: '5F · 9E · 6V',
    angleSum: '60° / 90°',
    symmetry: '4 planes',
    formula: 'V = (√3 / 4) a² h',
    is3d: true,
  },
  {
    key: 'squarePyramid3d',
    category: 'wireframes3d',
    sidesOrFaces: '5F · 8E · 5V',
    angleSum: '90° + 4×60°',
    symmetry: '4 planes',
    formula: 'V = (1/3) a² h',
    is3d: true,
  },
  {
    key: 'cylinder3d',
    category: 'wireframes3d',
    sidesOrFaces: '3F · 2E · 0V',
    angleSum: '360° base',
    symmetry: '∞ planes',
    formula: 'V = π r² h',
    is3d: true,
  },
  {
    key: 'octahedron3d',
    category: 'wireframes3d',
    sidesOrFaces: '8F · 12E · 6V',
    angleSum: '60° × 24',
    symmetry: '9 planes',
    formula: 'V = (√2 / 3) a³',
    is3d: true,
  },
];

export const COLOR_PALETTES: readonly ColorPalette[] = [
  {
    id: 'bauhaus',
    bg: '#F8FAFC',
    gridLine: '#E2E8F0',
    colors: [
      { fill: '#2563EB', stroke: '#1E40AF', pastelFill: '#DBEAFE', accentShade: '#3B82F6' },
      { fill: '#DC2626', stroke: '#991B1B', pastelFill: '#FEE2E2', accentShade: '#EF4444' },
      { fill: '#D97706', stroke: '#92400E', pastelFill: '#FEF3C7', accentShade: '#F59E0B' },
      { fill: '#0F172A', stroke: '#020617', pastelFill: '#E2E8F0', accentShade: '#334155' },
      { fill: '#0891B2', stroke: '#155E75', pastelFill: '#CFFAFE', accentShade: '#06B6D4' },
    ],
  },
  {
    id: 'nordic',
    bg: '#F9FAFB',
    gridLine: '#E5E7EB',
    colors: [
      { fill: '#4F46E5', stroke: '#3730A3', pastelFill: '#E0E7FF', accentShade: '#6366F1' },
      { fill: '#0D9488', stroke: '#115E59', pastelFill: '#CCFBF1', accentShade: '#14B8A6' },
      { fill: '#E11D48', stroke: '#9F1239', pastelFill: '#FFE4E6', accentShade: '#F43F5E' },
      { fill: '#7C3AED', stroke: '#5B21B6', pastelFill: '#EDE9FE', accentShade: '#8B5CF6' },
      { fill: '#0284C7', stroke: '#075985', pastelFill: '#E0F2FE', accentShade: '#0EA5E9' },
    ],
  },
  {
    id: 'terracotta',
    bg: '#FFFBF5',
    gridLine: '#F3E8D8',
    colors: [
      { fill: '#EA580C', stroke: '#9A3412', pastelFill: '#FFEDD5', accentShade: '#F97316' },
      { fill: '#0F766E', stroke: '#134E4A', pastelFill: '#CCFBF1', accentShade: '#14B8A6' },
      { fill: '#B45309', stroke: '#78350F', pastelFill: '#FEF3C7', accentShade: '#D97706' },
      { fill: '#BE123C', stroke: '#881337', pastelFill: '#FFE4E6', accentShade: '#E11D48' },
      { fill: '#334155', stroke: '#0F172A', pastelFill: '#E2E8F0', accentShade: '#475569' },
    ],
  },
  {
    id: 'botanical',
    bg: '#F7FDF9',
    gridLine: '#DCFCE7',
    colors: [
      { fill: '#059669', stroke: '#065F46', pastelFill: '#D1FAE5', accentShade: '#10B981' },
      { fill: '#65A30D', stroke: '#3F6212', pastelFill: '#ECFCCB', accentShade: '#84CC16' },
      { fill: '#0284C7', stroke: '#075985', pastelFill: '#E0F2FE', accentShade: '#38BDF8' },
      { fill: '#D97706', stroke: '#92400E', pastelFill: '#FEF3C7', accentShade: '#F59E0B' },
      { fill: '#4338CA', stroke: '#312E81', pastelFill: '#E0E7FF', accentShade: '#6366F1' },
    ],
  },
  {
    id: 'editorial',
    bg: '#FDF8FF',
    gridLine: '#F3E8FF',
    colors: [
      { fill: '#9333EA', stroke: '#6B21A8', pastelFill: '#F3E8FF', accentShade: '#A855F7' },
      { fill: '#DB2777', stroke: '#9D174D', pastelFill: '#FCE7F3', accentShade: '#EC4899' },
      { fill: '#2563EB', stroke: '#1E40AF', pastelFill: '#DBEAFE', accentShade: '#3B82F6' },
      { fill: '#0D9488', stroke: '#115E59', pastelFill: '#CCFBF1', accentShade: '#14B8A6' },
      { fill: '#EA580C', stroke: '#9A3412', pastelFill: '#FFEDD5', accentShade: '#F97316' },
    ],
  },
  {
    id: 'ink',
    bg: '#FFFFFF',
    gridLine: '#E5E7EB',
    colors: [
      { fill: '#111827', stroke: '#030712', pastelFill: '#F3F4F6', accentShade: '#374151' },
      { fill: '#4B5563', stroke: '#1F2937', pastelFill: '#E5E7EB', accentShade: '#6B7280' },
      { fill: '#2563EB', stroke: '#1D4ED8', pastelFill: '#DBEAFE', accentShade: '#3B82F6' },
      { fill: '#DC2626', stroke: '#991B1B', pastelFill: '#FEE2E2', accentShade: '#EF4444' },
      { fill: '#0F766E', stroke: '#115E59', pastelFill: '#CCFBF1', accentShade: '#14B8A6' },
    ],
  },
];

const SINGLE_VIEWBOX = 240;
const SINGLE_CENTER = 120;
const SINGLE_RADIUS = 78;

const COMP_WIDTH = 640;
const COMP_HEIGHT = 420;

interface Point2D {
  x: number;
  y: number;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function randomUnit(): number {
  return randomInt(10000) / 10000;
}

function randomRange(min: number, max: number): number {
  return min + randomUnit() * (max - min);
}

function makeUid(prefix: string): string {
  const token = randomInt(0x1000000).toString(36).padStart(5, '0');
  return `${prefix}-${token}-${randomInt(9999)}`;
}

function polygonPath(points: readonly Point2D[]): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  const segments = rest.map((p) => `L ${round(p.x)} ${round(p.y)}`).join(' ');
  return `M ${round(first.x)} ${round(first.y)} ${segments} Z`;
}

function regularPolygonPoints(sides: number, cx: number, cy: number, radius: number): Point2D[] {
  const pts: Point2D[] = [];
  const startAngle = -Math.PI / 2;
  for (let i = 0; i < sides; i++) {
    const theta = startAngle + (2 * Math.PI * i) / sides;
    pts.push({
      x: cx + radius * Math.cos(theta),
      y: cy + radius * Math.sin(theta),
    });
  }
  return pts;
}

function starPolygonPoints(
  pointsCount: number,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): Point2D[] {
  const pts: Point2D[] = [];
  const total = pointsCount * 2;
  const startAngle = -Math.PI / 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const theta = startAngle + (Math.PI * i) / pointsCount;
    pts.push({
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
    });
  }
  return pts;
}

/** Catmull-Rom 转平滑闭环三次贝塞尔路径（保证 C¹ 光滑） */
function closedSmoothSplinePath(points: readonly Point2D[]): string {
  const n = points.length;
  if (n < 3) return polygonPath(points);
  const parts: string[] = [`M ${round(points[0].x)} ${round(points[0].y)}`];
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    parts.push(
      `C ${round(cp1x)} ${round(cp1y)}, ${round(cp2x)} ${round(cp2y)}, ${round(p2.x)} ${round(p2.y)}`
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

function rotatePoint2D(p: Point2D, cx: number, cy: number, deg: number): Point2D {
  if (deg === 0) return p;
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = p.x - cx;
  const dy = p.y - cy;
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos,
  };
}

function project3D(
  v: Point3D,
  yawDeg: number,
  pitchDeg: number,
  cx: number,
  cy: number,
  scale: number
): { x: number; y: number; z: number } {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;

  const x1 = v.x * Math.cos(yaw) + v.z * Math.sin(yaw);
  const z1 = -v.x * Math.sin(yaw) + v.z * Math.cos(yaw);
  const y1 = v.y;

  const y2 = y1 * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = y1 * Math.sin(pitch) + z1 * Math.cos(pitch);

  return {
    x: cx + x1 * scale,
    y: cy - y2 * scale,
    z: z2,
  };
}

function resolveFill(
  fillStyle: FillStyle,
  color: PaletteColor,
  opacityOverride?: number
): { fill: string; fillOpacity: number; stroke: string; strokeWidth: number } {
  if (fillStyle === 'outline') {
    return {
      fill: 'none',
      fillOpacity: 1,
      stroke: color.fill,
      strokeWidth: 3.2,
    };
  }
  if (fillStyle === 'pastel') {
    return {
      fill: color.pastelFill,
      fillOpacity: opacityOverride ?? 0.94,
      stroke: color.fill,
      strokeWidth: 2.6,
    };
  }
  return {
    fill: color.fill,
    fillOpacity: opacityOverride ?? 0.92,
    stroke: color.stroke,
    strokeWidth: 2.2,
  };
}

function buildPolyhedronPrimitives(
  vertices: readonly Point3D[],
  faces: readonly (readonly number[])[],
  cx: number,
  cy: number,
  scale: number,
  fillStyle: FillStyle,
  color: PaletteColor,
  yawDeg: number,
  pitchDeg: number,
  opacityOverride?: number
): SvgPrimitive[] {
  const projected = vertices.map((v) => project3D(v, yawDeg, pitchDeg, cx, cy, scale));

  interface FaceInfo {
    indices: readonly number[];
    avgZ: number;
    frontFacing: boolean;
  }

  const faceInfos: FaceInfo[] = faces.map((indices) => {
    const p0 = projected[indices[0]];
    const p1 = projected[indices[1]];
    const p2 = projected[indices[2]];
    // 2D cross product in screen coords (y down): negative or positive depending on winding.
    // Our faces are defined CCW from outside; because screen Y is inverted, CCW yields cross < 0.
    const cross = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
    const avgZ = indices.reduce((sum, idx) => sum + projected[idx].z, 0) / indices.length;
    return { indices, avgZ, frontFacing: cross < 0 };
  });

  // Collect all unique edges and classify whether any adjacent face is front-facing
  const edgeMap = new Map<string, { a: number; b: number; visible: boolean }>();
  for (const fi of faceInfos) {
    const len = fi.indices.length;
    for (let i = 0; i < len; i++) {
      const a = fi.indices[i];
      const b = fi.indices[(i + 1) % len];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const existing = edgeMap.get(key);
      if (!existing) {
        edgeMap.set(key, { a, b, visible: fi.frontFacing });
      } else if (fi.frontFacing) {
        existing.visible = true;
      }
    }
  }

  const primitives: SvgPrimitive[] = [];
  const style = resolveFill(fillStyle, color, opacityOverride);

  // Back-to-front filled faces (only when not pure outline)
  if (fillStyle !== 'outline') {
    const sortedFront = faceInfos
      .filter((f) => f.frontFacing)
      .sort((a, b) => a.avgZ - b.avgZ);

    sortedFront.forEach((face, idx) => {
      const pts = face.indices.map((i) => ({ x: projected[i].x, y: projected[i].y }));
      const baseOp = fillStyle === 'pastel' ? 0.85 : 0.72;
      const shadeStep = sortedFront.length > 1 ? idx / (sortedFront.length - 1) : 1;
      const faceOpacity = round(
        (opacityOverride ?? 1) * (baseOp - 0.22 * (1 - shadeStep))
      );
      primitives.push({
        kind: 'path',
        d: polygonPath(pts),
        fill: fillStyle === 'pastel' ? color.pastelFill : idx % 2 === 0 ? color.fill : color.accentShade,
        fillOpacity: Math.max(0.28, faceOpacity),
        stroke: 'none',
        strokeWidth: 0,
      });
    });
  }

  // Hidden edges (dashed) first, then visible front edges (solid)
  edgeMap.forEach((edge) => {
    if (!edge.visible) {
      const pa = projected[edge.a];
      const pb = projected[edge.b];
      primitives.push({
        kind: 'line',
        x1: round(pa.x),
        y1: round(pa.y),
        x2: round(pb.x),
        y2: round(pb.y),
        fill: 'none',
        stroke: style.stroke,
        strokeWidth: 1.5,
        strokeDasharray: '4 4',
      });
    }
  });

  edgeMap.forEach((edge) => {
    if (edge.visible) {
      const pa = projected[edge.a];
      const pb = projected[edge.b];
      primitives.push({
        kind: 'line',
        x1: round(pa.x),
        y1: round(pa.y),
        x2: round(pb.x),
        y2: round(pb.y),
        fill: 'none',
        stroke: style.stroke,
        strokeWidth: fillStyle === 'outline' ? 2.8 : 2.3,
      });
    }
  });

  return primitives;
}

function buildShapePrimitives(
  shapeKey: ShapeKey,
  cx: number,
  cy: number,
  radius: number,
  rotationDeg: number,
  fillStyle: FillStyle,
  color: PaletteColor,
  opacityOverride?: number
): { primitives: SvgPrimitive[]; dynamicAngleSum?: string } {
  const style = resolveFill(fillStyle, color, opacityOverride);

  const regularSidesMap: Partial<Record<ShapeKey, number>> = {
    equilateralTriangle: 3,
    square: 4,
    pentagon: 5,
    hexagon: 6,
    heptagon: 7,
    octagon: 8,
    nonagon: 9,
    decagon: 10,
    hendecagon: 11,
    dodecagon: 12,
  };

  const regSides = regularSidesMap[shapeKey];
  if (regSides) {
    const basePts = regularPolygonPoints(regSides, cx, cy, radius);
    const rotated = basePts.map((p) => rotatePoint2D(p, cx, cy, rotationDeg));
    return {
      primitives: [
        {
          kind: 'path',
          d: polygonPath(rotated),
          ...style,
        },
      ],
    };
  }

  const starPointsMap: Partial<Record<ShapeKey, number>> = {
    star5: 5,
    star6: 6,
    star7: 7,
    star8: 8,
  };
  const starPtsCount = starPointsMap[shapeKey];
  if (starPtsCount) {
    const innerRatio = starPtsCount === 5 ? 0.42 : starPtsCount === 6 ? 0.52 : 0.46;
    const basePts = starPolygonPoints(starPtsCount, cx, cy, radius, radius * innerRatio);
    const rotated = basePts.map((p) => rotatePoint2D(p, cx, cy, rotationDeg));
    return {
      primitives: [
        {
          kind: 'path',
          d: polygonPath(rotated),
          ...style,
        },
      ],
    };
  }

  switch (shapeKey) {
    case 'rectangle': {
      const hw = radius * 0.96;
      const hh = radius * 0.62;
      const pts: Point2D[] = [
        { x: cx - hw, y: cy - hh },
        { x: cx + hw, y: cy - hh },
        { x: cx + hw, y: cy + hh },
        { x: cx - hw, y: cy + hh },
      ].map((p) => rotatePoint2D(p, cx, cy, rotationDeg));
      return { primitives: [{ kind: 'path', d: polygonPath(pts), ...style }] };
    }
    case 'rhombus': {
      const hw = radius * 0.68;
      const hh = radius * 0.98;
      const pts: Point2D[] = [
        { x: cx, y: cy - hh },
        { x: cx + hw, y: cy },
        { x: cx, y: cy + hh },
        { x: cx - hw, y: cy },
      ].map((p) => rotatePoint2D(p, cx, cy, rotationDeg));
      return { primitives: [{ kind: 'path', d: polygonPath(pts), ...style }] };
    }
    case 'trapezoid': {
      const topHalf = radius * 0.52;
      const botHalf = radius * 0.94;
      const hh = radius * 0.62;
      const pts: Point2D[] = [
        { x: cx - topHalf, y: cy - hh },
        { x: cx + topHalf, y: cy - hh },
        { x: cx + botHalf, y: cy + hh },
        { x: cx - botHalf, y: cy + hh },
      ].map((p) => rotatePoint2D(p, cx, cy, rotationDeg));
      return { primitives: [{ kind: 'path', d: polygonPath(pts), ...style }] };
    }
    case 'circle': {
      return {
        primitives: [
          {
            kind: 'circle',
            cx: round(cx),
            cy: round(cy),
            r: round(radius * 0.92),
            ...style,
          },
        ],
      };
    }
    case 'ellipse': {
      // Render ellipse as 48-point rotated polygon-free Bezier or SVG ellipse if rotation is 0;
      // using two 180-deg arcs with exact rotation guarantees portable SVG without transform attributes.
      const rx = radius * 0.96;
      const ry = radius * 0.62;
      const rad = (rotationDeg * Math.PI) / 180;
      const p1 = { x: cx - rx * Math.cos(rad), y: cy - rx * Math.sin(rad) };
      const p2 = { x: cx + rx * Math.cos(rad), y: cy + rx * Math.sin(rad) };
      const d = `M ${round(p1.x)} ${round(p1.y)} A ${round(rx)} ${round(ry)} ${round(rotationDeg)} 1 1 ${round(p2.x)} ${round(p2.y)} A ${round(rx)} ${round(ry)} ${round(rotationDeg)} 1 1 ${round(p1.x)} ${round(p1.y)} Z`;
      return { primitives: [{ kind: 'path', d, ...style }] };
    }
    case 'semicircle': {
      const r = radius * 0.92;
      const left = rotatePoint2D({ x: cx - r, y: cy + r * 0.25 }, cx, cy, rotationDeg);
      const right = rotatePoint2D({ x: cx + r, y: cy + r * 0.25 }, cx, cy, rotationDeg);
      const d = `M ${round(left.x)} ${round(left.y)} A ${round(r)} ${round(r)} 0 0 1 ${round(right.x)} ${round(right.y)} Z`;
      return { primitives: [{ kind: 'path', d, ...style }] };
    }
    case 'sector': {
      const angles = [60, 75, 90, 120, 135, 150, 210, 240, 270];
      const thetaDeg = angles[randomInt(angles.length)];
      const r = radius * 0.92;
      const startDeg = -90 + rotationDeg;
      const endDeg = startDeg + thetaDeg;
      const startRad = (startDeg * Math.PI) / 180;
      const endRad = (endDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);
      const largeArc = thetaDeg > 180 ? 1 : 0;
      const d = `M ${round(cx)} ${round(cy)} L ${round(x1)} ${round(y1)} A ${round(r)} ${round(r)} 0 ${largeArc} 1 ${round(x2)} ${round(y2)} Z`;
      return {
        primitives: [{ kind: 'path', d, ...style }],
        dynamicAngleSum: `${thetaDeg}° arc`,
      };
    }
    case 'crescent': {
      const rOuter = radius * 0.92;
      const rInner = radius * 0.78;
      // Intersection of outer circle at (cx, cy) and inner circle shifted right by offset
      const offset = radius * 0.44;
      const ix = (rOuter * rOuter - rInner * rInner + offset * offset) / (2 * offset);
      const iy = Math.sqrt(Math.max(1, rOuter * rOuter - ix * ix));
      const topPt = rotatePoint2D({ x: cx + ix, y: cy - iy }, cx, cy, rotationDeg);
      const botPt = rotatePoint2D({ x: cx + ix, y: cy + iy }, cx, cy, rotationDeg);
      const d = `M ${round(topPt.x)} ${round(topPt.y)} A ${round(rOuter)} ${round(rOuter)} 0 1 0 ${round(botPt.x)} ${round(botPt.y)} A ${round(rInner)} ${round(rInner)} 0 0 1 ${round(topPt.x)} ${round(topPt.y)} Z`;
      return { primitives: [{ kind: 'path', d, ...style }] };
    }
    case 'organicBlob': {
      const count = 7 + randomInt(3); // 7-9 control points
      const pts: Point2D[] = [];
      for (let i = 0; i < count; i++) {
        const theta = (2 * Math.PI * i) / count + randomRange(-0.18, 0.18);
        const r = radius * randomRange(0.62, 0.98);
        pts.push(
          rotatePoint2D({ x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) }, cx, cy, rotationDeg)
        );
      }
      return { primitives: [{ kind: 'path', d: closedSmoothSplinePath(pts), ...style }] };
    }
    case 'waveBlob': {
      const lobes = 5 + randomInt(3); // 5-7 lobes
      const samples = lobes * 2;
      const amp = radius * randomRange(0.14, 0.22);
      const baseR = radius * 0.78;
      const pts: Point2D[] = [];
      for (let i = 0; i < samples; i++) {
        const theta = (2 * Math.PI * i) / samples;
        const r = baseR + (i % 2 === 0 ? amp : -amp);
        pts.push(
          rotatePoint2D({ x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) }, cx, cy, rotationDeg)
        );
      }
      return { primitives: [{ kind: 'path', d: closedSmoothSplinePath(pts), ...style }] };
    }
    case 'pebbleSilhouette': {
      const count = 6;
      const squashY = randomRange(0.66, 0.84);
      const pts: Point2D[] = [];
      for (let i = 0; i < count; i++) {
        const theta = (2 * Math.PI * i) / count;
        const r = radius * randomRange(0.76, 0.96);
        pts.push(
          rotatePoint2D(
            { x: cx + r * Math.cos(theta), y: cy + r * squashY * Math.sin(theta) },
            cx,
            cy,
            rotationDeg
          )
        );
      }
      return { primitives: [{ kind: 'path', d: closedSmoothSplinePath(pts), ...style }] };
    }
    case 'cube3d': {
      const verts: Point3D[] = [
        { x: -1, y: -1, z: -1 },
        { x: 1, y: -1, z: -1 },
        { x: 1, y: 1, z: -1 },
        { x: -1, y: 1, z: -1 },
        { x: -1, y: -1, z: 1 },
        { x: 1, y: -1, z: 1 },
        { x: 1, y: 1, z: 1 },
        { x: -1, y: 1, z: 1 },
      ];
      // CCW from outside
      const faces = [
        [4, 5, 6, 7], // front (+z)
        [1, 0, 3, 2], // back (-z)
        [0, 4, 7, 3], // left (-x)
        [5, 1, 2, 6], // right (+x)
        [3, 7, 6, 2], // top (+y)
        [0, 1, 5, 4], // bottom (-y)
      ];
      const yaw = 28 + (rotationDeg % 34);
      const pitch = 22 + (rotationDeg % 14);
      return {
        primitives: buildPolyhedronPrimitives(
          verts,
          faces,
          cx,
          cy,
          radius * 0.56,
          fillStyle,
          color,
          yaw,
          pitch,
          opacityOverride
        ),
      };
    }
    case 'triangularPrism3d': {
      const h = 1.05;
      const r = 1.15;
      const a0 = -Math.PI / 2;
      const a1 = a0 + (2 * Math.PI) / 3;
      const a2 = a0 + (4 * Math.PI) / 3;
      const verts: Point3D[] = [
        { x: r * Math.cos(a0), y: -h, z: r * Math.sin(a0) },
        { x: r * Math.cos(a1), y: -h, z: r * Math.sin(a1) },
        { x: r * Math.cos(a2), y: -h, z: r * Math.sin(a2) },
        { x: r * Math.cos(a0), y: h, z: r * Math.sin(a0) },
        { x: r * Math.cos(a1), y: h, z: r * Math.sin(a1) },
        { x: r * Math.cos(a2), y: h, z: r * Math.sin(a2) },
      ];
      const faces = [
        [3, 5, 4], // top
        [0, 1, 2], // bottom
        [0, 3, 4, 1],
        [1, 4, 5, 2],
        [2, 5, 3, 0],
      ];
      const yaw = 20 + (rotationDeg % 50);
      const pitch = 22 + (rotationDeg % 12);
      return {
        primitives: buildPolyhedronPrimitives(
          verts,
          faces,
          cx,
          cy,
          radius * 0.58,
          fillStyle,
          color,
          yaw,
          pitch,
          opacityOverride
        ),
      };
    }
    case 'squarePyramid3d': {
      const verts: Point3D[] = [
        { x: -1.05, y: -0.85, z: -1.05 },
        { x: 1.05, y: -0.85, z: -1.05 },
        { x: 1.05, y: -0.85, z: 1.05 },
        { x: -1.05, y: -0.85, z: 1.05 },
        { x: 0, y: 1.25, z: 0 }, // apex
      ];
      const faces = [
        [0, 1, 2, 3], // base
        [3, 2, 4],
        [2, 1, 4],
        [1, 0, 4],
        [0, 3, 4],
      ];
      const yaw = 25 + (rotationDeg % 40);
      const pitch = 20 + (rotationDeg % 14);
      return {
        primitives: buildPolyhedronPrimitives(
          verts,
          faces,
          cx,
          cy + radius * 0.05,
          radius * 0.62,
          fillStyle,
          color,
          yaw,
          pitch,
          opacityOverride
        ),
      };
    }
    case 'octahedron3d': {
      const s = 1.25;
      const verts: Point3D[] = [
        { x: 0, y: s, z: 0 }, // 0 top
        { x: s, y: 0, z: 0 }, // 1 right
        { x: 0, y: 0, z: s }, // 2 front
        { x: -s, y: 0, z: 0 }, // 3 left
        { x: 0, y: 0, z: -s }, // 4 back
        { x: 0, y: -s, z: 0 }, // 5 bottom
      ];
      const faces = [
        [0, 2, 1],
        [0, 3, 2],
        [0, 4, 3],
        [0, 1, 4],
        [5, 1, 2],
        [5, 2, 3],
        [5, 3, 4],
        [5, 4, 1],
      ];
      const yaw = 22 + (rotationDeg % 38);
      const pitch = 18 + (rotationDeg % 14);
      return {
        primitives: buildPolyhedronPrimitives(
          verts,
          faces,
          cx,
          cy,
          radius * 0.66,
          fillStyle,
          color,
          yaw,
          pitch,
          opacityOverride
        ),
      };
    }
    case 'cylinder3d': {
      const rx = radius * 0.68;
      const ry = radius * 0.25;
      const topY = cy - radius * 0.52;
      const botY = cy + radius * 0.52;
      const primitives: SvgPrimitive[] = [];

      if (fillStyle !== 'outline') {
        const bodyPath = `M ${round(cx - rx)} ${round(topY)} L ${round(cx - rx)} ${round(botY)} A ${round(rx)} ${round(ry)} 0 0 0 ${round(cx + rx)} ${round(botY)} L ${round(cx + rx)} ${round(topY)} Z`;
        primitives.push({
          kind: 'path',
          d: bodyPath,
          fill: fillStyle === 'pastel' ? color.pastelFill : color.fill,
          fillOpacity: round((opacityOverride ?? 1) * (fillStyle === 'pastel' ? 0.85 : 0.78)),
          stroke: 'none',
          strokeWidth: 0,
        });
      }

      // Back arc of bottom ellipse (dashed)
      primitives.push({
        kind: 'path',
        d: `M ${round(cx - rx)} ${round(botY)} A ${round(rx)} ${round(ry)} 0 0 1 ${round(cx + rx)} ${round(botY)}`,
        fill: 'none',
        stroke: style.stroke,
        strokeWidth: 1.5,
        strokeDasharray: '4 4',
      });

      // Front arc of bottom ellipse (solid)
      primitives.push({
        kind: 'path',
        d: `M ${round(cx - rx)} ${round(botY)} A ${round(rx)} ${round(ry)} 0 0 0 ${round(cx + rx)} ${round(botY)}`,
        fill: 'none',
        stroke: style.stroke,
        strokeWidth: fillStyle === 'outline' ? 2.8 : 2.3,
      });

      // Vertical side edges
      primitives.push({
        kind: 'line',
        x1: round(cx - rx),
        y1: round(topY),
        x2: round(cx - rx),
        y2: round(botY),
        fill: 'none',
        stroke: style.stroke,
        strokeWidth: fillStyle === 'outline' ? 2.8 : 2.3,
      });
      primitives.push({
        kind: 'line',
        x1: round(cx + rx),
        y1: round(topY),
        x2: round(cx + rx),
        y2: round(botY),
        fill: 'none',
        stroke: style.stroke,
        strokeWidth: fillStyle === 'outline' ? 2.8 : 2.3,
      });

      // Top ellipse cap
      primitives.push({
        kind: 'ellipse',
        cx: round(cx),
        cy: round(topY),
        rx: round(rx),
        ry: round(ry),
        fill:
          fillStyle === 'outline'
            ? 'none'
            : fillStyle === 'pastel'
              ? color.pastelFill
              : color.accentShade,
        fillOpacity: fillStyle === 'outline' ? 1 : round((opacityOverride ?? 1) * 0.92),
        stroke: style.stroke,
        strokeWidth: fillStyle === 'outline' ? 2.8 : 2.3,
      });

      return { primitives };
    }
    default: {
      return {
        primitives: [
          {
            kind: 'circle',
            cx: round(cx),
            cy: round(cy),
            r: round(radius * 0.92),
            ...style,
          },
        ],
      };
    }
  }
}

function primitiveToSvgTag(p: SvgPrimitive): string {
  const fillOp = p.fillOpacity !== undefined && p.fill !== 'none' ? ` fill-opacity="${p.fillOpacity}"` : '';
  const dash = p.strokeDasharray ? ` stroke-dasharray="${p.strokeDasharray}"` : '';
  const strokeAttrs =
    p.strokeWidth > 0 && p.stroke !== 'none'
      ? ` stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"${dash}`
      : ' stroke="none"';

  if (p.kind === 'circle') {
    return `  <circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="${p.fill}"${fillOp}${strokeAttrs} />`;
  }
  if (p.kind === 'ellipse') {
    return `  <ellipse cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}" fill="${p.fill}"${fillOp}${strokeAttrs} />`;
  }
  if (p.kind === 'line') {
    return `  <line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}"${strokeAttrs} />`;
  }
  return `  <path d="${p.d}" fill="${p.fill}"${fillOp}${strokeAttrs} />`;
}

export function serializeCardSvg(primitives: readonly SvgPrimitive[], bgColor = '#FFFFFF'): string {
  const body = primitives.map(primitiveToSvgTag).join('\n');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SINGLE_VIEWBOX} ${SINGLE_VIEWBOX}" width="600" height="600">`,
    `  <rect width="${SINGLE_VIEWBOX}" height="${SINGLE_VIEWBOX}" fill="${bgColor}" />`,
    body,
    '</svg>',
  ].join('\n');
}

export function serializeCompositionSvg(
  layers: readonly CompositionLayer[],
  bg: string,
  gridLine: string
): string {
  const gridLines: string[] = [];
  for (let x = 80; x < COMP_WIDTH; x += 80) {
    gridLines.push(
      `  <line x1="${x}" y1="0" x2="${x}" y2="${COMP_HEIGHT}" stroke="${gridLine}" stroke-width="1" stroke-opacity="0.65" />`
    );
  }
  for (let y = 70; y < COMP_HEIGHT; y += 70) {
    gridLines.push(
      `  <line x1="0" y1="${y}" x2="${COMP_WIDTH}" y2="${y}" stroke="${gridLine}" stroke-width="1" stroke-opacity="0.65" />`
    );
  }
  const layerTags = layers.flatMap((layer) => layer.primitives.map(primitiveToSvgTag));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COMP_WIDTH} ${COMP_HEIGHT}" width="1280" height="840">`,
    `  <rect width="${COMP_WIDTH}" height="${COMP_HEIGHT}" fill="${bg}" />`,
    ...gridLines,
    ...layerTags,
    '</svg>',
  ].join('\n');
}

export function getPoolByFilter(filter: ShapeCategoryFilter): readonly ShapeDefinition[] {
  if (filter === 'all') return SHAPE_CATALOG;
  return SHAPE_CATALOG.filter((item) => item.category === filter);
}

export function generateShapeCards(
  filter: ShapeCategoryFilter,
  fillStyle: FillStyle,
  count: number
): GeneratedShapeCard[] {
  const safeCount = Math.max(1, Math.min(6, count));
  const pool = getPoolByFilter(filter);
  const shuffled = shuffle(pool);
  const palette = COLOR_PALETTES[randomInt(COLOR_PALETTES.length)];
  const shuffledColors = shuffle(palette.colors);

  const cards: GeneratedShapeCard[] = [];
  for (let i = 0; i < safeCount; i++) {
    const def = shuffled[i % shuffled.length];
    const color = shuffledColors[i % shuffledColors.length];
    // Clean geometric rotation increments (0° to 345° in 15° steps) for crisp study & sketching
    const rotationDeg = def.key === 'circle' ? 0 : randomInt(24) * 15;
    const { primitives, dynamicAngleSum } = buildShapePrimitives(
      def.key,
      SINGLE_CENTER,
      SINGLE_CENTER,
      SINGLE_RADIUS,
      rotationDeg,
      fillStyle,
      color
    );
    cards.push({
      id: makeUid(def.key),
      shapeKey: def.key,
      category: def.category,
      rotationDeg,
      fillStyle,
      color,
      sidesOrFaces: def.sidesOrFaces,
      angleSum: dynamicAngleSum ?? def.angleSum,
      symmetry: def.symmetry,
      formula: def.formula,
      primitives,
      svgMarkup: serializeCardSvg(primitives),
    });
  }
  return cards;
}

export function generateArtComposition(
  filter: ShapeCategoryFilter,
  fillStyle: FillStyle,
  layerCount: number
): GeneratedComposition {
  const safeLayers = Math.max(3, Math.min(5, layerCount));
  const pool = getPoolByFilter(filter);
  const pickedDefs = shuffle(pool).slice(0, safeLayers);
  const palette = COLOR_PALETTES[randomInt(COLOR_PALETTES.length)];
  const colors = shuffle(palette.colors);

  // Balanced rule-of-thirds & golden anchor zones inside 640x420 so silhouettes overlap intentionally
  const anchors: Point2D[] = shuffle([
    { x: 205, y: 165 },
    { x: 425, y: 175 },
    { x: 320, y: 235 },
    { x: 245, y: 275 },
    { x: 405, y: 265 },
  ]);

  const layers: CompositionLayer[] = pickedDefs.map((def, idx) => {
    const anchor = anchors[idx % anchors.length];
    const x = round(anchor.x + randomRange(-55, 55));
    const y = round(anchor.y + randomRange(-40, 40));
    const scale = round(idx === 0 ? randomRange(1.05, 1.32) : randomRange(0.62, 1.05));
    const rotationDeg = randomInt(24) * 15;
    const color = colors[idx % colors.length];
    const radius = 82 * scale;
    const layerOpacity = fillStyle === 'solid' ? 0.78 : fillStyle === 'pastel' ? 0.86 : 1;

    const { primitives } = buildShapePrimitives(
      def.key,
      x,
      y,
      radius,
      rotationDeg,
      fillStyle,
      color,
      layerOpacity
    );

    return {
      id: makeUid(`layer-${def.key}`),
      shapeKey: def.key,
      category: def.category,
      x,
      y,
      scale,
      rotationDeg,
      color,
      primitives,
    };
  });

  return {
    id: makeUid('comp'),
    paletteId: palette.id,
    bg: palette.bg,
    gridLine: palette.gridLine,
    fillStyle,
    layers,
    svgMarkup: serializeCompositionSvg(layers, palette.bg, palette.gridLine),
  };
}

/** 前端零网络请求将 SVG 字符串光栅化为 PNG 并下载 */
export function downloadSvgAsPng(
  svgMarkup: string,
  filename: string,
  width: number,
  height: number
): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(false);
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(url);

          canvas.toBlob((pngBlob) => {
            if (!pngBlob) {
              resolve(false);
              return;
            }
            const pngUrl = URL.createObjectURL(pngBlob);
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(pngUrl);
            resolve(true);
          }, 'image/png');
        } catch {
          URL.revokeObjectURL(url);
          resolve(false);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    } catch {
      resolve(false);
    }
  });
}
