'use client';

import { useEffect } from 'react';

const SCRIPT_ID = 'adsense-script';

/**
 * 加载 AdSense 主脚本。
 *
 * 不直接在 <head> 里写 <script async>：它可能早于页面里的 captureScript 执行，
 * 读到 # 后面的私密数据（Secret Santa 揭晓链接、转盘分享链接，见 utils/privateHash.ts）。
 * 放在 useEffect 中加载，此时这些数据已经从地址栏取走。
 */
export function AdSenseScript({ client }: { client: string }) {
  useEffect(() => {
    if (document.getElementById(SCRIPT_ID)) return;

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
    // 脚本被拦截时收起预留的空位（样式见 globals.css）
    script.onerror = () => document.documentElement.setAttribute('data-ads-blocked', '');
    document.head.appendChild(script);
  }, [client]);

  return null;
}
