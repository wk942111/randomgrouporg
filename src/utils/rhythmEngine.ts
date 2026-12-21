import { randomInt } from '@/utils/random';

export type RhythmMode = 'sight-reading' | 'euclidean';

export type TimeSignatureId = '4/4' | '3/4' | '6/8' | '5/4' | '7/8';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'syncopated';

/** 0 = rest/muted, 1 = normal hit, 2 = accented hit */
export type StepState = 0 | 1 | 2;

export type DrumTrackId = 'kick' | 'snare' | 'hihat' | 'woodblock';

export interface TimeSignatureSpec {
  id: TimeSignatureId;
  numerator: number;
  denominator: 4 | 8;
  /** Default sequencer steps per bar (16th-note resolution) */
  defaultSteps: number;
  /** Subdivisions per beat unit for sequencer tempo calculation */
  subdivisionsPerBeat: number;
  /** Beat groupings for compound / additive meters */
  groupings: number[];
}

export const TIME_SIGNATURES: Record<TimeSignatureId, TimeSignatureSpec> = {
  '4/4': {
    id: '4/4',
    numerator: 4,
    denominator: 4,
    defaultSteps: 16,
    subdivisionsPerBeat: 4,
    groupings: [1, 1, 1, 1],
  },
  '3/4': {
    id: '3/4',
    numerator: 3,
    denominator: 4,
    defaultSteps: 12,
    subdivisionsPerBeat: 4,
    groupings: [1, 1, 1],
  },
  '6/8': {
    id: '6/8',
    numerator: 6,
    denominator: 8,
    defaultSteps: 12,
    subdivisionsPerBeat: 2,
    groupings: [3, 3],
  },
  '5/4': {
    id: '5/4',
    numerator: 5,
    denominator: 4,
    defaultSteps: 20,
    subdivisionsPerBeat: 4,
    groupings: [1, 1, 1, 1, 1],
  },
  '7/8': {
    id: '7/8',
    numerator: 7,
    denominator: 8,
    defaultSteps: 14,
    subdivisionsPerBeat: 2,
    groupings: [2, 2, 3],
  },
};

export const TIME_SIGNATURE_LIST: TimeSignatureId[] = ['4/4', '3/4', '6/8', '5/4', '7/8'];

export interface EuclideanTrack {
  id: DrumTrackId;
  steps: number;
  pulses: number;
  rotation: number;
  locked: boolean;
  muted: boolean;
  pattern: StepState[];
}

export interface EuclideanPreset {
  id: string;
  notation: string;
  timeSignature: TimeSignatureId;
  bpm: number;
  tracks: Array<{
    id: DrumTrackId;
    steps: number;
    pulses: number;
    rotation: number;
    muted?: boolean;
  }>;
}

export const EUCLIDEAN_PRESETS: EuclideanPreset[] = [
  {
    id: 'tresillo',
    notation: 'E(3,8)',
    timeSignature: '4/4',
    bpm: 112,
    tracks: [
      { id: 'kick', steps: 8, pulses: 3, rotation: 0 },
      { id: 'snare', steps: 16, pulses: 2, rotation: 4 },
      { id: 'hihat', steps: 16, pulses: 8, rotation: 0 },
      { id: 'woodblock', steps: 8, pulses: 5, rotation: 0, muted: true },
    ],
  },
  {
    id: 'bossa',
    notation: 'E(5,16)',
    timeSignature: '4/4',
    bpm: 120,
    tracks: [
      { id: 'kick', steps: 16, pulses: 4, rotation: 0 },
      { id: 'snare', steps: 16, pulses: 5, rotation: 0 },
      { id: 'hihat', steps: 16, pulses: 8, rotation: 0 },
      { id: 'woodblock', steps: 16, pulses: 5, rotation: 6 },
    ],
  },
  {
    id: 'samba',
    notation: 'E(7,16)',
    timeSignature: '4/4',
    bpm: 108,
    tracks: [
      { id: 'kick', steps: 16, pulses: 5, rotation: 0 },
      { id: 'snare', steps: 16, pulses: 7, rotation: 0 },
      { id: 'hihat', steps: 16, pulses: 12, rotation: 0 },
      { id: 'woodblock', steps: 16, pulses: 4, rotation: 2 },
    ],
  },
  {
    id: 'afro12',
    notation: 'E(7,12)',
    timeSignature: '6/8',
    bpm: 132,
    tracks: [
      { id: 'kick', steps: 12, pulses: 4, rotation: 0 },
      { id: 'snare', steps: 12, pulses: 5, rotation: 2 },
      { id: 'hihat', steps: 12, pulses: 7, rotation: 0 },
      { id: 'woodblock', steps: 12, pulses: 5, rotation: 0 },
    ],
  },
  {
    id: 'odd7',
    notation: 'E(5,14)',
    timeSignature: '7/8',
    bpm: 144,
    tracks: [
      { id: 'kick', steps: 14, pulses: 3, rotation: 0 },
      { id: 'snare', steps: 14, pulses: 5, rotation: 2 },
      { id: 'hihat', steps: 14, pulses: 7, rotation: 0 },
      { id: 'woodblock', steps: 14, pulses: 4, rotation: 0, muted: true },
    ],
  },
];

