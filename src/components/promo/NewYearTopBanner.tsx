'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  BANNER_DISMISS_STORAGE_KEY,
  BANNER_DISMISS_TTL_MS,
  NEW_YEAR_PROMO_ENABLED,
  getTopBannerLinks,
  isChildDirectedPathname,
  isPromoHiddenLocale,
} from '@/config/newYearPromo';

interface NewYearTopBannerProps {
  locale: string;
}

export function NewYearTopBanner({ locale }: NewYearTopBannerProps) {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!NEW_YEAR_PROMO_ENABLED || isPromoHiddenLocale(locale)) return;
    try {
      const raw = window.localStorage.getItem(BANNER_DISMISS_STORAGE_KEY);
      if (!raw) return;
      const dismissedAt = Number(raw);
      if (Number.isFinite(dismissedAt) && Date.now() - dismissedAt < BANNER_DISMISS_TTL_MS) {
        setDismissed(true);
        document.documentElement.dataset.nyeBannerDismissed = '1';
      } else {
        window.localStorage.removeItem(BANNER_DISMISS_STORAGE_KEY);
        delete document.documentElement.dataset.nyeBannerDismissed;
      }
    } catch {
      // 隐私模式下 localStorage 不可用时忽略
    }
  }, [locale]);

  if (
    !NEW_YEAR_PROMO_ENABLED ||
    isPromoHiddenLocale(locale) ||
    dismissed ||
    isChildDirectedPathname(pathname)
  ) {
    return null;
  }

  const { copy, videoHref, freeHref } = getTopBannerLinks(locale);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(BANNER_DISMISS_STORAGE_KEY, String(Date.now()));
      document.documentElement.dataset.nyeBannerDismissed = '1';
    } catch {
      // 忽略存储异常
    }
  };

  return (
    <aside
      aria-label={copy.ariaLabel}
      className="nye-top-banner relative z-30 h-[78px] md:h-11 w-full overflow-hidden border-b border-amber-300/25 bg-gradient-to-r from-[#111322] via-[#1f1328] to-[#0e1120] text-slate-100 print:hidden"
    >
      <div className="container relative mx-auto flex h-full items-center justify-center ps-3 pe-10 sm:px-10">
        <div className="flex min-w-0 max-w-full flex-col items-center justify-center gap-1.5 md:flex-row md:gap-3">
          <div className="flex min-w-0 max-w-full items-center gap-2">
            <img
              src="/promo/ny2027/video-burning-2026.webp"
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="hidden h-6 w-6 shrink-0 rounded object-cover ring-1 ring-amber-300/60 sm:block"
            />
            <span
              dir="ltr"
              className="shrink-0 rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-200"
            >
              {copy.badge}
            </span>
            <p
              dir="auto"
              className="min-w-0 truncate text-xs font-medium text-slate-100 md:text-sm"
            >
              {copy.text}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={videoHref}
              target="_blank"
              rel="noopener noreferrer"
              dir="auto"
              className="inline-flex items-center rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-200 whitespace-nowrap md:px-3 md:text-xs"
            >
              {copy.videoCta}
            </a>
            <a
              href={freeHref}
              target="_blank"
              rel="noopener noreferrer"
              dir="auto"
              className="inline-flex items-center rounded-full border border-amber-300/40 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-white/20 whitespace-nowrap md:px-3 md:text-xs"
            >
              {copy.freeCta}
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label={copy.closeLabel}
          className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-amber-300"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </aside>
  );
}
