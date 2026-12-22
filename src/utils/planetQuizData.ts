import { randomInt, shuffle } from '@/utils/random';

export type CelestialBodyId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'
  | 'ceres'
  | 'eris'
  | 'moon'
  | 'europa'
  | 'titan';

export type CelestialCategory = 'terrestrial' | 'gasGiant' | 'iceGiant' | 'dwarf' | 'moon';

export type QuizMode = 'clue' | 'order' | 'timed';

export type QuizScope = 'planets' | 'solarSystem';

export type OrderMetric = 'size' | 'distance' | 'temperature' | 'dayLength';

export type OrderFilter = 'all' | OrderMetric;

export type CompareKind =
  | 'largest'
  | 'smallest'
  | 'hottest'
  | 'coldest'
  | 'closest'
  | 'farthest'
  | 'fastestSpin'
  | 'mostMoons';

export interface CelestialBody {
  id: CelestialBodyId;
  category: CelestialCategory;
  /** True for the 8 IAU major planets */
  isMajorPlanet: boolean;
  /** Mean equatorial diameter in kilometers (NASA Planetary Fact Sheet) */
  diameterKm: number;
  /** Mean heliocentric distance in Astronomical Units (AU) */
  distanceAu: number;
  /** Orbital period in Earth days (around Sun, or around host planet for moons) */
  orbitalDays: number;
  /** Sidereal rotation period in hours; negative indicates retrograde rotation */
  rotationHours: number;
  /** Mean surface or 1-bar cloud-top temperature in Celsius */
  meanTempC: number;
  /** IAU/NASA confirmed natural satellites count */
  moonsCount: number;
  /** Axial obliquity in degrees */
  axialTiltDeg: number;
  /** Visual accent color for planet emblem */
  color: string;
  /** Optional secondary stripe/ring accent */
  accent: string;
  /** Whether to render a ring accent in the planet badge */
  hasRing?: boolean;
}

/**
 * Structured Solar System reference dataset aligned with NASA Planetary Fact Sheet
 * and IAU 2006 planetary classification standards.
 */
