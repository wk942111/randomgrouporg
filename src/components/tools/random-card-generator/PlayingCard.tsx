'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { Card, Rank, Suit } from './deckUtils';

const RED = '#DC2626';
const BLACK = '#111827';
// 不用 Georgia：它的数字是高低不齐的旧式数字
const SERIF = "'Times New Roman', Times, serif";

/** 花色图形，以 (0, 0) 为中心，约 20×22；不用 ♥ 等字符，避免手机上显示成表情符号 */
const SUIT_PATHS: Record<Suit, string> = {
  spades:
    'M0-11C2-7 10-2.5 10 3.2 10 6.6 7.6 8.4 5.2 8.4 3.3 8.4 1.8 7.5 1 6.2 1.1 8.4 2 10 3.6 11H-3.6C-2 10-1.1 8.4-1 6.2-1.8 7.5-3.3 8.4-5.2 8.4-7.6 8.4-10 6.6-10 3.2-10-2.5-2-7 0-11Z',
  hearts:
    'M0 10.5C-2 6.5-10 2-10-4-10-7.6-7.5-9.8-4.8-9.8-2.6-9.8-.8-8.5 0-6.4 .8-8.5 2.6-9.8 4.8-9.8 7.5-9.8 10-7.6 10-4 10 2 2 6.5 0 10.5Z',
  diamonds: 'M0-11.5C2-7.5 5-3.5 8.5 0 5 3.5 2 7.5 0 11.5-2 7.5-5 3.5-8.5 0-5-3.5-2-7.5 0-11.5Z',
  clubs:
    'M0-10.5A4.7 4.7 0 0 1 3.4-2.6 4.7 4.7 0 1 1 1 5.6C1.1 8 2 10 3.6 11H-3.6C-2 10-1.1 8-1 5.6A4.7 4.7 0 1 1-3.4-2.6 4.7 4.7 0 0 1 0-10.5Z',
};

const STAR_PATH = 'M0-10L2.9-3.4 10-2.8 4.7 1.9 6.3 9 0 5.2-6.3 9-4.7 1.9-10-2.8-2.9-3.4Z';

export const suitColor = (suit: Suit) => (suit === 'hearts' || suit === 'diamonds' ? RED : BLACK);

const cardColor = (card: Card) =>
  card.kind === 'joker' ? (card.color === 'red' ? RED : BLACK) : suitColor(card.suit);

/** 行内小图标：花色或大小王的星形 */
export function SuitIcon({ suit, className = 'w-4 h-4' }: { suit: Suit | 'joker'; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={suit === 'joker' ? STAR_PATH : SUIT_PATHS[suit]} />
    </svg>
  );
}

/** 2–10 的花色点位置 [x, y]，牌面坐标系为 100×140 */
const [LEFT, MIDDLE, RIGHT] = [34, 50, 66];
const sides = (...rows: number[]) => rows.flatMap((y) => [[LEFT, y], [RIGHT, y]]);
const center = (...rows: number[]) => rows.map((y) => [MIDDLE, y]);
const THREE_ROWS = [25, 70, 115];
const FOUR_ROWS = [25, 55, 85, 115];

const PIPS: Partial<Record<Rank, number[][]>> = {
  '2': center(25, 115),
  '3': center(...THREE_ROWS),
  '4': sides(25, 115),
  '5': [...sides(25, 115), ...center(70)],
  '6': sides(...THREE_ROWS),
  '7': [...sides(...THREE_ROWS), ...center(47.5)],
  '8': [...sides(...THREE_ROWS), ...center(47.5, 92.5)],
  '9': [...sides(...FOUR_ROWS), ...center(70)],
  '10': [...sides(...FOUR_ROWS), ...center(40, 100)],
};