/**
 * Bjorklund Euclidean rhythm distribution algorithm.
 * Distributes `pulses` (k) onsets as evenly as possible across `steps` (n) slots,
 * then applies cyclic `rotation` (right shift).
 */
export function generateEuclideanPattern(
  steps: number,
  pulses: number,
  rotation = 0,
): StepState[] {
  const n = Math.max(1, Math.min(32, Math.floor(steps)));
  const k = Math.max(0, Math.min(n, Math.floor(pulses)));

  if (k === 0) {
    return Array.from({ length: n }, () => 0);
  }
  if (k === n) {
    return Array.from({ length: n }, (_, idx) => (idx === 0 ? 2 : 1));
  }

  let groups: number[][] = Array.from({ length: k }, () => [1]);
  let remainder: number[][] = Array.from({ length: n - k }, () => [0]);

  while (remainder.length > 1) {
    const pairCount = Math.min(groups.length, remainder.length);
    const nextGroups: number[][] = [];
    for (let i = 0; i < pairCount; i++) {
      nextGroups.push([...groups[i], ...remainder[i]]);
    }
    const leftover =
      groups.length > pairCount ? groups.slice(pairCount) : remainder.slice(pairCount);
    groups = nextGroups;
    remainder = leftover;
  }

  const flat = [...groups, ...remainder].flat();
  const shift = ((Math.floor(rotation) % n) + n) % n;
  const rotated: StepState[] = new Array(n);

  for (let i = 0; i < n; i++) {
    const val = flat[(i - shift + n) % n];
    rotated[i] = val === 1 ? 1 : 0;
  }

  // Accent the downbeat if active, otherwise the first active hit
  if (rotated[0] === 1) {
    rotated[0] = 2;
  } else {
    const firstActive = rotated.indexOf(1);
    if (firstActive !== -1) {
      rotated[firstActive] = 2;
    }
  }

  return rotated;
}

export function buildEuclideanTracksForSignature(ts: TimeSignatureId): EuclideanTrack[] {
  const n = TIME_SIGNATURES[ts].defaultSteps;
  const kickK = ts === '3/4' || ts === '6/8' ? 3 : ts === '7/8' ? 3 : ts === '5/4' ? 5 : 4;
  const snareK = ts === '3/4' || ts === '6/8' ? 2 : ts === '7/8' ? 4 : ts === '5/4' ? 4 : 5;
  const hihatK = Math.max(3, Math.round(n * 0.5));
  const woodK = Math.max(2, Math.min(n - 1, Math.round(n * 0.31)));

  return [
    {
      id: 'kick',
      steps: n,
      pulses: kickK,
      rotation: 0,
      locked: false,
      muted: false,
      pattern: generateEuclideanPattern(n, kickK, 0),
    },
    {
      id: 'snare',
      steps: n,
      pulses: snareK,
      rotation: Math.min(4, Math.floor(n / 4)),
      locked: false,
      muted: false,
      pattern: generateEuclideanPattern(n, snareK, Math.min(4, Math.floor(n / 4))),
    },
    {
      id: 'hihat',
      steps: n,
      pulses: hihatK,
      rotation: 0,
      locked: false,
      muted: false,
      pattern: generateEuclideanPattern(n, hihatK, 0),
    },
    {
      id: 'woodblock',
      steps: n,
      pulses: woodK,
      rotation: 0,
      locked: false,
      muted: true,
      pattern: generateEuclideanPattern(n, woodK, 0),
    },
  ];
}

