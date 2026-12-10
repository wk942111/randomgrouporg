'use client';

import { usePathname } from '@/i18n/navigation';
import { locales } from '@/i18n/locales';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { localizedPath } from '@/lib/site';

export function LanguageSwitcher() {
  const [isPending, setIsPending] = useState(false);
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('common');

  const handleLocaleChange = (nextLocale: string) => {
    // 整页跳转而不是客户端路由：避免 RSC 导航数据被 Cloudflare 当成页面缓存
    setIsPending(true);
    window.location.assign(localizedPath(nextLocale, pathname));
  };

  return (
    <div className="relative max-w-full">
      <select
        value={locale}
        onChange={(e) => handleLocaleChange(e.target.value)}
        className={`appearance-none max-w-[9.5rem] sm:max-w-none truncate bg-white border rounded-md px-3 sm:px-4 py-2 pr-7 sm:pr-8 ${
          isPending ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        disabled={isPending}
        aria-label={t('languageSwitcher.label')}
      >
        {Object.entries(locales).map(([code, { name }]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
      {isPending && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
} 