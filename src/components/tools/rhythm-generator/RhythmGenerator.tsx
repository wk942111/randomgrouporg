'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  applyEuclideanPreset,
  buildEuclideanTracksForSignature,
  EUCLIDEAN_PRESETS,
  formatEuclideanJson,
  formatEuclideanText,
  formatSightReadingJson,
  formatSightReadingText,
  generateEuclideanPattern,
  generateSightReadingCard,
  randomizeUnlockedTracks,
  TIME_SIGNATURE_LIST,
  TIME_SIGNATURES,
  type DifficultyLevel,
  type DrumTrackId,
  type EuclideanTrack,
  type RhythmCell,
  type RhythmMode,
  type SightReadingCard,
  type StepState,
  type TimeSignatureId,
} from '@/utils/rhythmEngine';

// ============================================================================
// Web Audio API Drum & Metronome Synthesizer (Pure Local, Zero External Assets)
// ============================================================================

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Deterministic PRNG (xorshift32) solely for white-noise audio buffer texture
  let seed = 0x12345678;
  for (let i = 0; i < length; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    data[i] = ((seed >>> 0) / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function triggerKick(ctx: AudioContext, time: number, accent: boolean): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 165 : 145, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

  const peak = accent ? 0.92 : 0.68;
  gain.gain.setValueAtTime(peak, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + 0.19);
}

function triggerSnare(
  ctx: AudioContext,
  noiseBuffer: AudioBuffer,
  time: number,
  accent: boolean,
): void {
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1900, time);
  filter.Q.setValueAtTime(0.8, time);

  const noiseGain = ctx.createGain();
  const peak = accent ? 0.55 : 0.36;
  noiseGain.gain.setValueAtTime(peak, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(time);
  noise.stop(time + 0.15);

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(200, time);
  body.frequency.exponentialRampToValueAtTime(110, time + 0.08);
  bodyGain.gain.setValueAtTime(accent ? 0.32 : 0.2, time);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(time);
  body.stop(time + 0.1);
}

function triggerHiHat(
  ctx: AudioContext,
  noiseBuffer: AudioBuffer,
  time: number,
  accent: boolean,
): void {
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7200, time);

  const gain = ctx.createGain();
  const decay = accent ? 0.1 : 0.045;
  gain.gain.setValueAtTime(accent ? 0.34 : 0.2, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

  noise.connect(hp);
  hp.connect(gain);
  gain.connect(ctx.destination);
  noise.start(time);
  noise.stop(time + decay + 0.01);
}

function triggerWoodblock(
  ctx: AudioContext,
  time: number,
  accent: boolean,
  pitchBoost = 1,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  const baseFreq = (accent ? 980 : 720) * pitchBoost;
  osc.frequency.setValueAtTime(baseFreq, time);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.78, time + 0.045);

  gain.gain.setValueAtTime(accent ? 0.38 : 0.24, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + 0.065);
}

// ============================================================================
// Crisp SVG Sight-Reading Notation Renderer
// ============================================================================

function NoteHead({
  cx,
  cy,
  hollow = false,
  dotted = false,
  color,
}: {
  cx: number;
  cy: number;
  hollow?: boolean;
  dotted?: boolean;
  color: string;
}) {
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={5.2}
        ry={3.8}
        transform={`rotate(-18 ${cx} ${cy})`}
        fill={hollow ? '#ffffff' : color}
        stroke={color}
        strokeWidth={hollow ? 1.8 : 1.1}
      />
      {dotted && <circle cx={cx + 9} cy={cy - 1} r={1.8} fill={color} />}
    </g>
  );
}

function QuarterRestGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <path
      d={`M ${x - 2} ${y - 12} L ${x + 3} ${y - 5} L ${x - 2} ${y + 1} L ${x + 3} ${y + 8} C ${x - 1} ${y + 7} ${x - 3} ${y + 11} ${x + 1} ${y + 14}`}
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function EighthRestGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <circle cx={x - 2} cy={y - 4} r={2.3} fill={color} />
      <path
        d={`M ${x - 1} ${y - 3} Q ${x + 3} ${y - 3} ${x + 4} ${y - 7} L ${x - 1} ${y + 9}`}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </g>
  );
}

