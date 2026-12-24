'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  BASS_STRINGS,
  FRET_COUNT,
  FRET_MARKERS,
  GUITAR_STRINGS,
  MAX_BPM,
  MAX_OCTAVE_BOUND,
  MAX_SEQUENCE_COUNT,
  MIN_BPM,
  MIN_OCTAVE_BOUND,
  MIN_SEQUENCE_COUNT,
  buildNoteFromMidi,
  generateNoteSequence,
  getCandidateMidis,
  getFretPositions,
  getStaffPlacement,
  pickRandomNote,
  type AccidentalMode,
  type ClefMode,
  type FretboardInstrument,
  type MusicNote,
} from '@/utils/musicNotes';

type BeatsPerNote = '1' | '2' | '4';

interface WebAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const DEFAULT_NOTE = buildNoteFromMidi(69, false, 'init-a4');

/** Clean vector SVG Treble Clef (G-clef) positioned around the G4 line (y = bottomY - 2*stepPx) */
function TrebleClefGlyph({ x, bottomY, stepPx }: { x: number; bottomY: number; stepPx: number }) {
  const gLineY = bottomY - 2 * stepPx;
  const scale = stepPx / 6;
  return (
    <g
      transform={`translate(${x}, ${gLineY}) scale(${scale})`}
      fill="none"
      stroke="#1F2937"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Spiral loop centering on G4 */}
      <path d="M 3 5 C -4 5 -7 -1 -3 -5 C 2 -9 9 -4 8 3 C 7 11 -4 13 -9 6 C -13 -1 -9 -14 2 -23 C 7 -28 8 -37 3 -39 C -2 -40 -4 -31 -2 -18 L 3 22 C 4 27 0 30 -4 28 C -7 26 -6 22 -3 22" />
      <circle cx={-3.5} cy={24.5} r={1.8} fill="#1F2937" stroke="none" />
    </g>
  );
}

/** Clean vector SVG Bass Clef (F-clef) with two dots straddling the F3 line (offset 6 = 4th line) */
function BassClefGlyph({ x, bottomY, stepPx }: { x: number; bottomY: number; stepPx: number }) {
  const fLineY = bottomY - 6 * stepPx;
  const scale = stepPx / 6;
  return (
    <g transform={`translate(${x}, ${fLineY}) scale(${scale})`} aria-hidden="true">
      <circle cx={-6} cy={0} r={3.2} fill="#1F2937" />
      <path
        d="M -7 -1 C -7 -11 6 -13 9 -4 C 12 6 3 17 -9 22"
        fill="none"
        stroke="#1F2937"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <circle cx={15} cy={-5.5} r={2} fill="#1F2937" />
      <circle cx={15} cy={5.5} r={2} fill="#1F2937" />
    </g>
  );
}

interface StaffSvgProps {
  notes: readonly MusicNote[];
  activeIndex: number;
  clefMode: ClefMode;
  ariaLabel: string;
  onSelectNote: (index: number) => void;
}

