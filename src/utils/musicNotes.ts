import { randomInt } from '@/utils/random';

export type AccidentalMode = 'natural' | 'sharps' | 'flats' | 'all';
export type ClefMode = 'treble' | 'bass' | 'grand';
export type FretboardInstrument = 'guitar' | 'bass';
export type NoteLetter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
export type AccidentalSymbol = '' | '#' | 'b';

export interface MusicNote {
  id: string;
  midi: number;
  pitchClass: number;
  letter: NoteLetter;
  accidental: AccidentalSymbol;
  octave: number;
  /** ASCII spelling, e.g. C#4, Bb3, A4 */
  name: string;
  /** Unicode musical spelling, e.g. C♯4, B♭3, A4 */
  displayName: string;
  /** Pitch-class name without octave, e.g. C♯ */
  pitchClassDisplay: string;
  /** Enharmonic equivalent if chromatic accidental, e.g. D♭4 */
  enharmonicDisplay: string | null;
  /** Fixed-Do solfège syllable */
  solfege: string;
  /** Exact 12-TET frequency in Hz (A4 = 440 Hz) */
  frequencyHz: number;
  /** Diatonic step index (C0 = 0, C4 = 28, E4 = 30, A4 = 33, F5 = 38) */
  diatonicStep: number;
}

export interface StaffPlacement {
  targetStaff: 'treble' | 'bass';
  /** Diatonic step of the note */
  step: number;
  /** Offset in diatonic half-spaces from the bottom line of the target staff (0 = bottom line, 8 = top line) */
  offsetFromBottomLine: number;
  /** Stem direction: true = stem up (right side), false = stem down (left side) */
  stemUp: boolean;
  /** Diatonic steps where ledger lines must be drawn */
  ledgerSteps: number[];
}

export interface FretboardStringSpec {
  stringNumber: number;
  label: string;
  openMidi: number;
}

export interface FretPosition {
  stringNumber: number;
  stringLabel: string;
  fret: number;
  exactOctave: boolean;
}

export interface NoteRangeOptions {
  accidentalMode: AccidentalMode;
  minOctave: number;
  maxOctave: number;
  noAdjacentRepeat: boolean;
}

interface SpellingSpec {
  letter: NoteLetter;
  accidental: AccidentalSymbol;
  solfege: string;
}

const LETTER_INDEX: Record<NoteLetter, number> = {
  C: 0,
  D: 1,
  E: 2,
  F: 3,
  G: 4,
  A: 5,
  B: 6,
};

const NATURAL_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);

const SHARP_SPELLINGS: readonly SpellingSpec[] = [
  { letter: 'C', accidental: '', solfege: 'Do' },
  { letter: 'C', accidental: '#', solfege: 'Do♯' },
  { letter: 'D', accidental: '', solfege: 'Re' },
  { letter: 'D', accidental: '#', solfege: 'Re♯' },
  { letter: 'E', accidental: '', solfege: 'Mi' },
  { letter: 'F', accidental: '', solfege: 'Fa' },
  { letter: 'F', accidental: '#', solfege: 'Fa♯' },
  { letter: 'G', accidental: '', solfege: 'Sol' },
  { letter: 'G', accidental: '#', solfege: 'Sol♯' },
  { letter: 'A', accidental: '', solfege: 'La' },
  { letter: 'A', accidental: '#', solfege: 'La♯' },
  { letter: 'B', accidental: '', solfege: 'Si' },
];

const FLAT_SPELLINGS: readonly SpellingSpec[] = [
  { letter: 'C', accidental: '', solfege: 'Do' },
  { letter: 'D', accidental: 'b', solfege: 'Re♭' },
  { letter: 'D', accidental: '', solfege: 'Re' },
  { letter: 'E', accidental: 'b', solfege: 'Mi♭' },
  { letter: 'E', accidental: '', solfege: 'Mi' },
  { letter: 'F', accidental: '', solfege: 'Fa' },
  { letter: 'G', accidental: 'b', solfege: 'Sol♭' },
  { letter: 'G', accidental: '', solfege: 'Sol' },
  { letter: 'A', accidental: 'b', solfege: 'La♭' },
  { letter: 'A', accidental: '', solfege: 'La' },
  { letter: 'B', accidental: 'b', solfege: 'Si♭' },
  { letter: 'B', accidental: '', solfege: 'Si' },
];