export const CELESTIAL_BODIES: readonly CelestialBody[] = [
  {
    id: 'mercury',
    category: 'terrestrial',
    isMajorPlanet: true,
    diameterKm: 4879,
    distanceAu: 0.39,
    orbitalDays: 88,
    rotationHours: 1407.6,
    meanTempC: 167,
    moonsCount: 0,
    axialTiltDeg: 0.03,
    color: '#9ca3af',
    accent: '#6b7280',
  },
  {
    id: 'venus',
    category: 'terrestrial',
    isMajorPlanet: true,
    diameterKm: 12104,
    distanceAu: 0.72,
    orbitalDays: 224.7,
    rotationHours: -5832.5,
    meanTempC: 464,
    moonsCount: 0,
    axialTiltDeg: 177.4,
    color: '#d97706',
    accent: '#f59e0b',
  },
  {
    id: 'earth',
    category: 'terrestrial',
    isMajorPlanet: true,
    diameterKm: 12742,
    distanceAu: 1.0,
    orbitalDays: 365.25,
    rotationHours: 23.93,
    meanTempC: 15,
    moonsCount: 1,
    axialTiltDeg: 23.44,
    color: '#2563eb',
    accent: '#10b981',
  },
  {
    id: 'mars',
    category: 'terrestrial',
    isMajorPlanet: true,
    diameterKm: 6779,
    distanceAu: 1.52,
    orbitalDays: 687,
    rotationHours: 24.62,
    meanTempC: -65,
    moonsCount: 2,
    axialTiltDeg: 25.19,
    color: '#dc2626',
    accent: '#f97316',
  },
  {
    id: 'jupiter',
    category: 'gasGiant',
    isMajorPlanet: true,
    diameterKm: 139820,
    distanceAu: 5.2,
    orbitalDays: 4331,
    rotationHours: 9.93,
    meanTempC: -110,
    moonsCount: 95,
    axialTiltDeg: 3.13,
    color: '#b45309',
    accent: '#fde68a',
  },
  {
    id: 'saturn',
    category: 'gasGiant',
    isMajorPlanet: true,
    diameterKm: 116460,
    distanceAu: 9.58,
    orbitalDays: 10747,
    rotationHours: 10.7,
    meanTempC: -140,
    moonsCount: 146,
    axialTiltDeg: 26.73,
    color: '#ca8a04',
    accent: '#fef08a',
    hasRing: true,
  },
  {
    id: 'uranus',
    category: 'iceGiant',
    isMajorPlanet: true,
    diameterKm: 50724,
    distanceAu: 19.2,
    orbitalDays: 30589,
    rotationHours: -17.24,
    meanTempC: -195,
    moonsCount: 28,
    axialTiltDeg: 97.77,
    color: '#0891b2',
    accent: '#67e8f9',
    hasRing: true,
  },
  {
    id: 'neptune',
    category: 'iceGiant',
    isMajorPlanet: true,
    diameterKm: 49244,
    distanceAu: 30.05,
    orbitalDays: 59800,
    rotationHours: 16.11,
    meanTempC: -200,
    moonsCount: 16,
    axialTiltDeg: 28.32,
    color: '#1d4ed8',
    accent: '#60a5fa',
  },
  {
    id: 'pluto',
    category: 'dwarf',
    isMajorPlanet: false,
    diameterKm: 2376,
    distanceAu: 39.48,
    orbitalDays: 90560,
    rotationHours: -153.3,
    meanTempC: -225,
    moonsCount: 5,
    axialTiltDeg: 122.5,
    color: '#78716c',
    accent: '#d6d3d1',
  },
  {
    id: 'ceres',
    category: 'dwarf',
    isMajorPlanet: false,
    diameterKm: 939,
    distanceAu: 2.77,
    orbitalDays: 1682,
    rotationHours: 9.07,
    meanTempC: -105,
    moonsCount: 0,
    axialTiltDeg: 4.0,
    color: '#737373',
    accent: '#a3a3a3',
  },
  {
    id: 'eris',
    category: 'dwarf',
    isMajorPlanet: false,
    diameterKm: 2326,
    distanceAu: 67.78,
    orbitalDays: 204199,
    rotationHours: 25.9,
    meanTempC: -231,
    moonsCount: 1,
    axialTiltDeg: 78.0,
    color: '#64748b',
    accent: '#cbd5e1',
  },
  {
    id: 'moon',
    category: 'moon',
    isMajorPlanet: false,
    diameterKm: 3474,
    distanceAu: 1.0,
    orbitalDays: 27.3,
    rotationHours: 655.7,
    meanTempC: -20,
    moonsCount: 0,
    axialTiltDeg: 6.68,
    color: '#94a3b8',
    accent: '#e2e8f0',
  },
  {
    id: 'europa',
    category: 'moon',
    isMajorPlanet: false,
    diameterKm: 3122,
    distanceAu: 5.2,
    orbitalDays: 3.55,
    rotationHours: 85.2,
    meanTempC: -160,
    moonsCount: 0,
    axialTiltDeg: 0.1,
    color: '#0284c7',
    accent: '#bae6fd',
  },
  {
    id: 'titan',
    category: 'moon',
    isMajorPlanet: false,
    diameterKm: 5150,
    distanceAu: 9.58,
    orbitalDays: 15.95,
    rotationHours: 382.7,
    meanTempC: -179,
    moonsCount: 0,
    axialTiltDeg: 0.3,
    color: '#ea580c',
    accent: '#fdba74',
  },
] as const;

export const BODY_BY_ID: Record<CelestialBodyId, CelestialBody> = CELESTIAL_BODIES.reduce(
  (acc, body) => {
    acc[body.id] = body;
    return acc;
  },
  {} as Record<CelestialBodyId, CelestialBody>
);

export const MAJOR_PLANETS: readonly CelestialBody[] = CELESTIAL_BODIES.filter(
  (body) => body.isMajorPlanet
);

export interface ClueQuestion {
  kind: 'clue';
  id: string;
  targetId: CelestialBodyId;
  clueVariant: 'clueA' | 'clueB';
  options: CelestialBodyId[];
}

export interface CompareQuestion {
  kind: 'compare';
  id: string;
  compareKind: CompareKind;
  targetId: CelestialBodyId;
  options: CelestialBodyId[];
}

export type MultipleChoiceQuestion = ClueQuestion | CompareQuestion;