function Corner({ card }: { card: Card }) {
  if (card.kind === 'joker') {
    return (
      <g fontFamily={SERIF} fontWeight="700" fontSize="11" textAnchor="middle">
        {'JOKER'.split('').map((letter, index) => (
          <text key={index} x="12" y={17 + index * 11}>
            {letter}
          </text>
        ))}
      </g>
    );
  }
  return (
    <>
      <text
        x="12.5"
        y="22"
        fontFamily={SERIF}
        fontWeight="700"
        fontSize="24"
        textAnchor="middle"
        // “10” 两位数，压缩宽度以免碰到边框
        {...(card.rank === '10' ? { textLength: 19, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
      >
        {card.rank}
      </text>
      <path d={SUIT_PATHS[card.suit]} transform="translate(12.5 33.5) scale(.66)" />
    </>
  );
}

function CardCenter({ card }: { card: Card }) {
  if (card.kind === 'joker') {
    // 小丑帽：三个尖角加铃铛
    return (
      <g strokeLinejoin="round">
        <path
          d="M32 84C33 68 30 58 22 54 34 46 42 52 44 60 44 48 46 40 50 32 54 40 56 48 56 60 58 52 66 46 78 54 70 58 67 68 68 84Z"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path d="M44 60C44 68 42 76 40 84M56 60C56 68 58 76 60 84" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="29" y="84" width="42" height="9" rx="3" />
        <circle cx="22" cy="56" r="4.5" />
        <circle cx="50" cy="30" r="4.5" />
        <circle cx="78" cy="56" r="4.5" />
        <path d={STAR_PATH} transform="translate(50 108) scale(.85)" />
      </g>
    );
  }

  const suitPath = SUIT_PATHS[card.suit];
  if (card.rank === 'A') return <path d={suitPath} transform="translate(50 70) scale(2.5)" />;

  const pips = PIPS[card.rank];
  if (pips) {
    return (
      <>
        {pips.map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            d={suitPath}
            transform={`translate(${x} ${y}) scale(.76)${y > 70 ? ' rotate(180)' : ''}`}
          />
        ))}
      </>
    );
  }

  // J / Q / K：边框内大字母加大花色
  return (
    <>
      <rect x="25" y="18" width="50" height="104" rx="5" fillOpacity="0.06" stroke="currentColor" strokeWidth="1.5" />
      <text x="50" y="67" fontFamily={SERIF} fontWeight="700" fontSize="46" textAnchor="middle">
        {card.rank}
      </text>
      <path d={suitPath} transform="translate(50 96) scale(1.6)" />
    </>
  );
}

const SVG_CLASS = 'block w-full h-full';

function CardFront({ card }: { card: Card }) {
  const color = cardColor(card);
  return (
    <svg viewBox="0 0 100 140" className={SVG_CLASS} fill={color} color={color} direction="ltr" aria-hidden="true">
      <rect x="1" y="1" width="98" height="138" rx="8" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth="1.5" />
      <Corner card={card} />
      <g transform="rotate(180 50 70)">
        <Corner card={card} />
      </g>
      <CardCenter card={card} />
    </svg>
  );
}

/** 牌背的菱形格图案，合并成一条路径 */
const BACK_PATTERN = Array.from({ length: 10 }, (_, row) =>
  Array.from({ length: row % 2 ? 6 : 7 }, (_, column) => {
    const x = 17 + column * 11 + (row % 2 ? 5.5 : 0);
    return `M${x} ${15.5 + row * 10.9}l4 5.5-4 5.5-4-5.5z`;
  }).join('')
).join('');

export function CardBack() {
  return (
    <svg viewBox="0 0 100 140" className={SVG_CLASS} aria-hidden="true">
      <rect x="1" y="1" width="98" height="138" rx="8" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth="1.5" />
      <rect x="6" y="6" width="88" height="128" rx="5" fill="#1D4ED8" />
      <rect x="9.5" y="9.5" width="81" height="121" rx="3" fill="none" stroke="#BFDBFE" strokeWidth="1" />
      <path d={BACK_PATTERN} fill="#93C5FD" fillOpacity="0.75" />
      <circle cx="50" cy="70" r="15" fill="#1D4ED8" stroke="#BFDBFE" strokeWidth="1.5" />
      <path d={STAR_PATH} transform="translate(50 70)" fill="#FFFFFF" />
    </svg>
  );
}

const FACE_STYLE: CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

interface PlayingCardProps {
  card: Card;
  /** 完整的可访问名称，如“黑桃 A” */
  label: string;
  className: string;
  /** 翻牌动画；不传则直接显示牌面 */
  flip?: { delay: number; duration: number };
}

/** 一张牌：默认正面朝上，挂载时可播放从牌背翻到正面的动画 */
export function PlayingCard({ card, label, className, flip }: PlayingCardProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef(flip);

  // 动画只在挂载时播放一次（父组件用 key 保证每次抽牌重新挂载）
  useLayoutEffect(() => {
    const options = flipRef.current;
    if (!options || !innerRef.current?.animate) return;
    const animation = innerRef.current.animate(
      [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }],
      { ...options, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'backwards' }
    );
    return () => animation.cancel();
  }, []);

  return (
    <div role="img" aria-label={label} title={label} className={className} style={{ perspective: '700px' }}>
      <div ref={innerRef} className="relative aspect-[5/7] w-full" style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0" style={FACE_STYLE}>
          <CardFront card={card} />
        </div>
        {flipRef.current && (
          <div className="absolute inset-0" style={{ ...FACE_STYLE, transform: 'rotateY(180deg)' }}>
            <CardBack />
          </div>
        )}
      </div>
    </div>
  );
}

/** 已抽记录中的小标签，如 A♠ */
export function CardChip({ card, label }: { card: Card; label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      dir="ltr"
      className="inline-flex items-center gap-0.5 rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-sm font-semibold tabular-nums"
      style={{ color: cardColor(card) }}
    >
      {card.kind === 'suit' ? card.rank : 'Joker'}
      <SuitIcon suit={card.kind === 'suit' ? card.suit : 'joker'} className="w-3.5 h-3.5" />
    </span>
  );
}
