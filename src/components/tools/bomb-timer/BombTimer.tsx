'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';
import {
  MAX_FUSE_SECONDS,
  MIN_FUSE_SECONDS,
  createBombAudioEngine,
  formatFuseTime,
  sampleHiddenFuseMs,
  type BombAudioEngine,
} from '@/utils/bombTimerAudio';

type TimerStatus = 'idle' | 'running' | 'paused' | 'detonated';
type DisplayMode = 'hidden' | 'visible';
type PromptCategoryKey = 'all' | 'animals' | 'countries' | 'verbs' | 'food' | 'history' | 'math';
type ConcreteCategoryKey = Exclude<PromptCategoryKey, 'all'>;

interface FusePreset {
  id: 'blitz' | 'classic' | 'classroom' | 'marathon';
  min: number;
  max: number;
}

interface RoundRecord {
  round: number;
  minSec: number;
  maxSec: number;
  actualSec: number;
  mode: DisplayMode;
  promptText: string | null;
}

const FUSE_PRESETS: FusePreset[] = [
  { id: 'blitz', min: 5, max: 15 },
  { id: 'classic', min: 10, max: 30 },
  { id: 'classroom', min: 15, max: 45 },
  { id: 'marathon', min: 30, max: 90 },
];

const CONCRETE_CATEGORIES: ConcreteCategoryKey[] = [
  'animals',
  'countries',
  'verbs',
  'food',
  'history',
  'math',
];

