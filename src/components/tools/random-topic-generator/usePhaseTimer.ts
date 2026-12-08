'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createChimePlayer, type ChimePlayer } from '../classroom-timer/timerUtils';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

const TICK_MS = 200;

/**
 * 分阶段倒计时：每个阶段开始时传入时长。
 * 剩余时间始终由截止时间戳算出，切到后台也不会跑偏。
 */
export function usePhaseTimer() {
  const [durationMs, setDurationMs] = useState(0);
  const [remainingMs, setRemainingMs] = useState(0);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [isSoundOn, setIsSoundOn] = useState(true);

  const endAtRef = useRef<number | null>(null);
  const chimeRef = useRef<ChimePlayer | null>(null);
  const soundRef = useRef(true);

  const finish = useCallback(() => {
    endAtRef.current = null;
    setRemainingMs(0);
    setStatus('finished');
    // 提示音通常已按音频时钟预排；未能预排时（音频刚解锁）在此补播
    const chime = chimeRef.current;
    if (chime && !chime.consumeScheduled() && soundRef.current) chime.playNow();
  }, []);

  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      if (endAtRef.current === null) return;
      const left = endAtRef.current - Date.now();
      if (left <= 0) finish();
      else setRemainingMs(left);
    };
    const intervalId = window.setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [status, finish]);

  useEffect(
    () => () => {
      chimeRef.current?.dispose();
      chimeRef.current = null;
    },
    []
  );

  /** 从 leftMs 开始倒数；必须在点击事件中调用，才能解除浏览器的声音限制 */
  const run = (leftMs: number) => {
    endAtRef.current = Date.now() + leftMs;
    setRemainingMs(leftMs);
    setStatus('running');
    if (!chimeRef.current) chimeRef.current = createChimePlayer(!soundRef.current);
    chimeRef.current?.stopAll();
    chimeRef.current?.unlock();
    chimeRef.current?.schedule(leftMs / 1000);
  };

  /** 开始一个新阶段 */
  const start = (nextDurationMs: number) => {
    if (nextDurationMs <= 0) return;
    setDurationMs(nextDurationMs);
    run(nextDurationMs);
  };

  const pause = () => {
    if (status !== 'running' || endAtRef.current === null) return;
    const left = endAtRef.current - Date.now();
    if (left <= 0) {
      finish();
      return;
    }
    endAtRef.current = null;
    chimeRef.current?.cancel();
    setRemainingMs(left);
    setStatus('paused');
  };

  const resume = () => {
    if (status === 'paused') run(remainingMs);
  };

  const reset = () => {
    endAtRef.current = null;
    chimeRef.current?.stopAll();
    setStatus('idle');
  };

  const setSound = (on: boolean) => {
    soundRef.current = on;
    setIsSoundOn(on);
    chimeRef.current?.setMuted(!on);
  };

  return { durationMs, remainingMs, status, isSoundOn, start, pause, resume, reset, setSound };
}