export interface OrderChallenge {
  id: string;
  metric: OrderMetric;
  /** Shuffled initial order shown to the user */
  initialOrder: CelestialBodyId[];
  /** Ascending target order (smallest->largest, closest->farthest, coldest->hottest, shortest->longest day) */
  correctOrder: CelestialBodyId[];
}

export const ORDER_METRICS: readonly OrderMetric[] = [
  'size',
  'distance',
  'temperature',
  'dayLength',
];

const COMPARE_KINDS: readonly CompareKind[] = [
  'largest',
  'smallest',
  'hottest',
  'coldest',
  'closest',
  'farthest',
  'fastestSpin',
  'mostMoons',
];

export function getPool(scope: QuizScope): readonly CelestialBody[] {
  return scope === 'planets' ? MAJOR_PLANETS : CELESTIAL_BODIES;
}

export function getMetricValue(body: CelestialBody, metric: OrderMetric): number {
  switch (metric) {
    case 'size':
      return body.diameterKm;
    case 'distance':
      return body.distanceAu;
    case 'temperature':
      return body.meanTempC;
    case 'dayLength':
      return Math.abs(body.rotationHours);
  }
}

export function formatMetricValue(body: CelestialBody, metric: OrderMetric): string {
  switch (metric) {
    case 'size':
      return `${body.diameterKm.toLocaleString('en-US')} km`;
    case 'distance':
      return `${body.distanceAu.toFixed(2)} AU`;
    case 'temperature':
      return `${body.meanTempC > 0 ? '+' : ''}${body.meanTempC} °C`;
    case 'dayLength': {
      const hours = Math.abs(body.rotationHours);
      const formatted = hours >= 100 ? Math.round(hours).toLocaleString('en-US') : hours.toFixed(1);
      return `${formatted} h${body.rotationHours < 0 ? ' (R)' : ''}`;
    }
  }
}

export function formatRotation(body: CelestialBody): string {
  const absHours = Math.abs(body.rotationHours);
  const base =
    absHours >= 100 ? `${Math.round(absHours).toLocaleString('en-US')} h` : `${absHours.toFixed(1)} h`;
  return body.rotationHours < 0 ? `${base} (R)` : base;
}

export function formatEarthRatio(body: CelestialBody): string {
  const ratio = body.diameterKm / 12742;
  if (ratio >= 10) return `${ratio.toFixed(1)}×`;
  return `${ratio.toFixed(2)}×`;
}

/** Generate a multiple-choice Clue Question for a specific target or random body */
export function generateClueQuestion(
  scope: QuizScope,
  forcedTargetId?: CelestialBodyId,
  excludeIds: readonly CelestialBodyId[] = []
): ClueQuestion {
  const pool = getPool(scope);
  let target: CelestialBody;

  if (forcedTargetId) {
    target = BODY_BY_ID[forcedTargetId];
  } else {
    const candidates = pool.filter((b) => !excludeIds.includes(b.id));
    const effective = candidates.length > 0 ? candidates : pool;
    target = effective[randomInt(effective.length)];
  }

  const distractorsPool = (target.isMajorPlanet ? pool : CELESTIAL_BODIES).filter(
    (b) => b.id !== target.id
  );
  const distractors = shuffle(distractorsPool)
    .slice(0, 3)
    .map((b) => b.id);
  const options = shuffle<CelestialBodyId>([target.id, ...distractors]);
  const clueVariant: 'clueA' | 'clueB' = randomInt(2) === 0 ? 'clueA' : 'clueB';

  return {
    kind: 'clue',
    id: `clue-${target.id}-${clueVariant}-${randomInt(100000)}`,
    targetId: target.id,
    clueVariant,
    options,
  };
}

function getCompareScore(body: CelestialBody, kind: CompareKind): number {
  switch (kind) {
    case 'largest':
      return body.diameterKm;
    case 'smallest':
      return -body.diameterKm;
    case 'hottest':
      return body.meanTempC;
    case 'coldest':
      return -body.meanTempC;
    case 'closest':
      return -body.distanceAu;
    case 'farthest':
      return body.distanceAu;
    case 'fastestSpin':
      return -Math.abs(body.rotationHours);
    case 'mostMoons':
      return body.moonsCount;
  }
}

