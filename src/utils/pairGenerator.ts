import { shuffle } from './random';

export type OddMode = 'trio' | 'solo';

export interface PairResult {
  /** 每组 2 人；单列表且选择 trio 时最后一组可能为 3 人 */
  pairs: string[][];
  /** 未配对的人 */
  unpaired: string[];
}

/** 单列表随机配对 */
export function pairOneList(names: string[], oddMode: OddMode): PairResult {
  const shuffled = shuffle(names);
  const pairs: string[][] = [];
  for (let i = 0; i + 1 < shuffled.length; i += 2) {
    pairs.push([shuffled[i], shuffled[i + 1]]);
  }

  const leftover = shuffled.length % 2 === 1 ? shuffled[shuffled.length - 1] : undefined;
  if (leftover === undefined) return { pairs, unpaired: [] };

  if (oddMode === 'trio' && pairs.length > 0) {
    pairs[pairs.length - 1].push(leftover);
    return { pairs, unpaired: [] };
  }
  return { pairs, unpaired: [leftover] };
}

/** 两个列表交叉配对：A 中每人随机匹配 B 中一人，多出的人列为未配对 */
export function pairTwoLists(listA: string[], listB: string[]): PairResult {
  const shuffledA = shuffle(listA);
  const shuffledB = shuffle(listB);
  const count = Math.min(shuffledA.length, shuffledB.length);

  const pairs = Array.from({ length: count }, (_, i) => [shuffledA[i], shuffledB[i]]);
  const unpaired = [...shuffledA.slice(count), ...shuffledB.slice(count)];
  return { pairs, unpaired };
}
