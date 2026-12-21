import { randomInt } from '@/utils/random';

export type AccidentalPreference = 'sharp' | 'flat';

export type ChordQualityId =
  | 'major'
  | 'minor'
  | 'dim'
  | 'aug'
  | 'sus2'
  | 'sus4'
  | 'maj7'
  | 'min7'
  | 'dom7'
  | 'm7b5'
  | 'dim7'
  | 'add9';

export type InversionId = 'root' | 'first' | 'second';
export type InversionFilter = InversionId | 'all';

export interface ChordQualitySpec {
  id: ChordQualityId;
  symbolSuffix: string;
  /** Semitone offsets from root (0) in root position */
  intervals: readonly number[];
  /** Human-readable interval formula (LTR) */
  intervalFormula: string;
  /** Semitone list string for reference table (LTR) */
  semitoneFormula: string;
  /** Example symbol rooted on C (LTR) */
  exampleSymbol: string;
  /** Practice difficulty tier */
  level: 'beginner' | 'intermediate' | 'advanced';
  /** Category for quick filter presets */
  group: 'triad' | 'suspended' | 'seventh' | 'extended';
}

export const ROOT_NAMES_SHARP: readonly string[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

export const ROOT_NAMES_FLAT: readonly string[] = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'Gb',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
];

export const ALL_ROOT_PCS: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const NATURAL_ROOT_PCS: readonly number[] = [0, 2, 4, 5, 7, 9, 11];

export const CHORD_QUALITIES: readonly ChordQualitySpec[] = [
  {
    id: 'major',
    symbolSuffix: '',
    intervals: [0, 4, 7],
    intervalFormula: '1 - 3 - 5',
    semitoneFormula: '0, 4, 7',
    exampleSymbol: 'C',
    level: 'beginner',
    group: 'triad',
  },
  {
    id: 'minor',
    symbolSuffix: 'm',
    intervals: [0, 3, 7],
    intervalFormula: '1 - b3 - 5',
    semitoneFormula: '0, 3, 7',
    exampleSymbol: 'Cm',
    level: 'beginner',
    group: 'triad',
  },
  {
    id: 'dim',
    symbolSuffix: 'dim',
    intervals: [0, 3, 6],
    intervalFormula: '1 - b3 - b5',
    semitoneFormula: '0, 3, 6',
    exampleSymbol: 'Cdim',
    level: 'intermediate',
    group: 'triad',
  },
  {
    id: 'aug',
    symbolSuffix: 'aug',
    intervals: [0, 4, 8],
    intervalFormula: '1 - 3 - #5',
    semitoneFormula: '0, 4, 8',
    exampleSymbol: 'Caug',
    level: 'intermediate',
    group: 'triad',
  },
  {
    id: 'sus2',
    symbolSuffix: 'sus2',
    intervals: [0, 2, 7],
    intervalFormula: '1 - 2 - 5',
    semitoneFormula: '0, 2, 7',
    exampleSymbol: 'Csus2',
    level: 'beginner',
    group: 'suspended',
  },
  {
    id: 'sus4',
    symbolSuffix: 'sus4',
    intervals: [0, 5, 7],
    intervalFormula: '1 - 4 - 5',
    semitoneFormula: '0, 5, 7',
    exampleSymbol: 'Csus4',
    level: 'beginner',
    group: 'suspended',
  },
  {
    id: 'maj7',
    symbolSuffix: 'maj7',
    intervals: [0, 4, 7, 11],
    intervalFormula: '1 - 3 - 5 - 7',
    semitoneFormula: '0, 4, 7, 11',
    exampleSymbol: 'Cmaj7',
    level: 'intermediate',
    group: 'seventh',
  },
  {
    id: 'min7',
    symbolSuffix: 'm7',
    intervals: [0, 3, 7, 10],
    intervalFormula: '1 - b3 - 5 - b7',
    semitoneFormula: '0, 3, 7, 10',
    exampleSymbol: 'Cm7',
    level: 'intermediate',
    group: 'seventh',
  },
  {
    id: 'dom7',
    symbolSuffix: '7',
    intervals: [0, 4, 7, 10],
    intervalFormula: '1 - 3 - 5 - b7',
    semitoneFormula: '0, 4, 7, 10',
    exampleSymbol: 'C7',
    level: 'beginner',
    group: 'seventh',
  },
  {
    id: 'm7b5',
    symbolSuffix: 'm7b5',
    intervals: [0, 3, 6, 10],
    intervalFormula: '1 - b3 - b5 - b7',
    semitoneFormula: '0, 3, 6, 10',
    exampleSymbol: 'Cm7b5',
    level: 'advanced',
    group: 'seventh',
  },
  {
    id: 'dim7',
    symbolSuffix: 'dim7',
    intervals: [0, 3, 6, 9],
    intervalFormula: '1 - b3 - b5 - bb7',
    semitoneFormula: '0, 3, 6, 9',
    exampleSymbol: 'Cdim7',
    level: 'advanced',
    group: 'seventh',
  },
  {
    id: 'add9',
    symbolSuffix: 'add9',
    intervals: [0, 4, 7, 14],
    intervalFormula: '1 - 3 - 5 - 9',
    semitoneFormula: '0, 4, 7, 14',
    exampleSymbol: 'Cadd9',
    level: 'advanced',
    group: 'extended',
  },
];

