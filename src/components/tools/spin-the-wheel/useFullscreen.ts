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

function exitNativeFullscreen(): void {
  const doc = document as FullscreenDocument;
  try {
    if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => undefined);
    else void doc.webkitExitFullscreen?.();
  } catch {
    // 浏览器不支持时忽略
  }
}

/** 请求原生全屏；不支持（如 iPhone Safari）或被拒绝时调用 onFallback */
function requestNativeFullscreen(element: HTMLElement, onFallback: () => void): void {
  const target = element as FullscreenElement;
  const request = target.requestFullscreen?.bind(target) ?? target.webkitRequestFullscreen?.bind(target);
  if (!request) {
    onFallback();
    return;
  }
  try {
    const result = request();
    if (result && typeof result.catch === 'function') result.catch(onFallback);
  } catch {
    onFallback();
  }
}

/** 面板全屏：优先原生全屏，不可用时铺满浏览器窗口 */
export function useFullscreen(panelRef: RefObject<HTMLElement>) {
  const [isNative, setIsNative] = useState(false);
  const [isPseudo, setIsPseudo] = useState(false);

  useEffect(() => {
    const panel = panelRef.current;
    const handleChange = () => setIsNative(panel !== null && getFullscreenElement() === panel);
    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
      if (panel && getFullscreenElement() === panel) exitNativeFullscreen();
    };
  }, [panelRef]);

  // 铺满窗口时禁止页面滚动，Esc 退出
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
    if (isPseudo) setIsPseudo(false);
    else if (getFullscreenElement()) exitNativeFullscreen();
    else if (panelRef.current) requestNativeFullscreen(panelRef.current, () => setIsPseudo(true));
  }, [isPseudo, panelRef]);

  return { isFullscreen: isNative || isPseudo, isPseudo, toggle };
}