export function applyEuclideanPreset(preset: EuclideanPreset): EuclideanTrack[] {
  return preset.tracks.map((t) => ({
    id: t.id,
    steps: t.steps,
    pulses: t.pulses,
    rotation: t.rotation,
    locked: false,
    muted: Boolean(t.muted),
    pattern: generateEuclideanPattern(t.steps, t.pulses, t.rotation),
  }));
}

export function randomizeUnlockedTracks(
  tracks: EuclideanTrack[],
  ts: TimeSignatureId,
): EuclideanTrack[] {
  const baseSteps = TIME_SIGNATURES[ts].defaultSteps;
  return tracks.map((track) => {
    if (track.locked) return track;

    const steps = track.steps || baseSteps;
    let minK = 2;
    let maxK = Math.max(2, Math.floor(steps * 0.65));

    if (track.id === 'kick') {
      minK = Math.max(2, Math.floor(steps * 0.18));
      maxK = Math.max(minK + 1, Math.floor(steps * 0.42));
    } else if (track.id === 'snare') {
      minK = Math.max(2, Math.floor(steps * 0.15));
      maxK = Math.max(minK + 1, Math.floor(steps * 0.45));
    } else if (track.id === 'hihat') {
      minK = Math.max(3, Math.floor(steps * 0.35));
      maxK = Math.max(minK + 1, Math.floor(steps * 0.8));
    } else {
      minK = Math.max(2, Math.floor(steps * 0.2));
      maxK = Math.max(minK + 1, Math.floor(steps * 0.5));
    }

    const clampedMax = Math.min(steps - 1, maxK);
    const clampedMin = Math.min(clampedMax, minK);
    const pulses = clampedMin + randomInt(Math.max(1, clampedMax - clampedMin + 1));
    const rotation = track.id === 'kick' && randomInt(3) !== 0 ? 0 : randomInt(steps);

    return {
      ...track,
      pulses,
      rotation,
      pattern: generateEuclideanPattern(steps, pulses, rotation),
    };
  });
}

// ============================================================================
// Sight-Reading Rhythm Card Engine
// ============================================================================

export type RhythmCellKind =
  | 'q' // Quarter note (1 beat in /4, 2 beats in /8)
  | 'qr' // Quarter rest
  | 'h' // Half note (2 beats in /4)
  | 'ee' // Two eighth notes (1 beat in /4, 2 beats in /8)
  | 'er' // Eighth note + eighth rest (1 beat in /4)
  | 're' // Eighth rest + eighth note (1 beat in /4)
  | 'ssss' // Four sixteenth notes (1 beat in /4)
  | 'ess' // Eighth + two sixteenths (1 beat in /4)
  | 'sse' // Two sixteenths + eighth (1 beat in /4)
  | 'd8s' // Dotted eighth + sixteenth (1 beat in /4)
  | 'ses' // Syncopated 16th-8th-16th (1 beat in /4)
  | 't3' // Eighth-note triplet (1 beat in /4)
  | 'd4e' // Dotted quarter + eighth (2 beats in /4)
  | 'eqe' // Syncopated eighth-quarter-eighth (2 beats in /4)
  | 'eee' // Three beamed eighths (3 beats in /8)
  | 'd4' // Dotted quarter (3 beats in /8)
  | 'd4r' // Dotted quarter rest (3 beats in /8)
  | 'qe' // Quarter + eighth (3 beats in /8)
  | 'eq' // Eighth + quarter (3 beats in /8)
  | 'esse'; // Eighth + two 16ths + eighth (3 beats in /8)

export interface RhythmEvent {
  /** Offset in beat units from the start of the cell */
  offset: number;
  /** Duration in beat units */
  duration: number;
  isRest: boolean;
  accent?: boolean;
  syllable: string;
}

export interface RhythmCell {
  id: string;
  kind: RhythmCellKind;
  /** Start beat within the measure (0-indexed) */
  startBeat: number;
  /** Span in beat units (quarter notes for /4, eighth notes for /8) */
  durationBeats: number;
  events: RhythmEvent[];
}

