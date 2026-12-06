export type Answer = 'yes' | 'no' | 'maybe';
export type WheelMode = 'yesNo' | 'yesNoMaybe';

export const MODE_ANSWERS: Record<WheelMode, Answer[]> = {
  yesNo: ['yes', 'no'],
  yesNoMaybe: ['yes', 'no', 'maybe'],
};

/** 转盘中心与半径（SVG viewBox 为 0 0 200 200） */
export const CENTER = 100;
export const RADIUS = 96;

/** 扇区颜色（Tailwind fill 类），文字颜色保证对比度 */
export const ANSWER_STYLE: Record<Answer, { fill: string; text: string; badge: string; bar: string }> = {
  yes: {
    fill: 'fill-accent-600',
    text: 'fill-white',
    badge: 'bg-accent-50 text-accent-700 border-accent-200',
    bar: 'bg-accent-500',
  },
  no: {
    fill: 'fill-red-600',
    text: 'fill-white',
    badge: 'bg-red-50 text-red-700 border-red-200',
    bar: 'bg-red-500',
  },
  maybe: {
    fill: 'fill-amber-400',
    text: 'fill-neutral-900',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-400',
  },
};

/** 交替排列的扇区：yes, no, (maybe,) yes, no, ... */
export function buildSegments(mode: WheelMode, sets: number): Answer[] {
  const answers = MODE_ANSWERS[mode];
  return Array.from({ length: answers.length * sets }, (_, index) => answers[index % answers.length]);
}

/** 从顶部顺时针 angle 度、半径 r 处的坐标 */
export function polar(angle: number, r: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return { x: CENTER + r * Math.sin(rad), y: CENTER - r * Math.cos(rad) };
}

/** 扇区路径 */
export function segmentPath(index: number, total: number): string {
  const size = 360 / total;
  const start = polar(index * size, RADIUS);
  const end = polar((index + 1) * size, RADIUS);
  const largeArc = size > 180 ? 1 : 0;
  const f = (n: number) => n.toFixed(3);
  return `M${CENTER},${CENTER} L${f(start.x)},${f(start.y)} A${RADIUS},${RADIUS} 0 ${largeArc} 1 ${f(end.x)},${f(end.y)} Z`;
}

export interface LabelLayout {
  transform: string;
  x: number;
  y: number;
  fontSize: number;
}

/**
 * 扇区文字布局：扇区少时沿切线横排，扇区多时沿半径方向排（左半边翻转避免倒置）。
 * 字号根据可用空间和文字长度估算。
 */
export function labelLayout(index: number, total: number, text: string): LabelLayout {
  const size = 360 / total;
  const center = (index + 0.5) * size;
  const length = Math.max(1, Array.from(text).length);
  const labelRadius = RADIUS * 0.6;

  if (total <= 4) {
    const arc = labelRadius * ((size * Math.PI) / 180) * 0.85;
    const fontSize = Math.min(22, arc / (0.62 * length));
    return {
      transform: `rotate(${center} ${CENTER} ${CENTER})`,
      x: CENTER,
      y: CENTER - labelRadius,
      fontSize,
    };
  }

  const radial = RADIUS * 0.62;
  const chord = 2 * labelRadius * Math.sin(((size / 2) * Math.PI) / 180);
  const fontSize = Math.min(17, radial / (0.62 * length), chord * 0.6);
  const flip = center > 180;
  return {
    transform: `rotate(${flip ? center + 90 : center - 90} ${CENTER} ${CENTER})`,
    x: flip ? CENTER - labelRadius : CENTER + labelRadius,
    y: CENTER,
    fontSize,
  };
}