export const QUALITY_MAP: Record<ChordQualityId, ChordQualitySpec> = CHORD_QUALITIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ChordQualityId, ChordQualitySpec>
);

export const TRIAD_QUALITY_IDS: readonly ChordQualityId[] = [
  'major',
  'minor',
  'dim',
  'aug',
  'sus2',
  'sus4',
];

export const SEVENTH_QUALITY_IDS: readonly ChordQualityId[] = [
  'maj7',
  'min7',
  'dom7',
  'm7b5',
  'dim7',
  'add9',
];

export const ALL_QUALITY_IDS: readonly ChordQualityId[] = CHORD_QUALITIES.map((q) => q.id);

export interface GuitarVoicing {
  /** 6 strings from low E (index 0) to high E (index 5); null = muted, 0 = open, >0 = fret */
  frets: readonly (number | null)[];
  /** Lowest visible fret on the 5-fret diagram window (1 for open/first position) */
  baseFret: number;
  /** Pitch classes of each fretted/open string (null if muted) */
  stringPcs: readonly (number | null)[];
}

export interface GeneratedChord {
  rootPc: number;
  qualityId: ChordQualityId;
  inversion: InversionId;
  /** Unique key for non-repeating check */
  key: string;
}

export interface VoicedChordDetails {
  symbol: string;
  baseSymbol: string;
  rootName: string;
  bassName: string;
  /** Note names in voicing order (bass to top) */
  noteNames: string[];
  /** Root-position tone names (1, 3, 5, ...) */
  chordToneNames: string[];
  /** MIDI notes in [60, 83] mapped directly to the 24-key C4-B5 keyboard */
  pianoMidis: number[];
  /** Exact frequencies in Hz via 12-TET: 440 * 2^((midi - 69) / 12) */
  frequencies: number[];
  intervalFormula: string;
  semitoneFormula: string;
  guitar: GuitarVoicing;
}

/** Standard guitar tuning pitch classes from string 6 (E2) to string 1 (E4) */
const GUITAR_OPEN_PCS: readonly number[] = [4, 9, 2, 7, 11, 4];

/** 12-TET frequency conversion: f = 440 * 2^((midi - 69) / 12) */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getNoteName(pc: number, accidental: AccidentalPreference): string {
  const normalized = ((pc % 12) + 12) % 12;
  return accidental === 'sharp' ? ROOT_NAMES_SHARP[normalized] : ROOT_NAMES_FLAT[normalized];
}

/**
 * Compute voiced MIDI notes strictly inside C4–B5 (MIDI 60–83) for the 24-key piano diagram
 * while preserving the exact bass pitch class for root, 1st, and 2nd inversions.
 */
