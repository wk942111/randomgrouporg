import type { ReactNode } from 'react';
import type { Group, Suit, TarotCard } from './deck';

/**
 * 塔罗牌面：全部用 SVG 图形自行绘制，不含任何文字（编号用罗马数字），各语言通用。
 * 牌面坐标系为 100×160。
 */

const GROUP_COLORS: Record<Group, { ink: string; tint: string }> = {
  major: { ink: '#5B21B6', tint: '#F5F3FF' },
  wands: { ink: '#B45309', tint: '#FFFBEB' },
  cups: { ink: '#0369A1', tint: '#F0F9FF' },
  swords: { ink: '#475569', tint: '#F8FAFC' },
  pentacles: { ink: '#15803D', tint: '#F0FDF4' },
};
const GOLD = '#FCD34D';

/** 五角星，外接圆半径 1 */
const STAR_POINTS = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 ? 0.42 : 1;
  const angle = (Math.PI / 5) * i;
  return `${(radius * Math.sin(angle)).toFixed(3)} ${(-radius * Math.cos(angle)).toFixed(3)}`;
});
const starPath = (size: number) =>
  `M${STAR_POINTS.map((point) => point.split(' ').map((n) => (Number(n) * size).toFixed(2)).join(' ')).join('L')}Z`;

/** 花色图形，以 (0, 0) 为中心，约 20×24 */
const SUIT_PATHS: Record<Suit, string> = {
  wands:
    'M-1.8-11H1.8V11H-1.8ZM1.8-4C3-9 7-10 10-9 9-5 6-3 1.8-3ZM-1.8 2.500C-3-2.5-7-3.5-10-2.5-9 1.5-6 3.5-1.8 3.500Z',
  cups: 'M-8.5-10H8.500C8.5-2 5.5 2 1.5 3V7.500L6 10.500H-6L-1.5 7.500V3C-5.5 2-8.5-2-8.5-10Z',
  swords: 'M0-12L2.3-8V4H-2.300V-8ZM-6.5 4H6.500V6.500H-6.500ZM-1.3 6.500H1.300V9.500H-1.300ZM-2.5 9.500H2.500V12H-2.500Z',
  pentacles: `M0-10.500A10.5 10.5 0 1 1 0 10.5 10.5 10.5 0 1 1 0-10.500ZM0-8.500A8.5 8.5 0 1 0 0 8.5 8.5 8.5 0 1 0 0-8.500Z${starPath(7)}`,
};

/** 行内小图标：花色，或代表大阿卡纳的星形 */
export function GroupIcon({ group, className = 'w-5 h-5' }: { group: Group; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} fill={GROUP_COLORS[group].ink} aria-hidden="true">
      <path d={group === 'major' ? starPath(11) : SUIT_PATHS[group]} fillRule="evenodd" />
    </svg>
  );
}

const ROMAN = [
  '0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI',
  'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI',
];

/** 侍从（信件，传递消息的人）、骑士（盾牌）、王后（圆冠）、国王（尖冠） */
const COURT_PATHS = [
  'M-15-6L0 5 15-6V11H-15ZM-13-11H13L0-1Z',
  'M-12-12H12V0C12 7 6 12 0 15-6 12-12 7-12 0Z',
  'M-13 10C-17 2-17-4-13-8-10-4-7-2-5-2-5-7-3-10 0-12 3-10 5-7 5-2 7-2 10-4 13-8 17-4 17 2 13 10Z',
  'M-14 10V-8L-7 0 0-13 7 0 14-8V10Z',
];

/** 把同一图形绕中心转一圈 */
function Radial({ count, children }: { count: number; children: ReactNode }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`rotate(${(360 / count) * i})`}>
          {children}
        </g>
      ))}
    </>
  );
}

const INFINITY = 'M0 0C-4-6-14-6-14 0S-4 6 0 0 14-6 14 0 4 6 0 0Z';
const HEART = 'M0 11C-3 6-13 1-13-6-13-11-9-13-6-13-3-13-1-11 0-8 1-11 3-13 6-13 9-13 13-11 13-6 13 1 3 6 0 11Z';

