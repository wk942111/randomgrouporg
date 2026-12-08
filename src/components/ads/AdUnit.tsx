'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdUnitProps {
  client: string;
  slot: string;
  /** 按儿童内容处理：不投放个性化广告 */
  childDirected?: boolean;
  className: string;
}

/** 单个 AdSense 广告单元；宽高由 className 固定，避免广告加载后页面跳动 */
export function AdUnit({ client, slot, childDirected, className }: AdUnitProps) {
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 广告请求失败不影响工具使用
    }
  }, []);

  return (
    <ins
      className={`adsbygoogle ${className}`}
      style={{ display: 'block' }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-full-width-responsive="false"
      data-tag-for-age-treatment={childDirected ? '1' : undefined}
    />
  );
}
