import { parseLines, randomInt } from '@/utils/random';
import type { WheelOption, WheelSlice } from '../spin-the-wheel/wheelUtils';

/** 真心话大冒险转盘：扇区与题库（纯逻辑） */

/** 题目按场合分组（顺序即界面显示顺序） */
export const OCCASIONS = ['friends', 'family', 'class'] as const;
export type Occasion = (typeof OCCASIONS)[number];
export type OccasionFilter = 'mix' | Occasion;

/** 可选的特殊扇区：玩家自选、免做、大家一起 */
export const EXTRAS = ['choice', 'pass', 'all'] as const;
export type Extra = (typeof EXTRAS)[number];

/** 指针可能停在的扇区类型 */
export type Outcome = 'truth' | 'dare' | Extra;
/** 有题库的类型 */
export type DeckType = 'truth' | 'dare' | 'all';

/** 真心话、大冒险各有几格 */
export const PAIRS = 4;

/** 各类扇区在 spin-the-wheel 的 PALETTE 中的颜色下标 */
export const OUTCOME_COLOR: Record<Outcome, number> = { truth: 0, dare: 2, choice: 1, pass: 3, all: 4 };

/** 真心话与大冒险交替排列，每个特殊扇区插在一对之后 */
export function buildOutcomes(extras: readonly Extra[]): Outcome[] {
  return Array.from({ length: PAIRS }, (_, index): Outcome[] => {
    const extra = extras[index];
    return extra ? ['truth', 'dare', extra] : ['truth', 'dare'];
  }).flat();
}

/** 所有扇区大小相同 */
export function buildTypeSlices(
  outcomes: readonly Outcome[],
  label: (outcome: Outcome) => string
): WheelSlice[] {
  const size = 360 / outcomes.length;
  return outcomes.map((outcome, index) => ({
    label: label(outcome),
    weight: 1,
    index,
    start: index * size,
    size,
    color: OUTCOME_COLOR[outcome],
  }));
}

/** 本轮可以被抽到的玩家：fair 时排除已经玩过的人，所有人都玩过则重新开始 */
export function playerCandidates(
  players: WheelOption[],
  played: readonly string[],
  fair: boolean
): WheelOption[] {
  if (!fair) return players;
  const waiting = players.filter((player) => !played.includes(player.label));
  return waiting.length > 0 ? waiting : players;
}

/** 用户自己的题目：每行一条，去重 */
export function parsePrompts(text: string): string[] {
  return Array.from(new Set(parseLines(text)));
}

/** 抽一题：用过的不再出现；当前题库全部用过后重新开始，并避免与上一题相同 */
export function drawPrompt(
  pool: readonly string[],
  used: readonly string[]
): { prompt: string; used: string[]; reshuffled: boolean } {
  let candidates = pool.filter((prompt) => !used.includes(prompt));
  let kept: readonly string[] = used;
  const reshuffled = candidates.length === 0;
  if (reshuffled) {
    const last = used[used.length - 1];
    kept = used.filter((prompt) => !pool.includes(prompt));
    candidates = pool.length > 1 ? pool.filter((prompt) => prompt !== last) : [...pool];
  }
  const prompt = candidates[randomInt(candidates.length)] ?? '';
  return { prompt, used: [...kept, prompt], reshuffled };
}