/** 22 张大阿卡纳的中心图形，以 (0, 0) 为中心，约 60×76；gold 为金色填充 */
const gold = { fill: GOLD };
const solid = { fill: 'currentColor' };
const MAJOR_ART: ReactNode[] = [
  // 愚者：旅人的行囊与太阳
  <>
    <circle cx="-15" cy="-20" r="9" {...gold} />
    <path d="M-22 30L16-13M-30 32H30" />
    <path d="M16-13C7-7 3 3 9 11 13 15 23 15 27 10 31 2 26-7 16-13ZM16-13L11-20M16-13L23-18" fill="#FFFFFF" />
  </>,
  // 魔术师：无限符号与魔杖
  <>
    <path d={INFINITY} transform="translate(0 -26) scale(1.3)" />
    <path d="M0-12V32" strokeWidth="5" />
    <path d={starPath(5)} transform="translate(-18 6)" {...gold} />
    <path d={starPath(5)} transform="translate(18 6)" {...gold} />
    <path d="M-16 32H16" />
  </>,
  // 女祭司：双柱之间的弯月
  <>
    <path d="M-28-28H-18V32H-28Z" {...solid} />
    <path d="M18-28H28V32H18Z" />
    <path d="M6-15A13 13 0 0 0 14 8 16 16 0 1 1 6-15Z" transform="translate(-1 2) scale(.85)" {...gold} />
  </>,
  // 皇后：麦穗
  <>
    <path d="M0-20V34M0 34C-10 30-16 24-18 16M0 34C10 30 16 24 18 16" />
    {[-18, -7, 4, 15].map((y) => (
      <path key={y} d={`M0 ${y + 8}C-12 ${y + 6}-13 ${y - 2}-11 ${y - 6}-4 ${y - 4} 0 ${y} 0 ${y + 8}ZM0 ${y + 8}C12 ${y + 6} 13 ${y - 2} 11 ${y - 6} 4 ${y - 4} 0 ${y} 0 ${y + 8}Z`} {...gold} />
    ))}
    <path d="M0-18C-6-24-5-30 0-34 5-30 6-24 0-18Z" {...gold} />
  </>,
  // 皇帝：山前的王冠
  <>
    <path d="M-30 32L-12 6-2 18 10 0 30 32Z" />
    <path d="M-18-4V-28L-9-18 0-32 9-18 18-28V-4Z" {...gold} />
  </>,
  // 教皇：交叉的两把钥匙
  <>
    {[-35, 35].map((angle) => (
      <g key={angle} transform={`rotate(${angle})`}>
        <path d="M0-14V32M0 32H8M0 23H6" strokeWidth="3.5" />
        <circle cy="-22" r="8" {...gold} />
      </g>
    ))}
  </>,
  // 恋人：相扣的双心
  <>
    <path d={HEART} transform="translate(-9 -6) scale(1.35)" {...gold} />
    <path d={HEART} transform="translate(10 12) scale(1.35)" fill="#FFFFFF" fillOpacity="0.75" />
  </>,
  // 战车：华盖与车轮
  <>
    <path d="M-24-18C-16-32 16-32 24-18Z" {...gold} />
    <path d="M-20-18V4M20-18V4M-26 4H26V14H-26Z" />
    {[-16, 16].map((x) => (
      <g key={x} transform={`translate(${x} 23)`}>
        <circle r="9" fill="#FFFFFF" />
        <path d="M-9 0H9M0-9V9" />
      </g>
    ))}
  </>,
  // 力量：无限符号下的暖心
  <>
    <path d={INFINITY} transform="translate(0 -26)" />
    <path d={HEART} transform="translate(0 12) scale(1.8)" {...gold} />
    <path d="M0 24C-8 18-6 10 0 2 6 10 8 18 0 24Z" fill="#FFFFFF" />
  </>,
  // 隐者：提灯
  <>
    <path d="M-7-22A7 7 0 0 1 7-22M-14-12L0-22 14-12ZM-14 24H14L18 32H-18Z" />
    <path d="M-12-12H12V24H-12Z" fill="#FFFFFF" />
    <path d={starPath(10)} transform="translate(0 7)" {...gold} />
  </>,
  // 命运之轮：八辐轮
  <>
    <circle r="29" {...gold} />
    <circle r="21" fill="#FFFFFF" />
    <Radial count={8}>
      <path d="M0-6V-29" />
    </Radial>
    <circle r="6" {...solid} />
  </>,
  // 正义：天平
  <>
    <path d="M0-30V30M-14 32H14M-24-18H24M-24-18L-32 4H-16ZM24-18L16 4H32Z" />
    <path d="M-33 4H-15A9 9 0 0 1-33 4ZM15 4H33A9 9 0 0 1 15 4Z" {...gold} />
    <circle cy="-30" r="4" {...solid} />
  </>,
  // 倒吊人：枝条上倒悬的三角与光环
  <>
    <path d="M-28-30H28M0-30V-16M-18-30C-18-24-24-22-26-20M18-30C18-24 24-22 26-20" />
    <path d="M-16-16H16L0 12Z" />
    <circle cy="20" r="13" {...gold} />
    <circle cy="20" r="7" fill="#FFFFFF" />
  </>,
  // 死神：破茧的蝴蝶，表示结束与蜕变
  <>
    <path d="M0-4C-8-26-30-28-30-12-30 0-14 4 0 4ZM0-4C8-26 30-28 30-12 30 0 14 4 0 4Z" {...gold} />
    <path d="M0 4C-14 6-24 12-20 22-16 30-4 24 0 10ZM0 4C14 6 24 12 20 22 16 30 4 24 0 10Z" fill="#FFFFFF" />
    <path d="M0-10V22" strokeWidth="4" />
    <path d="M0-10C-2-18-6-22-10-24M0-10C2-18 6-22 10-24" />
  </>,
  // 节制：两只杯子之间的水流
  <>
    <path d="M-28-28H-8C-8-18-12-14-18-14S-28-18-28-28ZM-18-14V-6M-24-6H-12" {...gold} />
    <path d="M8 8H28C28 18 24 22 18 22S8 18 8 8ZM18 22V30M12 30H24" {...gold} />
    <path d="M-7-24C8-22 16-12 17 6M-8-18C4-16 10-8 12 6" />
  </>,
  // 恶魔：已经松开的锁链
  <>
    {[[-14, -22, 35], [-3, -7, 35], [14, 20, 35]].map(([x, y, angle]) => (
      <rect key={y} x="-7" y="-12" width="14" height="24" rx="7" strokeWidth="4" transform={`translate(${x} ${y}) rotate(${-angle})`} />
    ))}
    <path d="M10-2L16-8M0 12L-7 17M14 3L23 2" stroke={GOLD} strokeWidth="3" />
  </>,
  // 高塔：塔与闪电
  <>
    <path d="M-16 32L-12-10H12L16 32ZM-15-10V-20H-8V-15H-3V-20H3V-15H8V-20H15V-10Z" fill="#FFFFFF" />
    <path d="M-4 32V20A4 4 0 0 1 4 20V32M0-2V6" />
    <path d="M28-34L14-14H22L12 4 32-18H24L32-34Z" {...gold} />
  </>,
  // 星星：大星与水面
  <>
    <path d="M0-32L5-13 22-18 13-3 28 4 9 7 8 22 0 10-8 22-9 7-28 4-13-3-22-18-5-13Z" {...gold} />
    <path d="M-28 30C-22 26-18 26-14 30S-4 34 0 30 10 26 14 30 24 34 28 30" />
  </>,
  // 月亮：弯月与山丘
  <>
    <path d="M6-15A13 13 0 0 0 14 8 16 16 0 1 1 6-15Z" transform="translate(-4 -14) scale(1.2)" {...gold} />
    <path d="M-30 32C-22 16-12 16-4 26 4 12 20 12 30 32Z" />
    <path d={starPath(4)} transform="translate(20 -16)" {...solid} />
  </>,
  // 太阳
  <>
    <Radial count={12}>
      <path d="M0-21V-31" strokeWidth="3.5" />
    </Radial>
    <circle r="16" {...gold} />
  </>,
  // 审判：号角与光
  <>
    <path d="M-28 20L8-8 20 8-22 26Z" {...gold} />
    <path d="M4-12C10-18 14-18 20-20 26-8 26 4 22 14 18 10 14 10 8 8" fill="#FFFFFF" />
    <path d="M-14-14V-24M-22-8L-30-14M-6-18L-2-28" />
  </>,
  // 世界：花环与地球
  <>
    <ellipse rx="27" ry="33" strokeWidth="6" />
    <circle r="15" {...gold} />
    <path d="M-15 0H15M0-15C-9-6-9 6 0 15M0-15C9-6 9 6 0 15" />
    <path d="M-6-35L0-31 6-35M-6 35L0 31 6 35" stroke={GOLD} strokeWidth="3.5" />
  </>,
];

