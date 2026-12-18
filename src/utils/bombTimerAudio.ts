import { randomInt } from '@/utils/random';

export const MIN_FUSE_SECONDS = 1;
export const MAX_FUSE_SECONDS = 300;

/**
 * 在 [minSeconds, maxSeconds] 区间内使用 Web Crypto 拒绝采样抽取毫秒级隐藏引爆时长。
 */
export function sampleHiddenFuseMs(minSeconds: number, maxSeconds: number): number {
  const safeMin = Math.max(MIN_FUSE_SECONDS, Math.min(MAX_FUSE_SECONDS, Math.round(minSeconds)));
  const safeMax = Math.max(safeMin, Math.min(MAX_FUSE_SECONDS, Math.round(maxSeconds)));
  const minMs = safeMin * 1000;
  const maxMs = safeMax * 1000;
  const span = maxMs - minMs;
  if (span <= 0) return minMs;
  return minMs + randomInt(span + 1);
}

/** 格式化毫秒为 MM:SS.d 显示 */
export function formatFuseTime(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalTenths = Math.ceil(clamped / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const minStr = String(minutes).padStart(2, '0');
  const secStr = String(seconds).padStart(2, '0');
  return `${minStr}:${secStr}.${tenths}`;
}

export interface BombAudioEngine {
  unlock: () => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  playTick: (intensity: number) => void;
  playDetonation: () => void;
  playTestTone: () => void;
  dispose: () => void;
}

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

/**
 * 本地 Web Audio API 音效合成器：
 * 负责滴答加速、爆破警报与测试音，全程包裹 try/catch 以兼容所有浏览器自动播放策略。
 */
export function createBombAudioEngine(initialMuted = false, initialVolume = 0.7): BombAudioEngine {
  let ctx: AudioContext | null = null;
  let muted = initialMuted;
  let volume = Math.max(0, Math.min(1, initialVolume));
  let noiseBuffer: AudioBuffer | null = null;

  const ensureContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const getNoiseBuffer = (audioCtx: AudioContext): AudioBuffer | null => {
    try {
      if (noiseBuffer && noiseBuffer.sampleRate === audioCtx.sampleRate) {
        return noiseBuffer;
      }
      const length = Math.floor(audioCtx.sampleRate * 0.45);
      const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        // 使用确定性伪噪声波形合成柔和白噪，避免直接依赖 Math.random
        const phase = (i * 1103515245 + 12345) & 0x7fffffff;
        data[i] = (phase / 0x3fffffff) - 1;
      }
      noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  };

  const playTick = (intensity: number) => {
    if (muted || volume <= 0.01) return;
    try {
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state !== 'running') return;
      const now = audioCtx.currentTime;
      const clamped = Math.max(0, Math.min(1, intensity));

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = clamped > 0.75 ? 'triangle' : 'sine';
      const freq = 660 + clamped * 460;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.045);

      const peak = Math.max(0.02, volume * (0.22 + clamped * 0.16));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // 浏览器禁用音频或策略受限时静默忽略
    }
  };

  const playDetonation = () => {
    if (muted || volume <= 0.01) return;
    try {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume().catch(() => undefined);
      }
      const now = audioCtx.currentTime;

      // 1. 低频冲击波
      const boomOsc = audioCtx.createOscillator();
      const boomGain = audioCtx.createGain();
      boomOsc.type = 'sawtooth';
      boomOsc.frequency.setValueAtTime(165, now);
      boomOsc.frequency.exponentialRampToValueAtTime(34, now + 0.45);
      boomGain.gain.setValueAtTime(0.001, now);
      boomGain.gain.linearRampToValueAtTime(volume * 0.55, now + 0.015);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      boomOsc.connect(boomGain);
      boomGain.connect(audioCtx.destination);
      boomOsc.start(now);
      boomOsc.stop(now + 0.52);

      // 2. 带通滤波爆裂噪声
      const buffer = getNoiseBuffer(audioCtx);
      if (buffer) {
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.42);
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(volume * 0.45, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);
        noise.start(now);
        noise.stop(now + 0.45);
      }

      // 3. 双音结束提示鸣响（确保远距离教室清晰可辨）
      const beepTimes = [0.22, 0.46];
      beepTimes.forEach((offset, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(idx === 0 ? 520 : 390, now + offset);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(volume * 0.22, now + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.22);
      });
    } catch {
      // 忽略异常
    }
  };

  const playTestTone = () => {
    if (muted || volume <= 0.01) return;
    try {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const notes = [660, 880];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.12;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(volume * 0.28, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.12);
      });
    } catch {
      // 忽略异常
    }
  };

  return {
    unlock: () => {
      void ensureContext();
    },
    setMuted: (next) => {
      muted = next;
    },
    setVolume: (next) => {
      volume = Math.max(0, Math.min(1, next));
    },
    playTick,
    playDetonation,
    playTestTone,
    dispose: () => {
      try {
        if (ctx && ctx.state !== 'closed') {
          void ctx.close().catch(() => undefined);
        }
      } catch {
        // 忽略关闭异常
      } finally {
        ctx = null;
        noiseBuffer = null;
      }
    },
  };
}
