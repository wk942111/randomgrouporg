import { randomInt } from '@/utils/random';

/** 答复倾向：肯定 / 中性模糊 / 否定 */
export type AnswerTone = 'positive' | 'neutral' | 'negative';

/** 玩法模式：经典 20 句 / 仅是或否决断 / 幽默派对版 */
export type BallMode = 'classic' | 'yesNo' | 'party';

export interface AnswerSpec {
  id: string;
  tone: AnswerTone;
  pool: 'classic' | 'party';
}

/** 经典神奇 8 号球 10 条肯定答复（原版 50%） */
export const CLASSIC_POSITIVE_IDS = [
  'p1',
  'p2',
  'p3',
  'p4',
  'p5',
  'p6',
  'p7',
  'p8',
  'p9',
  'p10',
] as const;

/** 经典神奇 8 号球 5 条中性/模糊答复（原版 25%） */
export const CLASSIC_NEUTRAL_IDS = ['m1', 'm2', 'm3', 'm4', 'm5'] as const;

/** 经典神奇 8 号球 5 条否定答复（原版 25%） */
export const CLASSIC_NEGATIVE_IDS = ['n1', 'n2', 'n3', 'n4', 'n5'] as const;

/** 经典 20 条完整列表 */
export const CLASSIC_ANSWERS: readonly AnswerSpec[] = [
  ...CLASSIC_POSITIVE_IDS.map((id) => ({ id, tone: 'positive' as const, pool: 'classic' as const })),
  ...CLASSIC_NEUTRAL_IDS.map((id) => ({ id, tone: 'neutral' as const, pool: 'classic' as const })),
  ...CLASSIC_NEGATIVE_IDS.map((id) => ({ id, tone: 'negative' as const, pool: 'classic' as const })),
];

/** 幽默派对版 12 条答复（6 肯定 / 3 中性 / 3 否定，保持 50% / 25% / 25% 分布） */
export const PARTY_ANSWERS: readonly AnswerSpec[] = [
  { id: 'f1', tone: 'positive', pool: 'party' },
  { id: 'f2', tone: 'positive', pool: 'party' },
  { id: 'f3', tone: 'positive', pool: 'party' },
  { id: 'f4', tone: 'positive', pool: 'party' },
  { id: 'f5', tone: 'positive', pool: 'party' },
  { id: 'f6', tone: 'positive', pool: 'party' },
  { id: 'f7', tone: 'neutral', pool: 'party' },
  { id: 'f8', tone: 'neutral', pool: 'party' },
  { id: 'f9', tone: 'neutral', pool: 'party' },
  { id: 'f10', tone: 'negative', pool: 'party' },
  { id: 'f11', tone: 'negative', pool: 'party' },
  { id: 'f12', tone: 'negative', pool: 'party' },
];

export const BALL_MODES: readonly BallMode[] = ['classic', 'yesNo', 'party'];

/**
 * 按模式随机抽取一条答复：
 * - classic：20 条等概率抽取，严格保持 50% 肯定 / 25% 中性 / 25% 否定
 * - yesNo：先 50/50 决定肯定或否定，再从对应经典语句中随机抽取一条
 * - party：12 条派对词库等概率抽取（50% 肯定 / 25% 中性 / 25% 否定）
 */
export function drawMagicAnswer(mode: BallMode): AnswerSpec {
  if (mode === 'yesNo') {
    const isYes = randomInt(2) === 0;
    const ids = isYes ? CLASSIC_POSITIVE_IDS : CLASSIC_NEGATIVE_IDS;
    const id = ids[randomInt(ids.length)];
    return { id, tone: isYes ? 'positive' : 'negative', pool: 'classic' };
  }

  const list = mode === 'party' ? PARTY_ANSWERS : CLASSIC_ANSWERS;
  return list[randomInt(list.length)];
}
