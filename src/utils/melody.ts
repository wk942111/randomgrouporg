import { randomInt } from '@/utils/random';

export const ROOT_NOTES = [
  'C',
  'C#',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

export type RootNote = (typeof ROOT_NOTES)[number];

export const SCALE_IDS = [
  'major',
  'minor',
  'majorPentatonic',
  'minorPentatonic',
  'dorian',
  'mixolydian',
  'blues',
  'harmonicMinor',
] as const;

export type ScaleId = (typeof SCALE_IDS)[number];

export const BAR_OPTIONS = [2, 4, 8] as const;
export type BarCount = (typeof BAR_OPTIONS)[number];

export const RANGE_OPTIONS = ['narrow', 'medium', 'wide'] as const;
export type MelodyRange = (typeof RANGE_OPTIONS)[number];

export const DENSITY_OPTIONS = ['sparse', 'balanced', 'dense'] as const;
export type RhythmDensity = (typeof DENSITY_OPTIONS)[number];

export const TIMBRE_OPTIONS = ['piano', 'electricPiano', 'square', 'pluck'] as const;
export type TimbreId = (typeof TIMBRE_OPTIONS)[number];

export interface ScaleDefinition {
  id: ScaleId;
  intervals: readonly number[];
  degrees: readonly string[];
  chordDegrees: readonly number[];
  useFlats?: boolean;
}

export const SCALES: Record<ScaleId, ScaleDefinition> = {
  major: {
    id: 'major',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    chordDegrees: [0, 2, 4],
  },
  minor: {
    id: 'minor',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    degrees: ['1', '2', '♭3', '4', '5', '♭6', '♭7'],
    chordDegrees: [0, 2, 4],
    useFlats: true,
  },
  majorPentatonic: {
    id: 'majorPentatonic',
    intervals: [0, 2, 4, 7, 9],
    degrees: ['1', '2', '3', '5', '6'],
    chordDegrees: [0, 2, 3],
  },
  minorPentatonic: {
    id: 'minorPentatonic',
    intervals: [0, 3, 5, 7, 10],
    degrees: ['1', '♭3', '4', '5', '♭7'],
    chordDegrees: [0, 1, 3],
    useFlats: true,
  },
  dorian: {
    id: 'dorian',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    degrees: ['1', '2', '♭3', '4', '5', '6', '♭7'],
    chordDegrees: [0, 2, 4],
    useFlats: true,
  },
  mixolydian: {
    id: 'mixolydian',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    degrees: ['1', '2', '3', '4', '5', '6', '♭7'],
    chordDegrees: [0, 2, 4],
  },
  blues: {
    id: 'blues',
    intervals: [0, 3, 5, 6, 7, 10],
    degrees: ['1', '♭3', '4', '♭5', '5', '♭7'],
    chordDegrees: [0, 1, 4],
    useFlats: true,
  },
  harmonicMinor: {
    id: 'harmonicMinor',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    degrees: ['1', '2', '♭3', '4', '5', '♭6', '7'],
    chordDegrees: [0, 2, 4],
    useFlats: true,
  },
};

export const STEPS_PER_BAR = 8; // 8 eighth-note subdivisions in 4/4 time

export interface MelodyConfig {
  root: RootNote;
  scale: ScaleId;
  bars: BarCount;
  bpm: number;
  range: MelodyRange;
  density: RhythmDensity;
  timbre: TimbreId;
}

export interface MelodyNote {
  id: string;
  bar: number;
  step: number;
  stepInBar: number;
  durationSteps: number;
  midi: number;
  noteName: string;
  degree: string;
  velocity: number;
}

export interface MelodyPhrase {
  config: MelodyConfig;
  notes: MelodyNote[];
  pitchPool: number[]; // ascending MIDI pitches in scale range
}

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

const FLAT_ROOTS = new Set<RootNote>(['F', 'Bb', 'Eb', 'Ab']);

export function getRootSemitone(root: RootNote): number {
  return ROOT_NOTES.indexOf(root);
}

export function shouldUseFlats(root: RootNote, scale: ScaleId): boolean {
  if (root === 'C#' || root === 'F#') return false;
  if (FLAT_ROOTS.has(root)) return true;
  return Boolean(SCALES[scale].useFlats && (root === 'C' || root === 'D' || root === 'G'));
}

export function midiToNoteName(midi: number, preferFlats = false): string {
  const pitchClass = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const names = preferFlats ? FLAT_NAMES : SHARP_NAMES;
  return `${names[pitchClass]}${octave}`;
}

export function isBlackKey(midi: number): boolean {
  const pc = ((midi % 12) + 12) % 12;
  return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function buildPitchPool(root: RootNote, scaleId: ScaleId, range: MelodyRange): number[] {
  const rootSemitone = getRootSemitone(root);
  // Keep starting tonic in comfortable middle register (G#3..G4)
  const baseMidi = rootSemitone >= 8 ? 48 + rootSemitone : 60 + rootSemitone;
  const spanSemitones = range === 'narrow' ? 12 : range === 'medium' ? 19 : 24;
  const maxMidi = baseMidi + spanSemitones;
  const scale = SCALES[scaleId];

  const pool: number[] = [];
  for (let midi = baseMidi; midi <= maxMidi; midi++) {
    const rel = ((midi - baseMidi) % 12 + 12) % 12;
    if (scale.intervals.includes(rel)) {
      pool.push(midi);
    }
  }
  return pool;
}

export function getScaleDegree(midi: number, root: RootNote, scaleId: ScaleId): string {
  const rootSemitone = getRootSemitone(root);
  const rel = ((midi - rootSemitone) % 12 + 12) % 12;
  const scale = SCALES[scaleId];
  const idx = scale.intervals.indexOf(rel);
  return idx >= 0 ? scale.degrees[idx] : '?';
}

function weightedPickIndex(weights: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < weights.length; i++) {
    total += Math.max(0, Math.round(weights[i]));
  }
  if (total <= 0) return 0;
  let roll = randomInt(total);
  for (let i = 0; i < weights.length; i++) {
    const w = Math.max(0, Math.round(weights[i]));
    if (roll < w) return i;
    roll -= w;
  }
  return weights.length - 1;
}

function pickBarRhythm(
  density: RhythmDensity,
  isFirstBar: boolean,
  isLastBar: boolean
): Array<{ stepInBar: number; durationSteps: number }> {
  const slots: Array<{ stepInBar: number; durationSteps: number }> = [];
  let cursor = 0;

  const restPercent = density === 'sparse' ? 26 : density === 'balanced' ? 14 : 6;

  while (cursor < STEPS_PER_BAR) {
    const remaining = STEPS_PER_BAR - cursor;
    const isStrongBeat = cursor === 0 || cursor === 4;
    const mustPlaceNote = (isFirstBar && cursor === 0) || (isLastBar && cursor === 0);

    // Optional rest on non-essential slots
    if (!mustPlaceNote && remaining > 1) {
      const effectiveRestChance = isStrongBeat ? Math.floor(restPercent / 3) : restPercent;
      if (randomInt(100) < effectiveRestChance) {
        cursor += 1;
        continue;
      }
    }

    // Cadential ending on final bar
    if (isLastBar && remaining <= 4 && cursor >= 4) {
      const dur = remaining >= 2 ? remaining : 1;
      slots.push({ stepInBar: cursor, durationSteps: dur });
      break;
    }

    const candidates: number[] = [];
    const weights: number[] = [];

    if (remaining >= 1) {
      candidates.push(1);
      weights.push(density === 'dense' ? 56 : density === 'balanced' ? 36 : 16);
    }
    if (remaining >= 2) {
      candidates.push(2);
      weights.push(density === 'dense' ? 34 : density === 'balanced' ? 44 : 40);
    }
    if (remaining >= 3 && (cursor % 2 === 0 || density !== 'dense')) {
      candidates.push(3);
      weights.push(density === 'dense' ? 8 : density === 'balanced' ? 14 : 24);
    }
    if (remaining >= 4 && cursor % 4 === 0) {
      candidates.push(4);
      weights.push(density === 'dense' ? 2 : density === 'balanced' ? 6 : 20);
    }

    const durationSteps = candidates[weightedPickIndex(weights)] ?? 1;
    slots.push({ stepInBar: cursor, durationSteps });
    cursor += durationSteps;
  }

  if (slots.length === 0) {
    slots.push({ stepInBar: 0, durationSteps: 4 });
  }

  return slots;
}

/**
 * First-order stepwise-weighted Markov melody generator powered by Web Crypto randomInt.
 */
export function generateMelody(
  config: MelodyConfig,
  existingNotes: readonly MelodyNote[] = [],
  lockedBars: ReadonlySet<number> = new Set()
): MelodyPhrase {
  const pitchPool = buildPitchPool(config.root, config.scale, config.range);
  const scale = SCALES[config.scale];
  const rootSemitone = getRootSemitone(config.root);
  const preferFlats = shouldUseFlats(config.root, config.scale);

  const notes: MelodyNote[] = [];
  const centerIdx = Math.floor(pitchPool.length / 2);

  // Pick initial starting index on a chord tone in the lower-middle register
  const startWeights = pitchPool.map((midi, idx) => {
    const rel = ((midi - rootSemitone) % 12 + 12) % 12;
    const degIdx = scale.intervals.indexOf(rel);
    let w = degIdx === 0 ? 45 : scale.chordDegrees.includes(degIdx) ? 28 : 8;
    const distFromLowMid = Math.abs(idx - Math.floor(pitchPool.length * 0.35));
    w = Math.max(2, Math.round(w * (1 / (1 + distFromLowMid * 0.25))));
    return w;
  });

  let prevIdx = weightedPickIndex(startWeights);

  for (let bar = 0; bar < config.bars; bar++) {
    if (lockedBars.has(bar)) {
      const kept = existingNotes.filter((n) => n.bar === bar);
      if (kept.length > 0) {
        for (const n of kept) {
          notes.push(n);
        }
        const lastKept = kept[kept.length - 1];
        const foundIdx = pitchPool.indexOf(lastKept.midi);
        if (foundIdx >= 0) {
          prevIdx = foundIdx;
        }
        continue;
      }
    }

    const isFirstBar = bar === 0;
    const isLastBar = bar === config.bars - 1;
    const isHalfCadenceBar = config.bars >= 4 && bar === config.bars / 2 - 1;
    const slots = pickBarRhythm(config.density, isFirstBar, isLastBar);

    for (let sIdx = 0; sIdx < slots.length; sIdx++) {
      const slot = slots[sIdx];
      const isVeryFirstNote = isFirstBar && sIdx === 0;
      const isVeryLastNote = isLastBar && sIdx === slots.length - 1;
      const isHalfCadenceNote = isHalfCadenceBar && sIdx === slots.length - 1;
      const isStrongBeat = slot.stepInBar === 0 || slot.stepInBar === 4;

      let chosenIdx: number;

      if (isVeryFirstNote) {
        chosenIdx = prevIdx;
      } else {
        const transitionWeights = pitchPool.map((midi, idx) => {
          const dist = Math.abs(idx - prevIdx);
          let w: number;
          if (dist === 0) w = 12;
          else if (dist === 1) w = 46;
          else if (dist === 2) w = 24;
          else if (dist === 3) w = 10;
          else if (dist === 4) w = 5;
          else w = 2;

          const rel = ((midi - rootSemitone) % 12 + 12) % 12;
          const degIdx = scale.intervals.indexOf(rel);

          // Strong-beat chord tone affinity
          if (isStrongBeat && scale.chordDegrees.includes(degIdx)) {
            w = Math.round(w * 2.2);
          }

          // Gentle gravitational pull toward center of range
          const centerDist = Math.abs(idx - centerIdx);
          if (centerDist > pitchPool.length * 0.38) {
            w = Math.max(1, Math.round(w * 0.65));
          }

          // Half-cadence breath toward dominant or mediant
          if (isHalfCadenceNote) {
            const dominantDeg = scale.chordDegrees[scale.chordDegrees.length - 1] ?? 0;
            if (degIdx === dominantDeg || degIdx === scale.chordDegrees[1]) {
              w = Math.round(w * 2.6);
            }
          }

          // Final cadence resolves cleanly toward tonic (or fifth)
          if (isVeryLastNote) {
            const dominantDeg = scale.chordDegrees[scale.chordDegrees.length - 1] ?? 0;
            if (degIdx === 0) {
              w = Math.round(w * 7.5);
            } else if (degIdx === dominantDeg) {
              w = Math.round(w * 2.2);
            } else {
              w = Math.max(1, Math.round(w * 0.35));
            }
          }

          return w;
        });

        chosenIdx = weightedPickIndex(transitionWeights);
      }

      const midi = pitchPool[chosenIdx];
      const globalStep = bar * STEPS_PER_BAR + slot.stepInBar;
      const velocity =
        slot.stepInBar === 0 ? 104 : slot.stepInBar === 4 ? 94 : slot.stepInBar % 2 === 0 ? 84 : 76;

      notes.push({
        id: `n-${bar}-${slot.stepInBar}-${midi}`,
        bar,
        step: globalStep,
        stepInBar: slot.stepInBar,
        durationSteps: slot.durationSteps,
        midi,
        noteName: midiToNoteName(midi, preferFlats),
        degree: getScaleDegree(midi, config.root, config.scale),
        velocity,
      });

      prevIdx = chosenIdx;
    }
  }

  return { config, notes, pitchPool };
}

/**
 * Deterministic starter phrase for SSR-safe initial hydration (no random divergence).
 */
export function createStarterMelody(config: MelodyConfig): MelodyPhrase {
  const pitchPool = buildPitchPool(config.root, config.scale, config.range);
  const preferFlats = shouldUseFlats(config.root, config.scale);

  const pattern: Array<{ bar: number; stepInBar: number; dur: number; poolOffset: number }> = [
    { bar: 0, stepInBar: 0, dur: 2, poolOffset: 0 },
    { bar: 0, stepInBar: 2, dur: 2, poolOffset: 2 },
    { bar: 0, stepInBar: 4, dur: 2, poolOffset: 4 },
    { bar: 0, stepInBar: 6, dur: 2, poolOffset: 3 },
    { bar: 1, stepInBar: 0, dur: 2, poolOffset: 4 },
    { bar: 1, stepInBar: 2, dur: 1, poolOffset: 5 },
    { bar: 1, stepInBar: 3, dur: 1, poolOffset: 4 },
    { bar: 1, stepInBar: 4, dur: 4, poolOffset: 2 },
    { bar: 2, stepInBar: 0, dur: 2, poolOffset: 3 },
    { bar: 2, stepInBar: 2, dur: 2, poolOffset: 4 },
    { bar: 2, stepInBar: 4, dur: 2, poolOffset: 5 },
    { bar: 2, stepInBar: 6, dur: 2, poolOffset: 4 },
    { bar: 3, stepInBar: 0, dur: 2, poolOffset: 2 },
    { bar: 3, stepInBar: 2, dur: 2, poolOffset: 1 },
    { bar: 3, stepInBar: 4, dur: 4, poolOffset: 0 },
  ];

  const notes: MelodyNote[] = pattern
    .filter((item) => item.bar < config.bars)
    .map((item) => {
      const clampedIdx = Math.min(item.poolOffset, Math.max(0, pitchPool.length - 1));
      const midi = pitchPool[clampedIdx];
      return {
        id: `starter-${item.bar}-${item.stepInBar}-${midi}`,
        bar: item.bar,
        step: item.bar * STEPS_PER_BAR + item.stepInBar,
        stepInBar: item.stepInBar,
        durationSteps: item.dur,
        midi,
        noteName: midiToNoteName(midi, preferFlats),
        degree: getScaleDegree(midi, config.root, config.scale),
        velocity: item.stepInBar === 0 ? 104 : item.stepInBar === 4 ? 92 : 82,
      };
    });

  return { config, notes, pitchPool };
}

function encodeVlq(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes: number[] = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function encodeAscii(text: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    out.push(text.charCodeAt(i) & 0x7f);
  }
  return out;
}

function uint16BE(val: number): [number, number] {
  return [(val >> 8) & 0xff, val & 0xff];
}

function uint32BE(val: number): [number, number, number, number] {
  return [(val >>> 24) & 0xff, (val >>> 16) & 0xff, (val >>> 8) & 0xff, val & 0xff];
}

const TIMBRE_GM_PROGRAM: Record<TimbreId, number> = {
  piano: 0, // Acoustic Grand Piano
  electricPiano: 4, // Electric Piano 1
  square: 80, // Lead 1 (square)
  pluck: 24, // Acoustic Guitar (nylon)
};

/**
 * Pure client-side Standard MIDI File (SMF Type 0) binary encoder.
 */
export function exportMelodyToMidi(notes: readonly MelodyNote[], config: MelodyConfig): Uint8Array {
  const ticksPerQuarter = 480;
  const ticksPerStep = ticksPerQuarter / 2; // 240 ticks per eighth-note step
  const usPerQuarter = Math.round(60_000_000 / Math.max(40, Math.min(240, config.bpm)));

  const trackBytes: number[] = [];

  // Track Name meta event
  const trackName = encodeAscii(`RandomGroup ${config.root} ${config.scale}`);
  trackBytes.push(0x00, 0xff, 0x03, ...encodeVlq(trackName.length), ...trackName);

  // Time Signature: 4/4
  trackBytes.push(0x00, 0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08);

  // Tempo meta event
  trackBytes.push(
    0x00,
    0xff,
    0x51,
    0x03,
    (usPerQuarter >> 16) & 0xff,
    (usPerQuarter >> 8) & 0xff,
    usPerQuarter & 0xff
  );

  // Program change on channel 0
  const gmProgram = TIMBRE_GM_PROGRAM[config.timbre] ?? 0;
  trackBytes.push(0x00, 0xc0, gmProgram);

  interface MidiEvent {
    tick: number;
    order: number; // 0 = Note Off, 1 = Note On
    bytes: number[];
  }

  const events: MidiEvent[] = [];
  for (const note of notes) {
    const startTick = note.step * ticksPerStep;
    const rawEndTick = (note.step + note.durationSteps) * ticksPerStep;
    const endTick = Math.max(startTick + 30, rawEndTick - 12);
    const pitch = Math.max(0, Math.min(127, note.midi));
    const vel = Math.max(1, Math.min(127, note.velocity));

    events.push({ tick: startTick, order: 1, bytes: [0x90, pitch, vel] });
    events.push({ tick: endTick, order: 0, bytes: [0x80, pitch, 0x00] });
  }

  events.sort((a, b) => (a.tick !== b.tick ? a.tick - b.tick : a.order - b.order));

  let lastTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - lastTick);
    trackBytes.push(...encodeVlq(delta), ...ev.bytes);
    lastTick = ev.tick;
  }

  // End of Track meta event
  trackBytes.push(0x00, 0xff, 0x2f, 0x00);

  const header: number[] = [
    ...encodeAscii('MThd'),
    ...uint32BE(6),
    ...uint16BE(0), // SMF Type 0
    ...uint16BE(1), // 1 track
    ...uint16BE(ticksPerQuarter),
  ];

  const trackChunk: number[] = [
    ...encodeAscii('MTrk'),
    ...uint32BE(trackBytes.length),
    ...trackBytes,
  ];

  return new Uint8Array([...header, ...trackChunk]);
}

