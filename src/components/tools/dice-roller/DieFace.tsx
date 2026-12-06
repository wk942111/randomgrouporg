'use client';

import type { DiceSides } from './diceUtils';

export type DieTone = 'normal' | 'critical' | 'fumble' | 'dropped' | 'rolling';
export type DieSize = 'lg' | 'md' | 'sm';

/** d6 点数在 3×3 网格中的位置 */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

/** 各面骰的轮廓（viewBox 0 0 100 100） */
const SHAPES: Record<Exclude<DiceSides, '6' | '100'>, string> = {
  '4': '50,6 96,90 4,90',
  '8': '50,3 97,50 50,97 3,50',
  '10': '50,3 95,42 50,97 5,42',
  '12': '50,3 97,37 79,94 21,94 3,37',
  '20': '50,3 93,27 93,73 50,97 7,73 7,27',
};

const SIZE_CLASS: Record<DieSize, string> = {
  lg: 'w-28 h-28 sm:w-32 sm:h-32',
  md: 'w-20 h-20',
  sm: 'w-14 h-14 sm:w-16 sm:h-16',
};

const SHAPE_TONE: Record<DieTone, string> = {
  normal: 'fill-white stroke-primary-500',
  rolling: 'fill-white stroke-primary-300',
  critical: 'fill-accent-50 stroke-accent-500',
  fumble: 'fill-red-50 stroke-red-500',
  dropped: 'fill-neutral-100 stroke-neutral-300',
};

const TEXT_TONE: Record<DieTone, string> = {
  normal: 'fill-neutral-900',
  rolling: 'fill-neutral-500',
  critical: 'fill-accent-700',
  fumble: 'fill-red-700',
  dropped: 'fill-neutral-400',
};

const CUBE_TONE: Record<DieTone, string> = {
  normal: 'border-primary-500 bg-white',
  rolling: 'border-primary-300 bg-white',
  critical: 'border-accent-500 bg-accent-50',
  fumble: 'border-red-500 bg-red-50',
  dropped: 'border-neutral-300 bg-neutral-100',
};

const PIP_TONE: Record<DieTone, string> = {
  normal: 'bg-neutral-800',
  rolling: 'bg-neutral-400',
  critical: 'bg-accent-700',
  fumble: 'bg-red-700',
  dropped: 'bg-neutral-400',
};

interface DieFaceProps {
  sides: DiceSides;
  value: number;
  size?: DieSize;
  tone?: DieTone;
  /** 翻滚动画时的旋转类名，如 rotate-12 */
  rotateClass?: string;
}

/** 单颗骰子：d6 显示点数图案，其他骰子显示带数字的多边形 */
export function DieFace({ sides, value, size = 'md', tone = 'normal', rotateClass = 'rotate-0' }: DieFaceProps) {
  const wrapper = `${SIZE_CLASS[size]} shrink-0 ${rotateClass} ${tone === 'dropped' ? 'opacity-60' : ''}`;

  if (sides === '6') {
    const pips = PIPS[value] ?? [];
    return (
      <div
        className={`${wrapper} grid grid-cols-3 grid-rows-3 gap-[6%] p-[16%] rounded-[22%] border-2 shadow-sm ${CUBE_TONE[tone]}`}
        aria-hidden="true"
      >
        {Array.from({ length: 9 }, (_, index) => (
          <span
            key={index}
            className={`rounded-full ${pips.includes(index) ? PIP_TONE[tone] : 'bg-transparent'}`}
          />
        ))}
      </div>
    );
  }

  const digits = String(value).length;
  const fontSize = sides === '4' ? (digits > 1 ? 24 : 30) : digits > 2 ? 28 : 34;
  const textY = sides === '4' ? 66 : sides === '10' ? 48 : 52;

  return (
    <svg viewBox="0 0 100 100" className={wrapper} aria-hidden="true">
      {sides === '100' ? (
        <circle cx="50" cy="50" r="46" strokeWidth="4" className={SHAPE_TONE[tone]} />
      ) : (
        <polygon
          points={SHAPES[sides]}
          strokeWidth="4"
          strokeLinejoin="round"
          className={SHAPE_TONE[tone]}
        />
      )}
      <text
        x="50"
        y={textY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fontSize}
        fontWeight={700}
        className={TEXT_TONE[tone]}
      >
        {value}
      </text>
    </svg>
  );
}
