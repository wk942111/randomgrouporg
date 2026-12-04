'use client';

import NextLink from 'next/link';
import { useLocale } from 'next-intl';
import type { ComponentProps } from 'react';
import { localizedPath } from '@/lib/site';

type LocalizedLinkProps = Omit<ComponentProps<typeof NextLink>, 'href'> & {
  /** 不含语言前缀的站内路径，如 /random-pair-generator */
  href: string;
};

/**
 * 站内链接：英文不加 /en 前缀，其他语言加前缀。
 * next-intl 3.5 的 Link 在服务端会给默认语言输出 /en/... ，访问时再 307 跳转，
 * 新页面统一用这个组件直接输出最终地址，避免内链经过跳转。
 */
export function LocalizedLink({ href, ...props }: LocalizedLinkProps) {
  const locale = useLocale();
  return <NextLink href={localizedPath(locale, href)} {...props} />;
}