export function computePianoMidis(
  rootPc: number,
  qualityId: ChordQualityId,
  inversion: InversionId
): number[] {
  const spec = QUALITY_MAP[qualityId];
  const baseIntervals = [...spec.intervals];
  const invCount = inversion === 'root' ? 0 : inversion === 'first' ? 1 : 2;

  // Build inverted relative semitone offsets
  const rotated: number[] = [];
  for (let i = 0; i < baseIntervals.length; i++) {
    const idx = (i + invCount) % baseIntervals.length;
    let val = baseIntervals[idx];
    if (i >= baseIntervals.length - invCount) {
      val += 12;
    }
    rotated.push(val);
  }
  rotated.sort((a, b) => a - b);

  // Normalize lowest note (bass) into C4..B4 (MIDI 60..71)
  const bassPc = (rootPc + rotated[0]) % 12;
  const bassOffset = rotated[0];
  let midis = rotated.map((semitone) => 60 + bassPc + (semitone - bassOffset));

  // Only Bbadd9 / Badd9 in root position exceed B5 (83) because +14 spans > 1 octave;
  // fold the 9th down an octave as a close-position 2nd while keeping the root as bass.
  if (midis[midis.length - 1] > 83) {
    midis = midis.map((m) => (m > 83 ? m - 12 : m));
    midis.sort((a, b) => a - b);
  }

  return midis;
}

/** Open-position idioms for common guitar keys (low E to high E) */
const OPEN_GUITAR_VOICINGS: Partial<Record<string, readonly (number | null)[]>> = {
  '0:major': [null, 3, 2, 0, 1, 0],
  '0:maj7': [null, 3, 2, 0, 0, 0],
  '0:dom7': [null, 3, 2, 3, 1, 0],
  '0:add9': [null, 3, 2, 0, 3, 0],
  '2:major': [null, null, 0, 2, 3, 2],
  '2:minor': [null, null, 0, 2, 3, 1],
  '2:sus2': [null, null, 0, 2, 3, 0],
  '2:sus4': [null, null, 0, 2, 3, 3],
  '2:maj7': [null, null, 0, 2, 2, 2],
  '2:min7': [null, null, 0, 2, 1, 1],
  '2:dom7': [null, null, 0, 2, 1, 2],
  '4:major': [0, 2, 2, 1, 0, 0],
  '4:minor': [0, 2, 2, 0, 0, 0],
  '4:sus4': [0, 2, 2, 2, 0, 0],
  '4:min7': [0, 2, 0, 0, 0, 0],
  '4:dom7': [0, 2, 0, 1, 0, 0],
  '4:add9': [0, 2, 2, 1, 0, 2],
  '7:major': [3, 2, 0, 0, 0, 3],
  '7:dom7': [3, 2, 0, 0, 0, 1],
  '7:maj7': [3, 2, 0, 0, 0, 2],
  '7:add9': [3, 2, 0, 2, 0, 3],
  '9:major': [null, 0, 2, 2, 2, 0],
  '9:minor': [null, 0, 2, 2, 1, 0],
  '9:sus2': [null, 0, 2, 2, 0, 0],
  '9:sus4': [null, 0, 2, 2, 3, 0],
  '9:maj7': [null, 0, 2, 1, 2, 0],
  '9:min7': [null, 0, 2, 0, 1, 0],
  '9:dom7': [null, 0, 2, 0, 2, 0],
};

/** Movable E-string root shapes (offsets relative to root fret on string 6) */
const E_SHAPE_OFFSETS: Partial<Record<ChordQualityId, readonly (number | null)[]>> = {
  major: [0, 2, 2, 1, 0, 0],
  minor: [0, 2, 2, 0, 0, 0],
  dim: [0, 1, 2, 0, null, null],
  aug: [0, 3, 2, 1, 1, null],
  sus4: [0, 2, 2, 2, 0, 0],
  maj7: [0, null, 1, 1, 0, null],
  min7: [0, 2, 0, 0, 0, 0],
  dom7: [0, 2, 0, 1, 0, 0],
  m7b5: [0, null, 0, 0, -1, null],
  dim7: [0, null, -1, 0, -1, null],
  add9: [0, 2, 2, 1, 0, 2],
};

