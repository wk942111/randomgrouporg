'use client';

import { usePathname } from 'next/navigation';
import { NewYearGalleryCard } from '@/components/promo/NewYearGalleryCard';
import {
  NEW_YEAR_PROMO_ENABLED,
  shouldShowFooterGallery,
} from '@/config/newYearPromo';

interface NewYearFooterGalleryProps {
  locale: string;
}

/**
 * 挂在公共布局 Footer 上方：仅在首页、About、Legal 等非工具页（且非 /tools、非儿童页）展示全玩法画廊，
 * 做到不改动首页正文与 SEO 文件，同时全站每一页均有完整视觉展示且零重复。
 */
export function NewYearFooterGallery({ locale }: NewYearFooterGalleryProps) {
  const pathname = usePathname();
  if (!NEW_YEAR_PROMO_ENABLED || !shouldShowFooterGallery(pathname)) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 pb-10">
      <NewYearGalleryCard locale={locale} medium="context_card" />
    </div>
  );
}
