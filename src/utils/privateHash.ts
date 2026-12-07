/**
 * 网址 # 片段里的私密数据（转盘分享链接、Secret Santa 揭晓链接）。
 *
 * 浏览器请求页面时不会发送片段，但站点的统计脚本会上报完整网址（含片段）。
 * 所以页面要输出 captureScript 内联脚本，在统计脚本执行前把片段从地址栏取走，
 * 之后保存在当前历史记录条目的 state 中，刷新页面仍能还原。
 */
export interface PrivateHash {
  /** 服务端直接输出的内联脚本：解析 HTML 时立即执行，早于统计脚本和页面水合 */
  captureScript: string;
  /** 取出当前页面携带的数据（不含前缀），没有则返回 null */
  read: () => string | null;
  /** 把数据记在当前历史记录条目上，刷新后仍能还原 */
  remember: (token: string) => void;
  /** 清除当前历史记录条目上的数据 */
  forget: () => void;
}

/**
 * @param prefix 片段前缀，如 '#wheel='
 * @param key window 上的临时变量名，也是 history.state 中的键名
 */
export function createPrivateHash(prefix: string, key: string): PrivateHash {
  const captureScript = `(function(){var k='${key}',p='${prefix}';function f(){try{var h=location.hash,s=history.state;if(h.indexOf(p)===0){window[k]=h.slice(p.length);History.prototype.replaceState.call(history,s,'',location.pathname+location.search)}else if(s&&typeof s[k]==='string'){window[k]=s[k]}}catch(e){}}f();addEventListener('popstate',f);addEventListener('hashchange',f)})()`;

  // 直接调用原型方法，避开 Next.js 对 replaceState 的包装
  // （手动改动片段后 history.state 为 null，包装函数会报错）
  const replaceHistoryState = (state: unknown): void => {
    try {
      const url = window.location.hash.startsWith(prefix)
        ? window.location.pathname + window.location.search
        : window.location.href;
      window.History.prototype.replaceState.call(window.history, state, '', url);
    } catch {
      // 浏览器限制时忽略，只影响刷新后还原
    }
  };

  return {
    captureScript,
    read: () => {
      const store = window as unknown as Record<string, unknown>;
      const captured = store[key];
      delete store[key];
      if (typeof captured === 'string') return captured;

      if (window.location.hash.startsWith(prefix)) return window.location.hash.slice(prefix.length);

      const saved = (window.history.state as Record<string, unknown> | null)?.[key];
      return typeof saved === 'string' ? saved : null;
    },
    remember: (token) => replaceHistoryState({ ...window.history.state, [key]: token }),
    forget: () => {
      const state: Record<string, unknown> = { ...window.history.state };
      delete state[key];
      replaceHistoryState(Object.keys(state).length > 0 ? state : null);
    },
  };
}
