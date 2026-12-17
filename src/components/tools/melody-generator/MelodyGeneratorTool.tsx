'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  BAR_OPTIONS,
  DENSITY_OPTIONS,
  RANGE_OPTIONS,
  ROOT_NOTES,
  SCALE_IDS,
  STEPS_PER_BAR,
  TIMBRE_OPTIONS,
  createStarterMelody,
  exportMelodyToAbc,
  exportMelodyToMidi,
  formatSequenceText,
  generateMelody,
  isBlackKey,
  midiToFrequency,
  midiToNoteName,
  shouldUseFlats,
  type BarCount,
  type MelodyConfig,
  type MelodyNote,
  type MelodyPhrase,
  type MelodyRange,
  type RhythmDensity,
  type RootNote,
  type ScaleId,
  type TimbreId,
} from '@/utils/melody';

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

const DEFAULT_CONFIG: MelodyConfig = {
  root: 'C',
  scale: 'major',
  bars: 4,
  bpm: 112,
  range: 'medium',
  density: 'balanced',
  timbre: 'piano',
};

function scheduleSynthNote(
  ctx: AudioContext,
  masterGain: GainNode,
  midi: number,
  startTime: number,
  durationSec: number,
  velocity: number,
  timbre: TimbreId,
  activeNodes: OscillatorNode[]
): void {
  const freq = midiToFrequency(midi);
  const gainScale = Math.max(0.15, Math.min(1, velocity / 127));
  const stopTime = startTime + Math.max(0.08, durationSec) + 0.14;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);

  if (timbre === 'piano') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const h2Gain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    h2Gain.gain.setValueAtTime(0.24, startTime);

    env.gain.linearRampToValueAtTime(0.75 * gainScale, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.28 * gainScale, startTime + Math.min(0.22, durationSec * 0.6));
    env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc1.connect(env);
    osc2.connect(h2Gain);
    h2Gain.connect(env);
    env.connect(masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(stopTime + 0.02);
    osc2.stop(stopTime + 0.02);
    activeNodes.push(osc1, osc2);
    return;
  }

  if (timbre === 'electricPiano') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const tineGain = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 3, startTime);

    tineGain.gain.setValueAtTime(0.28 * gainScale, startTime);
    tineGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.16);

    env.gain.linearRampToValueAtTime(0.72 * gainScale, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.32 * gainScale, startTime + durationSec);
    env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc1.connect(env);
    osc2.connect(tineGain);
    tineGain.connect(env);
    env.connect(masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(stopTime + 0.02);
    osc2.stop(stopTime + 0.02);
    activeNodes.push(osc1, osc2);
    return;
  }

  if (timbre === 'square') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    env.gain.linearRampToValueAtTime(0.42 * gainScale, startTime + 0.01);
    env.gain.setValueAtTime(0.34 * gainScale, startTime + Math.max(0.05, durationSec - 0.03));
    env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc.start(startTime);
    osc.stop(stopTime + 0.02);
    activeNodes.push(osc);
    return;
  }

  // Pluck timbre: bright attack with quick low-pass decay
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(4200, freq * 6), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), startTime + 0.22);
  filter.Q.setValueAtTime(2.0, startTime);

  env.gain.linearRampToValueAtTime(0.68 * gainScale, startTime + 0.006);
  env.gain.exponentialRampToValueAtTime(0.14 * gainScale, startTime + Math.min(0.28, durationSec));
  env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

  osc.connect(filter);
  filter.connect(env);
  env.connect(masterGain);

  osc.start(startTime);
  osc.stop(stopTime + 0.02);
  activeNodes.push(osc);
}