/** Movable A-string root shapes (offsets relative to root fret on string 5) */
const A_SHAPE_OFFSETS: Partial<Record<ChordQualityId, readonly (number | null)[]>> = {
  major: [null, 0, 2, 2, 2, 0],
  minor: [null, 0, 2, 2, 1, 0],
  dim: [null, 0, 1, 2, 1, null],
  aug: [null, 0, 3, 2, 2, 1],
  sus2: [null, 0, 2, 2, 0, 0],
  sus4: [null, 0, 2, 2, 3, 0],
  maj7: [null, 0, 2, 1, 2, 0],
  min7: [null, 0, 2, 0, 1, 0],
  dom7: [null, 0, 2, 0, 2, 0],
  m7b5: [null, 0, 1, 0, 1, null],
  dim7: [null, 0, 1, -1, 1, null],
  add9: [null, 0, 2, 4, 2, 0],
};

function applyMovableShape(
  rootFret: number,
  offsets: readonly (number | null)[]
): (number | null)[] | null {
  const frets = offsets.map((off) => (off === null ? null : rootFret + off));
  for (const f of frets) {
    if (f !== null && f < 0) return null;
  }
  return frets;
}

function buildGuitarVoicing(frets: readonly (number | null)[]): GuitarVoicing {
  const positiveFrets = frets.filter((f): f is number => f !== null && f > 0);
  const minPos = positiveFrets.length > 0 ? Math.min(...positiveFrets) : 1;
  const maxPos = positiveFrets.length > 0 ? Math.max(...positiveFrets) : 1;
  const baseFret = maxPos <= 5 ? 1 : minPos;
  const stringPcs = frets.map((f, idx) =>
    f === null ? null : (GUITAR_OPEN_PCS[idx] + f) % 12
  );
  return { frets, baseFret, stringPcs };
}

/**
 * Derive an idiomatic, playable standard-tuning (EADGBE) guitar voicing for any root & quality.
 * Prefers open chords when available, otherwise picks the lowest comfortable E-shape or A-shape.
 */
export function getGuitarVoicing(rootPc: number, qualityId: ChordQualityId): GuitarVoicing {
  const openKey = `${rootPc}:${qualityId}`;
  const openShape = OPEN_GUITAR_VOICINGS[openKey];
  if (openShape) {
    return buildGuitarVoicing(openShape);
  }

  const candidates: (number | null)[][] = [];
  const eRootFret = (rootPc - 4 + 12) % 12;
  const aRootFret = (rootPc - 9 + 12) % 12;

  const eShape = E_SHAPE_OFFSETS[qualityId];
  if (eShape) {
    const built = applyMovableShape(eRootFret, eShape);
    if (built) candidates.push(built);
  }

  const aShape = A_SHAPE_OFFSETS[qualityId];
  if (aShape) {
    const built = applyMovableShape(aRootFret, aShape);
    if (built) candidates.push(built);
  }

  if (candidates.length === 0) {
    // Fallback to higher octave if a negative-offset shape landed on fret 0
    if (eShape) {
      const built = applyMovableShape(eRootFret + 12, eShape);
      if (built) candidates.push(built);
    }
    if (aShape) {
      const built = applyMovableShape(aRootFret + 12, aShape);
      if (built) candidates.push(built);
    }
  }

  candidates.sort((a, b) => {
    const maxA = Math.max(...a.filter((f): f is number => f !== null));
    const maxB = Math.max(...b.filter((f): f is number => f !== null));
    return maxA - maxB;
  });

  return buildGuitarVoicing(candidates[0] ?? [null, null, null, null, null, null]);
}

