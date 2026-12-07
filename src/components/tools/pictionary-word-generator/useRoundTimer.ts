'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createChimePlayer, type ChimePlayer } from '../classroom-timer/timerUtils';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

const TICK_MS = 200;

/** 回合倒计时：按时间戳计算剩余时间，结束时可播放提示音 */
export function useRoundTimer(initialMs: number) {
  const [durationMs, setDurationMs] = useState(initialMs);
  const [remainingMs, setRemainingMs] = useState(initialMs);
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

  /** 开始或继续；必须在点击事件中调用，才能解除浏览器的声音限制 */
  const start = () => {
    if (status === 'running') return;
    const left = status === 'paused' ? remainingMs : durationMs;
    if (left <= 0) return;
    endAtRef.current = Date.now() + left;
    setRemainingMs(left);
    setStatus('running');
    if (!chimeRef.current) chimeRef.current = createChimePlayer(!soundRef.current);
    chimeRef.current?.stopAll();
    chimeRef.current?.unlock();
    chimeRef.current?.schedule(left / 1000);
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

  /** 回到起始状态；传入新时长时同时修改时长（0 表示关闭计时器） */
  const reset = (nextDurationMs = durationMs) => {
    endAtRef.current = null;
    chimeRef.current?.stopAll();
    setDurationMs(nextDurationMs);
    setRemainingMs(nextDurationMs);
    setStatus('idle');
  };

  const setSound = (on: boolean) => {
    soundRef.current = on;
    setIsSoundOn(on);
    chimeRef.current?.setMuted(!on);
  };

  return { durationMs, remainingMs, status, isSoundOn, start, pause, reset, setSound };
}
