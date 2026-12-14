'use client';

import type { PokerCard, PokerSuit } from './pokerEngine';

const RED = '#DC2626';
const BLACK = '#111827';
const CARD_SERIF = "'Times New Roman', Georgia, serif";

/** Vector suit paths centered at (0,0) (~20×22) to prevent mobile OS emoji substitution */
const SUIT_PATHS: Record<PokerSuit, string> = {
  spades:
    'M0-11C2-7 10-2.5 10 3.2 10 6.6 7.6 8.4 5.2 8.4 3.3 8.4 1.8 7.5 1 6.2 1.1 8.4 2 10 3.6 11H-3.6C-2 10-1.1 8.4-1 6.2-1.8 7.5-3.3 8.4-5.2 8.4-7.6 8.4-10 6.6-10 3.2-10-2.5-2-7 0-11Z',
  hearts:
    'M0 10.5C-2 6.5-10 2-10-4-10-7.6-7.5-9.8-4.8-9.8-2.6-9.8-.8-8.5 0-6.4 .8-8.5 2.6-9.8 4.8-9.8 7.5-9.8 10-7.6 10-4 10 2 2 6.5 0 10.5Z',
  diamonds:
    'M0-11.5C2-7.5 5-3.5 8.5 0 5 3.5 2 7.5 0 11.5-2 7.5-5 3.5-8.5 0-5-3.5-2-7.5 0-11.5Z',
  clubs:
    'M0-10.5A4.7 4.7 0 0 1 3.4-2.6 4.7 4.7 0 1 1 1 5.6C1.1 8 2 10 3.6 11H-3.6C-2 10-1.1 8-1 5.6A4.7 4.7 0 1 1-3.4-2.6 4.7 4.7 0 0 1 0-10.5Z',
};

const BACK_DIAMONDS = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: row % 2 ? 5 : 6 }, (_, col) => {
    const x = 18 + col * 12.8 + (row % 2 ? 6.4 : 0);
    return `M${x} ${18 + row * 13.4}l4.2 5.4-4.2 5.4-4.2-5.4z`;
  }).join('')
).join('');

export function pokerSuitColor(suit: PokerSuit): string {
  return suit === 'hearts' || suit === 'diamonds' ? RED : BLACK;
}

export function PokerSuitIcon({
  suit,
  className = 'w-3.5 h-3.5',
}: {
  suit: PokerSuit;
  className?: string;
}) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={SUIT_PATHS[suit]} />
    </svg>
  );
}

interface PokerCardFaceProps {
  card: PokerCard;
  label: string;
  /** Highlight card as part of the best 5-card hand */
  highlighted?: boolean;
  /** Highlight card specifically as part of the winning showdown hand */
  winnerHighlight?: boolean;
  /** Subtle dim for unused hole/board cards once evaluated */
  dimmed?: boolean;
  className?: string;
}

/**
 * High-contrast poker playing card SVG designed to remain crisp from 320px mobile
 * (5-across ~42px) up to desktop (~84px). Always renders rank/suit in LTR.
 */
export function PokerCardFace({
  card,
  label,
  highlighted = false,
  winnerHighlight = false,
  dimmed = false,
  className = '',
}: PokerCardFaceProps) {
  const color = pokerSuitColor(card.suit);
  const strokeColor = winnerHighlight ? '#059669' : highlighted ? '#2563EB' : '#CBD5E1';
  const ringClass = winnerHighlight
    ? 'ring-2 ring-emerald-500 ring-offset-1 shadow-md -translate-y-0.5'
    : highlighted
      ? 'ring-2 ring-primary-500 ring-offset-1 shadow-sm'
      : 'shadow-xs';

  return (
    <div
      role="img"
      aria-label={label}
      title={label}
      dir="ltr"
      className={`relative aspect-[5/7] w-full rounded-lg transition-all duration-150 select-none ${ringClass} ${
        dimmed ? 'opacity-55' : 'opacity-100'
      } ${className}`}
    >
      <svg
        viewBox="0 0 100 140"
        className="block w-full h-full rounded-lg"
        fill={color}
        color={color}
        direction="ltr"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="97"
          height="137"
          rx="9"
          fill={winnerHighlight ? '#F0FDF4' : '#FFFFFF'}
          stroke={strokeColor}
          strokeWidth={winnerHighlight || highlighted ? '2.5' : '1.5'}
        />
        {/* Subtle inner court border for J/Q/K/A */}
        {(card.rank === 'A' || card.rank === 'K' || card.rank === 'Q' || card.rank === 'J') && (
          <rect
            x="9"
            y="9"
            width="82"
            height="122"
            rx="5"
            fill="none"
            stroke={color}
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
        )}
        {/* Top-left jumbo poker index */}
        <text
          x="21"
          y="33"
          fontFamily={CARD_SERIF}
          fontWeight="700"
          fontSize="30"
          textAnchor="middle"
          {...(card.rank === '10'
            ? { textLength: 26, lengthAdjust: 'spacingAndGlyphs' as const }
            : {})}
        >
          {card.rank}
        </text>
        <path d={SUIT_PATHS[card.suit]} transform="translate(21 49) scale(0.76)" />

        {/* Center emblem */}
        <path d={SUIT_PATHS[card.suit]} transform="translate(56 84) scale(2.35)" fillOpacity="0.92" />

        {/* Bottom-right subtle mirrored rank */}
        <g transform="rotate(180 50 70)" opacity="0.72">
          <text
            x="18"
            y="26"
            fontFamily={CARD_SERIF}
            fontWeight="700"
            fontSize="18"
            textAnchor="middle"
            {...(card.rank === '10'
              ? { textLength: 16, lengthAdjust: 'spacingAndGlyphs' as const }
              : {})}
          >
            {card.rank}
          </text>
          <path d={SUIT_PATHS[card.suit]} transform="translate(18 36) scale(0.48)" />
        </g>
      </svg>
    </div>
  );
}

/** Face-down card slot for unrevealed Flop/Turn/River cards */
export function PokerCardBack({
  label,
  className = '',
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      title={label}
      dir="ltr"
      className={`relative aspect-[5/7] w-full rounded-lg select-none opacity-90 ${className}`}
    >
      <svg viewBox="0 0 100 140" className="block w-full h-full rounded-lg" aria-hidden="true">
        <rect x="1.5" y="1.5" width="97" height="137" rx="9" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="7" y="7" width="86" height="126" rx="5.5" fill="#1E3A8A" />
        <rect x="11" y="11" width="78" height="118" rx="3.5" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        <path d={BACK_DIAMONDS} fill="#60A5FA" fillOpacity="0.5" />
        <circle cx="50" cy="70" r="14" fill="#1E3A8A" stroke="#BFDBFE" strokeWidth="1.5" />
        <path d={SUIT_PATHS.spades} transform="translate(50 70) scale(0.75)" fill="#EFF6FF" />
      </svg>
    </div>
  );
}

/** Compact inline shorthand badge (e.g. A♠) with strict LTR rendering */
export function PokerCardChip({
  card,
  label,
  highlighted = false,
}: {
  card: PokerCard;
  label: string;
  highlighted?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      dir="ltr"
      className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-xs sm:text-sm font-semibold tabular-nums leading-none ${
        highlighted
          ? 'border-emerald-300 bg-emerald-50'
          : 'border-neutral-200 bg-white'
      }`}
      style={{ color: pokerSuitColor(card.suit) }}
    >
      <span>{card.rank}</span>
      <PokerSuitIcon suit={card.suit} className="w-3 h-3" />
    </span>
  );
}