function MusicStaffSvg({ notes, activeIndex, clefMode, ariaLabel, onSelectNote }: StaffSvgProps) {
  const stepPx = 6.5;
  const lineGap = stepPx * 2; // 13px between adjacent staff lines
  const clefAreaWidth = 68;
  const rightPadding = 26;
  const noteSpacing = notes.length === 1 ? 120 : notes.length <= 4 ? 76 : 56;
  const viewWidth = Math.max(
    280,
    clefAreaWidth + notes.length * noteSpacing + rightPadding
  );

  // Compute vertical bounds dynamically so extreme ledger lines never clip
  const isGrand = clefMode === 'grand';
  const placements = notes.map((n) => getStaffPlacement(n, clefMode));

  const trebleOffsets = placements
    .filter((p) => p.targetStaff === 'treble')
    .map((p) => p.offsetFromBottomLine);
  const bassOffsets = placements
    .filter((p) => p.targetStaff === 'bass')
    .map((p) => p.offsetFromBottomLine);

  const maxTopOffset = isGrand
    ? Math.max(10, ...(trebleOffsets.length > 0 ? trebleOffsets : [8]))
    : Math.max(10, ...placements.map((p) => p.offsetFromBottomLine));

  const minBottomOffset = isGrand
    ? Math.min(-2, ...(bassOffsets.length > 0 ? bassOffsets : [0]))
    : Math.min(-2, ...placements.map((p) => p.offsetFromBottomLine));

  const topMargin = 22 + Math.max(0, maxTopOffset - 8) * stepPx;
  const trebleTopY = topMargin;
  const trebleBottomY = trebleTopY + 4 * lineGap;

  const grandGap = 58;
  const bassTopY = isGrand ? trebleBottomY + grandGap : topMargin;
  const bassBottomY = bassTopY + 4 * lineGap;

  const lowestStaffBottomY = isGrand ? bassBottomY : trebleBottomY;
  const bottomMargin = 26 + Math.max(0, -minBottomOffset) * stepPx;
  const viewHeight = lowestStaffBottomY + bottomMargin;

  const staffStartX = 16;
  const staffEndX = viewWidth - 14;

  const renderFiveLines = (topY: number, keyPrefix: string) =>
    [0, 1, 2, 3, 4].map((lineIdx) => {
      const y = topY + lineIdx * lineGap;
      return (
        <line
          key={`${keyPrefix}-line-${lineIdx}`}
          x1={staffStartX}
          x2={staffEndX}
          y1={y}
          y2={y}
          stroke="#9CA3AF"
          strokeWidth={1.1}
        />
      );
    });

  return (
    <div dir="ltr" className="w-full overflow-x-auto rounded-xl border border-neutral-200 bg-white p-2 sm:p-3">
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className="mx-auto block h-auto"
        style={{ minWidth: notes.length > 4 ? `${Math.min(viewWidth, 720)}px` : '260px', maxWidth: '100%' }}
      >
        {/* Left barline & optional grand-staff bracket */}
        <line
          x1={staffStartX}
          x2={staffStartX}
          y1={trebleTopY}
          y2={isGrand ? bassBottomY : trebleBottomY}
          stroke="#374151"
          strokeWidth={isGrand ? 2.2 : 1.5}
        />
        {isGrand && (
          <path
            d={`M ${staffStartX - 2} ${trebleTopY} Q ${staffStartX - 11} ${(trebleTopY + bassBottomY) / 2 - 14} ${staffStartX - 5} ${(trebleTopY + bassBottomY) / 2} Q ${staffStartX - 11} ${(trebleTopY + bassBottomY) / 2 + 14} ${staffStartX - 2} ${bassBottomY}`}
            fill="none"
            stroke="#1F2937"
            strokeWidth={1.8}
          />
        )}
        {/* Right double barline */}
        <line
          x1={staffEndX - 4}
          x2={staffEndX - 4}
          y1={trebleTopY}
          y2={isGrand ? bassBottomY : trebleBottomY}
          stroke="#6B7280"
          strokeWidth={1.1}
        />
        <line
          x1={staffEndX}
          x2={staffEndX}
          y1={trebleTopY}
          y2={isGrand ? bassBottomY : trebleBottomY}
          stroke="#374151"
          strokeWidth={2.2}
        />

        {/* Staff lines & clefs */}
        {(clefMode === 'treble' || isGrand) && (
          <>
            {renderFiveLines(trebleTopY, 'treble')}
            <TrebleClefGlyph x={staffStartX + 24} bottomY={trebleBottomY} stepPx={stepPx} />
          </>
        )}
        {(clefMode === 'bass' || isGrand) && (
          <>
            {renderFiveLines(bassTopY, 'bass')}
            <BassClefGlyph x={staffStartX + 24} bottomY={bassBottomY} stepPx={stepPx} />
          </>
        )}

        {/* Notes */}
        {notes.map((note, idx) => {
          const placement = placements[idx];
          const staffBottomY = placement.targetStaff === 'treble' ? trebleBottomY : bassBottomY;
          const baseStep = placement.targetStaff === 'treble' ? 30 : 18;
          const noteY = staffBottomY - placement.offsetFromBottomLine * stepPx;
          const noteX =
            notes.length === 1
              ? Math.max(clefAreaWidth + 70, viewWidth / 2 + 12)
              : clefAreaWidth + idx * noteSpacing + noteSpacing * 0.5;
          const isActive = idx === activeIndex;
          const fillColor = isActive ? '#2563EB' : '#111827';
          const stemX = placement.stemUp ? noteX + 7.2 : noteX - 7.2;
          const stemY2 = placement.stemUp ? noteY - 34 : noteY + 34;

          return (
            <g
              key={note.id}
              onClick={() => onSelectNote(idx)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={note.displayName}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNote(idx);
                }
              }}
            >
              {/* Active highlight halo */}
              {isActive && (
                <circle
                  cx={noteX}
                  cy={noteY}
                  r={15}
                  fill="#DBEAFE"
                  opacity={0.75}
                />
              )}

              {/* Ledger lines */}
              {placement.ledgerSteps.map((ledgerStep) => {
                const ly = staffBottomY - (ledgerStep - baseStep) * stepPx;
                return (
                  <line
                    key={`${note.id}-ledger-${ledgerStep}`}
                    x1={noteX - 13}
                    x2={noteX + 13}
                    y1={ly}
                    y2={ly}
                    stroke={isActive ? '#2563EB' : '#374151'}
                    strokeWidth={1.35}
                  />
                );
              })}

              {/* Accidental glyph */}
              {note.accidental !== '' && (
                <text
                  x={noteX - 16}
                  y={noteY + 5}
                  fontSize={18}
                  fontWeight={700}
                  fill={fillColor}
                  textAnchor="middle"
                  style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                >
                  {note.accidental === '#' ? '♯' : '♭'}
                </text>
              )}

              {/* Notehead (classic slanted oval) */}
              <ellipse
                cx={noteX}
                cy={noteY}
                rx={8.2}
                ry={5.8}
                transform={`rotate(-18 ${noteX} ${noteY})`}
                fill={fillColor}
              />

              {/* Stem */}
              <line
                x1={stemX}
                x2={stemX}
                y1={noteY}
                y2={stemY2}
                stroke={fillColor}
                strokeWidth={1.7}
                strokeLinecap="round"
              />

              {/* Sequence index label for multi-note view */}
              {notes.length > 1 && (
                <text
                  x={noteX}
                  y={viewHeight - 6}
                  fontSize={10}
                  fontWeight={isActive ? 700 : 500}
                  fill={isActive ? '#2563EB' : '#6B7280'}
                  textAnchor="middle"
                >
                  {idx + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface FretboardSvgProps {
  note: MusicNote;
  instrument: FretboardInstrument;
  ariaLabel: string;
}

function FretboardSvg({ note, instrument, ariaLabel }: FretboardSvgProps) {
  const strings = instrument === 'guitar' ? GUITAR_STRINGS : BASS_STRINGS;
  const positions = getFretPositions(note, instrument);
  const posMap = new Map<string, boolean>();
  for (const p of positions) {
    posMap.set(`${p.stringNumber}-${p.fret}`, p.exactOctave);
  }

  const leftLabelW = 40;
  const nutX = leftLabelW + 24;
  const fretWidth = 44;
  const width = nutX + FRET_COUNT * fretWidth + 16;
  const rowHeight = instrument === 'guitar' ? 24 : 30;
  const topPad = 24;
  const bottomPad = 26;
  const height = topPad + (strings.length - 1) * rowHeight + bottomPad;

  const frets = Array.from({ length: FRET_COUNT + 1 }, (_, i) => i);

  return (
    <div dir="ltr" className="w-full overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50/70 p-2 sm:p-3">
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block h-auto"
        style={{ minWidth: '520px', maxWidth: '100%' }}
      >
        {/* Neck background */}
        <rect
          x={nutX}
          y={topPad - 10}
          width={FRET_COUNT * fretWidth}
          height={(strings.length - 1) * rowHeight + 20}
          rx={6}
          fill="#FFFBEB"
          stroke="#E5E7EB"
          strokeWidth={1}
        />

        {/* Nut */}
        <line
          x1={nutX}
          x2={nutX}
          y1={topPad - 10}
          y2={topPad + (strings.length - 1) * rowHeight + 10}
          stroke="#1F2937"
          strokeWidth={4}
        />

        {/* Fret wires & position inlays */}
        {frets.slice(1).map((fret) => {
          const x = nutX + fret * fretWidth;
          const centerX = x - fretWidth / 2;
          const midY = topPad + ((strings.length - 1) * rowHeight) / 2;
          const isDouble = fret === 12;
          return (
            <g key={`fret-${fret}`}>
              <line
                x1={x}
                x2={x}
                y1={topPad - 10}
                y2={topPad + (strings.length - 1) * rowHeight + 10}
                stroke="#D1D5DB"
                strokeWidth={1.3}
              />
              {FRET_MARKERS.has(fret) && !isDouble && (
                <circle cx={centerX} cy={midY} r={4} fill="#E5E7EB" />
              )}
              {isDouble && (
                <>
                  <circle cx={centerX} cy={midY - rowHeight * 0.75} r={3.8} fill="#D1D5DB" />
                  <circle cx={centerX} cy={midY + rowHeight * 0.75} r={3.8} fill="#D1D5DB" />
                </>
              )}
              <text
                x={centerX}
                y={height - 6}
                fontSize={11}
                fontWeight={FRET_MARKERS.has(fret) ? 700 : 500}
                fill={FRET_MARKERS.has(fret) ? '#374151' : '#9CA3AF'}
                textAnchor="middle"
              >
                {fret}
              </text>
            </g>
          );
        })}

        {/* Open string label "0" */}
        <text x={nutX - 13} y={height - 6} fontSize={11} fontWeight={600} fill="#6B7280" textAnchor="middle">
          0
        </text>

        {/* Strings & highlighted note dots */}
        {strings.map((str, idx) => {
          const y = topPad + idx * rowHeight;
          const thickness = 1.1 + idx * 0.32;
          return (
            <g key={`str-${str.stringNumber}`}>
              <text
                x={leftLabelW - 4}
                y={y + 4}
                fontSize={11}
                fontWeight={600}
                fill="#4B5563"
                textAnchor="end"
              >
                {str.label}
              </text>
              <line
                x1={nutX}
                x2={nutX + FRET_COUNT * fretWidth}
                y1={y}
                y2={y}
                stroke="#6B7280"
                strokeWidth={thickness}
              />
              {frets.map((fret) => {
                const match = posMap.get(`${str.stringNumber}-${fret}`);
                if (match === undefined) return null;
                const cx = fret === 0 ? nutX - 13 : nutX + (fret - 0.5) * fretWidth;
                return (
                  <g key={`dot-${str.stringNumber}-${fret}`}>
                    <circle
                      cx={cx}
                      cy={y}
                      r={9.5}
                      fill={match ? '#2563EB' : '#FFFFFF'}
                      stroke="#2563EB"
                      strokeWidth={2}
                    />
                    <text
                      x={cx}
                      y={y + 3.5}
                      fontSize={9.5}
                      fontWeight={700}
                      fill={match ? '#FFFFFF' : '#1D4ED8'}
                      textAnchor="middle"
                    >
                      {note.pitchClassDisplay}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function RandomNoteGenerator() {
  const t = useTranslations('tools.randomNoteGenerator.ui');

  const [accidentalMode, setAccidentalMode] = useState<AccidentalMode>('all');
  const [clefMode, setClefMode] = useState<ClefMode>('treble');
  const [instrument, setInstrument] = useState<FretboardInstrument>('guitar');
  const [minOctave, setMinOctave] = useState<number>(3);
  const [maxOctave, setMaxOctave] = useState<number>(5);
  const [sequenceCount, setSequenceCount] = useState<number>(1);
  const [noAdjacentRepeat, setNoAdjacentRepeat] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [metronomeClick, setMetronomeClick] = useState<boolean>(true);
  const [bpm, setBpm] = useState<number>(72);
  const [beatsPerNote, setBeatsPerNote] = useState<BeatsPerNote>('4');

  const [sequence, setSequence] = useState<MusicNote[]>([DEFAULT_NOTE]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isAutoRunning, setIsAutoRunning] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const drawCounterRef = useRef<number>(1);
  const lastMidiRef = useRef<number | null>(DEFAULT_NOTE.midi);
  const beatCounterRef = useRef<number>(0);

  const activeNote = sequence[activeIndex] ?? sequence[0] ?? DEFAULT_NOTE;

  const candidateCount = useMemo(
    () => getCandidateMidis(accidentalMode, minOctave, maxOctave).length,
    [accidentalMode, minOctave, maxOctave]
  );

  const fretPositions = useMemo(
    () => getFretPositions(activeNote, instrument),
    [activeNote, instrument]
  );
  const hasExactFretMatch = fretPositions.some((p) => p.exactOctave);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as WebAudioWindow).webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  /** Play exact 12-TET pitch using warm dual-oscillator Web Audio synthesis */
  const playNoteAudio = useCallback(
    (frequencyHz: number, durationSec = 0.85) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3600, frequencyHz * 6), now);

      const fundamental = ctx.createOscillator();
      fundamental.type = 'triangle';
      fundamental.frequency.setValueAtTime(frequencyHz, now);

      const overtone = ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(frequencyHz * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, now);

      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(0.32, now + 0.012);
      masterGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

      fundamental.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      fundamental.start(now);
      overtone.start(now);
      fundamental.stop(now + durationSec + 0.02);
      overtone.stop(now + durationSec + 0.02);
    },
    [ensureAudioContext]
  );

  /** Soft percussive woodblock tick for hands-free BPM practice */
  const playMetronomeTick = useCallback(
    (isAccent: boolean) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isAccent ? 1150 : 780, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isAccent ? 0.14 : 0.07, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    },
    [ensureAudioContext]
  );

  const handleGenerate = useCallback(() => {
    drawCounterRef.current += 1;
    const nextNotes = generateNoteSequence(
      sequenceCount,
      { accidentalMode, minOctave, maxOctave, noAdjacentRepeat },
      `draw-${drawCounterRef.current}`,
      lastMidiRef.current
    );
    setSequence(nextNotes);
    setActiveIndex(0);
    lastMidiRef.current = nextNotes[nextNotes.length - 1]?.midi ?? null;
    if (soundEnabled && nextNotes[0]) {
      playNoteAudio(nextNotes[0].frequencyHz);
    }
  }, [
    sequenceCount,
    accidentalMode,
    minOctave,
    maxOctave,
    noAdjacentRepeat,
    soundEnabled,
    playNoteAudio,
  ]);

  const handleSelectNote = useCallback(
    (index: number) => {
      setActiveIndex(index);
      const picked = sequence[index];
      if (picked && soundEnabled) {
        playNoteAudio(picked.frequencyHz);
      }
    },
    [sequence, soundEnabled, playNoteAudio]
  );

  // Hands-free BPM auto-advance timer
  useEffect(() => {
    if (!isAutoRunning) {
      setCurrentBeat(0);
      beatCounterRef.current = 0;
      return;
    }

    const totalBeats = Number(beatsPerNote);
    const beatMs = Math.round(60000 / bpm);

    const runBeat = () => {
      const beatIndex = beatCounterRef.current % totalBeats;
      const displayBeat = beatIndex + 1;
      setCurrentBeat(displayBeat);

      if (beatIndex === 0) {
        drawCounterRef.current += 1;
        const nextNote = pickRandomNote(
          { accidentalMode, minOctave, maxOctave, noAdjacentRepeat },
          lastMidiRef.current,
          `auto-${drawCounterRef.current}`
        );
        lastMidiRef.current = nextNote.midi;
        setSequence([nextNote]);
        setActiveIndex(0);
        if (soundEnabled) {
          playNoteAudio(nextNote.frequencyHz, Math.min(1.1, (beatMs * totalBeats) / 1000));
        }
      } else if (metronomeClick) {
        playMetronomeTick(false);
      }

      if (beatIndex === 0 && metronomeClick) {
        playMetronomeTick(true);
      }

      beatCounterRef.current += 1;
    };

    runBeat();
    const timer = window.setInterval(runBeat, beatMs);
    return () => window.clearInterval(timer);
  }, [
    isAutoRunning,
    bpm,
    beatsPerNote,
    accidentalMode,
    minOctave,
    maxOctave,
    noAdjacentRepeat,
    soundEnabled,
    metronomeClick,
    playNoteAudio,
    playMetronomeTick,
  ]);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const handleMinOctaveChange = (nextMin: number) => {
    setMinOctave(nextMin);
    if (nextMin > maxOctave) {
      setMaxOctave(nextMin);
    }
  };

  const handleMaxOctaveChange = (nextMax: number) => {
    setMaxOctave(nextMax);
    if (nextMax < minOctave) {
      setMinOctave(nextMax);
    }
  };

  const applyPreset = (
    presetAcc: AccidentalMode,
    presetClef: ClefMode,
    presetInst: FretboardInstrument,
    presetMin: number,
    presetMax: number
  ) => {
    setIsAutoRunning(false);
    setAccidentalMode(presetAcc);
    setClefMode(presetClef);
    setInstrument(presetInst);
    setMinOctave(presetMin);
    setMaxOctave(presetMax);
    drawCounterRef.current += 1;
    const nextNotes = generateNoteSequence(
      sequenceCount,
      {
        accidentalMode: presetAcc,
        minOctave: presetMin,
        maxOctave: presetMax,
        noAdjacentRepeat,
      },
      `preset-${drawCounterRef.current}`,
      lastMidiRef.current
    );
    setSequence(nextNotes);
    setActiveIndex(0);
    lastMidiRef.current = nextNotes[nextNotes.length - 1]?.midi ?? null;
  };

  const getPlainText = () => {
    const header = t('exportHeader', {
      count: sequence.length,
      range: `C${minOctave}–C${maxOctave}`,
    });
    const rows = sequence.map((n, idx) => {
      const enh = n.enharmonicDisplay ? ` (${n.enharmonicDisplay})` : '';
      return `${idx + 1}. ${n.displayName}${enh} — ${n.solfege} — MIDI ${n.midi} — ${n.frequencyHz.toFixed(2)} Hz`;
    });
    return [header, ...rows].join('\n');
  };

  const getCsvText = () => {
    const headers = [
      t('csvStep'),
      t('csvNote'),
      t('csvEnharmonic'),
      t('csvSolfege'),
      t('csvMidi'),
      t('csvFrequency'),
    ]
      .map(csvCell)
      .join(',');
    const rows = sequence.map((n, idx) =>
      [
        String(idx + 1),
        n.displayName,
        n.enharmonicDisplay ?? '',
        n.solfege,
        String(n.midi),
        n.frequencyHz.toFixed(2),
      ]
        .map(csvCell)
        .join(',')
    );
    return [headers, ...rows].join('\n');
  };

  const totalBeatsCount = Number(beatsPerNote);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
      {/* Left column: Controls */}
      <div className="lg:col-span-5 space-y-5 min-w-0">
        {/* Quick instrument presets */}
        <div className="space-y-2 min-w-0">
          <p dir="auto" className="text-sm font-medium text-neutral-700 break-words">
            {t('presetsLabel')}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('all', 'grand', 'guitar', 3, 6)}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              {t('presetPiano')}
            </button>
            <button
              type="button"
              onClick={() => applyPreset('natural', 'treble', 'guitar', 3, 5)}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              {t('presetGuitar')}
            </button>
            <button
              type="button"
              onClick={() => applyPreset('flats', 'bass', 'bass', 2, 4)}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              {t('presetBass')}
            </button>
            <button
              type="button"
              onClick={() => applyPreset('all', 'treble', 'guitar', 4, 6)}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              {t('presetEar')}
            </button>
          </div>
        </div>

        {/* Accidental filter */}
        <OptionToggle<AccidentalMode>
          label={t('accidentalLabel')}
          value={accidentalMode}
          onChange={setAccidentalMode}
          options={[
            { value: 'natural', label: t('accNatural') },
            { value: 'sharps', label: t('accSharps') },
            { value: 'flats', label: t('accFlats') },
            { value: 'all', label: t('accAll') },
          ]}
        />

        {/* Clef selector */}
        <OptionToggle<ClefMode>
          label={t('clefLabel')}
          value={clefMode}
          onChange={setClefMode}
          options={[
            { value: 'treble', label: t('clefTreble') },
            { value: 'bass', label: t('clefBass') },
            { value: 'grand', label: t('clefGrand') },
          ]}
        />

        {/* Octave range */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-medium text-neutral-700">
              {t('octaveRangeLabel')}
            </span>
            <span
              dir="ltr"
              className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-xs font-mono font-semibold text-primary-700 tabular-nums"
            >
              C{minOctave}–C{maxOctave} ({t('poolCount', { count: candidateCount })})
            </span>
          </div>
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
            <NumberStepper
              label={t('minOctaveLabel')}
              value={minOctave}
              onChange={handleMinOctaveChange}
              min={MIN_OCTAVE_BOUND}
              max={MAX_OCTAVE_BOUND}
            />
            <NumberStepper
              label={t('maxOctaveLabel')}
              value={maxOctave}
              onChange={handleMaxOctaveChange}
              min={MIN_OCTAVE_BOUND}
              max={MAX_OCTAVE_BOUND}
            />
          </div>
        </div>

        {/* Sequence count */}
        <NumberStepper
          label={t('sequenceCountLabel')}
          value={sequenceCount}
          onChange={(val) => {
            setIsAutoRunning(false);
            setSequenceCount(val);
          }}
          min={MIN_SEQUENCE_COUNT}
          max={MAX_SEQUENCE_COUNT}
          hint={t('sequenceCountHint')}
        />

        {/* Hands-free BPM auto-advance panel */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('autoAdvanceHeading')}
            </span>
            {isAutoRunning && (
              <div dir="ltr" className="inline-flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: totalBeatsCount }, (_, i) => {
                  const active = i + 1 === currentBeat;
                  return (
                    <span
                      key={`beat-${i}`}
                      className={`h-2.5 w-2.5 rounded-full transition-transform ${
                        active
                          ? i === 0
                            ? 'bg-primary-600 scale-125'
                            : 'bg-primary-400 scale-110'
                          : 'bg-neutral-300'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-600">
              <label htmlFor="note-bpm-range" dir="auto" className="font-medium">
                {t('bpmLabel')}
              </label>
              <span dir="ltr" className="font-mono font-semibold text-neutral-900 tabular-nums">
                {bpm} BPM
              </span>
            </div>
            <input
              id="note-bpm-range"
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              step={2}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-primary-600"
            />
          </div>

          <OptionToggle<BeatsPerNote>
            label={t('beatsPerNoteLabel')}
            value={beatsPerNote}
            onChange={setBeatsPerNote}
            options={[
              { value: '1', label: t('beat1') },
              { value: '2', label: t('beat2') },
              { value: '4', label: t('beat4') },
            ]}
          />

          <div className="flex flex-wrap gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={noAdjacentRepeat}
                onChange={(e) => setNoAdjacentRepeat(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('noRepeatLabel')}</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('soundLabel')}</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={metronomeClick}
                onChange={(e) => setMetronomeClick(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span dir="auto">{t('clickLabel')}</span>
            </label>
          </div>
        </div>

        {/* Primary action buttons */}
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleGenerate}
            className="btn btn-primary flex-1 min-w-[140px]"
          >
            {sequenceCount > 1
              ? t('generateSequenceButton', { count: sequenceCount })
              : t('generateButton')}
          </button>
          <button
            type="button"
            onClick={() => setIsAutoRunning((prev) => !prev)}
            className={`btn flex-1 min-w-[140px] border ${
              isAutoRunning
                ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                : 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100'
            }`}
          >
            {isAutoRunning ? t('stopAutoButton') : t('startAutoButton', { bpm })}
          </button>
        </div>
      </div>

      {/* Right column: Active note display, SVG Staff, Sequence chips, Fretboard & Export */}
      <div className="lg:col-span-7 space-y-5 min-w-0" aria-live="polite">
        {/* Hero Note Card */}
        <div className="rounded-xl border border-primary-100 bg-gradient-to-br from-primary-50/70 via-white to-neutral-50 p-4 sm:p-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {t('activeNoteLabel')}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <span
                  dir="ltr"
                  className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 tabular-nums"
                >
                  {activeNote.displayName}
                </span>
                {activeNote.enharmonicDisplay && (
                  <span
                    dir="ltr"
                    className="rounded-full border border-primary-200 bg-white px-2.5 py-0.5 text-sm font-semibold text-primary-700"
                  >
                    = {activeNote.enharmonicDisplay}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => playNoteAudio(activeNote.frequencyHz)}
              className="btn btn-primary py-2 px-4 text-sm"
            >
              {t('playToneButton')}
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-1 min-[380px]:grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500">
                {t('statFrequency')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 font-mono tabular-nums">
                {activeNote.frequencyHz.toFixed(2)} Hz
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500">
                {t('statMidi')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 font-mono tabular-nums">
                MIDI {activeNote.midi}
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200/80 bg-white px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500">
                {t('statSolfege')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900">
                {activeNote.solfege}
              </dd>
            </div>
          </dl>
        </div>

        {/* SVG Music Staff */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('staffHeading')}
            </h3>
            <span dir="auto" className="text-xs text-neutral-500">
              {t('staffClickHint')}
            </span>
          </div>
          <MusicStaffSvg
            notes={sequence}
            activeIndex={activeIndex}
            clefMode={clefMode}
            ariaLabel={t('staffAriaLabel', { note: activeNote.displayName })}
            onSelectNote={handleSelectNote}
          />
        </div>

        {/* Multi-note Sight-Reading Sequence Chips */}
        {sequence.length > 1 && (
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('sequenceHeading', { count: sequence.length })}
              </h3>
            </div>
            <div dir="ltr" className="flex flex-wrap gap-2">
              {sequence.map((note, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => handleSelectNote(idx)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors tabular-nums ${
                      isSelected
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50'
                    }`}
                  >
                    <span className="opacity-65 me-1">{idx + 1}.</span>
                    {note.displayName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Guitar / Bass 12-Fret Fretboard */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('fretboardHeading')}
            </h3>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 gap-0.5">
              <button
                type="button"
                aria-pressed={instrument === 'guitar'}
                onClick={() => setInstrument('guitar')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  instrument === 'guitar'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('instrumentGuitar')}
              </button>
              <button
                type="button"
                aria-pressed={instrument === 'bass'}
                onClick={() => setInstrument('bass')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  instrument === 'bass'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('instrumentBass')}
              </button>
            </div>
          </div>

          <FretboardSvg
            note={activeNote}
            instrument={instrument}
            ariaLabel={t('fretboardAriaLabel', { note: activeNote.displayName })}
          />

          <p dir="auto" className="text-xs text-neutral-500 break-words">
            {hasExactFretMatch
              ? t('fretExactLegend', { count: fretPositions.length })
              : t('fretPitchClassLegend', { pitch: activeNote.pitchClassDisplay })}
          </p>
        </div>

        {/* Copy & Export Toolbar */}
        <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
          <span dir="auto" className="text-xs text-neutral-500">
            {t('tuningFooter')}
          </span>
          <ResultToolbar
            getText={getPlainText}
            getCsv={getCsvText}
            fileName="random_notes"
            labels={{
              copy: t('copyButton'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        </div>
      </div>
    </div>
  );
}