/** 二到十的花色点位置 [x, y] */
const sides = (...rows: number[]) => rows.flatMap((y) => [[32, y], [68, y]]);
const center = (...rows: number[]) => rows.map((y) => [50, y]);
const PIPS: number[][][] = [
  center(56, 112),
  center(48, 84, 120),
  sides(56, 112),
  [...sides(52, 116), ...center(84)],
  sides(48, 84, 120),
  [...sides(48, 84, 120), ...center(66)],
  [...sides(48, 84, 120), ...center(66, 102)],
  [...sides(44, 71, 98, 125), ...center(84.5)],
  [...sides(44, 71, 98, 125), ...center(57.5, 111.5)],
];

function MinorArt({ suit, index }: { suit: Suit; index: number }) {
  const path = SUIT_PATHS[suit];
  if (index === 0) {
    return (
      <g transform="translate(50 84)">
        <circle r="31" fill={GOLD} fillOpacity="0.45" />
        <Radial count={12}>
          <path d="M0-34V-39" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </Radial>
        <path d={path} fillRule="evenodd" transform="scale(2)" />
      </g>
    );
  }
  if (index <= 9) {
    return (
      <>
        {PIPS[index - 1].map(([x, y]) => (
          <path key={`${x}-${y}`} d={path} fillRule="evenodd" transform={`translate(${x} ${y}) scale(${index <= 5 ? 1.15 : 0.95})`} />
        ))}
      </>
    );
  }
  return (
    <>
      <path
        d={COURT_PATHS[index - 10]}
        transform="translate(50 60) scale(1.5)"
        fill={GOLD}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d={path} fillRule="evenodd" transform="translate(50 112) scale(1.7)" />
    </>
  );
}

