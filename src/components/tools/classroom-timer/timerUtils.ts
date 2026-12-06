/** 课堂计时器的纯逻辑：时间格式化、颜色阶段、Web Audio 提示音 */

export const PRESET_MINUTES = [1, 2, 3, 5, 10, 15, 20, 30] as const;

/** 最长 99:59 */
export const MAX_DURATION_MS = (99 * 60 + 59) * 1000;

/** 剩余毫秒 → mm:ss（向上取整到秒，最后一秒显示 00:01） */
export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export interface TimerColor {
  stroke: string;
  textClass: string;
}

/** 剩余比例 → 颜色：绿色，最后 25% 琥珀色，最后 10% 红色 */
export function getTimerColor(fraction: number): TimerColor {
  if (fraction <= 0.1) return { stroke: '#EF4444', textClass: 'text-red-600' };
  if (fraction <= 0.25) return { stroke: '#F59E0B', textClass: 'text-amber-600' };
  return { stroke: '#10B981', textClass: 'text-neutral-900' };
}

export interface ChimePlayer {
  /** 在用户手势中调用，解除浏览器的自动播放限制 */
  unlock(): void;
  /** 按音频时钟预排 delaySec 秒后的提示音（后台标签页也能准时响起） */
  schedule(delaySec: number): void;
  /** 取消尚未响起的预排提示音 */
  cancel(): void;
  /** 计时结束时调用：返回是否已有预排提示音，并清除预排标记 */
  consumeScheduled(): boolean;
  /** 立即播放提示音 */
  playNow(): void;
  /** 停止所有提示音（包括正在响的） */
  stopAll(): void;
  setMuted(muted: boolean): void;
  dispose(): void;
}

type AudioContextConstructor = typeof AudioContext;

/** 三音上行的铃声，重复两遍，全部由振荡器合成，不需要音频文件 */
const CHIME_NOTES: { frequency: number; offset: number }[] = [
  { frequency: 880, offset: 0 },
  { frequency: 1108.73, offset: 0.35 },
  { frequency: 1318.51, offset: 0.7 },
  { frequency: 880, offset: 1.7 },
  { frequency: 1108.73, offset: 2.05 },
  { frequency: 1318.51, offset: 2.4 },
];

export function createChimePlayer(initialMuted: boolean): ChimePlayer | null {
  if (typeof window === 'undefined') return null;
  const Ctor: AudioContextConstructor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  if (!Ctor) return null;

  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let muted = initialMuted;
  let pending: OscillatorNode[] = [];
  let active = new Set<OscillatorNode>();
  let scheduled = false;

  const ensureContext = (): AudioContext | null => {
    if (ctx) return ctx;
    try {
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
      master = null;
    }
    return ctx;
  };

  const stopNode = (node: OscillatorNode) => {
    try {
      node.stop(0);
    } catch {
      // 已停止的节点再次 stop 可能抛错
    }
    try {
      node.disconnect();
    } catch {
      // 忽略
    }
    active.delete(node);
  };

  const ring = (context: AudioContext, startAt: number): OscillatorNode[] => {
    if (!master) return [];
    const nodes: OscillatorNode[] = [];
    CHIME_NOTES.forEach(({ frequency, offset }) => {
      const time = startAt + offset;
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(0.0001, time);
      envelope.gain.exponentialRampToValueAtTime(0.3, time + 0.015);
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + 1.4);
      envelope.connect(master as GainNode);

      const fundamental = context.createOscillator();
      fundamental.type = 'sine';
      fundamental.frequency.value = frequency;
      fundamental.connect(envelope);

      // 铃声的泛音，让声音更像钟
      const partialGain = context.createGain();
      partialGain.gain.value = 0.25;
      partialGain.connect(envelope);
      const partial = context.createOscillator();
      partial.type = 'sine';
      partial.frequency.value = frequency * 2.76;
      partial.connect(partialGain);

      [fundamental, partial].forEach((osc) => {
        osc.start(time);
        osc.stop(time + 1.5);
        osc.onended = () => {
          try {
            osc.disconnect();
          } catch {
            // 忽略
          }
          active.delete(osc);
        };
        active.add(osc);
        nodes.push(osc);
      });
    });
    return nodes;
  };

  const player: ChimePlayer = {
    unlock() {
      const context = ensureContext();
      if (context && context.state === 'suspended') void context.resume().catch(() => undefined);
    },
    schedule(delaySec) {
      player.cancel();
      const context = ensureContext();
      // 音频未运行时不预排，结束时由 playNow 补播
      if (!context || context.state !== 'running') return;
      pending = ring(context, context.currentTime + Math.max(0, delaySec));
      scheduled = pending.length > 0;
    },
    cancel() {
      pending.forEach(stopNode);
      pending = [];
      scheduled = false;
    },
    consumeScheduled() {
      const wasScheduled = scheduled;
      scheduled = false;
      pending = [];
      return wasScheduled;
    },
    playNow() {
      const context = ensureContext();
      if (!context) return;
      if (context.state === 'suspended') void context.resume().catch(() => undefined);
      ring(context, context.currentTime + 0.05);
    },
    stopAll() {
      Array.from(active).forEach(stopNode);
      active = new Set();
      pending = [];
      scheduled = false;
    },
    setMuted(nextMuted) {
      muted = nextMuted;
      if (ctx && master) master.gain.setValueAtTime(nextMuted ? 0 : 1, ctx.currentTime);
    },
    dispose() {
      player.stopAll();
      if (ctx) void ctx.close().catch(() => undefined);
      ctx = null;
      master = null;
    },
  };

  return player;
}
