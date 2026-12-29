'use client';

import { useEffect, useRef, useState } from 'react';

interface LazyLoopVideoProps {
  src: string;
  poster: string;
  alt: string;
  className?: string;
}

/**
 * 仅在滚入视口附近时才加载并静音循环播放短视频，首屏 0 视频流量；
 * 若用户开启系统减少动态效果（prefers-reduced-motion），保持静态 WebP 封面。
 */
export function LazyLoopVideo({ src, poster, alt, className = '' }: LazyLoopVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            if (el.readyState >= 2) {
              el.play().catch(() => {});
            }
          } else if (!el.paused) {
            el.pause();
          }
        }
      },
      { rootMargin: '160px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!shouldLoad || !el) return;
    el.play().catch(() => {});
  }, [shouldLoad]);

  return (
    <video
      ref={videoRef}
      src={shouldLoad ? src : undefined}
      poster={poster}
      aria-label={alt}
      muted
      loop
      playsInline
      autoPlay={shouldLoad}
      preload={shouldLoad ? 'metadata' : 'none'}
      className={className}
    />
  );
}