const SVG_CLASS = 'block w-full h-full';

/** 牌的正面；逆位时整张牌旋转 180 度 */
export function TarotFace({ card, reversed = false }: { card: TarotCard; reversed?: boolean }) {
  const { group, index } = card;
  const { ink, tint } = GROUP_COLORS[group];
  const isCourt = group !== 'major' && index > 9;
  return (
    <svg viewBox="0 0 100 160" className={SVG_CLASS} fill={ink} color={ink} direction="ltr" aria-hidden="true">
      <g transform={reversed ? 'rotate(180 50 80)' : undefined}>
        <rect x="1" y="1" width="98" height="158" rx="8" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth="1.5" />
        <rect x="7" y="7" width="86" height="146" rx="5" fill={tint} stroke={ink} strokeWidth="1.5" />
        <path d="M7 29H93" stroke={ink} strokeWidth="1" />
        {isCourt ? (
          <path d={COURT_PATHS[index - 10]} transform="translate(50 18.5) scale(.5)" />
        ) : (
          <text
            x="50"
            y="23.5"
            fontFamily="'Times New Roman', Times, serif"
            fontWeight="700"
            fontSize="16"
            textAnchor="middle"
          >
            {ROMAN[group === 'major' ? index : index + 1]}
          </text>
        )}
        {group === 'major' ? (
          <g
            transform="translate(50 86) scale(1.12)"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {MAJOR_ART[index]}
          </g>
        ) : (
          <MinorArt suit={group} index={index} />
        )}
        <path d="M50 141.500L53 145 50 148.5 47 145ZM40 143.800L41.2 145 40 146.2 38.8 145ZM60 143.800L61.2 145 60 146.2 58.8 145Z" />
      </g>
    </svg>
  );
}

/** 牌背：上下对称，看不出正逆位 */
export function TarotBack() {
  return (
    <svg viewBox="0 0 100 160" className={SVG_CLASS} aria-hidden="true">
      <rect x="1" y="1" width="98" height="158" rx="8" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth="1.5" />
      <rect x="6" y="6" width="88" height="148" rx="5" fill="#312E81" />
      <rect x="10" y="10" width="80" height="140" rx="3" fill="none" stroke={GOLD} strokeOpacity="0.7" />
      <g transform="translate(50 80)" fill="none" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round">
        <circle r="25" />
        <Radial count={12}>
          <path d="M0-29V-34" />
        </Radial>
        <path d="M0-17L4-4 17 0 4 4 0 17-4 4-17 0-4-4Z" fill={GOLD} stroke="none" />
      </g>
      <g fill={GOLD} fillOpacity="0.8">
        {[[24, 26], [76, 26], [50, 28], [24, 134], [76, 134], [50, 132]].map(([x, y]) => (
          <path key={`${x}-${y}`} d="M0-4.500L1.2-1.2 4.5 0 1.2 1.2 0 4.5-1.2 1.2-4.5 0-1.2-1.200Z" transform={`translate(${x} ${y})`} />
        ))}
      </g>
    </svg>
  );
}