/** Standard 6-string guitar (top line = string 1 high E4, bottom = string 6 low E2) */
export const GUITAR_STRINGS: readonly FretboardStringSpec[] = [
  { stringNumber: 1, label: 'E4', openMidi: 64 },
  { stringNumber: 2, label: 'B3', openMidi: 59 },
  { stringNumber: 3, label: 'G3', openMidi: 55 },
  { stringNumber: 4, label: 'D3', openMidi: 50 },
  { stringNumber: 5, label: 'A2', openMidi: 45 },
  { stringNumber: 6, label: 'E2', openMidi: 40 },
];

/** Standard 4-string bass (top line = string 1 G2, bottom = string 4 E1) */
export const BASS_STRINGS: readonly FretboardStringSpec[] = [
  { stringNumber: 1, label: 'G2', openMidi: 43 },
  { stringNumber: 2, label: 'D2', openMidi: 38 },
  { stringNumber: 3, label: 'A1', openMidi: 33 },
  { stringNumber: 4, label: 'E1', openMidi: 28 },
];

export const FRET_COUNT = 12;
export const FRET_MARKERS = new Set([3, 5, 7, 9, 12]);

/** Bottom-line diatonic step for each clef: Treble E4 = 30, Bass G2 = 18 */
export const TREBLE_BOTTOM_STEP = 30;
export const TREBLE_TOP_STEP = 38;
export const TREBLE_MID_STEP = 34;

export const BASS_BOTTOM_STEP = 18;
export const BASS_TOP_STEP = 26;
export const BASS_MID_STEP = 22;

export const MIN_OCTAVE_BOUND = 1;
export const MAX_OCTAVE_BOUND = 6;
export const MIN_SEQUENCE_COUNT = 1;
export const MAX_SEQUENCE_COUNT = 16;
export const MIN_BPM = 40;
export const MAX_BPM = 180;

/** 12-tone equal temperament frequency from MIDI number: f = 440 * 2^((n - 69) / 12) */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** MIDI number for C of a given octave (C4 = 60, C3 = 48, C2 = 36) */
export function octaveToCmidi(octave: number): number {
  return (octave + 1) * 12;
}

function formatAccidentalUnicode(acc: AccidentalSymbol): string {
  if (acc === '#') return '♯';
  if (acc === 'b') return '♭';
  return '';
}

/** Build a complete MusicNote object from a MIDI number and spelling preference */
export function buildNoteFromMidi(
  midi: number,
  preferFlat: boolean,
  uniqueSuffix: string
): MusicNote {
  const pitchClass = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const primarySpec = preferFlat ? FLAT_SPELLINGS[pitchClass] : SHARP_SPELLINGS[pitchClass];
  const altSpec = preferFlat ? SHARP_SPELLINGS[pitchClass] : FLAT_SPELLINGS[pitchClass];

  const accUnicode = formatAccidentalUnicode(primarySpec.accidental);
  const name = `${primarySpec.letter}${primarySpec.accidental}${octave}`;
  const pitchClassDisplay = `${primarySpec.letter}${accUnicode}`;
  const displayName = `${pitchClassDisplay}${octave}`;

  const isAccidental = primarySpec.accidental !== '';
  const enharmonicDisplay = isAccidental
    ? `${altSpec.letter}${formatAccidentalUnicode(altSpec.accidental)}${octave}`
    : null;

  const diatonicStep = octave * 7 + LETTER_INDEX[primarySpec.letter];

  return {
    id: `${midi}-${primarySpec.letter}${primarySpec.accidental}-${uniqueSuffix}`,
    midi,
    pitchClass,
    letter: primarySpec.letter,
    accidental: primarySpec.accidental,
    octave,
    name,
    displayName,
    pitchClassDisplay,
    enharmonicDisplay,
    solfege: primarySpec.solfege,
    frequencyHz: midiToFrequency(midi),
    diatonicStep,
  };
}

/** Return all eligible MIDI pitches in [C{minOctave}, C{maxOctave}] for the given accidental mode */
export function getCandidateMidis(
  accidentalMode: AccidentalMode,
  minOctave: number,
  maxOctave: number
): number[] {
  const lowOct = Math.max(MIN_OCTAVE_BOUND, Math.min(minOctave, maxOctave));
  const highOct = Math.min(MAX_OCTAVE_BOUND, Math.max(minOctave, maxOctave));
  const minMidi = octaveToCmidi(lowOct);
  const maxMidi = octaveToCmidi(highOct);

  const candidates: number[] = [];
  for (let midi = minMidi; midi <= maxMidi; midi++) {
    const pc = ((midi % 12) + 12) % 12;
    if (accidentalMode === 'natural' && !NATURAL_PITCH_CLASSES.has(pc)) {
      continue;
    }
    candidates.push(midi);
  }
  return candidates;
}