export interface RhythmMeasure {
  index: number;
  cells: RhythmCell[];
}

export interface SightReadingCard {
  timeSignature: TimeSignatureId;
  difficulty: DifficultyLevel;
  bars: number;
  measures: RhythmMeasure[];
}

interface WeightedOption<T> {
  item: T;
  weight: number;
}

function pickWeighted<T>(options: WeightedOption<T>[]): T {
  const total = options.reduce((acc, opt) => acc + opt.weight, 0);
  if (total <= 0) return options[0].item;
  let target = randomInt(total);
  for (const opt of options) {
    if (target < opt.weight) return opt.item;
    target -= opt.weight;
  }
  return options[options.length - 1].item;
}

function buildQuarterMeterCell(
  kind: RhythmCellKind,
  measureIdx: number,
  cellIdx: number,
  startBeat: number,
): RhythmCell {
  const b = startBeat + 1;
  const b2 = startBeat + 2;
  const id = `m${measureIdx}-c${cellIdx}-${kind}`;

  switch (kind) {
    case 'q':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [{ offset: 0, duration: 1, isRest: false, accent: startBeat === 0, syllable: `${b}` }],
      };
    case 'qr':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [{ offset: 0, duration: 1, isRest: true, syllable: `(${b})` }],
      };
    case 'h':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 2,
        events: [{ offset: 0, duration: 2, isRest: false, accent: startBeat === 0, syllable: `${b}–${b2}` }],
      };
    case 'ee':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.5, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 0.5, duration: 0.5, isRest: false, syllable: '&' },
        ],
      };
    case 'er':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.5, isRest: false, syllable: `${b}` },
          { offset: 0.5, duration: 0.5, isRest: true, syllable: '(&)' },
        ],
      };
    case 're':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.5, isRest: true, syllable: `(${b})` },
          { offset: 0.5, duration: 0.5, isRest: false, accent: true, syllable: '&' },
        ],
      };
    case 'ssss':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.25, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 0.25, duration: 0.25, isRest: false, syllable: 'e' },
          { offset: 0.5, duration: 0.25, isRest: false, syllable: '&' },
          { offset: 0.75, duration: 0.25, isRest: false, syllable: 'a' },
        ],
      };
    case 'ess':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.5, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 0.5, duration: 0.25, isRest: false, syllable: '&' },
          { offset: 0.75, duration: 0.25, isRest: false, syllable: 'a' },
        ],
      };
    case 'sse':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.25, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 0.25, duration: 0.25, isRest: false, syllable: 'e' },
          { offset: 0.5, duration: 0.5, isRest: false, syllable: '&' },
        ],
      };
    case 'd8s':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.75, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 0.75, duration: 0.25, isRest: false, syllable: 'a' },
        ],
      };
    case 'ses':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 0.25, isRest: false, syllable: `${b}` },
          { offset: 0.25, duration: 0.5, isRest: false, accent: true, syllable: 'e' },
          { offset: 0.75, duration: 0.25, isRest: false, syllable: 'a' },
        ],
      };
    case 't3':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 1,
        events: [
          { offset: 0, duration: 1 / 3, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 1 / 3, duration: 1 / 3, isRest: false, syllable: 'tri' },
          { offset: 2 / 3, duration: 1 / 3, isRest: false, syllable: 'plet' },
        ],
      };
    case 'd4e':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 2,
        events: [
          { offset: 0, duration: 1.5, isRest: false, accent: startBeat === 0, syllable: `${b}` },
          { offset: 1.5, duration: 0.5, isRest: false, syllable: '&' },
        ],
      };
    case 'eqe':
    default:
      return {
        id,
        kind: 'eqe',
        startBeat,
        durationBeats: 2,
        events: [
          { offset: 0, duration: 0.5, isRest: false, syllable: `${b}` },
          { offset: 0.5, duration: 1, isRest: false, accent: true, syllable: '&' },
          { offset: 1.5, duration: 0.5, isRest: false, syllable: '&' },
        ],
      };
  }
}