export function MelodyGeneratorTool() {
  const t = useTranslations('tools.melodyGenerator.ui');

  const [config, setConfig] = useState<MelodyConfig>(DEFAULT_CONFIG);
  const [phrase, setPhrase] = useState<MelodyPhrase>(() => createStarterMelody(DEFAULT_CONFIG));
  const [lockedBars, setLockedBars] = useState<number[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeOscRef = useRef<OscillatorNode[]>([]);
  const timerIdsRef = useRef<number[]>([]);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      noticeTimerRef.current = null;
    }, 2600);
  }, []);

  const stopPlayback = useCallback(() => {
    for (const id of timerIdsRef.current) {
      window.clearTimeout(id);
    }
    timerIdsRef.current = [];

    for (const osc of activeOscRef.current) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already-stopped oscillators
      }
    }
    activeOscRef.current = [];
    setIsPlaying(false);
    setActiveStep(-1);
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopPlayback]);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) {
      showNotice(t('audioUnsupported'));
      return null;
    }
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, [showNotice, t]);

  const auditionSingleNote = useCallback(
    (midi: number) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.28, ctx.currentTime);
      master.connect(ctx.destination);
      const localNodes: OscillatorNode[] = [];
      scheduleSynthNote(ctx, master, midi, ctx.currentTime + 0.01, 0.32, 96, config.timbre, localNodes);
    },
    [config.timbre, ensureAudioContext]
  );

  const handlePlayToggle = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    const ctx = ensureAudioContext();
    if (!ctx) return;

    stopPlayback();

    const stepDurationSec = 60 / config.bpm / 2; // eighth-note duration in seconds
    const totalSteps = config.bars * STEPS_PER_BAR;
    const startAudioTime = ctx.currentTime + 0.05;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.28, startAudioTime);
    master.connect(ctx.destination);

    const nodes: OscillatorNode[] = [];
    for (const note of phrase.notes) {
      const noteStart = startAudioTime + note.step * stepDurationSec;
      const noteDur = note.durationSteps * stepDurationSec * 0.92;
      scheduleSynthNote(ctx, master, note.midi, noteStart, noteDur, note.velocity, config.timbre, nodes);
    }
    activeOscRef.current = nodes;
    setIsPlaying(true);

    const timers: number[] = [];
    for (let step = 0; step < totalSteps; step++) {
      const delayMs = Math.max(0, Math.round((0.05 + step * stepDurationSec) * 1000));
      const tid = window.setTimeout(() => {
        setActiveStep(step);
      }, delayMs);
      timers.push(tid);
    }

    const endMs = Math.round((0.08 + totalSteps * stepDurationSec) * 1000);
    const endTid = window.setTimeout(() => {
      stopPlayback();
    }, endMs);
    timers.push(endTid);
    timerIdsRef.current = timers;
  }, [config.bars, config.bpm, config.timbre, ensureAudioContext, isPlaying, phrase.notes, stopPlayback]);

  const handleGenerate = useCallback(() => {
    stopPlayback();
    const lockSet = new Set(lockedBars.filter((b) => b < config.bars));
    if (lockSet.size >= config.bars) {
      showNotice(t('allLockedNotice'));
      return;
    }
    setPhrase(generateMelody(config, phrase.notes, lockSet));
  }, [config, lockedBars, phrase.notes, showNotice, stopPlayback, t]);

  const updateConfigAndRegenerate = useCallback(
    (patch: Partial<MelodyConfig>, clearLocks: boolean) => {
      stopPlayback();
      const nextConfig: MelodyConfig = { ...config, ...patch };
      setConfig(nextConfig);
      const nextLocks = clearLocks
        ? []
        : lockedBars.filter((barIdx) => barIdx < nextConfig.bars);
      if (clearLocks) {
        setLockedBars([]);
      } else if (nextLocks.length !== lockedBars.length) {
        setLockedBars(nextLocks);
      }
      // Changing BPM or Timbre keeps the exact current melody notes intact
      if (
        patch.root === undefined &&
        patch.scale === undefined &&
        patch.bars === undefined &&
        patch.range === undefined &&
        patch.density === undefined
      ) {
        setPhrase((prev) => ({ ...prev, config: nextConfig }));
        return;
      }
      setPhrase(generateMelody(nextConfig, phrase.notes, new Set(nextLocks)));
    },
    [config, lockedBars, phrase.notes, stopPlayback]
  );

  const toggleBarLock = useCallback((barIndex: number) => {
    setLockedBars((prev) =>
      prev.includes(barIndex) ? prev.filter((b) => b !== barIndex) : [...prev, barIndex].sort((a, b) => a - b)
    );
  }, []);

  const abcText = useMemo(() => exportMelodyToAbc(phrase.notes, config), [phrase.notes, config]);
  const sequenceText = useMemo(
    () => formatSequenceText(phrase.notes, config.bars),
    [phrase.notes, config.bars]
  );

  const handleDownloadMidi = useCallback(() => {
    const bytes = exportMelodyToMidi(phrase.notes, config);
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'audio/midi' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `melody-${config.root.replace('#', 'sharp')}-${config.scale}-${config.bpm}bpm.mid`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotice(t('midiExportedNotice'));
  }, [config, phrase.notes, showNotice, t]);

  const handleCopyText = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showNotice(t('copiedNotice'));
      } catch {
        // Fallback for restricted clipboard environments
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        showNotice(t('copiedNotice'));
      }
    },
    [showNotice, t]
  );

  const handleDownloadAbc = useCallback(() => {
    const blob = new Blob([abcText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `melody-${config.root.replace('#', 'sharp')}-${config.scale}-${config.bpm}bpm.abc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotice(t('abcDownloadedNotice'));
  }, [abcText, config.bpm, config.root, config.scale, showNotice, t]);

  // Descending MIDI pitch rows for the Piano Roll (high pitch at top)
  const pitchRows = useMemo(() => [...phrase.pitchPool].reverse(), [phrase.pitchPool]);
  const totalSteps = config.bars * STEPS_PER_BAR;
  const preferFlats = shouldUseFlats(config.root, config.scale);

  // Quick lookup map: `${midi}-${step}` -> MelodyNote (head or continuation)
  const noteCellMap = useMemo(() => {
    const map = new Map<string, { note: MelodyNote; isStart: boolean; isEnd: boolean }>();
    for (const note of phrase.notes) {
      for (let offset = 0; offset < note.durationSteps; offset++) {
        map.set(`${note.midi}-${note.step + offset}`, {
          note,
          isStart: offset === 0,
          isEnd: offset === note.durationSteps - 1,
        });
      }
    }
    return map;
  }, [phrase.notes]);

  // Group notes by bar for clean degree readout
  const notesByBar = useMemo(() => {
    const groups: MelodyNote[][] = Array.from({ length: config.bars }, () => []);
    for (const note of phrase.notes) {
      if (note.bar >= 0 && note.bar < config.bars) {
        groups[note.bar].push(note);
      }
    }
    return groups;
  }, [config.bars, phrase.notes]);

  const lockedSet = useMemo(() => new Set(lockedBars), [lockedBars]);

  const pillBtn = (active: boolean) =>
    `px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors border ${
      active
        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
    }`;

  return (
    <div className="space-y-5 min-w-0">
      {/* Control Panel */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-5 space-y-4 min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 min-w-0">
          {/* Root Key */}
          <div className="min-w-0">
            <label
              htmlFor="melody-root-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-600 mb-1.5"
            >
              {t('keyLabel')}
            </label>
            <select
              id="melody-root-select"
              dir="ltr"
              value={config.root}
              onChange={(e) =>
                updateConfigAndRegenerate({ root: e.target.value as RootNote }, true)
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              {ROOT_NOTES.map((root) => (
                <option key={root} value={root}>
                  {root}
                </option>
              ))}
            </select>
          </div>

          {/* Scale */}
          <div className="min-w-0">
            <label
              htmlFor="melody-scale-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-600 mb-1.5"
            >
              {t('scaleLabel')}
            </label>
            <select
              id="melody-scale-select"
              dir="auto"
              value={config.scale}
              onChange={(e) =>
                updateConfigAndRegenerate({ scale: e.target.value as ScaleId }, true)
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              {SCALE_IDS.map((scaleId) => (
                <option key={scaleId} value={scaleId}>
                  {t(`scales.${scaleId}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Timbre */}
          <div className="min-w-0">
            <label
              htmlFor="melody-timbre-select"
              dir="auto"
              className="block text-xs font-semibold text-neutral-600 mb-1.5"
            >
              {t('timbreLabel')}
            </label>
            <select
              id="melody-timbre-select"
              dir="auto"
              value={config.timbre}
              onChange={(e) =>
                updateConfigAndRegenerate({ timbre: e.target.value as TimbreId }, false)
              }
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              {TIMBRE_OPTIONS.map((timbreId) => (
                <option key={timbreId} value={timbreId}>
                  {t(`timbres.${timbreId}`)}
                </option>
              ))}
            </select>
          </div>

          {/* BPM Slider */}
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="melody-bpm-range"
                dir="auto"
                className="text-xs font-semibold text-neutral-600"
              >
                {t('bpmLabel')}
              </label>
              <span
                dir="ltr"
                className="text-xs font-bold text-primary-700 tabular-nums bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100"
              >
                {t('bpmValue', { bpm: config.bpm })}
              </span>
            </div>
            <input
              id="melody-bpm-range"
              type="range"
              min={60}
              max={180}
              step={2}
              value={config.bpm}
              onChange={(e) =>
                updateConfigAndRegenerate({ bpm: Number(e.target.value) }, false)
              }
              className="w-full accent-primary-600 h-2 bg-neutral-200 rounded-lg cursor-pointer mt-1.5"
            />
          </div>
        </div>

        {/* Bars, Range, Density segmented controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1 min-w-0">
          <div className="min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600 mb-1.5">
              {t('barsLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {BAR_OPTIONS.map((barOpt) => (
                <button
                  key={barOpt}
                  type="button"
                  onClick={() => updateConfigAndRegenerate({ bars: barOpt as BarCount }, false)}
                  className={pillBtn(config.bars === barOpt)}
                >
                  {t('barsUnit', { count: barOpt })}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600 mb-1.5">
              {t('rangeLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {RANGE_OPTIONS.map((rangeOpt) => (
                <button
                  key={rangeOpt}
                  type="button"
                  onClick={() => updateConfigAndRegenerate({ range: rangeOpt as MelodyRange }, true)}
                  className={pillBtn(config.range === rangeOpt)}
                >
                  {t(`ranges.${rangeOpt}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <span dir="auto" className="block text-xs font-semibold text-neutral-600 mb-1.5">
              {t('densityLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DENSITY_OPTIONS.map((densityOpt) => (
                <button
                  key={densityOpt}
                  type="button"
                  onClick={() =>
                    updateConfigAndRegenerate({ density: densityOpt as RhythmDensity }, false)
                  }
                  className={pillBtn(config.density === densityOpt)}
                >
                  {t(`densities.${densityOpt}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Primary Action Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200/80">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 active:scale-[0.99] transition"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span dir="auto">{t('generateBtn')}</span>
          </button>

          <button
            type="button"
            onClick={handlePlayToggle}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition border ${
              isPlaying
                ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isPlaying ? (
              <svg
                aria-hidden="true"
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="6" width="12" height="12" rx="1.5" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <polygon points="6,4 20,12 6,20" />
              </svg>
            )}
            <span dir="auto">{isPlaying ? t('stopBtn') : t('playBtn')}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadMidi}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition"
          >
            <span dir="auto">{t('exportMidiBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyText(abcText)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition"
          >
            <span dir="auto">{t('copyAbcBtn')}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadAbc}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50 transition"
          >
            <span dir="auto">{t('downloadAbcBtn')}</span>
          </button>

          {lockedBars.length > 0 && (
            <button
              type="button"
              onClick={() => setLockedBars([])}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs sm:text-sm font-medium text-amber-800 hover:bg-amber-100 transition"
            >
              <span dir="auto">{t('unlockAllBtn')}</span>
            </button>
          )}
        </div>

        {statusMessage && (
          <p
            role="status"
            aria-live="polite"
            dir="auto"
            className="text-xs sm:text-sm font-medium text-primary-700 bg-primary-50 border border-primary-200 rounded-lg px-3 py-2"
          >
            {statusMessage}
          </p>
        )}
      </div>

      {/* Piano Roll Visualization */}
      <div className="space-y-2.5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h3 dir="auto" className="text-base sm:text-lg font-semibold text-neutral-900">
              {t('pianoRollTitle')}
            </h3>
            <p dir="auto" className="text-xs text-neutral-500">
              {t('pianoRollHint')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              dir="auto"
              className="rounded-full bg-neutral-100 border border-neutral-200 px-2.5 py-0.5 text-xs font-medium text-neutral-700 tabular-nums"
            >
              {t('noteCountBadge', { count: phrase.notes.length })}
            </span>
            {lockedBars.length > 0 && (
              <span
                dir="auto"
                className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800 tabular-nums"
              >
                {t('lockedCountBadge', { count: lockedBars.length })}
              </span>
            )}
          </div>
        </div>

        <div
          dir="ltr"
          className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-950 p-2 sm:p-3 shadow-inner"
        >
          <div
            className="grid gap-px bg-neutral-800/80"
            style={{
              gridTemplateColumns: `52px repeat(${totalSteps}, minmax(22px, 1fr))`,
              minWidth: `${52 + totalSteps * 24}px`,
            }}
          >
            {/* Bar Header + Lock Controls */}
            <div className="bg-neutral-900 px-1.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-400 flex items-center justify-center">
              {config.root}
            </div>
            {Array.from({ length: config.bars }, (_, barIdx) => {
              const isLocked = lockedSet.has(barIdx);
              return (
                <div
                  key={`bar-hdr-${barIdx}`}
                  style={{ gridColumn: `span ${STEPS_PER_BAR} / span ${STEPS_PER_BAR}` }}
                  className={`flex items-center justify-between gap-1 px-2 py-1.5 text-xs font-medium border-s border-neutral-700 ${
                    isLocked ? 'bg-amber-950/60 text-amber-200' : 'bg-neutral-900 text-neutral-300'
                  }`}
                >
                  <span className="tabular-nums truncate">{t('barLabel', { n: barIdx + 1 })}</span>
                  <button
                    type="button"
                    onClick={() => toggleBarLock(barIdx)}
                    aria-pressed={isLocked}
                    aria-label={
                      isLocked
                        ? t('unlockBarAria', { n: barIdx + 1 })
                        : t('lockBarAria', { n: barIdx + 1 })
                    }
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold transition ${
                      isLocked
                        ? 'bg-amber-500 text-neutral-950 hover:bg-amber-400'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    <svg
                      aria-hidden="true"
                      className="w-3 h-3 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {isLocked ? (
                        <>
                          <rect x="4" y="11" width="16" height="10" rx="2" />
                          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </>
                      ) : (
                        <>
                          <rect x="4" y="11" width="16" height="10" rx="2" />
                          <path d="M8 11V7a4 4 0 0 1 7.4-2" />
                        </>
                      )}
                    </svg>
                    {isLocked && <span>{t('lockedTag')}</span>}
                  </button>
                </div>
              );
            })}

            {/* Pitch Rows */}
            {pitchRows.map((midi) => {
              const label = midiToNoteName(midi, preferFlats);
              const black = isBlackKey(midi);
              const isTonic = ((midi - ROOT_NOTES.indexOf(config.root)) % 12 + 12) % 12 === 0;

              return (
                <div key={`row-${midi}`} className="contents">
                  <button
                    type="button"
                    onClick={() => auditionSingleNote(midi)}
                    className={`px-1.5 h-6 text-[11px] font-mono flex items-center justify-between transition hover:bg-primary-900/60 ${
                      isTonic
                        ? 'bg-primary-950/80 text-primary-200 font-bold'
                        : black
                          ? 'bg-neutral-900 text-neutral-400'
                          : 'bg-neutral-950 text-neutral-300'
                    }`}
                  >
                    <span>{label}</span>
                  </button>

                  {Array.from({ length: totalSteps }, (_, step) => {
                    const barIdx = Math.floor(step / STEPS_PER_BAR);
                    const isBarBoundary = step % STEPS_PER_BAR === 0;
                    const isBeatBoundary = step % 2 === 0;
                    const isPlayhead = activeStep === step;
                    const isBarLocked = lockedSet.has(barIdx);
                    const cell = noteCellMap.get(`${midi}-${step}`);

                    if (cell) {
                      return (
                        <button
                          key={`cell-${midi}-${step}`}
                          type="button"
                          onClick={() => auditionSingleNote(cell.note.midi)}
                          title={`${cell.note.noteName} (${cell.note.degree})`}
                          className={`h-6 relative flex items-center justify-center text-[10px] font-bold transition-colors ${
                            isPlayhead
                              ? 'bg-emerald-400 text-neutral-950'
                              : isBarLocked
                                ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300'
                                : 'bg-primary-500 text-white hover:bg-primary-400'
                          } ${cell.isStart ? 'rounded-s-sm' : ''} ${cell.isEnd ? 'rounded-e-sm' : ''}`}
                        >
                          {cell.isStart ? cell.note.degree : ''}
                        </button>
                      );
                    }

                    return (
                      <div
                        key={`cell-${midi}-${step}`}
                        className={`h-6 ${
                          isPlayhead
                            ? 'bg-emerald-500/25'
                            : isTonic
                              ? 'bg-primary-950/35'
                              : isBarBoundary
                                ? 'bg-neutral-900/95'
                                : isBeatBoundary
                                  ? 'bg-neutral-900/65'
                                  : 'bg-neutral-950'
                        } ${isBarBoundary ? 'border-s border-neutral-700' : ''}`}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Note Names & Scale Degrees Readout */}
      <div
        aria-live="polite"
        className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 dir="auto" className="text-sm sm:text-base font-semibold text-neutral-900">
            {t('sequenceTitle')}
          </h3>
          <button
            type="button"
            onClick={() => void handleCopyText(sequenceText)}
            className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition"
          >
            {t('copyNotesBtn')}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
          {notesByBar.map((barNotes, barIdx) => {
            const isLocked = lockedSet.has(barIdx);
            return (
              <div
                key={`seq-bar-${barIdx}`}
                className={`rounded-lg border p-2.5 min-w-0 space-y-1.5 ${
                  isLocked
                    ? 'border-amber-200 bg-amber-50/50'
                    : 'border-neutral-200 bg-neutral-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span dir="auto" className="text-xs font-semibold text-neutral-600">
                    {t('barLabel', { n: barIdx + 1 })}
                  </span>
                  {isLocked && (
                    <span
                      dir="auto"
                      className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded"
                    >
                      {t('lockedTag')}
                    </span>
                  )}
                </div>
                <div dir="ltr" className="flex flex-wrap gap-1.5">
                  {barNotes.map((note) => {
                    const isActive =
                      activeStep >= note.step && activeStep < note.step + note.durationSteps;
                    return (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => auditionSingleNote(note.midi)}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-mono border transition ${
                          isActive
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white text-neutral-800 border-neutral-200 hover:border-primary-300'
                        }`}
                      >
                        <span className="font-semibold">{note.noteName}</span>
                        <span className={isActive ? 'text-emerald-100' : 'text-neutral-400'}>/</span>
                        <span className={isActive ? 'text-white' : 'text-primary-700 font-semibold'}>
                          {note.degree}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ABC Notation Preview */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 space-y-2 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
            {t('abcTitle')}
          </h3>
          <button
            type="button"
            onClick={() => void handleCopyText(abcText)}
            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition"
          >
            {t('copyAbcBtn')}
          </button>
        </div>
        <pre
          dir="ltr"
          className="overflow-x-auto rounded-lg border border-neutral-200 bg-white p-3 text-xs font-mono text-neutral-800 leading-relaxed"
        >
          {abcText}
        </pre>
      </div>
    </div>
  );
}
