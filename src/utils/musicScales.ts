import { randomInt, shuffle } from '@/utils/random';

export type ScaleCategory = 'majorMinor' | 'modes' | 'pentatonicBlues';

export type ScaleId =
  | 'major'
  | 'naturalMinor'
  | 'harmonicMinor'
  | 'melodicMinor'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'mixolydian'
  | 'locrian'
  | 'majorPentatonic'
  | 'minorPentatonic'
  | 'blues'
  | 'majorBlues';

export type PlaybackDirection = 'asc' | 'desc' | 'upDown';

export interface RootOption {
  pc: number;
  label: string;
}

export interface ScaleDefinition {
  id: ScaleId;
  category: ScaleCategory;
  intervals: readonly number[];
  /** Scale degree letter-index offsets (0..6) for accurate diatonic/enharmonic spelling */
  letterOffsets: readonly number[];
  /** Scale degree labels (e.g. "1", "♭3", "♯4") */
  degreeLabels: readonly string[];
  /** Whole/half-step formula string */
  formula: string;
  /** Prefer flat spelling on enharmonic ties */
  preferFlats: boolean;
}

export interface GeneratedScale {
  uid: string;
  rootPc: number;
  rootName: string;
  scaleId: ScaleId;
  notes: string[];
  degreeLabels: string[];
  /** Pitch classes (0..11) in scale order */
  pitchClasses: number[];
  /** Ascending MIDI note numbers for one full octave (root to root + 12) */
  midiNotes: number[];
  formula: string;
  /** Formatted key signature / accidentals info, e.g. "2♯ (F♯, C♯)" or "0 (Natural)" */
  accidentalSummary: string;
  accidentalCount: number;
  accidentalType: 'sharp' | 'flat' | 'mixed' | 'none';
}

export interface PianoKey {
  midi: number;
  pc: number;
  noteLabel: string;
  isBlack: boolean;
  isInScale: boolean;
  isRoot: boolean;
  degreeLabel: string | null;
}

export interface GuitarStringRow {
  stringNumber: number;
  openLabel: string;
  openMidi: number;
  frets: {
    fret: number;
    midi: number;
    pc: number;
    noteLabel: string;
    isInScale: boolean;
    isRoot: boolean;
    degreeLabel: string | null;
  }[];
}

export const ROOT_OPTIONS: readonly RootOption[] = [
  { pc: 0, label: 'C' },
  { pc: 1, label: 'C♯/D♭' },
  { pc: 2, label: 'D' },
  { pc: 3, label: 'E♭' },
  { pc: 4, label: 'E' },
  { pc: 5, label: 'F' },
  { pc: 6, label: 'F♯/G♭' },
  { pc: 7, label: 'G' },
  { pc: 8, label: 'A♭/G♯' },
  { pc: 9, label: 'A' },
  { pc: 10, label: 'B♭' },
  { pc: 11, label: 'B' },
];

export const NATURAL_ROOT_PCS: readonly number[] = [0, 2, 4, 5, 7, 9, 11];