function buildEighthMeterCell(
  kind: RhythmCellKind,
  measureIdx: number,
  cellIdx: number,
  startBeat: number,
  span: 2 | 3,
): RhythmCell {
  const b1 = startBeat + 1;
  const b2 = startBeat + 2;
  const b3 = startBeat + 3;
  const id = `m${measureIdx}-c${cellIdx}-${kind}`;

  if (span === 3) {
    switch (kind) {
      case 'd4':
        return {
          id,
          kind,
          startBeat,
          durationBeats: 3,
          events: [{ offset: 0, duration: 3, isRest: false, accent: startBeat === 0, syllable: `${b1}–${b3}` }],
        };
      case 'd4r':
        return {
          id,
          kind,
          startBeat,
          durationBeats: 3,
          events: [{ offset: 0, duration: 3, isRest: true, syllable: `(${b1})` }],
        };
      case 'qe':
        return {
          id,
          kind,
          startBeat,
          durationBeats: 3,
          events: [
            { offset: 0, duration: 2, isRest: false, accent: startBeat === 0, syllable: `${b1}` },
            { offset: 2, duration: 1, isRest: false, syllable: `${b3}` },
          ],
        };
      case 'eq':
        return {
          id,
          kind,
          startBeat,
          durationBeats: 3,
          events: [
            { offset: 0, duration: 1, isRest: false, syllable: `${b1}` },
            { offset: 1, duration: 2, isRest: false, accent: true, syllable: `${b2}` },
          ],
        };
      case 'esse':
        return {
          id,
          kind,
          startBeat,
          durationBeats: 3,
          events: [
            { offset: 0, duration: 1, isRest: false, accent: startBeat === 0, syllable: `${b1}` },
            { offset: 1, duration: 0.5, isRest: false, syllable: `${b2}` },
            { offset: 1.5, duration: 0.5, isRest: false, syllable: '&' },
            { offset: 2, duration: 1, isRest: false, syllable: `${b3}` },
          ],
        };
      case 'eee':
      default:
        return {
          id,
          kind: 'eee',
          startBeat,
          durationBeats: 3,
          events: [
            { offset: 0, duration: 1, isRest: false, accent: startBeat === 0, syllable: `${b1}` },
            { offset: 1, duration: 1, isRest: false, syllable: `${b2}` },
            { offset: 2, duration: 1, isRest: false, syllable: `${b3}` },
          ],
        };
    }
  }

  // span === 2 eighth-notes (used in 7/8 groupings)
  switch (kind) {
    case 'q':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 2,
        events: [{ offset: 0, duration: 2, isRest: false, accent: startBeat === 0, syllable: `${b1}` }],
      };
    case 'qr':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 2,
        events: [{ offset: 0, duration: 2, isRest: true, syllable: `(${b1})` }],
      };
    case 'ess':
      return {
        id,
        kind,
        startBeat,
        durationBeats: 2,
        events: [
          { offset: 0, duration: 1, isRest: false, accent: startBeat === 0, syllable: `${b1}` },
          { offset: 1, duration: 0.5, isRest: false, syllable: `${b2}` },
          { offset: 1.5, duration: 0.5, isRest: false, syllable: '&' },
        ],
      };
    case 'ee':
    default:
      return {
        id,
        kind: 'ee',
        startBeat,
        durationBeats: 2,
        events: [
          { offset: 0, duration: 1, isRest: false, accent: startBeat === 0, syllable: `${b1}` },
          { offset: 1, duration: 1, isRest: false, syllable: `${b2}` },
        ],
      };
  }
}

