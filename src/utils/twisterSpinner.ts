import { randomInt } from '@/utils/random';

export type LimbId = 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot';
export type ActionId = 'red' | 'blue' | 'yellow' | 'green' | 'air' | 'choice';

export interface SpinnerSlot {
  id: string;
  index: number;
  limb: LimbId;
  action: ActionId;
  /** 扇区中心顺时针角度（0° 指向正上方 12 点钟） */
  centerAngle: number;
  startAngle: number;
  endAngle: number;
}

export interface SpinRecord {
  round: number;
  slot: SpinnerSlot;
}

export const LIMB_ORDER: readonly LimbId[] = [
  'rightHand',
  'rightFoot',
  'leftFoot',
  'leftHand',
] as const;

export const BASE_ACTIONS: readonly ActionId[] = ['red', 'blue', 'yellow', 'green'] as const;

export const AUTO_INTERVALS = [5, 8, 12, 15] as const;
export type AutoIntervalSeconds = (typeof AUTO_INTERVALS)[number];

export const ACTION_VISUALS: Record<
  ActionId,
  {
    fill: string;
    ring: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    dotBg: string;
    isLight: boolean;
  }
> = {
  red: {
    fill: '#EF4444',
    ring: '#DC2626',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-800',
    badgeBorder: 'border-red-300',
    dotBg: 'bg-red-500',
    isLight: false,
  },
  blue: {
    fill: '#3B82F6',
    ring: '#2563EB',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    badgeBorder: 'border-blue-300',
    dotBg: 'bg-blue-500',
    isLight: false,
  },
  yellow: {
    fill: '#FACC15',
    ring: '#CA8A04',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    badgeBorder: 'border-amber-300',
    dotBg: 'bg-yellow-400',
    isLight: true,
  },
  green: {
    fill: '#22C55E',
    ring: '#16A34A',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    badgeBorder: 'border-emerald-300',
    dotBg: 'bg-emerald-500',
    isLight: false,
  },
  air: {
    fill: '#0EA5E9',
    ring: '#0284C7',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-900',
    badgeBorder: 'border-sky-300',
    dotBg: 'bg-sky-500',
    isLight: false,
  },
  choice: {
    fill: '#9333EA',
    ring: '#7E22CE',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-900',
    badgeBorder: 'border-purple-300',
    dotBg: 'bg-purple-500',
    isLight: false,
  },
};

export const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  'zh-Hant': 'zh-TW',
  ko: 'ko-KR',
  ja: 'ja-JP',
  pt: 'pt-BR',
  es: 'es-ES',
  de: 'de-DE',
  fr: 'fr-FR',
  vi: 'vi-VN',
  ar: 'ar-SA',
  hu: 'hu-HU',
  nl: 'nl-NL',
  pl: 'pl-PL',
  it: 'it-IT',
  sv: 'sv-SE',
  th: 'th-TH',
};

/** 按当前变体开关生成 16 / 20 / 24 格均匀分布的盘面扇区 */
export function buildSpinnerSlots(includeAir: boolean, includeChoice: boolean): SpinnerSlot[] {
  const actions: ActionId[] = [...BASE_ACTIONS];
  if (includeAir) actions.push('air');
  if (includeChoice) actions.push('choice');

  const totalSlots = LIMB_ORDER.length * actions.length;
  const step = 360 / totalSlots;
  const slots: SpinnerSlot[] = [];

  let index = 0;
  for (const limb of LIMB_ORDER) {
    for (const action of actions) {
      const startAngle = index * step;
      const endAngle = (index + 1) * step;
      slots.push({
        id: `${limb}-${action}`,
        index,
        limb,
        action,
        startAngle,
        endAngle,
        centerAngle: startAngle + step / 2,
      });
      index += 1;
    }
  }

  return slots;
}

/** 使用 Web Crypto 拒绝采样等概率抽取一格 */
export function pickRandomSlot(slots: readonly SpinnerSlot[]): SpinnerSlot {
  const idx = randomInt(slots.length);
  return slots[idx];
}

/** 计算下一次旋转的累计顺时针角度，保证至少旋转 4–6 圈并精准停在目标扇区中心 */
export function computeNextPointerAngle(currentAngle: number, targetCenterAngle: number): number {
  const extraTurns = (4 + randomInt(3)) * 360;
  const normalizedCurrent = ((currentAngle % 360) + 360) % 360;
  let delta = targetCenterAngle - normalizedCurrent;
  if (delta <= 0) delta += 360;
  return currentAngle + extraTurns + delta;
}

/** 将顺时针时钟角度（0° = 12 点）转换为 SVG 笛卡尔坐标 */
export function polarToCartesian(cx: number, cy: number, radius: number, clockAngleDeg: number) {
  const rad = ((clockAngleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/** 生成环形扇区 SVG path */
export function describeAnnularSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startDeg);
  const outerEnd = polarToCartesian(cx, cy, outerR, endDeg);
  const innerEnd = polarToCartesian(cx, cy, innerR, endDeg);
  const innerStart = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/** 格式化单格理论概率百分比 */
export function formatSlotProbability(slotCount: number): string {
  if (slotCount <= 0) return '0.00%';
  return `${(100 / slotCount).toFixed(2)}%`;
}
