'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';

type VisualTheme = 'balls' | 'traffic' | 'thermometer';
type MonitorMode = 'idle' | 'live' | 'demo';
type VoicePresetId = 'level0' | 'level1' | 'level2' | 'level3';
type NoiseZone = 'idle' | 'quiet' | 'caution' | 'alert';
type ErrorKey = 'errorUnsupported' | 'errorPermissionDenied' | 'errorNoMicrophone' | 'errorGeneric';

interface VoicePreset {
  id: VoicePresetId;
  code: string;
  thresholdDb: number;
  rangeLabel: string;
}

interface BallConfig {
  id: number;
  x: number;
  radius: number;
  fill: string;
  stroke: string;
  highlight: string;
  bounceFactor: number;
}

interface BallState {
  y: number;
  vy: number;
}

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

const MIN_DB = 30;
const MAX_DB = 100;
const CAUTION_MARGIN_DB = 8;
const CHIME_COOLDOWN_MS = 4000;
const SVG_WIDTH = 640;
const SVG_HEIGHT = 260;
const FLOOR_Y = 236;
const CEILING_Y = 26;

const VOICE_PRESETS: VoicePreset[] = [
  { id: 'level0', code: '0', thresholdDb: 45, rangeLabel: '30–45 dB' },
  { id: 'level1', code: '1', thresholdDb: 58, rangeLabel: '46–58 dB' },
  { id: 'level2', code: '2', thresholdDb: 70, rangeLabel: '59–70 dB' },
  { id: 'level3', code: '3', thresholdDb: 82, rangeLabel: '71–82 dB' },
];

const BALL_CONFIGS: BallConfig[] = [
  { id: 0, x: 52, radius: 18, fill: '#3B82F6', stroke: '#1D4ED8', highlight: '#93C5FD', bounceFactor: 0.92 },
  { id: 1, x: 102, radius: 21, fill: '#10B981', stroke: '#047857', highlight: '#6EE7B7', bounceFactor: 1.04 },
  { id: 2, x: 156, radius: 17, fill: '#F59E0B', stroke: '#B45309', highlight: '#FDE68A', bounceFactor: 0.98 },
  { id: 3, x: 208, radius: 22, fill: '#8B5CF6', stroke: '#5B21B6', highlight: '#C4B5FD', bounceFactor: 1.08 },
  { id: 4, x: 262, radius: 19, fill: '#06B6D4', stroke: '#0E7490', highlight: '#67E8F9', bounceFactor: 0.95 },
  { id: 5, x: 318, radius: 23, fill: '#EC4899', stroke: '#BE185D', highlight: '#F9A8D4', bounceFactor: 1.12 },
  { id: 6, x: 374, radius: 18, fill: '#14B8A6', stroke: '#0F766E', highlight: '#5EEAD4', bounceFactor: 1.0 },
  { id: 7, x: 426, radius: 21, fill: '#F97316', stroke: '#C2410C', highlight: '#FDBA74', bounceFactor: 1.06 },
  { id: 8, x: 480, radius: 17, fill: '#6366F1', stroke: '#4338CA', highlight: '#A5B4FC', bounceFactor: 0.94 },
  { id: 9, x: 532, radius: 22, fill: '#22C55E', stroke: '#15803D', highlight: '#86EFAC', bounceFactor: 1.09 },
  { id: 10, x: 586, radius: 19, fill: '#EAB308', stroke: '#A16207', highlight: '#FEF08A', bounceFactor: 0.97 },
];