function RhythmCellSvg({
  cell,
  x,
  width,
  isActive,
  showCounts,
}: {
  cell: RhythmCell;
  x: number;
  width: number;
  isActive: boolean;
  showCounts: boolean;
}) {
  const staffY = 48;
  const stemTop = 18;
  const beamY = 18;
  const beam2Y = 24;
  const color = isActive ? '#2563eb' : '#171717';
  const syllableColor = isActive ? '#1d4ed8' : '#525252';

  const pad = 10;
  const innerW = Math.max(24, width - pad * 2);

  const posX = (frac: number) => x + pad + innerW * frac;

  const renderGlyphs = () => {
    switch (cell.kind) {
      case 'q': {
        const cx = posX(0.45);
        return (
          <g>
            <NoteHead cx={cx} cy={staffY} color={color} />
            <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
          </g>
        );
      }
      case 'qr':
        return <QuarterRestGlyph x={posX(0.5)} y={staffY - 4} color={color} />;
      case 'd4r':
        return (
          <g>
            <QuarterRestGlyph x={posX(0.45)} y={staffY - 4} color={color} />
            <circle cx={posX(0.45) + 9} cy={staffY - 4} r={1.8} fill={color} />
          </g>
        );
      case 'h': {
        const cx = posX(0.32);
        return (
          <g>
            <NoteHead cx={cx} cy={staffY} hollow color={color} />
            <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
          </g>
        );
      }
      case 'd4': {
        const cx = posX(0.35);
        return (
          <g>
            <NoteHead cx={cx} cy={staffY} dotted color={color} />
            <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
          </g>
        );
      }
      case 'ee': {
        const x1 = posX(0.22);
        const x2 = posX(0.72);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} color={color} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={beamY} stroke={color} strokeWidth={1.6} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={beamY} stroke={color} strokeWidth={1.6} />
            <line x1={x1 + 4} y1={beamY} x2={x2 + 5} y2={beamY} stroke={color} strokeWidth={3.8} />
          </g>
        );
      }
      case 'er': {
        const x1 = posX(0.24);
        const x2 = posX(0.74);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x1 + 4.5} ${stemTop} Q ${x1 + 13} ${stemTop + 4} ${x1 + 11} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
            <EighthRestGlyph x={x2} y={staffY - 4} color={color} />
          </g>
        );
      }
      case 're': {
        const x1 = posX(0.24);
        const x2 = posX(0.72);
        return (
          <g>
            <EighthRestGlyph x={x1} y={staffY - 4} color={color} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x2 + 4.5} ${stemTop} Q ${x2 + 13} ${stemTop + 4} ${x2 + 11} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
          </g>
        );
      }
      case 'ssss': {
        const xs = [posX(0.1), posX(0.36), posX(0.62), posX(0.88)];
        return (
          <g>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[3] + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
            <line x1={xs[0] + 4} y1={beam2Y} x2={xs[3] + 5} y2={beam2Y} stroke={color} strokeWidth={3} />
          </g>
        );
      }
      case 'ess': {
        const xs = [posX(0.14), posX(0.56), posX(0.84)];
        return (
          <g>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[2] + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
            <line x1={xs[1] + 4} y1={beam2Y} x2={xs[2] + 5} y2={beam2Y} stroke={color} strokeWidth={3} />
          </g>
        );
      }
      case 'sse': {
        const xs = [posX(0.14), posX(0.42), posX(0.76)];
        return (
          <g>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[2] + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
            <line x1={xs[0] + 4} y1={beam2Y} x2={xs[1] + 5} y2={beam2Y} stroke={color} strokeWidth={3} />
          </g>
        );
      }
      case 'd8s': {
        const x1 = posX(0.2);
        const x2 = posX(0.8);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} dotted color={color} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={beamY} stroke={color} strokeWidth={1.6} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={beamY} stroke={color} strokeWidth={1.6} />
            <line x1={x1 + 4} y1={beamY} x2={x2 + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
            <line x1={x2 - 8} y1={beam2Y} x2={x2 + 5} y2={beam2Y} stroke={color} strokeWidth={3} />
          </g>
        );
      }
      case 'ses': {
        const xs = [posX(0.14), posX(0.44), posX(0.82)];
        return (
          <g>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[2] + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
            <line x1={xs[0] + 4} y1={beam2Y} x2={xs[0] + 15} y2={beam2Y} stroke={color} strokeWidth={2.8} />
            <line x1={xs[2] - 7} y1={beam2Y} x2={xs[2] + 5} y2={beam2Y} stroke={color} strokeWidth={2.8} />
          </g>
        );
      }
      case 't3': {
        const xs = [posX(0.16), posX(0.5), posX(0.84)];
        return (
          <g>
            <text
              x={posX(0.5) + 4}
              y={11}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill={color}
            >
              3
            </text>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[2] + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
          </g>
        );
      }
      case 'd4e': {
        const x1 = posX(0.24);
        const x2 = posX(0.82);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} dotted color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x2 + 4.5} ${stemTop} Q ${x2 + 12} ${stemTop + 4} ${x2 + 10} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
          </g>
        );
      }
      case 'eqe': {
        const x1 = posX(0.14);
        const x2 = posX(0.46);
        const x3 = posX(0.84);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x1 + 4.5} ${stemTop} Q ${x1 + 12} ${stemTop + 4} ${x1 + 10} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
            <NoteHead cx={x3} cy={staffY} color={color} />
            <line x1={x3 + 4.5} y1={staffY - 1} x2={x3 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x3 + 4.5} ${stemTop} Q ${x3 + 12} ${stemTop + 4} ${x3 + 10} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
          </g>
        );
      }
      case 'eee': {
        const xs = [posX(0.18), posX(0.5), posX(0.82)];
        return (
          <g>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.6} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[2] + 5} y2={beamY} stroke={color} strokeWidth={3.6} />
          </g>
        );
      }
      case 'qe': {
        const x1 = posX(0.25);
        const x2 = posX(0.78);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x2 + 4.5} ${stemTop} Q ${x2 + 12} ${stemTop + 4} ${x2 + 10} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
          </g>
        );
      }
      case 'eq': {
        const x1 = posX(0.2);
        const x2 = posX(0.6);
        return (
          <g>
            <NoteHead cx={x1} cy={staffY} color={color} />
            <line x1={x1 + 4.5} y1={staffY - 1} x2={x1 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.6} />
            <path d={`M ${x1 + 4.5} ${stemTop} Q ${x1 + 12} ${stemTop + 4} ${x1 + 10} ${stemTop + 13}`} fill="none" stroke={color} strokeWidth={2} />
            <NoteHead cx={x2} cy={staffY} color={color} />
            <line x1={x2 + 4.5} y1={staffY - 1} x2={x2 + 4.5} y2={stemTop} stroke={color} strokeWidth={1.7} />
          </g>
        );
      }
      case 'esse': {
        const xs = [posX(0.12), posX(0.42), posX(0.62), posX(0.86)];
        return (
          <g>
            {xs.map((cx, idx) => (
              <g key={idx}>
                <NoteHead cx={cx} cy={staffY} color={color} />
                <line x1={cx + 4.5} y1={staffY - 1} x2={cx + 4.5} y2={beamY} stroke={color} strokeWidth={1.5} />
              </g>
            ))}
            <line x1={xs[0] + 4} y1={beamY} x2={xs[3] + 5} y2={beamY} stroke={color} strokeWidth={3.4} />
            <line x1={xs[1] + 4} y1={beam2Y} x2={xs[2] + 5} y2={beam2Y} stroke={color} strokeWidth={2.8} />
          </g>
        );
      }
      default:
        return null;
    }
  };

  return (
    <g>
      {isActive && (
        <rect
          x={x + 2}
          y={4}
          width={Math.max(10, width - 4)}
          height={74}
          rx={6}
          fill="#eff6ff"
          stroke="#93c5fd"
          strokeWidth={1}
        />
      )}
      {renderGlyphs()}
      {showCounts &&
        cell.events.map((ev, idx) => {
          const frac =
            cell.events.length === 1
              ? 0.48
              : 0.14 + (0.72 * ev.offset) / Math.max(0.5, cell.durationBeats - 0.15);
          const clampedFrac = Math.min(0.9, Math.max(0.1, frac));
          return (
            <text
              key={idx}
              x={posX(clampedFrac)}
              y={72}
              textAnchor="middle"
              fontSize={10}
              fontWeight={ev.accent ? 700 : 500}
              fill={syllableColor}
            >
              {ev.syllable}
            </text>
          );
        })}
    </g>
  );
}