export const SCALE_DEFINITIONS: readonly ScaleDefinition[] = [
  {
    id: 'major',
    category: 'majorMinor',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '3', '4', '5', '6', '7'],
    formula: 'W-W-H-W-W-W-H',
    preferFlats: true,
  },
  {
    id: 'naturalMinor',
    category: 'majorMinor',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '♭3', '4', '5', '♭6', '♭7'],
    formula: 'W-H-W-W-H-W-W',
    preferFlats: false,
  },
  {
    id: 'harmonicMinor',
    category: 'majorMinor',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '♭3', '4', '5', '♭6', '7'],
    formula: 'W-H-W-W-H-WH-H',
    preferFlats: false,
  },
  {
    id: 'melodicMinor',
    category: 'majorMinor',
    intervals: [0, 2, 3, 5, 7, 9, 11],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '♭3', '4', '5', '6', '7'],
    formula: 'W-H-W-W-W-W-H',
    preferFlats: false,
  },
  {
    id: 'dorian',
    category: 'modes',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '♭3', '4', '5', '6', '♭7'],
    formula: 'W-H-W-W-W-H-W',
    preferFlats: true,
  },
  {
    id: 'phrygian',
    category: 'modes',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '♭2', '♭3', '4', '5', '♭6', '♭7'],
    formula: 'H-W-W-W-H-W-W',
    preferFlats: false,
  },
  {
    id: 'lydian',
    category: 'modes',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '3', '♯4', '5', '6', '7'],
    formula: 'W-W-W-H-W-W-H',
    preferFlats: true,
  },
  {
    id: 'mixolydian',
    category: 'modes',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '2', '3', '4', '5', '6', '♭7'],
    formula: 'W-W-H-W-W-H-W',
    preferFlats: true,
  },
  {
    id: 'locrian',
    category: 'modes',
    intervals: [0, 1, 3, 5, 6, 8, 10],
    letterOffsets: [0, 1, 2, 3, 4, 5, 6],
    degreeLabels: ['1', '♭2', '♭3', '4', '♭5', '♭6', '♭7'],
    formula: 'H-W-W-H-W-W-W',
    preferFlats: false,
  },
  {
    id: 'majorPentatonic',
    category: 'pentatonicBlues',
    intervals: [0, 2, 4, 7, 9],
    letterOffsets: [0, 1, 2, 4, 5],
    degreeLabels: ['1', '2', '3', '5', '6'],
    formula: 'W-W-m3-W-m3',
    preferFlats: true,
  },
  {
    id: 'minorPentatonic',
    category: 'pentatonicBlues',
    intervals: [0, 3, 5, 7, 10],
    letterOffsets: [0, 2, 3, 4, 6],
    degreeLabels: ['1', '♭3', '4', '5', '♭7'],
    formula: 'm3-W-W-m3-W',
    preferFlats: true,
  },
  {
    id: 'blues',
    category: 'pentatonicBlues',
    intervals: [0, 3, 5, 6, 7, 10],
    letterOffsets: [0, 2, 3, 4, 4, 6],
    degreeLabels: ['1', '♭3', '4', '♭5', '5', '♭7'],
    formula: 'm3-W-H-H-m3-W',
    preferFlats: true,
  },
  {
    id: 'majorBlues',
    category: 'pentatonicBlues',
    intervals: [0, 2, 3, 4, 7, 9],
    letterOffsets: [0, 1, 2, 2, 4, 5],
    degreeLabels: ['1', '2', '♭3', '3', '5', '6'],
    formula: 'W-H-H-m3-W-m3',
    preferFlats: true,
  },
];

export const SCALE_MAP: Record<ScaleId, ScaleDefinition> = Object.fromEntries(
  SCALE_DEFINITIONS.map((def) => [def.id, def])
) as Record<ScaleId, ScaleDefinition>;

export const SCALE_PRESETS: Record<'all' | 'majorMinor' | 'churchModes' | 'pentatonicBlues', ScaleId[]> = {
  all: SCALE_DEFINITIONS.map((def) => def.id),
  majorMinor: ['major', 'naturalMinor', 'harmonicMinor', 'melodicMinor'],
  churchModes: ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'naturalMinor', 'locrian'],
  pentatonicBlues: ['majorPentatonic', 'minorPentatonic', 'blues', 'majorBlues'],
};

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const LETTER_PCS = [0, 2, 4, 5, 7, 9, 11] as const;

interface RootCandidate {
  letterIdx: number;
  isFlatRoot: boolean;
}

const ROOT_CANDIDATES: Record<number, readonly RootCandidate[]> = {
  0: [{ letterIdx: 0, isFlatRoot: false }],
  1: [
    { letterIdx: 0, isFlatRoot: false }, // C#
    { letterIdx: 1, isFlatRoot: true }, // Db
  ],
  2: [{ letterIdx: 1, isFlatRoot: false }],
  3: [
    { letterIdx: 2, isFlatRoot: true }, // Eb
    { letterIdx: 1, isFlatRoot: false }, // D#
  ],
  4: [{ letterIdx: 2, isFlatRoot: false }],
  5: [{ letterIdx: 3, isFlatRoot: false }],
  6: [
    { letterIdx: 3, isFlatRoot: false }, // F#
    { letterIdx: 4, isFlatRoot: true }, // Gb
  ],
  7: [{ letterIdx: 4, isFlatRoot: false }],
  8: [
    { letterIdx: 5, isFlatRoot: true }, // Ab
    { letterIdx: 4, isFlatRoot: false }, // G#
  ],
  9: [{ letterIdx: 5, isFlatRoot: false }],
  10: [
    { letterIdx: 6, isFlatRoot: true }, // Bb
    { letterIdx: 5, isFlatRoot: false }, // A#
  ],
  11: [{ letterIdx: 6, isFlatRoot: false }],
};

const CHROMATIC_SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
const CHROMATIC_FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;
const BLACK_KEY_PCS = new Set([1, 3, 6, 8, 10]);

