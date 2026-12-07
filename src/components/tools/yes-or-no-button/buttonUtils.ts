import { randomInt } from '@/utils/random';

export type Answer = 'yes' | 'no' | 'maybe';

export interface Draw {
  /** 最终答案 */
  answer: Answer;
  /** 三局两胜的每一局结果；普通模式为空数组 */
  rounds: Answer[];
}

function pickAnswer(withMaybe: boolean): Answer {
  const answers: Answer[] = withMaybe ? ['yes', 'no', 'maybe'] : ['yes', 'no'];
  return answers[randomInt(answers.length)];
}

/** 出现次数达到两次的答案；没有则返回 null */
function findWinner(rounds: Answer[]): Answer | null {
  return rounds.find((answer, index) => rounds.indexOf(answer) !== index) ?? null;
}

/**
 * 抽取一次答案。三局两胜固定抽三局；
 * 加入 Maybe 后三局可能各不相同，此时加赛第四局，必然与前面某一局相同。
 */
export function drawAnswer(withMaybe: boolean, bestOfThree: boolean): Draw {
  if (!bestOfThree) return { answer: pickAnswer(withMaybe), rounds: [] };
  const rounds = Array.from({ length: 3 }, () => pickAnswer(withMaybe));
  let winner = findWinner(rounds);
  while (!winner) {
    rounds.push(pickAnswer(withMaybe));
    winner = findWinner(rounds);
  }
  return { answer: winner, rounds };
}

export type SoundKind = 'press' | Answer;

/** 起止频率：按下为短促低音，Yes 上扬，No 下沉，Maybe 持平 */
const SOUNDS: Record<SoundKind, { from: number; to: number; seconds: number }> = {
  press: { from: 320, to: 180, seconds: 0.09 },
  yes: { from: 660, to: 990, seconds: 0.22 },
  no: { from: 330, to: 208, seconds: 0.26 },
  maybe: { from: 523, to: 523, seconds: 0.22 },
};

export interface SoundPlayer {
  play(kind: SoundKind): void;
  dispose(): void;
}

/** 用 Web Audio 合成短音，不需要音频文件；必须在用户点击时创建 */
export function createSoundPlayer(): SoundPlayer | null {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  let ctx: AudioContext;
  try {
    ctx = new Ctor();
  } catch {
    return null;
  }

  return {
    play(kind) {
      try {
        if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
        const { from, to, seconds } = SOUNDS[kind];
        const start = ctx.currentTime + 0.01;
        const envelope = ctx.createGain();
        envelope.gain.setValueAtTime(0.0001, start);
        envelope.gain.exponentialRampToValueAtTime(0.25, start + 0.01);
        envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
        envelope.connect(ctx.destination);

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
        osc.connect(envelope);
        osc.onended = () => envelope.disconnect();
        osc.start(start);
        osc.stop(start + seconds + 0.02);
      } catch {
        // 音频不可用时静默
      }
    },
    dispose() {
      void ctx.close().catch(() => undefined);
    },
  };
}