const ABC_SHARP_PC = ['C', '^C', 'D', '^D', 'E', 'F', '^F', 'G', '^G', 'A', '^A', 'B'] as const;
const ABC_FLAT_PC = ['C', '_D', 'D', '_E', 'E', 'F', '_G', 'G', '_A', 'A', '_B', 'B'] as const;

function midiToAbcPitch(midi: number, preferFlats: boolean): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const baseToken = (preferFlats ? ABC_FLAT_PC : ABC_SHARP_PC)[pc];

  // In ABC notation: C4 = C, C5 = c, C3 = C,, C6 = c'
  if (octave <= 4) {
    const commas = ','.repeat(Math.max(0, 4 - octave));
    return `${baseToken}${commas}`;
  }
  const lowered = baseToken.replace(/[A-G]/, (ch) => ch.toLowerCase());
  const apostrophes = "'".repeat(Math.max(0, octave - 5));
  return `${lowered}${apostrophes}`;
}

/**
 * Pure client-side ABC 2.1 notation serializer.
 */
export function exportMelodyToAbc(notes: readonly MelodyNote[], config: MelodyConfig): string {
  const preferFlats = shouldUseFlats(config.root, config.scale);
  const barStrings: string[] = [];

  for (let bar = 0; bar < config.bars; bar++) {
    const barNotes = notes
      .filter((n) => n.bar === bar)
      .sort((a, b) => a.stepInBar - b.stepInBar);

    const tokens: string[] = [];
    let cursor = 0;

    for (const note of barNotes) {
      if (note.stepInBar > cursor) {
        const restLen = note.stepInBar - cursor;
        tokens.push(restLen === 1 ? 'z' : `z${restLen}`);
      }
      const pitch = midiToAbcPitch(note.midi, preferFlats);
      tokens.push(note.durationSteps === 1 ? pitch : `${pitch}${note.durationSteps}`);
      cursor = note.stepInBar + note.durationSteps;
    }

    if (cursor < STEPS_PER_BAR) {
      const restLen = STEPS_PER_BAR - cursor;
      tokens.push(restLen === 1 ? 'z' : `z${restLen}`);
    }

    barStrings.push(tokens.join(' '));
  }

  const lines: string[] = [
    'X:1',
    `T:Melody (${config.root} ${config.scale})`,
    'M:4/4',
    'L:1/8',
    `Q:1/4=${config.bpm}`,
    'K:C',
  ];

  // Format 4 bars per staff line for clean readability
  for (let i = 0; i < barStrings.length; i += 4) {
    const chunk = barStrings.slice(i, i + 4);
    const isFinalLine = i + 4 >= barStrings.length;
    lines.push(`${chunk.join(' | ')} ${isFinalLine ? '|]' : '|'}`);
  }

  return lines.join('\n');
}

export function formatSequenceText(notes: readonly MelodyNote[], bars: number): string {
  const rows: string[] = [];
  for (let bar = 0; bar < bars; bar++) {
    const barNotes = notes.filter((n) => n.bar === bar);
    if (barNotes.length === 0) continue;
    const names = barNotes.map((n) => n.noteName).join('–');
    const degs = barNotes.map((n) => n.degree).join('–');
    rows.push(`Bar ${bar + 1}: ${names} (${degs})`);
  }
  return rows.join('\n');
}
