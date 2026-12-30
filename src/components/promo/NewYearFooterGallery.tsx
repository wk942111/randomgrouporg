'use client';

import { usePathname } from 'next/navigation';
import { NewYearGalleryCard } from '@/components/promo/NewYearGalleryCard';
import {
  NEW_YEAR_PROMO_ENABLED,
  isPromoHiddenLocale,
  shouldShowFooterGallery,
} from '@/config/newYearPromo';

interface NewYearFooterGalleryProps {
  locale: string;
}

/**
 * 挂在公共布局 Footer 上方：仅在 About、Legal 等非首页 / 非工具页（且非 /tools、非儿童页、非简繁中文页）展示全玩法画廊，
 * 避免与首页及工具页主体展示区重复。
 */
export function NewYearFooterGallery({ locale }: NewYearFooterGalleryProps) {
  const pathname = usePathname();
  if (
    !NEW_YEAR_PROMO_ENABLED ||
    isPromoHiddenLocale(locale) ||
    !shouldShowFooterGallery(pathname)
  ) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 pb-10">
      <NewYearGalleryCard locale={locale} medium="context_card" />
    </div>
  );
}
