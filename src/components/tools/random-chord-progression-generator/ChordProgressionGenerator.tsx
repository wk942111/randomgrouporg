'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import {
  BarLength,
  ChordComplexity,
  createInitialProgression,
  DEFAULT_BPM,
  generateChordProgression,
  HarmonicFunction,
  KeySelection,
  MAX_BPM,
  MIN_BPM,
  MUSICAL_KEYS,
  playChordWithContext,
  ProgressionChord,
  ProgressionResult,
  ScaleType,
  StyleTemplate,
} from '@/utils/chordProgression';

const FUNCTION_BADGE_CLASS: Record<HarmonicFunction, string> = {
  T: 'bg-primary-100 text-primary-800 border-primary-200',
  S: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  D: 'bg-amber-100 text-amber-800 border-amber-200',
};

function getAudioContextCtor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function ChordProgressionGenerator() {
  const t = useTranslations('tools.chordProgressionGenerator.ui');

  const [keySelection, setKeySelection] = useState<KeySelection>('C');
  const [scale, setScale] = useState<ScaleType>('major');
  const [style, setStyle] = useState<StyleTemplate>('pop');
  const [bars, setBars] = useState<BarLength>(4);
  const [complexity, setComplexity] = useState<ChordComplexity>('sevenths');
  const [bpm, setBpm] = useState<number>(DEFAULT_BPM);
  const [loopPlayback, setLoopPlayback] = useState<boolean>(true);

  const [progression, setProgression] = useState<ProgressionResult>(() =>
    createInitialProgression()
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);
  const [audioUnavailable, setAudioUnavailable] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopCurrentNoteRef = useRef<(() => void) | null>(null);
  const stepTimerRef = useRef<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const progressionRef = useRef<ProgressionResult>(progression);
  const bpmRef = useRef<number>(bpm);
  const loopRef = useRef<boolean>(loopPlayback);

  useEffect(() => {
    progressionRef.current = progression;
  }, [progression]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    loopRef.current = loopPlayback;
  }, [loopPlayback]);

  const ensureAudioContext = useCallback(async (): Promise<AudioContext | null> => {
    const Ctor = getAudioContextCtor();
    if (!Ctor) {
      setAudioUnavailable(true);
      return null;
    }
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctor();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        setAudioUnavailable(true);
        return null;
      }
    }
    setAudioUnavailable(false);
    return ctx;
  }, []);

  const stopPlayback = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setActiveBarIndex(null);

    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (stopCurrentNoteRef.current) {
      stopCurrentNoteRef.current();
      stopCurrentNoteRef.current = null;
    }
  }, []);

  // 组件卸载时彻底停止定时器和 AudioContext
  useEffect(() => {
    return () => {
      stopPlayback();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {
          // 忽略关闭异常
        });
      }
      audioCtxRef.current = null;
    };
  }, [stopPlayback]);

  const scheduleStep = useCallback(async (index: number) => {
    if (!isPlayingRef.current) return;
    const currentChords = progressionRef.current.chords;
    if (currentChords.length === 0) {
      stopPlayback();
      return;
    }

    const chord = currentChords[index];
    if (!chord) {
      stopPlayback();
      return;
    }

    const ctx = await ensureAudioContext();
    if (!ctx || !isPlayingRef.current) {
      stopPlayback();
      return;
    }

    // 4/4 拍每小节 4 拍：240 / BPM 秒
    const barDurationSec = 240 / Math.max(MIN_BPM, Math.min(MAX_BPM, bpmRef.current));
    if (stopCurrentNoteRef.current) {
      stopCurrentNoteRef.current();
    }
    setActiveBarIndex(index);
    stopCurrentNoteRef.current = playChordWithContext(
      ctx,
      chord.midiNotes,
      Math.max(0.45, barDurationSec * 0.92)
    );

    const nextIndex = index + 1;
    stepTimerRef.current = window.setTimeout(() => {
      if (!isPlayingRef.current) return;
      if (nextIndex < progressionRef.current.chords.length) {
        void scheduleStep(nextIndex);
      } else if (loopRef.current) {
        void scheduleStep(0);
      } else {
        stopPlayback();
      }
    }, barDurationSec * 1000);
  }, [ensureAudioContext, stopPlayback]);

  const handleTogglePlay = async () => {
    if (isPlayingRef.current) {
      stopPlayback();
      return;
    }
    const ctx = await ensureAudioContext();
    if (!ctx) return;

    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    isPlayingRef.current = true;
    setIsPlaying(true);
    void scheduleStep(0);
  };

  const handleAuditionChord = async (chord: ProgressionChord, index: number) => {
    if (isPlayingRef.current) {
      stopPlayback();
    }
    const ctx = await ensureAudioContext();
    if (!ctx) return;

    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (stopCurrentNoteRef.current) {
      stopCurrentNoteRef.current();
    }

    setActiveBarIndex(index);
    const previewDuration = 1.15;
    stopCurrentNoteRef.current = playChordWithContext(ctx, chord.midiNotes, previewDuration);
    previewTimerRef.current = window.setTimeout(() => {
      setActiveBarIndex((prev) => (prev === index ? null : prev));
      previewTimerRef.current = null;
    }, previewDuration * 1000);
  };

  const handleGenerate = () => {
    stopPlayback();
    const next = generateChordProgression({
      keySelection,
      scale,
      style,
      bars,
      complexity,
      previousChords: progression.chords,
    });
    setProgression(next);
  };

  const handleToggleLock = (index: number) => {
    setProgression((prev) => ({
      ...prev,
      chords: prev.chords.map((c, idx) =>
        idx === index ? { ...c, locked: !c.locked } : c
      ),
    }));
  };

  const handleUnlockAll = () => {
    setProgression((prev) => ({
      ...prev,
      chords: prev.chords.map((c) => ({ ...c, locked: false })),
    }));
  };

  const lockedCount = progression.chords.filter((c) => c.locked).length;

  const getScaleLabel = (s: ScaleType) =>
    s === 'major' ? t('scaleMajor') : t('scaleMinor');

  const getStyleLabel = (st: StyleTemplate) => {
    switch (st) {
      case 'diatonic':
        return t('styleDiatonic');
      case 'pop':
        return t('stylePop');
      case 'jazz':
        return t('styleJazz');
      case 'rockFolk':
        return t('styleRockFolk');
      case 'blues':
        return t('styleBlues');
    }
  };

  const getFunctionLabel = (fn: HarmonicFunction) => {
    switch (fn) {
      case 'T':
        return t('funcTonic');
      case 'S':
        return t('funcSubdominant');
      case 'D':
        return t('funcDominant');
    }
  };

  const getText = () => {
    const header = t('txtHeader', {
      key: progression.key,
      scale: getScaleLabel(progression.scale),
      style: getStyleLabel(progression.style),
      bpm,
    });
    const compact = progression.chords.map((c) => c.symbol).join(' - ');
    const romans = progression.chords.map((c) => c.roman).join(' - ');
    const lines = [
      header,
      compact,
      romans,
      '',
      ...progression.chords.map(
        (c) =>
          `${t('barLabel', { bar: c.bar })}: ${c.symbol} (${c.roman}, ${c.func}) — ${c.notes.join(' · ')}`
      ),
    ];
    return lines.join('\n');
  };

  const getCsv = () => {
    const header = [
      t('csvBar'),
      t('csvChord'),
      t('csvRoman'),
      t('csvFunction'),
      t('csvNotes'),
      t('csvLocked'),
    ];
    const rows = progression.chords.map((c) =>
      [
        String(c.bar),
        csvCell(c.symbol),
        csvCell(c.roman),
        csvCell(`${c.func} (${getFunctionLabel(c.func)})`),
        csvCell(c.notes.join(' ')),
        csvCell(c.locked ? t('lockedShort') : t('unlockedShort')),
      ].join(',')
    );
    return [header.map(csvCell).join(','), ...rows].join('\n');
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：调性、调式、风格、长度、复杂度与速度控制面板 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          {/* 1. 调性（12 半音 + 随机调性） */}
          <fieldset className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('keyLabel')}
              </legend>
              <button
                type="button"
                aria-pressed={keySelection === 'random'}
                onClick={() => setKeySelection('random')}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  keySelection === 'random'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {t('randomKeyOption')}
              </button>
            </div>
            <div
              dir="ltr"
              className="grid grid-cols-4 sm:grid-cols-6 gap-1.5"
            >
              {MUSICAL_KEYS.map((k) => {
                const active = keySelection === k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setKeySelection(k)}
                    className={`rounded-lg border py-1.5 text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-primary-300 hover:bg-white'
                    }`}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 2. 调式（大调 / 自然小调） */}
          <OptionToggle
            label={t('scaleLabel')}
            value={scale}
            onChange={setScale}
            options={[
              { value: 'major', label: t('scaleMajor') },
              { value: 'minor', label: t('scaleMinor') },
            ]}
          />

          {/* 3. 风格模板倾向 */}
          <OptionToggle
            label={t('styleLabel')}
            value={style}
            onChange={setStyle}
            options={[
              { value: 'diatonic', label: t('styleDiatonic') },
              { value: 'pop', label: t('stylePop') },
              { value: 'jazz', label: t('styleJazz') },
              { value: 'rockFolk', label: t('styleRockFolk') },
              { value: 'blues', label: t('styleBlues') },
            ]}
          />

          {/* 4. 小节长度与和弦复杂度 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 min-w-0">
            <OptionToggle
              label={t('barsLabel')}
              value={String(bars) as '4' | '8'}
              onChange={(val) => setBars(val === '8' ? 8 : 4)}
              options={[
                { value: '4', label: t('bars4') },
                { value: '8', label: t('bars8') },
              ]}
            />
            <OptionToggle
              label={t('complexityLabel')}
              value={complexity}
              onChange={setComplexity}
              options={[
                { value: 'triads', label: t('complexityTriads') },
                { value: 'sevenths', label: t('complexitySevenths') },
              ]}
            />
          </div>

          {/* 5. 试听速度 BPM（60–160） */}
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="chord-bpm-range"
                dir="auto"
                className="text-sm font-medium text-neutral-700 break-words"
              >
                {t('bpmLabel')}
              </label>
              <div className="inline-flex items-center gap-1.5" dir="ltr">
                <button
                  type="button"
                  onClick={() => setBpm((prev) => Math.max(MIN_BPM, prev - 5))}
                  disabled={bpm <= MIN_BPM}
                  aria-label="−5 BPM"
                  className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                >
                  −
                </button>
                <span className="min-w-[4.5rem] text-center text-sm font-semibold text-primary-700 tabular-nums">
                  {bpm} BPM
                </span>
                <button
                  type="button"
                  onClick={() => setBpm((prev) => Math.min(MAX_BPM, prev + 5))}
                  disabled={bpm >= MAX_BPM}
                  aria-label="+5 BPM"
                  className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
            <input
              id="chord-bpm-range"
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              step={2}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
            <div dir="ltr" className="flex justify-between text-xs text-neutral-400 tabular-nums">
              <span>{MIN_BPM} BPM</span>
              <span>110 BPM</span>
              <span>{MAX_BPM} BPM</span>
            </div>
          </div>

          {/* 6. 生成与解锁主按钮 */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[10rem] py-2.5 px-4 text-sm sm:text-base"
            >
              {lockedCount > 0 ? t('regenerateUnlockedButton') : t('generateButton')}
            </button>
            {lockedCount > 0 && (
              <button
                type="button"
                onClick={handleUnlockAll}
                className="btn btn-secondary py-2.5 px-3.5 text-sm"
              >
                {t('unlockAllButton', { count: lockedCount })}
              </button>
            )}
          </div>
        </div>

        {/* 右侧：和弦卡片网格、Web Audio 试听与导出 */}
        <div
          aria-live="polite"
          className="min-w-0 lg:w-3/5 flex flex-col gap-4 border-t border-neutral-100 pt-5 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-8"
        >
          {/* 顶部结果标题与复制/导出栏 */}
          <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-1">
              <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span
                  dir="ltr"
                  className="inline-flex items-center rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 font-semibold text-primary-800"
                >
                  {progression.key}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700"
                >
                  {getScaleLabel(progression.scale)}
                </span>
                <span
                  dir="auto"
                  className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700"
                >
                  {getStyleLabel(progression.style)}
                </span>
              </div>
            </div>

            <ResultToolbar
              getText={getText}
              getCsv={getCsv}
              fileName={`chord_progression_${progression.key.replace('#', 'sharp')}_${progression.scale}`}
              labels={{
                copy: t('copyButton'),
                copied: t('copied'),
                exportTxt: t('exportTxt'),
                exportCsv: t('exportCsv'),
              }}
            />
          </div>

          {/* 试听播放条与速览序列 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 sm:p-3.5 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    isPlaying
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {isPlaying ? (
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <rect x="5" y="5" width="10" height="10" rx="1.5" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M6.3 4.3a1 1 0 011.5-.86l8 5.2a1 1 0 010 1.72l-8 5.2a1 1 0 01-1.5-.86V4.3z" />
                    </svg>
                  )}
                  <span>{isPlaying ? t('stopButton') : t('playButton')}</span>
                </button>

                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 cursor-pointer select-none px-1">
                  <input
                    type="checkbox"
                    checked={loopPlayback}
                    onChange={(e) => setLoopPlayback(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span dir="auto">{t('loopLabel')}</span>
                </label>
              </div>

              <span dir="auto" className="text-xs text-neutral-500 break-words">
                {t('auditionHint')}
              </span>
            </div>

            {audioUnavailable && (
              <p role="alert" dir="auto" className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                {t('audioUnavailable')}
              </p>
            )}

            {/* 单行总览和弦序列 */}
            <div
              dir="ltr"
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-mono font-semibold text-neutral-800 overflow-x-auto whitespace-nowrap"
            >
              {progression.chords.map((c, i) => (
                <span key={`${c.bar}-${i}`}>
                  <span
                    className={
                      activeBarIndex === i
                        ? 'rounded bg-primary-100 px-1.5 py-0.5 text-primary-800'
                        : undefined
                    }
                  >
                    {c.symbol}
                  </span>
                  {i < progression.chords.length - 1 && (
                    <span className="mx-1.5 text-neutral-300">→</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* 和弦卡片网格 */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 min-w-0">
            {progression.chords.map((chord, index) => {
              const isActive = activeBarIndex === index;
              return (
                <div
                  key={`bar-${chord.bar}`}
                  className={`relative rounded-xl border p-3.5 transition-all min-w-0 ${
                    isActive
                      ? 'border-primary-500 bg-primary-50/70 ring-2 ring-primary-300 shadow-sm'
                      : chord.locked
                        ? 'border-primary-200 bg-primary-50/25'
                        : 'border-neutral-200 bg-white hover:border-primary-300 hover:shadow-sm'
                  }`}
                >
                  {/* 卡片顶栏：小节号 + 锁定按钮 */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      dir="auto"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500"
                    >
                      {isActive && (
                        <span
                          className="h-2 w-2 rounded-full bg-primary-600 animate-pulse"
                          aria-hidden="true"
                        />
                      )}
                      {t('barLabel', { bar: chord.bar })}
                    </span>

                    <button
                      type="button"
                      aria-pressed={chord.locked}
                      aria-label={
                        chord.locked
                          ? t('unlockBarAria', { bar: chord.bar })
                          : t('lockBarAria', { bar: chord.bar })
                      }
                      onClick={() => handleToggleLock(index)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                        chord.locked
                          ? 'border-primary-300 bg-primary-100 text-primary-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                      }`}
                    >
                      {chord.locked ? (
                        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path
                            fillRule="evenodd"
                            d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4zm-2 6V6a2 2 0 114 0v2H8z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path d="M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2H8V6a2 2 0 114 0v.5a.75.75 0 001.5 0V6a3.5 3.5 0 00-7 0z" />
                        </svg>
                      )}
                      <span>{chord.locked ? t('lockedShort') : t('lockShort')}</span>
                    </button>
                  </div>

                  {/* 点击和弦主体即可单拍试听 */}
                  <button
                    type="button"
                    onClick={() => void handleAuditionChord(chord, index)}
                    aria-label={t('auditionBarAria', { bar: chord.bar, chord: chord.symbol })}
                    className="w-full text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-lg"
                  >
                    <div className="flex items-baseline justify-between gap-2" dir="ltr">
                      <span className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                        {chord.symbol}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-xs font-bold ${FUNCTION_BADGE_CLASS[chord.func]}`}
                        title={getFunctionLabel(chord.func)}
                      >
                        {chord.func}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span dir="ltr" className="text-sm font-semibold text-primary-700 font-mono">
                        {chord.roman}
                      </span>
                      <span dir="ltr" className="text-xs text-neutral-600 font-mono">
                        {chord.notes.join(' · ')}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* 和声功能图例 */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-neutral-600">
            <span className="inline-flex items-center gap-1.5">
              <span dir="ltr" className={`rounded border px-1.5 py-0.5 font-bold ${FUNCTION_BADGE_CLASS.T}`}>
                T
              </span>
              <span dir="auto">{t('funcTonic')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span dir="ltr" className={`rounded border px-1.5 py-0.5 font-bold ${FUNCTION_BADGE_CLASS.S}`}>
                S
              </span>
              <span dir="auto">{t('funcSubdominant')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span dir="ltr" className={`rounded border px-1.5 py-0.5 font-bold ${FUNCTION_BADGE_CLASS.D}`}>
                D
              </span>
              <span dir="auto">{t('funcDominant')}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