/** Decide sharp vs flat spelling for a drawn MIDI pitch */
function shouldUseFlatSpelling(accidentalMode: AccidentalMode, midi: number): boolean {
  const pc = ((midi % 12) + 12) % 12;
  if (NATURAL_PITCH_CLASSES.has(pc)) return false;
  if (accidentalMode === 'flats') return true;
  if (accidentalMode === 'sharps') return false;
  return randomInt(2) === 1;
}

/** Draw one unbiased random note using Web Crypto randomInt */
export function pickRandomNote(
  options: NoteRangeOptions,
  previousMidi: number | null,
  uniqueSuffix: string
): MusicNote {
  const allCandidates = getCandidateMidis(
    options.accidentalMode,
    options.minOctave,
    options.maxOctave
  );
  const pool =
    options.noAdjacentRepeat && previousMidi !== null && allCandidates.length > 1
      ? allCandidates.filter((m) => m !== previousMidi)
      : allCandidates;

  const chosenMidi = pool[randomInt(pool.length)];
  const preferFlat = shouldUseFlatSpelling(options.accidentalMode, chosenMidi);
  return buildNoteFromMidi(chosenMidi, preferFlat, uniqueSuffix);
}

/** Generate a sight-reading sequence of 1–16 random notes */
export function generateNoteSequence(
  count: number,
  options: NoteRangeOptions,
  seedPrefix: string,
  previousLastMidi: number | null = null
): MusicNote[] {
  const safeCount = Math.max(MIN_SEQUENCE_COUNT, Math.min(MAX_SEQUENCE_COUNT, Math.round(count)));
  const sequence: MusicNote[] = [];
  let prev = previousLastMidi;

  for (let i = 0; i < safeCount; i++) {
    const note = pickRandomNote(options, prev, `${seedPrefix}-${i}`);
    sequence.push(note);
    prev = note.midi;
  }

  return sequence;
}

/** Compute staff placement, stem direction, and ledger line steps for a note in a clef */
export function getStaffPlacement(note: MusicNote, clefMode: ClefMode): StaffPlacement {
  const targetStaff: 'treble' | 'bass' =
    clefMode === 'grand' ? (note.midi >= 60 ? 'treble' : 'bass') : clefMode;

  const bottomStep = targetStaff === 'treble' ? TREBLE_BOTTOM_STEP : BASS_BOTTOM_STEP;
  const topStep = targetStaff === 'treble' ? TREBLE_TOP_STEP : BASS_TOP_STEP;
  const midStep = targetStaff === 'treble' ? TREBLE_MID_STEP : BASS_MID_STEP;

  const step = note.diatonicStep;
  const ledgerSteps: number[] = [];

  if (step < bottomStep) {
    for (let s = bottomStep - 2; s >= step; s -= 2) {
      ledgerSteps.push(s);
    }
  } else if (step > topStep) {
    for (let s = topStep + 2; s <= step; s += 2) {
      ledgerSteps.push(s);
    }
  }

  return {
    targetStaff,
    step,
    offsetFromBottomLine: step - bottomStep,
    stemUp: step < midStep,
    ledgerSteps,
  };
}

/** Find matching frets (0–12) on guitar or bass for a given note */
export function getFretPositions(
  note: MusicNote,
  instrument: FretboardInstrument
): FretPosition[] {
  const strings = instrument === 'guitar' ? GUITAR_STRINGS : BASS_STRINGS;
  const exactMatches: FretPosition[] = [];
  const pitchClassMatches: FretPosition[] = [];

  for (const str of strings) {
    const exactFret = note.midi - str.openMidi;
    if (exactFret >= 0 && exactFret <= FRET_COUNT) {
      exactMatches.push({
        stringNumber: str.stringNumber,
        stringLabel: str.label,
        fret: exactFret,
        exactOctave: true,
      });
    } else {
      for (let fret = 0; fret <= FRET_COUNT; fret++) {
        if ((str.openMidi + fret) % 12 === note.pitchClass) {
          pitchClassMatches.push({
            stringNumber: str.stringNumber,
            stringLabel: str.label,
            fret,
            exactOctave: false,
          });
        }
      }
    }
  }

  return exactMatches.length > 0 ? exactMatches : pitchClassMatches;
}