// ============================================================================
// Main Interactive Component
// ============================================================================

const TRACK_ORDER: DrumTrackId[] = ['kick', 'snare', 'hihat', 'woodblock'];

const TRACK_ACCENT_STYLES: Record<
  DrumTrackId,
  { badge: string; hit: string; accent: string }
> = {
  kick: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    hit: 'bg-rose-400 border-rose-500 text-white',
    accent: 'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300',
  },
  snare: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    hit: 'bg-amber-400 border-amber-500 text-neutral-950',
    accent: 'bg-amber-600 border-amber-700 text-white ring-2 ring-amber-300',
  },
  hihat: {
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
    hit: 'bg-sky-400 border-sky-500 text-white',
    accent: 'bg-sky-600 border-sky-700 text-white ring-2 ring-sky-300',
  },
  woodblock: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    hit: 'bg-emerald-400 border-emerald-500 text-neutral-950',
    accent: 'bg-emerald-600 border-emerald-700 text-white ring-2 ring-emerald-300',
  },
};

export function RhythmGenerator() {
  const t = useTranslations('tools.rhythmGenerator.ui');

  const [mode, setMode] = useState<RhythmMode>('euclidean');
  const [timeSignature, setTimeSignature] = useState<TimeSignatureId>('4/4');
  const [bpm, setBpm] = useState<number>(116);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(true);
  const [showCounts, setShowCounts] = useState<boolean>(true);

  // Sight-reading state
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('intermediate');
  const [bars, setBars] = useState<number>(2);
  const [card, setCard] = useState<SightReadingCard>(() =>
    generateSightReadingCard('4/4', 'intermediate', 2),
  );

  // Euclidean sequencer state
  const [tracks, setTracks] = useState<EuclideanTrack[]>(() =>
    buildEuclideanTracksForSignature('4/4'),
  );

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [activeCellId, setActiveCellId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [audioUnsupported, setAudioUnsupported] = useState<boolean>(false);

  // Refs for Web Audio Lookahead Scheduler
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const timerRef = useRef<number | null>(null);
  const uiTimeoutsRef = useRef<number[]>([]);
  const nextNoteTimeRef = useRef<number>(0);
  const currentStepRef = useRef<number>(0);

  // Live state refs read by scheduler without restarting loop on every tweak
  const modeRef = useRef<RhythmMode>(mode);
  const bpmRef = useRef<number>(bpm);
  const tsRef = useRef<TimeSignatureId>(timeSignature);
  const metronomeRef = useRef<boolean>(metronomeOn);
  const tracksRef = useRef<EuclideanTrack[]>(tracks);
  const cardRef = useRef<SightReadingCard>(card);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    tsRef.current = timeSignature;
  }, [timeSignature]);
  useEffect(() => {
    metronomeRef.current = metronomeOn;
  }, [metronomeOn]);
  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);
  useEffect(() => {
    cardRef.current = card;
  }, [card]);

  const trackLabels: Record<DrumTrackId, string> = useMemo(
    () => ({
      kick: t('trackKick'),
      snare: t('trackSnare'),
      hihat: t('trackHiHat'),
      woodblock: t('trackWoodblock'),
    }),
    [t],
  );

  const clearUiTimeouts = useCallback(() => {
    for (const id of uiTimeoutsRef.current) {
      window.clearTimeout(id);
    }
    uiTimeoutsRef.current = [];
  }, []);

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    clearUiTimeouts();
    setIsPlaying(false);
    setActiveStep(-1);
    setActiveCellId(null);
  }, [clearUiTimeouts]);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      for (const id of uiTimeoutsRef.current) {
        window.clearTimeout(id);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    const Ctor = getAudioContextCtor();
    if (!Ctor) {
      setAudioUnsupported(true);
      return null;
    }
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctor();
      noiseBufRef.current = createNoiseBuffer(audioCtxRef.current);
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const scheduleUiCallback = useCallback((ctx: AudioContext, targetTime: number, fn: () => void) => {
    const delayMs = Math.max(0, (targetTime - ctx.currentTime) * 1000);
    const id = window.setTimeout(() => {
      fn();
      uiTimeoutsRef.current = uiTimeoutsRef.current.filter((tId) => tId !== id);
    }, delayMs);
    uiTimeoutsRef.current.push(id);
  }, []);

  const startPlayback = useCallback(() => {
    const ctx = ensureAudioContext();
    if (!ctx || !noiseBufRef.current) return;

    stopPlayback();
    setIsPlaying(true);

    const scheduleAhead = 0.12;
    const lookaheadMs = 25;
    nextNoteTimeRef.current = ctx.currentTime + 0.05;
    currentStepRef.current = 0;

    // Sight-reading uses 12 ticks per beat (LCM of 3 and 4) for exact 16ths AND triplets!
    const TICKS_PER_BEAT = 12;

    const scheduler = () => {
      const now = ctx.currentTime;
      const noiseBuf = noiseBufRef.current;
      if (!noiseBuf) return;

      while (nextNoteTimeRef.current < now + scheduleAhead) {
        const playTime = nextNoteTimeRef.current;
        const step = currentStepRef.current;
        const curBpm = Math.max(40, Math.min(220, bpmRef.current));
        const spec = TIME_SIGNATURES[tsRef.current];

        if (modeRef.current === 'euclidean') {
          const stepDur = 60 / curBpm / spec.subdivisionsPerBeat;
          const activeTracks = tracksRef.current;

          for (const track of activeTracks) {
            if (track.muted || track.steps <= 0) continue;
            const state = track.pattern[step % track.steps];
            if (state === 0) continue;
            const isAccent = state === 2;
            if (track.id === 'kick') triggerKick(ctx, playTime, isAccent);
            else if (track.id === 'snare') triggerSnare(ctx, noiseBuf, playTime, isAccent);
            else if (track.id === 'hihat') triggerHiHat(ctx, noiseBuf, playTime, isAccent);
            else triggerWoodblock(ctx, playTime, isAccent);
          }

          if (metronomeRef.current && step % spec.subdivisionsPerBeat === 0) {
            const beatInBar = Math.floor(step / spec.subdivisionsPerBeat) % spec.numerator;
            triggerWoodblock(ctx, playTime, beatInBar === 0, beatInBar === 0 ? 1.35 : 1.08);
          }

          const capturedStep = step;
          scheduleUiCallback(ctx, playTime, () => {
            setActiveStep(capturedStep);
          });

          nextNoteTimeRef.current += stepDur;
          currentStepRef.current = step + 1;
        } else {
          // Sight-reading lookahead over 12-tick-per-beat grid
          const activeCard = cardRef.current;
          const cardSpec = TIME_SIGNATURES[activeCard.timeSignature];
          const beatDur = cardSpec.denominator === 8 ? 60 / curBpm / 2 : 60 / curBpm;
          const tickDur = beatDur / TICKS_PER_BEAT;
          const totalBeats = activeCard.bars * cardSpec.numerator;
          const totalTicks = totalBeats * TICKS_PER_BEAT;
          const loopTick = step % totalTicks;

          const barIndex = Math.floor(loopTick / (cardSpec.numerator * TICKS_PER_BEAT));
          const tickInBar = loopTick % (cardSpec.numerator * TICKS_PER_BEAT);
          const beatInBarFloat = tickInBar / TICKS_PER_BEAT;

          // Optional metronome click on each beat unit
          if (metronomeRef.current && tickInBar % TICKS_PER_BEAT === 0) {
            const beatNum = Math.floor(tickInBar / TICKS_PER_BEAT);
            const isDownbeat = beatNum === 0;
            triggerWoodblock(ctx, playTime, isDownbeat, isDownbeat ? 1.4 : 1.05);
          }

          const measure = activeCard.measures[barIndex];
          if (measure) {
            for (const cell of measure.cells) {
              for (const ev of cell.events) {
                const evTick = Math.round((cell.startBeat + ev.offset) * TICKS_PER_BEAT);
                if (evTick === tickInBar) {
                  if (!ev.isRest) {
                    if (ev.accent) {
                      triggerSnare(ctx, noiseBuf, playTime, true);
                    } else {
                      triggerSnare(ctx, noiseBuf, playTime, false);
                    }
                  }
                  const capturedId = cell.id;
                  scheduleUiCallback(ctx, playTime, () => {
                    setActiveCellId(capturedId);
                  });
                }
              }
            }
          }

          // Clear highlight at start of next loop if needed
          if (beatInBarFloat === 0 && barIndex === 0 && step > 0) {
            scheduleUiCallback(ctx, playTime, () => {
              setActiveStep(0);
            });
          }

          nextNoteTimeRef.current += tickDur;
          currentStepRef.current = step + 1;
        }
      }
    };

    scheduler();
    timerRef.current = window.setInterval(scheduler, lookaheadMs);
  }, [ensureAudioContext, scheduleUiCallback, stopPlayback]);

  const togglePlayback = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  // Handlers
  const handleModeChange = (nextMode: RhythmMode) => {
    stopPlayback();
    setMode(nextMode);
  };

  const handleTimeSignatureChange = (nextTs: TimeSignatureId) => {
    setTimeSignature(nextTs);
    setCard(generateSightReadingCard(nextTs, difficulty, bars));
    setTracks(buildEuclideanTracksForSignature(nextTs));
  };

  const handleDifficultyChange = (nextDiff: DifficultyLevel) => {
    setDifficulty(nextDiff);
    setCard(generateSightReadingCard(timeSignature, nextDiff, bars));
  };

  const handleBarsChange = (nextBars: number) => {
    setBars(nextBars);
    setCard(generateSightReadingCard(timeSignature, difficulty, nextBars));
  };

  const handleGenerate = () => {
    if (mode === 'sight-reading') {
      setCard(generateSightReadingCard(timeSignature, difficulty, bars));
    } else {
      setTracks((prev) => randomizeUnlockedTracks(prev, timeSignature));
    }
  };

  const handlePresetClick = (presetId: string) => {
    const preset = EUCLIDEAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTimeSignature(preset.timeSignature);
    setBpm(preset.bpm);
    setTracks(applyEuclideanPreset(preset));
  };

  const updateTrackParam = (
    trackId: DrumTrackId,
    patch: Partial<Pick<EuclideanTrack, 'steps' | 'pulses' | 'rotation' | 'locked' | 'muted'>>,
  ) => {
    setTracks((prev) =>
      prev.map((track) => {
        if (track.id !== trackId) return track;
        const nextSteps = patch.steps !== undefined ? Math.max(4, Math.min(24, patch.steps)) : track.steps;
        const rawPulses = patch.pulses !== undefined ? patch.pulses : track.pulses;
        const nextPulses = Math.max(0, Math.min(nextSteps, rawPulses));
        const rawRot = patch.rotation !== undefined ? patch.rotation : track.rotation;
        const nextRot = ((rawRot % nextSteps) + nextSteps) % nextSteps;
        const recompute =
          patch.steps !== undefined || patch.pulses !== undefined || patch.rotation !== undefined;

        return {
          ...track,
          steps: nextSteps,
          pulses: nextPulses,
          rotation: nextRot,
          locked: patch.locked !== undefined ? patch.locked : track.locked,
          muted: patch.muted !== undefined ? patch.muted : track.muted,
          pattern: recompute
            ? generateEuclideanPattern(nextSteps, nextPulses, nextRot)
            : track.pattern,
        };
      }),
    );
  };

  const handleToggleStep = (trackId: DrumTrackId, stepIdx: number) => {
    setTracks((prev) =>
      prev.map((track) => {
        if (track.id !== trackId) return track;
        const nextPattern = [...track.pattern];
        const current = nextPattern[stepIdx] ?? 0;
        // Cycle: 0 -> 1 (hit) -> 2 (accent) -> 0 (mute)
        const nextVal: StepState = current === 0 ? 1 : current === 1 ? 2 : 0;
        nextPattern[stepIdx] = nextVal;
        const activeCount = nextPattern.filter((s) => s > 0).length;
        return {
          ...track,
          pulses: activeCount,
          pattern: nextPattern,
        };
      }),
    );
  };

  const exportText = useMemo(() => {
    if (mode === 'euclidean') {
      return formatEuclideanText(tracks, timeSignature, bpm, trackLabels);
    }
    return formatSightReadingText(card, bpm);
  }, [mode, tracks, timeSignature, bpm, trackLabels, card]);

  const exportJson = useMemo(() => {
    if (mode === 'euclidean') {
      return formatEuclideanJson(tracks, timeSignature, bpm);
    }
    return formatSightReadingJson(card, bpm);
  }, [mode, tracks, timeSignature, bpm, card]);

  const handleCopyText = async () => {
    const ok = await copyText(exportText);
    if (ok) {
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 1800);
    }
  };

  const handleDownloadTxt = () => {
    downloadText(`rhythm-${mode}-${timeSignature.replace('/', '-')}-${bpm}bpm.txt`, exportText, 'text/plain');
  };

  const handleDownloadJson = () => {
    downloadText(`rhythm-${mode}-${timeSignature.replace('/', '-')}-${bpm}bpm.json`, exportJson, 'application/json');
  };

  const activeSpec = TIME_SIGNATURES[timeSignature];

  return (
    <div className="space-y-5 min-w-0">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap gap-2 p-1 rounded-xl bg-neutral-100 border border-neutral-200 min-w-0">
        <button
          type="button"
          onClick={() => handleModeChange('euclidean')}
          className={`flex-1 min-w-[130px] px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            mode === 'euclidean'
              ? 'bg-white text-primary-700 shadow-sm border border-primary-200'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <span dir="auto">{t('modeEuclidean')}</span>
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('sight-reading')}
          className={`flex-1 min-w-[130px] px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            mode === 'sight-reading'
              ? 'bg-white text-primary-700 shadow-sm border border-primary-200'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <span dir="auto">{t('modeSightReading')}</span>
        </button>
      </div>

      {/* Shared Transport & Meter Controls */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3 sm:p-4 space-y-4 min-w-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          {/* Time Signature Picker */}
          <div className="space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('timeSignatureLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {TIME_SIGNATURE_LIST.map((ts) => (
                <button
                  key={ts}
                  type="button"
                  onClick={() => handleTimeSignatureChange(ts)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-mono font-bold border transition-colors ${
                    timeSignature === ts
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300'
                  }`}
                >
                  {ts}
                </button>
              ))}
            </div>
          </div>

          {/* BPM Slider */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="rhythm-bpm-range"
                dir="auto"
                className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
              >
                {t('bpmLabel')}
              </label>
              <span
                dir="ltr"
                className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-sm font-mono font-bold text-primary-700 tabular-nums"
              >
                {bpm} BPM
              </span>
            </div>
            <div className="flex items-center gap-2 min-w-0" dir="ltr">
              <button
                type="button"
                aria-label="-5 BPM"
                onClick={() => setBpm((v) => Math.max(40, v - 5))}
                className="px-2 py-1 rounded-md border border-neutral-200 bg-white text-xs font-mono font-semibold text-neutral-700 hover:bg-neutral-100"
              >
                −5
              </button>
              <input
                id="rhythm-bpm-range"
                type="range"
                min={40}
                max={220}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full min-w-0 accent-primary-600 cursor-pointer"
              />
              <button
                type="button"
                aria-label="+5 BPM"
                onClick={() => setBpm((v) => Math.min(220, v + 5))}
                className="px-2 py-1 rounded-md border border-neutral-200 bg-white text-xs font-mono font-semibold text-neutral-700 hover:bg-neutral-100"
              >
                +5
              </button>
            </div>
          </div>
        </div>

        {/* Mode-specific Controls */}
        {mode === 'sight-reading' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200/80 min-w-0">
            <div className="space-y-2 min-w-0">
              <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('difficultyLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['beginner', 'intermediate', 'syncopated'] as DifficultyLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleDifficultyChange(lvl)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                      difficulty === lvl
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300'
                    }`}
                  >
                    <span dir="auto">
                      {lvl === 'beginner'
                        ? t('difficultyBeginner')
                        : lvl === 'intermediate'
                          ? t('difficultyIntermediate')
                          : t('difficultySyncopated')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 min-w-0">
              <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t('barsLabel')}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleBarsChange(count)}
                    dir="ltr"
                    className={`w-9 py-1.5 rounded-lg text-sm font-mono font-bold border transition-colors ${
                      bars === count
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-primary-300'
                    }`}
                  >
                    {count}
                  </button>
                ))}
                <label className="ms-2 inline-flex items-center gap-1.5 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showCounts}
                    onChange={(e) => setShowCounts(e.target.checked)}
                    className="rounded border-neutral-300 accent-primary-600"
                  />
                  <span dir="auto">{t('showCountsLabel')}</span>
                </label>
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-2 border-t border-neutral-200/80 space-y-2 min-w-0">
            <span dir="auto" className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {t('presetsLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EUCLIDEAN_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetClick(preset.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
                >
                  <code dir="ltr" className="font-mono font-bold text-primary-700">
                    {preset.notation}
                  </code>
                  <span dir="auto">{t(`preset_${preset.id}`)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Action Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200/80">
          <button
            type="button"
            onClick={togglePlayback}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-primary-600 hover:bg-primary-700 text-white'
            }`}
          >
            {isPlaying ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <rect x="2" y="2" width="10" height="10" rx="1.5" fill="currentColor" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1.8L12 7L3 12.2V1.8Z" fill="currentColor" />
              </svg>
            )}
            <span dir="auto">{isPlaying ? t('stopButton') : t('playButton')}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-neutral-900 hover:bg-neutral-800 text-white transition-colors"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M16 3h5v5" />
              <path d="M4 20L21 3" />
              <path d="M21 16v5h-5" />
              <path d="M15 15l6 6" />
              <path d="M4 4l5 5" />
            </svg>
            <span dir="auto">
              {mode === 'sight-reading' ? t('generateCardButton') : t('randomizeUnlockedButton')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMetronomeOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
              metronomeOn
                ? 'bg-primary-50 border-primary-200 text-primary-800'
                : 'bg-white border-neutral-200 text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <span dir="auto">{t('metronomeLabel')}</span>
            <span dir="ltr" className="font-mono font-bold">
              {metronomeOn ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {audioUnsupported && (
          <p dir="auto" className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {t('audioUnsupported')}
          </p>
        )}
      </div>

      {/* Main Output / Interactive Workspace */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-neutral-200 bg-white p-3 sm:p-5 space-y-4 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
              {mode === 'euclidean' ? t('sequencerHeading') : t('cardHeading')}
            </h2>
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {mode === 'euclidean' ? t('sequencerHint') : t('cardHint')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyText}
              className="px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-700 transition-colors"
            >
              <span dir="auto">{copyStatus === 'copied' ? t('copied') : t('copyAscii')}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-700 transition-colors"
            >
              <span dir="auto">{t('exportTxt')}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-700 transition-colors"
            >
              <span dir="auto">{t('exportJson')}</span>
            </button>
          </div>
        </div>

        {mode === 'euclidean' ? (
          <div className="space-y-3 min-w-0">
            {TRACK_ORDER.map((trackId) => {
              const track = tracks.find((tr) => tr.id === trackId);
              if (!track) return null;
              const style = TRACK_ACCENT_STYLES[track.id];
              const currentTrackStep = isPlaying && activeStep >= 0 ? activeStep % track.steps : -1;

              return (
                <div
                  key={track.id}
                  className={`rounded-xl border p-3 space-y-2.5 transition-opacity min-w-0 ${
                    track.muted
                      ? 'border-neutral-200 bg-neutral-50/60 opacity-65'
                      : 'border-neutral-200 bg-white'
                  }`}
                >
                  {/* Track Header & Parameter Steppers */}
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        dir="auto"
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${style.badge}`}
                      >
                        {trackLabels[track.id]}
                      </span>
                      <code
                        dir="ltr"
                        className="text-xs font-mono font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded"
                      >
                        E({track.pulses},{track.steps})
                      </code>
                      <button
                        type="button"
                        onClick={() => updateTrackParam(track.id, { locked: !track.locked })}
                        className={`px-2 py-0.5 rounded-md text-xs font-medium border transition-colors ${
                          track.locked
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <span dir="auto">{track.locked ? t('lockedLabel') : t('lockLabel')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTrackParam(track.id, { muted: !track.muted })}
                        className={`px-2 py-0.5 rounded-md text-xs font-medium border transition-colors ${
                          track.muted
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <span dir="auto">{track.muted ? t('mutedLabel') : t('muteLabel')}</span>
                      </button>
                    </div>

                    {/* n, k, rot compact numeric controls */}
                    <div className="flex flex-wrap items-center gap-2 text-xs" dir="ltr">
                      <label className="inline-flex items-center gap-1 text-neutral-600">
                        <span className="font-mono font-semibold">n</span>
                        <input
                          type="number"
                          min={4}
                          max={24}
                          value={track.steps}
                          onChange={(e) =>
                            updateTrackParam(track.id, { steps: Number(e.target.value) || 4 })
                          }
                          aria-label={`${trackLabels[track.id]} steps`}
                          className="w-12 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-center font-mono font-bold text-neutral-900"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1 text-neutral-600">
                        <span className="font-mono font-semibold">k</span>
                        <input
                          type="number"
                          min={0}
                          max={track.steps}
                          value={track.pulses}
                          onChange={(e) =>
                            updateTrackParam(track.id, { pulses: Number(e.target.value) || 0 })
                          }
                          aria-label={`${trackLabels[track.id]} pulses`}
                          className="w-12 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-center font-mono font-bold text-neutral-900"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1 text-neutral-600">
                        <span className="font-mono font-semibold">rot</span>
                        <input
                          type="number"
                          min={0}
                          max={Math.max(0, track.steps - 1)}
                          value={track.rotation}
                          onChange={(e) =>
                            updateTrackParam(track.id, { rotation: Number(e.target.value) || 0 })
                          }
                          aria-label={`${trackLabels[track.id]} rotation`}
                          className="w-12 rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-center font-mono font-bold text-neutral-900"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Step Grid (overflow-x-auto + dir=ltr for 320px safety & true RTL safety) */}
                  <div className="overflow-x-auto pb-1 max-w-full" dir="ltr">
                    <div
                      className="grid gap-1"
                      style={{
                        gridTemplateColumns: `repeat(${track.steps}, minmax(26px, 1fr))`,
                        minWidth: `${Math.min(track.steps * 30, 560)}px`,
                      }}
                    >
                      {track.pattern.map((stepVal, stepIdx) => {
                        const isBeatStart = stepIdx % activeSpec.subdivisionsPerBeat === 0;
                        const isCurrent = currentTrackStep === stepIdx;
                        const cellColor =
                          stepVal === 2
                            ? style.accent
                            : stepVal === 1
                              ? style.hit
                              : isBeatStart
                                ? 'bg-neutral-100 border-neutral-300 text-neutral-500 hover:bg-neutral-200'
                                : 'bg-white border-neutral-200 text-neutral-400 hover:bg-neutral-100';

                        return (
                          <button
                            key={stepIdx}
                            type="button"
                            onClick={() => handleToggleStep(track.id, stepIdx)}
                            aria-label={`${trackLabels[track.id]} step ${stepIdx + 1}`}
                            className={`h-9 rounded-md border text-[11px] font-mono font-bold transition-transform flex flex-col items-center justify-center ${cellColor} ${
                              isCurrent ? 'scale-105 outline outline-2 outline-primary-600' : ''
                            }`}
                          >
                            <span>{stepVal === 2 ? 'X' : stepVal === 1 ? '●' : stepIdx + 1}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}

            <p dir="auto" className="text-xs text-neutral-500">
              {t('stepLegend')}
            </p>
          </div>
        ) : (
          /* Sight-Reading SVG Notation View */
          <div className="space-y-4 min-w-0">
            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50/40 p-2 sm:p-4 max-w-full" dir="ltr">
              <div className="space-y-3 min-w-[300px]">
                {card.measures.map((measure) => {
                  const totalUnits = TIME_SIGNATURES[card.timeSignature].numerator;
                  const unitWidth = totalUnits >= 6 ? 78 : 96;
                  const headerW = measure.index === 0 ? 48 : 16;
                  const barW = headerW + totalUnits * unitWidth + 16;

                  return (
                    <svg
                      key={measure.index}
                      viewBox={`0 0 ${barW} 84`}
                      className="w-full h-auto block bg-white rounded-lg border border-neutral-200/80"
                      role="img"
                      aria-label={`Bar ${measure.index + 1} in ${card.timeSignature}`}
                    >
                      {/* Single-line percussion/rhythm staff */}
                      <line x1={10} y1={48} x2={barW - 10} y2={48} stroke="#a3a3a3" strokeWidth={1.5} />

                      {/* Opening barline & time signature on first bar */}
                      <line x1={10} y1={32} x2={10} y2={64} stroke="#171717" strokeWidth={2} />
                      {measure.index === 0 && (
                        <g>
                          <text x={28} y={44} textAnchor="middle" fontSize={18} fontWeight={800} fill="#171717">
                            {TIME_SIGNATURES[card.timeSignature].numerator}
                          </text>
                          <text x={28} y={62} textAnchor="middle" fontSize={18} fontWeight={800} fill="#171717">
                            {TIME_SIGNATURES[card.timeSignature].denominator}
                          </text>
                        </g>
                      )}

                      {/* Rhythm cells */}
                      {measure.cells.map((cell) => {
                        const cx = headerW + cell.startBeat * unitWidth;
                        const cw = cell.durationBeats * unitWidth;
                        return (
                          <RhythmCellSvg
                            key={cell.id}
                            cell={cell}
                            x={cx}
                            width={cw}
                            isActive={isPlaying && activeCellId === cell.id}
                            showCounts={showCounts}
                          />
                        );
                      })}

                      {/* Closing barline (double barline on final measure) */}
                      {measure.index === card.measures.length - 1 ? (
                        <g>
                          <line x1={barW - 15} y1={32} x2={barW - 15} y2={64} stroke="#171717" strokeWidth={1.6} />
                          <line x1={barW - 10} y1={32} x2={barW - 10} y2={64} stroke="#171717" strokeWidth={3.2} />
                        </g>
                      ) : (
                        <line x1={barW - 10} y1={32} x2={barW - 10} y2={64} stroke="#171717" strokeWidth={1.8} />
                      )}
                    </svg>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span dir="auto">
                {t('cardSummary', {
                  meter: card.timeSignature,
                  bars: card.bars,
                  bpm,
                })}
              </span>
              <span dir="auto">{t('localAudioBadge')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