const MUTE_STORAGE_KEY = 'bombTimer.muted';
const VOLUME_STORAGE_KEY = 'bombTimer.volume';
const FLASH_DURATION_MS = 2800;

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function exitNativeFullscreen() {
  if (typeof document === 'undefined') return;
  const doc = document as FullscreenDocument;
  try {
    if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => undefined);
    else void doc.webkitExitFullscreen?.();
  } catch {
    // 浏览器不支持时忽略
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function BombTimer() {
  const t = useTranslations('tools.bombTimer.ui');

  const [minSeconds, setMinSeconds] = useState(10);
  const [maxSeconds, setMaxSeconds] = useState(30);
  const [minInput, setMinInput] = useState('10');
  const [maxInput, setMaxInput] = useState('30');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('hidden');
  const [status, setStatus] = useState<TimerStatus>('idle');

  const [targetMs, setTargetMs] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sparkPhase, setSparkPhase] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);

  // 音频控制
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [testPlayed, setTestPlayed] = useState(false);

  // 主题卡
  const [showPrompts, setShowPrompts] = useState(true);
  const [autoDrawPrompt, setAutoDrawPrompt] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<PromptCategoryKey>('all');
  const [activePrompt, setActivePrompt] = useState<{ category: ConcreteCategoryKey; text: string } | null>(null);

  // 回合历史
  const [history, setHistory] = useState<RoundRecord[]>([]);

  // 全屏状态
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<BombAudioEngine | null>(null);
  const mutedRef = useRef(false);
  const volumeRef = useRef(0.75);
  const startPerfRef = useRef<number | null>(null);
  const baseElapsedRef = useRef(0);
  const targetMsRef = useRef(0);
  const nextTickPerfRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const testTimerRef = useRef<number | null>(null);
  const roundCounterRef = useRef(0);
  const activePromptRef = useRef<string | null>(null);
  const showPromptsRef = useRef(true);
  const displayModeRef = useRef<DisplayMode>('hidden');
  const rangeRef = useRef({ min: 10, max: 30 });

  displayModeRef.current = displayMode;
  showPromptsRef.current = showPrompts;
  rangeRef.current = { min: minSeconds, max: maxSeconds };

  // 本地化主题卡题库（来自 ui.prompts.<cat> 数组）
  const promptBank = useMemo(() => {
    const bank: Record<ConcreteCategoryKey, string[]> = {
      animals: [],
      countries: [],
      verbs: [],
      food: [],
      history: [],
      math: [],
    };
    for (const cat of CONCRETE_CATEGORIES) {
      const items = t.raw(`prompts.${cat}`);
      if (Array.isArray(items)) {
        bank[cat] = items.filter((item): item is string => typeof item === 'string' && item.length > 0);
      }
    }
    return bank;
  }, [t]);

  const drawPrompt = useCallback(
    (category: PromptCategoryKey, avoidText?: string | null) => {
      const candidates: Array<{ category: ConcreteCategoryKey; text: string }> = [];
      const cats = category === 'all' ? CONCRETE_CATEGORIES : [category];
      for (const c of cats) {
        for (const text of promptBank[c]) {
          candidates.push({ category: c, text });
        }
      }
      if (candidates.length === 0) return null;
      const filtered =
        candidates.length > 1 && avoidText
          ? candidates.filter((item) => item.text !== avoidText)
          : candidates;
      const pool = filtered.length > 0 ? filtered : candidates;
      const picked = pool[randomInt(pool.length)];
      setActivePrompt(picked);
      activePromptRef.current = picked.text;
      return picked;
    },
    [promptBank]
  );

  // 初始化首道主题卡
  useEffect(() => {
    if (!activePrompt) {
      drawPrompt('all', null);
    }
  }, [activePrompt, drawPrompt]);

  // 读取本地静音与音量设置
  useEffect(() => {
    try {
      const savedMuted = window.localStorage.getItem(MUTE_STORAGE_KEY);
      if (savedMuted === '1') {
        setIsMuted(true);
        mutedRef.current = true;
      }
      const savedVol = window.localStorage.getItem(VOLUME_STORAGE_KEY);
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          setVolume(parsed);
          volumeRef.current = parsed;
        }
      }
    } catch {
      // 忽略存储异常
    }
  }, []);

  const getAudio = useCallback((): BombAudioEngine => {
    if (!audioRef.current) {
      audioRef.current = createBombAudioEngine(mutedRef.current, volumeRef.current);
    }
    return audioRef.current;
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const stopFlash = useCallback(() => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setIsFlashing(false);
  }, []);

  const detonate = useCallback(
    (finalDurationMs: number) => {
      stopLoop();
      startPerfRef.current = null;
      baseElapsedRef.current = finalDurationMs;
      setElapsedMs(finalDurationMs);
      setStatus('detonated');
      getAudio().playDetonation();

      setIsFlashing(true);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => {
        flashTimerRef.current = null;
        setIsFlashing(false);
      }, FLASH_DURATION_MS);

      roundCounterRef.current += 1;
      const actualSec = Math.round((finalDurationMs / 1000) * 10) / 10;
      const record: RoundRecord = {
        round: roundCounterRef.current,
        minSec: rangeRef.current.min,
        maxSec: rangeRef.current.max,
        actualSec,
        mode: displayModeRef.current,
        promptText: showPromptsRef.current ? activePromptRef.current : null,
      };
      setHistory((prev) => [record, ...prev].slice(0, 30));
    },
    [getAudio, stopLoop]
  );

  // 单调时钟 performance.now() 驱动循环，防止后台切屏飘移
  useEffect(() => {
    if (status !== 'running') {
      stopLoop();
      return undefined;
    }

    const step = (now: number) => {
      if (startPerfRef.current === null) return;
      const elapsed = baseElapsedRef.current + (now - startPerfRef.current);
      const target = targetMsRef.current;

      if (elapsed >= target) {
        detonate(target);
        return;
      }

      setElapsedMs(elapsed);
      setSparkPhase((elapsed / 1000) % 1000);

      // 计算滴答间隔与紧张度
      if (now >= nextTickPerfRef.current) {
        let intervalMs: number;
        let intensity: number;
        if (displayModeRef.current === 'visible') {
          const progress = target > 0 ? Math.min(1, elapsed / target) : 0;
          intensity = progress;
          intervalMs = Math.max(180, Math.round(900 - progress * 720));
        } else {
          // 隐蔽模式：不泄露精确剩余时间，仅随已流逝相对 minSeconds 温和提速并封顶
          const minMs = Math.max(1000, rangeRef.current.min * 1000);
          const mysteryProgress = Math.min(0.68, (elapsed / minMs) * 0.45);
          intensity = 0.25 + mysteryProgress * 0.5;
          intervalMs = Math.max(360, Math.round(780 - mysteryProgress * 460));
        }
        getAudio().playTick(intensity);
        nextTickPerfRef.current = now + intervalMs;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);

    const handleVisibility = () => {
      if (startPerfRef.current === null) return;
      const elapsed = baseElapsedRef.current + (performance.now() - startPerfRef.current);
      if (elapsed >= targetMsRef.current) {
        detonate(targetMsRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [status, detonate, getAudio, stopLoop]);

  const applyRange = useCallback(
    (rawMin: number, rawMax: number) => {
      const clampedMin = Math.max(MIN_FUSE_SECONDS, Math.min(MAX_FUSE_SECONDS, Math.round(rawMin)));
      const clampedMax = Math.max(clampedMin, Math.min(MAX_FUSE_SECONDS, Math.round(rawMax)));
      setMinSeconds(clampedMin);
      setMaxSeconds(clampedMax);
      setMinInput(String(clampedMin));
      setMaxInput(String(clampedMax));
      stopLoop();
      stopFlash();
      startPerfRef.current = null;
      baseElapsedRef.current = 0;
      targetMsRef.current = 0;
      setTargetMs(0);
      setElapsedMs(0);
      setStatus('idle');
    },
    [stopFlash, stopLoop]
  );

  const handleMinBlur = () => {
    const parsed = Number.parseInt(minInput, 10);
    const nextMin = Number.isFinite(parsed)
      ? Math.max(MIN_FUSE_SECONDS, Math.min(MAX_FUSE_SECONDS, parsed))
      : minSeconds;
    const nextMax = Math.max(nextMin, maxSeconds);
    applyRange(nextMin, nextMax);
  };

  const handleMaxBlur = () => {
    const parsed = Number.parseInt(maxInput, 10);
    const nextMax = Number.isFinite(parsed)
      ? Math.max(MIN_FUSE_SECONDS, Math.min(MAX_FUSE_SECONDS, parsed))
      : maxSeconds;
    const nextMin = Math.min(minSeconds, nextMax);
    applyRange(nextMin, nextMax);
  };

  const startRound = useCallback(() => {
    const audio = getAudio();
    audio.unlock();
    stopFlash();

    if (status === 'paused' && targetMsRef.current > 0) {
      startPerfRef.current = performance.now();
      nextTickPerfRef.current = performance.now();
      setStatus('running');
      return;
    }

    if (showPrompts && autoDrawPrompt && status === 'detonated') {
      drawPrompt(selectedCategory, activePromptRef.current);
    }

    const secretFuseMs = sampleHiddenFuseMs(minSeconds, maxSeconds);
    targetMsRef.current = secretFuseMs;
    baseElapsedRef.current = 0;
    startPerfRef.current = performance.now();
    nextTickPerfRef.current = performance.now() + 80;
    setTargetMs(secretFuseMs);
    setElapsedMs(0);
    setStatus('running');
  }, [
    status,
    minSeconds,
    maxSeconds,
    showPrompts,
    autoDrawPrompt,
    selectedCategory,
    drawPrompt,
    getAudio,
    stopFlash,
  ]);

  const pauseRound = useCallback(() => {
    if (status !== 'running' || startPerfRef.current === null) return;
    const elapsed = baseElapsedRef.current + (performance.now() - startPerfRef.current);
    startPerfRef.current = null;
    stopLoop();
    if (elapsed >= targetMsRef.current) {
      detonate(targetMsRef.current);
      return;
    }
    baseElapsedRef.current = elapsed;
    setElapsedMs(elapsed);
    setStatus('paused');
  }, [status, stopLoop, detonate]);

  const resetRound = useCallback(() => {
    stopLoop();
    stopFlash();
    startPerfRef.current = null;
    baseElapsedRef.current = 0;
    targetMsRef.current = 0;
    setTargetMs(0);
    setElapsedMs(0);
    setStatus('idle');
  }, [stopFlash, stopLoop]);

  const toggleStartPause = useCallback(() => {
    if (status === 'running') pauseRound();
    else startRound();
  }, [status, pauseRound, startRound]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setIsMuted(next);
    getAudio().setMuted(next);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // 忽略
    }
  }, [getAudio]);

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      volumeRef.current = clamped;
      setVolume(clamped);
      if (clamped > 0 && mutedRef.current) {
        mutedRef.current = false;
        setIsMuted(false);
        getAudio().setMuted(false);
      }
      getAudio().setVolume(clamped);
      try {
        window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
      } catch {
        // 忽略
      }
    },
    [getAudio]
  );

  const handleTestSound = useCallback(() => {
    const audio = getAudio();
    audio.unlock();
    if (mutedRef.current) {
      mutedRef.current = false;
      setIsMuted(false);
      audio.setMuted(false);
    }
    audio.playTestTone();
    setTestPlayed(true);
    if (testTimerRef.current !== null) window.clearTimeout(testTimerRef.current);
    testTimerRef.current = window.setTimeout(() => {
      testTimerRef.current = null;
      setTestPlayed(false);
    }, 1500);
  }, [getAudio]);

  const toggleFullscreen = useCallback(() => {
    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }
    if (getFullscreenElement()) {
      exitNativeFullscreen();
      return;
    }
    const element = panelRef.current as FullscreenElement | null;
    if (!element) return;
    const request =
      element.requestFullscreen?.bind(element) ?? element.webkitRequestFullscreen?.bind(element);
    if (!request) {
      setIsPseudoFullscreen(true);
      return;
    }
    try {
      const res = request();
      if (res && typeof res.catch === 'function') {
        res.catch(() => setIsPseudoFullscreen(true));
      }
    } catch {
      setIsPseudoFullscreen(true);
    }
  }, [isPseudoFullscreen]);

  // 监听原生全屏变化
  useEffect(() => {
    const handleChange = () => {
      setIsNativeFullscreen(getFullscreenElement() === panelRef.current && panelRef.current !== null);
    };
    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
    };
  }, []);

  // 降级伪全屏时锁定背景滚动 + Esc 退出
  useEffect(() => {
    if (!isPseudoFullscreen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPseudoFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isPseudoFullscreen]);

  // 快捷键：空格开始/暂停，R 重置，N 抽新题，F 全屏
  const shortcutsRef = useRef({ toggleStartPause, resetRound, toggleFullscreen, drawPrompt, selectedCategory });
  shortcutsRef.current = { toggleStartPause, resetRound, toggleFullscreen, drawPrompt, selectedCategory };
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      const target = event.target as HTMLElement | null;
      const isButton = target?.tagName === 'BUTTON';
      if (event.code === 'Space' || event.key === ' ') {
        if (isButton) return;
        event.preventDefault();
        shortcutsRef.current.toggleStartPause();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        shortcutsRef.current.resetRound();
      } else if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        shortcutsRef.current.drawPrompt(shortcutsRef.current.selectedCategory, activePromptRef.current);
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        shortcutsRef.current.toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // 卸载清理
  useEffect(() => {
    const panel = panelRef.current;
    return () => {
      stopLoop();
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (testTimerRef.current !== null) window.clearTimeout(testTimerRef.current);
      if (panel && getFullscreenElement() === panel) exitNativeFullscreen();
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [stopLoop]);

  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;
  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const visibleFraction =
    status === 'detonated'
      ? 0
      : status === 'idle' || targetMs <= 0
        ? 1
        : Math.max(0, Math.min(1, remainingMs / targetMs));

  const avgExpected = Math.round(((minSeconds + maxSeconds) / 2) * 10) / 10;
  const avgHistorySec = useMemo(() => {
    if (history.length === 0) return 0;
    const sum = history.reduce((acc, item) => acc + item.actualSec, 0);
    return Math.round((sum / history.length) * 10) / 10;
  }, [history]);

  const primaryButtonLabel =
    status === 'running'
      ? t('pauseButton')
      : status === 'paused'
        ? t('resumeButton')
        : status === 'detonated'
          ? t('playAgainButton')
          : t('startButton');

  const statusBadgeText =
    status === 'running'
      ? displayMode === 'hidden'
        ? t('statusHiddenRunning')
        : t('statusVisibleRunning')
      : status === 'paused'
        ? t('statusPaused')
        : status === 'detonated'
          ? t('statusDetonated')
          : t('statusReady');

  const panelClass = isPseudoFullscreen
    ? 'fixed inset-0 z-[100] overflow-auto'
    : isNativeFullscreen
      ? 'h-full w-full overflow-auto'
      : 'rounded-xl';

  return (
    <div
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-6"
      style={isPseudoFullscreen ? { transform: 'none' } : undefined}
    >
      {/* 主投影舞台面板（支持全屏） */}
      <div
        ref={panelRef}
        className={`relative flex flex-col items-center bg-white min-w-0 ${panelClass} ${
          isFullscreen ? 'justify-center gap-6 p-4 sm:p-8' : 'gap-5'
        }`}
      >
        {isFlashing && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl bg-red-500/20 animate-pulse"
          />
        )}

        {/* 顶部工具栏：模式切换 + 音效 + 全屏 */}
        <div className="relative flex w-full flex-wrap items-center justify-between gap-2 min-w-0">
          <div
            role="group"
            aria-label={t('displayModeLabel')}
            className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1"
          >
            <button
              type="button"
              aria-pressed={displayMode === 'hidden'}
              onClick={() => setDisplayMode('hidden')}
              className={`rounded-md px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                displayMode === 'hidden'
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-neutral-700 hover:bg-white'
              }`}
            >
              {t('modeHidden')}
            </button>
            <button
              type="button"
              aria-pressed={displayMode === 'visible'}
              onClick={() => setDisplayMode('visible')}
              className={`rounded-md px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                displayMode === 'visible'
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-neutral-700 hover:bg-white'
              }`}
            >
              {t('modeVisible')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={isMuted}
              className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 gap-1.5"
            >
              <SpeakerIcon muted={isMuted} />
              <span>{isMuted ? t('unmuteButton') : t('muteButton')}</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 gap-1.5"
            >
              <FullscreenIcon exit={isFullscreen} />
              <span>{isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}</span>
            </button>
          </div>
        </div>

        {/* 炸弹 SVG 视觉主舞台 */}
        <div className="relative flex w-full flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-gradient-to-b from-neutral-50 to-white px-3 py-5 sm:p-6 min-w-0">
          <BombVisual
            status={status}
            displayMode={displayMode}
            visibleFraction={visibleFraction}
            sparkPhase={sparkPhase}
            isFullscreen={isFullscreen}
          />

          {/* 实时状态与倒计时显示区（aria-live="polite"） */}
          <div aria-live="polite" className="mt-3 flex flex-col items-center text-center min-w-0 w-full">
            {status === 'detonated' ? (
              <>
                <p
                  dir="auto"
                  className={`font-extrabold tracking-tight text-red-600 break-words ${
                    isFullscreen ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-4xl'
                  }`}
                >
                  {t('boomHeadline')}
                </p>
                <p
                  dir="auto"
                  className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-sm font-semibold text-red-700"
                >
                  <span dir="ltr" className="tabular-nums">
                    {t('detonatedAt', { seconds: (targetMs / 1000).toFixed(1) })}
                  </span>
                </p>
              </>
            ) : displayMode === 'visible' && (status === 'running' || status === 'paused') ? (
              <>
                <div
                  role="timer"
                  dir="ltr"
                  className={`font-bold tabular-nums leading-none tracking-tight ${
                    visibleFraction < 0.25
                      ? 'text-red-600'
                      : visibleFraction < 0.5
                        ? 'text-amber-600'
                        : 'text-neutral-900'
                  } ${isFullscreen ? 'text-6xl sm:text-7xl' : 'text-4xl sm:text-5xl'}`}
                >
                  {formatFuseTime(remainingMs)}
                </div>
                <div className="mt-3 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className={`h-full rounded-full transition-[width] duration-100 ${
                      visibleFraction < 0.25
                        ? 'bg-red-500'
                        : visibleFraction < 0.5
                          ? 'bg-amber-500'
                          : 'bg-primary-600'
                    }`}
                    style={{ width: `${Math.round(visibleFraction * 100)}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <div
                  dir="ltr"
                  className={`font-extrabold tabular-nums tracking-wider ${
                    status === 'running' ? 'text-amber-600' : 'text-neutral-900'
                  } ${isFullscreen ? 'text-5xl sm:text-6xl' : 'text-3xl sm:text-4xl'}`}
                >
                  {displayMode === 'hidden' && status !== 'idle'
                    ? '?? : ??'
                    : t('rangeSummary', { min: minSeconds, max: maxSeconds })}
                </div>
                <p dir="auto" className="mt-1.5 text-xs sm:text-sm text-neutral-500 break-words">
                  {t('expectedDuration', { avg: avgExpected.toFixed(1) })}
                </p>
              </>
            )}

            <p
              dir="auto"
              className={`mt-2 text-xs sm:text-sm font-medium break-words ${
                status === 'detonated'
                  ? 'text-red-600'
                  : status === 'running'
                    ? 'text-amber-700'
                    : 'text-neutral-500'
              }`}
            >
              {statusBadgeText}
            </p>
          </div>

          {/* 舞台内主题卡投影条 */}
          {showPrompts && activePrompt && (
            <div className="mt-4 w-full max-w-xl rounded-xl border border-primary-200/80 bg-primary-50/70 px-3.5 py-3 text-center min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-700">
                <span dir="auto">{t('promptCardLabel')}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-primary-700 border border-primary-200">
                  {t(`categories.${activePrompt.category}`)}
                </span>
              </div>
              <p
                dir="auto"
                className={`mt-1.5 font-bold text-neutral-900 break-words ${
                  isFullscreen ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
                }`}
              >
                {activePrompt.text}
              </p>
            </div>
          )}
        </div>

        {/* 主控制按钮区 */}
        <div className="relative flex w-full flex-wrap justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleStartPause}
            className={`btn btn-primary min-w-[8.5rem] flex-1 sm:flex-none ${
              isFullscreen ? 'text-base sm:text-lg px-8 py-3' : ''
            }`}
          >
            {primaryButtonLabel}
          </button>
          <button
            type="button"
            onClick={resetRound}
            className={`btn btn-secondary min-w-[6rem] flex-1 sm:flex-none ${
              isFullscreen ? 'text-base sm:text-lg px-6 py-3' : ''
            }`}
          >
            {t('resetButton')}
          </button>
          {showPrompts && (
            <button
              type="button"
              onClick={() => drawPrompt(selectedCategory, activePromptRef.current)}
              className={`btn btn-secondary flex-1 sm:flex-none ${
                isFullscreen ? 'text-base sm:text-lg px-6 py-3' : ''
              }`}
            >
              {t('nextPromptButton')}
            </button>
          )}
        </div>
      </div>

      {/* 参数设置：引信区间预设 + 自定义区间 + 音效控制 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-neutral-100 pt-6 min-w-0">
        {/* 左栏：快捷预设 + 自定义最小/最大秒数 */}
        <div className="space-y-4 min-w-0">
          <div className="space-y-2">
            <p dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('presetsLabel')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {FUSE_PRESETS.map((preset) => {
                const isSelected = minSeconds === preset.min && maxSeconds === preset.max;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => applyRange(preset.min, preset.max)}
                    className={`rounded-xl border px-3 py-2.5 text-start transition-colors min-w-0 ${
                      isSelected
                        ? 'border-primary-500 bg-primary-50 text-primary-800'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr" className="block text-sm font-bold tabular-nums">
                      {t('presetRangeLabel', { min: preset.min, max: preset.max })}
                    </span>
                    <span dir="auto" className="block text-xs text-neutral-500 break-words">
                      {t(`presetNames.${preset.id}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <p dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('customRangeLabel')}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="block min-w-0">
                <span dir="auto" className="block text-xs font-medium text-neutral-600 mb-1">
                  {t('minSecondsLabel')}
                </span>
                <input
                  type="number"
                  dir="ltr"
                  min={MIN_FUSE_SECONDS}
                  max={MAX_FUSE_SECONDS}
                  value={minInput}
                  onChange={(e) => setMinInput(e.target.value)}
                  onBlur={handleMinBlur}
                  className="input w-full tabular-nums"
                />
              </label>
              <label className="block min-w-0">
                <span dir="auto" className="block text-xs font-medium text-neutral-600 mb-1">
                  {t('maxSecondsLabel')}
                </span>
                <input
                  type="number"
                  dir="ltr"
                  min={MIN_FUSE_SECONDS}
                  max={MAX_FUSE_SECONDS}
                  value={maxInput}
                  onChange={(e) => setMaxInput(e.target.value)}
                  onBlur={handleMaxBlur}
                  className="input w-full tabular-nums"
                />
              </label>
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('customRangeHint')}
            </p>
          </div>
        </div>

        {/* 右栏：音效控制 + 主题卡设置 */}
        <div className="space-y-4 min-w-0">
          {/* 音效音量与测试 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('audioHeading')}
              </span>
              <button
                type="button"
                onClick={handleTestSound}
                className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
              >
                {testPlayed ? t('testSoundPlayed') : t('testSoundButton')}
              </button>
            </div>
            <label className="flex items-center gap-3 min-w-0">
              <span dir="auto" className="text-xs font-medium text-neutral-600 shrink-0">
                {t('volumeLabel')}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
                className="w-full accent-primary-600"
              />
              <span dir="ltr" className="text-xs font-semibold tabular-nums text-neutral-700 w-10 text-end">
                {t('volumeValue', { percent: isMuted ? 0 : Math.round(volume * 100) })}
              </span>
            </label>
          </div>

          {/* 主题卡控制 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('promptsHeading')}
              </span>
              <button
                type="button"
                aria-pressed={showPrompts}
                onClick={() => setShowPrompts((prev) => !prev)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  showPrompts
                    ? 'border-primary-300 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-600'
                }`}
              >
                {showPrompts ? t('promptsOn') : t('promptsOff')}
              </button>
            </div>

            {showPrompts && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {(['all', ...CONCRETE_CATEGORIES] as PromptCategoryKey[]).map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedCategory(cat);
                          drawPrompt(cat, activePromptRef.current);
                        }}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-primary-500 bg-primary-600 text-white'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                        }`}
                      >
                        {t(`categories.${cat}`)}
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoDrawPrompt}
                    onChange={(e) => setAutoDrawPrompt(e.target.checked)}
                    className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span dir="auto">{t('autoDrawPromptLabel')}</span>
                </label>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 回合统计记录 */}
      <div className="border-t border-neutral-100 pt-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('historyHeading')}
            </h3>
            {history.length > 0 && (
              <span
                dir="auto"
                className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600"
              >
                {t('historySummary', { count: history.length, avg: avgHistorySec.toFixed(1) })}
              </span>
            )}
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs font-medium text-neutral-500 hover:text-red-600 transition-colors"
            >
              {t('clearHistoryButton')}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
            {t('historyEmpty')}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('historyColRound')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('historyColRange')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('historyColActual')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                    {t('historyColPrompt')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {history.map((item) => (
                  <tr key={item.round}>
                    <td className="px-3 py-2 text-start font-semibold text-neutral-900 whitespace-nowrap">
                      <span dir="ltr" className="tabular-nums">
                        {t('roundNumber', { round: item.round })}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-start text-neutral-600 whitespace-nowrap">
                      <span dir="ltr" className="tabular-nums">
                        {t('presetRangeLabel', { min: item.minSec, max: item.maxSec })}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-start font-bold text-red-600 whitespace-nowrap">
                      <span dir="ltr" className="tabular-nums">
                        {item.actualSec.toFixed(1)}s
                      </span>
                    </td>
                    <td dir="auto" className="px-3 py-2 text-start text-neutral-700 break-words">
                      {item.promptText ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p dir="auto" className="text-xs text-neutral-500 break-words">
        {t('keyboardHint')}
      </p>
    </div>
  );
}

/** 炸弹与导火索实时 SVG 动效组件 */
function BombVisual({
  status,
  displayMode,
  visibleFraction,
  sparkPhase,
  isFullscreen,
}: {
  status: TimerStatus;
  displayMode: DisplayMode;
  visibleFraction: number;
  sparkPhase: number;
  isFullscreen: boolean;
}) {
  // 导火索路径总长约 96；可见模式下按剩余比例缩短，隐蔽模式下保持神秘中段燃动
  const fuseProgress =
    status === 'detonated'
      ? 0
      : displayMode === 'visible' && (status === 'running' || status === 'paused')
        ? visibleFraction
        : status === 'running'
          ? 0.62 + Math.sin(sparkPhase * 4.5) * 0.05
          : 1;

  // 二次贝塞尔曲线采样火花位置: M 118 68 Q 145 36 172 48
  const t = Math.max(0.05, Math.min(1, fuseProgress));
  const p0 = { x: 118, y: 68 };
  const p1 = { x: 145, y: 34 };
  const p2 = { x: 174, y: 46 };
  const inv = 1 - t;
  const sparkX = inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x;
  const sparkY = inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y;
  const sparkScale = status === 'running' ? 0.85 + Math.abs(Math.sin(sparkPhase * 18)) * 0.45 : 1;
  const wobbleX = status === 'running' ? Math.sin(sparkPhase * 28) * 1.4 : 0;

  return (
    <div
      className={`relative flex items-center justify-center ${
        isFullscreen ? 'w-52 h-44 sm:w-64 sm:h-52' : 'w-40 h-36 sm:w-48 sm:h-40'
      }`}
    >
      <svg viewBox="0 0 210 180" className="h-full w-full overflow-visible" aria-hidden="true">
        {status === 'detonated' ? (
          <g>
            {/* 爆破星芒 */}
            <polygon
              points="105,12 122,52 164,28 144,70 192,84 148,104 174,146 126,128 110,170 90,130 44,152 66,108 18,90 64,72 40,32 86,52"
              fill="#ef4444"
              opacity="0.92"
            />
            <polygon
              points="105,34 117,64 148,48 134,78 168,90 136,104 152,132 120,118 106,148 92,118 60,134 74,104 42,90 76,78 62,48 93,64"
              fill="#f59e0b"
            />
            <circle cx="105" cy="92" r="24" fill="#fef08a" />
          </g>
        ) : (
          <g transform={`translate(${wobbleX.toFixed(2)}, 0)`}>
            {/* 底部阴影 */}
            <ellipse cx="96" cy="162" rx="46" ry="8" fill="#e5e7eb" />

            {/* 导火索底槽 */}
            <path
              d="M 118 68 Q 145 34 174 46"
              fill="none"
              stroke="#d4d4d8"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* 燃烧中的导火索 */}
            <path
              d="M 118 68 Q 145 34 174 46"
              fill="none"
              stroke={status === 'running' ? '#b45309' : '#71717a'}
              strokeWidth="6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={Math.round((1 - t) * 100)}
            />

            {/* 炸弹颈部 */}
            <rect
              x="97"
              y="56"
              width="24"
              height="16"
              rx="4"
              transform="rotate(24 109 64)"
              fill="#3f3f46"
            />

            {/* 炸弹球体 */}
            <circle
              cx="96"
              cy="108"
              r="50"
              fill={status === 'running' && displayMode === 'visible' && visibleFraction < 0.25 ? '#991b1b' : '#18181b'}
            />
            {/* 高光 */}
            <ellipse
              cx="76"
              cy="90"
              rx="14"
              ry="8"
              transform="rotate(-32 76 90)"
              fill="#ffffff"
              opacity="0.22"
            />
            <circle cx="67" cy="105" r="4" fill="#ffffff" opacity="0.16" />

            {/* 火花动画 */}
            {(status === 'running' || status === 'idle' || status === 'paused') && (
              <g transform={`translate(${sparkX.toFixed(1)}, ${sparkY.toFixed(1)}) scale(${sparkScale.toFixed(2)})`}>
                {status === 'running' && (
                  <circle cx="0" cy="0" r="14" fill="#f97316" opacity="0.28" />
                )}
                <polygon
                  points="0,-11 3,-3 11,0 3,3 0,11 -3,3 -11,0 -3,-3"
                  fill={status === 'running' ? '#f97316' : '#f59e0b'}
                />
                <circle cx="0" cy="0" r="4" fill="#fef08a" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5z" strokeLinejoin="round" />
      {muted ? (
        <path d="m16 9 5 6m0-6-5 6" strokeLinecap="round" />
      ) : (
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" strokeLinecap="round" />
      )}
    </svg>
  );
}

function FullscreenIcon({ exit }: { exit: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {exit ? (
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
