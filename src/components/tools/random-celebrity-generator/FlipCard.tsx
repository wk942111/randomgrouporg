'use client';

import type { CSSProperties, ReactNode } from 'react';
import { ToolIcon } from '../ToolIcon';

interface FlipCardProps {
  isFaceDown: boolean;
  /** 同时翻多张时依次延迟 */
  delayMs?: number;
  children: ReactNode;
}

const HIDDEN_BACK: CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

/** 翻牌：正面是人物信息，背面是星星图案（不使用照片） */
export function FlipCard({ isFaceDown, delayMs = 0, children }: FlipCardProps) {
  return (
    <div className="h-full w-full min-w-0" style={{ perspective: '1000px' }}>
      <div
        className="relative h-full w-full transition-transform duration-500 motion-reduce:transition-none"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFaceDown ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transitionDelay: isFaceDown ? '0ms' : `${delayMs}ms`,
        }}
      >
        <div
          aria-hidden={isFaceDown}
          className="h-full w-full rounded-xl border border-neutral-100 bg-white shadow-sm"
          style={HIDDEN_BACK}
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white/80"
          style={{ ...HIDDEN_BACK, transform: 'rotateY(180deg)' }}
        >
          <ToolIcon name="star" className="h-12 w-12" />
        </div>
      </div>
    </div>
  );
}