/** Standard 6-string guitar tuning displayed from high E (string 1) down to low E (string 6) */
const GUITAR_STRINGS = [
  { stringNumber: 1, openLabel: 'E', openMidi: 64 },
  { stringNumber: 2, openLabel: 'B', openMidi: 59 },
  { stringNumber: 3, openLabel: 'G', openMidi: 55 },
  { stringNumber: 4, openLabel: 'D', openMidi: 50 },
  { stringNumber: 5, openLabel: 'A', openMidi: 45 },
  { stringNumber: 6, openLabel: 'E', openMidi: 40 },
] as const;

function signedAccidentalOffset(naturalPc: number, targetPc: number): number {
  let diff = (targetPc - naturalPc + 12) % 12;
  if (diff > 6) diff -= 12;
  return diff;
}

function formatAccidental(diff: number): string {
  if (diff === 1) return '♯';
  if (diff === 2) return '×';
  if (diff === -1) return '♭';
  if (diff === -2) return '♭♭';
  return '';
}

function spellScale(rootPc: number, def: ScaleDefinition): {
  rootName: string;
  notes: string[];
  accidentals: { label: string; sign: number }[];
} {
  const candidates = ROOT_CANDIDATES[rootPc] ?? ROOT_CANDIDATES[0];
  let bestScore = Number.POSITIVE_INFINITY;
  let bestResult: {
    rootName: string;
    notes: string[];
    accidentals: { label: string; sign: number }[];
  } | null = null;

  for (const candidate of candidates) {
    const notes: string[] = [];
    const accidentals: { label: string; sign: number }[] = [];
    let score = 0;

    for (let i = 0; i < def.intervals.length; i++) {
      const letterIdx = (candidate.letterIdx + def.letterOffsets[i]) % 7;
      const targetPc = (rootPc + def.intervals[i]) % 12;
      const diff = signedAccidentalOffset(LETTER_PCS[letterIdx], targetPc);
      const noteName = `${LETTERS[letterIdx]}${formatAccidental(diff)}`;
      notes.push(noteName);

      if (diff !== 0) {
        accidentals.push({ label: noteName, sign: diff });
      }
      if (Math.abs(diff) >= 2) {
        score += 100;
      } else if (Math.abs(diff) === 1) {
        score += 10;
      }
    }

    // Small tie-breaker aligned with common music engraving conventions
    if (def.preferFlats && !candidate.isFlatRoot) score += 1;
    if (!def.preferFlats && candidate.isFlatRoot) score += 1;

    if (score < bestScore) {
      bestScore = score;
      bestResult = {
        rootName: notes[0],
        notes,
        accidentals,
      };
    }
  }

  return bestResult!;
}

export function buildScale(rootPc: number, scaleId: ScaleId, uid: string): GeneratedScale {
  const normalizedRoot = ((rootPc % 12) + 12) % 12;
  const def = SCALE_MAP[scaleId];
  const spelled = spellScale(normalizedRoot, def);

  const sharps = spelled.accidentals.filter((item) => item.sign > 0).map((item) => item.label);
  const flats = spelled.accidentals.filter((item) => item.sign < 0).map((item) => item.label);

  let accidentalType: GeneratedScale['accidentalType'] = 'none';
  let accidentalSummary = '0♯ / 0♭';

  if (sharps.length > 0 && flats.length === 0) {
    accidentalType = 'sharp';
    accidentalSummary = `${sharps.length}♯ (${sharps.join(', ')})`;
  } else if (flats.length > 0 && sharps.length === 0) {
    accidentalType = 'flat';
    accidentalSummary = `${flats.length}♭ (${flats.join(', ')})`;
  } else if (sharps.length > 0 && flats.length > 0) {
    accidentalType = 'mixed';
    accidentalSummary = `${sharps.length}♯ ${flats.length}♭ (${[...sharps, ...flats].join(', ')})`;
  }

  const baseMidi = 60 + normalizedRoot; // C4..B4
  const pitchClasses = def.intervals.map((semitones) => (normalizedRoot + semitones) % 12);
  const midiNotes = [...def.intervals.map((semitones) => baseMidi + semitones), baseMidi + 12];

  return {
    uid,
    rootPc: normalizedRoot,
    rootName: spelled.rootName,
    scaleId,
    notes: spelled.notes,
    degreeLabels: [...def.degreeLabels],
    pitchClasses,
    midiNotes,
    formula: def.formula,
    accidentalSummary,
    accidentalCount: spelled.accidentals.length,
    accidentalType,
  };
}