/** Generate a dynamic NASA-data comparison question with a strictly unique winning answer */
export function generateCompareQuestion(scope: QuizScope): CompareQuestion {
  const pool = getPool(scope);

  for (let attempt = 0; attempt < 24; attempt++) {
    const compareKind = COMPARE_KINDS[randomInt(COMPARE_KINDS.length)];
    const candidatePool =
      compareKind === 'closest' || compareKind === 'farthest'
        ? pool.filter((b) => b.category !== 'moon')
        : pool;

    const picked = shuffle(candidatePool).slice(0, 4);
    const scored = [...picked].sort(
      (a, b) => getCompareScore(b, compareKind) - getCompareScore(a, compareKind)
    );

    if (
      scored.length === 4 &&
      getCompareScore(scored[0], compareKind) > getCompareScore(scored[1], compareKind)
    ) {
      return {
        kind: 'compare',
        id: `cmp-${compareKind}-${scored[0].id}-${randomInt(100000)}`,
        compareKind,
        targetId: scored[0].id,
        options: shuffle(picked.map((b) => b.id)),
      };
    }
  }

  // Guaranteed fallback using major planets by largest diameter
  const fallbackPicked = shuffle(MAJOR_PLANETS).slice(0, 4);
  const winner = [...fallbackPicked].sort((a, b) => b.diameterKm - a.diameterKm)[0];
  return {
    kind: 'compare',
    id: `cmp-largest-${winner.id}-${randomInt(100000)}`,
    compareKind: 'largest',
    targetId: winner.id,
    options: shuffle(fallbackPicked.map((b) => b.id)),
  };
}

/** Generate either a Clue or Data-Comparison multiple-choice question */
export function generateMixedQuestion(
  scope: QuizScope,
  forcedTargetId?: CelestialBodyId,
  excludeIds: readonly CelestialBodyId[] = []
): MultipleChoiceQuestion {
  if (forcedTargetId) {
    return generateClueQuestion(scope, forcedTargetId, excludeIds);
  }
  return randomInt(10) < 6
    ? generateClueQuestion(scope, undefined, excludeIds)
    : generateCompareQuestion(scope);
}

/** Generate a 4-item ordering challenge with strictly distinct metric values */
export function generateOrderChallenge(
  scope: QuizScope,
  filter: OrderFilter,
  forcedTargetId?: CelestialBodyId
): OrderChallenge {
  const metric: OrderMetric =
    filter === 'all' ? ORDER_METRICS[randomInt(ORDER_METRICS.length)] : filter;

  const basePool = getPool(scope);
  // Exclude moons from distance ordering because moons share their host planet's heliocentric AU
  const eligible =
    metric === 'distance' ? basePool.filter((b) => b.category !== 'moon') : basePool;

  let chosen: CelestialBody[] = [];

  if (forcedTargetId && eligible.some((b) => b.id === forcedTargetId)) {
    const forced = BODY_BY_ID[forcedTargetId];
    const others = shuffle(eligible.filter((b) => b.id !== forcedTargetId));
    chosen = [forced];
    const seen = new Set<number>([getMetricValue(forced, metric)]);
    for (const item of others) {
      const val = getMetricValue(item, metric);
      if (!seen.has(val)) {
        seen.add(val);
        chosen.push(item);
      }
      if (chosen.length === 4) break;
    }
  }

  if (chosen.length < 4) {
    const shuffled = shuffle(eligible);
    const seen = new Set<number>();
    chosen = [];
    for (const item of shuffled) {
      const val = getMetricValue(item, metric);
      if (!seen.has(val)) {
        seen.add(val);
        chosen.push(item);
      }
      if (chosen.length === 4) break;
    }
  }

  const correctOrder = [...chosen]
    .sort((a, b) => getMetricValue(a, metric) - getMetricValue(b, metric))
    .map((b) => b.id);

  let initialOrder = shuffle(correctOrder);
  // Avoid accidentally starting already solved
  let guard = 0;
  while (
    guard < 8 &&
    initialOrder.every((id, index) => id === correctOrder[index])
  ) {
    initialOrder = shuffle(correctOrder);
    guard++;
  }

  return {
    id: `order-${metric}-${randomInt(100000)}`,
    metric,
    initialOrder,
    correctOrder,
  };
}
