import { NewYearVideoShowcase } from '@/components/promo/NewYearVideoShowcase';

interface NewYearGalleryCardProps {
  locale: string;
  medium: 'tools_card' | 'context_card';
  className?: string;
}

/**
 * /tools 顶部及首页/非工具页统一复用的 4 列 TK 视频主推画廊。
 */
export function NewYearGalleryCard({
  locale,
  medium,
  className = '',
}: NewYearGalleryCardProps) {
  return (
    <NewYearVideoShowcase
      locale={locale}
      medium={medium}
      className={className}
    />
  );
}
