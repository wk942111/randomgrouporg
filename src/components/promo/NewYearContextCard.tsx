import { NewYearVideoShowcase } from '@/components/promo/NewYearVideoShowcase';
import { NEW_YEAR_PROMO_ENABLED } from '@/config/newYearPromo';

interface NewYearContextCardProps {
  toolId: string;
  locale: string;
  childDirected?: boolean;
}

/**
 * 工具页显眼位 4 列 TK 视频主推展示区（紧跟工具主卡片下方，严格跳过儿童向工具）。
 */
export function NewYearContextCard({
  toolId,
  locale,
  childDirected,
}: NewYearContextCardProps) {
  if (!NEW_YEAR_PROMO_ENABLED || childDirected) {
    return null;
  }

  return (
    <div className="bg-white py-6 sm:py-8">
      <div className="container">
        <NewYearVideoShowcase
          locale={locale}
          medium="context_card"
          toolId={toolId}
        />
      </div>
    </div>
  );
}
