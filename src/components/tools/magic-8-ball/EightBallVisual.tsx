'use client';

import type { CSSProperties } from 'react';
import type { AnswerTone } from './magic8BallData';

interface EightBallVisualProps {
  /** 当前展示的答复文本；为 null 时显示经典的白色「8」字球面 */
  answerText: string | null;
  /** 答复倾向，用于微调窗口光晕氛围 */
  tone: AnswerTone | null;
  /** 是否正在摇晃动画中 */
  isShaking: boolean;
  /** 每次新结果递增，触发淡入浮现动画 */
  revealKey: number;
  /** 点击球体回调 */
  onShake: () => void;
  /** 无障碍标签 */
  ariaLabel: string;
  /** 是否处于全屏模式 */
  isFullscreen: boolean;
}

/** 根据答复文本长度选择三角形内的字号，兼容多语言长短句 */
function triangleTextSize(text: string, isFullscreen: boolean): string {
  const len = text.length;
  if (isFullscreen) {
    if (len <= 10) return 'text-sm sm:text-base';
    if (len <= 20) return 'text-xs sm:text-sm';
    return 'text-[11px] sm:text-xs';
  }
  if (len <= 10) return 'text-xs';
  if (len <= 20) return 'text-[11px]';
  return 'text-[10px]';
}

/** 根据倾向给蓝窗边缘增加细微光晕，保留经典深蓝主色调 */
function windowRingClass(tone: AnswerTone | null): string {
  if (tone === 'positive') return 'ring-emerald-400/40';
  if (tone === 'neutral') return 'ring-amber-300/40';
  if (tone === 'negative') return 'ring-rose-400/40';
  return 'ring-blue-400/30';
}

/**
 * 经典神奇 8 号球立体视觉组件：
 * - 初始状态展示经典白底黑字「8」号球面
 * - 摇晃时播放晃动动画（尊重 prefers-reduced-motion）
 * - 出结果时浮现深蓝液体窗口与倒置蓝色三角答复牌
 */
export function EightBallVisual({
  answerText,
  tone,
  isShaking,
  revealKey,
  onShake,
  ariaLabel,
  isFullscreen,
}: EightBallVisualProps) {
  const sizeStyle: CSSProperties | undefined = isFullscreen
    ? { width: 'min(66vw, 46vh)', height: 'min(66vw, 46vh)' }
    : undefined;

  const showWindow = isShaking || answerText !== null;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* 仅作用于本组件的摇晃与浮现关键帧，遵循 prefers-reduced-motion */}
      <style>{`
        @keyframes magic8Shake {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          15% { transform: translate3d(-10px, -6px, 0) rotate(-6deg); }
          30% { transform: translate3d(10px, 5px, 0) rotate(6deg); }
          45% { transform: translate3d(-9px, 4px, 0) rotate(-5deg); }
          60% { transform: translate3d(8px, -5px, 0) rotate(4deg); }
          75% { transform: translate3d(-5px, 2px, 0) rotate(-2deg); }
        }
        @keyframes magic8Reveal {
          0% { opacity: 0; transform: scale(0.84) translateY(6px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .magic8-shaking {
          animation: magic8Shake 0.62s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }
        .magic8-reveal {
          animation: magic8Reveal 0.42s ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .magic8-shaking,
          .magic8-reveal {
            animation: none !important;
          }
        }
      `}</style>

      <button
        type="button"
        onClick={onShake}
        disabled={isShaking}
        aria-label={ariaLabel}
        style={sizeStyle}
        className={`group relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-500 focus-visible:ring-offset-4 transition-transform active:scale-[0.98] disabled:cursor-wait ${
          isFullscreen ? '' : 'h-56 w-56 sm:h-64 sm:w-64'
        } ${isShaking ? 'magic8-shaking' : 'hover:scale-[1.02]'}`}
      >
        {/* 黑八球主体：径向高光与立体深邃阴影 */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full shadow-[0_20px_38px_-12px_rgba(15,23,42,0.58),inset_-14px_-18px_28px_rgba(0,0,0,0.75),inset_12px_14px_24px_rgba(255,255,255,0.18)]"
          style={{
            background:
              'radial-gradient(circle at 32% 26%, #4b5563 0%, #1f2937 26%, #0b0f19 62%, #020617 100%)',
          }}
        />

        {/* 左上角漆面反光高光 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[16%] top-[11%] h-[22%] w-[34%] -rotate-[28deg] rounded-full bg-gradient-to-b from-white/30 to-transparent blur-[2px]"
        />

        {showWindow ? (
          /* 摇晃中 / 出结果后的深海蓝液窗 */
          <span
            className={`relative z-10 flex h-[54%] w-[54%] items-center justify-center overflow-hidden rounded-full border-[5px] border-neutral-800 ring-2 ${windowRingClass(
              isShaking ? null : tone
            )} shadow-[inset_0_8px_18px_rgba(0,0,0,0.85)]`}
            style={{
              background:
                'radial-gradient(circle at 50% 42%, #1e3a8a 0%, #0f172a 72%, #020617 100%)',
            }}
          >
            {isShaking ? (
              /* 摇晃中的微光液面波纹 */
              <span
                aria-hidden="true"
                className="h-10 w-10 rounded-full bg-blue-500/30 blur-md motion-safe:animate-pulse"
              />
            ) : (
              /* 浮现的经典蓝色倒置三角窗口 */
              <span
                key={revealKey}
                className="magic8-reveal relative flex h-[86%] w-[86%] items-center justify-center"
              >
                <svg
                  viewBox="0 0 120 110"
                  aria-hidden="true"
                  className="h-full w-full drop-shadow-[0_4px_10px_rgba(37,99,235,0.5)]"
                >
                  <defs>
                    <linearGradient id="magic8TriGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="55%" stopColor="#1d4ed8" />
                      <stop offset="100%" stopColor="#1e3a8a" />
                    </linearGradient>
                  </defs>
                  <polygon
                    points="60,102 8,14 112,14"
                    fill="url(#magic8TriGrad)"
                    stroke="#93c5fd"
                    strokeOpacity="0.65"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  dir="auto"
                  className={`pointer-events-none absolute inset-x-[17%] top-[20%] bottom-[30%] flex items-center justify-center text-center font-bold uppercase leading-tight tracking-tight text-blue-50 line-clamp-3 break-words ${triangleTextSize(
                    answerText ?? '',
                    isFullscreen
                  )}`}
                >
                  {answerText}
                </span>
              </span>
            )}
          </span>
        ) : (
          /* 初始静置状态：经典白色圆形 + 黑色数字 8 */
          <span className="relative z-10 flex h-[48%] w-[48%] items-center justify-center rounded-full bg-gradient-to-br from-white via-neutral-50 to-neutral-200 shadow-[inset_0_-4px_10px_rgba(0,0,0,0.18),0_4px_12px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-105">
            <span
              aria-hidden="true"
              className={`font-black leading-none text-neutral-950 ${
                isFullscreen ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'
              }`}
            >
              8
            </span>
          </span>
        )}
      </button>

      {/* 球底投影 */}
      <div
        aria-hidden="true"
        className="mt-3 h-3 w-36 rounded-full bg-neutral-900/15 blur-sm sm:w-44"
      />
    </div>
  );
}
