import { randomInt, shuffle } from '@/utils/random';

export type GeometryTopic = 'shapes2d' | 'angles' | 'pythagorean' | 'solids3d';

export type GeometryQuestionType =
  | 'rectArea'
  | 'rectPerimeter'
  | 'triangleArea'
  | 'trapezoidArea'
  | 'circleArea'
  | 'sectorArea'
  | 'triangleAngle'
  | 'supplementaryAngle'
  | 'complementaryAngle'
  | 'polygonInteriorSum'
  | 'pythagHypotenuse'
  | 'pythagLeg'
  | 'cuboidVolume'
  | 'cuboidSurface'
  | 'cylinderVolume'
  | 'coneVolume'
  | 'sphereVolume';

export type DiagramSpec =
  | { kind: 'rectangle'; w: number; h: number }
  | { kind: 'triangle'; base: number; height: number }
  | { kind: 'trapezoid'; b1: number; b2: number; height: number }
  | { kind: 'circle'; r: number }
  | { kind: 'sector'; r: number; theta: number }
  | { kind: 'triangleAngles'; a1: number; a2: number }
  | { kind: 'supplementary'; a1: number }
  | { kind: 'complementary'; a1: number }
  | { kind: 'polygon'; sides: number }
  | { kind: 'rightTriangle'; a: number; b: number; c: number; unknown: 'c' | 'b' }
  | { kind: 'cuboid'; l: number; w: number; h: number }
  | { kind: 'cylinder'; r: number; h: number }
  | { kind: 'cone'; r: number; h: number }
  | { kind: 'sphere'; r: number };

export interface GeometryQuestion {
  id: string;
  signature: string;
  topic: GeometryTopic;
  type: GeometryQuestionType;
  params: Record<string, number>;
  unit: string;
  answerDisplay: string;
  answerNumeric: number;
  piCoefficient?: number;
  choices: string[];
  correctChoiceIndex: number;
  formulaDisplay: string;
  steps: {
    formula: string;
    substitution: string;
    result: string;
  };
  diagram: DiagramSpec;
}

export const ALL_TOPICS: readonly GeometryTopic[] = [
  'shapes2d',
  'angles',
  'pythagorean',
  'solids3d',
] as const;

const PYTHAGOREAN_TRIPLES: ReadonlyArray<readonly [number, number, number]> = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
];

const SECTOR_OPTIONS: ReadonlyArray<readonly [number, number]> = [
  [6, 60],
  [6, 120],
  [4, 90],
  [6, 90],
  [8, 90],
  [4, 180],
  [6, 180],
  [9, 120],
  [12, 60],
];

const POLYGON_SIDES: readonly number[] = [5, 6, 7, 8, 9, 10, 12];

function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function randomRange(min: number, max: number): number {
  return min + randomInt(max - min + 1);
}

function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}

