'use client';

import { useCallback, useEffect, useState, type RefObject } from 'react';

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function exitNativeFullscreen() {
  const doc = document as FullscreenDocument;
  try {
    if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => undefined);
    else void doc.webkitExitFullscreen?.();
  } catch {
    // 浏览器不支持时忽略
  }
}

/** 让 ref 元素全屏；不支持 Fullscreen API 时（如 iPhone Safari）铺满浏览器窗口 */
export function useFullscreen(ref: RefObject<HTMLElement>) {
  const [isNative, setIsNative] = useState(false);
  const [isPseudo, setIsPseudo] = useState(false);

  useEffect(() => {
    const element = ref.current;
    const handleChange = () => setIsNative(element !== null && getFullscreenElement() === element);
    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
      if (element && getFullscreenElement() === element) exitNativeFullscreen();
    };
  }, [ref]);

  // 模拟全屏：禁止页面滚动，Esc 退出
  useEffect(() => {
    if (!isPseudo) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPseudo(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isPseudo]);

  const toggle = useCallback(() => {
    if (isPseudo) {
      setIsPseudo(false);
      return;
    }
    if (getFullscreenElement()) {
      exitNativeFullscreen();
      return;
    }
    const element = ref.current as FullscreenElement | null;
    if (!element) return;
    const request =
      element.requestFullscreen?.bind(element) ?? element.webkitRequestFullscreen?.bind(element);
    if (!request) {
      setIsPseudo(true);
      return;
    }
    try {
      const result = request();
      if (result && typeof result.catch === 'function') result.catch(() => setIsPseudo(true));
    } catch {
      setIsPseudo(true);
    }
  }, [isPseudo, ref]);

  return { isFullscreen: isNative || isPseudo, isPseudo, toggle };
}