export function describeChord(
  chord: GeneratedChord,
  accidental: AccidentalPreference
): VoicedChordDetails {
  const spec = QUALITY_MAP[chord.qualityId];
  const rootName = getNoteName(chord.rootPc, accidental);
  const baseSymbol = `${rootName}${spec.symbolSuffix}`;
  const pianoMidis = computePianoMidis(chord.rootPc, chord.qualityId, chord.inversion);
  const noteNames = pianoMidis.map((m) => getNoteName(m % 12, accidental));
  const bassName = noteNames[0] ?? rootName;
  const symbol = chord.inversion === 'root' ? baseSymbol : `${baseSymbol}/${bassName}`;
  const chordToneNames = spec.intervals.map((semitone) =>
    getNoteName((chord.rootPc + semitone) % 12, accidental)
  );
  const frequencies = pianoMidis.map(midiToFrequency);
  const guitar = getGuitarVoicing(chord.rootPc, chord.qualityId);

  return {
    symbol,
    baseSymbol,
    rootName,
    bassName,
    noteNames,
    chordToneNames,
    pianoMidis,
    frequencies,
    intervalFormula: spec.intervalFormula,
    semitoneFormula: spec.semitoneFormula,
    guitar,
  };
}

/**
 * Draw a cryptographically fair random chord using Web Crypto (`@/utils/random`),
 * guaranteeing no immediate consecutive duplicate whenever the active pool has >= 2 chords.
 */
export function drawRandomChord(
  roots: readonly number[],
  qualities: readonly ChordQualityId[],
  inversionFilter: InversionFilter,
  previousKey?: string
): GeneratedChord {
  const activeRoots = roots.length > 0 ? roots : ALL_ROOT_PCS;
  const activeQualities = qualities.length > 0 ? qualities : ALL_QUALITY_IDS;
  const inversions: readonly InversionId[] =
    inversionFilter === 'all' ? ['root', 'first', 'second'] : [inversionFilter];

  const pool: GeneratedChord[] = [];
  for (const rootPc of activeRoots) {
    for (const qualityId of activeQualities) {
      for (const inversion of inversions) {
        pool.push({
          rootPc,
          qualityId,
          inversion,
          key: `${rootPc}:${qualityId}:${inversion}`,
        });
      }
    }
  }

  const filtered =
    previousKey && pool.length > 1
      ? pool.filter((item) => item.key !== previousKey)
      : pool;

  const picked = filtered[randomInt(filtered.length)];
  return picked ?? { rootPc: 0, qualityId: 'major', inversion: 'root', key: '0:major:root' };
}

/**
 * Synthesize a warm, clipping-free chord via native Web Audio API (zero external samples).
 */
export function playChordAudio(
  ctx: AudioContext,
  frequencies: readonly number[],
  style: 'block' | 'arpeggio'
): void {
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  const now = ctx.currentTime;
  const master = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, now);

  master.gain.setValueAtTime(0.45 / Math.max(frequencies.length, 1), now);
  filter.connect(master);
  master.connect(ctx.destination);

  const stepSec = style === 'arpeggio' ? 0.17 : 0.012;
  const sustainSec = style === 'arpeggio' ? 1.15 : 1.35;

  frequencies.forEach((freq, idx) => {
    const start = now + idx * stepSec;
    const stop = start + sustainSec;

    const oscMain = ctx.createOscillator();
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, start);

    const oscWarm = ctx.createOscillator();
    oscWarm.type = 'sine';
    oscWarm.frequency.setValueAtTime(freq * 2, start);

    const warmGain = ctx.createGain();
    warmGain.gain.setValueAtTime(0.14, start);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(1.0, start + 0.018);
    env.gain.exponentialRampToValueAtTime(0.28, start + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, stop);

    oscMain.connect(env);
    oscWarm.connect(warmGain);
    warmGain.connect(env);
    env.connect(filter);

    oscMain.start(start);
    oscWarm.start(start);
    oscMain.stop(stop + 0.03);
    oscWarm.stop(stop + 0.03);
  });
}

/** Synthesize a crisp metronome click (accented on beat 1). */
export function playMetronomeClick(ctx: AudioContext, isAccent: boolean): void {
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(isAccent ? 1050 : 760, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(isAccent ? 0.28 : 0.16, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.06);
}
