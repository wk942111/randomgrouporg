/** 随机抽名字：纯逻辑 */

/** 滚动动画总时长（毫秒） */
export const SPIN_DURATION_MS = 2000;
const FIRST_TICK_MS = 40;
const TICK_GROWTH = 1.09;

/**
 * 生成逐渐变慢的滚动间隔（类似老虎机减速），总和不超过 SPIN_DURATION_MS。
 * 例如 40ms、44ms、48ms……最后一格约 200ms。
 */
export function buildSpinDelays(): number[] {
  const delays: number[] = [];
  let delay = FIRST_TICK_MS;
  let total = 0;
  while (total + delay <= SPIN_DURATION_MS) {
    delays.push(Math.round(delay));
    total += delay;
    delay *= TICK_GROWTH;
  }
  return delays;
}

/**
 * 从名单中去掉已抽中的名字（按多重集合处理：名单里有两个同名时，抽中一次只去掉一个）。
 * 返回剩余名字，保持原顺序。
 */
export function subtractPicked(names: readonly string[], picked: readonly string[]): string[] {
  const counts = new Map<string, number>();
  picked.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
  return names.filter((name) => {
    const count = counts.get(name) ?? 0;
    if (count > 0) {
      counts.set(name, count - 1);
      return false;
    }
    return true;
  });
}

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

export function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function exitNativeFullscreen(): void {
  const doc = document as FullscreenDocument;
  try {
    if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => undefined);
    else void doc.webkitExitFullscreen?.();
  } catch {
    // 浏览器不支持时忽略
  }
}

/**
 * 请求原生全屏；不支持或被拒绝时调用 onFallback（改为页面内铺满）。
 */
export function requestNativeFullscreen(element: HTMLElement, onFallback: () => void): void {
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

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