export function generateSightReadingCard(
  timeSignature: TimeSignatureId,
  difficulty: DifficultyLevel,
  bars: number,
): SightReadingCard {
  const spec = TIME_SIGNATURES[timeSignature];
  const barCount = Math.max(1, Math.min(4, Math.floor(bars)));
  const measures: RhythmMeasure[] = [];

  for (let m = 0; m < barCount; m++) {
    const cells: RhythmCell[] = [];

    if (spec.denominator === 4) {
      let beat = 0;
      let cellIdx = 0;
      let restCount = 0;

      while (beat < spec.numerator) {
        const remaining = spec.numerator - beat;
        const canSpanTwo = remaining >= 2 && (beat === 0 || beat === 2 || (spec.numerator === 5 && beat === 3));

        let pool: WeightedOption<{ kind: RhythmCellKind; span: number }>[];

        if (difficulty === 'beginner') {
          pool = [
            { item: { kind: 'q', span: 1 }, weight: 34 },
            { item: { kind: 'ee', span: 1 }, weight: 32 },
            ...(restCount < 1 && beat > 0 ? [{ item: { kind: 'qr' as const, span: 1 }, weight: 14 }] : []),
            ...(canSpanTwo ? [{ item: { kind: 'h' as const, span: 2 }, weight: 20 }] : []),
          ];
        } else if (difficulty === 'intermediate') {
          pool = [
            { item: { kind: 'q', span: 1 }, weight: 14 },
            { item: { kind: 'ee', span: 1 }, weight: 16 },
            { item: { kind: 'ssss', span: 1 }, weight: 14 },
            { item: { kind: 'ess', span: 1 }, weight: 15 },
            { item: { kind: 'sse', span: 1 }, weight: 13 },
            { item: { kind: 'd8s', span: 1 }, weight: 12 },
            { item: { kind: 't3', span: 1 }, weight: 12 },
            ...(restCount < 1 && beat > 0 ? [{ item: { kind: 'qr' as const, span: 1 }, weight: 8 }] : []),
            ...(canSpanTwo ? [{ item: { kind: 'd4e' as const, span: 2 }, weight: 14 }] : []),
          ];
        } else {
          // syncopated
          pool = [
            { item: { kind: 're', span: 1 }, weight: 16 },
            { item: { kind: 'ses', span: 1 }, weight: 18 },
            { item: { kind: 'd8s', span: 1 }, weight: 14 },
            { item: { kind: 't3', span: 1 }, weight: 13 },
            { item: { kind: 'ess', span: 1 }, weight: 10 },
            { item: { kind: 'sse', span: 1 }, weight: 10 },
            { item: { kind: 'er', span: 1 }, weight: 9 },
            ...(canSpanTwo
              ? [
                  { item: { kind: 'eqe' as const, span: 2 }, weight: 22 },
                  { item: { kind: 'd4e' as const, span: 2 }, weight: 14 },
                ]
              : []),
          ];
        }

        const chosen = pickWeighted(pool);
        if (chosen.kind === 'qr') restCount += 1;
        cells.push(buildQuarterMeterCell(chosen.kind, m, cellIdx, beat));
        beat += chosen.span;
        cellIdx += 1;
      }
    } else {
      // /8 meters: 6/8 (3+3) or 7/8 (2+2+3 or 3+2+2)
      const groupings =
        timeSignature === '7/8' && randomInt(2) === 1 ? [3, 2, 2] : spec.groupings;
      let beat = 0;
      let cellIdx = 0;

      for (const span of groupings) {
        if (span === 3) {
          let pool: WeightedOption<RhythmCellKind>[];
          if (difficulty === 'beginner') {
            pool = [
              { item: 'eee', weight: 38 },
              { item: 'qe', weight: 28 },
              { item: 'd4', weight: 24 },
              ...(beat > 0 ? [{ item: 'd4r' as const, weight: 10 }] : []),
            ];
          } else if (difficulty === 'intermediate') {
            pool = [
              { item: 'eee', weight: 24 },
              { item: 'qe', weight: 24 },
              { item: 'esse', weight: 26 },
              { item: 'd4', weight: 14 },
              { item: 'eq', weight: 12 },
            ];
          } else {
            pool = [
              { item: 'eq', weight: 34 },
              { item: 'esse', weight: 30 },
              { item: 'qe', weight: 20 },
              { item: 'eee', weight: 16 },
            ];
          }
          const chosen = pickWeighted(pool);
          cells.push(buildEighthMeterCell(chosen, m, cellIdx, beat, 3));
        } else {
          let pool: WeightedOption<RhythmCellKind>[];
          if (difficulty === 'beginner') {
            pool = [
              { item: 'ee', weight: 50 },
              { item: 'q', weight: 40 },
              ...(beat > 0 ? [{ item: 'qr' as const, weight: 10 }] : []),
            ];
          } else {
            pool = [
              { item: 'ee', weight: 32 },
              { item: 'ess', weight: 38 },
              { item: 'q', weight: 30 },
            ];
          }
          const chosen = pickWeighted(pool);
          cells.push(buildEighthMeterCell(chosen, m, cellIdx, beat, 2));
        }
        beat += span;
        cellIdx += 1;
      }
    }

    measures.push({ index: m, cells });
  }

  return {
    timeSignature,
    difficulty,
    bars: barCount,
    measures,
  };
}

