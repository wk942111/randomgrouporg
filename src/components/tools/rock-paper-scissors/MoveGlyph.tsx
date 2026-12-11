import type { MoveId } from './rpsLogic';

export const MOVE_ACCENT: Record<
  MoveId,
  { badge: string; ring: string; surface: string; icon: string }
> = {
  rock: {
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    ring: 'hover:border-amber-400 focus-visible:ring-amber-300',
    surface: 'bg-amber-50/70 border-amber-200 text-amber-900',
    icon: 'text-amber-700',
  },
  paper: {
    badge: 'bg-sky-50 text-sky-900 border-sky-200',
    ring: 'hover:border-sky-400 focus-visible:ring-sky-300',
    surface: 'bg-sky-50/70 border-sky-200 text-sky-900',
    icon: 'text-sky-700',
  },
  scissors: {
    badge: 'bg-rose-50 text-rose-900 border-rose-200',
    ring: 'hover:border-rose-400 focus-visible:ring-rose-300',
    surface: 'bg-rose-50/70 border-rose-200 text-rose-900',
    icon: 'text-rose-700',
  },
  lizard: {
    badge: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    ring: 'hover:border-emerald-400 focus-visible:ring-emerald-300',
    surface: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
    icon: 'text-emerald-700',
  },
  spock: {
    badge: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    ring: 'hover:border-indigo-400 focus-visible:ring-indigo-300',
    surface: 'bg-indigo-50/70 border-indigo-200 text-indigo-900',
    icon: 'text-indigo-700',
  },
};

interface MoveGlyphProps {
  move: MoveId;
  className?: string;
}

/** 跨平台一致的清晰矢量手势图标（避免不同系统 emoji 风格与缺字问题） */
export function MoveGlyph({ move, className = 'w-12 h-12' }: MoveGlyphProps) {
  switch (move) {
    case 'rock':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* 握拳（石头） */}
          <rect
            x="14"
            y="24"
            width="36"
            height="28"
            rx="11"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <rect
            x="16"
            y="16"
            width="8.5"
            height="15"
            rx="4.25"
            fill="white"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect
            x="24.5"
            y="14"
            width="8.5"
            height="17"
            rx="4.25"
            fill="white"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect
            x="33"
            y="15"
            width="8.5"
            height="16"
            rx="4.25"
            fill="white"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect
            x="41.5"
            y="18"
            width="8"
            height="13.5"
            rx="4"
            fill="white"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M17 34h16a4.5 4.5 0 0 1 0 9H22"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'paper':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* 张开手掌（布） */}
          <path
            d="M19 36V19a3.5 3.5 0 0 1 7 0v11m0-15a3.5 3.5 0 0 1 7 0v15m0-14a3.5 3.5 0 0 1 7 0v15m0-10a3.5 3.5 0 0 1 7 0v18c0 9.5-6.5 16-16 16h-2c-7.5 0-13.5-5.2-15.4-12.4l-3.1-9.2a3.4 3.4 0 0 1 6.3-2.5L19 36Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'scissors':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* V 字手势（剪刀） */}
          <path
            d="M24 34L17 13a3.6 3.6 0 0 1 6.8-2.3L31 30l7.2-19.3A3.6 3.6 0 0 1 45 13l-7 21"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 35.5a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4V42c0 7.7-6.3 14-14 14h-2c-7.7 0-14-6.3-14-14v-6.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M21 41h14a3.5 3.5 0 0 1 0 7h-8"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'lizard':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* 蜥蜴张口手势（Lizard） */}
          <path
            d="M12 36c0-11 8.5-19 20-19h14a4.5 4.5 0 0 1 0 9H33c-3 0-5 2-5 5v2c0 2.5 2 4.5 4.5 4.5h13a4 4 0 0 1 0 8H28c-9 0-16-4-16-9.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="22.5" r="2.2" fill="currentColor" />
          <path
            d="M46 31.5h7m-3.5-2.5L53 31.5l-3.5 2.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'spock':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* 瓦肯举手礼（Spock：食指中指并拢 + 无名指小指并拢，中间呈 V 分开） */}
          <path
            d="M14 41l-4.2-8.2a3.3 3.3 0 0 1 5.9-3l3.3 6.2V16a3.4 3.4 0 0 1 6.8 0v13.5l.8-15.5a3.4 3.4 0 0 1 6.8.4l-1.1 18.6 6.2-17.2a3.4 3.4 0 0 1 6.4 2.3l-4.8 13.6 5.2-11.2a3.3 3.3 0 0 1 6 2.8L45 43c-2.5 7-8.2 12-16 12h-2c-6.5 0-11-3.5-13-14Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