function buildNumericChoices(
  correct: number,
  candidates: number[],
  unit: string,
  usePi = false,
  deterministic = false
): { choices: string[]; correctIndex: number } {
  const formatVal = (val: number): string => {
    const numStr = formatNumber(val);
    if (usePi) {
      return unit ? `${numStr}π ${unit}` : `${numStr}π`;
    }
    return unit === '°' ? `${numStr}°` : unit ? `${numStr} ${unit}` : numStr;
  };

  const uniqueValues = new Set<number>([correct]);
  const distractors: number[] = [];

  for (const c of candidates) {
    if (c > 0 && Number.isFinite(c) && !uniqueValues.has(c)) {
      uniqueValues.add(c);
      distractors.push(c);
      if (distractors.length === 3) break;
    }
  }

  let step = Math.max(1, Math.round(correct * 0.15));
  let guard = 0;
  while (distractors.length < 3 && guard < 30) {
    guard++;
    const candidate = guard % 2 === 0 ? correct + step * guard : Math.max(1, correct - step * guard);
    if (candidate > 0 && !uniqueValues.has(candidate)) {
      uniqueValues.add(candidate);
      distractors.push(candidate);
    }
  }

  const rawOptions = [correct, ...distractors.slice(0, 3)].map((v) => ({
    value: v,
    label: formatVal(v),
    isCorrect: v === correct,
  }));

  const ordered = deterministic ? rawOptions.sort((a, b) => a.value - b.value) : shuffle(rawOptions);
  const correctIndex = ordered.findIndex((o) => o.isCorrect);

  return {
    choices: ordered.map((o) => o.label),
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

function createQuestionByType(
  type: GeometryQuestionType,
  id: string,
  deterministic = false
): GeometryQuestion {
  switch (type) {
    case 'pythagHypotenuse': {
      const triple = deterministic ? PYTHAGOREAN_TRIPLES[0] : pickOne(PYTHAGOREAN_TRIPLES);
      const scale = deterministic ? 2 : randomRange(1, triple[2] <= 13 ? 3 : 2);
      const a = triple[0] * scale;
      const b = triple[1] * scale;
      const c = triple[2] * scale;
      const { choices, correctIndex } = buildNumericChoices(
        c,
        [a + b, c + scale, Math.max(2, c - scale), Math.round((a + b) * 0.75)],
        'cm',
        false,
        deterministic
      );
      return {
        id,
        signature: `pythagHypotenuse:${a}:${b}`,
        topic: 'pythagorean',
        type,
        params: { a, b },
        unit: 'cm',
        answerDisplay: `${c} cm`,
        answerNumeric: c,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'c = √(a² + b²)',
        steps: {
          formula: 'c² = a² + b²',
          substitution: `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`,
          result: `c = √${c * c} = ${c} cm`,
        },
        diagram: { kind: 'rightTriangle', a, b, c, unknown: 'c' },
      };
    }

    case 'pythagLeg': {
      const triple = deterministic ? PYTHAGOREAN_TRIPLES[1] : pickOne(PYTHAGOREAN_TRIPLES);
      const scale = deterministic ? 1 : randomRange(1, triple[2] <= 13 ? 3 : 2);
      const a = triple[0] * scale;
      const b = triple[1] * scale;
      const c = triple[2] * scale;
      const { choices, correctIndex } = buildNumericChoices(
        b,
        [c - a, b + scale, Math.max(2, b - scale), a + scale * 2],
        'cm',
        false,
        deterministic
      );
      return {
        id,
        signature: `pythagLeg:${a}:${c}`,
        topic: 'pythagorean',
        type,
        params: { a, c },
        unit: 'cm',
        answerDisplay: `${b} cm`,
        answerNumeric: b,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'b = √(c² − a²)',
        steps: {
          formula: 'b² = c² − a²',
          substitution: `b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}`,
          result: `b = √${b * b} = ${b} cm`,
        },
        diagram: { kind: 'rightTriangle', a, b, c, unknown: 'b' },
      };
    }

    case 'rectArea': {
      const w = deterministic ? 9 : randomRange(4, 16);
      const h = deterministic ? 5 : randomRange(3, 12);
      const area = w * h;
      const { choices, correctIndex } = buildNumericChoices(
        area,
        [2 * (w + h), area + w, Math.max(4, area - h), w + h],
        'cm²',
        false,
        deterministic
      );
      return {
        id,
        signature: `rectArea:${w}:${h}`,
        topic: 'shapes2d',
        type,
        params: { w, h },
        unit: 'cm²',
        answerDisplay: `${area} cm²`,
        answerNumeric: area,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'A = w × h',
        steps: {
          formula: 'A = w × h',
          substitution: `A = ${w} × ${h}`,
          result: `A = ${area} cm²`,
        },
        diagram: { kind: 'rectangle', w, h },
      };
    }

    case 'rectPerimeter': {
      const w = deterministic ? 11 : randomRange(5, 18);
      const h = deterministic ? 6 : randomRange(3, 12);
      const p = 2 * (w + h);
      const { choices, correctIndex } = buildNumericChoices(
        p,
        [w * h, w + h, p + 4, Math.max(6, p - 4)],
        'cm',
        false,
        deterministic
      );
      return {
        id,
        signature: `rectPerimeter:${w}:${h}`,
        topic: 'shapes2d',
        type,
        params: { w, h },
        unit: 'cm',
        answerDisplay: `${p} cm`,
        answerNumeric: p,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'P = 2(w + h)',
        steps: {
          formula: 'P = 2 × (w + h)',
          substitution: `P = 2 × (${w} + ${h}) = 2 × ${w + h}`,
          result: `P = ${p} cm`,
        },
        diagram: { kind: 'rectangle', w, h },
      };
    }

    case 'triangleArea': {
      const base = deterministic ? 12 : randomRange(4, 16);
      const rawH = deterministic ? 7 : randomRange(4, 14);
      const adjustedBase = (base * rawH) % 2 === 0 ? base : base + 1;
      const area = (adjustedBase * rawH) / 2;
      const { choices, correctIndex } = buildNumericChoices(
        area,
        [adjustedBase * rawH, area + adjustedBase, Math.max(4, area - rawH), adjustedBase + rawH],
        'cm²',
        false,
        deterministic
      );
      return {
        id,
        signature: `triangleArea:${adjustedBase}:${rawH}`,
        topic: 'shapes2d',
        type,
        params: { b: adjustedBase, h: rawH },
        unit: 'cm²',
        answerDisplay: `${area} cm²`,
        answerNumeric: area,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'A = ½ × b × h',
        steps: {
          formula: 'A = ½ × b × h',
          substitution: `A = ½ × ${adjustedBase} × ${rawH} = ${adjustedBase * rawH} ÷ 2`,
          result: `A = ${area} cm²`,
        },
        diagram: { kind: 'triangle', base: adjustedBase, height: rawH },
      };
    }

    case 'trapezoidArea': {
      const b1 = deterministic ? 6 : randomRange(4, 10);
      const b2 = deterministic ? 10 : b1 + randomRange(2, 8);
      const rawH = deterministic ? 5 : randomRange(4, 10);
      const adjustedB2 = ((b1 + b2) * rawH) % 2 === 0 ? b2 : b2 + 1;
      const area = ((b1 + adjustedB2) * rawH) / 2;
      const { choices, correctIndex } = buildNumericChoices(
        area,
        [(b1 + adjustedB2) * rawH, b1 * rawH, adjustedB2 * rawH, area + rawH],
        'cm²',
        false,
        deterministic
      );
      return {
        id,
        signature: `trapezoidArea:${b1}:${adjustedB2}:${rawH}`,
        topic: 'shapes2d',
        type,
        params: { b1, b2: adjustedB2, h: rawH },
        unit: 'cm²',
        answerDisplay: `${area} cm²`,
        answerNumeric: area,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'A = ½(b₁ + b₂) × h',
        steps: {
          formula: 'A = ½ × (b₁ + b₂) × h',
          substitution: `A = ½ × (${b1} + ${adjustedB2}) × ${rawH} = ½ × ${b1 + adjustedB2} × ${rawH}`,
          result: `A = ${area} cm²`,
        },
        diagram: { kind: 'trapezoid', b1, b2: adjustedB2, height: rawH },
      };
    }

    case 'circleArea': {
      const r = deterministic ? 5 : randomRange(3, 12);
      const coeff = r * r;
      const { choices, correctIndex } = buildNumericChoices(
        coeff,
        [2 * r, coeff + r, Math.max(2, coeff - r), r * (r + 1)],
        'cm²',
        true,
        deterministic
      );
      return {
        id,
        signature: `circleArea:${r}`,
        topic: 'shapes2d',
        type,
        params: { r },
        unit: 'cm²',
        answerDisplay: `${coeff}π cm²`,
        answerNumeric: Number((coeff * Math.PI).toFixed(2)),
        piCoefficient: coeff,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'A = πr²',
        steps: {
          formula: 'A = π × r²',
          substitution: `A = π × ${r}² = ${coeff}π`,
          result: `A = ${coeff}π cm² (≈ ${(coeff * Math.PI).toFixed(2)} cm²)`,
        },
        diagram: { kind: 'circle', r },
      };
    }

    case 'sectorArea': {
      const [r, theta] = deterministic ? SECTOR_OPTIONS[0] : pickOne(SECTOR_OPTIONS);
      const coeff = (r * r * theta) / 360;
      const { choices, correctIndex } = buildNumericChoices(
        coeff,
        [r * r, coeff * 2, Math.max(1, coeff + r), Math.max(1, Math.round(coeff / 2))],
        'cm²',
        true,
        deterministic
      );
      return {
        id,
        signature: `sectorArea:${r}:${theta}`,
        topic: 'shapes2d',
        type,
        params: { r, theta },
        unit: 'cm²',
        answerDisplay: `${coeff}π cm²`,
        answerNumeric: Number((coeff * Math.PI).toFixed(2)),
        piCoefficient: coeff,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'A = (θ / 360°) × πr²',
        steps: {
          formula: 'A = (θ / 360°) × π × r²',
          substitution: `A = (${theta}° / 360°) × π × ${r}² = (${theta} × ${r * r} / 360)π`,
          result: `A = ${coeff}π cm² (≈ ${(coeff * Math.PI).toFixed(2)} cm²)`,
        },
        diagram: { kind: 'sector', r, theta },
      };
    }

    case 'triangleAngle': {
      const a1 = deterministic ? 52 : randomRange(28, 78);
      const a2 = deterministic ? 63 : randomRange(30, Math.min(82, 150 - a1));
      const a3 = 180 - a1 - a2;
      const { choices, correctIndex } = buildNumericChoices(
        a3,
        [a1 + a2, Math.abs(90 - a3) + 15, a3 + 10, Math.max(12, a3 - 12)],
        '°',
        false,
        deterministic
      );
      return {
        id,
        signature: `triangleAngle:${a1}:${a2}`,
        topic: 'angles',
        type,
        params: { a1, a2 },
        unit: '°',
        answerDisplay: `${a3}°`,
        answerNumeric: a3,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: '∠A + ∠B + ∠C = 180°',
        steps: {
          formula: 'x = 180° − (∠A + ∠B)',
          substitution: `x = 180° − (${a1}° + ${a2}°) = 180° − ${a1 + a2}°`,
          result: `x = ${a3}°`,
        },
        diagram: { kind: 'triangleAngles', a1, a2 },
      };
    }

    case 'supplementaryAngle': {
      const a1 = deterministic ? 118 : randomRange(35, 145);
      const ans = 180 - a1;
      const { choices, correctIndex } = buildNumericChoices(
        ans,
        [Math.abs(90 - a1) || 20, 360 - a1, ans + 12, Math.max(10, ans - 10)],
        '°',
        false,
        deterministic
      );
      return {
        id,
        signature: `supplementary:${a1}`,
        topic: 'angles',
        type,
        params: { a1 },
        unit: '°',
        answerDisplay: `${ans}°`,
        answerNumeric: ans,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: '∠1 + ∠2 = 180°',
        steps: {
          formula: 'x = 180° − ∠1',
          substitution: `x = 180° − ${a1}°`,
          result: `x = ${ans}°`,
        },
        diagram: { kind: 'supplementary', a1 },
      };
    }

    case 'complementaryAngle': {
      const a1 = deterministic ? 34 : randomRange(15, 75);
      const ans = 90 - a1;
      const { choices, correctIndex } = buildNumericChoices(
        ans,
        [180 - a1, ans + 10, Math.max(8, ans - 10), a1],
        '°',
        false,
        deterministic
      );
      return {
        id,
        signature: `complementary:${a1}`,
        topic: 'angles',
        type,
        params: { a1 },
        unit: '°',
        answerDisplay: `${ans}°`,
        answerNumeric: ans,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: '∠1 + ∠2 = 90°',
        steps: {
          formula: 'x = 90° − ∠1',
          substitution: `x = 90° − ${a1}°`,
          result: `x = ${ans}°`,
        },
        diagram: { kind: 'complementary', a1 },
      };
    }

    case 'polygonInteriorSum': {
      const sides = deterministic ? 6 : pickOne(POLYGON_SIDES);
      const ans = (sides - 2) * 180;
      const { choices, correctIndex } = buildNumericChoices(
        ans,
        [sides * 180, (sides - 1) * 180, (sides - 3) * 180, Math.round(ans / sides)],
        '°',
        false,
        deterministic
      );
      return {
        id,
        signature: `polygonSum:${sides}`,
        topic: 'angles',
        type,
        params: { n: sides },
        unit: '°',
        answerDisplay: `${ans}°`,
        answerNumeric: ans,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'S = (n − 2) × 180°',
        steps: {
          formula: 'S = (n − 2) × 180°',
          substitution: `S = (${sides} − 2) × 180° = ${sides - 2} × 180°`,
          result: `S = ${ans}°`,
        },
        diagram: { kind: 'polygon', sides },
      };
    }

    case 'cuboidVolume': {
      const l = deterministic ? 7 : randomRange(4, 12);
      const w = deterministic ? 4 : randomRange(3, 8);
      const h = deterministic ? 5 : randomRange(3, 9);
      const vol = l * w * h;
      const { choices, correctIndex } = buildNumericChoices(
        vol,
        [2 * (l * w + l * h + w * h), l * w + h, vol + l * w, Math.max(12, vol - w * h)],
        'cm³',
        false,
        deterministic
      );
      return {
        id,
        signature: `cuboidVolume:${l}:${w}:${h}`,
        topic: 'solids3d',
        type,
        params: { l, w, h },
        unit: 'cm³',
        answerDisplay: `${vol} cm³`,
        answerNumeric: vol,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'V = l × w × h',
        steps: {
          formula: 'V = l × w × h',
          substitution: `V = ${l} × ${w} × ${h}`,
          result: `V = ${vol} cm³`,
        },
        diagram: { kind: 'cuboid', l, w, h },
      };
    }

    case 'cuboidSurface': {
      const l = deterministic ? 6 : randomRange(4, 10);
      const w = deterministic ? 4 : randomRange(3, 7);
      const h = deterministic ? 3 : randomRange(2, 7);
      const sa = 2 * (l * w + l * h + w * h);
      const { choices, correctIndex } = buildNumericChoices(
        sa,
        [l * w * h, l * w + l * h + w * h, sa + 2 * l, Math.max(12, sa - 2 * w)],
        'cm²',
        false,
        deterministic
      );
      return {
        id,
        signature: `cuboidSurface:${l}:${w}:${h}`,
        topic: 'solids3d',
        type,
        params: { l, w, h },
        unit: 'cm²',
        answerDisplay: `${sa} cm²`,
        answerNumeric: sa,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'SA = 2(lw + lh + wh)',
        steps: {
          formula: 'SA = 2 × (l×w + l×h + w×h)',
          substitution: `SA = 2 × (${l * w} + ${l * h} + ${w * h}) = 2 × ${l * w + l * h + w * h}`,
          result: `SA = ${sa} cm²`,
        },
        diagram: { kind: 'cuboid', l, w, h },
      };
    }

    case 'cylinderVolume': {
      const r = deterministic ? 4 : randomRange(2, 7);
      const h = deterministic ? 6 : randomRange(4, 12);
      const coeff = r * r * h;
      const { choices, correctIndex } = buildNumericChoices(
        coeff,
        [2 * r * h, r * h, coeff + r * r, Math.max(4, Math.round(coeff / 3))],
        'cm³',
        true,
        deterministic
      );
      return {
        id,
        signature: `cylinderVolume:${r}:${h}`,
        topic: 'solids3d',
        type,
        params: { r, h },
        unit: 'cm³',
        answerDisplay: `${coeff}π cm³`,
        answerNumeric: Number((coeff * Math.PI).toFixed(2)),
        piCoefficient: coeff,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'V = πr²h',
        steps: {
          formula: 'V = π × r² × h',
          substitution: `V = π × ${r}² × ${h} = π × ${r * r} × ${h}`,
          result: `V = ${coeff}π cm³ (≈ ${(coeff * Math.PI).toFixed(2)} cm³)`,
        },
        diagram: { kind: 'cylinder', r, h },
      };
    }

    case 'coneVolume': {
      const r = deterministic ? 3 : randomRange(2, 6);
      const actualH = deterministic
        ? 9
        : r % 3 === 0
          ? randomRange(4, 10)
          : randomRange(2, 5) * 3;
      const coeff = (r * r * actualH) / 3;
      const { choices, correctIndex } = buildNumericChoices(
        coeff,
        [r * r * actualH, Math.max(2, coeff * 2), coeff + r * r, Math.max(2, Math.round(coeff / 2))],
        'cm³',
        true,
        deterministic
      );
      return {
        id,
        signature: `coneVolume:${r}:${actualH}`,
        topic: 'solids3d',
        type,
        params: { r, h: actualH },
        unit: 'cm³',
        answerDisplay: `${coeff}π cm³`,
        answerNumeric: Number((coeff * Math.PI).toFixed(2)),
        piCoefficient: coeff,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'V = ⅓πr²h',
        steps: {
          formula: 'V = ⅓ × π × r² × h',
          substitution: `V = ⅓ × π × ${r}² × ${actualH} = (${r * r * actualH} ÷ 3)π`,
          result: `V = ${coeff}π cm³ (≈ ${(coeff * Math.PI).toFixed(2)} cm³)`,
        },
        diagram: { kind: 'cone', r, h: actualH },
      };
    }

    case 'sphereVolume': {
      const r = deterministic ? 3 : pickOne([3, 6, 9]);
      const coeff = (4 * r * r * r) / 3;
      const { choices, correctIndex } = buildNumericChoices(
        coeff,
        [4 * r * r, r * r * r, coeff + 4 * r, Math.max(4, Math.round(coeff / 2))],
        'cm³',
        true,
        deterministic
      );
      return {
        id,
        signature: `sphereVolume:${r}`,
        topic: 'solids3d',
        type,
        params: { r },
        unit: 'cm³',
        answerDisplay: `${coeff}π cm³`,
        answerNumeric: Number((coeff * Math.PI).toFixed(2)),
        piCoefficient: coeff,
        choices,
        correctChoiceIndex: correctIndex,
        formulaDisplay: 'V = ⁴⁄₃πr³',
        steps: {
          formula: 'V = (4/3) × π × r³',
          substitution: `V = (4/3) × π × ${r}³ = (4 × ${r * r * r} ÷ 3)π`,
          result: `V = ${coeff}π cm³ (≈ ${(coeff * Math.PI).toFixed(2)} cm³)`,
        },
        diagram: { kind: 'sphere', r },
      };
    }
  }
}

const TYPES_BY_TOPIC: Record<GeometryTopic, readonly GeometryQuestionType[]> = {
  shapes2d: ['rectArea', 'rectPerimeter', 'triangleArea', 'trapezoidArea', 'circleArea', 'sectorArea'],
  angles: ['triangleAngle', 'supplementaryAngle', 'complementaryAngle', 'polygonInteriorSum'],
  pythagorean: ['pythagHypotenuse', 'pythagLeg'],
  solids3d: ['cuboidVolume', 'cuboidSurface', 'cylinderVolume', 'coneVolume', 'sphereVolume'],
};

/**
 * 首屏确定性默认 5 题集合，确保 SSR 与客户端 Hydration 100% 一致
 */
export function getDefaultQuizSet(): GeometryQuestion[] {
  const defaultTypes: GeometryQuestionType[] = [
    'pythagHypotenuse',
    'triangleArea',
    'triangleAngle',
    'cylinderVolume',
    'trapezoidArea',
  ];
  return defaultTypes.map((type, idx) => createQuestionByType(type, `default-${idx + 1}`, true));
}

/**
 * 程序化随机生成不重复几何测验题集（使用 Web Crypto 安全随机数）
 */
export function generateQuizSet(topics: readonly GeometryTopic[], count: number): GeometryQuestion[] {
  const activeTopics = topics.length > 0 ? topics : ALL_TOPICS;
  const clampedCount = Math.max(1, Math.min(20, count));
  const pool: GeometryQuestionType[] = [];

  for (const topic of activeTopics) {
    pool.push(...TYPES_BY_TOPIC[topic]);
  }

  const results: GeometryQuestion[] = [];
  const usedSignatures = new Set<string>();
  let attempt = 0;

  while (results.length < clampedCount && attempt < clampedCount * 15) {
    attempt++;
    // 优先轮询所选主题，避免多选时某主题完全缺席
    const preferredTopic = activeTopics[(results.length + randomInt(activeTopics.length)) % activeTopics.length];
    const topicTypes = TYPES_BY_TOPIC[preferredTopic];
    const pickedType = attempt <= clampedCount * 5 ? pickOne(topicTypes) : pickOne(pool);
    const q = createQuestionByType(pickedType, `q-${results.length + 1}-${attempt}`, false);

    if (!usedSignatures.has(q.signature)) {
      usedSignatures.add(q.signature);
      results.push({ ...q, id: `q-${results.length + 1}` });
    }
  }

  return results;
}

/**
 * 智能判题：支持纯数值、带单位输入，以及精确 π / pi 表达式或小数近似值（容差 ±0.15）
 */
export function evaluateTypedAnswer(input: string, question: GeometryQuestion): boolean {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/cm²|cm³|cm2|cm3|cm|°|deg|degrees/g, '')
    .replace(/\s+/g, '');

  if (!cleaned) return false;

  if (question.piCoefficient !== undefined) {
    const piMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\*?(?:π|pi)$/);
    if (piMatch) {
      const coeff = Number(piMatch[1]);
      return Number.isFinite(coeff) && Math.abs(coeff - question.piCoefficient) <= 0.01;
    }
    if (cleaned === 'π' || cleaned === 'pi') {
      return question.piCoefficient === 1;
    }
    const asNumber = Number(cleaned);
    if (Number.isFinite(asNumber)) {
      const exact = question.piCoefficient * Math.PI;
      return Math.abs(asNumber - exact) <= 0.2;
    }
    return false;
  }

  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric)) return false;
  return Math.abs(numeric - question.answerNumeric) <= 0.05;
}