// ============================================================================
// Export Formatters (ASCII Text & JSON Drum/Chart Config)
// ============================================================================

export function patternToAscii(pattern: StepState[]): string {
  return pattern
    .map((s, idx) => {
      const ch = s === 2 ? 'X' : s === 1 ? 'x' : '.';
      return idx > 0 && idx % 4 === 0 ? `|${ch}` : ch;
    })
    .join('');
}

export function formatEuclideanText(
  tracks: EuclideanTrack[],
  timeSignature: TimeSignatureId,
  bpm: number,
  trackLabels: Record<DrumTrackId, string>,
): string {
  const header = `RandomGroup Rhythm Generator — Euclidean Sequencer (${timeSignature} @ ${bpm} BPM)`;
  const rows = tracks.map((t) => {
    const tag = `E(${t.pulses},${t.steps}) rot=${t.rotation}`;
    const muteTag = t.muted ? ' [MUTED]' : '';
    const label = trackLabels[t.id].padEnd(10, ' ');
    return `${label} ${tag.padEnd(16, ' ')} |${patternToAscii(t.pattern)}|${muteTag}`;
  });
  return [header, 'Legend: X = accent, x = hit, . = rest', '', ...rows].join('\n');
}

export function formatEuclideanJson(
  tracks: EuclideanTrack[],
  timeSignature: TimeSignatureId,
  bpm: number,
): string {
  return JSON.stringify(
    {
      generator: 'randomgroup.org/rhythm-generator',
      mode: 'euclidean',
      timeSignature,
      bpm,
      tracks: tracks.map((t) => ({
        id: t.id,
        notation: `E(${t.pulses},${t.steps})`,
        steps: t.steps,
        pulses: t.pulses,
        rotation: t.rotation,
        muted: t.muted,
        pattern: t.pattern,
      })),
    },
    null,
    2,
  );
}

const CELL_TEXT_MAP: Record<RhythmCellKind, string> = {
  q: '♩',
  qr: '𝄽',
  h: '𝅗𝅥',
  ee: '♫',
  er: '♪𝄾',
  re: '𝄾♪',
  ssss: '♬♬',
  ess: '♪♬',
  sse: '♬♪',
  d8s: '♪.𝅘𝅥𝅯',
  ses: '𝅘𝅥𝅯♪𝅘𝅥𝅯',
  t3: '[3:♪♪♪]',
  d4e: '♩.♪',
  eqe: '♪♩♪',
  eee: '♪♪♪',
  d4: '♩.',
  d4r: '𝄽.',
  qe: '♩♪',
  eq: '♪♩',
  esse: '♪♬♪',
};

export function formatSightReadingText(card: SightReadingCard, bpm: number): string {
  const header = `RandomGroup Rhythm Generator — Sight-Reading Card (${card.timeSignature} @ ${bpm} BPM · ${card.difficulty} · ${card.bars} bars)`;
  const lines = card.measures.map((measure) => {
    const figures = measure.cells.map((c) => CELL_TEXT_MAP[c.kind]).join('  ');
    const counts = measure.cells
      .map((c) => c.events.map((e) => e.syllable).join(' '))
      .join('  |  ');
    return `Bar ${measure.index + 1}: | ${figures} |\nCount: | ${counts} |`;
  });
  return [header, '', ...lines].join('\n');
}

export function formatSightReadingJson(card: SightReadingCard, bpm: number): string {
  return JSON.stringify(
    {
      generator: 'randomgroup.org/rhythm-generator',
      mode: 'sight-reading',
      timeSignature: card.timeSignature,
      bpm,
      difficulty: card.difficulty,
      bars: card.bars,
      measures: card.measures.map((m) => ({
        bar: m.index + 1,
        cells: m.cells.map((c) => ({
          kind: c.kind,
          startBeat: c.startBeat,
          durationBeats: c.durationBeats,
          syllables: c.events.map((e) => e.syllable),
        })),
      })),
    },
    null,
    2,
  );
}
