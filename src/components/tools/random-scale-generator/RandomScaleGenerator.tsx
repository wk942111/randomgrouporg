'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  NATURAL_ROOT_PCS,
  ROOT_OPTIONS,
  SCALE_DEFINITIONS,
  SCALE_PRESETS,
  buildScale,
  buildTwelveKeyCycle,
  drawScaleSequence,
  getGuitarFretboard,
  getPianoKeys,
  getPlaybackMidiSequence,
  midiToFrequency,
  type GeneratedScale,
  type PlaybackDirection,
  type ScaleId,
} from '@/utils/musicScales';

type PracticeMode = 'sequence' | 'cycle12';
type FretDisplay = 'notes' | 'degrees';

const FRET_MARKERS = new Set([3, 5, 7, 9, 12]);

export function RandomScaleGenerator() {
  const t = useTranslations('tools.randomScaleGenerator.ui');

  const [practiceMode, setPracticeMode] = useState<PracticeMode>('sequence');
  const [selectedRoots, setSelectedRoots] = useState<number[]>(() =>
    ROOT_OPTIONS.map((root) => root.pc)
  );
  const [selectedScales, setSelectedScales] = useState<ScaleId[]>([
    'major',
    'naturalMinor',
    'harmonicMinor',
    'melodicMinor',
    'dorian',
    'phrygian',
    'lydian',
    'mixolydian',
    'majorPentatonic',
    'minorPentatonic',
    'blues',
  ]);
  const [sequenceCount, setSequenceCount] = useState<number>(4);

  // Initial deterministic display state (C Major) before client draw, then interactive draws use Web Crypto
  const [sequence, setSequence] = useState<GeneratedScale[]>(() => [
    buildScale(0, 'major', 'initial-c-major'),
  ]);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // 12-key without-replacement checklist state
  const [cycleDeck, setCycleDeck] = useState<GeneratedScale[]>([]);
  const [cycleChecked, setCycleChecked] = useState<Record<string, boolean>>({});
  const [cycleIndex, setCycleIndex] = useState<number>(0);

  // Visual & audio controls
  const [bpm, setBpm] = useState<number>(100);
  const [direction, setDirection] = useState<PlaybackDirection>('asc');
  const [fretDisplay, setFretDisplay] = useState<FretDisplay>('notes');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playingMidi, setPlayingMidi] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);

  const stopPlayback = useCallback(() => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current = [];
    setIsPlaying(false);
    setPlayingMidi(null);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const triggerSingleNote = useCallback(
    (midi: number, durationSec = 0.45) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const freq = midiToFrequency(midi);

      const oscMain = ctx.createOscillator();
      const oscHarmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmonicGain = ctx.createGain();

      oscMain.type = 'triangle';
      oscMain.frequency.setValueAtTime(freq, now);

      oscHarmonic.type = 'sine';
      oscHarmonic.frequency.setValueAtTime(freq * 2, now);
      harmonicGain.gain.setValueAtTime(0.14, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

      oscMain.connect(gain);
      oscHarmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(ctx.destination);

      oscMain.start(now);
      oscHarmonic.start(now);
      oscMain.stop(now + durationSec + 0.03);
      oscHarmonic.stop(now + durationSec + 0.03);
    },
    [ensureAudioContext]
  );

  // Initialize 12-key cycle lazily when entering cycle12 mode
  const handleModeChange = (nextMode: PracticeMode) => {
    stopPlayback();
    setPracticeMode(nextMode);
    setErrorMsg('');
    if (nextMode === 'cycle12' && cycleDeck.length === 0) {
      const scalesToUse = selectedScales.length > 0 ? selectedScales : (['major'] as ScaleId[]);
      setCycleDeck(buildTwelveKeyCycle(scalesToUse));
      setCycleChecked({});
      setCycleIndex(0);
    }
  };

  const activeList = practiceMode === 'sequence' ? sequence : cycleDeck;
  const activeScale =
    practiceMode === 'sequence'
      ? sequence[activeIndex] ?? sequence[0]
      : cycleDeck[cycleIndex] ?? cycleDeck[0] ?? sequence[0];

  const pianoKeys = useMemo(() => getPianoKeys(activeScale), [activeScale]);
  const guitarRows = useMemo(() => getGuitarFretboard(activeScale), [activeScale]);

  const whiteKeys = useMemo(() => pianoKeys.filter((key) => !key.isBlack), [pianoKeys]);
  const blackKeysByWhiteIdx = useMemo(() => {
    // Map each black key to the white-key index immediately preceding it
    const map = new Map<number, (typeof pianoKeys)[number]>();
    let whiteIdx = -1;
    for (const key of pianoKeys) {
      if (!key.isBlack) {
        whiteIdx += 1;
      } else if (whiteIdx >= 0) {
        map.set(whiteIdx, key);
      }
    }
    return map;
  }, [pianoKeys]);

  const toggleRoot = (pc: number) => {
    setErrorMsg('');
    setSelectedRoots((prev) =>
      prev.includes(pc) ? prev.filter((item) => item !== pc) : [...prev, pc].sort((a, b) => a - b)
    );
  };

  const toggleScale = (id: ScaleId) => {
    setErrorMsg('');
    setSelectedScales((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyScalePreset = (preset: keyof typeof SCALE_PRESETS) => {
    setErrorMsg('');
    setSelectedScales([...SCALE_PRESETS[preset]]);
  };

  const handleDrawSequence = () => {
    stopPlayback();
    if (selectedRoots.length === 0) {
      setErrorMsg(t('errorNoRoots'));
      return;
    }
    if (selectedScales.length === 0) {
      setErrorMsg(t('errorNoScales'));
      return;
    }
    setErrorMsg('');
    const next = drawScaleSequence(selectedRoots, selectedScales, sequenceCount);
    setSequence(next);
    setActiveIndex(0);
  };

  const handleNewTwelveKeyCycle = () => {
    stopPlayback();
    if (selectedScales.length === 0) {
      setErrorMsg(t('errorNoScales'));
      return;
    }
    setErrorMsg('');
    setCycleDeck(buildTwelveKeyCycle(selectedScales));
    setCycleChecked({});
    setCycleIndex(0);
  };

  const handleToggleCycleCheck = (uid: string) => {
    setCycleChecked((prev) => ({ ...prev, [uid]: !prev[uid] }));
  };

  const handleMarkAndNext = () => {
    stopPlayback();
    if (cycleDeck.length === 0) return;
    const current = cycleDeck[cycleIndex];
    const nextChecked = { ...cycleChecked, [current.uid]: true };
    setCycleChecked(nextChecked);

    const nextUnchecked = cycleDeck.findIndex(
      (item, idx) => idx > cycleIndex && !nextChecked[item.uid]
    );
    if (nextUnchecked !== -1) {
      setCycleIndex(nextUnchecked);
      return;
    }
    const wrapUnchecked = cycleDeck.findIndex((item) => !nextChecked[item.uid]);
    if (wrapUnchecked !== -1) {
      setCycleIndex(wrapUnchecked);
    }
  };

  const handlePlayScale = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    const seq = getPlaybackMidiSequence(activeScale, direction);
    const stepMs = Math.round((60 / Math.max(40, Math.min(200, bpm))) * 1000);
    const noteDurationSec = Math.max(0.24, Math.min(0.85, (stepMs / 1000) * 0.92));

    setIsPlaying(true);
    timersRef.current = [];

    seq.forEach((midi, idx) => {
      const timerId = window.setTimeout(() => {
        setPlayingMidi(midi);
        triggerSingleNote(midi, noteDurationSec);
      }, idx * stepMs);
      timersRef.current.push(timerId);
    });

    const endTimer = window.setTimeout(() => {
      setIsPlaying(false);
      setPlayingMidi(null);
      timersRef.current = [];
    }, seq.length * stepMs + 120);
    timersRef.current.push(endTimer);
  };

  const handleKeyClick = (midi: number) => {
    setPlayingMidi(midi);
    triggerSingleNote(midi, 0.55);
    window.setTimeout(() => {
      setPlayingMidi((curr) => (curr === midi ? null : curr));
    }, 320);
  };

  const formatScaleTitle = (item: GeneratedScale) =>
    `${item.rootName} ${t(`scales.${item.scaleId}`)}`;

  const completedCycleCount = useMemo(
    () => cycleDeck.filter((item) => cycleChecked[item.uid]).length,
    [cycleDeck, cycleChecked]
  );

  const buildPlainText = () => {
    const header =
      practiceMode === 'cycle12'
        ? t('exportCycleHeader', { done: completedCycleCount, total: cycleDeck.length || 12 })
        : t('exportSeqHeader', { count: activeList.length });
    const lines = activeList.map((item, idx) => {
      const mark =
        practiceMode === 'cycle12' ? (cycleChecked[item.uid] ? '[x] ' : '[ ] ') : '';
      return `${idx + 1}. ${mark}${formatScaleTitle(item)} | ${item.accidentalSummary} | ${item.notes.join(' - ')} | ${item.formula}`;
    });
    return [header, ...lines].join('\n');
  };

  const buildCsv = () => {
    const headers = [
      t('csvIndex'),
      t('csvScale'),
      t('csvKeySignature'),
      t('csvNotes'),
      t('csvFormula'),
      ...(practiceMode === 'cycle12' ? [t('csvStatus')] : []),
    ];
    const rows = activeList.map((item, idx) => {
      const cols = [
        String(idx + 1),
        formatScaleTitle(item),
        item.accidentalSummary,
        item.notes.join(' '),
        item.formula,
      ];
      if (practiceMode === 'cycle12') {
        cols.push(cycleChecked[item.uid] ? t('statusDone') : t('statusPending'));
      }
      return cols.map(csvCell).join(',');
    });
    return [headers.map(csvCell).join(','), ...rows].join('\n');
  };

  const groupedScales = useMemo(
    () => ({
      majorMinor: SCALE_DEFINITIONS.filter((s) => s.category === 'majorMinor'),
      modes: SCALE_DEFINITIONS.filter((s) => s.category === 'modes'),
      pentatonicBlues: SCALE_DEFINITIONS.filter((s) => s.category === 'pentatonicBlues'),
    }),
    []
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 min-w-0">
      {/* Control Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 min-w-0">
          <OptionToggle<PracticeMode>
            label={t('modeLabel')}
            value={practiceMode}
            onChange={handleModeChange}
            options={[
              { value: 'sequence', label: t('modeSequence') },
              { value: 'cycle12', label: t('modeCycle12') },
            ]}
          />

          {practiceMode === 'sequence' ? (
            <NumberStepper
              label={t('sequenceCountLabel')}
              value={sequenceCount}
              onChange={setSequenceCount}
              min={1}
              max={8}
            />
          ) : (
            <div className="rounded-lg border border-primary-100 bg-primary-50/60 px-3.5 py-2.5 text-sm text-primary-900 min-w-0">
              <span dir="auto" className="font-medium break-words">
                {t('cycleProgressLabel', {
                  done: completedCycleCount,
                  total: cycleDeck.length || 12,
                })}
              </span>
            </div>
          )}
        </div>

        {/* Root Keys Filter (only editable in Sequence mode; Cycle 12 uses all 12 keys) */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {practiceMode === 'cycle12' ? t('rootsLockedLabel') : t('rootsLabel')}
            </span>
            {practiceMode === 'sequence' && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setSelectedRoots(ROOT_OPTIONS.map((r) => r.pc));
                  }}
                  className="text-xs font-medium text-primary-700 hover:underline"
                >
                  {t('selectAllRoots')}
                </button>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setSelectedRoots([...NATURAL_ROOT_PCS]);
                  }}
                  className="text-xs font-medium text-primary-700 hover:underline"
                >
                  {t('selectNaturalRoots')}
                </button>
              </div>
            )}
          </div>

          <div dir="ltr" className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5">
            {ROOT_OPTIONS.map((root) => {
              const active = practiceMode === 'cycle12' || selectedRoots.includes(root.pc);
              return (
                <button
                  key={root.pc}
                  type="button"
                  disabled={practiceMode === 'cycle12'}
                  aria-pressed={active}
                  onClick={() => toggleRoot(root.pc)}
                  className={`rounded-lg border px-1.5 py-2 text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                    active
                      ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300 hover:text-neutral-900'
                  } disabled:opacity-80`}
                >
                  {root.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scale Types Filter */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
              {t('scalesLabel')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', t('presetAll')],
                  ['majorMinor', t('presetMajorMinor')],
                  ['churchModes', t('presetChurchModes')],
                  ['pentatonicBlues', t('presetPentatonicBlues')],
                ] as const
              ).map(([presetKey, label]) => (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => applyScalePreset(presetKey)}
                  className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {(
              [
                ['majorMinor', t('groupMajorMinor'), groupedScales.majorMinor],
                ['modes', t('groupModes'), groupedScales.modes],
                ['pentatonicBlues', t('groupPentatonicBlues'), groupedScales.pentatonicBlues],
              ] as const
            ).map(([groupKey, groupLabel, defs]) => (
              <div key={groupKey} className="space-y-1.5 min-w-0">
                <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {groupLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {defs.map((def) => {
                    const active = selectedScales.includes(def.id);
                    return (
                      <button
                        key={def.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleScale(def.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                          active
                            ? 'border-primary-600 bg-primary-50 text-primary-800'
                            : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                        }`}
                      >
                        {t(`scales.${def.id}`)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <p
            role="alert"
            dir="auto"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 break-words"
          >
            {errorMsg}
          </p>
        )}

        {/* Primary Draw CTA */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {practiceMode === 'sequence' ? (
            <button
              type="button"
              onClick={handleDrawSequence}
              className="btn btn-primary w-full sm:w-auto text-base px-6 py-3"
            >
              {sequenceCount === 1
                ? t('drawOneButton')
                : t('drawSequenceButton', { count: sequenceCount })}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleMarkAndNext}
                className="btn btn-primary w-full sm:w-auto text-base px-6 py-3"
              >
                {t('markDoneNextButton')}
              </button>
              <button
                type="button"
                onClick={handleNewTwelveKeyCycle}
                className="btn btn-secondary w-full sm:w-auto text-sm px-4 py-3 border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-800"
              >
                {t('reshuffleCycleButton')}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Results & Interactive Visualizers */}
      <div className="card p-4 sm:p-6 bg-white space-y-6 min-w-0" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4 min-w-0">
          <div className="min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-600">
              {practiceMode === 'cycle12' ? t('cycleActiveLabel') : t('activeScaleLabel')}
            </p>
            <h2
              dir="auto"
              className="mt-1 text-2xl sm:text-3xl font-extrabold text-neutral-900 break-words"
            >
              {formatScaleTitle(activeScale)}
            </h2>
          </div>

          <ResultToolbar
            getText={buildPlainText}
            getCsv={buildCsv}
            fileName={practiceMode === 'cycle12' ? 'random_12_key_scales' : 'random_scale_sequence'}
            labels={{
              copy: t('copyButton'),
              copied: t('copied'),
              exportTxt: t('exportTxt'),
              exportCsv: t('exportCsv'),
            }}
          />
        </div>

        {/* Scale Metadata Strip: Key Signature, Formula, Note Count */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <p dir="auto" className="text-xs font-medium text-neutral-500">
              {t('keySignatureLabel')}
            </p>
            <p dir="ltr" className="mt-1 text-sm sm:text-base font-bold text-neutral-900 break-words">
              {activeScale.accidentalSummary}
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <p dir="auto" className="text-xs font-medium text-neutral-500">
              {t('formulaLabel')}
            </p>
            <p dir="ltr" className="mt-1 text-sm sm:text-base font-mono font-bold text-neutral-900 break-words">
              {activeScale.formula}
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 min-w-0">
            <p dir="auto" className="text-xs font-medium text-neutral-500">
              {t('notesCountLabel')}
            </p>
            <p dir="auto" className="mt-1 text-sm sm:text-base font-bold text-neutral-900">
              {t('notesCountValue', { count: activeScale.notes.length })}
            </p>
          </div>
        </div>

        {/* Scale Tones Ribbon (Clickable to audition each pitch) */}
        <div className="space-y-2 min-w-0">
          <p dir="auto" className="text-xs font-medium text-neutral-500">
            {t('scaleNotesHint')}
          </p>
          <div dir="ltr" className="flex flex-wrap gap-2">
            {activeScale.notes.map((note, idx) => {
              const midi = activeScale.midiNotes[idx];
              const isSounding = playingMidi === midi;
              const isRoot = idx === 0;
              return (
                <button
                  key={`${note}-${idx}`}
                  type="button"
                  onClick={() => handleKeyClick(midi)}
                  className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2 min-w-[3rem] transition-all ${
                    isSounding
                      ? 'border-amber-500 bg-amber-400 text-neutral-950 scale-105 shadow-md'
                      : isRoot
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-primary-200 bg-primary-50/70 text-primary-900 hover:bg-primary-100'
                  }`}
                >
                  <span className="text-base sm:text-lg font-bold leading-tight">{note}</span>
                  <span
                    className={`text-[11px] font-medium ${
                      isSounding
                        ? 'text-neutral-900'
                        : isRoot
                          ? 'text-primary-100'
                          : 'text-primary-600'
                    }`}
                  >
                    {activeScale.degreeLabels[idx]}
                  </span>
                </button>
              );
            })}
            {/* Octave root completion badge */}
            <button
              type="button"
              onClick={() => handleKeyClick(activeScale.midiNotes[activeScale.midiNotes.length - 1])}
              className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2 min-w-[3rem] transition-all ${
                playingMidi === activeScale.midiNotes[activeScale.midiNotes.length - 1]
                  ? 'border-amber-500 bg-amber-400 text-neutral-950 scale-105 shadow-md'
                  : 'border-dashed border-primary-400 bg-white text-primary-700 hover:bg-primary-50'
              }`}
            >
              <span className="text-base sm:text-lg font-bold leading-tight">
                {activeScale.rootName}
              </span>
              <span className="text-[11px] font-medium text-primary-600">8</span>
            </button>
          </div>
        </div>

        {/* Web Audio Playback Controls */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handlePlayScale}
              className={`btn px-5 py-2.5 text-sm font-semibold ${
                isPlaying
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'btn-primary'
              }`}
            >
              {isPlaying ? t('stopAudioButton') : t('playAudioButton')}
            </button>

            <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-1 gap-1">
              {(
                [
                  ['asc', t('dirAsc')],
                  ['desc', t('dirDesc')],
                  ['upDown', t('dirUpDown')],
                ] as const
              ).map(([dirKey, label]) => (
                <button
                  key={dirKey}
                  type="button"
                  aria-pressed={direction === dirKey}
                  onClick={() => {
                    stopPlayback();
                    setDirection(dirKey);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    direction === dirKey
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 min-w-0">
            <label
              htmlFor="scale-bpm-slider"
              dir="auto"
              className="text-xs sm:text-sm font-medium text-neutral-700 whitespace-nowrap"
            >
              {t('bpmLabel', { bpm })}
            </label>
            <input
              id="scale-bpm-slider"
              type="range"
              min={40}
              max={200}
              step={5}
              value={bpm}
              onChange={(event) => {
                stopPlayback();
                setBpm(Number(event.target.value));
              }}
              className="w-32 sm:w-40 accent-primary-600"
            />
          </div>
        </div>

        {/* Interactive 2-Octave Piano Keyboard */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('pianoHeading')}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary-600" />
                {t('legendRoot')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                {t('legendScaleTone')}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div
              dir="ltr"
              className="relative flex select-none rounded-xl border border-neutral-300 bg-neutral-900 p-1.5 min-w-[540px]"
            >
              {whiteKeys.map((wKey, wIdx) => {
                const blackKey = blackKeysByWhiteIdx.get(wIdx);
                const wSounding = playingMidi === wKey.midi;
                return (
                  <div key={wKey.midi} className="relative flex-1 min-w-[36px]">
                    <button
                      type="button"
                      onClick={() => handleKeyClick(wKey.midi)}
                      aria-label={wKey.noteLabel}
                      className={`flex h-32 w-full flex-col items-center justify-end rounded-b-md border border-neutral-300 pb-2 text-xs font-bold transition-colors ${
                        wSounding
                          ? 'bg-amber-300 text-neutral-950'
                          : wKey.isRoot
                            ? 'bg-primary-600 text-white'
                            : wKey.isInScale
                              ? 'bg-sky-100 text-sky-900 hover:bg-sky-200'
                              : 'bg-white text-neutral-400 hover:bg-neutral-50'
                      }`}
                    >
                      {wKey.isInScale && (
                        <>
                          <span>{wKey.noteLabel}</span>
                          <span
                            className={`text-[10px] font-medium ${
                              wSounding
                                ? 'text-neutral-900'
                                : wKey.isRoot
                                  ? 'text-primary-100'
                                  : 'text-sky-700'
                            }`}
                          >
                            {wKey.degreeLabel}
                          </span>
                        </>
                      )}
                    </button>

                    {blackKey && (
                      <button
                        type="button"
                        onClick={() => handleKeyClick(blackKey.midi)}
                        aria-label={blackKey.noteLabel}
                        className={`absolute top-0 right-0 z-10 flex h-20 w-[64%] translate-x-1/2 flex-col items-center justify-end rounded-b-md border border-neutral-800 pb-1.5 text-[10px] font-bold shadow transition-colors ${
                          playingMidi === blackKey.midi
                            ? 'bg-amber-400 text-neutral-950'
                            : blackKey.isRoot
                              ? 'bg-primary-600 text-white'
                              : blackKey.isInScale
                                ? 'bg-sky-600 text-white hover:bg-sky-500'
                                : 'bg-neutral-900 text-neutral-500 hover:bg-neutral-800'
                        }`}
                      >
                        {blackKey.isInScale && (
                          <span className="leading-none">{blackKey.noteLabel}</span>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Guitar 12-Fret Fretboard */}
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('guitarHeading')}
            </h3>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 gap-1">
              <button
                type="button"
                aria-pressed={fretDisplay === 'notes'}
                onClick={() => setFretDisplay('notes')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  fretDisplay === 'notes'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('fretShowNotes')}
              </button>
              <button
                type="button"
                aria-pressed={fretDisplay === 'degrees'}
                onClick={() => setFretDisplay('degrees')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  fretDisplay === 'degrees'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('fretShowDegrees')}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div
              dir="ltr"
              className="rounded-xl border border-neutral-200 bg-amber-50/40 p-3 min-w-[640px]"
            >
              {/* Fret numbers header */}
              <div className="grid grid-cols-[44px_repeat(12,minmax(44px,1fr))] mb-1 text-center text-[11px] font-semibold text-neutral-500">
                <span>0</span>
                {Array.from({ length: 12 }, (_, idx) => {
                  const fretNum = idx + 1;
                  return (
                    <span
                      key={fretNum}
                      className={FRET_MARKERS.has(fretNum) ? 'text-primary-700 font-bold' : ''}
                    >
                      {fretNum}
                    </span>
                  );
                })}
              </div>

              {/* 6 Strings */}
              <div className="space-y-1">
                {guitarRows.map((row) => (
                  <div
                    key={row.stringNumber}
                    className="grid grid-cols-[44px_repeat(12,minmax(44px,1fr))] items-center"
                  >
                    {row.frets.map((cell) => {
                      const sounding = playingMidi === cell.midi;
                      const label =
                        fretDisplay === 'notes'
                          ? cell.noteLabel
                          : cell.degreeLabel ?? '';
                      return (
                        <div
                          key={cell.fret}
                          className={`relative flex h-8 items-center justify-center ${
                            cell.fret === 0
                              ? 'border-r-4 border-neutral-700 bg-neutral-100/70'
                              : 'border-r border-neutral-300'
                          }`}
                        >
                          {/* Guitar string horizontal line */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-neutral-400"
                            style={{ height: `${1 + (row.stringNumber - 1) * 0.35}px` }}
                          />
                          {cell.isInScale ? (
                            <button
                              type="button"
                              onClick={() => handleKeyClick(cell.midi)}
                              aria-label={`${row.openLabel} ${cell.fret} ${cell.noteLabel}`}
                              className={`relative z-10 flex h-6 min-w-[26px] items-center justify-center rounded-full px-1 text-[11px] font-bold shadow-sm transition-transform hover:scale-110 ${
                                sounding
                                  ? 'bg-amber-400 text-neutral-950 scale-110'
                                  : cell.isRoot
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-sky-600 text-white'
                              }`}
                            >
                              {label}
                            </button>
                          ) : cell.fret === 0 ? (
                            <span className="relative z-10 rounded bg-white/80 px-1 text-[10px] font-medium text-neutral-400">
                              {row.openLabel}
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Practice Sequence Cards OR 12-Key Checklist Grid */}
        {practiceMode === 'sequence' && sequence.length > 1 && (
          <div className="space-y-3 pt-2 border-t border-neutral-100 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
              {t('sequenceListHeading', { count: sequence.length })}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {sequence.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.uid}
                    type="button"
                    onClick={() => {
                      stopPlayback();
                      setActiveIndex(idx);
                    }}
                    className={`rounded-xl border p-3 text-start transition-all min-w-0 ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                        : 'border-neutral-200 bg-white hover:border-primary-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="text-xs font-bold text-primary-600 tabular-nums"
                      >
                        #{idx + 1}
                      </span>
                      <span dir="ltr" className="text-[11px] text-neutral-500">
                        {item.accidentalSummary.split(' ')[0]}
                      </span>
                    </div>
                    <p
                      dir="auto"
                      className="mt-1 text-sm font-bold text-neutral-900 break-words"
                    >
                      {formatScaleTitle(item)}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-1 text-xs font-mono text-neutral-600 truncate"
                    >
                      {item.notes.join(' · ')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {practiceMode === 'cycle12' && cycleDeck.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-neutral-100 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 dir="auto" className="text-sm font-semibold text-neutral-900">
                {t('cycleChecklistHeading')}
              </h3>
              <span dir="ltr" className="text-xs font-semibold text-primary-700 tabular-nums">
                {completedCycleCount} / {cycleDeck.length}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{
                  width: `${Math.round((completedCycleCount / Math.max(1, cycleDeck.length)) * 100)}%`,
                }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {cycleDeck.map((item, idx) => {
                const isSelected = idx === cycleIndex;
                const isDone = Boolean(cycleChecked[item.uid]);
                return (
                  <div
                    key={item.uid}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-all min-w-0 ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50/70 ring-1 ring-primary-600'
                        : isDone
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setCycleIndex(idx);
                      }}
                      className="flex-1 text-start min-w-0"
                    >
                      <p
                        dir="auto"
                        className={`text-sm font-bold break-words ${
                          isDone ? 'text-emerald-900 line-through' : 'text-neutral-900'
                        }`}
                      >
                        <span dir="ltr" className="me-1.5 text-xs text-primary-600">
                          {idx + 1}.
                        </span>
                        {formatScaleTitle(item)}
                      </p>
                      <p dir="ltr" className="text-xs text-neutral-500 truncate">
                        {item.notes.join(' · ')}
                      </p>
                    </button>
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => handleToggleCycleCheck(item.uid)}
                      aria-label={formatScaleTitle(item)}
                      className="h-4 w-4 shrink-0 rounded border-neutral-300 accent-emerald-600 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