/** Draw 1..8 random scales without immediate duplicates using Web Crypto randomness */
export function drawScaleSequence(
  allowedRoots: readonly number[],
  allowedScales: readonly ScaleId[],
  count: number
): GeneratedScale[] {
  const roots = allowedRoots.length > 0 ? allowedRoots : ROOT_OPTIONS.map((r) => r.pc);
  const scales = allowedScales.length > 0 ? allowedScales : (['major'] as ScaleId[]);
  const safeCount = Math.max(1, Math.min(8, Math.floor(count)));

  // Build full pool of combinations so without-replacement shuffle yields variety first
  const combos: { rootPc: number; scaleId: ScaleId }[] = [];
  for (const rootPc of roots) {
    for (const scaleId of scales) {
      combos.push({ rootPc, scaleId });
    }
  }

  const shuffled = shuffle(combos);
  const picked: GeneratedScale[] = [];
  const stamp = Date.now().toString(36);

  for (let i = 0; i < safeCount; i++) {
    const combo =
      i < shuffled.length ? shuffled[i] : combos[randomInt(combos.length)];
    picked.push(buildScale(combo.rootPc, combo.scaleId, `${stamp}-${i}-${combo.rootPc}-${combo.scaleId}`));
  }

  return picked;
}

/** Build a 12-key without-replacement practice deck across all 12 chromatic roots */
export function buildTwelveKeyCycle(allowedScales: readonly ScaleId[]): GeneratedScale[] {
  const scales = allowedScales.length > 0 ? allowedScales : (['major'] as ScaleId[]);
  const shuffledRoots = shuffle(ROOT_OPTIONS.map((r) => r.pc));
  const stamp = Date.now().toString(36);

  return shuffledRoots.map((rootPc, index) => {
    const scaleId = scales[randomInt(scales.length)];
    return buildScale(rootPc, scaleId, `cycle-${stamp}-${index}-${rootPc}-${scaleId}`);
  });
}

/** Build 2-octave piano keyboard (C4 = MIDI 60 to B5 = MIDI 83) */
export function getPianoKeys(scale: GeneratedScale): PianoKey[] {
  const noteByPc = new Map<number, { note: string; degree: string }>();
  scale.pitchClasses.forEach((pc, idx) => {
    if (!noteByPc.has(pc)) {
      noteByPc.set(pc, { note: scale.notes[idx], degree: scale.degreeLabels[idx] });
    }
  });
  const fallbackNames = scale.accidentalType === 'flat' ? CHROMATIC_FLAT_NAMES : CHROMATIC_SHARP_NAMES;

  const keys: PianoKey[] = [];
  for (let midi = 60; midi <= 83; midi++) {
    const pc = midi % 12;
    const match = noteByPc.get(pc);
    keys.push({
      midi,
      pc,
      noteLabel: match ? match.note : fallbackNames[pc],
      isBlack: BLACK_KEY_PCS.has(pc),
      isInScale: Boolean(match),
      isRoot: pc === scale.rootPc,
      degreeLabel: match ? match.degree : null,
    });
  }
  return keys;
}

/** Build 6-string, 0–12 fret standard-tuning guitar fretboard */
export function getGuitarFretboard(scale: GeneratedScale): GuitarStringRow[] {
  const noteByPc = new Map<number, { note: string; degree: string }>();
  scale.pitchClasses.forEach((pc, idx) => {
    if (!noteByPc.has(pc)) {
      noteByPc.set(pc, { note: scale.notes[idx], degree: scale.degreeLabels[idx] });
    }
  });
  const fallbackNames = scale.accidentalType === 'flat' ? CHROMATIC_FLAT_NAMES : CHROMATIC_SHARP_NAMES;

  return GUITAR_STRINGS.map((str) => {
    const frets: GuitarStringRow['frets'] = [];
    for (let fret = 0; fret <= 12; fret++) {
      const midi = str.openMidi + fret;
      const pc = midi % 12;
      const match = noteByPc.get(pc);
      frets.push({
        fret,
        midi,
        pc,
        noteLabel: match ? match.note : fallbackNames[pc],
        isInScale: Boolean(match),
        isRoot: pc === scale.rootPc,
        degreeLabel: match ? match.degree : null,
      });
    }
    return {
      stringNumber: str.stringNumber,
      openLabel: str.openLabel,
      openMidi: str.openMidi,
      frets,
    };
  });
}

/** 12-TET frequency formula: A4 = MIDI 69 = 440 Hz */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Build playback MIDI sequence based on direction */
export function getPlaybackMidiSequence(scale: GeneratedScale, direction: PlaybackDirection): number[] {
  const asc = [...scale.midiNotes];
  if (direction === 'asc') return asc;
  if (direction === 'desc') return [...asc].reverse();
  // Up and down without duplicating the top octave note
  return [...asc, ...asc.slice(0, -1).reverse()];
}
