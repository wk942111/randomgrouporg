'use client';

import type { AnchorHTMLAttributes } from 'react';
import { useLocale } from 'next-intl';
import { localizedPath } from '@/lib/site';

type LocalizedLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  /** 不含语言前缀的站内路径，如 /random-pair-generator */
  href: string;
};

/**
 * 站内链接：英文不加 /en 前缀，其他语言加前缀。
 *
 * 刻意使用普通 <a>（整页跳转），不用 next/link：
 * next/link 的预取和点击会用同一个 URL 请求 RSC 导航数据（text/x-component），
 * 而 Cloudflare 按 URL 缓存整页、不区分 RSC 请求头，会把这份数据当成页面缓存下来，
 * 导致访客看到没有页眉页脚的原始数据。所有页面共用同一套页眉页脚，整页跳转视觉上没有区别。
 */
export function LocalizedLink({ href, ...props }: LocalizedLinkProps) {
  const locale = useLocale();
  return <a href={localizedPath(locale, href)} {...props} />;
}