const THERMOMETER_TICKS = [30, 45, 60, 75, 90, 100];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function dbToPercent(db: number): number {
  return clamp(((db - MIN_DB) / (MAX_DB - MIN_DB)) * 100, 0, 100);
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getZone(mode: MonitorMode, db: number, threshold: number): NoiseZone {
  if (mode === 'idle') return 'idle';
  if (db > threshold) return 'alert';
  if (db > threshold - CAUTION_MARGIN_DB) return 'caution';
  return 'quiet';
}

function createInitialBallStates(): BallState[] {
  return BALL_CONFIGS.map((cfg) => ({
    y: FLOOR_Y - cfg.radius,
    vy: 0,
  }));
}

export function ClassroomNoiseMeter() {
  const t = useTranslations('tools.classroomNoiseMeter.ui');

  const [mode, setMode] = useState<MonitorMode>('idle');
  const [paused, setPaused] = useState(false);
  const [theme, setTheme] = useState<VisualTheme>('balls');
  const [activePreset, setActivePreset] = useState<VoicePresetId>('level1');
  const [thresholdDb, setThresholdDb] = useState<number>(58);
  const [sensitivity, setSensitivity] = useState<number>(50);
  const [demoTargetDb, setDemoTargetDb] = useState<number>(52);
  const [chimeEnabled, setChimeEnabled] = useState<boolean>(true);
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);

  const [currentDb, setCurrentDb] = useState<number>(MIN_DB);
  const [peakDb, setPeakDb] = useState<number>(MIN_DB);
  const [quietSeconds, setQuietSeconds] = useState<number>(0);
  const [alertCount, setAlertCount] = useState<number>(0);

  // Refs for audio graph, animation loop, and mutable readings
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chimeCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const floatBufferRef = useRef<Float32Array | null>(null);
  const byteBufferRef = useRef<Uint8Array | null>(null);
  const rafRef = useRef<number | null>(null);

  const modeRef = useRef<MonitorMode>('idle');
  const pausedRef = useRef<boolean>(false);
  const thresholdRef = useRef<number>(58);
  const sensitivityRef = useRef<number>(50);
  const demoTargetRef = useRef<number>(52);
  const chimeEnabledRef = useRef<boolean>(true);

  const smoothedDbRef = useRef<number>(MIN_DB);
  const peakDbRef = useRef<number>(MIN_DB);
  const quietMsRef = useRef<number>(0);
  const alertCountRef = useRef<number>(0);
  const wasOverThresholdRef = useRef<boolean>(false);
  const lastChimeAtRef = useRef<number>(0);
  const lastFrameAtRef = useRef<number>(0);
  const lastUiSyncAtRef = useRef<number>(0);

  const ballStatesRef = useRef<BallState[]>(createInitialBallStates());
  const ballGroupRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    thresholdRef.current = thresholdDb;
  }, [thresholdDb]);

  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);

  useEffect(() => {
    demoTargetRef.current = demoTargetDb;
  }, [demoTargetDb]);

  useEffect(() => {
    chimeEnabledRef.current = chimeEnabled;
  }, [chimeEnabled]);

  const playGentleChime = useCallback(() => {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtor = window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtor) return;

      let ctx = chimeCtxRef.current;
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioCtor();
        chimeCtxRef.current = ctx;
      }
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      masterGain.connect(ctx.destination);

      // Soft classroom desk-bell harmonics (C6 + G6)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1046.5, now);
      osc1.connect(masterGain);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1567.98, now);
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.32, now);
      osc2.connect(harmonicGain);
      harmonicGain.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.92);
      osc2.stop(now + 0.92);
    } catch {
      // Ignore audio autoplay or synthesis restrictions silently
    }
  }, []);

  const stopAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const teardownLiveAudio = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      streamRef.current = null;
    }
    analyserRef.current = null;
    floatBufferRef.current = null;
    byteBufferRef.current = null;

    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    }
  }, []);

  const resetBallsToFloor = useCallback(() => {
    ballStatesRef.current = createInitialBallStates();
    BALL_CONFIGS.forEach((cfg, idx) => {
      const el = ballGroupRefs.current[idx];
      if (el) {
        el.setAttribute('transform', `translate(${cfg.x}, ${FLOOR_Y - cfg.radius})`);
      }
    });
  }, []);

  const stopMonitoring = useCallback(() => {
    stopAnimationLoop();
    teardownLiveAudio();
    modeRef.current = 'idle';
    setMode('idle');
    setPaused(false);
    pausedRef.current = false;
    smoothedDbRef.current = MIN_DB;
    wasOverThresholdRef.current = false;
    setCurrentDb(MIN_DB);
    resetBallsToFloor();
  }, [resetBallsToFloor, stopAnimationLoop, teardownLiveAudio]);

  const startAnimationLoop = useCallback(() => {
    stopAnimationLoop();
    lastFrameAtRef.current = performance.now();
    lastUiSyncAtRef.current = 0;

    const tick = (now: number) => {
      const currentMode = modeRef.current;
      if (currentMode === 'idle') {
        rafRef.current = null;
        return;
      }

      const dtMs = Math.min(80, Math.max(8, now - lastFrameAtRef.current));
      lastFrameAtRef.current = now;
      const dtSec = dtMs / 1000;

      if (!pausedRef.current) {
        let measuredDb = MIN_DB;

        if (currentMode === 'live' && analyserRef.current) {
          const analyser = analyserRef.current;
          let sumSq = 0;
          if (typeof analyser.getFloatTimeDomainData === 'function' && floatBufferRef.current) {
            analyser.getFloatTimeDomainData(floatBufferRef.current);
            const buf = floatBufferRef.current;
            for (let i = 0; i < buf.length; i++) {
              sumSq += buf[i] * buf[i];
            }
            const rms = Math.sqrt(sumSq / buf.length);
            const sensitivityOffset = (sensitivityRef.current - 50) * 0.4;
            const rawDb = 20 * Math.log10(Math.max(rms, 1e-5)) + 95 + sensitivityOffset;
            measuredDb = clamp(rawDb, MIN_DB, MAX_DB);
          } else if (byteBufferRef.current) {
            analyser.getByteTimeDomainData(byteBufferRef.current);
            const buf = byteBufferRef.current;
            for (let i = 0; i < buf.length; i++) {
              const normalized = (buf[i] - 128) / 128;
              sumSq += normalized * normalized;
            }
            const rms = Math.sqrt(sumSq / buf.length);
            const sensitivityOffset = (sensitivityRef.current - 50) * 0.4;
            const rawDb = 20 * Math.log10(Math.max(rms, 1e-5)) + 95 + sensitivityOffset;
            measuredDb = clamp(rawDb, MIN_DB, MAX_DB);
          }
        } else if (currentMode === 'demo') {
          // Smooth classroom ambient fluctuation using crypto-backed randomInt
          const jitter = (randomInt(1001) / 1000 - 0.5) * 9;
          const slowWave = Math.sin(now / 700) * 2.5;
          const sensitivityOffset = (sensitivityRef.current - 50) * 0.25;
          measuredDb = clamp(demoTargetRef.current + jitter + slowWave + sensitivityOffset, MIN_DB, MAX_DB);
        }

        // Exponential smoothing filter
        smoothedDbRef.current = smoothedDbRef.current * 0.8 + measuredDb * 0.2;
        const db = smoothedDbRef.current;
        const threshold = thresholdRef.current;

        if (db > peakDbRef.current) {
          peakDbRef.current = db;
        }

        if (db <= threshold) {
          quietMsRef.current += dtMs;
          wasOverThresholdRef.current = false;
        } else {
          if (!wasOverThresholdRef.current) {
            wasOverThresholdRef.current = true;
            alertCountRef.current += 1;
            if (chimeEnabledRef.current && now - lastChimeAtRef.current >= CHIME_COOLDOWN_MS) {
              lastChimeAtRef.current = now;
              playGentleChime();
            }
          } else if (chimeEnabledRef.current && now - lastChimeAtRef.current >= CHIME_COOLDOWN_MS * 1.5) {
            lastChimeAtRef.current = now;
            playGentleChime();
          }
        }

        // Update Bouncing Balls physics directly on SVG group elements for 60fps fluidity
        const energy = clamp((db - MIN_DB) / (MAX_DB - MIN_DB), 0, 1);
        const gravity = 860;
        const states = ballStatesRef.current;

        for (let i = 0; i < BALL_CONFIGS.length; i++) {
          const cfg = BALL_CONFIGS[i];
          const state = states[i];
          const restY = FLOOR_Y - cfg.radius;
          const minY = CEILING_Y + cfg.radius;

          state.vy += gravity * dtSec;
          state.y += state.vy * dtSec;

          if (state.y >= restY) {
            state.y = restY;
            if (energy > 0.06) {
              const randBoost = 0.82 + (randomInt(361) / 1000);
              const launchVelocity = -(130 + energy * 430) * cfg.bounceFactor * randBoost;
              state.vy = launchVelocity;
            } else {
              state.vy = 0;
            }
          } else if (state.y <= minY) {
            state.y = minY;
            state.vy = Math.abs(state.vy) * 0.45;
          }

          const groupEl = ballGroupRefs.current[i];
          if (groupEl) {
            groupEl.setAttribute('transform', `translate(${cfg.x}, ${state.y.toFixed(1)})`);
          }
        }

        // Sync numeric React UI at ~10Hz to keep DOM updates light
        if (now - lastUiSyncAtRef.current >= 100) {
          lastUiSyncAtRef.current = now;
          setCurrentDb(Math.round(db));
          setPeakDb(Math.round(peakDbRef.current));
          setQuietSeconds(Math.floor(quietMsRef.current / 1000));
          setAlertCount(alertCountRef.current);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [playGentleChime, stopAnimationLoop]);

  const startMicrophone = useCallback(async () => {
    setErrorKey(null);
    stopAnimationLoop();
    teardownLiveAudio();

    if (
      typeof window === 'undefined' ||
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setErrorKey('errorUnsupported');
      setMode('idle');
      modeRef.current = 'idle';
      return;
    }

    const AudioCtor = window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtor) {
      setErrorKey('errorUnsupported');
      setMode('idle');
      modeRef.current = 'idle';
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
          video: false,
        });
      } catch (constraintErr) {
        const name = constraintErr instanceof Error ? constraintErr.name : '';
        if (name === 'OverconstrainedError' || name === 'TypeError') {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        } else {
          throw constraintErr;
        }
      }

      const audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.6;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      floatBufferRef.current = new Float32Array(analyser.fftSize);
      byteBufferRef.current = new Uint8Array(analyser.fftSize);

      modeRef.current = 'live';
      pausedRef.current = false;
      setMode('live');
      setPaused(false);
      startAnimationLoop();
    } catch (err) {
      teardownLiveAudio();
      modeRef.current = 'idle';
      setMode('idle');
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError' || errName === 'SecurityError') {
        setErrorKey('errorPermissionDenied');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setErrorKey('errorNoMicrophone');
      } else {
        setErrorKey('errorGeneric');
      }
    }
  }, [startAnimationLoop, stopAnimationLoop, teardownLiveAudio]);

  const startDemoMode = useCallback(() => {
    setErrorKey(null);
    stopAnimationLoop();
    teardownLiveAudio();
    modeRef.current = 'demo';
    pausedRef.current = false;
    setMode('demo');
    setPaused(false);
    smoothedDbRef.current = demoTargetRef.current;
    setCurrentDb(demoTargetRef.current);
    startAnimationLoop();
  }, [startAnimationLoop, stopAnimationLoop, teardownLiveAudio]);

  const handleTogglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      pausedRef.current = next;
      return next;
    });
  }, []);

  const handleResetStats = useCallback(() => {
    peakDbRef.current = modeRef.current === 'idle' ? MIN_DB : smoothedDbRef.current;
    quietMsRef.current = 0;
    alertCountRef.current = 0;
    wasOverThresholdRef.current = false;
    setPeakDb(Math.round(peakDbRef.current));
    setQuietSeconds(0);
    setAlertCount(0);
  }, []);

  const handleSelectPreset = useCallback((preset: VoicePreset) => {
    setActivePreset(preset.id);
    setThresholdDb(preset.thresholdDb);
    thresholdRef.current = preset.thresholdDb;
  }, []);

  const handleThresholdChange = useCallback((nextDb: number) => {
    setThresholdDb(nextDb);
    thresholdRef.current = nextDb;
    const matched = VOICE_PRESETS.find((p) => p.thresholdDb === nextDb);
    if (matched) {
      setActivePreset(matched.id);
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAnimationLoop();
      teardownLiveAudio();
      if (chimeCtxRef.current && chimeCtxRef.current.state !== 'closed') {
        void chimeCtxRef.current.close().catch(() => {});
        chimeCtxRef.current = null;
      }
    };
  }, [stopAnimationLoop, teardownLiveAudio]);

  const zone = getZone(mode, currentDb, thresholdDb);
  const currentPercent = dbToPercent(currentDb);
  const thresholdPercent = dbToPercent(thresholdDb);
  const thresholdLineY = FLOOR_Y - (thresholdPercent / 100) * (FLOOR_Y - CEILING_Y);
  const sensitivityOffset = Math.round((sensitivity - 50) * 0.4);
  const sensitivityDisplay = `${sensitivityOffset >= 0 ? '+' : ''}${sensitivityOffset} dB`;

  const zoneColors = {
    idle: {
      ring: 'border-neutral-200 bg-neutral-50/70',
      badge: 'bg-neutral-100 text-neutral-700 border-neutral-200',
      text: 'text-neutral-700',
      bar: 'from-blue-500 to-cyan-500',
    },
    quiet: {
      ring: 'border-emerald-200 bg-emerald-50/40',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      text: 'text-emerald-700',
      bar: 'from-emerald-400 to-emerald-600',
    },
    caution: {
      ring: 'border-amber-300 bg-amber-50/50',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      text: 'text-amber-700',
      bar: 'from-emerald-400 via-amber-400 to-amber-500',
    },
    alert: {
      ring: 'border-rose-400 bg-rose-50/70 ring-2 ring-rose-300/70',
      badge: 'bg-rose-100 text-rose-800 border-rose-300',
      text: 'text-rose-700',
      bar: 'from-emerald-400 via-amber-400 to-rose-600',
    },
  }[zone];

  const zoneStatusText =
    zone === 'idle'
      ? t('statusIdle')
      : zone === 'quiet'
        ? t('statusQuiet')
        : zone === 'caution'
          ? t('statusCaution')
          : t('statusAlert');

  return (
    <div className="space-y-5 min-w-0">
      {/* Prominent 100% Browser-Local Privacy Banner */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 flex items-start gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3l7 3v6c0 4.5-3 8.2-7 9-4-.8-7-4.5-7-9V6l7-3z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          </svg>
        </span>
        <div className="min-w-0 space-y-0.5">
          <p dir="auto" className="text-sm font-semibold text-emerald-950 break-words">
            {t('privacyBadgeTitle')}
          </p>
          <p dir="auto" className="text-xs sm:text-sm text-emerald-800 break-words">
            {t('privacyBadgeBody')}
          </p>
        </div>
      </div>

      {/* Main Live Stage & Visualizer Card */}
      <div className={`card p-4 sm:p-6 min-w-0 space-y-5 border-2 ${zoneColors.ring}`}>
        {/* Stage Header with Result H2 + aria-live */}
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 flex flex-wrap items-center gap-2">
            <h2
              dir="auto"
              aria-live="polite"
              className="text-lg sm:text-xl font-bold text-neutral-900 break-words"
            >
              {t('resultsHeading')}
            </h2>
            <span
              dir="auto"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${zoneColors.badge}`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  mode === 'idle'
                    ? 'bg-neutral-400'
                    : paused
                      ? 'bg-amber-500'
                      : zone === 'alert'
                        ? 'bg-rose-600 animate-ping'
                        : 'bg-emerald-500'
                }`}
              />
              {mode === 'idle'
                ? t('idleBadge')
                : paused
                  ? t('pausedBadge')
                  : mode === 'live'
                    ? t('liveBadge')
                    : t('demoBadge')}
            </span>
          </div>

          {/* 3 Visual Theme Switcher */}
          <div
            role="radiogroup"
            aria-label={t('themeLabel')}
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-neutral-100 p-1 min-w-0 max-w-full"
          >
            {(
              [
                { id: 'balls', label: t('themeBalls') },
                { id: 'traffic', label: t('themeTraffic') },
                { id: 'thermometer', label: t('themeThermometer') },
              ] as const
            ).map((item) => {
              const selected = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(item.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                    selected
                      ? 'bg-white text-primary-700 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Soft Alert Banner when over threshold */}
        {zone === 'alert' && !paused && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-rose-300 bg-rose-100/90 px-4 py-2.5 text-center"
          >
            <p dir="auto" className="text-sm sm:text-base font-bold text-rose-900 break-words">
              {t('alertBanner', { threshold: thresholdDb })}
            </p>
          </div>
        )}

        {/* Visualizer Canvas Area */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-3 sm:p-5 min-w-0 overflow-hidden">
          {theme === 'balls' && (
            <div className="space-y-3 min-w-0">
              <div className="relative w-full overflow-hidden rounded-xl border border-neutral-100 bg-gradient-to-b from-slate-50 via-white to-slate-100">
                <svg
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  className="block w-full h-auto"
                  role="img"
                  aria-label={t('themeBalls')}
                >
                  {/* Threshold Danger Tint Zone */}
                  <rect
                    x="0"
                    y="0"
                    width={SVG_WIDTH}
                    height={Math.max(0, thresholdLineY)}
                    fill={zone === 'alert' ? 'rgba(244, 63, 94, 0.14)' : 'rgba(244, 63, 94, 0.05)'}
                  />
                  {/* Horizontal Threshold Guide Line */}
                  <line
                    x1="0"
                    y1={thresholdLineY}
                    x2={SVG_WIDTH}
                    y2={thresholdLineY}
                    stroke={zone === 'alert' ? '#E11D48' : '#F59E0B'}
                    strokeWidth="2.5"
                    strokeDasharray="8 6"
                  />
                  <text
                    x="14"
                    y={Math.max(18, thresholdLineY - 7)}
                    fill={zone === 'alert' ? '#BE123C' : '#B45309'}
                    fontSize="13"
                    fontWeight="700"
                    direction="ltr"
                  >
                    {t('thresholdLineLabel', { threshold: thresholdDb })}
                  </text>

                  {/* Floor Line */}
                  <line x1="0" y1={FLOOR_Y + 2} x2={SVG_WIDTH} y2={FLOOR_Y + 2} stroke="#CBD5E1" strokeWidth="2" />

                  {/* Bouncing Classroom Balls */}
                  {BALL_CONFIGS.map((cfg, idx) => (
                    <g
                      key={cfg.id}
                      ref={(el) => {
                        ballGroupRefs.current[idx] = el;
                      }}
                      transform={`translate(${cfg.x}, ${FLOOR_Y - cfg.radius})`}
                      style={{ transition: 'none' }}
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r={cfg.radius}
                        fill={zone === 'alert' ? '#F43F5E' : cfg.fill}
                        stroke={zone === 'alert' ? '#9F1239' : cfg.stroke}
                        strokeWidth="2"
                        style={{ transition: 'none' }}
                      />
                      <circle
                        cx={-cfg.radius * 0.3}
                        cy={-cfg.radius * 0.3}
                        r={cfg.radius * 0.28}
                        fill={zone === 'alert' ? '#FDA4AF' : cfg.highlight}
                        opacity="0.85"
                        style={{ transition: 'none' }}
                      />
                    </g>
                  ))}
                </svg>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <p dir="auto" className={`text-sm sm:text-base font-semibold ${zoneColors.text} break-words`}>
                  {zoneStatusText}
                </p>
                <p dir="ltr" className="text-2xl sm:text-3xl font-extrabold tabular-nums text-neutral-900">
                  {mode === 'idle' ? '--' : currentDb}{' '}
                  <span className="text-sm font-semibold text-neutral-500">dB</span>
                </p>
              </div>
            </div>
          )}

          {theme === 'traffic' && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2 min-w-0">
              <div
                className="flex flex-row sm:flex-col items-center justify-center gap-4 rounded-3xl border-4 border-slate-700 bg-slate-900 px-5 py-4 shadow-inner"
                aria-label={t('themeTraffic')}
              >
                {/* Red Light */}
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`h-14 w-14 sm:h-16 sm:w-16 rounded-full border-2 ${
                      zone === 'alert'
                        ? 'border-rose-300 bg-rose-500 shadow-[0_0_28px_rgba(244,63,94,0.85)]'
                        : 'border-slate-700 bg-rose-950/70'
                    }`}
                  />
                  <span dir="auto" className="text-[11px] font-medium text-slate-300">
                    {t('trafficRedLabel')}
                  </span>
                </div>
                {/* Yellow Light */}
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`h-14 w-14 sm:h-16 sm:w-16 rounded-full border-2 ${
                      zone === 'caution'
                        ? 'border-amber-200 bg-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.85)]'
                        : 'border-slate-700 bg-amber-950/70'
                    }`}
                  />
                  <span dir="auto" className="text-[11px] font-medium text-slate-300">
                    {t('trafficYellowLabel')}
                  </span>
                </div>
                {/* Green Light */}
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`h-14 w-14 sm:h-16 sm:w-16 rounded-full border-2 ${
                      zone === 'quiet'
                        ? 'border-emerald-200 bg-emerald-400 shadow-[0_0_28px_rgba(52,211,153,0.85)]'
                        : 'border-slate-700 bg-emerald-950/70'
                    }`}
                  />
                  <span dir="auto" className="text-[11px] font-medium text-slate-300">
                    {t('trafficGreenLabel')}
                  </span>
                </div>
              </div>

              <div className="text-center sm:text-start space-y-2 min-w-0 max-w-xs">
                <p dir="ltr" className="text-5xl sm:text-6xl font-black tabular-nums text-neutral-900">
                  {mode === 'idle' ? '--' : currentDb}
                  <span className="text-xl font-bold text-neutral-500 ms-1">dB</span>
                </p>
                <p dir="auto" className={`text-base sm:text-lg font-bold ${zoneColors.text} break-words`}>
                  {zoneStatusText}
                </p>
                <p dir="ltr" className="text-xs sm:text-sm font-medium text-neutral-500 tabular-nums">
                  {t('thresholdLineLabel', { threshold: thresholdDb })}
                </p>
              </div>
            </div>
          )}

          {theme === 'thermometer' && (
            <div className="space-y-4 py-2 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                <p dir="auto" className={`text-base font-bold ${zoneColors.text} break-words`}>
                  {zoneStatusText}
                </p>
                <p dir="ltr" className="text-3xl sm:text-4xl font-black tabular-nums text-neutral-900">
                  {mode === 'idle' ? '--' : currentDb}{' '}
                  <span className="text-sm font-semibold text-neutral-500">dB</span>
                </p>
              </div>

              {/* Horizontal Energy Thermometer Bar (LTR scale for numeric precision) */}
              <div dir="ltr" className="space-y-2 pt-3">
                <div className="relative h-12 w-full rounded-full border-2 border-neutral-200 bg-neutral-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${zoneColors.bar}`}
                    style={{
                      width: `${mode === 'idle' ? 0 : currentPercent}%`,
                      transition: 'width 90ms linear',
                    }}
                  />
                  {/* Threshold Marker Line */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-1 bg-neutral-900"
                    style={{ left: `${thresholdPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-neutral-500 tabular-nums px-0.5">
                  {THERMOMETER_TICKS.map((tick) => (
                    <span key={tick}>{tick}</span>
                  ))}
                </div>
                <p className="text-xs font-semibold text-amber-800 text-center tabular-nums">
                  {t('thresholdLineLabel', { threshold: thresholdDb })}
                </p>
              </div>
            </div>
          )}

          {mode === 'idle' && (
            <p dir="auto" className="mt-3 text-center text-xs sm:text-sm text-neutral-500 break-words">
              {t('idlePrompt')}
            </p>
          )}
        </div>

        {/* Primary Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          {mode !== 'live' ? (
            <button
              type="button"
              onClick={startMicrophone}
              className="btn btn-primary gap-2 text-sm px-4 py-2.5"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path d="M5 10a7 7 0 0 0 14 0" strokeLinecap="round" />
                <path d="M12 17v5M8 22h8" strokeLinecap="round" />
              </svg>
              <span>{t('startMicButton')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopMonitoring}
              className="btn gap-2 bg-rose-600 text-white hover:bg-rose-700 text-sm px-4 py-2.5"
            >
              <span>{t('stopMicButton')}</span>
            </button>
          )}

          {mode !== 'demo' ? (
            <button
              type="button"
              onClick={startDemoMode}
              className="btn gap-2 border border-primary-300 bg-primary-50 text-primary-800 hover:bg-primary-100 text-sm px-4 py-2.5"
            >
              <span>{t('demoStartButton')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopMonitoring}
              className="btn gap-2 border border-neutral-300 bg-neutral-100 text-neutral-800 hover:bg-neutral-200 text-sm px-4 py-2.5"
            >
              <span>{t('demoStopButton')}</span>
            </button>
          )}

          {mode !== 'idle' && (
            <button
              type="button"
              onClick={handleTogglePause}
              className="btn border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 text-sm px-3.5 py-2.5"
            >
              {paused ? t('resumeButton') : t('pauseButton')}
            </button>
          )}

          <button
            type="button"
            onClick={() => setChimeEnabled((prev) => !prev)}
            aria-pressed={chimeEnabled}
            className={`btn border text-sm px-3.5 py-2.5 ${
              chimeEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {chimeEnabled ? t('chimeOnButton') : t('chimeOffButton')}
          </button>

          <button
            type="button"
            onClick={playGentleChime}
            className="btn border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 text-sm px-3 py-2.5"
          >
            {t('testChimeButton')}
          </button>

          <button
            type="button"
            onClick={handleResetStats}
            className="btn border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 text-sm px-3 py-2.5"
          >
            {t('resetStatsButton')}
          </button>
        </div>

        {/* Friendly Microphone Error + Instant Demo Fallback */}
        {errorKey && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 flex flex-wrap items-center justify-between gap-3 min-w-0"
          >
            <p dir="auto" className="text-sm text-amber-950 break-words flex-1 min-w-[200px]">
              {t(errorKey)}
            </p>
            <button
              type="button"
              onClick={startDemoMode}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-amber-700"
            >
              {t('tryDemoFallback')}
            </button>
          </div>
        )}

        {/* Demo Simulator Slider Panel */}
        {mode === 'demo' && (
          <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-4 space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="noise-demo-slider" dir="auto" className="text-sm font-semibold text-primary-950">
                {t('demoSliderLabel')}
              </label>
              <span dir="ltr" className="text-sm font-bold text-primary-800 tabular-nums">
                {demoTargetDb} dB
              </span>
            </div>
            <input
              id="noise-demo-slider"
              type="range"
              min={MIN_DB}
              max={MAX_DB}
              step={1}
              value={demoTargetDb}
              onChange={(e) => setDemoTargetDb(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
            <p dir="auto" className="text-xs text-primary-900/80 break-words">
              {t('demoSliderHint')}
            </p>
          </div>
        )}

        {/* Live Session Stats Grid */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-0">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statCurrentLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
              {mode === 'idle' ? '--' : `${currentDb} dB`}
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statPeakLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-xl font-bold text-neutral-900 tabular-nums">
              {mode === 'idle' && peakDb === MIN_DB ? '--' : `${peakDb} dB`}
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statQuietTimeLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
              {formatDuration(quietSeconds)}
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 min-w-0">
            <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
              {t('statAlertsLabel')}
            </dt>
            <dd dir="ltr" className="mt-1 text-xl font-bold text-rose-700 tabular-nums">
              {alertCount}
            </dd>
          </div>
        </dl>
      </div>

      {/* Classroom Voice Levels (0–3) & Calibration Sliders */}
      <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-5">
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('voiceLevelLabel')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 min-w-0">
            {VOICE_PRESETS.map((preset) => {
              const selected = activePreset === preset.id && thresholdDb === preset.thresholdDb;
              const nameKey = `preset${preset.id.charAt(0).toUpperCase()}${preset.id.slice(1)}Name` as
                | 'presetLevel0Name'
                | 'presetLevel1Name'
                | 'presetLevel2Name'
                | 'presetLevel3Name';
              const hintKey = `preset${preset.id.charAt(0).toUpperCase()}${preset.id.slice(1)}Hint` as
                | 'presetLevel0Hint'
                | 'presetLevel1Hint'
                | 'presetLevel2Hint'
                | 'presetLevel3Hint';

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-3 text-start transition-colors min-w-0 space-y-1 ${
                    selected
                      ? 'border-primary-500 bg-primary-50/80 ring-1 ring-primary-500'
                      : 'border-neutral-200 bg-neutral-50/60 hover:border-primary-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        selected ? 'bg-primary-600 text-white' : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {preset.code}
                    </span>
                    <span dir="ltr" className="text-xs font-mono font-semibold text-neutral-600 tabular-nums">
                      {preset.rangeLabel}
                    </span>
                  </div>
                  <p dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                    {t(nameKey)}
                  </p>
                  <p dir="auto" className="text-xs text-neutral-600 break-words">
                    {t(hintKey)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fine-Tune Threshold & Microphone Sensitivity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="noise-threshold-slider" dir="auto" className="text-sm font-medium text-neutral-800">
                {t('thresholdSliderLabel')}
              </label>
              <span dir="ltr" className="text-sm font-bold text-primary-700 tabular-nums">
                {thresholdDb} dB
              </span>
            </div>
            <input
              id="noise-threshold-slider"
              type="range"
              min={35}
              max={95}
              step={1}
              value={thresholdDb}
              onChange={(e) => handleThresholdChange(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="noise-sensitivity-slider" dir="auto" className="text-sm font-medium text-neutral-800">
                {t('sensitivitySliderLabel')}
              </label>
              <span dir="ltr" className="text-sm font-bold text-neutral-700 tabular-nums">
                {sensitivityDisplay}
              </span>
            </div>
            <input
              id="noise-sensitivity-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={sensitivity}
              onChange={(e) => setSensitivity(Number(e.target.value))}
              className="w-full accent-primary-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
