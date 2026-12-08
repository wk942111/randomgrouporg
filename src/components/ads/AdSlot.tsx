import { getTranslations } from 'next-intl/server';
import { ADSENSE_CLIENT, AD_SLOT_IDS, type AdPosition } from '@/config/ads';
import { AdUnit } from './AdUnit';

const CONTENT_SIZE = 'h-[280px] max-w-[336px] lg:h-[250px] lg:max-w-[970px]';

const SIZES: Record<AdPosition, string> = {
  top: 'h-[100px] max-w-[320px] sm:h-[90px] sm:max-w-[728px]',
  belowTool: CONTENT_SIZE,
  inContent: CONTENT_SIZE,
  bottom: CONTENT_SIZE,
};

interface AdSlotProps {
  position: AdPosition;
  locale: string;
  childDirected?: boolean;
  className?: string;
}

/** 固定广告位。ID 在 config/ads.ts 中填写，没填的广告位不输出任何内容 */
export async function AdSlot({ position, locale, childDirected, className = '' }: AdSlotProps) {
  const slot = AD_SLOT_IDS[position];
  const enabled = Boolean(ADSENSE_CLIENT && slot);
  const preview = process.env.ADS_PREVIEW === '1';
  if (!enabled && !preview) return null;

  const t = await getTranslations({ locale, namespace: 'toolPage' });
  const sizeClass = `mx-auto w-full ${SIZES[position]}`;

  return (
    <aside
      aria-label={t('adLabel')}
      data-ad-position={position}
      className={`ad-slot w-full print:hidden ${className}`}
    >
      <p className="mb-2 text-center text-xs text-neutral-500">{t('adLabel')}</p>
      {preview ? (
        <div
          className={`${sizeClass} flex items-center justify-center border border-dashed border-neutral-400 bg-neutral-200 text-sm text-neutral-600`}
        >
          {position}
        </div>
      ) : (
        <AdUnit
          client={ADSENSE_CLIENT}
          slot={slot}
          childDirected={childDirected}
          className={sizeClass}
        />
      )}
    </aside>
  );
}
