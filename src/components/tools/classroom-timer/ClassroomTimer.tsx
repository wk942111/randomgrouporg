'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import {
  MAX_DURATION_MS,
  PRESET_MINUTES,
  createChimePlayer,
  formatTime,
  getTimerColor,
  type ChimePlayer,
} from './timerUtils';

type Status = 'idle' | 'running' | 'paused' | 'finished';

const DEFAULT_DURATION_MS = 5 * 60 * 1000;
const TICK_MS = 100;
const FLASH_MS = 6000;
const MUTE_STORAGE_KEY = 'classroomTimer.muted';
const RING_RADIUS = 45;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function exitNativeFullscreen() {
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

export function ClassroomTimer() {
  const t = useTranslations('tools.classroomTimer.ui');

  const [durationMs, setDurationMs] = useState(DEFAULT_DURATION_MS);
  const [remainingMs, setRemainingMs] = useState(DEFAULT_DURATION_MS);
  const [status, setStatus] = useState<Status>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(5);
  const [customSeconds, setCustomSeconds] = useState(0);

  const panelRef = useRef<HTMLDivElement>(null);
  const endAtRef = useRef<number | null>(null);
  const chimeRef = useRef<ChimePlayer | null>(null);
  const mutedRef = useRef(false);
  const flashTimeoutRef = useRef<number | null>(null);
  const originalTitleRef = useRef<string | null>(null);

  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  // 静音设置：读取本地偏好
  useEffect(() => {
    try {
      if (window.localStorage.getItem(MUTE_STORAGE_KEY) === '1') {
        setIsMuted(true);
        mutedRef.current = true;
      }
    } catch {
      // 存储不可用时忽略
    }
  }, []);

  const getChime = useCallback((): ChimePlayer | null => {
    if (!chimeRef.current) chimeRef.current = createChimePlayer(mutedRef.current);
    return chimeRef.current;
  }, []);

  const stopFlash = useCallback(() => {
    if (flashTimeoutRef.current !== null) {
      window.clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = null;
    }
    setIsFlashing(false);
  }, []);

  const finish = useCallback(() => {
    endAtRef.current = null;
    setRemainingMs(0);
    setStatus('finished');
    // 提示音通常已按音频时钟预排；若未能预排（例如音频被浏览器挂起），此时补播
    const chime = chimeRef.current;
    if (chime && !chime.consumeScheduled() && !mutedRef.current) chime.playNow();
    setIsFlashing(true);
    if (flashTimeoutRef.current !== null) window.clearTimeout(flashTimeoutRef.current);
    flashTimeoutRef.current = window.setTimeout(() => {
      flashTimeoutRef.current = null;
      setIsFlashing(false);
    }, FLASH_MS);
  }, []);

  const tick = useCallback(() => {
    const endAt = endAtRef.current;
    if (endAt === null) return;
    const left = endAt - Date.now();
    if (left <= 0) finish();
    else setRemainingMs(left);
  }, [finish]);

  // 运行时按时间戳计算剩余时间，后台标签页被节流也不会走慢
  useEffect(() => {
    if (status !== 'running') return undefined;
    tick();
    const intervalId = window.setInterval(tick, TICK_MS);
    const handleVisibility = () => tick();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [status, tick]);

  const start = useCallback(() => {
    if (status === 'running') return;
    const left = status === 'paused' ? remainingMs : durationMs;
    if (left <= 0) return;
    stopFlash();
    endAtRef.current = Date.now() + left;
    setRemainingMs(left);
    setStatus('running');
    const chime = getChime();
    chime?.unlock();
    chime?.schedule(left / 1000);
  }, [status, remainingMs, durationMs, getChime, stopFlash]);

  const pause = useCallback(() => {
    if (status !== 'running' || endAtRef.current === null) return;
    const left = Math.max(0, endAtRef.current - Date.now());
    endAtRef.current = null;
    chimeRef.current?.cancel();
    if (left <= 0) {
      finish();
      return;
    }
    setRemainingMs(left);
    setStatus('paused');
  }, [status, finish]);

  const reset = useCallback(
    (nextDuration?: number) => {
      const duration = nextDuration ?? durationMs;
      endAtRef.current = null;
      chimeRef.current?.cancel();
      chimeRef.current?.stopAll();
      stopFlash();
      setDurationMs(duration);
      setRemainingMs(duration);
      setStatus('idle');
    },
    [durationMs, stopFlash]
  );

  const toggle = useCallback(() => {
    if (status === 'running') pause();
    else start();
  }, [status, pause, start]);

  const addMinute = useCallback(() => {
    if (status !== 'running' && status !== 'paused') return;
    const extra = Math.min(60_000, MAX_DURATION_MS - durationMs);
    if (extra <= 0) return;
    setDurationMs(durationMs + extra);
    if (status === 'running' && endAtRef.current !== null) {
      endAtRef.current += extra;
      const left = Math.max(0, endAtRef.current - Date.now());
      setRemainingMs(left);
      chimeRef.current?.cancel();
      chimeRef.current?.schedule(left / 1000);
    } else {
      setRemainingMs(remainingMs + extra);
    }
  }, [status, durationMs, remainingMs]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setIsMuted(next);
    chimeRef.current?.setMuted(next);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // 存储不可用时忽略
    }
  }, []);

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
    const request = element.requestFullscreen?.bind(element) ?? element.webkitRequestFullscreen?.bind(element);
    if (!request) {
      // 不支持 Fullscreen API（如 iPhone Safari）：铺满浏览器窗口
      setIsPseudoFullscreen(true);
      return;
    }
    try {
      const result = request();
      if (result && typeof result.catch === 'function') {
        result.catch(() => setIsPseudoFullscreen(true));
      }
    } catch {
      setIsPseudoFullscreen(true);
    }
  }, [isPseudoFullscreen]);

  // 监听原生全屏状态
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

  // 模拟全屏：禁止页面滚动，Esc 退出
  useEffect(() => {
    if (!isPseudoFullscreen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPseudoFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isPseudoFullscreen]);

  // 键盘快捷键：空格开始/暂停，R 重置，F 全屏（焦点在输入框时不响应）
  const shortcutsRef = useRef({ toggle, reset, toggleFullscreen });
  shortcutsRef.current = { toggle, reset, toggleFullscreen };
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      const target = event.target as HTMLElement | null;
      const isButton = target?.tagName === 'BUTTON';
      if (event.code === 'Space' || event.key === ' ') {
        // 焦点在按钮上时保留按钮本身的空格行为
        if (isButton) return;
        event.preventDefault();
        shortcutsRef.current.toggle();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        shortcutsRef.current.reset();
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        shortcutsRef.current.toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const displayTime = formatTime(remainingMs);
  const timesUpText = t('timesUp');

  // 运行中在标签页标题显示剩余时间，结束后恢复
  useEffect(() => {
    if (status === 'idle') {
      if (originalTitleRef.current !== null) {
        document.title = originalTitleRef.current;
        originalTitleRef.current = null;
      }
      return;
    }
    if (originalTitleRef.current === null) originalTitleRef.current = document.title;
    const prefix =
      status === 'finished' ? timesUpText : status === 'paused' ? `⏸ ${displayTime}` : displayTime;
    document.title = `${prefix} · ${originalTitleRef.current}`;
  }, [status, displayTime, timesUpText]);

  // 卸载时清理：恢复标题、退出全屏、关闭音频
  useEffect(() => {
    const panel = panelRef.current;
    return () => {
      if (originalTitleRef.current !== null) document.title = originalTitleRef.current;
      if (flashTimeoutRef.current !== null) window.clearTimeout(flashTimeoutRef.current);
      if (panel && getFullscreenElement() === panel) exitNativeFullscreen();
      chimeRef.current?.dispose();
      chimeRef.current = null;
    };
  }, []);

  const handlePreset = (minutes: number) => reset(minutes * 60_000);
  const customTotalMs = (customMinutes * 60 + customSeconds) * 1000;
  const handleSetCustom = () => {
    if (customTotalMs > 0) reset(Math.min(customTotalMs, MAX_DURATION_MS));
  };

  const fraction = durationMs > 0 ? Math.min(1, Math.max(0, remainingMs / durationMs)) : 0;
  const color = status === 'finished' ? getTimerColor(0) : getTimerColor(fraction);
  const isActive = status === 'running' || status === 'paused';

  const statusText =
    status === 'running'
      ? t('statusRunning')
      : status === 'paused'
        ? t('statusPaused')
        : status === 'finished'
          ? timesUpText
          : t('statusReady');

  const primaryLabel =
    status === 'running'
      ? t('pauseButton')
      : status === 'paused'
        ? t('resumeButton')
        : status === 'finished'
          ? t('restartButton')
          : t('startButton');

  const panelClass = isPseudoFullscreen
    ? 'fixed inset-0 z-[100] overflow-auto'
    : isNativeFullscreen
      ? 'h-full w-full overflow-auto'
      : 'rounded-xl';

  const ringSize = isFullscreen ? 'min(88vw, 68vh)' : 'min(100%, 22rem)';
  const digitSize = isFullscreen ? 'min(20vw, 15.5vh)' : 'clamp(3rem, 17vw, 5rem)';

  return (
    <div className="card p-6 bg-white" style={isPseudoFullscreen ? { transform: 'none' } : undefined}>
      <div
        ref={panelRef}
        className={`relative flex flex-col items-center bg-white ${panelClass} ${
          isFullscreen ? 'justify-center gap-6 p-6' : 'gap-5'
        }`}
      >
        {isFlashing && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl bg-red-500/20 animate-pulse" />
        )}

        <div className="relative flex w-full flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium text-neutral-900">{t('timerHeading')}</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={isMuted}
              className="btn btn-secondary text-sm py-2 px-3 gap-2"
            >
              <SpeakerIcon muted={isMuted} />
              <span>{isMuted ? t('unmuteButton') : t('muteButton')}</span>
            </button>
            <button type="button" onClick={toggleFullscreen} className="btn btn-secondary text-sm py-2 px-3 gap-2">
              <FullscreenIcon exit={isFullscreen} />
              <span>{isFullscreen ? t('exitFullscreenButton') : t('fullscreenButton')}</span>
            </button>
          </div>
        </div>

        <div className="relative aspect-square" style={{ width: ringSize }}>
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="6" className="stroke-neutral-100" />
            <circle
              cx="50"
              cy="50"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              stroke={color.stroke}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - fraction)}
              style={{ transition: 'stroke-dashoffset 0.15s linear, stroke 0.4s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              role="timer"
              aria-label={t('timerLabel')}
              className={`font-bold leading-none tabular-nums tracking-tight ${color.textClass}`}
              style={{ fontSize: digitSize }}
            >
              {displayTime}
            </div>
            <p
              aria-live="polite"
              className={`mt-3 font-medium ${
                status === 'finished' ? 'text-red-600' : 'text-neutral-500'
              } ${isFullscreen ? 'text-2xl sm:text-4xl' : status === 'finished' ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base'}`}
            >
              {statusText}
            </p>
          </div>
        </div>

        <div className="relative flex w-full flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={toggle}
            disabled={status !== 'paused' && durationMs <= 0}
            className={`btn btn-primary min-w-[8rem] flex-1 sm:flex-none ${isFullscreen ? 'text-lg px-8' : ''}`}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className={`btn btn-secondary min-w-[6rem] flex-1 sm:flex-none ${isFullscreen ? 'text-lg px-8' : ''}`}
          >
            {t('resetButton')}
          </button>
          {isActive && (
            <button
              type="button"
              onClick={addMinute}
              disabled={durationMs >= MAX_DURATION_MS}
              className={`btn btn-secondary flex-1 sm:flex-none disabled:opacity-40 ${isFullscreen ? 'text-lg px-8' : ''}`}
            >
              {t('addMinuteButton')}
            </button>
          )}
        </div>
      </div>

      {/* 时长设置 */}
      <div className="mt-8 grid gap-6 border-t border-neutral-100 pt-6 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="block text-sm font-medium text-neutral-700">{t('presetsLabel')}</p>
          <div className="grid grid-cols-4 gap-2">
            {PRESET_MINUTES.map((minutes) => {
              const isSelected = durationMs === minutes * 60_000;
              return (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handlePreset(minutes)}
                  className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-neutral-50'
                  }`}
                >
                  {t('presetMinutes', { count: minutes })}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <p className="block text-sm font-medium text-neutral-700">{t('customLabel')}</p>
          <div className="flex flex-wrap items-end gap-4">
            <NumberStepper label={t('minutesLabel')} value={customMinutes} onChange={setCustomMinutes} min={0} max={99} />
            <NumberStepper label={t('secondsLabel')} value={customSeconds} onChange={setCustomSeconds} min={0} max={59} />
            <button
              type="button"
              onClick={handleSetCustom}
              disabled={customTotalMs <= 0}
              className="btn btn-primary disabled:opacity-50"
            >
              {t('setTimeButton')}
            </button>
          </div>
          <p className="text-sm text-neutral-500">{t('customHint')}</p>
        </div>
      </div>

      <p className="mt-6 text-sm text-neutral-500">{t('keyboardHint')}</p>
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
