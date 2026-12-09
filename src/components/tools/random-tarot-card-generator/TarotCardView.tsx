'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { DrawnCard } from './deck';
import { TarotBack, TarotFace } from './TarotFace';

const FACE_STYLE: CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

interface TarotCardViewProps {
  drawn: DrawnCard;
  /** 可访问名称，如“愚者（逆位）” */
  label: string;
  className: string;
  /** 翻牌动画；不传则直接显示牌面 */
  flip?: { delay: number; duration: number };
}

/** 一张翻开的塔罗牌：挂载时可播放从牌背翻到正面的动画 */
export function TarotCardView({ drawn, label, className, flip }: TarotCardViewProps) {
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
    <div role="img" aria-label={label} className={className} style={{ perspective: '700px' }}>
      <div ref={innerRef} className="relative aspect-[5/8] w-full" style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0" style={FACE_STYLE}>
          <TarotFace {...drawn} />
        </div>
        {flipRef.current && (
          <div className="absolute inset-0" style={{ ...FACE_STYLE, transform: 'rotateY(180deg)' }}>
            <TarotBack />
          </div>
        )}
      </div>
    </div>
  );
}
